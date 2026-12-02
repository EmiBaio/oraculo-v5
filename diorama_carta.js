// ============================================================================
// ARCHIVO: diorama_carta.js (v5 • 56 Oraciones de Sibilia sin Repetir las Últimas 15 + Dorso Limpio)
// Módulo Visual de Cartas 2.5D y Diálogo de Sibilia para Oráculo del Velo Astral
// - RevealedCardDiorama25D (Inclinación 3D, Brillo Especular GPU, Nodos y Simbología)
// - CardBackOrnament (Dorso WebP + Grietas VeloFX)
// - OracleDialogueBox (Caja de Diálogo sin CLS con soporte para las 6 modalidades
//   + saludo personalizado con nombre, trato gramatical y cumpleaños)
// Expone: window.VeloDiorama
// ============================================================================

const DIORAMA_CARTA_SOURCE = `
const { useState, useEffect, useRef, useMemo, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence, useReducedMotion = () => false, useSpring, useMotionValue } = Motion;

const SparklesIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);
const SunIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
  </svg>
);
const MoonIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
  </svg>
);
const EyeIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);

function getCardSimbologiaUrl(cardOrId, isRev) {
  let baseUrl = "";
  if (typeof window !== "undefined" && window.TarotRouter && typeof window.TarotRouter.getCardUrl === "function") {
    baseUrl = window.TarotRouter.getCardUrl(cardOrId, { isReversed: Boolean(isRev) });
  } else {
    const id = typeof cardOrId === "object" && cardOrId !== null ? cardOrId.id : cardOrId;
    baseUrl = "carta.html?arcano=" + encodeURIComponent(id) + (isRev ? "&modo=sombra" : "");
  }
  return baseUrl + "#simbologia-ilustracion";
}

// --- 1. Diorama 2.5D Interactivo sobre Lámina WebP ---
const RevealedCardDiorama25D = memo(function RevealedCardDiorama25D({
  card,
  activeNode,
  onSelectNode,
  quality,
  onTogglePolarity
}) {
  const cardRef = useRef(null);
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const glareX = useMotionValue(0);
  const glareY = useMotionValue(0);
  const smoothRotX = useSpring(rotX, { stiffness: 150, damping: 18 });
  const smoothRotY = useSpring(rotY, { stiffness: 150, damping: 18 });
  const smoothGlareX = useSpring(glareX, { stiffness: 150, damping: 20 });
  const smoothGlareY = useSpring(glareY, { stiffness: 150, damping: 20 });

  const isUltra = quality === "ULTRA";
  const TarotArt = window.TarotCardArt || window.ArcanaDioramaArt;
  const snd = window.sound;

  const handlePointerMove = function (e) {
    if (!cardRef.current || quality === "LOW") return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    rotY.set((px - 0.5) * (isUltra ? 36 : 28));
    rotX.set((0.5 - py) * (isUltra ? 30 : 24));
    glareX.set((px - 0.5) * rect.width * 0.72);
    glareY.set((py - 0.5) * rect.height * 0.72);
  };

  const handleReset = function () {
    rotX.set(0);
    rotY.set(0);
    glareX.set(0);
    glareY.set(0);
  };

  return (
    <div style={{ perspective: "1300px" }} className="relative select-none flex flex-col items-center gap-3">
      <motion.div
        ref={cardRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handleReset}
        style={{
          rotateX: smoothRotX,
          rotateY: smoothRotY,
          transformStyle: "preserve-3d",
          boxShadow: card.isReversed
            ? "0 26px 60px -10px rgba(0,0,0,0.94), 0 0 42px rgba(168,85,247,0.46)"
            : "0 26px 60px -10px rgba(0,0,0,0.94), 0 0 38px " + ((card.palette && card.palette.glow) || "rgba(251,191,36,0.45)"),
          willChange: "transform"
        }}
        className={
          "relative w-[228px] h-[396px] sm:w-[254px] sm:h-[442px] lg:w-[286px] lg:h-[498px] xl:w-[306px] xl:h-[532px] rounded-2xl bg-[#07050a] border-2 cursor-grab active:cursor-grabbing transition-colors duration-500 " +
          (card.isReversed ? "border-purple-400" : "border-[#d4af37]")
        }
      >
        <div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transform: card.isReversed ? "rotateZ(180deg)" : "none",
            transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
          }}
        >
          <div className="absolute inset-1 rounded-xl overflow-hidden pointer-events-none" style={{ transform: "translateZ(12px)", opacity: activeNode ? 0.88 : 1, transition: "opacity 0.25s" }}>
            {TarotArt && <TarotArt card={card} priority={true} />}
          </div>

          <div className="absolute inset-0" style={{ transform: "translateZ(48px)" }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full pointer-events-none">
              <polyline
                points={(card.nodes || []).map(function (n) { return n.x + "," + n.y; }).join(" ")}
                fill="none"
                stroke={card.isReversed ? "#c084fc" : "#fde047"}
                strokeWidth="0.65"
                strokeDasharray="2 1.5"
                opacity={activeNode ? "0.95" : "0.45"}
              />
            </svg>
            {(card.nodes || []).map(function (node, idx) {
              const isSelected = activeNode && activeNode.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={function () { snd && snd.playSkyrimNodeChime && snd.playSkyrimNodeChime(idx); onSelectNode && onSelectNode(node); }}
                  onClick={function () { snd && snd.playSkyrimNodeChime && snd.playSkyrimNodeChime(idx); onSelectNode && onSelectNode(node); }}
                  style={{ left: node.x + "%", top: node.y + "%" }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none pointer-events-auto cursor-pointer"
                >
                  <span className={"absolute -inset-2.5 rounded-full transition-transform duration-200 " + (isSelected ? (card.isReversed ? "bg-purple-400/35 scale-125" : "bg-amber-400/30 scale-125") : "bg-amber-300/15 group-hover:scale-125")} />
                  <span className={"relative flex items-center justify-center w-6 h-6 lg:w-7 lg:h-7 rounded-full border transition-transform duration-200 " + (isSelected ? (card.isReversed ? "bg-purple-300 border-white text-black scale-125 shadow-[0_0_16px_#c084fc]" : "bg-amber-300 border-white text-black scale-125 shadow-[0_0_16px_#fde047]") : "bg-[#0f081d]/95 border-amber-400 text-amber-300")}>
                    <SparklesIcon className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {quality !== "LOW" && (
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none mix-blend-screen" style={{ transform: "translateZ(62px)" }}>
            <motion.div
              style={{
                x: smoothGlareX,
                y: smoothGlareY,
                background: "radial-gradient(circle at 50% 50%, rgba(254, 240, 138, " + (isUltra ? "0.38" : "0.26") + ") 0%, rgba(192, 132, 252, 0.10) 36%, transparent 66%)",
                willChange: "transform"
              }}
              className="absolute -inset-1/2 pointer-events-none"
            />
          </div>
        )}
      </motion.div>

      {onTogglePolarity && (
        <button
          type="button"
          onClick={onTogglePolarity}
          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
          className={
            "flex items-center gap-2 px-4 py-2 rounded-full border text-xs sm:text-sm uppercase tracking-[0.08em] transition-colors cursor-pointer shadow-md " +
            (card.isReversed
              ? "bg-gradient-to-r from-[#241038] via-[#581c87] to-[#241038] border-purple-300/80 text-purple-100 hover:border-amber-300 hover:text-amber-200"
              : "bg-[#120924]/95 border-amber-400/50 text-amber-200 hover:bg-amber-500/20")
          }
        >
          {card.isReversed ? <SunIcon className="w-3.5 h-3.5 text-amber-300" /> : <MoonIcon className="w-3.5 h-3.5 text-purple-300" />}
          <span>{card.isReversed ? "✦ Transmutar Sombra en Luz" : "☽ Explorar Faz en Sombra"}</span>
        </button>
      )}

      <a
        href={getCardSimbologiaUrl(card, card.isReversed)}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
        className="btn-simbologia-lamina inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#d4af37]/75 bg-gradient-to-r from-[#121c38] via-[#1c2b54] to-[#121c38] text-amber-100 hover:text-white hover:border-amber-300 hover:scale-105 text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] shadow-[0_6px_20px_rgba(212,175,55,0.22)] transition-all duration-200 cursor-pointer no-underline"
      >
        <EyeIcon className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
        <span>Simbología de la Carta</span>
      </a>
    </div>
  );
});

// --- 2. Dorso WebP con Grietas de Energía ---
const CardBackOrnament = memo(function CardBackOrnament({ isCracking, quality, fastMotion = false, isMobile = false }) {
  const BackImg = window.CardBackSprite;
  const CrackComp = window.VeloFX && window.VeloFX.CrackOverlay;

  return (
    <div
      className={"relative w-full h-full overflow-hidden select-none rounded-[10px] " + (fastMotion ? "" : "shadow-[0_14px_30px_rgba(0,0,0,0.82)]")}
      style={{
        backfaceVisibility: "hidden",
        willChange: fastMotion ? "transform" : "auto"
      }}
    >
      {BackImg && <BackImg />}
      <AnimatePresence>{isCracking && CrackComp && <CrackComp quality={quality} isMobile={isMobile} />}</AnimatePresence>
    </div>
  );
});

// --- Banco Vivo de 56 Oraciones de Sibilia (Memoria Anti-Repetición de las Últimas 15) ---
const SIBILIA_HISTORY_KEY = "velo_astral_sibilia_phrases_v1";
const SIBILIA_NO_REPEAT_WINDOW = 15;

const SIBILIA_IDLE_PHRASES = [
  "Las hebras del destino aguardan tu toque. Cuando tu mente esté en calma, pedime que baraje las cartas.",
  "El silencio antes de mezclar el mazo suele decir tanto como la carta que emerge. Respirá hondo y elegí tu tirada.",
  "No venís a buscar certezas grabadas en piedra, sino un espejo honesto. Cuando quieras, abrimos el Velo.",
  "Setenta y ocho puertas esperan sobre esta mesa; solo hace falta una pregunta sincera para abrir la correcta.",
  "El azar nunca se sienta en este altar. Formulá tu duda en voz baja y dejá que el mazo responda.",
  "A veces la respuesta que necesitás ya late en tu pecho y las cartas solo vienen a ponerle nombre.",
  "Dejá afuera el apuro por un minuto. Este instante es tuyo y del simbolismo que estás por despertar.",
  "Cada vez que volvés al altar, el mazo recuerda la pregunta que todavía no te animaste a decir en voz alta.",
  "Cuando la cabeza hace demasiado ruido, el símbolo ordena. Tocá el mazo y miremos qué energía te rodea hoy.",
  "Las cartas no mandan sobre tu vida: iluminan el mapa para que camines con los ojos bien abiertos.",
  "Hay decisiones que maduran en secreto hasta que una lámina las vuelve imposibles de ignorar.",
  "Traé esa inquietud que te dio vueltas toda la semana. Veamos qué muestran la Luz y la Sombra.",
  "Entre lo que deseás y lo que temés siempre hay un puente escondido. Barajemos para encontrarlo.",
  "Ni una sola carta sobra en el mazo: incluso las que incomodan traen una llave para destrabarte.",
  "Soltá los hombros, despejá la intención y elegí desde el pulso. El Velo ya está atento a tu presencia.",
  "Un buen consejo a tiempo ahorra meses de vueltas. ¿Sobre qué capítulo de tu vida querés luz hoy?",
  "Las señales pasan todo el día frente a nosotros; el tarot simplemente detiene el reloj para que las leas.",
  "Si dudás entre dos caminos, no hace falta adivinar a ciegas. Despleguemos el mazo y pesemos las fuerzas.",
  "Lo que hoy parece confuso suele tener una raíz mucho más simple. Pedime que baraje cuando estés en calma.",
  "Toda tormenta trae su brújula adentro. Elegí tu modalidad y miremos hacia dónde sopla tu viento.",
  "Algunas preguntas piden un sí o un no directo; otras, un mapa entero. El altar se adapta a lo que buscás.",
  "No hace falta tener todo resuelto antes de consultar: alcanza con querer mirar la verdad de frente.",
  "Mi mirada sigue tu pulso sobre la mesa. Cuando sientas el impulso justo, despertemos los arcanos.",
  "El tiempo en el tarot no corre en línea recta: conecta lo que sembraste ayer con lo que germina mañana.",
  "Hay vínculos, proyectos y ciclos que cambian apenas les ponés palabras claras. Empecemos por una carta.",
  "Cada arcano es una conversación vieja como el mundo adaptada exactamente a tu día de hoy.",
  "Antes de mover ficha allá afuera, probá escuchar qué susurra el símbolo aquí adentro.",
  "Cuando el corazón insiste con la misma duda, conviene sentarse a mirarla sin disfraces.",
  "La intuición rara vez grita; habla bajito y con imágenes. El mazo está listo para traducirla.",
  "No temas a las cartas en Sombra: suelen señalar justo el nudo que, al desatarse, te devuelve la paz.",
  "Cada tirada es una fotografía del presente, no una condena. Vos seguís teniendo el timón en la mano.",
  "Si hoy solo tenés sesenta segundos, una sola carta bien leída alcanza para reordenar la jornada.",
  "Las preguntas valientes abren respuestas claras. Pensá en aquello que más te importa ahora mismo.",
  "El polvo astral se aquieta sobre el tapete. Todo está dispuesto para tu próxima consulta.",
  "A veces no falta información, falta perspectiva. Dejá que el mazo te muestre la escena desde otro ángulo.",
  "Lo que callás por costumbre suele aparecer primero sobre la mesa. ¿Te animás a mirar qué sale hoy?",
  "Un paso pequeño en la dirección correcta vale más que mil vueltas en círculo. Busquemos tu norte.",
  "Hay etapas para empujar y etapas para esperar. Consultemos qué ritmo te favorece en este momento.",
  "El mazo ya está tibio sobre el altar. Tocá las cartas cuando sientas que tu pregunta tomó forma.",
  "No busques la respuesta que más te halague, sino la que más te sirva para crecer hoy.",
  "Detrás de cada traba cotidiana suele esconderse un aprendizaje listo para cerrarse. Veamos cuál es el tuyo.",
  "Respirá tres veces, elegí tu enfoque y dejá que los arcanos ordenen lo que hoy se siente disperso.",
  "Cuando mirás un problema con calma y símbolo, pierde la mitad de su peso. Abramos la lectura.",
  "El cielo cambia de fase y tus preguntas también. Descubrí qué arquetipo camina a tu lado hoy.",
  "Hay respuestas que llegan como un relámpago y otras como una brisa suave. Escuchemos cuál toca ahora.",
  "Si traés una espina del corazón o una encrucijada laboral, este es un buen refugio para pensar en voz alta.",
  "Ninguna carta aparece por accidente frente a tus ojos. Cuando quieras, empezamos a barajar.",
  "Mirar hacia adentro también es una forma de avanzar. Pedime el mazo y leamos tu clima interior.",
  "El futuro se construye con las microdecisiones de esta semana. Veamos qué energía te conviene activar.",
  "Las mejores lecturas empiezan con una pregunta honesta y sin apuro. El Velo te escucha.",
  "Entre la duda y la acción hay apenas un latido de claridad. Busquemos ese latido entre las cartas.",
  "Aunque el día venga cuesta arriba, siempre hay una carta aliada esperando ser descubierta.",
  "Guardá por un momento el ruido de afuera. Acá solo importan tu intuición y lo que las láminas revelen.",
  "Las historias inconclusas suelen pedir cierre o renovación. Consultemos qué pide la tuya hoy.",
  "Tu pulso ya llegó al altar antes que tu mano. Elegí la tirada que mejor abrace este momento.",
  "El Velo se abre en silencio para quien pregunta con sinceridad. Tocá el mazo cuando estés en eje."
];

function readSibiliaHistory() {
  try {
    const raw = localStorage.getItem(SIBILIA_HISTORY_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter(function (n) { return typeof n === "number" && n >= 0 && n < SIBILIA_IDLE_PHRASES.length; }) : [];
  } catch (e) {
    return [];
  }
}

function writeSibiliaHistory(arr) {
  try {
    localStorage.setItem(SIBILIA_HISTORY_KEY, JSON.stringify(arr.slice(-SIBILIA_NO_REPEAT_WINDOW)));
  } catch (e) {}
}

function pickNextSibiliaPhraseIndex() {
  const total = SIBILIA_IDLE_PHRASES.length;
  const recent = readSibiliaHistory().slice(-SIBILIA_NO_REPEAT_WINDOW);
  const candidates = [];
  for (let i = 0; i < total; i++) {
    if (recent.indexOf(i) === -1) candidates.push(i);
  }
  const pool = candidates.length > 0 ? candidates : Array.from({ length: total }, function (_, i) { return i; });
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  writeSibiliaHistory(recent.concat([chosen]));
  return chosen;
}

function formatSibiliaIdleText(phraseIdx, userProfile) {
  const pName = userProfile && userProfile.name ? userProfile.name : "";
  const pNatal = userProfile && userProfile.natal ? userProfile.natal : null;
  const pGender = userProfile && userProfile.gender ? userProfile.gender : "n";

  if (pNatal && pNatal.isBirthdayToday) {
    return "🎂 ¡Feliz vuelta al Sol" + (pName ? (", " + pName) : "") + "! Hoy inaugurás tu Año Personal bajo " + pNatal.yearArcana.name + ". Cuando quieras, barajá el mazo para tu lectura.";
  }

  const base = SIBILIA_IDLE_PHRASES[phraseIdx % SIBILIA_IDLE_PHRASES.length] || SIBILIA_IDLE_PHRASES[0];
  if (!pName) return base;

  const welcome = pGender === "f" ? "Bienvenida" : pGender === "m" ? "Bienvenido" : "Hola";
  const prefixMode = phraseIdx % 3;
  if (prefixMode === 0) return welcome + ", " + pName + ". " + base;
  if (prefixMode === 1) return pName + ", " + base.charAt(0).toLowerCase() + base.slice(1);
  return "Hola, " + pName + ". " + base;
}

// --- 3. Caja de Diálogo de Sibilia (0 CLS • Soporta las 6 Modalidades + Perfil Personal) ---
const OracleDialogueBox = memo(function OracleDialogueBox({
  phase,
  revealedCard,
  spreadMode,
  trinaAct,
  trinaCards,
  sinoSubMode,
  sinoAct,
  sinoDomain,
  celtaRevealedCount,
  celtaDomain,
  cruzRevealedCount,
  cruzDomain,
  amorRevealedCount,
  amorSituation,
  userProfile,
  desktopSideLayout = false
}) {
  const [typedCount, setTypedCount] = useState(0);
  const [idlePhraseIdx, setIdlePhraseIdx] = useState(function () { return pickNextSibiliaPhraseIndex(); });
  const prevPhaseRef = useRef(phase);
  const reduceMotion = useReducedMotion();
  const snd = window.sound;
  const isHidden = phase === "CRACKING" || phase === "REVEAL" || phase === "CELTA_BOARD" || phase === "CRUZ_BOARD" || phase === "AMOR_BOARD";

  useEffect(function () {
    if (phase === "IDLE" && prevPhaseRef.current !== "IDLE") {
      setIdlePhraseIdx(pickNextSibiliaPhraseIndex());
    }
    prevPhaseRef.current = phase;
  }, [phase]);

  const oracleDialogue = useMemo(function () {
    if (spreadMode === "tarot_amor" && phase !== "IDLE" && window.TarotAmorSpreadEngine && window.TarotAmorSpreadEngine.getTarotAmorDialogue) {
      return window.TarotAmorSpreadEngine.getTarotAmorDialogue(phase, amorRevealedCount, amorSituation);
    }
    if (spreadMode === "cruz_simple" && phase !== "IDLE" && window.CruzSimpleSpreadEngine && window.CruzSimpleSpreadEngine.getCruzSimpleDialogue) {
      return window.CruzSimpleSpreadEngine.getCruzSimpleDialogue(phase, cruzRevealedCount, cruzDomain);
    }
    if (spreadMode === "cruz_celta" && phase !== "IDLE" && window.CruzCeltaSpreadEngine && window.CruzCeltaSpreadEngine.getCruzCeltaDialogue) {
      return window.CruzCeltaSpreadEngine.getCruzCeltaDialogue(phase, celtaRevealedCount, celtaDomain);
    }
    if (spreadMode === "sino" && phase !== "IDLE" && window.SiNoSpreadEngine && window.SiNoSpreadEngine.getSiNoDialogue) {
      return window.SiNoSpreadEngine.getSiNoDialogue(phase, sinoSubMode, sinoAct, sinoDomain);
    }
    if (spreadMode === "trina" && phase !== "IDLE" && window.TrinaSpreadEngine && window.TrinaSpreadEngine.getTrinaDialogue) {
      return window.TrinaSpreadEngine.getTrinaDialogue(phase, trinaAct, trinaCards);
    }
    switch (phase) {
      case "IDLE":
        return formatSibiliaIdleText(idlePhraseIdx, userProfile);
      case "SHUFFLING": return "El azar no existe en este plano... dejá que el peso de los arcanos hable a través del éter.";
      case "SPREAD": return "Deslizá tu mano sobre el abanico para escuchar su vibración armónica. Elegí la carta que llame a tu intuición.";
      case "CRACKING": return "¡El sello astral se fractura! Sostené la mirada mientras la verdad emerge de las grietas...";
      case "REVEAL": return revealedCard ? ("Ha despertado " + revealedCard.name + (revealedCard.isReversed ? " en Sombra" : " en Luz") + ". Explorá los nodos estelares dentro de la reliquia.") : "";
      default: return "";
    }
  }, [phase, revealedCard, spreadMode, trinaAct, trinaCards, sinoSubMode, sinoAct, sinoDomain, celtaRevealedCount, celtaDomain, cruzRevealedCount, cruzDomain, amorRevealedCount, amorSituation, userProfile, idlePhraseIdx]);

  const actBadge = useMemo(function () {
    if (spreadMode === "tarot_amor" && phase !== "IDLE") return "Tarot del Amor • 6 Cartas";
    if (spreadMode === "cruz_simple" && phase !== "IDLE") return "Tirada en Cruz • 5 Cartas";
    if (spreadMode === "cruz_celta" && phase !== "IDLE") return "Cruz Celta • 10 Cartas";
    if (spreadMode === "sino" && phase !== "IDLE") {
      if (sinoSubMode === "triad" && window.SiNoSpreadEngine && window.SiNoSpreadEngine.SINO_SLOTS) {
        const slot = window.SiNoSpreadEngine.SINO_SLOTS[sinoAct];
        if (slot) return "Balanza " + slot.numeral + " • " + slot.name;
      }
      return "Balanza Sí o No";
    }
    if (spreadMode === "trina" && phase !== "IDLE" && window.TrinaSpreadEngine && window.TrinaSpreadEngine.ACT_LABELS) {
      const info = window.TrinaSpreadEngine.ACT_LABELS[trinaAct];
      if (info) return "Acto " + info.numeral + " • " + info.name;
    }
    return "Fase: " + phase;
  }, [spreadMode, phase, trinaAct, sinoSubMode, sinoAct]);

  useEffect(function () {
    if (isHidden) {
      setTypedCount(0);
      return undefined;
    }
    const totalLen = oracleDialogue.length;
    if (reduceMotion) {
      setTypedCount(totalLen);
      return undefined;
    }
    setTypedCount(0);
    let idx = 0;
    const timer = setInterval(function () {
      idx += 2;
      if (idx >= totalLen) {
        setTypedCount(totalLen);
        clearInterval(timer);
        return;
      }
      setTypedCount(idx);
      if (idx % 4 === 0 && snd && snd.playVoiceTick) snd.playVoiceTick();
    }, 34);
    return function () { clearInterval(timer); };
  }, [oracleDialogue, isHidden, reduceMotion]);

  const safeLen = isHidden ? 0 : Math.min(typedCount, oracleDialogue.length);
  const visibleText = oracleDialogue.slice(0, safeLen);
  const isTyping = !isHidden && safeLen < oracleDialogue.length;

  return (
    <motion.div
      initial={false}
      animate={{ opacity: isHidden ? 0 : 1, y: isHidden ? -8 : 0 }}
      transition={{ duration: 0.25 }}
      style={{ contain: "layout style", pointerEvents: isHidden ? "none" : "auto" }}
      className={
        "relative mt-1.5 lg:mt-3 px-5 sm:px-7 py-3 sm:py-4 rounded-2xl bg-[#0c0717]/95 border border-[#d4af37]/55 shadow-[0_14px_38px_rgba(0,0,0,0.88)] " +
        (desktopSideLayout ? "w-[94%] lg:w-full max-w-3xl lg:max-w-full lg:px-7 lg:py-5" : "w-[94%] max-w-3xl lg:max-w-4xl lg:px-8 lg:py-4")
      }
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm uppercase tracking-[0.08em] sm:tracking-[0.12em] text-amber-400 font-bold min-w-0 truncate">
          <span className="truncate">Sibilia del Velo • Oráculo</span>
          <span className={"inline-block w-1.5 h-1.5 flex-shrink-0 rounded-full bg-amber-400 transition-opacity duration-200 " + (isTyping ? "opacity-100" : "opacity-40")} />
        </span>
        <span className="text-xs uppercase tracking-wider text-purple-200/95 font-semibold flex-shrink-0 whitespace-nowrap">
          {actBadge}
        </span>
      </div>
      <div className="grid text-[15px] sm:text-lg md:text-[19px] lg:text-xl text-amber-50 italic leading-relaxed min-h-[6.25rem] sm:min-h-[5.25rem] lg:min-h-[5.5rem]">
        <p className="col-start-1 row-start-1 opacity-0 pointer-events-none select-none" aria-hidden="true">
          “{oracleDialogue}”
        </p>
        <p className="col-start-1 row-start-1">
          “{visibleText}”
        </p>
      </div>
    </motion.div>
  );
});

window.VeloDiorama = {
  RevealedCardDiorama25D: RevealedCardDiorama25D,
  CardBackOrnament: CardBackOrnament,
  OracleDialogueBox: OracleDialogueBox
};
`;

(function compileDioramaCarta() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + DIORAMA_CARTA_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Módulo diorama_carta.js v5 (56 Oraciones de Sibilia + Anti-Repetición 15) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de diorama_carta.js");
  }
})();
