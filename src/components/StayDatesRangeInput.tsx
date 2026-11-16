'use client'

import React, { useEffect, useState } from 'react'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import DatePicker, { registerLocale } from 'react-datepicker'
import { es } from 'date-fns/locale/es'
import { enUS } from 'date-fns/locale/en-US'
import { ptBR } from 'date-fns/locale/pt-BR'
import { Calendar, X } from 'lucide-react'
import { useLanguage } from '@/context/language-context'
import { DatePickerCustomHeaderTwoMonth } from './DatePickerCustomHeaderTwoMonth'
import {
  DatePickerCustomDay,
  CalendarEntryMapItem,
} from './DatePickerCustomDay'

registerLocale('es', es)
registerLocale('en', enUS)
registerLocale('pt', ptBR)

interface StayDatesRangeInputProps {
  propertyUid?: string
  startDate: Date | null
  endDate: Date | null
  onChange: (dates: [Date | null, Date | null]) => void
  className?: string
  inlineCalendar?: boolean
}

export function StayDatesRangeInput({
  propertyUid,
  startDate,
  endDate,
  onChange,
  className = '',
  inlineCalendar = false,
}: StayDatesRangeInputProps) {
  const { locale, t } = useLanguage()
  const [calendarMap, setCalendarMap] = useState<
    Record<string, CalendarEntryMapItem>
  >({})
  const [fallbackRate, setFallbackRate] = useState<number | undefined>(
    undefined
  )
  const [excludeDates, setExcludeDates] = useState<Date[]>([])

  useEffect(() => {
    if (!propertyUid) return
    let active = true

    fetch(`/api/hostfully/calendar?propertyUid=${encodeURIComponent(propertyUid)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return
        if (data.defaultDailyRate) {
          setFallbackRate(data.defaultDailyRate)
        }
        if (Array.isArray(data.entries) && data.entries.length > 0) {
          const map: Record<string, CalendarEntryMapItem> = {}
          const blocked: Date[] = []
          for (const e of data.entries) {
            const unavail = Boolean(e.availability?.unavailable)
            map[e.date] = {
              price: Number(e.pricing?.value) || data.defaultDailyRate || 0,
              unavailable: unavail,
            }
            if (unavail) {
              blocked.push(new Date(`${e.date}T12:00:00`))
            }
          }
          setCalendarMap(map)
          setExcludeDates(blocked)
        } else {
          setCalendarMap({})
          setExcludeDates([])
        }
      })
      .catch(() => {
        // Silent fallback
      })

    return () => {
      active = false
    }
  }, [propertyUid])

  const localeIntl = {
    es: 'es-ES',
    en: 'en-US',
    pt: 'pt-BR',
  }[locale]

  const placeholderText = {
    es: 'Escoger fechas',
    en: 'Add dates',
    pt: 'Escolher datas',
  }[locale]

  const formatShort = (date: Date) =>
    date.toLocaleDateString(localeIntl, {
      month: 'short',
      day: '2-digit',
    })

  const renderDay = (day: number, date?: Date) => {
    const key = date ? date.toISOString().split('T')[0] : ''
    const entry = key ? calendarMap[key] : undefined
    return (
      <DatePickerCustomDay
        dayOfMonth={day}
        date={date}
        entry={entry}
        fallbackRate={fallbackRate}
      />
    )
  }

  if (inlineCalendar) {
    return (
      <div className={`w-full ${className}`}>
        <DatePicker
          selected={startDate}
          onChange={onChange}
          startDate={startDate}
          endDate={endDate}
          minDate={new Date()}
          excludeDates={excludeDates}
          selectsRange
          monthsShown={2}
          locale={locale}
          showPopperArrow={false}
          formatWeekDay={(nameOfDay) => nameOfDay.slice(0, 2)}
          inline
          renderCustomHeader={(p) => <DatePickerCustomHeaderTwoMonth {...p} />}
          renderDayContents={renderDay}
        />
      </div>
    )
  }

  return (
    <Popover className={`relative z-30 w-full ${className}`}>
      {({ open, close }) => {
        const handleDateChange = (dates: [Date | null, Date | null]) => {
          onChange(dates)
          const [start, end] = dates
          if (start && end) {
            close()
          }
        }

        return (
          <>
            <PopoverButton
              type="button"
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all outline-none cursor-pointer ${
                open
                  ? 'bg-[#efe5d3] ring-2 ring-[#3f8f8a]'
                  : 'bg-[#f3ebdd] hover:bg-[#efe5d3]'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Calendar className="h-4 w-4 shrink-0 text-[#c26a45]" />
                <div className="truncate">
                  <span className="block truncate text-sm font-medium text-[#1d3a32]">
                    {startDate ? formatShort(startDate) : placeholderText}
                    {endDate ? ` — ${formatShort(endDate)}` : ''}
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-[#5d6b66]">
                    {t.bookingBar.checkIn} – {t.bookingBar.checkOut}
                  </span>
                </div>
              </div>

              {startDate && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation()
                    onChange([null, null])
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation()
                      onChange([null, null])
                    }
                  }}
                  aria-label="Clear dates"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e8dcc7] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </span>
              )}
            </PopoverButton>

            <PopoverPanel
              transition
              className="absolute top-full left-1/2 z-50 mt-3 w-[calc(100vw-2rem)] max-w-[340px] -translate-x-1/2 transition duration-200 data-closed:translate-y-2 data-closed:opacity-0 md:max-w-[700px]"
            >
              <div className="overflow-hidden rounded-3xl border border-[#e8dcc7] bg-white p-6 shadow-[0_30px_70px_-20px_rgba(29,58,50,0.45)] md:p-8">
                <DatePicker
                  selected={startDate}
                  onChange={handleDateChange}
                  startDate={startDate}
                  endDate={endDate}
                  minDate={new Date()}
                  excludeDates={excludeDates}
                  selectsRange
                  monthsShown={2}
                  locale={locale}
                  showPopperArrow={false}
                  formatWeekDay={(nameOfDay) => nameOfDay.slice(0, 2)}
                  inline
                  renderCustomHeader={(p) => (
                    <DatePickerCustomHeaderTwoMonth {...p} />
                  )}
                  renderDayContents={renderDay}
                />
              </div>
            </PopoverPanel>
          </>
        )
      }}
    </Popover>
  )
}
