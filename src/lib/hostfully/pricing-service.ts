import { createAdminClient } from '@/lib/supabase/server'
import {
  assertScopedUid,
  fetchHostfullyCalendar,
  HostfullyCalendarEntry,
  isHostfullyConfigured,
} from './client'
import { PROPERTIES_INVENTORY } from '@/lib/constants/properties'

export interface PricingBreakdown {
  propertyUid: string
  propertyName: string
  checkIn: string
  checkOut: string
  guests: number
  nights: number
  basePrice: number
  dailyRate: number
  cleaningFee: number
  taxes: number
  totalPrice: number
  currency: string
  minStay: number
  isAvailable: boolean
  canBook: boolean
  unavailableDates: string[]
  errors: string[]
  source: 'hostfully_live' | 'supabase_cache' | 'default_rates'
  nightlyBreakdown: Array<{
    date: string
    price: number
    available: boolean
    minStay: number
  }>
}

// Tarifas base de referencia cuando aún no hay caché sincronizado ni API key activa
const DEFAULT_RATES_BY_TYPE: Record<'master' | 'villa' | 'flat', { rate: number; cleaning: number }> = {
  master: { rate: 2800, cleaning: 350 },
  villa: { rate: 750, cleaning: 120 },
  flat: { rate: 320, cleaning: 65 },
}

const PANAMA_LODGING_TAX_RATE = 0.1 // 10% impuesto de hospedaje turístico en Panamá

export async function calculateDetailedPricing(params: {
  propertyUid: string
  checkIn: string
  checkOut: string
  guests?: number
}): Promise<PricingBreakdown> {
  const { propertyUid, checkIn, checkOut, guests = 2 } = params

  assertScopedUid(propertyUid)

  const propertyInfo = PROPERTIES_INVENTORY.find(
    (p) => p.hostfullyUid === propertyUid
  )!

  const checkInDate = new Date(`${checkIn}T00:00:00`)
  const checkOutDate = new Date(`${checkOut}T00:00:00`)

  if (
    isNaN(checkInDate.getTime()) ||
    isNaN(checkOutDate.getTime()) ||
    checkOutDate <= checkInDate
  ) {
    throw new Error('Rango de fechas inválido (checkOut debe ser posterior a checkIn).')
  }

  const dateRange: string[] = []
  const cursor = new Date(checkInDate)
  while (cursor < checkOutDate) {
    dateRange.push(cursor.toISOString().split('T')[0])
    cursor.setDate(cursor.getDate() + 1)
  }

  const nights = dateRange.length
  const defaults = DEFAULT_RATES_BY_TYPE[propertyInfo.type]

  let source: PricingBreakdown['source'] = 'default_rates'
  let entries: HostfullyCalendarEntry[] = []

  // 1. Intentar obtener calendario en tiempo real desde Hostfully API v3.2
  if (isHostfullyConfigured()) {
    try {
      entries = await fetchHostfullyCalendar(propertyUid, checkIn, checkOut)
      if (entries.length > 0) {
        source = 'hostfully_live'
      }
    } catch (err) {
      console.warn('[Hostfully Pricing] Fallback a caché Supabase:', err)
    }
  }

  // 2. Fallback / lectura de caché desde Supabase (property_calendar y properties)
  let dbCleaningFee = defaults.cleaning
  let dbDailyRate = defaults.rate
  let dbMinStay = 1

  try {
    const supabase = createAdminClient()

    const { data: propRow } = await supabase
      .from('properties')
      .select('daily_rate, cleaning_fee, minimum_stay')
      .eq('hostfully_uid', propertyUid)
      .maybeSingle()

    if (propRow) {
      if (Number(propRow.daily_rate) > 0) dbDailyRate = Number(propRow.daily_rate)
      if (Number(propRow.cleaning_fee) > 0) dbCleaningFee = Number(propRow.cleaning_fee)
      if (Number(propRow.minimum_stay) > 0) dbMinStay = Number(propRow.minimum_stay)
    }

    if (entries.length === 0) {
      const { data: calRows } = await supabase
        .from('property_calendar')
        .select('date, is_available, price, min_stay')
        .eq('hostfully_uid', propertyUid)
        .gte('date', checkIn)
        .lt('date', checkOut)

      if (calRows && calRows.length > 0) {
        source = 'supabase_cache'
        entries = calRows.map((row) => ({
          date: row.date,
          pricing: { currency: 'USD', value: Number(row.price) || dbDailyRate },
          availability: {
            unavailable: !row.is_available,
            availableForCheckIn: Boolean(row.is_available),
            availableForCheckOut: true,
            minimumStayLength: row.min_stay || dbMinStay,
          },
        }))
      }
    }
  } catch (err) {
    console.warn('[Supabase Cache] Usando tarifas de referencia:', err)
  }

  // 3. Evaluar cada noche del rango
  let basePrice = 0
  let maxMinStay = dbMinStay
  let isAvailable = true
  const unavailableDates: string[] = []
  const nightlyBreakdown: PricingBreakdown['nightlyBreakdown'] = []
  let currency = 'USD'

  for (const date of dateRange) {
    const entry = entries.find((e) => e.date === date)
    const nightPrice = entry?.pricing?.value
      ? Number(entry.pricing.value)
      : dbDailyRate
    if (entry?.pricing?.currency) currency = entry.pricing.currency

    const nightMinStay = entry?.availability?.minimumStayLength || dbMinStay
    if (nightMinStay > maxMinStay) maxMinStay = nightMinStay

    const nightAvailable = entry
      ? !entry.availability.unavailable
      : true

    if (!nightAvailable) {
      isAvailable = false
      unavailableDates.push(date)
    }

    basePrice += nightPrice
    nightlyBreakdown.push({
      date,
      price: nightPrice,
      available: nightAvailable,
      minStay: nightMinStay,
    })
  }

  // 4. Validaciones de negocio (estancia mínima & capacidad)
  const errors: string[] = []
  if (!isAvailable) {
    errors.push(
      `Las siguientes fechas no están disponibles: ${unavailableDates.join(', ')}`
    )
  }
  if (nights < maxMinStay) {
    errors.push(
      `La estancia mínima requerida para estas fechas es de ${maxMinStay} noche(s).`
    )
  }
  if (guests > propertyInfo.maxPax) {
    errors.push(
      `La capacidad máxima de ${propertyInfo.name} es de ${propertyInfo.maxPax} huéspedes.`
    )
  }

  const canBook = isAvailable && nights >= maxMinStay && guests <= propertyInfo.maxPax
  const dailyRate = Math.round((basePrice / nights) * 100) / 100
  const taxes = Math.round(basePrice * PANAMA_LODGING_TAX_RATE * 100) / 100
  const totalPrice = Math.round((basePrice + dbCleaningFee + taxes) * 100) / 100

  return {
    propertyUid,
    propertyName: propertyInfo.name,
    checkIn,
    checkOut,
    guests,
    nights,
    basePrice: Math.round(basePrice * 100) / 100,
    dailyRate,
    cleaningFee: dbCleaningFee,
    taxes,
    totalPrice,
    currency,
    minStay: maxMinStay,
    isAvailable,
    canBook,
    unavailableDates,
    errors,
    source,
    nightlyBreakdown,
  }
}
