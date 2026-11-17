'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useLanguage } from '@/context/language-context'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'
import { BookingBar } from '@/components/booking-bar'
import { VillasShowcase } from '@/components/villas-showcase'
import { Lightbox } from '@/components/lightbox'
import { createClient } from '@/lib/supabase/client'
import {
  ArrowRight,
  ArrowUpRight,
  Plane,
  Compass,
  Ship,
  Anchor,
  Droplets,
  Flame,
  Wind,
  Trees,
  Calendar,
  Instagram,
  MapPin,
  Plus,
  Pause,
  Play,
} from 'lucide-react'

export default function HomePage() {
  const { t } = useLanguage()

  // Hero slideshow state (with WCAG 2.2.2 pause mechanism)
  const [heroIdx, setHeroIdx] = useState(0)
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)
  // Lightbox state
  const [lbImages, setLbImages] = useState<string[]>([])
  const [lbIndex, setLbIndex] = useState<number | null>(null)
  // Selected unit UID for booking bar
  const [bookingUnitUid, setBookingUnitUid] = useState<string | undefined>(undefined)

  // Contact form state (connected to Supabase inquiries table)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [bookingType, setBookingType] = useState<'personal' | 'agent'>('personal')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Hero automatic crossfade slideshow (respects pause & reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isSlideshowPaused || prefersReduced) return

    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % ISLAND_MEDIA.heroSlides.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isSlideshowPaused])

  // Fallback for scroll-progress-indicator ONLY when native CSS scroll() is unsupported
  useEffect(() => {
    if (
      typeof CSS !== 'undefined' &&
      CSS.supports('animation-timeline', 'scroll()')
    ) {
      return
    }
    const onScroll = () => {
      const el = progressRef.current
      if (!el) return
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      if (docHeight > 0) {
        const pct = Math.min(Math.max(window.scrollY / docHeight, 0), 1)
        el.style.transform = `scaleX(${pct})`
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const openLightbox = (images: string[], startIndex: number) => {
    setLbImages(images)
    setLbIndex(startIndex)
  }

  const handleSelectUnitForBooking = (uid: string) => {
    setBookingUnitUid(uid)
    const el = document.getElementById('booking-bar')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const supabase = createClient()
      await supabase.from('inquiries').insert({
        type: bookingType === 'agent' ? 'travel_agent' : 'general',
        name: `${firstName} ${lastName}`.trim(),
        email,
        phone: phone || null,
        message,
        status: 'nuevo',
      })
      setSubmitted(true)
      setFirstName('')
      setLastName('')
      setEmail('')
      setPhone('')
      setMessage('')
    } catch {
      // Fallback visual confirmation even if offline
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative overflow-x-hidden">
      {/* Top Cinematic Scroll Progress Bar (CSS Scroll-Driven Compositor) */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="scroll-progress-bar fixed top-0 left-0 z-[60] h-[3px] w-full origin-left bg-gradient-to-r from-[#3f8f8a] via-[#b98f4e] to-[#c26a45]"
      />

      {/* ====================================================================
          1. CINEMATIC HERO SECTION
      ==================================================================== */}
      <section className="relative pt-28 pb-16 md:pt-32 md:pb-20">
        {/* Decorative subtle organic leaf shape */}
        <svg
          className="pointer-events-none absolute -right-28 top-10 -z-10 w-[480px] opacity-[0.07]"
          viewBox="0 0 200 200"
        >
          <path
            fill="#1d3a32"
            d="M100 10c40 30 70 80 40 140-20 40-60 40-80 0C30 90 60 40 100 10z"
          />
        </svg>

        <div className="mx-auto max-w-[1260px] px-5">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.08fr_1fr]">
            {/* Left Copy */}
            <div className="space-y-6">
              <span className="island-kicker">{t.hero.kicker}</span>

              <h1 className="font-serif text-5xl font-light leading-[1.02] tracking-tight text-[#1a2421] sm:text-6xl xl:text-[5rem]">
                <span className="block overflow-hidden">
                  <span className="block animate-rise">{t.hero.title1}</span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    className="block animate-rise"
                    style={{ animationDelay: '120ms' }}
                  >
                    {t.hero.title2}
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    className="block animate-rise italic text-[#c26a45]"
                    style={{ animationDelay: '240ms' }}
                  >
                    {t.hero.title3}
                  </span>
                </span>
              </h1>

              <p
                className="max-w-[46ch] text-base leading-relaxed text-[#5d6b66] md:text-lg animate-fade-up"
                style={{ animationDelay: '350ms' }}
              >
                {t.hero.lead}
              </p>

              <div
                className="flex flex-wrap items-center gap-4 pt-2 animate-fade-up"
                style={{ animationDelay: '480ms' }}
              >
                <a
                  href="#villas"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#1d3a32] py-3 pl-7 pr-3 text-sm font-medium text-[#f3ebdd] transition-all hover:bg-[#142a24] shadow-lg"
                >
                  <span>{t.hero.ctaExplore}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-300 group-hover:-rotate-45">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </a>

                <a
                  href="#events"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1d3a32]/40 px-7 py-3.5 text-sm font-medium text-[#1d3a32] transition-all hover:bg-[#1d3a32] hover:text-[#f3ebdd]"
                >
                  {t.hero.ctaWeddings}
                </a>
              </div>
            </div>

            {/* Right Arch Slideshow */}
            <div className="relative mx-auto w-full max-w-[480px] lg:ml-auto">
              {/* Outer thin gold arch outline */}
              <div className="pointer-events-none absolute -inset-4 rounded-t-full rounded-b-[34px] border-[1.5px] border-[#b98f4e]/60" />

              {/* Main clipped arch container */}
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-[24px] bg-[#e8dcc7] shadow-2xl animate-arch">
                {ISLAND_MEDIA.heroSlides.map((src, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt={`4 Elements Contadora - ${idx + 1}`}
                    fetchPriority={idx === 0 ? 'high' : 'low'}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                      idx === heroIdx
                        ? 'opacity-100 animate-ken-burns'
                        : 'opacity-0'
                    }`}
                  />
                ))}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d3a32]/30 via-transparent to-transparent" />

                {/* Accessible Pause/Play Control for Auto-Advancing Slideshow (WCAG 2.2.2) */}
                <button
                  type="button"
                  onClick={() => setIsSlideshowPaused((prev) => !prev)}
                  aria-label={isSlideshowPaused ? 'Play slideshow' : 'Pause slideshow'}
                  className="absolute right-4 bottom-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#1d3a32]/80 text-[#f3ebdd] backdrop-blur-md transition-colors hover:bg-[#c26a45] cursor-pointer"
                >
                  {isSlideshowPaused ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Rotating Circular Seal Badge */}
              <div className="absolute -left-6 bottom-10 z-10 flex h-32 w-32 items-center justify-center rounded-full bg-[#c26a45] text-[#f3ebdd] shadow-[0_20px_40px_-15px_rgba(194,106,69,0.65)] sm:-left-12 sm:h-36 sm:w-36">
                <svg
                  viewBox="0 0 150 150"
                  className="absolute inset-0 h-full w-full animate-spin-slow"
                >
                  <defs>
                    <path
                      id="circleSeal"
                      d="M75,75 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0"
                    />
                  </defs>
                  <text className="fill-[#f3ebdd] font-sans text-[10.5px] font-bold tracking-[3px] uppercase">
                    <textPath href="#circleSeal">{t.hero.badgeText}</textPath>
                  </text>
                </svg>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ISLAND_MEDIA.favicon}
                  alt="4 Elements emblem"
                  className="h-12 w-12 brightness-0 invert"
                />
              </div>

              {/* Floating Clifftop Chip */}
              <div className="animate-bob absolute -right-3 top-[14%] z-10 flex items-center gap-3 rounded-2xl bg-[#fbf7f0]/95 px-4 py-3 shadow-xl backdrop-blur-md border border-[#e8dcc7] sm:-right-6">
                <b className="font-serif text-3xl font-normal text-[#3f8f8a] leading-none">
                  {t.hero.chipValue}
                </b>
                <span className="text-xs leading-tight text-[#5d6b66]">
                  {t.hero.chipLabel1}
                  <br />
                  {t.hero.chipLabel2}
                </span>
              </div>
            </div>
          </div>

          {/* Overlapping Quick Booking Bar */}
          <div className="mt-12 md:mt-14">
            <BookingBar selectedUid={bookingUnitUid} />
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. ORGANIC WAVE INTO DEEP JUNGLE INTRO & 4 PILLARS
      ==================================================================== */}
      <svg
        className="-mb-px block h-16 w-full"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
      >
        <path
          fill="#1d3a32"
          d="M0,40 C240,70 480,10 720,40 C960,70 1200,10 1440,40 L1440,80 L0,80 Z"
        />
      </svg>

      <section className="bg-[#1d3a32] py-20 text-[#f3ebdd] md:py-28">
        <div className="mx-auto max-w-[1260px] px-5">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.25fr]">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.namaste}
                alt="Namaste"
                className="mb-6 w-28 brightness-0 invert opacity-75"
              />
              <h2 className="font-serif text-4xl font-light leading-[1.08] text-[#f3ebdd] sm:text-5xl">
                {t.intro.titlePre}{' '}
                <em className="italic text-[#b98f4e]">{t.intro.titleEm}</em>
              </h2>
            </div>

            <p className="text-base leading-relaxed text-[#f3ebdd]/80 md:text-lg">
              {t.intro.description}
            </p>
          </div>

          {/* 4 Element Pillars */}
          <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-[#f3ebdd]/15 bg-[#1d3a32] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:bg-[#264a40]">
              <Droplets className="mb-4 h-8 w-8 stroke-[1.4] text-[#b98f4e]" />
              <h3 className="font-serif text-2xl font-light text-[#f3ebdd]">
                {t.intro.pillars.water.title}
              </h3>
              <p className="mt-2 text-sm text-[#f3ebdd]/70">
                {t.intro.pillars.water.desc}
              </p>
            </div>

            <div className="rounded-3xl border border-[#f3ebdd]/15 bg-[#1d3a32] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:bg-[#264a40]">
              <Flame className="mb-4 h-8 w-8 stroke-[1.4] text-[#b98f4e]" />
              <h3 className="font-serif text-2xl font-light text-[#f3ebdd]">
                {t.intro.pillars.fire.title}
              </h3>
              <p className="mt-2 text-sm text-[#f3ebdd]/70">
                {t.intro.pillars.fire.desc}
              </p>
            </div>

            <div className="rounded-3xl border border-[#f3ebdd]/15 bg-[#1d3a32] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:bg-[#264a40]">
              <Wind className="mb-4 h-8 w-8 stroke-[1.4] text-[#b98f4e]" />
              <h3 className="font-serif text-2xl font-light text-[#f3ebdd]">
                {t.intro.pillars.air.title}
              </h3>
              <p className="mt-2 text-sm text-[#f3ebdd]/70">
                {t.intro.pillars.air.desc}
              </p>
            </div>

            <div className="rounded-3xl border border-[#f3ebdd]/15 bg-[#1d3a32] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:bg-[#264a40]">
              <Trees className="mb-4 h-8 w-8 stroke-[1.4] text-[#b98f4e]" />
              <h3 className="font-serif text-2xl font-light text-[#f3ebdd]">
                {t.intro.pillars.earth.title}
              </h3>
              <p className="mt-2 text-sm text-[#f3ebdd]/70">
                {t.intro.pillars.earth.desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      <svg
        className="-mt-px block h-16 w-full rotate-180"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
      >
        <path
          fill="#1d3a32"
          d="M0,40 C240,70 480,10 720,40 C960,70 1200,10 1440,40 L1440,80 L0,80 Z"
        />
      </svg>

      {/* ====================================================================
          3. THE RESORT & BALINESE DESIGN
      ==================================================================== */}
      <section id="resort" className="reveal-on-scroll py-24 md:py-32">
        <div className="mx-auto max-w-[1260px] px-5">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Top Left Copy */}
            <div className="space-y-5 lg:col-span-5">
              <span className="island-kicker">{t.resort.kicker1}</span>
              <h2 className="font-serif text-4xl font-light leading-[1.06] text-[#1a2421] sm:text-5xl">
                {t.resort.title1Pre}{' '}
                <em className="italic text-[#c26a45]">{t.resort.title1Em}</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {t.resort.p1}
              </p>
              <p className="text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {t.resort.p2}
              </p>
            </div>

            {/* Top Right Image */}
            <div className="group overflow-hidden rounded-[28px] shadow-xl lg:col-span-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.resort}
                alt="4 Elements Resort View"
                loading="lazy"
                decoding="async"
                className="aspect-[5/4] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            </div>

            {/* Bottom Left Arch Image */}
            <div className="group overflow-hidden rounded-t-full rounded-b-[24px] shadow-xl lg:col-span-4 lg:mt-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ISLAND_MEDIA.design}
                alt="Balinese Craftsmanship"
                loading="lazy"
                decoding="async"
                className="aspect-[3/4] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            </div>

            {/* Bottom Right Design Copy & Materials */}
            <div className="space-y-5 lg:col-span-7 lg:col-start-6 lg:mt-10">
              <span className="island-kicker">{t.resort.kicker2}</span>
              <h2 className="font-serif text-4xl font-light leading-[1.06] text-[#1a2421] sm:text-5xl">
                {t.resort.title2Pre}{' '}
                <em className="italic text-[#c26a45]">{t.resort.title2Em}</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {t.resort.p3}
              </p>
              <p className="text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {t.resort.p4}
              </p>
              <div className="flex flex-wrap gap-2 pt-3">
                {t.resort.materials.map((mat, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-[#fbf7f0] px-4 py-2 text-xs font-medium text-[#1d3a32] shadow-sm border border-[#e8dcc7]"
                  >
                    {mat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. INTERACTIVE 7-UNIT ELEMENT SHOWCASE
      ==================================================================== */}
      <VillasShowcase
        onOpenLightbox={openLightbox}
        onSelectUnitForBooking={handleSelectUnitForBooking}
      />

      {/* ====================================================================
          5. FULL-BLEED PRIVATE BEACH SECTION
      ==================================================================== */}
      <section className="cv-section relative flex min-h-[82vh] items-end overflow-hidden py-24 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ISLAND_MEDIA.beach}
          alt="Private Reef-Protected Beach"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1e1a]/90 via-[#0f1e1a]/30 to-transparent" />

        <div className="relative z-10 mx-auto grid w-full max-w-[1260px] grid-cols-1 items-end gap-12 px-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5">
            <span className="island-kicker light">{t.beach.kicker}</span>
            <h2 className="font-serif text-4xl font-light leading-[1.06] text-white sm:text-5xl md:text-6xl">
              {t.beach.titlePre}{' '}
              <em className="italic text-[#b98f4e]">{t.beach.titleEm}</em>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-white/85">
              {t.beach.description}
            </p>
          </div>

          <div className="rounded-3xl border border-white/20 bg-white/10 p-7 backdrop-blur-xl shadow-2xl">
            {t.beach.rows.map((row, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between border-b border-white/15 py-3.5 text-sm last:border-0"
              >
                <span className="text-white/85">{row.label}</span>
                <b className="font-serif text-lg font-normal text-[#e0b56a]">
                  {row.value}
                </b>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          6. THE DESTINATION: CONTADORA ISLAND & HOW TO GET THERE
      ==================================================================== */}
      <section id="destination" className="cv-section reveal-on-scroll py-24 md:py-32">
        <div className="mx-auto max-w-[1260px] px-5">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
            {/* Timeline */}
            <div>
              <span className="island-kicker">{t.destination.kicker}</span>
              <h2 className="mt-4 font-serif text-4xl font-light leading-[1.06] text-[#1a2421] sm:text-5xl">
                {t.destination.titlePre}{' '}
                <em className="italic text-[#c26a45]">
                  {t.destination.titleEm}
                </em>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {t.destination.description}
              </p>

              <div className="relative mt-10 space-y-8 border-l-2 border-[#e8dcc7] pl-8">
                {t.destination.timeline.map((item, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-2 border-[#c26a45] bg-[#f3ebdd]" />
                    <small className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c26a45]">
                      {item.era}
                    </small>
                    <h3 className="mt-1 font-serif text-2xl font-light text-[#1a2421]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5d6b66]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Dual Overlapping Images */}
            <div className="relative min-h-[480px] sm:min-h-[600px]">
              <div className="absolute right-0 top-0 w-[72%] overflow-hidden rounded-t-full rounded-b-[24px] shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ISLAND_MEDIA.destinationA}
                  alt="Contadora Tides"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
              <div className="absolute bottom-0 left-0 w-[54%] overflow-hidden rounded-[24px] border-8 border-[#f3ebdd] shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ISLAND_MEDIA.destinationB}
                  alt="Pearl Islands"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4 Travel Cards */}
          <div className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Plane, card: t.destination.travelCards[0] },
              { icon: Compass, card: t.destination.travelCards[1] },
              { icon: Ship, card: t.destination.travelCards[2] },
              { icon: Anchor, card: t.destination.travelCards[3] },
            ].map(({ icon: Icon, card }, idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-[#fbf7f0] p-7 shadow-sm border border-[#e8dcc7] transition-all duration-500 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1d3a32] text-[#b98f4e]">
                  <Icon className="h-5 w-5" />
                </div>
                <b className="block font-serif text-4xl font-normal text-[#c26a45] leading-none">
                  {card.time}
                </b>
                <h3 className="mt-3 font-serif text-xl font-normal text-[#1a2421]">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5d6b66]">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Map Wide Banner */}
          <div className="relative mt-6 overflow-hidden rounded-3xl bg-white shadow-md border border-[#e8dcc7]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.map}
              alt="Contadora Island Map"
              loading="lazy"
              decoding="async"
              className="max-h-[400px] w-full object-cover"
            />
            <a
              href={ISLAND_MEDIA.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group absolute bottom-5 right-5 inline-flex items-center gap-2.5 rounded-full bg-[#1d3a32] py-2.5 pl-6 pr-3 text-xs font-medium text-[#f3ebdd] shadow-xl transition-all hover:bg-[#142a24]"
            >
              <span>{t.destination.mapsBtn}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>

          <p className="mt-5 text-center text-sm text-[#5d6b66]">
            {t.destination.arrivalNote}
          </p>
        </div>
      </section>

      {/* ====================================================================
          7. WEDDINGS & PRIVATE EVENTS
      ==================================================================== */}
      <div className="cv-section reveal-on-scroll mx-auto max-w-[1260px] px-4">
        <section
          id="events"
          className="rounded-[48px] bg-[#1d3a32] px-6 py-20 text-[#f3ebdd] md:px-14 md:py-28"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="island-kicker light">{t.events.kicker}</span>
              <h2 className="mt-4 font-serif text-4xl font-light text-[#f3ebdd] sm:text-5xl md:text-6xl">
                {t.events.titlePre}{' '}
                <em className="italic text-[#b98f4e]">{t.events.titleEm}</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#f3ebdd]/75 md:text-base">
              {t.events.subtitle}
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { img: ISLAND_MEDIA.wedding1, card: t.events.cards[0] },
              { img: ISLAND_MEDIA.wedding2, card: t.events.cards[1] },
              { img: ISLAND_MEDIA.wedding3, card: t.events.cards[2] },
            ].map(({ img, card }, idx) => (
              <div
                key={idx}
                className="group relative flex min-h-[440px] items-end overflow-hidden rounded-[28px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={card.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f1e1a]/95 via-[#0f1e1a]/30 to-transparent" />
                <div className="relative z-10 p-7">
                  <h3 className="font-serif text-3xl font-light text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href="#contact"
              className="group inline-flex items-center gap-3 rounded-full bg-[#f3ebdd] py-3 pl-7 pr-3 text-sm font-medium text-[#1d3a32] transition-all hover:bg-white shadow-lg"
            >
              <span>{t.events.cta}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-300 group-hover:-rotate-45">
                <ArrowRight className="h-4 w-4" />
              </span>
            </a>
          </div>
        </section>
      </div>

      {/* ====================================================================
          8. MASONRY GALLERY (POSTCARDS FROM CONTADORA)
      ==================================================================== */}
      <section id="gallery" className="cv-section py-24 md:py-32">
        <div className="mx-auto max-w-[1260px] px-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="island-kicker">{t.gallery.kicker}</span>
              <h2 className="mt-4 font-serif text-4xl font-light text-[#1a2421] sm:text-5xl">
                {t.gallery.titlePre}{' '}
                <em className="italic text-[#c26a45]">{t.gallery.titleEm}</em>
              </h2>
            </div>

            <a
              href={ISLAND_MEDIA.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#1d3a32] px-6 py-2.5 text-sm font-medium text-[#1d3a32] transition-colors hover:bg-[#1d3a32] hover:text-[#f3ebdd]"
            >
              <Instagram className="h-4 w-4" />
              <span>@contadora4elements</span>
            </a>
          </div>

          <div className="mt-12 columns-1 gap-3.5 sm:columns-2 md:columns-3 lg:columns-4">
            {ISLAND_MEDIA.gallery.map((src, idx) => (
              <figure
                key={idx}
                onClick={() => openLightbox(ISLAND_MEDIA.gallery, idx)}
                className="group relative mb-3.5 break-inside-avoid overflow-hidden rounded-2xl cursor-zoom-in shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`4 Elements Contadora - ${idx + 1}`}
                  loading="lazy"
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 flex h-9 w-9 scale-0 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] shadow-md transition-transform duration-300 group-hover:scale-100">
                  <Plus className="h-4 w-4" />
                </span>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          9. SOCIAL AWARENESS: THE ORPHAN STARFISH FOUNDATION
      ==================================================================== */}
      <section className="cv-section reveal-on-scroll pb-24">
        <div className="mx-auto max-w-[1260px] px-5">
          <div className="grid grid-cols-1 overflow-hidden rounded-[40px] bg-[#c26a45] text-white shadow-xl lg:grid-cols-[1fr_1.4fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.social}
              alt="The Orphan Starfish Foundation"
              loading="lazy"
              decoding="async"
              className="h-full min-h-[340px] w-full object-cover"
            />
            <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12 md:p-16">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/90">
                {t.givingBack.kicker}
              </span>
              <h2 className="font-serif text-3xl font-light text-white sm:text-5xl">
                {t.givingBack.titlePre}{' '}
                <em className="italic underline decoration-white/40 underline-offset-8">
                  {t.givingBack.titleEm}
                </em>
              </h2>
              <p className="text-sm leading-relaxed text-white/90 md:text-base">
                {t.givingBack.p1}
              </p>
              <p className="text-sm leading-relaxed text-white/90 md:text-base">
                {t.givingBack.p2}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          10. CONTACT & SUPABASE INQUIRY FORM
      ==================================================================== */}
      <section id="contact" className="pb-28">
        <div className="mx-auto max-w-[1260px] px-5">
          <div className="grid grid-cols-1 gap-12 rounded-[40px] bg-[#fbf7f0] p-8 shadow-sm border border-[#e8dcc7] sm:p-12 md:p-16 lg:grid-cols-[1fr_1.3fr]">
            <div className="space-y-6">
              <span className="island-kicker">{t.contact.kicker}</span>
              <h2 className="font-serif text-4xl font-light text-[#1a2421] sm:text-5xl">
                {t.contact.titlePre}{' '}
                <em className="italic text-[#c26a45]">{t.contact.titleEm}</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {t.contact.subtitle}
              </p>

              <div className="divide-y divide-[#e8dcc7] pt-4">
                <a
                  href="#booking-bar"
                  className="flex items-center gap-4 py-4 font-medium text-[#1d3a32] transition-all hover:pl-2 hover:text-[#c26a45]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3ebdd]">
                    <Calendar className="h-4 w-4 text-[#c26a45]" />
                  </span>
                  <span>{t.contact.linkCheckAvail}</span>
                </a>
                <a
                  href={ISLAND_MEDIA.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 py-4 font-medium text-[#1d3a32] transition-all hover:pl-2 hover:text-[#c26a45]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3ebdd]">
                    <Instagram className="h-4 w-4 text-[#c26a45]" />
                  </span>
                  <span>@contadora4elements</span>
                </a>
                <a
                  href={ISLAND_MEDIA.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 py-4 font-medium text-[#1d3a32] transition-all hover:pl-2 hover:text-[#c26a45]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3ebdd]">
                    <MapPin className="h-4 w-4 text-[#c26a45]" />
                  </span>
                  <span>{t.contact.linkLocation}</span>
                </a>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#1d3a32] uppercase">
                  {t.contact.firstName}
                </label>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-2xl border-2 border-transparent bg-[#f3ebdd] px-4 py-3.5 text-sm text-[#1a2421] outline-none transition-colors focus:border-[#3f8f8a] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#1d3a32] uppercase">
                  {t.contact.lastName}
                </label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-2xl border-2 border-transparent bg-[#f3ebdd] px-4 py-3.5 text-sm text-[#1a2421] outline-none transition-colors focus:border-[#3f8f8a] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#1d3a32] uppercase">
                  {t.contact.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border-2 border-transparent bg-[#f3ebdd] px-4 py-3.5 text-sm text-[#1a2421] outline-none transition-colors focus:border-[#3f8f8a] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#1d3a32] uppercase">
                  {t.contact.phone}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-2xl border-2 border-transparent bg-[#f3ebdd] px-4 py-3.5 text-sm text-[#1a2421] outline-none transition-colors focus:border-[#3f8f8a] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setBookingType('personal')}
                  className={`rounded-2xl border-2 py-3 text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                    bookingType === 'personal'
                      ? 'border-[#1d3a32] bg-[#1d3a32] text-[#f3ebdd]'
                      : 'border-[#e8dcc7] bg-white text-[#1d3a32]'
                  }`}
                >
                  {t.contact.personalBooking}
                </button>
                <button
                  type="button"
                  onClick={() => setBookingType('agent')}
                  className={`rounded-2xl border-2 py-3 text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                    bookingType === 'agent'
                      ? 'border-[#1d3a32] bg-[#1d3a32] text-[#f3ebdd]'
                      : 'border-[#e8dcc7] bg-white text-[#1d3a32]'
                  }`}
                >
                  {t.contact.travelAgent}
                </button>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#1d3a32] uppercase">
                  {t.contact.message}
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full resize-y rounded-2xl border-2 border-transparent bg-[#f3ebdd] px-4 py-3.5 text-sm text-[#1a2421] outline-none transition-colors focus:border-[#3f8f8a] focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2 flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#1d3a32] py-3 pl-7 pr-3 text-sm font-medium text-[#f3ebdd] transition-all hover:bg-[#142a24] disabled:opacity-60 cursor-pointer"
                >
                  <span>{submitting ? t.contact.sending : t.contact.submit}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-300 group-hover:translate-x-1">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>

                {submitted && (
                  <p className="text-sm font-medium text-[#3f8f8a]">
                    {t.contact.successMsg}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <Lightbox
        images={lbImages}
        currentIndex={lbIndex}
        onClose={() => setLbIndex(null)}
        onNavigate={setLbIndex}
      />
    </div>
  )
}
