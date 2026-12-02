// ============================================================================
// ARCHIVO: datos_cartas/datos_cruz_celta.js
// Motor de Datos, Ejes Cruzados, Balance Elemental y Veredicto Maestro
// para "La Cruz Celta" (10 Cartas) — Oráculo del Velo Astral
// Compatible con los 78 Arcanos (22 Mayores + 56 Menores), Luz/Sombra y file:///
// ============================================================================
(function initCruzCeltaData() {
  "use strict";

  var HISTORY_KEY = "velo_astral_cruz_celta_history_v1";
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
    wands: "Fuego",
    bastos: "Fuego",
    cups: "Agua",
    copas: "Agua",
    swords: "Aire",
    espadas: "Aire",
    pentacles: "Tierra",
    oros: "Tierra"
  };

  var DOMAINS = [
    { id: "general", label: "Panorama Integral", shortLabel: "General", sigil: "✦" },
    { id: "love", label: "Amor y Vínculos", shortLabel: "Amor", sigil: "♥" },
    { id: "work", label: "Trabajo y Vocación", shortLabel: "Trabajo", sigil: "⚔" },
    { id: "money", label: "Dinero y Patrimonio", shortLabel: "Dinero", sigil: "◈" },
    { id: "purpose", label: "Propósito y Evolución", shortLabel: "Propósito", sigil: "❂" }
  ];

  // Las 10 Posiciones Canónicas de la Cruz Celta (Rider-Waite-Smith 1909)
  var POSITIONS = [
    {
      index: 0,
      numeral: "I",
      key: "heart",
      group: "cruz",
      label: "El Corazón del Asunto",
      shortLabel: "Presente",
      esotericTitle: "El Centro Vivo",
      subtitle: "La energía exacta que te envuelve hoy y define el núcleo de tu consulta.",
      lensLight: "En el centro de tu Cruz, esta carta muestra la fuerza viva que ya está operando a tu favor en este instante:",
      lensShadow: "En el centro de tu Cruz (en Sombra), señala el nudo exacto que hoy absorbe tu atención y pide orden interno:"
    },
    {
      index: 1,
      numeral: "II",
      key: "cross",
      group: "cruz",
      crossed: true,
      label: "Lo que Cruza",
      shortLabel: "Desafío",
      esotericTitle: "El Eje de Fricción o Catalizador",
      subtitle: "Colocada horizontalmente sobre el centro: el obstáculo inmediato o la fuerza complementaria que tensiona el presente.",
      lensLight: "Cruzando tu presente en ángulo recto, esta carta actúa como un catalizador exigente que te obliga a responder con altura:",
      lensShadow: "Cruzando tu presente en Sombra, expone el freno o la resistencia concreta que hoy choca contra tu avance:"
    },
    {
      index: 2,
      numeral: "III",
      key: "root",
      group: "cruz",
      label: "La Raíz Inconsciente",
      shortLabel: "Raíz",
      esotericTitle: "El Suelo Profundo",
      subtitle: "Lo que sostiene la escena desde abajo: memoria emocional, motivación oculta o cimiento real.",
      lensLight: "En la base de la Cruz, esta energía revela el cimiento profundo y el recurso genuino desde el cual estás construyendo:",
      lensShadow: "En la base inconsciente (en Sombra), saca a la luz una herida vieja, un apego o una creencia silenciosa que condiciona tus pasos:"
    },
    {
      index: 3,
      numeral: "IV",
      key: "past",
      group: "cruz",
      label: "El Pasado Reciente",
      shortLabel: "Pasado",
      esotericTitle: "La Estela que Cede",
      subtitle: "Los hechos, decisiones o climas recientes que te trajeron hasta acá y empiezan a quedar atrás.",
      lensLight: "A tus espaldas recientes, esta carta marca el impulso o aprendizaje que abrió la puerta al escenario actual:",
      lensShadow: "En tu pasado cercano (en Sombra), señala un asunto mal cerrado o un desgaste reciente cuya inercia todavía se siente:"
    },
    {
      index: 4,
      numeral: "V",
      key: "crown",
      group: "cruz",
      label: "La Corona",
      shortLabel: "Meta",
      esotericTitle: "El Horizonte Consciente",
      subtitle: "Lo más alto a lo que apunta tu mente hoy: tu propósito explícito o el mejor potencial visible.",
      lensLight: "Coronando la Cruz, esta carta dibuja la meta consciente y el techo luminoso al que podés aspirar si sostenés el foco:",
      lensShadow: "En la Corona (en Sombra), advierte sobre una expectativa irreal, una meta inflada o una duda que nubla tu dirección:"
    },
    {
      index: 5,
      numeral: "VI",
      key: "near_future",
      group: "cruz",
      label: "El Futuro Próximo",
      shortLabel: "Próximo",
      esotericTitle: "El Umbral Inmediato",
      subtitle: "El próximo movimiento concreto que entra en escena en los días o semanas que siguen.",
      lensLight: "Delante de vos en el corto plazo, el tablero se abre con esta corriente concreta:",
      lensShadow: "En el horizonte inmediato (en Sombra), anticipa una prueba o demora próxima que podrás sortear si te adelantás hoy:"
    },
    {
      index: 6,
      numeral: "VII",
      key: "attitude",
      group: "baculo",
      label: "Tu Actitud",
      shortLabel: "Actitud",
      esotericTitle: "La Postura del Consultante",
      subtitle: "Cómo te estás parando frente a la situación, qué poder reconocés en vos y desde dónde actuás.",
      lensLight: "En la base del Báculo, tu postura personal aporta esta cualidad decisiva al tablero:",
      lensShadow: "En tu postura actual (en Sombra), muestra una defensa, autoboicot o cansancio que te conviene detectar a tiempo:"
    },
    {
      index: 7,
      numeral: "VIII",
      key: "environment",
      group: "baculo",
      label: "El Entorno",
      shortLabel: "Entorno",
      esotericTitle: "El Espejo Externo",
      subtitle: "Personas, vínculos, circunstancias externas y el clima del mundo que rodea tu consulta.",
      lensLight: "Desde afuera, las personas y el contexto responden con este clima favorable o claro:",
      lensShadow: "En el entorno (en Sombra), advierte sobre ruidos ajenos, presiones externas o agendas cruzadas que no dependen de vos:"
    },
    {
      index: 8,
      numeral: "IX",
      key: "hopes_fears",
      group: "baculo",
      label: "Esperanzas y Temores",
      shortLabel: "Deseo / Temor",
      esotericTitle: "El Pulso Secreto",
      subtitle: "Lo que anhelás que ocurra y, al mismo tiempo, el miedo íntimo que te frena al imaginarlo.",
      lensLight: "En tu mundo interior, esta carta refleja el deseo más honesto que te mueve y la exigencia de estar a la altura:",
      lensShadow: "En Esperanzas y Temores (en Sombra), pone nombre al miedo silencioso que hoy agranda la incertidumbre:"
    },
    {
      index: 9,
      numeral: "X",
      key: "outcome",
      group: "baculo",
      label: "El Desenlace Final",
      shortLabel: "Desenlace",
      esotericTitle: "La Cima del Báculo",
      subtitle: "La síntesis hacia donde converge toda la Cruz Celta si mantenés la trayectoria actual.",
      lensLight: "En la cima del Báculo, las nueve cartas anteriores confluyen en este desenlace claro:",
      lensShadow: "En el desenlace proyectado (en Sombra), la tirada te da una advertencia valiosa a tiempo: si no corregís el eje, esto tiende a repetirse:"
    }
  ];

  // Configuración opcional de monetización / conversión (editable por el propietario sin tocar el motor)
  var DEFAULT_CHECKOUT = {
    enabled: true,
    eyebrow: "✦ Sesión Extendida del Concilio del Velo Astral",
    title: "¿Querés una lectura profunda personalizada sobre esta Cruz Celta?",
    description:
      "Podés guardar gratis tu Dossier PDF ahora mismo. Y cuando necesites bajar estas 10 cartas a una decisión compleja de amor, trabajo o patrimonio, el Concilio prepara un informe extendido a medida sobre tu tirada exacta.",
    primaryLabel: "Descargar / Imprimir Dossier PDF Gratis",
    secondaryLabel: "",
    secondaryUrl: ""
  };

  function resolveElement(card) {
    if (!card) return "Aire";
    if (window.TrinaOracleEngine && typeof window.TrinaOracleEngine.resolveRootElement === "function") {
      return window.TrinaOracleEngine.resolveRootElement(card);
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

  function firstSentence(text, maxLen) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    var limit = maxLen || 240;
    if (clean.length <= limit) return clean;
    var cut = clean.slice(0, limit);
    var dot = cut.lastIndexOf(".");
    if (dot > 85) return cut.slice(0, dot + 1);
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

  function isCourtCard(card) {
    if (!card || isMajorCard(card)) return false;
    var name = String(card.name || "").toLowerCase();
    var id = String(card.id || "").toLowerCase();
    return /\b(sota|paje|caballero|reina|rey|page|knight|queen|king)\b/.test(name) ||
      /(page|knight|queen|king|sota|caballero|reina|rey)/.test(id);
  }

  function isAceCard(card) {
    if (!card || isMajorCard(card)) return false;
    var name = String(card.name || "").toLowerCase();
    var id = String(card.id || "").toLowerCase();
    return /^as\s+de\b/.test(name) || /(_1$|_as$|_ace$)/.test(id);
  }

  function getAuthorPositionalText(card, posKey) {
    if (!card || !isMajorCard(card)) return "";
    var pack = (typeof window !== "undefined" && window.DATOS_CRUZ_CELTA_ARCANOS && window.DATOS_CRUZ_CELTA_ARCANOS.arcanos) || null;
    if (!pack) return "";
    var rec = pack[String(Number(card.id))];
    if (!rec || !rec[posKey]) return "";
    return card.isReversed ? (rec[posKey].shadow || "") : (rec[posKey].light || "");
  }

  function buildPositionalReading(card, pos, domainId) {
    var isRev = Boolean(card && card.isReversed);
    var domTxt = getDomainSnippet(card, domainId);

    // 1. Prioridad editorial: texto redactado a medida para los 22 Mayores en II, III, IX y X
    var authorTxt = getAuthorPositionalText(card, pos.key);
    if (authorTxt) {
      if (domainId && domainId !== "general" && domTxt && (pos.key === "cross" || pos.key === "outcome")) {
        var domMeta = DOMAINS.find(function (d) { return d.id === domainId; });
        var domTag = domMeta ? (" En " + domMeta.shortLabel + ": ") : " ";
        return authorTxt + domTag + firstSentence(domTxt, 190);
      }
      return authorTxt;
    }

    // 2. Motor general para posiciones I, IV, V, VI, VII, VIII y los 56 Arcanos Menores
    var lens = isRev ? pos.lensShadow : pos.lensLight;
    var coreTxt = "";

    if (pos.key === "root") {
      coreTxt = isRev
        ? (card.theWound || card.meaning || card.lightAndShadow || "")
        : (card.psyche || card.meaning || "");
    } else if (pos.key === "cross") {
      coreTxt = isRev
        ? (card.theIllusion || card.meaning || card.lightAndShadow || "")
        : (domTxt || card.meaning || "");
    } else if (pos.key === "hopes_fears") {
      coreTxt = isRev
        ? (card.theWound || card.lightAndShadow || card.meaning || "")
        : (card.lightAndShadow || card.psyche || card.meaning || "");
    } else if (pos.key === "outcome") {
      coreTxt = (domTxt ? (firstSentence(domTxt, 220) + " ") : "") + firstSentence(card.meaning || card.counsel || "", 220);
    } else {
      coreTxt = domTxt || card.meaning || "";
    }

    var body = firstSentence(coreTxt, 320);
    if (!body) body = card.subtitle || "Un arquetipo decisivo se manifiesta en esta posición.";

    return lens + " " + body;
  }

  function describeElementPair(elA, elB) {
    if (elA === elB) {
      return {
        tag: "Resonancia Pura (" + elA + ")",
        summary: "Ambas fuerzas comparten el elemento " + elA + ", multiplicando su intensidad y dejando poco margen para medias tintas."
      };
    }
    var pair = [elA, elB].sort().join("-");
    if (pair === "Aire-Fuego") {
      return {
        tag: "Alquimia Activa (Aire + Fuego)",
        summary: "Las ideas y el impulso se retroalimentan: hay velocidad, lucidez y chispa para mover piezas rápido."
      };
    }
    if (pair === "Agua-Tierra") {
      return {
        tag: "Alianza Fértil (Agua + Tierra)",
        summary: "La sensibilidad y lo concreto se nutren mutuamente: lo que sentís tiene terreno fértil para materializarse."
      };
    }
    if (pair === "Agua-Fuego") {
      return {
        tag: "Vapor Alquímico (Fuego + Agua)",
        summary: "Tensión creativa entre deseo de acción y marea emocional: requiere templanza para transformar el roce en empuje."
      };
    }
    if (pair === "Aire-Tierra") {
      return {
        tag: "Arquitectura Realista (Aire + Tierra)",
        summary: "Contraste entre visión mental y límites materiales: te pide aterrizar los planes con pasos medibles."
      };
    }
    if (pair === "Fuego-Tierra") {
      return {
        tag: "Forja Constante (Fuego + Tierra)",
        summary: "El ímpetu encuentra resistencia sólida: exige paciencia estratégica para moldear resultados duraderos."
      };
    }
    return {
      tag: "Brisa sobre Marea (Aire + Agua)",
      summary: "Diálogo delicado entre razón e intuición: conviene escuchar lo que sentís sin perder claridad analítica."
    };
  }

  function buildCrossAxes(items, domainMeta) {
    var c1 = items[0], c2 = items[1], c3 = items[2], c4 = items[3], c5 = items[4];
    var c6 = items[5], c7 = items[6], c8 = items[7], c9 = items[8], c10 = items[9];

    // Eje 1: Núcleo (I x II) enriquecido con matrizNucleo si está disponible
    var coreEl = describeElementPair(c1.element, c2.element);
    var matriz = (typeof window !== "undefined" && window.DATOS_CRUZ_CELTA_ARCANOS && window.DATOS_CRUZ_CELTA_ARCANOS.matrizNucleo) || null;
    var corePolarity = "";
    if (matriz) {
      if (!c1.isReversed && !c2.isReversed) corePolarity = matriz.luzCruzadaPorLuz;
      else if (!c1.isReversed && c2.isReversed) corePolarity = matriz.luzCruzadaPorSombra;
      else if (c1.isReversed && !c2.isReversed) corePolarity = matriz.sombraCruzadaPorLuz;
      else corePolarity = matriz.sombraCruzadaPorSombra;
    } else {
      corePolarity = (!c1.isReversed && !c2.isReversed)
        ? "Tanto el centro como la fuerza que lo cruza operan en Luz: el desafío no te bloquea, te afila y te pide iniciativa."
        : (c1.isReversed && c2.isReversed)
          ? "Ambas cartas centrales aparecen en Sombra: el principal bloqueo es interno y se destraba apenas reconocés la fricción sin esquivarla."
          : "Hay contraste entre Luz y Sombra en el núcleo: una parte del escenario empuja mientras la otra pide un ajuste consciente antes de acelerar.";
    }

    var coreSpecial = null;
    if (matriz) {
      if (c1.isMajor && c2.isMajor && matriz.mayorMayor) coreSpecial = matriz.mayorMayor;
      else if ((isCourtCard(c1.card) || isCourtCard(c2.card)) && matriz.corteEnCentro) coreSpecial = matriz.corteEnCentro;
      else if ((isAceCard(c1.card) || isAceCard(c2.card)) && matriz.asEnCentro) coreSpecial = matriz.asEnCentro;
    }

    // Eje 2: Vertical Consciente vs Inconsciente (V <-> III)
    var vertEl = describeElementPair(c5.element, c3.element);
    var vertText = (!c5.isReversed && !c3.isReversed)
      ? "Alineación notable: tu meta consciente (" + c5.card.name + ") y tu raíz profunda (" + c3.card.name + ") tiran hacia el mismo horizonte."
      : (!c5.isReversed && c3.isReversed)
        ? "Brecha entre mente y raíz: arriba buscás " + c5.card.name + ", pero abajo " + c3.card.name + " en Sombra guarda un temor o inercia que conviene sanar."
        : (c5.isReversed && !c3.isReversed)
          ? "Tu base profunda (" + c3.card.name + ") es más sólida que tus dudas mentales actuales (" + c5.card.name + " en Sombra): confiá más en tus cimientos que en la preocupación."
          : "Tanto la Corona como la Raíz piden pausa y honestidad radical: reformulá qué querés de verdad antes de comprometer recursos.";

    // Eje 3: Línea Temporal (IV -> I -> VI)
    var revCountTime = (c4.isReversed ? 1 : 0) + (c1.isReversed ? 1 : 0) + (c6.isReversed ? 1 : 0);
    var timeTag = (!c6.isReversed && c4.isReversed)
      ? "Arco de Liberación"
      : (revCountTime === 0)
        ? "Corriente en Expansión"
        : (c6.isReversed && !c4.isReversed)
          ? "Curva de Prudencia"
          : "Tránsito de Reajuste";
    var timeText =
      "Venís de " + c4.card.name + (c4.isReversed ? " en Sombra" : " en Luz") +
      ", hoy atravesás el pulso de " + c1.card.name +
      " y el paso inmediato te conduce hacia " + c6.card.name + (c6.isReversed ? " (que pide cautela y ajuste fino)" : " (que abre terreno concreto)") +
      " dentro de tu consulta de " + domainMeta.label + ".";

    // Eje 4: El Báculo del Destino (VII + VIII + IX -> X)
    var baculoLights = (!c7.isReversed ? 1 : 0) + (!c8.isReversed ? 1 : 0) + (!c9.isReversed ? 1 : 0) + (!c10.isReversed ? 1 : 0);
    var baculoTag = baculoLights >= 3 ? "Convergencia Favorable" : baculoLights === 2 ? "Equilibrio Decisivo" : "Umbral de Transmutación";
    var baculoText =
      "Tu postura (" + c7.card.name + ") dialoga con un entorno marcado por " + c8.card.name +
      " y el pulso íntimo de " + c9.card.name + ". Todo el Báculo converge en " + c10.card.name +
      (c10.isReversed
        ? " en Sombra: el resultado final todavía es moldeable si hoy cambiás la pieza que indica tu decreto."
        : " en Luz: el desenlace premia la coherencia sostenida y consolida un nuevo ciclo.");

    return [
      {
        id: "eje-nucleo",
        code: "EJE I • I × II",
        title: "El Núcleo y lo que Cruza",
        cardsLabel: c1.card.name + " × " + c2.card.name,
        tag: coreSpecial ? coreSpecial.tag : coreEl.tag,
        text: corePolarity + (coreSpecial ? (" " + coreSpecial.text) : (" " + coreEl.summary))
      },
      {
        id: "eje-vertical",
        code: "EJE II • V ↕ III",
        title: "Consciente vs. Inconsciente",
        cardsLabel: c5.card.name + " ↕ " + c3.card.name,
        tag: vertEl.tag,
        text: vertText
      },
      {
        id: "eje-temporal",
        code: "EJE III • IV → I → VI",
        title: "Línea del Tiempo",
        cardsLabel: c4.card.name + " → " + c1.card.name + " → " + c6.card.name,
        tag: timeTag,
        text: timeText
      },
      {
        id: "eje-baculo",
        code: "EJE IV • VII–IX → X",
        title: "Convergencia del Báculo",
        cardsLabel: c7.card.name + " + " + c8.card.name + " → " + c10.card.name,
        tag: baculoTag,
        text: baculoText
      }
    ];
  }

  function buildDiagnostics(items) {
    var counts = { Fuego: 0, Agua: 0, Aire: 0, Tierra: 0 };
    var majors = 0;
    var lights = 0;

    items.forEach(function (it) {
      if (counts[it.element] !== undefined) counts[it.element] += 1;
      if (it.isMajor) majors += 1;
      if (!it.isReversed) lights += 1;
    });

    var sortedEls = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    var dominant = sortedEls[0];
    var missing = sortedEls.filter(function (el) { return counts[el] === 0; });

    var elementAdvice = {
      Fuego: "Predomina el Fuego: voluntad, iniciativa y urgencia creativa. Cuidá no quemar etapas por impaciencia.",
      Agua: "Predomina el Agua: sensibilidad, vínculos e intuición profunda. Conviene poner límites claros para no absorber clima ajeno.",
      Aire: "Predomina el Aire: análisis, conversaciones decisivas y lucidez mental. Evitá quedar atrapado solo en la teoría.",
      Tierra: "Predomina la Tierra: resultados concretos, patrimonio, trabajo y paciencia. Todo avanza paso a paso con base real."
    };

    var karmicLabel = majors >= 6
      ? "Encrucijada de Destino Mayor"
      : majors >= 3
        ? "Equilibrio Destino / Acción"
        : "Terreno de Gestión Cotidiana";

    var karmicDesc = majors >= 6
      ? ("Con " + majors + " Arcanos Mayores sobre 10, esta consulta toca un punto de inflexión profundo en tu ciclo vital.")
      : majors >= 3
        ? ("Con " + majors + " Arcanos Mayores y " + (10 - majors) + " Menores, se combinan fuerzas de destino con margen claro de maniobra diaria.")
        : ("Predominan los Arcanos Menores (" + (10 - majors) + "/10): el desenlace depende directamente de tus decisiones prácticas cotidianas.");

    return {
      elements: counts,
      dominantElement: dominant,
      missingElements: missing,
      elementInsight: elementAdvice[dominant] + (missing.length ? (" Ausencia de " + missing.join(" y ") + ": sumá deliberadamente esa cualidad.") : " Los 4 elementos están presentes en la tirada."),
      majorsCount: majors,
      minorsCount: 10 - majors,
      karmicLabel: karmicLabel,
      karmicDesc: karmicDesc,
      lightsCount: lights,
      shadowsCount: 10 - lights
    };
  }

  function buildMasterVerdict(items, diagnostics, domainMeta) {
    var heart = items[0];
    var cross = items[1];
    var outcome = items[9];
    var outCard = outcome.card;
    var actObj = outCard.theAlchemy || outCard.actionOracle || heart.card.theAlchemy || heart.card.actionOracle || {};

    var arcTitle = "";
    var arcBadge = "";
    if (!outcome.isReversed && diagnostics.lightsCount >= 6) {
      arcTitle = "Arquitectura en Expansión hacia " + outCard.name;
      arcBadge = "Horizonte Favorable • " + diagnostics.lightsCount + " en Luz";
    } else if (!outcome.isReversed) {
      arcTitle = "Alquimia de Superación hacia " + outCard.name;
      arcBadge = "Transmutación Activa • Desenlace en Luz";
    } else if (diagnostics.lightsCount >= 6) {
      arcTitle = "Advertencia Lúcida en la Cima (" + outCard.name + ")";
      arcBadge = "Ajuste Estratégico Requerido";
    } else {
      arcTitle = "Reestructuración Profunda bajo " + outCard.name;
      arcBadge = "Ciclo de Limpieza y Rediseño";
    }

    var narrativeSynthesis =
      "Tu Cruz Celta en " + domainMeta.label + " parte del núcleo de " + heart.card.name +
      (heart.isReversed ? " (en Sombra)" : " (en Luz)") +
      ", atravesado por " + cross.card.name +
      ", y converge en " + outCard.name + (outcome.isReversed ? " invertida" : " al derecho") + ". " +
      (outCard.oracleVoice ? firstSentence(outCard.oracleVoice, 210) + " " : "") +
      diagnostics.karmicDesc;

    var command = actObj.command ||
      ("Tomá una decisión concreta alineada con " + outCard.name + " y destrabá la fricción que marca " + cross.card.name + ".");
    var prohibition = actObj.prohibition ||
      ("Evitá repetir la inercia de " + items[3].card.name + " o actuar desde el miedo que señala " + items[8].card.name + ".");
    var psychomagicAct = actObj.psychomagicAct ||
      ("Escribí en una hoja la palabra clave de " + cross.card.name + " (lo que hoy cruza tu camino), doblala y colocá encima el nombre de " + outCard.name + " junto a una acción medible para las próximas 48 horas.");
    var talismanPhrase = actObj.talismanPhrase || outCard.counsel || heart.card.counsel || ("Elijo con claridad el camino de " + outCard.name + ".");
    var timing = (outCard.correspondences && outCard.correspondences.tarotTiming) ||
      (items[5].card.correspondences && items[5].card.correspondences.tarotTiming) ||
      "Evolución visible entre 3 semanas y 1 ciclo estacional.";

    return {
      arcTitle: arcTitle,
      arcBadge: arcBadge,
      narrativeSynthesis: narrativeSynthesis,
      command: command,
      prohibition: prohibition,
      psychomagicAct: psychomagicAct,
      talismanPhrase: talismanPhrase,
      timing: timing,
      closingAdvice: outCard.counsel || heart.card.counsel || talismanPhrase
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
    var recent = list.filter(function (item) {
      return now - (item.timestamp || 0) < 25 * 60 * 1000;
    });
    if (!recent.length) return { triggered: false };

    var qNorm = String(question || "").trim().toLowerCase();
    var sameTopic = recent.some(function (r) {
      return (qNorm && r.question && r.question.toLowerCase() === qNorm) || r.domain === domainId;
    });

    if (recent.length >= 2 || sameTopic) {
      return {
        triggered: true,
        count: recent.length,
        message:
          "Acabás de abrir una Cruz Celta de 10 cartas hace pocos minutos. Esta tirada despliega un mapa profundo que conviene dejar decantar antes de volver a barajar sobre el mismo tema."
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
      outcome: synthesis.items[9] ? synthesis.items[9].card.name : ""
    });
    safeWriteJson(HISTORY_KEY, list.slice(0, MAX_HISTORY));
  }

  function recordInDiary(synthesis) {
    try {
      var data = safeReadJson(DIARY_KEY, { entries: [] });
      var entries = Array.isArray(data.entries) ? data.entries : [];
      var entry = {
        id: "lectura_" + synthesis.timestamp + "_" + Math.floor(Math.random() * 10000),
        type: "cruz_celta",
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
        domainLabel: synthesis.domainMeta ? synthesis.domainMeta.label : "Panorama Integral",
        arcTitle: synthesis.verdict.arcTitle,
        arcBadge: synthesis.verdict.arcBadge,
        summary: synthesis.verdict.narrativeSynthesis,
        closingAdvice: synthesis.verdict.closingAdvice,
        verdictLabel: "Cruz Celta • " + synthesis.items[9].card.name,
        note: ""
      };
      safeWriteJson(DIARY_KEY, { entries: [entry].concat(entries).slice(0, MAX_DIARY) });
      return entry;
    } catch (e) {
      return null;
    }
  }

  function buildCelticSynthesis(cards, options) {
    if (!Array.isArray(cards) || cards.length < 10) return null;
    var opts = options || {};
    var domainId = opts.domain || "general";
    var domainMeta = DOMAINS.find(function (d) { return d.id === domainId; }) || DOMAINS[0];
    var question = String(opts.question || "").trim();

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

    var diagnostics = buildDiagnostics(items);
    var axes = buildCrossAxes(items, domainMeta);
    var verdict = buildMasterVerdict(items, diagnostics, domainMeta);

    var synthesis = {
      timestamp: Date.now(),
      domain: domainId,
      domainMeta: domainMeta,
      question: question,
      items: items,
      diagnostics: diagnostics,
      axes: axes,
      verdict: verdict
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

  window.CruzCeltaOracleEngine = {
    POSITIONS: POSITIONS,
    DOMAINS: DOMAINS,
    ELEMENT_COLORS: ELEMENT_COLORS,
    resolveElement: resolveElement,
    checkCompulsion: checkCompulsion,
    buildCelticSynthesis: buildCelticSynthesis,
    getCheckoutConfig: getCheckoutConfig
  };
})();
