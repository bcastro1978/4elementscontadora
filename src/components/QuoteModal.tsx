'use client'

import React, { useState } from 'react'
import { useLanguage } from '@/context/language-context'
import { PricingBreakdown } from '@/lib/hostfully/pricing-service'
import { X, CheckCircle2, AlertCircle, MessageCircle, ArrowRight } from 'lucide-react'

interface QuoteModalProps {
  isOpen: boolean
  onClose: () => void
  pricing: PricingBreakdown | null
  loading: boolean
}

export function QuoteModal({
  isOpen,
  onClose,
  pricing,
  loading,
}: QuoteModalProps) {
  const { locale } = useLanguage()
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmedId, setConfirmedId] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  if (!isOpen) return null

  const labels = {
    es: {
      title: 'Cotización de Estancia',
      calculating: 'Consultando disponibilidad y tarifas en tiempo real...',
      nights: 'noches',
      night: 'noche',
      cleaning: 'Tarifa de limpieza',
      taxes: 'Impuesto turístico Panamá (10%)',
      total: 'Total Estimado',
      minStay: 'Estancia mínima',
      unavailable: 'No disponible para las fechas seleccionadas',
      guestName: 'Nombre completo *',
      guestEmail: 'Correo electrónico *',
      guestPhone: 'Teléfono / WhatsApp',
      notes: 'Peticiones especiales o traslados',
      reserveBtn: 'Confirmar Solicitud de Reserva',
      submitting: 'Registrando solicitud...',
      whatsappBtn: 'Enviar Cotización por WhatsApp',
      successTitle: '¡Solicitud de Reserva Registrada!',
      successDesc:
        'Tu cotización ha sido guardada en nuestro sistema. Nuestro equipo de concierge se comunicará contigo para finalizar los detalles (pasarela de pago en línea disponible próximamente).',
      close: 'Cerrar',
    },
    en: {
      title: 'Stay Quote & Breakdown',
      calculating: 'Checking real-time availability and rates...',
      nights: 'nights',
      night: 'night',
      cleaning: 'Cleaning fee',
      taxes: 'Panama lodging tax (10%)',
      total: 'Estimated Total',
      minStay: 'Minimum stay',
      unavailable: 'Unavailable for selected dates',
      guestName: 'Full name *',
      guestEmail: 'Email address *',
      guestPhone: 'Phone / WhatsApp',
      notes: 'Special requests or island transfers',
      reserveBtn: 'Submit Reservation Request',
      submitting: 'Submitting request...',
      whatsappBtn: 'Send Quote via WhatsApp',
      successTitle: 'Reservation Request Registered!',
      successDesc:
        'Your quote has been saved in our system. Our concierge team will reach out shortly to finalize your stay (online payment gateway launching soon).',
      close: 'Close',
    },
    pt: {
      title: 'Cotação de Estadia',
      calculating: 'Verificando disponibilidade e tarifas em tempo real...',
      nights: 'noites',
      night: 'noite',
      cleaning: 'Taxa de limpeza',
      taxes: 'Imposto turístico Panamá (10%)',
      total: 'Total Estimado',
      minStay: 'Estadia mínima',
      unavailable: 'Indisponível para as datas selecionadas',
      guestName: 'Nome completo *',
      guestEmail: 'E-mail *',
      guestPhone: 'Telefone / WhatsApp',
      notes: 'Pedidos especiais ou traslados',
      reserveBtn: 'Solicitar Reserva',
      submitting: 'Enviando solicitação...',
      whatsappBtn: 'Enviar Cotação pelo WhatsApp',
      successTitle: 'Solicitação de Reserva Registrada!',
      successDesc:
        'Sua cotação foi salva em nosso sistema. Nossa equipe de concierge entrará em contato em breve para finalizar sua estadia (pagamento online em breve).',
      close: 'Fechar',
    },
  }[locale]

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pricing) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const res = await fetch('/api/bookings/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyUid: pricing.propertyUid,
          checkIn: pricing.checkIn,
          checkOut: pricing.checkOut,
          guests: pricing.guests,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Error registrando solicitud')
      }
      setConfirmedId(data.reservation?.id || 'OK')
    } catch (err: any) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleWhatsApp = () => {
    if (!pricing) return
    const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50760000000').replace(
      /[^0-9]/g,
      ''
    )
    const msg = `4 Elements Contadora - ${labels.title}\n• ${pricing.propertyName}\n• ${pricing.checkIn} → ${pricing.checkOut} (${pricing.nights} ${pricing.nights === 1 ? labels.night : labels.nights})\n• ${pricing.guests} guests\n• ${labels.total}: $${pricing.totalPrice} ${pricing.currency}`
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142a24]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[32px] border border-[#e8dcc7] bg-[#fbf7f0] p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <span className="island-kicker">Hostfully PMS</span>
        <h3 className="mt-2 font-serif text-3xl font-light text-[#1a2421]">
          {labels.title}
        </h3>

        {loading && (
          <div className="py-12 text-center text-sm text-[#5d6b66]">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#1d3a32] border-t-transparent" />
            <p>{labels.calculating}</p>
          </div>
        )}

        {!loading && pricing && confirmedId && (
          <div className="mt-6 space-y-5 rounded-3xl bg-white p-6 text-center border border-[#e8dcc7]">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#3f8f8a]" />
            <h4 className="font-serif text-2xl text-[#1d3a32]">
              {labels.successTitle}
            </h4>
            <p className="text-sm leading-relaxed text-[#5d6b66]">
              {labels.successDesc}
            </p>
            <div className="rounded-xl bg-[#f3ebdd] px-4 py-2 font-mono text-xs text-[#1d3a32]">
              Ref: {confirmedId.slice(0, 8).toUpperCase()}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-[#1d3a32] py-3 text-sm font-medium text-white cursor-pointer"
            >
              {labels.close}
            </button>
          </div>
        )}

        {!loading && pricing && !confirmedId && (
          <div className="mt-5 space-y-6">
            {/* Summary Box */}
            <div className="rounded-2xl bg-white p-5 border border-[#e8dcc7]">
              <div className="font-serif text-xl text-[#1d3a32]">
                {pricing.propertyName}
              </div>
              <div className="mt-1 text-xs text-[#5d6b66]">
                {pricing.checkIn} → {pricing.checkOut} · {pricing.nights}{' '}
                {pricing.nights === 1 ? labels.night : labels.nights} ·{' '}
                {pricing.guests} pax
              </div>

              {!pricing.canBook && pricing.errors.length > 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#c26a45]/10 p-3 text-xs text-[#c26a45]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    {pricing.errors.map((err, i) => (
                      <p key={i}>{err}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 space-y-2 border-t border-[#f3ebdd] pt-4 text-sm">
                <div className="flex justify-between text-[#5d6b66]">
                  <span>
                    ${pricing.dailyRate} × {pricing.nights}{' '}
                    {pricing.nights === 1 ? labels.night : labels.nights}
                  </span>
                  <span>${pricing.basePrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#5d6b66]">
                  <span>{labels.cleaning}</span>
                  <span>${pricing.cleaningFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#5d6b66]">
                  <span>{labels.taxes}</span>
                  <span>${pricing.taxes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-[#e8dcc7] pt-3 text-base font-bold text-[#1d3a32]">
                  <span>{labels.total}</span>
                  <span>
                    ${pricing.totalPrice.toLocaleString()} {pricing.currency}
                  </span>
                </div>
              </div>
            </div>

            {/* Guest Form if bookable */}
            {pricing.canBook && (
              <form onSubmit={handleSubmitQuote} className="space-y-3">
                <input
                  required
                  placeholder={labels.guestName}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl bg-white px-4 py-3 text-sm text-[#1a2421] border border-[#e8dcc7] outline-none focus:border-[#3f8f8a]"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="email"
                    required
                    placeholder={labels.guestEmail}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm text-[#1a2421] border border-[#e8dcc7] outline-none focus:border-[#3f8f8a]"
                  />
                  <input
                    type="tel"
                    placeholder={labels.guestPhone}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm text-[#1a2421] border border-[#e8dcc7] outline-none focus:border-[#3f8f8a]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder={labels.notes}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full rounded-xl bg-white px-4 py-2.5 text-sm text-[#1a2421] border border-[#e8dcc7] outline-none focus:border-[#3f8f8a]"
                />

                {submitError && (
                  <p className="text-xs text-[#c26a45]">{submitError}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1d3a32] py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#142a24] disabled:opacity-60 cursor-pointer"
                >
                  <span>{submitting ? labels.submitting : labels.reserveBtn}</span>
                  <ArrowRight className="h-4 w-4 text-[#e0b56a]" />
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#25D366] bg-[#25D366]/10 py-3 text-xs font-bold uppercase tracking-wider text-[#1d3a32] transition-colors hover:bg-[#25D366] hover:text-white cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{labels.whatsappBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
