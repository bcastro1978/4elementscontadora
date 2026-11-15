import Link from 'next/link'
import { PROPERTIES_INVENTORY, MASTER_PROPERTY_UID } from '@/lib/constants/properties'
import {
  Users,
  Bed,
  CheckCircle2,
  Calendar,
  Compass,
  Sparkles,
  ArrowRight,
  Shield,
  Waves,
  Flame,
  Wind,
  Trees,
} from 'lucide-react'

export default function HomePage() {
  const masterProperty = PROPERTIES_INVENTORY.find((p) => p.type === 'master')
  const childUnits = PROPERTIES_INVENTORY.filter((p) => p.type !== 'master')

  const getElementIcon = (element: string) => {
    switch (element) {
      case 'water':
        return <Waves className="h-4 w-4 text-[#2A7B9B]" />
      case 'fire':
        return <Flame className="h-4 w-4 text-[#D35400]" />
      case 'air':
        return <Wind className="h-4 w-4 text-[#78909C]" />
      case 'earth':
        return <Trees className="h-4 w-4 text-[#8D6E63]" />
      default:
        return <Sparkles className="h-4 w-4 text-[#C5A880]" />
    }
  }

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F5EFEB] to-[#FDFBF7] py-28 text-center">
        <div className="mx-auto max-w-4xl px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A880]/30 bg-white/70 px-4 py-1.5 text-xs font-medium tracking-widest text-[#A3865D] uppercase shadow-sm backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Isla Contadora • Archipiélago de Las Perlas</span>
          </div>

          <h1 className="mt-8 font-serif text-5xl font-light tracking-tight text-[#2A2826] sm:text-6xl md:text-7xl">
            Donde la serenidad se encuentra con los elementos
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#2A2826]/75 md:text-lg">
            Un santuario boutique exclusivo para desconectar del mundo. Reserva el complejo entero
            de 12 habitaciones para tu boda o evento, o disfruta de la privacidad de nuestras villas
            y suites frente al Pacífico.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#propiedades"
              className="rounded-full border border-[#C5A880] bg-[#C5A880] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-white shadow-md transition-all hover:bg-[#A3865D] hover:shadow-lg"
            >
              Explorar las 7 Unidades
            </a>
            <a
              href="#bodas"
              className="rounded-full border border-[#2A2826]/20 bg-white/80 px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-[#2A2826] backdrop-blur-sm transition-all hover:bg-white"
            >
              Bodas & Grupos Privados
            </a>
          </div>

          {/* Quick Stats */}
          <div className="mt-16 grid grid-cols-2 gap-4 border-t border-[#E6DDD4] pt-8 md:grid-cols-4">
            <div>
              <div className="font-serif text-3xl font-light text-[#A3865D]">12</div>
              <div className="text-xs uppercase tracking-wider text-[#2A2826]/60">Habitaciones</div>
            </div>
            <div>
              <div className="font-serif text-3xl font-light text-[#A3865D]">26</div>
              <div className="text-xs uppercase tracking-wider text-[#2A2826]/60">Capacidad Máxima</div>
            </div>
            <div>
              <div className="font-serif text-3xl font-light text-[#A3865D]">4</div>
              <div className="text-xs uppercase tracking-wider text-[#2A2826]/60">Elementos Naturales</div>
            </div>
            <div>
              <div className="font-serif text-3xl font-light text-[#A3865D]">100%</div>
              <div className="text-xs uppercase tracking-wider text-[#2A2826]/60">Privacidad en la Isla</div>
            </div>
          </div>
        </div>
      </section>

      {/* Scoped Inventory Section */}
      <section id="propiedades" className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-widest text-[#A3865D] uppercase">
            Inventario Exclusivo
          </span>
          <h2 className="mt-2 font-serif text-3xl font-light tracking-tight text-[#2A2826] md:text-4xl">
            Nuestras Propiedades en Isla Contadora
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#2A2826]/70">
            Sincronización directa en tiempo real con Hostfully PMS y tarifas optimizadas por PriceLabs.
          </p>
        </div>

        {/* Master Villa Highlight Card */}
        {masterProperty && (
          <div className="mt-12 overflow-hidden rounded-3xl border border-[#C5A880]/40 bg-gradient-to-br from-white via-[#FDFBF7] to-[#F5EFEB] p-8 shadow-md md:p-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#C5A880]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#A3865D]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Propiedad Maestra • Exclusividad Total</span>
                </div>
                <h3 className="font-serif text-3xl font-light text-[#2A2826]">
                  {masterProperty.name}
                </h3>
                <p className="text-sm leading-relaxed text-[#2A2826]/80">
                  {masterProperty.description}
                </p>
                <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-[#2A2826]/80">
                  <span className="flex items-center gap-2">
                    <Bed className="h-4 w-4 text-[#A3865D]" />
                    {masterProperty.bedrooms} Habitaciones
                  </span>
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#A3865D]" />
                    Hasta {masterProperty.maxPax} Huéspedes
                  </span>
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-500 font-mono">
                    Hostfully UID: {masterProperty.hostfullyUid.slice(0, 8)}...
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link
                  href="#contacto"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2A2826] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-white transition-all hover:bg-black"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Reservar Complejo</span>
                </Link>
                <span className="text-center text-xs text-[#A3865D]">
                  {masterProperty.highlight}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 6 Child Units Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {childUnits.map((unit) => (
            <div
              key={unit.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E6DDD4] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium uppercase tracking-wider text-stone-600">
                    {getElementIcon(unit.element)}
                    <span>{unit.element}</span>
                  </div>
                  <span className="text-[11px] font-mono text-stone-400">
                    UID: {unit.hostfullyUid.slice(0, 8)}
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-light text-[#2A2826]">{unit.name}</h3>

                <p className="text-xs leading-relaxed text-[#2A2826]/75">{unit.description}</p>
              </div>

              <div className="mt-6 border-t border-[#E6DDD4]/60 pt-4">
                <div className="mb-4 flex items-center justify-between text-xs text-[#2A2826]/80">
                  <span className="flex items-center gap-1.5">
                    <Bed className="h-3.5 w-3.5 text-[#A3865D]" />
                    {unit.bedrooms} {unit.bedrooms === 1 ? 'Habitación' : 'Habitaciones'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#A3865D]" />
                    {unit.maxPax} Huéspedes
                  </span>
                </div>

                <Link
                  href="#contacto"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C5A880]/60 bg-[#FDFBF7] py-2.5 text-xs font-medium uppercase tracking-wider text-[#2A2826] transition-colors hover:bg-[#C5A880] hover:text-white"
                >
                  <span>Ver Disponibilidad</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Design Direct Reference (Sanctuary vs Island) */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="rounded-3xl border border-[#E6DDD4] bg-stone-50 p-8 md:p-12">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold tracking-widest text-[#A3865D] uppercase">
              Dirección de Diseño Visual (Fase II)
            </span>
            <h2 className="mt-2 font-serif text-3xl font-light text-[#2A2826]">
              Propuestas Visuales Evaluadas
            </h2>
            <p className="mt-3 text-sm text-[#2A2826]/70">
              La arquitectura del portal está preparada para aplicar de forma modular cualquiera de
              los dos estilos seleccionados:
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Sanctuary Option */}
            <div className="rounded-2xl border border-[#C5A880]/30 bg-white p-6 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A3865D]">
                Opción 1
              </span>
              <h3 className="mt-1 font-serif text-2xl text-[#2A2826]">Sanctuary</h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-600">
                Minimalismo sereno, marfil, arena y detalles en oro cálido. Tipografías Cormorant
                Garamond y Jost para una experiencia de serenidad absoluta.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-[#FDFBF7] border border-stone-300" />
                <span className="h-5 w-5 rounded-full bg-[#E6DDD4]" />
                <span className="h-5 w-5 rounded-full bg-[#C5A880]" />
                <span className="h-5 w-5 rounded-full bg-[#2A2826]" />
              </div>
            </div>

            {/* Island Option */}
            <div className="rounded-2xl border border-[#1F6E72]/30 bg-white p-6 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1F6E72]">
                Opción 2
              </span>
              <h3 className="mt-1 font-serif text-2xl text-[#14221B]">Island</h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-600">
                Aventura botánica y naturaleza viva de Contadora. Tonos jungla profunda, verde teal y
                terracota cálida. Tipografías Fraunces y DM Sans.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-[#1D3B2E]" />
                <span className="h-5 w-5 rounded-full bg-[#1F6E72]" />
                <span className="h-5 w-5 rounded-full bg-[#C86D51]" />
                <span className="h-5 w-5 rounded-full bg-[#F4EFE6] border border-stone-300" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weddings and How to Get There */}
      <section id="bodas" className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {/* Weddings */}
          <div className="space-y-4 rounded-3xl border border-[#C5A880]/30 bg-gradient-to-b from-[#FDFBF7] to-white p-8 md:p-10 shadow-sm">
            <span className="text-xs font-semibold tracking-widest text-[#A3865D] uppercase">
              Eventos Inolvidables
            </span>
            <h3 className="font-serif text-3xl font-light text-[#2A2826]">
              Bodas y Celebraciones Privadas
            </h3>
            <p className="text-sm leading-relaxed text-[#2A2826]/75">
              Celebra tu día más especial con exclusividad total en Isla Contadora. Al alquilar el
              complejo entero de 4 Elements, dispones de 12 habitaciones para alojar a tus 26 invitados
              más cercanos, con áreas sociales, piscina y servicio integral.
            </p>
            <ul className="space-y-2 text-xs text-[#2A2826]/80">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#A3865D]" />
                Capacidad de alojamiento para 26 personas en el complejo
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#A3865D]" />
                Coordinación con wedding planners y catering local
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#A3865D]" />
                Asistencia en traslados para todos tus invitados
              </li>
            </ul>
          </div>

          {/* Transfers / How to arrive */}
          <div id="traslados" className="space-y-4 rounded-3xl border border-[#E6DDD4] bg-white p-8 md:p-10 shadow-sm">
            <span className="text-xs font-semibold tracking-widest text-[#A3865D] uppercase">
              Acceso a la Isla
            </span>
            <h3 className="font-serif text-3xl font-light text-[#2A2826]">
              Cómo Llegar a Isla Contadora
            </h3>
            <p className="text-sm leading-relaxed text-[#2A2826]/75">
              Contadora se encuentra a tan solo 1.5 horas en ferry marítimo o 20 minutos en vuelo directo
              desde la Ciudad de Panamá.
            </p>
            <div className="space-y-3 pt-2 text-xs text-[#2A2826]/80">
              <div className="rounded-xl bg-stone-50 p-4 border border-stone-200">
                <strong className="block text-stone-800 text-sm">Ferry Marítimo (Sea Las Perlas / Ferry Las Perlas)</strong>
                <p className="mt-1 text-stone-600">Salidas diarias desde Marina Flamenco (Causeway de Amador). Duración aprox. 90 minutos.</p>
              </div>
              <div className="rounded-xl bg-stone-50 p-4 border border-stone-200">
                <strong className="block text-stone-800 text-sm">Vuelo Chárter o Comercial (Air Panama)</strong>
                <p className="mt-1 text-stone-600">Salidas desde el Aeropuerto Marcos A. Gelabert (Albrook) directamente a la pista de Contadora en 20 min.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contacto" className="mx-auto max-w-4xl px-6 text-center">
        <div className="rounded-3xl border border-[#C5A880]/40 bg-[#F5EFEB] p-10 md:p-14">
          <span className="text-xs font-semibold tracking-widest text-[#A3865D] uppercase">
            Atención Personalizada
          </span>
          <h2 className="mt-3 font-serif text-3xl font-light text-[#2A2826] md:text-4xl">
            ¿Planeando tu viaje a Contadora?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#2A2826]/75">
            Nuestro equipo de conserjería está disponible para asistirte con reservas individuales, el
            complejo entero para eventos, o consultas sobre ferries y traslados.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="https://wa.me/50760000000?text=Hola!%20Deseo%20cotizar%20una%20estancia%20en%204%20Elements%20Contadora"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-white shadow-md transition-all hover:bg-[#20ba59]"
            >
              <span>Escríbenos por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
