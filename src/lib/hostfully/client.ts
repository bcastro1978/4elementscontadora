import {
  HOSTFULLY_SCOPED_UIDS,
  MASTER_PROPERTY_UID,
  PROPERTIES_INVENTORY,
} from '@/lib/constants/properties'
import {
  calendarCache,
  propertyDetailsCache,
  quotesCache,
} from '@/lib/server-cache'

export const HOSTFULLY_REST_BASE =
  process.env.HOSTFULLY_ENV === 'sandbox'
    ? 'https://sandbox-api.hostfully.com/api/v3.2'
    : 'https://api.hostfully.com/api/v3.2'

export const HOSTFULLY_GRAPHQL_BASE =
  process.env.HOSTFULLY_ENV === 'sandbox'
    ? 'https://sandbox-api.hostfully.com/api/v3/graphql'
    : 'https://api.hostfully.com/api/v3/graphql'

export interface HostfullyCalendarEntry {
  date: string
  pricing: {
    currency: string
    value: number
  }
  availability: {
    unavailable: boolean
    unavailabilityReason?: string | null
    availableForCheckIn: boolean
    availableForCheckOut: boolean
    minimumStayLength?: number
    maximumStayLength?: number
    notes?: string | null
  }
}

export interface HostfullyPropertySettings {
  propertyUid: string
  maxGuests: number | null
  baseGuests: number | null
  extraGuestFee: number | null
  cleaningFee: number | null
  minimumStay: number | null
  maximumStay: number | null
  bookingStrategy: 'INSTANT_BOOKING' | 'BOOKING_REQUEST' | 'INQUIRY'
}

export interface HostfullyQuoteResponse {
  quote?: {
    rent?: {
      netPrice?: number
      extraGuestsNetPrice?: number
      pricingRuleAmountApplied?: number
      taxAmount?: number
    }
    fees?: {
      cleaningFee?: {
        netPrice?: number
      }
      totalFeeAmount?: number
    }
    totalTaxAmount?: number
    totalAmount?: number
    currency?: string
  }
}

export interface CreateHostfullyLeadInput {
  propertyUid: string
  checkInDate: string
  checkOutDate: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  guestsCount?: number
  adultCount?: number
  children?: number
  infants?: number
  status?: 'NEW' | 'PENDING' | 'BOOKED' | 'INQUIRY'
  quoteOverrides?: {
    totalPrice?: number
    currency?: string
  }
  externalBookingId?: string
  referrer?: string
  notes?: string
}

export interface CreateHostfullyLeadResult {
  leadUid: string | null
  status: string | null
  raw: Record<string, unknown>
}

export function isHostfullyConfigured(): boolean {
  return Boolean(
    process.env.HOSTFULLY_API_KEY && process.env.HOSTFULLY_API_KEY.trim().length > 5
  )
}

/**
 * Scoping estricto: solo permite operar sobre los 7 UIDs autorizados de 4 Elements Contadora
 */
export function assertScopedUid(propertyUid: string): void {
  if (!HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) {
    throw new Error(
      `Scoping Violation: El UID "${propertyUid}" no pertenece a las 7 propiedades autorizadas de 4 Elements Contadora.`
    )
  }
}

export function getChildUids(): string[] {
  return PROPERTIES_INVENTORY.filter((p) => p.type !== 'master').map(
    (p) => p.hostfullyUid
  )
}

export function isMasterUid(propertyUid: string): boolean {
  return propertyUid === MASTER_PROPERTY_UID
}

export async function hfREST<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const apiKey = process.env.HOSTFULLY_API_KEY
  if (!apiKey) {
    throw new Error('HOSTFULLY_API_KEY no configurado en el entorno')
  }

  const res = await fetch(`${HOSTFULLY_REST_BASE}${endpoint}`, {
    method: 'GET',
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: '*/*',
      'X-HOSTFULLY-APIKEY': apiKey,
      ...options?.headers,
    },
  })

  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText)
    throw new Error(`Hostfully REST error (${res.status}): ${errorText}`)
  }

  return res.json() as Promise<T>
}

export async function hfGraphQL<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<{ data: T }> {
  const apiKey = process.env.HOSTFULLY_API_KEY
  if (!apiKey) {
    throw new Error('HOSTFULLY_API_KEY no configurado en el entorno')
  }

  const res = await fetch(HOSTFULLY_GRAPHQL_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-HOSTFULLY-APIKEY': apiKey,
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  })

  const json = await res.json()
  if (!res.ok || json.errors?.length) {
    throw new Error(JSON.stringify(json.errors ?? json))
  }

  return json as { data: T }
}

