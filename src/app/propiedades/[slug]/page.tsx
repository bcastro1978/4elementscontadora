'use client'

import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import { SCOPED_UNITS_RICH } from '@/lib/constants/island-content'
import { Lightbox } from '@/components/lightbox'
import { StayDatesRangeInput } from '@/components/StayDatesRangeInput'
import { QuoteModal } from '@/components/QuoteModal'
import { PricingBreakdown } from '@/lib/hostfully/pricing-service'
import {
  ArrowLeft,
  ArrowRight,
  Bed,
  Users,
  Maximize2,
  Check,
} from 'lucide-react'

export default function PropertyDetailPage() {
  const params = useParams()
  const slug = params?.slug as string
  const { locale, t } = useLanguage()

  const unit =
    SCOPED_UNITS_RICH.find((u) => u.slug === slug) || SCOPED_UNITS_RICH[0]

  const [lbIndex, setLbIndex] = useState<number | null>(null)
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [guests, setGuests] = useState(
    String(Math.min(2, unit.maxPax))
  )

  const [modalOpen, setModalOpen] = useState(false)
  const [loadingQuote, setLoadingQuote] = useState(false)
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null)

  const formatDateIso = (d: Date | null) =>
    d ? d.toISOString().split('T')[0] : ''

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!startDate || !endDate) {
      const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50760000000').replace(
        /[^0-9]/g,
        ''
      )
      const msg =
        locale === 'es'
          ? `Hola! Quisiera cotizar ${unit.title.es} (${guests} huéspedes).`
          : locale === 'pt'
          ? `Olá! Gostaria de cotar ${unit.title.pt} (${guests} hóspedes).`
          : `Hello! I would like to inquire about ${unit.title.en} (${guests} guests).`
      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,
        '_blank',
        'noopener,noreferrer'
      )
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
          propertyUid: unit.hostfullyUid,
          checkIn: formatDateIso(startDate),
          checkOut: formatDateIso(endDate),
          guests: Number(guests),
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setPricing(data)
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoadingQuote(false)
    }
  }

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1260px] px-5">
        {/* Back button */}
        <Link
          href="/#villas"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1d3a32] transition-colors hover:text-[#c26a45]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.nav.villas}</span>
        </Link>

        {/* Title Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="island-kicker">
              {unit.type === 'master' ? t.villas.masterTag : t.villas.unitTag}
            </span>
            <h1 className="mt-3 font-serif text-4xl font-light text-[#1a2421] sm:text-5xl md:text-6xl">
              {unit.title[locale]}
            </h1>
          </div>
          <span className="rounded-full bg-[#e8dcc7] px-4 py-1.5 font-mono text-xs text-[#5d6b66]">
            Hostfully UID: {unit.hostfullyUid}
          </span>
        </div>

        {/* Cinematic Photo Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div
            onClick={() => setLbIndex(0)}
            className="group relative aspect-[16/10] cursor-zoom-in overflow-hidden rounded-[28px] bg-[#e8dcc7] md:col-span-8 md:aspect-auto md:min-h-[460px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={unit.cover}
              alt={unit.title[locale]}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute right-4 bottom-4 flex items-center gap-2 rounded-full bg-[#fbf7f0]/90 px-4 py-2 text-xs font-medium text-[#1d3a32] backdrop-blur-md">
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{t.villas.viewPhotos}</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1">
            {unit.gallery.slice(1, 3).map((src, idx) => (
              <div
                key={idx}
                onClick={() => setLbIndex(idx + 1)}
                className="group relative aspect-[16/10] cursor-zoom-in overflow-hidden rounded-[24px] bg-[#e8dcc7] md:aspect-auto md:h-[222px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${unit.title[locale]} ${idx + 2}`}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Details & Booking Sidebar */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
          {/* Left Specs & Features */}
          <div className="space-y-8">
            <div className="grid grid-cols-3 gap-4 rounded-3xl bg-[#fbf7f0] p-6 border border-[#e8dcc7]">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#5d6b66] uppercase tracking-wider">
                  <Bed className="h-4 w-4 text-[#c26a45]" />
                  <span>{t.villas.roomsLabel}</span>
                </div>
                <b className="mt-1 block font-serif text-3xl font-normal text-[#1d3a32]">
                  {unit.bedrooms}
                </b>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs text-[#5d6b66] uppercase tracking-wider">
                  <Users className="h-4 w-4 text-[#c26a45]" />
                  <span>{t.villas.guestsMaxLabel}</span>
                </div>
                <b className="mt-1 block font-serif text-3xl font-normal text-[#1d3a32]">
                  {unit.maxPax}
                </b>
              </div>
              <div>
                <div className="text-xs text-[#5d6b66] uppercase tracking-wider">
                  {t.villas.sqftLabel}
                </div>
                <b className="mt-1 block font-serif text-3xl font-normal text-[#1d3a32]">
                  {unit.size}
                </b>
              </div>
            </div>

            <p className="text-base leading-relaxed text-[#5d6b66] md:text-lg">
              {unit.description[locale]}
            </p>

            <div>
              <h2 className="font-serif text-2xl font-light text-[#1a2421]">
                {t.villas.showDetails}
              </h2>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {unit.features[locale].map((f, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-2xl bg-[#fbf7f0] p-4 text-sm text-[#5d6b66] border border-[#e8dcc7]/70"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3f8f8a]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Sticky Booking Card */}
          <div className="h-fit rounded-[32px] bg-[#fbf7f0] p-8 shadow-xl border border-[#e8dcc7] lg:sticky lg:top-28">
            <span className="island-kicker">{t.villas.checkAvailability}</span>
            <h3 className="mt-3 font-serif text-2xl font-light text-[#1a2421]">
              {unit.title[locale]}
            </h3>

            <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5d6b66]">
                  {t.bookingBar.checkIn} / {t.bookingBar.checkOut}
                </label>
                <StayDatesRangeInput
                  propertyUid={unit.hostfullyUid}
                  startDate={startDate}
                  endDate={endDate}
                  onChange={([s, e]) => {
                    setStartDate(s)
                    setEndDate(e)
                  }}
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5d6b66]">
                  <Users className="h-3.5 w-3.5 text-[#c26a45]" />
                  <span>{t.bookingBar.guests}</span>
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full rounded-xl bg-[#f3ebdd] px-4 py-3 text-sm text-[#1d3a32] outline-none focus:ring-2 focus:ring-[#3f8f8a]"
                >
                  {Array.from(
                    { length: Math.min(unit.maxPax, 18) },
                    (_, i) => i + 1
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} {t.bookingBar.guests}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="group mt-2 flex w-full items-center justify-center gap-3 rounded-full bg-[#1d3a32] py-3.5 px-6 text-sm font-medium text-[#f3ebdd] transition-all hover:bg-[#142a24] shadow-lg cursor-pointer"
              >
                <span>{t.bookingBar.ctaCheck}</span>
                <ArrowRight className="h-4 w-4 text-[#e0b56a] transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <Lightbox
        images={unit.gallery}
        currentIndex={lbIndex}
        onClose={() => setLbIndex(null)}
        onNavigate={setLbIndex}
      />

      <QuoteModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        pricing={pricing}
        loading={loadingQuote}
      />
    </div>
  )
}
