import { NextRequest, NextResponse } from 'next/server'
import {
  assertScopedUid,
  fetchHostfullyCalendar,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'
import { PROPERTIES_INVENTORY } from '@/lib/constants/properties'

const DEFAULT_RATE_MAP: Record<'master' | 'villa' | 'flat', number> = {
  master: 2800,
  villa: 750,
  flat: 320,
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const propertyUid = searchParams.get('propertyUid')
    const from =
      searchParams.get('from') || new Date().toISOString().split('T')[0]
    const to =
      searchParams.get('to') ||
      new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

    if (!propertyUid) {
      return NextResponse.json(
        { error: 'propertyUid es requerido' },
        { status: 400 }
      )
    }

    assertScopedUid(propertyUid)

    // 1. Live Hostfully
    if (isHostfullyConfigured()) {
      try {
        const entries = await fetchHostfullyCalendar(propertyUid, from, to)
        if (entries.length > 0) {
          return NextResponse.json({
            propertyUid,
            from,
            to,
            source: 'hostfully_live',
            entries,
          })
        }
      } catch (err) {
        console.warn('[Calendar API] Hostfully fallback:', err)
      }
    }

    // 2. Supabase cache
    const supabase = createAdminClient()
    const { data: calRows } = await supabase
      .from('property_calendar')
      .select('date, is_available, price, min_stay')
      .eq('hostfully_uid', propertyUid)
      .gte('date', from)
      .lte('date', to)

    if (calRows && calRows.length > 0) {
      const entries = calRows.map((row) => ({
        date: row.date,
        pricing: { currency: 'USD', value: Number(row.price) },
        availability: {
          unavailable: !row.is_available,
          availableForCheckIn: Boolean(row.is_available),
          availableForCheckOut: true,
          minimumStayLength: row.min_stay || 1,
        },
      }))
      return NextResponse.json({
        propertyUid,
        from,
        to,
        source: 'supabase_cache',
        entries,
      })
    }

    // 3. Default rates response
    const propInfo = PROPERTIES_INVENTORY.find(
      (p) => p.hostfullyUid === propertyUid
    )!
    const defaultRate = DEFAULT_RATE_MAP[propInfo.type]

    return NextResponse.json({
      propertyUid,
      from,
      to,
      source: 'default_rates',
      defaultDailyRate: defaultRate,
      entries: [],
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Error consultando calendario' },
      { status: 400 }
    )
  }
}
