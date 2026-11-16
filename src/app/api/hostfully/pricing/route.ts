import { NextRequest, NextResponse } from 'next/server'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { propertyUid, checkIn, checkOut, guests } = body

    if (!propertyUid || !checkIn || !checkOut) {
      return NextResponse.json(
        { error: 'propertyUid, checkIn y checkOut son requeridos' },
        { status: 400 }
      )
    }

    const breakdown = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: Number(guests) || 2,
    })

    return NextResponse.json(breakdown)
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Error calculando tarifa' },
      { status: 400 }
    )
  }
}
