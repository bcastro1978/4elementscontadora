'use client'

import React, { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react'
import { useLanguage } from '@/context/language-context'

function CheckoutSuccessContent() {
  const searchParams = useSearchParams()
  const { locale } = useLanguage()
  const ref = searchParams.get('ref') || '4EL-RES'
  const provider = searchParams.get('provider') || 'stripe'
  const rawSessionId = searchParams.get('session_id') || ''
  const rawPaymentIntent = searchParams.get('payment_intent') || ''
  const paypalToken = provider === 'paypal' ? searchParams.get('token') || '' : ''
  const sessionId = rawSessionId || rawPaymentIntent || paypalToken
  const [confirmState, setConfirmState] = useState<'verifying' | 'confirmed' | 'idle'>(
    sessionId ? 'verifying' : 'idle'
  )

  useEffect(() => {
    if (!rawSessionId && !rawPaymentIntent && !paypalToken) return
    let active = true
    const endpoint = paypalToken
      ? '/api/payments/paypal/capture'
      : '/api/payments/stripe/confirm'
    const payload = paypalToken
      ? { orderId: paypalToken }
      : {
          ...(rawSessionId ? { sessionId: rawSessionId } : {}),
          ...(rawPaymentIntent ? { paymentIntentId: rawPaymentIntent } : {}),
        }

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return
        setConfirmState(data?.paid ? 'confirmed' : 'idle')
      })
      .catch(() => {
        if (!active) return
        setConfirmState('idle')
      })
    return () => {
      active = false
    }
  }, [rawSessionId, rawPaymentIntent, paypalToken])

  return (
    <main className="min-h-screen bg-[#f3ebdd] px-4 py-16 sm:py-24 flex items-center justify-center">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-[#e8dcc7] p-8 sm:p-10 shadow-xl space-y-6 text-center">
        <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto text-green-700">
          <CheckCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c26a45] block">
            {locale === 'es'
              ? 'Pago recibido · 4 Elements Contadora'
              : locale === 'pt'
                ? 'Pagamento recebido · 4 Elements Contadora'
                : 'Payment received · 4 Elements Contadora'}
          </span>
          <h1 className="font-display text-3xl text-[#1d3a32]">
            {locale === 'es'
              ? '¡Gracias por tu reserva!'
              : locale === 'pt'
                ? 'Obrigado pela sua reserva!'
                : 'Thank you for your reservation!'}
          </h1>
          <p className="text-sm text-[#5d6b66] leading-relaxed">
            {provider === 'paypal'
              ? locale === 'es'
                ? 'Tu pago fue procesado de forma segura por PayPal. Nuestro sistema confirma tu estancia automáticamente al validar la transacción.'
                : locale === 'pt'
                  ? 'Seu pagamento foi processado com segurança pelo PayPal. Nosso sistema confirma sua estadia automaticamente ao validar a transação.'
                  : 'Your payment was securely processed by PayPal. Our system confirms your stay automatically upon validating the transaction.'
              : locale === 'es'
                ? 'Tu pago fue procesado de forma segura por Stripe. Nuestro sistema confirma tu estancia automáticamente al validar la notificación oficial.'
                : locale === 'pt'
                  ? 'Seu pagamento foi processado com segurança pela Stripe. Nosso sistema confirma sua estadia automaticamente ao validar a notificação oficial.'
                  : 'Your payment was securely processed by Stripe. Our system confirms your stay automatically upon validating the official payment notification.'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#fbf7f0] border border-[#e8dcc7] p-4 text-left space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#5d6b66]">
              {locale === 'es' ? 'Referencia:' : 'Reference:'}
            </span>
            <span className="font-mono font-bold text-[#1d3a32]">{ref}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5d6b66]">
              {locale === 'es' ? 'Estado:' : 'Status:'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-green-700">
              {confirmState === 'verifying' && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}
              {confirmState === 'verifying'
                ? locale === 'es'
                  ? 'Verificando pago...'
                  : 'Verifying payment...'
                : confirmState === 'confirmed'
                  ? locale === 'es'
                    ? 'Confirmada y pagada'
                    : 'Confirmed & Paid'
                  : locale === 'es'
                    ? 'Pago procesado'
                    : 'Payment processed'}
            </span>
          </div>
          {sessionId && (
            <div className="flex justify-between gap-4">
              <span className="text-[#5d6b66] shrink-0">
                {provider === 'paypal' ? 'PayPal Order ID:' : 'Stripe ID:'}
              </span>
              <span className="font-mono text-[11px] text-[#1d3a32] truncate">
                {sessionId}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[#5d6b66]">
          <ShieldCheck className="w-4 h-4 text-[#3f8f8a]" />
          <span>
            {locale === 'es'
              ? 'Transacción protegida con cifrado SSL y 3D Secure'
              : 'Protected by SSL encryption & 3D Secure'}
          </span>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-full bg-[#1d3a32] hover:bg-[#142a24] text-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {locale === 'es'
                ? 'Volver a 4 Elements Contadora'
                : locale === 'pt'
                  ? 'Voltar para 4 Elements Contadora'
                  : 'Back to 4 Elements Contadora'}
            </span>
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f3ebdd] flex items-center justify-center text-sm text-[#1d3a32]">
          Cargando confirmación...
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  )
}
