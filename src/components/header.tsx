'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import { Locale } from '@/lib/i18n/translations'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'

export function Header() {
  const { locale, setLocale, t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30)

      const secs = ['destination', 'resort', 'villas', 'events', 'gallery', 'contact']
        .map((id) => document.getElementById(id))
        .filter(Boolean) as HTMLElement[]

      let act = ''
      secs.forEach((s) => {
        const r = s.getBoundingClientRect()
        if (r.top < window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.4) {
          act = s.id
        }
      })
      if (act) setActiveSection(act)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add('menu')
    } else {
      document.body.classList.remove('menu')
    }
    return () => {
      document.body.classList.remove('menu')
    }
  }, [menuOpen])

  const navItems = [
    { href: '#destination', id: 'destination', label: t.nav.destination },
    { href: '#resort', id: 'resort', label: t.nav.resort },
    { href: '#villas', id: 'villas', label: t.nav.villas },
    { href: '#events', id: 'events', label: t.nav.events },
    { href: '#gallery', id: 'gallery', label: t.nav.gallery },
    { href: '#contact', id: 'contact', label: t.nav.contact },
  ]

  const locales: { code: Locale; label: string }[] = [
    { code: 'es', label: 'ES' },
    { code: 'en', label: 'EN' },
    { code: 'pt', label: 'PT' },
  ]

  return (
    <>
      <header className={`nav ${scrolled ? 'sc' : ''}`}>
        <div className="wrap">
          <a className="logo" href="#top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.logoBlack}
              alt="Four Elements Contadora"
            />
          </a>

          <ul id="menu">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={activeSection === item.id ? 'act' : ''}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Language Switcher Pill */}
            <div
              className="flex items-center rounded-full bg-[#e8dcc7]/70 p-0.5 border border-[#b98f4e]/20"
              role="group"
              aria-label="Language selector"
            >
              {locales.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider transition-all duration-300 cursor-pointer ${
                    locale === l.code
                      ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-sm'
                      : 'text-[#5d6b66] hover:text-[#1d3a32]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <a className="btn light" href="#book">
              {t.nav.bookNow} <span className="ic">→</span>
            </a>

            <button
              aria-label="Menu"
              className="hb"
              id="hb"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <nav className="drawer">
        {navItems.map((item) => (
          <a
            key={item.id}
            href={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          {locales.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                setLocale(l.code)
                setMenuOpen(false)
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-bold tracking-wider transition-all cursor-pointer ${
                locale === l.code
                  ? 'bg-[#1d3a32] text-[#f3ebdd]'
                  : 'bg-[#e8dcc7] text-[#1d3a32]'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
