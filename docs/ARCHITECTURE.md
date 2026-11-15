# Arquitectura Técnica - 4 Elements Contadora (4elementscontadora.com)

## 1. Visión General
El proyecto "4 Elements Contadora" reemplaza una web anticuada en WordPress y un motor de reservas en Lodgify (`booking.4elementscontadora.com`) con una plataforma moderna, rápida y unificada construida sobre Next.js 16 (App Router) y TypeScript, homologando al 100% la lógica de negocio probada en **AcoModo Rentals** (`acomodorentals.com`).

---

## 2. Pila Tecnológica (Tech Stack)

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Framework Web** | Next.js 16 (App Router) + React 19 | SSR, streaming, renderizado rápido y SEO |
| **Estilos & UI** | Tailwind CSS v4 + Lucide Icons | Diseño responsive de lujo boutique |
| **Base de Datos & Auth** | Supabase (PostgreSQL + RLS + SSR Client) | Instancia nueva dedicada para datos y cotizaciones |
| **PMS & Disponibilidad**| Hostfully API v3.2 (GraphQL & REST) | Inventario estricto de las 7 propiedades |
| **Tarifación Dinámica** | PriceLabs API v1 | Reglas de estancia mínima y precios por noche |
| **Atención al Cliente** | WhatsApp Floating Widget | Asistencia directa y conversión de reservas |
| **Infraestructura** | Cloudflare DNS + Docker Standalone | Despliegue optimizado y seguro |

---

## 3. Homologación con AcoModo Rentals
Para cumplir la meta estricta de **98 horas**, se reutilizan los módulos probados de AcoModo:
- **`hostfully-pricing.service`**: Cálculo de desglose de noches, tasas de limpieza, impuestos y estancias mínimas.
- **`pricelabs-service`**: Extracción y caché de tarifas actualizadas por UID.
- **`supabase/client` y `supabase/server`**: Manejo de sesiones y consultas con `@supabase/ssr`.
- **Patrón de Cache & Server Actions**: Prevención de saturación de cuotas en Hostfully API mediante caché en base de datos.

---

## 4. Flujo de Datos
```mermaid
flowchart LR
    User[Huésped Web / Móvil] --> NextApp[Next.js 16 App Router]
    NextApp <--> Supabase[(Supabase DB & Auth)]
    NextApp <--> HostfullyAPI[Hostfully API v3.2]
    NextApp <--> PriceLabsAPI[PriceLabs Engine]
    NextApp --> WhatsApp[WhatsApp Direct Support]
```
