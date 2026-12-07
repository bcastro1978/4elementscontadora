import { pricingRulesCache } from '@/lib/server-cache'
import { assertScopedUid, hfREST, isHostfullyConfigured } from './client'

export interface ShortStayRule {
  hasShortStayRule: boolean
  threshold: number // e.g. 2 nights
  percent: number // e.g. 20 (%)
  multiplier: number // e.g. 0.20
}

export interface ShortStayAdjustment {
  isApplied: boolean
  fee: number
  percent: number
  threshold: number
}

export interface HostfullyPricingRules {
  propertyUid: string
  // Short Stay Premium
  hasShortStayRule: boolean
  shortStayThreshold: number
  shortStayPercent: number
  shortStayMultiplier: number

  // Length of stay discounts (LOS)
  monthlyDiscountPercent: number
  monthlyThreshold: number
  midStayDiscountPercent: number
  midStayThreshold: number

  // Booking window discounts
  earlyBirdDiscountPercent: number
  earlyBirdThresholdMonths: number
  lastMinuteDiscountPercent: number
  lastMinuteThresholdDays: number
}

export type DiscountCode =
  | 'monthly'
  | 'weekly'
  | 'mid_stay'
  | 'early_bird'
  | 'last_minute'
  | null

export interface PricingDiscountsAdjustment {
  hasDiscount: boolean
  discountCode: DiscountCode
  totalDiscountPercent: number
  totalDiscountAmount: number
  discountDescription: string
  lengthOfStayDiscountPercent: number
  lengthOfStayDiscountAmount: number
  lengthOfStayDescription: string
  earlyBirdDiscountPercent: number
  earlyBirdDiscountAmount: number
  lastMinuteDiscountPercent: number
  lastMinuteDiscountAmount: number
}

const EMPTY_RULES = (propertyUid: string): HostfullyPricingRules => ({
  propertyUid,
  hasShortStayRule: false,
  shortStayThreshold: 0,
  shortStayPercent: 0,
  shortStayMultiplier: 0,
  monthlyDiscountPercent: 0,
  monthlyThreshold: 0,
  midStayDiscountPercent: 0,
  midStayThreshold: 0,
  earlyBirdDiscountPercent: 0,
  earlyBirdThresholdMonths: 0,
  lastMinuteDiscountPercent: 0,
  lastMinuteThresholdDays: 0,
})

/**
 * Obtiene la configuración completa de reglas de precios de una propiedad en Hostfully
 * (Estadías cortas, Descuentos LOS, Early Bird, Last Minute) con caché de 15 minutos.
 */
export async function getPropertyPricingRules(
  propertyUid: string
): Promise<HostfullyPricingRules> {
  assertScopedUid(propertyUid)

  const cached = pricingRulesCache.get<HostfullyPricingRules>(propertyUid)
  if (cached) {
    return cached
  }

  if (!isHostfullyConfigured()) {
    return EMPTY_RULES(propertyUid)
  }

  try {
    const data = await hfREST<{
      propertyPricingRules?: {
        increaseRate?: number
        increaseRateLowerBound?: number
        decreaseRate?: number
        decreaseRateHigherBound?: number
        decreaseRateMonthly?: number
        decreaseRateHigherBoundMonthly?: number
        pricingRules?: Array<{
          ruleType?: string
          threshold?: number
          priceChange?: number
          priceChangeType?: string
        }>
      }
    }>(`/property-pricing-rules/${propertyUid}`)

    const rules = data?.propertyPricingRules || {}

    const increaseRate = Number(rules.increaseRate) || 0
    const increaseThreshold = Number(rules.increaseRateLowerBound) || 0

    const decreaseRate = Number(rules.decreaseRate) || 0
    const decreaseHigherBound = Number(rules.decreaseRateHigherBound) || 0
    const decreaseRateMonthly = Number(rules.decreaseRateMonthly) || 0
    const decreaseHigherBoundMonthly =
      Number(rules.decreaseRateHigherBoundMonthly) || 0

    let earlyBirdDiscountPercent = 0
    let earlyBirdThresholdMonths = 0
    let lastMinuteDiscountPercent = 0
    let lastMinuteThresholdDays = 0

    if (Array.isArray(rules.pricingRules)) {
      for (const rule of rules.pricingRules) {
        if (!rule) continue
        const rawPriceChange = Math.abs(Number(rule.priceChange) || 0)
        // Hostfully devuelve -0.05 para 5% o enteros como -5
        const percentValue =
          rawPriceChange <= 1
            ? Math.round(rawPriceChange * 10000) / 100
            : rawPriceChange
        const threshold = Number(rule.threshold) || 0

        if (rule.ruleType === 'EARLY_BIRD_DISCOUNT' && percentValue > 0) {
          earlyBirdDiscountPercent = percentValue
          earlyBirdThresholdMonths = threshold
        } else if (
          rule.ruleType === 'LAST_MINUTE_DISCOUNT' &&
          percentValue > 0
        ) {
          lastMinuteDiscountPercent = percentValue
          lastMinuteThresholdDays = threshold
        }
      }
    }

    const result: HostfullyPricingRules = {
      propertyUid,
      hasShortStayRule: increaseRate > 0 && increaseThreshold > 0,
      shortStayThreshold:
        increaseRate > 0 && increaseThreshold > 0 ? increaseThreshold : 0,
      shortStayPercent:
        increaseRate > 0 && increaseThreshold > 0 ? increaseRate : 0,
      shortStayMultiplier:
        increaseRate > 0 && increaseThreshold > 0 ? increaseRate / 100 : 0,
      monthlyDiscountPercent: decreaseRate,
      monthlyThreshold: decreaseHigherBound,
      midStayDiscountPercent: decreaseRateMonthly,
      midStayThreshold: decreaseHigherBoundMonthly,
      earlyBirdDiscountPercent,
      earlyBirdThresholdMonths,
      lastMinuteDiscountPercent,
      lastMinuteThresholdDays,
    }

    pricingRulesCache.set(propertyUid, result, 15 * 60 * 1000)
    return result
  } catch (err) {
    console.warn(
      `[Pricing Rules] Fallback empty rules for ${propertyUid}:`,
      err instanceof Error ? err.message : 'unknown error'
    )
    const empty = EMPTY_RULES(propertyUid)
    pricingRulesCache.set(propertyUid, empty, 5 * 60 * 1000)
    return empty
  }
}

