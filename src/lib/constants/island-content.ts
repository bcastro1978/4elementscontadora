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

const OFFICIAL_VILLA_FEATURES: Record<Locale, string[]> = {
  es: [
    'Villa de 1,300 pies² en dos plantas con loft en tercer nivel y vista directa al océano',
    'Dos dormitorios amplios con camas King de base ajustable',
    'Loft superior con dos camas Twin XL y sofá cama artesanal de teca en la suite principal',
    'Capacidad cómoda para hasta 7 huéspedes',
    'Dos terrazas privadas, sala-comedor interior/exterior, piscina principal al fondo y jacuzzi al frente',
    'Baños en porcelanato italiano gris con ducha de lluvia y ducha de mano, lavabos en piedra tallada, secador y amenidades orgánicas de spa',
    'Cocina completa equipada con estufa y microondas, mini-bar y caja fuerte',
    'TV UHD de pantalla plana extra grande, TV por cable y sistema de audio Harman Kardon Studio',
    'Wi-Fi de cortesía, estación de café Lavazza y té en la habitación',
    'Mayordomo 24 horas, bebida y amenidades de bienvenida, servicio nocturno de cortesía y check-in 3:00 PM',
  ],
  en: [
    '1,300 sq ft two-story villa with third-floor loft and direct Pacific Ocean view',
    'Two oversized bedrooms with King-sized adjustable base beds',
    'Loft space with two Twin Size XL beds + oversized hand-carved teak sofa/daybed in master suite',
    'Comfortably sleeps up to 7 guests',
    'Two private patio terraces, full indoor/outdoor living and dining, main pool off back entrance & Jacuzzi off front terrace',
    'Grey Italian tiled bathrooms with separate rain shower and wand, hand-carved stone sinks, blow dryer & organic spa amenities on teak trays',
    'Full-size kitchen with stove and microwave, mini-bar & in-villa safe',
    'Extra-large UHD flat-screen TVs, Cable TV & Harman Kardon Studio Sound System',
    'Complimentary Wi-Fi, in-room Lavazza coffee machine & tea bar',
    '24-hour butler assistance, welcome drink & amenities, turndown service & 3:00 PM check-in',
  ],
  pt: [
    'Villa de 1.300 pés² em dois andares com loft no terceiro nível e vista direta para o Pacífico',
    'Dois quartos amplos com camas King de base ajustável',
    'Loft superior com duas camas Twin XL + sofá-cama artesanal em teca na suíte principal',
    'Acomoda confortavelmente até 7 hóspedes',
    'Dois terraços privados, sala de estar e jantar interna/externa, piscina principal nos fundos e jacuzzi na frente',
    'Banheiros em porcelanato italiano cinza com chuveiro de chuva e ducha manual, pias em pedra esculpida, secador e amenidades orgânicas de spa',
    'Cozinha completa com fogão e micro-ondas, frigobar e cofre na villa',
    'TVs UHD extragrandes, TV a cabo e sistema de som Harman Kardon Studio',
    'Wi-Fi gratuito, máquina de café Lavazza e estação de chá no quarto',
    'Mordomo 24 horas, bebida e amenidades de boas-vindas, serviço noturno e check-in às 3:00 PM',
  ],
}

