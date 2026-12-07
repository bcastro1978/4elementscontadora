'use client'

import React from 'react'

export interface CalendarEntryMapItem {
  price: number
  unavailable: boolean
}

interface DatePickerCustomDayProps {
  dayOfMonth: number
  date?: Date
  entry?: CalendarEntryMapItem
  fallbackRate?: number
  showPrice?: boolean
}

export function DatePickerCustomDay({
  dayOfMonth,
  date,
  entry,
  fallbackRate,
  showPrice = true,
}: DatePickerCustomDayProps) {
  const isPast = date
    ? date < new Date(new Date().setHours(0, 0, 0, 0))
    : false

  const isUnavailable = entry ? entry.unavailable : false
  const displayPrice = entry?.price ?? fallbackRate

  return (
    <span
      className={`react-datepicker__day_span flex flex-col items-center justify-center leading-none ${
        isPast || isUnavailable ? 'opacity-35 line-through' : ''
      }`}
    >
      <span className="text-sm">{dayOfMonth}</span>
      {showPrice &&
        displayPrice !== undefined &&
        displayPrice > 0 &&
        !isPast &&
        !isUnavailable && (
          <span className="mt-0.5 text-[9px] font-medium text-[#3f8f8a]">
            ${Math.round(displayPrice)}
          </span>
        )}
    </span>
  )
}
