import { createAdminClient } from '@/lib/supabase/server'
import {
  assertScopedUid,
  fetchHostfullyCalendarsBatch,
  getChildUids,
  getHostfullyQuote,
  getPropertyBookingSettings,
  HostfullyCalendarEntry,
  isHostfullyConfigured,
  isMasterUid,
} from './client'
import {
  HOSTFULLY_SCOPED_UIDS,
  MASTER_PROPERTY_UID,
  PROPERTIES_INVENTORY,
} from '@/lib/constants/properties'
import {
  diffNightsYYYYMMDD,
  enumerateStayNights,
  isValidYYYYMMDD,
} from '@/lib/date-utils'
import {
  calculatePricingDiscounts,
  calculateShortStayAdjustment,
  DiscountCode,
  getPropertyPricingRules,
  ShortStayRule,
} from './pricing-rules-service'

export interface PricingBreakdown {
  propertyUid: string
  propertyName: string
  currency: string
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  dailyRate: number
  nominalBasePrice: number
  basePrice: number
  discountAmount: number
  discountPercent: number
  discountLabel: string | null
  discountCode?: DiscountCode
  extraGuestFees?: number
  shortStayFee: number
  cleaningFee: number
  serviceFee: number
  taxes: number
  totalPrice: number
  available: boolean
  isAvailable: boolean
  canBook: boolean
  minStay: number
  maxPax: number
  unavailableReason: string | null
  unavailableDates: string[]
  errors: string[]
  source: 'hostfully_live' | 'supabase_cache' | 'unavailable'
  nightlyBreakdown: Array<{
    date: string
    price: number
    available: boolean
    minStay: number
  }>
}

const round2 = (value: number): number => Math.round(value * 100) / 100

export function getCrossBlockPeerUids(propertyUid: string): string[] {
  return isMasterUid(propertyUid) ? getChildUids() : [MASTER_PROPERTY_UID]
}

/**
 * Calcula las fechas bloqueadas por cross-blocking mutuo Master <-> Child sin propagar
 * en cascada los BLOCKs que Hostfully auto-genera en Master cuando se reserva una sola unidad hija.
 */
export function computeCrossBlockedDates(
  propertyUid: string,
  calendarsMap: Record<string, HostfullyCalendarEntry[]>
): Set<string> {
  const blocked = new Set<string>()
  const childUids = getChildUids()

  if (isMasterUid(propertyUid)) {
    for (const childUid of childUids) {
      for (const entry of calendarsMap[childUid] || []) {
        if (entry.availability?.unavailable) {
          blocked.add(entry.date)
        }
      }
    }
    return blocked
  }

  const masterEntries = calendarsMap[MASTER_PROPERTY_UID] || []
  if (masterEntries.length === 0) {
    return blocked
  }

  const unavailableDatesAcrossChildren = new Set<string>()
  for (const childUid of childUids) {
    for (const entry of calendarsMap[childUid] || []) {
      if (entry.availability?.unavailable) {
        unavailableDatesAcrossChildren.add(entry.date)
      }
    }
  }

  for (const masterEntry of masterEntries) {
    if (!masterEntry.availability?.unavailable) continue
    const reason = String(
      masterEntry.availability.unavailabilityReason || ''
    ).toUpperCase()
    if (
      reason === 'BOOKING' ||
      !unavailableDatesAcrossChildren.has(masterEntry.date)
    ) {
      blocked.add(masterEntry.date)
    }
  }

  return blocked
}

