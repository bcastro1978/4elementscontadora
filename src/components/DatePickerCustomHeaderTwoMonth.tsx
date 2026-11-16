'use client'

import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ReactDatePickerCustomHeaderProps } from 'react-datepicker'
import { useLanguage } from '@/context/language-context'

export function DatePickerCustomHeaderTwoMonth({
  monthDate,
  customHeaderCount,
  decreaseMonth,
  increaseMonth,
}: ReactDatePickerCustomHeaderProps) {
  const { locale } = useLanguage()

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

  return (
    <div className="relative flex items-center justify-center py-2">
      <button
        aria-label="Previous Month"
        className="react-datepicker__navigation react-datepicker__navigation--previous absolute left-1 flex h-9 w-9 items-center justify-center rounded-full text-[#1d3a32] transition-colors hover:bg-[#f3ebdd] cursor-pointer"
        style={customHeaderCount === 1 ? { visibility: 'hidden' } : {}}
        onClick={decreaseMonth}
        type="button"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <span className="react-datepicker__current-month font-serif text-lg font-normal text-[#1d3a32] capitalize">
        {formatMonth(monthDate)}
      </span>

      <button
        aria-label="Next Month"
        className="react-datepicker__navigation react-datepicker__navigation--next absolute right-1 flex h-9 w-9 items-center justify-center rounded-full text-[#1d3a32] transition-colors hover:bg-[#f3ebdd] cursor-pointer"
        style={customHeaderCount === 0 ? { visibility: 'hidden' } : {}}
        type="button"
        onClick={increaseMonth}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}
