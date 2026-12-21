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
    anyVilla: string
    anyVillaSubtitle: string
    promoLabel: string
    promoOptional: string
    promoPlaceholder: string
    errSelectDates: string
    errAvailability: string
    prevMonthAria: string
    nextMonthAria: string
  }
  bookingFlow: {
    step1Eyebrow: string
    step1Title: string
    step1Subnote: string
    searchingAvailability: string
    noVillasAvailable: string
    noVillasAvailableHint: string
    badgeAvailable: string
    badgeUnavailable: string
    badgeMinStay: string
    badgeOverCapacity: string
    badgeCap: string
    flatUpper: string
    flatLower: string
    perNight: string
    totalEst: string
    selectVillaBtn: string
    unavailableBtn: string
    bedroomsLabel: string
    suitesLabel: string
    nightSingular: string
    nightPlural: string
    step2Eyebrow: string
    backToVillas: string
    changeSearch: string
    closePanelAria: string
    checkInLabel: string
    from3pm: string
    checkOutLabel: string
    stayLabel: string
    guestsLabel: string
    accommodationLabel: string
    extraGuestsLabel: string
    discountLabel: string
    shortStayFeeLabel: string
    cleaningFeeLabel: string
    lodgingTaxLabel: string
    totalLabel: string
    conciergeNote: string
    firstNameLabel: string
    firstNamePlaceholder: string
    lastNameLabel: string
    lastNamePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    phoneLabel: string
    phonePlaceholder: string
    arrivingByLabel: string
    arrivingOptions: {
      not_sure: string
      ferry_express: string
      charter_flight: string
      helicopter: string
      private_yacht: string
    }
    specialRequestsLabel: string
    specialRequestsPlaceholder: string
    requestReservationBtn: string
    submittingBtn: string
    pendingPaymentNotice: string
    errRequiredNames: string
    errInvalidEmail: string
    errSubmitFailed: string
    errUnavailableDates: string
    doneEyebrow: string
    doneTitle: string
    doneCodeLabel: string
    donePaymentBadge: string
    doneBody: string
    doneNewSearch: string
    doneVillaLabel: string
    doneStatusLabel: string
    villaNames: {
      compound: string
      water: string
      fire: string
      air: string
      earth: string
      air_upper: string
      air_lower: string
      earth_upper: string
      earth_lower: string
    }
    villaDescs: {
      compound: string
      water: string
      fire: string
      air: string
      earth: string
      air_upper: string
      air_lower: string
      earth_upper: string
      earth_lower: string
    }
    unitTitles: {
      airUpper: string
      airLower: string
      earthUpper: string
      earthLower: string
    }
  }
  checkout: {
    backToResort: string
    secureBadge: string
    backToProperty: string
    title: string
    detailsHeading: string
    paymentPendingTitle: string
    paymentPendingDesc: string
    minStayTitle: string
    loadingRates: string
    ratesUnavailable: string
    totalStay: string
    hideDetails: string
    viewDetails: string
    reserveBtn: string
    whatsappButler: string
    backHome: string
    trustDirect: string
    trustButler: string
    promoLabel: string
    promoApply: string
    promoCleared: string
    promoInfo: string
    noDatesFallback: string
    perNight: string
    checkInOutLabel: string
    guestsInputLabel: string
    confirmSuccessEyebrow: string
    confirmSuccessTitle: string
    locationSubtitle: string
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
    items: Record<
      'water' | 'fire' | 'air' | 'earth',
      {
        bedsLabel: string
        desc: string
        features: string[]
        capacity: string[]
      }
    >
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
  faq: {
    kicker: string
    titlePre: string
    titleEm: string
    subtitle: string
    items: Array<{
      category: string
      question: string
      answer: string
    }>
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
      trust1: 'RESERVA DIRECTA OFICIAL',
      trust2: 'FERRY, VUELO Y HELICÓPTERO GESTIONADOS POR CONSERJE',
      trust3: 'MAYORDOMO 24 HORAS EN CADA VILLA',
      stayDatesTitle: 'FECHAS DE ESTADÍA',
      nightsLabel: 'NOCHES',
      selectDatesLabel: 'SELECCIONAR FECHAS',
      villaLabel: 'VILLA',
      maxGuestsLabel: 'MÁX 26',
      guestSingular: 'huésped',
      guestPlural: 'huéspedes',
      calTitle: 'Calendario de Disponibilidad',
      calSubtitle: 'Tarifas oficiales y fechas en tiempo real',
      clearBtn: 'Limpiar',
      anyVilla: 'Cualquier villa',
      anyVillaSubtitle: 'Comparar las 5 opciones · 1–26 huéspedes',
      promoLabel: 'CÓDIGO PROMO',
      promoOptional: 'OPCIONAL',
      promoPlaceholder: 'OPCIONAL',
      errSelectDates: 'Por favor selecciona las fechas de entrada y salida.',
      errAvailability: 'No pudimos consultar la disponibilidad ahora. Intenta de nuevo.',
      prevMonthAria: 'Mes anterior',
      nextMonthAria: 'Mes siguiente',
    },
    bookingFlow: {
      step1Eyebrow: 'PASO 1 DE 2 · ELIGE TU VILLA',
      step1Title: 'Disponibilidad para {nights} {nightLabel} · {guests} {guestLabel}',
      step1Subnote: 'Tarifas dinámicas en vivo · Impuesto de hospedaje (10%) detallado en el resumen.',
      searchingAvailability: 'Buscando disponibilidad...',
      noVillasAvailable: 'No hay propiedades disponibles para las fechas y huéspedes seleccionados.',
      noVillasAvailableHint: 'Prueba ajustando las fechas de estadía, la villa o el número de huéspedes.',
      badgeAvailable: 'Disponible',
      badgeUnavailable: 'No disponible',
      badgeMinStay: 'Mín. {n} noches',
      badgeOverCapacity: 'Máx. {n} huéspedes',
      badgeCap: 'Hasta {n} huéspedes',
      flatUpper: 'Flat Superior (máx. 3)',
      flatLower: 'Flat Inferior (máx. 2)',
      perNight: '/ noche',
      totalEst: 'Total estadía',
      selectVillaBtn: 'Seleccionar Villa',
      unavailableBtn: 'No Disponible',
      bedroomsLabel: 'habitaciones',
      suitesLabel: 'suites privadas',
      nightSingular: 'noche',
      nightPlural: 'noches',
      step2Eyebrow: 'PASO 2 DE 2 · TUS DATOS',
      backToVillas: '← VOLVER A VILLAS',
      changeSearch: 'CAMBIAR BÚSQUEDA',
      closePanelAria: 'Cerrar panel de reserva',
      checkInLabel: 'Llegada',
      from3pm: 'desde las 3 pm',
      checkOutLabel: 'Salida',
      stayLabel: 'Estadía',
      guestsLabel: 'Huéspedes',
      accommodationLabel: 'Alojamiento',
      extraGuestsLabel: 'Huéspedes adicionales',
      discountLabel: 'Descuento',
      shortStayFeeLabel: 'Cargo por estadía corta',
      cleaningFeeLabel: 'Tarifa de limpieza',
      lodgingTaxLabel: 'Impuesto de hospedaje (10%)',
      totalLabel: 'Total',
      conciergeNote: 'Incluye bebida de bienvenida y traslado desde el aeropuerto o muelle de la isla.',
      firstNameLabel: 'NOMBRE *',
      firstNamePlaceholder: 'Tu nombre',
      lastNameLabel: 'APELLIDO *',
      lastNamePlaceholder: 'Tu apellido',
      emailLabel: 'CORREO ELECTRÓNICO *',
      emailPlaceholder: 'nombre@correo.com',
      phoneLabel: 'TELÉFONO / WHATSAPP',
      phonePlaceholder: '+507 6000 0000',
      arrivingByLabel: 'LLEGADA EN',
      arrivingOptions: {
        not_sure: 'No estoy seguro aún',
        ferry_express: 'Ferry Express (Amador)',
        charter_flight: 'Vuelo Charter (Albrook)',
        helicopter: 'Helicóptero Privado',
        private_yacht: 'Yate / Bote Privado',
      },
      specialRequestsLabel: 'SOLICITUDES ESPECIALES',
      specialRequestsPlaceholder: 'Celebraciones, necesidades dietéticas, hora de llegada...',
      requestReservationBtn: 'SOLICITAR RESERVA',
      submittingBtn: 'ENVIANDO SOLICITUD...',
      pendingPaymentNotice: 'Pago seguro del 100% en línea mediante Tarjeta de Crédito (Stripe) o PayPal con confirmación inmediata, o reserva pendiente mediante Transferencia Bancaria.',
      errRequiredNames: 'Completa tu nombre y apellido obligatorios.',
      errInvalidEmail: 'Ingresa un correo electrónico válido.',
      errSubmitFailed: 'No se pudo enviar la solicitud de reserva. Intenta de nuevo.',
      errUnavailableDates: 'Las fechas o capacidad solicitadas no están disponibles.',
      doneEyebrow: 'SOLICITUD DE RESERVA RECIBIDA',
      doneTitle: 'Hemos recibido tu solicitud',
      doneCodeLabel: 'Código de Reserva',
      donePaymentBadge: 'Pago Pendiente · Seguimiento de Conserje',
      doneBody: 'Gracias, {name}. Enviamos el resumen a {email} para {villa}. Nuestro equipo de conserje te contactará pronto para coordinar la confirmación y los traslados en la isla.',
      doneNewSearch: 'Nueva Búsqueda',
      doneVillaLabel: 'Villa',
      doneStatusLabel: 'Estado de pago',
      villaNames: {
        compound: 'Complejo Entero (4 Elements)',
        water: 'Water Villa',
        fire: 'Fire Villa',
        air: 'Air Suites / Flats',
        earth: 'Earth Suites / Flats',
        air_upper: 'Air — Flat Superior',
        air_lower: 'Air — Flat Inferior',
        earth_upper: 'Earth — Flat Superior',
        earth_lower: 'Earth — Flat Inferior',
      },
      villaDescs: {
        compound: 'Alquiler exclusivo de las 2 Villas privadas y 4 Flats independientes frente al Pacífico.',
        water: 'Villa privada de dos niveles más loft frente al océano con piscina y jacuzzi.',
        fire: 'Villa de arquitectura balinesa con dos terrazas privadas y vista frontal a los atardeceres.',
        air: 'Suites elevadas e íntimas rodeadas de brisa marina y jardines de meditación.',
        earth: 'Santuarios en tonos orgánicos y piedra volcánica con acceso directo al entorno botánico.',
        air_upper: 'Flat superior elevado con brisa marina, cama king, sofá cama artesanal y terraza privada.',
        air_lower: 'Flat inferior frente al jardín tropical y la piscina principal, con terraza privada.',
        earth_upper: 'Flat superior en tonos orgánicos y piedra volcánica con cama king y sofá cama artesanal.',
        earth_lower: 'Flat inferior con acceso directo a jardines de meditación y terraza privada cubierta.',
      },
      unitTitles: {
        airUpper: 'Air — Flat Superior',
        airLower: 'Air — Flat Inferior',
        earthUpper: 'Earth — Flat Superior',
        earthLower: 'Earth — Flat Inferior',
      },
    },
    checkout: {
      backToResort: 'Volver al Resort',
      secureBadge: 'Reserva Directa Oficial',
      backToProperty: 'Regresar a la propiedad',
      title: 'Solicitar reserva',
      detailsHeading: 'Tus datos de reserva',
      paymentPendingTitle: 'Opciones de pago seguro',
      paymentPendingDesc: 'Paga el 100% en línea con Tarjeta de Crédito (Stripe) o PayPal para confirmar al instante, o elige Transferencia Bancaria para enviar tu comprobante al Concierge.',
      minStayTitle: 'Aviso de estancia mínima o disponibilidad',
      loadingRates: 'Consultando tarifas oficiales...',
      ratesUnavailable: 'No pudimos obtener tarifas disponibles para estas fechas. Prueba otras fechas o contáctanos.',
      totalStay: 'Total de la estadía',
      hideDetails: 'Ocultar detalles',
      viewDetails: 'Ver detalles',
      reserveBtn: 'Solicitar Reserva',
      whatsappButler: 'Coordinar con Mayordomo por WhatsApp',
      backHome: 'Volver al Inicio',
      trustDirect: 'Reserva Directa Oficial Garantizada',
      trustButler: 'Atención y Mayordomo 24 Horas en la Isla',
      promoLabel: 'Código promocional (opcional)',
      promoApply: 'Aplicar',
      promoCleared: 'Código aplicado a tu solicitud. Los descuentos automáticos vigentes se reflejan arriba.',
      promoInfo: 'Si tienes un código de cortesía o grupo, inclúyelo para que nuestro conserje lo valide.',
      noDatesFallback: 'Fechas predeterminadas sugeridas',
      perNight: '/ por noche',
      checkInOutLabel: 'Llegada - Salida',
      guestsInputLabel: 'Huéspedes',
      confirmSuccessEyebrow: 'Solicitud de Reserva Directa',
      confirmSuccessTitle: '¡Tu solicitud ha sido registrada!',
      locationSubtitle: 'Isla Contadora · Archipiélago de Las Perlas, Panamá',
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
        'Audio Harman Kardon',
        'Café Lavazza & Té',
        'Servicio de cortesía',
        'Wi-Fi Alta Velocidad',
      ],
      items: {
        water: {
          bedsLabel: '2 habitaciones + loft',
          desc: 'Esta villa de dos habitaciones (más loft en el 3er piso) ofrece dos dormitorios independientes (uno en planta alta y otro en planta baja), amplias áreas centrales de sala y comedor interiores, terraza privada frente a la sala, piscina amplia junto a la entrada posterior y Jacuzzi en la terraza frontal. Con vistas al Océano Pacífico desde cada ambiente, arte y antigüedades balinesas, y sistema de audio/video de alta tecnología.',
          features: [
            '1,300 pies² (121 m²) distribuidos en 2 plantas + loft en el 3er piso con vista directa al mar',
            'Dos terrazas privadas (piscina junto a la entrada posterior y Jacuzzi en la terraza frontal)',
            'Baños en baldosa italiana gris con ducha de lluvia y ducha de mano separadas, lavabos de piedra tallada a mano, secador y amenidades orgánicas de spa en bandejas de teca',
            'Sala y comedor interior/exterior completos, más cocina de tamaño completo con estufa y microondas',
            'Televisores UHD extra grandes con TV por cable y sistema de sonido Harman Kardon Studio',
            'Caja fuerte, mini-bar, cafeteras Lavazza y estación de té en la villa',
            'Asistencia de mayordomo 24 horas, bebida y amenidades de bienvenida, servicio de cortesía nocturno, Wi-Fi gratuito y check-in 3:00 PM',
          ],
          capacity: [
            'Dos dormitorios amplios con camas King de base ajustable',
            'Loft en el 3er piso con dos camas Twin Size XL',
            'Suite principal con sofá/cama de día extra grande de teca tallada a mano',
            'Capacidad máxima: hasta 7 huéspedes (1,300 pies² / 121 m²)',
          ],
        },
        fire: {
          bedsLabel: '2 habitaciones + loft',
          desc: 'Esta villa de dos habitaciones (más loft en el 3er piso) ofrece dos dormitorios independientes (uno en planta alta y otro en planta baja), amplias áreas centrales de sala y comedor interiores, terraza privada frente a la sala, piscina amplia junto a la entrada posterior y Jacuzzi en la terraza frontal. Con vistas al Océano Pacífico desde cada ambiente, arte y antigüedades balinesas, y sistema de audio/video de alta tecnología.',
          features: [
            '1,300 pies² (121 m²) distribuidos en 2 plantas + loft en el 3er piso con vista directa al mar',
            'Dos terrazas privadas (piscina junto a la entrada posterior y Jacuzzi en la terraza frontal)',
            'Baños en baldosa italiana gris con ducha de lluvia y ducha de mano separadas, lavabos de piedra tallada a mano, secador y amenidades orgánicas de spa en bandejas de teca',
            'Sala y comedor interior/exterior completos, más cocina de tamaño completo con estufa y microondas',
            'Televisores UHD extra grandes con TV por cable y sistema de sonido Harman Kardon Studio',
            'Caja fuerte, mini-bar, cafeteras Lavazza y estación de té en la villa',
            'Asistencia de mayordomo 24 horas, bebida y amenidades de bienvenida, servicio de cortesía nocturno, Wi-Fi gratuito y check-in 3:00 PM',
          ],
          capacity: [
            'Dos dormitorios amplios con camas King de base ajustable',
            'Loft en el 3er piso con dos camas Twin Size XL',
            'Suite principal con sofá/cama de día extra grande de teca tallada a mano',
            'Capacidad máxima: hasta 7 huéspedes (1,300 pies² / 121 m²)',
          ],
        },
        air: {
          bedsLabel: '2 flats privados',
          desc: 'Villa de dos plantas (1,000 pies² en total) dividida en dos flats independientes de ~500 pies² por piso (Air Superior y Air Inferior). Cada flat cuenta con dormitorio King independiente, sala de estar separada y puertas corredizas dobles de vidrio hacia una amplia terraza privada techada con vistas a la piscina principal, los jardines de meditación y el Océano Pacífico, decorada con arte balinés.',
          features: [
            'Villa de dos plantas (1,000 pies² / 93 m²) dividida en dos flats independientes de ~500 pies² (46 m²) cada uno',
            'Dos terrazas privadas techadas amplias con vista a la piscina principal, jardines de meditación y Océano Pacífico',
            'Baños en baldosa italiana gris con ducha de lluvia y ducha de mano separadas, lavabos de piedra tallada a mano, secador y amenidades orgánicas de spa en bandejas de teca',
            'Mini-bar, horno microondas, cafeteras Lavazza y estación de té en cada unidad',
            'Televisores UHD extra grandes con TV por cable, sistema de sonido Harman Kardon Studio y caja fuerte',
            'Asistencia de mayordomo 24 horas, bebida y amenidades de bienvenida, servicio de cortesía nocturno, Wi-Fi gratuito y check-in 3:00 PM',
          ],
          capacity: [
            'Cama King con base ajustable y sala de estar separada en cada flat',
            'El flat del segundo piso (Superior) incluye sofá/cama de día extra grande de teca tallada a mano',
            'Capacidad máxima: hasta 3 huéspedes (Superior) / hasta 2 huéspedes (Inferior)',
            'Superficie: ~500 pies² / 46 m² por flat (1,000 pies² / 93 m² combinados)',
          ],
        },
        earth: {
          bedsLabel: '2 flats privados',
          desc: 'Villa de dos plantas (1,000 pies² en total) dividida en dos flats independientes de ~500 pies² por piso (Earth Superior y Earth Inferior). Cada flat cuenta con dormitorio King independiente, sala de estar separada y puertas corredizas dobles de vidrio hacia una amplia terraza privada techada con vistas a la piscina principal, los jardines de meditación y el Océano Pacífico, decorada con arte antiguo balinés.',
          features: [
            'Villa de dos plantas (1,000 pies² / 93 m²) dividida en dos flats independientes de ~500 pies² (46 m²) cada uno',
            'Dos terrazas privadas techadas amplias con vista a la piscina principal, jardines de meditación y Océano Pacífico',
            'Baños en baldosa italiana gris con ducha de lluvia y ducha de mano separadas, lavabos de piedra tallada a mano, secador y amenidades orgánicas de spa en bandejas de teca',
            'Mini-bar, horno microondas, cafeteras Lavazza y estación de té en cada unidad',
            'Televisores UHD extra grandes con TV por cable, sistema de sonido Harman Kardon Studio y caja fuerte',
            'Asistencia de mayordomo 24 horas, bebida y amenidades de bienvenida, servicio de cortesía nocturno, Wi-Fi gratuito y check-in 3:00 PM',
          ],
          capacity: [
            'Cama King con base ajustable y sala de estar separada en cada flat',
            'El flat del segundo piso (Superior) incluye sofá/cama de día extra grande de teca tallada a mano',
            'Capacidad máxima: hasta 3 huéspedes (Superior) / hasta 2 huéspedes (Inferior)',
            'Superficie: ~500 pies² / 46 m² por flat (1,000 pies² / 93 m² combinados)',
          ],
        },
      },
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
    faq: {
      kicker: 'Información & Preguntas Frecuentes',
      titlePre: 'Todo lo que necesitas',
      titleEm: 'saber',
      subtitle:
        'Respuestas claras sobre cómo llegar a Isla Contadora, nuestras 7 unidades, la playa privada y el proceso de reserva.',
      items: [
        {
          category: 'Traslados',
          question: '¿Cómo se llega a Isla Contadora desde Ciudad de Panamá?',
          answer:
            'Puedes llegar por aire o mar desde Panamá (a 45 millas de la ciudad): en avión en 15 minutos desde el Aeropuerto de Albrook (Air Panamá) o chárter privado; en helicóptero privado en ~35 minutos; en ferry con Ferry Las Perlas (~80 min desde el muelle del JW Marriott en Punta Pacífica) o Sea Las Perlas (80–90 min desde la Calzada de Amador); o en yate privado en menos de 60 minutos.',
        },
        {
          category: 'Traslados',
          question: '¿Cómo es la recepción al llegar a la isla?',
          answer:
            'Al aterrizar o desembarcar, nuestro equipo te recibe con toallas y bebidas de bienvenida para trasladarte en carrito de golf en un recorrido de 5 minutos hasta el resort.',
        },
        {
          category: 'Alojamientos',
          question: '¿Qué unidades ofrece 4 Elements y cuál es su capacidad?',
          answer:
            'Contamos con 7 opciones configurables: el Complejo Completo (2 Villas + 4 Flats, 12 habitaciones, 24 huéspedes base y hasta 26 máximo); las Villas privadas Water y Fire (2 plantas + loft, 1,300 pies², hasta 7 huéspedes cada una y cocina completa); y los Flats independientes Air y Earth (500 pies², hasta 3 huéspedes en los superiores y 2 en los inferiores, con kitchenette).',
        },
        {
          category: 'Alojamientos',
          question: '¿Qué amenidades incluyen las villas y suites?',
          answer:
            'Todas las unidades cuentan con mayordomo 24 horas, Wi-Fi de alta velocidad, sistema de audio Harman Kardon, Smart TV UHD, máquina de café Lavazza y té, mini-bar, caja fuerte y servicio nocturno de cortesía.',
        },
        {
          category: 'Playa & Resort',
          question: '¿La playa es privada y cuándo se puede nadar?',
          answer:
            'Sí. La playa de arena blanca está protegida por arrecife y es inaccesible al público por tierra y mar; solo se accede por la escalinata privada de 6 metros del resort hacia el Beach Club Gazebo (con electricidad, agua corriente y fogata). Hay de 6 a 8 horas diarias ideales para nadar, bucear y hacer snorkel, y en marea muy baja puedes ir en 5 minutos en carrito de golf a otras playas de la isla.',
        },
        {
          category: 'Playa & Resort',
          question: '¿Con qué áreas comunes cuenta el resort?',
          answer:
            'El resort dispone de piscina al aire libre revestida en piedra verde Sukabumi, jacuzzi panorámico, jardines de meditación y terrazas sobre el acantilado desde donde suelen avistarse delfines y ballenas.',
        },
        {
          category: 'Reservas',
          question: '¿Cuál es el horario de check-in y cómo funcionan las tarifas y pagos?',
          answer:
            'El check-in está disponible desde las 3:00 PM. Las tarifas se consultan en vivo e incluyen los descuentos vigentes configurados en nuestro sistema (estadía prolongada, reserva anticipada o última hora), limpieza e impuesto turístico del 10%. Puedes pagar el 100% en línea con Tarjeta de Crédito (Stripe) o PayPal para confirmar tu reserva al instante, o seleccionar Transferencia Bancaria para coordinar el comprobante con nuestro Concierge.',
        },
        {
          category: 'Eventos & Impacto',
          question: '¿Se pueden organizar bodas, retiros o reuniones familiares?',
          answer:
            'Sí. Al reservar el Complejo Completo, nuestro equipo de planificadores en Ciudad de Panamá y en Isla Contadora coordina bodas íntimas frente al Pacífico, retiros corporativos y reuniones familiares. Además, colaboramos con The Orphan Starfish Foundation invitando a cada huésped a realizar una donación voluntaria al finalizar su estancia para cuatro hogares patrocinados en Panamá.',
        },
      ],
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
      buttonText: 'Contáctanos',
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
      unitLabel: 'Accommodation',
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
      maxGuestsLabel: 'MAX 26',
      guestSingular: 'guest',
      guestPlural: 'guests',
      calTitle: 'Availability Calendar',
      calSubtitle: 'Official rates & real-time dates',
      clearBtn: 'Clear',
      anyVilla: 'Any villa',
      anyVillaSubtitle: 'Compare all 5 options · 1–26 guests',
      promoLabel: 'PROMO CODE',
      promoOptional: 'OPTIONAL',
      promoPlaceholder: 'OPTIONAL',
      errSelectDates: 'Please select both check-in and check-out dates.',
      errAvailability: 'Could not check availability right now. Please try again.',
      prevMonthAria: 'Previous Month',
      nextMonthAria: 'Next Month',
    },
    bookingFlow: {
      step1Eyebrow: 'STEP 1 OF 2 · SELECT YOUR VILLA',
      step1Title: 'Availability for {nights} {nightLabel} · {guests} {guestLabel}',
      step1Subnote: 'Live dynamic rates · Panama lodging tax (10%) itemized in summary.',
      searchingAvailability: 'Checking availability...',
      noVillasAvailable: 'No properties are available for the selected dates and guests.',
      noVillasAvailableHint: 'Try adjusting your stay dates, villa selection, or number of guests.',
      badgeAvailable: 'Available',
      badgeUnavailable: 'Unavailable',
      badgeMinStay: 'Min. {n} nights',
      badgeOverCapacity: 'Max {n} guests',
      badgeCap: 'Up to {n} guests',
      flatUpper: 'Upper Flat (up to 3)',
      flatLower: 'Lower Flat (up to 2)',
      perNight: '/ night',
      totalEst: 'Total stay',
      selectVillaBtn: 'Select Villa',
      unavailableBtn: 'Unavailable',
      bedroomsLabel: 'bedrooms',
      suitesLabel: 'private suites',
      nightSingular: 'night',
      nightPlural: 'nights',
      step2Eyebrow: 'STEP 2 OF 2 · YOUR DETAILS',
      backToVillas: '← BACK TO VILLAS',
      changeSearch: 'CHANGE SEARCH',
      closePanelAria: 'Close booking panel',
      checkInLabel: 'Check-in',
      from3pm: 'from 3 pm',
      checkOutLabel: 'Check-out',
      stayLabel: 'Stay',
      guestsLabel: 'Guests',
      accommodationLabel: 'Accommodation',
      extraGuestsLabel: 'Extra guests',
      discountLabel: 'Discount',
      shortStayFeeLabel: 'Short-stay fee',
      cleaningFeeLabel: 'Cleaning fee',
      lodgingTaxLabel: 'Lodging tax (10%)',
      totalLabel: 'Total',
      conciergeNote: 'Includes welcome drink and transfer from the island airport or dock.',
      firstNameLabel: 'FIRST NAME *',
      firstNamePlaceholder: 'First name',
      lastNameLabel: 'LAST NAME *',
      lastNamePlaceholder: 'Last name',
      emailLabel: 'EMAIL *',
      emailPlaceholder: 'name@example.com',
      phoneLabel: 'PHONE / WHATSAPP',
      phonePlaceholder: '+507 6000 0000',
      arrivingByLabel: 'ARRIVING BY',
      arrivingOptions: {
        not_sure: 'Not sure yet',
        ferry_express: 'Ferry Express (Amador)',
        charter_flight: 'Charter Flight (Albrook)',
        helicopter: 'Private Helicopter',
        private_yacht: 'Private Yacht / Boat',
      },
      specialRequestsLabel: 'SPECIAL REQUESTS',
      specialRequestsPlaceholder: 'Celebrations, dietary needs, arrival time...',
      requestReservationBtn: 'REQUEST RESERVATION',
      submittingBtn: 'SENDING REQUEST...',
      pendingPaymentNotice: 'Secure 100% online payment via Credit Card (Stripe) or PayPal with instant confirmation, or pending booking via Bank Transfer.',
      errRequiredNames: 'Please enter both your first name and last name.',
      errInvalidEmail: 'Please enter a valid email address.',
      errSubmitFailed: 'Could not submit reservation request. Please try again.',
      errUnavailableDates: 'The selected dates or guest capacity are not available.',
      doneEyebrow: 'RESERVATION REQUEST RECEIVED',
      doneTitle: 'Your request has been received',
      doneCodeLabel: 'Reservation Code',
      donePaymentBadge: 'Payment Pending · Concierge Follow-up',
      doneBody: 'Thank you, {name}. We sent your summary to {email} for {villa}. Our concierge team will reach out shortly to coordinate your stay and island transfers.',
      doneNewSearch: 'New Search',
      doneVillaLabel: 'Villa',
      doneStatusLabel: 'Payment status',
      villaNames: {
        compound: 'Full Compound (4 Elements)',
        water: 'Water Villa',
        fire: 'Fire Villa',
        air: 'Air Suites / Flats',
        earth: 'Earth Suites / Flats',
        air_upper: 'Air — Upper Flat',
        air_lower: 'Air — Lower Flat',
        earth_upper: 'Earth — Upper Flat',
        earth_lower: 'Earth — Lower Flat',
      },
      villaDescs: {
        compound: 'Private buyout of all 2 Villas and 4 independent Flats overlooking the Pacific.',
        water: 'Two-story oceanfront villa plus loft with main pool and panoramic Jacuzzi.',
        fire: 'Balinese-modern villa with two private terraces and front-row sunset views.',
        air: 'Elevated and intimate suites cooled by Pacific breezes above meditation gardens.',
        earth: 'Organic-toned volcanic stone sanctuaries with direct access to tropical gardens.',
        air_upper: 'Elevated upper flat cooled by Pacific breezes with king bed, teak daybed and private terrace.',
        air_lower: 'Ground-level flat overlooking the main pool and tropical gardens with private terrace.',
        earth_upper: 'Organic-toned upper flat with volcanic stone finishes, king bed and handcrafted daybed.',
        earth_lower: 'Ground-level sanctuary with direct access to meditation gardens and covered terrace.',
      },
      unitTitles: {
        airUpper: 'Air — Upper Flat',
        airLower: 'Air — Lower Flat',
        earthUpper: 'Earth — Upper Flat',
        earthLower: 'Earth — Lower Flat',
      },
    },
    checkout: {
      backToResort: 'Back to Resort',
      secureBadge: 'Official Direct Booking',
      backToProperty: 'Back to property',
      title: 'Request reservation',
      detailsHeading: 'Your reservation details',
      paymentPendingTitle: 'Secure payment options',
      paymentPendingDesc: 'Pay 100% online via Credit Card (Stripe) or PayPal for instant confirmation, or choose Bank Transfer to send your receipt to our Concierge.',
      minStayTitle: 'Minimum stay or availability notice',
      loadingRates: 'Fetching live rates...',
      ratesUnavailable: 'Rates are currently unavailable for these dates. Please try different dates or contact us.',
      totalStay: 'Total stay',
      hideDetails: 'Hide details',
      viewDetails: 'View details',
      reserveBtn: 'Request Reservation',
      whatsappButler: 'Coordinate with Butler on WhatsApp',
      backHome: 'Back to Home',
      trustDirect: 'Official Direct Booking Guaranteed',
      trustButler: '24h Island Butler & Assistance',
      promoLabel: 'Promo code (optional)',
      promoApply: 'Apply',
      promoCleared: 'Code included with your request. Automatic discounts are reflected above.',
      promoInfo: 'If you have a hospitality or group code, include it for concierge validation.',
      noDatesFallback: 'Suggested default dates',
      perNight: '/ per night',
      checkInOutLabel: 'Check-in - Check-out',
      guestsInputLabel: 'Guests',
      confirmSuccessEyebrow: 'Direct Reservation Request',
      confirmSuccessTitle: 'Your request is registered!',
      locationSubtitle: 'Contadora Island · Pearl Islands Archipelago, Panama',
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
        'Harman Kardon audio',
        'Lavazza & tea bar',
        'Turndown service',
        'High-Speed Wi-Fi',
      ],
      items: {
        water: {
          bedsLabel: '2 bedrooms + loft',
          desc: 'This two-bedroom villa (Plus 3rd floor Loft) features two separate bedrooms (one upstairs and one down), large central indoor living and dining rooms, a private terrace off the living room, a large pool off the back entrance, and a Jacuzzi off the front terrace. Enjoy Pacific Ocean views from each room, Balinese art & antiquities, and high-tech audio/video.',
          features: [
            '1,300 sq ft (121 m²) across 2 stories + 3rd floor loft with direct ocean views',
            'Two private patio terraces (large pool off the back entrance and Jacuzzi off the front terrace)',
            'Grey Italian tiled bathrooms with separate rain shower and wand, toilet, hand-carved stone sinks, blow dryer, and teak trays with organic spa soaps, shampoos, conditioners & lotions',
            'Full indoor/outdoor living and dining rooms, plus full-size kitchen with stove and microwave',
            'Extra-large UHD flat-screen TVs, Cable TV & Harman Kardon Studio Sound System',
            'In-villa safe, mini-bar, in-room Lavazza coffee machines & tea bar',
            '24-hour butler assistance, welcome drink & amenities, turndown service, complimentary Wi-Fi & 3:00 PM check-in',
          ],
          capacity: [
            'Two oversized bedrooms with king-sized adjustable base beds',
            '3rd floor loft with two Twin Size XL beds',
            'Master suite has an additional oversized hand-carved teak sofa/daybed',
            'Sleeps up to 7 guests (1,300 sq ft / 121 m²)',
          ],
        },
        fire: {
          bedsLabel: '2 bedrooms + loft',
          desc: 'This two-bedroom villa (Plus 3rd floor Loft) features two separate bedrooms (one upstairs and one down), large central indoor living and dining rooms, a private terrace off the living room, a large pool off the back entrance, and a Jacuzzi off the front terrace. Enjoy Pacific Ocean views from each room, Balinese art & antiquities, and high-tech audio/video.',
          features: [
            '1,300 sq ft (121 m²) across 2 stories + 3rd floor loft with direct ocean views',
            'Two private patio terraces (large pool off the back entrance and Jacuzzi off the front terrace)',
            'Grey Italian tiled bathrooms with separate rain shower and wand, toilet, hand-carved stone sinks, blow dryer, and teak trays with organic spa soaps, shampoos, conditioners & lotions',
            'Full indoor/outdoor living and dining rooms, plus full-size kitchen with stove and microwave',
            'Extra-large UHD flat-screen TVs, Cable TV & Harman Kardon Studio Sound System',
            'In-villa safe, mini-bar, in-room Lavazza coffee machines & tea bar',
            '24-hour butler assistance, welcome drink & amenities, turndown service, complimentary Wi-Fi & 3:00 PM check-in',
          ],
          capacity: [
            'Two oversized bedrooms with king-sized adjustable base beds',
            '3rd floor loft with two Twin Size XL beds',
            'Master suite has an additional oversized hand-carved teak sofa/daybed',
            'Sleeps up to 7 guests (1,300 sq ft / 121 m²)',
          ],
        },
        air: {
          bedsLabel: '2 private flats',
          desc: 'A two-story 1,000 sq ft villa divided into two separate ~500 sq ft flats per floor (Air Upper & Air Lower). Each flat features its own separate king-size bedroom and seating area, with double sliding glass doors leading to an oversized covered private terrace overlooking the main pool, meditation gardens, and Pacific Ocean, decorated with Balinese art.',
          features: [
            'Two-story 1,000 sq ft (93 m²) villa divided into two separate ~500 sq ft (46 m²) flats',
            'Two oversized covered private patio terraces overlooking the main pool, meditation gardens & Pacific Ocean',
            'Grey Italian tiled bathrooms with separate rain shower and wand, toilet, hand-carved stone sinks, blow dryer, and teak trays with organic spa soaps, shampoos, conditioners & lotions',
            'Mini-bar, microwave oven, in-room Lavazza coffee machines & tea bar',
            'Extra-large UHD flat-screen TVs, Cable TV, Harman Kardon Studio Sound System & in-villa safe',
            '24-hour butler assistance, welcome drink & amenities, turndown service, complimentary Wi-Fi & 3:00 PM check-in',
          ],
          capacity: [
            'King-sized adjustable base beds per flat + separate seating area',
            'Second-floor (Upper) master suite features an additional oversized hand-carved teak sofa/daybed',
            'Upper Flat sleeps up to 3 guests / Lower Flat sleeps up to 2 guests',
            'Area: ~500 sq ft / 46 m² per flat (1,000 sq ft / 93 m² combined)',
          ],
        },
        earth: {
          bedsLabel: '2 private flats',
          desc: 'A two-story 1,000 sq ft villa divided into two separate ~500 sq ft flats per floor (Earth Upper & Earth Lower). Each flat features its own separate king-size bedroom and seating area, with double sliding glass doors leading to an oversized covered private terrace overlooking the main pool, meditation gardens, and Pacific Ocean, decorated with antique Balinese art.',
          features: [
            'Two-story 1,000 sq ft (93 m²) villa divided into two separate ~500 sq ft (46 m²) flats',
            'Two oversized covered private patio terraces overlooking the main pool, meditation gardens & Pacific Ocean',
            'Grey Italian tiled bathrooms with separate rain shower and wand, toilet, hand-carved stone sinks, blow dryer, and teak trays with organic spa soaps, shampoos, conditioners & lotions',
            'Mini-bar, microwave oven, in-room Lavazza coffee machines & tea bar',
            'Extra-large UHD flat-screen TVs, Cable TV, Harman Kardon Studio Sound System & in-villa safe',
            '24-hour butler assistance, welcome drink & amenities, turndown service, complimentary Wi-Fi & 3:00 PM check-in',
          ],
          capacity: [
            'King-sized adjustable base beds per flat + separate seating area',
            'Second-floor (Upper) master suite features an additional oversized hand-carved teak sofa/daybed',
            'Upper Flat sleeps up to 3 guests / Lower Flat sleeps up to 2 guests',
            'Area: ~500 sq ft / 46 m² per flat (1,000 sq ft / 93 m² combined)',
          ],
        },
      },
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
    faq: {
      kicker: 'Information & FAQ',
      titlePre: 'Everything you need',
      titleEm: 'to know',
      subtitle:
        'Clear answers about reaching Isla Contadora, our 7 accommodations, the private reef-protected beach, and booking.',
      items: [
        {
          category: 'Getting Here',
          question: 'How do I get to Isla Contadora from Panama City?',
          answer:
            'Guests can arrive by air or sea (about 45 miles from Panama City): a 15-minute scheduled flight from Albrook Airport (Air Panamá) or private charter; ~35 minutes by private helicopter; daily ferry via Ferry Las Perlas (~80 min from the JW Marriott dock in Punta Pacifica) or Sea Las Perlas (80–90 min from Amador Causeway); or under 60 minutes by private yacht.',
        },
        {
          category: 'Getting Here',
          question: 'What happens when I arrive on the island?',
          answer:
            'Upon arrival at the airstrip or ferry dock, our staff greets you with welcome towels and assorted beverages for a 5-minute golf cart ride to the resort.',
        },
        {
          category: 'Accommodations',
          question: 'What accommodations are available and what is their capacity?',
          answer:
            'We offer 7 configurable options: the Full Compound buyout (2 Villas + 4 Flats, 12 bedrooms, 24 base guests / up to 26 max); private Water and Fire Villas (two stories + loft, 1,300 sq ft, up to 7 guests each with full kitchen); and independent Air and Earth Flats (500 sq ft, up to 3 guests in Upper Flats and 2 in Lower Flats, with kitchenette).',
        },
        {
          category: 'Accommodations',
          question: 'What amenities are included in the villas and flats?',
          answer:
            'Every unit includes 24-hour butler assistance, high-speed Wi-Fi, Harman Kardon sound system, UHD Smart TV, Lavazza coffee & tea station, mini-bar, in-room safe, and nightly turndown service.',
        },
        {
          category: 'Beach & Resort',
          question: 'Is the beach private and when is it best for swimming?',
          answer:
            'Yes. Our reef-protected white sand beach is inaccessible to the public by land or sea, reached exclusively via the resort’s 6-meter stairwell leading to the Beach Club Gazebo (with electricity, running water, and fire pit). There are 6 to 8 hours daily ideal for swimming, diving, and snorkeling; during very low tide, alternative beaches are a 5-minute golf cart ride away.',
        },
        {
          category: 'Beach & Resort',
          question: 'What shared facilities does the resort offer?',
          answer:
            'The property features an outdoor pool clad in natural green Sukabumi stone, an oversized panoramic Jacuzzi, meditation gardens, and clifftop terraces where dolphins and whales are frequently spotted.',
        },
        {
          category: 'Booking',
          question: 'What is the check-in time and how do rates and payments work?',
          answer:
            'Check-in starts from 3:00 PM. Rates are fetched live from our booking system and automatically apply eligible length-of-stay, early-bird, or last-minute discounts, plus cleaning fee and the 10% lodging tax. You can pay 100% online via Credit Card (Stripe) or PayPal for instant confirmation, or choose Bank Transfer to submit your wire receipt with our Concierge.',
        },
        {
          category: 'Events & Impact',
          question: 'Can we host weddings, corporate retreats, or family reunions?',
          answer:
            'Yes. When reserving the Full Compound, our planners in Panama City and on Contadora Island coordinate intimate beachfront weddings, corporate retreats, and family reunions from A to Z. We also partner with The Orphan Starfish Foundation, inviting guests to make a voluntary donation at checkout to support four sponsored homes in Panama.',
        },
      ],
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
      buttonText: 'Contact us',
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
      maxGuestsLabel: 'MÁX 26',
      guestSingular: 'hóspede',
      guestPlural: 'hóspedes',
      calTitle: 'Calendário de Disponibilidade',
      calSubtitle: 'Tarifas oficiais e datas em tempo real',
      clearBtn: 'Limpar',
      anyVilla: 'Qualquer villa',
      anyVillaSubtitle: 'Comparar todas as 5 opções · 1–26 hóspedes',
      promoLabel: 'CÓDIGO PROMO',
      promoOptional: 'OPCIONAL',
      promoPlaceholder: 'OPCIONAL',
      errSelectDates: 'Por favor selecione as datas de check-in e check-out.',
      errAvailability: 'Não foi possível verificar a disponibilidade agora. Tente novamente.',
      prevMonthAria: 'Mês anterior',
      nextMonthAria: 'Próximo mês',
    },
    bookingFlow: {
      step1Eyebrow: 'PASSO 1 DE 2 · ESCOLHA SUA VILLA',
      step1Title: 'Disponibilidade para {nights} {nightLabel} · {guests} {guestLabel}',
      step1Subnote: 'Tarifas ao vivo · Imposto de hospedagem (10%) detalhado no resumo.',
      searchingAvailability: 'Verificando disponibilidade...',
      noVillasAvailable: 'Não há propriedades disponíveis para as datas e hóspedes selecionados.',
      noVillasAvailableHint: 'Tente ajustar as datas da estadia, a villa ou o número de hóspedes.',
      badgeAvailable: 'Disponível',
      badgeUnavailable: 'Indisponível',
      badgeMinStay: 'Mín. {n} noites',
      badgeOverCapacity: 'Máx. {n} hóspedes',
      badgeCap: 'Até {n} hóspedes',
      flatUpper: 'Flat Superior (máx. 3)',
      flatLower: 'Flat Inferior (máx. 2)',
      perNight: '/ noite',
      totalEst: 'Total da estadia',
      selectVillaBtn: 'Selecionar Villa',
      unavailableBtn: 'Indisponível',
      bedroomsLabel: 'quartos',
      suitesLabel: 'suítes privadas',
      nightSingular: 'noite',
      nightPlural: 'noites',
      step2Eyebrow: 'PASSO 2 DE 2 · SEUS DADOS',
      backToVillas: '← VOLTAR ÀS VILLAS',
      changeSearch: 'ALTERAR BUSCA',
      closePanelAria: 'Fechar painel de reserva',
      checkInLabel: 'Check-in',
      from3pm: 'a partir das 15h',
      checkOutLabel: 'Check-out',
      stayLabel: 'Estadia',
      guestsLabel: 'Hóspedes',
      accommodationLabel: 'Acomodação',
      extraGuestsLabel: 'Hóspedes adicionais',
      discountLabel: 'Desconto',
      shortStayFeeLabel: 'Taxa de estadia curta',
      cleaningFeeLabel: 'Taxa de limpeza',
      lodgingTaxLabel: 'Imposto de hospedagem (10%)',
      totalLabel: 'Total',
      conciergeNote: 'Inclui bebida de boas-vindas e traslado do aeroporto ou cais da ilha.',
      firstNameLabel: 'NOME *',
      firstNamePlaceholder: 'Seu nome',
      lastNameLabel: 'SOBRENOME *',
      lastNamePlaceholder: 'Seu sobrenome',
      emailLabel: 'E-MAIL *',
      emailPlaceholder: 'nome@exemplo.com',
      phoneLabel: 'TELEFONE / WHATSAPP',
      phonePlaceholder: '+507 6000 0000',
      arrivingByLabel: 'CHEGADA POR',
      arrivingOptions: {
        not_sure: 'Não tenho certeza ainda',
        ferry_express: 'Ferry Express (Amador)',
        charter_flight: 'Voo Fretado (Albrook)',
        helicopter: 'Helicóptero Privado',
        private_yacht: 'Iate / Barco Privado',
      },
      specialRequestsLabel: 'SOLICITAÇÕES ESPECIAIS',
      specialRequestsPlaceholder: 'Celebrações, preferências alimentares, horário de chegada...',
      requestReservationBtn: 'SOLICITAR RESERVA',
      submittingBtn: 'ENVIANDO SOLICITAÇÃO...',
      pendingPaymentNotice: 'Pagamento seguro de 100% on-line via Cartão de Crédito (Stripe) ou PayPal com confirmação imediata, ou reserva pendente via Transferência Bancária.',
      errRequiredNames: 'Preencha seu nome e sobrenome obrigatórios.',
      errInvalidEmail: 'Insira um e-mail válido.',
      errSubmitFailed: 'Não foi possível enviar a solicitação de reserva. Tente novamente.',
      errUnavailableDates: 'As datas ou a capacidade selecionadas não estão disponíveis.',
      doneEyebrow: 'SOLICITAÇÃO DE RESERVA RECEBIDA',
      doneTitle: 'Sua solicitação foi recebida',
      doneCodeLabel: 'Código da Reserva',
      donePaymentBadge: 'Pagamento Pendente · Acompanhamento do Concierge',
      doneBody: 'Obrigado, {name}. Enviamos o resumo para {email} referente à {villa}. Nossa equipe de concierge entrará em contato em breve para coordenar sua estadia e os traslados.',
      doneNewSearch: 'Nova Busca',
      doneVillaLabel: 'Villa',
      doneStatusLabel: 'Status do pagamento',
      villaNames: {
        compound: 'Complexo Completo (4 Elements)',
        water: 'Water Villa',
        fire: 'Fire Villa',
        air: 'Air Suítes / Flats',
        earth: 'Earth Suítes / Flats',
        air_upper: 'Air — Flat Superior',
        air_lower: 'Air — Flat Inferior',
        earth_upper: 'Earth — Flat Superior',
        earth_lower: 'Earth — Flat Inferior',
      },
      villaDescs: {
        compound: 'Reserva exclusiva de todas as 2 Villas privadas e 4 Flats independentes frente ao Pacífico.',
        water: 'Villa de dois andares com loft de frente para o mar, piscina principal e jacuzzi.',
        fire: 'Villa de arquitetura balinesa com dois terraços privados e vista privilegiada do pôr do sol.',
        air: 'Suítes elevadas e intimistas com brisa marinha e vista para os jardins de meditação.',
        earth: 'Santuários em tons orgânicos e pedra vulcânica com acesso direto ao jardim tropical.',
        air_upper: 'Flat superior elevado com brisa marinha, cama king, sofá-cama e terraço privativo.',
        air_lower: 'Flat térreo com vista para a piscina principal e jardins tropicais.',
        earth_upper: 'Flat superior em tons orgânicos e pedra vulcânica com cama king e sofá-cama.',
        earth_lower: 'Flat térreo com acesso direto aos jardins de meditação e terraço coberto.',
      },
      unitTitles: {
        airUpper: 'Air — Flat Superior',
        airLower: 'Air — Flat Inferior',
        earthUpper: 'Earth — Flat Superior',
        earthLower: 'Earth — Flat Inferior',
      },
    },
    checkout: {
      backToResort: 'Voltar ao Resort',
      secureBadge: 'Reserva Direta Oficial',
      backToProperty: 'Voltar à propriedade',
      title: 'Solicitar reserva',
      detailsHeading: 'Seus dados de reserva',
      paymentPendingTitle: 'Opções de pagamento seguro',
      paymentPendingDesc: 'Pague 100% on-line com Cartão de Crédito (Stripe) ou PayPal para confirmar na hora, ou escolha Transferência Bancária para enviar o comprovante ao Concierge.',
      minStayTitle: 'Aviso de estadia mínima ou disponibilidade',
      loadingRates: 'Consultando tarifas oficiais...',
      ratesUnavailable: 'Não foi possível obter tarifas disponíveis para estas datas. Tente outras datas ou fale conosco.',
      totalStay: 'Total da estadia',
      hideDetails: 'Ocultar detalhes',
      viewDetails: 'Ver detalhes',
      reserveBtn: 'Solicitar Reserva',
      whatsappButler: 'Falar com Mordomo no WhatsApp',
      backHome: 'Voltar ao Início',
      trustDirect: 'Reserva Direta Oficial Garantida',
      trustButler: 'Assistência e Mordomo 24 Horas na Ilha',
      promoLabel: 'Código promocional (opcional)',
      promoApply: 'Aplicar',
      promoCleared: 'Código incluído na sua solicitação. Os descontos automáticos vigentes aparecem acima.',
      promoInfo: 'Se você tiver um código promocional ou de grupo, informe para validação do concierge.',
      noDatesFallback: 'Datas padrão sugeridas',
      perNight: '/ por noite',
      checkInOutLabel: 'Check-in - Check-out',
      guestsInputLabel: 'Hóspedes',
      confirmSuccessEyebrow: 'Solicitação de Reserva Direta',
      confirmSuccessTitle: 'Sua solicitação foi registrada!',
      locationSubtitle: 'Ilha Contadora · Arquipélago das Pérolas, Panamá',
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
        'Áudio Harman Kardon',
        'Café Lavazza & Chá',
        'Serviço noturno',
        'Wi-Fi de Alta Velocidade',
      ],
      items: {
        water: {
          bedsLabel: '2 quartos + loft',
          desc: 'Esta villa de dois quartos (mais loft no 3º andar) oferece dois dormitórios independentes (um no andar superior e outro no inferior), amplas salas centrais de estar e jantar internas, terraço privativo na sala, grande piscina na entrada dos fundos e Jacuzzi no terraço frontal. Vistas do Oceano Pacífico de cada cômodo, arte e antiguidades balinesas e áudio/vídeo de alta tecnologia.',
          features: [
            '1.300 pés² (121 m²) em 2 andares + loft no 3º andar com vista direta para o mar',
            'Dois terraços privativos (grande piscina nos fundos e Jacuzzi no terraço frontal)',
            'Banheiros em porcelanato italiano cinza com chuveiro de chuva e ducha manual separados, pias de pedra esculpidas à mão, secador e amenities orgânicos de spa em bandejas de teca',
            'Salas de estar e jantar internas/externas completas, além de cozinha completa com fogão e micro-ondas',
            'TVs UHD extra grandes com TV a cabo e sistema de som Harman Kardon Studio',
            'Cofre na villa, frigobar, cafeteiras Lavazza e estação de chá no quarto',
            'Mordomo 24 horas, drinque e mimos de boas-vindas, serviço noturno de abertura de cama, Wi-Fi gratuito e check-in às 15h00',
          ],
          capacity: [
            'Dois quartos amplos com camas King de base ajustável',
            'Loft no 3º andar com duas camas Twin Size XL',
            'Suíte master com sofá/cama de dia extra grande de teca esculpida à mão',
            'Capacidade máxima: até 7 hóspedes (1.300 pés² / 121 m²)',
          ],
        },
        fire: {
          bedsLabel: '2 quartos + loft',
          desc: 'Esta villa de dois quartos (mais loft no 3º andar) oferece dois dormitórios independentes (um no andar superior e outro no inferior), amplas salas centrais de estar e jantar internas, terraço privativo na sala, grande piscina na entrada dos fundos e Jacuzzi no terraço frontal. Vistas do Oceano Pacífico de cada cômodo, arte e antiguidades balinesas e áudio/vídeo de alta tecnologia.',
          features: [
            '1.300 pés² (121 m²) em 2 andares + loft no 3º andar com vista direta para o mar',
            'Dois terraços privativos (grande piscina nos fundos e Jacuzzi no terraço frontal)',
            'Banheiros em porcelanato italiano cinza com chuveiro de chuva e ducha manual separados, pias de pedra esculpidas à mão, secador e amenities orgânicos de spa em bandejas de teca',
            'Salas de estar e jantar internas/externas completas, além de cozinha completa com fogão e micro-ondas',
            'TVs UHD extra grandes com TV a cabo e sistema de som Harman Kardon Studio',
            'Cofre na villa, frigobar, cafeteiras Lavazza e estação de chá no quarto',
            'Mordomo 24 horas, drinque e mimos de boas-vindas, serviço noturno de abertura de cama, Wi-Fi gratuito e check-in às 15h00',
          ],
          capacity: [
            'Dois quartos amplos com camas King de base ajustável',
            'Loft no 3º andar com duas camas Twin Size XL',
            'Suíte master com sofá/cama de dia extra grande de teca esculpida à mão',
            'Capacidade máxima: até 7 hóspedes (1.300 pés² / 121 m²)',
          ],
        },
        air: {
          bedsLabel: '2 flats privados',
          desc: 'Villa de dois andares (1.000 pés² no total) dividida em dois flats independentes de ~500 pés² por andar (Air Superior e Air Inferior). Cada flat possui quarto King independente, sala de estar separada e portas de correr duplas de vidro para um amplo terraço privativo coberto com vista para a piscina principal, jardins de meditação e Oceano Pacífico, decorado com arte balinesa.',
          features: [
            'Villa de dois andares (1.000 pés² / 93 m²) dividida em dois flats independentes de ~500 pés² (46 m²) cada',
            'Dois amplos terraços privativos cobertos com vista para a piscina principal, jardins de meditação e Oceano Pacífico',
            'Banheiros em porcelanato italiano cinza com chuveiro de chuva e ducha manual separados, pias de pedra esculpidas à mão, secador e amenities orgânicos de spa em bandejas de teca',
            'Frigobar, forno micro-ondas, cafeteiras Lavazza e estação de chá no quarto',
            'TVs UHD extra grandes com TV a cabo, sistema de som Harman Kardon Studio e cofre na villa',
            'Mordomo 24 horas, drinque e mimos de boas-vindas, serviço noturno de abertura de cama, Wi-Fi gratuito e check-in às 15h00',
          ],
          capacity: [
            'Cama King com base ajustável e sala de estar separada em cada flat',
            'O flat do segundo andar (Superior) inclui sofá/cama de dia extra grande de teca esculpida à mão',
            'Capacidade máxima: até 3 hóspedes (Superior) / até 2 hóspedes (Inferior)',
            'Área: ~500 pés² / 46 m² por flat (1.000 pés² / 93 m² combinados)',
          ],
        },
        earth: {
          bedsLabel: '2 flats privados',
          desc: 'Villa de dois andares (1.000 pés² no total) dividida em dois flats independentes de ~500 pés² por andar (Earth Superior e Earth Inferior). Cada flat possui quarto King independente, sala de estar separada e portas de correr duplas de vidro para um amplo terraço privativo coberto com vista para a piscina principal, jardins de meditação e Oceano Pacífico, decorado com arte antiga balinesa.',
          features: [
            'Villa de dois andares (1.000 pés² / 93 m²) dividida em dois flats independentes de ~500 pés² (46 m²) cada',
            'Dois amplos terraços privativos cobertos com vista para a piscina principal, jardins de meditação e Oceano Pacífico',
            'Banheiros em porcelanato italiano cinza com chuveiro de chuva e ducha manual separados, pias de pedra esculpidas à mão, secador e amenities orgânicos de spa em bandejas de teca',
            'Frigobar, forno micro-ondas, cafeteiras Lavazza e estação de chá no quarto',
            'TVs UHD extra grandes com TV a cabo, sistema de som Harman Kardon Studio e cofre na villa',
            'Mordomo 24 horas, drinque e mimos de boas-vindas, serviço noturno de abertura de cama, Wi-Fi gratuito e check-in às 15h00',
          ],
          capacity: [
            'Cama King com base ajustável e sala de estar separada em cada flat',
            'O flat do segundo andar (Superior) inclui sofá/cama de dia extra grande de teca esculpida à mão',
            'Capacidade máxima: até 3 hóspedes (Superior) / até 2 hóspedes (Inferior)',
            'Área: ~500 pés² / 46 m² por flat (1.000 pés² / 93 m² combinados)',
          ],
        },
      },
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
    faq: {
      kicker: 'Informações & Perguntas Frequentes',
      titlePre: 'Tudo o que você precisa',
      titleEm: 'saber',
      subtitle:
        'Respostas diretas sobre como chegar à Ilha Contadora, nossas 7 unidades, a praia privada e o processo de reserva.',
      items: [
        {
          category: 'Traslados',
          question: 'Como chegar à Ilha Contadora saindo da Cidade do Panamá?',
          answer:
            'Você pode chegar por ar ou mar (a 45 milhas da capital): voo de 15 minutos do Aeroporto de Albrook (Air Panamá) ou fretamento privado; helicóptero privado em ~35 minutos; balsa diária com a Ferry Las Perlas (~80 min do píer do JW Marriott em Punta Pacífica) ou Sea Las Perlas (80–90 min da Calçada de Amador); ou iate privado em menos de 60 minutos.',
        },
        {
          category: 'Traslados',
          question: 'Como funciona a recepção ao chegar na ilha?',
          answer:
            'Ao desembarcar ou pousar, nossa equipe recebe você com toalhas e bebidas de boas-vindas para um trajeto de 5 minutos em carrinho de golfe até o resort.',
        },
        {
          category: 'Acomodações',
          question: 'Quais unidades o 4 Elements oferece e qual é a capacidade?',
          answer:
            'Oferecemos 7 opções configuráveis: o Complexo Completo (2 Villas + 4 Flats, 12 quartos, 24 hóspedes base e até 26 no máximo); as Villas privadas Water e Fire (2 andares + loft, 1.300 pés², até 7 hóspedes cada e cozinha completa); e os Flats independentes Air e Earth (500 pés², até 3 hóspedes nos superiores e 2 nos inferiores, com kitchenette).',
        },
        {
          category: 'Acomodações',
          question: 'Quais comodidades estão incluídas nas villas e suítes?',
          answer:
            'Todas as unidades contam com mordomo 24 horas, Wi-Fi de alta velocidade, sistema de som Harman Kardon, Smart TV UHD, máquina de café Lavazza e chá, frigobar, cofre e serviço noturno de abertura de cama.',
        },
        {
          category: 'Praia & Resort',
          question: 'A praia é privada e quais são as condições para banho?',
          answer:
            'Sim. Nossa praia de areia branca é protegida por recife e inacessível ao público por terra ou mar, com acesso exclusivo pela escadaria privada de 6 metros do resort até o Beach Club Gazebo (com eletricidade, água corrente e fogueira). Há de 6 a 8 horas diárias ideais para nadar, mergulhar e praticar snorkel; na maré muito baixa, outras praias ficam a 5 minutos de carrinho de golfe.',
        },
        {
          category: 'Praia & Resort',
          question: 'Quais áreas comuns o resort possui?',
          answer:
            'O resort conta com piscina externa revestida em pedra verde Sukabumi, jacuzzi panorâmica, jardins de meditação e terraços sobre a falésia onde golfinhos e baleias são avistados com frequência.',
        },
        {
          category: 'Reservas',
          question: 'Qual é o horário de check-in e como funcionam tarifas e pagamentos?',
          answer:
            'O check-in é a partir das 3:00 PM. As tarifas são consultadas em tempo real e aplicam automaticamente descontos elegíveis (estadia prolongada, reserva antecipada ou última hora), taxa de limpeza e imposto turístico de 10%. Você pode pagar 100% on-line com Cartão de Crédito (Stripe) ou PayPal para confirmar na hora, ou escolher Transferência Bancária para enviar o comprovante ao nosso Concierge.',
        },
        {
          category: 'Eventos & Impacto',
          question: 'É possível realizar casamentos, retiros ou reuniões familiares?',
          answer:
            'Sim. Ao reservar o Complexo Completo, nossa equipe na Cidade do Panamá e na Ilha Contadora organiza casamentos íntimos à beira-mar, retiros corporativos e reuniões familiares. Também somos parceiros da The Orphan Starfish Foundation, convidando os hóspedes a fazer uma doação voluntária no check-out para quatro lares patrocinados no Panamá.',
        },
      ],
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
      buttonText: 'Contate-nos',
      defaultMessage: 'Olá! Gostaria de informações e disponibilidade para o 4 Elements Contadora Island.',
    },
  },
}
