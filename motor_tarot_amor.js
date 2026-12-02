// ============================================================================
// ARCHIVO: motor_tarot_amor.js
// Motor AAA de "El Espejo de los Dos Corazones" (Tarot del Amor • 6 Cartas)
// - Modal Emocional (5 Situaciones Sentimentales + Nombre/Iniciales Privados + Mazo + Banco de Preguntas)
// - Barajada Ceremonial de los Dos Corazones (GPU 60 FPS + Aceleración al Tocar)
// - Tablero Espejo Interactivo (Carta VI Horizonte sellada hasta abrir I–V)
// - Crónica Maestra: Mapa Espejo + Índice de Sintonía Afectiva (Química, Reciprocidad,
//   Proyección) + Dinámica de Almas (I ↔ II) + 6 Estaciones con Luz/Sombra en vivo
//   + Botón "Simbología de la Carta" + Guía Práctica del Vínculo + Dossier PDF
// Compatible 100% con file:/// (Babel aislado, cero CORS, cero backslashes)
// ============================================================================

const MOTOR_TAROT_AMOR_SOURCE = `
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
const HeartIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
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

const SITUATIONS_UI = [
  { id: "interes", label: "Alguien Especial / Crush", shortLabel: "Alguien Especial", sigil: "✦", desc: "Qué siente en silencio y si dará el paso" },
  { id: "pareja", label: "Pareja Actual", shortLabel: "Pareja Actual", sigil: "♥", desc: "Cómo está el vínculo hoy y su futuro" },
  { id: "ex", label: "Ex Pareja / Pendiente", shortLabel: "Ex Pareja", sigil: "☽", desc: "Qué quedó abierto y si vuelve" },
  { id: "soltero", label: "Soltería / Nuevo Amor", shortLabel: "Nuevo Amor", sigil: "☉", desc: "Qué energía atraés y quién entra" },
  { id: "complejo", label: "Vínculo Complejo", shortLabel: "Vínculo Complejo", sigil: "⚡", desc: "Verdades ocultas e intención real" }
];

const LOVE_QUESTION_BANK = {
  interes: [
    "¿Qué siente realmente por mí hoy?",
    "¿Qué nos une y qué nos está frenando?",
    "¿Conviene que dé el primer paso o espere una señal?"
  ],
  pareja: [
    "¿Qué necesita hoy nuestro vínculo para fortalecerse?",
    "¿Qué no nos estamos diciendo y conviene conversar?",
    "¿Hacia dónde camina nuestra relación en los próximos meses?"
  ],
  ex: [
    "¿Qué quedó pendiente entre nosotros en silencio?",
    "¿Un acercamiento hoy me haría bien de verdad?",
    "¿Hay posibilidad real de renovación o es tiempo de soltar?"
  ],
  soltero: [
    "¿Qué energía afectiva estoy atrayendo hoy?",
    "¿Qué patrón o miedo me impide abrirme a un nuevo amor?",
    "¿Qué paso concreto me acerca a una conexión sana?"
  ],
  complejo: [
    "¿Cuál es su verdadera intención detrás de las idas y vueltas?",
    "¿Qué verdad necesito ver con claridad en este vínculo?",
    "¿Qué límite sano cuida mejor mi paz hoy?"
  ]
};

// ============================================================================
// 1. DIÁLOGOS DE SIBILIA Y AUDIO CEREMONIAL DEL TAROT DEL AMOR
// ============================================================================
function getTarotAmorDialogue(phase, revealedCount, situationId) {
  const sit = SITUATIONS_UI.find(function (s) { return s.id === situationId; }) || SITUATIONS_UI[0];

  if (phase === "SHUFFLING") {
    return "El Espejo de los Dos Corazones está sintonizando con tu consulta (" + sit.shortLabel + ")... pensá en ese rostro o en el amor que buscás.";
  }
  if (phase === "AMOR_BOARD") {
    if (!revealedCount) {
      return "Las seis cartas ya forman el Espejo Afectivo. Abrí primero las cinco cartas del vínculo para desbloquear el Horizonte Final.";
    }
    if (revealedCount < 5) {
      return "Llevás " + revealedCount + " de 5 espejos abiertos. Cuando los cinco estén revelados, el Horizonte del Vínculo romperá su sello.";
    }
    if (revealedCount === 5) {
      return "¡El Horizonte del Vínculo se ha desbloqueado! Tocá la Carta VI para conocer hacia dónde camina esta historia.";
    }
    return "Tu Espejo de los Dos Corazones está completo. Ingresá a la lectura para ver el Índice de Sintonía, lo que no se dice y tu guía del corazón.";
  }
  return "El Espejo de los Dos Corazones refleja lo que sentís vos, lo que siente la otra persona, lo que callan y el futuro del vínculo.";
}

function playTarotAmorShuffleAudio() {
  if (!sound) return [];
  const timers = [];
  sound.init && sound.init();
  sound.playHeavyCardThud && sound.playHeavyCardThud(0.92);
  [190, 390, 610, 840, 1080, 1340, 1620, 1920, 2200].forEach(function (ms, idx) {
    timers.push(setTimeout(function () {
      sound.playHeavyCardThud && sound.playHeavyCardThud(0.82 + (idx % 4) * 0.07);
      if (idx === 2 || idx === 5 || idx === 8) sound.playHarpNote && sound.playHarpNote((idx + 2) % 7);
    }, ms));
  });
  return timers;
}

// ============================================================================
// 2. MODAL DE ENCUADRE EMOCIONAL (5 SITUACIONES + NOMBRE PRIVADO + PREGUNTA)
// ============================================================================
const TarotAmorSetupModal = memo(function TarotAmorSetupModal({
  isOpen,
  initialDeckMode = "all",
  initialSituation = "interes",
  onClose,
  onStart
}) {
  const [situation, setSituation] = useState(initialSituation || "interes");
  const [deckMode, setDeckMode] = useState(initialDeckMode || "all");
  const [otherName, setOtherName] = useState("");
  const [question, setQuestion] = useState("");
  const [compulsionAlert, setCompulsionAlert] = useState(null);

  useEffect(function () {
    if (isOpen) {
      setSituation(initialSituation || "interes");
      setDeckMode(initialDeckMode || "all");
      setOtherName("");
      setQuestion("");
      if (window.TarotAmorOracleEngine && typeof window.TarotAmorOracleEngine.checkCompulsion === "function") {
        const pre = window.TarotAmorOracleEngine.checkCompulsion("", initialSituation || "interes", "");
        setCompulsionAlert(pre && pre.triggered ? pre : null);
      } else {
        setCompulsionAlert(null);
      }
    }
  }, [isOpen, initialDeckMode, initialSituation]);

  useEffect(function () {
    if (!isOpen) return undefined;
    const onKey = function (e) { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  const handleLaunch = function (bypassGuardian) {
    if (!bypassGuardian && window.TarotAmorOracleEngine && typeof window.TarotAmorOracleEngine.checkCompulsion === "function") {
      const check = window.TarotAmorOracleEngine.checkCompulsion(question, situation, otherName);
      if (check && check.triggered) {
        sound && sound.playHarpNote && sound.playHarpNote(1);
        setCompulsionAlert(check);
        return;
      }
    }
    sound && sound.init && sound.init();
    onStart && onStart({
      situation: situation,
      deckMode: deckMode,
      otherName: situation === "soltero" ? "" : otherName.trim(),
      question: question.trim()
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="amor-setup-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 bg-[#040108]/95 overflow-y-auto"
        >
          <motion.div
            key="amor-setup-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24 }}
            className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#0b0412] border-2 border-rose-400/80 shadow-[0_24px_75px_rgba(0,0,0,0.95)] overflow-hidden text-amber-50 select-text"
          >
            <header className="flex-shrink-0 px-5 sm:px-6 py-4 bg-gradient-to-b from-[#2e0d24] to-[#0b0412] border-b border-rose-400/35 flex items-center justify-between gap-3">
              <div>
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-rose-300 font-bold flex items-center gap-1.5">
                  <HeartIcon className="w-3.5 h-3.5" /> Tarot del Amor • 6 Cartas en Espejo
                </span>
                <h2 style={{ fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" }} className="text-xl sm:text-2xl text-amber-200 font-bold leading-tight mt-0.5">
                  El Espejo de los Dos Corazones
                </h2>
                <p style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs text-rose-100/85 mt-0.5">
                  Tu Corazón • Su Corazón • Unión • Freno • Lo No Dicho • Horizonte + Sintonía Afectiva
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="p-2 rounded-full bg-white/[0.05] hover:bg-rose-500/20 border border-rose-400/45 text-rose-200 cursor-pointer transition-colors"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5" style={{ WebkitOverflowScrolling: "touch" }}>
              <div className="space-y-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/95 font-bold block">
                  1. Elegí tu situación sentimental actual
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SITUATIONS_UI.map(function (s) {
                    const active = situation === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={function () { sound && sound.playHarpNote && sound.playHarpNote(4); setSituation(s.id); }}
                        className={
                          "text-left p-3 rounded-2xl border transition-colors cursor-pointer " +
                          (active
                            ? "bg-gradient-to-br from-[#381129] to-[#1a0a24] border-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.28)]"
                            : "bg-[#100718] border-white/15 hover:border-rose-400/50")
                        }
                      >
                        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"text-xs uppercase tracking-wider font-bold block " + (active ? "text-rose-200" : "text-amber-200/90")}>
                          {s.sigil} {s.label}
                        </span>
                        <span className="text-xs text-rose-100/80 block mt-0.5 leading-snug">{s.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                {situation !== "soltero" && (
                  <div className="sm:col-span-7 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="amor-other-name" style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/95 font-bold">
                        2. Nombre o iniciales (opcional)
                      </label>
                      <span className="text-[11px] text-emerald-300">Privado</span>
                    </div>
                    <input
                      id="amor-other-name"
                      type="text"
                      maxLength={32}
                      value={otherName}
                      onChange={function (e) { setOtherName(e.target.value); }}
                      placeholder="Ej: Sofía, L.M., etc."
                      style={{ userSelect: "text", WebkitUserSelect: "text" }}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#05020a] border border-rose-400/40 focus:border-amber-300 focus:outline-none text-sm text-amber-50 placeholder:text-rose-200/50 select-text"
                    />
                  </div>
                )}

                <div className={(situation === "soltero" ? "sm:col-span-12" : "sm:col-span-5") + " space-y-1.5"}>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/95 font-bold block">
                    {situation === "soltero" ? "2. Mazo para la lectura" : "3. Mazo"}
                  </span>
                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#06030d] border border-rose-400/40 w-full">
                    <button
                      type="button"
                      onClick={function () { setDeckMode("all"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors " + (deckMode === "all" ? "bg-rose-400 text-[#09030b]" : "text-amber-100/85 hover:text-white")}
                    >
                      78 Cartas
                    </button>
                    <button
                      type="button"
                      onClick={function () { setDeckMode("majors"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors " + (deckMode === "majors" ? "bg-amber-400 text-[#09030b]" : "text-amber-100/85 hover:text-white")}
                    >
                      22 Mayores
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="amor-question-input" style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300/95 font-bold">
                    {situation === "soltero" ? "3." : "4."} Tu pregunta del corazón (opcional)
                  </label>
                  <span className="text-xs text-emerald-300/95">100% privada en tu equipo</span>
                </div>
                <input
                  id="amor-question-input"
                  type="text"
                  maxLength={180}
                  value={question}
                  onChange={function (e) { setQuestion(e.target.value); }}
                  onKeyDown={function (e) { if (e.key === "Enter") handleLaunch(false); }}
                  placeholder="Ej: ¿Qué siente de verdad por mí y hacia dónde vamos?"
                  style={{ userSelect: "text", WebkitUserSelect: "text" }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#05020a] border border-rose-400/40 focus:border-amber-300 focus:outline-none text-sm sm:text-base text-amber-50 placeholder:text-rose-200/50 select-text"
                />
                <div className="pt-1 space-y-1.5">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.08em] text-rose-200/80 block">
                    ✦ Ideas para preguntar (tocá para completar):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(LOVE_QUESTION_BANK[situation] || LOVE_QUESTION_BANK.interes).map(function (qText) {
                      const picked = question.trim() === qText;
                      return (
                        <button
                          key={qText}
                          type="button"
                          onClick={function () {
                            sound && sound.playHarpNote && sound.playHarpNote(4);
                            setQuestion(qText);
                          }}
                          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                          className={
                            "text-left px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer " +
                            (picked
                              ? "bg-rose-400/25 border-rose-300 text-rose-100 font-semibold"
                              : "bg-white/[0.04] hover:bg-rose-500/15 border-rose-400/35 text-rose-100/85 hover:text-rose-50")
                          }
                        >
                          {qText}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {compulsionAlert && compulsionAlert.triggered && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2e0e29] via-[#150821] to-[#2e0e29] border border-rose-400/65 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldIcon className="w-5 h-5 text-rose-300 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-rose-200 font-bold block">
                        ✦ Consejo Empático de Sibilia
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
                    className="px-3.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/60 text-rose-100 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors"
                  >
                    Abrir Espejo del Amor igual
                  </button>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 px-5 sm:px-6 py-4 bg-[#07030d] border-t border-rose-400/25 flex flex-wrap items-center justify-between gap-3">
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
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#59122e] via-[#fb7185] to-[#59122e] text-[#11030b] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-rose-200 shadow-[0_0_26px_rgba(251,113,133,0.45)] hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <HeartIcon className="w-4 h-4" />
                <span>Barajar Tarot del Amor (6 Cartas)</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

// ============================================================================
// 3. BARAJADA CEREMONIAL DE LOS DOS CORAZONES (GPU 60 FPS + SOPORTE BOOST)
// ============================================================================
const TarotAmorShuffleDeck = memo(function TarotAmorShuffleDeck({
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

  const rx = isMobile ? 96 : isWideDesktop ? 245 : isDesktop ? 198 : 148;
  const ry = isMobile ? 54 : isWideDesktop ? 112 : isDesktop ? 92 : 74;

  const heartArc = [
    { x: -rx * 0.72, y: -ry * 0.62, rot: -18 },
    { x: rx * 0.72, y: -ry * 0.62, rot: 18 },
    { x: -rx * 0.96, y: -ry * 0.05, rot: -26 },
    { x: rx * 0.96, y: -ry * 0.05, rot: 26 },
    { x: -rx * 0.52, y: ry * 0.62, rot: -14 },
    { x: rx * 0.52, y: ry * 0.62, rot: 14 },
    { x: 0, y: ry * 0.95, rot: 0 },
    { x: 0, y: -ry * 0.3, rot: 0 },
    { x: -rx * 0.35, y: 0, rot: -8 },
    { x: rx * 0.35, y: 0, rot: 8 }
  ];

  const cards10 = shuffleCards.slice(0, 10);

  return (
    <div className="relative z-20 w-full h-64 sm:h-76 lg:h-[340px] xl:h-[390px] flex items-center justify-center mt-2 mb-6" style={{ perspective: "1300px", contain: "layout style" }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.4 }}
        animate={
          isBoosted
            ? { opacity: [null, 0.92, 0], scale: [null, 1.35, 0.4] }
            : { opacity: [0, 0.75, 0.96, 0.45, 0], scale: [0.4, 1.15, 1.3, 0.85, 0.4] }
        }
        transition={{ duration: isBoosted ? boostSec : 2.35, ease: "easeInOut" }}
        className="absolute w-64 h-64 lg:w-96 lg:h-96 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(251,113,133,0.42) 0%, rgba(253,224,71,0.22) 45%, transparent 74%)",
          willChange: "transform, opacity"
        }}
      />

      {cards10.map(function (card, i) {
        const pt = heartArc[i] || { x: 0, y: 0, rot: 0 };
        const side = i % 2 === 0 ? -1 : 1;

        const normalAnim = {
          x: [0, side * rx * 0.48, pt.x, pt.x * 0.35, 0],
          y: [-i * 1.4, -20 + (i % 4) * 8, pt.y, pt.y * 0.35, -i * 1.3],
          rotateZ: [0, side * 20, pt.rot, pt.rot * 0.4, 0],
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
            key={card.id + "-amor-shuf-" + i}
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
// 4. TABLERO ESPEJO DE LOS DOS CORAZONES (CARTA VI SELLADA HASTA ABRIR I–V)
// ============================================================================
const LoveBoardSlot = memo(function LoveBoardSlot({
  card,
  pos,
  customLabel,
  isRevealed,
  isLockedHorizon,
  isNextHint,
  isHorizon,
  onFlip
}) {
  const BackImg = window.CardBackSprite;
  const isRev = Boolean(card && card.isReversed);

  const dims = isHorizon
    ? "w-[96px] h-[166px] sm:w-[116px] sm:h-[200px] lg:w-[128px] lg:h-[222px]"
    : "w-[82px] h-[142px] sm:w-[100px] sm:h-[172px] lg:w-[112px] lg:h-[194px]";

  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        type="button"
        onClick={onFlip}
        whileHover={{ scale: isLockedHorizon ? 1.02 : 1.06 }}
        whileTap={{ scale: 0.96 }}
        title={pos.numeral + ". " + (customLabel || pos.label) + (isLockedHorizon ? " (Abrí primero las 5 cartas del vínculo)" : isRevealed ? (" — " + card.name) : " (Tocá para revelar)")}
        className={
          "relative rounded-xl transition-all duration-300 focus:outline-none " +
          dims + " " +
          (isLockedHorizon ? "cursor-not-allowed opacity-75 ring-1 ring-amber-400/40" : "cursor-pointer ") +
          (isRevealed
            ? (isRev
              ? "ring-2 ring-purple-400 shadow-[0_12px_30px_rgba(168,85,247,0.48)]"
              : isHorizon
                ? "ring-2 ring-amber-300 shadow-[0_14px_40px_rgba(251,191,36,0.58)]"
                : "ring-2 ring-rose-400 shadow-[0_12px_30px_rgba(251,113,133,0.45)]")
            : isNextHint
              ? "ring-2 ring-rose-300 shadow-[0_0_26px_rgba(251,113,133,0.62)]"
              : "ring-1 ring-[#d4af37]/55 shadow-[0_10px_24px_rgba(0,0,0,0.85)]")
        }
        style={{ backgroundColor: "#0a0411" }}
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
              {isLockedHorizon && (
                <div className="absolute inset-0 bg-[#090310]/65 flex flex-col items-center justify-center gap-1 p-2 text-center">
                  <LockIcon className="w-5 h-5 text-amber-300" />
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[10px] uppercase tracking-wider text-amber-200 font-bold">
                    Horizonte Sellado
                  </span>
                </div>
              )}
              {isNextHint && !isLockedHorizon && (
                <div
                  aria-hidden
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  style={{ background: "radial-gradient(circle, rgba(251,113,133,0.32) 0%, transparent 72%)" }}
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
              ? (isRev ? "bg-purple-600 border-purple-200 text-white" : isHorizon ? "bg-amber-400 border-amber-100 text-[#090512]" : "bg-rose-400 border-rose-100 text-[#12030b]")
              : isNextHint && !isLockedHorizon
                ? "bg-rose-300 border-white text-black animate-pulse"
                : "bg-[#1a0920] border-rose-400/75 text-rose-200")
          }
        >
          {pos.numeral}
        </span>
      </motion.button>

      <div className="text-center leading-tight">
        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"text-[11px] sm:text-xs uppercase tracking-wider font-bold block " + (isHorizon ? "text-amber-300" : "text-rose-200/95")}>
          {pos.numeral}. {customLabel || pos.shortLabel}
        </span>
        {isRevealed && (
          <span className="text-[11px] text-amber-100/85 block truncate max-w-[120px]">
            {card.name}
          </span>
        )}
      </div>
    </div>
  );
});

const TarotAmorTableBoard = memo(function TarotAmorTableBoard({
  cards,
  revealedMask,
  situationMeta,
  otherName,
  question,
  onFlipCard,
  onRevealAll,
  onOpenChronicle,
  onReset
}) {
  const positions = (window.TarotAmorOracleEngine && window.TarotAmorOracleEngine.POSITIONS) || [];
  const revealedCount = revealedMask.filter(Boolean).length;
  const firstFiveRevealed = revealedMask[0] && revealedMask[1] && revealedMask[2] && revealedMask[3] && revealedMask[4];
  const allRevealed = revealedCount >= 6;
  const nextIndex = !firstFiveRevealed
    ? [0, 1, 2, 3, 4].find(function (i) { return !revealedMask[i]; })
    : (!revealedMask[5] ? 5 : -1);

  const [lastFlippedIdx, setLastFlippedIdx] = useState(null);

  const handleSlotClick = function (idx, e) {
    if (idx === 5 && !firstFiveRevealed) {
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.65);
      return;
    }
    if (!revealedMask[idx]) {
      setLastFlippedIdx(idx);
      onFlipCard && onFlipCard(idx, e);
    } else if (allRevealed) {
      onOpenChronicle && onOpenChronicle("amor-pos-" + idx);
    } else {
      setLastFlippedIdx(idx);
    }
  };

  const activeIdx = lastFlippedIdx !== null && revealedMask[lastFlippedIdx]
    ? lastFlippedIdx
    : (revealedCount > 0 ? revealedMask.lastIndexOf(true) : -1);
  const activeCard = activeIdx >= 0 ? cards[activeIdx] : null;
  const activePos = activeIdx >= 0 ? positions[activeIdx] : null;
  const secondLabel = otherName ? ("Corazón de " + otherName) : (situationMeta && situationMeta.id === "soltero" ? "Quien Viene" : "Su Corazón");

  if (!cards || cards.length < 6 || positions.length < 6) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 16%, #310e2b 0%, #0d0514 58%, #040107 100%)" }}
    >
      <div className="flex-shrink-0 z-50 w-full bg-[#090310] border-b border-rose-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.92)] px-3 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xs sm:text-sm text-rose-200 font-bold whitespace-nowrap">
              ♥ Tarot del Amor
            </span>
            <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-xs text-rose-200 font-semibold whitespace-nowrap">
              {revealedCount}/6 reveladas
            </span>
            {situationMeta && (
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 whitespace-nowrap">
                {situationMeta.sigil} {situationMeta.shortLabel}{otherName ? (" • " + otherName) : ""}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!allRevealed && (
              <button
                type="button"
                onClick={onRevealAll}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#59122e] via-[#fb7185] to-[#59122e] text-[#11030b] text-xs uppercase tracking-wider font-black border border-rose-200 shadow-[0_0_16px_rgba(251,113,133,0.45)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                <SparklesIcon className="w-3.5 h-3.5" /> Revelar las 6
              </button>
            )}
            {allRevealed && (
              <button
                type="button"
                onClick={function () { onOpenChronicle && onOpenChronicle(); }}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#07050a] text-xs uppercase tracking-wider font-black border border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.55)] hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
              >
                ♥ Leer Espejo del Amor ›
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1a0a24] hover:bg-amber-500/20 border border-[#d4af37]/60 text-amber-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" /> Altar
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 py-4 sm:py-6" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-5">
          {question && (
            <p className="text-center text-sm sm:text-base italic text-rose-100/90 max-w-2xl">
              “{question}”
            </p>
          )}

          <div className="w-full max-w-2xl p-4 sm:p-7 rounded-3xl bg-[#0c0514]/85 border border-rose-400/35 shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-5">
            <div className="grid grid-cols-2 items-start justify-items-center gap-4 sm:gap-10">
              <LoveBoardSlot card={cards[0]} pos={positions[0]} customLabel="Tu Corazón" isRevealed={revealedMask[0]} isLockedHorizon={false} isNextHint={nextIndex === 0} isHorizon={false} onFlip={function (e) { handleSlotClick(0, e); }} />
              <LoveBoardSlot card={cards[1]} pos={positions[1]} customLabel={secondLabel} isRevealed={revealedMask[1]} isLockedHorizon={false} isNextHint={nextIndex === 1} isHorizon={false} onFlip={function (e) { handleSlotClick(1, e); }} />
            </div>

            <div className="grid grid-cols-2 items-start justify-items-center gap-4 sm:gap-10 pt-2 border-t border-rose-400/20">
              <LoveBoardSlot card={cards[2]} pos={positions[2]} customLabel="Lo que Une" isRevealed={revealedMask[2]} isLockedHorizon={false} isNextHint={nextIndex === 2} isHorizon={false} onFlip={function (e) { handleSlotClick(2, e); }} />
              <LoveBoardSlot card={cards[3]} pos={positions[3]} customLabel="Lo que Frena" isRevealed={revealedMask[3]} isLockedHorizon={false} isNextHint={nextIndex === 3} isHorizon={false} onFlip={function (e) { handleSlotClick(3, e); }} />
            </div>

            <div className="grid grid-cols-2 items-start justify-items-center gap-4 sm:gap-10 pt-2 border-t border-amber-400/25">
              <LoveBoardSlot card={cards[4]} pos={positions[4]} customLabel="Lo No Dicho" isRevealed={revealedMask[4]} isLockedHorizon={false} isNextHint={nextIndex === 4} isHorizon={false} onFlip={function (e) { handleSlotClick(4, e); }} />
              <LoveBoardSlot card={cards[5]} pos={positions[5]} customLabel="Horizonte" isRevealed={revealedMask[5]} isLockedHorizon={!firstFiveRevealed} isNextHint={nextIndex === 5} isHorizon={true} onFlip={function (e) { handleSlotClick(5, e); }} />
            </div>
          </div>

          <div className="w-full max-w-3xl rounded-2xl bg-[#0c0515]/95 border border-rose-400/50 px-5 py-4 shadow-[0_14px_38px_rgba(0,0,0,0.88)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              {activeCard && activePos ? (
                <React.Fragment>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-rose-300 font-bold block">
                    {activePos.numeral}. {activePos.index === 1 ? secondLabel : activePos.label} • {activeCard.name} {activeCard.isReversed ? "(☽ Sombra)" : "(☉ Luz)"}
                  </span>
                  <p className="text-sm sm:text-base text-amber-50/95 italic leading-snug">
                    “{activeCard.oracleVoice || activeCard.subtitle || activeCard.meaning}”
                  </p>
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-rose-300 font-bold block">
                    ♥ Sibilia del Velo • Espejo de los Dos Corazones
                  </span>
                  <p className="text-sm sm:text-base text-amber-50/95 italic">
                    “Revelá las primeras cinco cartas para abrir el Horizonte del Vínculo, o usá el botón para desplegarlas en cascada.”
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
                <HeartIcon className="w-4 h-4" /> Abrir Lectura del Amor
              </button>
            ) : (
              <button
                type="button"
                onClick={onRevealAll}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/75 text-rose-100 text-xs uppercase tracking-wider font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                ♥ Revelar Restantes ({6 - revealedCount})
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

// ============================================================================
// 5. EXPORTADOR DE DOSSIER PDF DEL AMOR IMPRIMIBLE
// ============================================================================
function openPrintableLoveDossier(synthesis) {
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
      '<strong>' + escPrint(it.position.numeral + ". " + (it.position.displayLabel || it.position.label)) + '</strong>' +
      '<span>' + escPrint(it.card.name) + ' · ' + (it.isReversed ? 'En Sombra (Invertida)' : 'En Luz (Al Derecho)') + ' · ' + escPrint(it.element) + '</span>' +
      '</div>' +
      '<p>' + escPrint(it.readingText) + '</p>' +
      '</article>'
    );
  }).join("");

  const m = synthesis.metrics;
  const ch = synthesis.chemistry;
  const g = synthesis.guide;

  const html =
    '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<title>Dossier Tarot del Amor — Oráculo del Velo Astral</title>' +
    '<style>' +
    'body{font-family:Georgia,serif;color:#22121d;background:#fdf8f6;margin:0;padding:32px;line-height:1.6;}' +
    '.wrap{max-width:800px;margin:0 auto;background:#fff;border:1px solid #d4af37;border-radius:14px;padding:34px 40px;}' +
    'header{border-bottom:2px solid #c2557a;padding-bottom:16px;margin-bottom:22px;text-align:center;}' +
    '.eyebrow{font-family:system-ui,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#9d2d53;font-weight:700;}' +
    'h1{margin:8px 0 6px;font-size:26px;color:#290d1b;}' +
    'h2{font-size:18px;color:#6c1b3a;border-bottom:1px solid #f0d7df;padding-bottom:6px;margin:24px 0 12px;}' +
    '.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0;text-align:center;}' +
    '.m-box{background:#fdf3f6;border:1px solid #ecc4d2;border-radius:10px;padding:10px;}' +
    '.m-box strong{display:block;font-size:20px;color:#8c1d46;font-family:system-ui,sans-serif;}' +
    '.verdict{background:#faf5e6;border:1px solid #d4af37;border-radius:10px;padding:16px 20px;margin:16px 0;}' +
    '.card-row{border-bottom:1px solid #f2e4e8;padding:11px 0;page-break-inside:avoid;}' +
    '.card-head{display:flex;justify-content:space-between;gap:12px;font-family:system-ui,sans-serif;font-size:13px;color:#54152d;margin-bottom:4px;}' +
    '.actions{text-align:center;margin-bottom:18px;}' +
    '.btn{font-family:system-ui,sans-serif;background:#451025;color:#f7df8a;border:1px solid #d4af37;padding:10px 22px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;}' +
    '@media print{.actions{display:none;}body{background:#fff;padding:0;}.wrap{border:none;padding:0;}}' +
    '</style></head><body>' +
    '<div class="actions"><button class="btn" onclick="window.print()">Imprimir / Guardar como PDF</button></div>' +
    '<div class="wrap">' +
    '<header>' +
    '<div class="eyebrow">Oráculo del Velo Astral · El Espejo de los Dos Corazones · ' + escPrint(dateStr) + '</div>' +
    '<h1>' + escPrint(synthesis.verdict.arcTitle) + '</h1>' +
    '<div>' + escPrint(synthesis.situationMeta.label + (synthesis.otherName ? (" · " + synthesis.otherName) : "")) + ' · ' + escPrint(synthesis.verdict.arcBadge) + '</div>' +
    (synthesis.question ? '<p><em>“' + escPrint(synthesis.question) + '”</em></p>' : '') +
    '</header>' +
    '<div class="metrics">' +
    '<div class="m-box"><span class="eyebrow">Sintonía</span><strong>' + m.overall + '%</strong></div>' +
    '<div class="m-box"><span class="eyebrow">Química</span><strong>' + m.chemistry + '%</strong></div>' +
    '<div class="m-box"><span class="eyebrow">Reciprocidad</span><strong>' + m.reciprocity + '%</strong></div>' +
    '<div class="m-box"><span class="eyebrow">Proyección</span><strong>' + m.projection + '%</strong></div>' +
    '</div>' +
    '<section class="verdict">' +
    '<div class="eyebrow">Dinámica de Almas · ' + escPrint(ch.title) + '</div>' +
    '<p>' + escPrint(ch.text) + '</p>' +
    '<p>' + escPrint(synthesis.verdict.narrativeSynthesis) + '</p>' +
    (synthesis.unspokenLetter ? '<p><strong>' + escPrint(synthesis.unspokenLetter.label) + ':</strong> <em>“' + escPrint(synthesis.unspokenLetter.text) + '”</em></p>' : '') +
    (synthesis.masterPattern ? '<p><strong>Patrón del Vínculo:</strong> ' + escPrint(synthesis.masterPattern.title + " — " + synthesis.masterPattern.text) + '</p>' : '') +
    (synthesis.loveLanguage ? '<p><strong>Lenguaje del Amor Dominante (' + escPrint(synthesis.loveLanguage.element) + '):</strong> ' + escPrint(synthesis.loveLanguage.titulo + ". " + synthesis.loveLanguage.comoCuidarlo) + '</p>' : '') +
    (synthesis.situationSignal ? '<p><strong>' + escPrint(synthesis.situationSignal.titulo) + ':</strong> ' + escPrint(synthesis.situationSignal.senal + " " + synthesis.situationSignal.accion) + '</p>' : '') +
    '</section>' +
    '<h2>Guía Práctica del Corazón</h2>' +
    '<p><strong>' + escPrint(g.step1Title) + ':</strong> ' + escPrint(g.step1Text) + '</p>' +
    '<p><strong>' + escPrint(g.step2Title) + ':</strong> ' + escPrint(g.step2Text) + '</p>' +
    '<p><strong>' + escPrint(g.step3Title) + ':</strong> ' + escPrint(g.step3Text) + '</p>' +
    '<p><strong>Mantra del Vínculo:</strong> <em>“' + escPrint(g.talismanPhrase) + '”</em></p>' +
    '<h2>Desglose de las 6 Cartas del Espejo</h2>' +
    cardsHtml +
    '</div></body></html>';

  win.document.open();
  win.document.write(html);
  win.document.close();
}

// ============================================================================
// 6. ESTACIÓN INDIVIDUAL DEL TAROT DEL AMOR
// ============================================================================
const TarotAmorStationCard = memo(function TarotAmorStationCard({
  item,
  onTogglePolarity
}) {
  const [deepTab, setDeepTab] = useState(null);
  const card = item.card;
  const pos = item.position;
  const isRev = Boolean(item.isReversed);
  const isHorizon = item.index === 5;
  const activeDomains = card.domains || {};
  const activeAction = card.theAlchemy || card.actionOracle;

  return (
    <article
      id={"amor-pos-" + item.index}
      className={
        "scroll-mt-20 rounded-3xl bg-[#0e0617]/95 border p-5 sm:p-7 shadow-[0_16px_44px_rgba(0,0,0,0.85)] " +
        (isHorizon
          ? "border-2 border-[#d4af37] shadow-[0_0_40px_rgba(212,175,55,0.2)]"
          : isRev ? "border-purple-400/60" : "border-rose-400/50")
      }
      style={{ contain: "layout style paint" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-400/20 pb-3 mb-5">
        <div className="flex items-center gap-2.5">
          <span
            style={{ fontFamily: "'Cinzel', Georgia, serif" }}
            className={
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border flex-shrink-0 " +
              (isHorizon
                ? "bg-amber-400 border-amber-100 text-[#090512]"
                : isRev ? "bg-purple-950 border-purple-300 text-purple-200" : "bg-rose-400 border-rose-100 text-[#12030b]")
            }
          >
            {pos.numeral}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"text-xs sm:text-sm uppercase tracking-[0.1em] font-bold " + (isHorizon ? "text-amber-300" : "text-rose-200")}>
                {pos.displayLabel || pos.label}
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
            <p className="text-xs text-rose-100/80 italic">{pos.subtitle}</p>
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
                : isHorizon
                  ? "border-[#d4af37] shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_28px_rgba(212,175,55,0.42)]"
                  : "border-rose-400/80 shadow-[0_16px_36px_rgba(0,0,0,0.9),0_0_24px_rgba(251,113,133,0.3)]")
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
                : "bg-[#1a0920] border-rose-400/55 text-rose-200 hover:bg-rose-500/20")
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
              <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-rose-400/35 text-[11px] text-rose-200">
                {item.element}
              </span>
            </div>
            <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xl sm:text-2xl text-amber-200 font-bold leading-tight">
              {card.name}: <span className={isRev ? "text-purple-300" : "text-rose-300"}>{card.subtitle}</span>
            </h3>
          </div>

          <div
            className={
              "p-4 rounded-2xl border-l-4 space-y-1 " +
              (isRev
                ? "bg-gradient-to-r from-purple-950/55 via-[#160a24] to-transparent border-purple-400"
                : isHorizon
                  ? "bg-gradient-to-r from-amber-500/20 via-[#1c1026] to-transparent border-amber-300"
                  : "bg-gradient-to-r from-rose-500/15 via-[#1c0b1e] to-transparent border-rose-400")
            }
          >
            <p className="text-base sm:text-[17px] text-amber-50/95 leading-relaxed">
              {item.readingText}
            </p>
          </div>

          {card.oracleVoice && (
            <p className="text-sm sm:text-base italic text-rose-100/90 pl-3.5 border-l-2 border-rose-400/45">
              “{card.oracleVoice}”
            </p>
          )}

          <div className="pt-1">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "psyche", label: isRev ? "Herida Afectiva" : "Psique", icon: EyeIcon },
                { id: "domains", label: "Amor + Planos", icon: CompassIcon },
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
                        ? (isRev ? "bg-purple-600 border-purple-300 text-white" : "bg-rose-400 border-rose-200 text-black")
                        : "bg-white/[0.04] border-white/15 text-amber-200/80 hover:border-rose-400/50")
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
                    {activeDomains.love && <div className="p-2.5 rounded-xl bg-rose-500/[0.1] border border-rose-400/35 sm:col-span-2"><strong className="text-rose-300 block">♥ Clave en el Amor</strong>{activeDomains.love}</div>}
                    {activeDomains.spirit && <div className="p-2.5 rounded-xl bg-indigo-500/[0.08] border border-indigo-400/25"><strong className="text-indigo-300 block">❂ Espíritu</strong>{activeDomains.spirit}</div>}
                    {activeDomains.work && <div className="p-2.5 rounded-xl bg-amber-500/[0.07] border border-amber-400/25"><strong className="text-amber-300 block">✦ Cotidiano</strong>{activeDomains.work}</div>}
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
// 7. CRÓNICA MAESTRA AAA DEL TAROT DEL AMOR (SINTONÍA + GUÍA + PDF + CONVERSIÓN)
// ============================================================================
const TarotAmorRevealView = memo(function TarotAmorRevealView({
  synthesis,
  initialJumpId,
  onToggleCardPolarity,
  onNewAmor,
  onSwitchToCruzCelta,
  onReset,
  onOpenGrimoire,
  onSealBurst
}) {
  const scrollRef = useRef(null);
  const copyTimerRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [actSealed, setActSealed] = useState(false);

  const horizonCard = synthesis && synthesis.items && synthesis.items[5] ? synthesis.items[5].card : null;
  const checkoutCfg = useMemo(function () {
    return window.TarotAmorOracleEngine && window.TarotAmorOracleEngine.getCheckoutConfig
      ? window.TarotAmorOracleEngine.getCheckoutConfig()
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
    if (horizonCard && window.TAROT_DB && typeof window.TAROT_DB.isPsychomagicActSealed === "function") {
      setActSealed(window.TAROT_DB.isPsychomagicActSealed(horizonCard.id, Boolean(horizonCard.isReversed)));
    } else {
      setActSealed(false);
    }
  }, [horizonCard && horizonCard.id, horizonCard && horizonCard.isReversed]);

  const jumpTo = useCallback(function (id) {
    sound && sound.playHarpNote && sound.playHarpNote(4);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleCopyFull = useCallback(function () {
    if (!synthesis) return;
    const lines = [
      "♥ EL ESPEJO DE LOS DOS CORAZONES (TAROT DEL AMOR • 6 CARTAS) ♥",
      ""
    ];
    if (synthesis.question) lines.push("Consulta: “" + synthesis.question + "”");
    lines.push("Situación: " + synthesis.situationMeta.label + (synthesis.otherName ? (" · " + synthesis.otherName) : ""));
    lines.push("Sintonía Afectiva: " + synthesis.metrics.overall + "% (Química " + synthesis.metrics.chemistry + "% · Reciprocidad " + synthesis.metrics.reciprocity + "% · Proyección " + synthesis.metrics.projection + "%)");
    lines.push("Dinámica de Almas: " + synthesis.chemistry.title + " — " + synthesis.chemistry.text);
    if (synthesis.unspokenLetter) lines.push(synthesis.unspokenLetter.label + ": “" + synthesis.unspokenLetter.text + "”");
    if (synthesis.masterPattern) lines.push("Patrón del Vínculo: " + synthesis.masterPattern.title + " — " + synthesis.masterPattern.text);
    if (synthesis.loveLanguage) lines.push("Lenguaje del Amor (" + synthesis.loveLanguage.element + "): " + synthesis.loveLanguage.titulo + " — " + synthesis.loveLanguage.comoCuidarlo);
    if (synthesis.situationSignal) lines.push(synthesis.situationSignal.titulo + ": " + synthesis.situationSignal.senal);
    lines.push("");
    synthesis.items.forEach(function (it) {
      lines.push(it.position.numeral + ". " + (it.position.displayLabel || it.position.label) + " — " + it.card.name + (it.isReversed ? " (Sombra)" : " (Luz)") + ": " + it.readingText);
    });
    lines.push("");
    lines.push("♥ MANTRA DEL CORAZÓN: “" + synthesis.guide.talismanPhrase + "”");

    copyTextSafe(lines.join(String.fromCharCode(10))).then(function (ok) {
      if (!ok) return;
      sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(1);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(function () { setCopied(false); }, 2500);
    });
  }, [synthesis]);

  const handleSealMaster = useCallback(function (e) {
    if (!horizonCard || !synthesis) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (window.TAROT_DB && typeof window.TAROT_DB.sealPsychomagicAct === "function") {
      window.TAROT_DB.sealPsychomagicAct(
        horizonCard.id,
        Boolean(horizonCard.isReversed),
        synthesis.guide.talismanPhrase,
        synthesis.guide.step3Text
      );
    }
    if (synthesis.guide.talismanPhrase) {
      copyTextSafe(synthesis.guide.talismanPhrase);
    }
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    sound && sound.playHarpNote && sound.playHarpNote(6);
    onSealBurst && onSealBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: 120, h: 60 });
    setActSealed(true);
  }, [horizonCard, synthesis, onSealBurst]);

  if (!synthesis) return null;

  const items = synthesis.items;
  const m = synthesis.metrics;
  const ch = synthesis.chemistry;
  const g = synthesis.guide;
  const verdict = synthesis.verdict;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 14%, #310e2b 0%, #0d0514 56%, #040107 100%)" }}
    >
      <div className="flex-shrink-0 z-50 w-full bg-[#090310] border-b border-rose-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.92)] px-2.5 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xs sm:text-sm text-rose-200 font-bold mr-1 hidden lg:inline whitespace-nowrap">
              ♥ Tarot del Amor
            </span>
            {[
              { id: "amor-mapa", label: "Espejo y Sintonía" },
              { id: "amor-cartas", label: "Las 6 Cartas" },
              { id: "amor-guia", label: "Guía del Corazón" },
              { id: "amor-veredicto", label: "♥ Veredicto" }
            ].map(function (nav) {
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={function () { jumpTo(nav.id); }}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className="flex-shrink-0 whitespace-nowrap px-2.5 sm:px-3 py-1 rounded-full text-xs uppercase tracking-wider bg-[#240b20] hover:bg-rose-500/25 border border-rose-400/45 text-rose-100 cursor-pointer transition-colors"
                >
                  {nav.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={function () { openPrintableLoveDossier(synthesis); }}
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
                className="px-2.5 sm:px-3 py-1 rounded-full bg-[#1a0a24] hover:bg-purple-500/25 border border-purple-400/55 text-purple-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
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

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 lg:px-10 pt-6 pb-24"
        style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
      >
        <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-10">

          <section id="amor-mapa" className="scroll-mt-20 space-y-6">
            <header className="text-center space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/60 text-xs uppercase tracking-[0.12em] text-rose-200 font-bold">
                  ♥ {verdict.arcBadge}
                </span>
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/45 text-xs uppercase tracking-[0.08em] text-amber-200">
                  {synthesis.situationMeta.sigil} {synthesis.situationMeta.label}{synthesis.otherName ? (" • " + synthesis.otherName) : ""}
                </span>
              </div>
              <h2 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-4xl md:text-5xl text-amber-200 font-bold leading-tight">
                {verdict.arcTitle}
              </h2>
              {synthesis.question && (
                <p className="text-base sm:text-lg italic text-rose-100/90 max-w-2xl mx-auto">
                  “{synthesis.question}”
                </p>
              )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 rounded-3xl bg-[#0e0617]/95 border border-rose-400/40 p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-rose-300 font-bold">
                    ♥ Mapa de los Dos Corazones
                  </span>
                  <span className="text-xs text-rose-200/75">Tocá cualquier carta</span>
                </div>

                <div className="grid grid-cols-2 gap-3.5 justify-items-center max-w-[280px] mx-auto py-1">
                  {items.map(function (it) {
                    const isHor = it.index === 5;
                    return (
                      <button
                        key={it.position.key}
                        type="button"
                        onClick={function () { jumpTo("amor-pos-" + it.index); }}
                        className="flex flex-col items-center gap-1 group cursor-pointer"
                        title={it.position.numeral + ". " + (it.position.displayLabel || it.position.label) + " — " + it.card.name}
                      >
                        <div className={"relative w-14 h-[92px] rounded-lg overflow-hidden border transition-transform group-hover:scale-110 " + (isHor ? "border-2 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.4)]" : "border-rose-400/70")}>
                          <div className="w-full h-full" style={{ transform: it.isReversed ? "rotate(180deg)" : "none" }}>{TarotCardArt && <TarotCardArt card={it.card} />}</div>
                          <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/85 text-[9px] font-bold text-rose-200">{it.position.numeral}</span>
                        </div>
                        <span className="font-ui text-[10px] text-rose-100/85 truncate max-w-[116px]">
                          {it.position.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl bg-[#0e0617]/95 border border-[#d4af37]/45 p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold">
                      ♥ Índice de Sintonía Afectiva
                    </span>
                    <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl font-bold text-rose-300">
                      {m.overall}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { label: "Química", val: m.chemistry, bar: "from-rose-500 to-amber-300", txt: "text-rose-200" },
                      { label: "Reciprocidad", val: m.reciprocity, bar: "from-pink-500 to-rose-300", txt: "text-pink-200" },
                      { label: "Proyección", val: m.projection, bar: "from-amber-400 to-emerald-300", txt: "text-amber-200" }
                    ].map(function (sub) {
                      return (
                        <div key={sub.label} className="p-3 rounded-2xl bg-white/[0.03] border border-rose-400/25 space-y-1.5">
                          <div className="flex justify-between font-ui text-xs font-bold">
                            <span className={sub.txt}>{sub.label}</span>
                            <span className="text-amber-100">{sub.val}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                            <div className={"h-full rounded-full bg-gradient-to-r " + sub.bar} style={{ width: sub.val + "%" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">
                    {verdict.narrativeSynthesis}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2c0d26] via-[#170922] to-[#2c0d26] border border-rose-400/45 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.12em] text-rose-300 font-bold">
                      ✦ Dinámica de Almas (I ↔ II)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 font-semibold">
                      {ch.tag}
                    </span>
                  </div>
                  <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-amber-200 font-bold">
                    {ch.title}
                  </h4>
                  <p className="text-sm text-amber-50/95 leading-relaxed">{ch.text}</p>
                </div>
              </div>
            </div>
          </section>

          {/* BLOQUE EDITORIAL EXPANDIDO: CARTA NO ENVIADA + PATRÓN + LENGUAJE DEL AMOR + SEÑAL */}
          {(synthesis.unspokenLetter || synthesis.masterPattern || synthesis.loveLanguage || synthesis.situationSignal) && (
            <section className="space-y-4">
              {synthesis.unspokenLetter && (
                <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#330d27] via-[#1c0924] to-[#330d27] border-2 border-rose-300/65 shadow-[0_14px_38px_rgba(244,63,94,0.18)] space-y-2">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-rose-300 font-bold block">
                    ✉ {synthesis.unspokenLetter.label}
                  </span>
                  <p className="text-lg sm:text-xl italic text-amber-100 leading-relaxed">
                    “{synthesis.unspokenLetter.text}”
                  </p>
                </div>
              )}

              {synthesis.masterPattern && (
                <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1f0d2e] via-[#13081f] to-[#1f0d2e] border border-amber-300/55 space-y-1.5">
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
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {synthesis.loveLanguage && (
                  <div className="p-5 rounded-2xl bg-[#0e0617]/95 border border-rose-400/40 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-rose-300 font-bold">
                        ♥ Lenguaje del Amor Dominante
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 font-semibold">
                        {synthesis.loveLanguage.element}
                      </span>
                    </div>
                    <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-amber-200 font-bold">
                      {synthesis.loveLanguage.titulo}
                    </h4>
                    <p className="text-sm text-amber-50/95 leading-relaxed">{synthesis.loveLanguage.comoAma}</p>
                    <p className="text-xs sm:text-sm text-emerald-200/95"><strong>Cómo nutrirlo:</strong> {synthesis.loveLanguage.comoCuidarlo}</p>
                    <p className="text-xs sm:text-sm text-rose-200/90"><strong>Qué evitar:</strong> {synthesis.loveLanguage.queEvitar}</p>
                  </div>
                )}

                {synthesis.situationSignal && (
                  <div className="p-5 rounded-2xl bg-[#0e0617]/95 border border-amber-400/40 space-y-2 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold block">
                        ✦ Señal Concreta a Observar (Próximas Semanas)
                      </span>
                      <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-amber-100 font-bold">
                        {synthesis.situationSignal.titulo}
                      </h4>
                      <p className="text-sm text-amber-50/95 leading-relaxed">{synthesis.situationSignal.senal}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-200/95 pt-2 border-t border-white/10">
                      <strong>Tu jugada sana:</strong> {synthesis.situationSignal.accion}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          <section id="amor-cartas" className="scroll-mt-20 space-y-5">
            <div className="border-b border-rose-400/30 pb-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-rose-300 font-bold block">
                Lectura Posición por Posición
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
                Las 6 Cartas del Espejo Afectivo
              </h3>
            </div>
            <div className="space-y-5">
              {items.map(function (it) {
                return (
                  <TarotAmorStationCard
                    key={it.position.key + "_" + it.card.id}
                    item={it}
                    onTogglePolarity={function () { onToggleCardPolarity && onToggleCardPolarity(it.index); }}
                  />
                );
              })}
            </div>
          </section>

          <section id="amor-guia" className="scroll-mt-20 rounded-3xl bg-[#0e0617]/95 border border-rose-400/45 p-5 sm:p-8 space-y-5">
            <div className="space-y-1">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.14em] text-rose-300 font-bold block">
                ♥ Claridad Emocional y Cuidado Propio
              </span>
              <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-2xl sm:text-3xl text-amber-200 font-bold">
                Guía Práctica para tu Vínculo
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/35 border border-rose-400/40 space-y-1.5">
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-rose-300 font-bold">
                  {g.step1Title}
                </h4>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{g.step1Text}</p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-purple-950/40 border border-purple-400/40 space-y-1.5">
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-purple-200 font-bold">
                  {g.step2Title}
                </h4>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{g.step2Text}</p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/35 border border-emerald-400/40 space-y-1.5">
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                  {g.step3Title}
                </h4>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">{g.step3Text}</p>
              </div>
            </div>
          </section>

          <section id="amor-veredicto" className="scroll-mt-20 rounded-3xl bg-gradient-to-b from-[#2b0d25] via-[#100619] to-[#06020b] border-2 border-[#d4af37] p-6 sm:p-9 shadow-[0_0_60px_rgba(244,63,94,0.22)] space-y-6">
            <div className="p-5 rounded-2xl bg-amber-500/[0.08] border border-amber-400/45 space-y-2">
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-widest text-amber-300 font-bold block">
                ⚗ Acto Simbólico del Corazón • Horizonte: {verdict.timing}
              </span>
              <p className="text-base sm:text-lg text-amber-100 leading-relaxed">{g.psychomagicAct}</p>
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-lg italic font-bold text-amber-200">“{g.talismanPhrase}”</p>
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
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#341029] via-[#1c0c2b] to-[#341029] border border-rose-300/65 space-y-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-rose-300 font-bold block">
                    {checkoutCfg.eyebrow}
                  </span>
                  <h4 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-100 font-bold">
                    {checkoutCfg.title}
                  </h4>
                  <p className="text-sm sm:text-base text-rose-100/90 leading-relaxed">
                    {checkoutCfg.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <button
                    type="button"
                    onClick={function () { openPrintableLoveDossier(synthesis); }}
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
                      ✦ Mapa Completo con Cruz Celta (10 Cartas)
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
                      ♥ {checkoutCfg.secondaryLabel}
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
                    : "bg-[#1a0a24] border-rose-400/60 text-rose-200 hover:bg-rose-500/20")
                }
              >
                {copied ? <React.Fragment><CheckIcon className="w-4 h-4" /> Lectura Copiada</React.Fragment> : <React.Fragment><CopyIcon className="w-4 h-4" /> Copiar Lectura del Amor</React.Fragment>}
              </button>

              {onNewAmor && (
                <button
                  type="button"
                  onClick={onNewAmor}
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#59122e] via-[#fb7185] to-[#59122e] text-[#11030b] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-rose-200 shadow-[0_0_25px_rgba(251,113,133,0.45)] hover:scale-105 transition-transform cursor-pointer"
                >
                  <HeartIcon className="w-4 h-4" /> Nueva Lectura de Amor
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
});

window.TarotAmorSpreadEngine = {
  SITUATIONS_UI: SITUATIONS_UI,
  getTarotAmorDialogue: getTarotAmorDialogue,
  playTarotAmorShuffleAudio: playTarotAmorShuffleAudio,
  TarotAmorSetupModal: TarotAmorSetupModal,
  TarotAmorShuffleDeck: TarotAmorShuffleDeck,
  TarotAmorTableBoard: TarotAmorTableBoard,
  TarotAmorRevealView: TarotAmorRevealView
};
`;

(function compileMotorTarotAmor() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + MOTOR_TAROT_AMOR_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c♥ Motor AAA de Tarot del Amor (El Espejo de los Dos Corazones • 6 Cartas) activo.", "color: #fb7185; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de motor_tarot_amor.js");
  }
})();
// --- FIN DEL ARCHIVO ---
