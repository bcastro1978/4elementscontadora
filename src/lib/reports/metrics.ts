import {
  MASTER_PROPERTY_UID,
  PROPERTIES_INVENTORY,
} from '@/lib/constants/properties'

/**
 * Motor de métricas para el reporte del propietario.
 *
 * Reglas de negocio:
 * - Unidades vendibles = 6 (2 villas + 4 flats). El "Complejo Completo" (master) es la
 *   combinación de las 6, por lo que una reserva del complejo vende 6 unidades-noche
 *   por cada noche.
 * - Solo las reservas confirmadas/completadas generan ingreso y ocupación.
 * - Cada reserva se imputa completa (ingreso y noches) a su fecha de check-out: si una
 *   reserva tiene check-in en un mes y check-out en el siguiente, no forma parte del mes
 *   de check-in y se incluye íntegra en el reporte del mes de check-out.
 * - El monto de cada reserva corresponde al valor bruto reportado por Hostfully.
 */

export interface ReportReservationInput {
  id?: string
  code?: string
  guestName?: string
  villaName?: string
  propertyUid: string
  checkIn: string
  checkOut: string
  nights?: number
  guests: number
  totalPrice: number
  currency?: string
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
  channel: string
  createdAt: string
}

export interface ReportReservationRow {
  id: string
  code: string
  guestName: string
  villaName: string
  propertyUid: string
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  totalPrice: number
  currency: string
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
  channel: string
}

export type Granularity = 'day' | 'week' | 'month'

export interface KpiSet {
  revenue: number
  soldNights: number
  blockedNights: number
  availableNights: number
  occupancy: number
  adr: number | null
  revpar: number
  bookings: number
  alos: number | null
  avgBookingValue: number | null
  avgLeadTimeDays: number | null
  avgGuests: number | null
  cancellationRate: number | null
  cancelledBookings: number
  pendingBookings: number
  pendingRevenue: number
}

export interface SeriesPoint {
  key: string
  label: string
  revenue: number
  occupancy: number
  adr: number | null
  revpar: number
  soldNights: number
  availableNights: number
}

export interface PropertyRow extends KpiSet {
  uid: string
  name: string
  type: 'master' | 'villa' | 'flat'
}

export interface ChannelRow {
  channel: string
  revenue: number
  share: number
}

export interface ReportResult {
  range: { from: string; to: string; days: number }
  scope: string
  scopeLabel: string
  unitsInScope: number
  granularity: Granularity
  kpis: KpiSet
  previous: KpiSet
  previousRange: { from: string; to: string }
  series: SeriesPoint[]
  properties: PropertyRow[]
  channels: ChannelRow[]
  statuses: Record<ReportReservationInput['status'], number>
  reservations: ReportReservationRow[]
}

const MS_PER_DAY = 86_400_000
export const SELLABLE_UNITS = PROPERTIES_INVENTORY.filter(
  (p) => p.type !== 'master'
).length

const MONTHS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
]

export function ymdToDayNum(ymd: string): number {
  const [y, m, d] = ymd.slice(0, 10).split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / MS_PER_DAY)
}

export function dayNumToYmd(n: number): string {
  return new Date(n * MS_PER_DAY).toISOString().slice(0, 10)
}

