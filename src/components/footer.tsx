'use client'

import React from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="rounded-t-[48px] bg-[#1d3a32] pt-20 pb-10 text-[#f3ebdd]/75">
      <div className="mx-auto max-w-[1260px] px-5">
        <div className="flex flex-col justify-between gap-12 md:flex-row md:items-start">
          {/* Logo & tagline */}
          <div className="max-w-sm space-y-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.logoWhite}
              alt="4 Elements Contadora"
              className="h-16 w-auto"
            />
            <p className="text-sm leading-relaxed text-[#f3ebdd]/70">{t.footer.tagline}</p>
          </div>

          {/* Navigation grid */}
          <nav className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm">
            <Link href="/#destination" className="transition-colors hover:text-[#b98f4e]">
              {t.nav.destination}
            </Link>
            <Link href="/#resort" className="transition-colors hover:text-[#b98f4e]">
              {t.nav.resort}
            </Link>
            <Link href="/#villas" className="transition-colors hover:text-[#b98f4e]">
              {t.nav.villas}
            </Link>
            <Link href="/#events" className="transition-colors hover:text-[#b98f4e]">
              {t.nav.events}
            </Link>
            <Link href="/#gallery" className="transition-colors hover:text-[#b98f4e]">
              {t.nav.gallery}
            </Link>
            <Link href="/#contact" className="transition-colors hover:text-[#b98f4e]">
              {t.nav.contact}
            </Link>
          </nav>
        </div>

        {/* Bottom line */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[#f3ebdd]/12 pt-7 text-xs text-[#f3ebdd]/55 sm:flex-row">
          <span>
            © {new Date().getFullYear()} Four Elements Contadora. {t.footer.copyright}
          </span>
          <div className="flex items-center gap-6">
            <a
              href={ISLAND_MEDIA.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#b98f4e]"
            >
              Instagram (@contadora4elements)
            </a>
            <a
              href={ISLAND_MEDIA.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#b98f4e]"
            >
              Google Maps
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
