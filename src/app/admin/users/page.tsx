'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Mail, Phone, RefreshCw, AlertTriangle } from 'lucide-react'

interface GuestItem {
  id: string
  name: string
  email: string
  phone: string
  totalBookings: number
  totalSpent: number
  firstSeen: string
  lastCheckIn: string
}

interface UsersResponse {
  users: GuestItem[]
  sources: { hostfullyOk: boolean; supabaseOk: boolean }
  warnings: string[]
}

export default function UsersAdminPage() {
  const [users, setUsers] = useState<GuestItem[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Error ${res.status} al consultar huéspedes`)
      const data = (await res.json()) as UsersResponse
      setUsers(data.users || [])
      setWarnings(data.warnings || [])
      if (!data.sources?.hostfullyOk) {
        setError('No se pudo conectar con Hostfully. Los datos pueden estar incompletos.')
      }
    } catch (err) {
      setUsers([])
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los huéspedes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const term = search.toLowerCase()
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
    )
  }, [users, search])

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32]">
            Huéspedes &amp; Usuarios
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Huéspedes consolidados a partir de las reservas activas de Hostfully.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-neutral-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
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

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-neutral-200">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full sm:w-80 rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-xs outline-none focus:border-[#3f8f8a]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Huésped</th>
                <th className="py-3.5 px-4 font-semibold">Contacto</th>
                <th className="py-3.5 px-4 font-semibold">Reservas</th>
                <th className="py-3.5 px-4 font-semibold">Gasto Total</th>
                <th className="py-3.5 px-4 font-semibold">Primer registro</th>
                <th className="py-3.5 px-4 font-semibold">Última llegada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    Cargando huéspedes desde Hostfully...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    {users.length === 0
                      ? 'No hay huéspedes registrados.'
                      : 'Ningún huésped coincide con la búsqueda.'}
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-50">
                    <td className="py-4 px-4 font-semibold text-neutral-900">{u.name}</td>
                    <td className="py-4 px-4 text-neutral-700">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{u.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Phone className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{u.phone}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-medium text-neutral-800">{u.totalBookings}</td>
                    <td className="py-4 px-4 font-bold text-neutral-900">
                      {u.totalSpent > 0 ? `$${u.totalSpent.toLocaleString('en-US')} USD` : '—'}
                    </td>
                    <td className="py-4 px-4 text-neutral-500">{u.firstSeen || '—'}</td>
                    <td className="py-4 px-4 text-neutral-500">{u.lastCheckIn || '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
