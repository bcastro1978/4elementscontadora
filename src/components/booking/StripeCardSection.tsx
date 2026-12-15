'use client'

import React from 'react'
import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
  Elements,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js'
import { loadStripe, type StripeCardNumberElement } from '@stripe/stripe-js'

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
const stripePromise = publishableKey ? loadStripe(publishableKey) : null

const ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '14px',
      color: '#1d3a32',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      '::placeholder': {
        color: '#8c9691',
      },
    },
    invalid: {
      color: '#b91c1c',
    },
  },
}

export interface StripeCardConfirmHandle {
  confirmCard: (params: {
    clientSecret: string
    billingName: string
    billingEmail: string
  }) => Promise<{ error?: string; paymentIntentId?: string }>
}

interface InnerCardFieldsProps {
  locale: 'es' | 'en' | 'pt'
  onReadyHandle: (handle: StripeCardConfirmHandle | null) => void
}

function InnerCardFields({ locale, onReadyHandle }: InnerCardFieldsProps) {
  const stripe = useStripe()
  const elements = useElements()

  React.useEffect(() => {
    if (!stripe || !elements) {
      onReadyHandle(null)
      return
    }

    onReadyHandle({
      confirmCard: async ({ clientSecret, billingName, billingEmail }) => {
        const cardNumber = elements.getElement(CardNumberElement) as
          | StripeCardNumberElement
          | null
        if (!cardNumber) {
          return {
            error:
              locale === 'es'
                ? 'Ingresa los datos de tu tarjeta.'
                : 'Please enter your card details.',
          }
        }

        const result = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardNumber,
            billing_details: {
              name: billingName,
              email: billingEmail,
            },
          },
        })

        if (result.error) {
          return { error: result.error.message || 'Error al procesar el pago.' }
        }
        if (result.paymentIntent?.status === 'succeeded') {
          return { paymentIntentId: result.paymentIntent.id }
        }
        return {
          error:
            locale === 'es'
              ? 'El pago requiere confirmación adicional o no se completó.'
              : 'Payment requires additional confirmation or was not completed.',
        }
      },
    })

    return () => onReadyHandle(null)
  }, [stripe, elements, locale, onReadyHandle])

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[#dfd3be] bg-white px-3.5 py-3">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
          {locale === 'es'
            ? 'Número de tarjeta'
            : locale === 'pt'
              ? 'Número do cartão'
              : 'Card number'}
        </span>
        <CardNumberElement options={{ ...ELEMENT_OPTIONS, showIcon: true }} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#dfd3be] bg-white px-3.5 py-3">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
            {locale === 'es'
              ? 'Fecha de vencimiento'
              : locale === 'pt'
                ? 'Validade'
                : 'Expiration date'}
          </span>
          <CardExpiryElement options={ELEMENT_OPTIONS} />
        </div>
        <div className="rounded-xl border border-[#dfd3be] bg-white px-3.5 py-3">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
            {locale === 'es'
              ? 'Código de seguridad'
              : locale === 'pt'
                ? 'Código de segurança'
                : 'Security code'}
          </span>
          <CardCvcElement options={ELEMENT_OPTIONS} />
        </div>
      </div>
    </div>
  )
}

export function StripeCardSection({
  locale,
  onReadyHandle,
}: InnerCardFieldsProps) {
  if (!stripePromise) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        {locale === 'es'
          ? 'Falta configurar NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.'
          : 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured.'}
      </div>
    )
  }

  return (
    <Elements stripe={stripePromise}>
      <InnerCardFields locale={locale} onReadyHandle={onReadyHandle} />
    </Elements>
  )
}
