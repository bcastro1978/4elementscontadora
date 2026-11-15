# Mapeo de Inventario Hostfully - 4 Elements Contadora

El proyecto está **estrictamente acotado (scoping estricto)** a un inventario de **7 UIDs de Hostfully**:

---

## 1. Propiedad Maestra (Complejo Entero)

| Nombre de la Propiedad | Hostfully UID | Tipo | Capacidad | Habitaciones | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **4 Elements - Contadora Island** | `63aeba5c-3c83-4a87-8a95-841cd49ce714` | Master Complex | 26 Pax | 12 Habitaciones | Alquiler íntegro del resort: 2 villas + 4 flats para bodas y retiros exclusivos. |

---

## 2. Unidades Hijas (6 Unidades)

| Unidad | Hostfully UID | Elemento | Tipo | Capacidad | Habitaciones |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WATER - Villa** | `cf77d3b1-cb29-44f3-a917-6ece6c0df17b` | Agua | Villa privada | 6 Pax | 3 Habitaciones |
| **FIRE - Villa** | `53f369c9-1cfe-4a7f-bc7c-2096620d015f` | Fuego | Villa privada | 6 Pax | 3 Habitaciones |
| **AIR - Upper Flat** | `c078846a-eef9-49a4-b560-0f9c8a6ea8d3` | Aire | Suite superior | 2 Pax | 1 Habitación |
| **AIR - Lower Flat** | `b8018404-b3e5-4076-8800-68b421f0ed22` | Aire | Suite inferior | 2 Pax | 1 Habitación |
| **EARTH - Upper Flat** | `1d952167-8801-4f7c-b526-94a5d51b5269` | Tierra | Suite superior | 2 Pax | 1 Habitación |
| **EARTH - Lower Flat** | `8c3dd3f4-dc41-4965-ab29-fee621765665` | Tierra | Suite inferior | 2 Pax | 1 Habitación |

---

## 3. Reglas de Negocio para el Motor de Reservas (Fase III)
- **Bloqueo Cruzado:** Si el Complejo Maestro (`63aeba5c...`) se reserva, las 6 unidades hijas deben bloquearse automáticamente en las fechas correspondientes.
- **Sincronización:** Cada consulta de disponibilidad evalúa tanto la unidad individual como el estado del complejo maestro.
