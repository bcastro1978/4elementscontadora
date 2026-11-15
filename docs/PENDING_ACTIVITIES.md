# Registro de Actividades Pendientes - 4 Elements Contadora

Este documento mantiene el seguimiento explícito de los requerimientos diferidos o que dependen de insumos externos:

---

## 1. Pasarela de Pago (Fase IV)
- **Estado:** Pendiente por definir e implementar.
- **Acción Requerida:** 
  - Evaluar pasarela definitiva (Stripe, PagueloFacil, CyberSource/Credicorp Bank como en AcoModo, o Tilopay).
  - En la fase actual e intermedia, las solicitudes de reserva se canalizan mediante cotización directa y botón de WhatsApp asistido.

## 2. Credenciales de Hostfully & PriceLabs
- **Estado:** Pendientes de incorporar al `.env.local`.
- **Acción Requerida:** 
  - `HOSTFULLY_API_KEY`
  - `HOSTFULLY_AGENCY_UID`
  - `PRICELABS_API_KEY`

## 3. Selección Final de Línea Visual (Fase II)
- **Estado:** En evaluación entre las 2 propuestas:
  - **Opción 1 ("Sanctuary"):** Minimalismo sereno, marfil/dorado, Cormorant Garamond + Jost.
  - **Opción 2 ("Island"):** Aventura y naturaleza tropical, tonos jungla/terracota/teal, Fraunces + DM Sans.

## 4. Redirecciones 301 de WordPress y Migración de Lodgify (Fase V)
- **Estado:** Programado para Fase V (16h).
- **Acción Requerida:** Mapear URLs antiguas de WordPress (`4elementscontadora.com/*`) y subdominio de Lodgify (`booking.4elementscontadora.com/*`).