export async function getPropertyShortStayRule(
  propertyUid: string
): Promise<ShortStayRule> {
  const rules = await getPropertyPricingRules(propertyUid)
  return {
    hasShortStayRule: rules.hasShortStayRule,
    threshold: rules.shortStayThreshold,
    percent: rules.shortStayPercent,
    multiplier: rules.shortStayMultiplier,
  }
}

/**
 * Calcula descuentos de Hostfully (NO acumulables entre LOS y ventana de reserva, con tope de 50%).
 */
export function calculatePricingDiscounts(
  nominalBasePrice: number,
  nights: number,
  checkInDate: string,
  rules: HostfullyPricingRules
): PricingDiscountsAdjustment {
  const emptyAdjustment: PricingDiscountsAdjustment = {
    hasDiscount: false,
    discountCode: null,
    totalDiscountPercent: 0,
    totalDiscountAmount: 0,
    discountDescription: '',
    lengthOfStayDiscountPercent: 0,
    lengthOfStayDiscountAmount: 0,
    lengthOfStayDescription: '',
    earlyBirdDiscountPercent: 0,
    earlyBirdDiscountAmount: 0,
    lastMinuteDiscountPercent: 0,
    lastMinuteDiscountAmount: 0,
  }

  if (nominalBasePrice <= 0 || nights <= 0) {
    return emptyAdjustment
  }

  // 1. Evaluar Length of Stay (ordenando umbrales de mayor a menor)
  const losTiers: { threshold: number; percent: number }[] = []
  if (rules.monthlyDiscountPercent > 0 && rules.monthlyThreshold > 0) {
    losTiers.push({
      threshold: rules.monthlyThreshold,
      percent: rules.monthlyDiscountPercent,
    })
  }
  if (rules.midStayDiscountPercent > 0 && rules.midStayThreshold > 0) {
    losTiers.push({
      threshold: rules.midStayThreshold,
      percent: rules.midStayDiscountPercent,
    })
  }
  losTiers.sort((a, b) => b.threshold - a.threshold)

  let losPercent = 0
  let losDesc = ''
  let losCode: DiscountCode = null
  for (const tier of losTiers) {
    if (nights >= tier.threshold) {
      losPercent = tier.percent
      if (tier.threshold >= 28) {
        losDesc = `Long-stay discount (${losPercent}%)`
        losCode = 'monthly'
      } else if (tier.threshold >= 6) {
        losDesc = `Weekly stay discount (${losPercent}%)`
        losCode = 'weekly'
      } else {
        losDesc = `Multi-night discount (${losPercent}%)`
        losCode = 'mid_stay'
      }
      break
    }
  }

  // 2. Evaluar Ventana de Reserva (Last Minute o Early Bird)
  let earlyBirdPercent = 0
  let lastMinutePercent = 0
  let bookingWindowDesc = ''
  let windowCode: DiscountCode = null

  if (checkInDate) {
    const today = new Date()
    const todayUtc = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    )
    const [y, m, d] = checkInDate.split('-').map(Number)
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const checkInUtc = Date.UTC(y, m - 1, d)
      const daysUntilCheckIn = Math.floor(
        (checkInUtc - todayUtc) / (1000 * 60 * 60 * 24)
      )

      if (daysUntilCheckIn >= 0) {
        if (
          rules.lastMinuteThresholdDays > 0 &&
          daysUntilCheckIn <= rules.lastMinuteThresholdDays &&
          rules.lastMinuteDiscountPercent > 0
        ) {
          lastMinutePercent = rules.lastMinuteDiscountPercent
          bookingWindowDesc = `Last-minute discount (${lastMinutePercent}%)`
          windowCode = 'last_minute'
        } else if (
          rules.earlyBirdThresholdMonths > 0 &&
          daysUntilCheckIn >= rules.earlyBirdThresholdMonths * 30 &&
          rules.earlyBirdDiscountPercent > 0
        ) {
          earlyBirdPercent = rules.earlyBirdDiscountPercent
          bookingWindowDesc = `Early bird discount (${earlyBirdPercent}%)`
          windowCode = 'early_bird'
        }
      }
    }
  }

  // 3. Regla no acumulable: aplicar mayor beneficio, tope 50%
  const bookingWindowPercent =
    lastMinutePercent > 0 ? lastMinutePercent : earlyBirdPercent
  if (losPercent <= 0 && bookingWindowPercent <= 0) {
    return emptyAdjustment
  }

  let appliedLosPercent = 0
  let appliedEarlyBirdPercent = 0
  let appliedLastMinutePercent = 0
  let totalDiscountPercent = 0
  let discountDescription = ''
  let discountCode: DiscountCode = null

  if (losPercent >= bookingWindowPercent && losPercent > 0) {
    appliedLosPercent = Math.min(50, losPercent)
    totalDiscountPercent = appliedLosPercent
    discountDescription = losDesc
    discountCode = losCode
  } else if (lastMinutePercent > 0) {
    appliedLastMinutePercent = Math.min(50, lastMinutePercent)
    totalDiscountPercent = appliedLastMinutePercent
    discountDescription = bookingWindowDesc
    discountCode = windowCode
  } else if (earlyBirdPercent > 0) {
    appliedEarlyBirdPercent = Math.min(50, earlyBirdPercent)
    totalDiscountPercent = appliedEarlyBirdPercent
    discountDescription = bookingWindowDesc
    discountCode = windowCode
  }

  const losAmount =
    Math.round(nominalBasePrice * (appliedLosPercent / 100) * 100) / 100
  const earlyBirdAmount =
    Math.round(nominalBasePrice * (appliedEarlyBirdPercent / 100) * 100) / 100
  const lastMinuteAmount =
    Math.round(nominalBasePrice * (appliedLastMinutePercent / 100) * 100) / 100
  const totalDiscountAmount = Math.min(
    nominalBasePrice,
    Math.round(nominalBasePrice * (totalDiscountPercent / 100) * 100) / 100
  )

  return {
    hasDiscount: totalDiscountAmount > 0,
    discountCode,
    totalDiscountPercent,
    totalDiscountAmount,
    discountDescription,
    lengthOfStayDiscountPercent: appliedLosPercent,
    lengthOfStayDiscountAmount: losAmount,
    lengthOfStayDescription: appliedLosPercent > 0 ? losDesc : '',
    earlyBirdDiscountPercent: appliedEarlyBirdPercent,
    earlyBirdDiscountAmount: earlyBirdAmount,
    lastMinuteDiscountPercent: appliedLastMinutePercent,
    lastMinuteDiscountAmount: lastMinuteAmount,
  }
}

/**
 * Recargo por estancia corta cuando nights <= threshold y nights < calendarMinStay
 */
export function calculateShortStayAdjustment(
  basePrice: number,
  nights: number,
  rule: ShortStayRule,
  calendarMinStay: number = 1
): ShortStayAdjustment {
  if (
    rule.hasShortStayRule &&
    nights > 0 &&
    nights <= rule.threshold &&
    nights < calendarMinStay
  ) {
    const fee = Math.round(basePrice * rule.multiplier * 100) / 100
    return {
      isApplied: true,
      fee,
      percent: rule.percent,
      threshold: rule.threshold,
    }
  }

  return {
    isApplied: false,
    fee: 0,
    percent: 0,
    threshold: 0,
  }
}
