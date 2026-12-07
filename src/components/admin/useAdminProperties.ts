'use client'

import { useCallback, useEffect, useState } from 'react'
import type { HostfullyPricingRules } from '@/lib/hostfully/pricing-rules-service'

export interface AdminProperty {
  uid: string
  key: 'compound' | 'water' | 'fire' | 'air' | 'earth'
  slug: string
  name: string
  element: string
  type: 'master' | 'villa' | 'flat'
  unitLabelKey: 'upper' | 'lower' | null
  bedrooms: number
  maxGuests: number | null
  todayRate: number | null
  cleaningFee: number | null
  minStay: number | null
  availableToday: boolean | null
  occupiedNext30Days: number
  totalDaysEvaluated: number
  pricingRules: HostfullyPricingRules | null
  source: 'hostfully_live' | 'supabase_cache' | 'unavailable'
}

interface PropertiesResponse {
  properties: AdminProperty[]
  avgOccupancy30d: number | null
  sources: { hostfullyOk: boolean; supabaseOk: boolean }
  warnings: string[]
}

export const PROPERTY_IMAGES: Record<AdminProperty['key'], string> = {
  compound: '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/01_resort3-1280x863.jpg',
  water: '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
  fire: '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
  air: '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
  earth: '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
}

export const TYPE_LABEL: Record<AdminProperty['type'], string> = {
  master: 'Complejo completo',
  villa: 'Villa',
  flat: 'Flat',
}

export const UNIT_LABEL: Record<'upper' | 'lower', string> = {
  upper: 'Upper',
  lower: 'Lower',
}

export function useAdminProperties() {
  const [data, setData] = useState<PropertiesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/properties', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Error ${res.status} al consultar propiedades`)
      const json = (await res.json()) as PropertiesResponse
      setData(json)
      if (!json.sources?.hostfullyOk) {
        setError(
          'No se pudo obtener información en vivo de Hostfully. Los campos sin dato se muestran como "—".'
        )
      }
    } catch (err) {
      setData(null)
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las propiedades')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, reload: load }
}

export function usdOrDash(n: number | null | undefined): string {
  return n == null ? '—' : `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD`
}
