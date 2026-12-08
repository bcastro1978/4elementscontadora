import { NextRequest, NextResponse } from 'next/server'
import {
  deleteHostfullyWebhook,
  getWebhookCallbackUrl,
  listHostfullyWebhooks,
  registerAllHostfullyWebhooks,
  validateWebhookConfig,
} from '@/lib/hostfully/webhooks'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/webhooks
 * Lista los webhooks registrados en Hostfully (marcando los de 4 Elements)
 * y los últimos eventos registrados en `webhook_logs`.
 */
export async function GET() {
  try {
    const callbackUrl = getWebhookCallbackUrl()
    const webhooks = await listHostfullyWebhooks()
    const ownWebhooks = webhooks.filter((w) => w.callbackUrl === callbackUrl)

    let recentLogs: unknown[] = []
    try {
      const supabase = createAdminClient()
      const { data } = await supabase
        .from('webhook_logs')
        .select('*')
        .eq('source', 'hostfully')
        .order('processed_at', { ascending: false })
        .limit(25)
      if (data) recentLogs = data
    } catch {
      // webhook_logs aún no creada; no bloquea el listado
    }

    return NextResponse.json({
      success: true,
      callbackUrl,
      ownCount: ownWebhooks.length,
      totalAgencyCount: webhooks.length,
      ownWebhooks,
      allWebhooks: webhooks,
      recentLogs,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error listando webhooks'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

/**
 * POST /api/admin/webhooks
 * Acciones: `register_all`, `test_endpoint`, `validate_config`.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as { action?: string }
    const action = body.action || 'validate_config'

    if (action === 'register_all') {
      const result = await registerAllHostfullyWebhooks()
      return NextResponse.json({
        ok: result.failed === 0,
        ...result,
      })
    }

    if (action === 'test_endpoint') {
      const callbackUrl = getWebhookCallbackUrl()
      const res = await fetch(callbackUrl, { method: 'GET' })
      return NextResponse.json({
        success: res.ok,
        status: res.status,
        callbackUrl,
      })
    }

    if (action === 'validate_config') {
      const config = validateWebhookConfig()
      return NextResponse.json({ success: config.valid, ...config })
    }

    return NextResponse.json(
      { success: false, error: 'Acción no válida' },
      { status: 400 }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error procesando webhook'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

/**
 * DELETE /api/admin/webhooks?id=<webhookUid>
 */
export async function DELETE(request: NextRequest) {
  const webhookId = request.nextUrl.searchParams.get('id')
  if (!webhookId) {
    return NextResponse.json(
      { success: false, error: 'Webhook ID requerido' },
      { status: 400 }
    )
  }

  try {
    await deleteHostfullyWebhook(webhookId)
    return NextResponse.json({ success: true, deletedId: webhookId })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error eliminando webhook'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
