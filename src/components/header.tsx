'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import { Locale } from '@/lib/i18n/translations'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'
import { ArrowUpRight, Menu, X, Globe } from 'lucide-react'

export function Header() {
  const { locale, setLocale, t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = [
    { href: '/#destination', label: t.nav.destination },
    { href: '/#resort', label: t.nav.resort },
    { href: '/#villas', label: t.nav.villas },
    { href: '/#events', label: t.nav.events },
    { href: '/#gallery', label: t.nav.gallery },
    { href: '/#contact', label: t.nav.contact },
  ]

  const locales: { code: Locale; label: string }[] = [
    { code: 'es', label: 'ES' },
    { code: 'en', label: 'EN' },
    { code: 'pt', label: 'PT' },
  ]

  return (
    <>
      <header className="fixed top-3.5 left-0 right-0 z-50 px-4 transition-all duration-500">
        <div
          className={`mx-auto flex max-w-[1260px] items-center justify-between gap-4 rounded-full px-5 py-2 transition-all duration-500 ${
            scrolled
              ? 'bg-[#fbf7f0]/95 shadow-[0_14px_45px_-18px_rgba(29,58,50,0.45)] backdrop-blur-xl border border-[#e8dcc7]/80'
              : 'bg-[#fbf7f0]/80 shadow-[0_10px_40px_-20px_rgba(29,58,50,0.35)] backdrop-blur-md'
          }`}
        >
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center pl-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.logoBlack}
              alt="4 Elements Contadora"
              className="h-9 w-auto md:h-10"
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-2 text-[13px] font-medium text-[#1a2421] transition-all duration-300 hover:bg-[#1d3a32] hover:text-[#f3ebdd]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right controls: Language Switcher + CTA + Hamburger */}
          <div className="flex items-center gap-2">
            {/* Language Switcher Pill */}
            <div
              className="flex items-center rounded-full bg-[#e8dcc7]/70 p-0.5 border border-[#b98f4e]/20"
              role="group"
              aria-label="Language selector"
            >
              <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#5d6b66] sm:block" />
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

            {/* Desktop Book CTA */}
            <Link
              href="/#villas"
              className="hidden items-center gap-2.5 rounded-full bg-[#1d3a32] py-1.5 pl-4 pr-1.5 text-[13px] font-medium text-[#f3ebdd] transition-all duration-300 hover:bg-[#142a24] xl:inline-flex group"
            >
              <span>{t.nav.bookNow}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle Menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1d3a32] text-[#f3ebdd] lg:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Jungle Drawer */}
      <div
        className={`fixed inset-0 z-40 flex flex-col justify-center bg-[#1d3a32] px-8 text-[#f3ebdd] transition-all duration-500 lg:hidden ${
          menuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        <nav className="flex flex-col gap-3">
          {navItems.map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: `${idx * 45}ms` }}
              className={`font-serif text-3xl font-light tracking-tight transition-all duration-500 hover:text-[#b98f4e] ${
                menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-10 border-t border-[#f3ebdd]/15 pt-8">
          <Link
            href="/#villas"
            onClick={() => setMenuOpen(false)}
            className="inline-flex items-center gap-3 rounded-full bg-[#c26a45] px-7 py-3.5 text-sm font-medium text-white shadow-lg"
          >
            <span>{t.nav.bookNow}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </>
  )
}
