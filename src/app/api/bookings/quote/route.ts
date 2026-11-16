import { NextRequest, NextResponse } from 'next/server'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
import {
  createHostfullyLead,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      propertyUid,
      checkIn,
      checkOut,
      guests,
      guestName,
      guestEmail,
      guestPhone,
      specialRequests,
    } = body

    if (!propertyUid || !checkIn || !checkOut || !guestName || !guestEmail) {
      return NextResponse.json(
        {
          error:
            'Faltan campos obligatorios (propertyUid, checkIn, checkOut, guestName, guestEmail).',
        },
        { status: 400 }
      )
    }

    const pricing = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: Number(guests) || 2,
    })

    if (!pricing.canBook) {
      return NextResponse.json(
        {
          error:
            pricing.errors[0] ||
            'Las fechas seleccionadas no cumplen los requisitos de disponibilidad o estancia mínima.',
          pricing,
        },
        { status: 422 }
      )
    }

    let hostfullyLeadUid: string | null = null
    if (isHostfullyConfigured()) {
      try {
        const [firstName, ...rest] = guestName.trim().split(' ')
        const lastName = rest.join(' ') || '-'
        const leadRes = await createHostfullyLead({
          propertyUid,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          adultCount: Number(guests) || 2,
          firstName,
          lastName,
          email: guestEmail,
          phone: guestPhone,
          notes: specialRequests,
        })
        hostfullyLeadUid = (leadRes as any)?.lead?.uid || null
      } catch (err) {
        console.warn('[Quote API] No se pudo crear lead en Hostfully:', err)
      }
    }

    const supabase = createAdminClient()
    const { data: reservation, error: dbError } = await supabase
      .from('reservations')
      .insert({
        hostfully_uid: propertyUid,
        hostfully_lead_uid: hostfullyLeadUid,
        guest_name: guestName,
        guest_email: guestEmail,
        guest_phone: guestPhone || null,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guests_count: Number(guests) || 2,
        nights_count: pricing.nights,
        base_price: pricing.basePrice,
        cleaning_fee: pricing.cleaningFee,
        taxes: pricing.taxes,
        service_fee: 0,
        total_price: pricing.totalPrice,
        currency: pricing.currency,
        status: 'pendiente',
        payment_status: 'pendiente',
        payment_method: 'pasarela_pendiente',
        special_requests: specialRequests || null,
      })
      .select()
      .single()

    if (dbError) {
      throw new Error(dbError.message)
    }

    return NextResponse.json({
      success: true,
      reservation,
      pricing,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Error generando pre-reserva' },
      { status: 500 }
    )
  }
}
