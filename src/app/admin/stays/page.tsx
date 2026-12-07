'use client'

import React from 'react'
import Link from 'next/link'
import { ExternalLink, Bed, Users, RefreshCw, AlertTriangle } from 'lucide-react'
import {
  PROPERTY_IMAGES,
  TYPE_LABEL,
  UNIT_LABEL,
  usdOrDash,
  useAdminProperties,
} from '@/components/admin/useAdminProperties'

export default function StaysAdminPage() {
  const { data, loading, error, reload } = useAdminProperties()
  const properties = data?.properties ?? []
  const warnings = data?.warnings ?? []

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32]">
            Villas &amp; Alojamientos
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Catálogo de propiedades de 4 Elements en Isla Contadora con tarifas y condiciones de Hostfully.
          </p>
        </div>
        <button
          onClick={reload}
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

      {loading && !data && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center text-xs text-neutral-500 shadow-xs">
          Consultando propiedades en Hostfully...
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((villa) => (
          <div
            key={villa.uid}
            className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs flex flex-col justify-between"
          >
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROPERTY_IMAGES[villa.key]}
                alt={villa.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#c26a45] block">
                  {TYPE_LABEL[villa.type]}
                  {villa.unitLabelKey ? ` · ${UNIT_LABEL[villa.unitLabelKey]}` : ''}
                </span>
                <h3 className="font-semibold text-base text-neutral-900 leading-tight">
                  {villa.name}
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs text-neutral-600 pt-2 border-t border-neutral-100">
                  <div className="flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{villa.bedrooms} Habitaciones</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Hasta {villa.maxGuests ?? '—'} Huéspedes</span>
                  </div>
                </div>

                <div className="pt-2 text-xs space-y-1.5 text-neutral-700 border-t border-neutral-100">
                  <div className="flex justify-between items-baseline font-medium text-neutral-800">
                    <span>Tarifa hoy:</span>
                    <span className="text-sm font-bold text-[#1d3a32]">
                      {villa.todayRate != null ? `${usdOrDash(villa.todayRate)} / noche` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Limpieza:</span>
                    <span className="font-semibold text-neutral-900">{usdOrDash(villa.cleaningFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estancia mínima:</span>
                    <span className="font-semibold text-neutral-900">
                      {villa.minStay != null ? `${villa.minStay} noches` : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2 border-t border-neutral-100 flex items-center justify-between">
              <Link
                href={`/propiedades/${villa.key}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d3a32] hover:text-[#c26a45]"
              >
                <span>Ver Landing</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <span className="text-[11px] text-neutral-400">
                {villa.source === 'hostfully_live'
                  ? 'Hostfully en vivo'
                  : villa.source === 'supabase_cache'
                    ? 'Caché local'
                    : 'Sin datos'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
