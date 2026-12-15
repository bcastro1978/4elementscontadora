import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { getTodayYYYYMMDD, isValidYYYYMMDD } from '@/lib/date-utils'
import {
  createHostfullyLead,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
import { getPaymentGateway } from '@/lib/payments/gateway'
import { createAdminClient } from '@/lib/supabase/server'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  try {
    let body: Record<string, unknown>
    try {
      body = (await request.json()) as Record<string, unknown>
    } catch {
      return NextResponse.json(
        { error: 'Cuerpo JSON inválido' },
        { status: 400 }
      )
    }

    const propertyUid =
      typeof body.propertyUid === 'string' ? body.propertyUid.trim() : ''
    const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : ''
    const checkOut =
      typeof body.checkOut === 'string' ? body.checkOut.trim() : ''
    const guestsRaw = body.guests

    // Soporte de contrato M2 (firstName/lastName/email/arrivingBy) y fallback legado (guestName/guestEmail/transportOption)
    const isLegacyCaller =
      typeof body.guestName === 'string' &&
      body.firstName === undefined &&
      body.lastName === undefined
    let firstName =
      typeof body.firstName === 'string' ? body.firstName.trim() : ''
    let lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''
    if ((!firstName || !lastName) && typeof body.guestName === 'string') {
      const parts = body.guestName.trim().split(/\s+/).filter(Boolean)
      if (!firstName && parts.length > 0) firstName = parts[0]
      if (!lastName && parts.length > 1) lastName = parts.slice(1).join(' ')
    }

    const email = (
      typeof body.email === 'string'
        ? body.email
        : typeof body.guestEmail === 'string'
          ? body.guestEmail
          : ''
    ).trim()

    const phone = (
      typeof body.phone === 'string'
        ? body.phone
        : typeof body.guestPhone === 'string'
          ? body.guestPhone
          : ''
    ).trim()

    const rawArrivingBy = (
      typeof body.arrivingBy === 'string'
        ? body.arrivingBy
        : typeof body.transportOption === 'string'
          ? body.transportOption
          : ''
    ).trim()

    const arrivingBy = rawArrivingBy || 'not_sure'
    const requestedPaymentMethod =
      typeof body.paymentMethod === 'string' &&
      ['bank_transfer', 'paypal', 'pasarela_pendiente'].includes(
        body.paymentMethod.trim()
      )
        ? body.paymentMethod.trim()
        : 'pasarela_pendiente'

    const specialRequests =
      typeof body.specialRequests === 'string'
        ? body.specialRequests.trim()
        : ''
    const promoCode =
      typeof body.promoCode === 'string' ? body.promoCode.trim() : undefined

    // 1. Validación estricta de entrada (400)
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

    if (checkIn < getTodayYYYYMMDD()) {
      return NextResponse.json(
        { error: 'checkIn no puede ser una fecha pasada' },
        { status: 400 }
      )
    }

    if (checkOut <= checkIn) {
      return NextResponse.json(
        { error: 'checkOut debe ser posterior a checkIn' },
        { status: 400 }
      )
    }

    if (
      typeof guestsRaw !== 'number' ||
      !Number.isInteger(guestsRaw) ||
      guestsRaw < 1
    ) {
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

    if (!arrivingBy) {
      return NextResponse.json(
        { error: 'arrivingBy es obligatorio' },
        { status: 400 }
      )
    }

    // 2. Recálculo autoritativo en servidor + compuerta de disponibilidad/capacidad/minStay (422)
    const pricing = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: guestsRaw,
      promoCode,
    })

    if (!pricing.canBook) {
      const reason =
        pricing.unavailableReason ||
        pricing.errors[0] ||
        'Las fechas o capacidad solicitadas no están disponibles.'
      return NextResponse.json(
        {
          error: reason,
          reason,
          minStay: pricing.minStay,
          maxPax: pricing.maxPax,
          pricing,
        },
        { status: 422 }
      )
    }

    // 3. Estado de pasarela de pago (pendiente en esta fase)
    const paymentGateway = getPaymentGateway()
    const gatewayStatus = paymentGateway.getStatus()

    const randomDigits = Math.floor(100000 + Math.random() * 900000)
    const reservationCode = `4EL-RES-${randomDigits}`

    const allowDryRun =
      process.env.NODE_ENV !== 'production' ||
      process.env.ALLOW_DRY_RUN_BOOKINGS === 'true'
    const isDryRun =
      allowDryRun && request.headers.get('x-dry-run') === 'true'

    let hostfullyLeadUid: string | null = null
    let reservationId: string | null = null

    if (!isDryRun) {
      const sanitizedNotes = [
        `[Ref: ${reservationCode}]`,
        `Arriving by: ${arrivingBy}`,
        specialRequests ? `Special requests: ${specialRequests}` : null,
        `Pricing: Base $${pricing.basePrice} | Cleaning $${pricing.cleaningFee} | Taxes $${pricing.taxes} | Total $${pricing.totalPrice} ${pricing.currency}`,
      ]
        .filter(Boolean)
        .join(' | ')

      // 4. Crear Lead PENDING en Hostfully (nunca BOOKED sin pago confirmado)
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
            referrer: 'website',
            notes: sanitizedNotes,
          })
          hostfullyLeadUid = leadRes.leadUid
        } catch (err) {
          console.warn(
            `[Booking Create] Hostfully lead skipped for ${reservationCode}:`,
            err instanceof Error ? err.message : 'unknown error'
          )
        }
      }

      // 5. Registrar en public.reservations (Supabase) sin exponer PII en logs
      try {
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
            currency: pricing.currency,
            status: 'pendiente',
            payment_status: 'pendiente',
            payment_method: requestedPaymentMethod,
            special_requests: `[Ref: ${reservationCode}]${specialRequests ? ` ${specialRequests}` : ''}`,
          })
          .select('id')
          .single()

        if (dbError) {
          console.warn(
            `[Booking Create] Supabase insert warning for ${reservationCode}:`,
            dbError.message
          )
        } else if (inserted?.id) {
          reservationId = inserted.id
        }
      } catch (err) {
        console.warn(
          `[Booking Create] Supabase persistence skipped for ${reservationCode}:`,
          err instanceof Error ? err.message : 'unknown error'
        )
      }

      if (!hostfullyLeadUid && !reservationId) {
        console.error(
          `[Booking Create] Total persistence failure for ${reservationCode}`
        )
        return NextResponse.json(
          {
            error:
              'No se pudo registrar la reserva en el sistema PMS ni en la base de datos. Por favor intente nuevamente.',
            reservationCode,
          },
          { status: 502 }
        )
      }
    }

    return NextResponse.json(
      {
        success: true,
        reservationCode,
        reservationId,
        hostfullyLeadUid,
        status: 'pendiente' as const,
        paymentStatus: 'pendiente' as const,
        paymentMethod: requestedPaymentMethod,
        paymentGatewayConfigured: gatewayStatus.configured,
        pricing,
      },
      { status: 201 }
    )
  } catch (err: unknown) {
    console.error(
      '[Booking Create Error]:',
      err instanceof Error ? err.message : 'unknown error'
    )
    return NextResponse.json(
      { error: 'Error inesperado al procesar la reserva' },
      { status: 500 }
    )
  }
}
