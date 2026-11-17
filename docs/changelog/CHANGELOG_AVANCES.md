---
tags:
  - changelog
  - progress
  - 4elements
---

# 📝 Bitácora de Cambios, Mejoras y Avances

Registro oficial de implementaciones, correcciones UI, integraciones y commits en `main`.
Volver al [[00 - Project Dashboard|Dashboard Principal]].

---

## 📅 2026-11-15 — Inicio de Proyecto (Fases I, II y III)

### ✅ Fase I: Infraestructura, Repositorio & Supabase
- **Commit `85cb02b`**: Inicialización del proyecto Next.js 16 + React 19 + Tailwind CSS v4 + TypeScript homologado con AcoModo Rentals.
- Configuración de repositorio remoto: `elementscontadora/4elementscontadora`.
- Configuración de nueva instancia Supabase (`lhinhhusutedpeuovdkq`) en `.env.local` y `.env.example`.
- **Commit `cde7000`**: Creación y ejecución de `sql/schema_initial.sql` (tablas `properties`, `property_calendar`, `reservations`, `inquiries`, políticas RLS y seed data de los 7 UIDs).

### ✅ Fase II: Diseño Cinematográfico "Island" & Multi-Idioma
- **Commit `2b2e52e`**: Implementación completa del tema **Island** (`#1d3a32` jungla, `#f3ebdd` arena, `#c26a45` terracota, `#3f8f8a` teal, `#b98f4e` oro) con `Fraunces` y `DM Sans`.
- Sistema trilingüe completo (**ES / EN / PT**) con selector en la barra flotante y persistencia en `localStorage`.
- Integración de fotografía auténtica del resort, diseño balinés, playa privada, historia de Contadora, traslados, bodas, galería masonry con `Lightbox`, impacto social (*Orphan Starfish Foundation*) y formulario de contacto conectado a Supabase `inquiries`.
- Páginas dinámicas individuales `/propiedades/[slug]` para cada una de las 7 unidades.

### 🔧 Ajustes de Entorno y UX Solicitados
- **Commits `7021fc8` & `785a5e7`**: Cambio de puerto local a `3010` para evitar colisiones.
- **Commit `3c38d7b`**: Cambio de `dev` script a `next dev --webpack -p 3010` (solución de error Turbopack con `next/font/google`).
- **Commit `6ee3892`**: Homologación del calendario dual-month (`react-datepicker` + `@headlessui/react`) al estilo de AcoModo.
- **Commit `6bb22a1`**: Eliminación de textos inferiores en `BookingBar` y formato de días de la semana a 2 letras (`formatWeekDay`).
- **Commit `6f97e2c`**: Fix CSS `.react-datepicker__sr-only` para evitar texto duplicado (`SUNDAYSU`).
- **Commit `7729422`**: Límite del selector de huéspedes a un máximo de **18** en barra de búsqueda y detalle de propiedad.

### ✅ Fase III: Motor de Reservas In-Site & Sincronización Hostfully
- **Commit `55ae7af`**:
  - Cliente Hostfully v3.2 con scoping estricto (`assertScopedUid`) en `src/lib/hostfully/client.ts`.
  - Motor de precios y disponibilidad (`src/lib/hostfully/pricing-service.ts`).
  - APIs REST: `/api/hostfully/calendar`, `/api/hostfully/pricing`, `/api/hostfully/sync` y `/api/bookings/quote`.
  - Modal de cotización in-site `QuoteModal.tsx` con desglose de noches, limpieza e impuesto turístico del 10%, registro en Supabase (`pasarela_pendiente`) y envío por WhatsApp.
- **Validación en Vivo:** Credenciales Hostfully y PriceLabs replicadas desde AcoModo; sincronización exitosa de **91 días por unidad** (637 registros totales) en `public.property_calendar`.

## 📅 2026-11-16 — Auditoría y Rediseño con Modern Web Guidance (CWV, Native `<dialog>`, Scroll-Driven CSS)
- **CSS Scroll-Driven Compositor (`src/styles/globals.css`, `src/app/page.tsx`):**
  - Barra de progreso superior migrada a `animation-timeline: scroll()` con `@supports` y fallback DOM sin re-renders de React.
  - Revelado de secciones por scroll (`animation-timeline: view()`, `animation-range: entry`).
  - Animaciones de movimiento encapsuladas en `@media (prefers-reduced-motion: no-preference)`.
- **LCP & Rendimiento (`src/app/page.tsx`):**
  - `fetchPriority="high"` + `loading="eager"` en la primera imagen del Hero (LCP); `fetchPriority="low"` + `loading="lazy"` en diapositivas ocultas.
  - `loading="lazy"` + `decoding="async"` y `content-visibility: auto` (`.cv-section`) en secciones fuera del viewport inicial.
- **Accesibilidad (WCAG 2.2.2) & Modales Nativos (`src/components/lightbox.tsx`):**
  - Botón accesible de **Pausa/Reproducir** en el slideshow del Hero.
  - Lightbox migrado a `<dialog>` nativo con `showModal()`, `closedby="any"` (+ fallback pointer), y contención de scroll (`overscroll-behavior: contain` en `dialog:modal` y `dialog::backdrop`) eliminando `document.body.style.overflow = 'hidden'`.
- **Opción A — Editorial Lookbook Gallery (`src/components/EditorialLookbookGallery.tsx`):** Reemplazado el masonry tradicional por un lookbook de revista segmentado por los 4 elementos (**Water · Fire · Air · Earth**) en ES/EN/PT, con marco protagonista en arco balinés, 3 tomas satélite editoriales y acceso directo al Lightbox nativo de las 20 postales.
