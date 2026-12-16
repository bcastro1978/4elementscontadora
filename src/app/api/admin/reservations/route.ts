import { NextResponse } from 'next/server'
import {
  HOSTFULLY_SCOPED_UIDS,
  PROPERTIES_INVENTORY,
} from '@/lib/constants/properties'
import { diffNightsYYYYMMDD, getTodayYYYYMMDD } from '@/lib/date-utils'
import {
  fetchHostfullyLeads,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export interface AdminReservationItem {
  id: string
  code: string
  hostfullyLeadUid: string | null
  propertyUid: string
  villaName: string
  villaKey: string
  guestName: string
  guestEmail: string
  guestPhone: string
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  totalPrice: number
  currency: string
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
  paymentStatus: string
  source: 'supabase' | 'hostfully' | 'synced'
  channel: string
  createdAt: string
  specialRequests?: string
}

function prettyChannel(raw: string | null | undefined): string {
  if (!raw) return 'Hostfully (directo)'
  const cleaned = raw.replace(/[_-]+/g, ' ').trim().toLowerCase()
  if (!cleaned) return 'Hostfully (directo)'
  if (cleaned.includes('airbnb')) return 'Airbnb'
  if (cleaned.includes('booking')) return 'Booking.com'
  if (cleaned.includes('vrbo') || cleaned.includes('homeaway')) return 'Vrbo'
  if (cleaned.includes('expedia')) return 'Expedia'
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase())
}

function mapHostfullyStatus(
  status: string,
  checkOut: string | null,
  today: string
): AdminReservationItem['status'] {
  const s = status.toUpperCase()
  if (s === 'CANCELLED' || s === 'DECLINED' || s === 'CLOSED' || s === 'DUPLICATE') {
    return 'cancelled'
  }
  if (s === 'BOOKED' || s === 'CONFIRMED') {
    if (checkOut && checkOut < today) return 'completed'
    return 'confirmed'
  }
  return 'pending'
}

function mapSupabaseStatus(
  status: string,
  checkOut: string,
  today: string
): AdminReservationItem['status'] {
  const s = status.toLowerCase()
  if (s === 'cancelada' || s === 'cancelled') return 'cancelled'
  if (s === 'confirmada' || s === 'confirmed') {
    if (checkOut < today) return 'completed'
    return 'confirmed'
  }
  return 'pending'
}

