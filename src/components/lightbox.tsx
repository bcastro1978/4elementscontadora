'use client'

import React, { useEffect } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface LightboxProps {
  images: string[]
  currentIndex: number | null
  onClose: () => void
  onNavigate: (newIndex: number) => void
}

export function Lightbox({ images, currentIndex, onClose, onNavigate }: LightboxProps) {
  const isOpen = currentIndex !== null && images.length > 0

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % images.length)
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, currentIndex, images.length, onClose, onNavigate])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12241f]/95 backdrop-blur-md transition-opacity duration-300"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        aria-label="Close"
        className="absolute top-6 right-6 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white cursor-pointer"
      >
        <X className="h-6 w-6" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onNavigate((currentIndex - 1 + images.length) % images.length)
        }}
        aria-label="Previous"
        className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white md:left-8 cursor-pointer"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[currentIndex]}
        alt={`4 Elements Contadora - ${currentIndex + 1}`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[84vh] max-w-[88vw] rounded-2xl object-contain shadow-2xl transition-all duration-500"
      />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onNavigate((currentIndex + 1) % images.length)
        }}
        aria-label="Next"
        className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white md:right-8 cursor-pointer"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div className="absolute bottom-6 text-xs font-medium tracking-widest text-[#f3ebdd]/75 uppercase">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  )
}
