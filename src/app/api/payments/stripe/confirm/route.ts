import { NextRequest, NextResponse } from 'next/server'
import { getStripeClient, isStripeConfigured } from '@/lib/stripe/client'
import { confirmStripeReservation } from '@/lib/stripe/confirm-reservation'

export const dynamic = 'force-dynamic'

/**
 * Verificación autoritativa en servidor al volver de Stripe (/checkout/success).
 * Consulta directamente a Stripe con STRIPE_SECRET_KEY (nunca confía en el cliente)
 * para confirmar la reserva incluso en desarrollo local sin Stripe CLI.
 */
export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'Stripe no está configurado.' },
      { status: 503 }
    )
  }

  let body: { sessionId?: string; paymentIntentId?: string }
  try {
    body = (await request.json()) as {
      sessionId?: string
      paymentIntentId?: string
    }
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 })
  }

  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
  const paymentIntentId =
    typeof body.paymentIntentId === 'string' ? body.paymentIntentId.trim() : ''

  if (!sessionId && !paymentIntentId) {
    return NextResponse.json(
      { error: 'Se requiere sessionId o paymentIntentId' },
      { status: 400 }
    )
  }

  try {
    const stripe = getStripeClient()

    if (sessionId) {
      const session = await stripe.checkout.sessions.retrieve(sessionId)
      if (session.payment_status !== 'paid') {
        return NextResponse.json({
          ok: false,
          paid: false,
          status: session.payment_status,
        })
      }

      const reservationId =
        session.metadata?.reservationId || session.client_reference_id || ''
      if (!reservationId) {
        return NextResponse.json(
          { error: 'Sesión sin reservationId en metadata' },
          { status: 400 }
        )
      }

      const result = await confirmStripeReservation({
        reservationId,
        hostfullyLeadUid: session.metadata?.hostfullyLeadUid || '',
        eventType: 'success_page.checkout_session_verify',
        auditPayload: { sessionId: session.id, amountTotal: session.amount_total },
      })

      return NextResponse.json({ ok: true, paid: true, reservationId, ...result })
    }

    const intent = await stripe.paymentIntents.retrieve(paymentIntentId)
    if (intent.status !== 'succeeded') {
      return NextResponse.json({
        ok: false,
        paid: false,
        status: intent.status,
      })
    }

    const reservationId = intent.metadata?.reservationId || undefined
    if (!reservationId && !intent.metadata?.propertyUid) {
      return NextResponse.json(
        { error: 'PaymentIntent sin datos de reserva en metadata' },
        { status: 400 }
      )
    }

    const result = await confirmStripeReservation({
      reservationId,
      hostfullyLeadUid: intent.metadata?.hostfullyLeadUid || '',
      paymentIntentId: intent.id,
      metadata: intent.metadata,
      eventType: 'success_page.payment_intent_verify',
      auditPayload: {
        paymentIntentId: intent.id,
        amount: intent.amount_received,
      },
    })

    return NextResponse.json({ ok: true, paid: true, ...result })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error verificando pago en Stripe'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
