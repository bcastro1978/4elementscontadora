import {
  PaymentGateway,
  PaymentGatewayStatus,
  PaymentIntentRequest,
  PaymentIntentResult,
} from './types'

class PendingPaymentGateway implements PaymentGateway {
  private readonly provider: string

  constructor(provider?: string) {
    const normalized = (provider || 'pending').trim().toLowerCase()
    this.provider = normalized || 'pending'
  }

  isConfigured(): boolean {
    return (
      this.provider === 'stripe' && Boolean(process.env.STRIPE_SECRET_KEY?.trim())
    )
  }

  getStatus(): PaymentGatewayStatus {
    const stripeReady = this.isConfigured()
    const isLiveKey = Boolean(
      process.env.STRIPE_SECRET_KEY?.trim().startsWith('sk_live_')
    )
    return {
      provider: stripeReady ? 'stripe' : 'pending',
      configured: stripeReady,
      mode: stripeReady && isLiveKey ? 'live' : 'pending',
    }
  }

  async createPendingReference(
    _request: PaymentIntentRequest
  ): Promise<PaymentIntentResult> {
    return {
      executed: false,
      status: 'pending',
      provider: this.getStatus().provider,
      message:
        'Payment gateway integration is pending. Reservation registered as pending concierge confirmation.',
    }
  }
}

export function getPaymentGateway(): PaymentGateway {
  return new PendingPaymentGateway(process.env.PAYMENT_GATEWAY_PROVIDER)
}
