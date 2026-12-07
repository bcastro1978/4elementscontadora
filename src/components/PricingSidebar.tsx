'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, ChevronUp, Users } from 'lucide-react'
import { useLanguage } from '@/context/language-context'
import {
  addDaysYYYYMMDD,
  diffNightsYYYYMMDD,
  formatDateToYYYYMMDD,
  getTodayYYYYMMDD,
  parseYYYYMMDDToLocalDate,
} from '@/lib/date-utils'
import { PricingBreakdown, formatUSD } from './booking/types'
import { StayDatesRangeInput } from './StayDatesRangeInput'

interface PricingSidebarProps {
  propertyUid?: string
  propertySlug?: string
  propertyTitle?: string
  baseRate?: number
  cleaningFee?: number
  maxGuests?: number
  minStay?: number
  initialCheckIn?: string
  initialCheckOut?: string
  initialGuests?: number
  onReserve?: (checkIn: string, checkOut: string, guests: number) => void
}

export function PricingSidebar({
  propertyUid = '63aeba5c-3c83-4a87-8a95-841cd49ce714',
  propertySlug = 'compound',
  propertyTitle = '4 Elements Contadora',
  baseRate = 0,
  cleaningFee = 0,
  maxGuests = 26,
  minStay = 2,
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
  onReserve,
}: PricingSidebarProps) {
  const router = useRouter()
  const { locale, t } = useLanguage()

  const [checkIn, setCheckIn] = useState(
    () => initialCheckIn || addDaysYYYYMMDD(getTodayYYYYMMDD(), 14)
  )
  const [checkOut, setCheckOut] = useState(
    () => initialCheckOut || addDaysYYYYMMDD(getTodayYYYYMMDD(), 17)
  )
  const [guests, setGuests] = useState(() =>
    Math.min(maxGuests, Math.max(1, initialGuests))
  )
  const [showDetails, setShowDetails] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [pricingError, setPricingError] = useState(false)
  const [source, setSource] = useState<PricingBreakdown['source'] | null>(null)

  const initialNights = Math.max(
    1,
    diffNightsYYYYMMDD(
      initialCheckIn || addDaysYYYYMMDD(getTodayYYYYMMDD(), 14),
      initialCheckOut || addDaysYYYYMMDD(getTodayYYYYMMDD(), 17)
    )
  )

  const [pricing, setPricing] = useState({
    dailyRate: baseRate,
    nights: initialNights,
    nominalBasePrice: 0,
    basePrice: 0,
    discountAmount: 0,
    discountPercent: 0,
    shortStayFee: 0,
    cleaningFee: 0,
    taxes: 0,
    totalPrice: 0,
    minStay,
    maxPax: maxGuests,
    canBook: false,
    unavailableReason: null as string | null,
  })

  useEffect(() => {
    if (!checkIn || !checkOut || !propertyUid || checkOut <= checkIn) {
      setPricing((prev) => ({
        ...prev,
        canBook: false,
        unavailableReason: null,
      }))
      setSource(null)
      setPricingError(true)
      setIsLoading(false)
      return
    }

    let isMounted = true
    setIsLoading(true)
    setPricingError(false)

    fetch('/api/hostfully/pricing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyUid,
        checkIn,
        checkOut,
        guests,
      }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null)
        if (!isMounted) return
        if (!res.ok || !data || typeof data.totalPrice !== 'number') {
          setPricing((prev) => ({
            ...prev,
            dailyRate: 0,
            nominalBasePrice: 0,
            basePrice: 0,
            discountAmount: 0,
            discountPercent: 0,
            shortStayFee: 0,
            cleaningFee: 0,
            taxes: 0,
            totalPrice: 0,
            canBook: false,
            unavailableReason: null,
          }))
          setSource(null)
          setPricingError(true)
          return
        }
        setPricing({
          dailyRate: data.dailyRate ?? baseRate,
          nights: data.nights ?? initialNights,
          nominalBasePrice: data.nominalBasePrice ?? data.basePrice ?? 0,
          basePrice: data.basePrice ?? baseRate * initialNights,
          discountAmount: data.discountAmount ?? 0,
          discountPercent: data.discountPercent ?? 0,
          shortStayFee: data.shortStayFee ?? 0,
          cleaningFee: data.cleaningFee ?? 0,
          taxes: data.taxes ?? 0,
          totalPrice: data.totalPrice ?? 0,
          minStay: data.minStay ?? minStay,
          maxPax: data.maxPax ?? maxGuests,
          canBook: Boolean(data.canBook ?? false),
          unavailableReason: data.unavailableReason ?? null,
        })
        setSource((data.source as PricingBreakdown['source']) ?? null)
        setPricingError(false)
      })
      .catch(() => {
        if (!isMounted) return
        setPricing((prev) => ({
          ...prev,
          dailyRate: 0,
          nominalBasePrice: 0,
          basePrice: 0,
          discountAmount: 0,
          discountPercent: 0,
          shortStayFee: 0,
          cleaningFee: 0,
          taxes: 0,
          totalPrice: 0,
          canBook: false,
          unavailableReason: null,
        }))
        setSource(null)
        setPricingError(true)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [
    checkIn,
    checkOut,
    guests,
    propertyUid,
    baseRate,
    cleaningFee,
    minStay,
    maxGuests,
    initialNights,
  ])

  const handleReserveClick = () => {
    if (onReserve) {
      onReserve(checkIn, checkOut, guests)
      return
    }
    router.push(
      `/checkout?uid=${encodeURIComponent(propertyUid)}&villa=${encodeURIComponent(
        propertySlug
      )}&checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(
        checkOut
      )}&guests=${encodeURIComponent(String(guests))}`
    )
  }

  const bf = t.bookingFlow
  const ck = t.checkout
  const nightsWord = pricing.nights === 1 ? bf.nightSingular : bf.nightPlural
  const guestsWord =
    guests === 1 ? t.bookingBar.guestSingular : t.bookingBar.guestPlural

  const rawWaPhone = (
    process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50769313558'
  ).replace(/[^0-9]/g, '')
  const whatsappUrl = `https://wa.me/${rawWaPhone}?text=${encodeURIComponent(
    `${propertyTitle} (${checkIn} → ${checkOut}, ${guests} ${guestsWord})`
  )}`

  const hideZeroRates =
    pricingError || (source === 'unavailable' && pricing.totalPrice <= 0)

  const handleDatesChange = ([start, end]: [Date | null, Date | null]) => {
    setCheckIn(start ? formatDateToYYYYMMDD(start) : '')
    setCheckOut(end ? formatDateToYYYYMMDD(end) : '')
  }

  return (
    <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200 p-6 sm:p-7 shadow-[0_10px_30px_rgba(0,0,0,0.06)] space-y-5">
      {/* Nightly rate header */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-bold text-neutral-900 tracking-tight">
          {isLoading ? '...' : hideZeroRates ? '—' : formatUSD(pricing.dailyRate)}
        </span>
        {!hideZeroRates && (
          <span className="text-sm font-normal text-neutral-500">
            {ck.perNight}
          </span>
        )}
      </div>

      {/* Stay dates & guests box */}
      <div className="rounded-2xl border border-neutral-200 divide-y divide-neutral-200 bg-white">
        <div className="p-3.5 rounded-t-2xl hover:bg-neutral-50/60 transition-colors">
          <StayDatesRangeInput
            propertyUid={propertyUid}
            startDate={checkIn ? parseYYYYMMDDToLocalDate(checkIn) : null}
            endDate={checkOut ? parseYYYYMMDDToLocalDate(checkOut) : null}
            onChange={handleDatesChange}
            className="w-full"
          />
        </div>

        <div className="p-3.5 rounded-b-2xl flex items-center gap-3 hover:bg-neutral-50/60 transition-colors">
          <Users className="w-5 h-5 text-neutral-400 shrink-0" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-neutral-900 block leading-tight">
                {guests} {guestsWord}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="-"
                  onClick={() => setGuests(Math.max(1, guests - 1))}
                  className="w-7 h-7 rounded-full border border-neutral-300 flex items-center justify-center text-xs text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                >
                  -
                </button>
                <button
                  type="button"
                  aria-label="+"
                  onClick={() => setGuests(Math.min(maxGuests, guests + 1))}
                  className="w-7 h-7 rounded-full border border-neutral-300 flex items-center justify-center text-xs text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
            <span className="text-xs text-neutral-400 block mt-0.5">
              {bf.badgeCap.replace('{n}', String(maxGuests))}
            </span>
          </div>
        </div>
      </div>

      {/* Total stay breakdown */}
      <div className="rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-medium text-neutral-600 block">
              {ck.totalStay}
            </span>
            <div className="text-2xl font-bold text-[#1d3a32] mt-0.5">
              {isLoading ? '...' : hideZeroRates ? '—' : formatUSD(pricing.totalPrice)}
            </div>
            <span className="text-xs text-neutral-600 block mt-0.5">
              {guests} {guestsWord} · {pricing.nights} {nightsWord}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d3a32] hover:text-[#c26a45] cursor-pointer pt-1"
          >
            <span>{showDetails ? ck.hideDetails : ck.viewDetails}</span>
            {showDetails ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {showDetails && (
          <div className="pt-3 border-t border-[#e8dcc7] space-y-2 text-sm text-neutral-700">
            {isLoading ? (
              <div className="text-xs text-neutral-500">{ck.loadingRates}</div>
            ) : hideZeroRates ? (
              <div className="flex justify-between">
                <span>{bf.accommodationLabel}</span>
                <span className="font-semibold text-neutral-900">—</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span>
                    {formatUSD(pricing.dailyRate)} × {pricing.nights} {nightsWord}
                  </span>
                  <span className="font-semibold text-neutral-900">
                    {formatUSD(pricing.nominalBasePrice || pricing.basePrice)}
                  </span>
                </div>
                {pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-[#1f5a3f] font-medium">
                    <span>
                      {bf.discountLabel}
                      {pricing.discountPercent > 0
                        ? ` (${pricing.discountPercent}%)`
                        : ''}
                    </span>
                    <span>-{formatUSD(pricing.discountAmount)}</span>
                  </div>
                )}
                {pricing.shortStayFee > 0 && (
                  <div className="flex justify-between">
                    <span>{bf.shortStayFeeLabel}</span>
                    <span className="font-semibold text-neutral-900">
                      {formatUSD(pricing.shortStayFee)}
                    </span>
                  </div>
                )}
                {pricing.cleaningFee > 0 && (
                  <div className="flex justify-between">
                    <span>{bf.cleaningFeeLabel}</span>
                    <span className="font-semibold text-neutral-900">
                      {formatUSD(pricing.cleaningFee)}
                    </span>
                  </div>
                )}
                {pricing.taxes > 0 && (
                  <div className="flex justify-between text-xs text-neutral-600">
                    <span>{bf.lodgingTaxLabel}</span>
                    <span className="font-semibold text-neutral-900">
                      {formatUSD(pricing.taxes)}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Min stay / availability notice */}
      {isLoading ? null : pricingError ? (
        <div
          className="px-3 py-2 bg-[#fbf7f0] border border-[#c26a45]/40 rounded-lg text-xs font-medium text-[#9b3d20]"
          role="alert"
        >
          {ck.ratesUnavailable}
        </div>
      ) : !pricing.canBook ? (
        <div className="px-3 py-2 bg-[#fbf7f0] border border-[#c26a45]/40 rounded-lg text-xs font-medium text-[#9b3d20]">
          {locale === 'es' && pricing.unavailableReason
            ? pricing.unavailableReason
            : pricing.nights < pricing.minStay
              ? bf.badgeMinStay.replace('{n}', String(pricing.minStay))
              : guests > pricing.maxPax
                ? bf.badgeOverCapacity.replace('{n}', String(pricing.maxPax))
                : source === 'unavailable' && pricing.totalPrice <= 0
                  ? ck.ratesUnavailable
                  : bf.errUnavailableDates}
        </div>
      ) : (
        <div className="px-3 py-2 bg-[#fbf7f0] border border-[#e8dcc7] rounded-lg text-xs font-medium text-[#1d3a32]">
          {bf.badgeMinStay.replace('{n}', String(pricing.minStay))}
        </div>
      )}

      {/* Actions (no fake cart / alert) */}
      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleReserveClick}
          disabled={!pricing.canBook || pricingError || isLoading}
          className="w-full py-3.5 px-6 rounded-full bg-[#0f3a35] hover:bg-[#1d3a32] text-white font-semibold text-sm shadow-sm transition-all cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {ck.reserveBtn}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 rounded-full border border-[#e8dcc7] bg-[#fbf7f0] hover:bg-[#f3ebdd] text-[#1d3a32] font-semibold text-xs transition-all text-center"
        >
          {t.whatsapp.buttonText}
        </a>
      </div>
    </div>
  )
}
