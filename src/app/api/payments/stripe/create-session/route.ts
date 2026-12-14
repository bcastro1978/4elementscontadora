import crypto from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS, PROPERTIES_INVENTORY } from '@/lib/constants/properties'
import { getTodayYYYYMMDD, isValidYYYYMMDD } from '@/lib/date-utils'
import { createHostfullyLead, isHostfullyConfigured } from '@/lib/hostfully/client'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
import { getStripeClient, isStripeConfigured } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/server'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function resolveOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/$/, '')
  return request.nextUrl.origin
}

/**
 * Crea una sesión de Stripe Checkout recalculando el precio 100% en el servidor
 * contra Hostfully (anti-manipulación de precios) y registrando la pre-reserva en Supabase/Hostfully.
 */
export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'La pasarela Stripe no está configurada en este entorno.' },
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
    const arrivingBy =
      typeof body.arrivingBy === 'string' && body.arrivingBy.trim()
        ? body.arrivingBy.trim()
        : 'not_sure'
    const specialRequests =
      typeof body.specialRequests === 'string' ? body.specialRequests.trim() : ''
    const promoCode =
      typeof body.promoCode === 'string' && body.promoCode.trim()
        ? body.promoCode.trim()
        : undefined
    const locale =
      typeof body.locale === 'string' && ['es', 'en', 'pt'].includes(body.locale)
        ? body.locale
        : 'es'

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

    // 1. Recálculo autoritativo en servidor contra Hostfully (nunca confiar en montos del cliente)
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

    const sanitizedNotes = [
      `[Ref: ${reservationCode}]`,
      `Arriving by: ${arrivingBy}`,
      specialRequests ? `Special requests: ${specialRequests}` : null,
      `Stripe Checkout pending | Total $${pricing.totalPrice} ${pricing.currency}`,
    ]
      .filter(Boolean)
      .join(' | ')

    // 2. Crear lead PENDING en Hostfully (solo pasa a BOOKED vía webhook firmado de Stripe)
    let hostfullyLeadUid: string | null = null
    if (isHostfullyConfigured()) {
      try {
        const leadRes = await createHostfullyLead({
          propertyUid,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          firstName,
          lastName,
          email,
          phone: phone || undefined,
          guestsCount: guestsRaw,
          status: 'PENDING',
          quoteOverrides: {
            totalPrice: pricing.totalPrice,
            currency: pricing.currency,
          },
          externalBookingId: reservationCode,
          referrer: 'website_stripe',
          notes: sanitizedNotes,
        })
        hostfullyLeadUid = leadRes.leadUid
      } catch (err) {
        console.warn(
          `[Stripe Checkout] Hostfully lead skipped for ${reservationCode}:`,
          err instanceof Error ? err.message : 'unknown error'
        )
      }
    }

    // 3. Guardar pre-reserva en Supabase
    const supabase = createAdminClient()
    const { data: inserted, error: dbError } = await supabase
      .from('reservations')
      .insert({
        hostfully_uid: propertyUid,
        hostfully_lead_uid: hostfullyLeadUid,
        guest_name: `${firstName} ${lastName}`.trim(),
        guest_email: email,
        guest_phone: phone || null,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guests_count: guestsRaw,
        nights_count: pricing.nights,
        base_price: pricing.basePrice,
        cleaning_fee: pricing.cleaningFee,
        taxes: pricing.taxes,
        service_fee: pricing.serviceFee,
        total_price: pricing.totalPrice,
        currency: (pricing.currency || 'USD').slice(0, 3).toUpperCase(),
        status: 'pendiente',
        payment_status: 'pendiente',
        payment_method: 'stripe',
        special_requests: `[Ref: ${reservationCode}] [Arriving by: ${arrivingBy}]${specialRequests ? ` ${specialRequests}` : ''}`,
      })
      .select('id')
      .single()

    if (dbError || !inserted?.id) {
      throw new Error(
        `No se pudo registrar la reserva en Supabase: ${dbError?.message || 'sin ID'}`
      )
    }

    const reservationId = String(inserted.id)
    const origin = resolveOrigin(request)
    const unitAmountCents = Math.round(pricing.totalPrice * 100)
    const stripe = getStripeClient()

    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: email,
        client_reference_id: reservationId,
        locale: locale === 'es' ? 'es' : locale === 'pt' ? 'pt' : 'en',
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: (pricing.currency || 'USD').toLowerCase(),
              unit_amount: unitAmountCents,
              product_data: {
                name: `${propertyName} · ${pricing.nights} ${pricing.nights === 1 ? 'noche' : 'noches'}`,
                description: `Check-in ${checkIn} → Check-out ${checkOut} · ${guestsRaw} huéspedes · Ref ${reservationCode}`,
              },
            },
          },
        ],
        payment_intent_data: {
          metadata: {
            reservationId,
            reservationCode,
            hostfullyLeadUid: hostfullyLeadUid || '',
            propertyUid,
            checkIn,
            checkOut,
          },
        },
        metadata: {
          reservationId,
          reservationCode,
          hostfullyLeadUid: hostfullyLeadUid || '',
          propertyUid,
          checkIn,
          checkOut,
        },
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&ref=${encodeURIComponent(reservationCode)}`,
        cancel_url: `${origin}/checkout?property=${encodeURIComponent(propertyUid)}&checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}&guests=${guestsRaw}&cancelled=1`,
      },
      {
        idempotencyKey: `checkout_${reservationId}_${crypto.randomUUID().slice(0, 8)}`,
      }
    )

    if (!session.url) {
      throw new Error('Stripe no devolvió URL de pago.')
    }

    await supabase
      .from('reservations')
      .update({
        payment_status: 'checkout_iniciado',
        special_requests: `[Ref: ${reservationCode}] [StripeSession: ${session.id}] [Arriving by: ${arrivingBy}]${specialRequests ? ` ${specialRequests}` : ''}`,
      })
      .eq('id', reservationId)

    return NextResponse.json({
      ok: true,
      url: session.url,
      sessionId: session.id,
      reservationId,
      reservationCode,
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error iniciando pago con Stripe'
    console.error('[Stripe Create Session] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
