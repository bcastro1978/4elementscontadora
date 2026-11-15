import Link from 'next/link'
import { Sparkles, Calendar, Compass, Phone } from 'lucide-react'

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6DDD4] bg-[#FDFBF7]/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex flex-col">
          <span className="font-serif text-2xl font-light tracking-[0.25em] text-[#2A2826] uppercase">
            4 Elements
          </span>
          <span className="text-[10px] uppercase tracking-[0.35em] text-[#A3865D]">
            Contadora Island • Panama
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/#propiedades"
            className="text-xs uppercase tracking-widest text-[#2A2826] transition-colors hover:text-[#A3865D]"
          >
            Villas & Flats
          </Link>
          <Link
            href="/#bodas"
            className="text-xs uppercase tracking-widest text-[#2A2826] transition-colors hover:text-[#A3865D]"
          >
            Bodas & Eventos
          </Link>
          <Link
            href="/#traslados"
            className="text-xs uppercase tracking-widest text-[#2A2826] transition-colors hover:text-[#A3865D]"
          >
            Cómo Llegar
          </Link>
          <Link
            href="/#contacto"
            className="text-xs uppercase tracking-widest text-[#2A2826] transition-colors hover:text-[#A3865D]"
          >
            Contacto
          </Link>
        </nav>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/#propiedades"
            className="inline-flex items-center gap-2 rounded-full border border-[#C5A880] bg-[#C5A880] px-5 py-2.5 text-xs uppercase tracking-widest text-white transition-all hover:bg-[#A3865D] hover:border-[#A3865D] shadow-sm"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Consultar Fechas</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
