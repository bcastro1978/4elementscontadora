import crypto from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS, PROPERTIES_INVENTORY } from '@/lib/constants/properties'
import { getTodayYYYYMMDD, isValidYYYYMMDD } from '@/lib/date-utils'
import { createHostfullyLead, isHostfullyConfigured } from '@/lib/hostfully/client'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
import { getStripeClient, isStripeConfigured } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/server'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Crea un PaymentIntent embebido de Stripe (solo tarjeta, 100% del total)
 * recalculando tarifas en el servidor contra Hostfully y registrando pre-reserva.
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

    const sanitizedNotes = [
      `[Ref: ${reservationCode}]`,
      specialRequests ? `Special requests: ${specialRequests}` : null,
      `Stripe Card PaymentIntent (100%) | Total $${pricing.totalPrice} ${pricing.currency}`,
    ]
      .filter(Boolean)
      .join(' | ')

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
          `[Stripe Intent] Hostfully lead skipped for ${reservationCode}:`,
          err instanceof Error ? err.message : 'unknown error'
        )
      }
    }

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
        special_requests: `[Ref: ${reservationCode}]${specialRequests ? ` ${specialRequests}` : ''}`,
      })
      .select('id')
      .single()

    if (dbError || !inserted?.id) {
      throw new Error(
        `No se pudo registrar la reserva en Supabase: ${dbError?.message || 'sin ID'}`
      )
    }

    const reservationId = String(inserted.id)
    const unitAmountCents = Math.round(pricing.totalPrice * 100)
    const stripe = getStripeClient()

    const intent = await stripe.paymentIntents.create(
      {
        amount: unitAmountCents,
        currency: (pricing.currency || 'USD').toLowerCase(),
        receipt_email: email,
        description: `${propertyName} · ${pricing.nights} noches (${checkIn} → ${checkOut}) · Ref ${reservationCode}`,
        metadata: {
          reservationId,
          reservationCode,
          hostfullyLeadUid: hostfullyLeadUid || '',
          propertyUid,
          checkIn,
          checkOut,
        },
      },
      {
        idempotencyKey: `pi_${reservationId}_${crypto.randomUUID().slice(0, 8)}`,
      }
    )

    if (!intent.client_secret) {
      throw new Error('Stripe no devolvió client_secret.')
    }

    await supabase
      .from('reservations')
      .update({
        payment_status: 'checkout_iniciado',
        special_requests: `[Ref: ${reservationCode}] [StripePI: ${intent.id}]${specialRequests ? ` ${specialRequests}` : ''}`,
      })
      .eq('id', reservationId)

    return NextResponse.json({
      ok: true,
      clientSecret: intent.client_secret,
      paymentIntentId: intent.id,
      reservationId,
      reservationCode,
      amount: pricing.totalPrice,
      currency: pricing.currency,
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error preparando pago con tarjeta'
    console.error('[Stripe Create Intent] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
