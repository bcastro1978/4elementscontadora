-- ==============================================================================
-- 4 Elements Contadora - Initial Database Schema (Supabase)
-- Homologado con AcoModo Rentals y acotado al inventario de 7 UIDs de Hostfully
-- ==============================================================================

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLA DE PROPIEDADES (PROPERTIES)
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostfully_uid VARCHAR(255) UNIQUE NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  property_type VARCHAR(100) NOT NULL, -- 'master', 'villa', 'flat'
  element VARCHAR(50) NOT NULL,        -- 'all', 'water', 'fire', 'air', 'earth'
  bedrooms INTEGER DEFAULT 1,
  beds INTEGER DEFAULT 1,
  bathrooms DECIMAL(3,1) DEFAULT 1.0,
  max_guests INTEGER DEFAULT 2,
  description TEXT,
  highlight TEXT,
  parent_uid VARCHAR(255),
  
  -- Precios y estancia
  currency VARCHAR(3) DEFAULT 'USD',
  daily_rate DECIMAL(10,2) DEFAULT 0.00,
  cleaning_fee DECIMAL(10,2) DEFAULT 0.00,
  security_deposit DECIMAL(10,2) DEFAULT 0.00,
  minimum_stay INTEGER DEFAULT 1,
  
  -- Ubicación fija en Isla Contadora
  city VARCHAR(100) DEFAULT 'Isla Contadora',
  state VARCHAR(100) DEFAULT 'Archipiélago de Las Perlas',
  country VARCHAR(100) DEFAULT 'Panamá',
  country_code VARCHAR(3) DEFAULT 'PA',
  
  -- Multimedia
  main_image_url TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  amenities JSONB DEFAULT '[]'::jsonb,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  
  -- Metadatos
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para búsquedas y consultas
CREATE INDEX IF NOT EXISTS idx_properties_hostfully_uid ON public.properties(hostfully_uid);
CREATE INDEX IF NOT EXISTS idx_properties_slug ON public.properties(slug);
CREATE INDEX IF NOT EXISTS idx_properties_element ON public.properties(element);

-- 3. TABLA DE CALENDARIO Y TARIFAS DINÁMICAS (PRICELABS / HOSTFULLY)
CREATE TABLE IF NOT EXISTS public.property_calendar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostfully_uid VARCHAR(255) NOT NULL REFERENCES public.properties(hostfully_uid) ON DELETE CASCADE,
  date DATE NOT NULL,
  is_available BOOLEAN DEFAULT true,
  price DECIMAL(10,2) NOT NULL,
  min_stay INTEGER DEFAULT 1,
  source VARCHAR(50) DEFAULT 'pricelabs', -- 'pricelabs', 'hostfully', 'manual'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(hostfully_uid, date)
);

CREATE INDEX IF NOT EXISTS idx_calendar_lookup ON public.property_calendar(hostfully_uid, date);

