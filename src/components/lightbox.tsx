'use client'

import React, { useEffect, useRef } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface LightboxProps {
  images: string[]
  currentIndex: number | null
  onClose: () => void
  onNavigate: (newIndex: number) => void
}

export function Lightbox({
  images,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const isOpen = currentIndex !== null && images.length > 0

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isOpen) return

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && currentIndex !== null) {
        onNavigate((currentIndex + 1) % images.length)
      } else if (e.key === 'ArrowLeft' && currentIndex !== null) {
        onNavigate((currentIndex - 1 + images.length) % images.length)
      }
    }

    // Progressive light-dismiss fallback when closedBy is unsupported (e.g. Safari)
    let pressedOutside = false
    const isOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      return target === dialog
    }
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e)
    }
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKey)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
    }

    return () => {
      window.removeEventListener('keydown', handleKey)
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [isOpen, currentIndex, images.length, onClose, onNavigate])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Image gallery lightbox"
      onClose={onClose}
      {...({ closedby: 'any' } as any)}
      className="backdrop:bg-[#12241f]/95 backdrop:backdrop-blur-md open:grid open:h-screen open:w-screen open:place-items-center"
    >
      {isOpen && (
        <div className="relative flex h-full w-full items-center justify-center p-4">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close gallery"
            className="absolute top-6 right-6 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate((currentIndex - 1 + images.length) % images.length)
            }
            aria-label="Previous image"
            className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white md:left-8 cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[currentIndex]}
            alt={`4 Elements Contadora - ${currentIndex + 1}`}
            className="max-h-[84vh] max-w-[88vw] rounded-2xl object-contain shadow-2xl"
          />

          <button
            type="button"
            onClick={() => onNavigate((currentIndex + 1) % images.length)}
            aria-label="Next image"
            className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#f3ebdd] text-[#1d3a32] transition-colors hover:bg-[#c26a45] hover:text-white md:right-8 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute bottom-6 text-xs font-medium tracking-widest text-[#f3ebdd]/80 uppercase">
            {currentIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </dialog>
  )
}
