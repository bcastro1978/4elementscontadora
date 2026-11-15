import Link from 'next/link'
import { MapPin, Mail, Phone, Instagram } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-[#E6DDD4] bg-[#2A2826] text-[#FDFBF7]">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-1">
            <span className="font-serif text-2xl font-light tracking-[0.25em] text-[#C5A880] uppercase">
              4 Elements
            </span>
            <p className="text-sm leading-relaxed text-[#E6DDD4]/80">
              Santuario boutique exclusivo en Isla Contadora, Archipiélago de Las Perlas, Panamá.
              Agua, Fuego, Aire y Tierra en perfecta armonía frente al mar.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C5A880]">
              Alojamientos
            </h4>
            <ul className="space-y-2 text-sm text-[#E6DDD4]/70">
              <li>4 Elements (Complejo Entero)</li>
              <li>WATER - Villa</li>
              <li>FIRE - Villa</li>
              <li>AIR - Upper & Lower Flats</li>
              <li>EARTH - Upper & Lower Flats</li>
            </ul>
          </div>

          {/* Experiences & Services */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C5A880]">
              Experiencias
            </h4>
            <ul className="space-y-2 text-sm text-[#E6DDD4]/70">
              <li>Bodas y Celebraciones Exclusivas</li>
              <li>Retiros de Bienestar</li>
              <li>Traslados en Ferry & Vuelos Privados</li>
              <li>Alquiler de Carritos de Golf</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C5A880]">
              Ubicación & Contacto
            </h4>
            <div className="space-y-2 text-sm text-[#E6DDD4]/70">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A880]" />
                <span>Isla Contadora, Archipiélago de Las Perlas, Panamá</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#C5A880]" />
                <span>reservas@4elementscontadora.com</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between border-t border-[#E6DDD4]/10 pt-8 text-xs text-[#E6DDD4]/50 md:flex-row">
          <p>© {new Date().getFullYear()} 4 Elements Contadora. Todos los derechos reservados.</p>
          <p className="mt-4 md:mt-0">Desarrollado con Next.js & Hostfully PMS</p>
        </div>
      </div>
    </footer>
  )
}
