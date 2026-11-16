'use client'

import React from 'react'
import { MessageCircle } from 'lucide-react'
import { useLanguage } from '@/context/language-context'

interface WhatsAppButtonProps {
  phone?: string
  customMessage?: string
}

export function WhatsAppButton({
  phone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+50760000000',
  customMessage,
}: WhatsAppButtonProps) {
  const { t } = useLanguage()
  const cleanPhone = phone.replace(/[^0-9]/g, '')
  const encodedMessage = encodeURIComponent(customMessage || t.whatsapp.defaultMessage)
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.buttonText}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-[0_14px_35px_-10px_rgba(37,211,102,0.6)] transition-all duration-300 hover:scale-105 hover:bg-[#20ba59] focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
    >
      <MessageCircle className="h-5 w-5 fill-current stroke-none" />
      <span className="hidden text-xs font-bold tracking-wide uppercase md:inline">
        {t.whatsapp.buttonText}
      </span>
    </a>
  )
}
