# 4 Elements Contadora (4elementscontadora.com)

Plataforma web independiente de reservas y presentación para el santuario boutique **4 Elements** en Isla Contadora, Archipiélago de Las Perlas, Panamá.

Reemplaza la web anterior en WordPress y el subdominio de reservas en Lodgify (`booking.4elementscontadora.com`), reutilizando y homologando al 100% la arquitectura probada de **AcoModo Rentals** (`C:\PERSONAL\IA\acomodorentalscom`).

---

## 🛠️ Stack Tecnológico

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Estilos:** Tailwind CSS v4 con variables para las líneas de diseño *Sanctuary* & *Island*
- **Base de Datos & Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- **PMS & Calendario:** Hostfully API v3.2 (GraphQL / REST)
- **Tarifas Dinámicas:** PriceLabs API
- **Atención al Cliente:** Widget flotante de WhatsApp
- **Despliegue:** Docker standalone / Cloudflare DNS

---

## 🏝️ Inventario Scoped a 7 UIDs de Hostfully

### 1. Propiedad Maestra (Complejo Entero)
- **4 Elements - Contadora Island** | UID: `63aeba5c-3c83-4a87-8a95-841cd49ce714` (12 hab / 26 pax)

### 2. Unidades Hijas (6 Unidades)
- **WATER - Villa** | UID: `cf77d3b1-cb29-44f3-a917-6ece6c0df17b` (3 hab / 6 pax)
- **FIRE - Villa** | UID: `53f369c9-1cfe-4a7f-bc7c-2096620d015f` (3 hab / 6 pax)
- **AIR - Upper Flat** | UID: `c078846a-eef9-49a4-b560-0f9c8a6ea8d3` (1 hab / 2 pax)
- **AIR - Lower Flat** | UID: `b8018404-b3e5-4076-8800-68b421f0ed22` (1 hab / 2 pax)
- **EARTH - Upper Flat** | UID: `1d952167-8801-4f7c-b526-94a5d51b5269` (1 hab / 2 pax)
- **EARTH - Lower Flat** | UID: `8c3dd3f4-dc41-4965-ab29-fee621765665` (1 hab / 2 pax)

---

## 📁 Estructura del Proyecto

```text
4ElementsContadora/
├── docs/                             # Documentación técnica y bitácoras
│   ├── ARCHITECTURE.md               # Arquitectura y homologación con AcoModo
│   ├── HOSTFULLY_PROPERTIES_MAP.md   # Mapeo y especificaciones de los 7 UIDs
│   ├── PENDING_ACTIVITIES.md         # Registro de actividades pendientes (Pasarela, etc.)
│   └── ROADMAP_98H.md                # Plan de 6 fases / 98 horas
├── public/                           # Assets estáticos, logos, favicons
├── src/
│   ├── app/                          # App Router de Next.js
│   │   ├── layout.tsx                # Layout principal con Header, Footer y WhatsApp
│   │   └── page.tsx                  # Landing page de presentación e inventario
│   ├── components/                   # Componentes modulares
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   └── whatsapp-button.tsx
│   ├── lib/                          # Módulos y servicios de negocio
│   │   ├── constants/
│   │   │   └── properties.ts         # Definición tipada de los 7 UIDs de Hostfully
│   │   ├── supabase/
│   │   │   ├── client.ts             # Cliente Browser (@supabase/ssr)
│   │   │   └── server.ts             # Cliente Server y Admin
│   │   └── types/
│   │       └── index.ts              # Tipos TypeScript compartidos
│   └── styles/
│       └── globals.css               # Estilos globales y tokens Tailwind v4
├── .env.example                      # Plantilla de variables de entorno
├── next.config.mjs                   # Configuración Next.js y dominios de imágenes
├── package.json                      # Dependencias homologadas
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

---

## 🚀 Inicio Rápido Local

1. **Instalar dependencias:**
   ```bash
   pnpm install
   # o bien: npm install
   ```

2. **Variables de entorno:**
   Copia el archivo `.env.example` a `.env.local` y completa las credenciales de Hostfully y PriceLabs:
   ```bash
   cp .env.example .env.local
   ```

3. **Ejecutar el servidor de desarrollo:**
   ```bash
   pnpm dev
   ```
   Abre [http://localhost:3004](http://localhost:3004) en tu navegador.

---

## 🔗 Repositorio Oficial
- GitHub: [elementscontadora/4elementscontadora](https://github.com/elementscontadora/4elementscontadora)
