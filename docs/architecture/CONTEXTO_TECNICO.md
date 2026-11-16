---
tags:
  - architecture
  - token-optimization
  - reference
---

# 🏛️ Contexto Técnico Único — 4 Elements Contadora

> [!INFO] **Objetivo:** Centralizar todas las decisiones técnicas, rutas, APIs y convenciones en una sola nota para minimizar el consumo de tokens al retomar el desarrollo.

## 1. Entorno & Servidor
- **Directorio raíz:** `c:\PERSONAL\IA\4ElementsContadora`
- **Repositorio GitHub:** `https://github.com/elementscontadora/4elementscontadora.git` (rama `main`)
- **Puerto local:** `3010` (`http://localhost:3010`)
- **Framework:** Next.js `16.0.10` + React `19.1.0` + TypeScript + Tailwind CSS v4 (`@tailwindcss/postcss`).
- **Nota crítica de Build/Dev:** El script `dev` usa `next dev --webpack -p 3010` (homologado con AcoModo) para evitar el error de Turbopack en Windows con `next/font/google` (`Fraunces`).

---

## 2. Identidad Visual & Multi-idioma
- **Tema único activo:** **Island**
  - Colores en `src/styles/globals.css`: `--jungle: #1d3a32`, `--sand: #f3ebdd`, `--cream: #fbf7f0`, `--terra: #c26a45`, `--teal: #3f8f8a`, `--gold: #b98f4e`.
  - Fuentes (`next/font/google` en `src/app/layout.tsx`): `Fraunces` (display) + `DM Sans` (body).
- **Trilingüe (`ES | EN | PT`):**
  - Diccionario: `src/lib/i18n/translations.ts`
  - Contexto persistente (`localStorage` key `4elements_locale`): `src/context/language-context.tsx`
  - Selector en `src/components/header.tsx`.

---

## 3. Componentes Principales (`src/components/`)
| Archivo | Propósito | Notas Clave |
| :--- | :--- | :--- |
| `header.tsx` | Barra flotante glassmorphic + menú móvil | Incluye switcher `ES \| EN \| PT` |
| `booking-bar.tsx` | Buscador bajo el Hero | Limite de **1 a 18 huéspedes**, sin textos inferiores |
| `StayDatesRangeInput.tsx` | Calendario dual homologado con AcoModo | `react-datepicker` + `@headlessui/react` Popover, `formatWeekDay` a 2 letras, precios por noche desde `/api/hostfully/calendar` |
| `DatePickerCustomDay.tsx` | Celda de día del calendario | Muestra tarifa `$XXX` y tacha días bloqueados |
| `DatePickerCustomHeaderTwoMonth.tsx` | Cabecera de 2 meses localizada | Soporta `es-ES`, `en-US`, `pt-BR` |
| `QuoteModal.tsx` | Cotizador in-site & pre-reserva | Desglose de noches, limpieza, 10% impuesto Panamá, envío a `/api/bookings/quote` o WhatsApp |
| `villas-showcase.tsx` | Escaparate interactivo de las 7 unidades | Pestañas por elemento + thumbs + features expandibles |
| `lightbox.tsx` | Visor fullscreen de galería | Navegación por teclado (`Esc`, flechas) |
| `whatsapp-button.tsx` | Botón flotante de Concierge | Mensaje localizado dinámico |

> [!WARNING] **Fix CSS aplicado en `globals.css`:**
> Se ocultó `.react-datepicker__sr-only` manualmente porque al no importar el CSS por defecto de `react-datepicker`, el texto oculto de accesibilidad (*Sunday*, *Monday*...) se mostraba pegado a la abreviatura (`SU`, `MO`).

---

## 4. Base de Datos Supabase
- **Instancia:** `https://lhinhhusutedpeuovdkq.supabase.co`
- **Esquema ejecutado:** `sql/schema_initial.sql`
- **Tablas:**
  1. `public.properties`: 7 propiedades con `hostfully_uid` único.
  2. `public.property_calendar`: Caché de disponibilidad, precio diario y `min_stay` (`UNIQUE(hostfully_uid, date)`).
  3. `public.reservations`: Pre-reservas in-site (`payment_method = 'pasarela_pendiente'`).
  4. `public.inquiries`: Consultas del formulario de contacto y bodas.
- **Clientes:** `src/lib/supabase/client.ts` (browser `@supabase/ssr`) y `src/lib/supabase/server.ts` (server + `createAdminClient()`).

---

## 5. Endpoints API (`src/app/api/`)
- `GET /api/hostfully/calendar?propertyUid=...&from=...&to=...` → Consulta en vivo a Hostfully v3.2 (`hostfully_live`) con fallback a `property_calendar`.
- `POST /api/hostfully/pricing` → Calcula `PricingBreakdown` (noches, limpieza, 10% impuesto, validación `minStay` y capacidad).
- `POST /api/hostfully/sync` → Sincroniza 90 días de los **7 UIDs** de Hostfully hacia `public.property_calendar`.
- `POST /api/bookings/quote` → Registra pre-reserva en `public.reservations` y crea Lead en Hostfully.
