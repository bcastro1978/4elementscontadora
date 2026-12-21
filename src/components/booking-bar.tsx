'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import DatePicker, { registerLocale } from 'react-datepicker'
import { enUS } from 'date-fns/locale/en-US'
import { es } from 'date-fns/locale/es'
import { ptBR } from 'date-fns/locale/pt-BR'
import { useLanguage } from '@/context/language-context'
import { MASTER_PROPERTY_UID, VILLA_GROUPS } from '@/lib/constants/properties'
import {
  addDaysYYYYMMDD,
  diffNightsYYYYMMDD,
  formatDateToYYYYMMDD,
  getTodayYYYYMMDD,
  parseYYYYMMDDToLocalDate,
} from '@/lib/date-utils'
import { BookingDatePickerHeader } from './booking/BookingDatePickerHeader'
import { BookingResultsPanel } from './booking/BookingResultsPanel'
import {
  AvailabilityOption,
  AvailabilityResponse,
  AvailabilityUnit,
  BOOKING_VILLA_META,
  BookingCreateResponse,
  BookingGuestFormState,
  BookingPanelStep,
  VillaFilterKey,
} from './booking/types'
import {
  CalendarEntryMapItem,
  DatePickerCustomDay,
} from './DatePickerCustomDay'

registerLocale('en', enUS)
registerLocale('es', es)
registerLocale('pt', ptBR)

interface BkVillaOption {
  v: VillaFilterKey
  name: Record<'es' | 'en' | 'pt', string>
  capacityText: Record<'es' | 'en' | 'pt', string>
  thumb: string
  uids: string[]
  max: number
}

const CHILD_UNIT_UIDS: string[] = Array.from(
  new Set(
    VILLA_GROUPS.filter((g) => g.key !== 'compound').flatMap((g) => g.uids)
  )
)

const BK_VILLA_OPTIONS: BkVillaOption[] = [
  {
    v: 'any',
    name: {
      es: 'Cualquier villa',
      en: 'Any villa',
      pt: 'Qualquer villa',
    },
    capacityText: {
      es: 'Comparar las 7 opciones · 1–26 huéspedes',
      en: 'Compare all 7 options · 1–26 guests',
      pt: 'Comparar todas as 7 opções · 1–26 hóspedes',
    },
    thumb: BOOKING_VILLA_META.compound.image,
    uids: CHILD_UNIT_UIDS,
    max: 26,
  },
  {
    v: 'compound',
    name: {
      es: 'Complejo Entero (4 Elements)',
      en: 'Full Compound (4 Elements)',
      pt: 'Complexo Completo (4 Elements)',
    },
    capacityText: {
      es: 'Hasta 26 huéspedes · 10 hab',
      en: 'Up to 26 guests · 10 beds',
      pt: 'Até 26 hóspedes · 10 quartos',
    },
    thumb: BOOKING_VILLA_META.compound.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'compound')!.uids,
    max: 26,
  },
  {
    v: 'water',
    name: {
      es: 'Water Villa',
      en: 'Water Villa',
      pt: 'Water Villa',
    },
    capacityText: {
      es: 'Hasta 7 huéspedes · 2 hab + loft',
      en: 'Up to 7 guests · 2 beds + loft',
      pt: 'Até 7 hóspedes · 2 quartos + loft',
    },
    thumb: BOOKING_VILLA_META.water.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'water')!.uids,
    max: 7,
  },
  {
    v: 'fire',
    name: {
      es: 'Fire Villa',
      en: 'Fire Villa',
      pt: 'Fire Villa',
    },
    capacityText: {
      es: 'Hasta 7 huéspedes · 2 hab + loft',
      en: 'Up to 7 guests · 2 beds + loft',
      pt: 'Até 7 hóspedes · 2 quartos + loft',
    },
    thumb: BOOKING_VILLA_META.fire.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'fire')!.uids,
    max: 7,
  },
  {
    v: 'air_upper',
    name: {
      es: 'Air — Flat Superior',
      en: 'Air — Upper Flat',
      pt: 'Air — Flat Superior',
    },
    capacityText: {
      es: 'Hasta 3 huéspedes · 1 hab',
      en: 'Up to 3 guests · 1 bed',
      pt: 'Até 3 hóspedes · 1 quarto',
    },
    thumb: BOOKING_VILLA_META.air_upper.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'air_upper')!.uids,
    max: 3,
  },
  {
    v: 'air_lower',
    name: {
      es: 'Air — Flat Inferior',
      en: 'Air — Lower Flat',
      pt: 'Air — Flat Inferior',
    },
    capacityText: {
      es: 'Hasta 2 huéspedes · 1 hab',
      en: 'Up to 2 guests · 1 bed',
      pt: 'Até 2 hóspedes · 1 quarto',
    },
    thumb: BOOKING_VILLA_META.air_lower.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'air_lower')!.uids,
    max: 2,
  },
  {
    v: 'earth_upper',
    name: {
      es: 'Earth — Flat Superior',
      en: 'Earth — Upper Flat',
      pt: 'Earth — Flat Superior',
    },
    capacityText: {
      es: 'Hasta 3 huéspedes · 1 hab',
      en: 'Up to 3 guests · 1 bed',
      pt: 'Até 3 hóspedes · 1 quarto',
    },
    thumb: BOOKING_VILLA_META.earth_upper.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'earth_upper')!.uids,
    max: 3,
  },
  {
    v: 'earth_lower',
    name: {
      es: 'Earth — Flat Inferior',
      en: 'Earth — Lower Flat',
      pt: 'Earth — Flat Inferior',
    },
    capacityText: {
      es: 'Hasta 2 huéspedes · 1 hab',
      en: 'Up to 2 guests · 1 bed',
      pt: 'Até 2 hóspedes · 1 quarto',
    },
    thumb: BOOKING_VILLA_META.earth_lower.image,
    uids: VILLA_GROUPS.find((g) => g.key === 'earth_lower')!.uids,
    max: 2,
  },
]

