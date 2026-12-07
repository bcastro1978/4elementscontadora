'use client'

import React from 'react'
import Link from 'next/link'
import {
  CheckCircle,
  XCircle,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react'
import {
  PROPERTY_IMAGES,
  TYPE_LABEL,
  UNIT_LABEL,
  usdOrDash,
  useAdminProperties,
} from '@/components/admin/useAdminProperties'

export default function PropertiesDashboardPage() {
  const { data, loading, error, reload } = useAdminProperties()
  const properties = data?.properties ?? []
  const warnings = data?.warnings ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#c26a45]">
            Disponibilidad y tarifas en vivo
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32] mt-1">
            Monitor de Villas &amp; Calendario
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            {loading && !data
              ? 'Consultando unidades...'
              : `${properties.length} unidades configuradas en Isla Contadora.`}
            {data?.avgOccupancy30d != null &&
              ` Ocupación media próximos 30 días: ${data.avgOccupancy30d}%.`}
          </p>
        </div>

        <button
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1d3a32] hover:bg-[#142a24] text-xs font-semibold text-white transition-colors cursor-pointer shadow-xs disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Consultando...' : 'Actualizar Calendarios'}</span>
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

      {/* Property Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {properties.map((prop) => {
          const occupancy =
            prop.totalDaysEvaluated > 0
              ? Math.round((prop.occupiedNext30Days / prop.totalDaysEvaluated) * 100)
              : null
          return (
            <div
              key={prop.uid}
              className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Image & tag */}
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PROPERTY_IMAGES[prop.key]}
                    alt={prop.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-[#1d3a32]/90 backdrop-blur-md text-white text-[11px] font-bold uppercase px-3 py-1 rounded-full">
                    {prop.element === 'all' ? 'All Elements' : prop.element}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-white/95 text-neutral-900 text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                    {prop.todayRate != null ? `${usdOrDash(prop.todayRate)} / noche hoy` : 'Tarifa no disponible'}
                  </span>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#c26a45] block">
                      {TYPE_LABEL[prop.type]}
                      {prop.unitLabelKey ? ` · ${UNIT_LABEL[prop.unitLabelKey]}` : ''}
                    </span>
                    <h3 className="font-semibold text-lg text-neutral-900">{prop.name}</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-center">
                    <div>
                      <span className="text-neutral-400 block text-[10px] uppercase">Capacidad</span>
                      <span className="font-semibold text-neutral-900">
                        {prop.maxGuests ?? '—'} Huéspedes
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[10px] uppercase">Habitaciones</span>
                      <span className="font-semibold text-neutral-900">{prop.bedrooms} Hab</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[10px] uppercase">Limpieza</span>
                      <span className="font-semibold text-neutral-900">{usdOrDash(prop.cleaningFee)}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-neutral-600">
                    <div className="flex items-center justify-between">
                      {prop.availableToday == null ? (
                        <span className="text-neutral-400">Disponibilidad hoy: sin dato</span>
                      ) : prop.availableToday ? (
                        <span className="inline-flex items-center gap-1.5 text-green-700 font-medium">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          Disponible hoy
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-red-700 font-medium">
                          <XCircle className="w-4 h-4 text-red-600" />
                          No disponible hoy
                        </span>
                      )}
                      <span>
                        Estancia mín: {prop.minStay != null ? `${prop.minStay} noches` : '—'}
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Ocupación próximos 30 días</span>
                        <span className="font-semibold text-neutral-900">
                          {occupancy != null ? `${occupancy}%` : '—'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-neutral-100">
                        <div
                          className="h-2 rounded-full bg-[#3f8f8a]"
                          style={{ width: `${occupancy ?? 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer actions */}
              <div className="px-6 pb-6 pt-2 border-t border-neutral-100 flex items-center justify-between gap-3">
                <Link
                  href={`/propiedades/${prop.key}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d3a32] hover:text-[#c26a45] transition-colors"
                >
                  <span>Ficha Pública</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[11px] text-neutral-400">
                  {prop.source === 'hostfully_live'
                    ? 'Datos en vivo de Hostfully'
                    : prop.source === 'supabase_cache'
                      ? 'Datos en caché local'
                      : 'Sin datos disponibles'}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {!loading && properties.length === 0 && !error && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center text-xs text-neutral-500 shadow-xs">
          No hay unidades para mostrar.
        </div>
      )}
    </div>
  )
}
