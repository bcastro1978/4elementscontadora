import Stripe from 'stripe'

let cachedStripe: Stripe | null = null

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim())
}

export function getStripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY no está configurada en el entorno.')
  }

  if (!cachedStripe) {
    cachedStripe = new Stripe(key, {
      typescript: true,
    })
  }
  return cachedStripe
}
