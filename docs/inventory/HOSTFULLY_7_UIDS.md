---
tags:
  - hostfully
  - inventory
  - scoping
---

# 🔑 Inventario Estricto: 7 UIDs de Hostfully

Volver al [[00 - Project Dashboard|Dashboard Principal]].

El portal opera **exclusivamente** sobre estos 7 UIDs validados por `assertScopedUid()` en `src/lib/hostfully/client.ts`:

| # | Nombre | Hostfully UID | Slug Web | Tipo | Hab. | Max Pax (Web Cap) | Sync Supabase |
| :-: | :--- | :--- | :--- | :--- | :-: | :-: | :-: |
| 1 | **4 Elements - Contadora Island** *(Master)* | `63aeba5c-3c83-4a87-8a95-841cd49ce714` | `4-elements-contadora-complex` | `master` | 12 | 26 *(UI cap: 18)* | ✅ 91 días |
| 2 | **WATER - Villa** | `cf77d3b1-cb29-44f3-a917-6ece6c0df17b` | `water-villa` | `villa` | 3 | 6 | ✅ 91 días |
| 3 | **FIRE - Villa** | `53f369c9-1cfe-4a7f-bc7c-2096620d015f` | `fire-villa` | `villa` | 3 | 6 | ✅ 91 días |
| 4 | **AIR - Upper Flat** | `c078846a-eef9-49a4-b560-0f9c8a6ea8d3` | `air-upper-flat` | `flat` | 1 | 2 | ✅ 91 días |
| 5 | **AIR - Lower Flat** | `b8018404-b3e5-4076-8800-68b421f0ed22` | `air-lower-flat` | `flat` | 1 | 2 | ✅ 91 días |
| 6 | **EARTH - Upper Flat** | `1d952167-8801-4f7c-b526-94a5d51b5269` | `earth-upper-flat` | `flat` | 1 | 2 | ✅ 91 días |
| 7 | **EARTH - Lower Flat** | `8c3dd3f4-dc41-4965-ab29-fee621765665` | `earth-lower-flat` | `flat` | 1 | 2 | ✅ 91 días |

---

## 🔄 Sincronización Automática / Manual
- **Endpoint:** `POST /api/hostfully/sync`
- **Fuente de tarifas:** Hostfully API v3.2 + PriceLabs (con caché en `public.property_calendar`).
- **Regla de negocio:** El selector de huéspedes de la web está limitado a **18 huéspedes** por solicitud del cliente.
