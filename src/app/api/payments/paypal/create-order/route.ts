import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS, PROPERTIES_INVENTORY } from '@/lib/constants/properties'
import { getTodayYYYYMMDD, isValidYYYYMMDD } from '@/lib/date-utils'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
import { createPayPalOrder, isPayPalConfigured } from '@/lib/paypal/client'
import { logPayPalEvent, type PayPalOrderMetadata } from '@/lib/paypal/confirm-reservation'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function resolveOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/$/, '')
  return request.nextUrl.origin
}

/**
 * Crea una orden de PayPal (Orders v2) recalculando el 100% del precio
 * en el servidor contra Hostfully y devuelve la URL de aprobación para redirigir al huésped.
 * NO crea lead en Hostfully ni reserva en Supabase hasta capturar el pago aprobado.
 */
export async function POST(request: NextRequest) {
  if (!isPayPalConfigured()) {
    return NextResponse.json(
      { error: 'PayPal no está configurado en este entorno.' },
      { status: 503 }
    )
  }

  try {
    let body: Record<string, unknown>
    try {
      body = (await request.json()) as Record<string, unknown>
    } catch {
      return NextResponse.json({ error: 'Cuerpo JSON inválido' }, { status: 400 })
    }

    const propertyUid =
      typeof body.propertyUid === 'string' ? body.propertyUid.trim() : ''
    const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : ''
    const checkOut = typeof body.checkOut === 'string' ? body.checkOut.trim() : ''
    const guestsRaw = body.guests
    const firstName =
      typeof body.firstName === 'string' ? body.firstName.trim() : ''
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const specialRequests =
      typeof body.specialRequests === 'string' ? body.specialRequests.trim() : ''
    const promoCode =
      typeof body.promoCode === 'string' && body.promoCode.trim()
        ? body.promoCode.trim()
        : undefined

    if (!propertyUid || !HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) {
      return NextResponse.json(
        { error: 'propertyUid inválido o no autorizado' },
        { status: 400 }
      )
    }
    if (!isValidYYYYMMDD(checkIn) || !isValidYYYYMMDD(checkOut)) {
      return NextResponse.json(
        { error: 'checkIn y checkOut deben tener formato YYYY-MM-DD válido' },
        { status: 400 }
      )
    }
    if (checkIn < getTodayYYYYMMDD() || checkOut <= checkIn) {
      return NextResponse.json(
        { error: 'Rango de fechas inválido para la reserva' },
        { status: 400 }
      )
    }
    if (typeof guestsRaw !== 'number' || !Number.isInteger(guestsRaw) || guestsRaw < 1) {
      return NextResponse.json(
        { error: 'guests debe ser un número entero mayor o igual a 1' },
        { status: 400 }
      )
    }
    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: 'firstName y lastName son obligatorios' },
        { status: 400 }
      )
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Se requiere un correo electrónico válido' },
        { status: 400 }
      )
    }

    const pricing = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: guestsRaw,
      promoCode,
    })

    if (!pricing.canBook || pricing.totalPrice <= 0) {
      const reason =
        pricing.unavailableReason ||
        pricing.errors[0] ||
        'Las fechas o capacidad solicitadas no están disponibles.'
      return NextResponse.json(
        { error: reason, reason, minStay: pricing.minStay, maxPax: pricing.maxPax },
        { status: 422 }
      )
    }

    const randomDigits = Math.floor(100000 + Math.random() * 900000)
    const reservationCode = `4EL-RES-${randomDigits}`
    const propInfo = PROPERTIES_INVENTORY.find((p) => p.hostfullyUid === propertyUid)
    const propertyName = propInfo?.name || '4 Elements Contadora'
    const currency = (pricing.currency || 'USD').slice(0, 3).toUpperCase()
    const origin = resolveOrigin(request)

    const { orderId, approveUrl } = await createPayPalOrder({
      reservationCode,
      description: `${propertyName} · ${pricing.nights} noches (${checkIn} → ${checkOut}) · ${reservationCode}`,
      amount: pricing.totalPrice,
      currency,
      returnUrl: `${origin}/checkout/success?provider=paypal&ref=${encodeURIComponent(reservationCode)}`,
      cancelUrl: `${origin}/checkout?cancelled=1&provider=paypal`,
    })

    const metaPayload: PayPalOrderMetadata = {
      orderId,
      reservationCode,
      propertyUid,
      checkIn,
      checkOut,
      guests: guestsRaw,
      nights: pricing.nights,
      firstName: firstName.slice(0, 120),
      lastName: lastName.slice(0, 120),
      email: email.slice(0, 200),
      phone: phone.slice(0, 50),
      specialRequests: specialRequests.slice(0, 400),
      basePrice: pricing.basePrice,
      cleaningFee: pricing.cleaningFee,
      taxes: pricing.taxes,
      serviceFee: pricing.serviceFee,
      totalPrice: pricing.totalPrice,
      currency,
    }

    await logPayPalEvent(
      'order.created',
      metaPayload as unknown as Record<string, unknown>,
      'success'
    )

    return NextResponse.json({
      ok: true,
      orderId,
      approveUrl,
      reservationCode,
      amount: pricing.totalPrice,
      currency,
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error preparando pago con PayPal'
    console.error('[PayPal Create Order] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