/**
 * Obtiene el calendario de disponibilidad y tarifas diarias para un UID autorizado (con caché de 5m)
 */
export async function fetchHostfullyCalendar(
  propertyUid: string,
  from: string,
  to: string
): Promise<HostfullyCalendarEntry[]> {
  assertScopedUid(propertyUid)

  const cacheKey = `cal:${propertyUid}:${from}:${to}`
  const cached = calendarCache.get<HostfullyCalendarEntry[]>(cacheKey)
  if (cached) {
    return cached
  }

  const data = await hfREST<{
    calendar?: { entries?: HostfullyCalendarEntry[] }
    calendars?: Array<{ entries?: HostfullyCalendarEntry[] }>
  }>(`/property-calendar/${propertyUid}?from=${from}&to=${to}`)

  const calendar = data?.calendar || data?.calendars?.[0]
  const entries = calendar?.entries || []
  if (entries.length > 0) {
    calendarCache.set(cacheKey, entries, 5 * 60 * 1000)
  }
  return entries
}

/**
 * Obtiene calendarios para múltiples UIDs autorizados en un solo batch GET /property-calendar
 * y llena el calendarCache por cada UID (con fallback a llamadas individuales).
 */
export async function fetchHostfullyCalendarsBatch(
  propertyUids: string[],
  from: string,
  to: string
): Promise<Record<string, HostfullyCalendarEntry[]>> {
  const uniqueUids = Array.from(new Set(propertyUids))
  for (const uid of uniqueUids) {
    assertScopedUid(uid)
  }

  const result: Record<string, HostfullyCalendarEntry[]> = {}
  const missing: string[] = []

  for (const uid of uniqueUids) {
    const cacheKey = `cal:${uid}:${from}:${to}`
    const cached = calendarCache.get<HostfullyCalendarEntry[]>(cacheKey)
    if (cached) {
      result[uid] = cached
    } else {
      missing.push(uid)
    }
  }

  if (missing.length === 0) {
    return result
  }

  const agencyUid = process.env.HOSTFULLY_AGENCY_UID
  if (agencyUid && isHostfullyConfigured()) {
    try {
      const data = await hfREST<{
        calendars?: Array<{
          propertyUid?: string
          entries?: HostfullyCalendarEntry[]
        }>
      }>(
        `/property-calendar?agencyUid=${encodeURIComponent(agencyUid)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&propertiesUids=${encodeURIComponent(missing.join(','))}`
      )

      if (Array.isArray(data?.calendars)) {
        for (const cal of data.calendars) {
          if (cal?.propertyUid && HOSTFULLY_SCOPED_UIDS.includes(cal.propertyUid)) {
            const entries = Array.isArray(cal.entries) ? cal.entries : []
            result[cal.propertyUid] = entries
            if (entries.length > 0) {
              calendarCache.set(
                `cal:${cal.propertyUid}:${from}:${to}`,
                entries,
                5 * 60 * 1000
              )
            }
          }
        }
      }
    } catch (err) {
      console.warn('[Hostfully Batch Calendar] Fallback to per-UID fetch:', err instanceof Error ? err.message : 'unknown error')
    }
  }

  // Fallback para cualquier UID que no vino en el batch
  const stillMissing = missing.filter((uid) => !result[uid])
  if (stillMissing.length > 0 && isHostfullyConfigured()) {
    const settled = await Promise.allSettled(
      stillMissing.map(async (uid) => ({
        uid,
        entries: await fetchHostfullyCalendar(uid, from, to),
      }))
    )

    for (const item of settled) {
      if (item.status === 'fulfilled') {
        result[item.value.uid] = item.value.entries
      }
    }
  }

  for (const uid of uniqueUids) {
    if (!result[uid]) {
      result[uid] = []
    }
  }

  return result
}

/**
 * Obtiene metadatos y límites reales de reserva de la propiedad en Hostfully (con caché 15m)
 */
