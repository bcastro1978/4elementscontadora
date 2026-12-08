import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { fetchHostfullyLeadByUid } from '@/lib/hostfully/client'
import {
  markReservationCancelledInSupabase,
  syncHostfullyLeadsToSupabase,
} from '@/lib/hostfully/sync-reservations'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

function isAuthorizedWebhook(request: NextRequest): boolean {
  const secret = process.env.HOSTFULLY_WEBHOOK_SECRET
  if (!secret) return true

  const headerSecret =
    request.headers.get('x-hostfully-webhook-secret') ||
    request.headers.get('x-webhook-secret')
  const querySecret = request.nextUrl.searchParams.get('secret')

  return headerSecret === secret || querySecret === secret
}

async function logWebhookEvent(
  eventType: string,
  payload: Record<string, unknown>,
  status: 'success' | 'ignored' | 'error',
  errorMessage?: string
) {
  try {
    const supabase = createAdminClient()
    await supabase.from('webhook_logs').insert({
      source: 'hostfully',
      event_type: eventType || 'UNKNOWN',
      payload,
      processing_status: status,
      error_message: errorMessage || null,
      processed_at: new Date().toISOString(),
    })
  } catch {
    // Si la tabla webhook_logs aún no existe en Supabase, no interrumpir la sincronización
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: 'hostfully-webhook',
    status: 'listening',
  })
}

/**
 * Webhook receptor para eventos de Hostfully v3.2 (NEW_BOOKING, BOOKING_UPDATED, BOOKING_CANCELLED, etc.).
 * Registra auditoría en `webhook_logs`, consulta el lead autoritativo en Hostfully y lo sincroniza en `public.reservations`.
 */
export async function POST(request: NextRequest) {
  if (!isAuthorizedWebhook(request)) {
    return NextResponse.json({ error: 'Unauthorized webhook' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  const eventType = String(
    body.event_type || body.eventType || body.event || ''
  ).toUpperCase()
  const agencyUid = String(body.agency_uid || body.agencyUid || '')
  const propertyUid = String(body.property_uid || body.propertyUid || '')
  const leadUid = String(
    body.lead_uid || body.leadUid || body.booking_uid || body.bookingUid || ''
  )

  if (
    process.env.HOSTFULLY_AGENCY_UID &&
    agencyUid &&
    agencyUid !== process.env.HOSTFULLY_AGENCY_UID
  ) {
    await logWebhookEvent(eventType, body, 'ignored', 'agency_mismatch')
    return NextResponse.json({ ok: true, ignored: true, reason: 'agency_mismatch' })
  }

  if (propertyUid && !HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) {
    await logWebhookEvent(eventType, body, 'ignored', 'property_out_of_scope')
    return NextResponse.json({ ok: true, ignored: true, reason: 'property_out_of_scope' })
  }

  if (!leadUid) {
    await logWebhookEvent(eventType, body, 'ignored', 'missing_lead_uid')
    return NextResponse.json({ ok: true, ignored: true, reason: 'missing_lead_uid', eventType })
  }

  try {
    const supabase = createAdminClient()
    const { data: existingRow } = await supabase
      .from('reservations')
      .select('id')
      .eq('hostfully_lead_uid', leadUid)
      .maybeSingle()

    if (!existingRow) {
      await logWebhookEvent(
        eventType,
        body,
        'ignored',
        'external_booking_not_created_on_web'
      )
      return NextResponse.json({
        ok: true,
        ignored: true,
        reason: 'external_booking_not_created_on_web',
        leadUid,
        eventType,
      })
    }

    if (eventType.includes('DELETED')) {
      await markReservationCancelledInSupabase(leadUid)
      await logWebhookEvent(eventType, body, 'success')
      return NextResponse.json({ ok: true, action: 'cancelled', leadUid, eventType })
    }

    const lead = await fetchHostfullyLeadByUid(leadUid)
    if (!lead) {
      await markReservationCancelledInSupabase(leadUid)
      await logWebhookEvent(eventType, body, 'success', 'lead_not_found_or_out_of_scope')
      return NextResponse.json({
        ok: true,
        action: 'ignored_or_cancelled',
        leadUid,
        eventType,
      })
    }

    const result = await syncHostfullyLeadsToSupabase([lead])
    await logWebhookEvent(eventType, body, 'success')
    return NextResponse.json({
      ok: true,
      eventType,
      leadUid,
      ...result,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook sync error'
    console.error('[Hostfully Webhook] Error:', message)
    await logWebhookEvent(eventType, body, 'error', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
