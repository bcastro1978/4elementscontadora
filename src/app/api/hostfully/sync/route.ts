import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import {
  fetchHostfullyCalendar,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    if (!isHostfullyConfigured()) {
      return NextResponse.json(
        {
          synced: false,
          message:
            'HOSTFULLY_API_KEY no configurada aún en .env.local. Sincronización omitida.',
        },
        { status: 200 }
      )
    }

    const from = new Date().toISOString().split('T')[0]
    const to = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0]

    const supabase = createAdminClient()
    const results: Array<{ uid: string; syncedDays: number; error?: string }> = []

    for (const uid of HOSTFULLY_SCOPED_UIDS) {
      try {
        const entries = await fetchHostfullyCalendar(uid, from, to)
        if (entries.length > 0) {
          const rows = entries.map((e) => ({
            hostfully_uid: uid,
            date: e.date,
            is_available: !e.availability?.unavailable,
            price: e.pricing?.value || 0,
            min_stay: e.availability?.minimumStayLength || 1,
            source: 'hostfully',
            updated_at: new Date().toISOString(),
          }))

          const { error } = await supabase
            .from('property_calendar')
            .upsert(rows, { onConflict: 'hostfully_uid,date' })

          if (error) throw error
        }
        results.push({ uid, syncedDays: entries.length })
      } catch (err: any) {
        results.push({ uid, syncedDays: 0, error: err.message })
      }
    }

    return NextResponse.json({
      synced: true,
      range: { from, to },
      results,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Error en sincronización Hostfully' },
      { status: 500 }
    )
  }
}