export async function getPropertyBookingSettings(
  propertyUid: string
): Promise<HostfullyPropertySettings | null> {
  assertScopedUid(propertyUid)

  const cacheKey = `prop:${propertyUid}`
  const cached = propertyDetailsCache.get<HostfullyPropertySettings>(cacheKey)
  if (cached) {
    return cached
  }

  if (!isHostfullyConfigured()) {
    return null
  }

  const agencyUid = process.env.HOSTFULLY_AGENCY_UID
  const query = agencyUid ? `?agencyUid=${encodeURIComponent(agencyUid)}` : ''

  try {
    const res = await hfREST<Record<string, unknown>>(
      `/properties/${propertyUid}${query}`
    )
    const raw = (res.property || res.data || res) as Record<string, unknown>
    const avail = (raw.availability || {}) as Record<string, unknown>
    const pricing = (raw.pricing || {}) as Record<string, unknown>

    const toNumOrNull = (val: unknown): number | null => {
      const n = Number(val)
      return Number.isFinite(n) && n >= 0 ? n : null
    }

    const strategyRaw = String(
      avail.hostfullyBookingStrategy ||
        raw.hostfullyBookingStrategy ||
        'BOOKING_REQUEST'
    )
    const bookingStrategy: HostfullyPropertySettings['bookingStrategy'] =
      strategyRaw === 'INSTANT_BOOKING' ||
      strategyRaw === 'INQUIRY' ||
      strategyRaw === 'BOOKING_REQUEST'
        ? strategyRaw
        : 'BOOKING_REQUEST'

    const settings: HostfullyPropertySettings = {
      propertyUid,
      maxGuests:
        toNumOrNull(avail.maxGuests) ?? toNumOrNull(raw.maxGuests) ?? null,
      baseGuests:
        toNumOrNull(avail.baseGuests) ??
        toNumOrNull(raw.baseGuests) ??
        toNumOrNull(pricing.guestsIncluded) ??
        null,
      extraGuestFee:
        toNumOrNull(pricing.extraGuestFee) ??
        toNumOrNull(raw.extraGuestFee) ??
        null,
      cleaningFee:
        toNumOrNull(pricing.cleaningFee) ?? toNumOrNull(raw.cleaningFee) ?? null,
      minimumStay:
        toNumOrNull(avail.minimumStay) ?? toNumOrNull(raw.minimumStay) ?? null,
      maximumStay:
        toNumOrNull(avail.maximumStay) ?? toNumOrNull(raw.maximumStay) ?? null,
      bookingStrategy,
    }

    propertyDetailsCache.set(cacheKey, settings, 15 * 60 * 1000)
    return settings
  } catch (err) {
    console.warn(
      `[Hostfully Property Settings] Fallback for ${propertyUid}:`,
      err instanceof Error ? err.message : 'unknown error'
    )
    return null
  }
}

/**
 * Solicita cotización oficial de Hostfully (/quotes) para reconciliar descuentos multi-tier (con caché 5m)
 */
export async function getHostfullyQuote(params: {
  propertyUid: string
  checkInDate: string
  checkOutDate: string
  guests: number
}): Promise<HostfullyQuoteResponse | null> {
  const { propertyUid, checkInDate, checkOutDate, guests } = params
  assertScopedUid(propertyUid)

  const agencyUid = process.env.HOSTFULLY_AGENCY_UID
  if (!isHostfullyConfigured() || !agencyUid) {
    return null
  }

  const cacheKey = `quote:${propertyUid}:${checkInDate}:${checkOutDate}:${guests}`
  const cached = quotesCache.get<HostfullyQuoteResponse>(cacheKey)
  if (cached) {
    return cached
  }

  try {
    const data = await hfREST<HostfullyQuoteResponse>('/quotes', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        agencyUid,
        propertyUid,
        checkInDate,
        checkOutDate,
        guests,
      }),
      signal: AbortSignal.timeout(8000),
    })

    if (data?.quote) {
      quotesCache.set(cacheKey, data, 5 * 60 * 1000)
    }
    return data
  } catch (err) {
    console.warn(
      `[Hostfully Quotes] Quote fallback for ${propertyUid}:`,
      err instanceof Error ? err.message : 'unknown error'
    )
    return null
  }
}

/**
 * Crea un Lead / Solicitud de reserva pendiente en Hostfully usando el contrato v3.2 verificado
 * (Nunca registra PII del huésped en consola).
 */
