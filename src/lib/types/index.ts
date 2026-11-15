export type ElementType = 'water' | 'fire' | 'air' | 'earth' | 'all'

export interface Property {
  id: string
  name: string
  slug: string
  hostfullyUid: string
  type: 'master' | 'villa' | 'flat'
  element: ElementType
  bedrooms: number
  maxPax: number
  description: string
  highlight: string
  parentUid?: string
  images?: string[]
  pricePerNight?: number
  minStayNights?: number
}

export interface QuoteRequest {
  propertyUid: string
  checkIn: string
  checkOut: string
  guests: number
}

export interface QuoteResponse {
  propertyUid: string
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  basePrice: number
  cleaningFee: number
  taxes: number
  totalPrice: number
  currency: string
  breakdown: Array<{
    date: string
    price: number
    minStay: number
  }>
}
