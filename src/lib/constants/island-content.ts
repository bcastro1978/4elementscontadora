import { Locale } from '@/lib/i18n/translations'

const U = 'https://4elementscontadora.com/wp-content/uploads/'

export const ISLAND_MEDIA = {
  logoWhite: U + '2020/04/FOUR_logo-white.svg',
  logoBlack: U + '2020/04/FOUR_logo-black-2.svg',
  favicon: U + '2020/05/cropped-FOUR_logo-favicon-2-270x270.png',
  namaste: U + '2020/07/Namaste-139x72.png',
  map: U + '2020/07/Google-Map@2x-1024x499.png',
  mapsUrl: 'https://goo.gl/maps/U9dLGsUMhw9Tipyc6',
  instagramUrl: 'https://www.instagram.com/contadora4elements/',
  heroSlides: [
    U + '2020/05/DJI_0041.jpg',
    U + '2020/04/3C0A0390_ret.jpg',
    U + '2020/05/beach1.jpeg',
    U + '2020/04/resort3.jpg',
    U + '2020/05/DJI_0030.jpg',
  ],
  resort: U + '2020/07/resort3-1280x863.jpg',
  design: U + '2020/07/3C0A9977_ret-1088x1278.jpg',
  beach: U + '2020/05/beach1.jpeg',
  destinationA: U + '2020/07/outgoingtide-564x768.jpg',
  destinationB: U + '2020/07/peter-fogden-toB7tKXne7U-unsplash-512x768.jpg',
  wedding1: U + '2020/05/sarani_wedding4-1280x853.jpg',
  wedding2: U + '2020/05/sarani_wedding2_vertical-512x768.jpg',
  wedding3: U + '2020/05/sarani_wedding1-1280x853.jpg',
  social: U + '2020/07/ben-white-PAiVzSmYy-c-unsplash-576x768.jpg',
  gallery: [
    U + '2020/05/DJI_0001a-new2-1280x487.jpg',
    U + '2020/04/3C0A0390_ret-1024x683.jpg',
    U + '2020/05/beach1.jpeg',
    U + '2020/04/resort3-1280x853.jpg',
    U + '2020/04/3C0A0213-1280x853.jpg',
    U + '2020/05/3C0A0571-1280x853.jpg',
    U + '2020/04/3C0A0409-1280x853.jpg',
    U + '2020/04/3C0A0546-1280x867.jpg',
    U + '2020/05/resort1-1280x849.jpg',
    U + '2020/04/3C0A0584-1280x853.jpg',
    U + '2020/04/3C0A0607-1280x792.jpg',
    U + '2020/04/DJI_0029-1280x719.jpg',
    U + '2020/04/DJI_0030-1280x719.jpg',
    U + '2020/04/3C0A9977-1280x852.jpg',
    U + '2020/04/3C0A0521-1280x853.jpg',
    U + '2020/04/DJI_0036-1280x719.jpg',
    U + '2020/04/3C0A0524-1280x853.jpg',
    U + '2020/04/resort4-1280x853.jpg',
    U + '2020/05/sarani_wedding4-1280x854.jpg',
    U + '2020/05/sarani_wedding1-1280x853.jpg',
  ],
}

const WATER_GALLERY = [
  '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
  '/properties/02_VILLA_WATER/02_water4.jpg',
  '/properties/02_VILLA_WATER/03_water3.jpg',
  '/properties/02_VILLA_WATER/04_water2.jpg',
  '/properties/02_VILLA_WATER/05_water10.jpg',
]

const FIRE_GALLERY = [
  '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
  '/properties/03_VILLA_FIRE/02_water4.jpg',
  '/properties/03_VILLA_FIRE/03_water3.jpg',
  '/properties/03_VILLA_FIRE/04_water9.jpg',
  '/properties/03_VILLA_FIRE/05_3C0A0213-1280x853.jpg',
]

