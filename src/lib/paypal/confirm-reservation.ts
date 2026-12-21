import { diffNightsYYYYMMDD } from '@/lib/date-utils'
import { createHostfullyLead, isHostfullyConfigured } from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

const inFlightPayPalConfirmations = new Map<
  string,
  Promise<{
    idempotent: boolean
    confirmed: boolean
    hostfullyUpdated: boolean
    reservationId?: string
    reservationCode?: string
  }>
>()

export interface PayPalOrderMetadata {
  orderId: string
  reservationCode: string
  propertyUid: string
  checkIn: string
  checkOut: string
  guests: number
  nights: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  specialRequests?: string
  basePrice: number
  cleaningFee: number
  taxes: number
  serviceFee: number
  totalPrice: number
  currency: string
}

export async function logPayPalEvent(
  eventType: string,
  payload: Record<string, unknown>,
  status: 'success' | 'ignored' | 'error',
  errorMessage?: string
) {
  try {
    const supabase = createAdminClient()
    await supabase.from('webhook_logs').insert({
      source: 'paypal',
      event_type: eventType,
      payload,
      processing_status: status,
      error_message: errorMessage || null,
      processed_at: new Date().toISOString(),
    })
  } catch {
    // No bloquear flujo principal si webhook_logs falla
  }
}

async function runConfirmPayPalReservation(params: {
  orderId: string
  captureId?: string
}) {
  const { orderId, captureId } = params
  const supabase = createAdminClient()

  // 1. Idempotencia: verificar si ya existe reserva con este PayPalOrder
  const { data: existing } = await supabase
    .from('reservations')
    .select('id, special_requests')
    .ilike('special_requests', `%[PayPalOrder: ${orderId}]%`)
    .maybeSingle()

  if (existing?.id) {
    const refMatch = String(existing.special_requests || '').match(/\[Ref:\s*([^\]]+)\]/)
    await logPayPalEvent(
      'order.captured',
      { orderId, captureId, reservationId: existing.id },
      'ignored',
      'already_paid_idempotent'
    )
    return {
      idempotent: true,
      confirmed: true,
      hostfullyUpdated: false,
      reservationId: String(existing.id),
      reservationCode: refMatch?.[1],
    }
  }

  // 2. Recuperar los datos autoritativos guardados al crear la orden en el servidor
  const { data: logRow, error: logErr } = await supabase
    .from('webhook_logs')
    .select('payload')
    .eq('source', 'paypal')
    .eq('event_type', 'order.created')
    .contains('payload', { orderId })
    .order('processed_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (logErr || !logRow?.payload) {
    throw new Error('No se encontraron los datos de la orden PayPal en el servidor.')
  }

  const meta = logRow.payload as unknown as PayPalOrderMetadata
  const propertyUid = meta.propertyUid || ''
  const checkIn = meta.checkIn || ''
  const checkOut = meta.checkOut || ''
  if (!propertyUid || !checkIn || !checkOut) {
    throw new Error('Metadata de la orden PayPal incompleta.')
  }

  const firstName = meta.firstName || 'Huésped'
  const lastName = meta.lastName || 'PayPal'
  const email = meta.email || 'sin-email@paypal.local'
  const phone = meta.phone || ''
  const specialRequests = meta.specialRequests || ''
  const reservationCode =
    meta.reservationCode || `4EL-RES-${orderId.slice(-6).toUpperCase()}`
  const guestsCount = Math.max(1, Number(meta.guests) || 1)
  const nightsCount =
    Number(meta.nights) ||
    (checkIn && checkOut ? Math.max(1, diffNightsYYYYMMDD(checkIn, checkOut)) : 1)
  const basePrice = Number(meta.basePrice) || 0
  const cleaningFee = Number(meta.cleaningFee) || 0
  const taxes = Number(meta.taxes) || 0
  const serviceFee = Number(meta.serviceFee) || 0
  const totalPrice = Number(meta.totalPrice) || 0
  const currency = (meta.currency || 'USD').slice(0, 3).toUpperCase()

  // 3. Crear lead BOOKED en Hostfully (charge-first)
  let createdLeadUid: string | null = null
  let hostfullyUpdated = false
  if (isHostfullyConfigured()) {
    const notes = [
      `[Ref: ${reservationCode}]`,
      `[PayPalOrder: ${orderId}]`,
      captureId ? `[PayPalCapture: ${captureId}]` : null,
      specialRequests ? `Special requests: ${specialRequests}` : null,
      `Paid 100% via PayPal ($${totalPrice} ${currency})`,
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
      referrer: 'website_paypal',
      notes,
    })
    createdLeadUid = leadRes.leadUid
    hostfullyUpdated = Boolean(createdLeadUid)
  }

  // 4. Insertar reserva confirmada y pagada en Supabase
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
      payment_method: 'paypal',
      special_requests: `[Ref: ${reservationCode}] [PayPalOrder: ${orderId}]${specialRequests ? ` ${specialRequests}` : ''}`,
    })
    .select('id')
    .single()

  if (insertErr) {
    throw new Error(`Supabase insert error: ${insertErr.message}`)
  }

  const newReservationId = inserted?.id ? String(inserted.id) : undefined
  await logPayPalEvent(
    'order.captured',
    {
      orderId,
      captureId,
      reservationCode,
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
    reservationCode,
  }
}

export async function confirmPayPalReservation(params: {
  orderId: string
  captureId?: string
}) {
  const existing = inFlightPayPalConfirmations.get(params.orderId)
  if (existing) return existing

  const promise = runConfirmPayPalReservation(params).finally(() => {
    inFlightPayPalConfirmations.delete(params.orderId)
  })
  inFlightPayPalConfirmations.set(params.orderId, promise)
  return promise
}
