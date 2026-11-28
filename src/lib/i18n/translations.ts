export type Locale = 'es' | 'en' | 'pt'

export interface Translations {
  nav: {
    destination: string
    resort: string
    villas: string
    events: string
    gallery: string
    contact: string
    bookNow: string
  }
  hero: {
    kicker: string
    title1: string
    title2: string
    title3: string
    lead: string
    ctaExplore: string
    ctaWeddings: string
    badgeText: string
    chipValue: string
    chipLabel1: string
    chipLabel2: string
  }
  bookingBar: {
    unitLabel: string
    allUnits: string
    checkIn: string
    checkOut: string
    guests: string
    ctaCheck: string
    trust1: string
    trust2: string
    trust3: string
    stayDatesTitle: string
    nightsLabel: string
    selectDatesLabel: string
    villaLabel: string
    maxGuestsLabel: string
    guestSingular: string
    guestPlural: string
    calTitle: string
    calSubtitle: string
    clearBtn: string
  }
  intro: {
    titlePre: string
    titleEm: string
    description: string
    pillars: {
      water: { title: string; desc: string }
      fire: { title: string; desc: string }
      air: { title: string; desc: string }
      earth: { title: string; desc: string }
    }
  }
  resort: {
    kicker1: string
    title1Pre: string
    title1Em: string
    p1: string
    p2: string
    kicker2: string
    title2Pre: string
    title2Em: string
    p3: string
    p4: string
    materials: string[]
  }
  villas: {
    kicker: string
    titlePre: string
    titleEm: string
    subtitle: string
    unitLabel: string
    sqftLabel: string
    guestsMaxLabel: string
    roomsLabel: string
    showDetails: string
    hideDetails: string
    checkAvailability: string
    viewPhotos: string
    masterTag: string
    unitTag: string
    highlights: string[]
  }
  beach: {
    kicker: string
    titlePre: string
    titleEm: string
    description: string
    rows: Array<{ label: string; value: string }>
  }
  destination: {
    kicker: string
    titlePre: string
    titleEm: string
    description: string
    timeline: Array<{ era: string; title: string; desc: string }>
    travelCards: Array<{ time: string; title: string; desc: string }>
    mapsBtn: string
    arrivalNote: string
  }
  events: {
    kicker: string
    titlePre: string
    titleEm: string
    subtitle: string
    cards: Array<{ title: string; desc: string }>
    cta: string
  }
  gallery: {
    kicker: string
    titlePre: string
    titleEm: string
  }
  givingBack: {
    kicker: string
    titlePre: string
    titleEm: string
    p1: string
    p2: string
  }
  contact: {
    kicker: string
    titlePre: string
    titleEm: string
    subtitle: string
    linkCheckAvail: string
    linkLocation: string
    firstName: string
    lastName: string
    email: string
    phone: string
    personalBooking: string
    travelAgent: string
    message: string
    submit: string
    sending: string
    successMsg: string
  }
  footer: {
    tagline: string
    copyright: string
  }
  whatsapp: {
    buttonText: string
    defaultMessage: string
  }
}