export async function GET() {
  const today = getTodayYYYYMMDD()
  const warnings: string[] = []
  let hostfullyOk = false
  let supabaseOk = false

  const [leadsRes, dbRes] = await Promise.allSettled([
    isHostfullyConfigured() ? fetchHostfullyLeads({ limit: 500 }) : Promise.resolve([]),
    (async () => {
      const supabase = createAdminClient()
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .in('hostfully_uid', HOSTFULLY_SCOPED_UIDS)
        .order('created_at', { ascending: false })
        .limit(500)
      if (error) throw new Error(error.message)
      return data || []
    })(),
  ])

  const leads =
    leadsRes.status === 'fulfilled'
      ? ((hostfullyOk = isHostfullyConfigured()), leadsRes.value)
      : (warnings.push(
          `Hostfully: ${leadsRes.reason instanceof Error ? leadsRes.reason.message : 'no disponible'}`
        ),
        [])

  const dbRows =
    dbRes.status === 'fulfilled'
      ? ((supabaseOk = true), dbRes.value)
      : (warnings.push(
          'Supabase no disponible: no se pudo conectar con la base de datos, por lo que las reservas creadas desde la web no se incluyen. Las reservas de Hostfully sí se muestran.'
        ),
        [])

  const propByUid = new Map(
    PROPERTIES_INVENTORY.map((p) => [p.hostfullyUid, p])
  )

  const byLeadUid = new Map<string, AdminReservationItem>()
  const merged: AdminReservationItem[] = []

  for (const row of dbRows) {
    const prop = propByUid.get(row.hostfully_uid)
    const leadUid = row.hostfully_lead_uid || null
    const refMatch =
      typeof row.special_requests === 'string'
        ? row.special_requests.match(/\[Ref:\s*([^\]]+)\]/)
        : null
    const code =
      refMatch?.[1] ||
      (leadUid ? `HF-${leadUid.slice(0, 8).toUpperCase()}` : `DB-${String(row.id).slice(0, 8).toUpperCase()}`)

    const item: AdminReservationItem = {
      id: String(row.id),
      code,
      hostfullyLeadUid: leadUid,
      propertyUid: row.hostfully_uid,
      villaName: prop?.name || row.hostfully_uid,
      villaKey: prop?.groupKey || 'compound',
      guestName: row.guest_name || 'Huésped',
      guestEmail: row.guest_email || '—',
      guestPhone: row.guest_phone || '—',
      checkIn: row.check_in_date,
      checkOut: row.check_out_date,
      nights: Number(row.nights_count) || 1,
      guests: Number(row.guests_count) || 1,
      totalPrice: Number(row.total_price) || 0,
      currency: row.currency || 'USD',
      status: mapSupabaseStatus(String(row.status || ''), row.check_out_date, today),
      paymentStatus: row.payment_status || 'pendiente',
      source: leadUid ? 'synced' : 'supabase',
      channel: 'Web directa',
      createdAt: row.created_at || '',
      specialRequests: row.special_requests || undefined,
    }

    merged.push(item)
    if (leadUid) byLeadUid.set(leadUid, item)
  }

  for (const lead of leads) {
    if (!lead.uid || !lead.checkInLocalDate || !lead.checkOutLocalDate) continue
    if (byLeadUid.has(lead.uid)) {
      const existing = byLeadUid.get(lead.uid)!
      existing.source = 'synced'
      const hfChannel = prettyChannel(lead.channel || lead.source)
      if (hfChannel) existing.channel = hfChannel

      const hfMapped = mapHostfullyStatus(lead.status, lead.checkOutLocalDate, today)
      if (hfMapped === 'cancelled' && existing.status !== 'cancelled') {
        existing.status = 'cancelled'
        if (supabaseOk) {
          createAdminClient()
            .from('reservations')
            .update({
              status: 'cancelada',
              payment_status: 'cancelado',
              updated_at: new Date().toISOString(),
            })
            .eq('hostfully_lead_uid', lead.uid)
            .then(() => undefined, () => undefined)
        }
      } else if (lead.status === 'BOOKED' && existing.status === 'pending') {
        existing.status = hfMapped
        if (supabaseOk) {
          createAdminClient()
            .from('reservations')
            .update({
              status: 'confirmada',
              updated_at: new Date().toISOString(),
            })
            .eq('hostfully_lead_uid', lead.uid)
            .then(() => undefined, () => undefined)
        }
      }
      if ((lead.totalAmount ?? 0) > 0 && existing.totalPrice <= 0) {
        existing.totalPrice = lead.totalAmount ?? 0
      }
      continue
    }

    const prop = propByUid.get(lead.propertyUid)
    const first = lead.guestInformation?.firstName || ''
    const last = lead.guestInformation?.lastName || ''
    const fullName = `${first} ${last}`.trim() || 'Huésped Hostfully'
    const nights = Math.max(
      1,
      diffNightsYYYYMMDD(lead.checkInLocalDate, lead.checkOutLocalDate)
    )
    const guests =
      Number(
        lead.guestInformation?.numberOfGuests ??
          lead.guestInformation?.adults ??
          1
      ) || 1

    merged.push({
      id: lead.uid,
      code:
        lead.externalBookingId ||
        `HF-${lead.uid.slice(0, 8).toUpperCase()}`,
      hostfullyLeadUid: lead.uid,
      propertyUid: lead.propertyUid,
      villaName: prop?.name || lead.propertyUid,
      villaKey: prop?.groupKey || 'compound',
      guestName: fullName,
      guestEmail: lead.guestInformation?.email || '—',
      guestPhone: lead.guestInformation?.phone || '—',
      checkIn: lead.checkInLocalDate,
      checkOut: lead.checkOutLocalDate,
      nights,
      guests,
      totalPrice: lead.totalAmount ?? 0,
      currency: lead.currency || 'USD',
      status: mapHostfullyStatus(lead.status, lead.checkOutLocalDate, today),
      paymentStatus: lead.status === 'BOOKED' ? 'confirmado_pms' : 'pendiente',
      source: 'hostfully',
      channel: prettyChannel(lead.channel || lead.source),
      createdAt: lead.createdUtcDateTime || lead.checkInLocalDate,
      specialRequests: lead.notes || undefined,
    })
  }

  merged.sort((a, b) => (b.checkIn || '').localeCompare(a.checkIn || ''))

  const activeItems = merged.filter((r) => r.status !== 'cancelled')
  const stats = {
    totalReservations: merged.length,
    activeReservations: activeItems.length,
    confirmedReservations: merged.filter((r) => r.status === 'confirmed').length,
    pendingReservations: merged.filter((r) => r.status === 'pending').length,
    totalRevenue: Math.round(
      activeItems.reduce((acc, r) => acc + (Number(r.totalPrice) || 0), 0) * 100
    ) / 100,
    totalGuests: activeItems.reduce((acc, r) => acc + (Number(r.guests) || 0), 0),
  }

  return NextResponse.json({
    reservations: merged,
    stats,
    sources: { hostfullyOk, supabaseOk },
    warnings,
  })
}
