'use client'

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { CreditCard, Landmark, ShieldCheck, Wallet } from 'lucide-react'
import { useLanguage } from '@/context/language-context'
import {
  StripeCardSection,
  type StripeCardConfirmHandle,
} from '@/components/booking/StripeCardSection'
import { BankTransferInstructions } from '@/components/booking/BankTransferInstructions'
import {
  PROPERTIES_INVENTORY,
  PropertyInventoryItem,
  VILLA_GROUPS,
  VillaGroupKey,
} from '@/lib/constants/properties'
import {
  addDaysYYYYMMDD,
  diffNightsYYYYMMDD,
  formatDateForDisplay,
  getTodayYYYYMMDD,
  isValidYYYYMMDD,
} from '@/lib/date-utils'
import {
  BookingCreateResponse,
  PricingBreakdown,
  formatUSD,
  resolveVillaImage,
} from '@/components/booking/types'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SPANISH_422_REGEX =
  /estancia|estadía|capacidad|disponibles?|disponibilidad|caché|datos|fechas?|salidas?|huéspedes|mínima|máxima|noche\(s\)|bloqueado|ocupadas|calendario/i

function resolveInventoryItem(
  uidParam: string | null,
  villaParam: string | null
): PropertyInventoryItem {
  if (uidParam) {
    const byUid = PROPERTIES_INVENTORY.find((p) => p.hostfullyUid === uidParam)
    if (byUid) return byUid
  }

  if (villaParam) {
    const normalized = villaParam.trim().toLowerCase()
    const bySlugOrId = PROPERTIES_INVENTORY.find(
      (p) => p.slug === normalized || p.id === normalized
    )
    if (bySlugOrId) return bySlugOrId

    const group = VILLA_GROUPS.find(
      (g) => g.key === (normalized as VillaGroupKey)
    )
    if (group && group.uids[0]) {
      const firstInGroup = PROPERTIES_INVENTORY.find(
        (p) => p.hostfullyUid === group.uids[0]
      )
      if (firstInGroup) return firstInGroup
    }
  }

  return PROPERTIES_INVENTORY[0]
}

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { locale, t } = useLanguage()
  const bf = t.bookingFlow
  const ck = t.checkout

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const uidParam = searchParams.get('uid')
  const villaParam = searchParams.get('villa')
  const rawCheckIn = searchParams.get('checkIn') || ''
  const rawCheckOut = searchParams.get('checkOut') || ''
  const rawGuests = searchParams.get('guests') || '2'

  const activeProperty = useMemo(
    () => resolveInventoryItem(uidParam, villaParam),
    [uidParam, villaParam]
  )

  const checkIn = isValidYYYYMMDD(rawCheckIn)
    ? rawCheckIn
    : addDaysYYYYMMDD(getTodayYYYYMMDD(), 14)
  const checkOut =
    isValidYYYYMMDD(rawCheckOut) && rawCheckOut > checkIn
      ? rawCheckOut
      : addDaysYYYYMMDD(checkIn, 3)

  const guests = Math.min(
    activeProperty.maxPax,
    Math.max(1, Number.parseInt(rawGuests, 10) || 2)
  )
  const stayNights = Math.max(1, diffNightsYYYYMMDD(checkIn, checkOut))

  // Clean empty guest form state (no hardcoded PII)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentTab, setPaymentTab] = useState<'card' | 'paypal' | 'bank_transfer'>('card')
  const stripeHandleRef = useRef<StripeCardConfirmHandle | null>(null)
  const handleStripeReady = useCallback((handle: StripeCardConfirmHandle | null) => {
    stripeHandleRef.current = handle
  }, [])
  const [confirmedData, setConfirmedData] =
    useState<BookingCreateResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [pricingLoading, setPricingLoading] = useState(true)
  const [pricingError, setPricingError] = useState(false)
  const [hostfullyData, setHostfullyData] = useState<PricingBreakdown | null>(
    null
  )

  useEffect(() => {
    let active = true
    setPricingLoading(true)
    setPricingError(false)

    fetch('/api/hostfully/pricing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyUid: activeProperty.hostfullyUid,
        checkIn,
        checkOut,
        guests,
      }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null)
        if (!active) return
        if (!res.ok || !data || typeof data.totalPrice !== 'number') {
          setHostfullyData(null)
          setPricingError(true)
          return
        }
        setHostfullyData(data as PricingBreakdown)
        setPricingError(false)
      })
      .catch(() => {
        if (!active) return
        setHostfullyData(null)
        setPricingError(true)
      })
      .finally(() => {
        if (active) setPricingLoading(false)
      })

    return () => {
      active = false
    }
  }, [activeProperty.hostfullyUid, checkIn, checkOut, guests])

  const propertyTitle = (() => {
    if (activeProperty.groupKey === 'air') {
      return activeProperty.unitLabelKey === 'lower'
        ? bf.unitTitles.airLower
        : bf.unitTitles.airUpper
    }
    if (activeProperty.groupKey === 'earth') {
      return activeProperty.unitLabelKey === 'lower'
        ? bf.unitTitles.earthLower
        : bf.unitTitles.earthUpper
    }
    return bf.villaNames[activeProperty.groupKey]
  })()

  const propertyThumb = resolveVillaImage(
    activeProperty.groupKey,
    activeProperty.unitLabelKey
  )

  const cancelledParam = searchParams.get('cancelled') === '1'
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting || pricingLoading || !hostfullyData || !hostfullyData.canBook) {
      return
    }

    const first = firstName.trim()
    const last = lastName.trim()
    const mail = email.trim()

    if (!first || !last) {
      setErrorMessage(bf.errRequiredNames)
      return
    }
    if (!mail || !EMAIL_REGEX.test(mail)) {
      setErrorMessage(bf.errInvalidEmail)
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const trimmedPhone = phone.trim()
      const trimmedReq = specialRequests.trim()

      if (paymentTab === 'bank_transfer') {
        const res = await fetch('/api/bookings/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            propertyUid: activeProperty.hostfullyUid,
            villaKey: activeProperty.groupKey,
            checkIn,
            checkOut,
            guests,
            firstName: first,
            lastName: last,
            email: mail,
            ...(trimmedPhone ? { phone: trimmedPhone } : {}),
            ...(trimmedReq ? { specialRequests: trimmedReq } : {}),
            paymentMethod: 'bank_transfer',
            locale,
          }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data || !data.success) {
          throw new Error(
            typeof data?.error === 'string' ? data.error : bf.errSubmitFailed
          )
        }
        setConfirmedData(data as BookingCreateResponse)
        setIsSubmitting(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      if (paymentTab === 'paypal') {
        throw new Error(
          locale === 'es'
            ? 'PayPal requiere configurar las credenciales de comercio. Por favor usa Tarjeta de Crédito o Transferencia Bancaria.'
            : 'PayPal requires merchant credentials. Please use Credit Card or Bank Transfer.'
        )
      }

      if (!stripeHandleRef.current) {
        throw new Error(
          locale === 'es'
            ? 'El formulario de tarjeta aún se está cargando. Intenta de nuevo en un segundo.'
            : 'Card form is still loading. Please try again in a second.'
        )
      }

      const res = await fetch('/api/payments/stripe/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid: activeProperty.hostfullyUid,
          checkIn,
          checkOut,
          guests,
          firstName: first,
          lastName: last,
          email: mail,
          ...(trimmedPhone ? { phone: trimmedPhone } : {}),
          ...(trimmedReq ? { specialRequests: trimmedReq } : {}),
          locale,
        }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.clientSecret) {
        let msg: string
        if (res.status === 422) {
          if (locale === 'es') {
            msg =
              (typeof data?.error === 'string' && data.error.trim()) ||
              (typeof data?.reason === 'string' && data.reason.trim()) ||
              bf.errUnavailableDates
          } else if (
            typeof data?.minStay === 'number' &&
            stayNights < data.minStay
          ) {
            msg = bf.badgeMinStay.replace('{n}', String(data.minStay))
          } else if (
            typeof data?.maxPax === 'number' &&
            guests > data.maxPax
          ) {
            msg = bf.badgeOverCapacity.replace('{n}', String(data.maxPax))
          } else if (
            typeof data?.error === 'string' &&
            data.error.trim() &&
            !SPANISH_422_REGEX.test(data.error)
          ) {
            msg = data.error
          } else {
            msg = bf.errUnavailableDates
          }
        } else {
          msg =
            typeof data?.error === 'string'
              ? data.error
              : bf.errSubmitFailed
        }
        throw new Error(msg)
      }

      const confirmed = await stripeHandleRef.current.confirmCard({
        clientSecret: data.clientSecret,
        billingName: `${first} ${last}`.trim(),
        billingEmail: mail,
      })

      if (confirmed.error) {
        throw new Error(confirmed.error)
      }

      router.push(
        `/checkout/success?ref=${encodeURIComponent(data.reservationCode || '')}&payment_intent=${encodeURIComponent(confirmed.paymentIntentId || data.paymentIntentId || '')}`
      )
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : bf.errSubmitFailed
      )
      setIsSubmitting(false)
    }
  }

  const checkInText = formatDateForDisplay(checkIn, locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const checkOutText = formatDateForDisplay(checkOut, locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  if (confirmedData) {
    const reservationCode = confirmedData.reservationCode
    const finalPricing = confirmedData.pricing || hostfullyData
    const cleanPhone = (
      process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50769313558'
    ).replace(/[^0-9]/g, '')
    const waText = encodeURIComponent(
      `${reservationCode} · ${propertyTitle} (${checkIn} → ${checkOut})`
    )
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${waText}`

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim()
    const bodyText = bf.doneBody
      .replace('{name}', fullName || email)
      .replace('{email}', email.trim())
      .replace('{villa}', propertyTitle)

    return (
      <main className="checkout-page min-h-screen bg-[#fbf7f0] text-[#1a2421] pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl border border-[#e8dcc7] p-6 sm:p-10 shadow-sm">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#f3ebdd] text-[#c26a45] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#e8dcc7]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="w-8 h-8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#c26a45]">
                {ck.confirmSuccessEyebrow}
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-[#1d3a32] mt-2 mb-3">
                {ck.confirmSuccessTitle}
              </h2>
              <p className="text-sm text-[#5d6b66] max-w-md mx-auto">
                {bodyText}
              </p>
            </div>

            <div className="my-8 p-4 rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5d6b66] block">
                  {bf.doneCodeLabel}
                </span>
                <span className="text-2xl font-bold text-[#1d3a32] tracking-wider font-mono">
                  {reservationCode}
                </span>
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fbf7f0] border border-[#c26a45]/40 text-xs font-semibold text-[#1d3a32]">
                  {bf.donePaymentBadge}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 border-b border-[#e8dcc7] pb-6 mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={propertyThumb}
                alt={propertyTitle}
                className="w-20 h-20 rounded-xl object-cover border border-[#e8dcc7] shrink-0"
              />
              <div>
                <div className="text-xl font-serif text-[#1d3a32]">
                  {propertyTitle}
                </div>
                <p className="text-xs text-[#5d6b66] mt-0.5">
                  {ck.locationSubtitle}
                </p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs font-medium text-[#1d3a32]">
                  <span>
                    {checkInText} → {checkOutText}
                  </span>
                  {finalPricing && (
                    <span>
                      {finalPricing.nights}{' '}
                      {finalPricing.nights === 1
                        ? bf.nightSingular
                        : bf.nightPlural}
                    </span>
                  )}
                  <span>
                    {guests}{' '}
                    {guests === 1
                      ? t.bookingBar.guestSingular
                      : t.bookingBar.guestPlural}
                  </span>
                  {finalPricing && (
                    <span>USD {formatUSD(finalPricing.totalPrice)}</span>
                  )}
                </div>
              </div>
            </div>

            {confirmedData.paymentMethod === 'bank_transfer' && finalPricing ? (
              <div className="mb-6">
                <BankTransferInstructions
                  locale={locale}
                  amount={finalPricing.totalPrice}
                  currency={finalPricing.currency}
                  reservationCode={reservationCode}
                  guestEmail={email.trim()}
                />
              </div>
            ) : (
              <p className="text-xs text-[#5d6b66] mb-6 leading-relaxed bg-[#fbf7f0] p-4 rounded-xl border border-[#e8dcc7]">
                {bf.pendingPaymentNotice}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-full bg-[#0f3a35] px-6 py-3.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-[#1d3a32] transition-all flex items-center justify-center gap-2"
              >
                <span>
                  {confirmedData.paymentMethod === 'bank_transfer'
                    ? locale === 'es'
                      ? 'Enviar comprobante por WhatsApp'
                      : locale === 'pt'
                        ? 'Enviar comprovante pelo WhatsApp'
                        : 'Send transfer receipt via WhatsApp'
                    : ck.whatsappButler}
                </span>
              </a>
              <Link
                href="/"
                className="rounded-full border border-[#e8dcc7] bg-white px-6 py-3.5 text-center text-sm font-semibold text-[#1d3a32] hover:bg-[#f3ebdd] transition-all"
              >
                {ck.backHome}
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const nightsCount = hostfullyData?.nights ?? stayNights
  const nightsWord = nightsCount === 1 ? bf.nightSingular : bf.nightPlural
  const guestsWord =
    guests === 1 ? t.bookingBar.guestSingular : t.bookingBar.guestPlural
  const finalTotalAmount = hostfullyData?.totalPrice ?? 0
  const ratesUnavailable =
    hostfullyData?.source === 'unavailable' && hostfullyData.totalPrice <= 0

  return (
    <main className="checkout-page min-h-screen bg-[#fbf7f0] text-[#1a2421] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#e8dcc7] bg-white text-xs font-medium text-[#1d3a32] hover:bg-[#f3ebdd] transition-colors mb-4 cursor-pointer"
            >
              ← {ck.backToProperty}
            </button>

            <h1 className="text-3xl lg:text-4xl font-serif font-light text-[#1d3a32] tracking-tight mb-4">
              {ck.title}
            </h1>
            <div className="border-b border-[#e8dcc7] mb-8" />

            {errorMessage && (
              <div
                className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
                role="alert"
              >
                {errorMessage}
              </div>
            )}

            {pricingError && !pricingLoading && (
              <div
                className="mb-6 p-4 rounded-xl bg-[#f3ebdd] border border-[#c26a45]/40 text-[#9b3d20] text-sm"
                role="alert"
              >
                <span className="font-semibold block">{ck.minStayTitle}</span>
                <p className="mt-1 text-xs">{ck.ratesUnavailable}</p>
              </div>
            )}

            {hostfullyData && !hostfullyData.canBook && (
              <div className="mb-6 p-4 rounded-xl bg-[#f3ebdd] border border-[#c26a45]/40 text-[#9b3d20] text-sm">
                <span className="font-semibold block">{ck.minStayTitle}</span>
                <p className="mt-1 text-xs">
                  {locale === 'es' && hostfullyData.unavailableReason
                    ? hostfullyData.unavailableReason
                    : stayNights < hostfullyData.minStay
                      ? bf.badgeMinStay.replace(
                          '{n}',
                          String(hostfullyData.minStay)
                        )
                      : guests > hostfullyData.maxPax
                        ? bf.badgeOverCapacity.replace(
                            '{n}',
                            String(hostfullyData.maxPax)
                          )
                        : bf.errUnavailableDates}
                </p>
              </div>
            )}

            <form
              onSubmit={handleConfirmBooking}
              noValidate
              className="block space-y-6"
            >
              <div className="w-full flex flex-col sm:rounded-3xl sm:border border-[#e8dcc7] bg-white space-y-6 p-6 sm:p-8 shadow-xs">
                <h2 className="text-2xl font-serif font-light text-[#1d3a32]">
                  {ck.detailsHeading}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="bk-fl">
                    <span>{bf.firstNameLabel}</span>
                    <input
                      type="text"
                      name="firstName"
                      required
                      autoComplete="given-name"
                      placeholder={bf.firstNamePlaceholder}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </label>

                  <label className="bk-fl">
                    <span>{bf.lastNameLabel}</span>
                    <input
                      type="text"
                      name="lastName"
                      required
                      autoComplete="family-name"
                      placeholder={bf.lastNamePlaceholder}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </label>

                  <label className="bk-fl">
                    <span>{bf.emailLabel}</span>
                    <input
                      type="email"
                      name="email"
                      required
                      autoComplete="email"
                      placeholder={bf.emailPlaceholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>

                  <label className="bk-fl">
                    <span>{bf.phoneLabel}</span>
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      placeholder={bf.phonePlaceholder}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>

                  <label className="bk-fl sm:col-span-2">
                    <span>{bf.specialRequestsLabel}</span>
                    <textarea
                      rows={4}
                      name="specialRequests"
                      placeholder={bf.specialRequestsPlaceholder}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                    />
                  </label>
                </div>

                {/* Payment Methods (Credit Card · PayPal · Bank Transfer) — 100% Total */}
                <div className="space-y-4 pt-2 border-t border-[#e8dcc7]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1d3a32]">
                      {locale === 'es'
                        ? 'Detalles de pago (100% del total)'
                        : locale === 'pt'
                          ? 'Detalhes do pagamento (100% do total)'
                          : 'Payment details (100% total)'}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#1d3a32]/10 text-[#1d3a32]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#3f8f8a]" />
                      PCI-DSS · SSL
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentTab('card')
                        setErrorMessage(null)
                      }}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition-all cursor-pointer ${
                        paymentTab === 'card'
                          ? 'border-[#1d3a32] bg-[#1d3a32]/5 text-[#1d3a32] ring-1 ring-[#1d3a32]'
                          : 'border-[#dfd3be] bg-white text-[#5d6b66] hover:border-[#1d3a32]/40'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 shrink-0" />
                      <span>
                        {locale === 'es'
                          ? 'Tarjeta'
                          : locale === 'pt'
                            ? 'Cartão'
                            : 'Credit card'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentTab('paypal')
                        setErrorMessage(null)
                      }}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition-all cursor-pointer ${
                        paymentTab === 'paypal'
                          ? 'border-[#1d3a32] bg-[#1d3a32]/5 text-[#1d3a32] ring-1 ring-[#1d3a32]'
                          : 'border-[#dfd3be] bg-white text-[#5d6b66] hover:border-[#1d3a32]/40'
                      }`}
                    >
                      <Wallet className="w-4 h-4 shrink-0" />
                      <span>PayPal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentTab('bank_transfer')
                        setErrorMessage(null)
                      }}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition-all cursor-pointer ${
                        paymentTab === 'bank_transfer'
                          ? 'border-[#1d3a32] bg-[#1d3a32]/5 text-[#1d3a32] ring-1 ring-[#1d3a32]'
                          : 'border-[#dfd3be] bg-white text-[#5d6b66] hover:border-[#1d3a32]/40'
                      }`}
                    >
                      <Landmark className="w-4 h-4 shrink-0" />
                      <span>
                        {locale === 'es'
                          ? 'Transferencia'
                          : locale === 'pt'
                            ? 'Transferência'
                            : 'Bank transfer'}
                      </span>
                    </button>
                  </div>

                  {paymentTab === 'card' && (
                    <div className="p-4 rounded-2xl bg-[#fbf7f0] border border-[#e8dcc7] space-y-3">
                      <StripeCardSection
                        locale={locale}
                        onReadyHandle={handleStripeReady}
                      />
                      <p className="text-[11px] text-[#5d6b66] leading-relaxed">
                        {locale === 'es'
                          ? 'Pago seguro procesado directamente por Stripe. Se realizará el cobro del 100% al confirmar.'
                          : locale === 'pt'
                            ? 'Pagamento seguro processado diretamente pela Stripe. Cobrança de 100% na confirmação.'
                            : 'Secure payment processed directly by Stripe. 100% of the total is charged upon confirmation.'}
                      </p>
                    </div>
                  )}

                  {paymentTab === 'paypal' && (
                    <div className="p-4 rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#1d3a32]">
                        PayPal
                      </div>
                      <p className="text-xs text-[#5d6b66] leading-relaxed">
                        {locale === 'es'
                          ? 'PayPal está en configuración de credenciales comerciales. Puedes completar tu reserva de inmediato con Tarjeta de Crédito o Transferencia Bancaria.'
                          : locale === 'pt'
                            ? 'O PayPal está aguardando credenciais comerciais. Você pode concluir sua reserva agora com Cartão ou Transferência Bancária.'
                            : 'PayPal merchant credentials are pending setup. Please complete your reservation using Credit Card or Bank Transfer.'}
                      </p>
                    </div>
                  )}

                  {paymentTab === 'bank_transfer' && (
                    <div className="p-4 rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#1d3a32]">
                        {locale === 'es'
                          ? 'Transferencia Bancaria (100% del total)'
                          : locale === 'pt'
                            ? 'Transferência Bancária (100% do total)'
                            : 'Bank Transfer (100% total)'}
                      </div>
                      <p className="text-xs text-[#5d6b66] leading-relaxed">
                        {locale === 'es'
                          ? 'Tu reserva quedará registrada como pendiente y nuestro Concierge te enviará las instrucciones bancarias oficiales junto con tu código de confirmación.'
                          : locale === 'pt'
                            ? 'Sua reserva ficará registrada como pendente e nosso Concierge enviará os dados bancários oficiais com seu código de confirmação.'
                            : 'Your reservation will be registered as pending and our Concierge will send the official bank wire instructions along with your confirmation code.'}
                      </p>
                    </div>
                  )}

                  {cancelledParam && (
                    <p className="text-xs font-medium text-[#b45309]">
                      {locale === 'es'
                        ? 'El pago fue cancelado. Puedes intentarlo nuevamente cuando estés listo.'
                        : locale === 'pt'
                          ? 'O pagamento foi cancelado. Você pode tentar novamente quando estiver pronto.'
                          : 'Payment was cancelled. You can try again whenever you are ready.'}
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={
                      paymentTab === 'paypal' ||
                      isSubmitting ||
                      pricingLoading ||
                      !hostfullyData ||
                      !hostfullyData.canBook
                    }
                    className={`bk-btn w-full ${isSubmitting ? 'busy' : ''} ${
                      paymentTab === 'paypal' ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isSubmitting ? bf.submittingBtn : bf.requestReservationBtn}{' '}
                    <span className="ar">→</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column: Summary Sidebar */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="w-full flex flex-col rounded-3xl border border-[#e8dcc7] bg-white space-y-5 p-6 xl:p-8 shadow-xs">
              <div className="flex items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={propertyThumb}
                  alt={propertyTitle}
                  className="w-24 h-20 sm:w-28 sm:h-22 rounded-2xl object-cover shrink-0 border border-[#e8dcc7]"
                />
                <div className="space-y-1">
                  <span className="text-xs text-[#5d6b66] block">
                    {ck.locationSubtitle}
                  </span>
                  <span className="text-lg font-serif text-[#1d3a32] leading-tight block">
                    {propertyTitle}
                  </span>
                  <p className="text-xs text-[#5d6b66]">
                    {guests} {guestsWord} · {nightsCount} {nightsWord}
                  </p>
                  <p className="text-xs text-[#5d6b66]">
                    {checkInText} → {checkOutText}
                  </p>
                </div>
              </div>

              <div className="border-b border-[#e8dcc7]" />

              {pricingLoading ? (
                <div className="py-6 text-center text-xs text-[#5d6b66]">
                  <div className="w-6 h-6 border-2 border-[#1d3a32] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  {ck.loadingRates}
                </div>
              ) : hostfullyData ? (
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#5d6b66]">
                    <span>
                      {ratesUnavailable
                        ? bf.accommodationLabel
                        : `${bf.accommodationLabel} (${formatUSD(hostfullyData.dailyRate)} × ${hostfullyData.nights})`}
                    </span>
                    <span className="font-semibold text-[#1d3a32]">
                      {ratesUnavailable
                        ? '—'
                        : formatUSD(
                            hostfullyData.nominalBasePrice ||
                              hostfullyData.basePrice
                          )}
                    </span>
                  </div>

                  {!ratesUnavailable && hostfullyData.discountAmount > 0 && (
                    <div className="flex justify-between text-[#3f8f8a] font-medium">
                      <span>
                        {bf.discountLabel}
                        {hostfullyData.discountPercent > 0
                          ? ` (${hostfullyData.discountPercent}%)`
                          : ''}
                      </span>
                      <span>-{formatUSD(hostfullyData.discountAmount)}</span>
                    </div>
                  )}

                  {!ratesUnavailable && hostfullyData.shortStayFee > 0 && (
                    <div className="flex justify-between text-[#5d6b66]">
                      <span>{bf.shortStayFeeLabel}</span>
                      <span className="font-semibold text-[#1d3a32]">
                        {formatUSD(hostfullyData.shortStayFee)}
                      </span>
                    </div>
                  )}

                  {!ratesUnavailable && hostfullyData.cleaningFee > 0 && (
                    <div className="flex justify-between text-[#5d6b66]">
                      <span>{bf.cleaningFeeLabel}</span>
                      <span className="font-semibold text-[#1d3a32]">
                        {formatUSD(hostfullyData.cleaningFee)}
                      </span>
                    </div>
                  )}

                  {!ratesUnavailable && hostfullyData.taxes > 0 && (
                    <div className="flex justify-between text-[#5d6b66]">
                      <span>{bf.lodgingTaxLabel}</span>
                      <span className="font-semibold text-[#1d3a32]">
                        {formatUSD(hostfullyData.taxes)}
                      </span>
                    </div>
                  )}
                </div>
              ) : pricingError ? (
                <div className="py-3 text-xs text-[#9b3d20]">
                  {ck.ratesUnavailable}
                </div>
              ) : null}

              <div className="border-b border-[#e8dcc7]" />

              <div className="flex justify-between items-baseline">
                <div>
                  <span className="text-sm font-semibold text-[#1d3a32] block">
                    {ck.totalStay}
                  </span>
                  <span className="text-xs text-[#5d6b66]">
                    {guests} {guestsWord} · {nightsCount} {nightsWord}
                  </span>
                </div>
                <div className="text-2xl font-bold text-[#1d3a32]">
                  {pricingLoading
                    ? '...'
                    : hostfullyData && !ratesUnavailable
                      ? `USD ${formatUSD(finalTotalAmount)}`
                      : '—'}
                </div>
              </div>

              <div className="pt-2 text-xs text-[#5d6b66] space-y-1.5 border-t border-[#e8dcc7]">
                <div className="flex items-center gap-2">
                  <span className="text-[#3f8f8a]">✓</span>
                  <span>{ck.trustDirect}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#3f8f8a]">✓</span>
                  <span>{ck.trustButler}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf7f0] flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-[#1d3a32] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-serif text-[#1d3a32]">
              4 Elements Contadora Island
            </p>
          </div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
