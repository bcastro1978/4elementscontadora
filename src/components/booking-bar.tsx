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

const BK_VILLAS = [
  { v: 'any', t: 'Any villa', max: 24, uid: '63aeba5c-3c83-4a87-8a95-841cd49ce714' },
  { v: 'water', t: 'Water Villa', max: 7, uid: 'cf77d3b1-cb29-44f3-a917-6ece6c0df17b' },
  { v: 'fire', t: 'Fire Villa', max: 7, uid: '53f369c9-1cfe-4a7f-bc7c-2096620d015f' },
  { v: 'air', t: 'Air Villa', max: 5, uid: 'c078846a-eef9-49a4-b560-0f9c8a6ea8d3' },
  { v: 'earth', t: 'Earth Villa', max: 5, uid: '1d952167-8801-4f7c-b526-94a5d51b5269' },
  { v: 'compound', t: 'Entire resort', max: 26, uid: '63aeba5c-3c83-4a87-8a95-841cd49ce714' },
]

export function BookingBar() {
  const { locale } = useLanguage()

  // Selected Villa & Guests
  const [selectedVilla, setSelectedVilla] = useState('any')
  const [guests, setGuests] = useState('2')

  // Find active villa item
  const activeVillaObj = BK_VILLAS.find((v) => v.v === selectedVilla) || BK_VILLAS[0]
  const maxGuests = activeVillaObj.max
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

  // PMS Hostfully Calendar State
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
      alert('Please select your stay dates.')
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

  return (
    <>
      <form
        className="bk"
        id="bk"
        onSubmit={handleSubmit}
        noValidate
        aria-label="Check availability"
      >
        {/* Field 1: Stay dates with PMS Synchronized Popover */}
        <Popover className="relative min-w-0">
          {({ open, close }) => {
            const handleDateChange = (dates: [Date | null, Date | null]) => {
              const [start, end] = dates
              setStartDate(start)
              setEndDate(end)
              if (start && end) {
                close()
              }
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
                      STAY DATES · CONTADORA ·{' '}
                      <b id="bk-n">
                        {nights > 0 ? `${nights} NIGHTS` : 'SELECT DATES'}
                      </b>
                    </label>
                    <div className="bk-row font-medium text-[0.98rem] text-[#1a2421]">
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        {formatDisplay(startDate, 'CHECK-IN')}
                        <span className="text-xs opacity-50">📅</span>
                      </span>
                      <span className="ar">→</span>
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        {formatDisplay(endDate, 'CHECK-OUT')}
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
                    <div className="mb-3 flex items-center justify-between border-b border-[#e8dcc7]/60 pb-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#c26a45]">
                          PMS Live Calendar ({activeVillaObj.t})
                        </span>
                        <p className="text-xs text-[#5d6b66]">
                          Rates &amp; availability synchronized with Hostfully
                        </p>
                      </div>
                      {startDate && (
                        <button
                          type="button"
                          onClick={() => {
                            setStartDate(null)
                            setEndDate(null)
                          }}
                          className="rounded-full bg-[#f3ebdd] px-3 py-1 text-xs font-semibold text-[#1d3a32] hover:bg-[#c26a45] hover:text-white transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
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

        {/* Field 2: Villa & guests */}
        <div className="bk-f">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 18V7M21 18v-5a3 3 0 0 0-3-3h-7v6M3 15h18M7 12.5a1.5 1.5 0 1 0 0-.01" />
          </svg>
          <div>
            <label className="bk-lb" htmlFor="bk-villa">
              VILLA &amp; GUESTS
            </label>
            <div className="bk-row">
              <select
                id="bk-villa"
                value={selectedVilla}
                onChange={(e) => setSelectedVilla(e.target.value)}
              >
                {BK_VILLAS.map((v) => (
                  <option key={v.v} value={v.v}>
                    {v.t}
                  </option>
                ))}
              </select>
              <span className="bk-sep">·</span>
              <select
                id="bk-guests"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                aria-label="Guests"
                style={{ width: 'auto', flex: 'none' }}
              >
                {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'guest' : 'guests'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Field 3: Action Button */}
        <button className="bk-btn" type="submit" disabled={loadingQuote}>
          {loadingQuote ? (
            'CHECKING...'
          ) : (
            <>
              CHECK AVAILABILITY <span className="ar">→</span>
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
            OFFICIAL DIRECT BOOKING
          </li>
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 17c2 1.6 4 1.6 6 0 2 1.6 4 1.6 6 0 2 1.6 4 1.6 6 0M5 14l1.5-5h11L19 14M12 9V4l4 3" />
            </svg>
            FERRY, FLIGHT &amp; HELICOPTER ARRANGED BY OUR CONCIERGE
          </li>
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 8V6M10 6h4M3 20h18" />
            </svg>
            24-HOUR BUTLER ASSISTANCE IN EVERY VILLA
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
