import { NextRequest, NextResponse } from 'next/server'
import { capturePayPalOrder, isPayPalConfigured } from '@/lib/paypal/client'
import { confirmPayPalReservation, logPayPalEvent } from '@/lib/paypal/confirm-reservation'

/**
 * Captura una orden de PayPal aprobada por el huésped y confirma la reserva
 * en Hostfully (BOOKED) y Supabase (confirmada/pagado).
 */
export async function POST(request: NextRequest) {
  if (!isPayPalConfigured()) {
    return NextResponse.json(
      { error: 'PayPal no está configurado en este entorno.' },
      { status: 503 }
    )
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { orderId?: string }
    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : ''

    if (!orderId) {
      return NextResponse.json({ error: 'orderId requerido' }, { status: 400 })
    }

    const capture = await capturePayPalOrder(orderId)
    if (capture.status !== 'COMPLETED') {
      return NextResponse.json({
        ok: true,
        paid: false,
        status: capture.status,
      })
    }

    const result = await confirmPayPalReservation({
      orderId: capture.orderId,
      captureId: capture.captureId,
    })

    return NextResponse.json({
      ok: true,
      paid: true,
      orderId: capture.orderId,
      captureId: capture.captureId,
      reservationId: result.reservationId,
      reservationCode: result.reservationCode,
      hostfullyUpdated: result.hostfullyUpdated,
      idempotent: result.idempotent,
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error capturando orden de PayPal'
    console.error('[PayPal Capture] Error:', message)
    await logPayPalEvent('order.capture_error', { message }, 'error', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
