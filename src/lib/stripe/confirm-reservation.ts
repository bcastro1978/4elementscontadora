import { diffNightsYYYYMMDD } from '@/lib/date-utils'
import {
  createHostfullyLead,
  isHostfullyConfigured,
  updateHostfullyLeadStatus,
} from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

const inFlightConfirmations = new Map<
  string,
  Promise<{ idempotent: boolean; confirmed: boolean; hostfullyUpdated: boolean; reservationId?: string }>
>()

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

export interface ConfirmStripeParams {
  reservationId?: string
  hostfullyLeadUid?: string
  paymentIntentId?: string
  metadata?: Record<string, string>
  eventType: string
  auditPayload: Record<string, unknown>
}

async function runConfirmStripeReservation(params: ConfirmStripeParams): Promise<{
  idempotent: boolean
  confirmed: boolean
  hostfullyUpdated: boolean
  reservationId?: string
}> {
  const {
    reservationId,
    hostfullyLeadUid,
    paymentIntentId,
    metadata = {},
    eventType,
    auditPayload,
  } = params
  const supabase = createAdminClient()

  // 1. Flujo con reserva preexistente (ej. Checkout Session legado)
  if (reservationId) {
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
      return {
        idempotent: true,
        confirmed: true,
        hostfullyUpdated: false,
        reservationId,
      }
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

    return {
      idempotent: false,
      confirmed: true,
      hostfullyUpdated,
      reservationId,
    }
  }

  // 2. Flujo estilo AcoModo (crear en Hostfully BOOKED y Supabase confirmada SOLO tras pago exitoso)
  if (!paymentIntentId) {
    throw new Error('Falta reservationId o paymentIntentId para confirmar la reserva.')
  }

  // Idempotencia por Stripe PaymentIntent ID
  const { data: existingByPi } = await supabase
    .from('reservations')
    .select('id')
    .ilike('special_requests', `%[StripePI: ${paymentIntentId}]%`)
    .maybeSingle()

  if (existingByPi?.id) {
    await logStripeWebhookEvent(
      eventType,
      { ...auditPayload, paymentIntentId, reservationId: existingByPi.id },
      'ignored',
      'already_paid_idempotent'
    )
    return {
      idempotent: true,
      confirmed: true,
      hostfullyUpdated: false,
      reservationId: String(existingByPi.id),
    }
  }

  const propertyUid = metadata.propertyUid || ''
  const checkIn = metadata.checkIn || ''
  const checkOut = metadata.checkOut || ''
  const firstName = metadata.firstName || 'Huésped'
  const lastName = metadata.lastName || 'Stripe'
  const email = metadata.email || 'sin-email@stripe.local'
  const phone = metadata.phone || ''
  const specialRequests = metadata.specialRequests || ''
  const reservationCode = metadata.reservationCode || `4EL-RES-${paymentIntentId.slice(-6).toUpperCase()}`
  const guestsCount = Math.max(1, Number(metadata.guests) || 1)
  const nightsCount =
    Number(metadata.nights) ||
    (checkIn && checkOut ? Math.max(1, diffNightsYYYYMMDD(checkIn, checkOut)) : 1)
  const basePrice = Number(metadata.basePrice) || 0
  const cleaningFee = Number(metadata.cleaningFee) || 0
  const taxes = Number(metadata.taxes) || 0
  const serviceFee = Number(metadata.serviceFee) || 0
  const totalPrice = Number(metadata.totalPrice) || 0
  const currency = (metadata.currency || 'USD').slice(0, 3).toUpperCase()

  if (!propertyUid || !checkIn || !checkOut) {
    throw new Error('Metadata incompleta en PaymentIntent para crear la reserva.')
  }

  let createdLeadUid: string | null = null
  let hostfullyUpdated = false
  if (isHostfullyConfigured()) {
    const notes = [
      `[Ref: ${reservationCode}]`,
      `[StripePI: ${paymentIntentId}]`,
      specialRequests ? `Special requests: ${specialRequests}` : null,
      `Paid 100% via Stripe ($${totalPrice} ${currency})`,
    ]
      .filter(Boolean)
      .join(' | ')

    const leadRes = await createHostfullyLead({
      propertyUid,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      firstName,
      lastName,
      email,
      phone: phone || undefined,
      guestsCount,
      status: 'BOOKED',
      quoteOverrides: {
        totalPrice,
        currency,
      },
      externalBookingId: reservationCode,
      referrer: 'website_stripe',
      notes,
    })
    createdLeadUid = leadRes.leadUid
    hostfullyUpdated = Boolean(createdLeadUid)
  }

  const { data: inserted, error: insertErr } = await supabase
    .from('reservations')
    .insert({
      hostfully_uid: propertyUid,
      hostfully_lead_uid: createdLeadUid,
      guest_name: `${firstName} ${lastName}`.trim(),
      guest_email: email,
      guest_phone: phone || null,
      check_in_date: checkIn,
      check_out_date: checkOut,
      guests_count: guestsCount,
      nights_count: nightsCount,
      base_price: basePrice,
      cleaning_fee: cleaningFee,
      taxes,
      service_fee: serviceFee,
      total_price: totalPrice,
      currency,
      status: 'confirmada',
      payment_status: 'pagado',
      payment_method: 'stripe',
      special_requests: `[Ref: ${reservationCode}] [StripePI: ${paymentIntentId}]${specialRequests ? ` ${specialRequests}` : ''}`,
    })
    .select('id')
    .single()

  if (insertErr) {
    throw new Error(`Supabase insert error: ${insertErr.message}`)
  }

  const newReservationId = inserted?.id ? String(inserted.id) : undefined
  await logStripeWebhookEvent(
    eventType,
    {
      ...auditPayload,
      paymentIntentId,
      reservationId: newReservationId,
      hostfullyLeadUid: createdLeadUid,
      hostfullyUpdated,
    },
    'success'
  )

  return {
    idempotent: false,
    confirmed: true,
    hostfullyUpdated,
    reservationId: newReservationId,
  }
}

/**
 * Confirma o crea de forma idempotente (y segura ante concurrencia webhook/success-page)
 * una reserva pagada por Stripe tanto en Hostfully (`BOOKED`) como en Supabase (`confirmada`/`pagado`).
 */
export async function confirmStripeReservation(params: ConfirmStripeParams) {
  const lockKey = params.paymentIntentId || params.reservationId || ''
  if (!lockKey) return runConfirmStripeReservation(params)

  const existingPromise = inFlightConfirmations.get(lockKey)
  if (existingPromise) return existingPromise

  const promise = runConfirmStripeReservation(params).finally(() => {
    inFlightConfirmations.delete(lockKey)
  })
  inFlightConfirmations.set(lockKey, promise)
  return promise
}
