'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/context/language-context'
import { Locale } from '@/lib/i18n/translations'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'

export function Header() {
  const pathname = usePathname()
  const isCheckout = pathname === '/checkout'
  const isAdmin = pathname.startsWith('/admin')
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

  if (isAdmin) {
    return (
      <header className="nav sc !bg-white/95 !shadow-xs !border-b !border-[#e8dcc7]">
        <div className="wrap !flex !items-center !justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.logoBlack}
                alt="Four Elements Contadora"
                className="h-10 object-contain"
              />
            </Link>
            <div className="h-6 w-px bg-[#e8dcc7]"></div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#c26a45]">
              Panel Administrativo
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-xs font-semibold text-[#1d3a32] hover:text-[#c26a45] transition-colors"
            >
              ← Ir a la Web
            </Link>
          </div>
        </div>
      </header>
    )
  }

  if (isCheckout) {
    return (
      <header className="nav sc !bg-white/95 !shadow-sm !border-b !border-[#e8dcc7]">
        <div className="wrap !flex !items-center !justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5d6b66] hover:text-[#1d3a32] transition-colors"
            >
              <span>←</span>
              <span>{locale === 'es' ? 'Volver al Resort' : locale === 'pt' ? 'Voltar ao Resort' : 'Back to Resort'}</span>
            </Link>
            <div className="h-6 w-px bg-[#e8dcc7]"></div>
            <Link href="/" className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.logoBlack}
                alt="Four Elements Contadora"
                className="h-10 object-contain"
              />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1d3a32] bg-[#f3ebdd] px-3.5 py-1.5 rounded-full border border-[#e8dcc7]">
              <span className="w-2 h-2 rounded-full bg-[#25D366]"></span>
              <span>{locale === 'es' ? 'Checkout Seguro SSL 256-bit' : locale === 'pt' ? 'Checkout Seguro SSL 256-bit' : 'Secure 256-bit SSL Checkout'}</span>
            </div>

            {/* Language Switcher */}
            <div
              className="flex items-center gap-1.5 rounded-full bg-[#f3ebdd] p-1.5 border border-[#d6c7af] shadow-xs"
              role="group"
              aria-label="Language selector"
            >
              {locales.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold tracking-widest transition-all duration-300 cursor-pointer ${
                    locale === l.code
                      ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-sm'
                      : 'text-[#5d6b66] hover:text-[#1d3a32] hover:bg-[#e8dcc7]/60'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'sc' : ''}`}>
        <div className="wrap">
          <Link className="logo" href={pathname === '/' ? '#top' : '/'}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.logoBlack}
              alt="Four Elements Contadora"
            />
          </Link>

          <ul id="menu">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={pathname === '/' ? item.href : `/${item.href}`}
                  className={activeSection === item.id ? 'act' : ''}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Language Switcher Pill (Ampliado) */}
            <div
              className="flex items-center gap-1.5 rounded-full bg-[#f3ebdd] p-1.5 border border-[#d6c7af] shadow-xs"
              role="group"
              aria-label="Language selector"
            >
              {locales.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-widest transition-all duration-300 cursor-pointer ${
                    locale === l.code
                      ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-sm'
                      : 'text-[#5d6b66] hover:text-[#1d3a32] hover:bg-[#e8dcc7]/60'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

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
          <Link
            key={item.id}
            href={pathname === '/' ? item.href : `/${item.href}`}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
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
