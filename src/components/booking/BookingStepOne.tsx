'use client'

import React, { useEffect, useState } from 'react'
import { useLanguage } from '@/context/language-context'
import { formatDateForDisplay } from '@/lib/date-utils'
import {
  AvailabilityOption,
  AvailabilityResponse,
  AvailabilityUnit,
  BOOKING_VILLA_META,
  VillaGroupKey,
  formatUSD,
  resolveVillaImage,
} from './types'

interface BookingStepOneProps {
  availability: AvailabilityResponse
  onSelectOption: (
    option: AvailabilityOption,
    selectedUnit?: AvailabilityUnit
  ) => void
  onChangeSearch: () => void
  onClose: () => void
}

const SPANISH_REASON_REGEX =
  /estancia|estadía|capacidad|disponibles?|disponibilidad|caché|datos|fechas?|salidas?|huéspedes|mínima|máxima|noche\(s\)|bloqueado|ocupadas|calendario/i
const ENGLISH_REASON_REGEX =
  /\b(unavailable|minimum stay|not available|capacity|guests|nights|booked)\b/i

function reconcileSelectedUnits(
  options: AvailabilityOption[],
  prev: Partial<Record<VillaGroupKey, string>>
): Partial<Record<VillaGroupKey, string>> {
  const next: Partial<Record<VillaGroupKey, string>> = {}
  for (const opt of options) {
    if (opt.units && opt.units.length > 0) {
      const prevUid = prev[opt.key]
      const prevUnit = prevUid
        ? opt.units.find((u) => u.propertyUid === prevUid)
        : undefined
      if (prevUnit && (prevUnit.canBook || !opt.canBook)) {
        next[opt.key] = prevUnit.propertyUid
      } else {
        const best =
          opt.units.find((u) => u.canBook) ??
          opt.units.find((u) => u.propertyUid === opt.propertyUid) ??
          opt.units[0]
        next[opt.key] = best.propertyUid
      }
    }
  }
  return next
}

