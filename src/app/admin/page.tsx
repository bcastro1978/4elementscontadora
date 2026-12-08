'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  RefreshCw,
  BarChart3,
  AlertTriangle,
} from 'lucide-react'
import { PROPERTIES_INVENTORY } from '@/lib/constants/properties'
import type { AdminReservationItem } from '@/app/api/admin/reservations/route'

interface ReservationsResponse {
  reservations: AdminReservationItem[]
  stats: {
    totalReservations: number
    activeReservations: number
    confirmedReservations: number
    pendingReservations: number
    totalRevenue: number
    totalGuests: number
  }
  sources: { hostfullyOk: boolean; supabaseOk: boolean }
  warnings: string[]
}

const STATUS_BADGE: Record<AdminReservationItem['status'], { label: string; cls: string }> = {
  confirmed: { label: 'Confirmada', cls: 'bg-green-100 text-green-800' },
  pending: { label: 'Pendiente', cls: 'bg-amber-100 text-amber-800' },
  completed: { label: 'Completada', cls: 'bg-blue-100 text-blue-800' },
  cancelled: { label: 'Cancelada', cls: 'bg-red-100 text-red-800' },
}

const TYPE_LABEL = { master: 'Complejo completo', villa: 'Villa', flat: 'Flat' } as const

function money(value: number, currency = 'USD'): string {
  return `${value.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<ReservationsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/reservations', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Error ${res.status} al consultar reservas`)
      const json = (await res.json()) as ReservationsResponse
      setData(json)
      if (!json.sources?.hostfullyOk) {
        setError('No se pudo conectar con Hostfully. Los indicadores pueden estar incompletos.')
      }
    } catch (err) {
      setData(null)
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los datos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const reservations = useMemo(() => data?.reservations ?? [], [data])
  const today = new Date().toISOString().slice(0, 10)

  const recent = useMemo(
    () =>
      [...reservations]
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 6),
    [reservations]
  )

  const perProperty = useMemo(
    () =>
      PROPERTIES_INVENTORY.map((p) => {
        const own = reservations.filter(
          (r) => r.propertyUid === p.hostfullyUid && r.status !== 'cancelled'
        )
        const next = own
          .filter((r) => r.checkOut >= today)
          .sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0]
        return { property: p, count: own.length, next }
      }),
    [reservations, today]
  )

  const stats = data?.stats
  const dash = loading ? '…' : '—'

  const summary = useMemo(() => {
    const year = today.slice(0, 4)
    const yearStart = `${year}-01-01`
    const yearEnd = `${year}-12-31`

    let yearConfirmedRev = 0
    let yearConfirmedCount = 0
    let allConfirmedRev = 0
    let allConfirmedCount = 0
    let pendingRev = 0
    let pendingCount = 0
    let completedCount = 0
    let cancelledCount = 0

    for (const r of reservations) {
      const price = Number(r.totalPrice) || 0
      if (r.status === 'confirmed' || r.status === 'completed') {
        allConfirmedRev += price
        allConfirmedCount += 1
        if (r.checkOut >= yearStart && r.checkOut <= yearEnd) {
          yearConfirmedRev += price
          yearConfirmedCount += 1
        }
        if (r.status === 'completed') completedCount += 1
      } else if (r.status === 'pending') {
        pendingRev += price
        pendingCount += 1
      } else if (r.status === 'cancelled') {
        cancelledCount += 1
      }
    }

    return {
      year,
      yearConfirmedRev,
      yearConfirmedCount,
      allConfirmedRev,
      allConfirmedCount,
      pendingRev,
      pendingCount,
      completedCount,
      cancelledCount,
    }
  }, [reservations, today])

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#c26a45]">
            Isla Contadora · Archipiélago de Las Perlas
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32] mt-1">
            Panel de Control 4 Elements
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Resumen de reservas y huéspedes con datos reales de Hostfully.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-neutral-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Actualizando...' : 'Actualizar'}</span>
          </button>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1d3a32] hover:bg-[#142a24] text-xs font-semibold text-white transition-colors shadow-xs"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#e0b56a]" />
            <span>Ver Reportes</span>
          </Link>
        </div>
      </div>

      {(error || (data?.warnings?.length ?? 0) > 0) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="space-y-1">
            {error && <p className="font-semibold">{error}</p>}
            {data?.warnings?.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          title={`Ingresos ${summary.year} (Confirmados)`}
          value={data ? money(summary.yearConfirmedRev) : dash}
          hint={
            data
              ? `${summary.yearConfirmedCount} reservas · Check-out en ${summary.year} (igual que Reportes)`
              : ''
          }
          icon={<DollarSign className="w-4 h-4" />}
          tone="bg-green-50 text-green-700"
        />
        <Kpi
          title="Acumulado Total (Todos los años)"
          value={data ? money(summary.allConfirmedRev) : dash}
          hint={
            data
              ? `${summary.allConfirmedCount} confirmadas/completadas (histórico + futuro)`
              : ''
          }
          icon={<CheckCircle className="w-4 h-4" />}
          tone="bg-blue-50 text-blue-700"
        />
        <Kpi
          title="Pendientes de Confirmar"
          value={data ? `${summary.pendingCount} (${money(summary.pendingRev)})` : dash}
          hint="No incluidas en ingresos confirmados"
          icon={<Clock className="w-4 h-4" />}
          tone="bg-amber-50 text-amber-700"
        />
        <Kpi
          title="Huéspedes & Volumen"
          value={stats ? String(stats.totalGuests) : dash}
          hint={
            stats
              ? `${stats.totalReservations} totales · ${summary.completedCount} completadas · ${summary.cancelledCount} canceladas`
              : ''
          }
          icon={<Users className="w-4 h-4" />}
          tone="bg-[#3f8f8a]/10 text-[#3f8f8a]"
        />
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">Unidades de 4 Elements</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Reservas activas y próxima llegada por unidad
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {perProperty.map(({ property, count, next }) => (
            <div
              key={property.hostfullyUid}
              className="p-4 rounded-xl border border-neutral-200 bg-[#fbf7f0] space-y-3"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#c26a45] block">
                  {TYPE_LABEL[property.type]}
                </span>
                <span className="font-semibold text-sm text-[#1d3a32] block">{property.name}</span>
              </div>
              <p className="text-xs text-neutral-500">
                Hasta {property.maxPax} huéspedes · {property.bedrooms} hab.
              </p>
              <div className="pt-2 border-t border-neutral-200 text-xs text-neutral-600 space-y-1">
                <div className="flex justify-between">
                  <span>Reservas activas</span>
                  <span className="font-semibold text-neutral-900">{loading ? '…' : count}</span>
                </div>
                <div className="flex justify-between">
                  <span>Próxima llegada</span>
                  <span className="font-semibold text-neutral-900">
                    {loading ? '…' : next ? next.checkIn : 'Sin reservas próximas'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">Últimas Reservas</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Ordenadas por fecha de creación</p>
          </div>
          <Link
            href="/admin/reservations"
            className="text-xs font-semibold text-[#3f8f8a] hover:underline"
          >
            Ver Todas las Reservas →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider">
                <th className="pb-3 font-semibold">Código</th>
                <th className="pb-3 font-semibold">Huésped</th>
                <th className="pb-3 font-semibold">Villa</th>
                <th className="pb-3 font-semibold">Fechas</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-neutral-500">
                    Cargando reservas desde Hostfully...
                  </td>
                </tr>
              )}
              {!loading && recent.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-neutral-500">
                    No hay reservas registradas.
                  </td>
                </tr>
              )}
              {!loading &&
                recent.map((r) => {
                  const badge = STATUS_BADGE[r.status]
                  return (
                    <tr key={r.id} className="hover:bg-neutral-50">
                      <td className="py-3.5 font-mono font-bold text-[#1d3a32]">{r.code}</td>
                      <td className="py-3.5">
                        <span className="font-semibold text-neutral-900 block">{r.guestName}</span>
                        <span className="text-[11px] text-neutral-500">{r.guestEmail}</span>
                      </td>
                      <td className="py-3.5 font-medium text-neutral-800">{r.villaName}</td>
                      <td className="py-3.5 text-neutral-600">
                        {r.checkIn} → {r.checkOut} ({r.nights}n)
                      </td>
                      <td className="py-3.5 font-bold text-neutral-900">
                        {r.totalPrice > 0 ? money(r.totalPrice, r.currency) : '—'}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${badge.cls}`}
                        >
                          {r.status === 'confirmed' && <CheckCircle className="w-3 h-3" />}
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function Kpi({
  title,
  value,
  hint,
  icon,
  tone,
}: {
  title: string
  value: string
  hint: string
  icon: React.ReactNode
  tone: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
          {title}
        </span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tone}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3">
        <span className="text-2xl font-bold text-neutral-900">{value}</span>
        {hint && <span className="text-xs text-neutral-500 block mt-1">{hint}</span>}
      </div>
    </div>
  )
}
