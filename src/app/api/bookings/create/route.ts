import { NextRequest, NextResponse } from 'next/server'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'
import { createHostfullyLead, isHostfullyConfigured } from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'
import { PROPERTIES_INVENTORY } from '@/lib/constants/properties'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      propertyUid,
      checkIn,
      checkOut,
      guests,
      firstName,
      lastName,
      email,
      phone,
      transportOption,
      specialRequests,
      paymentMethod,
      cardLast4,
    } = body

    if (!propertyUid || !checkIn || !checkOut || !firstName || !email) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios para procesar la reserva.' },
        { status: 400 }
      )
    }

    // 1. Calculate final pricing
    const pricing = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: Number(guests) || 2,
    })

    // 2. Generate official confirmation code
    const randomNum = Math.floor(10000 + Math.random() * 90000)
    const reservationCode = `4EL-RES-${randomNum}`

    // 3. Create Hostfully Lead if configured
    let hostfullyLeadUid: string | null = null
    if (isHostfullyConfigured()) {
      try {
        const leadRes = await createHostfullyLead({
          propertyUid,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          firstName,
          lastName: lastName || '-',
          email,
          phoneNumber: phone,
          adultCount: Number(guests) || 2,
          notes: `[Reserva Directa 4 Elements Web - ${reservationCode}] Traslado: ${transportOption || 'No especificado'}. Notas: ${specialRequests || 'Ninguna'}`,
        })
        hostfullyLeadUid = leadRes?.uid || null
      } catch (e) {
        console.warn('[Booking Create] Hostfully lead creation skipped or error:', e)
      }
    }

    // 4. Save to Supabase inquiries / bookings if table exists
    try {
      const supabase = createAdminClient()
      await supabase.from('inquiries').insert([
        {
          name: `${firstName} ${lastName}`.trim(),
          email,
          phone: phone || null,
          category: 'direct_booking',
          status: 'confirmed',
          message: JSON.stringify({
            reservationCode,
            propertyUid,
            checkIn,
            checkOut,
            guests,
            transportOption,
            specialRequests,
            paymentMethod,
            cardLast4: cardLast4 || '4242',
            totalPrice: pricing.totalPrice,
            hostfullyLeadUid,
          }),
        },
      ])
    } catch (e) {
      console.warn('[Booking Create] Supabase log skipped:', e)
    }

    return NextResponse.json({
      success: true,
      reservationCode,
      propertyUid,
      propertyName: pricing.propertyName,
      checkIn,
      checkOut,
      nights: pricing.nights,
      guests,
      pricing: {
        basePrice: pricing.basePrice,
        cleaningFee: pricing.cleaningFee,
        taxes: pricing.taxes,
        totalPrice: pricing.totalPrice,
        currency: pricing.currency,
      },
      guest: {
        firstName,
        lastName,
        email,
        phone,
      },
      transportOption,
      specialRequests,
      createdAt: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('[Booking Create Error]:', error)
    return NextResponse.json(
      { error: error.message || 'Error al procesar la reserva' },
      { status: 500 }
    )
  }
}