export function BookingStepOne({
  availability,
  onSelectOption,
  onChangeSearch,
  onClose,
}: BookingStepOneProps) {
  const { locale, t } = useLanguage()
  const bf = t.bookingFlow

  const [selectedUnits, setSelectedUnits] = useState<
    Partial<Record<VillaGroupKey, string>>
  >(() => reconcileSelectedUnits(availability.options, {}))

  useEffect(() => {
    setSelectedUnits((prev) =>
      reconcileSelectedUnits(availability.options, prev)
    )
  }, [availability])

  const nightsLabel =
    availability.nights === 1 ? bf.nightSingular : bf.nightPlural
  const guestLabel =
    availability.guests === 1
      ? t.bookingBar.guestSingular
      : t.bookingBar.guestPlural

  const checkInDisplay = formatDateForDisplay(availability.checkIn, locale, {
    month: 'short',
    day: 'numeric',
  })
  const checkOutDisplay = formatDateForDisplay(availability.checkOut, locale, {
    month: 'short',
    day: 'numeric',
  })

  const options = availability.options
  const allUnavailable =
    options.length > 0 && options.every((opt) => !opt.canBook)

  return (
    <>
      <div className="bk-rh">
        <div>
          <p className="bk-eyebrow">{bf.step1Eyebrow}</p>
          <h3>
            {checkInDisplay} → {checkOutDisplay} · {availability.nights}{' '}
            {nightsLabel} · {availability.guests} {guestLabel}
          </h3>
        </div>
        <div className="bk-rh-a">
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

      {options.length === 0 ? (
        <div className="rounded-2xl bg-[#fbf7f0] border border-[#e8dcc7] p-8 text-center space-y-3">
          <p className="text-base font-medium text-[#1d3a32]">
            {bf.noVillasAvailable}
          </p>
          <p className="text-xs text-[#5d6b66]">{bf.noVillasAvailableHint}</p>
          <div className="pt-2">
            <button
              type="button"
              className="bk-btn cursor-pointer"
              onClick={onChangeSearch}
            >
              {bf.changeSearch} <span className="ar">→</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {allUnavailable && (
            <p className="bk-note">{bf.noVillasAvailable}</p>
          )}
          <div className="bk-grid">
            {options.map((option) => {
              const meta = BOOKING_VILLA_META[option.key]
              const units = option.units || []
              const hasUnits = units.length > 0
              const selectedUnitUid = selectedUnits[option.key]
              const foundUnit =
                hasUnits && selectedUnitUid
                  ? units.find((u) => u.propertyUid === selectedUnitUid)
                  : undefined
              const activeUnit = hasUnits
                ? foundUnit ??
                units.find((u) => u.canBook) ??
                units.find((u) => u.propertyUid === option.propertyUid) ??
                units[0]
                : undefined

              const activePricing = activeUnit
                ? activeUnit.pricing
                : option.pricing
              const canBook = activeUnit ? activeUnit.canBook : option.canBook
              const maxPax = activeUnit ? activeUnit.maxPax : option.maxPax
              const minStay = activePricing?.minStay ?? option.minStay
              const isOverCapacity = availability.guests > maxPax
              const isBelowMinStay = availability.nights < minStay
              const cardImg = resolveVillaImage(
                option.key,
                activeUnit?.labelKey
              )
              const discountPct =
                activePricing.discountPercent ||
                activePricing.promoDiscountPercent ||
                0

              const statusBadgeText = canBook
                ? bf.badgeAvailable
                : isOverCapacity
                  ? bf.badgeOverCapacity.replace('{n}', String(maxPax))
                  : isBelowMinStay
                    ? bf.badgeMinStay.replace('{n}', String(minStay))
                    : bf.badgeUnavailable

              let unavailableNote: string | null = null
              if (!canBook) {
                if (isOverCapacity) {
                  unavailableNote = bf.badgeOverCapacity.replace(
                    '{n}',
                    String(maxPax)
                  )
                } else if (isBelowMinStay) {
                  unavailableNote = bf.badgeMinStay.replace(
                    '{n}',
                    String(minStay)
                  )
                } else {
                  const rawReason =
                    activeUnit?.reason ||
                    option.unavailableReason ||
                    activePricing.unavailableReason
                  if (locale === 'es') {
                    unavailableNote =
                      rawReason && !ENGLISH_REASON_REGEX.test(rawReason)
                        ? rawReason
                        : bf.errUnavailableDates
                  } else if (
                    locale === 'en' &&
                    activePricing.source !== 'unavailable' &&
                    rawReason &&
                    !SPANISH_REASON_REGEX.test(rawReason)
                  ) {
                    unavailableNote = rawReason
                  } else {
                    unavailableNote = bf.errUnavailableDates
                  }
                }
              }

              return (
                <article
                  key={option.key}
                  data-villa={option.key}
                  className={`bk-card ${!canBook ? 'is-unavail' : ''}`}
                >
                  <div className="bk-ph">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cardImg} alt={bf.villaNames[option.key]} />
                    <span className={`bk-av ${!canBook ? 'is-unavail' : ''}`}>
                      {statusBadgeText}
                    </span>
                  </div>

                  <div className="bk-cb">
                    <h4>{bf.villaNames[option.key]}</h4>
                    <p className="bk-meta">{bf.villaDescs[option.key]}</p>

                    <div className="bk-chips">
                      <span>{bf.badgeCap.replace('{n}', String(maxPax))}</span>
                      <span>
                        {meta.isSuitesGroup
                          ? `${units.length} ${bf.suitesLabel}`
                          : `${meta.bedrooms} ${bf.bedroomsLabel}`}
                      </span>
                      {minStay > 1 && (
                        <span>
                          {bf.badgeMinStay.replace('{n}', String(minStay))}
                        </span>
                      )}
                    </div>

                    {/* Keep .bk-sel first button in DOM order so `.bk-sel, button` selectors target the villa CTA while CSS order preserves visual bottom placement */}
                    <button
                      type="button"
                      className="bk-btn bk-sel"
                      style={{ order: 5 }}
                      disabled={!canBook}
                      onClick={() => {
                        if (!canBook) return
                        onSelectOption(option, activeUnit)
                      }}
                    >
                      {canBook ? (
                        <>
                          {bf.selectVillaBtn} <span className="ar">→</span>
                        </>
                      ) : (
                        bf.unavailableBtn
                      )}
                    </button>

                    {hasUnits && (
                      <div
                        className="bk-units"
                        style={{ order: 1 }}
                        role="group"
                        aria-label={bf.villaNames[option.key]}
                      >
                        {units.map((unit) => {
                          const isActive =
                            activeUnit?.propertyUid === unit.propertyUid
                          const unitLabel =
                            unit.labelKey === 'upper'
                              ? bf.flatUpper
                              : bf.flatLower
                          return (
                            <button
                              key={unit.propertyUid}
                              type="button"
                              disabled={!unit.canBook}
                              onClick={() =>
                                setSelectedUnits((prev) => ({
                                  ...prev,
                                  [option.key]: unit.propertyUid,
                                }))
                              }
                              className={`bk-unit-btn ${isActive ? 'is-active' : ''}`}
                            >
                              {unitLabel}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {(discountPct > 0 || activePricing.discountAmount > 0) && (
                      <span className="bk-disc" style={{ order: 2 }}>
                        {bf.discountLabel} -{discountPct}%
                      </span>
                    )}

                    {!canBook &&
                      unavailableNote &&
                      unavailableNote !== statusBadgeText && (
                        <p className="bk-note bk-n" style={{ order: 3 }}>
                          {unavailableNote}
                        </p>
                      )}

                    <div className="bk-price-row" style={{ order: 4 }}>
                      {activePricing.source === 'unavailable' &&
                        activePricing.totalPrice <= 0 ? (
                        <>
                          <span>—</span>
                          <strong>—</strong>
                        </>
                      ) : (
                        <>
                          <span>
                            {formatUSD(activePricing.dailyRate)} {bf.perNight}
                          </span>
                          <strong>{formatUSD(activePricing.totalPrice)}</strong>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
