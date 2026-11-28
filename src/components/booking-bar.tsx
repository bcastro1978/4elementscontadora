'use client'

import React, { useState, useEffect } from 'react'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import DatePicker, { registerLocale } from 'react-datepicker'
import { enUS } from 'date-fns/locale/en-US'
import { es } from 'date-fns/locale/es'
import { ptBR } from 'date-fns/locale/pt-BR'
import { useLanguage } from '@/context/language-context'
import { QuoteModal } from './QuoteModal'
import { PricingBreakdown } from '@/lib/hostfully/pricing-service'
import { DatePickerCustomHeaderTwoMonth } from './DatePickerCustomHeaderTwoMonth'
import {
  DatePickerCustomDay,
  CalendarEntryMapItem,
} from './DatePickerCustomDay'

registerLocale('en', enUS)
registerLocale('es', es)
registerLocale('pt', ptBR)

interface BkVillaItem {
  v: string
  name: Record<'es' | 'en' | 'pt', string>
  capacityText: Record<'es' | 'en' | 'pt', string>
  thumb: string
  uid: string
  max: number
}

const BK_VILLAS: BkVillaItem[] = [
  {
    v: 'compound',
    name: {
      es: 'Complejo Entero (4 Elements)',
      en: 'Full Compound (4 Elements)',
      pt: 'Complexo Completo (4 Elements)',
    },
    capacityText: {
      es: 'Hasta 26 huéspedes · 12 hab',
      en: 'Up to 26 guests · 12 beds',
      pt: 'Até 26 hóspedes · 12 quartos',
    },
    thumb: '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/01_resort3-1280x863.jpg',
    uid: '63aeba5c-3c83-4a87-8a95-841cd49ce714',
    max: 26,
  },
  {
    v: 'water',
    name: {
      es: 'WATER - Villa',
      en: 'WATER - Villa',
      pt: 'WATER - Villa',
    },
    capacityText: {
      es: 'Hasta 7 huéspedes · 2 hab + loft',
      en: 'Up to 7 guests · 2 beds + loft',
      pt: 'Até 7 hóspedes · 2 quartos + loft',
    },
    thumb: '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
    uid: 'cf77d3b1-cb29-44f3-a917-6ece6c0df17b',
    max: 7,
  },
  {
    v: 'fire',
    name: {
      es: 'FIRE - Villa',
      en: 'FIRE - Villa',
      pt: 'FIRE - Villa',
    },
    capacityText: {
      es: 'Hasta 7 huéspedes · 2 hab + loft',
      en: 'Up to 7 guests · 2 beds + loft',
      pt: 'Até 7 hóspedes · 2 quartos + loft',
    },
    thumb: '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
    uid: '53f369c9-1cfe-4a7f-bc7c-2096620d015f',
    max: 7,
  },
  {
    v: 'air',
    name: {
      es: 'AIR - Suite / Flat',
      en: 'AIR - Suite / Flat',
      pt: 'AIR - Suite / Flat',
    },
    capacityText: {
      es: 'Hasta 4 huéspedes · 2 suites',
      en: 'Up to 4 guests · 2 suites',
      pt: 'Até 4 hóspedes · 2 suítes',
    },
    thumb: '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
    uid: 'c078846a-eef9-49a4-b560-0f9c8a6ea8d3',
    max: 4,
  },
  {
    v: 'earth',
    name: {
      es: 'EARTH - Suite / Flat',
      en: 'EARTH - Suite / Flat',
      pt: 'EARTH - Suite / Flat',
    },
    capacityText: {
      es: 'Hasta 4 huéspedes · 2 suites',
      en: 'Up to 4 guests · 2 suites',
      pt: 'Até 4 hóspedes · 2 suítes',
    },
    thumb: '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
    uid: '1d952167-8801-4f7c-b526-94a5d51b5269',
    max: 4,
  },
]

