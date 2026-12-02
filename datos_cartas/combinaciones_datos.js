// ============================================================================
// ARCHIVO: datos_cartas/combinaciones_datos.js (v1.0 • i18n-Ready • Español Neutro)
// Base de Datos y Motor Relacional de las 231 Combinaciones de Arcanos Mayores
// - Indexado estrictamente por IDs numéricos ("0".."21" y pares "a_b" con a < b)
// - 100% Español Neutro Internacional (tú) pensado para España, México y LatAm
// - Arquitectura Multi-Idioma lista (window.VELO_COMBOS_I18N[lang]) para escalar
//   a en, pt, fr, it sin modificar lógica ni plantillas HTML
// - Compatible con navegador (file:/// y producción) y Node.js (vm en build_prod.mjs)
// ============================================================================

(function initVeloCombinacionesDatos() {
  var root = typeof window !== "undefined" ? window : globalThis;

  var LOCALE_CONFIG = {
    es: {
      code: "es",
      htmlLang: "es",
      ogLocale: "es_ES",
      basePrefix: "",
      combosDir: "combinaciones",
      cardsDir: "cartas",
      hubFile: "combinaciones.html",
      joiner: "-y-",
      siteName: "Oráculo del Velo Astral"
    }
    // Futuros idiomas (solo agregar el diccionario correspondiente en VELO_COMBOS_I18N):
    // en: { code: "en", htmlLang: "en", ogLocale: "en_US", basePrefix: "en/", combosDir: "combinations", cardsDir: "cards", hubFile: "combinations.html", joiner: "-and-", siteName: "Oracle of the Astral Veil" },
    // pt: { code: "pt", htmlLang: "pt", ogLocale: "pt_BR", basePrefix: "pt/", combosDir: "combinacoes", cardsDir: "cartas", hubFile: "combinacoes.html", joiner: "-e-", siteName: "Oráculo do Véu Astral" }
  };

  var ELEMENT_KEYS = {
    fire: { es: "Fuego", icon: "🔥", css: "el-fire" },
    water: { es: "Agua", icon: "💧", css: "el-water" },
    air: { es: "Aire", icon: "🌬", css: "el-air" },
    earth: { es: "Tierra", icon: "🌿", css: "el-earth" }
  };

  // ==========================================================================
  // 1. DICCIONARIO DE INTERFAZ Y TEXTOS EDITORIALES (ESPAÑOL NEUTRO)
  // ==========================================================================
  var ES_LOCALE = {
    ui: {
      siteBrand: "Oráculo del Velo Astral",
      navAltar: "Altar Interactivo",
      navHub: "231 Combinaciones",
      navLove: "Tarot del Amor",
      navCross: "Tirada en Cruz",
      navCelta: "Cruz Celta",
      navYesNo: "Sí o No",
      navAbout: "Sobre Nosotros",
      navPrivacy: "Privacidad",
      ctaAltarBtn: "✦ Abrir Altar Interactivo",
      breadcrumbHome: "Inicio",
      breadcrumbHub: "Combinaciones de Tarot",
      eyebrowCombo: "Enciclopedia de Combinaciones · Arcanos Mayores",
      titleJoiner: "y",
      titleSuffix: "en el Tarot: Significado en Amor, Trabajo y Sí o No",
      flipToShadow: "☽ Girar a Sombra",
      flipToLight: "☉ Volver a Luz",
      stateLight: "☉ En Luz (Al Derecho)",
      stateShadow: "☽ En Sombra (Invertida)",
      polarityTitle: "Lectura Interactiva en Luz y Sombra",
      polarityHint: "Gira cualquiera de las dos cartas arriba para ver cómo cambia el mensaje de la combinación en tiempo real.",
      polarityBadgeLL: "☉ Luz + ☉ Luz · Flujo Armónico",
      polarityBadgeSL: "☽ Sombra + ☉ Luz · Desbloqueo del Origen",
      polarityBadgeLS: "☉ Luz + ☽ Sombra · Freno en el Desenlace",
      polarityBadgeSS: "☽ Sombra + ☽ Sombra · Alerta de Transformación Interna",
      secDynamic: "La Dinámica del Par",
      secLove: "En el Amor y Vínculos",
      secWork: "En el Trabajo, Dinero y Decisiones",
      secYesNo: "Respuesta en Tarot Sí o No",
      secAdvice: "Consejo Práctico y Pregunta Espejo",
      secFaq: "Preguntas Frecuentes sobre esta Combinación",
      secRelated: "Otras Combinaciones Relacionadas",
      secReadIndividual: "Estudiar cada Arcano por separado",
      readCardBtn: "Ver Códice de",
      copyBtn: "Copiar Resumen",
      copiedBtn: "✓ Resumen Copiado",
      printBtn: "Imprimir / PDF",
      ctaBoxEyebrow: "✦ ¿Te salieron estas cartas en una lectura?",
      ctaBoxTitle: "Profundiza tu consulta ahora en el Altar 2.5D",
      ctaBoxDesc: "Explora el trasfondo completo con nuestras tiradas gratuitas, 100 % privadas y sin registro.",
      ctaLove: "♥ Tarot del Amor (6 Cartas)",
      ctaCross: "✚ Tirada en Cruz (5 Cartas)",
      ctaCelta: "✦ Cruz Celta (10 Cartas)",
      ctaYesNo: "♎ Balanza Sí o No",
      ctaPhysical: "🃏 Cargar Mazo Físico",
      hubEyebrow: "Enciclopedia Completa · 231 Cruces Únicos",
      hubTitle: "Combinaciones de los 22 Arcanos Mayores",
      hubSubtitle: "Selecciona dos cartas para descubrir al instante su alquimia elemental, significado en el amor, trabajo, polaridad invertida y veredicto Sí o No.",
      hubCard1Label: "Primera Carta",
      hubCard2Label: "Segunda Carta",
      hubGoBtn: "Explorar Combinación ›",
      hubSwapBtn: "⇄ Intercambiar",
      hubSearchPlaceholder: "Buscar combinación (ej.: La Muerte y El Sol, Los Amantes, La Torre...)",
      hubFilterAll: "Todas (231)",
      hubFilterCurated: "✦ Más Consultadas",
      hubFeaturedTitle: "Combinaciones Más Buscadas",
      hubAllTitle: "Índice Completo de las 231 Combinaciones",
      hubSameCardWarn: "Elige dos arcanos diferentes para ver su combinación."
    },

    // ========================================================================
    // 2. PERFILES RELACIONALES DE LOS 22 ARCANOS MAYORES (IDs "0".."21")
    // ========================================================================
    majors: [
      {
        id: "0", numeral: "0", slug: "el-loco", name: "El Loco",
        element: "air", polarity: "active", yesNoScore: 1, tempo: "inmediato",
        astro: "Urano",
        essence: "salto de fe, libertad radical y comienzo sin prejuicios",
        asInitiator: "abre un territorio completamente nuevo desde la espontaneidad y el desapego de reglas viejas",
        asCatalyst: "libera la situación de rigideces y la empuja hacia una salida fresca e inesperada",
        loveLight: "chispa espontánea, frescura sin etiquetas rígidas y ganas genuinas de vivir el presente",
        loveShadow: "miedo al compromiso, evasión emocional o decisiones impulsivas sin medir consecuencias",
        workLight: "iniciativa audaz, cambio de rumbo creativo o proyecto que nace desde cero con gran potencial",
        workShadow: "improvisación excesiva, falta de plan concreto o dispersión ante responsabilidades clave",
        lightGift: "confiar en tu instinto sin cargar miedos del pasado",
        shadowRisk: "confundir la libertad con huir de lo que requiere constancia",
        questionHook: "¿Qué paso darías hoy si soltaras la necesidad de tener todo garantizado de antemano?"
      },
      {
        id: "1", numeral: "I", slug: "el-mago", name: "El Mago",
        element: "air", polarity: "active", yesNoScore: 2, tempo: "inmediato",
        astro: "Mercurio",
        essence: "voluntad consciente, talento disponible y poder de manifestación",
        asInitiator: "pone todas las herramientas sobre la mesa para pasar de la idea a la acción concreta",
        asCatalyst: "convierte una posibilidad abstracta en un resultado tangible gracias a la destreza y la comunicación",
        loveLight: "atracción magnética, iniciativa clara, palabras que enamoran y capacidad real de crear sintonía",
        loveShadow: "juegos mentales, seducción ambigua o promesas brillantes que no se sostienen con hechos",
        workLight: "dominio técnico, negociación favorable, lanzamiento exitoso y liderazgo creativo",
        workShadow: "dispersión de talento, manipulación en acuerdos o dudar de tus propias capacidades",
        lightGift: "dirigir tu foco con claridad para materializar lo que propones",
        shadowRisk: "usar la habilidad mental para impresionar en vez de construir algo real",
        questionHook: "¿Cuál es el recurso que ya tienes en tus manos y todavía no estás utilizando a tu favor?"
      },
      {
        id: "2", numeral: "II", slug: "la-sacerdotisa", name: "La Sacerdotisa",
        element: "water", polarity: "receptive", yesNoScore: 0, tempo: "pausado",
        astro: "La Luna",
        essence: "intuición profunda, conocimiento velado y sabiduría del silencio",
        asInitiator: "invita a observar entre líneas y percibir lo que todavía se gesta bajo la superficie",
        asCatalyst: "añade profundidad psicológica, misterio y la necesidad de esperar a que la verdad madure",
        loveLight: "conexión silenciosa, telepatía emocional, atracción sutil y sentimientos guardados con pudor",
        loveShadow: "secretos que distancian, frialdad defensiva o intuiciones que prefieres ignorar",
        workLight: "estrategia discreta, investigación profunda, información clave que aún no conviene revelar",
        workShadow: "falta de transparencia en el entorno, bloqueos ocultos o parálisis por exceso de cautela",
        lightGift: "escuchar la certeza tranquila que surge cuando apagas el ruido externo",
        shadowRisk: "quedarte en la espera pasiva o callar límites importantes por temor a incomodar",
        questionHook: "¿Qué sabes ya en tu interior sobre esta situación aunque todavía no quieras decirlo en voz alta?"
      },
      {
        id: "3", numeral: "III", slug: "la-emperatriz", name: "La Emperatriz",
        element: "earth", polarity: "receptive", yesNoScore: 2, tempo: "progresivo",
        astro: "Venus",
        essence: "fertilidad creativa, abundancia, disfrute sensorial y nutrición",
        asInitiator: "hace florecer el terreno con calidez, magnetismo natural y expansión orgánica",
        asCatalyst: "vuelve fértil y disfrutable el proceso, atrayendo crecimiento visible y bienestar material",
        loveLight: "ternura expansiva, sensualidad viva, cuidado mutuo y consolidación afectiva muy favorable",
        loveShadow: "sobreprotección, celos posesivos o descuidar tu propio valor por complacer a otros",
        workLight: "proyectos prósperos, creatividad rentable, excelente recepción estética y abundancia sostenida",
        workShadow: "bloqueo creativo, gastos impulsivos por ansiedad o postergar entregas por comodidad",
        lightGift: "nutrir lo que amas con paciencia y permitirte recibir sin culpa",
        shadowRisk: "asfixiar un vínculo o un proyecto con exceso de control afectivo",
        questionHook: "¿Qué área de tu vida florecería si le dedicaras el mismo cuidado que das a los demás?"
      },
      {
        id: "4", numeral: "IV", slug: "el-emperador", name: "El Emperador",
        element: "fire", polarity: "active", yesNoScore: 1, tempo: "progresivo",
        astro: "Aries",
        essence: "estructura sólida, autoridad serena, límites y protección",
        asInitiator: "establece orden, dirección firme y reglas claras para sostener metas ambiciosas",
        asCatalyst: "da estabilidad duradera, compromiso formal y estructura concreta a la energía acompañante",
        loveLight: "estabilidad protectora, lealtad firme, intención seria y construcción de un proyecto sólido",
        loveShadow: "rigidez emocional, lucha de poder, terquedad o dificultad para mostrar vulnerabilidad",
        workLight: "ascenso, liderazgo respetado, finanzas ordenadas y consolidación de un negocio propio",
        workShadow: "autoritarismo, choque con figuras de mando o resistencia terca a modernizar métodos",
        lightGift: "sostener tus límites con calma y convertir el caos en un plan ejecutable",
        shadowRisk: "endurecer el corazón creyendo que ceder un milímetro es perder el control",
        questionHook: "¿Dónde necesitas poner un límite claro o un método más firme para proteger tu paz?"
      },
      {
        id: "5", numeral: "V", slug: "el-hierofante", name: "El Hierofante",
        element: "earth", polarity: "receptive", yesNoScore: 1, tempo: "progresivo",
        astro: "Tauro",
        essence: "valores auténticos, tradición, enseñanza y compromisos formales",
        asInitiator: "ancla la consulta en principios éticos, aprendizaje estructurado o acuerdos oficiales",
        asCatalyst: "formaliza el camino mediante consejo sabio, formación o un compromiso reconocido",
        loveLight: "valores compartidos, fidelidad, formalización del vínculo y respeto profundo por la historia común",
        loveShadow: "seguir mandatos ajenos, relaciones mantenidas solo por apariencia o dogmatismo moral",
        workLight: "certificaciones, mentorías valiosas, instituciones sólidas y reputación profesional impecable",
        workShadow: "burocracia asfixiante, miedo a romper moldes antiguos o depender demasiado de la aprobación ajena",
        lightGift: "actuar en coherencia con tus valores esenciales y aprender de quienes ya recorrieron el camino",
        shadowRisk: "repetir fórmulas heredadas que ya no encajan con tu realidad actual",
        questionHook: "¿Estás eligiendo desde tus propios valores o desde lo que otros esperan de ti?"
      },
      {
        id: "6", numeral: "VI", slug: "los-amantes", name: "Los Amantes",
        element: "air", polarity: "threshold", yesNoScore: 2, tempo: "inmediato",
        astro: "Géminis",
        essence: "elección del corazón, magnetismo afectivo y alineación de valores",
        asInitiator: "coloca una decisión sentida en el centro de la escena, donde corazón y mente deben acordar",
        asCatalyst: "intensifica la química mutua, la complicidad y la necesidad de elegir con total honestidad",
        loveLight: "reciprocidad magnética, encuentro significativo, deseo compartido y decisión valiente por el vínculo",
        loveShadow: "indecisión crónica, triángulos afectivos, desalineación de valores o miedo a elegir mal",
        workLight: "alianzas estratégicas muy fértiles, vocación alineada con el propósito y sociedades armónicas",
        workShadow: "dudar entre dos ofertas sin definir, acuerdos ambiguos o trabajar en algo que contradice tu ética",
        lightGift: "elegir desde la verdad de tu corazón sabiendo que toda elección real implica renunciar a lo accesorio",
        shadowRisk: "querer mantener abiertas todas las puertas a la vez y terminar sin comprometerte con ninguna",
        questionHook: "¿Qué decisión postergada te devolvería coherencia interior apenas te atrevas a tomarla?"
      },
      {
        id: "7", numeral: "VII", slug: "el-carro", name: "El Carro",
        element: "water", polarity: "active", yesNoScore: 2, tempo: "inmediato",
        astro: "Cáncer",
        essence: "avance decidido, victoria por autodominio y dirección imparable",
        asInitiator: "acelera los acontecimientos y exige tomar las riendas con foco y determinación",
        asCatalyst: "transforma la duda en movimiento veloz, viajes, conquistas o resolución rápida",
        loveLight: "avance claro en la relación, alguien que da el paso decidido y supera distancias o trabas",
        loveShadow: "prisas emocionales, querer forzar tiempos ajenos o tirar en direcciones opuestas dentro de la pareja",
        workLight: "triunfo competitivo, metas alcanzadas antes de lo previsto, expansión y viajes de trabajo",
        workShadow: "agotamiento por sobreesfuerzo, falta de rumbo claro o dispersión de energía en frentes rivales",
        lightGift: "alinear fuerzas opuestas bajo un solo objetivo para avanzar sin titubeos",
        shadowRisk: "acelerar a ciegas sin verificar si realmente deseas llegar a ese destino",
        questionHook: "¿Hacia qué meta concreta necesitas dirigir toda tu energía sin distraerte con el ruido lateral?"
      },
      {
        id: "8", numeral: "VIII", slug: "la-fuerza", name: "La Fuerza",
        element: "fire", polarity: "active", yesNoScore: 2, tempo: "progresivo",
        astro: "Leo",
        essence: "coraje sereno, dominio emocional, compasión y temple interior",
        asInitiator: "aborda el desafío desde la firmeza amable, la paciencia y la confianza profunda en ti",
        asCatalyst: "suaviza tensiones intensas, transmuta impulsos en pasión sana y otorga resistencia admirable",
        loveLight: "pasión profunda con ternura, lealtad valiente y capacidad de sanar asperezas sin herir",
        loveShadow: "orgullo herido, celos contenidos, inseguridad disfrazada de control o desgaste por aguantar de más",
        workLight: "liderazgo carismático, negociación brillante en escenarios difíciles y constancia que vence obstáculos",
        workShadow: "duda personal, cansancio nervioso o reaccionar impulsivamente bajo presión",
        lightGift: "dominar tus emociones con suavidad firme, sin recurrir a la imposición ni al miedo",
        shadowRisk: "reprimir lo que sientes hasta explotar o subestimar tu propia entereza",
        questionHook: "¿Cómo cambiaría esta situación si respondieras desde la calma firme en lugar de la defensa?"
      },
      {
        id: "9", numeral: "IX", slug: "el-ermitano", name: "El Ermitaño",
        element: "earth", polarity: "receptive", yesNoScore: 0, tempo: "pausado",
        astro: "Virgo",
        essence: "introspección lúcida, búsqueda de verdad propia y pausa sabia",
        asInitiator: "pide retirarse un paso del bullicio para analizar los hechos con madurez y honestidad",
        asCatalyst: "ralentiza el ritmo externo para que la respuesta nazca de la experiencia propia y no de la presión",
        loveLight: "amor maduro que respeta el espacio individual, reflexión honesta y claridad sobre lo que necesitas",
        loveShadow: "aislamiento defensivo, distancia emocional prolongada o miedo a volver a abrir el corazón",
        workLight: "especialización profunda, trabajo independiente de alta calidad, auditoría y estrategia meticulosa",
        workShadow: "soledad laboral, perfeccionismo paralizante o rechazar ayuda cuando realmente suma",
        lightGift: "iluminar tu siguiente paso con tu propia linterna en vez de imitar el camino de otros",
        shadowRisk: "encerrarte en el análisis eterno para no asumir el riesgo de actuar",
        questionHook: "¿Qué verdad esencial aparecería si te regalaras silencio real lejos de opiniones externas?"
      },
      {
        id: "10", numeral: "X", slug: "la-rueda-de-la-fortuna", name: "La Rueda de la Fortuna",
        element: "fire", polarity: "threshold", yesNoScore: 2, tempo: "cíclico",
        astro: "Júpiter",
        essence: "giro de destino, sincronicidad, cambio de ciclo y oportunidad",
        asInitiator: "desbloquea lo estancado con un movimiento inesperado que cambia el tablero a tu favor",
        asCatalyst: "introduce un punto de inflexión oportuno que multiplica el alcance del arcano acompañante",
        loveLight: "giro sorprendente, encuentros por sincronicidad y renovación dinámica de una etapa estancada",
        loveShadow: "altibajos repetitivos, sensación de inestabilidad o aferrarte a un ciclo que ya pide girar",
        workLight: "golpe de buena fortuna, ventana de oportunidad comercial, cambio positivo de escenario",
        workShadow: "imprevistos logísticos, repetir errores de ciclos pasados o depender solo de la suerte",
        lightGift: "reconocer el momento exacto en que la rueda gira y subirte con agilidad",
        shadowRisk: "resistir el cambio por apego o dejarte arrastrar sin centro propio",
        questionHook: "¿Qué patrón repetitivo estás listo para trascender ahora que la rueda vuelve a moverse?"
      },
      {
        id: "11", numeral: "XI", slug: "la-justicia", name: "La Justicia",
        element: "air", polarity: "receptive", yesNoScore: 1, tempo: "progresivo",
        astro: "Libra",
        essence: "verdad objetiva, equilibrio, causa y efecto y acuerdos claros",
        asInitiator: "evalúa los hechos sin filtros emocionales para restaurar la equidad y la claridad",
        asCatalyst: "exige transparencia, contratos claros y cosechar exactamente lo que se ha sembrado",
        loveLight: "reciprocidad real, conversaciones adultas, equilibrio entre dar y recibir y compromisos transparentes",
        loveShadow: "frialdad excesiva, llevar cuentas pendientes del pasado o evitar reconocer tu parte en el conflicto",
        workLight: "firma de contratos favorables, resoluciones legales justas, evaluación objetiva y mérito reconocido",
        workShadow: "desequilibrio en condiciones laborales, demoras administrativas o sesgos que conviene corregir",
        lightGift: "decidir con integridad y transparencia, poniendo cada hecho en su balanza real",
        shadowRisk: "juzgarte o juzgar a otros con severidad implacable olvidando la empatía",
        questionHook: "Si miraras esta situación como un observador imparcial, ¿qué decisión resultaría indiscutiblemente justa?"
      },
      {
        id: "12", numeral: "XII", slug: "el-colgado", name: "El Colgado",
        element: "water", polarity: "receptive", yesNoScore: -1, tempo: "pausado",
        astro: "Neptuno",
        essence: "cambio de perspectiva, pausa consciente y soltar el control forzado",
        asInitiator: "detiene la inercia para obligarte a mirar el problema desde un ángulo completamente distinto",
        asCatalyst: "suspende resultados inmediatos hasta que renuncies a una postura vieja o desgastada",
        loveLight: "comprensión empática profunda, pausa sanadora que revela una nueva forma de amar",
        loveShadow: "estancamiento prolongado, sacrificio unilateral o esperar indefinidamente a que el otro cambie",
        workLight: "revisión estratégica brillante, replantear un modelo de negocio y encontrar soluciones originales",
        workShadow: "proyectos en pausa, sensación de bloqueo o postergar decisiones que ya caducaron",
        lightGift: "descubrir que a veces dejar de forzar abre la salida que el empuje bloqueaba",
        shadowRisk: "instalarte en la resignación o sacrificarte en situaciones que no valoran tu entrega",
        questionHook: "¿Qué cambiaría si dieras la vuelta a tu punto de vista y dejaras de luchar contra la corriente?"
      },
      {
        id: "13", numeral: "XIII", slug: "la-muerte", name: "La Muerte",
        element: "water", polarity: "transformative", yesNoScore: -1, tempo: "inmediato",
        astro: "Escorpio",
        essence: "cierre definitivo, metamorfosis profunda y renacimiento limpio",
        asInitiator: "corta de raíz una etapa agotada para abrir espacio real a una vida más auténtica",
        asCatalyst: "transforma de forma irreversible lo que toca, eliminando lo falso para que quede solo lo esencial",
        loveLight: "transformación radical del vínculo hacia una fase más madura o cierre liberador que te devuelve vida",
        loveShadow: "apego doloroso a una historia terminada, miedo al cambio o resistir una despedida inevitable",
        workLight: "fin de un ciclo laboral obsoleto, reinvención profesional potente y despegue renovado",
        workShadow: "aferrarte a un puesto o método sin futuro por temor a la incertidumbre temporal",
        lightGift: "soltar con dignidad lo que ya cumplió su ciclo para recibir lo nuevo sin cargas",
        shadowRisk: "prolongar el desgaste intentando reanimar algo que ya pidió descansar",
        questionHook: "¿Qué piel vieja necesitas dejar atrás hoy para permitir que nazca tu siguiente etapa?"
      },
      {
        id: "14", numeral: "XIV", slug: "la-templanza", name: "La Templanza",
        element: "fire", polarity: "receptive", yesNoScore: 2, tempo: "progresivo",
        astro: "Sagitario",
        essence: "alquimia paciente, sanación armónica, equilibrio y justa medida",
        asInitiator: "integra opuestos con serenidad, encontrando el punto medio que sana y unifica",
        asCatalyst: "modera excesos, aporta paz duradera y convierte tensiones en una síntesis superior",
        loveLight: "armonía profunda, diálogo sereno, sanación de heridas previas y ritmo afectivo saludable",
        loveShadow: "impaciencia ante procesos graduales, extremos emocionales o falta de sintonía en tiempos",
        workLight: "cooperación excelente, fusión exitosa de habilidades, gestión equilibrada y progreso constante",
        workShadow: "desbalance entre vida y trabajo, prisas contraproducentes o dispersión de prioridades",
        lightGift: "combinar paciencia y propósito para crear resultados que duren de verdad",
        shadowRisk: "perder el eje por querer acelerar procesos que requieren maduración natural",
        questionHook: "¿Dónde necesitas dosificar tu energía y elegir el punto medio en vez de los extremos?"
      },
      {
        id: "15", numeral: "XV", slug: "el-diablo", name: "El Diablo",
        element: "earth", polarity: "transformative", yesNoScore: -2, tempo: "inmediato",
        astro: "Capricornio",
        essence: "deseo intenso, ambición magnética y examen de ataduras conscientes",
        asInitiator: "saca a la luz pasiones poderosas, tentaciones o cadenas invisibles que condicionan tus actos",
        asCatalyst: "intensifica el magnetismo y la ambición, pero advierte sobre dependencias o excesos",
        loveLight: "química arrolladora, magnetismo físico intenso y deseo sin filtros que pide consciencia",
        loveShadow: "apego ansioso, dinámicas tóxicas, celos intensos o vínculos basados en el control mutuo",
        workLight: "ambición material fuerte, gran olfato comercial y capacidad para generar altos ingresos",
        workShadow: "ataduras laborales por dinero, agotamiento obsesivo o acuerdos con letra pequeña engañosa",
        lightGift: "mirar tus deseos y miedos de frente para recuperar el poder sobre tus cadenas",
        shadowRisk: "ceder tu libertad personal a un hábito, una persona o una obsesión material",
        questionHook: "¿De qué atadura o miedo te liberarías hoy si recordaras que la llave siempre estuvo en tu mano?"
      },
      {
        id: "16", numeral: "XVI", slug: "la-torre", name: "La Torre",
        element: "fire", polarity: "transformative", yesNoScore: -2, tempo: "inmediato",
        astro: "Marte",
        essence: "revelación súbita, derrumbe de lo falso y despertar liberador",
        asInitiator: "rompe una estructura frágil de golpe para que la verdad quede al descubierto sin adornos",
        asCatalyst: "provoca un sacudón necesario que derriba ilusiones y despeja el horizonte para reconstruir mejor",
        loveLight: "verdad repentina que rompe silencios acumulados y libera de una farsa insostenible",
        loveShadow: "crisis evitada que explota, discusiones bruscas o resistencia feroz a ver lo evidente",
        workLight: "cambio brusco de planes que te saca de un camino equivocado y abre una reconstrucción auténtica",
        workShadow: "imprevistos por fallas estructurales ignoradas, rupturas de sociedades o tensiones acumuladas",
        lightGift: "agradecer la claridad del relámpago cuando derriba muros que en realidad eran una cárcel",
        shadowRisk: "intentar remendar una estructura que ya demostró no tener cimientos sólidos",
        questionHook: "¿Qué verdad incómoda, al aceptarla hoy, te ahorraría un sacudón mayor mañana?"
      },
      {
        id: "17", numeral: "XVII", slug: "la-estrella", name: "La Estrella",
        element: "air", polarity: "receptive", yesNoScore: 2, tempo: "progresivo",
        astro: "Acuario",
        essence: "esperanza lúcida, sanación profunda, inspiración y guía serena",
        asInitiator: "trae calma después de la tormenta, renovando la fe en tu camino y tu autenticidad",
        asCatalyst: "bendice el desenlace con alivio, claridad espiritual y una dirección genuinamente luminosa",
        loveLight: "vínculo transparente y sanador, ilusión renovada, confianza auténtica y afecto sin máscaras",
        loveShadow: "idealización poco realista, desánimo pasajero o miedo a volver a ilusionarte",
        workLight: "inspiración sobresaliente, visibilidad orgánica, proyectos con propósito y futuro prometedor",
        workShadow: "desconexión con tu vocación, dudas sobre tu talento o perder la fe justo antes del avance",
        lightGift: "mostrarte tal como eres y confiar en que tu brújula interior te guía con acierto",
        shadowRisk: "desanimarte por no ver hoy el fruto de algo que ya está sanando en silencio",
        questionHook: "¿Qué señal de esperanza real estás pasando por alto mientras miras hacia atrás?"
      },
      {
        id: "18", numeral: "XVIII", slug: "la-luna", name: "La Luna",
        element: "water", polarity: "receptive", yesNoScore: -1, tempo: "pausado",
        astro: "Piscis",
        essence: "inconsciente profundo, sueños, intuición velada y prueba de discernimiento",
        asInitiator: "sumerge la consulta en aguas emocionales densas donde las sombras agrandan miedos y deseos",
        asCatalyst: "revela matices ocultos, ambigüedad o emociones inconscientes que piden luz antes de decidir",
        loveLight: "sensibilidad poética, profundidad emocional y sueños reveladores sobre el vínculo",
        loveShadow: "confusión, malentendidos, mensajes ambiguos, celos imaginarios o verdades a medias",
        workLight: "imaginación fértil, arte, psicología y olfato intuitivo para leer entornos complejos",
        workShadow: "información incompleta, rumores, acuerdos poco claros o miedo infundado al fracaso",
        lightGift: "atravesar la niebla paso a paso verificando los hechos sin dejarte engañar por fantasmas mentales",
        shadowRisk: "tomar decisiones definitivas basándote en suposiciones o ansiedades nocturnas",
        questionHook: "¿Qué parte de tu inquietud actual proviene de hechos reales y qué parte es proyección del miedo?"
      },
      {
        id: "19", numeral: "XIX", slug: "el-sol", name: "El Sol",
        element: "fire", polarity: "active", yesNoScore: 2, tempo: "inmediato",
        astro: "El Sol",
        essence: "claridad radiante, éxito pleno, vitalidad y alegría sin sombras",
        asInitiator: "ilumina cada rincón de la consulta con transparencia, optimismo fundado y energía expansiva",
        asCatalyst: "disipa dudas y corona el proceso con triunfo visible, calidez y celebración genuina",
        loveLight: "amor luminoso, complicidad feliz, sinceridad total y disfrute pleno sin juegos ocultos",
        loveShadow: "ego excesivo, necesidad de protagonismo o cansancio temporal que apaga tu brillo natural",
        workLight: "éxito reconocido, metas superadas, acuerdos cristalinos y gran vitalidad profesional",
        workShadow: "exceso de confianza que descuida detalles o demora breve antes de un resultado igual de positivo",
        lightGift: "celebrar con gratitud y compartir tu luz sin temor a brillar de más",
        shadowRisk: "minimizar tus propios logros o buscar validación externa cuando ya tienes motivos para confiar",
        questionHook: "¿Qué cambiaría en tu día si eligieras actuar desde la certeza y la alegría en vez de la sospecha?"
      },
      {
        id: "20", numeral: "XX", slug: "el-juicio", name: "El Juicio",
        element: "fire", polarity: "threshold", yesNoScore: 2, tempo: "inmediato",
        astro: "Plutón",
        essence: "despertar definitivo, llamado interior, perdón y segunda oportunidad",
        asInitiator: "marca un momento de lucidez decisiva donde el pasado se integra y llega una llamada clara",
        asCatalyst: "despierta una resolución trascendente, reconciliación madura o salto de nivel definitivo",
        loveLight: "conversación reveladora, renacimiento del vínculo desde la madurez o cierre con paz y perdón",
        loveShadow: "autocrítica feroz, culpa del pasado o resistirte a escuchar una verdad que ya tocó tu puerta",
        workLight: "llamado vocacional claro, evaluación superada con éxito, ascenso o relanzamiento profesional",
        workShadow: "dudar de tu valía en el momento decisivo o ignorar una oportunidad de cambio mayor",
        lightGift: "responder a tu llamado interior perdonando versiones antiguas de ti mismo",
        shadowRisk: "quedarte atrapado en el remordimiento cuando la vida ya te ofrece absolución y nuevo inicio",
        questionHook: "¿Qué llamado interior lleva tiempo tocando a tu puerta esperando que por fin respondas?"
      },
      {
        id: "21", numeral: "XXI", slug: "el-mundo", name: "El Mundo",
        element: "earth", polarity: "active", yesNoScore: 2, tempo: "progresivo",
        astro: "Saturno",
        essence: "plenitud alcanzada, cierre magistral de ciclo y apertura al horizonte",
        asInitiator: "sitúa tu consulta en la recta final de un gran aprendizaje listo para coronarse con éxito",
        asCatalyst: "sella la combinación con realización completa, expansión internacional y sentido de totalidad",
        loveLight: "vínculo pleno e integrado, metas compartidas cumplidas, viajes juntos y madurez afectiva",
        loveShadow: "un cabo suelto impide cerrar del todo un capítulo o temor a dar el último paso hacia la plenitud",
        workLight: "culminación brillante de un proyecto, reconocimiento amplio, clientes globales y logro sostenible",
        workShadow: "dejar el último 10 % sin rematar o postergar el lanzamiento por perfeccionismo",
        lightGift: "reconocer cuánto has crecido, cerrar el círculo con honra y abrirte a un escenario más grande",
        shadowRisk: "no celebrar tu meta cumplida y saltar al estrés del siguiente objetivo sin integrar lo ganado",
        questionHook: "¿Qué último detalle te falta completar para cerrar este ciclo con orgullo y abrirte a un nuevo mundo?"
      }
    ],

    // ========================================================================
    // 3. MATRIZ DE ALQUIMIA ELEMENTAL (16 COMBINACIONES DE ELEMENTOS)
    // ========================================================================
    elementalAlchemy: {
      fire_fire: {
        tag: "Fuego + Fuego · Llama Doble",
        css: "syn-fire",
        summary: "Ambos arcanos vibran en Fuego: el ritmo es rápido, apasionado y expansivo. Hay gran impulso creativo y coraje para actuar, con el único reto de dosificar la energía para no quemar etapas."
      },
      fire_water: {
        tag: "Fuego + Agua · Vapor Alquímico",
        css: "syn-tension",
        summary: "El encuentro entre Fuego y Agua genera contraste emocional intenso: voluntad frente a sensibilidad. Bien canalizado produce transformación creativa; mal gestionado crea choques entre impulso y sentimiento."
      },
      fire_air: {
        tag: "Fuego + Aire · Viento en la Llama",
        css: "syn-boost",
        summary: "Aire alimenta al Fuego: las ideas claras avivan la acción. Es una sinergia muy fértil para comunicar proyectos, tomar decisiones valientes y mover situaciones que necesitaban chispa."
      },
      fire_earth: {
        tag: "Fuego + Tierra · Forja Concreta",
        css: "syn-grounded",
        summary: "Fuego aporta visión y Tierra aporta estructura. Aunque sus velocidades difieren, cuando colaboran logran materializar ambiciones reales con resultados duraderos."
      },
      water_fire: {
        tag: "Agua + Fuego · Crisol Emocional",
        css: "syn-tension",
        summary: "Lo que nace desde la emoción profunda (Agua) se encuentra con la fuerza de la acción (Fuego). Pide traducir lo que sientes en pasos valientes sin perder la empatía."
      },
      water_water: {
        tag: "Agua + Agua · Corriente Profunda",
        css: "syn-water",
        summary: "Doble vibración de Agua: intuición elevada, empatía intensa y procesos emocionales que corren a gran profundidad. Conviene anclar percepciones en hechos concretos para no perderse en la marea."
      },
      water_air: {
        tag: "Agua + Aire · Mente y Corazón",
        css: "syn-balance",
        summary: "Sensibilidad (Agua) dialogando con claridad mental (Aire). La clave está en poner palabras honestas a lo que se siente sin racionalizar en exceso las emociones."
      },
      water_earth: {
        tag: "Agua + Tierra · Jardín Fértil",
        css: "syn-boost",
        summary: "El Agua nutre a la Tierra: es una de las alianzas más armónicas del tarot. Favorece la estabilidad afectiva, la sanación práctica y el crecimiento paciente pero seguro."
      },
      air_fire: {
        tag: "Aire + Fuego · Impulso Brillante",
        css: "syn-boost",
        summary: "Una idea lúcida (Aire) enciende la determinación (Fuego). Momento excelente para iniciativas rápidas, conversaciones decisivas y pasos valientes respaldados por estrategia."
      },
      air_water: {
        tag: "Aire + Agua · Niebla y Claridad",
        css: "syn-balance",
        summary: "La mente analítica (Aire) se sumerge en el terreno emocional (Agua). Invita a escuchar tanto la lógica como la intuición antes de emitir un veredicto definitivo."
      },
      air_air: {
        tag: "Aire + Aire · Claridad Mental",
        css: "syn-air",
        summary: "Doble energía de Aire: lucidez, conversaciones importantes, acuerdos y decisiones veloces. El cuidado principal es bajar el pensamiento a la acción para evitar la sobreexigencia mental."
      },
      air_earth: {
        tag: "Aire + Tierra · Plano y Cimiento",
        css: "syn-grounded",
        summary: "Las ideas (Aire) se ponen a prueba frente a la realidad práctica (Tierra). Excelente combinación para diseñar planes realistas, firmar acuerdos y ordenar prioridades."
      },
      earth_fire: {
        tag: "Tierra + Fuego · Cimiento en Movimiento",
        css: "syn-grounded",
        summary: "Una base estable (Tierra) recibe la chispa transformadora del Fuego. Señala que ya tienes suficiente suelo firme para animarte a expandir o innovar."
      },
      earth_water: {
        tag: "Tierra + Agua · Abundancia Sostenida",
        css: "syn-boost",
        summary: "Solidez material (Tierra) abrazada por sensibilidad genuina (Agua). Promete vínculos cálidos, bienestar cotidiano y frutos que maduran con serenidad."
      },
      earth_air: {
        tag: "Tierra + Aire · Estrategia Pragmática",
        css: "syn-grounded",
        summary: "La experiencia concreta (Tierra) se renueva mediante nuevas perspectivas (Aire). Ideal para modernizar procesos, ordenar finanzas o replantear acuerdos con objetividad."
      },
      earth_earth: {
        tag: "Tierra + Tierra · Roca Firme",
        css: "syn-earth",
        summary: "Doble Tierra: máxima estabilidad, constancia y enfoque en hechos tangibles. Los avances pueden ser graduales, pero lo que se construye bajo esta energía resiste el paso del tiempo."
      }
    },

    // ========================================================================
    // 4. BÓVEDA EDITORIAL CURADA (36 PARES MÁS BUSCADOS EN ESPAÑOL)
    // ========================================================================
    curatedPairs: {
      "0_1": {
        headline: "La chispa de un nuevo comienzo encuentra todas las herramientas para hacerse realidad",
        dynamic: "Cuando El Loco y El Mago aparecen juntos, el tarot anuncia el nacimiento de una etapa extraordinariamente creativa. El Loco aporta la audacia de empezar sin miedo al error, mientras El Mago toma esa inspiración libre y le da técnica, foco y poder de ejecución. No es solo un sueño pasajero: tienes la capacidad real de materializar una idea original.",
        love: "Señala un flechazo fresco, vibrante y lleno de iniciativa. Si estás conociendo a alguien, la atracción es inmediata y muy estimulante a nivel mental. En pareja, renueva la rutina con planes distintos y complicidad lúdica, siempre que las palabras vayan acompañadas de hechos.",
        work: "Combinación de oro para emprender, lanzar un proyecto propio o cambiar de sector. Tu talento y creatividad están en su punto más alto: pasa del boceto a la primera versión real esta misma semana.",
        advice: "Une tu espontaneidad con un primer paso medible: la magia ocurre cuando la libertad se enfoca en una meta concreta."
      },
      "0_6": {
        headline: "Un salto del corazón sin reservas hacia una elección verdaderamente libre",
        dynamic: "El Loco junto a Los Amantes habla de un encuentro o una decisión que despierta entusiasmo genuino y rompe con lo predecible. Marca el impulso de elegir desde el deseo auténtico en lugar de seguir el guion esperado por otros. Es una energía magnética que pide autenticidad y valentía emocional.",
        love: "Anuncia un enamoramiento fresco, inesperado o un giro renovador en un vínculo existente. Si hay dudas sobre dar el paso, el par invita a explorar la conexión sin prejuicios, vigilando no caer en promesas apresuradas si aún falta conocerse.",
        work: "Una alianza inesperada o una oferta vocacional te saca de la zona de confort. Evalúa qué opción vibra más con tus valores personales y no solo con la costumbre.",
        advice: "Elige con el corazón despierto y la mente clara: la libertad verdadera se construye comprometiéndote con lo que amas."
      },
      "0_13": {
        headline: "El fin definitivo de una piel vieja abre la puerta a un comienzo completamente libre",
        dynamic: "El Loco y La Muerte forman uno de los portales de reinvención más poderosos del tarot. La Muerte cierra sin vuelta atrás un capítulo que ya dio todo lo que podía dar, y El Loco te entrega una hoja en blanco limpia para volver a empezar con ligereza. Lo que al principio puede dar vértigo se revela pronto como una liberación profunda.",
        love: "En vínculos desgastados, marca un cierre limpio que te devuelve la frescura para amar de nuevo desde cero. En parejas vivas, simboliza dejar atrás dinámicas viejas y reestrenar la relación bajo reglas totalmente renovadas.",
        work: "Reinvención profesional radical: fin de un empleo o modelo agotado seguido de un nuevo camino mucho más libre. No intentes arrastrar métodos viejos al territorio nuevo.",
        advice: "Suelta el equipaje de lo que terminó y confía en tu capacidad para aprender sobre la marcha."
      },
      "0_16": {
        headline: "Un giro imprevisto rompe la rutina y te empuja a reinventarte con valentía",
        dynamic: "El Loco y La Torre combinan la libertad inesperada con un sacudón que derriba estructuras obsoletas. Algo cambia de forma repentina —una noticia, una decisión espontánea o un límite que se rompe— obligándote a soltar un plan rígido. Aunque al comienzo desconcierta, despeja el terreno para una vida más honesta.",
        love: "Una conversación franca o un hecho imprevisto rompe una ilusión o una rutina estancada. Si el vínculo es auténtico, sobrevive más libre; si se sostenía en apariencias, se disuelve para dejarte en paz.",
        work: "Evita apuestas financieras imprudentes hoy, pero mantente ágil ante cambios súbitos en tu entorno laboral: detrás del movimiento brusco aparece una salida creativa inesperada.",
        advice: "No te aferres a los escombros de un plan que ya crujió; usa la sorpresa como trampolín hacia algo más auténtico."
      },
      "0_21": {
        headline: "El cierre brillante de un gran ciclo inaugura una aventura en un horizonte mayor",
        dynamic: "El principio (0) y la culminación (XXI) del viaje del tarot se tocan formando un círculo perfecto. Has completado un aprendizaje importante y ahora te encuentras listo para saltar a un escenario más grande, libre de viejas mochilas. Es una de las combinaciones más expansivas para mudanzas, viajes y nuevas etapas de vida.",
        love: "Plenitud que no encierra, sino que expande. Excelente augurio para parejas que emprenden un proyecto vital o un viaje importante, y para personas solteras listas para una historia nueva tras haber sanado el pasado.",
        work: "Éxito al cerrar una etapa clave seguido de una oportunidad internacional, digital o de alcance mucho más amplio. Es el momento ideal para estrenar un proyecto ambicioso.",
        advice: "Honra todo lo que has logrado y permítete volver a ser aprendiz en el nuevo nivel que se abre ante ti."
      },
      "1_2": {
        headline: "Acción consciente e intuición profunda en equilibrio perfecto",
        dynamic: "El Mago (acción visible y palabra) y La Sacerdotisa (silencio e intuición) representan los dos polos creadores del tarot. Esta combinación indica que posees tanto la percepción sutil para leer lo oculto como la destreza práctica para ejecutar. La clave está en actuar con estrategia discreta, sin revelar tus cartas antes de tiempo.",
        love: "Atracción intensa cargada de misterio y sintonía mental. Alguien te observa y siente más de lo que expresa abiertamente; una conversación sincera y pausada puede abrir la puerta.",
        work: "Excelente momento para diseñar estrategias reservadas, estudiar a fondo un mercado y ejecutar con precisión quirúrgica. Guarda tus planes clave hasta tenerlos bien atados.",
        advice: "Escucha primero tu intuición en silencio y luego mueve ficha con total determinación."
      },
      "1_3": {
        headline: "Creatividad fértil que convierte ideas brillantes en abundancia tangible",
        dynamic: "El Mago y La Emperatriz forman una pareja de manifestación extraordinaria. El Mago siembra la intención con habilidad y La Emperatriz la nutre hasta hacerla florecer en abundancia visible. Todo lo que inicies con pasión y cuidado bajo esta combinación tiene enorme potencial de crecimiento.",
        love: "Calidez, seducción luminosa y disfrute compartido. Es un presagio excelente para el inicio de un romance fértil, el fortalecimiento de la pareja y los proyectos de familia o convivencia.",
        work: "Momento estelar para negocios creativos, marcas personales, diseño, ventas y cualquier proyecto que combine técnica inteligente con atractivo estético. Ingresos en expansión.",
        advice: "Da forma concreta a tu mejor idea y cuídala con constancia: el terreno está completamente fértil."
      },
      "1_8": {
        headline: "Destreza mental y coraje sereno capaces de mover montañas",
        dynamic: "El Mago y La Fuerza reúnen el talento estratégico con la valentía del corazón. No solo sabes cómo hacer las cosas, sino que cuentas con el temple emocional para sostenerlas ante cualquier obstáculo. Es una combinación de alto magnetismo personal y liderazgo natural.",
        love: "Química intensa y segura. Quien tienes en mente siente admiración genuina y atracción firme; si el vínculo atravesó tensiones, la ternura valiente logra reconciliar sin orgullo.",
        work: "Negociaciones complejas que se inclinan a tu favor, entrevistas brillantes y capacidad para liderar proyectos exigentes sin perder la calma.",
        advice: "Confía en tu talento y lidera con firmeza amable: hoy puedes resolver lo que antes parecía difícil."
      },
      "1_21": {
        headline: "Dominio de tus talentos que corona un logro de alcance completo",
        dynamic: "El Mago junto a El Mundo señala que una habilidad personal bien dirigida alcanza su máxima expresión y reconocimiento. Lo que comenzó como una iniciativa individual se integra ahora en un resultado redondo, sólido y visible ante un público mayor.",
        love: "Sintonía completa donde ambos saben comunicar lo que quieren y construir una vida compartida con plenitud.",
        work: "Excelente augurio para lanzar productos digitales, cerrar acuerdos internacionales o alcanzar una meta profesional largamente trabajada.",
        advice: "Remata los últimos detalles con precisión y muestra tu trabajo al mundo sin encogerte."
      },
      "2_9": {
        headline: "Sabiduría silenciosa y claridad interior lejos del ruido externo",
        dynamic: "La Sacerdotisa y El Ermitaño conforman el binomio más contemplativo y lúcido del tarot. Ambos piden bajar el volumen del entorno para acceder a una verdad profunda que ya reside en tu interior. No es un momento de prisas, sino de discernimiento sereno y respuestas certeras.",
        love: "Periodo de reflexión emocional o de sentimientos profundos que se viven con mucha reserva. En vínculos distanciados, indica que la otra persona piensa en la historia en silencio antes de decidir su próximo paso.",
        work: "Ideal para investigación, estudio profundo, escritura, consultoría o revisar un proyecto con lupa antes de firmar. La respuesta correcta nace de tu propio criterio.",
        advice: "Regálate pausa y silencio; la claridad que buscas no está en la opinión ajena, sino en tu propia lucidez."
      },
      "2_18": {
        headline: "Aguas profundas de intuición, sueños reveladores y verdades aún veladas",
        dynamic: "La Sacerdotisa y La Luna duplican el magnetismo del inconsciente. Tu percepción está sumamente afinada —sueños, corazonadas y pequeños gestos dicen mucho más que las palabras—, pero también advierten que todavía faltan datos visibles. Conviene observar con calma antes de sacar conclusiones tajantes.",
        love: "Fuerte atracción emocional mezclada con silencios o dudas no expresadas. Evita llenar los vacíos con sospechas y espera a que los hechos confirmen lo que intuyes.",
        work: "No firmes acuerdos sin revisar cada cláusula ni confíes en promesas vagas. Usa tu gran olfato intuitivo para detectar qué información falta sobre la mesa.",
        advice: "Confía en tu radar interior, pero comprueba las señales a plena luz antes de actuar."
      },
      "3_4": {
        headline: "La pareja arquetípica del tarot: abundancia creativa y estructura sólida en armonía",
        dynamic: "La Emperatriz y El Emperador representan el equilibrio clásico entre nutrición y orden, deseo y estabilidad, creatividad y ejecución. Cuando aparecen juntos, anuncian bases sumamente firmes capaces de sostener prosperidad real y proyectos de largo plazo.",
        love: "Una de las combinaciones más sólidas para relaciones estables, convivencia, matrimonio o proyectos compartidos. Combina afecto cálido con compromiso real y protección mutua.",
        work: "Alianza ganadora entre visión creativa y disciplina financiera. Excelente momento para consolidar una empresa, comprar patrimonio o estructurar un proyecto rentable.",
        advice: "Equilibra el disfrute con la disciplina: juntos convierten una buena idea en un legado duradero."
      },
      "4_11": {
        headline: "Autoridad íntegra, acuerdos sólidos y resultados basados en el mérito real",
        dynamic: "El Emperador y La Justicia unen la firmeza estructural con la verdad objetiva. Es una combinación sobria, seria y altamente confiable: nada se deja al azar ni a las excusas. Lo que se construye con orden y honestidad recibe respaldo firme.",
        love: "Relaciones adultas donde priman el respeto, la claridad de acuerdos y la coherencia entre lo que se dice y lo que se hace. Pide evitar la rigidez excesiva y dar espacio al afecto.",
        work: "Muy favorable para trámites legales, contratos, ascensos merecidos, licitaciones y ordenamiento patrimonial. Mantén toda tu documentación impecable.",
        advice: "Sostén tus normas con rectitud y transparencia; la solidez de tus hechos hablará por ti."
      },
      "5_6": {
        headline: "Compromiso del corazón respaldado por valores compartidos",
        dynamic: "El Hierofante y Los Amantes unen la elección afectiva con la vocación de construir algo serio y duradero. Habla de alinear lo que deseas con tus principios más hondos, dando formalidad y sentido a un vínculo o a una decisión de vida.",
        love: "Clásico augurio de compromiso formal, acuerdo de pareja sólido o reconciliación basada en valores comunes. También invita a verificar que eliges por amor genuino y no solo por mandato social.",
        work: "Sociedades éticas, contratos estables o decisiones vocacionales acompañadas por un mentor confiable.",
        advice: "Elige el camino donde tu corazón y tu ética puedan caminar de la mano sin contradicciones."
      },
      "6_13": {
        headline: "Una decisión afectiva profunda transforma el vínculo de raíz",
        dynamic: "Los Amantes y La Muerte señalan un punto de no retorno en una elección importante. Una etapa afectiva o una manera antigua de vincularte concluye para dar paso a una verdad más madura. No admite medias tintas: elegir con honestidad implica dejar atrás lo que ya caducó.",
        love: "Transformación intensa: una relación superficial muere para renacer con compromiso real, o bien se cierra una historia inconclusa que te impedía abrirte a un amor más sano.",
        work: "Decisión profesional definitiva que implica cerrar una puerta para apostar por completo a tu nuevo rumbo.",
        advice: "Atrévete a elegir sin mirar atrás; soltar la indecisión es lo que activa tu renacimiento."
      },
      "6_15": {
        headline: "Magnetismo arrollador que pone a prueba tu libertad y tus límites",
        dynamic: "Los Amantes y El Diablo forman una de las combinaciones más magnéticas y comentadas del tarot. La atracción y la intensidad emocional son altísimas, pero la lectura te invita a distinguir con lucidez entre una elección libre del corazón y un apego que te resta paz.",
        love: "Pasión física intensa y química innegable. Es fundamental cuidar la honestidad, evitar celos o juegos de control y preguntarte si este vínculo te expande o te encadena.",
        work: "Oferta muy tentadora en lo económico que exige revisar bien las condiciones: asegúrate de no vender tu tranquilidad ni tu autonomía.",
        advice: "Disfruta el magnetismo con los ojos abiertos y recuerda que el amor sano nunca te exige perder tu libertad."
      },
      "6_16": {
        headline: "Una revelación repentina sacude una relación o una elección postergada",
        dynamic: "Los Amantes y La Torre irrumpen cuando una indecisión o una verdad silenciada ya no puede sostenerse más. El relámpago de La Torre rompe las apariencias para que quede visible qué hay de genuino en el vínculo o en la decisión que enfrentas.",
        love: "Conversación explosiva o hecho inesperado que obliga a definir el futuro del vínculo. Aunque remueve emociones fuertes, evita seguir invirtiendo tiempo en bases falsas.",
        work: "Un cambio imprevisto cancela una opción que te generaba dudas y te empuja hacia una decisión mucho más clara.",
        advice: "Acepta la verdad que sale a la luz sin maquillaje: es el primer paso para elegir con auténtica libertad."
      },
      "6_17": {
        headline: "Amor transparente, sanación mutua e ilusión renovada con bases reales",
        dynamic: "Los Amantes y La Estrella componen un presagio luminoso de armonía y verdad afectiva. Indica que la elección que nace de tu autenticidad está protegida por claridad, esperanza y sintonía genuina.",
        love: "Encuentro sanador, química tierna y confianza mutua. Si vienes de heridas pasadas, esta combinación anuncia que vuelves a creer en el amor desde un lugar más sereno y real.",
        work: "Colaboraciones creativas con propósito compartido y elecciones vocacionales que te devuelven entusiasmo genuino.",
        advice: "Elige lo que te hace sentir en paz y auténtico: tu corazón está bien orientado."
      },
      "7_10": {
        headline: "Aceleración imparable: tu determinación coincide con un giro afortunado del destino",
        dynamic: "El Carro y La Rueda de la Fortuna marcan una velocidad extraordinaria. Tu esfuerzo consciente (El Carro) se sincroniza con una ventana oportuna (La Rueda), destrabando en días lo que llevaba meses quieto. Es momento de moverse con decisión.",
        love: "Avance rápido en una historia afectiva, reencuentro inesperado, viaje en pareja o un cambio de escenario que revitaliza el vínculo.",
        work: "Impulso comercial excelente, viajes de negocios, cambios de puesto favorables y oportunidades que premian a quien actúa rápido.",
        advice: "Mantén las manos firmes en el timón y aprovecha el viento a favor sin dudar de más."
      },
      "7_21": {
        headline: "Victoria rotunda que culmina un gran trayecto y abre fronteras nuevas",
        dynamic: "El Carro y El Mundo celebran un triunfo ganado con foco y constancia. No solo avanzas con éxito: llegas a destino con la satisfacción de haber superado cada prueba del camino. Muy ligada a viajes largos, mudanzas exitosas y expansión.",
        love: "Superación definitiva de distancias físicas o emocionales; la pareja alcanza una meta importante y celebra una nueva etapa.",
        work: "Logro profesional sobresaliente, expansión a nuevos mercados, graduación o cierre exitoso de un proyecto clave.",
        advice: "Sostén tu determinación en el tramo final: la línea de llegada está justo frente a ti."
      },
      "8_15": {
        headline: "El dominio sereno del corazón vence a la tentación y a los impulsos destructivos",
        dynamic: "La Fuerza y El Diablo escenifican el pulso clásico entre tu temple consciente y tus impulsos más intensos. Lejos de ser negativa, esta combinación te recuerda que tienes la entereza suficiente para disfrutar de tu pasión sin dejarte dominar por el miedo, los celos ni los excesos.",
        love: "Atracción visceral muy intensa. La relación florece si canalizan esa energía hacia la complicidad y la entrega consciente, evitando luchas de ego o posesividad.",
        work: "Gran empuje para negociar en terrenos competitivos y ambiciosos manteniendo intacta tu ética y tu autocontrol.",
        advice: "No reprimas tu fuego ni te sometas a tus impulsos: conduce tu deseo con calma y dignidad."
      },
      "9_18": {
        headline: "Viaje profundo hacia el inconsciente para despejar miedos y hallar verdad",
        dynamic: "El Ermitaño y La Luna combinan la linterna de la consciencia con el paisaje brumoso de las emociones ocultas. Aunque el camino no se vea completo todavía, tu capacidad de análisis sereno te permite dar cada paso sin extraviarte en fantasías ni temores.",
        love: "Tiempo de introspección necesaria para entender qué sientes realmente y qué heridas viejas se están activando. Evita decisiones drásticas en momentos de confusión nocturna.",
        work: "Revisa detalles ocultos y no te precipites a confiar en promesas sin respaldo. Excelente para tareas creativas, terapéuticas o de investigación solitaria.",
        advice: "Usa tu lucidez paso a paso: no necesitas ver todo el horizonte, solo iluminar el metro que tienes delante."
      },
      "10_16": {
        headline: "Un giro súbito del destino derriba lo caduco para cambiar tu escenario de golpe",
        dynamic: "La Rueda de la Fortuna y La Torre anuncian un cambio inesperado de gran calado. Algo que parecía fijo se mueve sin aviso, obligándote a soltar la inercia. Aunque la sacudida se sienta intensa al instante, suele marcar el punto exacto donde sales de un ciclo estancado.",
        love: "Suceso imprevisto o verdad repentina que redefine la dinámica de la pareja. Abre la puerta a cambios radicales que a mediano plazo traen alivio.",
        work: "Reestructuraciones, giros de mercado o cambios imprevistos que exigen flexibilidad rápida. Ten un plan alternativo y evita apostar todo a una sola carta.",
        advice: "Adáptate con agilidad al giro: cuando el viento cambia tan fuerte, quien se flexibiliza encuentra el nuevo rumbo primero."
      },
      "10_19": {
        headline: "Golpe de buena fortuna luminoso: el ciclo gira decididamente a tu favor",
        dynamic: "La Rueda de la Fortuna y El Sol forman una de las combinaciones más afortunadas y claras de todo el mazo. Señala un cambio de etapa radiante donde oportunidades, reconocimiento y alegría coinciden de forma visible.",
        love: "Giro sumamente feliz: encuentros afortunados, reconciliaciones cálidas o un nuevo capítulo lleno de optimismo y claridad compartida.",
        work: "Éxito visible, buena racha financiera, oportunidades que se abren en el momento justo y proyectos que brillan con luz propia.",
        advice: "Di sí a la oportunidad que se presenta y disfruta el impulso con gratitud y generosidad."
      },
      "11_20": {
        headline: "Verdad definitiva y resolución justa que cierra cuentas del pasado",
        dynamic: "La Justicia y El Juicio conforman el sello de las resoluciones claras y las segundas oportunidades ganadas con integridad. Lo sembrado con honestidad llega a su veredicto favorable, permitiéndote dejar atrás viejas cargas y avanzar con la conciencia tranquila.",
        love: "Conversación determinante que pone las cartas sobre la mesa con madurez. Define si el vínculo renace bajo acuerdos justos o si se cierra en paz definitiva.",
        work: "Resoluciones legales, evaluaciones, auditorías o ascensos que se definen a tu favor gracias a tu trayectoria real.",
        advice: "Habla con verdad limpia y asume tu decisión con madurez: el veredicto te libera."
      },
      "12_13": {
        headline: "Fin de una larga espera: al cambiar de mirada, un ciclo se cierra por fin",
        dynamic: "El Colgado y La Muerte marcan el momento en que un estancamiento prolongado llega a su punto de transformación. Lo que llevaba tiempo suspendido se destraba apenas aceptas soltar una expectativa vieja y permitir que la situación cambie de piel.",
        love: "Termina una etapa de incertidumbre o sacrificio unilateral. La relación cambia profundamente de dinámica o se cierra para devolverte el movimiento.",
        work: "Un proyecto pausado se reconvierte por completo o concluye para que dirijas tu energía hacia algo mucho más vivo.",
        advice: "Deja de sostener con esfuerzo lo que ya cumplió su tiempo: al soltarlo, recuperas impulso."
      },
      "13_14": {
        headline: "Transformación profunda guiada por sanación paciente y armonía",
        dynamic: "La Muerte y La Templanza suavizan cualquier transición importante. Sí, un ciclo termina y te renuevas de raíz, pero el proceso no ocurre con violencia sino con alquimia serena, equilibrio y recuperación gradual de tu paz.",
        love: "Sanación profunda tras una crisis o una ruptura; en pareja, reconstrucción paciente que deja atrás viejas heridas para crear una convivencia más serena.",
        work: "Transición laboral ordenada y saludable. Tómate el tiempo justo para integrar aprendizajes mientras construyes tu nueva etapa.",
        advice: "Confía en el ritmo de tu renovación: cada pieza está encontrando su nueva armonía."
      },
      "13_19": {
        headline: "Renacimiento radiante: tras el cierre de etapa llega una claridad absoluta",
        dynamic: "La Muerte y El Sol constituyen una de las imágenes más esperanzadoras del tarot: el amanecer luminoso que sigue a una noche larga. Lo que termina hoy limpia el cielo por completo para dar paso a vitalidad, éxito y alegría genuina.",
        love: "Después de una etapa difícil o de soltar un pasado pesado, llega un amor claro y luminoso —o una renovación total que devuelve la risa y la transparencia a la pareja.",
        work: "Cerrar un proyecto o puesto agotado te abre inmediatamente la puerta a una etapa mucho más próspera y visible.",
        advice: "No mires el cierre con tristeza: el Sol ya asoma detrás de la despedida."
      },
      "13_21": {
        headline: "Culminación magistral: cierras un capítulo entero para abrir un mundo nuevo",
        dynamic: "La Muerte y El Mundo sellan un cambio de era completo en tu vida. No es un retoque superficial, sino la graduación definitiva de una etapa larga que concluye con sentido pleno para abrirte puertas mucho más amplias.",
        love: "Cierre maduro y agradecido de ciclos afectivos antiguos, o paso decisivo hacia una nueva fase vital compartida (mudanza, nuevo país, nuevo comienzo).",
        work: "Fin de una etapa profesional cumplida con éxito seguido de una reinvención con mayor libertad y proyección.",
        advice: "Cierra con gratitud lo vivido y cruza el umbral sabiendo que llevas contigo toda la sabiduría ganada."
      },
      "14_17": {
        headline: "Bálsamo de paz, sanación profunda e inspiración luminosa",
        dynamic: "La Templanza y La Estrella forman el dúo más sanador y sereno del tarot. Hablan de recuperación emocional, fe renovada y una sincronía suave que acomoda cada pieza en su lugar sin forzar nada.",
        love: "Vínculo pacífico, sincero y reparador. Si hubo distancia o heridas, abre un tiempo precioso para sanar con ternura y volver a confiar.",
        work: "Flujo creativo excelente, ambiente laboral armónico y proyectos a mediano plazo que crecen con estabilidad y propósito.",
        advice: "Mantén la calma y sigue nutriendo tu visión: estás exactamente en el cauce que te sana."
      },
      "15_16": {
        headline: "Ruptura liberadora de cadenas: una crisis súbita rompe una dinámica tóxica",
        dynamic: "El Diablo y La Torre impactan con fuerza, pero su propósito final es profundamente liberador. Cuando un apego, un engaño o una situación asfixiante llega al límite, el rayo de La Torre rompe las cadenas de golpe para devolverte tu soberanía.",
        love: "Fin brusco de un juego tóxico, una dependencia o un secreto insostenible. Aunque duele en el primer instante, te rescata de un desgaste mucho mayor.",
        work: "Corte necesario con un entorno laboral abusivo, una deuda mal planteada o un acuerdo desventajoso. Reconstruye desde tu independencia.",
        advice: "No vuelvas a recoger las cadenas que acaban de romperse; elige tu libertad por encima del miedo."
      },
      "15_18": {
        headline: "Alerta de espejismos: deseos intensos mezclados con confusión o medias verdades",
        dynamic: "El Diablo y La Luna piden máxima lucidez emocional. Juntos advierten sobre autoengaños, miedos amplificados o tentaciones envueltas en niebla. Antes de comprometerte o reaccionar, necesitas separar los hechos comprobables de las fantasías.",
        love: "Cuidado con vínculos ambiguos, celos alimentados por suposiciones o promesas seductoras poco transparentes. Exige claridad antes de entregar tu paz.",
        work: "Revisa contratos con extremo detalle y desconfía de ganancias demasiado fáciles. Evita decisiones impulsivas bajo estrés.",
        advice: "Enciende la luz de los hechos verificables: lo que hoy parece abrumador pierde fuerza cuando lo miras con objetividad."
      },
      "16_17": {
        headline: "La calma luminosa después del rayo: reconstruyes sobre verdad y esperanza",
        dynamic: "La Torre y La Estrella representan la secuencia exacta de la liberación seguida por la sanación. Lo que cayó era lo que bloqueaba tu horizonte; ahora el cielo queda despejado para que reconstruyas una vida mucho más alineada con tu verdad.",
        love: "Tras una crisis o una verdad difícil, llega el alivio sincero y la posibilidad de sanar —ya sea reconstruyendo con transparencia o abriéndote a un futuro más sano.",
        work: "Después de un cambio brusco o un cierre inesperado, surge una inspiración nueva y una oportunidad mucho más fiel a tu talento.",
        advice: "Respira hondo y mira el cielo abierto: lo más duro ya pasó y ahora empieza tu etapa de sanación."
      },
      "16_19": {
        headline: "Una verdad contundente despeja todas las nubes y trae éxito transparente",
        dynamic: "La Torre y El Sol convierten un sacudón inicial en una bendición evidente. La crisis rompe un obstáculo o una falsa limitación y deja paso inmediato a claridad solar, vitalidad y resultados positivos que antes estaban bloqueados.",
        love: "Una charla directa disipa meses de dudas y da paso a transparencia total y alivio compartido.",
        work: "Un cambio súbito te libera de un techo bajo y te impulsa hacia un escenario profesional mucho más próspero y claro.",
        advice: "Confía en la claridad que emerge tras el movimiento: el desenlace trabaja claramente a tu favor."
      },
      "17_18": {
        headline: "Tu brújula interior brilla incluso en medio de la incertidumbre",
        dynamic: "La Estrella y La Luna unen la inspiración elevada con la sensibilidad profunda del inconsciente. Aunque el entorno aún tenga zonas de misterio o duda, cuentas con una guía intuitiva certera que te conduce hacia terreno seguro.",
        love: "Romanticismo profundo y conexión sutil. Permite que el vínculo se aclare con hechos cotidianos sin caer en temores infundados ni en idealizaciones excesivas.",
        work: "Combinación excepcional para artistas, creadores, psicólogos y estrategas intuitivos. Deja madurar la visión antes de anunciarla.",
        advice: "Sigue la luz serena de tu intuición y no tomes los miedos pasajeros como verdades definitivas."
      },
      "17_19": {
        headline: "Luz doble sobre tu camino: sanación, inspiración y éxito radiante",
        dynamic: "La Estrella y El Sol conforman uno de los encuentros más luminosos de todo el tarot. La esperanza deja de ser un deseo lejano y se convierte en realidad palpable, vitalidad alta y alegría compartida.",
        love: "Plenitud afectiva, sinceridad absoluta y proyectos ilusionantes en pareja. Si estás soltero, irradias un magnetismo sano que atrae personas afines.",
        work: "Reconocimiento público, metas cumplidas con brillantez y proyectos que combinan propósito genuino con éxito material.",
        advice: "Avanza con confianza abierta y comparte tus frutos: estás bajo un cielo completamente despejado."
      },
      "19_21": {
        headline: "Cumbre de plenitud: éxito brillante, cierre perfecto y celebración total",
        dynamic: "El Sol y El Mundo forman la corona de realización del tarot. Anuncian que un esfuerzo sostenido llega a su punto máximo de éxito, armonía y reconocimiento. Es un sí rotundo a disfrutar lo construido y expandir tus horizontes.",
        love: "Felicidad compartida, realización de un sueño en común y madurez afectiva llena de calidez y libertad.",
        work: "Culminación triunfal de un proyecto, reconocimiento internacional, prosperidad sólida y puertas abiertas hacia nuevos retos.",
        advice: "Detente a celebrar con plenitud lo que has alcanzado; te has ganado este momento de luz."
      }
    }
  };

  // ==========================================================================
  // 5. MOTOR COMPOSITOR DE LAS 231 COMBINACIONES (MULTI-IDIOMA)
  // ==========================================================================
  function getLocaleData(lang) {
    var code = lang && LOCALE_CONFIG[lang] ? lang : "es";
    var dict = (root.VELO_COMBOS_I18N && root.VELO_COMBOS_I18N[code]) || ES_LOCALE;
    return { code: code, config: LOCALE_CONFIG[code], dict: dict };
  }

  function computeYesNo(cardA, cardB) {
    var sum = (Number(cardA.yesNoScore) || 0) + (Number(cardB.yesNoScore) || 0);
    // sum range: -4 to +4
    var pct = Math.max(8, Math.min(94, Math.round(((sum + 4) / 8) * 86 + 7)));
    if (sum >= 3) {
      return {
        code: "YES_STRONG",
        label: "Sí rotundo y favorable",
        shortLabel: "Sí favorable",
        percent: pct,
        css: "yn-yes-strong",
        explanation: "La unión de " + cardA.name + " y " + cardB.name + " inclina claramente la balanza hacia el Sí. Ambas energías se respaldan para avanzar con confianza y resultados visibles."
      };
    }
    if (sum >= 1) {
      return {
        code: "YES_CONDITIONAL",
        label: "Sí, con enfoque consciente",
        shortLabel: "Sí con matiz",
        percent: pct,
        css: "yn-yes-cond",
        explanation: "Tendencia positiva hacia el Sí, siempre que integres el aprendizaje de " + cardB.name + " junto al impulso de " + cardA.name + ". Conviene avanzar con claridad y sin precipitación."
      };
    }
    if (sum === 0) {
      return {
        code: "VEILED",
        label: "En pausa · Depende de tu decisión",
        shortLabel: "En pausa / Matiz",
        percent: 50,
        css: "yn-veiled",
        explanation: "La balanza queda en equilibrio: " + cardA.name + " y " + cardB.name + " indican que el desenlace todavía no está cerrado y dependerá de cómo manejes el factor oculto o el momento oportuno."
      };
    }
    if (sum >= -2) {
      return {
        code: "NO_YET",
        label: "No por ahora · Requiere transformación",
        shortLabel: "No por ahora",
        percent: pct,
        css: "yn-no-yet",
        explanation: "No es un cierre definitivo, pero sí una señal clara de freno antes de seguir igual. " + cardA.name + " y " + cardB.name + " piden revisar condiciones o soltar un bloqueo antes de dar el paso."
      };
    }
    return {
      code: "NO_STRONG",
      label: "No recomendable en estas condiciones",
      shortLabel: "No / Alerta",
      percent: pct,
      css: "yn-no-strong",
      explanation: "Fuerte advertencia de cautela: " + cardA.name + " junto a " + cardB.name + " señala fricción, apego o una base inestable. Conviene frenar, despejar la verdad y proteger tu tranquilidad."
    };
  }

  function buildCombinationEntry(idA, idB, lang) {
    var aNum = Math.min(Number(idA), Number(idB));
    var bNum = Math.max(Number(idA), Number(idB));
    if (aNum === bNum) return null;

    var ctx = getLocaleData(lang);
    var dict = ctx.dict;
    var cardA = dict.majors[aNum];
    var cardB = dict.majors[bNum];
    if (!cardA || !cardB) return null;

    var pairKey = aNum + "_" + bNum;
    var curated = (dict.curatedPairs && dict.curatedPairs[pairKey]) || null;
    var elemKey = cardA.element + "_" + cardB.element;
    var alchemy = (dict.elementalAlchemy && dict.elementalAlchemy[elemKey]) || dict.elementalAlchemy.air_air;
    var yesNo = computeYesNo(cardA, cardB);

    var slug = cardA.slug + ctx.config.joiner + cardB.slug;
    var pairName = cardA.name + " " + dict.ui.titleJoiner + " " + cardB.name;

    var headline = curated
      ? curated.headline
      : ("Cuando " + cardA.essence + " se encuentra con " + cardB.essence);

    var dynamicMain = curated
      ? curated.dynamic
      : ("La combinación de " + cardA.name + " y " + cardB.name + " teje un diálogo directo entre dos fuerzas complementarias: " + cardA.name + " " + cardA.asInitiator + ", mientras " + cardB.name + " " + cardB.asCatalyst + ". Juntas señalan un momento clave para " + cardA.lightGift + " sin perder de vista la enseñanza de " + cardB.name + ".");

    var loveMain = curated
      ? curated.love
      : ("En el plano afectivo, " + cardA.name + " aporta " + cardA.loveLight + ", que al cruzarse con " + cardB.name + " evoluciona hacia " + cardB.loveLight + ". Si preguntas por un vínculo actual o por alguien especial, observa si ambos están dispuestos a sostener esta sintonía con hechos claros.");

    var workMain = curated
      ? curated.work
      : ("En trabajo, dinero y decisiones, " + cardA.name + " señala " + cardA.workLight + ", mientras " + cardB.name + " orienta el resultado hacia " + cardB.workLight + ". El ritmo sugerido combina el pulso " + cardA.tempo + " de la primera lámina con el desarrollo " + cardB.tempo + " de la segunda.");

    var adviceText = curated
      ? curated.advice
      : ("Apóyate en la virtud de " + cardA.name + " (" + cardA.lightGift + ") y evita la trampa de " + cardB.name + " (" + cardB.shadowRisk + ").");

    // 4 estados interactivos de Luz y Sombra (actualización instantánea al girar las cartas)
    var polarityStates = {
      ll: {
        badge: dict.ui.polarityBadgeLL,
        text: "Con ambas cartas al derecho, la energía fluye sin bloqueos: " + cardA.name + " te invita a " + cardA.lightGift + " y " + cardB.name + " respalda el avance permitiéndote " + cardB.lightGift + "."
      },
      sl: {
        badge: dict.ui.polarityBadgeSL,
        text: "Con " + cardA.name + " invertida (Sombra) y " + cardB.name + " al derecho (Luz), el reto está en el punto de partida: conviene vigilar " + cardA.shadowRisk + " (" + cardA.loveShadow + "). Una vez despejado ese nudo, " + cardB.name + " en Luz abre una salida muy constructiva."
      },
      ls: {
        badge: dict.ui.polarityBadgeLS,
        text: "Con " + cardA.name + " al derecho (Luz) y " + cardB.name + " invertida (Sombra), la intención inicial es buena, pero el desenlace encuentra resistencia por " + cardB.shadowRisk + ". Revisa el aspecto de " + cardB.workShadow + " antes de darlo por cerrado."
      },
      ss: {
        badge: dict.ui.polarityBadgeSS,
        text: "Con ambas cartas invertidas (Doble Sombra), la lectura pide una pausa honesta de revisión interna. Señala el riesgo simultáneo de " + cardA.shadowRisk + " y de " + cardB.shadowRisk + ". No fuerces respuestas externas hoy: primero ordena tu centro."
      }
    };

    var faqs = [
      {
        q: "¿Qué significan " + pairName + " juntos en el amor?",
        a: loveMain
      },
      {
        q: "¿La combinación de " + pairName + " responde Sí o No?",
        a: yesNo.label + ". " + yesNo.explanation
      },
      {
        q: "¿Qué cambia si " + cardA.name + " o " + cardB.name + " salen invertidas juntas?",
        a: "Cuando aparece sombra en esta pareja, la advertencia apunta a evitar " + cardA.shadowRisk + " por el lado de " + cardA.name + ", y " + cardB.shadowRisk + " por el lado de " + cardB.name + ". Integrar ambos aprendizajes devuelve el equilibrio."
      }
    ];

    return {
      pairKey: pairKey,
      idA: aNum,
      idB: bNum,
      slug: slug,
      pairName: pairName,
      isCurated: Boolean(curated),
      cardA: cardA,
      cardB: cardB,
      elementA: ELEMENT_KEYS[cardA.element],
      elementB: ELEMENT_KEYS[cardB.element],
      alchemy: alchemy,
      headline: headline,
      dynamicMain: dynamicMain,
      loveMain: loveMain,
      workMain: workMain,
      yesNo: yesNo,
      adviceText: adviceText,
      reflectionQuestion: (aNum + bNum) % 2 === 0 ? cardA.questionHook : cardB.questionHook,
      polarityStates: polarityStates,
      faqs: faqs
    };
  }

  function buildAllCombinations(lang) {
    var list = [];
    for (var i = 0; i < 22; i++) {
      for (var j = i + 1; j < 22; j++) {
        var entry = buildCombinationEntry(i, j, lang);
        if (entry) list.push(entry);
      }
    }
    return list;
  }

  function getRelatedForCombo(combo, allCombos, limit) {
    var maxItems = limit || 6;
    var shareA = [];
    var shareB = [];
    for (var i = 0; i < allCombos.length; i++) {
      var c = allCombos[i];
      if (c.pairKey === combo.pairKey) continue;
      if (c.idA === combo.idA || c.idB === combo.idA) shareA.push(c);
      else if (c.idA === combo.idB || c.idB === combo.idB) shareB.push(c);
    }
    var scoreSort = function (x, y) {
      if (x.isCurated !== y.isCurated) return x.isCurated ? -1 : 1;
      return ((x.idA * 7 + x.idB * 13) % 19) - ((y.idA * 7 + y.idB * 13) % 19);
    };
    shareA.sort(scoreSort);
    shareB.sort(scoreSort);
    var half = Math.floor(maxItems / 2);
    return shareA.slice(0, half).concat(shareB.slice(0, maxItems - half));
  }

  root.VELO_COMBOS_I18N = root.VELO_COMBOS_I18N || {};
  root.VELO_COMBOS_I18N.es = ES_LOCALE;
  root.VELO_COMBOS_LOCALE_CONFIG = LOCALE_CONFIG;
  root.VELO_COMBOS_ENGINE = {
    LOCALE_CONFIG: LOCALE_CONFIG,
    ELEMENT_KEYS: ELEMENT_KEYS,
    getLocaleData: getLocaleData,
    buildCombinationEntry: buildCombinationEntry,
    buildAllCombinations: buildAllCombinations,
    getRelatedForCombo: getRelatedForCombo
  };
})();
