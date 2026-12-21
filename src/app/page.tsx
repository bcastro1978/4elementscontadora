'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import {
  ISLAND_MEDIA,
  SCOPED_UNITS_RICH,
} from '@/lib/constants/island-content'
import { BookingBar } from '@/components/booking-bar'
import { Lightbox } from '@/components/lightbox'
import { FaqSection } from '@/components/FaqSection'
import { createClient } from '@/lib/supabase/client'

const U = 'https://4elementscontadora.com/wp-content/uploads/'

const HERO_IMAGES = [
  U + '2020/05/DJI_0041.jpg',
  U + '2020/04/3C0A0390_ret.jpg',
  U + '2020/05/beach1.jpeg',
  U + '2020/04/resort3.jpg',
  U + '2020/05/DJI_0030.jpg',
]

const FULL_FEATURES = [
  '1,300 sq ft (121 m²) across 2 stories + 3rd floor loft with direct ocean views',
  'Two private patio terraces (large pool off the back entrance and Jacuzzi off the front terrace)',
  'Grey Italian tiled bathrooms with separate rain shower and wand, toilet, hand-carved stone sinks, blow dryer, and teak trays with organic spa soaps, shampoos, conditioners & lotions',
  'Full indoor/outdoor living and dining rooms, plus full-size kitchen with stove and microwave',
  'Extra-large UHD flat-screen TVs, Cable TV & Harman Kardon Studio Sound System',
  'In-villa safe, mini-bar, in-room Lavazza coffee machines & tea bar',
  'Welcome drink & amenities, turndown service, complimentary Wi-Fi & 3:00 PM check-in',
]

const FULL_CAP = [
  'Two oversized bedrooms with king-sized adjustable base beds',
  '3rd floor loft with two Twin Size XL beds',
  'Master suite has an additional oversized hand-carved teak sofa/daybed',
  'Sleeps up to 7 guests (1,300 sq ft / 121 m²)',
]

const FLAT_FEATURES = [
  'Two-story 1,000 sq ft (93 m²) villa divided into two separate ~500 sq ft (46 m²) flats',
  'Two oversized covered private patio terraces overlooking the main pool, meditation gardens & Pacific Ocean',
  'Grey Italian tiled bathrooms with separate rain shower and wand, toilet, hand-carved stone sinks, blow dryer, and teak trays with organic spa soaps, shampoos, conditioners & lotions',
  'Mini-bar, microwave oven, in-room Lavazza coffee machines & tea bar',
  'Extra-large UHD flat-screen TVs, Cable TV, Harman Kardon Studio Sound System & in-villa safe',
  'Welcome drink & amenities, turndown service, complimentary Wi-Fi & 3:00 PM check-in',
]

const FLAT_CAP = [
  'King-sized adjustable base beds per flat + separate seating area',
  'Second-floor (Upper) master suite features an additional oversized hand-carved teak sofa/daybed',
  'Upper Flat sleeps up to 3 guests / Lower Flat sleeps up to 2 guests',
  'Area: ~500 sq ft / 46 m² per flat (1,000 sq ft / 93 m² combined)',
]

const WATER_GAL = [
  '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
  '/properties/02_VILLA_WATER/02_water4.jpg',
  '/properties/02_VILLA_WATER/03_water3.jpg',
  '/properties/02_VILLA_WATER/04_water2.jpg',
  '/properties/02_VILLA_WATER/05_water10.jpg',
]

const FIRE_GAL = [
  '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
  '/properties/03_VILLA_FIRE/02_water4.jpg',
  '/properties/03_VILLA_FIRE/03_water3.jpg',
  '/properties/03_VILLA_FIRE/04_water9.jpg',
  '/properties/03_VILLA_FIRE/05_3C0A0213-1280x853.jpg',
]

const AIR_GAL = [
  '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
  '/properties/04_FLATS_AIR/02_3C0A0546-1280x867.jpg',
  '/properties/04_FLATS_AIR/03_3C0A0584-1280x853.jpg',
  '/properties/04_FLATS_AIR/04_3C0A0521-1280x853.jpg',
  '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/07_DJI_0030.jpg',
]

const EARTH_GAL = [
  '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
  '/properties/05_FLATS_EARTH/02_3C0A0409-1280x853.jpg',
  '/properties/05_FLATS_EARTH/03_3C0A0607-1280x792.jpg',
  '/properties/05_FLATS_EARTH/04_3C0A0524-1280x853.jpg',
  '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/03_beach1.jpeg',
]

