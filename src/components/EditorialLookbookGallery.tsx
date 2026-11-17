'use client'

import React, { useState } from 'react'
import { useLanguage } from '@/context/language-context'
import { ISLAND_MEDIA } from '@/lib/constants/island-content'
import { Locale } from '@/lib/i18n/translations'
import {
  Droplets,
  Flame,
  Wind,
  Trees,
  Instagram,
  Maximize2,
  Plus,
} from 'lucide-react'

type ElementKey = 'water' | 'fire' | 'air' | 'earth'

interface LookbookChapter {
  key: ElementKey
  number: string
  label: Record<Locale, string>
  subtitle: Record<Locale, string>
  arch: { src: string; caption: Record<Locale, string>; galleryIndex: number }
  wide: { src: string; caption: Record<Locale, string>; galleryIndex: number }
  satellites: [
    { src: string; caption: Record<Locale, string>; galleryIndex: number },
    { src: string; caption: Record<Locale, string>; galleryIndex: number }
  ]
}

const LOOKBOOK_CHAPTERS: LookbookChapter[] = [
  {
    key: 'water',
    number: '01',
    label: { es: 'Agua', en: 'Water', pt: 'Água' },
    subtitle: {
      es: 'Arrecife turquesa, piscina infinita y cala privada',
      en: 'Turquoise reef cove, infinity pool & private shore',
      pt: 'Enseada de recife turquesa, piscina infinita e praia privada',
    },
    arch: {
      src: ISLAND_MEDIA.gallery[2], // beach1.jpeg
      caption: {
        es: 'Playa privada protegida por arrecife',
        en: 'Reef-protected private sand cove',
        pt: 'Praia privada protegida por recife',
      },
      galleryIndex: 2,
    },
    wide: {
      src: ISLAND_MEDIA.gallery[0], // DJI_0001a-new2
      caption: {
        es: 'Aguas cristalinas del Archipiélago de Las Perlas',
        en: 'Crystal turquoise waters of the Pearl Islands',
        pt: 'Águas cristalinas do Arquipélago das Pérolas',
      },
      galleryIndex: 0,
    },
    satellites: [
      {
        src: ISLAND_MEDIA.gallery[4], // 3C0A0213
        caption: {
          es: 'Piscina central frente a las villas',
          en: 'Central infinity pool by the villas',
          pt: 'Piscina central em frente às villas',
        },
        galleryIndex: 4,
      },
      {
        src: ISLAND_MEDIA.gallery[1], // 3C0A0390_ret
        caption: {
          es: 'Reflejos del Pacífico al mediodía',
          en: 'Midday Pacific horizon',
          pt: 'Horizonte do Pacífico ao meio-dia',
        },
        galleryIndex: 1,
      },
    ],
  },
  {
    key: 'fire',
    number: '02',
    label: { es: 'Fuego', en: 'Fire', pt: 'Fogo' },
    subtitle: {
      es: 'Fogata nocturna en la arena, jacuzzi iluminado y atardeceres',
      en: 'Beachfront bonfire nights, illuminated Jacuzzi & golden hour',
      pt: 'Fogueira na areia sob as estrelas, jacuzzi e entardeceres',
    },
    arch: {
      src: ISLAND_MEDIA.gallery[12], // DJI_0030 aerial dusk
      caption: {
        es: 'Villas iluminadas al caer la noche',
        en: 'Illuminated villas at twilight',
        pt: 'Villas iluminadas ao entardecer',
      },
      galleryIndex: 12,
    },
    wide: {
      src: ISLAND_MEDIA.gallery[16], // bonfire overhead / beach
      caption: {
        es: 'Noches de fogata en el Beach Club privado',
        en: 'Bonfire evenings at the private Beach Club',
        pt: 'Noites de fogueira no Beach Club privado',
      },
      galleryIndex: 16,
    },
    satellites: [
      {
        src: ISLAND_MEDIA.gallery[9], // 3C0A0584
        caption: {
          es: 'Jacuzzi panorámico nocturno',
          en: 'Evening panoramic Jacuzzi',
          pt: 'Jacuzzi panorâmica noturna',
        },
        galleryIndex: 9,
      },
      {
        src: ISLAND_MEDIA.gallery[18], // wedding sunset
        caption: {
          es: 'Celebraciones doradas frente al mar',
          en: 'Golden hour oceanfront celebrations',
          pt: 'Celebrações douradas à beira-mar',
        },
        galleryIndex: 18,
      },
    ],
  },
  {
    key: 'air',
    number: '03',
    label: { es: 'Aire', en: 'Air', pt: 'Ar' },
    subtitle: {
      es: 'Acantilado de 6 metros, brisa constante y vistas aéreas',
      en: '6-meter clifftop elevation, ocean breezes & aerial perspectives',
      pt: 'Falésia de 6 metros, brisa constante e perspectivas aéreas',
    },
    arch: {
      src: ISLAND_MEDIA.gallery[11], // DJI_0029
      caption: {
        es: 'Sobre el dosel tropical de Contadora',
        en: 'Perched above Contadora’s tropical canopy',
        pt: 'Sobre a copa tropical de Contadora',
      },
      galleryIndex: 11,
    },
    wide: {
      src: ISLAND_MEDIA.gallery[15], // DJI_0036
      caption: {
        es: 'Vista aérea completa del complejo boutique',
        en: 'Full aerial overview of the Eco-Luxe compound',
        pt: 'Vista aérea completa do complexo Eco-Luxe',
      },
      galleryIndex: 15,
    },
    satellites: [
      {
        src: ISLAND_MEDIA.gallery[7], // 3C0A0546
        caption: {
          es: 'Terrazas abiertas a la brisa marina',
          en: 'Open terraces catching ocean breezes',
          pt: 'Terraços abertos à brisa marinha',
        },
        galleryIndex: 7,
      },
      {
        src: ISLAND_MEDIA.gallery[10], // 3C0A0607
        caption: {
          es: 'Salones elevados en madera noble',
          en: 'Elevated hardwood lounge suites',
          pt: 'Suítes elevadas em madeira nobre',
        },
        galleryIndex: 10,
      },
    ],
  },
  {
    key: 'earth',
    number: '04',
    label: { es: 'Tierra', en: 'Earth', pt: 'Terra' },
    subtitle: {
      es: 'Piedra volcánica tallada en Bali, jardines zen y teca Bangkirai',
      en: 'Hand-carved Balinese stone, meditation gardens & Bangkirai teak',
      pt: 'Pedra vulcânica esculpida em Bali, jardins zen e teca Bangkirai',
    },
    arch: {
      src: ISLAND_MEDIA.gallery[13], // 3C0A9977
      caption: {
        es: 'Arquitectura orgánica traída desde Bali',
        en: 'Authentic craftsmanship brought from Bali',
        pt: 'Artesanato autêntico trazido de Bali',
      },
      galleryIndex: 13,
    },
    wide: {
      src: ISLAND_MEDIA.gallery[5], // 3C0A0571
      caption: {
        es: 'Senderos y jardines botánicos de meditación',
        en: 'Botanical meditation pathways & stonework',
        pt: 'Jardins botânicos e trilhas de meditação',
      },
      galleryIndex: 5,
    },
    satellites: [
      {
        src: ISLAND_MEDIA.gallery[6], // 3C0A0409
        caption: {
          es: 'Esculturas en piedra volcánica',
          en: 'Hand-carved volcanic stone sculptures',
          pt: 'Esculturas em pedra vulcânica',
        },
        galleryIndex: 6,
      },
      {
        src: ISLAND_MEDIA.gallery[8], // resort1
        caption: {
          es: 'Santuario integrado con la selva insular',
          en: 'Sanctuary nestled into island nature',
          pt: 'Santuário integrado à natureza da ilha',
        },
        galleryIndex: 8,
      },
    ],
  },
]