const VALID_VILLA_FILTERS = new Set<string>([
  'any',
  'compound',
  'water',
  'fire',
  'air_upper',
  'air_lower',
  'earth_upper',
  'earth_lower',
])

export function BookingBar() {
  const { locale, t } = useLanguage()
  const currentLang = (locale === 'es' || locale === 'pt' ? locale : 'en') as
    | 'es'
    | 'en'
    | 'pt'

  const formRef = useRef<HTMLFormElement>(null)
  const datesBtnRef = useRef<HTMLButtonElement>(null)

  const [selectedVilla, setSelectedVilla] = useState<VillaFilterKey>('any')
  const [guests, setGuests] = useState<string>('2')
  const [promoCode, setPromoCode] = useState<string>('')

  const [startDate, setStartDate] = useState<Date | null>(() =>
    parseYYYYMMDDToLocalDate(addDaysYYYYMMDD(getTodayYYYYMMDD(), 14))
  )
  const [endDate, setEndDate] = useState<Date | null>(() =>
    parseYYYYMMDDToLocalDate(addDaysYYYYMMDD(getTodayYYYYMMDD(), 19))
  )

  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Allow #villas section CTA to pre-select a villa and focus #book
  useEffect(() => {
    const handleExternalSelect = (ev: Event) => {
      const customEv = ev as CustomEvent<{ villa?: string }>
      const nextVilla = customEv.detail?.villa
      if (nextVilla && VALID_VILLA_FILTERS.has(nextVilla)) {
        setSelectedVilla(nextVilla as VillaFilterKey)
      }
      setSearchError(null)
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }

    window.addEventListener('4el:select-villa', handleExternalSelect)
    return () =>
      window.removeEventListener('4el:select-villa', handleExternalSelect)
  }, [])

  const activeVillaObj =
    BK_VILLA_OPTIONS.find((v) => v.v === selectedVilla) || BK_VILLA_OPTIONS[0]

  // Live Calendar Preview & Capacity State
  const [calendarMap, setCalendarMap] = useState<
    Record<string, CalendarEntryMapItem>
  >({})
  const [excludeDates, setExcludeDates] = useState<Date[]>([])
  const [maxGuests, setMaxGuests] = useState<number>(activeVillaObj.max)

  useEffect(() => {
    setMaxGuests(activeVillaObj.max)
    setGuests((prev) => {
      const n = Number(prev) || 1
      return n > activeVillaObj.max ? String(activeVillaObj.max) : prev
    })
  }, [activeVillaObj])

  useEffect(() => {
    const uids = activeVillaObj.uids
    setCalendarMap({})
    setExcludeDates([])
    if (!uids.length) return
    let active = true
    const showVillaPrices = selectedVilla !== 'any'

    const limitUids =
      selectedVilla === 'any' ? [MASTER_PROPERTY_UID] : activeVillaObj.uids

    Promise.allSettled([
      ...uids.map((uid) =>
        fetch(`/api/hostfully/calendar?propertyUid=${encodeURIComponent(uid)}`).then(
          (r) => (r.ok ? r.json() : null)
        )
      ),
      ...(selectedVilla === 'any'
        ? limitUids.map((uid) =>
            fetch(`/api/hostfully/calendar?propertyUid=${encodeURIComponent(uid)}`).then(
              (r) => (r.ok ? r.json() : null)
            )
          )
        : []),
    ])
      .then((results) => {
        if (!active) return

        const calendarResults = results.slice(0, uids.length)
        const limitResults =
          selectedVilla === 'any' ? results.slice(uids.length) : calendarResults

        const liveLimits = limitResults
          .filter(
            (r): r is PromiseFulfilledResult<{ maxGuests?: number | null }> =>
              r.status === 'fulfilled' && Boolean(r.value)
          )
          .map((r) => Number(r.value.maxGuests))
          .filter((n) => Number.isFinite(n) && n > 0)

        if (liveLimits.length > 0) {
          const resolvedMax = Math.max(...liveLimits)
          setMaxGuests(resolvedMax)
          setGuests((prev) => {
            const n = Number(prev) || 1
            return n > resolvedMax ? String(resolvedMax) : prev
          })
        }

        const datasets = calendarResults
          .filter(
            (r): r is PromiseFulfilledResult<{
              entries?: Array<{
                date: string
                pricing?: { value?: number }
                availability?: { unavailable?: boolean }
              }>
            }> => r.status === 'fulfilled' && Boolean(r.value)
          )
          .map((r) => r.value)

        if (datasets.length === 0) {
          setCalendarMap({})
          setExcludeDates([])
          return
        }

        // Union-free logic across UIDs in group (single UID behaves identically)
        const byDate: Record<
          string,
          { freeCount: number; totalCount: number; minPrice: number }
        > = {}

        for (const ds of datasets) {
          if (!Array.isArray(ds.entries)) continue
          for (const e of ds.entries) {
            if (!e?.date) continue
            const unavail = Boolean(e.availability?.unavailable)
            const price = showVillaPrices ? Number(e.pricing?.value) || 0 : 0
            if (!byDate[e.date]) {
              byDate[e.date] = {
                freeCount: 0,
                totalCount: 0,
                minPrice: !unavail ? price : 0,
              }
            }
            byDate[e.date].totalCount += 1
            if (!unavail) {
              byDate[e.date].freeCount += 1
              if (
                showVillaPrices &&
                price > 0 &&
                (byDate[e.date].minPrice === 0 || price < byDate[e.date].minPrice)
              ) {
                byDate[e.date].minPrice = price
              }
            }
          }
        }

        const map: Record<string, CalendarEntryMapItem> = {}
        const blocked: Date[] = []

        for (const [dateStr, info] of Object.entries(byDate)) {
          const isBlocked = info.totalCount > 0 && info.freeCount === 0
          if (isBlocked) {
            map[dateStr] = {
              price: 0,
              unavailable: true,
            }
            blocked.push(parseYYYYMMDDToLocalDate(dateStr))
          } else if (showVillaPrices && info.minPrice > 0) {
            map[dateStr] = {
              price: info.minPrice,
              unavailable: false,
            }
          }
        }

        setCalendarMap(map)
        setExcludeDates(blocked)
      })
      .catch(() => {
        if (!active) return
        setCalendarMap({})
        setExcludeDates([])
      })

    return () => {
      active = false
    }
  }, [activeVillaObj, selectedVilla])

  // Inline Booking Flow State
  const [isChecking, setIsChecking] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [panelStep, setPanelStep] = useState<BookingPanelStep>('closed')
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(
    null
  )
  const [selectedOption, setSelectedOption] =
    useState<AvailabilityOption | null>(null)
  const [selectedUnit, setSelectedUnit] = useState<AvailabilityUnit | undefined>(
    undefined
  )
  const [confirmation, setConfirmation] =
    useState<BookingCreateResponse | null>(null)
  const [guestForm, setGuestForm] = useState<BookingGuestFormState>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    arrivingBy: 'not_sure',
    specialRequests: '',
  })

  // Calculate nights using timezone-safe YYYY-MM-DD math
  const checkInStr = startDate ? formatDateToYYYYMMDD(startDate) : ''
  const checkOutStr = endDate ? formatDateToYYYYMMDD(endDate) : ''
  const nights =
    checkInStr && checkOutStr
      ? Math.max(0, diffNightsYYYYMMDD(checkInStr, checkOutStr))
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
    const key = date ? formatDateToYYYYMMDD(date) : ''
    const entry = key ? calendarMap[key] : undefined
    const showPrice = selectedVilla !== 'any'
    return (
      <DatePickerCustomDay
        dayOfMonth={day}
        date={date}
        entry={entry}
        showPrice={showPrice}
      />
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isChecking) return

    setSearchError(null)

    if (!startDate || !endDate || nights <= 0) {
      setSearchError(t.bookingBar.errSelectDates)
      return
    }

    setIsChecking(true)
    setPanelStep('loading')
    try {
      const trimmedPromo = promoCode.trim()
      const res = await fetch('/api/hostfully/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkIn: checkInStr,
          checkOut: checkOutStr,
          guests: Number(guests) || 2,
          villaFilter: selectedVilla,
          ...(trimmedPromo ? { promoCode: trimmedPromo } : {}),
        }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data || !Array.isArray(data.options)) {
        setPanelStep('closed')
        setSearchError(
          locale === 'es' && typeof data?.error === 'string'
            ? data.error
            : t.bookingBar.errAvailability
        )
        return
      }

      setAvailability(data as AvailabilityResponse)
      setSelectedOption(null)
      setSelectedUnit(undefined)
      setConfirmation(null)
      setPanelStep('step1')
    } catch {
      setPanelStep('closed')
      setSearchError(t.bookingBar.errAvailability)
    } finally {
      setIsChecking(false)
    }
  }

  const handleSelectOption = useCallback(
    (option: AvailabilityOption, unit?: AvailabilityUnit) => {
      setSelectedOption(option)
      setSelectedUnit(unit)
      setPanelStep('step2')
    },
    []
  )

  const handleBackToVillas = useCallback(() => {
    setPanelStep('step1')
  }, [])

  const handleChangeSearch = useCallback(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    datesBtnRef.current?.focus({ preventScroll: true })
  }, [])

  const handleClosePanel = useCallback(() => {
    setPanelStep('closed')
    setSelectedOption(null)
    setSelectedUnit(undefined)
    setConfirmation(null)
  }, [])

  const handleNewSearch = useCallback(() => {
    handleClosePanel()
    handleChangeSearch()
  }, [handleClosePanel, handleChangeSearch])

  const handleBookingSuccess = useCallback((res: BookingCreateResponse) => {
    setConfirmation(res)
    setPanelStep('confirmation')
  }, [])

  return (
    <>
      <form
        ref={formRef}
        className="bk"
        id="bk"
        onSubmit={handleSubmit}
        noValidate
        aria-label={t.bookingBar.ctaCheck}
      >
        {/* Col 1: Stay dates */}
        <Popover className="relative min-w-0 bk-dates-col">
          {({ open, close }) => {
            const handleDateChange = (dates: [Date | null, Date | null]) => {
              const [start, end] = dates
              setSearchError(null)

              if (start && end) {
                const sTime = new Date(
                  start.getFullYear(),
                  start.getMonth(),
                  start.getDate()
                ).getTime()
                const eTime = new Date(
                  end.getFullYear(),
                  end.getMonth(),
                  end.getDate()
                ).getTime()

                const hasBlockedInRange = excludeDates.some((b) => {
                  const bTime = new Date(
                    b.getFullYear(),
                    b.getMonth(),
                    b.getDate()
                  ).getTime()
                  return bTime > sTime && bTime < eTime
                })

                if (hasBlockedInRange) {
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
                  ref={datesBtnRef}
                  type="button"
                  className="bk-f bk-dates w-full text-left cursor-pointer outline-none transition-all"
                  style={{
                    backgroundColor: open
                      ? 'var(--bk-field-f)'
                      : 'var(--bk-field)',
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
                        {nights > 0
                          ? `${nights} ${t.bookingBar.nightsLabel}`
                          : t.bookingBar.selectDatesLabel}
                      </b>
                    </label>
                    <div className="bk-row font-medium text-[0.98rem] text-[#1a2421]">
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        {formatDisplay(startDate, t.bookingBar.checkIn)}
                        <span className="text-xs opacity-50" aria-hidden="true">
                          📅
                        </span>
                      </span>
                      <span className="ar">→</span>
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        {formatDisplay(endDate, t.bookingBar.checkOut)}
                        <span className="text-xs opacity-50" aria-hidden="true">
                          📅
                        </span>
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
                      monthsShown={isMobile ? 1 : 2}
                      locale={
                        locale === 'pt' ? 'pt' : locale === 'es' ? 'es' : 'en'
                      }
                      showPopperArrow={false}
                      formatWeekDay={(nameOfDay) => nameOfDay.slice(0, 2)}
                      inline
                      renderCustomHeader={(p) => (
                        <BookingDatePickerHeader
                          {...p}
                          monthsShown={isMobile ? 1 : 2}
                        />
                      )}
                      renderDayContents={renderDay}
                    />
                  </div>
                </PopoverPanel>
              </>
            )
          }}
        </Popover>

        {/* Col 2: Villa selector */}
        <Popover className="relative min-w-0 bk-villa-col">
          {({ open, close }) => (
            <>
              <PopoverButton
                type="button"
                className="bk-f bk-villa w-full text-left cursor-pointer outline-none transition-all"
                style={{
                  backgroundColor: open
                    ? 'var(--bk-field-f)'
                    : 'var(--bk-field)',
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
                      <span className="truncate">
                        {activeVillaObj.name[currentLang]}
                      </span>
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
                  {BK_VILLA_OPTIONS.map((v) => {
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
                          <span className="text-[#c26a45] text-sm font-bold">
                            ✓
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </PopoverPanel>
            </>
          )}
        </Popover>

        {/* Col 3: Guests selector (bounded by selected villa / 4 Elements total capacity) */}
        <Popover className="relative min-w-0 bk-guests-col">
          {({ open, close }) => (
            <>
              <PopoverButton
                type="button"
                className="bk-f bk-guests w-full text-left cursor-pointer outline-none transition-all"
                style={{
                  backgroundColor: open
                    ? 'var(--bk-field-f)'
                    : 'var(--bk-field)',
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
                    {t.bookingBar.guests} ·{' '}
                    {t.bookingBar.maxGuestsLabel.replace('26', String(maxGuests))}
                  </label>
                  <div className="bk-row font-medium text-[0.98rem] text-[#1a2421] flex items-center justify-between w-full">
                    <span>
                      {guests}{' '}
                      {Number(guests) === 1
                        ? t.bookingBar.guestSingular
                        : t.bookingBar.guestPlural}
                    </span>
                    <span className="text-[11px] opacity-60 ml-1">▼</span>
                  </div>
                </div>
              </PopoverButton>

              <PopoverPanel
                transition
                className={`absolute top-full right-0 z-[100] mt-3 w-full max-h-[360px] overflow-y-auto rounded-2xl border border-[#e8dcc7] bg-white p-2 shadow-[0_20px_50px_-15px_rgba(29,58,50,0.35)] transition duration-150 data-closed:translate-y-2 data-closed:opacity-0 ${
                  maxGuests > 12 ? 'min-w-[300px]' : 'min-w-[240px]'
                }`}
              >
                <div
                  className={`grid gap-1.5 p-1 ${
                    maxGuests > 12 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => {
                    const isSelected = String(n) === guests
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setGuests(String(n))
                          close()
                        }}
                        className={`flex items-center justify-center py-2 px-2.5 rounded-xl text-center text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-xs'
                            : 'bg-[#fbf7f0] hover:bg-[#f3ebdd] text-[#1a2421]'
                        }`}
                      >
                        {n}{' '}
                        {n === 1
                          ? t.bookingBar.guestSingular
                          : t.bookingBar.guestPlural}
                      </button>
                    )
                  })}
                </div>
              </PopoverPanel>
            </>
          )}
        </Popover>

        {/* Col 4: Check Availability CTA */}
        <button
          className={`bk-btn cursor-pointer ${isChecking ? 'busy' : ''}`}
          type="submit"
          disabled={isChecking}
        >
          {t.bookingBar.ctaCheck} <span className="ar">→</span>
        </button>

        {/* Inline Error Message */}
        <p className="bk-msg" role="alert">
          {searchError || ''}
        </p>
      </form>

      {/* Inline Step 1 / Step 2 / Confirmation Results Panel */}
      <BookingResultsPanel
        step={panelStep}
        availability={availability}
        selectedOption={selectedOption}
        selectedUnit={selectedUnit}
        promoCode={promoCode}
        guestForm={guestForm}
        confirmation={confirmation}
        onGuestFormChange={setGuestForm}
        onSelectOption={handleSelectOption}
        onBackToVillas={handleBackToVillas}
        onChangeSearch={handleChangeSearch}
        onSuccess={handleBookingSuccess}
        onNewSearch={handleNewSearch}
        onClose={handleClosePanel}
      />
    </>
  )
}
