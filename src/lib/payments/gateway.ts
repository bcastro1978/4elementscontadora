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
    // Pasarela de pago explícitamente pendiente en esta fase (R2)
    return false
  }

  getStatus(): PaymentGatewayStatus {
    return {
      provider: this.provider === 'pending' ? 'pending' : 'pending',
      configured: false,
      mode: 'pending',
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
