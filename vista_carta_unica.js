// ============================================================================
// ARCHIVO: vista_carta_unica.js
// Módulo de Lectura Clásica (1 Carta) para Oráculo del Velo Astral
// - Barra superior fija en móvil/tablet + scroll independiente
// - Columna izquierda: Diorama 2.5D (window.VeloDiorama) + Palabras Clave
// - Columna derecha: Sincronicidad Kármica, Píldoras Esotéricas, Voz del Arcano,
//   Inspector de Nodos 3D y 4 Pestañas (Oráculo, Psique/Herida, 5 Dominios, Psicomagia)
// Expone: window.VeloVistaCartaUnica
// ============================================================================

const VISTA_CARTA_UNICA_SOURCE = `
const { useEffect, useRef, memo } = React;
const Motion = window.Motion || {};
const { motion } = Motion;

const SparklesIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);
const RotateCcwIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
  </svg>
);
const ShieldAlertIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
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
const FlameIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
  </svg>
);
const CompassIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
  </svg>
);
const CheckCircleIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
  </svg>
);
const BookOpenIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);

const UI_FONT = { fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" };
const DISPLAY_FONT = { fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" };

function buildCardUrl(card, isRev) {
  if (typeof window !== "undefined" && window.TarotRouter && typeof window.TarotRouter.getCardUrl === "function") {
    return window.TarotRouter.getCardUrl(card, { isReversed: Boolean(isRev) });
  }
  const id = card && card.id !== undefined ? card.id : 0;
  return "carta.html?arcano=" + encodeURIComponent(id) + (isRev ? "&modo=sombra" : "");
}

const SingleCardRevealView = memo(function SingleCardRevealView({
  revealedCard,
  activeNode,
  onSelectNode,
  activeTab,
  onSelectTab,
  actSealed,
  quality,
  isMobile,
  onTogglePolarity,
  onSealPsychomagic,
  onOpenGrimoire,
  onReset
}) {
  const scrollRef = useRef(null);
  const snd = window.sound;
  const DioramaComp = window.VeloDiorama && window.VeloDiorama.RevealedCardDiorama25D;

  useEffect(function () {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [revealedCard && revealedCard.id]);

  if (!revealedCard) return null;

  const isRev = Boolean(revealedCard.isReversed);
  const corr = revealedCard.correspondences || null;
  const domains = revealedCard.domains || null;
  const actionObj = revealedCard.theAlchemy || revealedCard.actionOracle || null;
  const syncMsg = revealedCard.activeSynchronicityAlert;
  const recentCount = revealedCard.recentDrawCount || 1;
  const yesNoText = (corr && corr.yesNo) || revealedCard.yesNo || "";

  const tabs = [
    { id: "oracle", label: "I • El Oráculo", icon: SunIcon },
    { id: "psyche", label: isRev ? "II • La Herida" : "II • La Psique", icon: EyeIcon },
    { id: "domains", label: "III • 5 Dominios", icon: CompassIcon },
    { id: "alchemy", label: "IV • Psicomagia", icon: FlameIcon }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{ background: "radial-gradient(ellipse at 50% 20%, #190e30 0%, #090510 60%, #040207 100%)" }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
    >
      {/* Barra fija superior para móvil y tablet */}
      <div className="flex-shrink-0 z-50 lg:hidden w-full bg-[#07040f] border-b border-[#d4af37]/50 shadow-[0_8px_24px_rgba(0,0,0,0.92)] px-3 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onReset}
          style={UI_FONT}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241608] border border-[#d4af37] text-amber-200 text-xs uppercase tracking-wider font-bold cursor-pointer whitespace-nowrap"
        >
          <RotateCcwIcon className="w-3.5 h-3.5" /> Nueva Tirada
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={function () { onOpenGrimoire && onOpenGrimoire("codice"); }}
            style={UI_FONT}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#140b26] border border-amber-400/50 text-amber-200 text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
          >
            <BookOpenIcon className="w-3 h-3 text-amber-300" /> Grimorio
          </button>
          <a
            href={buildCardUrl(revealedCard, isRev)}
            style={UI_FONT}
            className="px-2.5 py-1.5 rounded-full bg-purple-950/90 border border-purple-400/60 text-purple-200 text-xs uppercase tracking-wider whitespace-nowrap"
          >
            ✦ Códice
          </a>
        </div>
      </div>

      {/* Cuerpo principal con scroll independiente */}
      <div
        ref={scrollRef}
        style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
        className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar pt-4 sm:pt-6 lg:pt-14 pb-24 px-3 sm:px-6 lg:px-10"
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center lg:items-start justify-start lg:justify-center gap-7 sm:gap-9 lg:gap-10 xl:gap-12">
          {/* Columna izquierda: Diorama 2.5D + Palabras clave */}
          <motion.div
            initial={isMobile ? { opacity: 0, scale: 0.92 } : { rotateY: 180, scale: 1.06, y: 0 }}
            animate={isMobile ? { opacity: 1, scale: 1 } : { rotateY: 0, scale: 1, y: 0 }}
            transition={isMobile ? { duration: 0.32, ease: "easeOut" } : { type: "spring", stiffness: 75, damping: 15 }}
            className="relative flex flex-col items-center gap-3.5 flex-shrink-0 z-40 mt-1 lg:mt-0 lg:sticky lg:top-8"
          >
            {DioramaComp && (
              <DioramaComp
                card={revealedCard}
                activeNode={activeNode}
                onSelectNode={onSelectNode}
                quality={quality}
                onTogglePolarity={onTogglePolarity}
              />
            )}
            {corr && corr.keywords && (
              <div className="flex flex-wrap justify-center gap-1.5 max-w-[270px] lg:max-w-[308px] xl:max-w-[332px]">
                {corr.keywords.map(function (kw) {
                  return (
                    <span
                      key={kw}
                      className={
                        "px-2.5 py-0.5 rounded-md border text-xs sm:text-sm shadow-sm " +
                        (isRev
                          ? "bg-purple-950/35 border-purple-400/30 text-purple-100/95"
                          : "bg-white/[0.04] border-amber-500/25 text-amber-200/85")
                      }
                    >
                      #{kw}
                    </span>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Columna derecha: Grimorio interactivo */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18, duration: 0.42 }}
            style={{ contain: "layout style" }}
            className={
              "w-full flex-1 min-w-0 max-w-3xl xl:max-w-4xl rounded-3xl bg-[#0c0717]/95 border p-5 sm:p-7 lg:p-9 shadow-[0_20px_55px_rgba(0,0,0,0.92)] space-y-5 " +
              (isRev ? "border-purple-400/70" : "border-[#d4af37]/70")
            }
          >
            {/* 1. Sincronicidad kármica */}
            {syncMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className={
                  "p-3 sm:p-3.5 rounded-xl border flex items-start gap-3 " +
                  (recentCount >= 2
                    ? "bg-gradient-to-r from-amber-500/20 via-purple-900/40 to-amber-500/15 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.22)]"
                    : "bg-white/[0.03] border-amber-500/30")
                }
              >
                <SparklesIcon className={"w-5 h-5 flex-shrink-0 mt-0.5 " + (recentCount >= 2 ? "text-amber-300" : "text-amber-400")} />
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span style={UI_FONT} className="text-xs sm:text-[13px] uppercase tracking-[0.12em] font-bold text-amber-300">
                      {recentCount >= 2 ? ("✦ Sincronicidad Kármica • " + recentCount + "ª Aparición en 7 Días") : "✦ Registro del Oráculo"}
                    </span>
                    {revealedCard.totalDrawsAllTime > 1 && (
                      <span className="text-xs text-purple-200/95">
                        (Total histórico: {revealedCard.totalDrawsAllTime})
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm lg:text-base text-amber-100/95 italic leading-snug">
                    {syncMsg}
                  </p>
                </div>
              </motion.div>
            )}

            {/* 2. Encabezado del Arcano y Correspondencias */}
            <div className="border-b border-amber-500/30 pb-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span style={UI_FONT} className="text-xs sm:text-sm uppercase tracking-[0.12em] text-amber-400 font-bold">
                    {revealedCard.type === "minor" ? ("Palo de " + revealedCard.suitName) : ("Arcano Mayor " + revealedCard.numeral)}
                  </span>
                  <span
                    className={
                      "px-2.5 py-0.5 rounded-full border text-xs sm:text-[13px] uppercase tracking-wider font-bold " +
                      (isRev
                        ? "bg-purple-950/90 border-purple-400/70 text-purple-200"
                        : "bg-emerald-950/90 border-emerald-500/60 text-emerald-300")
                    }
                  >
                    {isRev ? "Invertida • Faz Lunar en Sombra" : "Al Derecho • Faz Solar en Luz"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={function () { onOpenGrimoire && onOpenGrimoire("codice"); }}
                    style={UI_FONT}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#140b26] hover:bg-amber-500/20 border border-amber-400/45 text-amber-200 text-xs lg:text-sm uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <BookOpenIcon className="w-3.5 h-3.5 text-amber-300" /> Grimorio
                  </button>
                  <a
                    href={buildCardUrl(revealedCard, isRev)}
                    style={UI_FONT}
                    className="px-3.5 py-1.5 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/60 text-purple-200 text-xs lg:text-sm uppercase tracking-wider transition-colors"
                  >
                    ✦ Códice Completo
                  </a>
                  <button
                    type="button"
                    onClick={onReset}
                    style={UI_FONT}
                    className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/30 border border-[#d4af37] text-amber-200 text-xs lg:text-sm uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <RotateCcwIcon className="w-3.5 h-3.5" /> Nueva Tirada
                  </button>
                </div>
              </div>

              <h2 style={DISPLAY_FONT} className="text-xl sm:text-2xl md:text-3xl xl:text-4xl text-amber-200 font-bold leading-tight">
                {revealedCard.name}: <span className={isRev ? "text-purple-300" : "text-amber-300"}>{revealedCard.subtitle}</span>
              </h2>

              {corr && (
                <div className="flex flex-wrap items-center gap-1.5 lg:gap-2 text-xs lg:text-sm pt-1">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 font-semibold">
                    Elemento: {corr.element}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-200 font-semibold">
                    Regente: {corr.astro}
                  </span>
                  {corr.hebrewLetter && (
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 font-semibold">
                      Letra: {corr.hebrewLetter}
                    </span>
                  )}
                  <span className={"px-2.5 py-1 rounded-lg border font-semibold " + (isRev ? "bg-rose-500/20 border-rose-400/40 text-rose-200" : "bg-emerald-500/20 border-emerald-400/40 text-emerald-200")}>
                    Oráculo Sí/No: {yesNoText}
                  </span>
                </div>
              )}
            </div>

            {/* 3. Voz del Arquetipo */}
            {revealedCard.oracleVoice && (
              <div className={"p-3.5 sm:p-4 rounded-xl border relative overflow-hidden " + (isRev ? "bg-gradient-to-r from-[#1c0d2b] via-[#11081c] to-[#1c0d2b] border-purple-400/45" : "bg-gradient-to-r from-[#241707] via-[#120b1d] to-[#241707] border-amber-400/45")}>
                <div style={UI_FONT} className={"text-xs sm:text-[13px] uppercase tracking-[0.12em] font-bold mb-1 flex items-center justify-between " + (isRev ? "text-purple-300" : "text-amber-400")}>
                  <span>{isRev ? ("☽ Voz de " + revealedCard.name + " en Sombra") : ("☉ Voz de " + revealedCard.name + " en Luz")}</span>
                  {corr && corr.alchemy && (
                    <span className="text-xs text-amber-200/90 hidden sm:inline">Alquimia: {corr.alchemy.split("•")[0]}</span>
                  )}
                </div>
                <p className="text-base sm:text-lg lg:text-xl text-amber-50 italic leading-relaxed">
                  “{revealedCard.oracleVoice}”
                </p>
                {corr && corr.hermeticAxiom && (
                  <p className="mt-2 pt-2 border-t border-white/10 text-xs sm:text-sm text-amber-300/85">
                    <strong style={UI_FONT} className="uppercase tracking-wider text-xs mr-1.5">Axioma Hermético:</strong>
                    {corr.hermeticAxiom}
                  </p>
                )}
              </div>
            )}

            {/* 4. Inspector de Nodos 3D */}
            {revealedCard.nodes && revealedCard.nodes.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5 lg:gap-2">
                  {revealedCard.nodes.map(function (node, i) {
                    const isSel = activeNode && activeNode.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={function () { snd && snd.playSkyrimNodeChime && snd.playSkyrimNodeChime(i); onSelectNode && onSelectNode(node); }}
                        style={UI_FONT}
                        className={
                          "px-3 py-1.5 rounded-full text-xs lg:text-sm border transition-colors cursor-pointer " +
                          (isSel
                            ? (isRev ? "bg-purple-300 text-black border-white font-bold" : "bg-amber-400 text-black border-white font-bold")
                            : "bg-[#120924] border-amber-500/40 text-amber-200 hover:border-amber-300")
                        }
                      >
                        ✦ Símbolo {i + 1}: {node.title}
                      </button>
                    );
                  })}
                </div>
                {activeNode && (
                  <motion.div
                    key={activeNode.id + (isRev ? "-rev" : "-sol")}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={"p-3.5 sm:p-4 rounded-xl border-l-4 shadow-sm space-y-2 " + (isRev ? "bg-gradient-to-r from-purple-900/35 via-[#120822] to-transparent border-purple-400" : "bg-gradient-to-r from-amber-500/15 via-purple-900/25 to-transparent border-amber-400")}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span style={UI_FONT} className="text-xs lg:text-sm font-bold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                        <SparklesIcon className="w-3.5 h-3.5 text-amber-400" /> Secreto del Relicario: {activeNode.title}
                      </span>
                      {activeNode.esotericFormula && (
                        <span className="px-2.5 py-0.5 rounded bg-black/50 border border-amber-400/35 font-mono text-xs text-amber-300">
                          {activeNode.esotericFormula}
                        </span>
                      )}
                    </div>
                    <p className="text-sm sm:text-base lg:text-lg text-amber-100/95 leading-relaxed">
                      {activeNode.secret}
                    </p>
                    {activeNode.meditationPrompt && (
                      <div className="pt-1.5 border-t border-white/10 text-xs sm:text-sm text-purple-200 italic flex items-center gap-2">
                        <EyeIcon className="w-4 h-4 text-purple-300 flex-shrink-0" />
                        <span><strong>Indagación Interior:</strong> {activeNode.meditationPrompt}</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            {/* 5. Cuatro Pestañas de Profundidad */}
            <div className="pt-1">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#05020a]/90 border border-amber-500/25 mb-3.5">
                {tabs.map(function (tab) {
                  const IconComp = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={function () { snd && snd.playHarpNote && snd.playHarpNote(2); onSelectTab && onSelectTab(tab.id); }}
                      style={UI_FONT}
                      className={
                        "flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm uppercase tracking-wider font-semibold transition-colors cursor-pointer " +
                        (isActive
                          ? (isRev ? "bg-purple-600 text-white" : "bg-gradient-to-r from-amber-500 to-amber-300 text-black")
                          : "text-amber-200/90 hover:text-amber-200 hover:bg-white/[0.04]")
                      }
                    >
                      <IconComp className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === "oracle" && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 text-base sm:text-[17px] leading-relaxed">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 shadow-sm space-y-2">
                    <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-amber-400 font-bold flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><SunIcon className="w-4 h-4" /> {isRev ? "Lectura Esotérica en Sombra" : "Lectura Esotérica en Luz"}</span>
                      {corr && (corr.treeOfLifePath || corr.qliphoth) && (
                        <span className="text-xs text-purple-300 font-normal">
                          {isRev && corr.qliphoth ? ("Qliphoth: " + corr.qliphoth.split("•")[0]) : ((corr.treeOfLifePath || "").split("•")[0])}
                        </span>
                      )}
                    </h4>
                    <p className="text-amber-50/95 leading-relaxed">{revealedCard.meaning}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 shadow-sm space-y-1.5">
                    <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-purple-300 font-bold flex items-center gap-1.5">
                      <MoonIcon className="w-4 h-4" /> Dualidad: Luz y Sombra del Arcano
                    </h4>
                    <p className="text-amber-50/95 leading-relaxed">{revealedCard.lightAndShadow}</p>
                    {corr && corr.tarotTiming && (
                      <p className="pt-2 text-xs sm:text-sm text-amber-300/90">
                        <strong style={UI_FONT} className="uppercase tracking-wider">Tiempo y Ritmo Astral: </strong>
                        {corr.tarotTiming}
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-amber-500/[0.09] border border-amber-400/40 shadow-sm">
                    <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-amber-300 font-bold mb-1 flex items-center gap-1.5">
                      <ShieldAlertIcon className="w-4 h-4" /> Sentencia y Consejo Oracular
                    </h4>
                    <p className="text-amber-100 font-semibold italic text-base sm:text-lg lg:text-xl leading-relaxed">
                      “{revealedCard.counsel}”
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === "psyche" && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 text-base sm:text-[17px] leading-relaxed">
                  {corr && (corr.jungianArchetype || corr.jungianComplex) && (
                    <div className="p-3.5 rounded-xl bg-purple-950/35 border border-purple-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span style={UI_FONT} className="text-xs uppercase tracking-widest text-purple-300 font-bold">
                        {isRev ? "Complejo Psíquico Activo:" : "Arquetipo Junguiano:"}
                      </span>
                      <span className="text-sm sm:text-base text-amber-200 font-semibold">
                        {isRev ? (corr.jungianComplex || corr.jungianArchetype) : corr.jungianArchetype}
                      </span>
                    </div>
                  )}

                  {isRev && revealedCard.shadowPolarity && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/35 space-y-1">
                        <h5 style={UI_FONT} className="text-xs uppercase tracking-wider text-rose-300 font-bold">▲ Sombra por Exceso (Desborde)</h5>
                        <p className="text-sm sm:text-[15px] text-amber-50/95 leading-relaxed">{revealedCard.shadowPolarity.byExcess}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-sky-950/30 border border-sky-500/35 space-y-1">
                        <h5 style={UI_FONT} className="text-xs uppercase tracking-wider text-sky-300 font-bold">▼ Sombra por Defecto (Parálisis)</h5>
                        <p className="text-sm sm:text-[15px] text-amber-50/95 leading-relaxed">{revealedCard.shadowPolarity.byDeficiency}</p>
                      </div>
                    </div>
                  )}

                  {isRev && revealedCard.theWound ? (
                    <React.Fragment>
                      <div className="p-4 rounded-xl bg-white/[0.03] border border-purple-400/35 space-y-1.5">
                        <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-purple-300 font-bold">✦ La Herida Raíz Inconsciente</h4>
                        <p className="text-amber-50/95 leading-relaxed">{revealedCard.theWound}</p>
                      </div>
                      {revealedCard.theIllusion && (
                        <div className="p-4 rounded-xl bg-amber-500/[0.06] border border-amber-400/35 space-y-1.5">
                          <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-amber-300 font-bold">✦ El Espejismo del Ego (La Coartada a Desmantelar)</h4>
                          <p className="text-amber-100/95 leading-relaxed">{revealedCard.theIllusion}</p>
                        </div>
                      )}
                    </React.Fragment>
                  ) : (
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-amber-400/30 space-y-2">
                      <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-amber-300 font-bold">✦ El Espejo Psicológico (Clínica de Individuación)</h4>
                      <p className="text-amber-50/95 leading-relaxed">{revealedCard.psyche || revealedCard.lightAndShadow}</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === "domains" && domains && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-pink-500/[0.07] border border-pink-400/30 space-y-1">
                      <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-pink-300 font-bold">♥ Amor y Vínculos</h4>
                      <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{domains.love}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-amber-500/[0.07] border border-amber-400/30 space-y-1">
                      <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-amber-300 font-bold">✦ Trabajo, Oficio y Estrategia</h4>
                      <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{domains.work}</p>
                    </div>
                    {domains.money && (
                      <div className="p-3.5 rounded-xl bg-emerald-500/[0.07] border border-emerald-400/30 space-y-1">
                        <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-emerald-300 font-bold">◈ Dinero y Patrimonio</h4>
                        <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{domains.money}</p>
                      </div>
                    )}
                    <div className="p-3.5 rounded-xl bg-indigo-500/[0.08] border border-indigo-400/30 space-y-1">
                      <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-indigo-300 font-bold">❂ Camino Espiritual</h4>
                      <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{domains.spirit}</p>
                    </div>
                  </div>
                  {domains.healthAndEnergy && (
                    <div className="p-3.5 rounded-xl bg-cyan-500/[0.07] border border-cyan-400/30 space-y-1">
                      <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-cyan-300 font-bold">⚡ Salud, Cuerpo y Bioelectricidad</h4>
                      <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{domains.healthAndEnergy}</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === "alchemy" && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3.5">
                  {actionObj ? (
                    <React.Fragment>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/40 space-y-1">
                          <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-emerald-300 font-bold">✦ El Decreto Ejecutivo (Hoy)</h4>
                          <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{actionObj.command}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-rose-950/35 border border-rose-400/40 space-y-1">
                          <h4 style={UI_FONT} className="text-xs uppercase tracking-wider text-rose-300 font-bold">⊘ La Prohibición Tabú</h4>
                          <p className="text-[15px] sm:text-base text-amber-50/95 leading-relaxed">{actionObj.prohibition}</p>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/50 via-[#120824] to-amber-950/30 border border-amber-400/45 space-y-1.5">
                        <h4 style={UI_FONT} className="text-xs lg:text-sm uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1.5">
                          <FlameIcon className="w-4 h-4 text-amber-400" /> Acto de Psicomagia y Laboratorio
                        </h4>
                        <p className="text-sm sm:text-base lg:text-lg text-amber-100/95 leading-relaxed">{actionObj.psychomagicAct}</p>
                      </div>

                      {actionObj.talismanPhrase && (
                        <div className="p-4 rounded-xl bg-[#06030c] border-2 border-[#d4af37]/70 text-center space-y-3 shadow-[0_0_25px_rgba(212,175,55,0.18)]">
                          <span style={UI_FONT} className="text-xs sm:text-[13px] uppercase tracking-[0.08em] text-amber-400 block">
                            ✦ Mantra y Talismán Verbal del Arcano ✦
                          </span>
                          <p className="text-base sm:text-lg lg:text-xl font-bold italic text-amber-200">
                            “{actionObj.talismanPhrase}”
                          </p>
                          <button
                            type="button"
                            onClick={onSealPsychomagic}
                            style={UI_FONT}
                            className={
                              "inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.1em] font-bold transition-transform cursor-pointer " +
                              (actSealed
                                ? "bg-emerald-500/25 border border-emerald-400 text-emerald-200"
                                : "bg-gradient-to-r from-[#2c1b08] via-[#d4af37] to-[#2c1b08] text-black border border-amber-200 hover:scale-105")
                            }
                          >
                            {actSealed ? (
                              <React.Fragment><CheckCircleIcon className="w-4 h-4" /> Decreto Sellado • Talismán Copiado</React.Fragment>
                            ) : (
                              <React.Fragment><SparklesIcon className="w-4 h-4" /> Sellar Compromiso y Copiar Talismán</React.Fragment>
                            )}
                          </button>
                        </div>
                      )}
                    </React.Fragment>
                  ) : (
                    <div className="p-4 rounded-xl bg-amber-500/[0.08] border border-amber-400/35">
                      <p className="text-amber-100 italic">“{revealedCard.counsel}”</p>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
});

window.VeloVistaCartaUnica = {
  SingleCardRevealView: SingleCardRevealView
};
`;

(function compileVistaCartaUnica() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + VISTA_CARTA_UNICA_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Módulo vista_carta_unica.js activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de vista_carta_unica.js");
  }
})();
