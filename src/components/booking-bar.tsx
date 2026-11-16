'use client'

import React, { useState, useEffect } from 'react'
import { useLanguage } from '@/context/language-context'
import { SCOPED_UNITS_RICH } from '@/lib/constants/island-content'
import { StayDatesRangeInput } from './StayDatesRangeInput'
import { QuoteModal } from './QuoteModal'
import { PricingBreakdown } from '@/lib/hostfully/pricing-service'
import { Users, ArrowRight } from 'lucide-react'

interface BookingBarProps {
  selectedUid?: string
}

export function BookingBar({ selectedUid }: BookingBarProps) {
  const { locale, t } = useLanguage()
  const [unitUid, setUnitUid] = useState(
    selectedUid || SCOPED_UNITS_RICH[0].hostfullyUid
  )
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [guests, setGuests] = useState('2')

  const [modalOpen, setModalOpen] = useState(false)
  const [loadingQuote, setLoadingQuote] = useState(false)
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null)

  useEffect(() => {
    if (selectedUid) {
      setUnitUid(selectedUid)
    }
  }, [selectedUid])

  const formatDateIso = (d: Date | null) =>
    d ? d.toISOString().split('T')[0] : ''

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    // Si aún no ha elegido fechas, abrir WhatsApp directo con la unidad elegida
    if (!startDate || !endDate) {
      const unit = SCOPED_UNITS_RICH.find((u) => u.hostfullyUid === unitUid)
      const unitName = unit ? unit.title[locale] : '4 Elements Contadora'
      const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50760000000').replace(
        /[^0-9]/g,
        ''
      )
      const msg =
        locale === 'es'
          ? `Hola! Quisiera consultar disponibilidad para ${unitName} (${guests} huéspedes).`
          : locale === 'pt'
          ? `Olá! Gostaria de consultar disponibilidade para ${unitName} (${guests} hóspedes).`
          : `Hello! I would like to check availability for ${unitName} (${guests} guests).`
      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,
        '_blank',
        'noopener,noreferrer'
      )
      return
    }

    // Cotización in-site en tiempo real (Hostfully / Supabase)
    setModalOpen(true)
    setLoadingQuote(true)
    setPricing(null)

    try {
      const res = await fetch('/api/hostfully/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid: unitUid,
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
    <div id="booking-bar" className="relative z-20 mx-auto max-w-[1160px] px-4">
      <div className="rounded-[24px] border border-[#e8dcc7] bg-white p-4 shadow-[0_30px_70px_-30px_rgba(29,58,50,0.45)] md:p-5">
        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center"
        >
          {/* Unit selector */}
          <div className="md:col-span-4">
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5d6b66]">
              {t.bookingBar.unitLabel}
            </label>
            <select
              value={unitUid}
              onChange={(e) => setUnitUid(e.target.value)}
              className="w-full rounded-xl bg-[#f3ebdd] px-3.5 py-3.5 text-sm font-medium text-[#1d3a32] outline-none transition-colors focus:bg-[#efe5d3] focus:ring-2 focus:ring-[#3f8f8a]"
            >
              {SCOPED_UNITS_RICH.map((u) => (
                <option key={u.hostfullyUid} value={u.hostfullyUid}>
                  {u.title[locale]} ({u.maxPax} pax)
                </option>
              ))}
            </select>
          </div>

          {/* AcoModo-style Dual-Month Range Calendar Popover */}
          <div className="md:col-span-4">
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5d6b66]">
              {t.bookingBar.checkIn} / {t.bookingBar.checkOut}
            </label>
            <StayDatesRangeInput
              propertyUid={unitUid}
              startDate={startDate}
              endDate={endDate}
              onChange={([s, e]) => {
                setStartDate(s)
                setEndDate(e)
              }}
            />
          </div>

          {/* Guests */}
          <div className="md:col-span-2">
            <label className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#5d6b66]">
              <Users className="h-3 w-3 text-[#c26a45]" />
              <span>{t.bookingBar.guests}</span>
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full rounded-xl bg-[#f3ebdd] px-3 py-3.5 text-sm font-medium text-[#1d3a32] outline-none transition-colors focus:bg-[#efe5d3] focus:ring-2 focus:ring-[#3f8f8a]"
            >
              {Array.from({ length: 18 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {t.bookingBar.guests}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 md:self-end">
            <button
              type="submit"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d3a32] py-3.5 px-4 text-sm font-semibold text-white transition-all hover:bg-[#142a24] shadow-md cursor-pointer"
            >
              <span>{t.bookingBar.ctaCheck}</span>
              <ArrowRight className="h-4 w-4 text-[#e0b56a] transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </form>
      </div>

      <QuoteModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        pricing={pricing}
        loading={loadingQuote}
      />
    </div>
  )
}