const FLAT_GALLERY_AIR = [
  '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
  '/properties/04_FLATS_AIR/02_3C0A0546-1280x867.jpg',
  '/properties/04_FLATS_AIR/03_3C0A0584-1280x853.jpg',
  '/properties/04_FLATS_AIR/04_3C0A0521-1280x853.jpg',
]

const FLAT_GALLERY_EARTH = [
  '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
  '/properties/05_FLATS_EARTH/02_3C0A0409-1280x853.jpg',
  '/properties/05_FLATS_EARTH/03_3C0A0607-1280x792.jpg',
  '/properties/05_FLATS_EARTH/04_3C0A0524-1280x853.jpg',
]

export interface ScopedUnitRichData {
  id: string
  hostfullyUid: string
  slug: string
  type: 'master' | 'villa' | 'flat'
  element: 'all' | 'water' | 'fire' | 'air' | 'earth'
  tabLabel: Record<Locale, string>
  title: Record<Locale, string>
  size: string
  bedrooms: number
  maxPax: number
  cover: string
  gallery: string[]
  description: Record<Locale, string>
  features: Record<Locale, string[]>
}

export const SCOPED_UNITS_RICH: ScopedUnitRichData[] = [
  {
    id: 'master-complex',
    hostfullyUid: '63aeba5c-3c83-4a87-8a95-841cd49ce714',
    slug: '4-elements-contadora-complex',
    type: 'master',
    element: 'all',
    tabLabel: {
      es: 'Complejo Entero',
      en: 'Full Complex',
      pt: 'Complexo Completo',
    },
    title: {
      es: '4 Elements - Contadora Island (Complejo Completo)',
      en: '4 Elements - Contadora Island (Full Compound)',
      pt: '4 Elements - Ilha Contadora (Complexo Completo)',
    },
    size: '4,600+',
    bedrooms: 12,
    maxPax: 26,
    cover: '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/01_resort3-1280x863.jpg',
    gallery: [
      '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/01_resort3-1280x863.jpg',
      '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/02_DJI_0041.jpg',
      '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/03_beach1.jpeg',
      '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/04_3C0A0213-1280x853.jpg',
      '/properties/01_COMPLEJO_COMPLETO_4_ELEMENTS/05_sarani_wedding4-1280x853.jpg',
    ],
    description: {
      es: 'Reserva privada de las 2 Villas completas y los 4 Flats independientes. Disfruta de 12 habitaciones, piscina infinita, jacuzzi panorámico, acceso exclusivo al Beach Club Gazebo, playa privada y personal dedicado para bodas, retiros corporativos o reuniones familiares de hasta 26 huéspedes.',
      en: 'Private buyout of all 2 full Villas and 4 independent Flats. Enjoy 12 bedrooms, infinity pool, panoramic Jacuzzi, exclusive access to the Beach Club Gazebo, private reef-protected beach, and dedicated staff for weddings, corporate retreats, or family gatherings up to 26 guests.',
      pt: 'Reserva exclusiva de todas as 2 Villas completas e 4 Flats independentes. Desfrute de 12 quartos, piscina infinita, jacuzzi panorâmica, acesso exclusivo ao Beach Club Gazebo, praia privada e equipe dedicada para casamentos ou retiros de até 26 hóspedes.',
    },
    features: {
      es: [
        'Exclusividad total del complejo sobre el acantilado de 6 metros',
        'Acceso a las 2 Villas (Water & Fire) + 4 Suites (Air & Earth)',
        'Playa privada protegida por arrecife y Beach Club Gazebo con fogata',
        'Asistencia de mayordomo 24 horas y personal de hospitalidad',
        'Equipos de sonido Harman Kardon y Wi-Fi de alta velocidad en todo el resort',
        'Capacidad máxima de 26 huéspedes en 12 habitaciones',
      ],
      en: [
        'Total private buyout of the 6-meter clifftop compound',
        'Includes 2 Villas (Water & Fire) + 4 Suites (Air & Earth)',
        'Reef-protected private beach & Beach Club Gazebo with fire pit',
        '24-hour dedicated butler assistance and hospitality staff',
        'Harman Kardon sound systems and high-speed Wi-Fi throughout',
        'Sleeps up to 26 guests across 12 bedrooms',
      ],
      pt: [
        'Exclusividade total do complexo sobre a falésia de 6 metros',
        'Inclui 2 Villas (Water & Fire) + 4 Suítes (Air & Earth)',
        'Praia privada protegida por recife e Beach Club Gazebo',
        'Assistência de mordomo 24 horas e equipe dedicada',
        'Sistemas de som Harman Kardon e Wi-Fi em todo o resort',
        'Capacidade para até 26 hóspedes em 12 quartos',
      ],
    },
  },
  {
    id: 'water-villa',
    hostfullyUid: 'cf77d3b1-cb29-44f3-a917-6ece6c0df17b',
    slug: 'water-villa',
    type: 'villa',
    element: 'water',
    tabLabel: { es: 'WATER Villa', en: 'WATER Villa', pt: 'WATER Villa' },
    title: { es: 'WATER - Villa', en: 'WATER - Villa', pt: 'WATER - Villa' },
    size: '1,300',
    bedrooms: 3,
    maxPax: 7,
    cover: '/properties/02_VILLA_WATER/01_water-7-1024x656.jpg',
    gallery: WATER_GALLERY,
    description: {
      es: 'Villa de dos niveles más loft frente al océano. Cuenta con dos dormitorios principales (camas King ajustables), loft superior, amplia sala-comedor interior/exterior, piscina principal al fondo y jacuzzi en terraza frontal con vista ininterrumpida al Pacífico.',
      en: 'Two-story oceanfront villa plus third-floor loft. Features two oversized King bedrooms, loft space, expansive indoor/outdoor living and dining areas, main pool off the back entrance, and Jacuzzi off the front terrace overlooking the Pacific.',
      pt: 'Villa de dois andares com loft de frente para o mar. Possui dois quartos King espaçosos, loft superior, áreas de estar internas/externas, piscina nos fundos e jacuzzi no terraço frontal com vista panorâmica do Pacífico.',
    },
    features: {
      es: [
        '1,300 pies cuadrados con vista directa al Océano Pacífico',
        '2 dormitorios King ajustables + loft con 2 camas Twin XL',
        'Baños en porcelanato italiano gris con ducha de lluvia y lavabos en piedra tallada',
        'Cocina completa equipada, mini-bar y máquina de café Lavazza',
        'Sistema de audio Harman Kardon Studio & Smart TV UHD',
        'Servicio de mayordomo 24 horas y amenidades orgánicas de spa',
      ],
      en: [
        '1,300 sq ft with direct Pacific Ocean view',
        '2 King adjustable bedrooms + loft with 2 Twin XL beds',
        'Italian tiled bathrooms with rain showers & hand-carved stone sinks',
        'Full-size kitchen, mini-bar & in-room Lavazza coffee machine',
        'Harman Kardon Studio Sound System & UHD Smart TVs',
        '24-hour butler assistance & organic spa amenities',
      ],
      pt: [
        '1.300 pés quadrados com vista direta para o Pacífico',
        '2 quartos King ajustáveis + loft com 2 camas Twin XL',
        'Banheiros em porcelanato italiano com chuveiro de chuva e pias em pedra',
        'Cozinha completa, frigobar e máquina de café Lavazza',
        'Sistema de som Harman Kardon & Smart TV UHD',
        'Serviço de mordomo 24 horas e amenidades orgânicas de spa',
      ],
    },
  },
  {
    id: 'fire-villa',
    hostfullyUid: '53f369c9-1cfe-4a7f-bc7c-2096620d015f',
    slug: 'fire-villa',
    type: 'villa',
    element: 'fire',
    tabLabel: { es: 'FIRE Villa', en: 'FIRE Villa', pt: 'FIRE Villa' },
    title: { es: 'FIRE - Villa', en: 'FIRE - Villa', pt: 'FIRE - Villa' },
    size: '1,300',
    bedrooms: 3,
    maxPax: 7,
    cover: '/properties/03_VILLA_FIRE/01_villa3-1024x656.jpg',
    gallery: FIRE_GALLERY,
    description: {
      es: 'Villa privada de arquitectura balinesa contemporánea con maderas Bangkirai y antigüedades de Bali. Ofrece dos terrazas privadas, cocina completa, vista frontal a los atardeceres dorados del Pacífico y acceso inmediato a las áreas de piscina.',
      en: 'Private Balinese-modern villa crafted with Bangkirai hardwoods and authentic Bali antiques. Features two private terraces, full-size kitchen, front-row seats to golden Pacific sunsets, and immediate pool access.',
      pt: 'Villa privada de arquitetura balinesa contemporânea com madeiras Bangkirai e antiguidades de Bali. Oferece dois terraços privados, cozinha completa, vista para o pôr do sol dourado e acesso imediato à piscina.',
    },
    features: {
      es: [
        '1,300 pies cuadrados distribuidos en 2 plantas + loft panorámico',
        'Dos terrazas privadas con muebles de teca artesanal',
        'Decoración con piezas únicas y esculturas traídas de Bali',
        'Cocina equipada completa, caja fuerte y mini-bar',
        'Audio Harman Kardon Studio & Wi-Fi de alta velocidad',
        'Mayordomo 24 horas y servicio nocturno de cortesía',
      ],
      en: [
        '1,300 sq ft across 2 stories + panoramic loft',
        'Two private patio terraces with handcrafted teak furnishings',
        'Curated Balinese antiques and bespoke art pieces',
        'Full-size kitchen, in-villa safe & mini-bar',
        'Harman Kardon Studio audio & high-speed Wi-Fi',
        '24h butler service & nightly turndown service',
      ],
      pt: [
        '1.300 pés quadrados em 2 andares + loft panorâmico',
        'Dois terraços privados com mobiliário artesanal em teca',
        'Decoração com antiguidades exclusivas de Bali',
        'Cozinha completa, cofre e frigobar',
        'Áudio Harman Kardon Studio & Wi-Fi de alta velocidade',
        'Mordomo 24h e serviço noturno de abertura de cama',
      ],
    },
  },
  {
    id: 'air-upper-flat',
    hostfullyUid: 'c078846a-eef9-49a4-b560-0f9c8a6ea8d3',
    slug: 'air-upper-flat',
    type: 'flat',
    element: 'air',
    tabLabel: { es: 'AIR Upper', en: 'AIR Upper', pt: 'AIR Upper' },
    title: { es: 'AIR - Upper Flat', en: 'AIR - Upper Flat', pt: 'AIR - Upper Flat' },
    size: '500',
    bedrooms: 1,
    maxPax: 3,
    cover: '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
    gallery: FLAT_GALLERY_AIR,
    description: {
      es: 'Suite elevada en segundo piso diseñada para capturar la brisa marina constante. Dispone de cama King ajustable, área de estar con sofá de teca tallada a mano y doble puerta corrediza hacia una amplia terraza cubierta con vista al mar y jardines.',
      en: 'Elevated second-floor suite designed to capture constant Pacific breezes. Features a King adjustable bed, seating lounge with hand-carved teak daybed, and double glass doors opening to an oversized covered ocean-view terrace.',
      pt: 'Suíte elevada no segundo andar projetada para capturar as brisas marinhas constantes. Dispõe de cama King ajustável, sala de estar com sofá de teca esculpido à mão e terraço coberto com vista para o mar.',
    },
    features: {
      es: [
        '500 pies cuadrados elevados sobre jardines de meditación',
        'Cama King ajustable + sofá cama artesanal de teca',
        'Amplia terraza privada cubierta con vista al Pacífico y piscina',
        'Mini-bar, microondas y estación de café Lavazza & té',
        'Baño en piedra tallada con ducha de lluvia italiana',
        'Asistencia de mayordomo 24 horas',
      ],
      en: [
        '500 sq ft elevated above meditation gardens',
        'King adjustable bed + hand-carved teak daybed',
        'Oversized covered private terrace facing the Pacific & pool',
        'Mini-bar, microwave & Lavazza coffee/tea station',
        'Italian tiled rain shower & hand-carved stone sink',
        '24-hour butler assistance',
      ],
      pt: [
        '500 pés quadrados elevados sobre jardins de meditação',
        'Cama King ajustável + sofá de teca esculpido à mão',
        'Amplo terraço coberto privado com vista para o Pacífico e piscina',
        'Frigobar, micro-ondas e estação de café Lavazza & chá',
        'Banheiro em porcelanato italiano e pia de pedra',
        'Assistência de mordomo 24 horas',
      ],
    },
  },
  {
    id: 'air-lower-flat',
    hostfullyUid: 'b8018404-b3e5-4076-8800-68b421f0ed22',
    slug: 'air-lower-flat',
    type: 'flat',
    element: 'air',
    tabLabel: { es: 'AIR Lower', en: 'AIR Lower', pt: 'AIR Lower' },
    title: { es: 'AIR - Lower Flat', en: 'AIR - Lower Flat', pt: 'AIR - Lower Flat' },
    size: '500',
    bedrooms: 1,
    maxPax: 2,
    cover: '/properties/04_FLATS_AIR/02_3C0A0546-1280x867.jpg',
    gallery: [
      '/properties/04_FLATS_AIR/02_3C0A0546-1280x867.jpg',
      '/properties/04_FLATS_AIR/01_earth2-thumb-1024x698.jpg',
      '/properties/04_FLATS_AIR/03_3C0A0584-1280x853.jpg',
      '/properties/04_FLATS_AIR/04_3C0A0521-1280x853.jpg',
    ],
    description: {
      es: 'Suite íntima en planta baja con acceso directo a la piscina y jardines tropicales. Cama King, zona de estar acogedora, terraza sombreada y acabados de lujo importados de Bali para una escapada en pareja.',
      en: 'Intimate ground-floor suite with direct access to the main pool and tropical gardens. Features a King bed, cozy lounge area, shaded patio terrace, and authentic Balinese luxury finishes.',
      pt: 'Suíte íntima no térreo com acesso direto à piscina principal e jardins tropicais. Cama King, área de estar acolhedora, terraço sombreado e acabamentos autênticos de Bali.',
    },
    features: {
      es: [
        'Acceso directo a nivel de piscina y jardines botánicos',
        'Cama King ajustable con lencería de lujo',
        'Terraza privada cubierta con vista al entorno natural',
        'Audio Harman Kardon & Smart TV UHD',
        'Café Lavazza, mini-bar y servicio de cortesía nocturna',
      ],
      en: [
        'Direct ground-level access to main pool & botanical gardens',
        'King adjustable bed with luxury linens',
        'Shaded private patio terrace',
        'Harman Kardon audio & UHD Smart TV',
        'Lavazza coffee, mini-bar & nightly turndown service',
      ],
      pt: [
        'Acesso direto ao nível da piscina e jardins botânicos',
        'Cama King ajustável com enxoval de luxo',
        'Terraço privado sombreado',
        'Áudio Harman Kardon & Smart TV UHD',
        'Café Lavazza, frigobar e serviço noturno',
      ],
    },
  },
  {
    id: 'earth-upper-flat',
    hostfullyUid: '1d952167-8801-4f7c-b526-94a5d51b5269',
    slug: 'earth-upper-flat',
    type: 'flat',
    element: 'earth',
    tabLabel: { es: 'EARTH Upper', en: 'EARTH Upper', pt: 'EARTH Upper' },
    title: { es: 'EARTH - Upper Flat', en: 'EARTH - Upper Flat', pt: 'EARTH - Upper Flat' },
    size: '500',
    bedrooms: 1,
    maxPax: 3,
    cover: '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
    gallery: FLAT_GALLERY_EARTH,
    description: {
      es: 'Santuario superior de tonos orgánicos, piedra volcánica y maderas cálidas. Ofrece vistas privilegiadas al Pacífico y los jardines de meditación desde una amplia terraza privada cubierta.',
      en: 'Upper-level sanctuary crafted in organic tones, volcanic stone, and warm hardwoods. Offers sweeping views over the Pacific and meditation gardens from a spacious covered terrace.',
      pt: 'Santuário superior em tons orgânicos, pedra vulcânica e madeiras nobres. Oferece vistas privilegiadas do Pacífico e dos jardins de meditação em um amplo terraço coberto.',
    },
    features: {
      es: [
        '500 pies cuadrados en nivel superior con brisa marina',
        'Cama King ajustable + sofá de teca balinesa',
        'Terraza privada con vista al Océano Pacífico',
        'Baño artesanal con lavabo en piedra natural y amenidades spa',
        'Wi-Fi de alta velocidad, Harman Kardon & mayordomo 24h',
      ],
      en: [
        '500 sq ft upper-level suite with ocean breezes',
        'King adjustable bed + Balinese teak daybed',
        'Private terrace overlooking the Pacific Ocean',
        'Artisan bathroom with carved stone sink & spa amenities',
        'High-speed Wi-Fi, Harman Kardon & 24h butler',
      ],
      pt: [
        '500 pés quadrados no andar superior com brisa marinha',
        'Cama King ajustável + sofá de teca balinesa',
        'Terraço privado com vista para o Oceano Pacífico',
        'Banheiro artesanal com pia em pedra natural e amenidades spa',
        'Wi-Fi rápido, Harman Kardon & mordomo 24h',
      ],
    },
  },
  {
    id: 'earth-lower-flat',
    hostfullyUid: '8c3dd3f4-dc41-4965-ab29-fee621765665',
    slug: 'earth-lower-flat',
    type: 'flat',
    element: 'earth',
    tabLabel: { es: 'EARTH Lower', en: 'EARTH Lower', pt: 'EARTH Lower' },
    title: { es: 'EARTH - Lower Flat', en: 'EARTH - Lower Flat', pt: 'EARTH - Lower Flat' },
    size: '500',
    bedrooms: 1,
    maxPax: 2,
    cover: '/properties/05_FLATS_EARTH/02_3C0A0409-1280x853.jpg',
    gallery: [
      '/properties/05_FLATS_EARTH/02_3C0A0409-1280x853.jpg',
      '/properties/05_FLATS_EARTH/01_earth1-thumb-1024x698.jpg',
      '/properties/05_FLATS_EARTH/03_3C0A0607-1280x792.jpg',
      '/properties/05_FLATS_EARTH/04_3C0A0524-1280x853.jpg',
    ],
    description: {
      es: 'Refugio en planta baja conectado con la tierra y el follaje tropical. Silencio, privacidad y confort absoluto con acceso inmediato a la piscina y senderos de meditación.',
      en: 'Ground-floor retreat grounded in natural textures and lush tropical foliage. Quietude, privacy, and effortless comfort with immediate access to the pool and meditation pathways.',
      pt: 'Refúgio no térreo conectado à natureza e à vegetação tropical. Silêncio, privacidade e conforto absoluto com acesso imediato à piscina e trilhas de meditação.',
    },
    features: {
      es: [
        'Entorno sereno a nivel de jardín botánico y piscina',
        'Cama King ajustable con zona de lectura',
        'Baño en piedra natural con ducha de lluvia',
        'Estación Lavazza, mini-bar y caja fuerte',
        'Servicio personalizado de mayordomo 24 horas',
      ],
      en: [
        'Serene ground-level setting amidst gardens & pool',
        'King adjustable bed with reading lounge',
        'Natural stone bathroom with rain shower',
        'Lavazza station, mini-bar & in-room safe',
        '24-hour personalized butler service',
      ],
      pt: [
        'Ambiente sereno ao nível do jardim botânico e piscina',
        'Cama King ajustável com área de leitura',
        'Banheiro em pedra natural com chuveiro de chuva',
        'Estação Lavazza, frigobar e cofre',
        'Serviço personalizado de mordomo 24 horas',
      ],
    },
  },
]
