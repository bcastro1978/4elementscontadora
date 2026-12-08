'use client'

import React, { useState } from 'react'
import { useLanguage } from '@/context/language-context'
import { formatDateForDisplay } from '@/lib/date-utils'
import {
  ArrivingByOption,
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
  const { locale, t } = useLanguage()
  const bf = t.bookingFlow

  const [isSubmitting, setIsSubmitting] = useState(false)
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

  const resolveDisplayTitle = () => {
    if (selectedOption.key === 'air' && selectedUnit) {
      return selectedUnit.labelKey === 'upper'
        ? bf.unitTitles.airUpper
        : bf.unitTitles.airLower
    }
    if (selectedOption.key === 'earth' && selectedUnit) {
      return selectedUnit.labelKey === 'upper'
        ? bf.unitTitles.earthUpper
        : bf.unitTitles.earthLower
    }
    return bf.villaNames[selectedOption.key]
  }

  const villaTitle = resolveDisplayTitle()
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
          arrivingBy: form.arrivingBy,
          ...(trimmedRequests ? { specialRequests: trimmedRequests } : {}),
          ...(trimmedPromo ? { promoCode: trimmedPromo } : {}),
          locale,
        }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data || !data.success) {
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
          return
        }

        const apiMessage =
          data && typeof data.error === 'string' && data.error.trim()
            ? locale === 'es'
              ? data.error
              : bf.errSubmitFailed
            : bf.errSubmitFailed
        setSubmitError(apiMessage)
        return
      }

      onSuccess(data as BookingCreateResponse)
    } catch {
      setSubmitError(bf.errSubmitFailed)
    } finally {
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
            <span>{bf.arrivingByLabel}</span>
            <select
              name="arrivingBy"
              value={form.arrivingBy}
              onChange={(e) =>
                onFormChange({
                  ...form,
                  arrivingBy: e.target.value as ArrivingByOption,
                })
              }
            >
              <option value="not_sure">{bf.arrivingOptions.not_sure}</option>
              <option value="ferry_express">
                {bf.arrivingOptions.ferry_express}
              </option>
              <option value="charter_flight">
                {bf.arrivingOptions.charter_flight}
              </option>
              <option value="helicopter">
                {bf.arrivingOptions.helicopter}
              </option>
              <option value="private_yacht">
                {bf.arrivingOptions.private_yacht}
              </option>
            </select>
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