const OFFICIAL_FLAT_FEATURES = (isUpper: boolean): Record<Locale, string[]> => ({
  es: [
    'Unidad independiente de ~500 pies² dentro de villa de dos niveles (1,000 pies² en total)',
    'Dormitorio con cama King de base ajustable y sala de estar independiente',
    isUpper
      ? 'Sofá cama artesanal de teca adicional en la suite superior · capacidad hasta 3 huéspedes'
      : 'Unidad en planta baja · capacidad cómoda para hasta 2 huéspedes',
    'Doble puerta corrediza de vidrio hacia amplia terraza privada cubierta con vista a la piscina, jardines de meditación y Pacífico',
    'Baño en porcelanato italiano gris con ducha de lluvia y ducha de mano, lavabo en piedra tallada, secador y amenidades orgánicas de spa',
    'Mini-bar, horno microondas y caja fuerte',
    'TV UHD de pantalla plana extra grande, TV por cable y sistema de audio Harman Kardon Studio',
    'Wi-Fi de cortesía, máquina de café Lavazza y estación de té en la habitación',
    'Mayordomo 24 horas, bebida y amenidades de bienvenida, servicio nocturno de cortesía y check-in 3:00 PM',
  ],
  en: [
    'Independent ~500 sq ft flat within a two-story 1,000 sq ft villa',
    'Separate King-sized adjustable base bedroom with private seating area',
    isUpper
      ? 'Additional oversized hand-carved teak sofa/daybed · comfortably sleeps up to 3 guests'
      : 'Ground-floor flat · comfortably sleeps up to 2 guests',
    'Double sliding glass doors to an oversized covered private terrace overlooking the main pool, meditation gardens & Pacific Ocean',
    'Grey Italian tiled bathroom with separate rain shower and wand, hand-carved stone sink, blow dryer & organic spa amenities on teak trays',
    'Mini-bar, microwave oven & in-villa safe',
    'Extra-large UHD flat-screen TV, Cable TV & Harman Kardon Studio Sound System',
    'Complimentary Wi-Fi, in-room Lavazza coffee machine & tea bar',
    '24-hour butler assistance, welcome drink & amenities, turndown service & 3:00 PM check-in',
  ],
  pt: [
    'Flat independente de ~500 pés² em villa de dois andares (1.000 pés² no total)',
    'Quarto com cama King de base ajustável e sala de estar separada',
    isUpper
      ? 'Sofá-cama artesanal em teca adicional na suíte superior · acomoda até 3 hóspedes'
      : 'Flat no térreo · acomoda confortavelmente até 2 hóspedes',
    'Portas duplas de vidro para amplo terraço privado coberto com vista para a piscina, jardins de meditação e Pacífico',
    'Banheiro em porcelanato italiano cinza com chuveiro de chuva e ducha manual, pia em pedra esculpida, secador e amenidades orgânicas de spa',
    'Frigobar, micro-ondas e cofre na unidade',
    'TV UHD extragrande, TV a cabo e sistema de som Harman Kardon Studio',
    'Wi-Fi gratuito, máquina de café Lavazza e estação de chá no quarto',
    'Mordomo 24 horas, bebida e amenidades de boas-vindas, serviço noturno e check-in às 3:00 PM',
  ],
})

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
      es: 'Alquiler privado del complejo completo: incluye las 2 Villas completas (Water y Fire) y los 4 Flats independientes (Air y Earth, superior e inferior). Piscina revestida en piedra verde Sukabumi, jacuzzi panorámico, acceso exclusivo a la playa privada protegida por arrecife, Beach Club Gazebo con fogata y personal dedicado para bodas, retiros corporativos o reuniones familiares (24 huéspedes base / hasta 26 máx.).',
      en: 'Private buyout of the entire compound: includes both full Villas (Water & Fire) and all 4 independent Flats (Air & Earth, Upper & Lower). Features the green Sukabumi stone pool, oversized panoramic Jacuzzi, exclusive access to the reef-protected private beach, Beach Club Gazebo with fire pit, and dedicated staff for weddings, corporate retreats, or family reunions (24 base guests / up to 26 max).',
      pt: 'Aluguel privado do complexo completo: inclui as 2 Villas completas (Water e Fire) e os 4 Flats independentes (Air e Earth, superior e inferior). Piscina em pedra verde Sukabumi, jacuzzi panorâmica, acesso exclusivo à praia privada protegida por recife, Beach Club Gazebo com fogueira e equipe dedicada para casamentos, retiros ou reuniões familiares (24 hóspedes base / até 26 máx.).',
    },
    features: {
      es: [
        'Exclusividad total del complejo sobre acantilado de 6 metros frente al Pacífico',
        'Incluye 2 Villas privadas (Water y Fire) + 4 Flats independientes (Air y Earth)',
        'Playa privada protegida por arrecife, Beach Club Gazebo (con electricidad y agua corriente) y área de fogata',
        'Piscina en piedra verde Sukabumi, jacuzzi panorámico y jardines de meditación',
        'Mayordomo 24 horas, Wi-Fi de cortesía, audio Harman Kardon Studio y TV UHD en cada unidad',
        'Capacidad de 24 huéspedes base (hasta 26 máximo) y áreas independientes de servicio · Check-in 3:00 PM',
      ],
      en: [
        'Total private buyout of the 6-meter clifftop compound overlooking the Pacific',
        'Includes 2 private Villas (Water & Fire) + 4 independent Flats (Air & Earth)',
        'Reef-protected private beach, Beach Club Gazebo (with electricity & running water) and fire pit',
        'Green Sukabumi stone pool, oversized panoramic Jacuzzi & meditation gardens',
        '24-hour butler assistance, complimentary Wi-Fi, Harman Kardon Studio audio & UHD TVs throughout',
        'Sleeps 24 base guests (up to 26 max) with separate staffing quarters · 3:00 PM check-in',
      ],
      pt: [
        'Exclusividade total do complexo sobre a falésia de 6 metros frente ao Pacífico',
        'Inclui 2 Villas privadas (Water e Fire) + 4 Flats independentes (Air e Earth)',
        'Praia privada protegida por recife, Beach Club Gazebo (com eletricidade e água corrente) e fogueira',
        'Piscina em pedra verde Sukabumi, jacuzzi panorâmica e jardins de meditação',
        'Mordomo 24 horas, Wi-Fi gratuito, áudio Harman Kardon Studio e TVs UHD em todas as unidades',
        'Acomoda 24 hóspedes base (até 26 máx.) com áreas separadas de serviço · Check-in 3:00 PM',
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
      es: 'Villa de dos dormitorios (más loft en tercer nivel), uno arriba y otro abajo. Cuenta con amplia sala y comedor interior central, terraza privada desde la sala, piscina principal en el acceso posterior y jacuzzi en la terraza frontal, con vista incomparable al Océano Pacífico desde cada habitación. Decorada con arte y antigüedades de Bali, equipada con audio/video de alta tecnología y Wi-Fi de alta velocidad.',
      en: 'This two-bedroom villa (Plus Loft) features two separate bedrooms, one upstairs and one down. A large central indoor living and dining room, private terrace off the living room, with the large pool off the back entrance and Jacuzzi off the front terrace—and an incomparable view of the Pacific Ocean from each room. Decorated with Balinese art and antiquities, equipped with high-tech audio/video and high-speed Wi-Fi.',
      pt: 'Villa de dois quartos (mais loft no terceiro nível), um no andar superior e outro no térreo. Conta com ampla sala de estar e jantar central, terraço privado, piscina principal na entrada dos fundos e jacuzzi no terraço frontal, com vista incomparável do Oceano Pacífico de cada cômodo. Decorada com arte e antiguidades de Bali, equipada com áudio/vídeo de alta tecnologia e Wi-Fi rápido.',
    },
    features: OFFICIAL_VILLA_FEATURES,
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
      es: 'Villa de dos dormitorios (más loft en tercer nivel), uno arriba y otro abajo. Cuenta con amplia sala y comedor interior central, terraza privada desde la sala, piscina principal en el acceso posterior y jacuzzi en la terraza frontal, con vista incomparable al Océano Pacífico desde cada habitación. Decorada con arte y antigüedades de Bali, equipada con audio/video de alta tecnología y Wi-Fi de alta velocidad.',
      en: 'This two-bedroom villa (Plus Loft) features two separate bedrooms, one upstairs and one down. A large central indoor living and dining room, private terrace off the living room, with the large pool off the back entrance and Jacuzzi off the front terrace—and an incomparable view of the Pacific Ocean from each room. Decorated with Balinese art and antiquities, equipped with high-tech audio/video and high-speed Wi-Fi.',
      pt: 'Villa de dois quartos (mais loft no terceiro nível), um no andar superior e outro no térreo. Conta com ampla sala de estar e jantar central, terraço privado, piscina principal na entrada dos fundos e jacuzzi no terraço frontal, com vista incomparável do Oceano Pacífico de cada cômodo. Decorada com arte e antiguidades de Bali, equipada com áudio/vídeo de alta tecnologia e Wi-Fi rápido.',
    },
    features: OFFICIAL_VILLA_FEATURES,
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
      es: 'Flat independiente de aproximadamente 500 pies² en el segundo nivel de Air Villa (1,000 pies² en dos pisos). Cuenta con dormitorio King separado, sala de estar independiente, sofá cama artesanal de teca y doble puerta corrediza de vidrio hacia una amplia terraza privada cubierta con vista a la piscina principal, jardines de meditación y el Océano Pacífico. Decorado con piezas de arte balinés y sistema de audio/video de alta tecnología.',
      en: 'Independent flat of roughly 500 sq ft on the upper floor of the two-story Air Villa (1,000 sq ft total). Features a separate King-size bedroom, separate seating area, oversized hand-carved teak sofa/daybed, and double sliding glass doors leading to an oversized covered private terrace overlooking the main pool, meditation gardens, and the Pacific Ocean. Decorated with Balinese art and a high-tech audio/video system.',
      pt: 'Flat independente de cerca de 500 pés² no andar superior da Air Villa (1.000 pés² em dois andares). Dispõe de quarto King separado, sala de estar independente, sofá-cama artesanal em teca e portas duplas de vidro para um amplo terraço privado coberto com vista para a piscina principal, jardins de meditação e Oceano Pacífico. Decorado com arte balinesa e sistema de áudio/vídeo de alta tecnologia.',
    },
    features: OFFICIAL_FLAT_FEATURES(true),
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
      es: 'Flat independiente de aproximadamente 500 pies² en la planta baja de Air Villa. Cuenta con dormitorio King separado, sala de estar independiente y doble puerta corrediza de vidrio hacia una amplia terraza privada cubierta con vista a la piscina principal, jardines de meditación y el Océano Pacífico. Decorado con piezas de arte balinés y equipado con sistema de audio/video de alta tecnología.',
      en: 'Independent flat of roughly 500 sq ft on the lower floor of Air Villa. Features a separate King-size bedroom, separate seating area, and double sliding glass doors leading to an oversized covered private terrace overlooking the main pool, meditation gardens, and the Pacific Ocean. Decorated with Balinese art and equipped with a high-tech audio/video system.',
      pt: 'Flat independente de cerca de 500 pés² no térreo da Air Villa. Possui quarto King separado, sala de estar independente e portas duplas de vidro para um amplo terraço privado coberto com vista para a piscina principal, jardins de meditação e Oceano Pacífico. Decorado com peças de arte balinesa e sistema de áudio/vídeo de alta tecnologia.',
    },
    features: OFFICIAL_FLAT_FEATURES(false),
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
      es: 'Flat independiente de 500 pies² en el segundo nivel de Earth Villa (1,000 pies² en dos pisos). Cuenta con dormitorio King separado, sala de estar independiente, sofá cama artesanal de teca y doble puerta corrediza de vidrio hacia una amplia terraza privada cubierta con vista a la piscina principal, jardines de meditación y el Océano Pacífico. Decorado con piezas de arte antiguo balinés y sistema de audio/video de alta tecnología.',
      en: 'Independent 500 sq ft flat on the upper floor of the two-story Earth Villa (1,000 sq ft total). Features a separate King-size bedroom, separate seating area, oversized hand-carved teak sofa/daybed, and double sliding glass doors leading to an oversized covered private terrace overlooking the main pool, meditation gardens, and the Pacific Ocean. Decorated with antique Balinese art and a high-tech audio/video system.',
      pt: 'Flat independente de 500 pés² no andar superior da Earth Villa (1.000 pés² em dois andares). Dispõe de quarto King separado, sala de estar independente, sofá-cama artesanal em teca e portas duplas de vidro para um amplo terraço privado coberto com vista para a piscina principal, jardins de meditação e Oceano Pacífico. Decorado com arte antiga balinesa e sistema de áudio/vídeo de alta tecnologia.',
    },
    features: OFFICIAL_FLAT_FEATURES(true),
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
      es: 'Flat independiente de 500 pies² en la planta baja de Earth Villa. Cuenta con dormitorio King separado, sala de estar independiente y doble puerta corrediza de vidrio hacia una amplia terraza privada cubierta con vista a la piscina principal, jardines de meditación y el Océano Pacífico. Decorado con piezas de arte antiguo balinés y equipado con sistema de audio/video de alta tecnología.',
      en: 'Independent 500 sq ft flat on the lower floor of Earth Villa. Features a separate King-size bedroom, separate seating area, and double sliding glass doors leading to an oversized covered private terrace overlooking the main pool, meditation gardens, and the Pacific Ocean. Decorated with antique Balinese art and equipped with a high-tech audio/video system.',
      pt: 'Flat independente de 500 pés² no térreo da Earth Villa. Possui quarto King separado, sala de estar independente e portas duplas de vidro para um amplo terraço privado coberto com vista para a piscina principal, jardins de meditação e Oceano Pacífico. Decorado com arte antiga balinesa e equipado com sistema de áudio/vídeo de alta tecnologia.',
    },
    features: OFFICIAL_FLAT_FEATURES(false),
  },
]
