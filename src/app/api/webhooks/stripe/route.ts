import { NextRequest, NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { updateHostfullyLeadStatus } from '@/lib/hostfully/client'
import { getStripeClient, isStripeConfigured } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

async function logStripeWebhook(
  eventType: string,
  payload: Record<string, unknown>,
  status: 'success' | 'ignored' | 'error',
  errorMessage?: string
) {
  try {
    const supabase = createAdminClient()
    await supabase.from('webhook_logs').insert({
      source: 'stripe',
      event_type: eventType,
      payload,
      processing_status: status,
      error_message: errorMessage || null,
      processed_at: new Date().toISOString(),
    })
  } catch {
    // No bloquear el procesamiento si webhook_logs no responde
  }
}

/**
 * Webhook oficial de Stripe.
 * Valida la firma criptográfica `stripe-signature` con `STRIPE_WEBHOOK_SECRET`
 * antes de confirmar reservas en Supabase y Hostfully.
 */
export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'Stripe no está configurado.' },
      { status: 503 }
    )
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!webhookSecret) {
    return NextResponse.json(
      {
        error:
          'STRIPE_WEBHOOK_SECRET no configurado. Configúralo en .env.local / Vercel para validar firmas de Stripe.',
      },
      { status: 503 }
    )
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) {
    return NextResponse.json(
      { error: 'Cabecera stripe-signature ausente.' },
      { status: 400 }
    )
  }

  const rawBody = await request.text()
  const stripe = getStripeClient()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Firma inválida'
    console.error('[Stripe Webhook] Firma rechazada:', message)
    return NextResponse.json(
      { error: `Firma Stripe inválida: ${message}` },
      { status: 400 }
    )
  }

  const supabase = createAdminClient()

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      const reservationId =
        session.metadata?.reservationId || session.client_reference_id || ''
      const hostfullyLeadUid = session.metadata?.hostfullyLeadUid || ''

      if (session.payment_status !== 'paid') {
        await logStripeWebhook(
          event.type,
          { eventId: event.id, sessionId: session.id, paymentStatus: session.payment_status },
          'ignored',
          'payment_status_not_paid'
        )
        return NextResponse.json({ ok: true, ignored: true })
      }

      if (!reservationId) {
        await logStripeWebhook(
          event.type,
          { eventId: event.id, sessionId: session.id },
          'ignored',
          'missing_reservation_id'
        )
        return NextResponse.json({ ok: true, ignored: true })
      }

      // Idempotencia: verificar si ya fue confirmada/pagada
      const { data: current } = await supabase
        .from('reservations')
        .select('id, status, payment_status, hostfully_lead_uid')
        .eq('id', reservationId)
        .maybeSingle()

      if (current?.payment_status === 'pagado' && current?.status === 'confirmada') {
        await logStripeWebhook(
          event.type,
          { eventId: event.id, reservationId, sessionId: session.id },
          'ignored',
          'already_paid_idempotent'
        )
        return NextResponse.json({ ok: true, idempotent: true, reservationId })
      }

      const { error: updateErr } = await supabase
        .from('reservations')
        .update({
          status: 'confirmada',
          payment_status: 'pagado',
          payment_method: 'stripe',
          updated_at: new Date().toISOString(),
        })
        .eq('id', reservationId)

      if (updateErr) {
        throw new Error(`Supabase update error: ${updateErr.message}`)
      }

      const leadUidToConfirm =
        hostfullyLeadUid || current?.hostfully_lead_uid || ''
      if (leadUidToConfirm) {
        try {
          await updateHostfullyLeadStatus(leadUidToConfirm, 'BOOKED')
        } catch (hfErr) {
          console.warn(
            `[Stripe Webhook] Hostfully BOOKED update warning (${leadUidToConfirm}):`,
            hfErr instanceof Error ? hfErr.message : 'unknown'
          )
        }
      }

      await logStripeWebhook(event.type, {
        eventId: event.id,
        reservationId,
        sessionId: session.id,
        amountTotal: session.amount_total,
        currency: session.currency,
      }, 'success')

      return NextResponse.json({ ok: true, confirmed: true, reservationId })
    }

    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object as Stripe.PaymentIntent
      const reservationId = intent.metadata?.reservationId || ''
      const hostfullyLeadUid = intent.metadata?.hostfullyLeadUid || ''

      if (!reservationId) {
        await logStripeWebhook(
          event.type,
          { eventId: event.id, paymentIntentId: intent.id },
          'ignored',
          'missing_reservation_id'
        )
        return NextResponse.json({ ok: true, ignored: true })
      }

      const { data: current } = await supabase
        .from('reservations')
        .select('id, status, payment_status, hostfully_lead_uid')
        .eq('id', reservationId)
        .maybeSingle()

      if (current?.payment_status === 'pagado' && current?.status === 'confirmada') {
        await logStripeWebhook(
          event.type,
          { eventId: event.id, reservationId, paymentIntentId: intent.id },
          'ignored',
          'already_paid_idempotent'
        )
        return NextResponse.json({ ok: true, idempotent: true, reservationId })
      }

      const { error: updateErr } = await supabase
        .from('reservations')
        .update({
          status: 'confirmada',
          payment_status: 'pagado',
          payment_method: 'stripe',
          updated_at: new Date().toISOString(),
        })
        .eq('id', reservationId)

      if (updateErr) {
        throw new Error(`Supabase update error: ${updateErr.message}`)
      }

      const leadUidToConfirm =
        hostfullyLeadUid || current?.hostfully_lead_uid || ''
      if (leadUidToConfirm) {
        try {
          await updateHostfullyLeadStatus(leadUidToConfirm, 'BOOKED')
        } catch (hfErr) {
          console.warn(
            `[Stripe Webhook] Hostfully BOOKED update warning (${leadUidToConfirm}):`,
            hfErr instanceof Error ? hfErr.message : 'unknown'
          )
        }
      }

      await logStripeWebhook(event.type, {
        eventId: event.id,
        reservationId,
        paymentIntentId: intent.id,
        amount: intent.amount_received,
        currency: intent.currency,
      }, 'success')

      return NextResponse.json({ ok: true, confirmed: true, reservationId })
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session
      const reservationId =
        session.metadata?.reservationId || session.client_reference_id || ''

      if (reservationId) {
        await supabase
          .from('reservations')
          .update({
            payment_status: 'expirado',
            status: 'cancelada',
            updated_at: new Date().toISOString(),
          })
          .eq('id', reservationId)
          .in('payment_status', ['pendiente', 'checkout_iniciado'])
      }

      await logStripeWebhook(event.type, {
        eventId: event.id,
        reservationId,
        sessionId: session.id,
      }, 'success')
      return NextResponse.json({ ok: true, expired: true, reservationId })
    }

    if (event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object as Stripe.PaymentIntent
      const reservationId = intent.metadata?.reservationId || ''
      if (reservationId) {
        await supabase
          .from('reservations')
          .update({
            payment_status: 'fallido',
            updated_at: new Date().toISOString(),
          })
          .eq('id', reservationId)
          .neq('payment_status', 'pagado')
      }

      await logStripeWebhook(event.type, {
        eventId: event.id,
        reservationId,
        paymentIntentId: intent.id,
      }, 'success')
      return NextResponse.json({ ok: true, failedRecorded: true })
    }

    if (event.type === 'charge.refunded') {
      const charge = event.data.object as Stripe.Charge
      const reservationId = charge.metadata?.reservationId || ''
      if (reservationId) {
        await supabase
          .from('reservations')
          .update({
            payment_status: 'reembolsado',
            status: 'cancelada',
            updated_at: new Date().toISOString(),
          })
          .eq('id', reservationId)
      }

      await logStripeWebhook(event.type, {
        eventId: event.id,
        reservationId,
        chargeId: charge.id,
      }, 'success')
      return NextResponse.json({ ok: true, refunded: true })
    }

    await logStripeWebhook(event.type, { eventId: event.id }, 'ignored', 'unhandled_event')
    return NextResponse.json({ ok: true, ignored: true, eventType: event.type })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Stripe webhook processing error'
    console.error('[Stripe Webhook] Error:', message)
    await logStripeWebhook(event.type, { eventId: event.id }, 'error', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
