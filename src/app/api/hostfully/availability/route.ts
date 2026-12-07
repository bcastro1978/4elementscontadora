import { NextRequest, NextResponse } from 'next/server'
import {
  HOSTFULLY_SCOPED_UIDS,
  PROPERTIES_INVENTORY,
  VILLA_GROUPS,
  VillaGroupKey,
} from '@/lib/constants/properties'
import {
  diffNightsYYYYMMDD,
  getTodayYYYYMMDD,
  isValidYYYYMMDD,
} from '@/lib/date-utils'
import {
  fetchHostfullyCalendarsBatch,
  HostfullyCalendarEntry,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import {
  calculateDetailedPricing,
  PricingBreakdown,
} from '@/lib/hostfully/pricing-service'

const VALID_FILTERS = new Set<string>([
  'any',
  'compound',
  'water',
  'fire',
  'air',
  'earth',
])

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

    const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : ''
    const checkOut =
      typeof body.checkOut === 'string' ? body.checkOut.trim() : ''
    const guestsRaw = body.guests === undefined ? 1 : body.guests
    const villaFilterRaw =
      typeof body.villaFilter === 'string'
        ? body.villaFilter.trim().toLowerCase()
        : 'any'

    if (!checkIn || !checkOut) {
      return NextResponse.json(
        { error: 'checkIn y checkOut son requeridos' },
        { status: 400 }
      )
    }

    if (!isValidYYYYMMDD(checkIn) || !isValidYYYYMMDD(checkOut)) {
      return NextResponse.json(
        { error: 'checkIn y checkOut deben tener formato YYYY-MM-DD válido' },
        { status: 400 }
      )
    }

    const today = getTodayYYYYMMDD()
    if (checkIn < today) {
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

    if (!VALID_FILTERS.has(villaFilterRaw)) {
      return NextResponse.json(
        { error: `villaFilter inválido: "${villaFilterRaw}"` },
        { status: 400 }
      )
    }

    const nights = diffNightsYYYYMMDD(checkIn, checkOut)
    const guests = guestsRaw
    const groupsToEvaluate =
      villaFilterRaw === 'any'
        ? VILLA_GROUPS
        : VILLA_GROUPS.filter((g) => g.key === (villaFilterRaw as VillaGroupKey))

    // Única llamada batch para los 7 UIDs (con caché de 5m)
    let calendarsMap: Record<string, HostfullyCalendarEntry[]> = {}
    if (isHostfullyConfigured()) {
      try {
        calendarsMap = await fetchHostfullyCalendarsBatch(
          HOSTFULLY_SCOPED_UIDS,
          checkIn,
          checkOut
        )
      } catch (err) {
        console.warn(
          '[Availability API] Batch calendar fallback:',
          err instanceof Error ? err.message : 'unknown error'
        )
      }
    }

    const options = await Promise.all(
      groupsToEvaluate.map(async (group) => {
        if (group.key === 'air' || group.key === 'earth') {
          const flats = group.uids.map(
            (uid) =>
              PROPERTIES_INVENTORY.find((p) => p.hostfullyUid === uid)!
          )

          const flatPricings: PricingBreakdown[] = await Promise.all(
            flats.map((flat) =>
              calculateDetailedPricing({
                propertyUid: flat.hostfullyUid,
                checkIn,
                checkOut,
                guests,
                calendarsMap,
              })
            )
          )

          const units = flats.map((flat, idx) => {
            const p = flatPricings[idx]
            return {
              propertyUid: flat.hostfullyUid,
              labelKey: flat.unitLabelKey!,
              maxPax: p.maxPax,
              available: p.available,
              canBook: p.canBook,
              ...(p.unavailableReason ? { reason: p.unavailableReason } : {}),
              pricing: p,
            }
          })

          // Solo incluir en availableUnitUids las unidades disponibles que además soportan los huéspedes solicitados
          const availableUnitUids = units
            .filter((u) => u.available && guests <= u.maxPax)
            .map((u) => u.propertyUid)

          const selectedUnit =
            units.find((u) => u.canBook) ??
            units.find((u) => u.available && guests <= u.maxPax) ??
            units.find((u) => guests <= u.maxPax) ??
            units[0]

          const groupMaxPax = Math.max(...units.map((u) => u.maxPax))
          const anyCanBook = units.some((u) => u.canBook)
          const anyFitsAndAvailable = availableUnitUids.length > 0

          return {
            key: group.key,
            propertyUid: selectedUnit.propertyUid,
            availableUnitUids,
            units,
            maxPax: groupMaxPax,
            available: anyFitsAndAvailable,
            canBook: anyCanBook,
            ...(selectedUnit.pricing.unavailableReason && !anyCanBook
              ? { unavailableReason: selectedUnit.pricing.unavailableReason }
              : {}),
            minStay: selectedUnit.pricing.minStay,
            pricing: selectedUnit.pricing,
            source: selectedUnit.pricing.source,
          }
        }

        // Single-UID options: compound, water, fire
        const uid = group.uids[0]
        const pricing = await calculateDetailedPricing({
          propertyUid: uid,
          checkIn,
          checkOut,
          guests,
          calendarsMap,
        })

        const availableForGroup =
          pricing.available && guests <= pricing.maxPax
        const availableUnitUids = availableForGroup ? [uid] : []

        return {
          key: group.key,
          propertyUid: uid,
          availableUnitUids,
          maxPax: pricing.maxPax,
          available: availableForGroup,
          canBook: pricing.canBook,
          ...(pricing.unavailableReason
            ? { unavailableReason: pricing.unavailableReason }
            : {}),
          minStay: pricing.minStay,
          pricing,
          source: pricing.source,
        }
      })
    )

    return NextResponse.json({
      checkIn,
      checkOut,
      nights,
      guests,
      options,
    })
  } catch (err: unknown) {
    console.error(
      '[Availability API Error]:',
      err instanceof Error ? err.message : 'unknown error'
    )
    return NextResponse.json(
      { error: 'Error evaluando disponibilidad' },
      { status: 500 }
    )
  }
}
