export interface PropertyInventoryItem {
  id: string
  name: string
  slug: string
  hostfullyUid: string
  type: 'master' | 'villa' | 'flat'
  element: 'all' | 'water' | 'fire' | 'air' | 'earth'
  bedrooms: number
  maxPax: number
  description: string
  highlight: string
  parentUid?: string
}

export const MASTER_PROPERTY_UID = '63aeba5c-3c83-4a87-8a95-841cd49ce714'

export const PROPERTIES_INVENTORY: PropertyInventoryItem[] = [
  {
    id: 'master-complex',
    name: '4 Elements - Contadora Island (Full Complex)',
    slug: '4-elements-contadora-complex',
    hostfullyUid: '63aeba5c-3c83-4a87-8a95-841cd49ce714',
    type: 'master',
    element: 'all',
    bedrooms: 12,
    maxPax: 26,
    description:
      'Alquiler exclusivo del resort completo: 2 Villas privadas y 4 Flats con acceso total a jardines, piscina y amenidades frente a la isla.',
    highlight: 'Ideal para bodas, retiros corporativos y eventos exclusivos.',
  },
  {
    id: 'water-villa',
    name: 'WATER - Villa',
    slug: 'water-villa',
    hostfullyUid: 'cf77d3b1-cb29-44f3-a917-6ece6c0df17b',
    type: 'villa',
    element: 'water',
    bedrooms: 3,
    maxPax: 6,
    description:
      'Villa privada inspirada en la fluidez y serenidad del agua marina de Contadora.',
    highlight: 'Espacios abiertos, terraza privada y cercanía a la piscina.',
    parentUid: MASTER_PROPERTY_UID,
  },
  {
    id: 'fire-villa',
    name: 'FIRE - Villa',
    slug: 'fire-villa',
    hostfullyUid: '53f369c9-1cfe-4a7f-bc7c-2096620d015f',
    type: 'villa',
    element: 'fire',
    bedrooms: 3,
    maxPax: 6,
    description:
      'Villa de diseño vibrante, materiales nobles y atardeceres dorados frente a la naturaleza.',
    highlight: 'Ambiente cálido, cocina equipada y suites de máximo confort.',
    parentUid: MASTER_PROPERTY_UID,
  },
  {
    id: 'air-upper-flat',
    name: 'AIR - Upper Flat',
    slug: 'air-upper-flat',
    hostfullyUid: 'c078846a-eef9-49a4-b560-0f9c8a6ea8d3',
    type: 'flat',
    element: 'air',
    bedrooms: 1,
    maxPax: 2,
    description:
      'Suite elevada con brisa marina constante y vistas panorámicas hacia la vegetación tropical.',
    highlight: 'Vistas al dosel vegetal y privacidad absoluta para parejas.',
    parentUid: MASTER_PROPERTY_UID,
  },
  {
    id: 'air-lower-flat',
    name: 'AIR - Lower Flat',
    slug: 'air-lower-flat',
    hostfullyUid: 'b8018404-b3e5-4076-8800-68b421f0ed22',
    type: 'flat',
    element: 'air',
    bedrooms: 1,
    maxPax: 2,
    description:
      'Apartamento fresco de planta baja rodeado de jardines aromáticos y ventilación natural.',
    highlight: 'Acceso directo al jardín y terraza exterior sombreada.',
    parentUid: MASTER_PROPERTY_UID,
  },
  {
    id: 'earth-upper-flat',
    name: 'EARTH - Upper Flat',
    slug: 'earth-upper-flat',
    hostfullyUid: '1d952167-8801-4f7c-b526-94a5d51b5269',
    type: 'flat',
    element: 'earth',
    bedrooms: 1,
    maxPax: 2,
    description:
      'Ambiente enraizado con tonos orgánicos, texturas de madera y atmósfera de santuario.',
    highlight: 'Luz natural, acabados artesanales y máxima tranquilidad.',
    parentUid: MASTER_PROPERTY_UID,
  },
  {
    id: 'earth-lower-flat',
    name: 'EARTH - Lower Flat',
    slug: 'earth-lower-flat',
    hostfullyUid: '8c3dd3f4-dc41-4965-ab29-fee621765665',
    type: 'flat',
    element: 'earth',
    bedrooms: 1,
    maxPax: 2,
    description:
      'Apartamento íntimo en planta baja conectado a la tierra y al entorno botánico.',
    highlight: 'Entorno de retiro natural, silencio y descanso reparador.',
    parentUid: MASTER_PROPERTY_UID,
  },
]

export const HOSTFULLY_SCOPED_UIDS = PROPERTIES_INVENTORY.map((p) => p.hostfullyUid)