const VILLAS = [
  {
    key: 'water',
    name: 'Water',
    size: '1,300 sq ft',
    guests: 7,
    beds: '2 bedrooms + loft',
    cover: WATER_GAL[0],
    gallery: WATER_GAL,
    desc: 'This two-bedroom villa (Plus 3rd floor Loft) features two separate bedrooms (one upstairs and one down), large central indoor living and dining rooms, a private terrace off the living room, a large pool off the back entrance, and a Jacuzzi off the front terrace.',
    features: FULL_FEATURES,
    capacity: FULL_CAP,
  },
  {
    key: 'fire',
    name: 'Fire',
    size: '1,300 sq ft',
    guests: 7,
    beds: '2 bedrooms + loft',
    cover: FIRE_GAL[0],
    gallery: FIRE_GAL,
    desc: 'This two-bedroom villa (Plus 3rd floor Loft) features two separate bedrooms (one upstairs and one down), large central indoor living and dining rooms, a private terrace off the living room, a large pool off the back entrance, and a Jacuzzi off the front terrace.',
    features: FULL_FEATURES,
    capacity: FULL_CAP,
  },
  {
    key: 'air_upper',
    slug: 'air-upper-flat',
    itemKey: 'air',
    name: 'Air Upper',
    size: '500 sq ft',
    guests: 3,
    beds: '1 bedroom',
    cover: AIR_GAL[0],
    gallery: AIR_GAL,
    desc: 'Elevated upper flat (~500 sq ft) with king-size bed, handcrafted teak sofa/daybed, and oversized covered private terrace overlooking the main pool and Pacific Ocean.',
    features: FLAT_FEATURES,
    capacity: FLAT_CAP,
  },
  {
    key: 'air_lower',
    slug: 'air-lower-flat',
    itemKey: 'air',
    name: 'Air Lower',
    size: '500 sq ft',
    guests: 2,
    beds: '1 bedroom',
    cover: AIR_GAL[1] || AIR_GAL[0],
    gallery: AIR_GAL,
    desc: 'Ground-level flat (~500 sq ft) with king-size bed, private seating area, and covered terrace overlooking the main pool, meditation gardens, and Pacific Ocean.',
    features: FLAT_FEATURES,
    capacity: FLAT_CAP,
  },
  {
    key: 'earth_upper',
    slug: 'earth-upper-flat',
    itemKey: 'earth',
    name: 'Earth Upper',
    size: '500 sq ft',
    guests: 3,
    beds: '1 bedroom',
    cover: EARTH_GAL[0],
    gallery: EARTH_GAL,
    desc: 'Elevated upper flat (~500 sq ft) in organic volcanic stone tones with king-size bed, handcrafted teak daybed, and covered terrace overlooking the Pacific Ocean.',
    features: FLAT_FEATURES,
    capacity: FLAT_CAP,
  },
  {
    key: 'earth_lower',
    slug: 'earth-lower-flat',
    itemKey: 'earth',
    name: 'Earth Lower',
    size: '500 sq ft',
    guests: 2,
    beds: '1 bedroom',
    cover: EARTH_GAL[1] || EARTH_GAL[0],
    gallery: EARTH_GAL,
    desc: 'Ground-level sanctuary (~500 sq ft) with king-size bed, organic volcanic stone finishes, and direct access to meditation gardens and covered terrace.',
    features: FLAT_FEATURES,
    capacity: FLAT_CAP,
  },
  {
    key: 'compound',
    name: 'Complejo',
    size: SCOPED_UNITS_RICH[0].size,
    guests: SCOPED_UNITS_RICH[0].maxPax,
    beds: '12 bedrooms',
    cover: SCOPED_UNITS_RICH[0].cover,
    gallery: SCOPED_UNITS_RICH[0].gallery,
    desc: SCOPED_UNITS_RICH[0].description.en,
    features: SCOPED_UNITS_RICH[0].features.en,
    capacity: ['2 Villas + 4 Flats · Max 26 guests'],
  },
]

const GALLERY_POSTCARDS = [
  U + '2020/05/DJI_0001a-new2-1280x487.jpg',
  U + '2020/04/3C0A0390_ret-1024x683.jpg',
  U + '2020/05/beach1.jpeg',
  U + '2020/04/resort3-1280x853.jpg',
  U + '2020/05/resort3.jpg',
  U + '2020/04/3C0A0213-1280x853.jpg',
  U + '2020/05/3C0A0571-1280x853.jpg',
  U + '2020/04/3C0A0409-1280x853.jpg',
  U + '2020/04/3C0A0546-1280x867.jpg',
  U + '2020/05/resort1-1280x849.jpg',
  U + '2020/04/3C0A0584-1280x853.jpg',
  U + '2020/04/3C0A0607-1280x792.jpg',
  U + '2020/04/DJI_0029-1280x719.jpg',
  U + '2020/04/DJI_0030-1280x719.jpg',
  U + '2020/04/3C0A9977-1280x852.jpg',
  U + '2020/04/3C0A0521-1280x853.jpg',
  U + '2020/04/DJI_0036-1280x719.jpg',
  U + '2020/04/3C0A0524-1280x853.jpg',
  U + '2020/04/resort4-1280x853.jpg',
  U + '2020/04/3C0A0677-1280x735.jpg',
  U + '2020/05/sarani_wedding4-1280x854.jpg',
  U + '2020/05/sarani_wedding3-1280x854.jpg',
  U + '2020/05/sarani_wedding1-1280x853.jpg',
]

