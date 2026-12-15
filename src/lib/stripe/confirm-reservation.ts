import { updateHostfullyLeadStatus } from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

export async function logStripeWebhookEvent(
  eventType: string,
  payload: Record<string, unknown>,
  status: 'success' | 'ignored' | 'error',
  errorMessage?: string
) {
  try {
    const supabase = createAdminClient()
    await supabase.from('webhook_logs').insert({
      source: 'stripe',
      event_type: eventType,
      payload,
      processing_status: status,
      error_message: errorMessage || null,
      processed_at: new Date().toISOString(),
    })
  } catch {
    // No bloquear confirmación si webhook_logs no responde
  }
}

/**
 * Confirma de forma idempotente una reserva pagada por Stripe
 * tanto en Supabase (`confirmada` / `pagado`) como en Hostfully (`BOOKED`).
 */
export async function confirmStripeReservation(params: {
  reservationId: string
  hostfullyLeadUid?: string
  eventType: string
  auditPayload: Record<string, unknown>
}): Promise<{ idempotent: boolean; confirmed: boolean; hostfullyUpdated: boolean }> {
  const { reservationId, hostfullyLeadUid, eventType, auditPayload } = params
  const supabase = createAdminClient()

  const { data: current } = await supabase
    .from('reservations')
    .select('id, status, payment_status, hostfully_lead_uid')
    .eq('id', reservationId)
    .maybeSingle()

  if (current?.payment_status === 'pagado' && current?.status === 'confirmada') {
    await logStripeWebhookEvent(
      eventType,
      { ...auditPayload, reservationId },
      'ignored',
      'already_paid_idempotent'
    )
    return { idempotent: true, confirmed: true, hostfullyUpdated: false }
  }

  const { error: updateErr } = await supabase
    .from('reservations')
    .update({
      status: 'confirmada',
      payment_status: 'pagado',
      payment_method: 'stripe',
      updated_at: new Date().toISOString(),
    })
    .eq('id', reservationId)

  if (updateErr) {
    throw new Error(`Supabase update error: ${updateErr.message}`)
  }

  let hostfullyUpdated = false
  const leadUidToConfirm = hostfullyLeadUid || current?.hostfully_lead_uid || ''
  if (leadUidToConfirm) {
    try {
      await updateHostfullyLeadStatus(leadUidToConfirm, 'BOOKED')
      hostfullyUpdated = true
    } catch (hfErr) {
      console.warn(
        `[Stripe Confirm] Hostfully BOOKED update warning (${leadUidToConfirm}):`,
        hfErr instanceof Error ? hfErr.message : 'unknown'
      )
    }
  }

  await logStripeWebhookEvent(
    eventType,
    { ...auditPayload, reservationId, hostfullyUpdated },
    'success'
  )

  return { idempotent: false, confirmed: true, hostfullyUpdated }
}
