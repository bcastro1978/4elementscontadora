import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { fetchHostfullyLeadByUid } from '@/lib/hostfully/client'
import {
  markReservationCancelledInSupabase,
  syncHostfullyLeadsToSupabase,
} from '@/lib/hostfully/sync-reservations'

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

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: 'hostfully-webhook',
    status: 'listening',
  })
}

/**
 * Webhook receptor para eventos de Hostfully v3.2 (NEW_BOOKING, UPDATED_BOOKING, CANCELLED_BOOKING, etc.).
 * Consulta el lead autoritativo en Hostfully y lo sincroniza en `public.reservations` en Supabase.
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
    return NextResponse.json({ ok: true, ignored: true, reason: 'agency_mismatch' })
  }

  if (propertyUid && !HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) {
    return NextResponse.json({ ok: true, ignored: true, reason: 'property_out_of_scope' })
  }

  if (!leadUid) {
    return NextResponse.json({ ok: true, ignored: true, reason: 'missing_lead_uid', eventType })
  }

  try {
    if (eventType.includes('DELETED')) {
      await markReservationCancelledInSupabase(leadUid)
      return NextResponse.json({ ok: true, action: 'cancelled', leadUid, eventType })
    }

    const lead = await fetchHostfullyLeadByUid(leadUid)
    if (!lead) {
      await markReservationCancelledInSupabase(leadUid)
      return NextResponse.json({
        ok: true,
        action: 'ignored_or_cancelled',
        leadUid,
        eventType,
      })
    }

    const result = await syncHostfullyLeadsToSupabase([lead])
    return NextResponse.json({
      ok: true,
      eventType,
      leadUid,
      ...result,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook sync error'
    console.error('[Hostfully Webhook] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
