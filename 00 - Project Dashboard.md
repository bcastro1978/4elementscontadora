---
tags:
  - 4elements
  - dashboard
  - source-of-truth
project: 4 Elements Contadora
domain: 4elementscontadora.com
repo: https://github.com/elementscontadora/4elementscontadora
local_port: 3010
theme: Island (Fraunces + DM Sans)
languages: [ES, EN, PT]
budget_hours: 98
---

# 🏝️ 4 Elements Contadora — Obsidian Project Vault

> [!TIP] **Protocolo de Optimización de Tokens (Lectura Rápida para IA):**
> Al iniciar cualquier nueva sesión de trabajo, lee únicamente este archivo y `[[docs/architecture/CONTEXTO_TECNICO|CONTEXTO_TECNICO]]` antes de explorar el código fuente. Toda decisión arquitectónica, avance y cambio queda indexado aquí.

---

## 📊 Estado Actual del Proyecto (Presupuesto: 98 Horas)

| Fase | Alcance | Estimado | Estado | Nota |
| :--- | :--- | :---: | :---: | :--- |
| **Fase I** | Infraestructura, Git, Next.js 16, Supabase y `.env` | 10h | ✅ **Completada** | [[docs/plans/PLAN_IMPLEMENTACION_98H\|Ver detalle]] |
| **Fase II** | Diseño Cinematográfico **Island**, ES/EN/PT, Catálogo 7 UIDs | 20h | ✅ **Completada** | [[docs/plans/PLAN_IMPLEMENTACION_98H\|Ver detalle]] |
| **Fase III** | Motor de Reservas In-Site, Hostfully v3.2 + PriceLabs Sync | 26h | ✅ **Completada** | [[docs/inventory/HOSTFULLY_7_UIDS\|Ver 7 UIDs]] |
| **Fase IV** | Checkout y Pasarela de Pago | 16h | ⏳ **Pendiente** | [[docs/PENDING_ACTIVITIES\|Actividad Diferida]] |
| **Fase V** | Migración Lodgify, Redirecciones 301 WordPress y QA E2E | 16h | 🔜 **Siguiente** | [[docs/plans/PLAN_IMPLEMENTACION_98H\|Plan Fase V]] |
| **Fase VI** | Switchover DNS en Cloudflare y Producción | 10h | ⬜ Pendiente | — |

---

## 🗂️ Índice Maestro de la Bóveda

### 1. Arquitectura & Contexto Técnico (Token-Saver)
- 🏛️ [[docs/architecture/CONTEXTO_TECNICO|Contexto Técnico Único]] — Stack, puerto `3010`, APIs, Supabase (`lhinhhusutedpeuovdkq`), esquema SQL y reglas.
- 📐 [[docs/ARCHITECTURE|Diagrama de Arquitectura]] — Flujo de datos entre Next.js, Supabase, Hostfully y PriceLabs.

### 2. Inventario & PMS (Scoping Estricto)
- 🔑 [[docs/inventory/HOSTFULLY_7_UIDS|Inventario de los 7 UIDs de Hostfully]] — Propiedad Maestra (`63aeba5c...`) + 6 Unidades Hijas y su sincronización de 91 días.
- 🗺️ [[docs/HOSTFULLY_PROPERTIES_MAP|Mapa de Propiedades y Reglas]] — Reglas de negocio y capacidades.

### 3. Planes, Bitácora & Pendientes
- 📝 [[docs/changelog/CHANGELOG_AVANCES|Bitácora de Cambios, Mejoras y Avances]] — Registro cronológico de commits, funcionalidades y mejoras UI.
- 🗓️ [[docs/plans/PLAN_IMPLEMENTACION_98H|Plan de Implementación (6 Fases / 98h)]] — Checklists detallados por fase.
- ⏳ [[docs/PENDING_ACTIVITIES|Registro de Actividades Pendientes]] — Pasarela de pago (Fase IV), redirecciones 301 y migración Lodgify.

---

## ⚡ Comandos Rápidos

```bash
# Servidor local (Puerto dedicado 3010, Webpack para next/font)
npm run dev

# Verificación de tipos TypeScript (sin costo de red)
npx tsc --noEmit

# Compilación de producción
npm run build

# Sincronización manual de 90 días Hostfully -> Supabase
curl -X POST http://localhost:3010/api/hostfully/sync
```
