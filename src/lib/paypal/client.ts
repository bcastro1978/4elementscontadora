interface PayPalTokenCache {
  accessToken: string
  expiresAtMs: number
}

let tokenCache: PayPalTokenCache | null = null

export function isPayPalConfigured(): boolean {
  return Boolean(
    process.env.PAYPAL_CLIENT_ID?.trim() && process.env.PAYPAL_CLIENT_SECRET?.trim()
  )
}

export function getPayPalBaseUrl(): string {
  const mode = (process.env.PAYPAL_MODE || 'sandbox').trim().toLowerCase()
  return mode === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com'
}

export async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim()
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim()
  if (!clientId || !clientSecret) {
    throw new Error('PayPal no está configurado (faltan PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET).')
  }

  if (tokenCache && Date.now() < tokenCache.expiresAtMs) {
    return tokenCache.accessToken
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  const res = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
    cache: 'no-store',
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`PayPal OAuth error (${res.status}): ${errText.slice(0, 200)}`)
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!data.access_token) {
    throw new Error('PayPal no devolvió access_token.')
  }

  const ttlMs = Math.max(60, Number(data.expires_in || 300) - 60) * 1000
  tokenCache = {
    accessToken: data.access_token,
    expiresAtMs: Date.now() + ttlMs,
  }

  return data.access_token
}

export interface CreatePayPalOrderInput {
  reservationCode: string
  description: string
  amount: number
  currency: string
  returnUrl: string
  cancelUrl: string
}

export async function createPayPalOrder(input: CreatePayPalOrderInput): Promise<{
  orderId: string
  approveUrl: string
}> {
  const token = await getPayPalAccessToken()
  const currencyCode = (input.currency || 'USD').slice(0, 3).toUpperCase()

  const res = await fetch(`${getPayPalBaseUrl()}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: input.reservationCode,
          custom_id: input.reservationCode,
          description: input.description.slice(0, 127),
          amount: {
            currency_code: currencyCode,
            value: input.amount.toFixed(2),
          },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: '4 Elements Contadora',
            landing_page: 'LOGIN',
            shipping_preference: 'NO_SHIPPING',
            user_action: 'PAY_NOW',
            return_url: input.returnUrl,
            cancel_url: input.cancelUrl,
          },
        },
      },
    }),
    cache: 'no-store',
  })

  const data = (await res.json()) as {
    id?: string
    links?: Array<{ rel?: string; href?: string }>
    message?: string
    details?: Array<{ description?: string }>
  }

  if (!res.ok || !data.id) {
    const detail = data.details?.[0]?.description || data.message || `HTTP ${res.status}`
    throw new Error(`Error creando orden en PayPal: ${detail}`)
  }

  const approveLink = data.links?.find(
    (l) => l.rel === 'payer-action' || l.rel === 'approve'
  )?.href

  if (!approveLink) {
    throw new Error('PayPal no devolvió la URL de aprobación.')
  }

  return {
    orderId: data.id,
    approveUrl: approveLink,
  }
}

export interface PayPalCaptureResult {
  orderId: string
  status: string
  captureId?: string
  paidAmount?: number
  currency?: string
}

export async function capturePayPalOrder(orderId: string): Promise<PayPalCaptureResult> {
  const token = await getPayPalAccessToken()
  const baseUrl = getPayPalBaseUrl()

  const captureRes = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
    cache: 'no-store',
  })

  const captureJson = (await captureRes.json()) as {
    id?: string
    status?: string
    name?: string
    details?: Array<{ issue?: string; description?: string }>
    purchase_units?: Array<{
      payments?: {
        captures?: Array<{
          id?: string
          status?: string
          amount?: { value?: string; currency_code?: string }
        }>
      }
    }>
  }

  if (captureRes.ok && captureJson.status === 'COMPLETED') {
    const cap = captureJson.purchase_units?.[0]?.payments?.captures?.[0]
    return {
      orderId: captureJson.id || orderId,
      status: captureJson.status,
      captureId: cap?.id,
      paidAmount: cap?.amount?.value ? Number(cap.amount.value) : undefined,
      currency: cap?.amount?.currency_code,
    }
  }

  // Si la orden ya había sido capturada previamente, consultamos su estado real en PayPal
  if (captureJson.details?.some((d) => d.issue === 'ORDER_ALREADY_CAPTURED')) {
    const getRes = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    const orderJson = (await getRes.json()) as typeof captureJson
    const cap = orderJson.purchase_units?.[0]?.payments?.captures?.[0]
    return {
      orderId: orderJson.id || orderId,
      status: orderJson.status || 'UNKNOWN',
      captureId: cap?.id,
      paidAmount: cap?.amount?.value ? Number(cap.amount.value) : undefined,
      currency: cap?.amount?.currency_code,
    }
  }

  const errDesc =
    captureJson.details?.[0]?.description ||
    captureJson.name ||
    `HTTP ${captureRes.status}`
  throw new Error(`No se pudo capturar el pago en PayPal: ${errDesc}`)
}
