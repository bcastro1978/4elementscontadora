'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import { SCOPED_UNITS_RICH } from '@/lib/constants/island-content'
import { ArrowRight, Maximize2, Check, ChevronDown, ChevronUp } from 'lucide-react'

interface VillasShowcaseProps {
  onOpenLightbox: (images: string[], startIndex: number) => void
  onSelectUnitForBooking: (hostfullyUid: string) => void
}

export function VillasShowcase({
  onOpenLightbox,
  onSelectUnitForBooking,
}: VillasShowcaseProps) {
  const { locale, t } = useLanguage()
  const [activeIndex, setActiveIndex] = useState(0)
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [showFullFeatures, setShowFullFeatures] = useState(false)

  const currentUnit = SCOPED_UNITS_RICH[activeIndex]

  const handleTabChange = (idx: number) => {
    setActiveIndex(idx)
    setActivePhotoIndex(0)
    setShowFullFeatures(false)
  }

  return (
    <section
      id="villas"
      className="relative rounded-t-[48px] bg-[#fbf7f0] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1260px] px-5">
        {/* Header & Sliding Tabs */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <span className="island-kicker">{t.villas.kicker}</span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.05] tracking-tight text-[#1a2421] sm:text-5xl md:text-6xl">
              {t.villas.titlePre}{' '}
              <em className="italic text-[#c26a45]">{t.villas.titleEm}</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#5d6b66] md:text-base">
              {t.villas.subtitle}
            </p>
          </div>

          {/* Interactive Unit Tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-3xl bg-[#f3ebdd] p-1.5 shadow-inner border border-[#e8dcc7]">
            {SCOPED_UNITS_RICH.map((unit, idx) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleTabChange(idx)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 cursor-pointer ${
                  activeIndex === idx
                    ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-md'
                    : 'text-[#1d3a32] hover:bg-[#e8dcc7]/60'
                }`}
              >
                {unit.tabLabel[locale]}
              </button>
            ))}
          </div>
        </div>

        {/* Main Stage: Image + Info */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          {/* Left: Visual Stage */}
          <div className="group relative min-h-[420px] overflow-hidden rounded-[32px] bg-[#e8dcc7] shadow-xl sm:min-h-[540px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={currentUnit.gallery[activePhotoIndex] || currentUnit.cover}
              src={currentUnit.gallery[activePhotoIndex] || currentUnit.cover}
              alt={currentUnit.title[locale]}
              onClick={() => onOpenLightbox(currentUnit.gallery, activePhotoIndex)}
              className="absolute inset-0 h-full w-full cursor-zoom-in object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142a24]/60 via-transparent to-[#142a24]/25" />

            {/* Watermark Element Title */}
            <span className="pointer-events-none absolute left-7 top-6 font-serif text-5xl font-light italic text-white/90 drop-shadow-[0_4px_30px_rgba(0,0,0,0.45)] sm:text-7xl">
              {currentUnit.tabLabel[locale]}
            </span>

            {/* Expand button */}
            <button
              type="button"
              onClick={() => onOpenLightbox(currentUnit.gallery, activePhotoIndex)}
              aria-label={t.villas.viewPhotos}
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#fbf7f0]/85 text-[#1d3a32] backdrop-blur-md transition-all hover:bg-[#c26a45] hover:text-white cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
            </button>

            {/* Thumbnails strip */}
            <div className="absolute bottom-5 left-5 right-5 flex gap-2 overflow-x-auto pb-1">
              {currentUnit.gallery.slice(0, 6).map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                    activePhotoIndex === idx
                      ? 'border-white scale-105 shadow-lg'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={`${currentUnit.title[locale]} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Information Panel */}
          <div className="flex flex-col justify-between space-y-6 py-2">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="island-kicker">
                  {currentUnit.type === 'master' ? t.villas.masterTag : t.villas.unitTag}
                </span>
                <span className="rounded-full bg-[#e8dcc7]/80 px-3 py-1 font-mono text-[11px] text-[#5d6b66]">
                  UID: {currentUnit.hostfullyUid.slice(0, 8)}
                </span>
              </div>

              <h3 className="font-serif text-3xl font-light text-[#1a2421] sm:text-4xl">
                {currentUnit.title[locale]}
              </h3>

              {/* 3 Key Facts */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#f3ebdd] p-4">
                  <b className="block font-serif text-2xl font-normal text-[#1d3a32] leading-tight">
                    {currentUnit.size}
                  </b>
                  <span className="text-[11px] uppercase tracking-wider text-[#5d6b66]">
                    {t.villas.sqftLabel}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#f3ebdd] p-4">
                  <b className="block font-serif text-2xl font-normal text-[#1d3a32] leading-tight">
                    {currentUnit.maxPax}
                  </b>
                  <span className="text-[11px] uppercase tracking-wider text-[#5d6b66]">
                    {t.villas.guestsMaxLabel}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#f3ebdd] p-4">
                  <b className="block font-serif text-2xl font-normal text-[#1d3a32] leading-tight">
                    {currentUnit.bedrooms}
                  </b>
                  <span className="text-[11px] uppercase tracking-wider text-[#5d6b66]">
                    {t.villas.roomsLabel}
                  </span>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#5d6b66] md:text-base">
                {currentUnit.description[locale]}
              </p>

              {/* Quick Highlight Chips */}
              <div className="flex flex-wrap gap-2">
                {t.villas.highlights.map((feat, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-[#e8dcc7] bg-white/60 px-3.5 py-1 text-xs font-medium text-[#1d3a32]"
                  >
                    {feat}
                  </span>
                ))}
              </div>

              {/* Expandable Full Features */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowFullFeatures(!showFullFeatures)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#c26a45] underline underline-offset-4 transition-colors hover:text-[#1d3a32] cursor-pointer"
                >
                  <span>
                    {showFullFeatures ? t.villas.hideDetails : t.villas.showDetails}
                  </span>
                  {showFullFeatures ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showFullFeatures && (
                  <ul className="mt-4 grid grid-cols-1 gap-2 rounded-2xl bg-[#f3ebdd]/70 p-4 sm:grid-cols-2">
                    {currentUnit.features[locale].map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#5d6b66]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3f8f8a]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e8dcc7]">
              <button
                type="button"
                onClick={() => onSelectUnitForBooking(currentUnit.hostfullyUid)}
                className="group inline-flex items-center gap-3 rounded-full bg-[#1d3a32] py-2.5 pl-6 pr-2.5 text-sm font-medium text-[#f3ebdd] transition-all hover:bg-[#142a24] shadow-md cursor-pointer"
              >
                <span>{t.villas.checkAvailability}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-300 group-hover:-rotate-45">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>

              <Link
                href={`/propiedades/${currentUnit.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#1d3a32]/30 px-6 py-3 text-sm font-medium text-[#1d3a32] transition-colors hover:bg-[#1d3a32] hover:text-[#f3ebdd]"
              >
                {t.villas.viewPhotos}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