-- 4. TABLA DE RESERVAS Y COTIZACIONES (RESERVATIONS)
CREATE TABLE IF NOT EXISTS public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostfully_uid VARCHAR(255) NOT NULL REFERENCES public.properties(hostfully_uid),
  hostfully_lead_uid VARCHAR(255),
  
  -- Datos del Huésped
  guest_name VARCHAR(255) NOT NULL,
  guest_email VARCHAR(255) NOT NULL,
  guest_phone VARCHAR(50),
  
  -- Fechas y Pax
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  guests_count INTEGER NOT NULL DEFAULT 1,
  nights_count INTEGER NOT NULL,
  
  -- Desglose Financiero
  base_price DECIMAL(10,2) NOT NULL,
  cleaning_fee DECIMAL(10,2) DEFAULT 0.00,
  taxes DECIMAL(10,2) DEFAULT 0.00,
  service_fee DECIMAL(10,2) DEFAULT 0.00,
  total_price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  
  -- Estado de la reserva
  status VARCHAR(50) NOT NULL DEFAULT 'pendiente', 
  -- 'cotizacion', 'pendiente', 'confirmada', 'cancelada'
  
  payment_status VARCHAR(50) DEFAULT 'pendiente',
  payment_method VARCHAR(50), -- 'whatsapp_manual', 'pasarela_pendiente'
  special_requests TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reservations_dates ON public.reservations(hostfully_uid, check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON public.reservations(status);

-- 5. TABLA DE CONSULTAS DE BODAS Y TRASLADOS (INQUIRIES)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL, -- 'boda', 'evento_corporativo', 'traslado_ferry', 'vuelo_charter', 'general'
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  estimated_date DATE,
  estimated_guests INTEGER,
  message TEXT,
  status VARCHAR(50) DEFAULT 'nuevo', -- 'nuevo', 'contactado', 'cerrado'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. POLÍTICAS DE SEGURIDAD ROW LEVEL SECURITY (RLS)
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura pública para catálogo y disponibilidad
CREATE POLICY "Lectura pública de propiedades activas" 
  ON public.properties FOR SELECT 
  USING (is_active = true);

CREATE POLICY "Lectura pública de calendario" 
  ON public.property_calendar FOR SELECT 
  USING (true);

-- Inserción de reservas y consultas desde el portal
CREATE POLICY "Permitir crear cotizaciones y reservas" 
  ON public.reservations FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Permitir crear consultas e inquiries" 
  ON public.inquiries FOR INSERT 
  WITH CHECK (true);

-- 7. SEED DATA: INVENTARIO INICIAL DE LAS 7 PROPIEDADES
INSERT INTO public.properties (hostfully_uid, slug, name, property_type, element, bedrooms, beds, bathrooms, max_guests, description, highlight, parent_uid)
VALUES
  (
    '63aeba5c-3c83-4a87-8a95-841cd49ce714',
    '4-elements-contadora-complex',
    '4 Elements - Contadora Island (Full Complex)',
    'master',
    'all',
    12,
    14,
    12.0,
    26,
    'Alquiler exclusivo del resort completo: 2 Villas privadas y 4 Flats con acceso total a jardines, piscina y amenidades frente a la isla.',
    'Ideal para bodas, retiros corporativos y eventos exclusivos.',
    NULL
  ),
  (
    'cf77d3b1-cb29-44f3-a917-6ece6c0df17b',
    'water-villa',
    'WATER - Villa',
    'villa',
    'water',
    3,
    3,
    3.0,
    6,
    'Villa privada inspirada en la fluidez y serenidad del agua marina de Contadora.',
    'Espacios abiertos, terraza privada y cercanía a la piscina.',
    '63aeba5c-3c83-4a87-8a95-841cd49ce714'
  ),
  (
    '53f369c9-1cfe-4a7f-bc7c-2096620d015f',
    'fire-villa',
    'FIRE - Villa',
    'villa',
    'fire',
    3,
    3,
    3.0,
    6,
    'Villa de diseño vibrante, materiales nobles y atardeceres dorados frente a la naturaleza.',
    'Ambiente cálido, cocina equipada y suites de máximo confort.',
    '63aeba5c-3c83-4a87-8a95-841cd49ce714'
  ),
  (
    'c078846a-eef9-49a4-b560-0f9c8a6ea8d3',
    'air-upper-flat',
    'AIR - Upper Flat',
    'flat',
    'air',
    1,
    1,
    1.0,
    2,
    'Suite elevada con brisa marina constante y vistas panorámicas hacia la vegetación tropical.',
    'Vistas al dosel vegetal y privacidad absoluta para parejas.',
    '63aeba5c-3c83-4a87-8a95-841cd49ce714'
  ),
  (
    'b8018404-b3e5-4076-8800-68b421f0ed22',
    'air-lower-flat',
    'AIR - Lower Flat',
    'flat',
    'air',
    1,
    1,
    1.0,
    2,
    'Apartamento fresco de planta baja rodeado de jardines aromáticos y ventilación natural.',
    'Acceso directo al jardín y terraza exterior sombreada.',
    '63aeba5c-3c83-4a87-8a95-841cd49ce714'
  ),
  (
    '1d952167-8801-4f7c-b526-94a5d51b5269',
    'earth-upper-flat',
    'EARTH - Upper Flat',
    'flat',
    'earth',
    1,
    1,
    1.0,
    2,
    'Ambiente enraizado con tonos orgánicos, texturas de madera y atmósfera de santuario.',
    'Luz natural, acabados artesanales y máxima tranquilidad.',
    '63aeba5c-3c83-4a87-8a95-841cd49ce714'
  ),
  (
    '8c3dd3f4-dc41-4965-ab29-fee621765665',
    'earth-lower-flat',
    'EARTH - Lower Flat',
    'flat',
    'earth',
    1,
    1,
    1.0,
    2,
    'Apartamento íntimo en planta baja conectado a la tierra y al entorno botánico.',
    'Entorno de retiro natural, silencio y descanso reparador.',
    '63aeba5c-3c83-4a87-8a95-841cd49ce714'
  )
ON CONFLICT (hostfully_uid) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  highlight = EXCLUDED.highlight,
  bedrooms = EXCLUDED.bedrooms,
  max_guests = EXCLUDED.max_guests,
  updated_at = CURRENT_TIMESTAMP;

-- 8. TABLA DE AUDITORÍA DE WEBHOOKS (WEBHOOK_LOGS)
CREATE TABLE IF NOT EXISTS public.webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source VARCHAR(50) NOT NULL DEFAULT 'hostfully',
  event_type VARCHAR(100) NOT NULL,
  payload JSONB NOT NULL,
  processing_status VARCHAR(30) NOT NULL DEFAULT 'success',
  error_message TEXT,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_webhook_logs_source_date ON public.webhook_logs(source, processed_at DESC);
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;
