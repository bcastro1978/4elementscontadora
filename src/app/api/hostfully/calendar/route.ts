import { NextRequest, NextResponse } from 'next/server'
import {
  assertScopedUid,
  fetchHostfullyCalendarsBatch,
  getPropertyBookingSettings,
  HostfullyCalendarEntry,
  isHostfullyConfigured,
  isMasterUid,
} from '@/lib/hostfully/client'
import { computeCrossBlockedDates } from '@/lib/hostfully/pricing-service'
import { createAdminClient } from '@/lib/supabase/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import {
  addDaysYYYYMMDD,
  getTodayYYYYMMDD,
  isValidYYYYMMDD,
} from '@/lib/date-utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const propertyUid = searchParams.get('propertyUid')
    const from = searchParams.get('from') || getTodayYYYYMMDD()
    const to = searchParams.get('to') || addDaysYYYYMMDD(from, 90)

    if (!propertyUid) {
      return NextResponse.json(
        { error: 'propertyUid es requerido' },
        { status: 400 }
      )
    }

    assertScopedUid(propertyUid)

    if (!isValidYYYYMMDD(from) || !isValidYYYYMMDD(to) || to < from) {
      return NextResponse.json(
        { error: 'Rango de fechas inválido (se requiere YYYY-MM-DD y to >= from)' },
        { status: 400 }
      )
    }

    const crossBlockReason = isMasterUid(propertyUid)
      ? 'CHILD_UNIT_BOOKED'
      : 'MASTER_COMPLEX_BOOKED'

    let blockedByPeer = new Set<string>()

    // 1. Live Hostfully (batch con cross-blocking mutuo sobre los 7 UIDs)
    if (isHostfullyConfigured()) {
      try {
        const [calendarsMap, bookingSettings] = await Promise.all([
          fetchHostfullyCalendarsBatch(HOSTFULLY_SCOPED_UIDS, from, to),
          getPropertyBookingSettings(propertyUid),
        ])

        blockedByPeer = computeCrossBlockedDates(propertyUid, calendarsMap)

        const rawEntries = calendarsMap[propertyUid] || []
        if (rawEntries.length > 0) {
          const entries: HostfullyCalendarEntry[] = rawEntries.map((entry) => {
            if (
              blockedByPeer.has(entry.date) &&
              !entry.availability?.unavailable
            ) {
              return {
                ...entry,
                availability: {
                  ...entry.availability,
                  unavailable: true,
                  availableForCheckIn: false,
                  unavailabilityReason: crossBlockReason,
                },
              }
            }
            return entry
          })

          return NextResponse.json({
            propertyUid,
            from,
            to,
            source: 'hostfully_live',
            maxGuests: bookingSettings?.maxGuests ?? null,
            entries,
          })
        }
      } catch (err) {
        console.warn(
          '[Calendar API] Hostfully fallback:',
          err instanceof Error ? err.message : 'unknown error'
        )
      }
    }

    // 2. Supabase cache (envuelto en try/catch por resiliencia)
    try {
      const supabase = createAdminClient()
      const { data: calRows } = await supabase
        .from('property_calendar')
        .select('hostfully_uid, date, is_available, price, min_stay')
        .in('hostfully_uid', HOSTFULLY_SCOPED_UIDS)
        .gte('date', from)
        .lte('date', to)

      if (calRows && calRows.length > 0) {
        const supabaseCalendarsMap: Record<string, HostfullyCalendarEntry[]> =
          {}
        for (const row of calRows) {
          if (!supabaseCalendarsMap[row.hostfully_uid]) {
            supabaseCalendarsMap[row.hostfully_uid] = []
          }
          supabaseCalendarsMap[row.hostfully_uid].push({
            date: row.date,
            pricing: { currency: 'USD', value: Number(row.price) },
            availability: {
              unavailable: !row.is_available,
              availableForCheckIn: Boolean(row.is_available),
              availableForCheckOut: true,
              minimumStayLength: row.min_stay || 1,
            },
          })
        }

        blockedByPeer = computeCrossBlockedDates(
          propertyUid,
          supabaseCalendarsMap
        )

        const ownRows = calRows.filter(
          (row) => row.hostfully_uid === propertyUid
        )
        if (ownRows.length > 0) {
          const entries: HostfullyCalendarEntry[] = ownRows.map((row) => {
            const peerBlocked = blockedByPeer.has(row.date)
            const unavailable = !row.is_available || peerBlocked
            return {
              date: row.date,
              pricing: { currency: 'USD', value: Number(row.price) },
              availability: {
                unavailable,
                unavailabilityReason: peerBlocked
                  ? crossBlockReason
                  : undefined,
                availableForCheckIn: !unavailable,
                availableForCheckOut: true,
                minimumStayLength: row.min_stay || 1,
              },
            }
          })
          return NextResponse.json({
            propertyUid,
            from,
            to,
            source: 'supabase_cache',
            entries,
          })
        }
      }
    } catch (err) {
      console.warn(
        '[Calendar API] Supabase fallback to default rates:',
        err instanceof Error ? err.message : 'unknown error'
      )
    }

    // 3. Sin datos disponibles (incluyendo bloqueos cruzados si los hubiera; sin tarifas quemadas)
    const syntheticEntries: HostfullyCalendarEntry[] = Array.from(blockedByPeer)
      .sort()
      .map((date) => ({
        date,
        pricing: { currency: 'USD', value: 0 },
        availability: {
          unavailable: true,
          unavailabilityReason: crossBlockReason,
          availableForCheckIn: false,
          availableForCheckOut: true,
          minimumStayLength: 1,
        },
      }))

    return NextResponse.json({
      propertyUid,
      from,
      to,
      source: 'unavailable',
      entries: syntheticEntries,
    })
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Error consultando calendario'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
