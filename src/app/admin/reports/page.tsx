'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  CalendarClock,
  CircleDollarSign,
  Download,
  Hourglass,
  Moon,
  Percent,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Users,
  XCircle,
  BedDouble,
  Receipt,
  Info,
  Trophy,
  Search,
} from 'lucide-react'
import { PROPERTIES_INVENTORY } from '@/lib/constants/properties'
import type {
  KpiSet,
  PropertyRow,
  ReportResult,
  SeriesPoint,
} from '@/lib/reports/metrics'

interface ReportApiResponse {
  report: ReportResult
  totalReservationsAnalyzed: number
  warnings: string[]
  generatedAt: string
  error?: string
}

// ---------- Fechas (sin desfase de zona horaria) ----------
const pad = (n: number) => String(n).padStart(2, '0')
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`
function todayYmd(): string {
  const t = new Date()
  return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate())
}
function addDays(s: string, days: number): string {
  const [y, m, d] = s.split('-').map(Number)
  const u = new Date(Date.UTC(y, m - 1, d + days))
  return ymd(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate())
}
function endOfMonth(y: number, m: number): string {
  return ymd(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate())
}

interface Preset {
  id: string
  label: string
  range: () => { from: string; to: string }
}

const PRESETS: Preset[] = [
  {
    id: 'month',
    label: 'Este mes',
    range: () => {
      const [y, m] = todayYmd().split('-').map(Number)
      return { from: ymd(y, m, 1), to: endOfMonth(y, m) }
    },
  },
  {
    id: 'prev-month',
    label: 'Mes anterior',
    range: () => {
      const [y, m] = todayYmd().split('-').map(Number)
      const py = m === 1 ? y - 1 : y
      const pm = m === 1 ? 12 : m - 1
      return { from: ymd(py, pm, 1), to: endOfMonth(py, pm) }
    },
  },
  {
    id: 'next30',
    label: 'Próx. 30 días',
    range: () => ({ from: todayYmd(), to: addDays(todayYmd(), 29) }),
  },
  {
    id: 'next90',
    label: 'Próx. 90 días',
    range: () => ({ from: todayYmd(), to: addDays(todayYmd(), 89) }),
  },
  {
    id: 'year',
    label: 'Año en curso',
    range: () => {
      const y = Number(todayYmd().slice(0, 4))
      return { from: ymd(y, 1, 1), to: ymd(y, 12, 31) }
    },
  },
  {
    id: 'prev-year',
    label: 'Año anterior',
    range: () => {
      const y = Number(todayYmd().slice(0, 4)) - 1
      return { from: ymd(y, 1, 1), to: ymd(y, 12, 31) }
    },
  },
]

// ---------- Formatos ----------
const usd = (n: number | null | undefined, digits = 0) =>
  n == null
    ? '—'
    : `$${n.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })}`
const pct = (n: number | null | undefined, digits = 1) =>
  n == null ? '—' : `${(n * 100).toFixed(digits)}%`
const num = (n: number | null | undefined, digits = 0) =>
  n == null
    ? '—'
    : n.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })

function relDelta(cur: number | null, prev: number | null): number | null {
  if (cur == null || prev == null || prev === 0) return null
  return (cur - prev) / Math.abs(prev)
}

// ---------- Componentes ----------
function Delta({
  value,
  kind = 'pct',
  invert = false,
}: {
  value: number | null
  kind?: 'pct' | 'pp'
  invert?: boolean
}) {
  if (value == null || !Number.isFinite(value)) {
    return <span className="text-[11px] text-neutral-400">Sin base de comparación</span>
  }
  const rounded = kind === 'pp' ? value * 100 : value * 100
  if (Math.abs(rounded) < 0.05) {
    return <span className="text-[11px] text-neutral-500">Sin cambio vs. período anterior</span>
  }
  const good = invert ? rounded < 0 : rounded > 0
  const Icon = rounded > 0 ? TrendingUp : TrendingDown
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
        good ? 'text-green-600' : 'text-red-600'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {rounded > 0 ? '+' : ''}
      {rounded.toFixed(1)}
      {kind === 'pp' ? ' pp' : '%'} vs. período anterior
    </span>
  )
}

function KpiCard({
  title,
  value,
  sub,
  icon,
  tone,
  delta,
  hint,
}: {
  title: string
  value: string
  sub?: string
  icon: React.ReactNode
  tone: string
  delta?: React.ReactNode
  hint: string
}) {
  return (
    <div
      className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs flex flex-col gap-3"
      title={hint}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
          {title}
        </span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tone}`}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-neutral-900 leading-none">{value}</div>
        {sub && <div className="text-[11px] text-neutral-500 mt-1.5">{sub}</div>}
      </div>
      {delta && <div className="mt-auto">{delta}</div>}
    </div>
  )
}

