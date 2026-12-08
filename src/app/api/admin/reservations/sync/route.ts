import { NextResponse } from 'next/server'
import { fetchHostfullyLeads, isHostfullyConfigured } from '@/lib/hostfully/client'
import { syncHostfullyLeadsToSupabase } from '@/lib/hostfully/sync-reservations'

export const dynamic = 'force-dynamic'

/**
 * Sincronización manual/bajo demanda de todas las reservas de Hostfully hacia Supabase.
 * Protegido por middleware de Supabase Auth (/api/admin/*).
 */
export async function POST() {
  if (!isHostfullyConfigured()) {
    return NextResponse.json(
      { error: 'Hostfully no está configurado en el entorno.' },
      { status: 503 }
    )
  }

  try {
    const leads = await fetchHostfullyLeads({ limit: 500 })
    const result = await syncHostfullyLeadsToSupabase(leads)
    return NextResponse.json({
      ok: true,
      fetchedFromHostfully: leads.length,
      ...result,
      syncedAt: new Date().toISOString(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error sincronizando reservas'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
