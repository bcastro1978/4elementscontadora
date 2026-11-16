'use client'

import React from 'react'

interface DatePickerCustomDayProps {
  dayOfMonth: number
  date?: Date
  price?: number
}

export function DatePickerCustomDay({
  dayOfMonth,
  date,
  price,
}: DatePickerCustomDayProps) {
  const isPast = date
    ? date < new Date(new Date().setHours(0, 0, 0, 0))
    : false

  return (
    <span
      className={`react-datepicker__day_span flex flex-col items-center justify-center leading-none ${
        isPast ? 'opacity-40' : ''
      }`}
    >
      <span className="text-sm">{dayOfMonth}</span>
      {price !== undefined && !isPast && (
        <span className="mt-0.5 text-[9px] font-medium text-[#3f8f8a]">
          ${Math.round(price)}
        </span>
      )}
    </span>
  )
}
