'use client'

import React, { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useLanguage } from '@/context/language-context'

export function FaqSection() {
  const { locale, t } = useLanguage()
  const items = t.faq.items
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category))),
    [items]
  )

  const activeCategory =
    selectedCategory === 'all' || categories.includes(selectedCategory)
      ? selectedCategory
      : 'all'

  const filtered = useMemo(() => {
    const indexed = items.map((item, idx) => ({ ...item, idx }))
    return activeCategory === 'all'
      ? indexed
      : indexed.filter((item) => item.category === activeCategory)
  }, [items, activeCategory])

  const allLabel = locale === 'en' ? 'All' : 'Todas'

  return (
    <section
      className="faq"
      id="faq"
      aria-labelledby="faq-heading"
    >
      <div className="wrap">
        <div className="faq-header">
          <span className="kick">{t.faq.kicker}</span>
          <h2 id="faq-heading" style={{ margin: '14px 0 14px' }}>
            {t.faq.titlePre} <em>{t.faq.titleEm}</em>
          </h2>
          <p className="faq-sub">{t.faq.subtitle}</p>
        </div>

        <div className="faq-tabs" role="tablist" aria-label={t.faq.kicker}>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => {
              setSelectedCategory('all')
              setOpenIndex(0)
            }}
            className={`faq-tab ${activeCategory === 'all' ? 'is-active' : ''}`}
          >
            {allLabel} ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => {
                setSelectedCategory(cat)
                setOpenIndex(null)
              }}
              className={`faq-tab ${activeCategory === cat ? 'is-active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="faq-grid">
          {filtered.map((item, order) => {
            const isOpen = openIndex === item.idx
            return (
              <div
                key={`${activeCategory}-${item.idx}`}
                className={`faq-card ${isOpen ? 'is-open' : ''}`}
                style={{ animationDelay: `${order * 45}ms` }}
              >
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : item.idx)}
                >
                  <div>
                    <span className="faq-badge">{item.category}</span>
                    <span className="faq-q">{item.question}</span>
                  </div>
                  <span className="faq-chevron" aria-hidden="true">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>
                <div className="faq-panel">
                  <div className="faq-panel-inner">
                    <div className="faq-panel-body">{item.answer}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
