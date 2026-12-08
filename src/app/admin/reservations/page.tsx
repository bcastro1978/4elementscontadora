'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Download,
  Phone,
  Mail,
  User,
  RefreshCw,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { PROPERTIES_INVENTORY } from '@/lib/constants/properties'
import type { AdminReservationItem } from '@/app/api/admin/reservations/route'

const PAGE_SIZE = 20

type ReservationItem = AdminReservationItem

interface ReservationsResponse {
  reservations: ReservationItem[]
  sources: { hostfullyOk: boolean; supabaseOk: boolean }
  warnings: string[]
}

function formatMoney(value: number, currency: string): string {
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} ${currency || 'USD'}`
}

function csvCell(value: unknown): string {
  const s = String(value ?? '')
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<ReservationItem[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const [selectedRes, setSelectedRes] = useState<ReservationItem | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/reservations', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Error ${res.status} al consultar reservas`)
      const data = (await res.json()) as ReservationsResponse
      setReservations(data.reservations || [])
      setWarnings(data.warnings || [])
      if (!data.sources?.hostfullyOk) {
        setError(
          'No se pudo conectar con Hostfully. Se muestran únicamente las reservas disponibles en la base de datos local.'
        )
      }
    } catch (err) {
      setReservations([])
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las reservas')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase()
    return reservations.filter((r) => {
      const matchesSearch =
        r.code.toLowerCase().includes(term) ||
        r.guestName.toLowerCase().includes(term) ||
        r.guestEmail.toLowerCase().includes(term) ||
        r.villaName.toLowerCase().includes(term)
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter
      const matchesProperty =
        propertyFilter === 'all' || r.propertyUid === propertyFilter
      const matchesFrom = !dateFrom || r.checkIn >= dateFrom
      const matchesTo = !dateTo || r.checkIn <= dateTo
      return (
        matchesSearch &&
        matchesStatus &&
        matchesProperty &&
        matchesFrom &&
        matchesTo
      )
    })
  }, [reservations, searchTerm, statusFilter, propertyFilter, dateFrom, dateTo])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, statusFilter, propertyFilter, dateFrom, dateTo, reservations.length])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedReservations = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, safePage])

  const hasActiveFilters =
    searchTerm !== '' ||
    statusFilter !== 'all' ||
    propertyFilter !== 'all' ||
    dateFrom !== '' ||
    dateTo !== ''

  const clearFilters = () => {
    setSearchTerm('')
    setStatusFilter('all')
    setPropertyFilter('all')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const exportCsv = () => {
    const header = [
      'Código',
      'Huésped',
      'Email',
      'Teléfono',
      'Villa',
      'Check-in',
      'Check-out',
      'Noches',
      'Huéspedes',
      'Total',
      'Moneda',
      'Estado',
      'Canal',
    ]
    const rows = filtered.map((r) => [
      r.code,
      r.guestName,
      r.guestEmail,
      r.guestPhone,
      r.villaName,
      r.checkIn,
      r.checkOut,
      r.nights,
      r.guests,
      r.totalPrice,
      r.currency,
      r.status,
      r.channel,
    ])
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reservas-4elements-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getStatusBadge = (status: ReservationItem['status']) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            <CheckCircle className="w-3.5 h-3.5 text-green-600" />
            Confirmada
          </span>
        )
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Pendiente
          </span>
        )
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            Completada
          </span>
        )
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="w-3.5 h-3.5 text-red-600" />
            Cancelada
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32]">
            Gestión de Reservas
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Control de estancias, huéspedes y estados de las reservas registradas en Hostfully.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-neutral-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
          <button
            onClick={exportCsv}
            disabled={loading || filtered.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {(error || warnings.length > 0) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="space-y-1">
            {error && <p className="font-semibold">{error}</p>}
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Filters bar */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs flex flex-wrap gap-3 items-end justify-between">
        <div className="relative w-full sm:w-72">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Buscar
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Código, huésped, villa..."
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50 pl-10 pr-4 py-2 text-xs text-neutral-800 outline-none focus:border-[#3f8f8a] focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 w-full lg:w-auto">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Propiedad
            </label>
            <select
              value={propertyFilter}
              onChange={(e) => setPropertyFilter(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-700 outline-none focus:border-[#3f8f8a]"
            >
              <option value="all">Todas las propiedades</option>
              {PROPERTIES_INVENTORY.map((p) => (
                <option key={p.hostfullyUid} value={p.hostfullyUid}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Check-in desde
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-700 outline-none focus:border-[#3f8f8a]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Check-in hasta
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-700 outline-none focus:border-[#3f8f8a]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Estado
            </label>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-neutral-400 hidden sm:block" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-700 outline-none focus:border-[#3f8f8a]"
              >
                <option value="all">Todos los estados</option>
                <option value="confirmed">Confirmadas</option>
                <option value="pending">Pendientes</option>
                <option value="completed">Completadas</option>
                <option value="cancelled">Canceladas</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-neutral-300 bg-neutral-50 hover:bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/70 text-neutral-500 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Código</th>
                <th className="py-3.5 px-4 font-semibold">Huésped</th>
                <th className="py-3.5 px-4 font-semibold">Villa</th>
                <th className="py-3.5 px-4 font-semibold">Estancia</th>
                <th className="py-3.5 px-4 font-semibold">Monto Total</th>
                <th className="py-3.5 px-4 font-semibold">Estado</th>
                <th className="py-3.5 px-4 font-semibold text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    Cargando reservas desde Hostfully...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    {reservations.length === 0
                      ? 'No hay reservas registradas.'
                      : 'Ninguna reserva coincide con los filtros.'}
                  </td>
                </tr>
              )}
              {!loading && pagedReservations.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-[#1d3a32]">
                    {item.code}
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-semibold text-neutral-900 block">
                      {item.guestName}
                    </span>
                    <span className="text-[11px] text-neutral-500 block">
                      {item.guestEmail}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-medium text-neutral-800">
                    {item.villaName}
                  </td>
                  <td className="py-4 px-4 text-neutral-600">
                    <span className="block font-medium text-neutral-800">
                      {item.checkIn} → {item.checkOut}
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {item.nights} noches · {item.guests} pax
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-neutral-900">
                    {item.totalPrice > 0 ? formatMoney(item.totalPrice, item.currency) : '—'}
                  </td>
                  <td className="py-4 px-4">
                    {getStatusBadge(item.status)}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => setSelectedRes(item)}
                      className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-600 transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 border-t border-neutral-200 bg-neutral-50/50 text-xs text-neutral-600">
            <span>
              Mostrando {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} de {filtered.length}{' '}
              reservas
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 font-semibold text-neutral-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>
              <span className="px-2 font-semibold text-[#1d3a32]">
                Página {safePage} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 font-semibold text-neutral-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Detalles de Reserva */}
      {selectedRes && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#c26a45] block">
                  Detalles de Reserva
                </span>
                <span className="text-xl font-bold font-mono text-[#1d3a32] block mt-0.5">
                  {selectedRes.code}
                </span>
              </div>
              <button
                onClick={() => setSelectedRes(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-neutral-900 text-sm">
                  <User className="w-4 h-4 text-[#3f8f8a]" />
                  <span>{selectedRes.guestName}</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-600">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{selectedRes.guestEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-600">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{selectedRes.guestPhone}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-neutral-200">
                  <span className="text-neutral-400 block text-[11px]">Villa</span>
                  <span className="font-semibold text-neutral-900">{selectedRes.villaName}</span>
                </div>
                <div className="p-3 rounded-xl border border-neutral-200">
                  <span className="text-neutral-400 block text-[11px]">Fechas</span>
                  <span className="font-semibold text-neutral-900">
                    {selectedRes.checkIn} a {selectedRes.checkOut}
                  </span>
                </div>
              </div>

              {selectedRes.specialRequests && (
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-amber-900">
                  <span className="font-semibold block mb-0.5">Peticiones Especiales:</span>
                  <p>{selectedRes.specialRequests}</p>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-3 border-t border-neutral-200">
                <span className="font-semibold text-neutral-900 text-sm">Total:</span>
                <span className="text-lg font-bold text-[#1d3a32]">
                  {selectedRes.totalPrice > 0
                    ? formatMoney(selectedRes.totalPrice, selectedRes.currency)
                    : '—'}
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {selectedRes.guestPhone.replace(/[^0-9]/g, '').length >= 7 && (
                <a
                  href={`https://wa.me/${selectedRes.guestPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Hola ${selectedRes.guestName}, le contactamos de 4 Elements Contadora Island respecto a su reserva ${selectedRes.code}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white py-2.5 text-center text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>WhatsApp Huésped</span>
                </a>
              )}
              <button
                onClick={() => setSelectedRes(null)}
                className="rounded-xl border border-neutral-300 hover:bg-neutral-100 px-4 py-2.5 text-xs font-semibold text-neutral-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}