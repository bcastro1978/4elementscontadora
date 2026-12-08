import { hfREST, isHostfullyConfigured } from '@/lib/hostfully/client'

export const HOSTFULLY_BOOKING_WEBHOOK_EVENTS = [
  'NEW_BOOKING',
  'BOOKING_UPDATED',
  'BOOKING_CANCELLED',
  'NEW_BOOKING_REQUEST',
  'NEW_INQUIRY',
  'NEW_HOLD',
] as const

export type HostfullyWebhookEventType =
  (typeof HOSTFULLY_BOOKING_WEBHOOK_EVENTS)[number]

export interface HostfullyWebhookRecord {
  uid: string
  agencyUid: string
  webhookType: string
  eventType: string
  callbackUrl: string
  objectUid: string
}

export function getWebhookCallbackUrl(): string {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://4elementscontadora-nxe9.vercel.app'
  ).replace(/\/$/, '')
  const base = `${siteUrl}/api/webhooks/hostfully`
  const secret = process.env.HOSTFULLY_WEBHOOK_SECRET
  return secret ? `${base}?secret=${encodeURIComponent(secret)}` : base
}

export function validateWebhookConfig(): {
  valid: boolean
  callbackUrl: string
  errors: string[]
} {
  const errors: string[] = []
  if (!process.env.HOSTFULLY_API_KEY) {
    errors.push('HOSTFULLY_API_KEY no configurada')
  }
  if (!process.env.HOSTFULLY_AGENCY_UID) {
    errors.push('HOSTFULLY_AGENCY_UID no configurada')
  }
  if (!process.env.NEXT_PUBLIC_SITE_URL) {
    errors.push('NEXT_PUBLIC_SITE_URL no configurada')
  }
  return {
    valid: errors.length === 0,
    callbackUrl: getWebhookCallbackUrl(),
    errors,
  }
}

export async function listHostfullyWebhooks(): Promise<HostfullyWebhookRecord[]> {
  if (!isHostfullyConfigured() || !process.env.HOSTFULLY_AGENCY_UID) {
    return []
  }

  const agencyUid = encodeURIComponent(process.env.HOSTFULLY_AGENCY_UID)
  const res = await hfREST<{ webhooks?: HostfullyWebhookRecord[] }>(
    `/v3.2/webhooks?agencyUid=${agencyUid}`
  )
  return res?.webhooks || []
}

export async function registerHostfullyWebhook(
  eventType: HostfullyWebhookEventType,
  callbackUrl = getWebhookCallbackUrl()
): Promise<{
  eventType: HostfullyWebhookEventType
  success: boolean
  webhookId?: string
  alreadyRegistered?: boolean
  error?: string
}> {
  if (!isHostfullyConfigured() || !process.env.HOSTFULLY_AGENCY_UID) {
    return {
      eventType,
      success: false,
      error: 'Hostfully no está configurado en el entorno.',
    }
  }

  try {
    const data = await hfREST<{ webhook?: { uid?: string }; uid?: string }>(
      '/v3.2/webhooks',
      {
        method: 'POST',
        body: JSON.stringify({
          agencyUid: process.env.HOSTFULLY_AGENCY_UID,
          webhookType: 'POST_JSON',
          eventType,
          callbackUrl,
          objectUid: process.env.HOSTFULLY_AGENCY_UID,
        }),
      }
    )

    return {
      eventType,
      success: true,
      webhookId: data?.webhook?.uid || data?.uid,
    }
  } catch (err) {
    return {
      eventType,
      success: false,
      error: err instanceof Error ? err.message : String(err),
    }
  }
}

/**
 * Registra todos los webhooks de reservas para 4 Elements evitando duplicados
 * si ya existen para la misma callbackUrl y eventType.
 */
export async function registerAllHostfullyWebhooks() {
  const callbackUrl = getWebhookCallbackUrl()
  const existing = await listHostfullyWebhooks()
  const existingByEvent = new Map(
    existing
      .filter((w) => w.callbackUrl === callbackUrl)
      .map((w) => [w.eventType.toUpperCase(), w.uid])
  )

  const results = []
  let success = 0
  let failed = 0

  for (const eventType of HOSTFULLY_BOOKING_WEBHOOK_EVENTS) {
    const existingUid = existingByEvent.get(eventType)
    if (existingUid) {
      success++
      results.push({
        eventType,
        success: true,
        webhookId: existingUid,
        alreadyRegistered: true,
      })
      continue
    }

    const res = await registerHostfullyWebhook(eventType, callbackUrl)
    if (res.success) success++
    else failed++
    results.push(res)
  }

  return {
    callbackUrl,
    success,
    failed,
    total: HOSTFULLY_BOOKING_WEBHOOK_EVENTS.length,
    results,
  }
}

export async function deleteHostfullyWebhook(webhookUid: string): Promise<boolean> {
  if (!isHostfullyConfigured() || !webhookUid) return false
  await hfREST(`/v3.2/webhooks/${encodeURIComponent(webhookUid)}`, {
    method: 'DELETE',
  })
  return true
}
