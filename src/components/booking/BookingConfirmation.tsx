'use client'

import React from 'react'
import { useLanguage } from '@/context/language-context'
import { formatDateForDisplay } from '@/lib/date-utils'
import { BankTransferInstructions } from './BankTransferInstructions'
import {
  AvailabilityOption,
  AvailabilityUnit,
  BookingCreateResponse,
  BookingGuestFormState,
  formatUSD,
} from './types'

interface BookingConfirmationProps {
  confirmation: BookingCreateResponse
  checkIn: string
  checkOut: string
  guests: number
  selectedOption: AvailabilityOption
  selectedUnit?: AvailabilityUnit
  guestForm: BookingGuestFormState
  onNewSearch: () => void
  onClose: () => void
}

export function BookingConfirmation({
  confirmation,
  checkIn,
  checkOut,
  guests,
  selectedOption,
  selectedUnit,
  guestForm,
  onNewSearch,
  onClose,
}: BookingConfirmationProps) {
  const { locale, t } = useLanguage()
  const bf = t.bookingFlow

  const pricing = confirmation.pricing || selectedUnit?.pricing || selectedOption.pricing

  const villaTitle = (() => {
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
  })()

  const fullName = `${guestForm.firstName.trim()} ${guestForm.lastName.trim()}`.trim()
  const bodyCopy = bf.doneBody
    .replace('{name}', fullName || guestForm.email)
    .replace('{email}', guestForm.email.trim())
    .replace('{villa}', villaTitle)

  const checkInText = formatDateForDisplay(checkIn, locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const checkOutText = formatDateForDisplay(checkOut, locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const nightsWord = pricing.nights === 1 ? bf.nightSingular : bf.nightPlural

  const rawPhone = (
    process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50769313558'
  ).replace(/[^0-9]/g, '')
  const waMsg = encodeURIComponent(
    `${confirmation.reservationCode} · ${villaTitle} (${checkIn} → ${checkOut})`
  )
  const whatsappUrl = `https://wa.me/${rawPhone}?text=${waMsg}`

  return (
    <>
      <div className="bk-rh">
        <div>
          <p className="bk-eyebrow">{bf.doneEyebrow}</p>
        </div>
        <div className="bk-rh-a">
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

      <div className="bk-done">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M7.5 12.5l3 3 6-6.5" />
        </svg>

        <h3>{bf.doneTitle}</h3>
        <p>{bodyCopy}</p>

        <div className="bk-code">
          <span>{bf.doneCodeLabel}:</span>
          <b>{confirmation.reservationCode}</b>
        </div>

        <dl className="bk-done-summary">
          <div>
            <dt>{bf.doneVillaLabel}</dt>
            <dd>{villaTitle}</dd>
          </div>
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
              {pricing.nights} {nightsWord} · {guests}{' '}
              {guests === 1
                ? t.bookingBar.guestSingular
                : t.bookingBar.guestPlural}
            </dd>
          </div>
          <div>
            <dt>{bf.totalLabel}</dt>
            <dd>USD {formatUSD(pricing.totalPrice)}</dd>
          </div>
          <div>
            <dt>{bf.doneStatusLabel}</dt>
            <dd>{bf.donePaymentBadge}</dd>
          </div>
        </dl>

        {confirmation.paymentMethod === 'bank_transfer' ? (
          <BankTransferInstructions
            locale={locale}
            amount={pricing.totalPrice}
            currency={pricing.currency}
            reservationCode={confirmation.reservationCode}
            guestEmail={guestForm.email.trim()}
          />
        ) : (
          <p className="bk-meta">{bf.pendingPaymentNotice}</p>
        )}

        <div className="bk-done-actions">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bk-btn"
          >
            {confirmation.paymentMethod === 'bank_transfer'
              ? locale === 'es'
                ? 'Enviar comprobante por WhatsApp'
                : locale === 'pt'
                  ? 'Enviar comprovante pelo WhatsApp'
                  : 'Send transfer receipt via WhatsApp'
              : t.checkout.whatsappButler}{' '}
            <span className="ar">→</span>
          </a>
          <button
            type="button"
            className="bk-link"
            onClick={onNewSearch}
          >
            {bf.doneNewSearch}
          </button>
        </div>
      </div>
    </>
  )
}
