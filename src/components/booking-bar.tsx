'use client'

import React, { useState, useEffect } from 'react'
import { useLanguage } from '@/context/language-context'
import { QuoteModal } from './QuoteModal'
import { PricingBreakdown } from '@/lib/hostfully/pricing-service'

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

  // Default dates: +14 days to +19 days (5 nights)
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  const addDays = (d: Date, n: number) => {
    const x = new Date(d)
    x.setDate(x.getDate() + n)
    return x
  }

  const [todayStr] = useState(() => {
    const t = new Date()
    t.setHours(12, 0, 0, 0)
    return iso(t)
  })

  const [checkIn, setCheckIn] = useState(() => {
    const t = new Date()
    t.setHours(12, 0, 0, 0)
    return iso(addDays(t, 14))
  })

  const [checkOut, setCheckOut] = useState(() => {
    const t = new Date()
    t.setHours(12, 0, 0, 0)
    return iso(addDays(t, 19))
  })

  const [selectedVilla, setSelectedVilla] = useState('any')
  const [guests, setGuests] = useState('2')
  const [promoCode, setPromoCode] = useState('')
  const [nights, setNights] = useState(5)

  // Quote modal
  const [modalOpen, setModalOpen] = useState(false)
  const [loadingQuote, setLoadingQuote] = useState(false)
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null)

  // Calculate nights
  useEffect(() => {
    if (checkIn && checkOut) {
      const a = new Date(checkIn + 'T12:00')
      const b = new Date(checkOut + 'T12:00')
      const diff = Math.round((b.getTime() - a.getTime()) / 864e5)
      setNights(diff > 0 ? diff : 0)
    } else {
      setNights(0)
    }
  }, [checkIn, checkOut])

  // Adjust checkOut min date if checkIn changes
  const handleCheckInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setCheckIn(val)
    if (val) {
      const nextDay = iso(addDays(new Date(val + 'T12:00'), 1))
      if (!checkOut || checkOut <= val) {
        setCheckOut(nextDay)
      }
    }
  }

  const activeVillaObj = BK_VILLAS.find((v) => v.v === selectedVilla) || BK_VILLAS[0]
  const maxGuests = activeVillaObj.max

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!checkIn || !checkOut || nights <= 0) {
      alert(locale === 'es' ? 'Por favor selecciona tus fechas de estadía.' : 'Please select your stay dates.')
      return
    }

    setModalOpen(true)
    setLoadingQuote(true)
    setPricing(null)

    try {
      const res = await fetch('/api/hostfully/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid: activeVillaObj.uid,
          checkIn,
          checkOut,
          guests: Number(guests),
          promoCode: promoCode.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setPricing(data)
      }
    } catch {
      // Fallback handled in QuoteModal
    } finally {
      setLoadingQuote(false)
    }
  }

  return (
    <>
      <form className="bk" id="bk" onSubmit={handleSubmit} noValidate aria-label="Check availability">
        {/* Field 1: Stay dates */}
        <div className="bk-f bk-dates">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
          <div>
            <label className="bk-lb" htmlFor="bk-in">
              {locale === 'es' ? 'FECHAS · CONTADORA' : 'STAY DATES · CONTADORA'} ·{' '}
              <b id="bk-n">
                {nights > 0 ? `${nights} ${locale === 'es' ? (nights === 1 ? 'NOCHE' : 'NOCHES') : (nights === 1 ? 'NIGHT' : 'NIGHTS')}` : ''}
              </b>
            </label>
            <div className="bk-row">
              <input
                type="date"
                id="bk-in"
                value={checkIn}
                min={todayStr}
                onChange={handleCheckInChange}
                required
              />
              <span className="ar">→</span>
              <input
                type="date"
                id="bk-out"
                value={checkOut}
                min={checkIn ? iso(addDays(new Date(checkIn + 'T12:00'), 1)) : todayStr}
                onChange={(e) => setCheckOut(e.target.value)}
                aria-label="Check-out date"
                required
              />
            </div>
          </div>
        </div>

        {/* Field 2: Villa & guests */}
        <div className="bk-f">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 18V7M21 18v-5a3 3 0 0 0-3-3h-7v6M3 15h18M7 12.5a1.5 1.5 0 1 0 0-.01" />
          </svg>
          <div>
            <label className="bk-lb" htmlFor="bk-villa">
              {locale === 'es' ? 'VILLA Y HUÉSPEDES' : 'VILLA & GUESTS'}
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
                    {n} {n === 1 ? (locale === 'es' ? 'huésped' : 'guest') : (locale === 'es' ? 'huéspedes' : 'guests')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Field 3: Promo code */}
        <div className="bk-f">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 12l-8 8-9-9V3h8z" />
            <circle cx="7.5" cy="7.5" r="1.3" />
          </svg>
          <div>
            <label className="bk-lb" htmlFor="bk-code">
              {locale === 'es' ? 'CÓDIGO PROMO' : 'PROMO CODE'}
            </label>
            <input
              id="bk-code"
              placeholder={locale === 'es' ? 'OPCIONAL' : 'OPTIONAL'}
              autoComplete="off"
              spellCheck="false"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              style={{ textTransform: 'uppercase' }}
            />
          </div>
        </div>

        {/* Action Button */}
        <button className="bk-btn" type="submit" disabled={loadingQuote}>
          {loadingQuote ? (
            locale === 'es' ? 'CONSULTANDO...' : 'CHECKING...'
          ) : (
            <>
              {locale === 'es' ? 'CONSULTAR DISPONIBILIDAD' : 'CHECK AVAILABILITY'} <span className="ar">→</span>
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
            {locale === 'es' ? 'RESERVA DIRECTA OFICIAL' : 'OFFICIAL DIRECT BOOKING'}
          </li>
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 17c2 1.6 4 1.6 6 0 2 1.6 4 1.6 6 0 2 1.6 4 1.6 6 0M5 14l1.5-5h11L19 14M12 9V4l4 3" />
            </svg>
            {locale === 'es'
              ? 'FERRY, VUELO Y HELICÓPTERO GESTIONADOS POR NUESTRO CONSERJE'
              : 'FERRY, FLIGHT & HELICOPTER ARRANGED BY OUR CONCIERGE'}
          </li>
          <li>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 8V6M10 6h4M3 20h18" />
            </svg>
            {locale === 'es'
              ? 'ASISTENCIA DE MAYORDOMO 24 HORAS EN CADA VILLA'
              : '24-HOUR BUTLER ASSISTANCE IN EVERY VILLA'}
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
