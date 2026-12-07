'use client'

import React, { useEffect, useRef } from 'react'
import { useLanguage } from '@/context/language-context'
import { BookingConfirmation } from './BookingConfirmation'
import { BookingStepOne } from './BookingStepOne'
import { BookingStepTwo } from './BookingStepTwo'
import {
  AvailabilityOption,
  AvailabilityResponse,
  AvailabilityUnit,
  BookingCreateResponse,
  BookingGuestFormState,
  BookingPanelStep,
} from './types'

interface BookingResultsPanelProps {
  step: BookingPanelStep
  availability: AvailabilityResponse | null
  selectedOption: AvailabilityOption | null
  selectedUnit?: AvailabilityUnit
  promoCode: string
  guestForm: BookingGuestFormState
  confirmation: BookingCreateResponse | null
  onGuestFormChange: (next: BookingGuestFormState) => void
  onSelectOption: (
    option: AvailabilityOption,
    unit?: AvailabilityUnit
  ) => void
  onBackToVillas: () => void
  onChangeSearch: () => void
  onSuccess: (res: BookingCreateResponse) => void
  onNewSearch: () => void
  onClose: () => void
}

export function BookingResultsPanel({
  step,
  availability,
  selectedOption,
  selectedUnit,
  promoCode,
  guestForm,
  confirmation,
  onGuestFormChange,
  onSelectOption,
  onBackToVillas,
  onChangeSearch,
  onSuccess,
  onNewSearch,
  onClose,
}: BookingResultsPanelProps) {
  const { t } = useLanguage()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (step === 'closed') return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [step, onClose])

  useEffect(() => {
    if (step !== 'closed' && panelRef.current) {
      panelRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  }, [step])

  if (step === 'closed') {
    return null
  }

  if (step === 'loading') {
    return (
      <div
        ref={panelRef}
        className="bk-res"
        role="region"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="py-10 px-4 flex flex-col items-center justify-center gap-5 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/properties/00_LOGOS_Y_MARCA_4_ELEMENTS/logo_black.svg"
            alt="4 Elements Contadora"
            className="h-24 sm:h-28 w-auto object-contain"
          />
          <div className="flex items-center gap-2.5 text-[#1d3a32]">
            <span
              className="w-4 h-4 border-2 border-[#1d3a32] border-t-transparent rounded-full animate-spin inline-block"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
              {t.bookingFlow.searchingAvailability}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (!availability) {
    return null
  }

  return (
    <div
      ref={panelRef}
      className="bk-res"
      role="region"
      aria-live="polite"
    >
      {step === 'step1' && (
        <BookingStepOne
          availability={availability}
          onSelectOption={onSelectOption}
          onChangeSearch={onChangeSearch}
          onClose={onClose}
        />
      )}

      {step === 'step2' && selectedOption && (
        <BookingStepTwo
          checkIn={availability.checkIn}
          checkOut={availability.checkOut}
          guests={availability.guests}
          promoCode={promoCode}
          selectedOption={selectedOption}
          selectedUnit={selectedUnit}
          form={guestForm}
          onFormChange={onGuestFormChange}
          onBackToVillas={onBackToVillas}
          onChangeSearch={onChangeSearch}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}

      {step === 'confirmation' && selectedOption && confirmation && (
        <BookingConfirmation
          confirmation={confirmation}
          checkIn={availability.checkIn}
          checkOut={availability.checkOut}
          guests={availability.guests}
          selectedOption={selectedOption}
          selectedUnit={selectedUnit}
          guestForm={guestForm}
          onNewSearch={onNewSearch}
          onClose={onClose}
        />
      )}
    </div>
  )
}
