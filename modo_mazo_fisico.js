// ============================================================================
// ARCHIVO: modo_mazo_fisico.js (v2 • Lectura con Mazo Físico + Banco de Preguntas)
// Asistente intuitivo de 2 pasos para usuarios que tiran cartas físicas en su mesa:
// - Paso 1: Elegir modalidad (1 Carta, Sí/No 1 o 3, Tres Lunas, Cruz 5, Amor 6, Celta 10)
//   + contexto opcional (pregunta, enfoque, situación sentimental o nombre)
// - Paso 2: Cargar las cartas en orden tocando la grilla (buscador sin tildes + filtros
//   por palo + auto-avance a la siguiente ranura + toggle Luz/Sombra en 1 clic)
// - Conecta directo con las 6 vistas de lectura AAA, PDF, Tarjeta HD y Diario del Grimorio
// Expone: window.VeloMazoFisico
// Compatible 100% con protocolo local file:/// y build_prod.mjs (Babel aislado, 0 backslashes)
// ============================================================================

const MODO_MAZO_FISICO_SOURCE = `
const { useState, useEffect, useMemo, useCallback, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence } = Motion;

const UI_FONT = { fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" };
const DISPLAY_FONT = { fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" };

const ACCENT_MAP = {
  "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ü": "u", "ñ": "n",
  "à": "a", "è": "e", "ì": "i", "ò": "o", "ù": "u"
};

function normText(str) {
  const s = String(str || "").toLowerCase();
  let out = "";
  for (let i = 0; i < s.length; i++) {
    out += ACCENT_MAP[s[i]] || s[i];
  }
  return out.trim();
}

const PHYSICAL_TEMPLATES = [
  {
    id: "single",
    spreadMode: "single",
    title: "Arcano Único",
    count: 1,
    badge: "☉ 1 Carta",
    desc: "Una carta del día, consejo rápido o espejo del momento.",
    accentCls: "border-amber-400/65 bg-amber-500/10 text-amber-100",
    activeCls: "border-amber-300 bg-amber-400/20 ring-2 ring-amber-300/60",
    majorsOnly: false,
    positions: ["I. Arcano de tu Mesa"]
  },
  {
    id: "trina",
    spreadMode: "trina",
    title: "El Hilo de las Tres Lunas",
    count: 3,
    badge: "☽ 3 Cartas",
    desc: "Pasado, Presente y Futuro con síntesis narrativa completa.",
    accentCls: "border-purple-400/60 bg-purple-500/10 text-purple-100",
    activeCls: "border-purple-300 bg-purple-500/25 ring-2 ring-purple-300/60",
    majorsOnly: false,
    positions: ["I. Pasado", "II. Presente", "III. Futuro"]
  },
  {
    id: "sino_1",
    spreadMode: "sino",
    sinoSubMode: "single",
    title: "Balanza Sí o No (1 Carta)",
    count: 1,
    badge: "♎ 1 Mayor",
    desc: "Respuesta directa en 5 grados con los 22 Arcanos Mayores.",
    accentCls: "border-emerald-400/60 bg-emerald-500/10 text-emerald-100",
    activeCls: "border-emerald-300 bg-emerald-500/25 ring-2 ring-emerald-300/60",
    majorsOnly: true,
    hasDomain: true,
    positions: ["I. Pulso Sí o No"]
  },
  {
    id: "sino_3",
    spreadMode: "sino",
    sinoSubMode: "triad",
    title: "Balanza Sí o No (3 Cartas)",
    count: 3,
    badge: "♎ 3 Mayores",
    desc: "Impulso, Fiel y Desenlace ponderados con los 22 Mayores.",
    accentCls: "border-emerald-400/60 bg-emerald-500/10 text-emerald-100",
    activeCls: "border-emerald-300 bg-emerald-500/25 ring-2 ring-emerald-300/60",
    majorsOnly: true,
    hasDomain: true,
    positions: ["I. El Impulso", "II. El Fiel", "III. El Desenlace"]
  },
  {
    id: "cruz_simple",
    spreadMode: "cruz_simple",
    title: "La Tirada en Cruz",
    count: 5,
    badge: "✚ 5 Cartas",
    desc: "A Favor, En Contra, Consejo, Resultado y Síntesis central.",
    accentCls: "border-sky-400/60 bg-sky-500/10 text-sky-100",
    activeCls: "border-sky-300 bg-sky-500/25 ring-2 ring-sky-300/60",
    majorsOnly: false,
    hasDomain: true,
    positions: ["I. A Favor", "II. En Contra", "III. El Consejo", "IV. El Resultado", "V. La Síntesis"]
  },
  {
    id: "tarot_amor",
    spreadMode: "tarot_amor",
    title: "Tarot del Amor",
    count: 6,
    badge: "♥ 6 Cartas",
    desc: "Tu Corazón, Su Corazón, Unión, Freno, No Dicho y Horizonte.",
    accentCls: "border-rose-400/65 bg-rose-500/10 text-rose-100",
    activeCls: "border-rose-300 bg-rose-500/25 ring-2 ring-rose-300/60",
    majorsOnly: false,
    isLove: true,
    positions: ["I. Tu Corazón", "II. Su Corazón", "III. Lo que Une", "IV. Lo que Frena", "V. Lo No Dicho", "VI. Horizonte"]
  },
  {
    id: "cruz_celta",
    spreadMode: "cruz_celta",
    title: "La Cruz Celta",
    count: 10,
    badge: "✦ 10 Cartas",
    desc: "Tirada maestra completa con 4 ejes cruzados y Dossier PDF.",
    accentCls: "border-amber-300/65 bg-amber-500/10 text-amber-100",
    activeCls: "border-amber-200 bg-amber-400/25 ring-2 ring-amber-200/60",
    majorsOnly: false,
    hasDomain: true,
    positions: [
      "I. Corazón del Asunto",
      "II. Lo que Cruza",
      "III. Raíz Inconsciente",
      "IV. Pasado Reciente",
      "V. La Corona",
      "VI. Futuro Próximo",
      "VII. Tu Actitud",
      "VIII. El Entorno",
      "IX. Esperanzas y Temores",
      "X. Desenlace Final"
    ]
  }
];

const GENERAL_DOMAINS = [
  { id: "general", label: "General" },
  { id: "love", label: "♥ Amor" },
  { id: "work", label: "✦ Trabajo" },
  { id: "money", label: "◈ Dinero" },
  { id: "decision", label: "✚ Decisión" }
];

const LOVE_SITUATIONS = [
  { id: "interes", label: "✦ Alguien Especial" },
  { id: "pareja", label: "♥ Pareja Actual" },
  { id: "ex", label: "☽ Ex / Pendiente" },
  { id: "soltero", label: "☉ Nuevo Amor" },
  { id: "complejo", label: "⚡ Vínculo Complejo" }
];

const PHYSICAL_QUESTION_BANK = {
  single: [
    "¿Qué energía necesito tener presente hoy?",
    "¿Cuál es el consejo clave de esta carta para mi día?",
    "¿Qué detalle importante no estoy viendo ahora?"
  ],
  trina: [
    "¿Cómo conecta mi pasado reciente con lo que viene?",
    "¿Qué tendencia se abre en las próximas semanas?",
    "¿Qué necesito ajustar hoy para mejorar el resultado?"
  ],
  sino: {
    general: [
      "¿Es buen momento para avanzar con este plan este mes?",
      "¿Me conviene dar el primer paso esta semana?",
      "¿Conviene esperar un poco más antes de definir?"
    ],
    love: [
      "¿Es buen momento para acercarme o escribirle hoy?",
      "¿Hay reciprocidad genuina hacia mí en este momento?",
      "¿Me conviene apostar por este vínculo ahora?"
    ],
    work: [
      "¿Me conviene aceptar esta propuesta laboral?",
      "¿Es buen momento para pedir una mejora o cambio?",
      "¿Este proyecto tiene base sólida para despegar?"
    ],
    money: [
      "¿Es buen momento para hacer esta compra o inversión?",
      "¿Este acuerdo económico me va a resultar favorable?",
      "¿Conviene cerrar este negocio esta semana?"
    ],
    decision: [
      "¿Me conviene elegir el camino nuevo ahora?",
      "¿Tengo ya toda la claridad para decidir hoy?",
      "¿Decir que sí a esta oportunidad suma a mi paz?"
    ]
  },
  cross: {
    general: [
      "¿Qué juega a favor y qué juega en contra en esta decisión?",
      "¿Cuál es el paso más sólido que puedo dar ahora?",
      "¿Qué factor clave no estoy viendo todavía?"
    ],
    love: [
      "¿Qué juega a favor y en contra en esta decisión afectiva?",
      "¿Conviene tener esa conversación pendiente ahora?",
      "¿Qué gesto o límite mejora la dinámica del vínculo?"
    ],
    work: [
      "¿Qué favorece y qué frena mi proyecto laboral hoy?",
      "¿Es buen momento para cambiar de rumbo profesional?",
      "¿Qué paso estratégico destraba mi trabajo?"
    ],
    money: [
      "¿Me conviene avanzar con esta inversión o gasto ahora?",
      "¿Qué impulsa y qué frena mi estabilidad económica?",
      "¿Cuál es el movimiento más seguro para mis recursos?"
    ],
    decision: [
      "¿Qué necesito ver antes de tomar esta decisión?",
      "¿Hacia dónde evoluciona este camino en los próximos meses?",
      "¿Qué obstáculo conviene prever antes de avanzar?"
    ]
  },
  love: {
    interes: [
      "¿Qué siente realmente por mí hoy?",
      "¿Qué nos une y qué nos está frenando?",
      "¿Conviene dar el primer paso o esperar una señal?"
    ],
    pareja: [
      "¿Qué necesita hoy nuestro vínculo para fortalecerse?",
      "¿Qué no nos estamos diciendo y conviene hablar?",
      "¿Hacia dónde camina nuestra relación?"
    ],
    ex: [
      "¿Qué quedó pendiente entre nosotros en silencio?",
      "¿Un acercamiento hoy me haría bien de verdad?",
      "¿Hay renovación real o es tiempo de soltar?"
    ],
    soltero: [
      "¿Qué energía afectiva estoy atrayendo hoy?",
      "¿Qué bloqueo me impide abrirme a un nuevo amor?",
      "¿Qué paso concreto me acerca a una conexión sana?"
    ],
    complejo: [
      "¿Cuál es su verdadera intención detrás de las idas y vueltas?",
      "¿Qué verdad necesito ver con claridad en este vínculo?",
      "¿Qué límite sano cuida mejor mi paz?"
    ]
  }
};

function getPhysicalSuggestions(tpl, domainId, situationId) {
  if (!tpl) return PHYSICAL_QUESTION_BANK.trina;
  if (tpl.isLove) return PHYSICAL_QUESTION_BANK.love[situationId] || PHYSICAL_QUESTION_BANK.love.interes;
  if (tpl.spreadMode === "sino") return PHYSICAL_QUESTION_BANK.sino[domainId] || PHYSICAL_QUESTION_BANK.sino.general;
  if (tpl.spreadMode === "cruz_simple" || tpl.spreadMode === "cruz_celta") {
    return PHYSICAL_QUESTION_BANK.cross[domainId] || PHYSICAL_QUESTION_BANK.cross.general;
  }
  if (tpl.spreadMode === "single") return PHYSICAL_QUESTION_BANK.single;
  return PHYSICAL_QUESTION_BANK.trina;
}

const SUIT_TABS = [
  { id: "all", label: "Todas (78)" },
  { id: "major", label: "✦ Mayores (22)" },
  { id: "wands", label: "🔥 Bastos (14)" },
  { id: "cups", label: "💧 Copas (14)" },
  { id: "swords", label: "⚔ Espadas (14)" },
  { id: "pentacles", label: "◈ Oros (14)" }
];

const CloseIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);
const SearchIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
  </svg>
);
const SparklesIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
  </svg>
);

function getAllPhysicalDeckCards() {
  if (window.TAROT_DB && typeof window.TAROT_DB.getAllCards === "function") {
    const all = window.TAROT_DB.getAllCards();
    if (Array.isArray(all) && all.length > 0) return all;
  }
  const maj = (window.TAROT_DB && window.TAROT_DB.getMajorArcana && window.TAROT_DB.getMajorArcana()) || window.MAJOR_ARCANA || [];
  const min = (window.TAROT_DB && window.TAROT_DB.getMinorArcana && window.TAROT_DB.getMinorArcana()) || window.MINOR_ARCANA || [];
  return maj.concat(Array.isArray(min) ? min : []);
}

const PhysicalDeckModal = memo(function PhysicalDeckModal({
  isOpen,
  onClose,
  onConfirmReading
}) {
  const [step, setStep] = useState(1);
  const [templateId, setTemplateId] = useState("trina");
  const [question, setQuestion] = useState("");
  const [domain, setDomain] = useState("general");
  const [situation, setSituation] = useState("interes");
  const [otherName, setOtherName] = useState("");

  // Paso 2: ranuras + selector de cartas
  const [slots, setSlots] = useState([null, null, null]);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [nextReversed, setNextReversed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suitFilter, setSuitFilter] = useState("major");

  const activeTemplate = useMemo(function () {
    return PHYSICAL_TEMPLATES.find(function (t) { return t.id === templateId; }) || PHYSICAL_TEMPLATES[0];
  }, [templateId]);

  useEffect(function () {
    if (!isOpen) return undefined;
    const onKey = function (e) {
      if (e.key === "Escape" && onClose) onClose();
    };
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  useEffect(function () {
    if (isOpen) {
      setStep(1);
      setSearchQuery("");
      setNextReversed(false);
    }
  }, [isOpen]);

  const allCards = useMemo(function () {
    if (!isOpen) return [];
    return getAllPhysicalDeckCards().map(function (c) {
      const isMinor = c.type === "minor" || c.arcanaType === "minor" || Boolean(c.suit);
      return {
        card: c,
        id: String(c.id),
        name: c.name || ("Arcano " + c.id),
        numeral: c.numeral || "",
        suitGroup: isMinor ? (c.suit || "wands") : "major",
        suitLabel: isMinor ? (c.suitName || "") : "Mayor",
        isMinor: isMinor,
        searchBlob: normText((c.name || "") + " " + (c.numeral || "") + " " + (c.suitName || "") + " " + String(c.id))
      };
    });
  }, [isOpen]);

  const handleGoToStep2 = useCallback(function () {
    const snd = window.sound;
    snd && snd.init && snd.init();
    snd && snd.playHarpNote && snd.playHarpNote(3);
    const emptyArr = [];
    for (let i = 0; i < activeTemplate.count; i++) emptyArr.push(null);
    setSlots(emptyArr);
    setActiveSlotIdx(0);
    setSearchQuery("");
    setNextReversed(false);
    setSuitFilter(activeTemplate.majorsOnly ? "major" : "all");
    setStep(2);
  }, [activeTemplate]);

  const usedSlotMap = useMemo(function () {
    const map = {};
    slots.forEach(function (entry, idx) {
      if (entry && entry.card) map[String(entry.card.id)] = idx;
    });
    return map;
  }, [slots]);

  const filteredCards = useMemo(function () {
    const q = normText(searchQuery);
    return allCards.filter(function (item) {
      if (activeTemplate.majorsOnly && item.isMinor) return false;
      if (!activeTemplate.majorsOnly && suitFilter !== "all" && item.suitGroup !== suitFilter) return false;
      if (q && item.searchBlob.indexOf(q) === -1) return false;
      return true;
    });
  }, [allCards, activeTemplate.majorsOnly, suitFilter, searchQuery]);

  const filledCount = useMemo(function () {
    return slots.filter(Boolean).length;
  }, [slots]);

  const isComplete = filledCount === activeTemplate.count;

  const handlePickCard = useCallback(function (item) {
    if (!item || !item.card) return;
    const existingIdx = usedSlotMap[item.id];
    if (existingIdx !== undefined && existingIdx !== activeSlotIdx) return;

    const snd = window.sound;
    snd && snd.playHarpNote && snd.playHarpNote(Math.min(6, (activeSlotIdx % 6) + 1));

    const nextSlots = slots.map(function (s, idx) {
      if (idx === activeSlotIdx) {
        return { card: item.card, isReversed: Boolean(nextReversed) };
      }
      return s;
    });
    setSlots(nextSlots);
    setSearchQuery("");

    // Auto-avance a la próxima ranura vacía
    let nextEmpty = -1;
    for (let i = activeSlotIdx + 1; i < nextSlots.length; i++) {
      if (!nextSlots[i]) { nextEmpty = i; break; }
    }
    if (nextEmpty === -1) {
      for (let j = 0; j < activeSlotIdx; j++) {
        if (!nextSlots[j]) { nextEmpty = j; break; }
      }
    }
    if (nextEmpty !== -1) {
      setActiveSlotIdx(nextEmpty);
    }
  }, [usedSlotMap, activeSlotIdx, slots, nextReversed]);

  const handleToggleSlotOrientation = useCallback(function (idx, e) {
    e && e.stopPropagation && e.stopPropagation();
    const snd = window.sound;
    snd && snd.playHeavyCardThud && snd.playHeavyCardThud(0.95);
    setSlots(function (prev) {
      return prev.map(function (s, i) {
        if (i === idx && s) return { card: s.card, isReversed: !s.isReversed };
        return s;
      });
    });
  }, []);

  const handleClearSlot = useCallback(function (idx, e) {
    e && e.stopPropagation && e.stopPropagation();
    setSlots(function (prev) {
      return prev.map(function (s, i) { return i === idx ? null : s; });
    });
    setActiveSlotIdx(idx);
  }, []);

  const handleClearAllSlots = useCallback(function () {
    const emptyArr = [];
    for (let i = 0; i < activeTemplate.count; i++) emptyArr.push(null);
    setSlots(emptyArr);
    setActiveSlotIdx(0);
    setSearchQuery("");
  }, [activeTemplate.count]);

  const handleSubmit = useCallback(function () {
    if (!isComplete || !onConfirmReading) return;
    const snd = window.sound;
    snd && snd.playSkyrimNodeChime && snd.playSkyrimNodeChime(2);
    snd && snd.playHarpNote && snd.playHarpNote(5);
    onConfirmReading({
      templateId: activeTemplate.id,
      spreadMode: activeTemplate.spreadMode,
      sinoSubMode: activeTemplate.sinoSubMode || "single",
      cards: slots.map(function (s) {
        return { card: s.card, isReversed: Boolean(s.isReversed) };
      }),
      question: String(question || "").trim(),
      domain: domain || "general",
      situation: situation || "interes",
      otherName: String(otherName || "").trim()
    });
  }, [isComplete, onConfirmReading, activeTemplate, slots, question, domain, situation, otherName]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="physical-deck-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[85] flex items-center justify-center p-2.5 sm:p-5 bg-[#030108]/95"
        >
          <motion.div
            key="physical-deck-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ contain: "layout style" }}
            className="relative w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#090513] border-2 border-[#d4af37]/75 shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden text-amber-50 select-text"
          >
            {/* CABECERA */}
            <header className="flex-shrink-0 px-4 sm:px-6 pt-4 pb-3.5 bg-gradient-to-b from-[#170c2b] to-[#090513] border-b border-amber-500/30 flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <span style={UI_FONT} className="text-[11px] sm:text-xs uppercase tracking-[0.12em] text-amber-300 font-bold block">
                  🃏 Modo Mazo Físico • Paso {step} de 2
                </span>
                <h2 style={DISPLAY_FONT} className="text-lg sm:text-2xl text-amber-100 font-bold leading-tight">
                  {step === 1 ? "Cargá las cartas de tu mesa" : (activeTemplate.title + " (" + filledCount + "/" + activeTemplate.count + ")")}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar Modo Mazo Físico"
                className="p-2 rounded-full bg-white/[0.05] hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 transition-colors cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </header>

            {/* CUERPO SCROLLEABLE */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4" style={{ WebkitOverflowScrolling: "touch" }}>
              {/* PASO 1: ELEGIR TIRADA Y CONTEXTO OPCIONAL */}
              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm sm:text-base text-purple-100/95 italic">
                    Si ya tiraste con tus propias cartas de cartón, elegí qué tirada armaste y cargalas en orden para obtener la síntesis completa, el PDF imprimible y guardarlas en tu Diario.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHYSICAL_TEMPLATES.map(function (tpl) {
                      const sel = tpl.id === templateId;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={function () {
                            window.sound && window.sound.playHarpNote && window.sound.playHarpNote(2);
                            setTemplateId(tpl.id);
                          }}
                          className={
                            "text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1 " +
                            (sel ? tpl.activeCls : (tpl.accentCls + " opacity-85 hover:opacity-100"))
                          }
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span style={DISPLAY_FONT} className="text-sm sm:text-base font-bold text-amber-100">
                              {tpl.title}
                            </span>
                            <span style={UI_FONT} className="px-2 py-0.5 rounded-full bg-black/45 border border-white/15 text-[11px] font-bold whitespace-nowrap">
                              {tpl.badge}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-amber-50/85 leading-snug">
                            {tpl.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Contexto opcional adaptado a la tirada elegida */}
                  <div className="p-4 rounded-2xl bg-[#0d0719] border border-amber-500/30 space-y-3">
                    <span style={UI_FONT} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold block">
                      ✦ Contexto de tu consulta (opcional)
                    </span>

                    <input
                      type="text"
                      maxLength={140}
                      value={question}
                      onChange={function (e) { setQuestion(e.target.value); }}
                      placeholder="Ej.: ¿Qué necesito ver sobre este proyecto o vínculo?"
                      style={{ userSelect: "text", WebkitUserSelect: "text" }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#05020a] border border-amber-500/35 focus:border-amber-300 focus:outline-none text-sm text-amber-50 placeholder:text-amber-200/55 select-text"
                    />
                    <div className="space-y-1.5">
                      <span style={UI_FONT} className="text-[11px] uppercase tracking-[0.08em] text-amber-200/75 block">
                        ✦ Ideas para preguntar (tocá para completar):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {getPhysicalSuggestions(activeTemplate, domain, situation).map(function (qText) {
                          const picked = question.trim() === qText;
                          return (
                            <button
                              key={qText}
                              type="button"
                              onClick={function () {
                                window.sound && window.sound.playHarpNote && window.sound.playHarpNote(3);
                                setQuestion(qText);
                              }}
                              style={UI_FONT}
                              className={
                                "text-left px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer " +
                                (picked
                                  ? "bg-amber-400/25 border-amber-300 text-amber-100 font-semibold"
                                  : "bg-white/[0.04] hover:bg-amber-500/15 border-amber-400/30 text-amber-100/85 hover:text-amber-50")
                              }
                            >
                              {qText}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {activeTemplate.isLove && (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          maxLength={32}
                          value={otherName}
                          onChange={function (e) { setOtherName(e.target.value); }}
                          placeholder="Nombre o inicial de la otra persona (opcional)"
                          style={{ userSelect: "text", WebkitUserSelect: "text" }}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#05020a] border border-rose-400/40 focus:border-rose-300 focus:outline-none text-sm text-amber-50 placeholder:text-rose-200/55 select-text"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {LOVE_SITUATIONS.map(function (s) {
                            const act = situation === s.id;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={function () { setSituation(s.id); }}
                                style={UI_FONT}
                                className={
                                  "px-2.5 py-1 rounded-full text-xs border cursor-pointer transition-colors " +
                                  (act ? "bg-rose-400 text-[#12030c] border-rose-200 font-bold" : "bg-white/[0.04] border-white/15 text-rose-100/90 hover:border-rose-300/60")
                                }
                              >
                                {s.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeTemplate.hasDomain && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span style={UI_FONT} className="text-[11px] uppercase tracking-wider text-purple-200/90 mr-1">Enfoque:</span>
                        {GENERAL_DOMAINS.map(function (d) {
                          const act = domain === d.id;
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onClick={function () { setDomain(d.id); }}
                              style={UI_FONT}
                              className={
                                "px-2.5 py-1 rounded-full text-xs border cursor-pointer transition-colors " +
                                (act ? "bg-amber-400 text-black border-amber-200 font-bold" : "bg-white/[0.04] border-white/15 text-amber-100/90 hover:border-amber-300/60")
                              }
                            >
                              {d.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PASO 2: CARGAR LAS CARTAS EN ORDEN CON AUTO-AVANCE */}
              {step === 2 && (
                <div className="space-y-4">
                  {/* Ranuras de la tirada */}
                  <div className={"grid gap-2 " + (activeTemplate.count >= 5 ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : activeTemplate.count === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1")}>
                    {activeTemplate.positions.map(function (posLabel, idx) {
                      const entry = slots[idx];
                      const isActive = activeSlotIdx === idx;
                      return (
                        <div
                          key={idx}
                          onClick={function () { setActiveSlotIdx(idx); }}
                          className={
                            "p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 min-h-[72px] " +
                            (isActive
                              ? "bg-amber-500/15 border-amber-300 ring-2 ring-amber-300/60 shadow-[0_0_16px_rgba(251,191,36,0.22)]"
                              : entry
                                ? (entry.isReversed ? "bg-purple-950/45 border-purple-400/50" : "bg-[#140c29] border-amber-400/45")
                                : "bg-[#07040e] border-white/15 opacity-80 hover:opacity-100")
                          }
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span style={UI_FONT} className={"text-[11px] uppercase tracking-wider font-bold leading-tight " + (isActive ? "text-amber-200" : "text-purple-200/85")}>
                              {posLabel}
                            </span>
                            {entry && (
                              <button
                                type="button"
                                onClick={function (e) { handleClearSlot(idx, e); }}
                                title="Quitar carta"
                                className="text-xs text-rose-300/80 hover:text-rose-200 px-1 cursor-pointer leading-none"
                              >
                                ×
                              </button>
                            )}
                          </div>

                          {entry ? (
                            <div className="flex items-center justify-between gap-1.5">
                              <span style={DISPLAY_FONT} className="text-xs sm:text-sm font-bold text-amber-100 truncate">
                                {entry.card.name}
                              </span>
                              <button
                                type="button"
                                onClick={function (e) { handleToggleSlotOrientation(idx, e); }}
                                style={UI_FONT}
                                title="Tocá para girar entre Luz y Sombra"
                                className={
                                  "px-1.5 py-0.5 rounded-md text-[10px] uppercase font-bold border flex-shrink-0 cursor-pointer " +
                                  (entry.isReversed
                                    ? "bg-purple-500/30 border-purple-300 text-purple-100"
                                    : "bg-amber-400/20 border-amber-300/70 text-amber-200")
                                }
                              >
                                {entry.isReversed ? "☽ Revés" : "☉ Luz"}
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs italic text-amber-200/55">
                              {isActive ? "Tocá una carta abajo..." : "Vacía"}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Barra de orientación + buscador + filtros por palo */}
                  <div className="p-3.5 rounded-2xl bg-[#0d0719] border border-amber-500/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span style={UI_FONT} className="text-xs sm:text-sm text-amber-200 font-semibold">
                        Ranura activa: <strong className="text-amber-300">{activeTemplate.positions[activeSlotIdx]}</strong>
                      </span>

                      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#05020a] border border-amber-500/35 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={function () { setNextReversed(false); }}
                          style={UI_FONT}
                          className={
                            "px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors " +
                            (!nextReversed ? "bg-amber-400 text-[#09050e]" : "text-amber-200/80 hover:text-white")
                          }
                        >
                          ☉ Al Derecho (Luz)
                        </button>
                        <button
                          type="button"
                          onClick={function () { setNextReversed(true); }}
                          style={UI_FONT}
                          className={
                            "px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors " +
                            (nextReversed ? "bg-purple-500 text-white" : "text-purple-200/80 hover:text-white")
                          }
                        >
                          ☽ Invertida (Sombra)
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <SearchIcon className="w-4 h-4 text-amber-300/90 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={function (e) { setSearchQuery(e.target.value); }}
                        placeholder={activeTemplate.majorsOnly ? "Buscá un Arcano Mayor (ej.: loco, muerte, sol, torre)..." : "Buscá por nombre o palo (ej.: muerte, 3 copas, rey oros, as bastos)..."}
                        style={{ userSelect: "text", WebkitUserSelect: "text" }}
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#05020a] border border-amber-500/35 focus:border-amber-300 focus:outline-none text-sm text-amber-50 placeholder:text-amber-200/55 select-text"
                      />
                    </div>

                    {!activeTemplate.majorsOnly ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {SUIT_TABS.map(function (st) {
                          const sel = suitFilter === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={function () { setSuitFilter(st.id); }}
                              style={UI_FONT}
                              className={
                                "px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors " +
                                (sel ? "bg-amber-400 border-amber-200 text-black" : "bg-white/[0.04] border-white/15 text-amber-50/90 hover:border-amber-400/50")
                              }
                            >
                              {st.label}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-emerald-200/90 italic">
                        La Balanza Sí o No pondera los 22 Arcanos Mayores en Luz y Sombra.
                      </p>
                    )}

                    {/* Grilla táctil de selección de cartas */}
                    {filteredCards.length === 0 ? (
                      <p className="text-center text-sm text-amber-200/80 italic py-6">
                        No encontramos cartas con esa búsqueda. Probá con otro nombre o limpiá el filtro.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[260px] sm:max-h-[290px] overflow-y-auto pr-1">
                        {filteredCards.map(function (item) {
                          const usedAt = usedSlotMap[item.id];
                          const isUsedElsewhere = usedAt !== undefined && usedAt !== activeSlotIdx;
                          const isCurrent = usedAt === activeSlotIdx;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={isUsedElsewhere}
                              onClick={function () { handlePickCard(item); }}
                              className={
                                "text-left p-2.5 rounded-xl border transition-all flex flex-col justify-between gap-1 " +
                                (isUsedElsewhere
                                  ? "bg-white/[0.02] border-white/10 opacity-40 cursor-not-allowed"
                                  : isCurrent
                                    ? "bg-amber-400/20 border-amber-300 cursor-pointer"
                                    : "bg-[#120924] hover:bg-[#1e103b] border-amber-500/25 hover:border-amber-300/75 cursor-pointer")
                              }
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span style={DISPLAY_FONT} className="text-[11px] font-bold text-amber-300">
                                  {item.numeral === "CABALLERO" ? "CAB" : item.numeral === "REINA" ? "REI" : item.numeral === "SOTA" ? "SOT" : item.numeral}
                                </span>
                                <span style={UI_FONT} className="text-[10px] text-purple-200/85 truncate">
                                  {usedAt !== undefined ? ("✔ Pos. " + (usedAt + 1)) : item.suitLabel}
                                </span>
                              </div>
                              <span style={DISPLAY_FONT} className="text-xs sm:text-[13px] font-bold text-amber-50 leading-snug truncate">
                                {item.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* PIE FIJO CON ACCIONES */}
            <footer className="flex-shrink-0 px-4 sm:px-6 py-3.5 bg-[#06030c] border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-2">
              {step === 1 ? (
                <React.Fragment>
                  <button
                    type="button"
                    onClick={onClose}
                    style={UI_FONT}
                    className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/15 text-xs uppercase tracking-wider text-amber-200/90 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToStep2}
                    style={DISPLAY_FONT}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] font-bold uppercase tracking-[0.08em] text-xs sm:text-sm border border-amber-100 shadow-[0_0_20px_rgba(212,175,55,0.4)] cursor-pointer hover:brightness-105"
                  >
                    <span>Elegir mis {activeTemplate.count} {activeTemplate.count === 1 ? "carta" : "cartas"} ›</span>
                  </button>
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={function () { setStep(1); }}
                      style={UI_FONT}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/15 text-xs uppercase tracking-wider text-amber-200/90 cursor-pointer"
                    >
                      ← Tirada
                    </button>
                    {filledCount > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllSlots}
                        style={UI_FONT}
                        className="px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-rose-500/15 border border-white/15 text-xs uppercase tracking-wider text-rose-200/85 cursor-pointer"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isComplete}
                    onClick={handleSubmit}
                    style={DISPLAY_FONT}
                    className={
                      "inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-bold uppercase tracking-[0.08em] text-xs sm:text-sm border transition-all " +
                      (isComplete
                        ? "bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] border-amber-100 shadow-[0_0_24px_rgba(212,175,55,0.5)] cursor-pointer hover:brightness-105"
                        : "bg-white/[0.05] text-amber-200/45 border-white/10 cursor-not-allowed")
                    }
                  >
                    <SparklesIcon className="w-4 h-4" />
                    <span>{isComplete ? "Interpretar mi Tirada" : ("Faltan " + (activeTemplate.count - filledCount) + " " + ((activeTemplate.count - filledCount) === 1 ? "carta" : "cartas"))}</span>
                  </button>
                </React.Fragment>
              )}
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

window.VeloMazoFisico = {
  PHYSICAL_TEMPLATES: PHYSICAL_TEMPLATES,
  PhysicalDeckModal: PhysicalDeckModal
};
`;

(function compileModoMazoFisico() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + MODO_MAZO_FISICO_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Modo Mazo Físico v2 (7 plantillas • 78 Cartas) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de modo_mazo_fisico.js");
  }
})();
// --- FIN DEL ARCHIVO ---
