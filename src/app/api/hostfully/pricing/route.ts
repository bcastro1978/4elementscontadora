import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { getTodayYYYYMMDD, isValidYYYYMMDD } from '@/lib/date-utils'
import { calculateDetailedPricing } from '@/lib/hostfully/pricing-service'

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
    const promoCode =
      typeof body.promoCode === 'string' ? body.promoCode.trim() : undefined
    const guestsRaw = body.guests === undefined ? 2 : body.guests

    if (!propertyUid || !checkIn || !checkOut) {
      return NextResponse.json(
        { error: 'propertyUid, checkIn y checkOut son requeridos' },
        { status: 400 }
      )
    }

    if (!HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) {
      return NextResponse.json(
        { error: `propertyUid "${propertyUid}" no es válido o no está autorizado` },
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

    const breakdown = await calculateDetailedPricing({
      propertyUid,
      checkIn,
      checkOut,
      guests: guestsRaw,
      promoCode,
    })

    return NextResponse.json(breakdown)
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Error calculando tarifa'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
