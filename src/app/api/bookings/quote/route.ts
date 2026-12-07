import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { getTodayYYYYMMDD, isValidYYYYMMDD } from '@/lib/date-utils'
import {
  createHostfullyLead,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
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
    const guestsRaw = body.guests === undefined ? 2 : body.guests

    const guestNameRaw =
      typeof body.guestName === 'string' ? body.guestName.trim() : ''
    let firstName =
      typeof body.firstName === 'string' ? body.firstName.trim() : ''
    let lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''
    if ((!firstName || !lastName) && guestNameRaw) {
      const parts = guestNameRaw.split(/\s+/).filter(Boolean)
      if (!firstName && parts.length > 0) firstName = parts[0]
      if (!lastName && parts.length > 1) lastName = parts.slice(1).join(' ')
    }

    const resolvedGuestName =
      guestNameRaw || `${firstName} ${lastName}`.trim()

    const guestEmail = (
      typeof body.guestEmail === 'string'
        ? body.guestEmail
        : typeof body.email === 'string'
          ? body.email
          : ''
    ).trim()

    const guestPhone = (
      typeof body.guestPhone === 'string'
        ? body.guestPhone
        : typeof body.phone === 'string'
          ? body.phone
          : ''
    ).trim()

    const specialRequests =
      typeof body.specialRequests === 'string'
        ? body.specialRequests.trim()
        : ''

    if (
      !propertyUid ||
      !checkIn ||
      !checkOut ||
      !resolvedGuestName ||
      !guestEmail
    ) {
      return NextResponse.json(
        {
          error:
            'Faltan campos obligatorios (propertyUid, checkIn, checkOut, guestName, guestEmail).',
        },
        { status: 400 }
      )
    }

    if (!HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) {
      return NextResponse.json(
        { error: 'propertyUid inválido o no autorizado' },
        { status: 400 }
      )
    }

    if (
      !isValidYYYYMMDD(checkIn) ||
      !isValidYYYYMMDD(checkOut) ||
      checkIn < getTodayYYYYMMDD() ||
      checkOut <= checkIn
    ) {
      return NextResponse.json(
        { error: 'Rango de fechas inválido para cotización' },
        { status: 400 }
      )
    }

    if (!EMAIL_REGEX.test(guestEmail)) {
      return NextResponse.json(
        { error: 'Correo electrónico inválido' },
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

    const pricing = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: guestsRaw,
    })

    if (!pricing.canBook) {
      const reason =
        pricing.unavailableReason ||
        pricing.errors[0] ||
        'Las fechas seleccionadas no cumplen los requisitos de disponibilidad o estancia mínima.'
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

    const reservationCode = `4EL-QTE-${Math.floor(100000 + Math.random() * 900000)}`
    const allowDryRun =
      process.env.NODE_ENV !== 'production' ||
      process.env.ALLOW_DRY_RUN_BOOKINGS === 'true'
    const isDryRun =
      allowDryRun && request.headers.get('x-dry-run') === 'true'

    let hostfullyLeadUid: string | null = null
    let reservation: Record<string, unknown> | null = null

    if (!isDryRun) {
      if (isHostfullyConfigured()) {
        try {
          const leadRes = await createHostfullyLead({
            propertyUid,
            checkInDate: checkIn,
            checkOutDate: checkOut,
            guestsCount: guestsRaw,
            firstName: firstName || resolvedGuestName,
            lastName: lastName || '-',
            email: guestEmail,
            phone: guestPhone || undefined,
            status: 'PENDING',
            quoteOverrides: {
              totalPrice: pricing.totalPrice,
              currency: pricing.currency,
            },
            externalBookingId: reservationCode,
            referrer: 'website',
            notes: specialRequests || `Cotización web ${reservationCode}`,
          })
          hostfullyLeadUid = leadRes.leadUid
        } catch (err) {
          console.warn(
            `[Quote API] Hostfully lead skipped for ${reservationCode}:`,
            err instanceof Error ? err.message : 'unknown error'
          )
        }
      }

      try {
        const supabase = createAdminClient()
        const { data, error: dbError } = await supabase
          .from('reservations')
          .insert({
            hostfully_uid: propertyUid,
            hostfully_lead_uid: hostfullyLeadUid,
            guest_name: resolvedGuestName,
            guest_email: guestEmail,
            guest_phone: guestPhone || null,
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
            payment_method: 'pasarela_pendiente',
            special_requests: specialRequests || null,
          })
          .select('id, status, payment_status, payment_method, created_at')
          .single()

        if (dbError) {
          console.warn(
            `[Quote API] Supabase insert warning for ${reservationCode}:`,
            dbError.message
          )
        } else {
          reservation = data
        }
      } catch (err) {
        console.warn(
          `[Quote API] Supabase persistence skipped for ${reservationCode}:`,
          err instanceof Error ? err.message : 'unknown error'
        )
      }

      if (!hostfullyLeadUid && !reservation) {
        console.error(
          `[Quote API] Total persistence failure for ${reservationCode}`
        )
        return NextResponse.json(
          {
            error:
              'No se pudo registrar la cotización en el sistema PMS ni en la base de datos. Por favor intente nuevamente.',
            reservationCode,
          },
          { status: 502 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      reservationCode,
      hostfullyLeadUid,
      reservation,
      pricing,
    })
  } catch (err: unknown) {
    console.error(
      '[Quote API Error]:',
      err instanceof Error ? err.message : 'unknown error'
    )
    return NextResponse.json(
      { error: 'Error generando pre-reserva' },
      { status: 500 }
    )
  }
}
