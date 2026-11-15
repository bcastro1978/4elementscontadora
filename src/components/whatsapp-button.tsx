'use client'

import React from 'react'
import { MessageCircle } from 'lucide-react'

interface WhatsAppButtonProps {
  phone?: string
  message?: string
}

export function WhatsAppButton({
  phone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50760000000',
  message = process.env.NEXT_PUBLIC_WHATSAPP_DEFAULT_MESSAGE ||
    'Hola! Me interesa información sobre reservas en 4 Elements Contadora Island.',
}: WhatsAppButtonProps) {
  const cleanPhone = phone.replace(/[^0-9]/g, '')
  const encodedMessage = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-[#20ba59] focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
    >
      <MessageCircle className="h-6 w-6 fill-current stroke-none" />
      <span className="hidden font-medium text-sm md:inline">Reservar por WhatsApp</span>
    </a>
  )
}