export async function calculateDetailedPricing(params: {
  propertyUid: string
  checkIn: string
  checkOut: string
  guests?: number
  promoCode?: string
  calendarsMap?: Record<string, HostfullyCalendarEntry[]>
}): Promise<PricingBreakdown> {
  const {
    propertyUid,
    checkIn,
    checkOut,
    guests: rawGuests = 2,
    calendarsMap: externalCalendarsMap,
  } = params

  assertScopedUid(propertyUid)

  const propertyInfo = PROPERTIES_INVENTORY.find(
    (p) => p.hostfullyUid === propertyUid
  )!

  if (!isValidYYYYMMDD(checkIn) || !isValidYYYYMMDD(checkOut)) {
    throw new Error('Formato de fecha inválido (se requiere YYYY-MM-DD).')
  }

  const nights = diffNightsYYYYMMDD(checkIn, checkOut)
  if (nights <= 0) {
    throw new Error(
      'Rango de fechas inválido (checkOut debe ser posterior a checkIn).'
    )
  }

  const guests = Math.max(1, Math.floor(Number(rawGuests) || 1))
  const dateRange = enumerateStayNights(checkIn, checkOut)
  const hasAllScopedCalendars = Boolean(
    externalCalendarsMap &&
      HOSTFULLY_SCOPED_UIDS.every(
        (uid) => externalCalendarsMap[uid] !== undefined
      )
  )

  // 1. Obtener en paralelo: calendarios (con cross-blocking), reglas de precios, metadatos de propiedad y Supabase properties
  const calendarsPromise: Promise<Record<string, HostfullyCalendarEntry[]>> =
    hasAllScopedCalendars
      ? Promise.resolve(externalCalendarsMap!)
      : isHostfullyConfigured()
        ? fetchHostfullyCalendarsBatch(
            HOSTFULLY_SCOPED_UIDS,
            checkIn,
            checkOut
          ).catch((err) => {
            console.warn(
              '[Hostfully Pricing] Fallback a caché Supabase:',
              err instanceof Error ? err.message : 'unknown error'
            )
            return {}
          })
        : Promise.resolve({})

  const dbPropertiesPromise = (async () => {
    try {
      const supabase = createAdminClient()
      const { data: propRow } = await supabase
        .from('properties')
        .select('daily_rate, cleaning_fee, minimum_stay, max_guests')
        .eq('hostfully_uid', propertyUid)
        .maybeSingle()
      return propRow
    } catch {
      return null
    }
  })()

  const [
    calendarsMap,
    pricingRules,
    bookingSettings,
    propRow,
    officialQuoteData,
  ] = await Promise.all([
    calendarsPromise,
    getPropertyPricingRules(propertyUid),
    getPropertyBookingSettings(propertyUid),
    dbPropertiesPromise,
    isHostfullyConfigured()
      ? getHostfullyQuote({
          propertyUid,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guests,
        })
      : Promise.resolve(null),
  ])

  let source: PricingBreakdown['source'] = 'unavailable'
  let entries: HostfullyCalendarEntry[] = calendarsMap[propertyUid] || []
  if (entries.length > 0) {
    source = 'hostfully_live'
  }

  // Mapa de fechas bloqueadas por propiedades hermanas/padre
  let peerBlockedDates = computeCrossBlockedDates(propertyUid, calendarsMap)

  // 2. Fallback / lectura de caché desde Supabase (properties y property_calendar)
  let dbCleaningFee = 0
  let dbDailyRate = 0
  let dbMinStay = bookingSettings?.minimumStay ?? 1
  let dbMaxGuests: number | null = null

  if (propRow) {
    if (Number(propRow.daily_rate) > 0) dbDailyRate = Number(propRow.daily_rate)
    if (Number(propRow.cleaning_fee) > 0) {
      dbCleaningFee = Number(propRow.cleaning_fee)
    }
    if (Number(propRow.minimum_stay) > 0) {
      dbMinStay = Math.max(dbMinStay, Number(propRow.minimum_stay))
    }
    if (Number(propRow.max_guests) > 0) {
      dbMaxGuests = Number(propRow.max_guests)
    }
  }

  if (entries.length === 0) {
    try {
      const supabase = createAdminClient()
      const { data: calRows } = await supabase
        .from('property_calendar')
        .select('hostfully_uid, date, is_available, price, min_stay')
        .in('hostfully_uid', HOSTFULLY_SCOPED_UIDS)
        .gte('date', checkIn)
        .lte('date', checkOut)

      if (calRows && calRows.length > 0) {
        const supabaseCalendarsMap: Record<string, HostfullyCalendarEntry[]> =
          {}
        for (const row of calRows) {
          if (!supabaseCalendarsMap[row.hostfully_uid]) {
            supabaseCalendarsMap[row.hostfully_uid] = []
          }
          supabaseCalendarsMap[row.hostfully_uid].push({
            date: row.date,
            pricing: {
              currency: 'USD',
              value: Number(row.price) || dbDailyRate,
            },
            availability: {
              unavailable: !row.is_available,
              availableForCheckIn: Boolean(row.is_available),
              availableForCheckOut: true,
              minimumStayLength: row.min_stay || dbMinStay,
            },
          })
        }

        const ownEntries = supabaseCalendarsMap[propertyUid] || []
        if (ownEntries.length > 0) {
          source = 'supabase_cache'
          entries = ownEntries
        }
        if (peerBlockedDates.size === 0) {
          peerBlockedDates = computeCrossBlockedDates(
            propertyUid,
            supabaseCalendarsMap
          )
        }
      }
    } catch (err) {
      console.warn(
        '[Supabase Cache] Usando tarifas de referencia:',
        err instanceof Error ? err.message : 'unknown error'
      )
    }
  }

  // 3. Evaluar cada noche del rango con reglas de turnover y cross-blocking mutuo
  const effectiveBaseGuests =
    bookingSettings?.baseGuests ?? propertyInfo.baseGuests
  const effectiveExtraGuestFee =
    bookingSettings?.extraGuestFee ?? propertyInfo.extraGuestFee
  const extraGuestsCount =
    guests > effectiveBaseGuests && effectiveExtraGuestFee > 0
      ? guests - effectiveBaseGuests
      : 0
  const extraGuestPerNight = extraGuestsCount * effectiveExtraGuestFee

  let baseRentSum = 0
  let maxMinStay = dbMinStay
  let available = true
  let checkInBlocked = false
  let checkOutBlocked = false
  let crossBlocked = false
  const unavailableDates: string[] = []
  const nightlyBreakdown: PricingBreakdown['nightlyBreakdown'] = []
  let currency = 'USD'

  for (let i = 0; i < dateRange.length; i++) {
    const date = dateRange[i]
    const entry = entries.find((e) => e.date === date)
    const nightBaseRate =
      entry?.pricing?.value && Number(entry.pricing.value) > 0
        ? Number(entry.pricing.value)
        : dbDailyRate

    if (entry?.pricing?.currency) {
      currency = entry.pricing.currency
    }

    // Ignorar minimumStayLength diario (sincronizado desde PriceLabs);
    // usar únicamente la estancia mínima base de la propiedad (Hostfully/Supabase).
    const nightMinStay = dbMinStay

    const ownUnavailable = !entry || Boolean(entry.availability?.unavailable)
    const isCheckInRestricted =
      i === 0 && entry?.availability?.availableForCheckIn === false
    const isPeerBlocked = peerBlockedDates.has(date)

    if (isCheckInRestricted) checkInBlocked = true
    if (isPeerBlocked) crossBlocked = true

    const nightAvailable =
      !ownUnavailable && !isCheckInRestricted && !isPeerBlocked

    if (!nightAvailable) {
      available = false
      unavailableDates.push(date)
    }

    const nightTotalRate = round2(nightBaseRate + extraGuestPerNight)
    baseRentSum += nightBaseRate
    nightlyBreakdown.push({
      date,
      price: nightTotalRate,
      available: nightAvailable,
      minStay: nightMinStay,
    })
  }

  // Verificar flag de check-out en la fecha de salida si existe entrada
  const checkOutEntry = entries.find((e) => e.date === checkOut)
  if (checkOutEntry?.availability?.availableForCheckOut === false) {
    available = false
    checkOutBlocked = true
  }

  baseRentSum = round2(baseRentSum)
  const extraGuestFees = round2(extraGuestPerNight * nights)
  const nominalBasePrice = round2(baseRentSum + extraGuestFees)

  // 4. Descuentos Hostfully (reglas locales + reconciliación autoritativa con POST /quotes)
  let discountAdjustment = calculatePricingDiscounts(
    baseRentSum,
    nights,
    checkIn,
    pricingRules
  )

  if (officialQuoteData) {
    const rawRuleApplied = Number(
      officialQuoteData?.quote?.rent?.pricingRuleAmountApplied || 0
    )
    if (rawRuleApplied < 0 && baseRentSum > 0) {
      const absVal = Math.abs(rawRuleApplied)
      const fraction = absVal <= 1 ? absVal : absVal / 100
      const cappedFraction = Math.min(0.5, fraction)
      const officialPercent = round2(cappedFraction * 100)
      const officialDiscountAmount = Math.min(
        baseRentSum,
        round2(baseRentSum * cappedFraction)
      )

      if (
        Math.abs(officialPercent - discountAdjustment.totalDiscountPercent) >
        0.01
      ) {
        const label =
          nights >= 28
            ? `Long-stay discount (${officialPercent}%)`
            : nights >= 6
              ? `Weekly stay discount (${officialPercent}%)`
              : nights >= 3
                ? `Multi-night discount (${officialPercent}%)`
                : `Special discount (${officialPercent}%)`

        const code: DiscountCode =
          nights >= 28
            ? 'monthly'
            : nights >= 6
              ? 'weekly'
              : nights >= 3
                ? 'mid_stay'
                : discountAdjustment.discountCode

        discountAdjustment = {
          ...discountAdjustment,
          hasDiscount: officialDiscountAmount > 0,
          discountCode: code,
          totalDiscountPercent: officialPercent,
          totalDiscountAmount: officialDiscountAmount,
          discountDescription: label,
          lengthOfStayDiscountPercent: officialPercent,
          lengthOfStayDiscountAmount: officialDiscountAmount,
          lengthOfStayDescription: label,
          earlyBirdDiscountPercent: 0,
          earlyBirdDiscountAmount: 0,
          lastMinuteDiscountPercent: 0,
          lastMinuteDiscountAmount: 0,
        }
      }
    }
  }

  const discountAmount = discountAdjustment.totalDiscountAmount
  const discountPercent = discountAdjustment.totalDiscountPercent
  const discountLabel = discountAdjustment.hasDiscount
    ? discountAdjustment.discountDescription
    : null

  const basePrice = round2(nominalBasePrice - discountAmount)
  const dailyRate = nights > 0 ? round2(basePrice / nights) : dbDailyRate

  // 5. Recargo por estancia corta
  const shortStayRule: ShortStayRule = {
    hasShortStayRule: pricingRules.hasShortStayRule,
    threshold: pricingRules.shortStayThreshold,
    percent: pricingRules.shortStayPercent,
    multiplier: pricingRules.shortStayMultiplier,
  }
  const shortStayAdjustment = calculateShortStayAdjustment(
    baseRentSum,
    nights,
    shortStayRule,
    maxMinStay
  )
  const shortStayFee = shortStayAdjustment.fee

  // 6. Tarifa de limpieza e impuestos oficiales de Hostfully (sin fórmulas de respaldo locales)
  const cleaningFee =
    bookingSettings?.cleaningFee !== null &&
    bookingSettings?.cleaningFee !== undefined
      ? round2(bookingSettings.cleaningFee)
      : dbCleaningFee > 0
        ? round2(dbCleaningFee)
        : 0

  const serviceFee = 0

  const quoteTax = Number(officialQuoteData?.quote?.totalTaxAmount || 0)
  const taxes = quoteTax > 0 ? round2(quoteTax) : 0

  const totalPrice = round2(
    basePrice + shortStayFee + cleaningFee + serviceFee + taxes
  )

  // 7. Validaciones de negocio (disponibilidad, estancia mínima, capacidad real)
  const maxPax =
    bookingSettings?.maxGuests ?? dbMaxGuests ?? propertyInfo.maxPax

  const errors: string[] = []
  if (!available) {
    if (entries.length === 0) {
      errors.push(
        'No hay datos de disponibilidad en Hostfully ni en caché para las fechas seleccionadas.'
      )
    } else if (unavailableDates.length > 0) {
      const detail = crossBlocked
        ? isMasterUid(propertyUid)
          ? 'Bloqueado por reserva parcial en una de las villas o flats.'
          : 'Bloqueado por reserva exclusiva del complejo completo.'
        : checkInBlocked
          ? 'Fecha de check-in no disponible.'
          : 'Fechas ocupadas en el calendario.'
      errors.push(
        `${detail} (${unavailableDates.join(', ')})`
      )
    } else if (checkOutBlocked) {
      errors.push('La fecha de salida seleccionada no permite check-out.')
    }
  }
  if (nights < maxMinStay) {
    errors.push(
      `La estancia mínima requerida para estas fechas es de ${maxMinStay} noche(s).`
    )
  }
  if (guests < 1 || guests > maxPax) {
    errors.push(
      `La capacidad máxima de ${propertyInfo.name} es de ${maxPax} huéspedes.`
    )
  }

  const canBook =
    available && nights >= maxMinStay && guests >= 1 && guests <= maxPax
  const unavailableReason = errors.length > 0 ? errors[0] : null

  return {
    propertyUid,
    propertyName: propertyInfo.name,
    currency,
    checkIn,
    checkOut,
    nights,
    guests,
    dailyRate,
    nominalBasePrice,
    basePrice,
    discountAmount,
    discountPercent,
    discountLabel,
    discountCode: discountAdjustment.discountCode,
    extraGuestFees,
    shortStayFee,
    cleaningFee,
    serviceFee,
    taxes,
    totalPrice,
    available,
    isAvailable: available,
    canBook,
    minStay: maxMinStay,
    maxPax,
    unavailableReason,
    unavailableDates,
    errors,
    source,
    nightlyBreakdown,
  }
}
