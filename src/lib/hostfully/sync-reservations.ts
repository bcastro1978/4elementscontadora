import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { diffNightsYYYYMMDD } from '@/lib/date-utils'
import type { HostfullyLeadRecord } from '@/lib/hostfully/client'
import { createAdminClient } from '@/lib/supabase/server'

export interface SyncReservationsResult {
  totalProcessed: number
  inserted: number
  updated: number
  skipped: number
}

function mapLeadStatusToDb(status: string): string {
  const s = status.toUpperCase()
  if (s === 'CANCELLED' || s === 'DECLINED' || s === 'CLOSED' || s === 'DUPLICATE') {
    return 'cancelada'
  }
  if (s === 'BOOKED' || s === 'CONFIRMED') {
    return 'confirmada'
  }
  if (s === 'INQUIRY' || s === 'NEW') {
    return 'cotizacion'
  }
  return 'pendiente'
}

export function mapLeadToReservationRow(lead: HostfullyLeadRecord) {
  const first = lead.guestInformation?.firstName || ''
  const last = lead.guestInformation?.lastName || ''
  const guestName = `${first} ${last}`.trim() || 'Huésped Hostfully'
  const guestEmail = lead.guestInformation?.email?.trim() || 'sin-email@hostfully.local'
  const guestPhone = lead.guestInformation?.phone?.trim() || null
  const checkIn = lead.checkInLocalDate!
  const checkOut = lead.checkOutLocalDate!
  const nightsCount = Math.max(1, diffNightsYYYYMMDD(checkIn, checkOut))
  const guestsCount = Math.max(
    1,
    Number(lead.guestInformation?.numberOfGuests ?? lead.guestInformation?.adults ?? 1) || 1
  )
  const totalPrice = Number(lead.totalAmount) > 0 ? Number(lead.totalAmount) : 0
  const dbStatus = mapLeadStatusToDb(lead.status)
  const paymentStatus =
    dbStatus === 'confirmada'
      ? 'confirmado_pms'
      : dbStatus === 'cancelada'
        ? 'cancelado'
        : 'pendiente'
  const refPrefix = lead.externalBookingId ? `[Ref: ${lead.externalBookingId}] ` : ''
  const specialRequests = `${refPrefix}${lead.notes || ''}`.trim() || null

  return {
    hostfully_uid: lead.propertyUid,
    hostfully_lead_uid: lead.uid,
    guest_name: guestName,
    guest_email: guestEmail,
    guest_phone: guestPhone,
    check_in_date: checkIn,
    check_out_date: checkOut,
    guests_count: guestsCount,
    nights_count: nightsCount,
    base_price: totalPrice,
    cleaning_fee: 0,
    taxes: 0,
    service_fee: 0,
    total_price: totalPrice,
    currency: (lead.currency || 'USD').slice(0, 3).toUpperCase(),
    status: dbStatus,
    payment_status: paymentStatus,
    payment_method: 'hostfully_sync',
    special_requests: specialRequests,
    updated_at: new Date().toISOString(),
  }
}

/**
 * Sincroniza un conjunto de leads de Hostfully hacia `public.reservations` en Supabase,
 * actualizando los existentes por `hostfully_lead_uid` e insertando los nuevos.
 */
export async function syncHostfullyLeadsToSupabase(
  leads: HostfullyLeadRecord[]
): Promise<SyncReservationsResult> {
  const validLeads = leads.filter(
    (l) =>
      Boolean(l.uid) &&
      HOSTFULLY_SCOPED_UIDS.includes(l.propertyUid) &&
      Boolean(l.checkInLocalDate) &&
      Boolean(l.checkOutLocalDate)
  )

  const skipped = leads.length - validLeads.length
  if (validLeads.length === 0) {
    return { totalProcessed: 0, inserted: 0, updated: 0, skipped }
  }

  const supabase = createAdminClient()
  const leadUids = validLeads.map((l) => l.uid)

  const { data: existingRows, error: selectError } = await supabase
    .from('reservations')
    .select('id, hostfully_lead_uid')
    .in('hostfully_lead_uid', leadUids)

  if (selectError) {
    throw new Error(`Error consultando reservas en Supabase: ${selectError.message}`)
  }

  const existingIdByLeadUid = new Map<string, string>()
  for (const row of existingRows || []) {
    if (row.hostfully_lead_uid) {
      existingIdByLeadUid.set(String(row.hostfully_lead_uid), String(row.id))
    }
  }

  const toInsert: ReturnType<typeof mapLeadToReservationRow>[] = []
  const toUpdate: { id: string; payload: ReturnType<typeof mapLeadToReservationRow> }[] = []

  for (const lead of validLeads) {
    const payload = mapLeadToReservationRow(lead)
    const existingId = existingIdByLeadUid.get(lead.uid)
    if (existingId) {
      toUpdate.push({ id: existingId, payload })
    } else {
      toInsert.push(payload)
    }
  }

  let inserted = 0
  if (toInsert.length > 0) {
    const BATCH = 50
    for (let i = 0; i < toInsert.length; i += BATCH) {
      const chunk = toInsert.slice(i, i + BATCH)
      const { error: insertError } = await supabase.from('reservations').insert(chunk)
      if (insertError) {
        throw new Error(`Error insertando reservas en Supabase: ${insertError.message}`)
      }
      inserted += chunk.length
    }
  }

  let updated = 0
  for (const item of toUpdate) {
    const { error: updateError } = await supabase
      .from('reservations')
      .update(item.payload)
      .eq('id', item.id)
    if (updateError) {
      throw new Error(`Error actualizando reserva en Supabase: ${updateError.message}`)
    }
    updated++
  }

  return {
    totalProcessed: validLeads.length,
    inserted,
    updated,
    skipped,
  }
}

export async function markReservationCancelledInSupabase(leadUid: string): Promise<boolean> {
  if (!leadUid) return false
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('reservations')
    .update({ status: 'cancelada', updated_at: new Date().toISOString() })
    .eq('hostfully_lead_uid', leadUid)

  if (error) {
    throw new Error(`Error marcando reserva cancelada en Supabase: ${error.message}`)
  }
  return true
}