export default function HomePage() {
  const { locale, t } = useLanguage()

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  // Ensure hero & beach cover videos autoplay muted after hydration
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const beachVideoRef = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    for (const v of [heroVideoRef.current, beachVideoRef.current]) {
      if (!v) continue
      v.defaultMuted = true
      v.muted = true
      v.play().catch(() => { })
    }
  }, [])

  // Top progress bar
  const [progress, setProgress] = useState(0)

  // Beach parallax & Timeline scroll
  const timelineRef = useRef<HTMLDivElement>(null)
  const [timelineHeight, setTimelineHeight] = useState(0)

  // Intro scrub words
  const scrubWords = (
    t.intro.description ||
    'All of our resorts are a place for introspection, personal growth and most importantly the experience. Each and every 4 Elements resort property in its own unique way is designed to be a sanctuary for the senses and limitless discovery. Discovery from within by our guests and of each property and its unique location and its surroundings.'
  ).split(/\s+/)
  const [activeScrubIdx, setActiveScrubIdx] = useState(0)
  const scrubRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      if (docHeight > 0) {
        setProgress(window.scrollY / docHeight)
      }

      // Timeline fill line
      if (timelineRef.current) {
        const tr = timelineRef.current.getBoundingClientRect()
        const q = Math.min(
          Math.max((window.innerHeight * 0.7 - tr.top) / tr.height, 0),
          1
        )
        setTimelineHeight(q * (tr.height - 12))
      }

      // Intro scrub word lighting
      if (scrubRef.current) {
        const r = scrubRef.current.getBoundingClientRect()
        const k = Math.floor(
          Math.min(
            Math.max(
              (window.innerHeight * 0.9 - r.top) /
              (window.innerHeight * 0.45 + r.height * 0.3),
              0
            ),
            1
          ) * scrubWords.length
        )
        setActiveScrubIdx(k)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [scrubWords.length])

  // Scroll reveal IntersectionObserver
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
          }
        })
      },
      { threshold: 0.15 }
    )

    document.querySelectorAll('.up, .zoom').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Counters IntersectionObserver
  useEffect(() => {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          cio.unobserve(e.target)
          const el = e.target as HTMLElement
          const end = +(el.dataset.n || 0)
          const pre = el.dataset.pre || ''
          const suf = el.dataset.suf || ''
          const t0 = performance.now()
          function f(t: number) {
            const p = Math.min((t - t0) / 1400, 1)
            el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))) + suf
            if (p < 1) requestAnimationFrame(f)
          }
          requestAnimationFrame(f)
        })
      },
      { threshold: 0.6 }
    )

    document.querySelectorAll('.tcard b[data-n]').forEach((b) => cio.observe(b))
    return () => cio.disconnect()
  }, [])

  // Journey horizontal slider
  const [journeyIdx, setJourneyIdx] = useState(0)
  const journeyTrackRef = useRef<HTMLDivElement>(null)
  const journeySlides = [
    {
      img: U + '2020/05/DJI_0030.jpg',
      kicker: 'The 4 Elements · 01',
      title: 'Air',
      desc: 'Cool ocean breezes on every covered terrace.',
    },
    {
      img: U + '2020/04/resort3.jpg',
      kicker: 'The 4 Elements · 02',
      title: 'Earth',
      desc: 'Volcanic stone, Balinese hardwoods and meditation gardens.',
    },
    {
      img: U + '2020/04/3C0A0213-1280x853.jpg',
      kicker: 'The 4 Elements · 03',
      title: 'Water',
      desc: 'Pool, oversized Jacuzzi and a reef-protected private beach.',
    },
    {
      img: U + '2020/05/beach1.jpeg',
      kicker: 'The 4 Elements · 04',
      title: 'Fire',
      desc: 'Beach Club Gazebo and fire pit beneath the stars.',
    },
  ]

  const goJourney = (i: number) => {
    const nextIdx = Math.max(0, Math.min(journeySlides.length - 1, i))
    setJourneyIdx(nextIdx)
    if (journeyTrackRef.current) {
      journeyTrackRef.current.scrollTo({
        left: nextIdx * journeyTrackRef.current.clientWidth,
        behavior: 'smooth',
      })
    }
  }

  const handleJourneyScroll = () => {
    const el = journeyTrackRef.current
    if (!el || el.clientWidth === 0) return
    const idx = Math.round(el.scrollLeft / el.clientWidth)
    const clamped = Math.max(0, Math.min(journeySlides.length - 1, idx))
    if (clamped !== journeyIdx) {
      setJourneyIdx(clamped)
    }
  }

  // Villas tab switcher
  const [curVilla, setCurVilla] = useState(0)
  const [villaImg, setVillaImg] = useState(VILLAS[0].cover)
  const [imgFade, setImgFade] = useState(false)
  const [activeThumb, setActiveThumb] = useState(0)
  const [showFullFeatures, setShowFullFeatures] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  })

  const updatePill = (idx: number) => {
    if (!tabsRef.current) return
    const buttons = tabsRef.current.querySelectorAll('button')
    if (buttons[idx]) {
      const b = buttons[idx]
      setPillStyle({ left: b.offsetLeft, width: b.offsetWidth })
    }
  }

  const handleSelectVilla = (i: number) => {
    setCurVilla(i)
    setActiveThumb(0)
    setImgFade(true)
    setTimeout(() => {
      setVillaImg(VILLAS[i].cover)
      setImgFade(false)
    }, 350)
    updatePill(i)
  }

  const handleSelectThumb = (thumbIdx: number, src: string) => {
    setActiveThumb(thumbIdx)
    setImgFade(true)
    setTimeout(() => {
      setVillaImg(src)
      setImgFade(false)
    }, 350)
  }

  useEffect(() => {
    updatePill(curVilla)
    const onResize = () => updatePill(curVilla)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [curVilla])

  // Gallery carousel & lightbox
  const galleryTrackRef = useRef<HTMLDivElement>(null)
  const [gFill, setGFill] = useState({ left: 0, width: 20 })
  const [gCount, setGCount] = useState(1)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxList, setLightboxList] = useState<string[]>(GALLERY_POSTCARDS)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  const openLightbox = (list: string[], idx: number) => {
    setLightboxList(list)
    setLightboxIdx(idx)
    setLightboxOpen(true)
  }

  const handleGalleryScroll = () => {
    const gt = galleryTrackRef.current
    if (!gt) return
    const m = Math.max(gt.scrollWidth - gt.clientWidth, 1)
    const q = Math.min(Math.max(gt.scrollLeft / m, 0), 1)
    const w = Math.min(gt.clientWidth / gt.scrollWidth, 1) * 100
    setGFill({ width: w, left: q * (100 - w) })
    setGCount(Math.round(q * (GALLERY_POSTCARDS.length - 1)) + 1)
  }

  // Contact form submission
  const [formDone, setFormDone] = useState(false)
  const [formSending, setFormSending] = useState(false)
  const [isAgent, setIsAgent] = useState(false)

  const handleSubmitContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormSending(true)
    const form = e.currentTarget
    const formData = new FormData(form)

    const payload = {
      first_name: formData.get('firstName') as string,
      last_name: formData.get('lastName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      is_travel_agent: isAgent,
      message: formData.get('message') as string,
      created_at: new Date().toISOString(),
    }

    try {
      const supabase = createClient()
      await supabase.from('inquiries').insert([payload])
    } catch {
      // Fallback: proceed gracefully
    }

    setFormSending(false)
    setFormDone(true)
    form.reset()
  }

  return (
    <>
      {/* Scroll progress bar */}
      <div
        className="prog"
        id="prog"
        style={{ transform: `scaleX(${progress})` }}
      />

      {/* Hero Section */}
      <section className="hero" id="top">
        <div className="hbg" id="hbg">
          <video
            ref={heroVideoRef}
            src="/hero/hero-cover.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        </div>

        <div className="wrap">
          <div className="htxt">
            <span className="kick">{t.hero.kicker}</span>
            <h1>
              <span className="l">
                <span>{t.hero.title1}</span>
              </span>
              <span className="l">
                <span>
                  <em>{t.hero.title2}</em>
                </span>
              </span>
            </h1>
            <p className="lead">{t.hero.lead}</p>
          </div>

          <div className="bkwrap" id="book">
            <BookingBar />
          </div>
        </div>
      </section>

      {/* Intro Section */}
      <section className="intro">
        <div className="wrap">
          <div className="up">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ISLAND_MEDIA.namaste}
              alt="Namaste"
              className="namaste"
            />
            <h2>
              {t.intro.titlePre} <em>{t.intro.titleEm}</em>
            </h2>
          </div>
          <p className="up d1 scrub" ref={scrubRef}>
            {scrubWords.map((word, i) => (
              <span
                key={i}
                className={i < activeScrubIdx ? 'on' : ''}
              >
                {word}{' '}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* The 4 Elements Journey */}
      <section aria-label="The four elements" className="journey" id="journey">
        <div
          className="jtrack"
          id="jtrack"
          ref={journeyTrackRef}
          tabIndex={0}
          onScroll={handleJourneyScroll}
        >
          {journeySlides.map((slide, i) => (
            <article
              key={slide.title}
              className={`slide ${i === journeyIdx ? 'on' : ''}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.img}
                alt=""
                className="fr"
                draggable={false}
                decoding="async"
              />
              <div className="cap">
                <span className="kick">{slide.kicker}</span>
                <h2>{slide.title}</h2>
                <p>{slide.desc}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Floating motes / embers */}
        <div className="motes" id="motes">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="mote"
              style={{
                left: `${(i * 5.7) % 100}%`,
                width: `${4 + (i % 8)}px`,
                height: `${4 + (i % 8)}px`,
                animationDuration: `${9 + (i % 10)}s`,
                animationDelay: `-${(i * 1.3) % 14}s`,
              }}
            />
          ))}
        </div>

        <button
          aria-label="Previous"
          className="jarr p"
          id="jprev"
          disabled={journeyIdx === 0}
          onClick={() => goJourney(journeyIdx - 1)}
        >
          ←
        </button>
        <button
          aria-label="Next"
          className="jarr n"
          id="jnext"
          disabled={journeyIdx === journeySlides.length - 1}
          onClick={() => goJourney(journeyIdx + 1)}
        >
          →
        </button>

        <div className="jdots" id="jdots">
          {journeySlides.map((_, i) => (
            <button
              key={i}
              className={`jd ${i === journeyIdx ? 'on' : ''}`}
              onClick={() => goJourney(i)}
            />
          ))}
        </div>
      </section>

      {/* Organic Wave Divider */}
      <svg
        className="wave"
        preserveAspectRatio="none"
        style={{ transform: 'scaleY(-1)', marginTop: '-1px' }}
        viewBox="0 0 1440 80"
      >
        <path
          d="M0,40 C240,70 480,10 720,40 C960,70 1200,10 1440,40 L1440,80 L0,80 Z"
          fill="#1d3a32"
        />
      </svg>

      {/* The Resort */}
      <section className="resort" id="resort">
        <div className="wrap rgrid">
          <div className="t">
            <span className="kick up">{t.resort.kicker1}</span>
            <h2 className="up d1">
              {t.resort.title1Pre} <em>{t.resort.title1Em}</em>
            </h2>
            <p className="up d2">{t.resort.p1}</p>
            <p className="up d2">{t.resort.p2}</p>
          </div>

          <div className="m1 zoom">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={U + '2020/07/resort3-1280x863.jpg'}
              alt="Resort"
            />
          </div>

          <div className="m2 zoom">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={U + '2020/07/3C0A9977_ret-1088x1278.jpg'}
              alt="Design"
            />
          </div>

          <div className="t2">
            <span className="kick up">{t.resort.kicker2}</span>
            <h2 className="up d1">
              {t.resort.title2Pre} <em>{t.resort.title2Em}</em>
            </h2>
            <p className="up d2">{t.resort.p3}</p>
            <p className="up d2">{t.resort.p4}</p>

            <div className="mats up d3">
              {t.resort.materials.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* The Villas */}
      <section className="villas" id="villas">
        <div className="wrap">
          <div className="vtop">
            <div>
              <span className="kick up">{t.villas.kicker}</span>
              <h2 className="up d1" style={{ marginTop: '16px' }}>
                {t.villas.titlePre} <em>{t.villas.titleEm}</em>
              </h2>
            </div>

            <div className="vtabs up d2" id="vtabs" ref={tabsRef}>
              <span
                className="pillbg"
                style={{
                  left: `${pillStyle.left}px`,
                  width: `${pillStyle.width}px`,
                }}
              />
              {VILLAS.map((v, i) => (
                <button
                  key={v.key}
                  className={i === curVilla ? 'on' : ''}
                  onClick={() => handleSelectVilla(i)}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          <div className="vstage">
            <div className="vimg zoom" id="vimg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={villaImg}
                alt={VILLAS[curVilla].name}
                id="vmain"
                className={imgFade ? 'out' : ''}
              />
              <span className="el" id="vel">
                {VILLAS[curVilla].name}
              </span>
              <div className="thumbs" id="vth">
                {VILLAS[curVilla].gallery.slice(0, 5).map((g, k) => (
                  <button
                    key={g}
                    className={k === activeThumb ? 'on' : ''}
                    onClick={() => handleSelectThumb(k, g)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g} alt="" />
                  </button>
                ))}
              </div>
            </div>

            <div className="vinfo" id="vinfo">
              <div className="anim">
                {(() => {
                  const currentVilla = VILLAS[curVilla] as (typeof VILLAS)[number] & {
                    slug?: string
                    itemKey?: 'air' | 'earth'
                  }
                  const activeVillaKey = currentVilla.key as
                    | 'water'
                    | 'fire'
                    | 'air_upper'
                    | 'air_lower'
                    | 'earth_upper'
                    | 'earth_lower'
                    | 'compound'
                  const itemKey = currentVilla.itemKey
                  const masterUnit = SCOPED_UNITS_RICH[0]
                  const localizedVilla =
                    activeVillaKey === 'compound'
                      ? {
                        bedsLabel: t.villas.roomsLabel,
                        desc: masterUnit.description[locale],
                        features: masterUnit.features[locale],
                        capacity: [],
                      }
                      : activeVillaKey === 'water' || activeVillaKey === 'fire'
                        ? t.villas.items[activeVillaKey]
                        : {
                          bedsLabel:
                            locale === 'es'
                              ? 'habitación'
                              : locale === 'pt'
                                ? 'quarto'
                                : 'bedroom',
                          desc: t.bookingFlow.villaDescs[activeVillaKey],
                          features: t.villas.items[itemKey || 'air'].features,
                          capacity: t.villas.items[itemKey || 'air'].capacity,
                        }
                  const bedsCount =
                    activeVillaKey === 'compound'
                      ? String(masterUnit.bedrooms)
                      : activeVillaKey === 'water' || activeVillaKey === 'fire'
                        ? '2+1'
                        : '1'
                  return (
                    <>
                      <span className="kick">
                        {t.villas.unitLabel} 0{curVilla + 1}
                      </span>
                      <h3 style={{ marginTop: '12px' }}>
                        {t.bookingFlow.villaNames[activeVillaKey]}
                      </h3>

                      <div className="vfacts">
                        <div>
                          <b>{VILLAS[curVilla].size.replace(' sq ft', '')}</b>
                          <span>{t.villas.sqftLabel}</span>
                        </div>
                        <div>
                          <b>{VILLAS[curVilla].guests}</b>
                          <span>{t.villas.guestsMaxLabel}</span>
                        </div>
                        <div>
                          <b>{bedsCount}</b>
                          <span>{localizedVilla.bedsLabel}</span>
                        </div>
                      </div>

                      <p>{localizedVilla.desc}</p>

                      <div className="feat">
                        {t.villas.highlights.map((f) => (
                          <span key={f}>{f}</span>
                        ))}
                      </div>

                      <button
                        className="more"
                        id="more"
                        onClick={() => setShowFullFeatures(!showFullFeatures)}
                      >
                        {showFullFeatures
                          ? t.villas.hideDetails
                          : t.villas.showDetails}
                      </button>

                      <div
                        className={`full ${showFullFeatures ? 'on' : ''}`}
                        id="full"
                      >
                        <ul>
                          {localizedVilla.features
                            .concat(localizedVilla.capacity)
                            .map((f, idx) => (
                              <li key={idx}>{f}</li>
                            ))}
                        </ul>
                      </div>
                    </>
                  )
                })()}

                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    flexWrap: 'wrap',
                    marginTop: 'auto',
                  }}
                >
                  <a
                    className="btn"
                    href="#book"
                    onClick={(e) => {
                      e.preventDefault()
                      const target = document.getElementById('book')
                      target?.scrollIntoView({ behavior: 'smooth' })
                      window.dispatchEvent(
                        new CustomEvent('4el:select-villa', {
                          detail: { villa: VILLAS[curVilla].key },
                        })
                      )
                    }}
                  >
                    {t.villas.checkAvailability} <span className="ic">→</span>
                  </a>
                  <button
                    className="btn ghost"
                    id="vgal"
                    style={{
                      cursor: 'pointer',
                      font: 'inherit',
                      background: 'none',
                    }}
                    onClick={() =>
                      openLightbox(VILLAS[curVilla].gallery, activeThumb)
                    }
                  >
                    {t.villas.viewPhotos}
                  </button>
                  <Link
                    className="btn ghost"
                    href={`/propiedades/${(VILLAS[curVilla] as { slug?: string; key: string }).slug || VILLAS[curVilla].key}`}
                  >
                    {locale === 'en' ? 'View full details' : 'Ver ficha completa'}{' '}
                    <span className="ic">↗</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Beach */}
      <section className="beach">
        <video
          ref={beachVideoRef}
          src="/hero/beach-cover.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          id="bimg"
        />
        <div className="wrap">
          <div>
            <span className="kick up" style={{ color: 'var(--gold)' }}>
              {t.beach.kicker}
            </span>
            <h2 className="up d1" style={{ margin: '16px 0 20px' }}>
              {t.beach.titlePre} <em>{t.beach.titleEm}</em>
            </h2>
            <p className="up d2">{t.beach.description}</p>
          </div>

          <div className="tide up d2">
            {t.beach.rows.map((row) => (
              <div className="row" key={row.label}>
                <span>{row.label}</span>
                <b>{row.value}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Destination */}
      <section className="dest" id="destination">
        <div className="wrap dgrid">
          <div>
            <span className="kick up">{t.destination.kicker}</span>
            <h2 className="up d1" style={{ margin: '16px 0 20px' }}>
              {t.destination.titlePre} <em>{t.destination.titleEm}</em>
            </h2>
            <p className="up d2">{t.destination.description}</p>

            <div className="timeline" id="tl" ref={timelineRef}>
              <span
                className="fillline"
                id="tlf"
                style={{ height: `${timelineHeight}px` }}
              />
              {t.destination.timeline.map((item, idx) => (
                <div className="tl up" key={idx}>
                  <small>{item.era}</small>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="dimgs">
            <div className="a zoom">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={U + '2020/07/outgoingtide-564x768.jpg'}
                alt="Contadora tide"
              />
            </div>
            <div className="b zoom d2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  U +
                  '2020/07/peter-fogden-toB7tKXne7U-unsplash-512x768.jpg'
                }
                alt="Pearl Islands"
              />
            </div>
          </div>
        </div>

        <div className="wrap">
          <div className="travel">
            <div className="tcard up">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M2 16l20-6-3-3-7 3-5-4-2 1 3 5-4 1-1 2z" />
                </svg>
              </div>
              <b data-n="15" data-suf="′">
                15′
              </b>
              <h3>{t.destination.travelCards[0]?.title || 'By plane'}</h3>
              <p>{t.destination.travelCards[0]?.desc}</p>
            </div>

            <div className="tcard up d1">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M3 8h18M12 8v12M7 20h10M5 4h14" />
                </svg>
              </div>
              <b data-n="35" data-suf="′">
                35′
              </b>
              <h3>{t.destination.travelCards[1]?.title || 'By helicopter'}</h3>
              <p>{t.destination.travelCards[1]?.desc}</p>
            </div>

            <div className="tcard up d2">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M3 17l2 3h14l2-3zM6 17V9h12v8M12 9V4" />
                </svg>
              </div>
              <b data-n="80" data-suf="′">
                80′
              </b>
              <h3>{t.destination.travelCards[2]?.title || 'By ferry'}</h3>
              <p>{t.destination.travelCards[2]?.desc}</p>
            </div>

            <div className="tcard up d3">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M2 18c3 2 5 2 7 0 2 2 4 2 6 0 2 2 4 2 7 0M5 15l2-7h10l2 7" />
                </svg>
              </div>
              <b data-n="60" data-pre="<" data-suf="′">
                &lt;60′
              </b>
              <h3>{t.destination.travelCards[3]?.title || 'Private boat'}</h3>
              <p>{t.destination.travelCards[3]?.desc}</p>
            </div>
          </div>

          <div className="mapwide zoom">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="map-bg"
              src="/properties/contadora-map.png"
              alt="4 Elements Contadora Island Map"
            />
            <a
              className="map-pin"
              href={ISLAND_MEDIA.mapsUrl}
              rel="noopener noreferrer"
              target="_blank"
              aria-label="4 Elements Contadora Island — Google Maps"
              title="4 Elements · Isla Contadora"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/properties/00_LOGOS_Y_MARCA_4_ELEMENTS/logo_white.svg"
                alt="4 Elements Logo"
              />
            </a>
            <a
              className="btn"
              href={ISLAND_MEDIA.mapsUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t.destination.mapsBtn}
              <span className="ic">↗</span>
            </a>
          </div>

          <p className="up" style={{ marginTop: '20px', textAlign: 'center' }}>
            {t.destination.arrivalNote}
          </p>
        </div>
      </section>

      {/* Weddings & Events */}
      <div className="wrap">
        <section
          className="events"
          id="events"
          style={{ paddingInline: 'clamp(24px, 4vw, 60px)' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '30px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <span className="kick up" style={{ color: 'var(--gold)' }}>
                {t.events.kicker}
              </span>
              <h2 className="up d1" style={{ marginTop: '16px' }}>
                {t.events.titlePre} <em>{t.events.titleEm}</em>
              </h2>
            </div>
            <p className="up d2" style={{ maxWidth: '42ch' }}>
              {t.events.subtitle}
            </p>
          </div>

          <div className="evgrid">
            <div className="ev zoom">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={U + '2020/05/sarani_wedding2_vertical-512x768.jpg'}
                alt="Business meetings"
              />
              <div className="c">
                <h3>{t.events.cards[1]?.title || 'Business Meetings'}</h3>
                <p>{t.events.cards[1]?.desc}</p>
              </div>
            </div>

            <div className="ev zoom d1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={U + '2020/05/sarani_wedding1-1280x853.jpg'}
                alt="Family retreats"
              />
              <div className="c">
                <h3>{t.events.cards[2]?.title || 'Family Retreats'}</h3>
                <p>{t.events.cards[2]?.desc}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Image Gallery */}
      <section className="gallery" id="gallery">
        <div className="wrap">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '20px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <span className="kick up">{t.gallery.kicker}</span>
              <h2 className="up d1" style={{ marginTop: '16px' }}>
                {t.gallery.titlePre} <em>{t.gallery.titleEm}</em>
              </h2>
            </div>
            <a
              className="btn ghost"
              href={ISLAND_MEDIA.instagramUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              @contadora4elements
            </a>
          </div>

          <div className="gtools">
            <span className="gcount" id="gcount">
              <b>{String(gCount).padStart(2, '0')}</b> /{' '}
              {String(GALLERY_POSTCARDS.length).padStart(2, '0')}
            </span>
            <button
              aria-label="Previous"
              className="gbtn"
              id="gprev"
              onClick={() => {
                if (galleryTrackRef.current) {
                  galleryTrackRef.current.scrollBy({
                    left: -galleryTrackRef.current.clientWidth * 0.7,
                    behavior: 'smooth',
                  })
                }
              }}
            >
              ←
            </button>
            <button
              aria-label="Next"
              className="gbtn"
              id="gnext"
              onClick={() => {
                if (galleryTrackRef.current) {
                  galleryTrackRef.current.scrollBy({
                    left: galleryTrackRef.current.clientWidth * 0.7,
                    behavior: 'smooth',
                  })
                }
              }}
            >
              →
            </button>
          </div>
        </div>

        <div
          className="gtrack"
          id="gtrack"
          ref={galleryTrackRef}
          onScroll={handleGalleryScroll}
        >
          {GALLERY_POSTCARDS.map((imgSrc, i) => (
            <figure
              key={imgSrc + i}
              className="gc"
              data-i={i}
              onClick={() => openLightbox(GALLERY_POSTCARDS, i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgSrc}
                alt="Four Elements Contadora"
                loading="lazy"
                draggable={false}
              />
              <span>{String(i + 1).padStart(2, '0')}</span>
            </figure>
          ))}
        </div>

        <div className="gbar">
          <i
            id="gfill"
            style={{
              width: `${gFill.width}%`,
              left: `${gFill.left}%`,
            }}
          />
        </div>
      </section>

      {/* FAQ / Information Section */}
      <FaqSection />

      {/* Contact Section */}
      <section className="contact" id="contact">
        <div className="wrap">
          <div className="cbox up">
            <div>
              <span className="kick">{t.contact.kicker}</span>
              <h2 style={{ margin: '16px 0 20px' }}>
                {t.contact.titlePre} <em>{t.contact.titleEm}</em>
              </h2>
              <p>{t.contact.subtitle}</p>

              <div className="cl" style={{ marginTop: '30px' }}>
                <a href="#book">
                  <i>📅</i> {t.contact.linkCheckAvail}
                </a>
                <a
                  href={ISLAND_MEDIA.instagramUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <i>📷</i> @contadora4elements
                </a>
                <a
                  href={ISLAND_MEDIA.mapsUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <i>📍</i> {t.contact.linkLocation}
                </a>
              </div>
            </div>

            <form id="form" onSubmit={handleSubmitContact}>
              <div className="ff">
                <label>{t.contact.firstName} *</label>
                <input name="firstName" required />
              </div>

              <div className="ff">
                <label>{t.contact.lastName} *</label>
                <input name="lastName" required />
              </div>

              <div className="ff">
                <label>{t.contact.email} *</label>
                <input name="email" type="email" required />
              </div>

              <div className="ff">
                <label>{t.contact.phone}</label>
                <input name="phone" type="tel" />
              </div>

              <div className="toggle">
                <label>
                  <input
                    type="radio"
                    name="bookingType"
                    checked={!isAgent}
                    onChange={() => setIsAgent(false)}
                  />
                  <span>{t.contact.personalBooking}</span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="bookingType"
                    checked={isAgent}
                    onChange={() => setIsAgent(true)}
                  />
                  <span>{t.contact.travelAgent}</span>
                </label>
              </div>

              <div className="ff w">
                <label>{t.contact.message} *</label>
                <textarea name="message" required rows={4} />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={formSending}
                  className="btn"
                  style={{ border: 0, cursor: 'pointer', font: 'inherit' }}
                >
                  {formSending ? t.contact.sending : t.contact.submit}
                  <span className="ic">→</span>
                </button>
              </div>

              {formDone && (
                <p className="okm" style={{ display: 'block' }}>
                  {t.contact.successMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Cinematic Lightbox Modal */}
      {lightboxOpen && lightboxIdx !== null && (
        <Lightbox
          images={lightboxList}
          currentIndex={lightboxIdx}
          onClose={() => setLightboxOpen(false)}
          onNavigate={(newIdx) => setLightboxIdx(newIdx)}
        />
      )}
    </>
  )
}
