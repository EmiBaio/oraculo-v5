// ============================================================================
// ARCHIVO: motor_cruz_simple.js
// Motor AAA de "La Tirada en Cruz" (5 Cartas • La Cruz de la Decisión)
// - Modal de Encuadre (Método 5 Cartas Clásica vs 4+1 Teosófica Marsella + Mazo + Enfoque + Banco de Preguntas)
// - Barajada Ceremonial en '+' (GPU 60 FPS + Aceleración al Tocar la Pantalla)
// - Tablero Geométrico '+' Interactivo (Carta V en el Centro se desbloquea al abrir I–IV)
// - Crónica Maestra: Mapa '+' + Balanza de Fuerzas + Sello Teosófico Marsellés
//   + 2 Ejes Cruzados + 5 Estaciones con Luz/Sombra en vivo + Botón "Simbología de la Carta"
//   + Plan Táctico de 72 Horas + Dossier PDF Imprimible + Hook de Conversión Premium
// Compatible 100% con file:/// (Babel aislado, cero CORS, cero backslashes)
// ============================================================================

const MOTOR_CRUZ_SIMPLE_SOURCE = `
const { useState, useEffect, useRef, useMemo, useCallback, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence } = Motion;

const sound = window.sound;
const TarotCardArt = window.TarotCardArt || window.ArcanaDioramaArt;

function copyTextSafe(text) {
  if (!text) return Promise.resolve(false);
  if (typeof window.copyTextSafe === "function") {
    return window.copyTextSafe(text);
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return false; });
  }
  return Promise.resolve(false);
}

function getCardHref(cardOrId, isRev) {
  if (typeof window !== "undefined" && window.TarotRouter && typeof window.TarotRouter.getCardUrl === "function") {
    return window.TarotRouter.getCardUrl(cardOrId, { isReversed: Boolean(isRev) });
  }
  const id = typeof cardOrId === "object" && cardOrId !== null ? cardOrId.id : cardOrId;
  return "carta.html?arcano=" + encodeURIComponent(id) + (isRev ? "&modo=sombra" : "");
}

function getCardSimbologiaHref(cardOrId, isRev) {
  return getCardHref(cardOrId, Boolean(isRev)) + "#simbologia-ilustracion";
}

function escPrint(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// --- Íconos SVG aislados ---
const PlusCrossIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18"/><path d="M3 12h18"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>
  </svg>
);
const SparklesIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
  </svg>
);
const SunIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
  </svg>
);
const MoonIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
  </svg>
);
const EyeIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const FlameIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
  </svg>
);
const CompassIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
  </svg>
);
const RotateCcwIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
  </svg>
);
const CopyIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </svg>
);
const CheckIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
  </svg>
);
const PrinterIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>
  </svg>
);
const ShieldIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
  </svg>
);
const LockIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const CloseIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);

const FallbackCardBack = memo(function FallbackCardBack() {
  const BackImg = window.CardBackSprite;
  return (
    <div className="relative w-full h-full select-none rounded-[10px] shadow-[0_12px_28px_rgba(0,0,0,0.82)]">
      {BackImg && <BackImg />}
    </div>
  );
});

const DOMAINS_UI = [
  { id: "general", label: "Decisión General", shortLabel: "General", sigil: "✦" },
  { id: "love", label: "Amor y Vínculos", shortLabel: "Amor", sigil: "♥" },
  { id: "work", label: "Trabajo y Carrera", shortLabel: "Trabajo", sigil: "⚔" },
  { id: "money", label: "Dinero y Negocios", shortLabel: "Dinero", sigil: "◈" },
  { id: "purpose", label: "Propósito y Evolución", shortLabel: "Propósito", sigil: "❂" }
];

const CRUZ_QUESTION_BANK = {
  general: [
    "¿Qué juega a favor y qué juega en contra en esta decisión?",
    "¿Cuál es el paso más inteligente que puedo dar esta semana?",
    "¿Qué factor clave no estoy viendo todavía?"
  ],
  love: [
    "¿Qué juega a favor y en contra en esta decisión afectiva?",
    "¿Conviene tener esa conversación pendiente ahora?",
    "¿Qué límite o gesto cambiaría la dinámica del vínculo?"
  ],
  work: [
    "¿Qué juega a favor y en contra si acepto esta propuesta?",
    "¿Es buen momento para cambiar de rumbo laboral?",
    "¿Qué movimiento estratégico destraba mi proyecto?"
  ],
  money: [
    "¿Me conviene avanzar con esta inversión o gasto ahora?",
    "¿Qué favorece y qué frena mi estabilidad económica hoy?",
    "¿Qué hábito o acuerdo financiero necesito ajustar ya?"
  ],
  purpose: [
    "¿Qué me acerca y qué me distrae de mi verdadero propósito?",
    "¿Qué etapa personal está lista para cerrarse hoy?",
    "¿Cuál es mi próximo paso coherente con quien soy hoy?"
  ]
};

// ============================================================================
// 1. DIÁLOGOS DE SIBILIA Y AUDIO CEREMONIAL DE LA TIRADA EN CRUZ
// ============================================================================
function getCruzSimpleDialogue(phase, revealedCount, domainId) {
  const dom = DOMAINS_UI.find(function (d) { return d.id === domainId; }) || DOMAINS_UI[0];
  const domTxt = domainId && domainId !== "general" ? (" sobre " + dom.shortLabel) : "";

  if (phase === "SHUFFLING") {
    return "La Tirada en Cruz" + domTxt + " está alineando las cuatro direcciones —A Favor, En Contra, Consejo y Resultado— hacia el centro...";
  }
  if (phase === "CRUZ_BOARD") {
    if (!revealedCount) {
      return "Las cinco cartas ya forman la Cruz de la Decisión. Abrí primero las cuatro direcciones exteriores para desbloquear la Síntesis del centro.";
    }
    if (revealedCount < 4) {
      return "Llevás " + revealedCount + " de 4 fuerzas cardinales abiertas. Cuando las cuatro estén a la luz, el sello del centro despertará.";
    }
    if (revealedCount === 4) {
      return "¡El sello del centro se ha desbloqueado! Tocá la Carta V en el corazón de la Cruz para revelar la Síntesis Maestra.";
    }
    return "Tu Tirada en Cruz está completa. Ingresá a la lectura para ver la Balanza de Fuerzas, el Sello Teosófico y tu Plan Táctico de 72 Horas.";
  }
  return "La Tirada en Cruz contrapone lo que juega a favor y en contra para darte un consejo claro y un plan de acción inmediato.";
}

function playCruzSimpleShuffleAudio() {
  if (!sound) return [];
  const timers = [];
  sound.init && sound.init();
  sound.playHeavyCardThud && sound.playHeavyCardThud(0.96);
  [180, 380, 590, 820, 1060, 1320, 1600, 1900, 2180].forEach(function (ms, idx) {
    timers.push(setTimeout(function () {
      sound.playHeavyCardThud && sound.playHeavyCardThud(0.84 + (idx % 4) * 0.08);
      if (idx === 3 || idx === 7) sound.playHarpNote && sound.playHarpNote(idx % 6);
    }, ms));
  });
  return timers;
}

// ============================================================================
// 2. MODAL DE ENCUADRE CEREMONIAL (CLÁSICA 5 CARTAS VS 4+1 TEOSÓFICA MARSELLA)
// ============================================================================
const CruzSimpleSetupModal = memo(function CruzSimpleSetupModal({
  isOpen,
  initialDeckMode = "all",
  initialDomain = "general",
  onClose,
  onStart
}) {
  const [method, setMethod] = useState("drawn");
  const [deckMode, setDeckMode] = useState(initialDeckMode);
  const [domain, setDomain] = useState(initialDomain);
  const [question, setQuestion] = useState("");
  const [compulsionAlert, setCompulsionAlert] = useState(null);

  useEffect(function () {
    if (isOpen) {
      setMethod("drawn");
      setDeckMode(initialDeckMode || "all");
      setDomain(initialDomain || "general");
      setQuestion("");
      if (window.CruzSimpleOracleEngine && typeof window.CruzSimpleOracleEngine.checkCompulsion === "function") {
        const pre = window.CruzSimpleOracleEngine.checkCompulsion("", initialDomain || "general");
        setCompulsionAlert(pre && pre.triggered ? pre : null);
      } else {
        setCompulsionAlert(null);
      }
    }
  }, [isOpen, initialDeckMode, initialDomain]);

  useEffect(function () {
    if (!isOpen) return undefined;
    const onKey = function (e) { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  const handleLaunch = function (bypassGuardian) {
    if (!bypassGuardian && window.CruzSimpleOracleEngine && typeof window.CruzSimpleOracleEngine.checkCompulsion === "function") {
      const check = window.CruzSimpleOracleEngine.checkCompulsion(question, domain);
      if (check && check.triggered) {
        sound && sound.playHarpNote && sound.playHarpNote(1);
        setCompulsionAlert(check);
        return;
      }
    }
    sound && sound.init && sound.init();
    onStart && onStart({
      method: method,
      deckMode: deckMode,
      domain: domain,
      question: question.trim()
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cruz-setup-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 bg-[#030108]/95 overflow-y-auto"
        >
          <motion.div
            key="cruz-setup-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24 }}
            className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#090513] border-2 border-sky-400/75 shadow-[0_24px_75px_rgba(0,0,0,0.95)] overflow-hidden text-amber-50 select-text"
          >
            <header className="flex-shrink-0 px-5 sm:px-6 py-4 bg-gradient-to-b from-[#0d1c36] to-[#090513] border-b border-sky-400/30 flex items-center justify-between gap-3">
              <div>
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-sky-300 font-bold flex items-center gap-1.5">
                  <PlusCrossIcon className="w-3.5 h-3.5" /> Diagnóstico y Decisión • 5 Cartas
                </span>
                <h2 style={{ fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" }} className="text-xl sm:text-2xl text-amber-200 font-bold leading-tight mt-0.5">
                  La Tirada en Cruz
                </h2>
                <p style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs text-sky-100/80 mt-0.5">
                  A Favor • En Contra • Consejo • Resultado • Síntesis + Plan Táctico de 72 Horas
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="p-2 rounded-full bg-white/[0.05] hover:bg-sky-500/20 border border-sky-400/40 text-sky-200 cursor-pointer transition-colors"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5" style={{ WebkitOverflowScrolling: "touch" }}>
              {/* 1. Método de la Carta V (Síntesis) */}
              <div className="space-y-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold block">
                  1. Método de la Síntesis Central (Carta V)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={function () { sound && sound.playHarpNote && sound.playHarpNote(3); setMethod("drawn"); }}
                    className={
                      "text-left p-3.5 rounded-2xl border transition-colors cursor-pointer " +
                      (method === "drawn"
                        ? "bg-gradient-to-br from-[#0e2442] to-[#120b26] border-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.22)]"
                        : "bg-[#0d0719] border-white/15 hover:border-sky-400/45")
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider font-bold text-sky-200">
                        ✦ 5 Cartas Clásica
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-xs text-sky-200 font-bold">
                        Recomendada
                      </span>
                    </div>
                    <p className="text-sm text-purple-100/95 mt-1.5 leading-relaxed">
                      Extrae 5 cartas del mazo y además calcula el Sello Teosófico oculto como bonus de autoridad.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={function () { sound && sound.playHarpNote && sound.playHarpNote(5); setMethod("theosophical"); }}
                    className={
                      "text-left p-3.5 rounded-2xl border transition-colors cursor-pointer " +
                      (method === "theosophical"
                        ? "bg-gradient-to-br from-[#231506] to-[#160b29] border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.22)]"
                        : "bg-[#0d0719] border-white/15 hover:border-amber-400/45")
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider font-bold text-amber-200">
                        ☿ 4 + 1 Teosófica
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 font-bold">
                        Marsella
                      </span>
                    </div>
                    <p className="text-sm text-purple-100/95 mt-1.5 leading-relaxed">
                      Saca 4 cartas y calcula la 5ª del centro por suma numerológica sagrada (Arcano Mayor I–XXII).
                    </p>
                  </button>
                </div>
              </div>

              {/* 2. Mazo + Enfoque */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-5 space-y-2">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold block">
                    2. Mazo
                  </span>
                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#06030d] border border-amber-500/35 w-full">
                    <button
                      type="button"
                      onClick={function () { setDeckMode("all"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors " + (deckMode === "all" ? "bg-sky-400 text-[#07050a]" : "text-amber-100/85 hover:text-white")}
                    >
                      78 Cartas
                    </button>
                    <button
                      type="button"
                      onClick={function () { setDeckMode("majors"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors " + (deckMode === "majors" ? "bg-amber-400 text-[#07050a]" : "text-amber-100/85 hover:text-white")}
                    >
                      22 Mayores
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold block">
                    3. Enfoque de tu decisión
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DOMAINS_UI.map(function (d) {
                      const active = domain === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={function () { sound && sound.playHarpNote && sound.playHarpNote(3); setDomain(d.id); }}
                          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                          className={
                            "px-2.5 py-1 rounded-full text-xs uppercase tracking-wider border transition-colors cursor-pointer " +
                            (active
                              ? "bg-amber-400 text-black border-amber-200 font-bold"
                              : "bg-[#120924] border-amber-500/30 text-amber-200/85 hover:border-amber-300")
                          }
                        >
                          <span className="mr-1">{d.sigil}</span>{d.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Pregunta opcional + Banco de preguntas */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="cruz-question-input" style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold">
                    4. Tu pregunta o decisión concreta (opcional)
                  </label>
                  <span className="text-xs text-emerald-300/95">100% privada en tu equipo</span>
                </div>
                <input
                  id="cruz-question-input"
                  type="text"
                  maxLength={180}
                  value={question}
                  onChange={function (e) { setQuestion(e.target.value); }}
                  onKeyDown={function (e) { if (e.key === "Enter") handleLaunch(false); }}
                  placeholder="Ej: ¿Qué juega a favor y en contra si acepto esta propuesta?"
                  style={{ userSelect: "text", WebkitUserSelect: "text" }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#05020a] border border-sky-400/40 focus:border-amber-300 focus:outline-none text-sm sm:text-base text-amber-50 placeholder:text-amber-200/60 select-text"
                />
                <div className="pt-1 space-y-1.5">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.08em] text-sky-200/80 block">
                    ✦ Ideas para preguntar (tocá para completar):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(CRUZ_QUESTION_BANK[domain] || CRUZ_QUESTION_BANK.general).map(function (qText) {
                      const picked = question.trim() === qText;
                      return (
                        <button
                          key={qText}
                          type="button"
                          onClick={function () {
                            sound && sound.playHarpNote && sound.playHarpNote(3);
                            setQuestion(qText);
                          }}
                          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                          className={
                            "text-left px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer " +
                            (picked
                              ? "bg-sky-400/25 border-sky-300 text-sky-100 font-semibold"
                              : "bg-white/[0.04] hover:bg-sky-500/15 border-sky-400/35 text-amber-100/85 hover:text-sky-50")
                          }
                        >
                          {qText}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Aviso Anti-Compulsión */}
              {compulsionAlert && compulsionAlert.triggered && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#220e38] via-[#130824] to-[#220e38] border border-purple-400/65 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldIcon className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-purple-200 font-bold block">
                        ✦ Consejo de Sibilia
                      </span>
                      <p className="text-sm text-amber-100/90 italic leading-snug">
                        “{compulsionAlert.message}”
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={function () { handleLaunch(true); }}
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                    className="px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors"
                  >
                    Es otra consulta • Barajar igual
                  </button>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 px-5 sm:px-6 py-4 bg-[#07040f] border-t border-sky-400/25 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/15 text-amber-200/80 text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={function () { handleLaunch(Boolean(compulsionAlert && compulsionAlert.triggered)); }}
                style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0e325c] via-[#38bdf8] to-[#0e325c] text-[#050814] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-sky-200 shadow-[0_0_24px_rgba(56,189,248,0.42)] hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <PlusCrossIcon className="w-4 h-4" />
                <span>Barajar Tirada en Cruz (5 Cartas)</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

// ============================================================================
// 3. BARAJADA CEREMONIAL EN FORMA DE '+' (GPU 60 FPS + SOPORTE BOOST)
// ============================================================================
const CruzSimpleShuffleDeck = memo(function CruzSimpleShuffleDeck({
  shuffleCards,
  quality,
  isMobile,
  isDesktop,
  isWideDesktop,
  boostMs = 0,
  CardBackComponent
}) {
  const CardBack = CardBackComponent || FallbackCardBack;
  const isBoosted = boostMs > 0;
  const boostSec = isBoosted ? Math.max(0.28, (boostMs - 90) / 1000) : 0;
  const cardSizeClass = "absolute w-24 h-40 sm:w-32 sm:h-52 lg:w-[164px] lg:h-[256px] xl:w-[186px] xl:h-[292px]";

  const rx = isMobile ? 96 : isWideDesktop ? 240 : isDesktop ? 195 : 145;
  const ry = isMobile ? 58 : isWideDesktop ? 116 : isDesktop ? 96 : 76;

  // 4 brazos cardinales + centro en equilibrio exacto
  const cardinalPts = [
    { x: -rx, y: 0, rot: -10 },
    { x: rx, y: 0, rot: 10 },
    { x: 0, y: -ry, rot: 0 },
    { x: 0, y: ry, rot: 0 },
    { x: 0, y: 0, rot: 0 },
    { x: -rx * 0.65, y: 0, rot: -6 },
    { x: rx * 0.65, y: 0, rot: 6 },
    { x: 0, y: -ry * 0.65, rot: 0 },
    { x: 0, y: ry * 0.65, rot: 0 },
    { x: 0, y: -6, rot: 0 }
  ];

  const cards10 = shuffleCards.slice(0, 10);

  return (
    <div className="relative z-20 w-full h-64 sm:h-76 lg:h-[340px] xl:h-[390px] flex items-center justify-center mt-2 mb-6" style={{ perspective: "1300px", contain: "layout style" }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.4 }}
        animate={
          isBoosted
            ? { opacity: [null, 0.9, 0], scale: [null, 1.35, 0.4] }
            : { opacity: [0, 0.72, 0.92, 0.4, 0], scale: [0.4, 1.12, 1.25, 0.85, 0.4] }
        }
        transition={{ duration: isBoosted ? boostSec : 2.35, ease: "easeInOut" }}
        className="absolute w-64 h-64 lg:w-96 lg:h-96 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(56,189,248,0.38) 0%, rgba(253,224,71,0.22) 45%, transparent 74%)",
          willChange: "transform, opacity"
        }}
      />

      {cards10.map(function (card, i) {
        const pt = cardinalPts[i] || { x: 0, y: 0, rot: 0 };
        const side = i % 2 === 0 ? -1 : 1;

        const normalAnim = {
          x: [0, side * rx * 0.45, pt.x, pt.x * 0.35, 0],
          y: [-i * 1.4, -18 + (i % 4) * 8, pt.y, pt.y * 0.35, -i * 1.3],
          rotateZ: [0, side * 18, pt.rot, pt.rot * 0.4, 0],
          scale: [1, 0.94, 0.86, 1.04, 1]
        };

        const fastAnim = boostSec >= 0.48
          ? {
            x: [null, pt.x * 0.32, 0],
            y: [null, pt.y * 0.32, -i * 1.3],
            rotateZ: [null, pt.rot * 0.3, 0],
            scale: [null, 1.04, 1]
          }
          : { x: 0, y: -i * 1.3, rotateZ: 0, scale: 1 };

        return (
          <motion.div
            key={card.id + "-cruz-shuf-" + i}
            initial={{ x: 0, y: -i * 1.4, rotateZ: 0, scale: 1 }}
            animate={isBoosted ? fastAnim : normalAnim}
            transition={
              isBoosted
                ? { duration: boostSec, ease: [0.22, 1, 0.36, 1], delay: Math.min(0.08, i * 0.007) }
                : { duration: 2.25, times: [0, 0.25, 0.58, 0.84, 1], ease: "easeInOut", delay: i * 0.02 }
            }
            style={{ zIndex: 10 + i, willChange: "transform" }}
            className={cardSizeClass}
          >
            <CardBack isCracking={false} quality={quality} fastMotion={true} />
          </motion.div>
        );
      })}
    </div>
  );
});

// ============================================================================
// 4. TABLERO GEOMÉTRICO '+' INTERACTIVO (CARTA V SE DESBLOQUEA AL ABRIR I–IV)
// ============================================================================
const CrossBoardSlot = memo(function CrossBoardSlot({
  card,
  pos,
  isRevealed,
  isLockedCenter,
  isNextHint,
  isCenter,
  onFlip
}) {
  const BackImg = window.CardBackSprite;
  const isRev = Boolean(card && card.isReversed);

  const dims = isCenter
    ? "w-[92px] h-[158px] sm:w-[112px] sm:h-[192px] lg:w-[126px] lg:h-[218px]"
    : "w-[82px] h-[142px] sm:w-[100px] sm:h-[172px] lg:w-[114px] lg:h-[196px]";

  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        type="button"
        onClick={onFlip}
        whileHover={{ scale: isLockedCenter ? 1.02 : 1.06 }}
        whileTap={{ scale: 0.96 }}
        title={pos.numeral + ". " + pos.label + (isLockedCenter ? " (Abrí primero las 4 direcciones)" : isRevealed ? (" — " + card.name) : " (Tocá para revelar)")}
        className={
          "relative rounded-xl transition-all duration-300 focus:outline-none " +
          dims + " " +
          (isLockedCenter ? "cursor-not-allowed opacity-75 ring-1 ring-amber-400/40" : "cursor-pointer ") +
          (isRevealed
            ? (isRev
              ? "ring-2 ring-purple-400 shadow-[0_12px_30px_rgba(168,85,247,0.48)]"
              : isCenter
                ? "ring-2 ring-amber-300 shadow-[0_14px_38px_rgba(251,191,36,0.58)]"
                : "ring-2 ring-sky-300 shadow-[0_12px_30px_rgba(56,189,248,0.42)]")
            : isNextHint
              ? "ring-2 ring-amber-300 shadow-[0_0_26px_rgba(251,191,36,0.6)]"
              : "ring-1 ring-[#d4af37]/55 shadow-[0_10px_24px_rgba(0,0,0,0.85)]")
        }
        style={{ backgroundColor: "#090512" }}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          {isRevealed ? (
            <div
              className="w-full h-full"
              style={{
                transform: isRev ? "rotate(180deg)" : "none",
                transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              {TarotCardArt && <TarotCardArt card={card} />}
            </div>
          ) : (
            <div className="w-full h-full relative">
              {BackImg && <BackImg />}
              {isLockedCenter && (
                <div className="absolute inset-0 bg-[#07040f]/60 flex flex-col items-center justify-center gap-1 p-2 text-center">
                  <LockIcon className="w-5 h-5 text-amber-300" />
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[10px] uppercase tracking-wider text-amber-200 font-bold">
                    Sellada
                  </span>
                </div>
              )}
              {isNextHint && !isLockedCenter && (
                <div
                  aria-hidden
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  style={{ background: "radial-gradient(circle, rgba(254,240,138,0.3) 0%, transparent 72%)" }}
                />
              )}
            </div>
          )}
        </div>

        <span
          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
          className={
            "absolute -top-2.5 -left-2.5 z-20 min-w-[24px] h-6 px-1.5 rounded-full text-[11px] font-black flex items-center justify-center border shadow-md " +
            (isRevealed
              ? (isRev ? "bg-purple-600 border-purple-200 text-white" : isCenter ? "bg-amber-400 border-amber-100 text-[#090512]" : "bg-sky-400 border-sky-100 text-[#090512]")
              : isNextHint && !isLockedCenter
                ? "bg-amber-300 border-white text-black animate-pulse"
                : "bg-[#120924] border-[#d4af37]/75 text-amber-200")
          }
        >
          {pos.numeral}
        </span>
      </motion.button>

      <div className="text-center leading-tight">
        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"text-[11px] sm:text-xs uppercase tracking-wider font-bold block " + (isCenter ? "text-amber-300" : "text-sky-200/95")}>
          {pos.numeral}. {pos.shortLabel}
        </span>
        {isRevealed && (
          <span className="text-[11px] text-amber-100/85 block truncate max-w-[116px]">
            {card.name}
          </span>
        )}
      </div>
    </div>
  );
});

const CruzSimpleTableBoard = memo(function CruzSimpleTableBoard({
  cards,
  revealedMask,
  method,
  domainMeta,
  question,
  onFlipCard,
  onRevealAll,
  onOpenChronicle,
  onReset
}) {
  const positions = (window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.POSITIONS) || [];
  const revealedCount = revealedMask.filter(Boolean).length;
  const outerRevealed = revealedMask[0] && revealedMask[1] && revealedMask[2] && revealedMask[3];
  const allRevealed = revealedCount >= 5;
  const nextIndex = !outerRevealed
    ? [0, 1, 2, 3].find(function (i) { return !revealedMask[i]; })
    : (!revealedMask[4] ? 4 : -1);

  const [lastFlippedIdx, setLastFlippedIdx] = useState(null);

  const handleSlotClick = function (idx, e) {
    if (idx === 4 && !outerRevealed) {
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.65);
      return;
    }
    if (!revealedMask[idx]) {
      setLastFlippedIdx(idx);
      onFlipCard && onFlipCard(idx, e);
    } else if (allRevealed) {
      onOpenChronicle && onOpenChronicle("cruz-pos-" + idx);
    } else {
      setLastFlippedIdx(idx);
    }
  };

  const activeIdx = lastFlippedIdx !== null && revealedMask[lastFlippedIdx]
    ? lastFlippedIdx
    : (revealedCount > 0 ? revealedMask.lastIndexOf(true) : -1);
  const activeCard = activeIdx >= 0 ? cards[activeIdx] : null;
  const activePos = activeIdx >= 0 ? positions[activeIdx] : null;

  if (!cards || cards.length < 5 || positions.length < 5) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 18%, #10203d 0%, #090510 58%, #040207 100%)" }}
    >
      {/* Barra superior fija */}
      <div className="flex-shrink-0 z-50 w-full bg-[#07040f] border-b border-sky-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.92)] px-3 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xs sm:text-sm text-sky-200 font-bold whitespace-nowrap">
              ✦ La Tirada en Cruz
            </span>
            <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/45 text-xs text-sky-200 font-semibold whitespace-nowrap">
              {revealedCount}/5 reveladas
            </span>
            {method === "theosophical" && (
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-xs text-amber-200 whitespace-nowrap">
                ☿ 4+1 Marsella
              </span>
            )}
            {domainMeta && (
              <span className="hidden md:inline-block px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/40 text-xs text-purple-200 whitespace-nowrap">
                {domainMeta.sigil} {domainMeta.shortLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!allRevealed && (
              <button
                type="button"
                onClick={onRevealAll}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#0e325c] via-[#38bdf8] to-[#0e325c] text-[#050814] text-xs uppercase tracking-wider font-black border border-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.4)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                <SparklesIcon className="w-3.5 h-3.5" /> Revelar las 5
              </button>
            )}
            {allRevealed && (
              <button
                type="button"
                onClick={function () { onOpenChronicle && onOpenChronicle(); }}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#07050a] text-xs uppercase tracking-wider font-black border border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.55)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                ✦ Ver Diagnóstico Completo ›
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#140b26] hover:bg-amber-500/20 border border-[#d4af37]/60 text-amber-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" /> Altar
            </button>
          </div>
        </div>
      </div>

      {/* Tablero '+' Scrolleable */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 py-4 sm:py-6" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-5">
          {question && (
            <p className="text-center text-sm sm:text-base italic text-sky-100/90 max-w-2xl">
              “{question}”
            </p>
          )}

          {/* GRILLA GEOMÉTRICA EN FORMA DE '+' */}
          <div className="relative p-4 sm:p-7 rounded-3xl bg-[#0a0616]/80 border border-sky-400/30 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
            <div className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-x-4 sm:gap-x-10 lg:gap-x-14 gap-y-3 sm:gap-y-5">
              {/* Fila 1: III. El Consejo */}
              <div />
              <CrossBoardSlot
                card={cards[2]}
                pos={positions[2]}
                isRevealed={revealedMask[2]}
                isLockedCenter={false}
                isNextHint={nextIndex === 2}
                isCenter={false}
                onFlip={function (e) { handleSlotClick(2, e); }}
              />
              <div />

              {/* Fila 2: I. A Favor | V. La Síntesis (Centro) | II. En Contra */}
              <CrossBoardSlot
                card={cards[0]}
                pos={positions[0]}
                isRevealed={revealedMask[0]}
                isLockedCenter={false}
                isNextHint={nextIndex === 0}
                isCenter={false}
                onFlip={function (e) { handleSlotClick(0, e); }}
              />

              <CrossBoardSlot
                card={cards[4]}
                pos={positions[4]}
                isRevealed={revealedMask[4]}
                isLockedCenter={!outerRevealed}
                isNextHint={nextIndex === 4}
                isCenter={true}
                onFlip={function (e) { handleSlotClick(4, e); }}
              />

              <CrossBoardSlot
                card={cards[1]}
                pos={positions[1]}
                isRevealed={revealedMask[1]}
                isLockedCenter={false}
                isNextHint={nextIndex === 1}
                isCenter={false}
                onFlip={function (e) { handleSlotClick(1, e); }}
              />

              {/* Fila 3: IV. El Resultado */}
              <div />
              <CrossBoardSlot
                card={cards[3]}
                pos={positions[3]}
                isRevealed={revealedMask[3]}
                isLockedCenter={false}
                isNextHint={nextIndex === 3}
                isCenter={false}
                onFlip={function (e) { handleSlotClick(3, e); }}
              />
              <div />
            </div>
          </div>

          {/* Barra viva de susurro de Sibilia + CTA */}
          <div className="w-full max-w-3xl rounded-2xl bg-[#0c0717]/95 border border-sky-400/50 px-5 py-4 shadow-[0_14px_38px_rgba(0,0,0,0.88)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              {activeCard && activePos ? (
                <React.Fragment>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold block">
                    {activePos.numeral}. {activePos.label} • {activeCard.name} {activeCard.isReversed ? "(☽ Sombra)" : "(☉ Luz)"}
                  </span>
                  <p className="text-sm sm:text-base text-amber-50/95 italic leading-snug">
                    “{activeCard.oracleVoice || activeCard.subtitle || activeCard.meaning}”
                  </p>
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-sky-300 font-bold block">
                    ✦ Sibilia del Velo • La Cruz de la Decisión
                  </span>
                  <p className="text-sm sm:text-base text-amber-50/95 italic">
                    “Tocá las 4 direcciones exteriores (I a IV) para desbloquear la Síntesis del centro, o revelá las cinco de una vez.”
                  </p>
                </React.Fragment>
              )}
            </div>

            {allRevealed ? (
              <button
                type="button"
                onClick={function () { onOpenChronicle && onOpenChronicle(); }}
                style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#07050a] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-amber-100 shadow-[0_0_26px_rgba(251,191,36,0.55)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                <SparklesIcon className="w-4 h-4" /> Abrir Lectura Completa
              </button>
            ) : (
              <button
                type="button"
                onClick={onRevealAll}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-sky-500/15 hover:bg-sky-500/30 border border-sky-300/70 text-sky-200 text-xs uppercase tracking-wider font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                ✦ Revelar Restantes ({5 - revealedCount})
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

// ============================================================================
// 5. EXPORTADOR DE DOSSIER PDF IMPRIMIBLE DE LA TIRADA EN CRUZ
// ============================================================================
function openPrintableCrossDossier(synthesis) {
  if (!synthesis) return;
  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) return;

  const dateStr = new Date(synthesis.timestamp || Date.now()).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  const cardsHtml = (synthesis.items || []).map(function (it) {
    return (
      '<article class="card-row">' +
      '<div class="card-head">' +
      '<strong>' + escPrint(it.position.numeral + ". " + it.position.label) + '</strong>' +
      '<span>' + escPrint(it.card.name) + ' · ' + (it.isReversed ? 'En Sombra (Invertida)' : 'En Luz (Al Derecho)') + ' · ' + escPrint(it.element) + '</span>' +
      '</div>' +
      '<p>' + escPrint(it.readingText) + '</p>' +
      '</article>'
    );
  }).join("");

  const plan = synthesis.plan72h;
  const red = synthesis.reduction;

  const html =
    '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<title>Dossier Tirada en Cruz — Oráculo del Velo Astral</title>' +
    '<style>' +
    'body{font-family:Georgia,serif;color:#1a1523;background:#fbf9f3;margin:0;padding:32px;line-height:1.6;}' +
    '.wrap{max-width:800px;margin:0 auto;background:#fff;border:1px solid #d4af37;border-radius:14px;padding:34px 40px;}' +
    'header{border-bottom:2px solid #d4af37;padding-bottom:16px;margin-bottom:22px;text-align:center;}' +
    '.eyebrow{font-family:system-ui,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#1b4d7e;font-weight:700;}' +
    'h1{margin:8px 0 6px;font-size:26px;color:#141024;}' +
    'h2{font-size:18px;color:#1b355c;border-bottom:1px solid #d9e4f2;padding-bottom:6px;margin:24px 0 12px;}' +
    '.box{background:#f7f9fc;border:1px solid #c6d7ec;border-radius:10px;padding:16px 20px;margin:14px 0;}' +
    '.verdict{background:#faf5e6;border:1px solid #d4af37;border-radius:10px;padding:16px 20px;margin:16px 0;}' +
    '.card-row{border-bottom:1px solid #eee7d4;padding:11px 0;page-break-inside:avoid;}' +
    '.card-head{display:flex;justify-content:space-between;gap:12px;font-family:system-ui,sans-serif;font-size:13px;color:#1c2d4a;margin-bottom:4px;}' +
    '.actions{text-align:center;margin-bottom:18px;}' +
    '.btn{font-family:system-ui,sans-serif;background:#121c38;color:#f7df8a;border:1px solid #d4af37;padding:10px 22px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;}' +
    '@media print{.actions{display:none;}body{background:#fff;padding:0;}.wrap{border:none;padding:0;}}' +
    '</style></head><body>' +
    '<div class="actions"><button class="btn" onclick="window.print()">Imprimir / Guardar como PDF</button></div>' +
    '<div class="wrap">' +
    '<header>' +
    '<div class="eyebrow">Oráculo del Velo Astral · Dossier de La Tirada en Cruz (5 Cartas) · ' + escPrint(dateStr) + '</div>' +
    '<h1>' + escPrint(synthesis.verdict.arcTitle) + '</h1>' +
    '<div>' + escPrint(synthesis.domainMeta.label) + ' · ' + escPrint(synthesis.verdict.arcBadge) + '</div>' +
    (synthesis.question ? '<p><em>“' + escPrint(synthesis.question) + '”</em></p>' : '') +
    '</header>' +
    '<section class="verdict">' +
    '<div class="eyebrow">Síntesis y Reducción Teosófica</div>' +
    '<p>' + escPrint(synthesis.verdict.narrativeSynthesis) + '</p>' +
    '<p><strong>Sello Numerológico Oculto:</strong> ' + escPrint(red.formula + " → " + red.numeral + " · " + red.name + (red.archetype ? (" (" + red.archetype + ")") : "")) + '</p>' +
    (red.interpretation ? '<p><em>' + escPrint(red.interpretation) + '</em></p>' : '') +
    (synthesis.masterPattern ? '<p><strong>Patrón Maestro Detectado:</strong> ' + escPrint(synthesis.masterPattern.title + " — " + synthesis.masterPattern.text) + '</p>' : '') +
    '</section>' +
    '<h2>Plan Táctico de Acción (Próximas 72 Horas)</h2>' +
    '<div class="box">' +
    '<p><strong>' + escPrint(plan.step1Title) + ':</strong> ' + escPrint(plan.step1Text) + '</p>' +
    '<p><strong>' + escPrint(plan.step2Title) + ':</strong> ' + escPrint(plan.step2Text) + '</p>' +
    '<p><strong>' + escPrint(plan.step3Title) + ':</strong> ' + escPrint(plan.step3Text) + '</p>' +
    '<p><strong>Acto Simbólico:</strong> ' + escPrint(plan.psychomagicAct) + '</p>' +
    '<p><strong>Mantra de Cierre:</strong> <em>“' + escPrint(plan.talismanPhrase) + '”</em></p>' +
    '</div>' +
    '<h2>Desglose de las 5 Posiciones de la Cruz</h2>' +
    cardsHtml +
    '</div></body></html>';

  win.document.open();
  win.document.write(html);
  win.document.close();
}

// ============================================================================
// 6. ESTACIÓN INDIVIDUAL DE LA TIRADA EN CRUZ
// ============================================================================
const CruzSimpleStationCard = memo(function CruzSimpleStationCard({
  item,
  method,
  onTogglePolarity
}) {
  const [deepTab, setDeepTab] = useState(null);
  const card = item.card;
  const pos = item.position;
  const isRev = Boolean(item.isReversed);
  const isCenter = item.index === 4;
  const activeDomains = card.domains || {};
  const activeAction = card.theAlchemy || card.actionOracle;

  return (
    <article
      id={"cruz-pos-" + item.index}
      className={
        "scroll-mt-20 rounded-3xl bg-[#0c0717]/95 border p-5 sm:p-7 shadow-[0_16px_44px_rgba(0,0,0,0.85)] " +
        (isCenter
          ? "border-2 border-[#d4af37] shadow-[0_0_40px_rgba(212,175,55,0.18)]"
          : isRev ? "border-purple-400/60" : "border-sky-400/50")
      }
      style={{ contain: "layout style paint" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3 mb-5">
        <div className="flex items-center gap-2.5">
          <span
            style={{ fontFamily: "'Cinzel', Georgia, serif" }}
            className={
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border flex-shrink-0 " +
              (isCenter
                ? "bg-amber-400 border-amber-100 text-[#090512]"
                : isRev ? "bg-purple-950 border-purple-300 text-purple-200" : "bg-sky-400 border-sky-100 text-[#090512]")
            }
          >
            {pos.numeral}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"text-xs sm:text-sm uppercase tracking-[0.1em] font-bold " + (isCenter ? "text-amber-300" : "text-sky-200")}>
                {pos.label}{isCenter && method === "theosophical" ? " (Cálculo Teosófico)" : ""}
              </span>
              <span
                className={
                  "px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wider font-bold border " +
                  (isRev ? "bg-purple-950/90 border-purple-400/70 text-purple-200" : "bg-emerald-950/90 border-emerald-500/60 text-emerald-300")
                }
              >
                {isRev ? "☽ En Sombra" : "☉ En Luz"}
              </span>
            </div>
            <p className="text-xs text-purple-100/85 italic">{pos.subtitle}</p>
          </div>
        </div>

        <a
          href={getCardHref(card, isRev)}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
          className="px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/50 text-purple-200 text-xs uppercase tracking-wider transition-colors"
        >
          ✦ Códice Completo
        </a>
      </div>

      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="flex-shrink-0 flex flex-col items-center gap-2.5">
          <div
            className={
              "relative w-[156px] h-[270px] sm:w-[176px] sm:h-[306px] rounded-2xl bg-[#07050a] border-2 overflow-hidden " +
              (isRev
                ? "border-purple-400 shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_24px_rgba(168,85,247,0.34)]"
                : isCenter
                  ? "border-[#d4af37] shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_28px_rgba(212,175,55,0.42)]"
                  : "border-sky-400/80 shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_24px_rgba(56,189,248,0.28)]")
            }
          >
            <div
              className="w-full h-full"
              style={{
                transform: isRev ? "rotate(180deg)" : "none",
                transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              <div className="absolute inset-1 rounded-xl overflow-hidden pointer-events-none">
                {TarotCardArt && <TarotCardArt card={card} />}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onTogglePolarity}
            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
            className={
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs uppercase tracking-[0.07em] transition-colors cursor-pointer " +
              (isRev
                ? "bg-purple-950/90 border-purple-400/70 text-purple-200 hover:border-amber-300"
                : "bg-[#120924] border-amber-400/50 text-amber-200 hover:bg-amber-500/20")
            }
          >
            {isRev ? <SunIcon className="w-3 h-3 text-amber-300" /> : <MoonIcon className="w-3 h-3 text-purple-300" />}
            <span>{isRev ? "Transmutar en Luz" : "Ver en Sombra"}</span>
          </button>

          <a
            href={getCardSimbologiaHref(card, isRev)}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
            className="btn-simbologia-lamina inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#d4af37]/75 bg-gradient-to-r from-[#121c38] via-[#1c2b54] to-[#121c38] text-amber-100 hover:text-white hover:border-amber-300 hover:scale-105 text-[11px] font-semibold uppercase tracking-[0.07em] shadow-[0_6px_18px_rgba(212,175,55,0.2)] transition-all duration-200 cursor-pointer no-underline whitespace-nowrap"
          >
            <EyeIcon className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
            <span>Simbología de la Carta</span>
          </a>
        </div>

        <div className="flex-1 w-full space-y-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-400 font-bold">
                {item.isMajor ? ("Arcano Mayor " + card.numeral) : ("Arcano Menor • " + (card.suitName || ""))}
              </span>
              <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-amber-400/30 text-[11px] text-amber-200">
                {item.element}
              </span>
            </div>
            <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xl sm:text-2xl text-amber-200 font-bold leading-tight">
              {card.name}: <span className={isRev ? "text-purple-300" : "text-amber-300"}>{card.subtitle}</span>
            </h3>
          </div>

          <div
            className={
              "p-4 rounded-2xl border-l-4 space-y-1 " +
              (isRev
                ? "bg-gradient-to-r from-purple-950/55 via-[#140a24] to-transparent border-purple-400"
                : isCenter
                  ? "bg-gradient-to-r from-amber-500/20 via-[#1a1026] to-transparent border-amber-300"
                  : "bg-gradient-to-r from-sky-500/15 via-[#11152b] to-transparent border-sky-400")
            }
          >
            <p className="text-base sm:text-[17px] text-amber-50/95 leading-relaxed">
              {item.readingText}
            </p>
          </div>

          {card.oracleVoice && (
            <p className="text-sm sm:text-base italic text-purple-100/90 pl-3.5 border-l-2 border-amber-400/45">
              “{card.oracleVoice}”
            </p>
          )}

          <div className="pt-1">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "psyche", label: isRev ? "La Herida" : "Psique", icon: EyeIcon },
                { id: "domains", label: "5 Dominios", icon: CompassIcon },
                { id: "alchemy", label: "Psicomagia", icon: FlameIcon }
              ].map(function (tab) {
                const IconC = tab.icon;
                const open = deepTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={function () {
                      sound && sound.playHarpNote && sound.playHarpNote(open ? 0 : 3);
                      setDeepTab(open ? null : tab.id);
                    }}
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                    className={
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer " +
                      (open
                        ? (isRev ? "bg-purple-600 border-purple-300 text-white" : "bg-amber-400 border-amber-200 text-black")
                        : "bg-white/[0.04] border-white/15 text-amber-200/80 hover:border-amber-400/50")
                    }
                  >
                    <IconC className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {deepTab && (
              <div className="mt-3">
                {deepTab === "psyche" && (
                  <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-400/35 text-sm sm:text-base space-y-1.5">
                    {isRev && card.theWound ? (
                      <React.Fragment>
                        <p className="text-amber-50/95"><strong className="text-purple-300">Herida Raíz: </strong>{card.theWound}</p>
                        {card.theIllusion && <p className="text-amber-100/90"><strong className="text-amber-300">Espejismo: </strong>{card.theIllusion}</p>}
                      </React.Fragment>
                    ) : (
                      <p className="text-amber-50/95">{card.psyche || card.lightAndShadow}</p>
                    )}
                  </div>
                )}

                {deepTab === "domains" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                    {activeDomains.love && <div className="p-2.5 rounded-xl bg-pink-500/[0.07] border border-pink-400/25"><strong className="text-pink-300 block">♥ Amor</strong>{activeDomains.love}</div>}
                    {activeDomains.work && <div className="p-2.5 rounded-xl bg-amber-500/[0.07] border border-amber-400/25"><strong className="text-amber-300 block">✦ Trabajo</strong>{activeDomains.work}</div>}
                    {activeDomains.money && <div className="p-2.5 rounded-xl bg-emerald-500/[0.07] border border-emerald-400/25"><strong className="text-emerald-300 block">◈ Dinero</strong>{activeDomains.money}</div>}
                    {activeDomains.spirit && <div className="p-2.5 rounded-xl bg-indigo-500/[0.08] border border-indigo-400/25"><strong className="text-indigo-300 block">❂ Espíritu</strong>{activeDomains.spirit}</div>}
                  </div>
                )}

                {deepTab === "alchemy" && activeAction && (
                  <div className="p-3.5 rounded-xl bg-amber-500/[0.08] border border-amber-400/40 text-sm space-y-1.5">
                    {activeAction.command && <p><strong className="text-emerald-300">✦ Decreto: </strong>{activeAction.command}</p>}
                    {activeAction.psychomagicAct && <p><strong className="text-amber-300">⚗ Acto Simbólico: </strong>{activeAction.psychomagicAct}</p>}
                    {activeAction.talismanPhrase && <p className="italic text-amber-200 font-semibold">“{activeAction.talismanPhrase}”</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});

// ============================================================================
// 7. CRÓNICA MAESTRA AAA DE LA TIRADA EN CRUZ (BALANZA + PLAN 72H + PDF + CONVERSIÓN)
// ============================================================================
const CruzSimpleRevealView = memo(function CruzSimpleRevealView({
  synthesis,
  initialJumpId,
  onToggleCardPolarity,
  onNewCruz,
  onSwitchToCruzCelta,
  onReset,
  onOpenGrimoire,
  onSealBurst
}) {
  const scrollRef = useRef(null);
  const copyTimerRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [actSealed, setActSealed] = useState(false);

  const centerCard = synthesis && synthesis.items && synthesis.items[4] ? synthesis.items[4].card : null;
  const checkoutCfg = useMemo(function () {
    return window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.getCheckoutConfig
      ? window.CruzSimpleOracleEngine.getCheckoutConfig()
      : null;
  }, []);

  useEffect(function () {
    if (initialJumpId) {
      setTimeout(function () {
        const el = document.getElementById(initialJumpId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 140);
    } else if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    return function () {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [initialJumpId, synthesis && synthesis.timestamp]);

  useEffect(function () {
    if (centerCard && window.TAROT_DB && typeof window.TAROT_DB.isPsychomagicActSealed === "function") {
      setActSealed(window.TAROT_DB.isPsychomagicActSealed(centerCard.id, Boolean(centerCard.isReversed)));
    } else {
      setActSealed(false);
    }
  }, [centerCard && centerCard.id, centerCard && centerCard.isReversed]);

  const jumpTo = useCallback(function (id) {
    sound && sound.playHarpNote && sound.playHarpNote(3);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleCopyFull = useCallback(function () {
    if (!synthesis) return;
    const lines = [
      "✦ LA TIRADA EN CRUZ (5 CARTAS) • ORÁCULO DEL VELO ASTRAL ✦",
      ""
    ];
    if (synthesis.question) lines.push("Consulta: “" + synthesis.question + "”");
    lines.push("Enfoque: " + synthesis.domainMeta.label);
    lines.push("Veredicto: " + synthesis.verdict.arcTitle + " (" + synthesis.verdict.arcBadge + ")");
    lines.push("Sello Teosófico: " + synthesis.reduction.formula + " → " + synthesis.reduction.numeral + " · " + synthesis.reduction.name);
    if (synthesis.reduction.interpretation) lines.push("Clave del Sello: " + synthesis.reduction.interpretation);
    if (synthesis.masterPattern) lines.push("Patrón Maestro: " + synthesis.masterPattern.title + " — " + synthesis.masterPattern.text);
    lines.push("");
    synthesis.items.forEach(function (it) {
      lines.push(it.position.numeral + ". " + it.position.label + " — " + it.card.name + (it.isReversed ? " (Sombra)" : " (Luz)") + ": " + it.readingText);
    });
    lines.push("");
    lines.push("✦ PLAN TÁCTICO 72H:");
    lines.push("- " + synthesis.plan72h.step1Title + ": " + synthesis.plan72h.step1Text);
    lines.push("- " + synthesis.plan72h.step2Title + ": " + synthesis.plan72h.step2Text);
    lines.push("- " + synthesis.plan72h.step3Title + ": " + synthesis.plan72h.step3Text);
    lines.push("✦ TALISMÁN: “" + synthesis.plan72h.talismanPhrase + "”");

    copyTextSafe(lines.join(String.fromCharCode(10))).then(function (ok) {
      if (!ok) return;
      sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(1);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(function () { setCopied(false); }, 2500);
    });
  }, [synthesis]);

  const handleSealMaster = useCallback(function (e) {
    if (!centerCard || !synthesis) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (window.TAROT_DB && typeof window.TAROT_DB.sealPsychomagicAct === "function") {
      window.TAROT_DB.sealPsychomagicAct(
        centerCard.id,
        Boolean(centerCard.isReversed),
        synthesis.plan72h.talismanPhrase,
        synthesis.plan72h.step3Text
      );
    }
    if (synthesis.plan72h.talismanPhrase) {
      copyTextSafe(synthesis.plan72h.talismanPhrase);
    }
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    sound && sound.playHarpNote && sound.playHarpNote(6);
    onSealBurst && onSealBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: 120, h: 60 });
    setActSealed(true);
  }, [centerCard, synthesis, onSealBurst]);

  if (!synthesis) return null;

  const items = synthesis.items;
  const bal = synthesis.balance;
  const red = synthesis.reduction;
  const plan = synthesis.plan72h;
  const verdict = synthesis.verdict;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 14%, #10203d 0%, #090510 56%, #040207 100%)" }}
    >
      {/* BARRA SUPERIOR FIJA FUERA DEL SCROLL */}
      <div className="flex-shrink-0 z-50 w-full bg-[#07040f] border-b border-sky-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.92)] px-2.5 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xs sm:text-sm text-sky-200 font-bold mr-1 hidden lg:inline whitespace-nowrap">
              ✦ Tirada en Cruz
            </span>
            {[
              { id: "cruz-mapa", label: "Mapa +" },
              { id: "cruz-ejes", label: "Balanza y Ejes" },
              { id: "cruz-cartas", label: "Las 5 Cartas" },
              { id: "cruz-plan", label: "Plan 72h" },
              { id: "cruz-veredicto", label: "✦ Veredicto" }
            ].map(function (nav) {
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={function () { jumpTo(nav.id); }}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className="flex-shrink-0 whitespace-nowrap px-2.5 sm:px-3 py-1 rounded-full text-xs uppercase tracking-wider bg-[#101c36] hover:bg-sky-500/25 border border-sky-400/45 text-sky-100 cursor-pointer transition-colors"
                >
                  {nav.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={function () { openPrintableCrossDossier(synthesis); }}
              style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-950/80 hover:bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              <PrinterIcon className="w-3.5 h-3.5" /> PDF
            </button>
            {onOpenGrimoire && (
              <button
                type="button"
                onClick={function () { onOpenGrimoire("diary"); }}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-[#140b26] hover:bg-purple-500/25 border border-purple-400/55 text-purple-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
              >
                ✦ Grimorio
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#241608] hover:bg-amber-500/30 border border-[#d4af37] text-amber-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" /> Altar
            </button>
          </div>
        </div>
      </div>

      {/* CUERPO SCROLLEABLE */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 lg:px-10 pt-6 pb-24"
        style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
      >
        <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-10">

          {/* 1. CABECERA + MAPA '+' MINIATURA + BALANZA DE FUERZAS + SELLO TEOSÓFICO */}
          <section id="cruz-mapa" className="scroll-mt-20 space-y-6">
            <header className="text-center space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-3.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/55 text-xs uppercase tracking-[0.12em] text-sky-200 font-bold">
                  ✦ {verdict.arcBadge}
                </span>
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-3.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/45 text-xs uppercase tracking-[0.08em] text-purple-200">
                  {synthesis.domainMeta.sigil} {synthesis.domainMeta.label}
                </span>
              </div>
              <h2 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-4xl md:text-5xl text-amber-200 font-bold leading-tight">
                {verdict.arcTitle}
              </h2>
              {synthesis.question && (
                <p className="text-base sm:text-lg italic text-sky-100/90 max-w-2xl mx-auto">
                  “{synthesis.question}”
                </p>
              )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Mini Mapa '+' Clickeable */}
              <div className="lg:col-span-6 rounded-3xl bg-[#0b0617]/95 border border-sky-400/40 p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-sky-300 font-bold">
                    ✦ Mapa Interactivo de tu Cruz
                  </span>
                  <span className="text-xs text-purple-200/80">Tocá cualquier posición</span>
                </div>

                <div className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-3 py-1 max-w-[300px] mx-auto">
                  <div />
                  <button type="button" onClick={function () { jumpTo("cruz-pos-2"); }} className="relative w-14 h-[92px] rounded-lg overflow-hidden border border-sky-300/80 hover:scale-110 transition-transform cursor-pointer" title={"III. Consejo: " + items[2].card.name}>
                    <div className="w-full h-full" style={{ transform: items[2].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[2].card} />}</div>
                    <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-sky-300">III</span>
                  </button>
                  <div />

                  <button type="button" onClick={function () { jumpTo("cruz-pos-0"); }} className="relative w-14 h-[92px] rounded-lg overflow-hidden border border-emerald-400/80 hover:scale-110 transition-transform cursor-pointer" title={"I. A Favor: " + items[0].card.name}>
                    <div className="w-full h-full" style={{ transform: items[0].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[0].card} />}</div>
                    <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-emerald-300">I</span>
                  </button>

                  <button type="button" onClick={function () { jumpTo("cruz-pos-4"); }} className="relative w-16 h-[104px] rounded-lg overflow-hidden border-2 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:scale-110 transition-transform cursor-pointer" title={"V. Síntesis: " + items[4].card.name}>
                    <div className="w-full h-full" style={{ transform: items[4].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[4].card} />}</div>
                    <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-amber-300">V</span>
                  </button>

                  <button type="button" onClick={function () { jumpTo("cruz-pos-1"); }} className="relative w-14 h-[92px] rounded-lg overflow-hidden border border-rose-400/80 hover:scale-110 transition-transform cursor-pointer" title={"II. En Contra: " + items[1].card.name}>
                    <div className="w-full h-full" style={{ transform: items[1].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[1].card} />}</div>
                    <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-rose-300">II</span>
                  </button>

                  <div />
                  <button type="button" onClick={function () { jumpTo("cruz-pos-3"); }} className="relative w-14 h-[92px] rounded-lg overflow-hidden border border-sky-300/80 hover:scale-110 transition-transform cursor-pointer" title={"IV. Resultado: " + items[3].card.name}>
                    <div className="w-full h-full" style={{ transform: items[3].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[3].card} />}</div>
                    <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-sky-300">IV</span>
                  </button>
                  <div />
                </div>
              </div>

              {/* Balanza de Fuerzas + Sello Teosófico Marsellés */}
              <div className="lg:col-span-6 rounded-3xl bg-[#0b0617]/95 border border-[#d4af37]/45 p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold">
                      ⚖ Balanza de Fuerzas (I vs II)
                    </span>
                    <span className="font-ui text-xs font-bold text-emerald-300">{bal.balanceLabel}</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between font-ui text-xs font-bold">
                      <span className="text-emerald-300">A Favor ({bal.favorPercent}%)</span>
                      <span className="text-rose-300">Fricción ({100 - bal.favorPercent}%)</span>
                    </div>
                    <div className="relative h-3.5 rounded-full bg-rose-950/75 border border-white/15 overflow-hidden">
                      <motion.div
                        initial={{ width: "50%" }}
                        animate={{ width: bal.favorPercent + "%" }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-300"
                      />
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">
                    {verdict.narrativeSynthesis}
                  </p>
                </div>

                {/* Sello Numerológico Teosófico */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#1a112e] via-[#120b22] to-[#1a112e] border border-amber-400/45 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.12em] text-amber-300 font-bold">
                      ☿ Sello Teosófico Oculto (Reducción Marsellesa)
                    </span>
                    <code className="text-xs text-sky-200 bg-black/50 px-2 py-0.5 rounded border border-sky-400/30">
                      {red.formula}
                    </code>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <strong style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-amber-200">
                      {red.numeral} · {red.name}{red.archetype ? (" — " + red.archetype) : ""}
                    </strong>
                    <a
                      href={getCardSimbologiaHref(red.arcanaId, false)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                      className="text-xs uppercase tracking-wider text-sky-300 hover:text-amber-300 underline"
                    >
                      Ver Simbología del Sello ›
                    </a>
                  </div>
                  {red.interpretation && (
                    <p className="text-xs sm:text-sm text-amber-100/90 italic leading-relaxed pt-1 border-t border-white/10">
                      “{red.interpretation}”
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 2. LOS 2 EJES CRUZADOS + PATRÓN MAESTRO */}
          <section id="cruz-ejes" className="scroll-mt-20 space-y-4">
            {synthesis.masterPattern && (
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1a1030] via-[#0e1933] to-[#1a1030] border border-amber-300/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
                <div className="space-y-1">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="inline-block px-3 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/50 text-xs uppercase tracking-[0.1em] text-amber-200 font-bold">
                    {synthesis.masterPattern.badge}
                  </span>
                  <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-100 font-bold pt-1">
                    Patrón Maestro: {synthesis.masterPattern.title}
                  </h4>
                  <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">
                    {synthesis.masterPattern.text}
                  </p>
                </div>
              </div>
            )}
            <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
              Cruce de los Dos Ejes de la Cruz
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {synthesis.axes.map(function (ax) {
                return (
                  <div key={ax.id} className="p-5 sm:p-6 rounded-2xl bg-[#0c0717]/95 border border-sky-400/35 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-sky-300 font-bold">
                        {ax.code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 font-semibold">
                        {ax.tag}
                      </span>
                    </div>
                    <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-100 font-bold">
                      {ax.title}
                    </h4>
                    <p className="font-ui text-xs text-sky-200/90">{ax.cardsLabel}</p>
                    <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{ax.text}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. LAS 5 ESTACIONES DE LA CRUZ */}
          <section id="cruz-cartas" className="scroll-mt-20 space-y-5">
            <div className="border-b border-sky-400/30 pb-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-sky-300 font-bold block">
                Lectura Posición por Posición
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
                Las 5 Cartas de tu Cruz
              </h3>
            </div>
            <div className="space-y-5">
              {items.map(function (it) {
                return (
                  <CruzSimpleStationCard
                    key={it.position.key + "_" + it.card.id}
                    item={it}
                    method={synthesis.method}
                    onTogglePolarity={function () { onToggleCardPolarity && onToggleCardPolarity(it.index); }}
                  />
                );
              })}
            </div>
          </section>

          {/* 4. PLAN TÁCTICO DE ACCIÓN (PRÓXIMAS 72 HORAS) */}
          <section id="cruz-plan" className="scroll-mt-20 rounded-3xl bg-[#0c0717]/95 border border-emerald-400/45 p-5 sm:p-8 space-y-5">
            <div className="space-y-1">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-emerald-300 font-bold block">
                ✦ Bajada a Tierra Inmediata
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
                Tu Plan Táctico para las Próximas 72 Horas
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/35 border border-emerald-400/40 space-y-1.5">
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                  {plan.step1Title}
                </h4>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{plan.step1Text}</p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/35 border border-rose-400/40 space-y-1.5">
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-rose-300 font-bold">
                  {plan.step2Title}
                </h4>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{plan.step2Text}</p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-sky-950/40 border border-sky-400/45 space-y-1.5">
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-sky-300 font-bold">
                  {plan.step3Title}
                </h4>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{plan.step3Text}</p>
              </div>
            </div>
          </section>

          {/* 5. SELLO FINAL + CONVERSIÓN PREMIUM + PUENTE A CRUZ CELTA */}
          <section id="cruz-veredicto" className="scroll-mt-20 rounded-3xl bg-gradient-to-b from-[#131d3b] via-[#0c0618] to-[#06030c] border-2 border-[#d4af37] p-6 sm:p-9 shadow-[0_0_60px_rgba(212,175,55,0.2)] space-y-6">
            <div className="p-5 rounded-2xl bg-amber-500/[0.08] border border-amber-400/45 space-y-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-widest text-amber-300 font-bold block">
                ⚗ Acto Simbólico de Decisión • Horizonte: {verdict.timing}
              </span>
              <p className="text-base sm:text-lg text-amber-100 leading-relaxed">{plan.psychomagicAct}</p>
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-lg italic font-bold text-amber-200">“{plan.talismanPhrase}”</p>
                <button
                  type="button"
                  onClick={handleSealMaster}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className={
                    "inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold transition-transform cursor-pointer whitespace-nowrap " +
                    (actSealed
                      ? "bg-emerald-500/25 border border-emerald-400 text-emerald-200"
                      : "bg-gradient-to-r from-[#2c1b08] via-[#d4af37] to-[#2c1b08] text-black border border-amber-200 hover:scale-105")
                  }
                >
                  {actSealed ? <React.Fragment><CheckIcon className="w-4 h-4" /> Sellado en Grimorio</React.Fragment> : <React.Fragment><SparklesIcon className="w-4 h-4" /> Sellar Decreto</React.Fragment>}
                </button>
              </div>
            </div>

            {checkoutCfg && checkoutCfg.enabled && (
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#121f3f] via-[#191032] to-[#121f3f] border border-amber-300/60 space-y-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold block">
                    {checkoutCfg.eyebrow}
                  </span>
                  <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-100 font-bold">
                    {checkoutCfg.title}
                  </h4>
                  <p className="text-sm sm:text-base text-purple-100/90 leading-relaxed">
                    {checkoutCfg.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <button
                    type="button"
                    onClick={function () { openPrintableCrossDossier(synthesis); }}
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#07050a] font-black text-xs uppercase tracking-[0.08em] border border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.35)] hover:scale-105 transition-transform cursor-pointer"
                  >
                    <PrinterIcon className="w-4 h-4" /> {checkoutCfg.primaryLabel}
                  </button>

                  {onSwitchToCruzCelta && (
                    <button
                      type="button"
                      onClick={onSwitchToCruzCelta}
                      style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-300/65 text-purple-100 font-bold text-xs uppercase tracking-[0.08em] cursor-pointer transition-colors"
                    >
                      ✦ Profundizar con Cruz Celta (10 Cartas)
                    </button>
                  )}

                  {checkoutCfg.secondaryUrl && checkoutCfg.secondaryLabel && (
                    <a
                      href={checkoutCfg.secondaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/75 text-emerald-100 font-bold text-xs uppercase tracking-[0.08em] transition-colors"
                    >
                      ✦ {checkoutCfg.secondaryLabel}
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyFull}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className={
                  "inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs uppercase tracking-[0.08em] font-bold border transition-colors cursor-pointer " +
                  (copied
                    ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                    : "bg-[#140a24] border-amber-400/60 text-amber-200 hover:bg-amber-500/20")
                }
              >
                {copied ? <React.Fragment><CheckIcon className="w-4 h-4" /> Lectura Copiada</React.Fragment> : <React.Fragment><CopyIcon className="w-4 h-4" /> Copiar Lectura Completa</React.Fragment>}
              </button>

              {onNewCruz && (
                <button
                  type="button"
                  onClick={onNewCruz}
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#0e325c] via-[#38bdf8] to-[#0e325c] text-[#050814] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-sky-200 shadow-[0_0_25px_rgba(56,189,248,0.4)] hover:scale-105 transition-transform cursor-pointer"
                >
                  <PlusCrossIcon className="w-4 h-4" /> Nueva Tirada en Cruz
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
});

window.CruzSimpleSpreadEngine = {
  DOMAINS_UI: DOMAINS_UI,
  getCruzSimpleDialogue: getCruzSimpleDialogue,
  playCruzSimpleShuffleAudio: playCruzSimpleShuffleAudio,
  CruzSimpleSetupModal: CruzSimpleSetupModal,
  CruzSimpleShuffleDeck: CruzSimpleShuffleDeck,
  CruzSimpleTableBoard: CruzSimpleTableBoard,
  CruzSimpleRevealView: CruzSimpleRevealView
};
`;

(function compileMotorCruzSimple() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + MOTOR_CRUZ_SIMPLE_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Motor AAA de La Tirada en Cruz (5 Cartas • Teosófica + Plan 72h) activo.", "color: #38bdf8; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de motor_cruz_simple.js");
  }
})();
// --- FIN DEL ARCHIVO ---