export const translations: Record<Locale, Translations> = {
  es: {
    nav: {
      destination: 'El Destino',
      resort: 'El Resort',
      villas: 'Villas & Suites',
      events: 'Bodas & Eventos',
      gallery: 'Galería',
      contact: 'Contacto',
      bookNow: 'Consultar Fechas',
    },
    hero: {
      kicker: 'Isla Contadora · Panamá',
      title1: 'Reconecta, Descansa &',
      title2: 'Revitalízate',
      title3: '',
      lead: 'Tu santuario balinés Eco-Luxe sobre un acantilado de 6 metros frente a una playa privada de aguas turquesa en el Pacífico panameño.',
      ctaExplore: 'Explorar las 7 Unidades',
      ctaWeddings: 'Bodas & Complejo Entero',
      badgeText: 'Resort Eco-Luxe • Isla Contadora • Panamá •',
      chipValue: '6m',
      chipLabel1: 'Acantilado privado',
      chipLabel2: 'sobre el Pacífico',
    },
    bookingBar: {
      unitLabel: 'Villa',
      allUnits: 'Complejo Entero (4 Elements)',
      checkIn: 'Llegada',
      checkOut: 'Salida',
      guests: 'Huéspedes',
      ctaCheck: 'Consultar Disponibilidad',
      trust1: 'OFICIAL DIRECT BOOKING',
      trust2: 'FERRY, VUELO Y HELICÓPTERO GESTIONADOS POR CONSERJE',
      trust3: 'MAYORDOMO 24 HORAS EN CADA VILLA',
      stayDatesTitle: 'FECHAS DE ESTADÍA',
      nightsLabel: 'NOCHES',
      selectDatesLabel: 'SELECCIONAR FECHAS',
      villaLabel: 'VILLA',
      maxGuestsLabel: 'MÁX 8',
      guestSingular: 'huésped',
      guestPlural: 'huéspedes',
      calTitle: 'Calendario de Disponibilidad',
      calSubtitle: 'Tarifas oficiales y fechas en tiempo real',
      clearBtn: 'Limpiar',
    },
    intro: {
      titlePre: 'Sumérgete en la belleza que',
      titleEm: 'te rodea',
      description:
        'Cada propiedad de 4 Elements está concebida como un santuario para los sentidos y el descubrimiento interior. Un refugio íntimo donde la arquitectura artesanal balinesa dialoga en silencio con la naturaleza indómita de Isla Contadora.',
      pillars: {
        water: {
          title: 'Agua',
          desc: 'Piscina infinita, jacuzzi panorámico y playa privada protegida por arrecife.',
        },
        fire: {
          title: 'Fuego',
          desc: 'Beach Club Gazebo y fogata nocturna bajo el cielo estrellado.',
        },
        air: {
          title: 'Aire',
          desc: 'Brisa marina constante refrescando cada terraza cubierta.',
        },
        earth: {
          title: 'Tierra',
          desc: 'Piedra volcánica, maderas nobles de Bali y jardines de meditación.',
        },
      },
    },
    resort: {
      kicker1: 'El Resort',
      title1Pre: 'Tan exótico como el',
      title1Em: 'Pacífico Sur',
      p1: '4 Elements Contadora está ubicado en el exclusivo Archipiélago de Las Perlas en Panamá — una propiedad de inspiración balinesa en uno de los destinos más codiciados de las Américas, combinando naturaleza virgen con servicios de primer mundo.',
      p2: 'Diseño tradicional balinés fusionado con elegancia contemporánea del siglo XXI. Vistas incomparables al Océano Pacífico desde cada villa sobre nuestro acantilado de 6 metros.',
      kicker2: 'El Diseño',
      title2Pre: 'Cada material,',
      title2Em: 'traído desde Bali',
      p3: 'Diseñado por el cofundador Richard Kiibler junto al premiado arquitecto Eduardo Quintero (Forzacreativa), fusionando los elementos naturales de Isla Contadora con la autenticidad cultural de Bali.',
      p4: 'Todo el mobiliario — desde vajilla artesanal hasta maderas talladas y textiles tejidos a mano — fue elaborado en Bali en colaboración con Annamaria Zampogna Quintero y Roxanne Durham Mouynes.',
      materials: [
        'Piedra volcánica tallada a mano',
        'Madera noble Bangkirai',
        'Piedra verde Sukabumi',
        'Esculturas en roca de lava',
        'Antigüedades balinesas',
        'Tapices y arte local',
      ],
    },
    villas: {
      kicker: 'Las 7 Unidades Exclusivas',
      titlePre: 'Encuentra tu',
      titleEm: 'elemento',
      subtitle: 'Reserva una villa o suite individual, o alquila el complejo entero para tu grupo privado.',
      unitLabel: 'Alojamiento',
      sqftLabel: 'superficie',
      guestsMaxLabel: 'huéspedes máx.',
      roomsLabel: 'habitaciones',
      showDetails: 'Ver amenidades y capacidad completa',
      hideDetails: 'Ocultar detalles',
      checkAvailability: 'Consultar Disponibilidad',
      viewPhotos: 'Ver galería',
      masterTag: 'Complejo Maestro • 12 Hab / 26 Pax',
      unitTag: 'Unidad Privada',
      highlights: [
        'Vista al mar',
        'Mayordomo 24h',
        'Audio Harman Kardon',
        'Café Lavazza & Té',
        'Servicio de cortesía',
        'Wi-Fi Alta Velocidad',
      ],
    },
    beach: {
      kicker: 'La Playa',
      titlePre: 'Arena privada,',
      titleEm: 'protegida por arrecife',
      description:
        'Inaccesible para el público por tierra o mar, nuestra playa se alcanza únicamente mediante la escalinata privada de 6 metros del Resort — conduciendo al Beach Club Gazebo y área de fogata. Delfines y ballenas suelen avistarse desde las terrazas.',
      rows: [
        { label: 'Natación, buceo y snorkel', value: '6–8 hrs diarias' },
        { label: 'Playas alternativas en marea baja', value: '5 min en carrito' },
        { label: 'Gazebo de playa privado', value: 'Sol o lluvia' },
        { label: 'Electricidad y agua dulce', value: 'Incluidos' },
      ],
    },
    destination: {
      kicker: 'El Destino',
      titlePre: 'Contadora, joya de las',
      titleEm: 'Islas de Las Perlas',
      description:
        'A solo 45 millas de la Ciudad de Panamá en aguas calmas del Pacífico. 11 playas de arena blanca y aguas cristalinas turquesa — pesca deportiva, avistamiento de ballenas, navegación y tranquilidad absoluta.',
      timeline: [
        {
          era: 'Época Colonial',
          title: 'Piratas y perlas',
          desc: 'Puesto estratégico de conquistadores y corsarios. Aquí se contabilizaba el botín antes de partir hacia España — de ahí el nombre "Contadora" — y se comerciaban las perlas del archipiélago.',
        },
        {
          era: 'Últimos 50 años',
          title: 'Refugio de celebridades',
          desc: 'Los Rockefeller, Sophia Loren, Marilyn Monroe, Christian Dior, Yves St. Laurent, John Wayne, Julio Iglesias y la familia Kennedy frecuentaron sus playas privadas.',
        },
        {
          era: 'Hoy',
          title: 'La dirección más exclusiva de Panamá',
          desc: 'Hogar de residencias frente al mar y el destino boutique predilecto de Centroamérica para escapadas privadas.',
        },
      ],
      travelCards: [
        {
          time: '15′',
          title: 'En avión',
          desc: 'Vuelos diarios desde el Aeropuerto de Albrook (Air Panamá) o chárter privado.',
        },
        {
          time: '35′',
          title: 'En helicóptero',
          desc: 'Traslados ejecutivos privados directos hacia el helipuerto de la isla.',
        },
        {
          time: '80′',
          title: 'En ferry',
          desc: 'Ferry Las Perlas o Sea Las Perlas desde la Calzada de Amador (80–90 min).',
        },
        {
          time: '<60′',
          title: 'Yate privado',
          desc: 'Navega a tu propio ritmo con oportunidad de avistar delfines y ballenas.',
        },
      ],
      mapsBtn: 'Abrir en Google Maps',
      arrivalNote:
        'Al llegar a la isla, nuestro equipo te recibe con toallas frías y bebidas de bienvenida para el traslado de 5 minutos en carrito de golf hasta el resort.',
    },
    events: {
      kicker: 'Bodas & Eventos Privados',
      titlePre: 'Reúnete en el',
      titleEm: 'paraíso',
      subtitle:
        'Nuestro equipo de planificadores en Ciudad de Panamá y en Isla Contadora coordina cada detalle al alquilar el complejo completo (hasta 26 huéspedes).',
      cards: [
        {
          title: 'Bodas Íntimas',
          desc: 'Escenario insuperable frente al Pacífico con servicio de lujo, ceremonias en la playa privada y estadía para todos tus invitados cercanos.',
        },
        {
          title: 'Retiros Corporativos',
          desc: 'Define el futuro de tu empresa en un entorno inspirador, con conectividad completa y absoluta privacidad frente al océano.',
        },
        {
          title: 'Reuniones Familiares',
          desc: 'Hasta 26 huéspedes en 12 habitaciones con áreas independientes de servicio — crea recuerdos inolvidables con atención A–Z.',
        },
      ],
      cta: 'Solicitar Propuesta de Evento',
    },
    gallery: {
      kicker: 'Galería Fotográfica',
      titlePre: 'Postales desde',
      titleEm: 'Contadora',
    },
    givingBack: {
      kicker: 'Impacto Social',
      titlePre: 'Creemos en',
      titleEm: 'retribuir',
      p1: '4 Elements colabora con The Orphan Starfish Foundation, transformando la vida de niños vulnerables brindándoles herramientas tecnológicas, educación y esperanza.',
      p2: 'Invitamos a cada huésped a realizar una donación voluntaria al finalizar su estancia, apoyando cuatro hogares patrocinados en Panamá.',
    },
    contact: {
      kicker: 'Contacto & Concierge',
      titlePre: 'Planea tu',
      titleEm: 'escapada',
      subtitle:
        'Reserva personal, bodas o agencia de viajes — escríbenos y nuestro equipo de concierge te responderá a la brevedad.',
      linkCheckAvail: 'Consultar Disponibilidad Directa',
      linkLocation: 'Isla Contadora, Panamá',
      firstName: 'Nombre *',
      lastName: 'Apellido *',
      email: 'Correo Electrónico *',
      phone: 'Teléfono / WhatsApp',
      personalBooking: 'Reserva Personal',
      travelAgent: 'Agencia de Viajes',
      message: 'Fechas estimadas o consulta *',
      submit: 'Enviar Solicitud',
      sending: 'Enviando...',
      successMsg: '¡Gracias! Hemos recibido tu solicitud y nuestro concierge se comunicará contigo muy pronto.',
    },
    footer: {
      tagline:
        'Santuario Eco-Luxe de inspiración balinesa sobre acantilado privado en Isla Contadora, Archipiélago de Las Perlas, Panamá.',
      copyright: 'Todos los derechos reservados.',
    },
    whatsapp: {
      buttonText: 'Concierge WhatsApp',
      defaultMessage: 'Hola! Deseo información y disponibilidad en 4 Elements Contadora Island.',
    },
  },

  en: {
    nav: {
      destination: 'The Destination',
      resort: 'The Resort',
      villas: 'Villas & Suites',
      events: 'Weddings & Events',
      gallery: 'Gallery',
      contact: 'Contact',
      bookNow: 'Check Dates',
    },
    hero: {
      kicker: 'Isla Contadora · Panamá',
      title1: 'Reset, Reconnect &',
      title2: 'Reinvigorate',
      title3: '',
      lead: 'Yourself and all your senses at our pristine Balinese-inspired resort — perched on a clifftop above a private beach in Panama’s Pearl Islands.',
      ctaExplore: 'Explore the 7 Units',
      ctaWeddings: 'Weddings & Full Complex',
      badgeText: 'Eco-Luxe Resort • Pearl Islands • Panama •',
      chipValue: '6m',
      chipLabel1: 'Clifftop villas',
      chipLabel2: 'over the Pacific',
    },
    bookingBar: {
      unitLabel: 'Villa',
      allUnits: 'Full Compound (4 Elements)',
      checkIn: 'Check-in',
      checkOut: 'Check-out',
      guests: 'Guests',
      ctaCheck: 'Check Availability',
      trust1: 'OFFICIAL DIRECT BOOKING',
      trust2: 'FERRY, FLIGHT & HELICOPTER ARRANGED BY OUR CONCIERGE',
      trust3: '24-HOUR BUTLER ASSISTANCE IN EVERY VILLA',
      stayDatesTitle: 'STAY DATES',
      nightsLabel: 'NIGHTS',
      selectDatesLabel: 'SELECT DATES',
      villaLabel: 'VILLA',
      maxGuestsLabel: 'MAX 8',
      guestSingular: 'guest',
      guestPlural: 'guests',
      calTitle: 'Availability Calendar',
      calSubtitle: 'Official rates & real-time dates',
      clearBtn: 'Clear',
    },
    intro: {
      titlePre: 'Immerse yourself in the beauty that',
      titleEm: 'surrounds you',
      description:
        'Each and every 4 Elements resort property is designed to be a sanctuary for the senses and limitless discovery. An intimate refuge where authentic Balinese craftsmanship meets the unspoiled tropical majesty of Contadora Island.',
      pillars: {
        water: {
          title: 'Water',
          desc: 'Infinity pool, panoramic Jacuzzi, and a reef-protected private beach.',
        },
        fire: {
          title: 'Fire',
          desc: 'Beach Club Gazebo and evening fire pit beneath the stars.',
        },
        air: {
          title: 'Air',
          desc: 'Cool Pacific ocean breezes sweeping every covered terrace.',
        },
        earth: {
          title: 'Earth',
          desc: 'Hand-cut volcanic stone, Balinese hardwoods, and meditation gardens.',
        },
      },
    },
    resort: {
      kicker1: 'The Resort',
      title1Pre: 'Exotic as the',
      title1Em: 'South Pacific',
      p1: '4 Elements on Isla Contadora is located in Panama’s illustrious Pearl Island Archipelago — a Balinese-inspired property in one of the most exclusive destinations in the Americas, blending unspoiled nature with first-world amenities.',
      p2: 'Exquisite traditional Balinese design paired with modern 21st-century luxury. Breathtaking Pacific Ocean views from every villa perched atop our 6-meter clifftop.',
      kicker2: 'The Design',
      title2Pre: 'Every material,',
      title2Em: 'from Bali',
      p3: 'Designed by Co-Founder Richard Kiibler with award-winning architect Eduardo Quintero of Forzacreativa, marrying the natural elements of Isla Contadora with Bali and its cultural expressions.',
      p4: 'All furnishings — from artisan stemware and ceramics to hand-woven fabrics — were crafted in Bali in collaboration with Annamaria Zampogna Quintero and Roxanne Durham Mouynes.',
      materials: [
        'Hand-cut volcanic stone',
        'Bangkirai hardwood',
        'Green Sukabumi stone',
        'Lava stone statues',
        'Balinese antiques',
        'Tapestries & art',
      ],
    },
    villas: {
      kicker: 'The Villas',
      titlePre: 'Find your',
      titleEm: 'element',
      subtitle: 'Book a private villa or suite, or reserve the entire 12-bedroom compound exclusively.',
      unitLabel: 'Accommodation',
      sqftLabel: 'square feet',
      guestsMaxLabel: 'guests max',
      roomsLabel: 'bedrooms',
      showDetails: 'See all features & capacity',
      hideDetails: 'Hide details',
      checkAvailability: 'Check Availability',
      viewPhotos: 'View gallery',
      masterTag: 'Master Complex • 12 Beds / 26 Guests',
      unitTag: 'Private Unit',
      highlights: [
        'Ocean view',
        '24h butler',
        'Harman Kardon audio',
        'Lavazza & tea bar',
        'Turndown service',
        'High-Speed Wi-Fi',
      ],
    },
    beach: {
      kicker: 'The Beach',
      titlePre: 'Private sand,',
      titleEm: 'protected by reef',
      description:
        'Inaccessible to the public from ground and sea, our beach is reached only by the Resort’s 6-meter high stairwell — leading to the Beach Club Gazebo and fire pit. Schools of dolphins and pods of whales often frolic in view.',
      rows: [
        { label: 'Swimming, diving & snorkeling', value: '6–8 hrs daily' },
        { label: 'Low tide alternative beaches', value: '5 min by cart' },
        { label: 'Private beach gazebo', value: 'Rain or shine' },
        { label: 'Electricity & running water', value: 'Included' },
      ],
    },
    destination: {
      kicker: 'The Destination',
      titlePre: 'Contadora, jewel of the',
      titleEm: 'Pearl Islands',
      description:
        '45 miles from Panama City in the calm waters of the Bay of Panama. 11 white sand beaches and crystal clear turquoise waters — sport fishing, whale watching, island hopping, and timeless serenity.',
      timeline: [
        {
          era: 'Colonial era',
          title: 'Pirates & pearls',
          desc: 'An outpost for conquistadors, privateers, and pirates. All ships’ booty was inventoried here before sailing to Spain — hence "Contador", the accountant — and pearls were weighed and traded.',
        },
        {
          era: 'The last 50 years',
          title: 'Playground of the rich & famous',
          desc: 'The Rockefellers, Sophia Loren, Joe DiMaggio, Marilyn Monroe, Christian Dior, Yves St. Laurent, John Wayne, Julio Iglesias, and the Kennedys all frequented the island.',
        },
        {
          era: 'Today',
          title: 'Panama’s most sought-after address',
          desc: 'Home to affluent oceanfront estates and perhaps the most coveted boutique beach retreat in Central America.',
        },
      ],
      travelCards: [
        {
          time: '15′',
          title: 'By plane',
          desc: 'Daily flights from Albrook Airport with Air Panamá, or private charter.',
        },
        {
          time: '35′',
          title: 'By helicopter',
          desc: 'Private executive helicopter transfers directly to the island.',
        },
        {
          time: '80′',
          title: 'By ferry',
          desc: 'Ferry Las Perlas or Sea Las Perlas from Amador Causeway (80–90 min).',
        },
        {
          time: '<60′',
          title: 'Private boat',
          desc: 'Travel on your own schedule — fish and whale watch along the way.',
        },
      ],
      mapsBtn: 'Open in Google Maps',
      arrivalNote:
        'Upon arrival, our staff greets you with chilled towels and welcome beverages for the 5-minute golf cart ride to the resort.',
    },
    events: {
      kicker: 'Weddings & Events',
      titlePre: 'Gather in',
      titleEm: 'paradise',
      subtitle:
        'Our expert team of planners in Panama City and on the island coordinates every detail when reserving the full compound (up to 26 guests).',
      cards: [
        {
          title: 'Intimate Weddings',
          desc: 'A breathtaking clifftop and private beach setting with world-class accommodations for your closest family and friends.',
        },
        {
          title: 'Business Retreats',
          desc: 'Chart the future of your organization in an inspiring tropical sanctuary with calming Pacific panoramas.',
        },
        {
          title: 'Family Reunions',
          desc: 'Sleeping up to 26 guests across 12 bedrooms with dedicated service quarters — we orchestrate everything from A to Z.',
        },
      ],
      cta: 'Request Event Proposal',
    },
    gallery: {
      kicker: 'Image Gallery',
      titlePre: 'Postcards from',
      titleEm: 'Contadora',
    },
    givingBack: {
      kicker: 'Social Awareness',
      titlePre: 'We believe in',
      titleEm: 'giving back',
      p1: '4 Elements partners with The Orphan Starfish Foundation, helping transform children’s lives by providing education, technology, and hope for a brighter tomorrow.',
      p2: 'Every guest is invited to make a voluntary donation at checkout, supporting four sponsored homes across Panama.',
    },
    contact: {
      kicker: 'Contact & Concierge',
      titlePre: 'Plan your',
      titleEm: 'escape',
      subtitle:
        'Personal booking, private buyout, or travel agent — send us a message and our concierge team will get right back to you.',
      linkCheckAvail: 'Check Direct Availability',
      linkLocation: 'Contadora Island, Panama',
      firstName: 'First name *',
      lastName: 'Last name *',
      email: 'Email *',
      phone: 'Phone / WhatsApp',
      personalBooking: 'Personal booking',
      travelAgent: 'Travel agent',
      message: 'Desired dates or inquiry *',
      submit: 'Send Inquiry',
      sending: 'Sending...',
      successMsg: 'Thank you — our concierge team has received your inquiry and will reply shortly.',
    },
    footer: {
      tagline:
        'Balinese-inspired Eco-Luxe clifftop sanctuary on Contadora Island, Pearl Islands Archipelago, Panama.',
      copyright: 'All rights reserved.',
    },
    whatsapp: {
      buttonText: 'WhatsApp Concierge',
      defaultMessage: 'Hello! I would like information and availability for 4 Elements Contadora Island.',
    },
  },

  pt: {
    nav: {
      destination: 'O Destino',
      resort: 'O Resort',
      villas: 'Villas & Suítes',
      events: 'Casamentos & Eventos',
      gallery: 'Galeria',
      contact: 'Contato',
      bookNow: 'Consultar Datas',
    },
    hero: {
      kicker: 'Ilha Contadora · Arquipélago das Pérolas · Panamá',
      title1: 'Desconecte,',
      title2: 'Reconecte e',
      title3: 'Renove-se',
      lead: 'Seu santuário balinês Eco-Luxe no topo de um penhasco de 6 metros sobre uma praia privada protegida por recifes no Pacífico panamenho.',
      ctaExplore: 'Explorar as 7 Unidades',
      ctaWeddings: 'Casamentos & Complexo Completo',
      badgeText: 'Resort Eco-Luxe • Ilhas das Pérolas • Panamá •',
      chipValue: '6m',
      chipLabel1: 'Falésia privada',
      chipLabel2: 'sobre o Pacífico',
    },
    bookingBar: {
      unitLabel: 'Villa',
      allUnits: 'Complexo Completo (4 Elements)',
      checkIn: 'Check-in',
      checkOut: 'Check-out',
      guests: 'Hóspedes',
      ctaCheck: 'Verificar Disponibilidade',
      trust1: 'RESERVA DIRETA OFICIAL',
      trust2: 'FERRY, VOO E HELICÓPTERO ORGANIZADOS PELO CONCIERGE',
      trust3: 'ASSISTÊNCIA DE MORDOMO 24 HORAS EM CADA VILLA',
      stayDatesTitle: 'DATAS DA ESTADIA',
      nightsLabel: 'NOITES',
      selectDatesLabel: 'SELECIONAR DATAS',
      villaLabel: 'VILLA',
      maxGuestsLabel: 'MÁX 8',
      guestSingular: 'hóspede',
      guestPlural: 'hóspedes',
      calTitle: 'Calendário de Disponibilidade',
      calSubtitle: 'Tarifas oficiais e datas em tempo real',
      clearBtn: 'Limpar',
    },
    intro: {
      titlePre: 'Mergulhe na beleza que',
      titleEm: 'cerca você',
      description:
        'Cada propriedade do 4 Elements é projetada como um santuário para os sentidos e a descoberta interior. Um refúgio exclusivo onde o artesanato balinês encontra a natureza exuberante da Ilha Contadora.',
      pillars: {
        water: {
          title: 'Água',
          desc: 'Piscina infinita, jacuzzi panorâmica e praia privada protegida por recife.',
        },
        fire: {
          title: 'Fogo',
          desc: 'Beach Club Gazebo e fogueira noturna sob as estrelas.',
        },
        air: {
          title: 'Ar',
          desc: 'Brisas frescas do Oceano Pacífico em cada terraço coberto.',
        },
        earth: {
          title: 'Terra',
          desc: 'Pedra vulcânica esculpida à mão, madeiras nobres de Bali e jardins de meditação.',
        },
      },
    },
    resort: {
      kicker1: 'O Resort',
      title1Pre: 'Exótico como o',
      title1Em: 'Pacífico Sul',
      p1: 'O 4 Elements na Ilha Contadora está localizado no ilustre Arquipélago das Pérolas no Panamá — uma propriedade de inspiração balinesa que une natureza intocada a serviços de primeiro mundo.',
      p2: 'Design balinês tradicional aliado ao conforto contemporâneo do século XXI. Vistas deslumbrantes do Oceano Pacífico de todas as villas sobre o penhasco de 6 metros.',
      kicker2: 'O Design',
      title2Pre: 'Cada material,',
      title2Em: 'vindo de Bali',
      p3: 'Projetado pelo cofundador Richard Kiibler com o premiado arquiteto Eduardo Quintero (Forzacreativa), unindo os elementos naturais de Contadora à autenticidade cultural de Bali.',
      p4: 'Todo o mobiliário — de louças artesanais a tecidos feitos à mão — foi produzido em Bali em colaboração com Annamaria Zampogna Quintero e Roxanne Durham Mouynes.',
      materials: [
        'Pedra vulcânica artesanal',
        'Madeira nobre Bangkirai',
        'Pedra verde Sukabumi',
        'Esculturas em rocha de lava',
        'Antiguidades balinesas',
        'Tapeçarias e arte',
      ],
    },
    villas: {
      kicker: 'As 7 Unidades Exclusivas',
      titlePre: 'Encontre seu',
      titleEm: 'elemento',
      subtitle: 'Reserve uma villa ou suíte individual, ou feche o complexo completo exclusivamente para o seu grupo.',
      unitLabel: 'Acomodação',
      sqftLabel: 'pés quadrados',
      guestsMaxLabel: 'hóspedes máx.',
      roomsLabel: 'quartos',
      showDetails: 'Ver comodidades e capacidade completa',
      hideDetails: 'Ocultar detalhes',
      checkAvailability: 'Consultar Disponibilidade',
      viewPhotos: 'Ver galeria',
      masterTag: 'Complexo Principal • 12 Quartos / 26 Hóspedes',
      unitTag: 'Unidade Privada',
      highlights: [
        'Vista para o mar',
        'Mordomo 24h',
        'Áudio Harman Kardon',
        'Café Lavazza & Chá',
        'Serviço noturno',
        'Wi-Fi de Alta Velocidade',
      ],
    },
    beach: {
      kicker: 'A Praia',
      titlePre: 'Areia privada,',
      titleEm: 'protegida por recife',
      description:
        'Inacessível ao público por terra ou mar, nossa praia é alcançada apenas pela escadaria privada de 6 metros do Resort — levando ao Beach Club Gazebo e lareira externa. Golfinhos e baleias são avistados com frequência.',
      rows: [
        { label: 'Natação, mergulho e snorkel', value: '6–8 hrs diárias' },
        { label: 'Praias alternativas na maré baixa', value: '5 min de carrinho' },
        { label: 'Gazebo de praia privado', value: 'Sol ou chuva' },
        { label: 'Energia e água potável', value: 'Incluídos' },
      ],
    },
    destination: {
      kicker: 'O Destino',
      titlePre: 'Contadora, joia das',
      titleEm: 'Ilhas das Pérolas',
      description:
        'A 45 milhas da Cidade do Panamá nas águas calmas do Pacífico. 11 praias de areia branca e águas azul-turquesa — pesca esportiva, observação de baleias e serenidade absoluta.',
      timeline: [
        {
          era: 'Era Colonial',
          title: 'Piratas e pérolas',
          desc: 'Posto estratégico onde todo o tesouro dos navios era inventariado antes de partir para a Espanha — daí "Contador" — e onde as pérolas do arquipélago eram negociadas.',
        },
        {
          era: 'Últimos 50 anos',
          title: 'Refúgio de celebridades',
          desc: 'Os Rockefeller, Sophia Loren, Marilyn Monroe, Christian Dior, Yves St. Laurent, John Wayne, Julio Iglesias e os Kennedys frequentavam suas praias.',
        },
        {
          era: 'Hoje',
          title: 'O endereço mais cobiçado do Panamá',
          desc: 'Lar de residências exclusivas à beira-mar e o retiro boutique mais desejado da América Central.',
        },
      ],
      travelCards: [
        {
          time: '15′',
          title: 'De avião',
          desc: 'Voos diários do Aeroporto de Albrook pela Air Panamá, ou voo fretado.',
        },
        {
          time: '35′',
          title: 'De helicóptero',
          desc: 'Traslados executivos privados diretamente até a ilha.',
        },
        {
          time: '80′',
          title: 'De ferry',
          desc: 'Ferry Las Perlas ou Sea Las Perlas saindo de Amador Causeway (80–90 min).',
        },
        {
          time: '<60′',
          title: 'Barco privado',
          desc: 'Navegue no seu próprio ritmo com pesca e observação de baleias no trajeto.',
        },
      ],
      mapsBtn: 'Abrir no Google Maps',
      arrivalNote:
        'Na chegada, nossa equipe recebe você com toalhas refrescantes e bebidas de boas-vindas para o trajeto de 5 minutos em carrinho de golfe até o resort.',
    },
    events: {
      kicker: 'Casamentos & Eventos',
      titlePre: 'Celebre no',
      titleEm: 'paraíso',
      subtitle:
        'Nossa equipe de planejadores na Cidade do Panamá e na Ilha Contadora cuida de cada detalhe ao reservar o complexo completo (até 26 hóspedes).',
      cards: [
        {
          title: 'Casamentos Íntimos',
          desc: 'Cenário deslumbrante sobre a falésia e praia privada, com hospitalidade de alto padrão para seus familiares e amigos mais próximos.',
        },
        {
          title: 'Retiros Corporativos',
          desc: 'Desenvolva o futuro da sua empresa em um refúgio tropical inspirador com vista relaxante para o Pacífico.',
        },
        {
          title: 'Encontros Familiares',
          desc: 'Acomodação para até 26 hóspedes em 12 quartos com equipe dedicada — criamos memórias inesquecíveis de A a Z.',
        },
      ],
      cta: 'Solicitar Proposta de Evento',
    },
    gallery: {
      kicker: 'Galeria de Imagens',
      titlePre: 'Cartões-postais de',
      titleEm: 'Contadora',
    },
    givingBack: {
      kicker: 'Consciência Social',
      titlePre: 'Acreditamos em',
      titleEm: 'retribuir',
      p1: 'O 4 Elements é parceiro da The Orphan Starfish Foundation, transformando vidas de crianças por meio de educação, tecnologia e esperança.',
      p2: 'Convidamos cada hóspede a fazer uma doação voluntária no check-out, apoiando quatro lares patrocinados no Panamá.',
    },
    contact: {
      kicker: 'Contato & Concierge',
      titlePre: 'Planeje sua',
      titleEm: 'fuga',
      subtitle:
        'Reserva pessoal, evento privado ou agente de viagens — envie-nos uma mensagem e nosso concierge responderá em breve.',
      linkCheckAvail: 'Verificar Disponibilidade Direta',
      linkLocation: 'Ilha Contadora, Panamá',
      firstName: 'Nome *',
      lastName: 'Sobrenome *',
      email: 'E-mail *',
      phone: 'Telefone / WhatsApp',
      personalBooking: 'Reserva Pessoal',
      travelAgent: 'Agente de Viagens',
      message: 'Datas desejadas ou mensagem *',
      submit: 'Enviar Solicitação',
      sending: 'Enviando...',
      successMsg: 'Obrigado! Nossa equipe de concierge recebeu sua mensagem e responderá em breve.',
    },
    footer: {
      tagline:
        'Santuário Eco-Luxe de inspiração balinesa em falésia privada na Ilha Contadora, Arquipélago das Pérolas, Panamá.',
      copyright: 'Todos os direitos reservados.',
    },
    whatsapp: {
      buttonText: 'Concierge WhatsApp',
      defaultMessage: 'Olá! Gostaria de informações e disponibilidade para o 4 Elements Contadora Island.',
    },
  },
}
