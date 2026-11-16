import {
  HOSTFULLY_SCOPED_UIDS,
  MASTER_PROPERTY_UID,
  PROPERTIES_INVENTORY,
} from '@/lib/constants/properties'

const HOSTFULLY_REST_BASE =
  process.env.HOSTFULLY_ENV === 'sandbox'
    ? 'https://sandbox-api.hostfully.com/api/v3.2'
    : 'https://api.hostfully.com/api/v3.2'

const HOSTFULLY_GRAPHQL_BASE =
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
    unavailabilityReason?: string
    availableForCheckIn: boolean
    availableForCheckOut: boolean
    minimumStayLength?: number
    maximumStayLength?: number
    notes?: string
  }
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
    headers: {
      'Content-Type': 'application/json',
      Accept: '*/*',
      'X-HOSTFULLY-APIKEY': apiKey,
      ...options?.headers,
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    ...options,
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
 * Obtiene el calendario de disponibilidad y tarifas diarias para un UID autorizado
 */
export async function fetchHostfullyCalendar(
  propertyUid: string,
  from: string,
  to: string
): Promise<HostfullyCalendarEntry[]> {
  assertScopedUid(propertyUid)

  const data = await hfREST<{
    calendar?: { entries?: HostfullyCalendarEntry[] }
    calendars?: Array<{ entries?: HostfullyCalendarEntry[] }>
  }>(`/property-calendar/${propertyUid}?from=${from}&to=${to}`)

  const calendar = data?.calendar || data?.calendars?.[0]
  return calendar?.entries || []
}

/**
 * Crea un Lead / Solicitud de reserva pendiente en Hostfully
 */
export async function createHostfullyLead(payload: {
  propertyUid: string
  checkInDate: string
  checkOutDate: string
  adultCount: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  notes?: string
}) {
  assertScopedUid(payload.propertyUid)

  const agencyUid = process.env.HOSTFULLY_AGENCY_UID
  if (!agencyUid) {
    throw new Error('HOSTFULLY_AGENCY_UID no configurado')
  }

  return hfREST<Record<string, unknown>>('/leads', {
    method: 'POST',
    body: JSON.stringify({
      agencyUid,
      propertyUid: payload.propertyUid,
      checkInDate: payload.checkInDate,
      checkOutDate: payload.checkOutDate,
      adultCount: payload.adultCount,
      status: 'NEW',
      type: 'INQUIRY',
      guestInformation: {
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        phoneNumber: payload.phone || '',
      },
      notes: payload.notes || 'Solicitud generada desde 4elementscontadora.com',
    }),
  })
}