function niceMax(v: number): number {
  if (v <= 0) return 1
  const exp = Math.pow(10, Math.floor(Math.log10(v)))
  const f = v / exp
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10
  return nice * exp
}

const W = 820
const H = 280
const PAD = { l: 56, r: 48, t: 16, b: 34 }

function labelStep(n: number): number {
  return n <= 12 ? 1 : Math.ceil(n / 12)
}

function RevenueChart({ series }: { series: SeriesPoint[] }) {
  const maxRev = niceMax(Math.max(...series.map((s) => s.revenue), 0))
  const iw = W - PAD.l - 16
  const ih = H - PAD.t - PAD.b
  const slot = iw / Math.max(series.length, 1)
  const barW = Math.max(4, Math.min(40, slot * 0.64))
  const x = (i: number) => PAD.l + slot * i + slot / 2
  const yRev = (v: number) => PAD.t + ih - (v / maxRev) * ih
  const step = labelStep(series.length)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Ingresos por período">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - 16} y1={PAD.t + ih - t * ih} y2={PAD.t + ih - t * ih} stroke="#eee7da" />
          <text x={PAD.l - 8} y={PAD.t + ih - t * ih + 3} textAnchor="end" fontSize="10" fill="#8a8a80">
            {usd(maxRev * t)}
          </text>
        </g>
      ))}
      {series.map((s, i) => (
        <g key={s.key}>
          <rect
            x={x(i) - barW / 2}
            y={yRev(s.revenue)}
            width={barW}
            height={Math.max(0, PAD.t + ih - yRev(s.revenue))}
            rx={4}
            fill="#1d3a32"
            opacity={s.revenue > 0 ? 0.92 : 0.15}
          >
            <title>{`${s.label}\nIngresos (Bruto): ${usd(s.revenue, 2)}\nNoches vendidas: ${s.soldNights}\nOcupación: ${pct(s.occupancy)}`}</title>
          </rect>
          {i % step === 0 && (
            <text x={x(i)} y={H - 12} textAnchor="middle" fontSize="10" fill="#6b6b62">
              {s.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

function PropertyRateComparisonChart({ properties }: { properties: PropertyRow[] }) {
  const active = properties.filter((p) => p.revenue > 0 || p.bookings > 0)
  const list = active.length > 0 ? active : properties.slice(1)
  const maxRate = niceMax(Math.max(...list.map((p) => Math.max(p.adr ?? 0, p.revpar)), 100))

  return (
    <div className="space-y-3.5 pt-1">
      {list.map((p) => {
        const adrPct = p.adr != null ? Math.min(100, (p.adr / maxRate) * 100) : 0
        const revparPct = Math.min(100, (p.revpar / maxRate) * 100)
        return (
          <div key={p.uid} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-semibold text-neutral-800 truncate">{p.name}</span>
              <span className="text-[11px] text-neutral-500 shrink-0">
                ADR <strong className="text-[#c26a45]">{usd(p.adr, 0)}</strong> · RevPAR{' '}
                <strong className="text-[#3f8f8a]">{usd(p.revpar, 0)}</strong>
              </span>
            </div>
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-[#c26a45] transition-all"
                  style={{ width: `${adrPct}%` }}
                  title={`ADR: ${usd(p.adr, 2)}`}
                />
              </div>
              <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-[#3f8f8a] transition-all"
                  style={{ width: `${revparPct}%` }}
                  title={`RevPAR: ${usd(p.revpar, 2)}`}
                />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Legend({ items }: { items: { color: string; label: string; dashed?: boolean; bar?: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-4 text-[11px] text-neutral-600">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          {it.bar ? (
            <span className="w-3 h-3 rounded-sm" style={{ background: it.color }} />
          ) : (
            <span
              className="w-5 h-0"
              style={{ borderTop: `2.5px ${it.dashed ? 'dashed' : 'solid'} ${it.color}` }}
            />
          )}
          {it.label}
        </span>
      ))}
    </div>
  )
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  confirmed: { label: 'Confirmadas', color: '#2f8f5b' },
  completed: { label: 'Completadas', color: '#3b82c4' },
  pending: { label: 'Pendientes', color: '#e0a526' },
  cancelled: { label: 'Canceladas', color: '#d4533f' },
}

function csvCell(v: unknown): string {
  const s = String(v ?? '')
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// ---------- Página ----------
export default function ReportsPage() {
  const initial = PRESETS.find((p) => p.id === 'year')!.range()
  const [from, setFrom] = useState(initial.from)
  const [to, setTo] = useState(initial.to)
  const [activePreset, setActivePreset] = useState<string | null>('year')
  const [property, setProperty] = useState('all')
  const [resSearch, setResSearch] = useState('')
  const [resStatus, setResStatus] = useState<'all' | 'active' | 'pending' | 'cancelled'>('all')
  const [resPage, setResPage] = useState(1)
  const [data, setData] = useState<ReportApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams({ from, to, property })
      const res = await fetch(`/api/admin/reports?${qs.toString()}`, { cache: 'no-store' })
      const json = (await res.json()) as ReportApiResponse
      if (!res.ok) throw new Error(json.error || `Error ${res.status} al generar el reporte`)
      setData(json)
    } catch (err) {
      setData(null)
      setError(err instanceof Error ? err.message : 'No se pudo generar el reporte')
    } finally {
      setLoading(false)
    }
  }, [from, to, property])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    setResPage(1)
  }, [resSearch, resStatus, from, to, property])

  const applyPreset = (p: Preset) => {
    const r = p.range()
    setFrom(r.from)
    setTo(r.to)
    setActivePreset(p.id)
  }

  const report = data?.report
  const k: KpiSet | undefined = report?.kpis
  const prev: KpiSet | undefined = report?.previous

  const granLabel = report
    ? report.granularity === 'day'
      ? 'diario'
      : report.granularity === 'week'
        ? 'semanal'
        : 'mensual'
    : ''

  const totalStatuses = useMemo(
    () => (report ? Object.values(report.statuses).reduce((a, b) => a + b, 0) : 0),
    [report]
  )
  const maxPropRevenue = useMemo(
    () => Math.max(...(report?.properties.map((p) => p.revenue) ?? [0]), 1),
    [report]
  )

  const propertyHighlights = useMemo(() => {
    if (!report) return null
    const withActivity = report.properties.filter((p) => p.revenue > 0 || p.occupancy > 0)
    if (withActivity.length === 0) return null
    const topRev = [...withActivity].sort((a, b) => b.revenue - a.revenue)[0]
    const topOcc = [...withActivity].sort((a, b) => b.occupancy - a.occupancy)[0]
    const withAdr = withActivity.filter((p) => p.adr != null)
    const topAdr = [...withAdr].sort((a, b) => (b.adr ?? 0) - (a.adr ?? 0))[0] ?? null
    const topRevpar = [...withActivity].sort((a, b) => b.revpar - a.revpar)[0]
    return { topRev, topOcc, topAdr, topRevpar }
  }, [report])

  const filteredReservations = useMemo(() => {
    if (!report?.reservations) return []
    const q = resSearch.trim().toLowerCase()
    return report.reservations.filter((r) => {
      if (resStatus === 'active' && r.status !== 'confirmed' && r.status !== 'completed') return false
      if (resStatus === 'pending' && r.status !== 'pending') return false
      if (resStatus === 'cancelled' && r.status !== 'cancelled') return false
      if (!q) return true
      return (
        r.code.toLowerCase().includes(q) ||
        r.guestName.toLowerCase().includes(q) ||
        r.villaName.toLowerCase().includes(q) ||
        r.channel.toLowerCase().includes(q)
      )
    })
  }, [report, resSearch, resStatus])

  const PAGE_SIZE = 20
  const totalPages = Math.max(1, Math.ceil(filteredReservations.length / PAGE_SIZE))
  const safePage = Math.min(resPage, totalPages)
  const pagedReservations = useMemo(
    () =>
      filteredReservations.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
      ),
    [filteredReservations, safePage]
  )

  const exportCsv = () => {
    if (!report || !k) return
    const lines: unknown[][] = [
      ['Reporte 4 Elements', report.scopeLabel, report.range.from, report.range.to],
      [],
      ['Indicador', 'Valor', 'Período anterior'],
      ['Ingresos (USD)', k.revenue, prev?.revenue],
      ['Ocupación', pct(k.occupancy), pct(prev?.occupancy)],
      ['ADR (USD)', k.adr, prev?.adr],
      ['RevPAR (USD)', k.revpar, prev?.revpar],
      ['Noches vendidas', k.soldNights, prev?.soldNights],
      ['Noches disponibles', k.availableNights, prev?.availableNights],
      ['Reservas (llegadas)', k.bookings, prev?.bookings],
      ['Estadía media (noches)', k.alos, prev?.alos],
      ['Valor medio por reserva (USD)', k.avgBookingValue, prev?.avgBookingValue],
      ['Anticipación media (días)', k.avgLeadTimeDays, prev?.avgLeadTimeDays],
      ['Tasa de cancelación', pct(k.cancellationRate), pct(prev?.cancellationRate)],
      ['Ingresos pendientes de confirmar (USD)', k.pendingRevenue, prev?.pendingRevenue],
      [],
      ['Período', 'Ingresos', 'Ocupación', 'ADR', 'RevPAR', 'Noches vendidas', 'Noches disponibles'],
      ...report.series.map((s) => [s.label, s.revenue, pct(s.occupancy), s.adr, s.revpar, s.soldNights, s.availableNights]),
      [],
      ['Unidad', 'Ingresos', 'Ocupación', 'ADR', 'RevPAR', 'Reservas', 'Estadía media'],
      ...report.properties.map((p) => [p.name, p.revenue, pct(p.occupancy), p.adr, p.revpar, p.bookings, p.alos]),
      [],
      ['Canal', 'Ingresos', 'Participación'],
      ...report.channels.map((c) => [c.channel, c.revenue, pct(c.share)]),
      [],
      ['Código', 'Huésped', 'Unidad', 'Check-in', 'Check-out', 'Noches', 'Canal', 'Estado', 'Monto Bruto'],
      ...(report.reservations || []).map((r) => [
        r.code,
        r.guestName,
        r.villaName,
        r.checkIn,
        r.checkOut,
        r.nights,
        r.channel,
        r.status,
        r.totalPrice,
      ]),
    ]
    const csv = lines.map((row) => row.map(csvCell).join(',')).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reporte-4elements-${report.range.from}_${report.range.to}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const isChild = report && report.scope !== 'all' && report.unitsInScope === 1 && (k?.blockedNights ?? 0) > 0

  return (
    <div className="space-y-6">
      {/* Encabezado + filtros */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#c26a45]">
              Reportes del propietario
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32] mt-1">
              Desempeño de ocupación e ingresos
            </h1>
            <p className="text-xs text-neutral-500 mt-1 max-w-2xl">
              Indicadores calculados con las reservas reales de Hostfully, por rango de fechas y
              por unidad, con comparación contra el período inmediatamente anterior.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-neutral-500 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
            <button
              onClick={exportCsv}
              disabled={!report || loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1d3a32] hover:bg-[#142a24] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5 text-[#e0b56a]" />
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                activePreset === p.id
                  ? 'bg-[#1d3a32] text-white border-[#1d3a32]'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider space-y-1.5">
            Desde
            <input
              type="date"
              value={from}
              max={to}
              onChange={(e) => {
                setFrom(e.target.value)
                setActivePreset(null)
              }}
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-normal text-neutral-800 normal-case tracking-normal outline-none focus:border-[#3f8f8a]"
            />
          </label>
          <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider space-y-1.5">
            Hasta
            <input
              type="date"
              value={to}
              min={from}
              onChange={(e) => {
                setTo(e.target.value)
                setActivePreset(null)
              }}
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-normal text-neutral-800 normal-case tracking-normal outline-none focus:border-[#3f8f8a]"
            />
          </label>
          <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider space-y-1.5">
            Villa / unidad
            <select
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-normal text-neutral-800 normal-case tracking-normal outline-none focus:border-[#3f8f8a]"
            >
              <option value="all">Todas las unidades</option>
              {PROPERTIES_INVENTORY.map((p) => (
                <option key={p.hostfullyUid} value={p.hostfullyUid}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 flex gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <p className="font-semibold">{error}</p>
        </div>
      )}
      {data?.warnings && data.warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="space-y-1">
            {data.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {loading && !report && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center text-xs text-neutral-500 shadow-xs">
          Generando reporte con datos de Hostfully...
        </div>
      )}

      {report && k && prev && (
        <div className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 px-1">
            <span className="font-semibold text-neutral-800">{report.scopeLabel}</span>
            <span>·</span>
            <span>
              {report.range.from} → {report.range.to} ({report.range.days} días)
            </span>
            <span>·</span>
            <span>Comparado con {report.previousRange.from} → {report.previousRange.to}</span>
            <span>·</span>
            <span>{data?.totalReservationsAnalyzed} reservas analizadas</span>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              title="Ingresos (Bruto)"
              value={usd(k.revenue)}
              sub={`${num(k.soldNights)} noches vendidas`}
              icon={<CircleDollarSign className="w-4 h-4" />}
              tone="bg-green-50 text-green-700"
              delta={<Delta value={relDelta(k.revenue, prev.revenue)} />}
              hint="Ingreso bruto de las reservas confirmadas y completadas cuyo check-out cae dentro del rango."
            />
            <KpiCard
              title="Ocupación"
              value={pct(k.occupancy)}
              sub={`${num(k.soldNights + k.blockedNights)} de ${num(k.availableNights)} noches`}
              icon={<Percent className="w-4 h-4" />}
              tone="bg-[#3f8f8a]/10 text-[#3f8f8a]"
              delta={<Delta value={k.occupancy - prev.occupancy} kind="pp" />}
              hint="Noches ocupadas ÷ noches disponibles."
            />
            <KpiCard
              title="ADR · Tarifa media diaria"
              value={usd(k.adr, 2)}
              sub="Ingreso ÷ noches vendidas"
              icon={<Receipt className="w-4 h-4" />}
              tone="bg-[#c26a45]/10 text-[#c26a45]"
              delta={<Delta value={relDelta(k.adr, prev.adr)} />}
              hint="Average Daily Rate: ingreso ÷ noches vendidas."
            />
            <KpiCard
              title="RevPAR"
              value={usd(k.revpar, 2)}
              sub="Ingreso ÷ noches disponibles"
              icon={<BarChart3 className="w-4 h-4" />}
              tone="bg-amber-50 text-amber-700"
              delta={<Delta value={relDelta(k.revpar, prev.revpar)} />}
              hint="Revenue per Available Room: ADR × ocupación. El indicador más completo del rendimiento."
            />
            <KpiCard
              title="Reservas (Check-out)"
              value={num(k.bookings)}
              sub={`${num(k.pendingBookings)} pendientes · ${num(k.cancelledBookings)} canceladas`}
              icon={<CalendarCheck className="w-4 h-4" />}
              tone="bg-blue-50 text-blue-700"
              delta={<Delta value={relDelta(k.bookings, prev.bookings)} />}
              hint="Reservas confirmadas/completadas con fecha de check-out dentro del rango."
            />
            <KpiCard
              title="Estadía media (ALOS)"
              value={k.alos == null ? '—' : `${num(k.alos, 1)} noches`}
              sub={`Valor medio por reserva ${usd(k.avgBookingValue)}`}
              icon={<Moon className="w-4 h-4" />}
              tone="bg-indigo-50 text-indigo-700"
              delta={<Delta value={relDelta(k.alos, prev.alos)} />}
              hint="Average Length of Stay: noches promedio por reserva."
            />
            <KpiCard
              title="Anticipación media"
              value={k.avgLeadTimeDays == null ? '—' : `${num(k.avgLeadTimeDays)} días`}
              sub={k.avgGuests == null ? undefined : `${num(k.avgGuests, 1)} huéspedes por reserva`}
              icon={<CalendarClock className="w-4 h-4" />}
              tone="bg-sky-50 text-sky-700"
              delta={<Delta value={relDelta(k.avgLeadTimeDays, prev.avgLeadTimeDays)} />}
              hint="Días entre la creación de la reserva y el check-in (booking window)."
            />
            <KpiCard
              title="Cancelaciones"
              value={pct(k.cancellationRate)}
              sub={`${usd(k.pendingRevenue)} pendientes de confirmar`}
              icon={<XCircle className="w-4 h-4" />}
              tone="bg-red-50 text-red-700"
              delta={
                <Delta
                  value={
                    k.cancellationRate != null && prev.cancellationRate != null
                      ? k.cancellationRate - prev.cancellationRate
                      : null
                  }
                  kind="pp"
                  invert
                />
              }
              hint="Reservas canceladas ÷ total de llegadas del período. Menor es mejor."
            />
          </div>

          {isChild && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-900 flex gap-3">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
              <p>
                La ocupación de esta unidad incluye <strong>{num(k.blockedNights)} noches</strong> en
                las que estuvo ocupada por reservas del Complejo Completo. Esas noches no tienen
                ingreso atribuible a la unidad, por lo que el ADR y el RevPAR consideran solo las
                reservas propias.
              </p>
            </div>
          )}

          {/* Gráficos */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">Ingresos brutos por período</h2>
                  <p className="text-[11px] text-neutral-500">Vista {granLabel} (según fecha de check-out)</p>
                </div>
                <Legend
                  items={[
                    { color: '#1d3a32', label: 'Ingresos Brutos (USD)', bar: true },
                  ]}
                />
              </div>
              <RevenueChart series={report.series} />
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">Rentabilidad por villa (ADR vs. RevPAR)</h2>
                  <p className="text-[11px] text-neutral-500">Comparativa directa entre unidades en el período</p>
                </div>
                <Legend
                  items={[
                    { color: '#c26a45', label: 'ADR (Tarifa media)', bar: true },
                    { color: '#3f8f8a', label: 'RevPAR', bar: true },
                  ]}
                />
              </div>
              <PropertyRateComparisonChart properties={report.properties} />
            </div>
          </div>

          {/* Destacados por propiedad */}
          {propertyHighlights && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1d3a32]">
                  <Trophy className="w-3.5 h-3.5 text-[#e0b56a]" />
                  Más rentable (ingreso)
                </span>
                <div className="text-sm font-bold text-neutral-900 truncate">
                  {propertyHighlights.topRev.name}
                </div>
                <div className="text-xs text-neutral-600">
                  <strong className="text-[#1d3a32]">{usd(propertyHighlights.topRev.revenue, 2)}</strong>
                  {k.revenue > 0 && ` · ${pct(propertyHighlights.topRev.revenue / k.revenue, 0)} del total`}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3f8f8a]">
                  <Percent className="w-3.5 h-3.5" />
                  Mayor ocupación
                </span>
                <div className="text-sm font-bold text-neutral-900 truncate">
                  {propertyHighlights.topOcc.name}
                </div>
                <div className="text-xs text-neutral-600">
                  <strong className="text-[#3f8f8a]">{pct(propertyHighlights.topOcc.occupancy)}</strong>
                  {` · ${num(propertyHighlights.topOcc.soldNights)} de ${num(propertyHighlights.topOcc.availableNights)} noches`}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#c26a45]">
                  <Receipt className="w-3.5 h-3.5" />
                  Mayor ADR
                </span>
                <div className="text-sm font-bold text-neutral-900 truncate">
                  {propertyHighlights.topAdr ? propertyHighlights.topAdr.name : '—'}
                </div>
                <div className="text-xs text-neutral-600">
                  <strong className="text-[#c26a45]">
                    {propertyHighlights.topAdr ? usd(propertyHighlights.topAdr.adr, 2) : '—'}
                  </strong>{' '}
                  / noche vendida
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Mayor RevPAR
                </span>
                <div className="text-sm font-bold text-neutral-900 truncate">
                  {propertyHighlights.topRevpar.name}
                </div>
                <div className="text-xs text-neutral-600">
                  <strong className="text-amber-700">{usd(propertyHighlights.topRevpar.revpar, 2)}</strong>{' '}
                  / noche disponible
                </div>
              </div>
            </div>
          )}

          {/* Tabla por unidad */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
            <div className="p-6 pb-4">
              <h2 className="text-base font-semibold text-neutral-900 flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-[#3f8f8a]" />
                Rendimiento por villa
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Todas las unidades en el rango seleccionado. El Complejo Completo se mide como una
                sola unidad.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-y border-neutral-200 bg-neutral-50/70 text-neutral-500 uppercase tracking-wider">
                    <th className="py-3 px-4 font-semibold">Unidad</th>
                    <th className="py-3 px-4 font-semibold">Ingresos</th>
                    <th className="py-3 px-4 font-semibold min-w-[160px]">Ocupación</th>
                    <th className="py-3 px-4 font-semibold">ADR</th>
                    <th className="py-3 px-4 font-semibold">RevPAR</th>
                    <th className="py-3 px-4 font-semibold">Reservas</th>
                    <th className="py-3 px-4 font-semibold">Estadía</th>
                    <th className="py-3 px-4 font-semibold">Cancel.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {report.properties.map((p) => {
                    const selected = report.scope === p.uid
                    return (
                      <tr key={p.uid} className={selected ? 'bg-[#fbf7f0]' : 'hover:bg-neutral-50'}>
                        <td className="py-3.5 px-4 font-semibold text-neutral-900">{p.name}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-neutral-900">{usd(p.revenue)}</span>
                          <div className="mt-1 h-1 rounded-full bg-neutral-100 w-24">
                            <div
                              className="h-1 rounded-full bg-[#1d3a32]"
                              style={{ width: `${(p.revenue / maxPropRevenue) * 100}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="h-2 rounded-full bg-neutral-100 flex-1 max-w-[110px]">
                              <div
                                className="h-2 rounded-full bg-[#3f8f8a]"
                                style={{ width: `${Math.min(100, p.occupancy * 100)}%` }}
                              />
                            </div>
                            <span className="font-semibold text-neutral-800 w-12">{pct(p.occupancy)}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-neutral-800">{usd(p.adr, 2)}</td>
                        <td className="py-3.5 px-4 text-neutral-800">{usd(p.revpar, 2)}</td>
                        <td className="py-3.5 px-4 text-neutral-800">{num(p.bookings)}</td>
                        <td className="py-3.5 px-4 text-neutral-800">
                          {p.alos == null ? '—' : `${num(p.alos, 1)} n`}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-800">{pct(p.cancellationRate, 0)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detalle de reservas del período */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
            <div className="p-6 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-neutral-900 flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-[#3f8f8a]" />
                  Detalle de reservas del período ({filteredReservations.length})
                </h2>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Reservas cuyo check-out cae entre {report.range.from} y {report.range.to}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={resSearch}
                    onChange={(e) => setResSearch(e.target.value)}
                    placeholder="Buscar huésped, código o villa..."
                    className="rounded-xl border border-neutral-300 bg-neutral-50 pl-8 pr-3 py-1.5 text-xs outline-none focus:border-[#3f8f8a]"
                  />
                </div>
                <select
                  value={resStatus}
                  onChange={(e) => setResStatus(e.target.value as typeof resStatus)}
                  className="rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs outline-none focus:border-[#3f8f8a]"
                >
                  <option value="all">Todos los estados</option>
                  <option value="active">Confirmadas / Completadas</option>
                  <option value="pending">Pendientes</option>
                  <option value="cancelled">Canceladas</option>
                </select>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-y border-neutral-200 bg-neutral-50/70 text-neutral-500 uppercase tracking-wider">
                    <th className="py-3 px-3 font-semibold">Código</th>
                    <th className="py-3 px-3 font-semibold">Huésped</th>
                    <th className="py-3 px-3 font-semibold">Unidad</th>
                    <th className="py-3 px-3 font-semibold">Fechas</th>
                    <th className="py-3 px-2 font-semibold text-center">Noches</th>
                    <th className="py-3 px-3 font-semibold">Canal</th>
                    <th className="py-3 px-3 font-semibold">Estado</th>
                    <th className="py-3 px-3 font-semibold text-right">Monto Bruto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {pagedReservations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-neutral-500">
                        No hay reservas que coincidan con el filtro en este período.
                      </td>
                    </tr>
                  ) : (
                    pagedReservations.map((r) => {
                      const st = STATUS_META[r.status] || { label: r.status, color: '#6b7280' }
                      const countsRevenue = r.status === 'confirmed' || r.status === 'completed'
                      return (
                        <tr key={r.id} className="hover:bg-neutral-50">
                          <td
                            className="py-3 px-3 font-mono font-semibold text-[#1d3a32] max-w-[125px] truncate"
                            title={r.code}
                          >
                            {r.code}
                          </td>
                          <td className="py-3 px-3 font-medium text-neutral-900 max-w-[140px]">
                            {r.guestName}
                          </td>
                          <td className="py-3 px-3 text-neutral-700 max-w-[150px]">{r.villaName}</td>
                          <td className="py-3 px-3 text-neutral-700 whitespace-nowrap text-[11px]">
                            {r.checkIn} → <strong>{r.checkOut}</strong>
                          </td>
                          <td className="py-3 px-2 text-neutral-700 text-center">{r.nights}</td>
                          <td className="py-3 px-3 text-neutral-600 whitespace-nowrap">{r.channel}</td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-800">
                              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: st.color }} />
                              {st.label}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-neutral-900 whitespace-nowrap">
                            {r.totalPrice > 0 ? (
                              <span className={countsRevenue ? '' : 'text-neutral-400 font-normal'}>
                                {usd(r.totalPrice, 2)} {r.currency}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
                {filteredReservations.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-neutral-200 bg-neutral-50/70 font-bold text-neutral-900">
                      <td colSpan={4} className="py-3 px-3">
                        Total activo filtrado (confirmadas y completadas)
                      </td>
                      <td className="py-3 px-2 text-center">
                        {filteredReservations
                          .filter((r) => r.status === 'confirmed' || r.status === 'completed')
                          .reduce((acc, r) => acc + r.nights, 0)}
                      </td>
                      <td colSpan={2} />
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {usd(
                          filteredReservations
                            .filter((r) => r.status === 'confirmed' || r.status === 'completed')
                            .reduce((acc, r) => acc + r.totalPrice, 0),
                          2
                        )}{' '}
                        USD
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {filteredReservations.length > PAGE_SIZE && (
              <div className="px-6 py-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
                <span>
                  Mostrando {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, filteredReservations.length)} de{' '}
                  {filteredReservations.length} reservas
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setResPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 font-semibold text-neutral-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Anterior
                  </button>
                  <span className="font-semibold text-neutral-800 px-2">
                    Página {safePage} de {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setResPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 font-semibold text-neutral-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Canales + estados */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-semibold text-neutral-900">Ingresos por canal</h2>
              {report.channels.length === 0 ? (
                <p className="text-xs text-neutral-500">Sin ingresos en el período.</p>
              ) : (
                <div className="space-y-3">
                  {report.channels.map((c) => (
                    <div key={c.channel} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-neutral-800">{c.channel}</span>
                        <span className="text-neutral-600">
                          <strong className="text-neutral-900">{usd(c.revenue)}</strong> · {pct(c.share, 0)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-neutral-100">
                        <div
                          className="h-2 rounded-full bg-[#c26a45]"
                          style={{ width: `${c.share * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-semibold text-neutral-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#3f8f8a]" />
                Estado de las reservas
              </h2>
              {totalStatuses === 0 ? (
                <p className="text-xs text-neutral-500">Sin llegadas en el período.</p>
              ) : (
                <>
                  <div className="flex h-3 rounded-full overflow-hidden bg-neutral-100">
                    {Object.entries(report.statuses).map(([status, count]) =>
                      count > 0 ? (
                        <div
                          key={status}
                          style={{
                            width: `${(count / totalStatuses) * 100}%`,
                            background: STATUS_META[status].color,
                          }}
                          title={`${STATUS_META[status].label}: ${count}`}
                        />
                      ) : null
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(report.statuses).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between rounded-xl border border-neutral-200 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-2 text-neutral-700">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_META[status].color }} />
                          {STATUS_META[status].label}
                        </span>
                        <span className="font-bold text-neutral-900">{count}</span>
                      </div>
                    ))}
                  </div>
                  {k.pendingBookings > 0 && (
                    <p className="text-[11px] text-neutral-500 flex items-center gap-1.5">
                      <Hourglass className="w-3.5 h-3.5" />
                      {usd(k.pendingRevenue)} en reservas pendientes aún no incluidos en los ingresos.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Metodología */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs">
            <h2 className="text-base font-semibold text-neutral-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-neutral-400" />
              Cómo se calculan los indicadores
            </h2>
            <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[11px] text-neutral-600 leading-relaxed list-disc pl-4">
              <li><strong>Ingresos (Bruto):</strong> monto bruto reportado por Hostfully antes de comisiones de canal, para reservas confirmadas y completadas.</li>
              <li><strong>Criterio por Check-out:</strong> cada reserva se asigna íntegra a su fecha de salida (check-out). Si entra en un mes y sale en el siguiente, no cuenta en el mes de entrada y se incluye completa en el de salida.</li>
              <li><strong>Ocupación:</strong> noches ocupadas ÷ noches disponibles. Hay 6 unidades vendibles (2 villas y 4 flats); el Complejo Completo ocupa las 6.</li>
              <li><strong>ADR:</strong> ingreso bruto ÷ noches vendidas. <strong>RevPAR:</strong> ingreso bruto ÷ noches disponibles (ADR × ocupación).</li>
              <li><strong>Reservas pendientes:</strong> no suman a ingresos ni ocupación hasta confirmarse; se informan aparte.</li>
              <li><strong>Comparación:</strong> contra un período de la misma duración inmediatamente anterior.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
