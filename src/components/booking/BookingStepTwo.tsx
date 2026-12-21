'use client'

import React, { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CreditCard, Landmark, ShieldCheck, Wallet } from 'lucide-react'
import { useLanguage } from '@/context/language-context'
import { formatDateForDisplay } from '@/lib/date-utils'
import {
  StripeCardSection,
  type StripeCardConfirmHandle,
} from './StripeCardSection'
import {
  AvailabilityOption,
  AvailabilityUnit,
  BookingCreateResponse,
  BookingGuestFormState,
  formatUSD,
  resolveVillaImage,
} from './types'

interface BookingStepTwoProps {
  checkIn: string
  checkOut: string
  guests: number
  promoCode: string
  selectedOption: AvailabilityOption
  selectedUnit?: AvailabilityUnit
  form: BookingGuestFormState
  onFormChange: (next: BookingGuestFormState) => void
  onBackToVillas: () => void
  onChangeSearch: () => void
  onClose: () => void
  onSuccess: (res: BookingCreateResponse) => void
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SPANISH_422_REGEX =
  /estancia|estadía|capacidad|disponibles?|disponibilidad|caché|datos|fechas?|salidas?|huéspedes|mínima|máxima|noche\(s\)|bloqueado|ocupadas|calendario/i

export function BookingStepTwo({
  checkIn,
  checkOut,
  guests,
  promoCode,
  selectedOption,
  selectedUnit,
  form,
  onFormChange,
  onBackToVillas,
  onChangeSearch,
  onClose,
  onSuccess,
}: BookingStepTwoProps) {
  const router = useRouter()
  const { locale, t } = useLanguage()
  const bf = t.bookingFlow

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentTab, setPaymentTab] = useState<'card' | 'paypal' | 'bank_transfer'>('card')
  const stripeHandleRef = useRef<StripeCardConfirmHandle | null>(null)
  const handleStripeReady = useCallback((handle: StripeCardConfirmHandle | null) => {
    stripeHandleRef.current = handle
  }, [])
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    firstName?: boolean
    lastName?: boolean
    email?: boolean
  }>({})

  const pricing = selectedUnit ? selectedUnit.pricing : selectedOption.pricing
  const propertyUid = selectedUnit
    ? selectedUnit.propertyUid
    : selectedOption.propertyUid

  const villaTitle = bf.villaNames[selectedOption.key]
  const villaPhoto = resolveVillaImage(selectedOption.key, selectedUnit?.labelKey)

  const checkInText = formatDateForDisplay(checkIn, locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  const checkOutText = formatDateForDisplay(checkOut, locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  const nightsWord = pricing.nights === 1 ? bf.nightSingular : bf.nightPlural
  const nominalAccommodation =
    typeof pricing.nominalBasePrice === 'number' && pricing.nominalBasePrice > 0
      ? pricing.nominalBasePrice
      : pricing.basePrice

  const isReservationSubmitDisabled: boolean = true
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isReservationSubmitDisabled || isSubmitting) return

    const first = form.firstName.trim()
    const last = form.lastName.trim()
    const mail = form.email.trim()

    const nextFieldErrors: {
      firstName?: boolean
      lastName?: boolean
      email?: boolean
    } = {}

    if (!first) nextFieldErrors.firstName = true
    if (!last) nextFieldErrors.lastName = true

    if (nextFieldErrors.firstName || nextFieldErrors.lastName) {
      if (!mail || !EMAIL_REGEX.test(mail)) {
        nextFieldErrors.email = true
      }
      setFieldErrors(nextFieldErrors)
      setSubmitError(bf.errRequiredNames)
      return
    }

    if (!mail || !EMAIL_REGEX.test(mail)) {
      setFieldErrors({ email: true })
      setSubmitError(bf.errInvalidEmail)
      return
    }

    setFieldErrors({})
    setSubmitError(null)
    setIsSubmitting(true)

    try {
      const trimmedPromo = promoCode.trim()
      const trimmedPhone = form.phone.trim()
      const trimmedRequests = form.specialRequests.trim()

      if (paymentTab === 'bank_transfer') {
        const res = await fetch('/api/bookings/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            propertyUid,
            villaKey: selectedOption.key,
            checkIn,
            checkOut,
            guests,
            firstName: first,
            lastName: last,
            email: mail,
            ...(trimmedPhone ? { phone: trimmedPhone } : {}),
            ...(trimmedRequests ? { specialRequests: trimmedRequests } : {}),
            ...(trimmedPromo ? { promoCode: trimmedPromo } : {}),
            paymentMethod: 'bank_transfer',
            locale,
          }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data || !data.success) {
          setSubmitError(
            typeof data?.error === 'string' ? data.error : bf.errSubmitFailed
          )
          setIsSubmitting(false)
          return
        }
        setIsSubmitting(false)
        onSuccess(data as BookingCreateResponse)
        return
      }

      if (paymentTab === 'paypal') {
        const ppRes = await fetch('/api/payments/paypal/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            propertyUid,
            checkIn,
            checkOut,
            guests,
            firstName: first,
            lastName: last,
            email: mail,
            ...(trimmedPhone ? { phone: trimmedPhone } : {}),
            ...(trimmedRequests ? { specialRequests: trimmedRequests } : {}),
            ...(trimmedPromo ? { promoCode: trimmedPromo } : {}),
          }),
        })
        const ppData = (await ppRes.json().catch(() => null)) as
          | { ok?: boolean; approveUrl?: string; error?: string }
          | null
        if (!ppRes.ok || !ppData?.approveUrl) {
          throw new Error(ppData?.error || bf.errSubmitFailed)
        }
        window.location.assign(ppData.approveUrl)
        return
      }

      if (!stripeHandleRef.current) {
        setSubmitError(
          locale === 'es'
            ? 'El formulario de tarjeta aún se está cargando. Intenta de nuevo en un segundo.'
            : 'Card form is still loading. Please try again in a second.'
        )
        setIsSubmitting(false)
        return
      }

      const res = await fetch('/api/payments/stripe/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid,
          checkIn,
          checkOut,
          guests,
          firstName: first,
          lastName: last,
          email: mail,
          ...(trimmedPhone ? { phone: trimmedPhone } : {}),
          ...(trimmedRequests ? { specialRequests: trimmedRequests } : {}),
          ...(trimmedPromo ? { promoCode: trimmedPromo } : {}),
          locale,
        }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.clientSecret) {
        if (res.status === 422) {
          if (locale === 'es') {
            setSubmitError(
              (typeof data?.error === 'string' && data.error.trim()) ||
                (typeof data?.reason === 'string' && data.reason.trim()) ||
                bf.errUnavailableDates
            )
          } else if (
            typeof data?.minStay === 'number' &&
            pricing.nights < data.minStay
          ) {
            setSubmitError(
              bf.badgeMinStay.replace('{n}', String(data.minStay))
            )
          } else if (
            typeof data?.maxPax === 'number' &&
            guests > data.maxPax
          ) {
            setSubmitError(
              bf.badgeOverCapacity.replace('{n}', String(data.maxPax))
            )
          } else if (
            typeof data?.error === 'string' &&
            data.error.trim() &&
            !SPANISH_422_REGEX.test(data.error)
          ) {
            setSubmitError(data.error)
          } else {
            setSubmitError(bf.errUnavailableDates)
          }
          setIsSubmitting(false)
          return
        }

        const apiMessage =
          data && typeof data.error === 'string' && data.error.trim()
            ? data.error
            : bf.errSubmitFailed
        setSubmitError(apiMessage)
        setIsSubmitting(false)
        return
      }

      const confirmed = await stripeHandleRef.current.confirmCard({
        clientSecret: data.clientSecret,
        billingName: `${first} ${last}`.trim(),
        billingEmail: mail,
      })

      if (confirmed.error) {
        setSubmitError(confirmed.error)
        setIsSubmitting(false)
        return
      }

      onClose()
      router.push(
        `/checkout/success?ref=${encodeURIComponent(data.reservationCode || '')}&payment_intent=${encodeURIComponent(confirmed.paymentIntentId || data.paymentIntentId || '')}`
      )
    } catch {
      setSubmitError(bf.errSubmitFailed)
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div className="bk-rh">
        <div>
          <p className="bk-eyebrow">{bf.step2Eyebrow}</p>
          <h3>{villaTitle}</h3>
        </div>
        <div className="bk-rh-a">
          <button
            type="button"
            className="bk-link"
            onClick={onBackToVillas}
          >
            {bf.backToVillas}
          </button>
          <button
            type="button"
            className="bk-link"
            onClick={onChangeSearch}
          >
            {bf.changeSearch}
          </button>
          <button
            type="button"
            className="bk-x"
            aria-label={bf.closePanelAria}
            onClick={onClose}
          >
            ✕
          </button>
        </div>
      </div>

      <div className="bk-step">
        <aside className="bk-sum">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={villaPhoto} alt={villaTitle} />
          <dl>
            <div>
              <dt>{bf.checkInLabel}</dt>
              <dd>
                {checkInText} · {bf.from3pm}
              </dd>
            </div>
            <div>
              <dt>{bf.checkOutLabel}</dt>
              <dd>{checkOutText}</dd>
            </div>
            <div>
              <dt>{bf.stayLabel}</dt>
              <dd>
                {pricing.nights} {nightsWord}
              </dd>
            </div>
            <div>
              <dt>{bf.guestsLabel}</dt>
              <dd>{guests}</dd>
            </div>
            <div>
              <dt>
                {bf.accommodationLabel} ({formatUSD(pricing.dailyRate)} ×{' '}
                {pricing.nights})
              </dt>
              <dd>{formatUSD(nominalAccommodation)}</dd>
            </div>
            {pricing.discountAmount > 0 && (
              <div className="bk-sum-disc">
                <dt>
                  {bf.discountLabel}
                  {pricing.discountPercent > 0
                    ? ` (${pricing.discountPercent}%)`
                    : ''}
                </dt>
                <dd>-{formatUSD(pricing.discountAmount)}</dd>
              </div>
            )}
            {pricing.shortStayFee > 0 && (
              <div>
                <dt>{bf.shortStayFeeLabel}</dt>
                <dd>{formatUSD(pricing.shortStayFee)}</dd>
              </div>
            )}
            {pricing.cleaningFee > 0 && (
              <div>
                <dt>{bf.cleaningFeeLabel}</dt>
                <dd>{formatUSD(pricing.cleaningFee)}</dd>
              </div>
            )}
            {pricing.taxes > 0 && (
              <div>
                <dt>{bf.lodgingTaxLabel}</dt>
                <dd>{formatUSD(pricing.taxes)}</dd>
              </div>
            )}
            <div className="bk-sum-total">
              <dt>{bf.totalLabel}</dt>
              <dd>USD {formatUSD(pricing.totalPrice)}</dd>
            </div>
          </dl>

          <p className="bk-meta">{bf.conciergeNote}</p>
          <p className="bk-pending-note">{bf.pendingPaymentNotice}</p>
        </aside>

        <form className="bk-form" noValidate onSubmit={handleSubmit}>
          <label
            className={`bk-fl ${fieldErrors.firstName ? 'is-invalid' : ''}`}
          >
            <span>{bf.firstNameLabel}</span>
            <input
              type="text"
              name="firstName"
              required
              autoComplete="given-name"
              placeholder={bf.firstNamePlaceholder}
              aria-invalid={Boolean(fieldErrors.firstName)}
              value={form.firstName}
              onChange={(e) => {
                if (fieldErrors.firstName) {
                  setFieldErrors((p) => ({ ...p, firstName: false }))
                }
                onFormChange({ ...form, firstName: e.target.value })
              }}
            />
          </label>

          <label
            className={`bk-fl ${fieldErrors.lastName ? 'is-invalid' : ''}`}
          >
            <span>{bf.lastNameLabel}</span>
            <input
              type="text"
              name="lastName"
              required
              autoComplete="family-name"
              placeholder={bf.lastNamePlaceholder}
              aria-invalid={Boolean(fieldErrors.lastName)}
              value={form.lastName}
              onChange={(e) => {
                if (fieldErrors.lastName) {
                  setFieldErrors((p) => ({ ...p, lastName: false }))
                }
                onFormChange({ ...form, lastName: e.target.value })
              }}
            />
          </label>

          <label className={`bk-fl ${fieldErrors.email ? 'is-invalid' : ''}`}>
            <span>{bf.emailLabel}</span>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder={bf.emailPlaceholder}
              aria-invalid={Boolean(fieldErrors.email)}
              value={form.email}
              onChange={(e) => {
                if (fieldErrors.email) {
                  setFieldErrors((p) => ({ ...p, email: false }))
                }
                onFormChange({ ...form, email: e.target.value })
              }}
            />
          </label>

          <label className="bk-fl">
            <span>{bf.phoneLabel}</span>
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder={bf.phonePlaceholder}
              value={form.phone}
              onChange={(e) => onFormChange({ ...form, phone: e.target.value })}
            />
          </label>

          <label className="bk-fl bk-w">
            <span>{bf.specialRequestsLabel}</span>
            <textarea
              name="specialRequests"
              placeholder={bf.specialRequestsPlaceholder}
              value={form.specialRequests}
              onChange={(e) =>
                onFormChange({ ...form, specialRequests: e.target.value })
              }
            />
          </label>

          <div className="bk-w space-y-3 pt-2 border-t border-[#e8dcc7]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1d3a32]">
                {locale === 'es'
                  ? 'Medios de pago (100% del total)'
                  : locale === 'pt'
                    ? 'Formas de pagamento (100% do total)'
                    : 'Payment details (100% total)'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1d3a32]/10 text-[#1d3a32]">
                <ShieldCheck className="w-3 h-3 text-[#3f8f8a]" />
                PCI-DSS · SSL
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPaymentTab('card')
                  setSubmitError(null)
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  paymentTab === 'card'
                    ? 'border-[#1d3a32] bg-[#1d3a32]/5 text-[#1d3a32] ring-1 ring-[#1d3a32]'
                    : 'border-[#dfd3be] bg-white text-[#5d6b66]'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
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
                  setSubmitError(null)
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  paymentTab === 'paypal'
                    ? 'border-[#1d3a32] bg-[#1d3a32]/5 text-[#1d3a32] ring-1 ring-[#1d3a32]'
                    : 'border-[#dfd3be] bg-white text-[#5d6b66]'
                }`}
              >
                <Wallet className="w-3.5 h-3.5 shrink-0" />
                <span>PayPal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentTab('bank_transfer')
                  setSubmitError(null)
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  paymentTab === 'bank_transfer'
                    ? 'border-[#1d3a32] bg-[#1d3a32]/5 text-[#1d3a32] ring-1 ring-[#1d3a32]'
                    : 'border-[#dfd3be] bg-white text-[#5d6b66]'
                }`}
              >
                <Landmark className="w-3.5 h-3.5 shrink-0" />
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
              <div className="p-3.5 rounded-2xl bg-[#fbf7f0] border border-[#e8dcc7]">
                <StripeCardSection
                  locale={locale}
                  onReadyHandle={handleStripeReady}
                />
              </div>
            )}

            {paymentTab === 'paypal' && (
              <div className="p-3.5 rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] text-xs text-[#5d6b66]">
                {locale === 'es'
                  ? 'Serás redirigido de forma segura a PayPal para completar el pago del 100% y confirmar tu reserva al instante.'
                  : locale === 'pt'
                    ? 'Você será redirecionado com segurança ao PayPal para pagar 100% e confirmar sua reserva na hora.'
                    : 'You will be securely redirected to PayPal to complete the 100% payment and confirm your reservation instantly.'}
              </div>
            )}

            {paymentTab === 'bank_transfer' && (
              <div className="p-3.5 rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] text-xs text-[#5d6b66]">
                {locale === 'es'
                  ? 'Tu reserva quedará registrada como pendiente y nuestro Concierge te enviará los datos bancarios oficiales.'
                  : 'Your reservation will be registered as pending and our Concierge will send the official bank wire instructions.'}
              </div>
            )}
          </div>

          {submitError && (
            <p className="bk-err" role="alert">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled
            aria-disabled="true"
            className="bk-btn bk-w opacity-50 cursor-not-allowed"
          >
            {bf.requestReservationBtn}{' '}
            <span className="ar">→</span>
          </button>
        </form>
      </div>
    </>
  )
}
