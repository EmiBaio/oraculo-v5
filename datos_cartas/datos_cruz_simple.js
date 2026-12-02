// ============================================================================
// ARCHIVO: datos_cartas/datos_cruz_simple.js
// Motor de Datos AAA de "La Tirada en Cruz" (5 Cartas • La Cruz de la Decisión)
// - 5 Posiciones Canónicas en '+' (A Favor, En Contra, Consejo, Resultado, Síntesis)
// - 220 Textos de Autor (22 Arcanos Mayores × 5 Posiciones en Luz y Sombra)
// - Cálculo Teosófico Marsellés (Arcano Oculto por Reducción de 4 Cartas)
// - Medidor de Balanza (A Favor vs En Contra) + Plan Táctico de 72 Horas
// Compatible con 78 Cartas, 22 Mayores y protocolo local file:///
// ============================================================================
(function initCruzSimpleData() {
  "use strict";

  var HISTORY_KEY = "velo_astral_cruz_simple_history_v1";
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

  var MAJOR_NAMES = {
    0: { numeral: "0", name: "El Loco" },
    1: { numeral: "I", name: "El Mago" },
    2: { numeral: "II", name: "La Sacerdotisa" },
    3: { numeral: "III", name: "La Emperatriz" },
    4: { numeral: "IV", name: "El Emperador" },
    5: { numeral: "V", name: "El Hierofante" },
    6: { numeral: "VI", name: "Los Enamorados" },
    7: { numeral: "VII", name: "El Carro" },
    8: { numeral: "VIII", name: "La Fuerza" },
    9: { numeral: "IX", name: "El Ermitaño" },
    10: { numeral: "X", name: "La Rueda de la Fortuna" },
    11: { numeral: "XI", name: "La Justicia" },
    12: { numeral: "XII", name: "El Colgado" },
    13: { numeral: "XIII", name: "La Muerte" },
    14: { numeral: "XIV", name: "La Templanza" },
    15: { numeral: "XV", name: "El Diablo" },
    16: { numeral: "XVI", name: "La Torre" },
    17: { numeral: "XVII", name: "La Estrella" },
    18: { numeral: "XVIII", name: "La Luna" },
    19: { numeral: "XIX", name: "El Sol" },
    20: { numeral: "XX", name: "El Juicio" },
    21: { numeral: "XXI", name: "El Mundo" }
  };

  var SUIT_ELEMENTS = {
    wands: "Fuego", bastos: "Fuego",
    cups: "Agua", copas: "Agua",
    swords: "Aire", espadas: "Aire",
    pentacles: "Tierra", oros: "Tierra"
  };

  var DOMAINS = [
    { id: "general", label: "Decisión General", shortLabel: "General", sigil: "✦" },
    { id: "love", label: "Amor y Vínculos", shortLabel: "Amor", sigil: "♥" },
    { id: "work", label: "Trabajo y Carrera", shortLabel: "Trabajo", sigil: "⚔" },
    { id: "money", label: "Dinero y Negocios", shortLabel: "Dinero", sigil: "◈" },
    { id: "purpose", label: "Propósito y Evolución", shortLabel: "Propósito", sigil: "❂" }
  ];

  // Las 5 Posiciones Canónicas en Cruz ('+')
  var POSITIONS = [
    {
      index: 0,
      numeral: "I",
      key: "favor",
      gridArea: "left",
      label: "A Favor",
      shortLabel: "A Favor",
      esotericTitle: "El Brazo Izquierdo • Tu Viento a Favor",
      subtitle: "Recursos, aliados, fortalezas y lo que hoy empuja la situación a tu favor.",
      lensLight: "Jugando a tu favor en el brazo izquierdo de la Cruz, esta carta destaca un apoyo concreto:",
      lensShadow: "Aunque aparece en Sombra en tu brazo a favor, guarda una ventaja latente que podés activar si ordenás este punto:"
    },
    {
      index: 1,
      numeral: "II",
      key: "contra",
      gridArea: "right",
      label: "En Contra",
      shortLabel: "En Contra",
      esotericTitle: "El Brazo Derecho • La Fricción o Freno",
      subtitle: "El obstáculo concreto, la resistencia externa o el punto ciego que hoy frena tu avance.",
      lensLight: "En el brazo derecho (En Contra), incluso una fuerza luminosa señala un exceso o exigencia que hoy genera fricción:",
      lensShadow: "En el brazo derecho (En Contra y en Sombra), marca el obstáculo central que debés desactivar para liberar el tablero:"
    },
    {
      index: 2,
      numeral: "III",
      key: "consejo",
      gridArea: "top",
      label: "El Consejo",
      shortLabel: "Consejo",
      esotericTitle: "La Corona • La Guía Superior",
      subtitle: "La actitud exacta, estrategia o movimiento inteligente que te conviene ejecutar ahora.",
      lensLight: "Desde lo alto de la Cruz, el consejo del oráculo te señala esta maniobra concreta:",
      lensShadow: "En Sombra sobre la Corona, el consejo te advierte qué hábito o postura conviene corregir antes de moverte:"
    },
    {
      index: 3,
      numeral: "IV",
      key: "resultado",
      gridArea: "bottom",
      label: "El Resultado",
      shortLabel: "Resultado",
      esotericTitle: "La Base • Hacia Dónde se Inclina",
      subtitle: "La respuesta práctica y el desenlace proyectado en el corto a mediano plazo.",
      lensLight: "En la base de la Cruz, el escenario tiende a consolidarse en este resultado concreto:",
      lensShadow: "En Sombra sobre la base, el resultado lanza una alerta a tiempo: si no aplicás el consejo de la Carta III, esto tiende a trabarse:"
    },
    {
      index: 4,
      numeral: "V",
      key: "sintesis",
      gridArea: "center",
      label: "La Síntesis",
      shortLabel: "Síntesis",
      esotericTitle: "El Centro de la Cruz • La Llave Maestra",
      subtitle: "El corazón que integra las cuatro direcciones y pronuncia el veredicto definitivo.",
      lensLight: "En el centro exacto de tu Cruz, esta carta unifica las cuatro fuerzas y sella el sentido maestro de la consulta:",
      lensShadow: "En el centro de la Cruz (en Sombra), sintetiza el aprendizaje decisivo que desbloquea toda la situación:"
    }
  ];

  var ARCANOS_CRUZ = {
  "0": {
    "nombre": "El Loco",
    "favor": {
      "light": "Juega a tu favor la libertad de movimiento, la frescura y la ausencia de compromisos viejos que te aten; hoy podés probar una vía distinta sin el peso del pasado.",
      "shadow": "Incluso en Sombra, tu ventaja oculta es que todavía no firmaste nada irreversible: estás a tiempo de corregir el rumbo antes de dar el salto."
    },
    "contra": {
      "light": "En contra juega el exceso de improvisación o la falta de un plan concreto que respalde tu entusiasmo inicial.",
      "shadow": "El freno principal es el vértigo paralizante o el impulso ciego: o actuás sin medir consecuencias, o el miedo a equivocarte te deja congelado en el borde."
    },
    "consejo": {
      "light": "Animáte a estrenar mirada y dar el primer paso sin esperar garantías perfectas; la claridad aparece caminando, no dudando desde la orilla.",
      "shadow": "Antes de saltar, revisá el terreno y asegurá lo básico: no confundas valentía con imprudencia ni prudencia con excusas para no moverte."
    },
    "resultado": {
      "light": "El escenario se abre hacia un comienzo fresco e inesperado que renueva tu aire y rompe la rutina anterior.",
      "shadow": "Si seguís sin definir rumbo ni mínimo de estructura, el resultado tiende a dispersarse en intentos sueltos sin cierre."
    },
    "sintesis": {
      "light": "La llave de esta Cruz es el coraje de empezar de cero con mente liviana y confianza viva en tu capacidad de adaptarte.",
      "shadow": "La síntesis te pide bajar la ansiedad y transformar un salto al vacío en un paso consciente, libre pero con los pies atentos."
    }
  },
  "1": {
    "nombre": "El Mago",
    "favor": {
      "light": "Tenés talento, recursos concretos y lucidez comunicativa de tu lado: las herramientas ya están sobre tu mesa para tomar la iniciativa.",
      "shadow": "Tu ventaja latente es el ingenio: aunque dudes de vos, tenés más capacidad técnica y margen de maniobra del que hoy te reconocés."
    },
    "contra": {
      "light": "Puede jugar en contra querer hacer demasiadas cosas a la vez o confiar solo en el carisma sin sostener la disciplina diaria.",
      "shadow": "El obstáculo es la dispersión, el síndrome del impostor o una promesa seductora —propia o ajena— que carece de respaldo real."
    },
    "consejo": {
      "light": "Tomá el mando activo hoy mismo: elegí un solo objetivo prioritario, formulalo con precisión y ejecutá el primer movimiento con tu propia firma.",
      "shadow": "Dejá de postergar por perfeccionismo y verificá hechos concretos antes de creer discursos brillantes; concentrá tu energía en una sola tarea."
    },
    "resultado": {
      "light": "Lográs materializar tu intención con eficacia y abrir una oportunidad concreta gracias a tu iniciativa directa.",
      "shadow": "Sin foco sostenido, el impulso corre riesgo de diluirse a mitad de camino; ordenar prioridades hoy revierte esa tendencia."
    },
    "sintesis": {
      "light": "Todo depende de tu voluntad enfocada: cuando alineás idea, palabra y acción, el tablero responde a tu favor.",
      "shadow": "La síntesis marca un ajuste de foco: menos ruido mental, menos promesas vagas y un gesto práctico verificable."
    }
  },
  "2": {
    "nombre": "La Sacerdotisa",
    "favor": {
      "light": "Tu mayor aliado es la intuición fina, la discreción y tu capacidad para leer lo que otros pasan por alto antes de hablar.",
      "shadow": "Incluso en Sombra, tu ventaja es saber en el fondo que algo no termina de cerrar; esa incomodidad te protege de apurarte."
    },
    "contra": {
      "light": "Juega en contra la falta de datos visibles todavía sobre la mesa o una lentitud que exige esperar a que se despeje el velo.",
      "shadow": "El freno son los secretos, la ambigüedad o callarte lo que ya sabés para evitar una conversación incómoda."
    },
    "consejo": {
      "light": "Guardá reserva estratégica, observá sin forzar respuestas y dejá que los hechos terminen de revelarse antes de comprometerte.",
      "shadow": "Dejá de ignorar las señales claras que ya viste y preguntá de frente lo que está quedando entre líneas."
    },
    "resultado": {
      "light": "Llega una revelación oportuna que confirma tu presentimiento y te permite decidir con serenidad y conocimiento real.",
      "shadow": "Si sostenés el silencio por miedo, la incertidumbre se estira; buscar claridad explícita destraba el cierre."
    },
    "sintesis": {
      "light": "La verdad de esta consulta no está en el apuro sino en la escucha profunda y el manejo inteligente del silencio.",
      "shadow": "La llave es correr el velo: transformar sospechas silenciosas en datos claros y decisiones honestas."
    }
  },
  "3": {
    "nombre": "La Emperatriz",
    "favor": {
      "light": "El terreno es fértil y abundan la creatividad, el magnetismo personal y el apoyo cálido para hacer crecer lo que sembrás.",
      "shadow": "Tu capacidad de cuidado y creación sigue intacta; solo necesita que primero te devuelvas atención a vos mismo."
    },
    "contra": {
      "light": "Puede jugar en contra la comodidad excesiva o confiar en que todo crecerá solo sin poda ni seguimiento concreto.",
      "shadow": "El obstáculo es el desgaste por dar de más sin reciprocidad, la sobreprotección o un bloqueo creativo por agotamiento físico."
    },
    "consejo": {
      "light": "Nutrí el proyecto o vínculo con presencia real, buen gusto y constancia; disfrutá el proceso sin operar desde la escasez.",
      "shadow": "Poné límites afectivos claros, recuperá tu descanso y dejá de cargar responsabilidades que no te corresponden."
    },
    "resultado": {
      "light": "Florecimiento visible, resultados abundantes y una etapa de mayor bienestar material y calidez vincular.",
      "shadow": "Si no frenás la sobreexigencia, el crecimiento se demora; cuidar tu propia energía reactiva la prosperidad."
    },
    "sintesis": {
      "light": "La Cruz confirma fertilidad y expansión orgánica: todo lo que atiendas con amor y paciencia rinde frutos concretos.",
      "shadow": "La síntesis te invita a volver a tu centro vital: primero nutrirte vos para poder crear y compartir con abundancia."
    }
  },
  "4": {
    "nombre": "El Emperador",
    "favor": {
      "light": "Tenés de tu lado la solidez, el criterio firme, el respaldo estructural y la capacidad de sostener acuerdos con autoridad.",
      "shadow": "Tu experiencia práctica y tu instinto de protección siguen siendo un muro valioso si los usás con flexibilidad."
    },
    "contra": {
      "light": "Juega en contra la rigidez de normas, la burocracia o una postura demasiado dura que dificulta negociar salidas creativas.",
      "shadow": "El freno es una lucha de poder, el exceso de control o, en el extremo opuesto, la falta total de estructura y límites claros."
    },
    "consejo": {
      "light": "Ordená el tablero con números, plazos y reglas explícitas; asumí el liderazgo de tu decisión sin ceder tu autoridad.",
      "shadow": "Soltá la necesidad de controlar lo que no depende de vos y reemplazá la imposición por estrategia firme y serena."
    },
    "resultado": {
      "light": "Consolidación estable, respeto ganado y una base firme sobre la cual construir a mediano y largo plazo.",
      "shadow": "Mantener la pulseada de egos solo trae desgaste; ordenar los límites con calma transforma el resultado a tu favor."
    },
    "sintesis": {
      "light": "La palabra clave de esta Cruz es estructura: el éxito llega cuando respaldás tu visión con orden, límites y constancia.",
      "shadow": "La síntesis pide liderar sin rigidez: autoridad real significa claridad y respaldo, no control asfixiante."
    }
  },
  "5": {
    "nombre": "El Hierofante",
    "favor": {
      "light": "Juegan a tu favor la ética, los acuerdos transparentes, el respaldo institucional y el valor de un consejo experimentado.",
      "shadow": "Tu conciencia crítica te permite detectar qué tradición o regla heredada ya no encaja con tu etapa actual."
    },
    "contra": {
      "light": "Puede frenarte un exceso de formalismo, trámites lentos o el apego a métodos demasiado conservadores.",
      "shadow": "El obstáculo es el peso del 'deber ser', mandatos ajenos o el miedo a decepcionar expectativas externas si elegís tu camino."
    },
    "consejo": {
      "light": "Respetá el método probado, asesorate con alguien que domine el oficio y sellá tus compromisos con palabra clara.",
      "shadow": "Animáte a cuestionar moldes vencidos y diseñar un acuerdo que respete tus valores reales, no solo las apariencias."
    },
    "resultado": {
      "light": "Formalización sólida, aprendizaje valioso y legitimidad en el vínculo, proyecto o acuerdo que consultás.",
      "shadow": "Seguir en piloto automático por costumbre genera frustración; actualizar tus reglas a tiempo renueva el desenlace."
    },
    "sintesis": {
      "light": "La Cruz premia la coherencia ética, el aprendizaje serio y los compromisos construidos sobre valores compartidos.",
      "shadow": "La síntesis te invita a ser tu propia autoridad moral, separando la sabiduría útil de los mandatos vacíos."
    }
  },
  "6": {
    "nombre": "Los Enamorados",
    "favor": {
      "light": "Tenés a favor la afinidad genuina, el deseo sincero y la posibilidad real de una alianza armónica alineada con tu corazón.",
      "shadow": "La tensión actual te obliga a mirarte con honestidad y descubrir qué valorás de verdad antes de comprometerte."
    },
    "contra": {
      "light": "Juega en contra la necesidad de renunciar a una opción para elegir otra: no podés quedarte con los dos caminos a la vez.",
      "shadow": "El obstáculo es la ambivalencia, las medias tintas o sostener una decisión por culpa o presión externa en vez de deseo real."
    },
    "consejo": {
      "light": "Elegí desde tus valores profundos y comprometete entero con tu decisión; la claridad afectiva ordena todo el resto.",
      "shadow": "Cortá la duda prolongada y revisá si hay coherencia entre lo que decís querer y lo que estás haciendo hoy."
    },
    "resultado": {
      "light": "Unión fértil, acuerdo limpio y paz mental al sentir que elegiste lo que realmente resuena con quien sos.",
      "shadow": "Postergar la definición mantiene abierta la fricción; elegir con franqueza hoy destraba el vínculo o proyecto."
    },
    "sintesis": {
      "light": "El eje de esta Cruz es una elección de verdad: cuando elegís con el corazón lúcido, la energía deja de dividirse.",
      "shadow": "La síntesis exige integridad: salir de la ambivalencia y alinear deseo, palabra y compromiso."
    }
  },
  "7": {
    "nombre": "El Carro",
    "favor": {
      "light": "Contás con empuje veloz, determinación firme y la fuerza necesaria para superar obstáculos y ganar terreno.",
      "shadow": "Tenés combustible de sobra; solo necesitás recalibrar la brújula antes de pisar el acelerador."
    },
    "contra": {
      "light": "Puede jugar en contra la prisa por llegar ya mismo o la tendencia a atropellar tiempos ajenos que van más lento.",
      "shadow": "El obstáculo es la pérdida de dirección, fuerzas internas que tiran en sentidos opuestos o un freno por falta de foco."
    },
    "consejo": {
      "light": "Sostené las riendas con firmeza, marcá un destino concreto y avanzá con decisión sin distraerte en el ruido lateral.",
      "shadow": "Frená un instante para alinear mente y emoción hacia el mismo norte; forzar la marcha en direcciones opuestas solo agota."
    },
    "resultado": {
      "light": "Avance rápido, destrabe concreto y conquista visible del objetivo gracias a tu temple y perseverancia.",
      "shadow": "Sin una dirección unificada, el avance se vuelve errático; corregir el timón hoy devuelve la tracción ganadora."
    },
    "sintesis": {
      "light": "Victoria por foco y voluntad dirigida: el camino se abre delante de quien mantiene las manos firmes en el volante.",
      "shadow": "La síntesis pide primero dirección y luego velocidad: ordenar hacia dónde vas multiplica tu fuerza."
    }
  },
  "8": {
    "nombre": "La Fuerza",
    "favor": {
      "light": "Tu gran ventaja es el temple sereno, la paciencia estratégica y una resiliencia capaz de sostener la presión sin quebrarse.",
      "shadow": "Incluso cansado, conservás una reserva interior enorme que despierta apenas dejás de castigarte con autocrítica."
    },
    "contra": {
      "light": "Juega en contra una situación que demanda mucha paciencia y resistencia antes de mostrar el resultado completo.",
      "shadow": "El freno es el desgaste emocional, la inseguridad momentánea o reaccionar desde el impulso cuando convenía respirar."
    },
    "consejo": {
      "light": "Aplicá firmeza suave: persuadí en vez de forzar, confiá en tu constancia y mantené el corazón calmo frente a la prueba.",
      "shadow": "Recuperá tu energía física, bajá la autoexigencia feroz y tratá tu vulnerabilidad con respeto en vez de ocultarla."
    },
    "resultado": {
      "light": "Superación elegante del desafío, confianza renovada y respeto sólido de quienes rodean la situación.",
      "shadow": "El desgaste amenaza si seguís empujando sin pausa; volver a tu centro hoy asegura que llegues entero al cierre."
    },
    "sintesis": {
      "light": "El poder real de esta Cruz es el dominio sereno: lo suave y constante vence donde la fuerza bruta fracasa.",
      "shadow": "La síntesis es autocompasión activa: cuidar tu temple es el paso previo para recuperar tu poder personal."
    }
  },
  "9": {
    "nombre": "El Ermitaño",
    "favor": {
      "light": "Te favorece la lucidez, la experiencia acumulada y tu capacidad para analizar el panorama con calma y criterio independiente.",
      "shadow": "Tu prudencia natural evita que compres espejismos rápidos o te dejes arrastrar por urgencias ajenas."
    },
    "contra": {
      "light": "Juega en contra la lentitud del proceso o la necesidad de atravesar un tramo en solitario sin aplausos externos.",
      "shadow": "El obstáculo es el aislamiento defensivo, el exceso de desconfianza o quedarte atrapado analizando sin actuar."
    },
    "consejo": {
      "light": "Tomate un espacio de silencio, iluminá los hechos con tu propia linterna y decidí según tu verdad madura.",
      "shadow": "Salí del encierro mental: compartí tu duda con alguien de confianza y contrastá tus pensamientos con la realidad práctica."
    },
    "resultado": {
      "light": "Claridad profunda, respuesta auténtica y una paz interior sólida que orienta con acierto tu próxima etapa.",
      "shadow": "Si prolongás el retiro por miedo a exponerte, la oportunidad se enfría; dar un paso hacia afuera destraba el panorama."
    },
    "sintesis": {
      "light": "La respuesta está en tu sabiduría interior: menos ruido externo y más fidelidad a lo que ya aprendiste.",
      "shadow": "La síntesis equilibra introspección con acción: reflexionar ilumina, aislarse en exceso oscurece."
    }
  },
  "10": {
    "nombre": "La Rueda de la Fortuna",
    "favor": {
      "light": "El ciclo gira a tu favor: hay sincronía, movimiento oportuno y una ventana de cambio que destraba inercias viejas.",
      "shadow": "La ventaja oculta es que nada malo es permanente: el propio movimiento del ciclo ya está preparando un giro nuevo."
    },
    "contra": {
      "light": "Juega en contra la imprevisibilidad del entorno: las piezas se mueven rápido y no todo puede planificarse al milímetro.",
      "shadow": "El obstáculo es resistir un cambio inevitable o repetir un patrón viejo esperando que esta vez salga distinto."
    },
    "consejo": {
      "light": "Aprovechá la ventana abierta con agilidad, adaptate al giro y sumate a la corriente sin miedo a lo nuevo.",
      "shadow": "Detectá qué ciclo repetitivo estás reproduciendo y hacé hoy una jugada diferente para salir de la calesita."
    },
    "resultado": {
      "light": "Giro favorable, oportunidad inesperada y salto hacia una estación más dinámica y provechosa.",
      "shadow": "El cambio llega igual, pero con más fricción si te aferrás al ayer; soltar lo vencido te devuelve el equilibrio."
    },
    "sintesis": {
      "light": "Esta Cruz marca un punto de giro real: flexibilidad y timing son las llaves para capitalizar el cambio de ciclo.",
      "shadow": "La síntesis te recuerda que sos el eje, no el borde de la rueda: cambiá el patrón para cambiar el destino."
    }
  },
  "11": {
    "nombre": "La Justicia",
    "favor": {
      "light": "La verdad, los hechos verificables y la equidad juegan de tu lado: si obraste limpio, la balanza respalda tu postura.",
      "shadow": "Tenés la oportunidad de detectar a tiempo un desbalance y corregirlo antes de que escale."
    },
    "contra": {
      "light": "Juega en contra la exigencia estricta de pruebas, papeles en regla y consecuencias exactas sin atajos posibles.",
      "shadow": "El obstáculo es un acuerdo desparejo, parcialidad externa o evitar asumir tu cuota real de responsabilidad."
    },
    "consejo": {
      "light": "Decidí con cabeza fría, revisá números y contratos al detalle y buscá un trato limpio y recíproco para ambas partes.",
      "shadow": "Corregí el desequilibrio sin postergarlo más y soltá el resentimiento para mirar los hechos con objetividad."
    },
    "resultado": {
      "light": "Resolución justa, acuerdo equilibrado y cierre transparente que ordena cuentas y trae tranquilidad.",
      "shadow": "Dejar cabos sin aclarar genera reclamos posteriores; poner las reglas por escrito hoy blinda el resultado."
    },
    "sintesis": {
      "light": "Causa y efecto en equilibrio exacto: cosechás claridad y justicia en la medida en que actuás con integridad.",
      "shadow": "La síntesis pide recalibrar la balanza: ni ceder de más ni esquivar la verdad incómoda."
    }
  },
  "12": {
    "nombre": "El Colgado",
    "favor": {
      "light": "Tu ventaja es la capacidad de ver lo que nadie más ve cuando frenás y mirás el tablero desde otro ángulo.",
      "shadow": "La demora actual te está mostrando con claridad qué espera o sacrificio ya no merece más de tu tiempo."
    },
    "contra": {
      "light": "Juega en contra una pausa externa o la imposibilidad de apurar un proceso que todavía necesita maduración.",
      "shadow": "El obstáculo es el estancamiento voluntario, el sacrificio unilateral o quedarte colgado de una promesa que no se mueve."
    },
    "consejo": {
      "light": "No fuerces la puerta hoy: cambiá el enfoque, soltá el apuro y dejá que una perspectiva distinta revele la salida.",
      "shadow": "Bajate del sacrificio inútil: dejá de postergarte esperando que el otro cambie y recuperá tu capacidad de elegir."
    },
    "resultado": {
      "light": "Una pausa fecunda que te ahorra un error costoso y desemboca en una solución mucho más inteligente.",
      "shadow": "Si no cortás la espera pasiva, el escenario queda congelado; un cambio voluntario de actitud destraba el final."
    },
    "sintesis": {
      "light": "A veces soltar el forcejeo es el acto más sabio: al cambiar tu mirada, cambia el tablero entero.",
      "shadow": "La síntesis marca el fin de una espera estéril: es hora de volver a pisar tierra firme."
    }
  },
  "13": {
    "nombre": "La Muerte",
    "favor": {
      "light": "Juega a tu favor la capacidad de depuración radical: cerrar lo agotado libera energía inmediata para lo que sí tiene vida.",
      "shadow": "Ya sabés internamente qué etapa terminó; aceptar esa verdad te devuelve poder de decisión."
    },
    "contra": {
      "light": "En contra juega el vértigo natural de toda despedida definitiva y el tramo intermedio antes de ver brotar lo nuevo.",
      "shadow": "El freno es aferrarte a una estructura, hábito o vínculo vencido por miedo al vacío de la transición."
    },
    "consejo": {
      "light": "Cerrá el ciclo con limpieza y dignidad: no mires atrás ni intentes revivir lo que ya cumplió su propósito.",
      "shadow": "Dejá de estirar una despedida inevitable; soltar lo caduco hoy duele menos y libera espacio real para renacer."
    },
    "resultado": {
      "light": "Transformación profunda y renacimiento limpio: el terreno queda despejado para una etapa mucho más auténtica.",
      "shadow": "Resistir el corte solo alarga el desgaste; aceptar la renovación convierte el cierre en alivio concreto."
    },
    "sintesis": {
      "light": "Esta Cruz anuncia un cambio de piel definitivo: dejar morir lo viejo es la puerta exacta de tu próxima expansión.",
      "shadow": "La síntesis pide coraje para soltar: nada nuevo puede entrar mientras sostengas con las dos manos lo que ya pasó."
    }
  },
  "14": {
    "nombre": "La Templanza",
    "favor": {
      "light": "Te favorecen el equilibrio, la diplomacia, la sanación progresiva y la habilidad de integrar intereses distintos en armonía.",
      "shadow": "Tu búsqueda de paz interior es una brújula clara para detectar qué exceso te está sacando de eje."
    },
    "contra": {
      "light": "Juega en contra la necesidad de paciencia: esta alquimia no responde a soluciones instantáneas ni atajos.",
      "shadow": "El freno es la impaciencia, los extremos emocionales o mezclar prioridades incompatibles que te drenan."
    },
    "consejo": {
      "light": "Dosificá tu energía, buscá el punto medio y avanzá con paso constante sin caer en el todo o nada.",
      "shadow": "Bajá un cambio, simplificá tu agenda y recuperá tu ritmo natural antes de tomar medidas drásticas."
    },
    "resultado": {
      "light": "Síntesis armónica, alivio sostenido y acuerdos duraderos donde las piezas encajan con naturalidad.",
      "shadow": "El apuro o el exceso desordenan el cierre; restaurar la medida justa te devuelve un desenlace estable."
    },
    "sintesis": {
      "light": "La llave es la alquimia del equilibrio: paciencia inteligente y proporción convierten la tensión en paz productiva.",
      "shadow": "La síntesis te pide moderación activa: salir de los extremos para recuperar claridad y bienestar."
    }
  },
  "15": {
    "nombre": "El Diablo",
    "favor": {
      "light": "Contás con magnetismo intenso, ambición potente y capacidad real para generar resultados materiales si mantenés el mando.",
      "shadow": "Gran ventaja en Sombra: estás empezando a ver la trampa con claridad y ya tenés las manos libres para soltar la cadena."
    },
    "contra": {
      "light": "Juega en contra una tentación engañosa, un apego intenso o un acuerdo con letra chica que puede costarte tu autonomía.",
      "shadow": "El obstáculo es la inercia de un hábito, miedo a la escasez o vínculo dependiente del que te cuesta terminar de despegarte."
    },
    "consejo": {
      "light": "Revisá la letra chica, reconocé tus deseos sin ingenuidad y no vendas tu paz ni tu libertad por una gratificación rápida.",
      "shadow": "Cortá hoy con la atadura que ya identificaste: tenés más fuerza para recuperar tu independencia de la que creías."
    },
    "resultado": {
      "light": "Atracción y ganancia material posibles, pero condicionadas a que conserves límites firmes y no cedas el control.",
      "shadow": "Desenlace liberador: rompés una dinámica limitante y recuperás soberanía sobre tu tiempo, tu energía y tus decisiones."
    },
    "sintesis": {
      "light": "La Cruz pone a prueba tu soberanía: disfrutá tu ambición y tu poder, pero siempre con las llaves en tu mano.",
      "shadow": "La síntesis celebra la liberación: ver con lucidez qué te ataba es el primer paso firme hacia tu libertad."
    }
  },
  "16": {
    "nombre": "La Torre",
    "favor": {
      "light": "A tu favor juega la verdad sin filtros: una sacudida despeja de golpe una ilusión que te habría costado mucho más sostener.",
      "shadow": "Tu ventaja es percibir las grietas a tiempo: todavía podés desarmar voluntariamente lo frágil antes de que caiga solo."
    },
    "contra": {
      "light": "El obstáculo es un imprevisto brusco o la caída de una suposición que dabas por segura en tu plan.",
      "shadow": "El freno es tapar grietas evidentes por miedo a una crisis, acumulando una presión que tarde o temprano estalla."
    },
    "consejo": {
      "light": "Aceptá la verdad que emerge, soltá lo que se derrumba sin aferrarte a escombros y reconstruí sobre cimientos honestos.",
      "shadow": "Adelantate al sacudón: tené la conversación pendiente o hacé el recorte necesario por decisión propia hoy."
    },
    "resultado": {
      "light": "Quiebre revelador que limpia el tablero de lo falso y te deja con una libertad y claridad imposibles en la estructura anterior.",
      "shadow": "Sacudida atenuada pero necesaria: cuanto antes sueltes lo artificial, más suave y provechoso será el nuevo comienzo."
    },
    "sintesis": {
      "light": "La verdad libera aunque sacuda: solo cae aquello que ya no tenía base real para sostener tu futuro.",
      "shadow": "La síntesis te da el mando de la reforma: cambiar por elección propia evita que las circunstancias te empujen."
    }
  },
  "17": {
    "nombre": "La Estrella",
    "favor": {
      "light": "Juegan a tu favor la inspiración limpia, la esperanza lúcida, la buena reputación y un clima de sanación genuina.",
      "shadow": "Tu vocación y tu norte siguen intactos detrás del cansancio pasajero; volver a conectar con ellos te reaviva."
    },
    "contra": {
      "light": "Puede jugar en contra idealizar demasiado el horizonte sin bajar la visión a acciones concretas de esta semana.",
      "shadow": "El obstáculo es el desánimo, la duda sobre tu propio brillo o compararte con caminos que no son el tuyo."
    },
    "consejo": {
      "light": "Confiá en tu norte, mostrate con autenticidad y sostené la visión a largo plazo sin achicarte por miedo.",
      "shadow": "Cuidá tu entusiasmo como un tesoro, soltá el cinismo y date permiso para volver a creer en un resultado limpio."
    },
    "resultado": {
      "light": "Alivio real, claridad sostenida y apertura de un ciclo luminoso donde recuperás fe, calma y propósito.",
      "shadow": "El resultado sigue siendo positivo, aunque más gradual; recuperar tu confianza interior acelera su llegada."
    },
    "sintesis": {
      "light": "Estrella guía sobre toda la Cruz: estás en un camino de sanación, transparencia y sentido verdadero.",
      "shadow": "La síntesis te recuerda no apagar tu propia luz por impaciencia: el horizonte está más despejado de lo que hoy sentís."
    }
  },
  "18": {
    "nombre": "La Luna",
    "favor": {
      "light": "Tu sensibilidad, tus sueños y tu percepción sutil detectan corrientes profundas que la lógica superficial no ve.",
      "shadow": "Buena señal en Sombra: la niebla empieza a levantarse y pronto vas a distinguir qué era real y qué era solo temor."
    },
    "contra": {
      "light": "Juega en contra la falta de visibilidad completa, los rumores o las emociones cambiantes que nublan el juicio.",
      "shadow": "El obstáculo es el autoengaño, la ansiedad proyectada al futuro o información confusa que distorsiona el tablero."
    },
    "consejo": {
      "light": "Avanzá paso a paso sin asumir escenarios catastróficos; verificá cada dato antes de comprometerte de lleno.",
      "shadow": "Contrastá tus temores con hechos objetivos y sacá a la luz las suposiciones silenciosas que hoy te quitan paz."
    },
    "resultado": {
      "light": "Etapa de tránsito delicado donde la verdad se revela de a poco; la prudencia te permite cruzar el bosque a salvo.",
      "shadow": "Desenlace de esclarecimiento: caen las dudas, se despejan malentendidos y recuperás suelo firme para decidir."
    },
    "sintesis": {
      "light": "Navegá la incertidumbre con intuición despierta y calma: no todo lo que asusta en la sombra es peligro real.",
      "shadow": "La síntesis anuncia claridad cercana: al nombrar el miedo y pedir datos concretos, la niebla pierde poder."
    }
  },
  "19": {
    "nombre": "El Sol",
    "favor": {
      "light": "Tenés a favor la claridad absoluta, la vitalidad, la transparencia y el respaldo abierto de las circunstancias.",
      "shadow": "El fondo del escenario sigue siendo favorable y vital; solo pide paciencia con una demora menor y humildad lúcida."
    },
    "contra": {
      "light": "Puede jugar en contra la exposición excesiva o un optimismo apurado que pase por alto un detalle operativo.",
      "shadow": "El freno es el orgullo, la necesidad de aprobación constante o frustrarte porque el éxito tarda un poco más de lo planeado."
    },
    "consejo": {
      "light": "Actuá con transparencia total, celebrá tus fortalezas sin esconderte y compartí tu entusiasmo con generosidad.",
      "shadow": "Bajá un punto el ego, agradecé los avances reales que ya lograste y cuidá los detalles técnicos sin perder la alegría."
    },
    "resultado": {
      "light": "Éxito claro, alegría genuina y resolución transparente que disipa las dudas y corona el ciclo con plenitud.",
      "shadow": "Desenlace positivo con leve demora o matiz práctico: cuando soltás la exigencia de perfección, el logro brilla igual."
    },
    "sintesis": {
      "light": "Luz plena sobre tu decisión: transparencia, energía alta y victoria limpia respaldan tu paso.",
      "shadow": "La síntesis confirma un buen horizonte que madura mejor con humildad, paciencia y disfrute del proceso."
    }
  },
  "20": {
    "nombre": "El Juicio",
    "favor": {
      "light": "Juega a tu favor un despertar lúcido, una segunda oportunidad valiosa y la madurez para responder desde un nivel superior.",
      "shadow": "La revisión honesta de tus experiencias pasadas ya te dio la lección exacta que necesitabas para no repetir errores."
    },
    "contra": {
      "light": "En contra pesa la magnitud de la decisión: responder al llamado implica dejar atrás definitivamente una versión vieja de vos.",
      "shadow": "El obstáculo es la culpa excesiva, el miedo a ser juzgado o postergar una definición que sabés impostergable."
    },
    "consejo": {
      "light": "Respondé al llamado con determinación, perdoná el pasado y animate a dar el salto de nivel que esta etapa te propone.",
      "shadow": "Soltá la autocrítica paralizante: el error de ayer no te define si hoy elegís con conciencia renovada."
    },
    "resultado": {
      "light": "Renovación decisiva, noticia liberadora y cierre absoluto de un capítulo viejo para iniciar uno más alto.",
      "shadow": "Si seguís dudando por miedo al veredicto ajeno, la oportunidad se posterga; definir hoy activa el renacimiento."
    },
    "sintesis": {
      "light": "Un llamado de renovación atraviesa tu Cruz: absolvé el ayer y respondé con altura a la puerta que se abre.",
      "shadow": "La síntesis pide indulgencia y decisión: dejar de juzgarte te devuelve la fuerza para avanzar."
    }
  },
  "21": {
    "nombre": "El Mundo",
    "favor": {
      "light": "Tenés a favor la visión global, el recorrido cumplido y la madurez exacta para coronar esta etapa con éxito completo.",
      "shadow": "Ya recorriste casi todo el camino: estás mucho más cerca de la línea de meta de lo que te hace creer el cansancio."
    },
    "contra": {
      "light": "Juega en contra la exigencia de cerrar bien los últimos detalles para que el logro sea sólido y sostenible.",
      "shadow": "El freno es un cabo suelto sin cerrar, el miedo al cierre de etapa o la costumbre de detenerte justo antes de culminar."
    },
    "consejo": {
      "light": "Pensá en grande, celebrá la integración de lo aprendido y proyectá tu paso hacia horizontes más amplios.",
      "shadow": "Atá el último cabo pendiente y terminá lo que empezaste antes de abrir frentes nuevos; ahí está la llave del cierre."
    },
    "resultado": {
      "light": "Culminación magistral, logro redondo y apertura de horizontes más amplios con sensación genuina de plenitud.",
      "shadow": "El cierre exitoso está al alcance, pero exige terminar un detalle final; completarlo desbloquea la recompensa total."
    },
    "sintesis": {
      "light": "Cierre perfecto de ciclo y expansión: todas las piezas de tu Cruz encajan para llevarte a un escenario más grande.",
      "shadow": "La síntesis es terminar el último tramo con excelencia: cerrar bien hoy abre el próximo mundo mañana."
    }
  }
};

  var DEFAULT_CHECKOUT = {
    enabled: true,
    eyebrow: "✦ Profundización Privada del Concilio del Velo Astral",
    title: "¿Esta decisión define tus próximos meses?",
    description:
      "Llevate gratis tu Dossier PDF con el Plan Táctico de 72 Horas. Y si necesitás bajar esta Tirada en Cruz a un diagnóstico personalizado sobre tu caso exacto (amor, acuerdos o negocio), el Concilio prepara tu lectura privada extendida.",
    primaryLabel: "Descargar / Imprimir Dossier PDF Gratis",
    secondaryLabel: "",
    secondaryUrl: ""
  };

  function resolveElement(card) {
    if (!card) return "Aire";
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
    return MAJOR_ELEMENTS[Number(card.id)] || "Aire";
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
      if (isNaN(maj)) return 22;
      return maj === 0 ? 22 : maj; // En reducción marsellesa El Loco vale 22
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

  // Cálculo Teosófico Marsellés de las 4 cartas exteriores -> Arcano Mayor (0..21)
  function computeTheosophicalReduction(outerFour) {
    var nums = outerFour.map(getCardNumericValue);
    var sum = nums.reduce(function (acc, n) { return acc + n; }, 0);
    var steps = [nums.join(" + ") + " = " + sum];
    var reduced = sum;
    while (reduced > 22) {
      var digits = String(reduced).split("").map(Number);
      var next = digits.reduce(function (a, b) { return a + b; }, 0);
      steps.push(digits.join(" + ") + " = " + next);
      reduced = next;
    }
    var arcanaId = reduced === 22 ? 0 : reduced; // 22 equivale a El Loco (0)
    var info = MAJOR_NAMES[arcanaId] || { numeral: String(reduced), name: "El Loco" };
    var ext = (typeof window !== "undefined" && window.DATOS_CRUZ_SIMPLE_EXT) || null;
    var sealRec = (ext && ext.sellosTeosoficos && ext.sellosTeosoficos[String(arcanaId)]) || null;
    return {
      values: nums,
      rawSum: sum,
      reducedNumber: reduced,
      arcanaId: arcanaId,
      numeral: info.numeral,
      name: info.name,
      formula: steps.join(" → "),
      archetype: sealRec ? sealRec.arquetipo : "",
      interpretation: sealRec ? sealRec.clave : ""
    };
  }

  function firstSentence(text, maxLen) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    var limit = maxLen || 235;
    if (clean.length <= limit) return clean;
    var cut = clean.slice(0, limit);
    var dot = cut.lastIndexOf(".");
    if (dot > 80) return cut.slice(0, dot + 1);
    return cut.replace(/\s+\S*$/, "") + "...";
  }

  function getDomainSnippet(card, domainId) {
    var d = card && card.domains ? card.domains : {};
    if (domainId === "love" && d.love) return d.love;
    if (domainId === "work" && d.work) return d.work;
    if (domainId === "money" && (d.money || d.work)) return d.money || d.work;
    if (domainId === "purpose" && d.spirit) return d.spirit;
    return "";
  }

  function buildPositionalReading(card, pos, domainId) {
    var isRev = Boolean(card && card.isReversed);
    var domTxt = getDomainSnippet(card, domainId);

    // 1. Texto de autor para los 22 Arcanos Mayores en las 5 posiciones
    if (isMajorCard(card)) {
      var rec = ARCANOS_CRUZ[String(Number(card.id))];
      if (rec && rec[pos.key]) {
        var bespoke = isRev ? rec[pos.key].shadow : rec[pos.key].light;
        if (bespoke) {
          if (domainId && domainId !== "general" && domTxt && (pos.key === "consejo" || pos.key === "resultado")) {
            var dm = DOMAINS.find(function (d) { return d.id === domainId; });
            return bespoke + (dm ? (" En " + dm.shortLabel + ": ") : " ") + firstSentence(domTxt, 185);
          }
          return bespoke;
        }
      }
    }

    // 2. Motor enriquecido para los 56 Arcanos Menores (Palo × Posición + Rango + Dominio)
    var ext = (typeof window !== "undefined" && window.DATOS_CRUZ_SIMPLE_EXT) || null;
    var el = resolveElement(card);
    var suitLens = (ext && ext.palosPosicion && ext.palosPosicion[el] && ext.palosPosicion[el][pos.key])
      ? (isRev ? ext.palosPosicion[el][pos.key].shadow : ext.palosPosicion[el][pos.key].light)
      : "";
    var numRank = getCardNumericValue(card);
    var rankHint = (ext && ext.rangosMenores && ext.rangosMenores[String(numRank)]) || "";

    var core = "";
    if (pos.key === "contra") {
      core = isRev ? (card.theIllusion || card.theWound || card.meaning || "") : (card.lightAndShadow || card.meaning || "");
    } else if (pos.key === "consejo") {
      var act = card.theAlchemy || card.actionOracle;
      core = (act && act.command ? (act.command + " ") : "") + (card.counsel || domTxt || card.meaning || "");
    } else if (pos.key === "sintesis") {
      core = (card.oracleVoice ? (firstSentence(card.oracleVoice, 180) + " ") : "") + (card.counsel || card.meaning || "");
    } else {
      core = domTxt || card.meaning || "";
    }

    if (suitLens) {
      var detail = firstSentence(core, 210);
      return suitLens + (rankHint ? (" " + rankHint) : "") + (detail ? (" " + detail) : "");
    }

    var lens = isRev ? pos.lensShadow : pos.lensLight;
    var body = firstSentence(core, 310);
    if (!body) body = card.subtitle || "Un símbolo clave orienta esta dirección de la Cruz.";
    return lens + " " + body;
  }

  function describeElementPair(elA, elB) {
    if (elA === elB) {
      return {
        tag: "Resonancia Pura (" + elA + ")",
        summary: "Ambas cartas vibran en " + elA + ", intensificando el pulso de este eje sin distracciones."
      };
    }
    var pair = [elA, elB].sort().join("-");
    if (pair === "Aire-Fuego") return { tag: "Chispa y Lucidez (Aire + Fuego)", summary: "Ideas rápidas y acción decidida se potencian: excelente combinación para destrabar situaciones." };
    if (pair === "Agua-Tierra") return { tag: "Terreno Fértil (Agua + Tierra)", summary: "Intuición y concreción trabajan juntas: lo que sentís puede tomar forma real y duradera." };
    if (pair === "Agua-Fuego") return { tag: "Vapor Creativo (Fuego + Agua)", summary: "Choque entre impulso y emoción: requiere templanza para canalizar el calor sin quemarte." };
    if (pair === "Aire-Tierra") return { tag: "Diseño Realista (Aire + Tierra)", summary: "La estrategia mental baja a números y hechos medibles: exige orden y paciencia." };
    if (pair === "Fuego-Tierra") return { tag: "Forja Sólida (Fuego + Tierra)", summary: "Empuje contra resistencia material: la constancia vence al apuro." };
    return { tag: "Diálogo Sutil (Aire + Agua)", summary: "Razón y sensibilidad negocian: escuchá tu corazonada sin perder criterio objetivo." };
  }

  function computeCardFavorScore(card) {
    if (!card) return 0;
    var isRev = Boolean(card.isReversed);
    // Usa pesos de DATOS_SINO si es Mayor y está cargado
    if (isMajorCard(card) && typeof window !== "undefined" && window.DATOS_SINO) {
      var rec = window.DATOS_SINO[String(Number(card.id))];
      if (rec) {
        var face = isRev ? rec.lunar : rec.solar;
        if (face && typeof face.weight === "number") return face.weight;
      }
    }
    return isRev ? -1 : 1;
  }

  function buildBalanceAndAxes(items, domainMeta, reduction) {
    var favor = items[0], contra = items[1], consejo = items[2], resultado = items[3], sintesis = items[4];

    // Medidor de Balanza (0 a 100%, 50% = equilibrio)
    var sFavor = computeCardFavorScore(favor.card);
    var sContra = computeCardFavorScore(contra.card);
    var sRes = computeCardFavorScore(resultado.card);
    var sSint = computeCardFavorScore(sintesis.card);

    // En posición II (En Contra), una carta en Sombra o negativa pesa más como resistencia
    var favorForce = Math.max(0, 2 + sFavor) + Math.max(0, 1 + sRes * 0.6) + Math.max(0, 1 + sSint * 0.5);
    var frictionForce = (contra.isReversed ? 2.6 : 1.7) + (sContra < 0 ? Math.abs(sContra) * 0.7 : 0.4) + (resultado.isReversed ? 1.4 : 0.3);
    var totalF = Math.max(1, favorForce + frictionForce);
    var favorPercent = Math.round(Math.max(18, Math.min(88, (favorForce / totalF) * 100)));

    var balanceLabel = "";
    var balanceCode = "BALANCED";
    if (favorPercent >= 66) {
      balanceLabel = "Viento a Favor (" + favorPercent + "%)";
      balanceCode = "FAVORABLE";
    } else if (favorPercent >= 52) {
      balanceLabel = "Ventaja Estratégica (" + favorPercent + "%)";
      balanceCode = "SLIGHT_FAVOR";
    } else if (favorPercent >= 40) {
      balanceLabel = "Equilibrio Tenso (" + favorPercent + "%)";
      balanceCode = "BALANCED";
    } else {
      balanceLabel = "Fricción Dominante (" + favorPercent + "%)";
      balanceCode = "FRICTION";
    }

    var elHoriz = describeElementPair(favor.element, contra.element);
    var elVert = describeElementPair(consejo.element, resultado.element);

    var extC = (typeof window !== "undefined" && window.DATOS_CRUZ_SIMPLE_EXT && window.DATOS_CRUZ_SIMPLE_EXT.matrizChoque) || null;
    var choqueExtra = "";
    if (extC) {
      var contraNum = !contra.isMajor ? getCardNumericValue(contra.card) : 0;
      if (favor.isMajor && contra.isMajor) choqueExtra = extC.mayorVsMayor;
      else if (contraNum >= 11 && contraNum <= 14) choqueExtra = extC.corteEnContra;
      else if (!favor.isReversed && contra.isReversed) choqueExtra = extC.luzVsSombra;
      else if (favor.isReversed && !contra.isReversed) choqueExtra = extC.sombraVsLuz;
      else if (!favor.isReversed && !contra.isReversed) choqueExtra = extC.luzVsLuz;
      else choqueExtra = extC.sombraVsSombra;
    }

    var axes = [
      {
        id: "eje-horizontal",
        code: "EJE HORIZONTAL • I ↔ II",
        title: "A Favor vs. En Contra",
        cardsLabel: favor.card.name + " ↔ " + contra.card.name,
        tag: elHoriz.tag,
        text:
          "Tu palanca (" + favor.card.name + (favor.isReversed ? " en Sombra" : " en Luz") +
          ") se enfrenta hoy a la fricción de " + contra.card.name + (contra.isReversed ? " invertida" : " al derecho") + ". " +
          (choqueExtra ? (choqueExtra + " ") : "") + elHoriz.summary
      },
      {
        id: "eje-vertical",
        code: "EJE VERTICAL • III ↕ IV",
        title: "El Consejo y su Resultado",
        cardsLabel: consejo.card.name + " → " + resultado.card.name,
        tag: elVert.tag,
        text:
          "Aplicar el criterio de " + consejo.card.name + " conduce el tablero hacia " + resultado.card.name +
          (resultado.isReversed
            ? " (en Sombra: muestra un aviso temprano para ajustar tu maniobra y mejorar el cierre)."
            : " (en Luz: confirma que el movimiento aconsejado consolida un desenlace claro en " + domainMeta.label + ").") +
          " " + elVert.summary
      }
    ];

    return {
      favorPercent: favorPercent,
      balanceLabel: balanceLabel,
      balanceCode: balanceCode,
      axes: axes,
      reduction: reduction
    };
  }

  function buildTacticalPlan72h(items, domainMeta) {
    var c1 = items[0].card, c2 = items[1].card, c3 = items[2].card, c5 = items[4].card;
    var act3 = c3.theAlchemy || c3.actionOracle || {};
    var act5 = c5.theAlchemy || c5.actionOracle || {};

    return {
      step1Title: "1. Apalancá tu Ventaja (" + c1.name + ")",
      step1Text: firstSentence(getDomainSnippet(c1, domainMeta.id) || c1.counsel || c1.meaning, 180),
      step2Title: "2. Desactivá el Freno (" + c2.name + ")",
      step2Text: firstSentence((c2.theAlchemy && c2.theAlchemy.prohibition) || c2.theIllusion || c2.lightAndShadow || c2.counsel, 180),
      step3Title: "3. Ejecutá el Consejo en 72h (" + c3.name + ")",
      step3Text: firstSentence(act3.command || c3.counsel || c3.meaning, 190),
      talismanPhrase: act5.talismanPhrase || act3.talismanPhrase || c5.counsel || ("Decido con lucidez bajo el signo de " + c5.name + "."),
      psychomagicAct: act5.psychomagicAct || act3.psychomagicAct ||
        ("Escribí en dos columnas tu ventaja (" + c1.name + ") y tu freno (" + c2.name + "), tachá el freno con una línea firme y anotá debajo una acción concreta de " + c3.name + " para cumplir en las próximas 72 horas.")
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

  function checkCompulsion(question, domainId) {
    var list = safeReadJson(HISTORY_KEY, []);
    if (!Array.isArray(list) || !list.length) return { triggered: false };
    var now = Date.now();
    var recent = list.filter(function (item) { return now - (item.timestamp || 0) < 15 * 60 * 1000; });
    if (!recent.length) return { triggered: false };
    var qNorm = String(question || "").trim().toLowerCase();
    var same = recent.some(function (r) {
      return (qNorm && r.question && r.question.toLowerCase() === qNorm) || r.domain === domainId;
    });
    if (recent.length >= 2 || same) {
      return {
        triggered: true,
        message: "Acabás de consultar La Tirada en Cruz sobre este tema hace unos minutos. Dejá decantar el consejo y el plan de 72 horas antes de volver a barajar la misma duda."
      };
    }
    return { triggered: false };
  }

  function recordHistory(synthesis) {
    var list = safeReadJson(HISTORY_KEY, []);
    if (!Array.isArray(list)) list = [];
    list.unshift({
      timestamp: synthesis.timestamp,
      domain: synthesis.domain,
      question: synthesis.question,
      center: synthesis.items[4] ? synthesis.items[4].card.name : ""
    });
    safeWriteJson(HISTORY_KEY, list.slice(0, MAX_HISTORY));
  }

  function recordInDiary(synthesis) {
    try {
      var data = safeReadJson(DIARY_KEY, { entries: [] });
      var entries = Array.isArray(data.entries) ? data.entries : [];
      var entry = {
        id: "lectura_" + synthesis.timestamp + "_" + Math.floor(Math.random() * 10000),
        type: "cruz_simple",
        method: synthesis.method || "drawn",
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
        domain: synthesis.domain || "general",
        domainLabel: synthesis.domainMeta ? synthesis.domainMeta.label : "Decisión General",
        arcTitle: synthesis.verdict.arcTitle,
        arcBadge: synthesis.verdict.arcBadge,
        summary: synthesis.verdict.narrativeSynthesis,
        closingAdvice: synthesis.plan72h.talismanPhrase,
        verdictLabel: "Tirada en Cruz • " + synthesis.items[4].card.name,
        note: ""
      };
      safeWriteJson(DIARY_KEY, { entries: [entry].concat(entries).slice(0, MAX_DIARY) });
      return entry;
    } catch (e) {
      return null;
    }
  }

  function buildCrossSynthesis(cards, options) {
    if (!Array.isArray(cards) || cards.length < 5) return null;
    var opts = options || {};
    var domainId = opts.domain || "general";
    var domainMeta = DOMAINS.find(function (d) { return d.id === domainId; }) || DOMAINS[0];
    var question = String(opts.question || "").trim();
    var method = opts.method === "theosophical" ? "theosophical" : "drawn";

    var items = POSITIONS.map(function (pos, idx) {
      var card = cards[idx];
      var el = resolveElement(card);
      var isRev = Boolean(card && card.isReversed);
      return {
        index: idx,
        position: pos,
        card: card,
        isReversed: isRev,
        isMajor: isMajorCard(card),
        element: el,
        elementColor: ELEMENT_COLORS[el] || "#fde047",
        readingText: buildPositionalReading(card, pos, domainId)
      };
    });

    var reduction = computeTheosophicalReduction(cards.slice(0, 4));
    var balance = buildBalanceAndAxes(items, domainMeta, reduction);
    var plan72h = buildTacticalPlan72h(items, domainMeta);
    var lightsCount = items.filter(function (it) { return !it.isReversed; }).length;
    var centerCard = items[4].card;
    var outcomeCard = items[3].card;

    var arcTitle = balance.balanceCode === "FAVORABLE"
      ? ("Camino Despejado bajo " + centerCard.name)
      : balance.balanceCode === "SLIGHT_FAVOR"
        ? ("Ventaja Decisiva hacia " + outcomeCard.name)
        : balance.balanceCode === "BALANCED"
          ? ("Encrucijada de Precisión en " + centerCard.name)
          : ("Ajuste Estratégico antes de Avanzar (" + centerCard.name + ")");

    var arcBadge = balance.balanceLabel + " • " + lightsCount + "/5 en Luz";

    var narrativeSynthesis =
      "Tu Tirada en Cruz en " + domainMeta.label + " contrapone " + items[0].card.name + " a favor frente a " + items[1].card.name +
      " en contra. Siguiendo el consejo de " + items[2].card.name + ", el tablero proyecta " + outcomeCard.name +
      (items[3].isReversed ? " (en Sombra, pidiendo ajuste fino)" : " (en Luz)") +
      ", todo sintetizado en el centro por " + centerCard.name +
      ". Además, la reducción teosófica de las cuatro direcciones (" + reduction.formula + ") revela el sello oculto de " +
      reduction.numeral + " · " + reduction.name + ".";

    var masterPattern = (function detectMasterPattern() {
      var extP = (typeof window !== "undefined" && window.DATOS_CRUZ_SIMPLE_EXT && window.DATOS_CRUZ_SIMPLE_EXT.patronesMaestros) || null;
      if (!extP) return null;
      var majorsN = items.filter(function (it) { return it.isMajor; }).length;
      var shadowsN = items.filter(function (it) { return it.isReversed; }).length;
      var courtsN = items.filter(function (it) {
        if (it.isMajor) return false;
        var v = getCardNumericValue(it.card);
        return v >= 11 && v <= 14;
      }).length;
      var acesN = items.filter(function (it) {
        return !it.isMajor && getCardNumericValue(it.card) === 1;
      }).length;
      var elCounts = { Fuego: 0, Agua: 0, Aire: 0, Tierra: 0 };
      items.forEach(function (it) { if (elCounts[it.element] !== undefined) elCounts[it.element] += 1; });

      if (majorsN >= 3 && extP.destinoMayor) return extP.destinoMayor;
      if (acesN >= 2 && extP.semillaNueva) return extP.semillaNueva;
      if (courtsN >= 2 && extP.tercerosEnJuego) return extP.tercerosEnJuego;
      if (shadowsN >= 4 && extP.alquimiaSombra) return extP.alquimiaSombra;
      if (elCounts.Agua >= 3 && extP.mareaEmocional) return extP.mareaEmocional;
      if (elCounts.Aire >= 3 && extP.tormentaMental) return extP.tormentaMental;
      if (elCounts.Fuego >= 3 && extP.impulsoFuego) return extP.impulsoFuego;
      if (elCounts.Tierra >= 3 && extP.anclajeMaterial) return extP.anclajeMaterial;
      return extP.equilibrioVivo || null;
    })();

    var synthesis = {
      timestamp: Date.now(),
      method: method,
      domain: domainId,
      domainMeta: domainMeta,
      question: question,
      items: items,
      reduction: reduction,
      balance: balance,
      axes: balance.axes,
      masterPattern: masterPattern,
      plan72h: plan72h,
      lightsCount: lightsCount,
      verdict: {
        arcTitle: arcTitle,
        arcBadge: arcBadge,
        narrativeSynthesis: narrativeSynthesis,
        timing: (outcomeCard.correspondences && outcomeCard.correspondences.tarotTiming) ||
          (centerCard.correspondences && centerCard.correspondences.tarotTiming) ||
          "Evolución concreta visible en las próximas 2 a 6 semanas."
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

  window.CruzSimpleOracleEngine = {
    POSITIONS: POSITIONS,
    DOMAINS: DOMAINS,
    ELEMENT_COLORS: ELEMENT_COLORS,
    MAJOR_NAMES: MAJOR_NAMES,
    resolveElement: resolveElement,
    computeTheosophicalReduction: computeTheosophicalReduction,
    checkCompulsion: checkCompulsion,
    buildCrossSynthesis: buildCrossSynthesis,
    getCheckoutConfig: getCheckoutConfig
  };
})();
