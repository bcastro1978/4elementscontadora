---
tags:
  - plan
  - roadmap
  - 98h
---

# 🗓️ Plan de Implementación Oficial (6 Fases / 98 Horas)

Volver al [[00 - Project Dashboard|Dashboard Principal]].

## Fase I: Infraestructura & Entorno Aislado (10h) — ✅ COMPLETADA
- [x] Repositorio Git inicializado (`elementscontadora/4elementscontadora`, rama `main`)
- [x] Next.js 16 + React 19 + Tailwind CSS v4 + TypeScript
- [x] Nueva instancia Supabase configurada (`lhinhhusutedpeuovdkq`)
- [x] Esquema SQL inicial ejecutado (`sql/schema_initial.sql`)
- [x] Variables de entorno `.env.example` y `.env.local`
- [x] Puerto local dedicado `3010` configurado con `--webpack`

## Fase II: Diseño Visual "Island", Catálogo & Multi-Idioma (20h) — ✅ COMPLETADA
- [x] Estética cinematográfica **Island** (`Fraunces` + `DM Sans`)
- [x] Sistema trilingüe completo (**ES / EN / PT**)
- [x] Escaparate interactivo de las 7 unidades + páginas `/propiedades/[slug]`
- [x] Secciones de Bodas, Destino/Traslados, Playa Privada, Galería Lightbox y Fundación Orphan Starfish
- [x] Formulario de contacto conectado a `public.inquiries`
- [x] Calendario dual homologado con AcoModo (`react-datepicker` + `@headlessui/react`)

## Fase III: Motor de Reservas In-Site & Hostfully Sync (26h) — ✅ COMPLETADA
- [x] Scoping estricto a los 7 UIDs (`assertScopedUid`)
- [x] Endpoints `/api/hostfully/calendar`, `/api/hostfully/pricing`, `/api/hostfully/sync`, `/api/bookings/quote`
- [x] Cálculo de tarifas dinámicas (Hostfully live + fallback Supabase), limpieza e impuesto del 10%
- [x] Modal de cotización in-site (`QuoteModal`) + WhatsApp Concierge
- [x] Sincronización inicial exitosa de 91 días por unidad hacia Supabase

## Fase IV: Checkout con Pasarela de Pago (16h) — ⏳ PENDIENTE / DIFERIDA
- [ ] Definición de proveedor de pago (CyberSource / Credicorp Bank, Stripe, PagueloFacil o Tilopay)
- [ ] Tokenización segura y webhook de confirmación automática
- [ ] Actualización de `status = 'confirmada'` en `reservations` y confirmación en Hostfully
- *Ver detalles en:* [[docs/PENDING_ACTIVITIES|Actividades Pendientes]]

## Fase V: Migración Lodgify, Redirecciones 301 WordPress & QA E2E (16h) — 🔜 SIGUIENTE
- [ ] Mapear todas las URLs indexadas de WordPress (`4elementscontadora.com/*`)
- [ ] Configurar `redirects()` en `next.config.mjs` (301 permanentes)
- [ ] Mapear/redirigir rutas antiguas de `booking.4elementscontadora.com` (Lodgify)
- [ ] Pruebas E2E de flujo completo (ES/EN/PT, calendario, cotización, envío a Supabase, móvil)
- [ ] Verificación de SEO (`sitemap.xml`, `robots.txt`, OpenGraph)

## Fase VI: Switchover DNS en Cloudflare & Producción (10h) — ⬜ PENDIENTE
- [ ] Build de producción Docker `output: 'standalone'`
- [ ] Configuración de variables de entorno en servidor productivo
- [ ] Cambio de registros DNS (`A` / `CNAME`) en Cloudflare para `4elementscontadora.com` y `booking.4elementscontadora.com`
- [ ] Monitoreo post-lanzamiento y verificación SSL
