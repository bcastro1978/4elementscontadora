'use client'

import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ReactDatePickerCustomHeaderProps } from 'react-datepicker'
import { useLanguage } from '@/context/language-context'

interface BookingDatePickerHeaderProps extends ReactDatePickerCustomHeaderProps {
  monthsShown?: number
}

export function BookingDatePickerHeader({
  monthDate,
  customHeaderCount,
  decreaseMonth,
  increaseMonth,
  monthsShown = 2,
}: BookingDatePickerHeaderProps) {
  const { locale, t } = useLanguage()

  const localeMap = {
    es: 'es-ES',
    en: 'en-US',
    pt: 'pt-BR',
  }

  const formatMonth = (date: Date) => {
    return date.toLocaleString(localeMap[locale], {
      month: 'long',
      year: 'numeric',
    })
  }

  const showPrev = monthsShown === 1 || customHeaderCount === 0
  const showNext = monthsShown === 1 || customHeaderCount === 1

  return (
    <div className="relative flex items-center justify-center py-2">
      <button
        aria-label={t.bookingBar.prevMonthAria}
        className="react-datepicker__navigation react-datepicker__navigation--previous absolute left-1 flex h-9 w-9 items-center justify-center rounded-full text-[#1d3a32] transition-colors hover:bg-[#f3ebdd] cursor-pointer"
        style={!showPrev ? { visibility: 'hidden' } : undefined}
        onClick={decreaseMonth}
        type="button"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <span className="react-datepicker__current-month font-serif text-lg font-normal text-[#1d3a32] capitalize">
        {formatMonth(monthDate)}
      </span>

      <button
        aria-label={t.bookingBar.nextMonthAria}
        className="react-datepicker__navigation react-datepicker__navigation--next absolute right-1 flex h-9 w-9 items-center justify-center rounded-full text-[#1d3a32] transition-colors hover:bg-[#f3ebdd] cursor-pointer"
        style={!showNext ? { visibility: 'hidden' } : undefined}
        onClick={increaseMonth}
        type="button"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}
