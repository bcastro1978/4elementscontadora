import { UnitLabelKey, VillaGroupKey } from '@/lib/constants/properties'

export type { UnitLabelKey, VillaGroupKey }

export type VillaFilterKey = 'any' | VillaGroupKey

export type ArrivingByOption =
  | 'not_sure'
  | 'ferry_express'
  | 'charter_flight'
  | 'helicopter'
  | 'private_yacht'

export type BookingPanelStep =
  | 'closed'
  | 'loading'
  | 'step1'
  | 'step2'
  | 'confirmation'

export interface NightlyRateEntry {
  date: string
  price: number
  available: boolean
  minStay: number
}

export interface PricingBreakdown {
  propertyUid: string
  propertyName: string
  currency: string
  checkIn?: string
  checkOut?: string
  nights: number
  guests: number
  dailyRate: number
  nominalBasePrice?: number
  basePrice: number
  discountAmount: number
  discountPercent: number
  discountLabel: string | null
  promoDiscountPercent?: number
  extraGuestFees?: number
  shortStayFee: number
  cleaningFee: number
  serviceFee: number
  taxes: number
  totalPrice: number
  available: boolean
  isAvailable?: boolean
  canBook: boolean
  minStay: number
  maxPax: number
  unavailableReason?: string | null
  unavailableDates?: string[]
  errors?: string[]
  source: 'hostfully_live' | 'supabase_cache' | 'unavailable'
  nightlyBreakdown?: NightlyRateEntry[]
}

export interface AvailabilityUnit {
  propertyUid: string
  labelKey: UnitLabelKey
  maxPax: number
  available: boolean
  canBook: boolean
  reason?: string
  pricing: PricingBreakdown
}

export interface AvailabilityOption {
  key: VillaGroupKey
  propertyUid: string
  availableUnitUids: string[]
  units?: AvailabilityUnit[]
  maxPax: number
  available: boolean
  canBook: boolean
  unavailableReason?: string
  minStay: number
  pricing: PricingBreakdown
  source: 'hostfully_live' | 'supabase_cache' | 'unavailable'
}

export interface AvailabilityResponse {
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  options: AvailabilityOption[]
}

export interface BookingGuestFormState {
  firstName: string
  lastName: string
  email: string
  phone: string
  arrivingBy: ArrivingByOption
  specialRequests: string
}

export interface BookingCreateResponse {
  success: true
  reservationCode: string
  reservationId: string | null
  hostfullyLeadUid: string | null
  status: 'pendiente'
  paymentStatus: 'pendiente'
  paymentMethod: 'bank_transfer' | 'paypal' | 'pasarela_pendiente'
  paymentGatewayConfigured: boolean
  pricing?: PricingBreakdown
}

export interface BookingVillaVisualMeta {
  key: VillaGroupKey
  image: string
  bedrooms: number
  isSuitesGroup?: boolean
  unitImages?: Record<UnitLabelKey, string>
}

export const BOOKING_VILLA_META: Record<VillaGroupKey, BookingVillaVisualMeta> = {
  compound: {
    key: 'compound',
    image: '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/01_resort3-1280x863.jpg',
    bedrooms: 10,
  },
  water: {
    key: 'water',
    image: '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
    bedrooms: 2,
  },
  fire: {
    key: 'fire',
    image: '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
    bedrooms: 2,
  },
  air: {
    key: 'air',
    image: '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
    bedrooms: 1,
    isSuitesGroup: true,
    unitImages: {
      upper: '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
      lower: '/properties/04_FLATS_AIR/02_3C0A0546-1280x867.jpg',
    },
  },
  earth: {
    key: 'earth',
    image: '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
    bedrooms: 1,
    isSuitesGroup: true,
    unitImages: {
      upper: '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
      lower: '/properties/05_FLATS_EARTH/02_3C0A0409-1280x853.jpg',
    },
  },
}

export function formatUSD(amount: number): string {
  const num = Number.isFinite(amount) ? amount : 0
  const hasCents = Math.round(num * 100) % 100 !== 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num)
}

export function resolveVillaImage(
  key: VillaGroupKey,
  unitLabelKey?: UnitLabelKey
): string {
  const meta = BOOKING_VILLA_META[key]
  if (unitLabelKey && meta.unitImages?.[unitLabelKey]) {
    return meta.unitImages[unitLabelKey]
  }
  return meta.image
}
