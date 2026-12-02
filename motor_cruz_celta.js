// ============================================================================
// ARCHIVO: motor_cruz_celta.js
// Motor Triple-A de "La Cruz Celta" (10 Cartas) — Oráculo del Velo Astral
// - Modal de Encuadre Ceremonial (Mazo 22/78 + 5 Enfoques + Pregunta Privada)
// - Barajada Ceremonial de la Cruz + Báculo (GPU 60 FPS + Aceleración al Tocar)
// - Tablero Geométrico Interactivo (Carta II cruzada a 90° + Cascada 1 a 10)
// - Crónica Maestra: Mapa Interactivo + 4 Ejes Cruzados + Balance Elemental
//   + 10 Estaciones con Luz/Sombra en vivo + Botón "Simbología de la Carta"
//   + Exportación Dossier PDF imprimible + Hook de Conversión Premium
// Compatible 100% con file:/// (Babel aislado, cero CORS, cero backslashes)
// ============================================================================

const MOTOR_CRUZ_CELTA_SOURCE = `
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
const CrossIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="6"/><path d="M12 2v20"/><path d="M2 12h20"/>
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
  { id: "general", label: "Panorama Integral", shortLabel: "General", sigil: "✦" },
  { id: "love", label: "Amor y Vínculos", shortLabel: "Amor", sigil: "♥" },
  { id: "work", label: "Trabajo y Vocación", shortLabel: "Trabajo", sigil: "⚔" },
  { id: "money", label: "Dinero y Patrimonio", shortLabel: "Dinero", sigil: "◈" },
  { id: "purpose", label: "Propósito y Evolución", shortLabel: "Propósito", sigil: "❂" }
];

const CELTA_QUESTION_BANK = {
  general: [
    "¿Cómo evoluciona mi situación actual en los próximos meses?",
    "¿Qué energía oculta está guiando este momento de mi vida?",
    "¿Qué necesito transformar para llegar a un mejor desenlace?"
  ],
  love: [
    "¿Cómo evoluciona esta historia afectiva a mediano plazo?",
    "¿Qué raíz inconsciente influye hoy en mi forma de vincularme?",
    "¿Qué bloquea y qué impulsa nuestra conexión?"
  ],
  work: [
    "¿Hacia dónde evoluciona mi proyecto laboral en los próximos meses?",
    "¿Qué oportunidades y desafíos vienen en mi carrera?",
    "¿Qué decisión clave define mi próximo salto laboral?"
  ],
  money: [
    "¿Cómo se proyecta mi panorama económico en los próximos meses?",
    "¿Qué creencia o freno está limitando mi abundancia?",
    "¿Qué paso consolida mi estabilidad material a largo plazo?"
  ],
  purpose: [
    "¿Qué ciclo profundo estoy atravesando y hacia dónde me lleva?",
    "¿Qué talento o llamado interior pide salir a la luz?",
    "¿Cuál es la lección maestra de este período de mi vida?"
  ]
};

// ============================================================================
// 1. DIÁLOGOS DE SIBILIA Y AUDIO CEREMONIAL DE LA CRUZ CELTA
// ============================================================================
function getCruzCeltaDialogue(phase, revealedCount, domainId) {
  const dom = DOMAINS_UI.find(function (d) { return d.id === domainId; }) || DOMAINS_UI[0];
  const domTxt = domainId && domainId !== "general" ? (" sobre " + dom.shortLabel) : "";

  if (phase === "SHUFFLING") {
    return "La Cruz Celta" + domTxt + " está trazando los cuatro puntos cardinales y el Báculo del Destino... sostené tu intención en calma.";
  }
  if (phase === "CELTA_BOARD") {
    if (!revealedCount) {
      return "Las diez cartas ya reposan en su geometría sagrada. Tocá la Carta I para despertar el centro o elegí revelar las diez en cascada.";
    }
    if (revealedCount < 10) {
      return "Has revelado " + revealedCount + " de 10 arcanos. Seguí el pulso dorado sobre el tablero o desplegá el resto de una sola vez.";
    }
    return "Las diez cartas de tu Cruz Celta están abiertas. Ingresá a tu Crónica Maestra para leer los 4 ejes cruzados y el veredicto final.";
  }
  return "La Cruz Celta despliega un mapa completo de 10 arcanos: presente, desafío, raíz, pasado, meta, entorno y desenlace.";
}

function playCruzCeltaShuffleAudio() {
  if (!sound) return [];
  const timers = [];
  sound.init && sound.init();
  sound.playHeavyCardThud && sound.playHeavyCardThud(1);
  [180, 360, 560, 780, 1000, 1240, 1500, 1780, 2060, 2320].forEach(function (ms, idx) {
    timers.push(setTimeout(function () {
      sound.playHeavyCardThud && sound.playHeavyCardThud(0.82 + (idx % 5) * 0.07);
      if (idx === 3 || idx === 6 || idx === 9) {
        sound.playHarpNote && sound.playHarpNote(idx % 6);
      }
    }, ms));
  });
  return timers;
}

// ============================================================================
// 2. MODAL DE ENCUADRE CEREMONIAL (MAZO + ENFOQUE + PREGUNTA PRIVADA)
// ============================================================================
const CruzCeltaSetupModal = memo(function CruzCeltaSetupModal({
  isOpen,
  initialDeckMode = "all",
  initialDomain = "general",
  onClose,
  onStart
}) {
  const [deckMode, setDeckMode] = useState(initialDeckMode);
  const [domain, setDomain] = useState(initialDomain);
  const [question, setQuestion] = useState("");
  const [compulsionAlert, setCompulsionAlert] = useState(null);

  useEffect(function () {
    if (isOpen) {
      setDeckMode(initialDeckMode || "all");
      setDomain(initialDomain || "general");
      setQuestion("");
      if (window.CruzCeltaOracleEngine && typeof window.CruzCeltaOracleEngine.checkCompulsion === "function") {
        const pre = window.CruzCeltaOracleEngine.checkCompulsion("", initialDomain || "general");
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
    if (!bypassGuardian && window.CruzCeltaOracleEngine && typeof window.CruzCeltaOracleEngine.checkCompulsion === "function") {
      const check = window.CruzCeltaOracleEngine.checkCompulsion(question, domain);
      if (check && check.triggered) {
        sound && sound.playHarpNote && sound.playHarpNote(1);
        setCompulsionAlert(check);
        return;
      }
    }
    sound && sound.init && sound.init();
    onStart && onStart({
      deckMode: deckMode,
      domain: domain,
      question: question.trim()
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="celta-setup-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 bg-[#030108]/95 overflow-y-auto"
        >
          <motion.div
            key="celta-setup-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24 }}
            className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#090513] border-2 border-[#d4af37]/80 shadow-[0_24px_75px_rgba(0,0,0,0.95)] overflow-hidden text-amber-50 select-text"
          >
            <header className="flex-shrink-0 px-5 sm:px-6 py-4 bg-gradient-to-b from-[#1e1233] to-[#090513] border-b border-amber-500/30 flex items-center justify-between gap-3">
              <div>
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold flex items-center gap-1.5">
                  <CrossIcon className="w-3.5 h-3.5" /> Tirada Maestra • 10 Cartas
                </span>
                <h2 style={{ fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" }} className="text-xl sm:text-2xl text-amber-200 font-bold leading-tight mt-0.5">
                  La Cruz Celta
                </h2>
                <p style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs text-purple-200/85 mt-0.5">
                  La Cruz del Presente (I–VI) + El Báculo del Destino (VII–X) + 4 Ejes Cruzados
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="p-2 rounded-full bg-white/[0.05] hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 cursor-pointer transition-colors"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5" style={{ WebkitOverflowScrolling: "touch" }}>
              {/* 1. Mazo */}
              <div className="space-y-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold block">
                  1. Elegí el mazo para tu Cruz Celta
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={function () { sound && sound.playHarpNote && sound.playHarpNote(4); setDeckMode("all"); }}
                    className={
                      "text-left p-3.5 rounded-2xl border transition-colors cursor-pointer " +
                      (deckMode === "all"
                        ? "bg-gradient-to-br from-[#231506] to-[#1a0d2e] border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.22)]"
                        : "bg-[#0d0719] border-white/15 hover:border-amber-400/45")
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider font-bold text-amber-200">
                        ✦ Mazo Completo
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 font-bold">
                        78 Cartas
                      </span>
                    </div>
                    <p className="text-sm text-purple-100/95 mt-1.5 leading-relaxed">
                      Tradicional para la Cruz Celta: distingue hitos de destino (Mayores) de acciones cotidianas (Menores).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={function () { sound && sound.playHarpNote && sound.playHarpNote(2); setDeckMode("majors"); }}
                    className={
                      "text-left p-3.5 rounded-2xl border transition-colors cursor-pointer " +
                      (deckMode === "majors"
                        ? "bg-gradient-to-br from-[#1f0d36] to-[#120924] border-purple-300 shadow-[0_0_16px_rgba(192,132,252,0.22)]"
                        : "bg-[#0d0719] border-white/15 hover:border-purple-400/45")
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider font-bold text-purple-200">
                        ☉ Solo Arquetipos
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/40 text-xs text-purple-200 font-bold">
                        22 Mayores
                      </span>
                    </div>
                    <p className="text-sm text-purple-100/95 mt-1.5 leading-relaxed">
                      Lectura de alta intensidad simbólica enfocada en grandes ciclos y decisiones de vida.
                    </p>
                  </button>
                </div>
              </div>

              {/* 2. Enfoque */}
              <div className="space-y-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold block">
                  2. Enfoque principal de la lectura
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
                          "px-3 py-1.5 rounded-full text-xs uppercase tracking-wider border transition-colors cursor-pointer " +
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

              {/* 3. Pregunta opcional privada */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="celta-question-input" style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/90 font-bold">
                    3. Tu consulta o tema central (opcional)
                  </label>
                  <span className="text-xs text-emerald-300/95">100% privada en tu equipo</span>
                </div>
                <input
                  id="celta-question-input"
                  type="text"
                  maxLength={180}
                  value={question}
                  onChange={function (e) { setQuestion(e.target.value); }}
                  onKeyDown={function (e) { if (e.key === "Enter") handleLaunch(false); }}
                  placeholder="Ej: ¿Hacia dónde evoluciona mi proyecto laboral en los próximos meses?"
                  style={{ userSelect: "text", WebkitUserSelect: "text" }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#05020a] border border-amber-500/40 focus:border-amber-300 focus:outline-none text-sm sm:text-base text-amber-50 placeholder:text-amber-200/60 select-text"
                />
                <div className="pt-1 space-y-1.5">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.08em] text-amber-200/75 block">
                    ✦ Ideas para preguntar (tocá para completar):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(CELTA_QUESTION_BANK[domain] || CELTA_QUESTION_BANK.general).map(function (qText) {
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
                    Es otra consulta • Abrir Cruz Celta igual
                  </button>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 px-5 sm:px-6 py-4 bg-[#07040f] border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-3">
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
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#2c1b08] via-[#d4af37] to-[#2c1b08] text-[#07050a] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-amber-200 shadow-[0_0_24px_rgba(212,175,55,0.48)] hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <CrossIcon className="w-4 h-4" />
                <span>Barajar Cruz Celta (10 Cartas)</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

// ============================================================================
// 3. BARAJADA CEREMONIAL DE LA CRUZ CELTA (CON SOPORTE BOOST AL TOCAR)
// ============================================================================
const CruzCeltaShuffleDeck = memo(function CruzCeltaShuffleDeck({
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

  const rx = isMobile ? 96 : isWideDesktop ? 250 : isDesktop ? 205 : 152;
  const ry = isMobile ? 54 : isWideDesktop ? 112 : isDesktop ? 92 : 74;

  // Coordenadas geométricas que dibujan la Cruz + el Báculo en el aire antes de concentrarse
  const formation = [
    { x: -rx * 0.22, y: 0, rot: 0 },
    { x: -rx * 0.22, y: 0, rot: 90 },
    { x: -rx * 0.22, y: ry * 0.95, rot: 0 },
    { x: -rx * 0.92, y: 0, rot: -12 },
    { x: -rx * 0.22, y: -ry * 0.95, rot: 0 },
    { x: rx * 0.44, y: 0, rot: 12 },
    { x: rx * 1.05, y: ry * 0.82, rot: 6 },
    { x: rx * 1.05, y: ry * 0.28, rot: 3 },
    { x: rx * 1.05, y: -ry * 0.28, rot: -3 },
    { x: rx * 1.05, y: -ry * 0.82, rot: -6 }
  ];

  const cards10 = shuffleCards.slice(0, 10);

  return (
    <div className="relative z-20 w-full h-64 sm:h-76 lg:h-[340px] xl:h-[390px] flex items-center justify-center mt-2 mb-6" style={{ perspective: "1300px", contain: "layout style" }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.4 }}
        animate={
          isBoosted
            ? { opacity: [null, 0.9, 0], scale: [null, 1.35, 0.4] }
            : { opacity: [0, 0.78, 0.95, 0.45, 0], scale: [0.4, 1.15, 1.3, 0.85, 0.4] }
        }
        transition={{ duration: isBoosted ? boostSec : 2.4, ease: "easeInOut" }}
        className="absolute w-64 h-64 lg:w-96 lg:h-96 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(254,240,138,0.45) 0%, rgba(168,85,247,0.2) 45%, transparent 74%)",
          willChange: "transform, opacity"
        }}
      />

      {cards10.map(function (card, i) {
        const pt = formation[i] || { x: 0, y: 0, rot: 0 };
        const side = i % 2 === 0 ? -1 : 1;

        const normalAnim = {
          x: [0, side * rx * 0.55, pt.x, pt.x * 0.45, 0],
          y: [-i * 1.5, -24 + (i % 4) * 10, pt.y, pt.y * 0.35, -i * 1.4],
          rotateZ: [0, side * 26, pt.rot, pt.rot * 0.4, 0],
          scale: [1, 0.94, 0.82, 1.04, 1]
        };

        const fastAnim = boostSec >= 0.48
          ? {
            x: [null, pt.x * 0.38, 0],
            y: [null, pt.y * 0.35, -i * 1.4],
            rotateZ: [null, pt.rot * 0.35, 0],
            scale: [null, 1.04, 1]
          }
          : {
            x: 0,
            y: -i * 1.4,
            rotateZ: 0,
            scale: 1
          };

        return (
          <motion.div
            key={card.id + "-celta-shuf-" + i}
            initial={{ x: 0, y: -i * 1.5, rotateZ: 0, scale: 1 }}
            animate={isBoosted ? fastAnim : normalAnim}
            transition={
              isBoosted
                ? { duration: boostSec, ease: [0.22, 1, 0.36, 1], delay: Math.min(0.08, i * 0.007) }
                : { duration: 2.3, times: [0, 0.24, 0.58, 0.84, 1], ease: "easeInOut", delay: i * 0.022 }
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
// 4. TABLERO GEOMÉTRICO INTERACTIVO DE LAS 10 CARTAS (LA CRUZ + EL BÁCULO)
// ============================================================================
const BoardCardSlot = memo(function BoardCardSlot({
  card,
  pos,
  isRevealed,
  isNextHint,
  isCrossed,
  onFlip,
  compact
}) {
  const BackImg = window.CardBackSprite;
  const isRev = Boolean(card && card.isReversed);

  const dims = compact
    ? (isCrossed ? "w-[58px] h-[100px] sm:w-[74px] sm:h-[126px]" : "w-[62px] h-[106px] sm:w-[78px] sm:h-[134px]")
    : (isCrossed ? "w-[74px] h-[126px] sm:w-[86px] sm:h-[146px] lg:w-[98px] lg:h-[168px]" : "w-[80px] h-[138px] sm:w-[94px] sm:h-[162px] lg:w-[106px] lg:h-[184px]");

  return (
    <motion.button
      type="button"
      onClick={onFlip}
      whileHover={{ scale: isCrossed ? 1.07 : 1.06, zIndex: 35 }}
      whileTap={{ scale: 0.96 }}
      title={pos.numeral + ". " + pos.label + (isRevealed ? (" — " + card.name) : " (Tocá para revelar)")}
      className={
        "group relative rounded-xl transition-shadow duration-300 cursor-pointer focus:outline-none " +
        dims + " " +
        (isRevealed
          ? (isRev
            ? "ring-2 ring-purple-400 shadow-[0_10px_28px_rgba(168,85,247,0.45)]"
            : "ring-2 ring-amber-300 shadow-[0_10px_28px_rgba(251,191,36,0.42)]")
          : isNextHint
            ? "ring-2 ring-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.58)]"
            : "ring-1 ring-[#d4af37]/55 shadow-[0_10px_24px_rgba(0,0,0,0.85)]")
      }
      style={{
        transform: isCrossed ? "rotate(90deg)" : "none",
        backgroundColor: "#090512"
      }}
    >
      <div className="relative w-full h-full rounded-xl overflow-hidden">
        {isRevealed ? (
          <div
            className="w-full h-full"
            style={{
              transform: isRev ? "rotate(180deg)" : "none",
              transition: "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          >
            {TarotCardArt && <TarotCardArt card={card} />}
          </div>
        ) : (
          <div className="w-full h-full relative">
            {BackImg && <BackImg />}
            {isNextHint && (
              <div
                aria-hidden
                className="absolute inset-0 rounded-xl pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(254,240,138,0.28) 0%, transparent 72%)" }}
              />
            )}
          </div>
        )}
      </div>

      {/* Etiqueta numeral (contra-rotada en Carta II para que siempre se lea derecha) */}
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif",
          transform: isCrossed ? "rotate(-90deg)" : "none"
        }}
        className={
          "absolute -top-2.5 -left-2.5 z-20 min-w-[24px] h-6 px-1.5 rounded-full text-[11px] font-black flex items-center justify-center border shadow-md " +
          (isRevealed
            ? (isRev ? "bg-purple-600 border-purple-200 text-white" : "bg-amber-400 border-amber-100 text-[#090512]")
            : isNextHint
              ? "bg-amber-300 border-white text-black animate-pulse"
              : "bg-[#120924] border-[#d4af37]/75 text-amber-200")
        }
      >
        {pos.numeral}
      </span>
    </motion.button>
  );
});

const CruzCeltaTableBoard = memo(function CruzCeltaTableBoard({
  cards,
  revealedMask,
  domainMeta,
  question,
  onFlipCard,
  onRevealAll,
  onOpenChronicle,
  onReset
}) {
  const positions = (window.CruzCeltaOracleEngine && window.CruzCeltaOracleEngine.POSITIONS) || [];
  const revealedCount = revealedMask.filter(Boolean).length;
  const allRevealed = revealedCount >= 10;
  const nextIndex = revealedMask.findIndex(function (v) { return !v; });
  const [lastFlippedIdx, setLastFlippedIdx] = useState(null);

  const handleSlotClick = function (idx, e) {
    if (!revealedMask[idx]) {
      setLastFlippedIdx(idx);
      onFlipCard && onFlipCard(idx, e);
    } else if (allRevealed) {
      onOpenChronicle && onOpenChronicle("celta-pos-" + idx);
    } else {
      setLastFlippedIdx(idx);
    }
  };

  const activeIdx = lastFlippedIdx !== null && revealedMask[lastFlippedIdx]
    ? lastFlippedIdx
    : (revealedCount > 0 ? revealedMask.lastIndexOf(true) : -1);
  const activeCard = activeIdx >= 0 ? cards[activeIdx] : null;
  const activePos = activeIdx >= 0 ? positions[activeIdx] : null;

  if (!cards || cards.length < 10 || positions.length < 10) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 18%, #1d1036 0%, #090510 58%, #040207 100%)" }}
    >
      {/* Barra superior fija */}
      <div className="flex-shrink-0 z-50 w-full bg-[#07040f] border-b border-[#d4af37]/50 shadow-[0_10px_28px_rgba(0,0,0,0.92)] px-3 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xs sm:text-sm text-amber-300 font-bold whitespace-nowrap">
              ✦ La Cruz Celta
            </span>
            <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-xs text-amber-200 font-semibold whitespace-nowrap">
              {revealedCount}/10 reveladas
            </span>
            {domainMeta && (
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/40 text-xs text-purple-200 whitespace-nowrap">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#2c1b08] via-[#d4af37] to-[#2c1b08] text-[#07050a] text-xs uppercase tracking-wider font-black border border-amber-200 shadow-[0_0_16px_rgba(212,175,55,0.4)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                <SparklesIcon className="w-3.5 h-3.5" /> Revelar las 10
              </button>
            )}
            {allRevealed && (
              <button
                type="button"
                onClick={function () { onOpenChronicle && onOpenChronicle(); }}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#07050a] text-xs uppercase tracking-wider font-black border border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.55)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                ✦ Leer Crónica Maestra ›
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

      {/* Tablero Scrolleable */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 py-4 sm:py-6" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-5">
          {question && (
            <p className="text-center text-sm sm:text-base italic text-purple-100/90 max-w-2xl">
              “{question}”
            </p>
          )}

          {/* FORMACIÓN GEOMÉTRICA REAL: LA CRUZ (IZQUIERDA) + EL BÁCULO (DERECHA) */}
          <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-14 py-2">
            {/* BLOQUE A: LA CRUZ (I a VI) */}
            <div className="flex flex-col items-center gap-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.14em] text-amber-300/85 font-bold">
                Acto I • La Cruz del Presente (I–VI)
              </span>
              <div className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-x-5 sm:gap-x-9 lg:gap-x-11 gap-y-3 sm:gap-y-4 p-3 sm:p-5 rounded-3xl bg-[#0b0617]/75 border border-[#d4af37]/30">
                {/* Fila 1: Pos 5 (Corona) */}
                <div />
                <div className="flex flex-col items-center gap-1">
                  <BoardCardSlot card={cards[4]} pos={positions[4]} isRevealed={revealedMask[4]} isNextHint={nextIndex === 4} isCrossed={false} onFlip={function (e) { handleSlotClick(4, e); }} />
                  <span className="font-ui text-[10px] sm:text-xs text-amber-200/80">V. Corona</span>
                </div>
                <div />

                {/* Fila 2: Pos 4 (Pasado) | Pos 1 + Pos 2 cruzada 90° | Pos 6 (Futuro Próximo) */}
                <div className="flex flex-col items-center gap-1">
                  <BoardCardSlot card={cards[3]} pos={positions[3]} isRevealed={revealedMask[3]} isNextHint={nextIndex === 3} isCrossed={false} onFlip={function (e) { handleSlotClick(3, e); }} />
                  <span className="font-ui text-[10px] sm:text-xs text-amber-200/80">IV. Pasado</span>
                </div>

                <div className="relative flex items-center justify-center px-4 py-2">
                  <div className="relative z-10">
                    <BoardCardSlot card={cards[0]} pos={positions[0]} isRevealed={revealedMask[0]} isNextHint={nextIndex === 0} isCrossed={false} onFlip={function (e) { handleSlotClick(0, e); }} />
                  </div>
                  <div className="absolute z-20 translate-x-2 translate-y-2 sm:translate-x-3 sm:translate-y-2.5">
                    <BoardCardSlot card={cards[1]} pos={positions[1]} isRevealed={revealedMask[1]} isNextHint={nextIndex === 1} isCrossed={true} onFlip={function (e) { handleSlotClick(1, e); }} />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <BoardCardSlot card={cards[5]} pos={positions[5]} isRevealed={revealedMask[5]} isNextHint={nextIndex === 5} isCrossed={false} onFlip={function (e) { handleSlotClick(5, e); }} />
                  <span className="font-ui text-[10px] sm:text-xs text-amber-200/80">VI. Próximo</span>
                </div>

                {/* Fila 3: Pos 3 (Raíz Inconsciente) */}
                <div />
                <div className="flex flex-col items-center gap-1">
                  <BoardCardSlot card={cards[2]} pos={positions[2]} isRevealed={revealedMask[2]} isNextHint={nextIndex === 2} isCrossed={false} onFlip={function (e) { handleSlotClick(2, e); }} />
                  <span className="font-ui text-[10px] sm:text-xs text-amber-200/80">III. Raíz</span>
                </div>
                <div />
              </div>
              <span className="font-ui text-[11px] text-purple-200/80">
                Centro: <strong>I. Corazón</strong> atravesada a 90° por <strong>II. Lo que Cruza</strong>
              </span>
            </div>

            {/* BLOQUE B: EL BÁCULO DEL DESTINO (X arriba -> VII abajo en PC; fila de 4 en móvil) */}
            <div className="flex flex-col items-center gap-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.14em] text-purple-200/90 font-bold">
                Acto II • El Báculo del Destino (VII–X)
              </span>
              <div className="grid grid-cols-4 lg:grid-cols-1 gap-3 sm:gap-4 p-3 sm:p-4 rounded-3xl bg-[#0b0617]/75 border border-purple-400/35">
                {[9, 8, 7, 6].map(function (idx) {
                  return (
                    <div key={idx} className="flex flex-col lg:flex-row items-center gap-1.5 lg:gap-3">
                      <BoardCardSlot
                        card={cards[idx]}
                        pos={positions[idx]}
                        isRevealed={revealedMask[idx]}
                        isNextHint={nextIndex === idx}
                        isCrossed={false}
                        compact={true}
                        onFlip={function (e) { handleSlotClick(idx, e); }}
                      />
                      <div className="text-center lg:text-left lg:w-28">
                        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[10px] sm:text-xs uppercase tracking-wider text-amber-300 font-bold block">
                          {positions[idx].numeral}. {positions[idx].shortLabel}
                        </span>
                        <span className="hidden lg:block text-[11px] text-purple-100/80 truncate">
                          {revealedMask[idx] ? cards[idx].name : "Oculta"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Barra viva de susurro de Sibilia + CTA final */}
          <div className="w-full max-w-3xl rounded-2xl bg-[#0c0717]/95 border border-[#d4af37]/55 px-5 py-4 shadow-[0_14px_38px_rgba(0,0,0,0.88)] flex flex-col sm:flex-row items-center justify-between gap-4">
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
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold block">
                    ✦ Sibilia del Velo • Tablero Listo
                  </span>
                  <p className="text-sm sm:text-base text-amber-50/95 italic">
                    “Tocá la Carta I en el centro de la Cruz para empezar a revelar tu mapa, o usá el botón para abrir las diez en cascada.”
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
                <SparklesIcon className="w-4 h-4" /> Abrir Crónica Maestra
              </button>
            ) : (
              <button
                type="button"
                onClick={onRevealAll}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-500/15 hover:bg-amber-500/30 border border-amber-300/70 text-amber-200 text-xs uppercase tracking-wider font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                ✦ Revelar Restantes ({10 - revealedCount})
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

// ============================================================================
// 5. EXPORTADOR DE DOSSIER PDF IMPRIMIBLE (DISEÑO EDITORIAL PREMIUM)
// ============================================================================
function openPrintableDossier(synthesis) {
  if (!synthesis) return;
  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) return;

  const dateStr = new Date(synthesis.timestamp || Date.now()).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  const axesHtml = (synthesis.axes || []).map(function (ax) {
    return (
      '<div class="axis">' +
      '<div class="axis-meta">' + escPrint(ax.code) + ' · ' + escPrint(ax.tag) + '</div>' +
      '<h3>' + escPrint(ax.title) + ' (' + escPrint(ax.cardsLabel) + ')</h3>' +
      '<p>' + escPrint(ax.text) + '</p>' +
      '</div>'
    );
  }).join("");

  const cardsHtml = (synthesis.items || []).map(function (it) {
    return (
      '<article class="card-row">' +
      '<div class="card-head">' +
      '<strong>' + escPrint(it.position.numeral + ". " + it.position.label) + '</strong>' +
      '<span>' + escPrint(it.card.name) + ' · ' + (it.isReversed ? 'En Sombra (Invertida)' : 'En Luz (Al Derecho)') + ' · ' + escPrint(it.element) + '</span>' +
      '</div>' +
      '<p>' + escPrint(it.readingText) + '</p>' +
      (it.card.counsel ? '<p class="counsel"><em>Consejo: “' + escPrint(it.card.counsel) + '”</em></p>' : '') +
      '</article>'
    );
  }).join("");

  const html =
    '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<title>Dossier Cruz Celta — Oráculo del Velo Astral</title>' +
    '<style>' +
    'body{font-family:Georgia,serif;color:#1a1523;background:#fbf9f3;margin:0;padding:32px;line-height:1.6;}' +
    '.wrap{max-width:820px;margin:0 auto;background:#fff;border:1px solid #d4af37;border-radius:14px;padding:36px 42px;}' +
    'header{border-bottom:2px solid #d4af37;padding-bottom:18px;margin-bottom:24px;text-align:center;}' +
    '.eyebrow{font-family:system-ui,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8a6510;font-weight:700;}' +
    'h1{margin:8px 0 6px;font-size:28px;color:#1a112b;}' +
    'h2{font-size:19px;color:#2b1847;border-bottom:1px solid #e7dcb7;padding-bottom:6px;margin:26px 0 14px;}' +
    'h3{font-size:15px;margin:4px 0 6px;color:#1a112b;}' +
    '.q{font-style:italic;color:#4c3b66;font-size:16px;margin:6px 0 0;}' +
    '.verdict{background:#faf5e6;border:1px solid #d4af37;border-radius:10px;padding:18px 22px;margin:18px 0;}' +
    '.axes-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}' +
    '.axis{border:1px solid #e6dec8;border-radius:10px;padding:12px 14px;background:#fcfbf7;}' +
    '.axis-meta{font-family:system-ui,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#7a5812;font-weight:700;}' +
    '.card-row{border-bottom:1px solid #eee7d4;padding:12px 0;page-break-inside:avoid;}' +
    '.card-head{display:flex;justify-content:space-between;gap:12px;font-family:system-ui,sans-serif;font-size:13px;color:#2d1a4c;margin-bottom:4px;}' +
    '.counsel{color:#523e6b;font-size:14px;margin-top:4px;}' +
    '.actions{text-align:center;margin-bottom:20px;}' +
    '.btn{font-family:system-ui,sans-serif;background:#1a112b;color:#f7df8a;border:1px solid #d4af37;padding:10px 22px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;}' +
    '@media print{.actions{display:none;}body{background:#fff;padding:0;}.wrap{border:none;padding:0;}}' +
    '</style></head><body>' +
    '<div class="actions"><button class="btn" onclick="window.print()">Imprimir / Guardar como PDF</button></div>' +
    '<div class="wrap">' +
    '<header>' +
    '<div class="eyebrow">Oráculo del Velo Astral · Dossier de La Cruz Celta (10 Cartas) · ' + escPrint(dateStr) + '</div>' +
    '<h1>' + escPrint(synthesis.verdict.arcTitle) + '</h1>' +
    '<div>' + escPrint(synthesis.domainMeta.label) + ' · ' + escPrint(synthesis.verdict.arcBadge) + '</div>' +
    (synthesis.question ? '<p class="q">“' + escPrint(synthesis.question) + '”</p>' : '') +
    '</header>' +
    '<section class="verdict">' +
    '<div class="eyebrow">Veredicto Maestro</div>' +
    '<p>' + escPrint(synthesis.verdict.narrativeSynthesis) + '</p>' +
    '<p><strong>Decreto Ejecutivo:</strong> ' + escPrint(synthesis.verdict.command) + '</p>' +
    '<p><strong>Acto Simbólico:</strong> ' + escPrint(synthesis.verdict.psychomagicAct) + '</p>' +
    '<p><strong>Frase Talismán:</strong> <em>“' + escPrint(synthesis.verdict.talismanPhrase) + '”</em></p>' +
    '</section>' +
    '<h2>Los 4 Ejes Cruzados</h2>' +
    '<div class="axes-grid">' + axesHtml + '</div>' +
    '<h2>Desglose de las 10 Posiciones</h2>' +
    cardsHtml +
    '</div></body></html>';

  win.document.open();
  win.document.write(html);
  win.document.close();
}

// ============================================================================
// 6. ESTACIÓN INDIVIDUAL DE LA CRÓNICA DE 10 CARTAS
// ============================================================================
const CruzCeltaStationCard = memo(function CruzCeltaStationCard({
  item,
  onTogglePolarity
}) {
  const [deepTab, setDeepTab] = useState(null);
  const card = item.card;
  const pos = item.position;
  const isRev = Boolean(item.isReversed);
  const activeDomains = card.domains || {};
  const activeAction = card.theAlchemy || card.actionOracle;

  return (
    <article
      id={"celta-pos-" + item.index}
      className={
        "scroll-mt-20 rounded-3xl bg-[#0c0717]/95 border p-5 sm:p-7 shadow-[0_16px_44px_rgba(0,0,0,0.85)] " +
        (isRev ? "border-purple-400/60" : "border-[#d4af37]/60")
      }
      style={{ contain: "layout style paint" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3 mb-5">
        <div className="flex items-center gap-2.5">
          <span
            style={{ fontFamily: "'Cinzel', Georgia, serif" }}
            className={
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border flex-shrink-0 " +
              (isRev ? "bg-purple-950 border-purple-300 text-purple-200" : "bg-amber-400 border-amber-100 text-[#090512]")
            }
          >
            {pos.numeral}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs sm:text-sm uppercase tracking-[0.1em] text-amber-300 font-bold">
                {pos.label}{pos.crossed ? " (Cruzada 90°)" : ""}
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
        {/* Columna Carta + Botones */}
        <div className="flex-shrink-0 flex flex-col items-center gap-2.5">
          <div
            className={
              "relative w-[156px] h-[270px] sm:w-[176px] sm:h-[306px] rounded-2xl bg-[#07050a] border-2 overflow-hidden " +
              (isRev
                ? "border-purple-400 shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_24px_rgba(168,85,247,0.34)]"
                : "border-[#d4af37] shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_24px_rgba(212,175,55,0.32)]")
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

        {/* Columna Lectura */}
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
                : "bg-gradient-to-r from-amber-500/15 via-[#180d25] to-transparent border-amber-400")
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

          {/* Pestañas de Profundidad */}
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
// 7. CRÓNICA MAESTRA COMPLETA DE LA CRUZ CELTA (DOSSIER AAA + CONVERSIÓN)
// ============================================================================
const CruzCeltaRevealView = memo(function CruzCeltaRevealView({
  synthesis,
  initialJumpId,
  onToggleCardPolarity,
  onNewCruzCelta,
  onReset,
  onOpenGrimoire,
  onSealBurst
}) {
  const scrollRef = useRef(null);
  const copyTimerRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [actSealed, setActSealed] = useState(false);

  const outcomeCard = synthesis && synthesis.items && synthesis.items[9] ? synthesis.items[9].card : null;
  const checkoutCfg = useMemo(function () {
    return window.CruzCeltaOracleEngine && window.CruzCeltaOracleEngine.getCheckoutConfig
      ? window.CruzCeltaOracleEngine.getCheckoutConfig()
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
    if (outcomeCard && window.TAROT_DB && typeof window.TAROT_DB.isPsychomagicActSealed === "function") {
      setActSealed(window.TAROT_DB.isPsychomagicActSealed(outcomeCard.id, Boolean(outcomeCard.isReversed)));
    } else {
      setActSealed(false);
    }
  }, [outcomeCard && outcomeCard.id, outcomeCard && outcomeCard.isReversed]);

  const jumpTo = useCallback(function (id) {
    sound && sound.playHarpNote && sound.playHarpNote(3);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleCopyFull = useCallback(function () {
    if (!synthesis) return;
    const lines = [
      "✦ LA CRUZ CELTA (10 CARTAS) • ORÁCULO DEL VELO ASTRAL ✦",
      ""
    ];
    if (synthesis.question) lines.push("Consulta: “" + synthesis.question + "”");
    lines.push("Enfoque: " + synthesis.domainMeta.label);
    lines.push("Veredicto: " + synthesis.verdict.arcTitle + " (" + synthesis.verdict.arcBadge + ")");
    lines.push("");
    lines.push("— LOS 4 EJES CRUZADOS —");
    synthesis.axes.forEach(function (ax) {
      lines.push(ax.code + " · " + ax.title + " (" + ax.cardsLabel + "): " + ax.text);
    });
    lines.push("");
    lines.push("— LAS 10 POSICIONES —");
    synthesis.items.forEach(function (it) {
      lines.push(it.position.numeral + ". " + it.position.label + " — " + it.card.name + (it.isReversed ? " (Sombra)" : " (Luz)") + ": " + it.readingText);
    });
    lines.push("");
    lines.push("✦ DECRETO EJECUTIVO: " + synthesis.verdict.command);
    lines.push("✦ TALISMÁN: “" + synthesis.verdict.talismanPhrase + "”");

    copyTextSafe(lines.join(String.fromCharCode(10))).then(function (ok) {
      if (!ok) return;
      sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(1);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(function () { setCopied(false); }, 2500);
    });
  }, [synthesis]);

  const handleSealMaster = useCallback(function (e) {
    if (!outcomeCard || !synthesis) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (window.TAROT_DB && typeof window.TAROT_DB.sealPsychomagicAct === "function") {
      window.TAROT_DB.sealPsychomagicAct(
        outcomeCard.id,
        Boolean(outcomeCard.isReversed),
        synthesis.verdict.talismanPhrase,
        synthesis.verdict.command
      );
    }
    if (synthesis.verdict.talismanPhrase) {
      copyTextSafe(synthesis.verdict.talismanPhrase);
    }
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    sound && sound.playHarpNote && sound.playHarpNote(6);
    onSealBurst && onSealBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: 120, h: 60 });
    setActSealed(true);
  }, [outcomeCard, synthesis, onSealBurst]);

  if (!synthesis) return null;

  const diag = synthesis.diagnostics;
  const verdict = synthesis.verdict;
  const items = synthesis.items;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 14%, #1d1036 0%, #090510 56%, #040207 100%)" }}
    >
      {/* BARRA SUPERIOR FIJA FUERA DEL SCROLL */}
      <div className="flex-shrink-0 z-50 w-full bg-[#07040f] border-b border-[#d4af37]/50 shadow-[0_10px_28px_rgba(0,0,0,0.92)] px-2.5 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xs sm:text-sm text-amber-300 font-bold mr-1 hidden lg:inline whitespace-nowrap">
              ✦ Cruz Celta (10)
            </span>
            {[
              { id: "celta-mapa", label: "Mapa" },
              { id: "celta-ejes", label: "4 Ejes" },
              { id: "celta-cruz", label: "La Cruz (I–VI)" },
              { id: "celta-baculo", label: "El Báculo (VII–X)" },
              { id: "celta-veredicto", label: "✦ Veredicto" }
            ].map(function (nav) {
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={function () { jumpTo(nav.id); }}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className="flex-shrink-0 whitespace-nowrap px-2.5 sm:px-3 py-1 rounded-full text-xs uppercase tracking-wider bg-[#150b29] hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 cursor-pointer transition-colors"
                >
                  {nav.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={function () { openPrintableDossier(synthesis); }}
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

          {/* 1. CABECERA + MAPA GEOMÉTRICO MINIATURA INTERACTIVO */}
          <section id="celta-mapa" className="scroll-mt-20 space-y-6">
            <header className="text-center space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/50 text-xs uppercase tracking-[0.12em] text-amber-300 font-bold">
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
                <p className="text-base sm:text-lg italic text-purple-100/90 max-w-2xl mx-auto">
                  “{synthesis.question}”
                </p>
              )}
            </header>

            {/* Mapa Interactivo + Diagnóstico Elemental */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Mapa de las 10 cartas clickeables */}
              <div className="lg:col-span-7 rounded-3xl bg-[#0b0617]/95 border border-[#d4af37]/45 p-4 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold">
                    ✦ Mapa Interactivo de tu Cruz Celta
                  </span>
                  <span className="text-xs text-purple-200/80">Tocá cualquier carta para ir a su lectura</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-8 py-1">
                  {/* Mini Cruz */}
                  <div className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-2.5 sm:gap-3.5">
                    <div />
                    <button type="button" onClick={function () { jumpTo("celta-pos-4"); }} className="relative w-11 h-[74px] sm:w-12 sm:h-20 rounded-md overflow-hidden border border-amber-300/70 hover:scale-110 transition-transform cursor-pointer" title={"V. " + items[4].card.name}>
                      <div className="w-full h-full" style={{ transform: items[4].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[4].card} />}</div>
                      <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/80 text-[9px] font-bold text-amber-300">V</span>
                    </button>
                    <div />

                    <button type="button" onClick={function () { jumpTo("celta-pos-3"); }} className="relative w-11 h-[74px] sm:w-12 sm:h-20 rounded-md overflow-hidden border border-amber-300/70 hover:scale-110 transition-transform cursor-pointer" title={"IV. " + items[3].card.name}>
                      <div className="w-full h-full" style={{ transform: items[3].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[3].card} />}</div>
                      <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/80 text-[9px] font-bold text-amber-300">IV</span>
                    </button>

                    <div className="relative flex items-center justify-center px-2">
                      <button type="button" onClick={function () { jumpTo("celta-pos-0"); }} className="relative z-10 w-11 h-[74px] sm:w-12 sm:h-20 rounded-md overflow-hidden border-2 border-amber-300 hover:scale-110 transition-transform cursor-pointer" title={"I. " + items[0].card.name}>
                        <div className="w-full h-full" style={{ transform: items[0].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[0].card} />}</div>
                        <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-amber-300">I</span>
                      </button>
                      <button type="button" onClick={function () { jumpTo("celta-pos-1"); }} style={{ transform: "rotate(90deg)" }} className="absolute z-20 translate-x-1.5 translate-y-1.5 w-10 h-[66px] sm:w-11 sm:h-[72px] rounded-md overflow-hidden border-2 border-purple-300 hover:scale-110 transition-transform cursor-pointer shadow-lg" title={"II. " + items[1].card.name}>
                        <div className="w-full h-full" style={{ transform: items[1].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[1].card} />}</div>
                      </button>
                    </div>

                    <button type="button" onClick={function () { jumpTo("celta-pos-5"); }} className="relative w-11 h-[74px] sm:w-12 sm:h-20 rounded-md overflow-hidden border border-amber-300/70 hover:scale-110 transition-transform cursor-pointer" title={"VI. " + items[5].card.name}>
                      <div className="w-full h-full" style={{ transform: items[5].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[5].card} />}</div>
                      <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/80 text-[9px] font-bold text-amber-300">VI</span>
                    </button>

                    <div />
                    <button type="button" onClick={function () { jumpTo("celta-pos-2"); }} className="relative w-11 h-[74px] sm:w-12 sm:h-20 rounded-md overflow-hidden border border-amber-300/70 hover:scale-110 transition-transform cursor-pointer" title={"III. " + items[2].card.name}>
                      <div className="w-full h-full" style={{ transform: items[2].isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={items[2].card} />}</div>
                      <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/80 text-[9px] font-bold text-amber-300">III</span>
                    </button>
                    <div />
                  </div>

                  {/* Mini Báculo */}
                  <div className="grid grid-cols-4 sm:grid-cols-1 gap-2">
                    {[9, 8, 7, 6].map(function (idx) {
                      const it = items[idx];
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={function () { jumpTo("celta-pos-" + idx); }}
                          className="flex flex-col sm:flex-row items-center gap-1.5 group cursor-pointer"
                          title={it.position.numeral + ". " + it.card.name}
                        >
                          <div className={"relative w-10 h-[64px] rounded-md overflow-hidden border transition-transform group-hover:scale-110 " + (idx === 9 ? "border-amber-300 ring-1 ring-amber-300/60" : "border-purple-300/65")}>
                            <div className="w-full h-full" style={{ transform: it.isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={it.card} />}</div>
                            <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/80 text-[9px] font-bold text-amber-300">{it.position.numeral}</span>
                          </div>
                          <span className="hidden sm:inline font-ui text-[11px] text-amber-100/90 group-hover:text-amber-300 truncate max-w-[110px]">
                            {it.card.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Diagnóstico Elemental y Peso Kármico */}
              <div className="lg:col-span-5 rounded-3xl bg-[#0b0617]/95 border border-purple-400/40 p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-purple-200 font-bold block">
                    ✦ Diagnóstico Alquímico de las 10 Cartas
                  </span>

                  <div className="space-y-2">
                    {[
                      { name: "Fuego", color: "bg-orange-400", text: "text-orange-300" },
                      { name: "Agua", color: "bg-sky-400", text: "text-sky-300" },
                      { name: "Aire", color: "bg-amber-300", text: "text-amber-200" },
                      { name: "Tierra", color: "bg-emerald-400", text: "text-emerald-300" }
                    ].map(function (el) {
                      const val = diag.elements[el.name] || 0;
                      return (
                        <div key={el.name} className="space-y-1">
                          <div className="flex justify-between text-xs font-ui">
                            <span className={"font-semibold " + el.text}>{el.name}</span>
                            <span className="text-amber-100/85">{val}/10</span>
                          </div>
                          <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                            <div className={"h-full rounded-full " + el.color} style={{ width: (val * 10) + "%" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                    {diag.elementInsight}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-amber-400/25">
                    <span className="font-ui text-[10px] uppercase tracking-wider text-amber-300 block font-bold">Peso Kármico</span>
                    <strong className="text-sm text-amber-100 block mt-0.5">{diag.majorsCount} Mayores / {diag.minorsCount} Menores</strong>
                    <span className="text-[11px] text-purple-200/85">{diag.karmicLabel}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-purple-400/25">
                    <span className="font-ui text-[10px] uppercase tracking-wider text-purple-300 block font-bold">Polaridad</span>
                    <strong className="text-sm text-amber-100 block mt-0.5">{diag.lightsCount} Luz / {diag.shadowsCount} Sombra</strong>
                    <span className="text-[11px] text-purple-200/85">Tocá cualquier carta para invertir</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. LOS 4 EJES CRUZADOS DE LA CRUZ CELTA */}
          <section id="celta-ejes" className="scroll-mt-20 space-y-4">
            <div className="space-y-1">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-400 font-bold block">
                ✦ Lectura Relacional Avanzada
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
                Los 4 Ejes Cruzados de tu Tirada
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {synthesis.axes.map(function (ax) {
                return (
                  <div key={ax.id} className="p-5 sm:p-6 rounded-2xl bg-[#0c0717]/95 border border-[#d4af37]/40 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold">
                        {ax.code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-xs text-purple-200 font-semibold">
                        {ax.tag}
                      </span>
                    </div>
                    <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-100 font-bold">
                      {ax.title}
                    </h4>
                    <p className="font-ui text-xs text-amber-300/90">{ax.cardsLabel}</p>
                    <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">
                      {ax.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. ACTO I: LA CRUZ DEL PRESENTE (I–VI) */}
          <section id="celta-cruz" className="scroll-mt-20 space-y-5">
            <div className="border-b border-amber-500/30 pb-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-amber-400 font-bold block">
                Acto I • Cartas I a VI
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
                La Cruz del Presente
              </h3>
            </div>
            <div className="space-y-5">
              {items.slice(0, 6).map(function (it) {
                return (
                  <CruzCeltaStationCard
                    key={it.position.key + "_" + it.card.id}
                    item={it}
                    onTogglePolarity={function () { onToggleCardPolarity && onToggleCardPolarity(it.index); }}
                  />
                );
              })}
            </div>
          </section>

          {/* 4. ACTO II: EL BÁCULO DEL DESTINO (VII–X) */}
          <section id="celta-baculo" className="scroll-mt-20 space-y-5">
            <div className="border-b border-purple-400/30 pb-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-purple-300 font-bold block">
                Acto II • Cartas VII a X
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-purple-200 font-bold">
                El Báculo del Destino
              </h3>
            </div>
            <div className="space-y-5">
              {items.slice(6, 10).map(function (it) {
                return (
                  <CruzCeltaStationCard
                    key={it.position.key + "_" + it.card.id}
                    item={it}
                    onTogglePolarity={function () { onToggleCardPolarity && onToggleCardPolarity(it.index); }}
                  />
                );
              })}
            </div>
          </section>

          {/* 5. SELLO MAESTRO FINAL + EXPORTACIÓN PDF + BLOQUE PREMIUM / CONVERSIÓN */}
          <section id="celta-veredicto" className="scroll-mt-20 rounded-3xl bg-gradient-to-b from-[#1a0d30] via-[#0c0618] to-[#06030c] border-2 border-[#d4af37] p-6 sm:p-9 shadow-[0_0_60px_rgba(212,175,55,0.22)] space-y-6">
            <div className="text-center space-y-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-amber-400 font-bold block">
                ✦ Sello Maestro de La Cruz Celta ✦
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-4xl text-amber-200 font-bold">
                {verdict.arcTitle}
              </h3>
            </div>

            <blockquote className="max-w-4xl mx-auto p-5 sm:p-7 rounded-2xl bg-black/45 border border-amber-400/45 text-lg sm:text-xl italic text-amber-100 leading-relaxed text-center">
              “{verdict.narrativeSynthesis}”
            </blockquote>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-emerald-950/35 border border-emerald-400/45 space-y-1.5">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-widest text-emerald-300 font-bold block">
                  ✦ Decreto Ejecutivo
                </span>
                <p className="text-base text-amber-50/95 leading-relaxed">{verdict.command}</p>
              </div>
              <div className="p-5 rounded-2xl bg-rose-950/35 border border-rose-400/45 space-y-1.5">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-widest text-rose-300 font-bold block">
                  ⊘ Qué Evitar en este Ciclo
                </span>
                <p className="text-base text-amber-50/95 leading-relaxed">{verdict.prohibition}</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-amber-500/[0.08] border border-amber-400/45 space-y-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-widest text-amber-300 font-bold block">
                ⚗ Acto Simbólico de Cierre • Horizonte: {verdict.timing}
              </span>
              <p className="text-base sm:text-lg text-amber-100 leading-relaxed">{verdict.psychomagicAct}</p>
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-lg italic font-bold text-amber-200">“{verdict.talismanPhrase}”</p>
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

            {/* BLOQUE DOSSIER PREMIUM & CONVERSIÓN */}
            {checkoutCfg && checkoutCfg.enabled && (
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#131d3b] via-[#181030] to-[#131d3b] border border-amber-300/60 space-y-4">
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
                    onClick={function () { openPrintableDossier(synthesis); }}
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#07050a] font-black text-xs uppercase tracking-[0.08em] border border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.35)] hover:scale-105 transition-transform cursor-pointer"
                  >
                    <PrinterIcon className="w-4 h-4" /> {checkoutCfg.primaryLabel}
                  </button>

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

            {/* Botonera final */}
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
                {copied ? <React.Fragment><CheckIcon className="w-4 h-4" /> Crónica Copiada</React.Fragment> : <React.Fragment><CopyIcon className="w-4 h-4" /> Copiar Crónica Completa</React.Fragment>}
              </button>

              {onNewCruzCelta && (
                <button
                  type="button"
                  onClick={onNewCruzCelta}
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#2c1b08] via-[#d4af37] to-[#2c1b08] text-[#07050a] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-amber-200 shadow-[0_0_25px_rgba(212,175,55,0.45)] hover:scale-105 transition-transform cursor-pointer"
                >
                  <CrossIcon className="w-4 h-4" /> Nueva Cruz Celta
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
});

window.CruzCeltaSpreadEngine = {
  DOMAINS_UI: DOMAINS_UI,
  getCruzCeltaDialogue: getCruzCeltaDialogue,
  playCruzCeltaShuffleAudio: playCruzCeltaShuffleAudio,
  CruzCeltaSetupModal: CruzCeltaSetupModal,
  CruzCeltaShuffleDeck: CruzCeltaShuffleDeck,
  CruzCeltaTableBoard: CruzCeltaTableBoard,
  CruzCeltaRevealView: CruzCeltaRevealView
};
`;

(function compileMotorCruzCelta() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + MOTOR_CRUZ_CELTA_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Motor Triple-A de La Cruz Celta (10 Cartas • 4 Ejes • PDF Dossier) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de motor_cruz_celta.js");
  }
})();
// --- FIN DEL ARCHIVO ---
