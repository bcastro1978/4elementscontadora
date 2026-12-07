import { NextRequest, NextResponse } from 'next/server'
import { HOSTFULLY_SCOPED_UIDS } from '@/lib/constants/properties'
import { isValidYYYYMMDD, getTodayYYYYMMDD } from '@/lib/date-utils'
import {
  buildReport,
  dayNumToYmd,
  ymdToDayNum,
  type ReportReservationInput,
} from '@/lib/reports/metrics'
import { GET as getReservations } from '../reservations/route'

export const dynamic = 'force-dynamic'

const MAX_RANGE_DAYS = 800

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const year = Number(getTodayYYYYMMDD().slice(0, 4))
  const from = params.get('from') || `${year}-01-01`
  const to = params.get('to') || `${year}-12-31`
  const scope = params.get('property') || 'all'

  if (!isValidYYYYMMDD(from) || !isValidYYYYMMDD(to)) {
    return NextResponse.json(
      { error: 'Fechas inválidas. Usa el formato YYYY-MM-DD.' },
      { status: 400 }
    )
  }
  const days = ymdToDayNum(to) - ymdToDayNum(from) + 1
  if (days < 1) {
    return NextResponse.json(
      { error: 'La fecha final debe ser igual o posterior a la inicial.' },
      { status: 400 }
    )
  }
  if (days > MAX_RANGE_DAYS) {
    return NextResponse.json(
      { error: `El rango máximo es de ${MAX_RANGE_DAYS} días.` },
      { status: 400 }
    )
  }
  if (scope !== 'all' && !HOSTFULLY_SCOPED_UIDS.includes(scope)) {
    return NextResponse.json(
      { error: 'Propiedad no autorizada.' },
      { status: 400 }
    )
  }

  const res = await getReservations()
  const data = (await res.json()) as {
    reservations: ReportReservationInput[]
    sources: { hostfullyOk: boolean; supabaseOk: boolean }
    warnings: string[]
  }

  if (!data.sources?.hostfullyOk) {
    return NextResponse.json(
      {
        error:
          'No se pudo conectar con Hostfully, por lo que no se puede generar el reporte con datos reales.',
        warnings: data.warnings || [],
      },
      { status: 503 }
    )
  }

  const report = buildReport(data.reservations || [], { from, to, scope })

  return NextResponse.json({
    report,
    totalReservationsAnalyzed: (data.reservations || []).length,
    previousRange: {
      from: dayNumToYmd(ymdToDayNum(from) - days),
      to: dayNumToYmd(ymdToDayNum(from) - 1),
    },
    sources: data.sources,
    warnings: data.warnings || [],
    generatedAt: new Date().toISOString(),
  })
}
