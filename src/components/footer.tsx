'use client'

import React from 'react'
import { useLanguage } from '@/context/language-context'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer>
      <div className="wrap">
        <div className="top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="Four Elements Contadora"
            src={ISLAND_MEDIA.logoWhite}
          />
          <nav>
            <a href="#destination">{t.nav.destination}</a>
            <a href="#resort">{t.nav.resort}</a>
            <a href="#villas">{t.nav.villas}</a>
            <a href="#events">{t.nav.events}</a>
            <a href="#gallery">{t.nav.gallery}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>
        </div>
        <div className="bot">
          <span>
            © {new Date().getFullYear()} Four Elements Contadora. {t.footer.copyright}
          </span>
          <a
            href={ISLAND_MEDIA.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram (@contadora4elements)
          </a>
        </div>
      </div>
    </footer>
  )
}