function isActive(status: ReportReservationInput['status']): boolean {
  return status === 'confirmed' || status === 'completed'
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

interface Analysis {
  kpis: KpiSet
  rev: Float64Array
  sold: Float64Array
  blocked: Float64Array
  channelRevenue: Map<string, number>
  statuses: Record<ReportReservationInput['status'], number>
  matchedReservations: ReportReservationRow[]
}

function analyze(
  reservations: ReportReservationInput[],
  fromN: number,
  toN: number,
  scope: string
): Analysis {
  const days = toN - fromN + 1
  const isAll = scope === 'all'
  const units = isAll ? SELLABLE_UNITS : 1

  const rev = new Float64Array(days)
  const sold = new Float64Array(days)
  const blocked = new Float64Array(days)
  const channelRevenue = new Map<string, number>()
  const statuses: Analysis['statuses'] = {
    confirmed: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
  }

  // Reservas atribuidas por fecha de check-out dentro del rango
  let bookingsCount = 0
  let totalNights = 0
  let totalValue = 0
  let totalGuests = 0
  let leadSum = 0
  let leadCount = 0
  let cancelledCount = 0
  let totalAnyStatus = 0
  let pendingCount = 0
  let pendingRevenue = 0

  const matchedReservations: ReportReservationRow[] = []

  for (const r of reservations) {
    if (!r.checkIn || !r.checkOut) continue
    const ci = ymdToDayNum(r.checkIn)
    const co = ymdToDayNum(r.checkOut)
    const nights = co - ci
    if (!Number.isFinite(nights) || nights <= 0) continue

    // Regla de corte: la reserva pertenece al rango de su fecha de check-out
    if (co < fromN || co > toN) continue

    const isMaster = r.propertyUid === MASTER_PROPERTY_UID
    const isOwn = r.propertyUid === scope
    const inScope = isAll || isOwn
    const amount = Number(r.totalPrice) || 0

    if (inScope) {
      matchedReservations.push({
        id: r.id || `${r.propertyUid}-${r.checkIn}-${r.checkOut}`,
        code: r.code || '—',
        guestName: r.guestName || 'Huésped',
        villaName: r.villaName || scopeLabelFor(r.propertyUid),
        propertyUid: r.propertyUid,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        nights,
        guests: Number(r.guests) || 1,
        totalPrice: amount,
        currency: r.currency || 'USD',
        status: r.status,
        channel: r.channel || 'Sin canal',
      })
      statuses[r.status] += 1
      totalAnyStatus += 1
      if (r.status === 'cancelled') cancelledCount += 1
      if (r.status === 'pending') {
        pendingCount += 1
        pendingRevenue += amount
      }
      if (isActive(r.status)) {
        bookingsCount += 1
        totalNights += nights
        totalValue += amount
        totalGuests += Number(r.guests) || 0
        const created = r.createdAt ? r.createdAt.slice(0, 10) : ''
        if (/^\d{4}-\d{2}-\d{2}$/.test(created)) {
          const lead = ci - ymdToDayNum(created)
          if (lead >= 0 && lead < 1500) {
            leadSum += lead
            leadCount += 1
          }
        }
      }
    }

    if (!isActive(r.status)) continue

    let weight = 0
    let revenueCounts = false
    let blockedOnly = false
    if (isAll) {
      weight = isMaster ? SELLABLE_UNITS : 1
      revenueCounts = true
    } else if (isOwn) {
      weight = 1
      revenueCounts = true
    } else if (isMaster) {
      // En vista de una unidad, el complejo bloquea las noches sin ingreso atribuible
      blockedOnly = true
    } else {
      continue
    }

    const idx = co - fromN
    if (blockedOnly) {
      blocked[idx] += nights
    } else if (revenueCounts) {
      rev[idx] += amount
      sold[idx] += nights * weight
      channelRevenue.set(
        r.channel || 'Sin canal',
        (channelRevenue.get(r.channel || 'Sin canal') || 0) + amount
      )
    }
  }

  let revenue = 0
  let soldNights = 0
  let blockedNights = 0
  for (let i = 0; i < days; i++) {
    revenue += rev[i]
    soldNights += sold[i]
    blockedNights += blocked[i]
  }
  const availableNights = days * units
  const occupancy =
    availableNights > 0 ? (soldNights + blockedNights) / availableNights : 0

  const kpis: KpiSet = {
    revenue: round(revenue),
    soldNights: round(soldNights, 0),
    blockedNights: round(blockedNights, 0),
    availableNights,
    occupancy: round(Math.min(1, occupancy), 4),
    adr: soldNights > 0 ? round(revenue / soldNights) : null,
    revpar: availableNights > 0 ? round(revenue / availableNights) : 0,
    bookings: bookingsCount,
    alos: bookingsCount > 0 ? round(totalNights / bookingsCount) : null,
    avgBookingValue: bookingsCount > 0 ? round(totalValue / bookingsCount) : null,
    avgLeadTimeDays: leadCount > 0 ? round(leadSum / leadCount, 0) : null,
    avgGuests: bookingsCount > 0 ? round(totalGuests / bookingsCount, 1) : null,
    cancellationRate:
      totalAnyStatus > 0
        ? round(cancelledCount / totalAnyStatus, 4)
        : null,
    cancelledBookings: cancelledCount,
    pendingBookings: pendingCount,
    pendingRevenue: round(pendingRevenue),
  }

  return {
    kpis,
    rev,
    sold,
    blocked,
    channelRevenue,
    statuses,
    matchedReservations: matchedReservations.sort((a, b) =>
      a.checkOut.localeCompare(b.checkOut)
    ),
  }
}

export function pickGranularity(days: number): Granularity {
  if (days <= 31) return 'day'
  if (days <= 120) return 'week'
  return 'month'
}

interface Bucket {
  key: string
  label: string
  startIdx: number
  endIdx: number // inclusive
}

function buildBuckets(
  fromN: number,
  toN: number,
  granularity: Granularity
): Bucket[] {
  const buckets: Bucket[] = []
  const days = toN - fromN + 1

  if (granularity === 'day') {
    for (let i = 0; i < days; i++) {
      const ymd = dayNumToYmd(fromN + i)
      buckets.push({
        key: ymd,
        label: `${Number(ymd.slice(8, 10))} ${MONTHS_ES[Number(ymd.slice(5, 7)) - 1]}`,
        startIdx: i,
        endIdx: i,
      })
    }
    return buckets
  }

  if (granularity === 'week') {
    for (let i = 0; i < days; i += 7) {
      const ymd = dayNumToYmd(fromN + i)
      buckets.push({
        key: ymd,
        label: `${Number(ymd.slice(8, 10))} ${MONTHS_ES[Number(ymd.slice(5, 7)) - 1]}`,
        startIdx: i,
        endIdx: Math.min(days - 1, i + 6),
      })
    }
    return buckets
  }

  let i = 0
  while (i < days) {
    const ymd = dayNumToYmd(fromN + i)
    const y = Number(ymd.slice(0, 4))
    const m = Number(ymd.slice(5, 7))
    const nextMonthStart = Math.round(Date.UTC(y, m, 1) / MS_PER_DAY)
    const endIdx = Math.min(days - 1, nextMonthStart - 1 - fromN)
    buckets.push({
      key: ymd.slice(0, 7),
      label: `${MONTHS_ES[m - 1]} ${String(y).slice(2)}`,
      startIdx: i,
      endIdx,
    })
    i = endIdx + 1
  }
  return buckets
}

export function scopeLabelFor(scope: string): string {
  if (scope === 'all') return 'Todas las unidades'
  const p = PROPERTIES_INVENTORY.find((x) => x.hostfullyUid === scope)
  return p?.name || scope
}

export function buildReport(
  reservations: ReportReservationInput[],
  options: { from: string; to: string; scope: string }
): ReportResult {
  const fromN = ymdToDayNum(options.from)
  const toN = ymdToDayNum(options.to)
  const days = toN - fromN + 1
  const scope = options.scope
  const units = scope === 'all' ? SELLABLE_UNITS : 1
  const granularity = pickGranularity(days)

  const current = analyze(reservations, fromN, toN, scope)
  const previous = analyze(reservations, fromN - days, fromN - 1, scope)

  const series: SeriesPoint[] = buildBuckets(fromN, toN, granularity).map(
    (b) => {
      let revenue = 0
      let sold = 0
      let blocked = 0
      for (let i = b.startIdx; i <= b.endIdx; i++) {
        revenue += current.rev[i]
        sold += current.sold[i]
        blocked += current.blocked[i]
      }
      const available = (b.endIdx - b.startIdx + 1) * units
      return {
        key: b.key,
        label: b.label,
        revenue: round(revenue),
        occupancy:
          available > 0 ? round(Math.min(1, (sold + blocked) / available), 4) : 0,
        adr: sold > 0 ? round(revenue / sold) : null,
        revpar: available > 0 ? round(revenue / available) : 0,
        soldNights: round(sold, 0),
        availableNights: available,
      }
    }
  )

  const properties: PropertyRow[] = PROPERTIES_INVENTORY.map((p) => ({
    uid: p.hostfullyUid,
    name: p.name,
    type: p.type,
    ...analyze(reservations, fromN, toN, p.hostfullyUid).kpis,
  }))

  const totalChannelRevenue = Array.from(
    current.channelRevenue.values()
  ).reduce((a, b) => a + b, 0)
  const channels: ChannelRow[] = Array.from(current.channelRevenue.entries())
    .map(([channel, revenue]) => ({
      channel,
      revenue: round(revenue),
      share: totalChannelRevenue > 0 ? revenue / totalChannelRevenue : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  return {
    range: { from: options.from, to: options.to, days },
    scope,
    scopeLabel: scopeLabelFor(scope),
    unitsInScope: units,
    granularity,
    kpis: current.kpis,
    previous: previous.kpis,
    previousRange: {
      from: dayNumToYmd(fromN - days),
      to: dayNumToYmd(fromN - 1),
    },
    series,
    properties,
    channels,
    statuses: current.statuses,
    reservations: current.matchedReservations,
  }
}
