'use client'

import React from 'react'
import { RefreshCw, AlertTriangle, Info } from 'lucide-react'
import type { HostfullyPricingRules } from '@/lib/hostfully/pricing-rules-service'
import { useAdminProperties } from '@/components/admin/useAdminProperties'

function losTiers(r: HostfullyPricingRules): string[] {
  const tiers: { threshold: number; percent: number }[] = []
  if (r.monthlyDiscountPercent > 0 && r.monthlyThreshold > 0) {
    tiers.push({ threshold: r.monthlyThreshold, percent: r.monthlyDiscountPercent })
  }
  if (r.midStayDiscountPercent > 0 && r.midStayThreshold > 0) {
    tiers.push({ threshold: r.midStayThreshold, percent: r.midStayDiscountPercent })
  }
  return tiers
    .sort((a, b) => a.threshold - b.threshold)
    .map((t) => `${t.percent}% desde ${t.threshold} noches`)
}

function Cell({ lines }: { lines: string[] }) {
  if (lines.length === 0) return <span className="text-neutral-400">Sin regla</span>
  return (
    <div className="space-y-0.5">
      {lines.map((l) => (
        <span key={l} className="block font-semibold text-neutral-800">
          {l}
        </span>
      ))}
    </div>
  )
}

export default function CouponsPage() {
  const { data, loading, error, reload } = useAdminProperties()
  const properties = data?.properties ?? []
  const warnings = data?.warnings ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1d3a32]">
            Descuentos &amp; Promociones
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Reglas de precio vigentes en Hostfully que la pasarela de reserva aplica automáticamente.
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

      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-900 flex gap-3">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
        <p>
          Los descuentos se administran en Hostfully (no existen códigos de cupón en el sitio). Aquí se
          muestran en modo lectura. Cuando aplican varios, rige el de mayor beneficio con un tope de 50%.
        </p>
      </div>

      {/* Rules table */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Unidad</th>
                <th className="py-3.5 px-4 font-semibold">Por duración de estancia</th>
                <th className="py-3.5 px-4 font-semibold">Reserva anticipada</th>
                <th className="py-3.5 px-4 font-semibold">Última hora</th>
                <th className="py-3.5 px-4 font-semibold">Recargo estancia corta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading && !data && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-neutral-500">
                    Consultando reglas de precio en Hostfully...
                  </td>
                </tr>
              )}
              {properties.map((p) => {
                const r = p.pricingRules
                return (
                  <tr key={p.uid} className="hover:bg-neutral-50 transition-colors align-top">
                    <td className="py-4 px-4 font-semibold text-neutral-900">{p.name}</td>
                    {r ? (
                      <>
                        <td className="py-4 px-4">
                          <Cell lines={losTiers(r)} />
                        </td>
                        <td className="py-4 px-4">
                          <Cell
                            lines={
                              r.earlyBirdDiscountPercent > 0
                                ? [
                                    `${r.earlyBirdDiscountPercent}% con ${r.earlyBirdThresholdMonths} meses de anticipación`,
                                  ]
                                : []
                            }
                          />
                        </td>
                        <td className="py-4 px-4">
                          <Cell
                            lines={
                              r.lastMinuteDiscountPercent > 0
                                ? [
                                    `${r.lastMinuteDiscountPercent}% a ${r.lastMinuteThresholdDays} días o menos`,
                                  ]
                                : []
                            }
                          />
                        </td>
                        <td className="py-4 px-4">
                          <Cell
                            lines={
                              r.hasShortStayRule
                                ? [`+${r.shortStayPercent}% hasta ${r.shortStayThreshold} noches`]
                                : []
                            }
                          />
                        </td>
                      </>
                    ) : (
                      <td colSpan={4} className="py-4 px-4 text-neutral-400">
                        Sin datos disponibles
                      </td>
                    )}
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
