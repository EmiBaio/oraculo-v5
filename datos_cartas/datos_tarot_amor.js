// ============================================================================
// ARCHIVO: datos_cartas/datos_tarot_amor.js
// Motor de Datos AAA de "El Espejo de los Dos Corazones" (Tarot del Amor • 6 Cartas)
// - 5 Situaciones Sentimentales (Pareja, Crush, Ex, Soltería, Vínculo Complejo)
// - 6 Posiciones en Espejo (Tu Corazón, Su Corazón, Unión, Freno, Oculto, Horizonte)
// - 264 Textos de Autor (22 Mayores × 6 Posiciones × Luz/Sombra) + 48 Lentes Menores
// - Índice de Sintonía Afectiva (Química, Reciprocidad, Proyección) + Dinámica de Almas
// - Guía Práctica del Vínculo + Guardián Anti-Compulsión + Registro en Grimorio
// Compatible 100% con 78 Cartas, 22 Mayores y protocolo local file:///
// ============================================================================
(function initTarotAmorData() {
  "use strict";

  var HISTORY_KEY = "velo_astral_tarot_amor_history_v1";
  var DIARY_KEY = "velo_astral_consultante_diario_v1";
  var MAX_HISTORY = 24;
  var MAX_DIARY = 60;

  var ELEMENT_COLORS = {
    Fuego: "#f97316",
    Agua: "#38bdf8",
    Aire: "#fde047",
    Tierra: "#34d399"
  };

  var MAJOR_ELEMENTS = {
    0: "Aire", 1: "Aire", 2: "Agua", 3: "Tierra", 4: "Fuego",
    5: "Tierra", 6: "Aire", 7: "Agua", 8: "Fuego", 9: "Tierra",
    10: "Fuego", 11: "Aire", 12: "Agua", 13: "Agua", 14: "Fuego",
    15: "Tierra", 16: "Fuego", 17: "Aire", 18: "Agua", 19: "Fuego",
    20: "Fuego", 21: "Tierra"
  };

  var SUIT_ELEMENTS = {
    wands: "Fuego", bastos: "Fuego",
    cups: "Agua", copas: "Agua",
    swords: "Aire", espadas: "Aire",
    pentacles: "Tierra", oros: "Tierra"
  };

  var SITUATIONS = [
    { id: "interes", label: "Alguien Especial / Crush", shortLabel: "Alguien Especial", sigil: "✦", otherTitle: "Su Corazón hacia Vos", desc: "Qué siente en silencio, si hay reciprocidad y si dará el paso." },
    { id: "pareja", label: "Pareja Actual", shortLabel: "Pareja Actual", sigil: "♥", otherTitle: "El Corazón de tu Pareja", desc: "Cómo está el vínculo hoy, qué cuidar y hacia dónde evolucionan." },
    { id: "ex", label: "Ex Pareja / Vínculo Pendiente", shortLabel: "Ex Pareja", sigil: "☽", otherTitle: "Qué Siente tu Ex Hoy", desc: "Qué quedó abierto, si habrá acercamiento y si te hace bien." },
    { id: "soltero", label: "Soltería / Nuevo Amor", shortLabel: "Nuevo Amor", sigil: "☉", otherTitle: "La Energía que Viene a Vos", desc: "Qué estás atrayendo, qué soltar y cómo entra un nuevo amor." },
    { id: "complejo", label: "Vínculo Complejo / Incertidumbre", shortLabel: "Vínculo Complejo", sigil: "⚡", otherTitle: "Su Verdadera Intención", desc: "Verdades no dichas, claridad sobre el vínculo y tu mejor decisión." }
  ];

  var POSITIONS = [
    {
      index: 0,
      numeral: "I",
      key: "tu_corazon",
      label: "Tu Corazón",
      shortLabel: "Tu Corazón",
      subtitle: "Lo que vos sentís, deseás y proyectás hoy dentro de esta historia."
    },
    {
      index: 1,
      numeral: "II",
      key: "su_corazon",
      label: "Su Corazón",
      shortLabel: "Su Corazón",
      subtitle: "Lo que la otra persona siente de verdad (o la energía afectiva que viene a tu encuentro)."
    },
    {
      index: 2,
      numeral: "III",
      key: "union",
      label: "Lo que los Une",
      shortLabel: "Unión",
      subtitle: "El imán afectivo, la química real y el puente que sostiene la conexión."
    },
    {
      index: 3,
      numeral: "IV",
      key: "freno",
      label: "Lo que los Frena",
      shortLabel: "Freno",
      subtitle: "La herida, miedo, orgullo o circunstancia que hoy genera distancia."
    },
    {
      index: 4,
      numeral: "V",
      key: "oculto",
      label: "Lo que No se Dice",
      shortLabel: "No Dicho",
      subtitle: "El pensamiento guardado, mensaje retenido o verdad que late debajo de la superficie."
    },
    {
      index: 5,
      numeral: "VI",
      key: "horizonte",
      label: "Horizonte del Vínculo",
      shortLabel: "Horizonte",
      subtitle: "Hacia dónde evoluciona esta historia en las próximas semanas si mantienen el rumbo actual."
    }
  ];

  var ARCANOS_AMOR = {
  "0": {
    "nombre": "El Loco",
    "tu_corazon": {
      "light": "Tu corazón desea frescura, espontaneidad y volver a sentir mariposas sin cargar con viejos guiones ni miedos heredados de relaciones pasadas.",
      "shadow": "Oscilás entre las ganas de entregarte sin reservas y el vértigo de perder tu independencia si das un paso demasiado serio."
    },
    "su_corazon": {
      "light": "La otra energía se acerca con curiosidad genuina, ligereza y ganas de vivir el momento sin presiones rígidas ni etiquetas apuradas.",
      "shadow": "Muestra inconstancia o miedo al compromiso: le atraés de verdad, pero evita definiciones claras porque teme sentirse atado/a."
    },
    "union": {
      "light": "Los une una chispa espontánea, el humor compartido y la sensación refrescante de poder ser auténticos sin pose.",
      "shadow": "El vínculo se sostiene más en la emoción del instante y la aventura que en acuerdos estables; disfrutan juntos, pero falta piso firme."
    },
    "freno": {
      "light": "Lo que frena hoy es la falta de estructura: mucha ilusión en el aire, pero pocos gestos concretos que ordenen hacia dónde van.",
      "shadow": "El obstáculo principal es la imprudencia afectiva o el miedo a comprometerse: dar señales ambiguas desgasta la confianza."
    },
    "oculto": {
      "light": "En silencio guarda ganas de animarse a algo completamente nuevo con vos y romper su propia rutina emocional.",
      "shadow": "No se anima a decir que todavía no sabe qué quiere a largo plazo y teme herirte si se sincera del todo."
    },
    "horizonte": {
      "light": "Se abre un capítulo afectivo fresco, renovador y libre de cargas viejas: una invitación real a empezar de cero con aire limpio.",
      "shadow": "Si no acuerdan un mínimo de claridad y presencia, el vínculo corre riesgo de quedar en promesas sueltas; poner reglas simples hoy cambia el cierre."
    }
  },
  "1": {
    "nombre": "El Mago",
    "tu_corazon": {
      "light": "Sentís magnetismo, claridad y ganas activas de seducir, conversar y crear una historia consciente con iniciativa propia.",
      "shadow": "Te descubrís midiendo cada mensaje o intentando provocar una reacción del otro en vez de mostrar lo que sentís de frente."
    },
    "su_corazon": {
      "light": "Te percibe con admiración y fuerte atracción mental y física: hay intención activa de acercarse y conquistarte.",
      "shadow": "Tiene encanto y buena palabra, pero hoy promete más de lo que sostiene con hechos consistentes; mirá sus acciones, no solo su discurso."
    },
    "union": {
      "light": "Los une una química eléctrica en la conversación, complicidad rápida y la sensación de que juntos pueden crear cualquier cosa.",
      "shadow": "Hay atracción intensa, pero a veces compiten por quién lleva el control del ritmo o quién cede primero."
    },
    "freno": {
      "light": "Frena querer apurar el resultado o confiar solo en la seducción inicial sin abrir espacio para la vulnerabilidad real.",
      "shadow": "El freno son los juegos de poder, las pruebas indirectas o la duda de si el otro es tan transparente como parece."
    },
    "oculto": {
      "light": "Piensa en vos más de lo que deja ver y está buscando el momento o la excusa perfecta para tomar la iniciativa.",
      "shadow": "Oculta inseguridad detrás de su seguridad aparente: teme no estar a la altura de tus expectativas si baja la guardia."
    },
    "horizonte": {
      "light": "Avance claro, comunicación fluida y paso concreto que transforma la atracción en un vínculo con forma y dirección.",
      "shadow": "El vínculo se estanca si queda solo en palabras bonitas; pedir coherencia entre lo que se dice y lo que se hace destraba el futuro."
    }
  },
  "2": {
    "nombre": "La Sacerdotisa",
    "tu_corazon": {
      "light": "Tu intuición está finísima: sentís una conexión profunda y silenciosa, y preferís observar la verdad real antes de exponerte de más.",
      "shadow": "Te guardás lo que sentís por miedo al rechazo, esperando que la otra persona adivine lo que necesitás sin decirlo."
    },
    "su_corazon": {
      "light": "Guarda sentimientos profundos, reservados y respetuosos hacia vos; aunque no sea demostrativo/a en voz alta, te tiene muy presente.",
      "shadow": "Mantiene distancia emocional, silencio o un misterio defensivo que te deja leyendo entre líneas sin respuestas claras."
    },
    "union": {
      "light": "Los une una telepatía sutil, miradas que dicen todo y una intimidad emocional que va mucho más allá de lo superficial.",
      "shadow": "Comparten una conexión fuerte, pero demasiado silenciosa: ambos sienten más de lo que se animan a expresar en voz alta."
    },
    "freno": {
      "light": "Frena la cautela excesiva y el tiempo que tarda cada uno en bajar sus murallas interiores.",
      "shadow": "El obstáculo son los secretos, temas no hablados o la presencia de información que todavía no salió a la luz."
    },
    "oculto": {
      "light": "Siente una atracción íntima y profunda que protege en silencio hasta asegurarse de que el terreno es seguro.",
      "shadow": "Calla una duda o un vínculo pendiente del pasado que todavía no terminó de resolver por dentro."
    },
    "horizonte": {
      "light": "Una conversación sincera o señal inequívoca corre el velo en el momento justo y profundiza la intimidad real.",
      "shadow": "Si nadie rompe el silencio, la incertidumbre se prolonga; animarse a preguntar con calma y franqueza abre el camino."
    }
  },
  "3": {
    "nombre": "La Emperatriz",
    "tu_corazon": {
      "light": "Tu corazón rebosa calidez, sensualidad y ganas de construir un amor abundante, cuidado y disfrutable en lo cotidiano.",
      "shadow": "Estás dando demasiado cuidado y atención sin recibir la misma reciprocidad, y eso empieza a vaciarte por dentro."
    },
    "su_corazon": {
      "light": "Te ve como alguien sumamente atractivo/a, cálido/a y deseable; siente afecto genuino, ternura y ganas de compartir placer y bienestar.",
      "shadow": "Puede mostrar apego posesivo, celos suaves o comodidad esperando que seas siempre vos quien sostenga la calidez del vínculo."
    },
    "union": {
      "light": "Los une una sensualidad fértil, el disfrute compartido, la ternura física y el potencial real de construir un hogar o proyecto común.",
      "shadow": "Hay mucho cariño de base, pero se descuidó la chispa o el cuidado mutuo por rutina y exceso de responsabilidades."
    },
    "freno": {
      "light": "Frena confiarse en que el cariño alcanza solo sin poner límites claros ni conversaciones prácticas.",
      "shadow": "El freno es la sobreprotección, la dependencia emocional o descuidar tu propio amor propio intentando agradar."
    },
    "oculto": {
      "light": "En silencio te admira profundamente y fantasea con una etapa más cálida, estable y cercana a tu lado.",
      "shadow": "Guarda temor a no ser suficiente para darte la estabilidad y el nivel de cuidado que sabe que merecés."
    },
    "horizonte": {
      "light": "Etapa afectiva fértil, romántica y expansiva: el vínculo florece en ternura, placer compartido y estabilidad tangible.",
      "shadow": "La abundancia vuelve en cuanto equilibran el dar y recibir: recuperar tu propio disfrute y poner límites sanos reactiva el magnetismo."
    }
  },
  "4": {
    "nombre": "El Emperador",
    "tu_corazon": {
      "light": "Buscás seguridad real, lealtad sin vueltas y un vínculo sólido donde la palabra dada se cumpla con hechos concretos.",
      "shadow": "Te cuesta soltar el control por miedo a salir herido/a, y a veces levantás una coraza dura cuando en el fondo pedís abrazo."
    },
    "su_corazon": {
      "light": "Siente instinto protector, respeto y deseo de estabilidad seria; demuestra su afecto más con hechos prácticos que con poesía.",
      "shadow": "Aparece rígido/a, orgulloso/a o cerrado/a emocionalmente: prefiere tener razón antes que mostrarse vulnerable frente a vos."
    },
    "union": {
      "light": "Los une la solidez, el compromiso confiable y la capacidad de protegerse y construir una base material y afectiva firme.",
      "shadow": "El vínculo se traba en pulseadas de carácter donde ninguno quiere dar el brazo a torcer primero."
    },
    "freno": {
      "light": "Frena la falta de flexibilidad o el exceso de estructura que deja poco espacio para la espontaneidad romántica.",
      "shadow": "El obstáculo es el orgullo, el control excesivo o una frialdad defensiva que impide hablar desde la ternura."
    },
    "oculto": {
      "light": "Te toma mucho más en serio de lo que expresa y está evaluando cómo ofrecerte una base estable.",
      "shadow": "Esconde miedo a perder el control de sus emociones: sentir tanto por vos lo/la descoloca y por eso se muestra distante."
    },
    "horizonte": {
      "light": "Consolidación seria, compromisos claros y estabilidad duradera: la historia gana peso, respaldo y seguridad mutua.",
      "shadow": "Si sostienen la rigidez y el orgullo, el clima se enfría; cambiar control por acuerdos claros y ternura destraba el futuro."
    }
  },
  "5": {
    "nombre": "El Hierofante",
    "tu_corazon": {
      "light": "Anhelás un vínculo honesto, leal y con valores compartidos, donde exista compromiso real y proyección seria.",
      "shadow": "Te pesa el mandato de cómo 'debería' ser una relación y dudás si estás eligiendo por amor genuino o por costumbre."
    },
    "su_corazon": {
      "light": "Valora tu integridad y busca una conexión respetuosa, estable y alineada con compromisos transparentes.",
      "shadow": "Se frena por condicionamientos externos —familia, prejuicios o miedos sociales— o rechaza formalizar por temor al molde clásico."
    },
    "union": {
      "light": "Los une una afinidad profunda de valores, respeto mutuo y la posibilidad real de formalizar acuerdos importantes.",
      "shadow": "Siguen juntos más por rutina o lealtad al pasado que por una elección fresca y viva del presente."
    },
    "freno": {
      "light": "Frena el ritmo tradicional y prudente: todo avanza paso a paso según reglas claras, sin saltarse etapas.",
      "shadow": "El obstáculo son las expectativas ajenas, opiniones de terceros o creencias rígidas sobre lo que está permitido sentir."
    },
    "oculto": {
      "light": "Te respeta profundamente y contempla la idea de un compromiso más formal y estable con vos.",
      "shadow": "No se anima a confesar que siente presión por cumplir un rol que hoy le queda incómodo."
    },
    "horizonte": {
      "light": "Formalización, pactos claros y madurez afectiva: un compromiso honesto consolida la relación con bases sólidas.",
      "shadow": "Necesitan actualizar las reglas del vínculo a quienes son hoy; animarse a hablar sin libreto viejo renueva la unión."
    }
  },
  "6": {
    "nombre": "Los Enamorados",
    "tu_corazon": {
      "light": "Tu corazón vibra en deseo genuino, atracción magnética y ganas claras de elegir a esta persona sin medias tintas.",
      "shadow": "Sentís el pecho dividido entre dos caminos o entre lo que deseás sentir y las dudas que te frenan al elegir."
    },
    "su_corazon": {
      "light": "Siente una atracción poderosa, afinidad de almas y un deseo sincero de acercamiento y reciprocidad real.",
      "shadow": "Está en una encrucijada afectiva: siente atracción real, pero todavía duda entre comprometerse entero o mantener otra puerta abierta."
    },
    "union": {
      "light": "Química extraordinaria, espejo emocional y magnetismo innegable: es una de las cartas más claras de conexión amorosa mutua.",
      "shadow": "La atracción es intensa, pero viene acompañada de indecisión o comparaciones que impiden descansar en la certeza."
    },
    "freno": {
      "light": "Frena la necesidad de tomar una decisión valiente y renunciar a las alternativas para apostar de lleno.",
      "shadow": "El obstáculo es la ambivalencia, terceras interferencias o sostener medias tintas que generan celos e inseguridad."
    },
    "oculto": {
      "light": "Reconoce que la conexión con vos es distinta a cualquier otra y piensa seriamente en elegirte.",
      "shadow": "Calla su miedo a equivocarse de decisión y quedar expuesto/a si se entrega por completo."
    },
    "horizonte": {
      "light": "Encuentro amoroso pleno, elección mutua y alianza armoniosa donde ambos eligen caminar del mismo lado.",
      "shadow": "La indefinición no puede estirarse más: exigir y ofrecer claridad en la elección define si el vínculo madura o se libera."
    }
  },
  "7": {
    "nombre": "El Carro",
    "tu_corazon": {
      "light": "Tenés determinación, impulso y ganas de avanzar rápido: sabés lo que querés y estás dispuesto/a a ir por ello.",
      "shadow": "Te gana la ansiedad por forzar definiciones inmediatas o sentís que tirás del carro afectivo casi en soledad."
    },
    "su_corazon": {
      "light": "Tiene impulso decidido hacia vos, deseo de conquistar terreno y energía para superar distancias o obstáculos.",
      "shadow": "Sus tiempos y prioridades van desacoplados: avanza de golpe y luego frena por miedo a perder el control de su agenda."
    },
    "union": {
      "light": "Los une la pasión en movimiento, planes compartidos y la fuerza para atravesar juntos cualquier prueba externa.",
      "shadow": "Cada uno empuja con fuerza pero hacia metas o ritmos distintos, generando roces por velocidad."
    },
    "freno": {
      "light": "Frena la prisa o la distancia física/horaria que exige coordinación consciente.",
      "shadow": "El obstáculo es ir a velocidades opuestas, orgullo competitivo o forzar avances sin escuchar el ritmo del otro."
    },
    "oculto": {
      "light": "Quiere dar un paso valiente hacia vos y vencer una barrera concreta que hasta ahora los separaba.",
      "shadow": "Oculta temor a perder su autonomía si acelera el vínculo demasiado rápido."
    },
    "horizonte": {
      "light": "Destrabe veloz, acercamiento concreto y avance triunfante: la historia toma tracción clara y supera bloqueos.",
      "shadow": "Antes de acelerar necesitan acordar hacia dónde van; alinear ritmos hoy evita desgastes y devuelve el impulso."
    }
  },
  "8": {
    "nombre": "La Fuerza",
    "tu_corazon": {
      "light": "Amás con coraje sereno, pasión honda y enorme capacidad de comprensión y lealtad hacia el vínculo.",
      "shadow": "Sentís desgaste por aguantar demasiado con paciencia silenciosa o miedo a mostrar cuánto te importa."
    },
    "su_corazon": {
      "light": "Siente una atracción pasional muy intensa combinada con admiración profunda por tu temple y tu corazón noble.",
      "shadow": "Lucha internamente entre su deseo fuerte hacia vos y sus propias inseguridades o reacciones impulsivas."
    },
    "union": {
      "light": "Pasión cálida, ternura firme y resiliencia: juntos tienen la madera para superar crisis sin perder el respeto.",
      "shadow": "Hay mucha intensidad emocional y atracción, pero cuando baja la paciencia saltan chispas de orgullo."
    },
    "freno": {
      "light": "Frena la prueba de paciencia: este vínculo madura con constancia suave, no con ultimátums.",
      "shadow": "El obstáculo es la inseguridad afectiva, los celos contenidos o el cansancio de ser siempre quien sostiene la calma."
    },
    "oculto": {
      "light": "Le conmueve profundamente tu forma de ser y siente que a tu lado puede bajar sus defensas.",
      "shadow": "Guarda miedo a ser vulnerable y quedar en desventaja si te confiesa toda la intensidad de lo que siente."
    },
    "horizonte": {
      "light": "Vínculo apasionado, fiel y fortalecido: la ternura firme conquista la confianza y consolida una unión magnética.",
      "shadow": "Cuidá tu propia dignidad y energía: el amor sano se construye con reciprocidad, no tolerando desgastes sin límite."
    }
  },
  "9": {
    "nombre": "El Ermitaño",
    "tu_corazon": {
      "light": "Buscás un amor verdadero, maduro y sin superficialidad; preferís calidad real y calma antes que ruido vacío.",
      "shadow": "Te estás replegando en tu caparazón por miedo a repetir heridas viejas, poniendo distancia incluso cuando querés cercanía."
    },
    "su_corazon": {
      "light": "Reflexiona seriamente sobre vos y sobre lo que quiere en el amor: su pausa no es indiferencia sino búsqueda de autenticidad.",
      "shadow": "Está encerrado/a en sus propios procesos, distante o poco disponible emocionalmente en este instante."
    },
    "union": {
      "light": "Los une la profundidad de conversación, el respeto por el espacio propio y una madurez afectiva poco común.",
      "shadow": "Hay enfriamiento o distancia silenciosa: ambos piensan mucho en el otro, pero cada uno desde su isla."
    },
    "freno": {
      "light": "Frena la lentitud y la necesidad de darle tiempo al proceso interior de cada parte.",
      "shadow": "El obstáculo es el aislamiento defensivo, la frialdad prolongada o el miedo a exponerse emocionalmente."
    },
    "oculto": {
      "light": "En sus momentos de soledad vuelve a pensar en vos y valora la verdad que despertás en su vida.",
      "shadow": "No dice que todavía arrastra una herida antigua que le dificulta abrirse sin miedo."
    },
    "horizonte": {
      "light": "Claridad afectiva madura: después de una pausa honesta, llega una verdad serena que define un camino auténtico.",
      "shadow": "Si el silencio se vuelve rutina, el lazo se enfría; un gesto cálido y claro rompe el hielo o te confirma que es hora de avanzar."
    }
  },
  "10": {
    "nombre": "La Rueda de la Fortuna",
    "tu_corazon": {
      "light": "Sentís que esta historia tiene un hilo de destino y estás abierto/a a que el amor te sorprenda con un giro nuevo.",
      "shadow": "Te inquieta la montaña rusa emocional y temés estar repitiendo un mismo patrón afectivo de relaciones anteriores."
    },
    "su_corazon": {
      "light": "Siente que cruzarse con vos movió su tablero y trae ganas de cambiar la dinámica hacia algo más vivo.",
      "shadow": "Muestra vaivenes de humor o disponibilidad: aparece con intensidad y luego se repliega según sus propios ciclos."
    },
    "union": {
      "light": "Los une una sincronía fuerte, reencuentros oportunos y la sensación clara de haber llegado en el momento exacto.",
      "shadow": "Comparten un ciclo kármico repetitivo de idas y vueltas que pide conciencia para no girar siempre en el mismo lugar."
    },
    "freno": {
      "light": "Frena la inestabilidad de tiempos externos y circunstancias que cambian rápido alrededor de ambos.",
      "shadow": "El obstáculo es la intermitencia o repetir exactamente las mismas discusiones esperando un resultado diferente."
    },
    "oculto": {
      "light": "Percibe que lo suyo no es casualidad y siente el impulso de aprovechar esta ventana antes de que pase.",
      "shadow": "Teme que el cambio le desordene la vida cómoda que ya tenía armada."
    },
    "horizonte": {
      "light": "Giro afortunado e inesperado: se destraba una etapa estancada y llega un movimiento, mensaje o encuentro decisivo.",
      "shadow": "El ciclo cambia igual: si elegís responder de una manera más madura y distinta, el giro termina jugando a tu favor."
    }
  },
  "11": {
    "nombre": "La Justicia",
    "tu_corazon": {
      "light": "Buscás reciprocidad limpia, sinceridad absoluta y un vínculo donde ambos pongan exactamente el mismo peso en la balanza.",
      "shadow": "Sentís que diste más de lo que recibiste y te cuesta soltar el recuento de cuentas pendientes."
    },
    "su_corazon": {
      "light": "Actúa con respeto, honestidad y evaluación seria: quiere ser justo/a con vos y no prometer lo que no puede cumplir.",
      "shadow": "Se muestra frío/a, analítico/a o evasivo/a frente a una responsabilidad afectiva que le corresponde asumir."
    },
    "union": {
      "light": "Los une la transparencia, el respeto intelectual y la capacidad de construir acuerdos claros y recíprocos.",
      "shadow": "Hay un desequilibrio visible en el esfuerzo que aporta cada uno, generando sensación de trato injusto."
    },
    "freno": {
      "light": "Frena analizar demasiado con la cabeza lo que también necesita permiso para sentirse con el corazón.",
      "shadow": "El obstáculo son cuentas pendientes del pasado, juicios duros o falta de acuerdos claros sobre exclusividad y compromiso."
    },
    "oculto": {
      "light": "Reconoce tu valor con total claridad y sabe que merecés un trato honesto y a la altura.",
      "shadow": "Sabe internamente que estuvo en falta o que evitó una verdad incómoda para no enfrentar las consecuencias."
    },
    "horizonte": {
      "light": "Equilibrio restaurado y definición transparente: las cosas se aclaran con justicia y se sella un acuerdo limpio y recíproco.",
      "shadow": "Si no ponés sobre la mesa qué es justo para vos, el desbalance sigue; pedir reciprocidad clara ordena el destino."
    }
  },
  "12": {
    "nombre": "El Colgado",
    "tu_corazon": {
      "light": "Estás aprendiendo a mirar este vínculo desde un lugar más sabio, sin forzar tiempos ni correr detrás de la ansiedad.",
      "shadow": "Te sentís en pausa, esperando una señal del otro y postergando tu propia vida por alguien que no termina de moverse."
    },
    "su_corazon": {
      "light": "Está en una etapa de pausa reflexiva revisando sus prioridades afectivas desde un ángulo nuevo.",
      "shadow": "Se encuentra bloqueado/a, indeciso/a o cómodo/a dejando la relación en suspenso sin tomar una determinación."
    },
    "union": {
      "light": "Los une un aprendizaje profundo que transforma la forma en que ambos entendían el amor hasta hoy.",
      "shadow": "El vínculo quedó congelado en un limbo donde nadie avanza pero nadie suelta del todo."
    },
    "freno": {
      "light": "Frena un tiempo de espera externo que hoy no se destraba empujando con urgencia.",
      "shadow": "El obstáculo es el sacrificio unilateral: sostener una espera pasiva que ya te drena más de lo que te nutre."
    },
    "oculto": {
      "light": "Está cambiando su perspectiva sobre vos y comprendiendo cosas que antes no lograba ver.",
      "shadow": "No se anima a admitir que está trabado/a y teme perder tu paciencia si te pide más tiempo."
    },
    "horizonte": {
      "light": "Una pausa fecunda aclara el panorama y trae una comprensión nueva que destraba el vínculo desde otra madurez.",
      "shadow": "El limbo se corta el día que dejás de esperar inmóvil: recuperar tu centro y tu agenda cambia toda la dinámica."
    }
  },
  "13": {
    "nombre": "La Muerte",
    "tu_corazon": {
      "light": "Sentís una necesidad profunda de verdad y transformación: ya no aceptás versiones tibias ni viejas dinámicas agotadas.",
      "shadow": "Te cuesta soltar un apego o una versión pasada de la historia aunque en el fondo sabés que esa piel ya quedó chica."
    },
    "su_corazon": {
      "light": "Atraviesa una transformación personal intensa que cambia por completo su manera de vincularse.",
      "shadow": "Se resiste a cerrar una etapa vieja —o un duelo anterior— y eso le impide entregarse limpio/a al presente."
    },
    "union": {
      "light": "Los une una química transformadora: esta relación no pasa de largo, cambia la vida de ambos y los obliga a renacer.",
      "shadow": "La forma anterior del vínculo cumplió su ciclo y seguir insistiendo igual solo genera desgaste."
    },
    "freno": {
      "light": "Frena el vértigo natural de dejar morir la etapa vieja para animarse a construir una versión totalmente distinta.",
      "shadow": "El obstáculo es aferrarse al pasado, a rencores viejos o a un lazo que ya pidió cierre limpio."
    },
    "oculto": {
      "light": "Sabe en silencio que las cosas entre ustedes no pueden volver a ser superficiales: o renacen en serio o se transforman.",
      "shadow": "Oculta miedo profundo al abandono y al cambio definitivo."
    },
    "horizonte": {
      "light": "Renacimiento radical y depuración liberadora: cae lo que no servía y se abre una etapa mucho más auténtica y liviana.",
      "shadow": "Estirar una despedida o evitar el cambio necesario solo duele más; aceptar la transformación abre la puerta al alivio."
    }
  },
  "14": {
    "nombre": "La Templanza",
    "tu_corazon": {
      "light": "Tu corazón busca paz, ternura serena y un amor sano donde puedas respirar sin drama ni montañas rusas.",
      "shadow": "Te cuesta sostener la calma: pasás de la ilusión desbordada a la impaciencia cuando las respuestas tardan."
    },
    "su_corazon": {
      "light": "Siente afecto genuino, calma a tu lado y ganas de construir entendimiento y sanación sin sobresaltos.",
      "shadow": "Está desregulado/a emocionalmente o intentando equilibrar demasiadas áreas de su vida a la vez."
    },
    "union": {
      "light": "Alquimia armónica, compatibilidad profunda y capacidad natural para sanar heridas juntos y complementarse.",
      "shadow": "Quieren cosas compatibles de fondo, pero los tiempos y formas de demostrar cariño todavía están desajustados."
    },
    "freno": {
      "light": "Frena la necesidad de cocción lenta: este amor se construye con paciencia y constancia diaria.",
      "shadow": "El obstáculo son los extremos emocionales, la impaciencia o reacciones impulsivas que rompen la armonía."
    },
    "oculto": {
      "light": "Siente que tu presencia le trae una paz distinta a cualquier otra y desea cuidar ese equilibrio.",
      "shadow": "Calla su agotamiento interno y teme no poder darte todo al ritmo que imagina que esperás."
    },
    "horizonte": {
      "light": "Reconciliación, armonía sostenida y amor sano: las piezas encajan con suavidad y construyen bienestar real.",
      "shadow": "Bajar la ansiedad y recuperar la proporción justa devuelve el cauce pacífico que el vínculo necesita."
    }
  },
  "15": {
    "nombre": "El Diablo",
    "tu_corazon": {
      "light": "Sentís una atracción magnética, deseo encendido y una intensidad difícil de ignorar.",
      "shadow": "Notás un apego obsesivo, celos o la sensación de quedar atrapado/a en una dinámica que te quita paz."
    },
    "su_corazon": {
      "light": "Siente deseo físico muy fuerte y fascinación intensa hacia vos; le resultás irresistiblemente magnético/a.",
      "shadow": "Operan el ego, los celos, la manipulación sutil o el deseo sin compromiso emocional limpio."
    },
    "union": {
      "light": "Química pasional arrolladora e imán físico intenso que despierta fuego apenas se acercan.",
      "shadow": "Lazo intenso pero codependiente: cuesta soltarse incluso cuando saben que ciertas actitudes lastiman."
    },
    "freno": {
      "light": "Frena que el deseo sea más fuerte que los acuerdos claros y los límites sanos.",
      "shadow": "El obstáculo son los celos, el control, las tentaciones externas o una dinámica tóxica que pide corte firme."
    },
    "oculto": {
      "light": "Piensa en vos con muchísima intensidad y deseo, incluso cuando intenta hacerse el/la indiferente.",
      "shadow": "Oculta miedo a perder tu atención o segundas intenciones que conviene mirar con los ojos bien abiertos."
    },
    "horizonte": {
      "light": "Pasión encendida y magnetismo alto, pero el vínculo solo se vuelve sano si ponen límites claros y conservan su libertad.",
      "shadow": "Liberación poderosa: se rompe una cadena emocional, cae la obsesión y recuperás tu poder propio y tu paz."
    }
  },
  "16": {
    "nombre": "La Torre",
    "tu_corazon": {
      "light": "Tu corazón ya no tolera mentiras ni medias verdades: preferís una sinceridad cruda hoy antes que una ilusión mañana.",
      "shadow": "Sentís temor a que todo se derrumbe de golpe y eso te hace callar cosas importantes para evitar una discusión."
    },
    "su_corazon": {
      "light": "Vive un sacudón interno o una revelación súbita que rompe sus viejas corazas respecto al amor.",
      "shadow": "Atraviesa crisis personal o reacciones bruscas por intentar sostener apariencias que ya se agrietaron."
    },
    "union": {
      "light": "Conexión eléctrica que rompe estructuras rígidas y los obliga a ser brutalmente honestos.",
      "shadow": "Hay tensiones acumuladas bajo la alfombra que amenazan con estallar si no se hablan a tiempo."
    },
    "freno": {
      "light": "Frena un evento imprevisto o una verdad que descoloca los planes que tenían armados.",
      "shadow": "El obstáculo es tapar grietas evidentes por miedo al conflicto: evitar la charla solo agranda la presión."
    },
    "oculto": {
      "light": "Está a punto de decir una verdad liberadora que venía conteniendo hace tiempo.",
      "shadow": "Guarda una crisis interna o un dato relevante que teme revelar porque sabe que cambiará el tablero."
    },
    "horizonte": {
      "light": "Verdad al descubierto y limpieza total: cae lo falso y, tras el sacudón, queda aire limpio para reconstruir en serio o liberarte.",
      "shadow": "Sacudida manejable si toman la iniciativa: tener la conversación honesta hoy evita rupturas bruscas mañana."
    }
  },
  "17": {
    "nombre": "La Estrella",
    "tu_corazon": {
      "light": "Tu corazón vuelve a creer en el amor limpio: irradiás esperanza, autenticidad y una sensibilidad sanadora.",
      "shadow": "Una desilusión pasada todavía te susurra desconfianza justo cuando algo bonito intenta acercarse."
    },
    "su_corazon": {
      "light": "Te ve como un faro de luz, inspiración y ternura genuina; siente admiración limpia e ilusiones sinceras con vos.",
      "shadow": "Arrastra cansancio emocional o pesimismo de historias anteriores y le cuesta creer que esta vez pueda salir bien."
    },
    "union": {
      "light": "Vínculo luminoso, sanador y transparente: juntos recuperan la fe, la ternura y un horizonte compartido hermoso.",
      "shadow": "Se quieren bien, pero alguno idealiza demasiado desde lejos sin bajar el afecto a presencia cotidiana."
    },
    "freno": {
      "light": "Frena la idealización o la distancia: el sueño es bello, ahora toca darle pasos terrenales.",
      "shadow": "El obstáculo es el desánimo, el miedo a volver a ilusionarse o la baja autoestima."
    },
    "oculto": {
      "light": "Siente que llegaste a su vida como un alivio y una señal de buena fortuna emocional.",
      "shadow": "No confiesa cuánto teme arruinar algo tan valioso por sus propias heridas viejas."
    },
    "horizonte": {
      "light": "Horizonte despejado, sanación y amor genuino: una etapa tierna, fiel y llena de luz se abre delante de ustedes.",
      "shadow": "La luz sigue presente aunque avance más despacio; soltar el cinismo y confiar en tu propio valor reactiva la magia."
    }
  },
  "18": {
    "nombre": "La Luna",
    "tu_corazon": {
      "light": "Sentís una atracción misteriosa y poética, con sueños e intuiciones muy intensas respecto a esta persona.",
      "shadow": "La incertidumbre te dispara películas mentales, sospechas y ansiedad cuando faltan señales concretas."
    },
    "su_corazon": {
      "light": "Vive emociones profundas, confusas y muy intensas hacia vos, todavía atravesando su propia niebla interna.",
      "shadow": "Muestra ambigüedad, contradicciones o cosas que no termina de aclarar, alimentando malentendidos."
    },
    "union": {
      "light": "Conexión magnética de mundo interior, sensibilidad artística y atracción bajo la piel.",
      "shadow": "Hay demasiadas suposiciones y poca conversación directa: ambos reaccionan a miedos que no verificaron."
    },
    "freno": {
      "light": "Frena no ver todavía el cuadro completo y avanzar en terreno poco iluminado.",
      "shadow": "El obstáculo son los malentendidos, celos imaginarios, terceros opinando o verdades a medias."
    },
    "oculto": {
      "light": "Sueña y piensa en vos en silencio, envuelto/a en una mezcla de atracción y miedo a exponerse.",
      "shadow": "Oculta dudas o un tema sin resolver que prefiere no mostrar hasta saber qué va a pasar."
    },
    "horizonte": {
      "light": "Tramo sensible que pide calma y verificar hechos antes de sacar conclusiones apresuradas: la verdad madura despacio.",
      "shadow": "Alivio revelador en Sombra: la niebla se disipa, caen los malentendidos y por fin ves con total claridad dónde estás parado/a."
    }
  },
  "19": {
    "nombre": "El Sol",
    "tu_corazon": {
      "light": "Tu corazón brilla con alegría, generosidad y ganas abiertas de compartir un amor luminoso sin escondites.",
      "shadow": "Deseás ser visto/a y celebrado/a, pero a veces el orgullo o la necesidad de validación nublan el disfrute simple."
    },
    "su_corazon": {
      "light": "Siente felicidad genuina, calidez y transparencia total con vos: a tu lado se siente vivo/a, optimista y seguro/a.",
      "shadow": "Te quiere de verdad, pero su ego o un momento de estrés pasajero le impiden expresarlo con toda su luz."
    },
    "union": {
      "light": "Alegría compartida, complicidad radiante, honestidad y excelente compatibilidad: una de las mejores cartas del amor.",
      "shadow": "Hay mucho cariño real, pero ambos buscan protagonismo o exigen perfección en vez de disfrutar lo bueno que ya tienen."
    },
    "freno": {
      "light": "Frena el exceso de exposición o esperar que cada día sea un pico de euforia sin pausas tranquilas.",
      "shadow": "El obstáculo es el orgullo, pequeños choques de ego o una demora pasajera que dispara impaciencia."
    },
    "oculto": {
      "light": "Se ilumina cada vez que aparece tu nombre y le encantaría mostrarse abiertamente a tu lado.",
      "shadow": "Oculta cierto temor a no estar a la altura de tu brillo o a perder admiración."
    },
    "horizonte": {
      "light": "Plenitud afectiva, claridad absoluta y felicidad compartida: las dudas se disuelven y el amor se vive a plena luz.",
      "shadow": "El desenlace sigue siendo positivo y cálido, solo llega tras bajar un punto el ego y conversar con sencillez."
    }
  },
  "20": {
    "nombre": "El Juicio",
    "tu_corazon": {
      "light": "Sentís un despertar emocional claro: estás listo/a para perdonar el pasado y elegir un amor a la altura de quien sos hoy.",
      "shadow": "Te pesa la culpa o el miedo a repetir errores viejos, juzgándote con demasiada dureza."
    },
    "su_corazon": {
      "light": "Está viviendo una toma de conciencia fuerte sobre vos: comprende tu valor y siente el llamado de dar un paso decisivo.",
      "shadow": "Duda por miedo a ser juzgado/a o posterga un pedido de disculpas o definición que sabe necesaria."
    },
    "union": {
      "light": "Los une un llamado profundo de renovación, segundas oportunidades maduras o una evolución decisiva del vínculo.",
      "shadow": "El pasado sigue sentado en la mesa: sin perdonar ni cerrar reproches viejos cuesta despegar."
    },
    "freno": {
      "light": "Frena la importancia de la decisión: responder a este llamado cambia el nivel de compromiso.",
      "shadow": "El obstáculo es guardar rencor, vivir mirando el retrovisor o no animarse a responder con honestidad."
    },
    "oculto": {
      "light": "Está evaluando buscarte, sincerarse o proponerte un nuevo comienzo más consciente.",
      "shadow": "Siente remordimiento por algo no dicho o hecho a tiempo y teme que ya sea tarde."
    },
    "horizonte": {
      "light": "Renovación decisiva, mensaje revelador o renacimiento del vínculo en un escalón más maduro y verdadero.",
      "shadow": "Si postergan la charla definitiva, la oportunidad se enfría; absolver el pasado y definir hoy abre la nueva etapa."
    }
  },
  "21": {
    "nombre": "El Mundo",
    "tu_corazon": {
      "light": "Tu corazón busca plenitud integral, madurez y un amor que sume mundo, proyectos y expansión compartida.",
      "shadow": "Sentís que falta un último paso para cerrar un ciclo anterior antes de poder entregarte completo/a."
    },
    "su_corazon": {
      "light": "Te percibe como alguien completo/a y valioso/a con quien puede proyectar una historia plena y de largo alcance.",
      "shadow": "Siente que todavía tiene un cabo suelto personal o una distancia geográfica/vital por resolver antes de cerrar etapa."
    },
    "union": {
      "light": "Plenitud, armonía y sensación de destino cumplido: juntos se potencian y expanden horizontes.",
      "shadow": "Hay gran afinidad, pero una distancia física o un asunto sin terminar impide disfrutar el cierre completo."
    },
    "freno": {
      "light": "Frena la distancia, los tiempos o coordinar dos mundos grandes que buscan integrarse bien.",
      "shadow": "El obstáculo es dejar ciclos anteriores abiertos al 90 % por miedo a dar el paso final."
    },
    "oculto": {
      "light": "Siente que con vos encajan piezas que nunca habían encajado antes y sueña en grande.",
      "shadow": "No dice cuánto vértigo le produce cerrar definitivamente su etapa anterior para apostar todo acá."
    },
    "horizonte": {
      "light": "Culminación amorosa luminosa, unión plena y apertura de un ciclo superior —incluso viajes, convivencia o gran proyecto juntos.",
      "shadow": "Están a un paso de consolidar algo hermoso: atar el último cabo pendiente desbloquea la plenitud completa."
    }
  }
};
  var PALOS_AMOR = {
  "Fuego": {
    "tu_corazon": {
      "light": "Tu corazón vibra en Bastos: pasión encendida, iniciativa y deseo vivo de avanzar sin tibieza.",
      "shadow": "El fuego contenido se vuelve impaciencia o frustración por sentir que el otro no responde al mismo ritmo."
    },
    "su_corazon": {
      "light": "Siente atracción física intensa, entusiasmo y ganas de acercarse con energía directa.",
      "shadow": "Muestra impulsividad, orgullo rápido o entusiasmo que se prende fuerte pero le cuesta sostener constancia."
    },
    "union": {
      "light": "Los une la química ardiente, el deseo físico y la adrenalina de planes y desafíos compartidos.",
      "shadow": "Hay mucha chispa, pero si no regulan el carácter, la pasión deriva fácil en discusiones acaloradas."
    },
    "freno": {
      "light": "Frena la prisa o la competencia de agendas y energías muy intensas.",
      "shadow": "El obstáculo es el impulso reactivo, el desgaste por peleas evitables o quemar etapas antes de tiempo."
    },
    "oculto": {
      "light": "Guarda un deseo más encendido y valiente hacia vos del que muestra en público.",
      "shadow": "Oculta enojo contenido o miedo a dar el primer paso y ser rechazado/a."
    },
    "horizonte": {
      "light": "Movimiento rápido, pasión reavivada y una iniciativa concreta que enciende la etapa siguiente.",
      "shadow": "Si bajan un cambio la impulsividad y hablan con calma, el fuego vuelve a construir en vez de desgastar."
    }
  },
  "Agua": {
    "tu_corazon": {
      "light": "Tu corazón late en clave de Copas: ternura genuina, romanticismo profundo y deseo sincero de entrega emocional.",
      "shadow": "La sensibilidad está a flor de piel: nostalgia, apego o temor a no ser querido/a con la misma intensidad."
    },
    "su_corazon": {
      "light": "Hay sentimientos reales, afecto cálido y apertura emocional sincera hacia vos.",
      "shadow": "Guarda emociones mezcladas, susceptibilidad o nostalgias viejas que hoy le impiden abrirse sin reservas."
    },
    "union": {
      "light": "Los une el cariño auténtico, la empatía y un refugio afectivo donde ambos se sienten comprendidos.",
      "shadow": "Se quieren, pero las heridas sensibles no habladas generan silencios y distancia por orgullo dolido."
    },
    "freno": {
      "light": "Frena idealizar el romance sin bajar los pies a acuerdos cotidianos concretos.",
      "shadow": "El obstáculo es la susceptibilidad, el apego al pasado o esperar gestos románticos sin expresar qué necesitás."
    },
    "oculto": {
      "light": "Siente más ternura y añoranza por vos de la que se anima a poner en un mensaje.",
      "shadow": "Calla una tristeza o inseguridad afectiva que teme mostrar por miedo a parecer frágil."
    },
    "horizonte": {
      "light": "Acercamiento tierno, reconciliación emocional y un clima romántico más hondo y recíproco.",
      "shadow": "Nombrar lo que sentís sin dramatismo y poner límites sanos despeja la marea y ordena el corazón."
    }
  },
  "Aire": {
    "tu_corazon": {
      "light": "Buscás claridad mental, conversaciones honestas y entender con lucidez dónde estás parado/a.",
      "shadow": "Tu mente da demasiadas vueltas: analizás cada señal o silencio hasta agotarte emocionalmente."
    },
    "su_corazon": {
      "light": "Piensa mucho en vos, valora tu inteligencia y busca comunicarse con sinceridad directa.",
      "shadow": "Se refugia en la frialdad racional, la duda mental o palabras cortantes para protegerse de sentir demasiado."
    },
    "union": {
      "light": "Los une la complicidad intelectual, las charlas interminables y la capacidad de decirse la verdad sin rodeos.",
      "shadow": "Hay más análisis y debate que piel y ternura; las palabras a veces lastiman o enfrían el encuentro."
    },
    "freno": {
      "light": "Frena intelectualizar los sentimientos y pedir certezas lógicas a algo que se descubre viviendo.",
      "shadow": "El obstáculo son los malentendidos, palabras hirientes, silencios fríos o la ansiedad mental."
    },
    "oculto": {
      "light": "Tiene una conversación sincera dando vueltas en su cabeza que quiere tener pronto con vos.",
      "shadow": "Oculta dudas mentales o el miedo a decir una verdad directa por temor a cómo reaccionarás."
    },
    "horizonte": {
      "light": "Conversación aclaradora que disipa dudas, ordena acuerdos y trae alivio mental inmediato.",
      "shadow": "Bajar el ruido mental y elegir una charla serena y honesta cambia por completo el desenlace."
    }
  },
  "Tierra": {
    "tu_corazon": {
      "light": "Buscás un amor confiable, presente en lo cotidiano y demostrado con hechos concretos, no solo promesas.",
      "shadow": "El miedo a salir lastimado/a o la rutina pesada te hacen poner demasiadas condiciones defensivas."
    },
    "su_corazon": {
      "light": "Ofrece constancia, lealtad práctica y ganas reales de construir estabilidad paso a paso.",
      "shadow": "Está absorbido/a por trabajo, preocupaciones materiales o terquedad, dejando el romance en segundo plano."
    },
    "union": {
      "light": "Los une la confianza cotidiana, el apoyo mutuo en lo práctico y el potencial de construir una vida sólida juntos.",
      "shadow": "La rutina y las obligaciones están tapando la chispa afectiva si no reservan tiempo de calidad."
    },
    "freno": {
      "light": "Frena el ritmo pausado y prudente: las cosas sólidas llevan tiempo de construcción.",
      "shadow": "El obstáculo es la rutina fría, el estrés económico/laboral o la terquedad para ceder."
    },
    "oculto": {
      "light": "Te valora como alguien serio/a con quien vale la pena proyectar estabilidad real.",
      "shadow": "No confiesa cuánto lo/la estresan sus asuntos materiales y teme no poder dedicarte el tiempo que merecés."
    },
    "horizonte": {
      "light": "Estabilidad concreta, compromiso demostrable en hechos y construcción duradera paso a paso.",
      "shadow": "Sacar el vínculo del piloto automático con pequeños gestos reales vuelve a hacerlo florecer."
    }
  }
};

  var DEFAULT_CHECKOUT = {
    enabled: true,
    eyebrow: "✦ Lectura Privada del Corazón • Concilio del Velo Astral",
    title: "¿Querés una respuesta personalizada sobre esta persona y tu historia?",
    description:
      "Podés descargar gratis tu Dossier del Amor en PDF ahora mismo. Y cuando necesites bajar estas 6 cartas a tu situación exacta (mensajes, tiempos, señales de regreso o compatibilidad profunda), el Concilio prepara tu informe privado a medida.",
    primaryLabel: "Descargar / Imprimir Dossier del Amor Gratis",
    secondaryLabel: "",
    secondaryUrl: ""
  };

  function resolveElement(card) {
    if (!card) return "Agua";
    if (window.CruzCeltaOracleEngine && typeof window.CruzCeltaOracleEngine.resolveElement === "function") {
      return window.CruzCeltaOracleEngine.resolveElement(card);
    }
    if (card.rootElement && ["Fuego", "Agua", "Aire", "Tierra"].indexOf(card.rootElement) !== -1) {
      return card.rootElement;
    }
    var suit = String(card.suit || card.suitName || "").toLowerCase();
    for (var sk in SUIT_ELEMENTS) {
      if (suit.indexOf(sk) !== -1) return SUIT_ELEMENTS[sk];
    }
    var raw = String((card.correspondences && card.correspondences.element) || "").toLowerCase();
    if (raw.indexOf("fuego") !== -1) return "Fuego";
    if (raw.indexOf("agua") !== -1) return "Agua";
    if (raw.indexOf("tierra") !== -1) return "Tierra";
    if (raw.indexOf("aire") !== -1) return "Aire";
    return MAJOR_ELEMENTS[Number(card.id)] || "Agua";
  }

  function isMajorCard(card) {
    if (!card) return true;
    if (card.type === "minor" || card.arcanaType === "minor" || card.suit) return false;
    var n = Number(card.id);
    return !isNaN(n) && n >= 0 && n <= 21;
  }

  function getCardNumericValue(card) {
    if (!card) return 1;
    if (isMajorCard(card)) {
      var maj = Number(card.id);
      return isNaN(maj) ? 0 : maj;
    }
    var rawNum = Number(card.number || card.rank || 0);
    if (rawNum >= 1 && rawNum <= 14) return rawNum;
    var idStr = String(card.id || "").toLowerCase();
    var nameStr = String(card.name || "").toLowerCase();
    if (/(_1$|_as$|_ace$)/.test(idStr) || /^as\b/.test(nameStr)) return 1;
    if (/(sota|paje|page)/.test(idStr) || /(sota|paje)/.test(nameStr)) return 11;
    if (/(caballero|knight)/.test(idStr) || /caballero/.test(nameStr)) return 12;
    if (/(reina|queen)/.test(idStr) || /reina/.test(nameStr)) return 13;
    if (/(rey|king)/.test(idStr) || /\brey\b/.test(nameStr)) return 14;
    var m = idStr.match(/(\d+)/);
    return m ? Math.max(1, Math.min(14, Number(m[1]))) : 5;
  }

  function firstSentence(text, maxLen) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    var limit = maxLen || 225;
    if (clean.length <= limit) return clean;
    var cut = clean.slice(0, limit);
    var dot = cut.lastIndexOf(".");
    if (dot > 78) return cut.slice(0, dot + 1);
    return cut.replace(/\s+\S*$/, "") + "...";
  }

  function buildLovePositionalReading(card, pos, situationMeta) {
    var isRev = Boolean(card && card.isReversed);
    var loveDom = (card && card.domains && card.domains.love) ? firstSentence(card.domains.love, 190) : "";

    if (isMajorCard(card)) {
      var rec = ARCANOS_AMOR[String(Number(card.id))];
      if (rec && rec[pos.key]) {
        var txt = isRev ? rec[pos.key].shadow : rec[pos.key].light;
        if (txt) {
          if (pos.key === "horizonte" && situationMeta && situationMeta.id === "ex") {
            return txt + " (En clave de vínculo del pasado: observá si hay cambio real de hechos y no solo nostalgia.)";
          }
          if (pos.key === "su_corazon" && situationMeta && situationMeta.id === "soltero") {
            return "Sobre la energía afectiva que viene hacia vos: " + txt;
          }
          return txt;
        }
      }
    }

    var ext = (typeof window !== "undefined" && window.DATOS_TAROT_AMOR_EXT) || null;
    var el = resolveElement(card);
    var suitPack = PALOS_AMOR[el] && PALOS_AMOR[el][pos.key];
    var suitLens = suitPack ? (isRev ? suitPack.shadow : suitPack.light) : "";
    var rankHint = (ext && ext.rangosAmor && ext.rangosAmor[String(getCardNumericValue(card))]) || "";
    var core = loveDom || firstSentence(card.meaning || card.counsel || "", 200);
    if (suitLens) {
      return suitLens + (rankHint ? (" " + rankHint) : "") + (core ? (" " + core) : "");
    }
    return core || card.subtitle || "Un arquetipo decisivo ilumina esta dimensión del vínculo.";
  }

  function describeSoulChemistry(elA, elB, c1, c2) {
    var pair = [elA, elB].sort().join("-");
    var info = null;
    if (elA === elB) {
      var sameMap = {
        Fuego: { title: "Llamas Gemelas (Fuego × Fuego)", text: "Atracción magnética, pasión inmediata y mucho carácter: disfrutan de una chispa arrolladora cuando evitan competir por orgullo." },
        Agua: { title: "Espejo de Almas (Agua × Agua)", text: "Empatía profundísima e intuición compartida: se entienden sin hablar, pero conviene poner palabras claras para no absorber silencios." },
        Aire: { title: "Complicidad Mental (Aire × Aire)", text: "Conversaciones brillantes, humor y libertad: el vínculo florece cuando bajan las ideas al cuerpo y a gestos cálidos." },
        Tierra: { title: "Alianza Sólida (Tierra × Tierra)", text: "Lealtad práctica, seguridad y proyecto duradero: cuidando la chispa y saliendo de la rutina construyen sobre roca." }
      };
      info = sameMap[elA] || sameMap.Agua;
    } else if (pair === "Aire-Fuego") {
      info = { title: "Chispa y Movimiento (Fuego × Aire)", text: "Química rápida, fascinación mental y entusiasmo mutuo: el aire aviva el fuego y mantiene viva la aventura." };
    } else if (pair === "Agua-Tierra") {
      info = { title: "Jardín Fértil (Agua × Tierra)", text: "Una de las combinaciones más estables del tarot: la ternura emocional encuentra contención real y hechos concretos." };
    } else if (pair === "Agua-Fuego") {
      info = { title: "Vapor Pasional (Fuego × Agua)", text: "Atracción intensísima y contraste emocional: pasión y sensibilidad chocan o se funden según cuánta templanza pongan." };
    } else if (pair === "Aire-Tierra") {
      info = { title: "Puente entre Idea y Hecho (Aire × Tierra)", text: "Uno busca libertad mental y el otro certeza tangible: se complementan muy bien cuando acuerdan ritmos transparentes." };
    } else if (pair === "Fuego-Tierra") {
      info = { title: "Pasión y Raíz (Fuego × Tierra)", text: "Empuje contra prudencia: el fuego despierta a la tierra y la tierra le da forma duradera al deseo." };
    } else {
      info = { title: "Brisa sobre el Mar (Aire × Agua)", text: "Diálogo delicado entre cabeza y corazón: traducir sentimientos en palabras amables es la llave maestra de este vínculo." };
    }

    var mirrorNote = (!c1.isReversed && !c2.isReversed)
      ? "Ambos corazones operan en Luz: hay disponibilidad genuina para encontrarse."
      : (c1.isReversed && c2.isReversed)
        ? "Ambos corazones muestran defensas en Sombra: el orgullo o el miedo a salir herido está frenando a los dos al mismo tiempo."
        : "Hay asimetría de ritmo entre Luz y Sombra: uno está más abierto mientras el otro todavía protege sus murallas.";

    return {
      title: info.title,
      tag: elA + " ↔ " + elB,
      text: info.text + " " + mirrorNote
    };
  }

  function cardLoveScore(card) {
    if (!card) return 0;
    var isRev = Boolean(card.isReversed);
    if (isMajorCard(card) && typeof window !== "undefined" && window.DATOS_SINO) {
      var rec = window.DATOS_SINO[String(Number(card.id))];
      if (rec) {
        var face = isRev ? rec.lunar : rec.solar;
        if (face && typeof face.weight === "number") return face.weight;
      }
    }
    return isRev ? -1 : 1;
  }

  function clampPct(n) {
    return Math.round(Math.max(20, Math.min(96, n)));
  }

  function buildLoveMetrics(items) {
    var c1 = items[0], c2 = items[1], c3 = items[2], c4 = items[3], c5 = items[4], c6 = items[5];

    var s1 = cardLoveScore(c1.card);
    var s2 = cardLoveScore(c2.card);
    var s3 = cardLoveScore(c3.card);
    var s4 = cardLoveScore(c4.card);
    var s5 = cardLoveScore(c5.card);
    var s6 = cardLoveScore(c6.card);

    var elBonus = (c1.element === c2.element || (c1.element === "Agua" && c2.element === "Tierra") || (c1.element === "Fuego" && c2.element === "Aire")) ? 8 : 0;

    var chemistry = clampPct(58 + (s3 * 12) + ((s1 + s2) * 5) + elBonus + (c3.element === "Fuego" || c3.element === "Agua" ? 6 : 0));
    var reciprocity = clampPct(56 + (s2 * 11) + (s1 * 7) - (c4.isReversed ? 12 : 4) + (s5 * 4));
    var projection = clampPct(56 + (s6 * 15) + (s3 * 6) - (c4.isReversed ? 8 : 2) + (s4 < 0 ? -5 : 2));
    var overall = clampPct((chemistry * 0.32) + (reciprocity * 0.34) + (projection * 0.34));

    var tier = overall >= 76
      ? { code: "ALTA", label: "Sintonía Alta (" + overall + "%)", headline: "Corriente Recíproca y Horizonte Luminoso" }
      : overall >= 58
        ? { code: "MEDIA_ALTA", label: "Sintonía en Construcción (" + overall + "%)", headline: "Conexión Real que Pide Claridad" }
        : overall >= 44
          ? { code: "TENSA", label: "Vínculo en Prueba (" + overall + "%)", headline: "Atracción con Fricciones por Ordenar" }
          : { code: "ALERTA", label: "Umbral de Verdad (" + overall + "%)", headline: "Priorizá tu Paz y Límites Claros" };

    return {
      overall: overall,
      chemistry: chemistry,
      reciprocity: reciprocity,
      projection: projection,
      tier: tier
    };
  }

  function buildLoveGuide(items, otherName) {
    var c1 = items[0].card, c4 = items[3].card, c6 = items[5].card;
    var act6 = c6.theAlchemy || c6.actionOracle || {};
    var act1 = c1.theAlchemy || c1.actionOracle || {};
    var targetTxt = otherName ? (" con " + otherName) : " en este vínculo";

    return {
      step1Title: "1. Qué reconocer en vos (" + c1.name + ")",
      step1Text: firstSentence((c1.domains && c1.domains.love) || c1.counsel || c1.meaning, 180),
      step2Title: "2. Qué no forzar ni repetir (" + c4.name + ")",
      step2Text: firstSentence((c4.theAlchemy && c4.theAlchemy.prohibition) || c4.theIllusion || c4.lightAndShadow || c4.counsel, 180),
      step3Title: "3. Tu próximo paso sano" + targetTxt + " (" + c6.name + ")",
      step3Text: firstSentence(act6.command || (c6.domains && c6.domains.love) || c6.counsel || c6.meaning, 195),
      secretWhisper: firstSentence(items[4].readingText, 210),
      talismanPhrase: act6.talismanPhrase || act1.talismanPhrase || c6.counsel || "Elijo vínculos donde el amor es claro, recíproco y sereno.",
      psychomagicAct: act6.psychomagicAct ||
        ("Escribí en un papel una frase honesta sobre lo que merecés sentir bajo " + c6.name + " y debajo el miedo de " + c4.name + " que decidís soltar hoy; guardá tu intención en un lugar visible durante 7 días.")
    };
  }

  function safeReadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function checkCompulsion(question, situationId, otherName) {
    var list = safeReadJson(HISTORY_KEY, []);
    if (!Array.isArray(list) || !list.length) return { triggered: false };
    var now = Date.now();
    var recent = list.filter(function (item) { return now - (item.timestamp || 0) < 15 * 60 * 1000; });
    if (!recent.length) return { triggered: false };

    var nameNorm = String(otherName || "").trim().toLowerCase();
    var qNorm = String(question || "").trim().toLowerCase();
    var same = recent.some(function (r) {
      return (nameNorm && r.otherName && r.otherName.toLowerCase() === nameNorm) ||
        (qNorm && r.question && r.question.toLowerCase() === qNorm) ||
        r.situation === situationId;
    });
    if (recent.length >= 2 || same) {
      return {
        triggered: true,
        message: "El corazón busca certezas rápidas cuando duele la espera, pero preguntar varias veces seguidas por la misma persona solo nubla el mensaje. Respirá hondo y dejá decantar la lectura anterior antes de volver a barajar."
      };
    }
    return { triggered: false };
  }

  function recordHistory(synthesis) {
    var list = safeReadJson(HISTORY_KEY, []);
    if (!Array.isArray(list)) list = [];
    list.unshift({
      timestamp: synthesis.timestamp,
      situation: synthesis.situation,
      otherName: synthesis.otherName,
      question: synthesis.question,
      horizon: synthesis.items[5] ? synthesis.items[5].card.name : ""
    });
    safeWriteJson(HISTORY_KEY, list.slice(0, MAX_HISTORY));
  }

  function recordInDiary(synthesis) {
    try {
      var payload = {
        type: "tarot_amor",
        timestamp: synthesis.timestamp,
        cards: synthesis.items.map(function (it) {
          return {
            id: String(it.card.id),
            name: it.card.name,
            numeral: it.card.numeral || "",
            subtitle: it.card.subtitle || "",
            isReversed: Boolean(it.isReversed),
            element: it.element,
            positionLabel: it.position.numeral + ". " + it.position.label
          };
        }),
        question: synthesis.question || "",
        situation: synthesis.situation || "interes",
        otherName: synthesis.otherName || "",
        domain: "love",
        domainLabel: "Tarot del Amor • " + (synthesis.situationMeta ? synthesis.situationMeta.shortLabel : ""),
        arcTitle: synthesis.verdict.arcTitle,
        arcBadge: synthesis.verdict.arcBadge,
        summary: synthesis.verdict.narrativeSynthesis,
        closingAdvice: synthesis.guide.talismanPhrase,
        verdictLabel: "Tarot del Amor • " + synthesis.metrics.tier.label
      };
      if (typeof window !== "undefined" && window.GrimorioPersonal && typeof window.GrimorioPersonal.recordReading === "function") {
        return window.GrimorioPersonal.recordReading(payload);
      }
      var data = safeReadJson(DIARY_KEY, { entries: [] });
      var entries = Array.isArray(data.entries) ? data.entries : [];
      var entry = Object.assign({ id: "lectura_" + synthesis.timestamp + "_" + Math.floor(Math.random() * 10000), note: "" }, payload);
      safeWriteJson(DIARY_KEY, { entries: [entry].concat(entries).slice(0, MAX_DIARY) });
      return entry;
    } catch (e) {
      return null;
    }
  }

  function buildLoveSynthesis(cards, options) {
    if (!Array.isArray(cards) || cards.length < 6) return null;
    var opts = options || {};
    var sitId = opts.situation || "interes";
    var situationMeta = SITUATIONS.find(function (s) { return s.id === sitId; }) || SITUATIONS[0];
    var otherName = String(opts.otherName || "").trim().slice(0, 32);
    var question = String(opts.question || "").trim();

    var items = POSITIONS.map(function (pos, idx) {
      var card = cards[idx];
      var el = resolveElement(card);
      var isRev = Boolean(card && card.isReversed);
      var customLabel = pos.label;
      if (idx === 1) {
        customLabel = otherName ? ("Corazón de " + otherName) : situationMeta.otherTitle;
      }
      return {
        index: idx,
        position: Object.assign({}, pos, { displayLabel: customLabel }),
        card: card,
        isReversed: isRev,
        isMajor: isMajorCard(card),
        element: el,
        elementColor: ELEMENT_COLORS[el] || "#f472b6",
        readingText: buildLovePositionalReading(card, pos, situationMeta)
      };
    });

    var metrics = buildLoveMetrics(items);
    var chemistry = describeSoulChemistry(items[0].element, items[1].element, items[0], items[1]);
    var guide = buildLoveGuide(items, otherName);
    var lightsCount = items.filter(function (it) { return !it.isReversed; }).length;
    var horizonCard = items[5].card;

    var whoTxt = otherName ? (" con " + otherName) : "";
    var arcTitle = metrics.tier.headline + " (" + horizonCard.name + ")";
    var arcBadge = metrics.tier.label + " • " + lightsCount + "/6 en Luz";

    var narrativeSynthesis =
      "En tu lectura de " + situationMeta.label + whoTxt + ", tu corazón vibra con " + items[0].card.name +
      " frente a " + items[1].card.name + " del otro lado. El imán real que los conecta es " + items[2].card.name +
      ", mientras que el principal roce a cuidar aparece en " + items[3].card.name +
      ". Bajo la superficie late " + items[4].card.name + " y todo el espejo converge hacia " + horizonCard.name +
      (items[5].isReversed ? " en Sombra (una señal valiosa para elegir con lucidez y límites sanos)." : " en Luz.");

    var extA = (typeof window !== "undefined" && window.DATOS_TAROT_AMOR_EXT) || null;

    var unspokenLetter = (function buildUnspokenLetter() {
      if (!extA) return null;
      var c5 = items[4];
      var text = "";
      if (c5.isMajor && extA.cartasNoEnviadas && extA.cartasNoEnviadas[String(Number(c5.card.id))]) {
        var r5 = extA.cartasNoEnviadas[String(Number(c5.card.id))];
        text = c5.isReversed ? r5.shadow : r5.light;
      } else if (extA.cartasNoEnviadasPalos && extA.cartasNoEnviadasPalos[c5.element]) {
        var rp = extA.cartasNoEnviadasPalos[c5.element];
        text = c5.isReversed ? rp.shadow : rp.light;
      }
      if (!text) return null;
      var headerLabel = sitId === "soltero"
        ? "Susurro del Próximo Amor (Carta V • " + c5.card.name + ")"
        : otherName
          ? ("La Carta que " + otherName + " No Se Animó a Mandar (V • " + c5.card.name + ")")
          : ("La Carta No Enviada • Susurro del Inconsciente (V • " + c5.card.name + ")");
      return {
        label: headerLabel,
        cardName: c5.card.name,
        isReversed: c5.isReversed,
        text: text
      };
    })();

    var elCounts = { Fuego: 0, Agua: 0, Aire: 0, Tierra: 0 };
    items.forEach(function (it) { if (elCounts[it.element] !== undefined) elCounts[it.element] += 1; });

    var masterPattern = (function detectLoveMasterPattern() {
      if (!extA || !extA.patronesVinculo) return null;
      var p = extA.patronesVinculo;
      var majorsN = items.filter(function (it) { return it.isMajor; }).length;
      var shadowsN = items.filter(function (it) { return it.isReversed; }).length;
      var courtsN = items.filter(function (it) {
        if (it.isMajor) return false;
        var v = getCardNumericValue(it.card);
        return v >= 11 && v <= 14;
      }).length;
      var acesN = items.filter(function (it) { return !it.isMajor && getCardNumericValue(it.card) === 1; }).length;

      if (majorsN >= 3 && p.lazoKarmico) return p.lazoKarmico;
      if (acesN >= 2 && p.dobleSemilla) return p.dobleSemilla;
      if (courtsN >= 2 && p.entornoYPersonas) return p.entornoYPersonas;
      if (lightsCount >= 5 && p.espejoAbierto) return p.espejoAbierto;
      if (shadowsN >= 4 && p.corazasActivas) return p.corazasActivas;
      if (elCounts.Agua >= 3 && p.lluviaDeCopas) return p.lluviaDeCopas;
      if (elCounts.Fuego >= 3 && p.fuegoPasional) return p.fuegoPasional;
      if (elCounts.Aire >= 3 && p.tormentaMental) return p.tormentaMental;
      if (elCounts.Tierra >= 3 && p.amorEnHechos) return p.amorEnHechos;
      return p.alquimiaEquilibrio || null;
    })();

    var loveLanguage = (function resolveLoveLanguage() {
      if (!extA || !extA.lenguajesAmor) return null;
      var domEl = items[2].element;
      var bestCount = -1;
      ["Agua", "Fuego", "Aire", "Tierra"].forEach(function (elKey) {
        if (elCounts[elKey] > bestCount) {
          bestCount = elCounts[elKey];
          domEl = elKey;
        }
      });
      var lang = extA.lenguajesAmor[domEl];
      return lang ? Object.assign({ element: domEl }, lang) : null;
    })();

    var situationSignal = (function resolveSituationSignal() {
      if (!extA || !extA.senalesSituacion || !extA.senalesSituacion[sitId]) return null;
      var pack = extA.senalesSituacion[sitId];
      var isShadowH = Boolean(items[5].isReversed || metrics.overall < 52);
      return isShadowH ? pack.shadow : pack.light;
    })();

    var synthesis = {
      timestamp: Date.now(),
      situation: sitId,
      situationMeta: situationMeta,
      otherName: otherName,
      question: question,
      items: items,
      metrics: metrics,
      chemistry: chemistry,
      unspokenLetter: unspokenLetter,
      masterPattern: masterPattern,
      loveLanguage: loveLanguage,
      situationSignal: situationSignal,
      guide: guide,
      lightsCount: lightsCount,
      verdict: {
        arcTitle: arcTitle,
        arcBadge: arcBadge,
        narrativeSynthesis: narrativeSynthesis,
        timing: (horizonCard.correspondences && horizonCard.correspondences.tarotTiming) ||
          "Señales visibles y evolución afectiva en las próximas 2 a 8 semanas."
      }
    };

    if (opts.record) {
      recordHistory(synthesis);
      recordInDiary(synthesis);
    }

    return synthesis;
  }

  function getCheckoutConfig() {
    var custom = (typeof window !== "undefined" && window.VELO_CHECKOUT_CONFIG) ? window.VELO_CHECKOUT_CONFIG : {};
    return Object.assign({}, DEFAULT_CHECKOUT, custom);
  }

  window.TarotAmorOracleEngine = {
    POSITIONS: POSITIONS,
    SITUATIONS: SITUATIONS,
    ELEMENT_COLORS: ELEMENT_COLORS,
    resolveElement: resolveElement,
    checkCompulsion: checkCompulsion,
    buildLoveSynthesis: buildLoveSynthesis,
    getCheckoutConfig: getCheckoutConfig
  };
})();
