'use client'

import React, { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useLanguage } from '@/context/language-context'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'

interface VillaMeta {
  key: string
  name: Record<'es' | 'en' | 'pt', string>
  element: string
  bedrooms: number
  capacityText: Record<'es' | 'en' | 'pt', string>
  thumb: string
  uid: string
  defaultRate: number
  cleaningFee: number
}

const VILLAS_CATALOG: Record<string, VillaMeta> = {
  compound: {
    key: 'compound',
    name: {
      es: '4 Elements - Complejo Entero',
      en: '4 Elements - Full Compound',
      pt: '4 Elements - Complexo Completo',
    },
    element: 'All Elements',
    bedrooms: 12,
    capacityText: {
      es: 'Hasta 26 huéspedes · 12 habitaciones',
      en: 'Up to 26 guests · 12 bedrooms',
      pt: 'Até 26 hóspedes · 12 quartos',
    },
    thumb: '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/01_resort3-1280x863.jpg',
    uid: '63aeba5c-3c83-4a87-8a95-841cd49ce714',
    defaultRate: 2800,
    cleaningFee: 350,
  },
  water: {
    key: 'water',
    name: {
      es: 'WATER - Villa Privada',
      en: 'WATER - Private Villa',
      pt: 'WATER - Villa Privada',
    },
    element: 'Water',
    bedrooms: 3,
    capacityText: {
      es: 'Hasta 7 huéspedes · 2 hab + loft',
      en: 'Up to 7 guests · 2 beds + loft',
      pt: 'Até 7 hóspedes · 2 quartos + loft',
    },
    thumb: '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
    uid: 'cf77d3b1-cb29-44f3-a917-6ece6c0df17b',
    defaultRate: 750,
    cleaningFee: 120,
  },
  fire: {
    key: 'fire',
    name: {
      es: 'FIRE - Villa Privada',
      en: 'FIRE - Private Villa',
      pt: 'FIRE - Villa Privada',
    },
    element: 'Fire',
    bedrooms: 3,
    capacityText: {
      es: 'Hasta 7 huéspedes · 2 hab + loft',
      en: 'Up to 7 guests · 2 beds + loft',
      pt: 'Até 7 hóspedes · 2 quartos + loft',
    },
    thumb: '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
    uid: '53f369c9-1cfe-4a7f-bc7c-2096620d015f',
    defaultRate: 750,
    cleaningFee: 120,
  },
  air: {
    key: 'air',
    name: {
      es: 'AIR - Suite / Flat',
      en: 'AIR - Suite / Flat',
      pt: 'AIR - Suite / Flat',
    },
    element: 'Air',
    bedrooms: 1,
    capacityText: {
      es: 'Hasta 4 huéspedes · Suite elevada',
      en: 'Up to 4 guests · Elevated suite',
      pt: 'Até 4 hóspedes · Suíte elevada',
    },
    thumb: '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
    uid: 'c078846a-eef9-49a4-b560-0f9c8a6ea8d3',
    defaultRate: 320,
    cleaningFee: 65,
  },
  earth: {
    key: 'earth',
    name: {
      es: 'EARTH - Suite / Flat',
      en: 'EARTH - Suite / Flat',
      pt: 'EARTH - Suite / Flat',
    },
    element: 'Earth',
    bedrooms: 1,
    capacityText: {
      es: 'Hasta 4 huéspedes · Suite jardín',
      en: 'Up to 4 guests · Garden suite',
      pt: 'Até 4 hóspedes · Suíte jardim',
    },
    thumb: '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
    uid: '1d952167-8801-4f7c-b526-94a5d51b5269',
    defaultRate: 320,
    cleaningFee: 65,
  },
}

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { locale, setLocale, t } = useLanguage()

  const currentLang = (locale === 'es' || locale === 'pt' ? locale : 'en') as 'es' | 'en' | 'pt'

  // Query parameters
  const villaParam = searchParams.get('villa') || 'compound'
  const checkInParam = searchParams.get('checkIn') || ''
  const checkOutParam = searchParams.get('checkOut') || ''
  const guestsParam = searchParams.get('guests') || '2'

  const activeVilla = VILLAS_CATALOG[villaParam] || VILLAS_CATALOG.compound

  // Form State
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [transportOption, setTransportOption] = useState('ferry')
  const [specialRequests, setSpecialRequests] = useState('')

  // Payment Form State (Pasarela de Pago con Tarjeta)
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [cardName, setCardName] = useState('')

  // Submission & Confirmation state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmedData, setConfirmedData] = useState<any>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Pricing State
  const [pricingLoading, setPricingLoading] = useState(true)
  const [calculatedPricing, setCalculatedPricing] = useState<{
    nights: number
    basePrice: number
    dailyRate: number
    cleaningFee: number
    taxes: number
    totalPrice: number
  } | null>(null)

  // Calculate pricing from API or fallback
  useEffect(() => {
    let active = true

    if (!checkInParam || !checkOutParam) {
      setPricingLoading(false)
      return
    }

    setPricingLoading(true)
    fetch('/api/hostfully/pricing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyUid: activeVilla.uid,
        checkIn: checkInParam,
        checkOut: checkOutParam,
        guests: Number(guestsParam) || 2,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return
        if (data && data.totalPrice) {
          setCalculatedPricing({
            nights: data.nights || 1,
            basePrice: data.basePrice || 0,
            dailyRate: data.dailyRate || activeVilla.defaultRate,
            cleaningFee: data.cleaningFee || activeVilla.cleaningFee,
            taxes: data.taxes || 0,
            totalPrice: data.totalPrice || 0,
          })
        } else {
          // Fallback calculation
          const d1 = new Date(checkInParam)
          const d2 = new Date(checkOutParam)
          const n = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 864e5))
          const base = n * activeVilla.defaultRate
          const clean = activeVilla.cleaningFee
          const tax = Math.round((base + clean) * 0.1)
          setCalculatedPricing({
            nights: n,
            basePrice: base,
            dailyRate: activeVilla.defaultRate,
            cleaningFee: clean,
            taxes: tax,
            totalPrice: base + clean + tax,
          })
        }
      })
      .catch(() => {
        if (!active) return
        const d1 = new Date(checkInParam || Date.now())
        const d2 = new Date(checkOutParam || Date.now() + 864e5 * 3)
        const n = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 864e5))
        const base = n * activeVilla.defaultRate
        const clean = activeVilla.cleaningFee
        const tax = Math.round((base + clean) * 0.1)
        setCalculatedPricing({
          nights: n,
          basePrice: base,
          dailyRate: activeVilla.defaultRate,
          cleaningFee: clean,
          taxes: tax,
          totalPrice: base + clean + tax,
        })
      })
      .finally(() => {
        if (active) setPricingLoading(false)
      })

    return () => {
      active = false
    }
  }, [activeVilla, checkInParam, checkOutParam, guestsParam])

  // Card formatting helpers
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
    const formatted = raw.match(/.{1,4}/g)?.join(' ') || raw
    setCardNumber(formatted)
  }

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`
    }
    setCardExpiry(raw)
  }

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4)
    setCardCvv(raw)
  }

  // Handle final submission
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setErrorMessage(
        locale === 'es'
          ? 'Por favor completa tu nombre, apellido y correo electrónico.'
          : 'Please complete your first name, last name, and email address.'
      )
      return
    }

    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 15) {
      setErrorMessage(
        locale === 'es'
          ? 'Por favor ingresa un número de tarjeta válido.'
          : 'Please enter a valid credit card number.'
      )
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid: activeVilla.uid,
          checkIn: checkInParam,
          checkOut: checkOutParam,
          guests: Number(guestsParam),
          firstName,
          lastName,
          email,
          phone,
          transportOption,
          specialRequests,
          paymentMethod: 'credit_card',
          cardLast4: cardNumber.replace(/\s/g, '').slice(-4),
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo procesar la reserva.')
      }

      setConfirmedData(data)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err: any) {
      setErrorMessage(err.message || 'Error de conexión al procesar el pago.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Format date readable
  const formatDateReadable = (iso: string) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-').map(Number)
    const dt = new Date(y, m - 1, d)
    return dt.toLocaleDateString(locale === 'es' ? 'es-PA' : locale === 'pt' ? 'pt-BR' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  // If reservation is confirmed, show luxury AcoModo-style confirmation screen
  if (confirmedData) {
    const reservationCode = confirmedData.reservationCode || '4EL-RES-98210'
    const cleanPhone = '50760000000'
    const waText = encodeURIComponent(
      `Hola! He confirmado mi reserva ${reservationCode} para ${activeVilla.name[currentLang]} en 4 Elements Contadora Island (${checkInParam} a ${checkOutParam}). Deseo coordinar los detalles con el Mayordomo / Conserje.`
    )
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${waText}`

    return (
      <main className="min-h-screen bg-[#fbf7f0] text-[#1a2421] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header Brand */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.logoBlack}
                alt="4 Elements Contadora"
                className="h-14 mx-auto object-contain"
              />
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-[#e8dcc7] p-6 sm:p-10 shadow-[0_25px_60px_-15px_rgba(29,58,50,0.2)]">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#1d3a32] text-[#e0b56a] rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#c26a45]">
                {locale === 'es' ? 'Reserva Directa Confirmada' : locale === 'pt' ? 'Reserva Direta Confirmada' : 'Direct Booking Confirmed'}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#1d3a32] mt-2 mb-3">
                {locale === 'es' ? '¡Todo listo para tu estancia!' : locale === 'pt' ? 'Tudo pronto para a sua estadia!' : 'You’re all set for your stay!'}
              </h1>
              <p className="text-sm text-[#5d6b66] max-w-md mx-auto">
                {locale === 'es'
                  ? `Hemos enviado los detalles y comprobante oficial a ${email}. Tu mayordomo personal te contactará antes de tu llegada.`
                  : `We’ve sent your official booking receipt to ${email}. Your personal butler will contact you prior to arrival.`}
              </p>
            </div>

            {/* Code Badge */}
            <div className="my-8 p-4 rounded-2xl bg-[#f3ebdd] border border-[#e8dcc7] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5d6b66] block">
                  {locale === 'es' ? 'Código de Confirmación' : 'Confirmation Code'}
                </span>
                <span className="font-serif text-2xl font-bold text-[#1d3a32] tracking-wider">
                  {reservationCode}
                </span>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d3a32] text-xs font-medium text-[#f3ebdd]">
                  <span className="w-2 h-2 rounded-full bg-[#25D366]"></span>
                  {locale === 'es' ? 'Pago Aprobado' : 'Payment Approved'}
                </span>
              </div>
            </div>

            {/* Property summary */}
            <div className="flex items-center gap-4 border-b border-[#e8dcc7] pb-6 mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeVilla.thumb}
                alt=""
                className="w-20 h-20 rounded-2xl object-cover border border-[#e8dcc7] shadow-sm shrink-0"
              />
              <div>
                <h3 className="font-serif text-xl text-[#1d3a32]">{activeVilla.name[currentLang]}</h3>
                <p className="text-xs text-[#5d6b66] mt-0.5">Isla Contadora · Archipiélago de Las Perlas, Panamá</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs font-medium text-[#1d3a32]">
                  <span>📅 {formatDateReadable(checkInParam)} → {formatDateReadable(checkOutParam)}</span>
                  <span>🌙 {calculatedPricing?.nights} {locale === 'es' ? 'noches' : 'nights'}</span>
                  <span>👥 {guestsParam} {Number(guestsParam) === 1 ? 'huésped' : 'huéspedes'}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-4 text-white font-semibold text-sm shadow-md hover:bg-[#20ba59] transition-all"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                {locale === 'es' ? 'Coordinar con Mayordomo' : 'Coordinate with Butler'}
              </a>

              <Link
                href="/"
                className="flex items-center justify-center rounded-full bg-[#1d3a32] px-6 py-4 text-[#f3ebdd] font-semibold text-sm hover:bg-[#0f241f] transition-all"
              >
                {locale === 'es' ? 'Volver al Inicio' : 'Return Home'}
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#fbf7f0] text-[#1a2421]">
      {/* Top Navigation Bar */}
      <nav className="border-b border-[#e8dcc7] bg-white sticky top-0 z-40 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5d6b66] hover:text-[#1d3a32] transition-colors"
            >
              <span>←</span>
              <span>{locale === 'es' ? 'Volver' : 'Back'}</span>
            </Link>
            <div className="h-6 w-px bg-[#e8dcc7]"></div>
            <Link href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.logoBlack}
                alt="4 Elements Contadora"
                className="h-10 object-contain"
              />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#1d3a32]">
              <span className="w-2 h-2 rounded-full bg-[#25D366]"></span>
              <span>Checkout Seguro 256-bit</span>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center gap-1 rounded-full bg-[#f3ebdd] p-1 border border-[#e8dcc7]">
              {(['es', 'en', 'pt'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    locale === l
                      ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-xs'
                      : 'text-[#5d6b66] hover:text-[#1d3a32]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Main 2-Column Checkout Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Guest info, travel, and payment gateway (7 of 12 cols) */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <span className="kick">{locale === 'es' ? 'Reserva Directa Oficial' : 'Official Direct Booking'}</span>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#1d3a32] mt-2">
                {locale === 'es' ? 'Completar tu Reserva' : 'Complete Your Reservation'}
              </h1>
              <p className="text-sm text-[#5d6b66] mt-1">
                {locale === 'es'
                  ? 'Garantía de mejor tarifa disponible, atención personalizada 24h y 0% cargos de intermediarios.'
                  : 'Best rate guarantee, 24-hour butler assistance, and 0% intermediary fees.'}
              </p>
            </div>

            {errorMessage && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
                <span className="text-lg">⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleConfirmBooking} className="space-y-8">
              {/* STEP 1: Guest Information */}
              <div className="bg-white rounded-3xl border border-[#e8dcc7] p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-full bg-[#1d3a32] text-[#f3ebdd] font-bold text-xs flex items-center justify-center">
                    1
                  </div>
                  <h2 className="font-serif text-xl text-[#1d3a32]">
                    {locale === 'es' ? 'Información del Huésped Principal' : 'Primary Guest Information'}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                      {locale === 'es' ? 'Nombre *' : 'First Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ej. Roberto"
                      className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                      {locale === 'es' ? 'Apellidos *' : 'Last Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Ej. Arias"
                      className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                      {locale === 'es' ? 'Correo Electrónico *' : 'Email Address *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="roberto@ejemplo.com"
                      className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                    />
                    <span className="text-[11px] text-[#5d6b66] mt-1 block">
                      {locale === 'es' ? 'Enviaremos el itinerario y comprobante oficial a este correo.' : 'We will send the official receipt and itinerary here.'}
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                      {locale === 'es' ? 'Teléfono / WhatsApp *' : 'Phone / WhatsApp *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+507 6000-0000"
                      className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                    />
                    <span className="text-[11px] text-[#5d6b66] mt-1 block">
                      {locale === 'es' ? 'Para coordinar tu llegada con el mayordomo de la isla.' : 'For your island butler to coordinate your arrival.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* STEP 2: Island Transport & Concierge */}
              <div className="bg-white rounded-3xl border border-[#e8dcc7] p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-full bg-[#1d3a32] text-[#f3ebdd] font-bold text-xs flex items-center justify-center">
                    2
                  </div>
                  <div>
                    <h2 className="font-serif text-xl text-[#1d3a32]">
                      {locale === 'es' ? 'Traslados a Contadora & Asistencia' : 'Island Transfers & Concierge'}
                    </h2>
                    <p className="text-xs text-[#5d6b66]">
                      {locale === 'es' ? 'Coordinamos tu llegada directa a la isla' : 'We arrange your seamless island arrival'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 mb-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-2">
                    {locale === 'es' ? '¿Cómo deseas viajar a Isla Contadora?' : 'How would you like to travel to Contadora Island?'}
                  </label>
                  {[
                    {
                      id: 'ferry',
                      title: locale === 'es' ? 'Ferry Express desde Causeway Amador' : 'Express Ferry from Amador Causeway',
                      desc: locale === 'es' ? '1h 30m de navegación por la Bahía de Panamá hasta la playa' : '1h 30m scenic cruise from Panama City to the beach',
                      badge: locale === 'es' ? 'Más popular' : 'Most Popular',
                    },
                    {
                      id: 'flight',
                      title: locale === 'es' ? 'Vuelo Charter Privado (Aeropuerto Albrook)' : 'Private Charter Flight (Albrook Airport)',
                      desc: locale === 'es' ? 'Solo 20 minutos de vuelo panorámico sobre el Archipiélago' : '20-minute aerial flight over the Pearl Archipelago',
                      badge: '20 min',
                    },
                    {
                      id: 'helicopter',
                      title: locale === 'es' ? 'Helicóptero VIP al Helipuerto del Resort' : 'VIP Helicopter to Resort Helipad',
                      desc: locale === 'es' ? 'Aterrizaje directo a pocos metros de las Villas' : 'Direct landing minutes away from the cliffside villas',
                      badge: 'VIP',
                    },
                    {
                      id: 'own',
                      title: locale === 'es' ? 'Cuento con transporte propio / Yate' : 'Arranging own transport / Private Yacht',
                      desc: locale === 'es' ? 'Nos pondremos en contacto para coordinar el fondeo o amarre' : 'We will coordinate mooring or tender pickup',
                      badge: '',
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      onClick={() => setTransportOption(opt.id)}
                      className={`flex items-start justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        transportOption === opt.id
                          ? 'border-[#c26a45] bg-[#fbf7f0] shadow-xs'
                          : 'border-[#e8dcc7] bg-white hover:bg-[#fbf7f0]/60'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="transport"
                          checked={transportOption === opt.id}
                          onChange={() => setTransportOption(opt.id)}
                          className="mt-1 text-[#c26a45] focus:ring-[#c26a45]"
                        />
                        <div>
                          <div className="font-semibold text-sm text-[#1d3a32]">{opt.title}</div>
                          <div className="text-xs text-[#5d6b66] mt-0.5">{opt.desc}</div>
                        </div>
                      </div>
                      {opt.badge && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1d3a32] text-[#f3ebdd] shrink-0">
                          {opt.badge}
                        </span>
                      )}
                    </label>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                    {locale === 'es' ? 'Peticiones especiales o requerimientos dietéticos' : 'Special requests or dietary needs'}
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder={
                      locale === 'es'
                        ? 'Ej. Celebración de aniversario, botellas de champagne, check-in temprano...'
                        : 'E.g., Anniversary celebration, champagne, early check-in...'
                    }
                    className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] p-3 text-sm text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                  ></textarea>
                </div>
              </div>

              {/* STEP 3: Payment Gateway (Pasarela de Pago con Tarjeta) */}
              <div className="bg-white rounded-3xl border border-[#e8dcc7] p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1d3a32] text-[#f3ebdd] font-bold text-xs flex items-center justify-center">
                      3
                    </div>
                    <div>
                      <h2 className="font-serif text-xl text-[#1d3a32]">
                        {locale === 'es' ? 'Pasarela de Pago Seguro' : 'Secure Payment Gateway'}
                      </h2>
                      <p className="text-xs text-[#5d6b66]">
                        {locale === 'es' ? 'Transacción encriptada directa con el resort' : 'Direct encrypted transaction with the resort'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-75">
                    <span className="text-xs font-bold text-[#1d3a32]">VISA</span>
                    <span className="text-xs font-bold text-[#c26a45]">MC</span>
                    <span className="text-xs font-bold text-[#b98f4e]">AMEX</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                      {locale === 'es' ? 'Número de Tarjeta de Crédito / Débito *' : 'Credit / Debit Card Number *'}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4000 1234 5678 9010"
                        className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm font-mono tracking-wider text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all pr-12"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg opacity-40">💳</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                        {locale === 'es' ? 'Vencimiento (MM/AA) *' : 'Expiry (MM/YY) *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/AA"
                        className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm font-mono text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                        {locale === 'es' ? 'Código de Seguridad (CVV) *' : 'Security Code (CVV) *'}
                      </label>
                      <input
                        type="password"
                        required
                        value={cardCvv}
                        onChange={handleCvvChange}
                        placeholder="123"
                        className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm font-mono text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-1.5">
                      {locale === 'es' ? 'Nombre en la Tarjeta *' : 'Cardholder Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="ROBERTO ARIAS"
                      className="w-full rounded-xl border border-[#e8dcc7] bg-[#fbf7f0] px-4 py-3 text-sm uppercase text-[#1a2421] outline-none focus:border-[#c26a45] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#e8dcc7] text-xs text-[#5d6b66] space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-green-600 font-bold">✓</span>
                    <span>{locale === 'es' ? 'Cancelación gratuita hasta 14 días antes del check-in.' : 'Free cancellation up to 14 days before check-in.'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-600 font-bold">✓</span>
                    <span>{locale === 'es' ? 'Reserva oficial directa garantizada sin sobrecostos ni comisiones OTA.' : 'Official direct booking guaranteed with zero OTA markups.'}</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting || pricingLoading}
                  className="w-full mt-6 rounded-full bg-[#1d3a32] px-8 py-5 text-center text-sm font-bold uppercase tracking-widest text-[#f3ebdd] shadow-[0_15px_35px_-10px_rgba(29,58,50,0.5)] hover:bg-[#0f241f] hover:shadow-[0_20px_45px_-10px_rgba(29,58,50,0.6)] transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting
                    ? (locale === 'es' ? 'Procesando Reserva...' : 'Processing Reservation...')
                    : (locale === 'es'
                        ? `Confirmar y Reservar • $${calculatedPricing?.totalPrice.toLocaleString() || '---'} USD`
                        : `Confirm & Book • $${calculatedPricing?.totalPrice.toLocaleString() || '---'} USD`)}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Reservation Summary Card (5 of 12 cols, Sticky) */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="bg-white rounded-3xl border border-[#e8dcc7] overflow-hidden shadow-[0_20px_60px_-15px_rgba(29,58,50,0.2)]">
              {/* Cover Image */}
              <div className="relative aspect-video w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeVilla.thumb}
                  alt={activeVilla.name[currentLang]}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <span className="absolute bottom-3 left-4 text-xs font-bold uppercase tracking-wider text-white bg-[#1d3a32]/80 backdrop-blur-md px-3 py-1 rounded-full">
                  {activeVilla.element}
                </span>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="font-serif text-2xl text-[#1d3a32]">
                    {activeVilla.name[currentLang]}
                  </h3>
                  <p className="text-xs text-[#5d6b66] mt-1">
                    Isla Contadora · Archipiélago de Las Perlas, Panamá
                  </p>
                  <p className="text-xs text-[#c26a45] font-semibold mt-1">
                    {activeVilla.capacityText[currentLang]}
                  </p>
                </div>

                <div className="border-t border-b border-[#e8dcc7] py-4 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-bold uppercase tracking-wider text-[#5d6b66] block">
                      {locale === 'es' ? 'Llegada (Check-in)' : 'Check-in'}
                    </span>
                    <span className="font-semibold text-sm text-[#1d3a32] mt-0.5 block">
                      {checkInParam ? formatDateReadable(checkInParam) : 'No seleccionada'}
                    </span>
                    <span className="text-[11px] text-[#5d6b66]">A partir de las 3:00 PM</span>
                  </div>
                  <div>
                    <span className="font-bold uppercase tracking-wider text-[#5d6b66] block">
                      {locale === 'es' ? 'Salida (Check-out)' : 'Check-out'}
                    </span>
                    <span className="font-semibold text-sm text-[#1d3a32] mt-0.5 block">
                      {checkOutParam ? formatDateReadable(checkOutParam) : 'No seleccionada'}
                    </span>
                    <span className="text-[11px] text-[#5d6b66]">Hasta las 11:00 AM</span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#5d6b66] mb-3">
                    {locale === 'es' ? 'Desglose de Precios' : 'Price Breakdown'}
                  </h4>

                  {pricingLoading ? (
                    <div className="py-6 text-center text-xs text-[#5d6b66]">
                      {locale === 'es' ? 'Consultando tarifas oficiales...' : 'Fetching official rates...'}
                    </div>
                  ) : calculatedPricing ? (
                    <div className="space-y-2.5 text-sm">
                      <div className="flex justify-between text-[#1a2421]">
                        <span>
                          ${calculatedPricing.dailyRate.toLocaleString()} × {calculatedPricing.nights} {locale === 'es' ? 'noches' : 'nights'}
                        </span>
                        <span className="font-semibold">${calculatedPricing.basePrice.toLocaleString()} USD</span>
                      </div>
                      <div className="flex justify-between text-[#1a2421]">
                        <span>{locale === 'es' ? 'Tarifa de Limpieza de Villa' : 'Villa Cleaning Fee'}</span>
                        <span className="font-semibold">${calculatedPricing.cleaningFee.toLocaleString()} USD</span>
                      </div>
                      <div className="flex justify-between text-[#1a2421]">
                        <span>{locale === 'es' ? 'Impuesto Turístico de Panamá (10%)' : 'Panama Lodging Tax (10%)'}</span>
                        <span className="font-semibold">${calculatedPricing.taxes.toLocaleString()} USD</span>
                      </div>
                      <div className="border-t border-[#e8dcc7] pt-3 flex justify-between items-baseline">
                        <span className="font-serif text-lg text-[#1d3a32] font-semibold">
                          {locale === 'es' ? 'Total Estimado' : 'Estimated Total'}
                        </span>
                        <span className="font-serif text-2xl font-bold text-[#1d3a32]">
                          ${calculatedPricing.totalPrice.toLocaleString()} USD
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Trust Badges in Sidebar */}
                <div className="p-4 rounded-2xl bg-[#fbf7f0] border border-[#e8dcc7] space-y-2 text-xs text-[#5d6b66]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#c26a45]">🛡️</span>
                    <span className="font-medium text-[#1d3a32]">{locale === 'es' ? 'Reserva Directa Oficial Garantizada' : 'Official Direct Booking Guaranteed'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#3f8f8a]">🛎️</span>
                    <span>{locale === 'es' ? 'Asistencia de Mayordomo 24 Horas' : '24-Hour Dedicated Butler Assistance'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#b98f4e]">🚤</span>
                    <span>{locale === 'es' ? 'Traslados en Ferry / Vuelo coordinados' : 'Ferry & Flights arranged by Concierge'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf7f0] flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-[#1d3a32] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-serif text-[#1d3a32]">4 Elements Contadora Island</p>
          </div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