interface EditorialLookbookGalleryProps {
  onOpenLightbox: (images: string[], startIndex: number) => void
}

export function EditorialLookbookGallery({
  onOpenLightbox,
}: EditorialLookbookGalleryProps) {
  const { locale, t } = useLanguage()
  const [activeElement, setActiveElement] = useState<ElementKey>('water')

  const chapter =
    LOOKBOOK_CHAPTERS.find((c) => c.key === activeElement) ||
    LOOKBOOK_CHAPTERS[0]

  const getIcon = (key: ElementKey) => {
    switch (key) {
      case 'water':
        return <Droplets className="h-3.5 w-3.5" />
      case 'fire':
        return <Flame className="h-3.5 w-3.5" />
      case 'air':
        return <Wind className="h-3.5 w-3.5" />
      case 'earth':
        return <Trees className="h-3.5 w-3.5" />
    }
  }

  const exploreAllText = {
    es: `Ver las ${ISLAND_MEDIA.gallery.length} Postales`,
    en: `Explore all ${ISLAND_MEDIA.gallery.length} Postcards`,
    pt: `Ver todos os ${ISLAND_MEDIA.gallery.length} Cartões`,
  }[locale]

  return (
    <section id="gallery" className="cv-section py-24 md:py-32">
      <div className="mx-auto max-w-[1260px] px-5">
        {/* Top Editorial Header + Element Filter Pills */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <span className="island-kicker">{t.gallery.kicker}</span>
            <h2 className="mt-4 font-serif text-4xl font-light text-[#1a2421] sm:text-5xl">
              {t.gallery.titlePre}{' '}
              <em className="italic text-[#c26a45]">{t.gallery.titleEm}</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#5d6b66] md:text-base">
              {chapter.subtitle[locale]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Element Selector Pills */}
            <div
              role="tablist"
              aria-label="Gallery elements"
              className="flex flex-wrap gap-1.5 rounded-full bg-[#fbf7f0] p-1.5 border border-[#e8dcc7] shadow-sm"
            >
              {LOOKBOOK_CHAPTERS.map((c) => {
                const isActive = c.key === activeElement
                return (
                  <button
                    key={c.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveElement(c.key)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#1d3a32] text-[#f3ebdd] shadow-md'
                        : 'text-[#1d3a32] hover:bg-[#f3ebdd]'
                    }`}
                  >
                    {getIcon(c.key)}
                    <span>{c.label[locale]}</span>
                  </button>
                )
              })}
            </div>

            <a
              href={ISLAND_MEDIA.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#1d3a32]/30 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#1d3a32] transition-colors hover:bg-[#1d3a32] hover:text-[#f3ebdd]"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>@contadora4elements</span>
            </a>
          </div>
        </div>

        {/* Lookbook Magazine Spread (12-col Asymmetric Composition) */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left Protagonist Balinese Arch Frame */}
          <div className="relative lg:col-span-5">
            <div className="pointer-events-none absolute -inset-2.5 rounded-t-full rounded-b-[32px] border border-[#b98f4e]/45" />
            <figure
              onClick={() =>
                onOpenLightbox(ISLAND_MEDIA.gallery, chapter.arch.galleryIndex)
              }
              className="group relative h-full min-h-[420px] cursor-zoom-in overflow-hidden rounded-t-full rounded-b-[28px] bg-[#e8dcc7] shadow-xl lg:min-h-[540px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={chapter.arch.src}
                alt={chapter.arch.caption[locale]}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142a24]/85 via-[#142a24]/15 to-transparent" />

              <span className="absolute right-6 top-10 flex h-10 w-10 scale-90 items-center justify-center rounded-full bg-[#fbf7f0]/90 text-[#1d3a32] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                <Plus className="h-4 w-4" />
              </span>

              <figcaption className="absolute inset-x-0 bottom-0 p-8 text-white">
                <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-[#e0b56a]">
                  {chapter.number} · {chapter.label[locale]}
                </span>
                <p className="mt-1.5 font-serif text-2xl font-light italic leading-snug text-white">
                  {chapter.arch.caption[locale]}
                </p>
              </figcaption>
            </figure>
          </div>

          {/* Right 7-Col Editorial Stack */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7 lg:grid-rows-[1.15fr_1fr]">
            {/* Top Panoramic Frame */}
            <figure
              onClick={() =>
                onOpenLightbox(ISLAND_MEDIA.gallery, chapter.wide.galleryIndex)
              }
              className="group relative min-h-[250px] cursor-zoom-in overflow-hidden rounded-[28px] bg-[#e8dcc7] shadow-lg sm:col-span-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={chapter.wide.src}
                alt={chapter.wide.caption[locale]}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142a24]/80 via-transparent to-transparent" />

              <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#fbf7f0]/90 text-[#1d3a32] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>

              <figcaption className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-white">
                <p className="font-serif text-xl font-light italic sm:text-2xl">
                  {chapter.wide.caption[locale]}
                </p>
              </figcaption>
            </figure>

            {/* Bottom 2 Satellite Detail Frames */}
            {chapter.satellites.map((sat, idx) => (
              <figure
                key={idx}
                onClick={() =>
                  onOpenLightbox(ISLAND_MEDIA.gallery, sat.galleryIndex)
                }
                className="group relative min-h-[210px] cursor-zoom-in overflow-hidden rounded-[24px] bg-[#e8dcc7] shadow-md"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sat.src}
                  alt={sat.caption[locale]}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142a24]/80 via-transparent to-transparent" />

                <span className="absolute right-4 top-4 flex h-9 w-9 scale-90 items-center justify-center rounded-full bg-[#fbf7f0]/90 text-[#1d3a32] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                  <Plus className="h-4 w-4" />
                </span>

                <figcaption className="absolute bottom-4 left-5 right-5 text-white">
                  <p className="font-serif text-base font-light italic leading-snug">
                    {sat.caption[locale]}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Explore Full 20-Postcard Collection CTA */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => onOpenLightbox(ISLAND_MEDIA.gallery, 0)}
            className="group inline-flex items-center gap-3 rounded-full bg-[#1d3a32] py-3 pl-7 pr-3 text-sm font-medium text-[#f3ebdd] shadow-lg transition-all hover:bg-[#142a24] cursor-pointer"
          >
            <span>{exploreAllText}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c26a45] text-white transition-transform duration-300 group-hover:scale-110">
              <Maximize2 className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