export async function createHostfullyLead(
  payload: CreateHostfullyLeadInput
): Promise<CreateHostfullyLeadResult> {
  assertScopedUid(payload.propertyUid)

  const agencyUid = process.env.HOSTFULLY_AGENCY_UID
  if (!agencyUid) {
    throw new Error('HOSTFULLY_AGENCY_UID no configurado')
  }

  const numberOfGuests = Math.max(
    1,
    Number(payload.guestsCount ?? payload.adultCount ?? 2)
  )

  const requestBody: Record<string, unknown> = {
    agencyUid,
    propertyUid: payload.propertyUid,
    status: payload.status || 'PENDING',
    checkInLocalDate: payload.checkInDate,
    checkOutLocalDate: payload.checkOutDate,
    guestInformation: {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      ...(payload.phone ? { phone: payload.phone } : {}),
      numberOfGuests,
      adults: numberOfGuests,
      children: payload.children ?? 0,
      infants: payload.infants ?? 0,
    },
    referrer: payload.referrer || 'website',
    notes:
      payload.notes || 'Solicitud generada desde 4elementscontadora.com',
  }

  if (
    payload.quoteOverrides &&
    (payload.quoteOverrides.totalPrice || payload.quoteOverrides.currency)
  ) {
    const overrides: Record<string, unknown> = {}
    if (
      payload.quoteOverrides.totalPrice &&
      payload.quoteOverrides.totalPrice > 0
    ) {
      overrides.totalPrice = payload.quoteOverrides.totalPrice
    }
    if (payload.quoteOverrides.currency) {
      overrides.currency = payload.quoteOverrides.currency
    }
    requestBody.quoteOverrides = overrides
  }

  if (payload.externalBookingId) {
    requestBody.externalBookingId = payload.externalBookingId
  }

  const raw = await hfREST<Record<string, unknown>>('/leads', {
    method: 'POST',
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(15000),
  })

  const leadObj = (raw.lead || raw.data || raw) as Record<string, unknown>
  const leadUid =
    typeof leadObj?.uid === 'string'
      ? leadObj.uid
      : typeof raw.uid === 'string'
        ? raw.uid
        : null
  const status =
    typeof leadObj?.status === 'string' ? leadObj.status : null

  return {
    leadUid,
    status,
    raw,
  }
}

/**
 * Actualiza el estado de un lead existente en Hostfully v3.2 (ej. PENDING -> BOOKED tras pago confirmado).
 */