export function BookingBar() {
  const { locale, t } = useLanguage()

  // Selected Villa & Guests (Default to compound, 2 guests)
  const [selectedVilla, setSelectedVilla] = useState('compound')
  const [guests, setGuests] = useState('2')

  // Find active villa item
  const activeVillaObj =
    BK_VILLAS.find((v) => v.v === selectedVilla) || BK_VILLAS[0]
  const currentPropertyUid = activeVillaObj.uid

  // Pre-selected +14 days to +19 days (5 nights)
  const addDays = (d: Date, n: number) => {
    const x = new Date(d)
    x.setDate(x.getDate() + n)
    return x
  }

  const [startDate, setStartDate] = useState<Date | null>(() => {
    const t = new Date()
    t.setHours(12, 0, 0, 0)
    return addDays(t, 14)
  })

  const [endDate, setEndDate] = useState<Date | null>(() => {
    const t = new Date()
    t.setHours(12, 0, 0, 0)
    return addDays(t, 19)
  })

  // Live Calendar State
  const [calendarMap, setCalendarMap] = useState<Record<string, CalendarEntryMapItem>>({})
  const [fallbackRate, setFallbackRate] = useState<number | undefined>(undefined)
  const [excludeDates, setExcludeDates] = useState<Date[]>([])

  useEffect(() => {
    if (!currentPropertyUid) return
    let active = true

    fetch(`/api/hostfully/calendar?propertyUid=${encodeURIComponent(currentPropertyUid)}`)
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
        // Fallback gracefully
      })

    return () => {
      active = false
    }
  }, [currentPropertyUid])

  // Calculate nights
  const nights =
    startDate && endDate
      ? Math.max(0, Math.round((endDate.getTime() - startDate.getTime()) / 864e5))
      : 0

  // Format date display: MM / DD / YYYY
  const formatDisplay = (d: Date | null, placeholder: string) => {
    if (!d) return placeholder
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const y = d.getFullYear()
    return `${m} / ${day} / ${y}`
  }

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

  // Quote modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [loadingQuote, setLoadingQuote] = useState(false)
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!startDate || !endDate || nights <= 0) {
      alert(locale === 'es' ? 'Por favor selecciona tus fechas de estadía.' : locale === 'pt' ? 'Por favor selecione as datas da sua estadia.' : 'Please select your stay dates.')
      return
    }

    setModalOpen(true)
    setLoadingQuote(true)
    setPricing(null)

    const isoDate = (d: Date) => d.toISOString().split('T')[0]

    try {
      const res = await fetch('/api/hostfully/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid: activeVillaObj.uid,
          checkIn: isoDate(startDate),
          checkOut: isoDate(endDate),
          guests: Number(guests),
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setPricing(data)
      }
    } catch {
      // Handled in QuoteModal
    } finally {
      setLoadingQuote(false)
    }
  }

  const currentLang = (locale === 'es' || locale === 'pt' ? locale : 'en') as 'es' | 'en' | 'pt'

  return (
    <>
      <form
        className="bk"
        id="bk"
        onSubmit={handleSubmit}
        noValidate
        aria-label="Check availability"
      >
        {/* Field 1: Stay dates with Popover (Clean: Header removed as requested) */}
        <Popover className="relative min-w-0">
          {({ open, close }) => {
            const handleDateChange = (dates: [Date | null, Date | null]) => {
              const [start, end] = dates

              if (start && end) {
                // Check if any date strictly between start and end is blocked
                const sTime = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime()
                const eTime = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime()

                const hasBlockedInRange = excludeDates.some((b) => {
                  const bTime = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()
                  return bTime > sTime && bTime < eTime
                })

                if (hasBlockedInRange) {
                  // Cannot bridge across blocked dates: reset start to newly clicked date
                  setStartDate(end)
                  setEndDate(null)
                  return
                }

                setStartDate(start)
                setEndDate(end)
                close()
                return
              }

              setStartDate(start)
              setEndDate(end)
            }

            return (
              <>
                <PopoverButton
                  type="button"
                  className="bk-f bk-dates w-full text-left cursor-pointer outline-none transition-all"
                  style={{
                    backgroundColor: open ? 'var(--bk-field-f)' : 'var(--bk-field)',
                    borderColor: open ? 'var(--bk-acc)' : 'transparent',
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                  <div className="min-w-0 flex-1">
                    <label className="bk-lb pointer-events-none" htmlFor="bk-in">
                      {t.bookingBar.stayDatesTitle} · CONTADORA ·{' '}
                      <b id="bk-n">
                        {nights > 0 ? `${nights} ${t.bookingBar.nightsLabel}` : t.bookingBar.selectDatesLabel}
                      </b>
                    </label>
                    <div className="bk-row font-medium text-[0.98rem] text-[#1a2421]">
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        {formatDisplay(startDate, t.bookingBar.checkIn)}
                        <span className="text-xs opacity-50">📅</span>
                      </span>
                      <span className="ar">→</span>
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        {formatDisplay(endDate, t.bookingBar.checkOut)}
                        <span className="text-xs opacity-50">📅</span>
                      </span>
                    </div>
                  </div>
                </PopoverButton>

                <PopoverPanel
                  transition
                  className="absolute top-full left-0 z-[100] mt-3 w-[calc(100vw-2rem)] max-w-[340px] transition duration-200 data-closed:translate-y-2 data-closed:opacity-0 md:max-w-[700px]"
                >
                  <div className="overflow-hidden rounded-3xl border border-[#e8dcc7] bg-white p-5 shadow-[0_30px_70px_-20px_rgba(29,58,50,0.45)] md:p-8">
                    <DatePicker
                      selected={startDate}
                      onChange={handleDateChange}
                      startDate={startDate}
                      endDate={endDate}
                      minDate={new Date()}
                      excludeDates={excludeDates}
                      selectsRange
                      monthsShown={2}
                      locale={locale === 'pt' ? 'pt' : locale === 'es' ? 'es' : 'en'}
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

        {/* Field 2: Custom Villa Dropdown with Circular Thumbnails */}
        <Popover className="relative min-w-0">
          {({ open, close }) => (
            <>
              <PopoverButton
                type="button"
                className="bk-f bk-villa w-full text-left cursor-pointer outline-none transition-all"
                style={{
                  backgroundColor: open ? 'var(--bk-field-f)' : 'var(--bk-field)',
                  borderColor: open ? 'var(--bk-acc)' : 'transparent',
                }}
              >
                <div className="min-w-0 flex-1">
                  <label className="bk-lb pointer-events-none">
                    {t.bookingBar.villaLabel} · 4 ELEMENTS
                  </label>
                  <div className="bk-row font-medium text-[0.98rem] text-[#1a2421] flex items-center justify-between w-full">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeVillaObj.thumb}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover border border-[#c26a45]/40 shadow-xs flex-shrink-0"
                      />
                      <span className="truncate">{activeVillaObj.name[currentLang]}</span>
                    </div>
                    <span className="text-[11px] opacity-60 ml-1">▼</span>
                  </div>
                </div>
              </PopoverButton>

              <PopoverPanel
                transition
                className="absolute top-full left-0 z-[100] mt-3 w-full min-w-[280px] overflow-hidden rounded-2xl border border-[#e8dcc7] bg-white p-2 shadow-[0_20px_50px_-15px_rgba(29,58,50,0.35)] transition duration-150 data-closed:translate-y-2 data-closed:opacity-0"
              >
                <div className="flex flex-col gap-1">
                  {BK_VILLAS.map((v) => {
                    const isSelected = v.v === selectedVilla
                    return (
                      <button
                        key={v.v}
                        type="button"
                        onClick={() => {
                          setSelectedVilla(v.v)
                          close()
                        }}
                        className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#f3ebdd] text-[#1d3a32] shadow-xs'
                            : 'hover:bg-[#fbf7f0] text-[#1a2421]'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={v.thumb}
                          alt=""
                          className={`w-9 h-9 rounded-full object-cover border shrink-0 ${
                            isSelected ? 'border-[#c26a45]' : 'border-[#e8dcc7]'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-[0.94rem] leading-tight text-[#1a2421]">
                            {v.name[currentLang]}
                          </div>
                          <div className="text-[11px] text-[#5d6b66] mt-0.5">
                            {v.capacityText[currentLang]}
                          </div>
                        </div>
                        {isSelected && (
                          <span className="text-[#c26a45] text-sm font-bold">✓</span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </PopoverPanel>
            </>
          )}
        </Popover>

        {/* Field 3: Custom Guests Dropdown (1 to 8 guests) matching calendar style */}
        <Popover className="relative min-w-0">
          {({ open, close }) => (
            <>
              <PopoverButton
                type="button"
                className="bk-f bk-guests w-full text-left cursor-pointer outline-none transition-all"
                style={{
                  backgroundColor: open ? 'var(--bk-field-f)' : 'var(--bk-field)',
                  borderColor: open ? 'var(--bk-acc)' : 'transparent',
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <div className="min-w-0 flex-1">
                  <label className="bk-lb pointer-events-none">
                    {t.bookingBar.guests} · {t.bookingBar.maxGuestsLabel}
                  </label>
                  <div className="bk-row font-medium text-[0.98rem] text-[#1a2421] flex items-center justify-between w-full">
                    <span>
                      {guests} {Number(guests) === 1 ? t.bookingBar.guestSingular : t.bookingBar.guestPlural}
                    </span>
                    <span className="text-[11px] opacity-60 ml-1">▼</span>
                  </div>
                </div>
              </PopoverButton>

              <PopoverPanel
                transition
                className="absolute top-full left-0 z-[100] mt-3 w-full min-w-[200px] overflow-hidden rounded-2xl border border-[#e8dcc7] bg-white p-2 shadow-[0_20px_50px_-15px_rgba(29,58,50,0.35)] transition duration-150 data-closed:translate-y-2 data-closed:opacity-0"
              >
                <div className="grid grid-cols-2 gap-1.5 p-1">
                  {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => {
                    const isSelected = String(n) === guests
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setGuests(String(n))
                          close()
                        }}
                        className={`flex items-center justify-center py-2.5 px-3 rounded-xl text-center text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-xs'
                            : 'bg-[#fbf7f0] hover:bg-[#f3ebdd] text-[#1a2421]'
                        }`}
                      >
                        {n} {n === 1 ? t.bookingBar.guestSingular : t.bookingBar.guestPlural}
                      </button>
                    )
                  })}
                </div>
              </PopoverPanel>
            </>
          )}
        </Popover>

        {/* Field 4: Action Button */}
        <button className="bk-btn" type="submit" disabled={loadingQuote}>
          {loadingQuote ? (
            '...'
          ) : (
            <>
              {t.bookingBar.ctaCheck} <span className="ar">→</span>
            </>
          )}
        </button>

        {/* Trust Badges */}
        <ul className="bk-trust">
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M8 12.5l2.6 2.5L16 9.5" />
            </svg>
            {t.bookingBar.trust1}
          </li>
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 17c2 1.6 4 1.6 6 0 2 1.6 4 1.6 6 0M5 14l1.5-5h11L19 14M12 9V4l4 3" />
            </svg>
            {t.bookingBar.trust2}
          </li>
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 8V6M10 6h4M3 20h18" />
            </svg>
            {t.bookingBar.trust3}
          </li>
        </ul>
      </form>

      <QuoteModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        pricing={pricing}
        loading={loadingQuote}
      />
    </>
  )
}
