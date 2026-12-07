export interface PaymentGatewayStatus {
  provider: string
  configured: boolean
  mode: 'pending' | 'live'
}

export interface PaymentIntentRequest {
  reservationCode: string
  amount: number
  currency: string
  customerEmail: string
}

export interface PaymentIntentResult {
  executed: false
  status: 'pending'
  provider: string
  message: string
}

export interface PaymentGateway {
  isConfigured(): boolean
  getStatus(): PaymentGatewayStatus
  createPendingReference(
    request: PaymentIntentRequest
  ): Promise<PaymentIntentResult>
}