export async function updateHostfullyLeadStatus(
  leadUid: string,
  status: 'BOOKED' | 'CANCELLED' | 'PENDING'
): Promise<boolean> {
  if (!isHostfullyConfigured() || !leadUid) return false

  await hfREST(`/v3.2/leads/${encodeURIComponent(leadUid)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
    signal: AbortSignal.timeout(15000),
  })
  return true
}

export interface HostfullyLeadRecord {
  uid: string
  propertyUid: string
  status: string
  leadType: string | null
  source: string | null
  channel: string | null
  checkInLocalDate: string | null
  checkOutLocalDate: string | null
  guestInformation: {
    firstName?: string
    lastName?: string
    email?: string
    phone?: string
    numberOfGuests?: number
    adults?: number
  } | null
  quoteOverrides: {
    totalPrice?: number
    currency?: string
  } | null
  totalAmount: number | null
  currency: string
  externalBookingId: string | null
  notes: string | null
  createdUtcDateTime: string | null
}

interface HostfullyOrderSummary {
  totalAmount: number
  currency: string
}

const ORDER_STATUSES_WITHOUT_AMOUNT = new Set([
  'CANCELLED',
  'DECLINED',
  'CLOSED',
  'DUPLICATE',
])

function asString(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined
}

/**
 * El listado /leads de Hostfully no incluye montos: el total real vive en /orders.
 * Devuelve el total del pedido más reciente del lead (o null si no existe).
 */
async function fetchLeadOrderTotal(
  leadUid: string
): Promise<HostfullyOrderSummary | null> {
  const cacheKey = `order_gross:${leadUid}`
  const cached = quotesCache.get<HostfullyOrderSummary | 'none'>(cacheKey)
  if (cached) return cached === 'none' ? null : cached

  try {
    const agencyUid = process.env.HOSTFULLY_AGENCY_UID
    const params = new URLSearchParams({ leadUid })
    if (agencyUid) params.set('agencyUid', agencyUid)

    const res = await hfREST<{
      orders?: Array<{
        totalAmount?: number
        rent?: {
          netPrice?: number
          grossPrice?: number
        }
        currency?: string
        updatedUtcDateTime?: string
      }>
    }>(`/orders?${params.toString()}`, {
      signal: AbortSignal.timeout(10000),
    })

    const orders = Array.isArray(res?.orders) ? res.orders : []
    const getGross = (o: (typeof orders)[number]) =>
      Math.max(
        Number(o.rent?.grossPrice) || 0,
        Number(o.rent?.netPrice) || 0,
        Number(o.totalAmount) || 0
      )

    const latest = [...orders]
      .filter((o) => getGross(o) > 0)
      .sort((a, b) =>
        String(b.updatedUtcDateTime || '').localeCompare(
          String(a.updatedUtcDateTime || '')
        )
      )[0]

    if (!latest) {
      quotesCache.set(cacheKey, 'none', 10 * 60 * 1000)
      return null
    }

    const summary: HostfullyOrderSummary = {
      totalAmount: getGross(latest),
      currency: latest.currency || 'USD',
    }
    quotesCache.set(cacheKey, summary, 10 * 60 * 1000)
    return summary
  } catch (err) {
    console.warn(
      `[Hostfully Orders] Sin monto para lead ${leadUid}:`,
      err instanceof Error ? err.message : 'unknown error'
    )
    return null
  }
}

async function fetchLeadsForProperty(
  propertyUid: string,
  maxItems: number
): Promise<HostfullyLeadRecord[]> {
  const agencyUid = process.env.HOSTFULLY_AGENCY_UID as string
  const collected: HostfullyLeadRecord[] = []
  let cursor: string | null = null
  let page = 0

  while (collected.length < maxItems && page < 10) {
    page++
    const params = new URLSearchParams({
      agencyUid,
      propertyUid,
      _limit: '100',
    })
    if (cursor) params.set('_cursor', cursor)

    const res = await hfREST<{
      leads?: Array<Record<string, unknown>>
      _paging?: { _nextCursor?: string | null }
    }>(`/leads?${params.toString()}`, {
      signal: AbortSignal.timeout(12000),
    })

    const rawLeads = Array.isArray(res?.leads) ? res.leads : []
    if (rawLeads.length === 0) break

    for (const raw of rawLeads) {
      const record = normalizeHostfullyLead(raw, propertyUid)
      if (!record) continue

      collected.push(record)

      if (collected.length >= maxItems) break
    }

    cursor = res?._paging?._nextCursor || null
    if (!cursor) break
  }

  return collected
}

/**
 * Lista leads/reservas reales desde Hostfully v3.2 acotados estrictamente a los 7 UIDs de 4 Elements.
 * - Consulta cada propiedad por separado (la agencia tiene más propiedades y mezclarlas
 *   agotaba la paginación antes de llegar a las reservas de 4 Elements).
 * - Excluye bloqueos internos de calendario (BLOCKED / BLOCK / HOSTFULLY_LINKED).
 * - Completa el monto real de cada reserva desde /orders.
 */
export async function fetchHostfullyLeads(options?: {
  propertyUid?: string
  limit?: number
}): Promise<HostfullyLeadRecord[]> {
  if (!isHostfullyConfigured()) {
    return []
  }

  if (!process.env.HOSTFULLY_AGENCY_UID) {
    throw new Error('HOSTFULLY_AGENCY_UID no configurado')
  }

  if (options?.propertyUid) {
    assertScopedUid(options.propertyUid)
  }

  const maxItems = Math.min(500, Math.max(1, options?.limit ?? 200))
  const uids = options?.propertyUid
    ? [options.propertyUid]
    : HOSTFULLY_SCOPED_UIDS

  const settled = await Promise.allSettled(
    uids.map((uid) => fetchLeadsForProperty(uid, maxItems))
  )

  const leads: HostfullyLeadRecord[] = []
  const errors: string[] = []
  for (const s of settled) {
    if (s.status === 'fulfilled') leads.push(...s.value)
    else
      errors.push(
        s.reason instanceof Error ? s.reason.message : 'error desconocido'
      )
  }
  if (leads.length === 0 && errors.length === uids.length) {
    throw new Error(errors[0])
  }

  // Montos reales desde /orders (en lotes para no saturar la API)
  const needAmount = leads.filter(
    (l) => !l.totalAmount && !ORDER_STATUSES_WITHOUT_AMOUNT.has(l.status)
  )
  const BATCH = 6
  for (let i = 0; i < needAmount.length; i += BATCH) {
    const chunk = needAmount.slice(i, i + BATCH)
    const orders = await Promise.all(
      chunk.map((l) => fetchLeadOrderTotal(l.uid))
    )
    chunk.forEach((lead, idx) => {
      const order = orders[idx]
      if (order) {
        lead.totalAmount = order.totalAmount
        lead.currency = order.currency
      }
    })
  }

  return leads
}

function normalizeHostfullyLead(
  raw: Record<string, unknown>,
  expectedPropertyUid?: string
): HostfullyLeadRecord | null {
  const propertyUid = String(raw.propertyUid || '')
  if (!propertyUid) return null
  if (expectedPropertyUid && propertyUid !== expectedPropertyUid) return null
  if (!HOSTFULLY_SCOPED_UIDS.includes(propertyUid)) return null

  const status = String(raw.status || '').toUpperCase()
  const leadType =
    raw.type || raw.leadType
      ? String(raw.type || raw.leadType).toUpperCase()
      : null
  const source = raw.source ? String(raw.source).toUpperCase() : null

  if (
    status === 'BLOCKED' ||
    leadType === 'BLOCK' ||
    source === 'HOSTFULLY_LINKED' ||
    source === 'HOSTFULLY_ICAL'
  ) {
    return null
  }

  const g = (raw.guestInformation || {}) as Record<string, unknown>
  const adults = Number(g.adultCount ?? g.adults ?? 0) || 0
  const children = Number(g.childrenCount ?? g.children ?? 0) || 0
  const guestInfo: HostfullyLeadRecord['guestInformation'] = {
    firstName: asString(g.firstName),
    lastName: asString(g.lastName),
    email: asString(g.email),
    phone:
      asString(g.phoneNumber) ||
      asString(g.cellPhoneNumber) ||
      asString(g.phone),
    adults: adults || undefined,
    numberOfGuests:
      Number(g.numberOfGuests) || adults + children || undefined,
  }

  const quoteOverrides = (raw.quoteOverrides || null) as
    | HostfullyLeadRecord['quoteOverrides']
    | null
  const quoteObj = (raw.quote || null) as Record<string, unknown> | null

  const checkIn =
    typeof raw.checkInLocalDate === 'string'
      ? raw.checkInLocalDate
      : typeof raw.checkInLocalDateTime === 'string'
        ? raw.checkInLocalDateTime.split('T')[0]
        : null
  const checkOut =
    typeof raw.checkOutLocalDate === 'string'
      ? raw.checkOutLocalDate
      : typeof raw.checkOutLocalDateTime === 'string'
        ? raw.checkOutLocalDateTime.split('T')[0]
        : null

  const totalCandidate =
    Number(quoteOverrides?.totalPrice) ||
    Number(quoteObj?.totalAmount) ||
    Number(raw.totalAmount) ||
    0

  const meta = (raw.metadata || {}) as Record<string, unknown>

  return {
    uid: String(raw.uid || ''),
    propertyUid,
    status: status || 'NEW',
    leadType,
    source,
    channel: typeof raw.channel === 'string' ? raw.channel : null,
    checkInLocalDate: checkIn,
    checkOutLocalDate: checkOut,
    guestInformation: guestInfo,
    quoteOverrides,
    totalAmount: totalCandidate > 0 ? totalCandidate : null,
    currency:
      String(quoteOverrides?.currency || quoteObj?.currency || 'USD') || 'USD',
    externalBookingId:
      typeof raw.externalBookingId === 'string' ? raw.externalBookingId : null,
    notes: typeof raw.notes === 'string' ? raw.notes : null,
    createdUtcDateTime:
      asString(meta.createdUtcDateTime) ||
      asString(raw.createdUtcDateTime) ||
      asString(raw.createdAt) ||
      null,
  }
}

/**
 * Obtiene un lead/reserva individual desde Hostfully v3.2 por UID,
 * validando que pertenezca a las 7 propiedades de 4 Elements y completando el monto desde /orders.
 */
export async function fetchHostfullyLeadByUid(
  leadUid: string
): Promise<HostfullyLeadRecord | null> {
  if (!isHostfullyConfigured() || !leadUid) return null

  const res = await hfREST<
    { lead?: Record<string, unknown> } & Record<string, unknown>
  >(`/v3.2/leads/${encodeURIComponent(leadUid)}`)

  const raw = res?.lead && typeof res.lead === 'object' ? res.lead : res
  if (!raw || typeof raw !== 'object') return null

  const record = normalizeHostfullyLead(raw)
  if (!record) return null

  if (!record.totalAmount && !ORDER_STATUSES_WITHOUT_AMOUNT.has(record.status)) {
    const order = await fetchLeadOrderTotal(record.uid)
    if (order) {
      record.totalAmount = order.totalAmount
      record.currency = order.currency
    }
  }

  return record
}
