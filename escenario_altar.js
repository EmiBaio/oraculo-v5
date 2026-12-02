// ============================================================================
// ARCHIVO: escenario_altar.js (v11 • Altar Panorámico 2 Columnas en PC)
// Escenario Principal del Altar para Oráculo del Velo Astral
// - Barra superior (Grimorio Personal + Audio)
// - Rig 3D de Sibilia + Caja de Diálogo (0 CLS)
// - Portada IDLE con Mazo, Selector 22/78, Botón Destacado de Tarot del Amor (6 Cartas)
//   y Grilla 2x2 Simétrica (Tres Lunas, Sí o No, Tirada en Cruz, Cruz Celta)
// - Barajadas Ceremoniales (Amor, Cruz Simple, Cruz Celta, Trina, Clásica) + Aceleración
// - Abanico Interactivo de 7 Cartas con Cracking 3D
// Expone: window.VeloEscenarioAltar
// ============================================================================

const ESCENARIO_ALTAR_SOURCE = `
const { memo, useState } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence } = Motion;

const SparklesIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);
const Volume2Icon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
  </svg>
);
const VolumeXIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>
  </svg>
);
const BookOpenIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);
const MoonIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
  </svg>
);
const ScaleIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>
  </svg>
);
const PlusCrossIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18"/><path d="M3 12h18"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>
  </svg>
);
const CrossIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="6"/><path d="M12 2v20"/><path d="M2 12h20"/>
  </svg>
);
const HeartIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
  </svg>
);

const UI_FONT = { fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" };
const DISPLAY_FONT = { fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" };
const TAU = Math.PI * 2;
const EASE_IN_EXPO = [0.7, 0, 0.84, 0];

const AltarStageView = memo(function AltarStageView({
  worldRef,
  cardRef,
  phase,
  spreadMode,
  deckMode,
  deck,
  shuffleCards,
  shuffleBoostMs,
  selectedIdx,
  hoveredSpreadIdx,
  setHoveredSpreadIdx,
  revealedCard,
  isMuted,
  quality,
  isSmallMobile,
  isMobile,
  isDesktop,
  isWideDesktop,
  fixedOracleBoxHeight,
  oracleScale,
  shouldDimOracleBg,
  rigPaused,
  mouseX,
  mouseY,
  oracleReaction,
  burst,
  spreadStep,
  unlockedTotalCount,
  unlockedMajorCount,
  sealedCountUi,
  readingsCount,
  dailyState,
  pendingCheckInsCount,
  onOpenDailyCard,
  trinaAct,
  trinaCards,
  trinaPickingIdx,
  currentTrinaInfo,
  sinoSubMode,
  sinoAct,
  sinoDomain,
  sinoCards,
  sinoPickingIdx,
  celtaRevealedCount,
  celtaDomain,
  cruzRevealedCount,
  cruzDomain,
  amorRevealedCount,
  amorSituation,
  onOpenGrimoire,
  onToggleMute,
  onStartShuffle,
  onSelectDeckMode,
  onStartTrina,
  onOpenSiNo,
  onOpenCruzSimple,
  onOpenCruzCelta,
  onOpenTarotAmor,
  userProfile,
  onOpenProfile,
  onOpenPhysicalDeck,
  onSelectCard
}) {
  const snd = window.sound;
  const OracleRig = window.OracleMetaMaskRig;
  const CardBackOrnament = window.VeloDiorama && window.VeloDiorama.CardBackOrnament;
  const OracleDialogueBox = window.VeloDiorama && window.VeloDiorama.OracleDialogueBox;

  const TrinaEngine = window.TrinaSpreadEngine;
  const TrinaAltarTrayComp = TrinaEngine && TrinaEngine.TrinaAltarTray;
  const TrinaShuffleDeckComp = TrinaEngine && TrinaEngine.TrinaShuffleDeck;
  const SiNoEngine = window.SiNoSpreadEngine;
  const SiNoAltarTrayComp = SiNoEngine && SiNoEngine.SiNoAltarTray;
  const CruzCeltaEngine = window.CruzCeltaSpreadEngine;
  const CruzCeltaShuffleDeckComp = CruzCeltaEngine && CruzCeltaEngine.CruzCeltaShuffleDeck;
  const CruzSimpleEngine = window.CruzSimpleSpreadEngine;
  const CruzSimpleShuffleDeckComp = CruzSimpleEngine && CruzSimpleEngine.CruzSimpleShuffleDeck;
  const TarotAmorEngine = window.TarotAmorSpreadEngine;
  const TarotAmorShuffleDeckComp = TarotAmorEngine && TarotAmorEngine.TarotAmorShuffleDeck;

  // En producción, los motores secundarios se cargan bajo demanda (motores_extra.bundle.min.js):
  // mostramos sus accesos desde el primer frame para evitar 0 CLS y los cargamos al tocar.
  const hasDeferredExtras = typeof window !== "undefined" && Boolean(window.__VELO_HAS_EXTRA_BUNDLE__);
  const showTarotAmorBtn = Boolean(TarotAmorEngine || hasDeferredExtras);
  const showCruzSimpleBtn = Boolean(CruzSimpleEngine || hasDeferredExtras);
  const showCruzCeltaBtn = Boolean(CruzCeltaEngine || hasDeferredExtras);
  const showPhysicalDeckBtn = Boolean(onOpenPhysicalDeck && (window.VeloMazoFisico || hasDeferredExtras));

  const [showAllSpecials, setShowAllSpecials] = useState(false);
  const dailyLunar = (dailyState && dailyState.lunar) || { icon: "☾", name: "Ciclo Lunar", hint: "Tu energía del día", hemisphereShort: "H. Sur", seasonName: "" };
  const dailyStreak = (dailyState && dailyState.streak) || 0;
  const dailyCardToday = (dailyState && dailyState.todayCard) || null;
  const isUltra = quality === "ULTRA";
  const hasCustodyTray = (spreadMode === "trina" || (spreadMode === "sino" && sinoSubMode === "triad")) && phase !== "IDLE";
  const isIdle = phase === "IDLE";

  return (
    <div
      ref={worldRef}
      className="absolute inset-0 flex flex-col justify-start z-10 pt-2 sm:pt-3 lg:pt-4 pb-8 lg:pb-10 overflow-y-auto overflow-x-hidden"
    >
      {/* Cabecera: Grimorio Personal + Racha + Contraste 7d + Botón de Audio */}
      <header className="w-full max-w-[1720px] mx-auto flex items-center justify-between gap-2 px-4 sm:px-6 lg:px-10 z-40 flex-shrink-0 h-11 lg:h-14">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={function () { onOpenGrimoire && onOpenGrimoire("codice"); }}
            style={UI_FONT}
            className="group flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-5 py-2 rounded-full bg-[#130b24]/95 hover:bg-[#1e1138] border border-[#d4af37]/60 hover:border-amber-300 text-xs sm:text-sm font-semibold text-amber-100 transition-colors cursor-pointer shadow-[0_0_18px_rgba(212,175,55,0.2)] truncate"
          >
            <BookOpenIcon className="w-3.5 h-3.5 text-amber-400 group-hover:text-amber-200 transition-colors flex-shrink-0" />
            <span className="truncate">
              Grimorio: <strong className="text-amber-300">{unlockedTotalCount != null ? unlockedTotalCount : (unlockedMajorCount || 0)}/78</strong>
            </span>
            {dailyStreak > 0 && (
              <span className="text-orange-200 border-l border-amber-500/30 pl-2 whitespace-nowrap font-bold">
                🔥 {dailyStreak}d
              </span>
            )}
            {sealedCountUi > 0 && (
              <span className="hidden md:inline text-emerald-300 border-l border-amber-500/30 pl-2.5 whitespace-nowrap">
                ✦ {sealedCountUi} {sealedCountUi === 1 ? "Sello" : "Sellos"}
              </span>
            )}
            {readingsCount > 0 && (
              <span className="hidden lg:inline text-purple-100/95 border-l border-amber-500/30 pl-2.5 whitespace-nowrap">
                {readingsCount} {readingsCount === 1 ? "Lectura" : "Lecturas"}
              </span>
            )}
          </button>

          {pendingCheckInsCount > 0 && (
            <button
              type="button"
              onClick={function () { onOpenGrimoire && onOpenGrimoire("diary"); }}
              style={UI_FONT}
              title="Tenés lecturas de hace 7 o más días listas para contrastar"
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/70 text-emerald-200 text-[11px] sm:text-xs font-bold cursor-pointer shadow-[0_0_14px_rgba(52,211,153,0.28)] transition-colors whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              <span className="hidden sm:inline">Contrastá ({pendingCheckInsCount})</span>
              <span className="sm:hidden">✦ {pendingCheckInsCount}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              style={UI_FONT}
              title={userProfile && userProfile.natal ? ("Arcano Natal: " + userProfile.natal.natalArcana.name) : "Calculá tu Arcano Natal y personalizá Sibilia"}
              className={
                "inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap " +
                (userProfile && (userProfile.name || userProfile.natal)
                  ? "bg-[#190e31]/95 hover:bg-[#251547] border-amber-300/65 text-amber-100"
                  : "bg-[#120a22]/90 hover:bg-purple-500/20 border-purple-400/50 text-purple-100")
              }
            >
              <span>{userProfile && userProfile.natal && userProfile.natal.isBirthdayToday ? "🎂" : "✦"}</span>
              <span className="max-w-[96px] sm:max-w-[140px] truncate">
                {userProfile && userProfile.name
                  ? userProfile.name
                  : userProfile && userProfile.natal
                    ? userProfile.natal.natalArcana.name
                    : "Arcano Natal"}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label="Alternar sonido"
            className="p-2.5 lg:p-3 rounded-full bg-[#120a22]/90 border border-[#d4af37]/60 text-amber-200 hover:bg-amber-500/20 transition-colors cursor-pointer shadow-[0_0_15px_rgba(212,175,55,0.2)]"
          >
            {isMuted ? <VolumeXIcon className="w-4 h-4 lg:w-5 lg:h-5 text-amber-400/60" /> : <Volume2Icon className="w-4 h-4 lg:w-5 lg:h-5" />}
          </button>
        </div>
      </header>

      {/* Contenedor Adaptativo: Vertical en Móvil y durante Tirada | Panorámico 2 Columnas en PC (IDLE) */}
      <div
        className={
          "flex-1 w-full mx-auto " +
          (isIdle
            ? "max-w-[1720px] flex flex-col lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-12 lg:px-8 xl:px-12 lg:py-2"
            : "flex flex-col items-center justify-start")
        }
      >
        {/* Sección Sibilia + Caja de Diálogo (Columna izquierda en PC IDLE, nunca se desmonta) */}
        <section
          className={
            "relative z-10 flex flex-col items-center justify-center flex-shrink-0 w-full transition-opacity duration-300 " +
            (isIdle ? "lg:col-span-5 min-w-0" : "")
          }
          style={{ opacity: shouldDimOracleBg ? 0.58 : 1 }}
        >
          <div style={{ height: fixedOracleBoxHeight }} className="relative flex items-start justify-center w-full overflow-visible">
            <motion.div animate={{ scale: oracleScale }} transition={{ duration: 0.4, ease: "easeOut" }} style={{ transformOrigin: "50% 0%", willChange: "transform" }}>
              {OracleRig && (
                <OracleRig
                  gameState={rigPaused ? "REVEAL" : phase}
                  mouseX={mouseX}
                  mouseY={mouseY}
                  reactionSignal={oracleReaction}
                  revealSignal={burst}
                  quality={quality}
                />
              )}
            </motion.div>
          </div>

          {OracleDialogueBox && (
            <OracleDialogueBox
              phase={phase}
              revealedCard={revealedCard}
              spreadMode={spreadMode}
              trinaAct={trinaAct}
              trinaCards={trinaCards}
              sinoSubMode={sinoSubMode}
              sinoAct={sinoAct}
              sinoDomain={sinoDomain}
              celtaRevealedCount={celtaRevealedCount}
              celtaDomain={celtaDomain}
              cruzRevealedCount={cruzRevealedCount}
              cruzDomain={cruzDomain}
              amorRevealedCount={amorRevealedCount}
              amorSituation={amorSituation}
              userProfile={userProfile}
              desktopSideLayout={isIdle}
            />
          )}
        </section>

        {/* Escenario Principal: IDLE (Columna derecha en PC) / SHUFFLING / SPREAD & CRACKING */}
        <main
          className={
            "relative z-30 flex-1 flex flex-col items-center justify-start lg:justify-center w-full " +
            (isIdle
              ? "pt-3 sm:pt-5 lg:pt-0 lg:col-span-7 min-w-0"
              : (hasCustodyTray ? "pt-14 sm:pt-16 lg:pt-16" : "pt-3 sm:pt-6 lg:pt-10"))
          }
          style={{ perspective: "1200px", contain: "layout" }}
        >
          {/* Bandeja de Custodia (Trina / Sí o No de 3 cartas) */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 z-30 w-full flex justify-center pointer-events-none px-2">
            <AnimatePresence>
              {spreadMode === "trina" && (phase === "SHUFFLING" || phase === "SPREAD" || phase === "CRACKING") && TrinaAltarTrayComp && (
                <TrinaAltarTrayComp pickedCards={trinaCards} currentAct={trinaAct} phase={phase} />
              )}
              {spreadMode === "sino" && sinoSubMode === "triad" && (phase === "SHUFFLING" || phase === "SPREAD" || phase === "CRACKING") && SiNoAltarTrayComp && (
                <SiNoAltarTrayComp pickedCards={sinoCards} currentAct={sinoAct} phase={phase} />
              )}
            </AnimatePresence>
          </div>

          {/* FASE IDLE */}
          {phase === "IDLE" && (
            <div className="relative z-20 w-full max-w-2xl lg:max-w-none overflow-hidden flex flex-col items-center gap-4 sm:gap-5 lg:gap-5 mt-1 mb-6 lg:mb-2 lg:p-6 xl:p-8 lg:rounded-3xl lg:bg-[#0b0616]/80 lg:border lg:border-[#d4af37]/35 lg:shadow-[0_24px_60px_rgba(0,0,0,0.68)]">
              {/* BLOQUE SUPERIOR: MAZO 3D CLICKEABLE + CARTA DEL DÍA + BARAJAR */}
              <div className="w-full min-w-0 flex flex-col lg:flex-row items-center gap-4 sm:gap-5 lg:gap-6 px-3 sm:px-4 lg:px-0">
                <button
                  type="button"
                  onClick={onStartShuffle}
                  aria-label="Tocar el mazo para barajar el destino"
                  title="Tocá el mazo para barajar"
                  className="group relative flex-shrink-0 w-24 h-[168px] sm:w-36 sm:h-[252px] lg:w-[144px] lg:h-[251px] xl:w-[162px] xl:h-[283px] cursor-pointer focus:outline-none transition-transform duration-300 hover:scale-[1.03]"
                >
                  <div
                    aria-hidden
                    className="absolute -inset-6 lg:-inset-8 rounded-full pointer-events-none"
                    style={{ background: "radial-gradient(circle, rgba(245,158,11,0.24) 0%, rgba(168,85,247,0.12) 45%, transparent 72%)" }}
                  />
                  {[0, 1, 2, 3, 4].map(function (i) {
                    return (
                      <div
                        key={i}
                        style={{
                          transform: "translate3d(" + ((i % 2 === 0 ? 1 : -1) * 0.6) + "px, " + (-i * (isDesktop ? 3.5 : 3.0)) + "px, 0) rotate(" + ((i - 2) * 0.7) + "deg)"
                        }}
                        className="absolute inset-0"
                      >
                        {i === 4 && CardBackOrnament ? (
                          <CardBackOrnament isCracking={false} quality={quality} fastMotion={false} />
                        ) : (
                          <div aria-hidden="true" className="w-full h-full rounded-[10px] bg-[#162333] border border-[#d4af37]/65 shadow-[0_8px_18px_rgba(0,0,0,0.85)]" />
                        )}
                      </div>
                    );
                  })}
                </button>

                <div className="w-full lg:w-auto flex-1 min-w-0 flex flex-col items-stretch justify-center gap-3 z-50">
                  {/* CÁPSULA RITUAL: LA CARTA DEL DÍA + FASE LUNAR REAL + RACHA */}
                  {onOpenDailyCard && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={onOpenDailyCard}
                      style={UI_FONT}
                      className={
                        "w-full min-w-0 overflow-hidden flex items-center justify-between gap-2.5 px-4 py-2.5 lg:py-3 rounded-2xl border transition-all cursor-pointer shadow-[0_8px_26px_rgba(0,0,0,0.65)] " +
                        (dailyCardToday
                          ? "bg-gradient-to-r from-[#18102c] via-[#21143a] to-[#18102c] border-amber-300/75 hover:border-amber-200"
                          : "bg-gradient-to-r from-[#140c29] via-[#29174a] to-[#140c29] border-purple-300/70 hover:border-amber-300 shadow-[0_0_22px_rgba(168,85,247,0.28)]")
                      }
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                        <span className="text-xl sm:text-2xl flex-shrink-0" aria-hidden="true">{dailyLunar.icon}</span>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs uppercase tracking-[0.08em] text-amber-300 font-bold block truncate">
                            {dailyCardToday
                              ? ("☀ Carta del Día • " + dailyLunar.name + (dailyLunar.hemisphereShort ? (" (" + dailyLunar.hemisphereShort + ")") : ""))
                              : (dailyLunar.name + (dailyLunar.hemisphereShort ? (" • " + dailyLunar.hemisphereShort) : "") + " • Ritual diario")}
                          </span>
                          <span className="text-xs sm:text-sm text-amber-50 font-semibold block truncate">
                            {dailyCardToday
                              ? (dailyCardToday.name + (dailyCardToday.isReversed ? " (☽ Sombra)" : " (☉ Luz)"))
                              : ("Revelá tu Carta del Día • " + dailyLunar.hint)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {dailyStreak > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/55 text-orange-200 text-xs font-bold whitespace-nowrap">
                            🔥 {dailyStreak}d
                          </span>
                        )}
                        <span className={"px-3 py-1 rounded-full text-xs uppercase tracking-wider font-black whitespace-nowrap " + (dailyCardToday ? "bg-amber-400/20 text-amber-200 border border-amber-300/50" : "bg-amber-400 text-[#09050e]")}>
                          {dailyCardToday ? "Ver hoy ›" : "Revelar ›"}
                        </span>
                      </div>
                    </motion.button>
                  )}

                  {/* CAMINO 1: BOTÓN PRINCIPAL BARAJAR (ANCHO COMPLETO LIMPIO) */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={onStartShuffle}
                    style={DISPLAY_FONT}
                    className="w-full px-6 py-3.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] font-bold tracking-[0.08em] uppercase text-sm sm:text-base border-2 border-amber-100 shadow-[0_0_28px_rgba(212,175,55,0.48)] cursor-pointer"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <SparklesIcon className="w-4 h-4 lg:w-5 lg:h-5" /> Barajar el Destino
                    </span>
                  </motion.button>

                  {/* FILA DE CALIBRACIÓN: SELECTOR DE MAZO + ACCESO MAZO FÍSICO */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-between gap-2 w-full">
                    <div
                      role="group"
                      aria-label="Selector de mazo de tarot"
                      style={UI_FONT}
                      className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0c0717]/95 border border-[#d4af37]/45 shadow-[0_6px_18px_rgba(0,0,0,0.6)]"
                    >
                      <button
                        type="button"
                        onClick={function () { onSelectDeckMode && onSelectDeckMode("majors"); }}
                        aria-pressed={deckMode === "majors"}
                        className={
                          "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap " +
                          (deckMode === "majors"
                            ? "bg-amber-400 text-[#09050e]"
                            : "text-amber-100/90 hover:text-white")
                        }
                      >
                        ✦ 22 Mayores
                      </button>
                      <button
                        type="button"
                        onClick={function () { onSelectDeckMode && onSelectDeckMode("all"); }}
                        aria-pressed={deckMode === "all"}
                        className={
                          "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap " +
                          (deckMode === "all"
                            ? "bg-purple-500 text-white"
                            : "text-purple-100/90 hover:text-white")
                        }
                      >
                        78 Cartas
                      </button>
                    </div>

                    {showPhysicalDeckBtn && (
                      <button
                        type="button"
                        onClick={onOpenPhysicalDeck}
                        style={UI_FONT}
                        className="hidden lg:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-amber-500/15 border border-amber-400/35 hover:border-amber-300/75 text-xs text-amber-100/95 hover:text-amber-100 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>🃏 ¿Mazo físico?</span>
                        <strong className="text-amber-300">Cargar ›</strong>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* CAMINO 2: SELECTOR DESPEJADO POR INTENCIÓN ("¿QUÉ TE TRAE HOY?") */}
              <div className="w-full space-y-2.5 px-3 sm:px-4 lg:px-0 lg:pt-3 lg:border-t lg:border-amber-500/20">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span style={UI_FONT} className="text-xs lg:text-[13px] uppercase tracking-[0.11em] text-amber-300/95 font-bold">
                    ✦ ¿Qué te trae hoy? Elegí tu tirada
                  </span>
                  <button
                    type="button"
                    onClick={function () { setShowAllSpecials(function (v) { return !v; }); }}
                    style={UI_FONT}
                    className="sm:hidden text-xs uppercase tracking-wider text-purple-200 hover:text-amber-300 cursor-pointer underline"
                  >
                    {showAllSpecials ? "Vista compacta ▴" : "Ver detalle ▾"}
                  </button>
                </div>

                {/* Vista móvil despejada por intención (1 toque sin scroll largo) */}
                {!showAllSpecials && (
                  <div style={UI_FONT} className="grid grid-cols-2 gap-2 sm:hidden">
                    {showTarotAmorBtn && (
                      <button
                        type="button"
                        onClick={onOpenTarotAmor}
                        className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#380b24] via-[#5e143a] to-[#380b24] border border-rose-300/85 text-rose-100 font-bold text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_16px_rgba(244,63,94,0.28)]"
                      >
                        <HeartIcon className="w-4 h-4 text-rose-300" />
                        <span>Amor • 6 Cartas</span>
                      </button>
                    )}
                    {showCruzSimpleBtn && (
                      <button
                        type="button"
                        onClick={onOpenCruzSimple}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0d1f3c] border border-sky-400/75 text-sky-100 font-bold text-xs uppercase tracking-wider cursor-pointer"
                      >
                        <PlusCrossIcon className="w-3.5 h-3.5 text-sky-300" />
                        <span>Decisión (5)</span>
                      </button>
                    )}
                    {SiNoEngine && (
                      <button
                        type="button"
                        onClick={onOpenSiNo}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#09241e] border border-emerald-400/75 text-emerald-100 font-bold text-xs uppercase tracking-wider cursor-pointer"
                      >
                        <ScaleIcon className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Sí o No</span>
                      </button>
                    )}
                    {TrinaEngine && (
                      <button
                        type="button"
                        onClick={onStartTrina}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#1f0e38] border border-purple-300/70 text-purple-100 font-bold text-xs uppercase tracking-wider cursor-pointer"
                      >
                        <MoonIcon className="w-3.5 h-3.5 text-purple-300" />
                        <span>Tres Lunas</span>
                      </button>
                    )}
                    {showCruzCeltaBtn && (
                      <button
                        type="button"
                        onClick={onOpenCruzCelta}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#2a1808] border border-amber-300/80 text-amber-100 font-bold text-xs uppercase tracking-wider cursor-pointer"
                      >
                        <CrossIcon className="w-3.5 h-3.5 text-amber-300" />
                        <span>Mapa (10)</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Vista completa (siempre visible en sm/desktop, o al tocar "Ver detalle" en móvil) */}
                <div className={(showAllSpecials ? "grid " : "hidden sm:grid ") + "grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3 w-full"}>
                  {showTarotAmorBtn && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={onOpenTarotAmor}
                      className="group sm:col-span-2 w-full flex flex-col items-center px-5 py-3 lg:py-3.5 rounded-2xl bg-gradient-to-r from-[#380b24] via-[#5e143a] to-[#380b24] border-2 border-rose-300/85 hover:border-amber-200 shadow-[0_0_22px_rgba(244,63,94,0.32)] cursor-pointer transition-colors"
                    >
                      <span style={DISPLAY_FONT} className="flex items-center gap-2 text-rose-100 group-hover:text-white font-bold tracking-[0.06em] uppercase text-sm lg:text-base">
                        <HeartIcon className="w-4 h-4 lg:w-5 lg:h-5 text-rose-300" />
                        Amor • El Espejo de los Dos Corazones (6 Cartas)
                      </span>
                      <span style={UI_FONT} className="text-xs uppercase tracking-[0.09em] text-rose-100/90 mt-0.5">
                        Qué Siente • Unión • Freno • Lo No Dicho • Horizonte
                      </span>
                    </motion.button>
                  )}

                  {showCruzSimpleBtn && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onOpenCruzSimple}
                      className="group w-full flex flex-col items-center px-4 py-3 lg:py-3.5 rounded-2xl bg-gradient-to-r from-[#0a1830] via-[#153159] to-[#0a1830] border border-sky-400/80 hover:border-amber-300 shadow-[0_0_16px_rgba(56,189,248,0.24)] cursor-pointer transition-colors"
                    >
                      <span style={DISPLAY_FONT} className="flex items-center gap-2 text-sky-100 group-hover:text-white font-bold tracking-[0.05em] uppercase text-xs sm:text-sm">
                        <PlusCrossIcon className="w-4 h-4 text-sky-300" />
                        Decisión • Tirada en Cruz
                      </span>
                      <span style={UI_FONT} className="text-xs tracking-[0.04em] text-sky-100/90 mt-0.5">
                        A Favor vs. En Contra • 5 Cartas
                      </span>
                    </motion.button>
                  )}

                  {SiNoEngine && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onOpenSiNo}
                      className="group w-full flex flex-col items-center px-4 py-3 lg:py-3.5 rounded-2xl bg-gradient-to-r from-[#07211b] via-[#13352f] to-[#07211b] border border-emerald-400/75 hover:border-amber-300 shadow-[0_0_16px_rgba(52,211,153,0.24)] cursor-pointer transition-colors"
                    >
                      <span style={DISPLAY_FONT} className="flex items-center gap-2 text-emerald-100 group-hover:text-white font-bold tracking-[0.05em] uppercase text-xs sm:text-sm">
                        <ScaleIcon className="w-4 h-4 text-emerald-300" />
                        Respuesta • Balanza Sí o No
                      </span>
                      <span style={UI_FONT} className="text-xs tracking-[0.04em] text-emerald-100/90 mt-0.5">
                        Pulso Rápido • 1 o 3 Cartas
                      </span>
                    </motion.button>
                  )}

                  {TrinaEngine && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onStartTrina}
                      className="group w-full flex flex-col items-center px-4 py-3 lg:py-3.5 rounded-2xl bg-gradient-to-r from-[#1a0b2e] via-[#34165c] to-[#1a0b2e] border border-[#d4af37]/80 hover:border-purple-300 shadow-[0_0_16px_rgba(168,85,247,0.26)] cursor-pointer transition-colors"
                    >
                      <span style={DISPLAY_FONT} className="flex items-center gap-2 text-amber-100 group-hover:text-white font-bold tracking-[0.05em] uppercase text-xs sm:text-sm">
                        <MoonIcon className="w-4 h-4 text-purple-300" />
                        Tiempo • Tres Lunas
                      </span>
                      <span style={UI_FONT} className="text-xs tracking-[0.04em] text-purple-100/90 mt-0.5">
                        Pasado • Presente • Futuro
                      </span>
                    </motion.button>
                  )}

                  {showCruzCeltaBtn && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onOpenCruzCelta}
                      className="group w-full flex flex-col items-center px-4 py-3 lg:py-3.5 rounded-2xl bg-gradient-to-r from-[#231506] via-[#4a2b0d] to-[#231506] border border-amber-300/85 hover:border-amber-100 shadow-[0_0_18px_rgba(212,175,55,0.3)] cursor-pointer transition-colors"
                    >
                      <span style={DISPLAY_FONT} className="flex items-center gap-2 text-amber-100 group-hover:text-white font-bold tracking-[0.05em] uppercase text-xs sm:text-sm">
                        <CrossIcon className="w-4 h-4 text-amber-300" />
                        Mapa • La Cruz Celta
                      </span>
                      <span style={UI_FONT} className="text-xs tracking-[0.04em] text-amber-100/90 mt-0.5">
                        Tirada Maestra • 10 Cartas
                      </span>
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Acceso discreto para quienes tiran cartas físicas en móvil (en PC va arriba junto al mazo) */}
              {showPhysicalDeckBtn && (
                <button
                  type="button"
                  onClick={onOpenPhysicalDeck}
                  style={UI_FONT}
                  className="inline-flex lg:hidden items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-amber-500/15 border border-amber-400/35 hover:border-amber-300/75 text-xs sm:text-sm text-amber-100/95 hover:text-amber-100 transition-colors cursor-pointer"
                >
                  <span>🃏 ¿Usaste tu mazo físico?</span>
                  <strong className="text-amber-300">Cargá tus cartas ›</strong>
                </button>
              )}

              {/* Enlaces SEO en móvil (en PC se muestran abajo ocupando todo el ancho) */}
              <div style={UI_FONT} className="flex lg:hidden flex-wrap items-center justify-center gap-3 pt-1 px-3 text-xs uppercase tracking-[0.08em] text-amber-200/90">
                <a href="tarot-del-amor.html" className="hover:text-rose-300 transition-colors">Guía Tarot del Amor</a>
                <span className="text-amber-500/35">•</span>
                <a href="tirada-en-cruz.html" className="hover:text-sky-300 transition-colors">Guía Tirada en Cruz</a>
                <span className="text-amber-500/35">•</span>
                <a href="cruz-celta.html" className="hover:text-amber-300 transition-colors">Guía Cruz Celta</a>
                <span className="text-amber-500/35">•</span>
                <a href="tarot-si-o-no.html" className="hover:text-emerald-300 transition-colors">Guía Sí o No</a>
                <span className="text-amber-500/35">•</span>
                <a href="combinaciones.html" className="hover:text-purple-300 transition-colors font-semibold">Combinaciones (231)</a>
                <span className="text-amber-500/35">•</span>
                <a href="sobre-nosotros.html" className="hover:text-amber-300 transition-colors">Sobre Nosotros</a>
                <span className="text-amber-500/35">•</span>
                <a href="privacidad.html" className="hover:text-amber-300 transition-colors">Privacidad</a>
              </div>
            </div>
          )}

        {/* FASE SHUFFLING */}
        {phase === "SHUFFLING" && (
          <div className={"relative w-full flex flex-col items-center " + (spreadMode !== "sino" ? "cursor-pointer" : "")}>
            {spreadMode === "tarot_amor" && TarotAmorShuffleDeckComp ? (
              <TarotAmorShuffleDeckComp
                shuffleCards={shuffleCards}
                quality={quality}
                isMobile={isMobile}
                isDesktop={isDesktop}
                isWideDesktop={isWideDesktop}
                boostMs={shuffleBoostMs}
                CardBackComponent={CardBackOrnament}
              />
            ) : spreadMode === "cruz_simple" && CruzSimpleShuffleDeckComp ? (
              <CruzSimpleShuffleDeckComp
                shuffleCards={shuffleCards}
                quality={quality}
                isMobile={isMobile}
                isDesktop={isDesktop}
                isWideDesktop={isWideDesktop}
                boostMs={shuffleBoostMs}
                CardBackComponent={CardBackOrnament}
              />
            ) : spreadMode === "cruz_celta" && CruzCeltaShuffleDeckComp ? (
              <CruzCeltaShuffleDeckComp
                shuffleCards={shuffleCards}
                quality={quality}
                isMobile={isMobile}
                isDesktop={isDesktop}
                isWideDesktop={isWideDesktop}
                boostMs={shuffleBoostMs}
                CardBackComponent={CardBackOrnament}
              />
            ) : spreadMode === "trina" && trinaAct > 0 && TrinaShuffleDeckComp ? (
              <TrinaShuffleDeckComp
                actIndex={trinaAct}
                shuffleCards={shuffleCards}
                quality={quality}
                isMobile={isMobile}
                isDesktop={isDesktop}
                isWideDesktop={isWideDesktop}
                boostMs={shuffleBoostMs}
                CardBackComponent={CardBackOrnament}
              />
            ) : (
              <div className="relative z-20 w-full h-64 sm:h-76 lg:h-[340px] xl:h-[390px] flex items-center justify-center mt-2 mb-6" style={{ contain: "layout style" }}>
                {shuffleCards.map(function (card, i) {
                  const total = shuffleCards.length;
                  const side = i % 2 === 0 ? -1 : 1;
                  const ring = i % 2 === 0 ? 1 : 0.62;
                  const angle = (i / total) * TAU;
                  const spreadRadius = isMobile ? 96 : isWideDesktop ? 275 : isDesktop ? 225 : 175;
                  const orbitY = isMobile ? 54 : isWideDesktop ? 115 : isDesktop ? 95 : 78;
                  const fanOffset = (i - (total - 1) / 2) * (isMobile ? 11 : isWideDesktop ? 26 : isDesktop ? 21 : 16);
                  const isBoosted = shuffleBoostMs > 0;
                  const boostSec = isBoosted ? Math.max(0.28, (shuffleBoostMs - 90) / 1000) : 0;

                  const ultraAnim = {
                    x: [0, side * (spreadRadius * 0.95 + (i % 5) * 12), Math.cos(angle) * spreadRadius * ring, fanOffset, 0],
                    y: [-200 - (i % 6) * 16, -28 + ((i % 4) - 1.5) * 14, Math.sin(angle) * orbitY * ring, Math.abs(i - total / 2) * 3 - 22, -i * (isDesktop ? 1.8 : 1.3)],
                    rotateZ: [side * 60, side * -24, (angle * 180) / Math.PI + 90, (i - total / 2) * 3.2, (i - total / 2) * 0.35],
                    rotateY: [180, side * 25, 0, 0, 0],
                    scale: [0.58, 1.06, 0.92 + (i % 3) * 0.06, 1.03, 1]
                  };

                  const stdAnim = {
                    x: [0, side * (spreadRadius * 0.85 + (i % 4) * 10), 0, Math.cos(angle) * spreadRadius * ring, 0],
                    y: [0, -22 + ((i % 5) - 2) * 8, (i - total / 2) * 4, Math.sin(angle) * (orbitY * 0.78) * ring, -i * 1.4],
                    rotateZ: [0, side * 22, side * -12, i * 32, 0],
                    scale: [1, 1.05, 0.96, 1.05, 1]
                  };

                  const fastAnim = boostSec >= 0.48
                    ? { x: [null, side * (spreadRadius * 0.32), 0], y: [null, -18 + ((i % 4) - 1.5) * 10, -i * (isDesktop ? 1.5 : 1.1)], rotateZ: [null, side * 16, 0], rotateY: [null, 0], scale: [null, 1.05, 1] }
                    : { x: 0, y: -i * (isDesktop ? 1.5 : 1.1), rotateZ: 0, rotateY: 0, scale: 1 };

                  return (
                    <motion.div
                      key={card.id + "-shuf-" + spreadMode + "-" + trinaAct + "-" + sinoAct + "-" + i}
                      initial={isUltra ? { x: 0, y: -200, rotateZ: side * 45, rotateY: 180, scale: 0.58 } : { x: 0, y: 0, rotateZ: 0, scale: 1 }}
                      animate={isBoosted ? fastAnim : (isUltra ? ultraAnim : stdAnim)}
                      transition={
                        isBoosted
                          ? { duration: boostSec, ease: [0.22, 1, 0.36, 1], delay: Math.min(0.08, i * 0.006) }
                          : isUltra
                            ? { duration: spreadMode === "sino" ? 1.05 : 2.15, times: [0, 0.26, 0.58, 0.84, 1], ease: "easeInOut", delay: i * 0.022 }
                            : { duration: spreadMode === "sino" ? 1.05 : 2.25, times: [0, 0.25, 0.5, 0.8, 1], ease: "easeInOut", delay: i * 0.025 }
                      }
                      style={{ zIndex: 10 + i, willChange: "transform" }}
                      className="absolute w-[92px] h-[160px] sm:w-[132px] sm:h-[230px] lg:w-[166px] lg:h-[290px] xl:w-[188px] xl:h-[328px]"
                    >
                      {CardBackOrnament && <CardBackOrnament isCracking={false} quality={quality} fastMotion={true} />}
                    </motion.div>
                  );
                })}
              </div>
            )}

            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none">
              {spreadMode === "trina" && currentTrinaInfo && (
                <span style={UI_FONT} className="whitespace-nowrap px-4 py-1 rounded-full bg-[#090513]/95 border border-purple-400/40 text-xs sm:text-[13px] uppercase tracking-[0.12em] text-purple-200/90">
                  ✦ {currentTrinaInfo.shuffleName} ✦
                </span>
              )}
              {spreadMode !== "sino" && (
                <span
                  style={UI_FONT}
                  className={
                    "whitespace-nowrap px-3.5 py-0.5 rounded-full text-[11px] sm:text-xs uppercase tracking-[0.1em] border transition-colors duration-200 " +
                    (shuffleBoostMs > 0
                      ? "bg-amber-400/20 border-amber-300/70 text-amber-200 font-semibold shadow-[0_0_12px_rgba(251,191,36,0.28)]"
                      : "bg-[#090513]/80 border-amber-500/25 text-amber-200/75")
                  }
                >
                  {shuffleBoostMs > 0 ? "⚡ Acelerando barajada..." : "Tocá la pantalla para acelerar"}
                </span>
              )}
            </div>
          </div>
        )}

        {/* FASE SPREAD / CRACKING */}
        {(phase === "SPREAD" || phase === "CRACKING") && (
          <div className="relative z-20 w-full h-64 sm:h-76 lg:h-[340px] xl:h-[390px] flex items-center justify-center mt-2 mb-6" style={{ contain: "layout style" }}>
            {deck.map(function (card, i) {
              const offset = i - 3;
              const angle = offset * (isSmallMobile ? 5.2 : isMobile ? 6.5 : 9.5);
              const arcDrop = isDesktop ? 15 : 11;
              const hoverLift = isDesktop ? 38 : 28;
              const isHovered = hoveredSpreadIdx === i && phase === "SPREAD" && trinaPickingIdx === null && sinoPickingIdx === null;
              const isChosen = selectedIdx === i;
              const isAscending = (spreadMode === "trina" && trinaPickingIdx === i) || (spreadMode === "sino" && sinoPickingIdx === i);
              const isDiscarded = phase === "CRACKING" && !isChosen;

              return (
                <motion.div
                  key={card.id + "-act-" + spreadMode + "-" + trinaAct + "-" + sinoAct + "-" + i}
                  ref={isChosen ? cardRef : null}
                  animate={
                    isAscending
                      ? { x: 0, y: -155, rotateZ: 0, scale: 0.58, opacity: 0, zIndex: 55 }
                      : isChosen && phase === "CRACKING"
                        ? { x: 0, y: 0, rotateZ: 0, scale: isMobile ? 1.15 : 1.25, zIndex: 50 }
                        : isDiscarded
                          ? { y: 140, opacity: 0, scale: 0.8 }
                          : {
                            x: offset * spreadStep,
                            y: isHovered ? Math.abs(offset) * arcDrop - hoverLift : Math.abs(offset) * arcDrop,
                            rotateZ: isHovered ? angle * 0.4 : angle,
                            scale: isHovered ? 1.14 : 1,
                            opacity: 1,
                            zIndex: isHovered ? 40 : 10 + i
                          }
                  }
                  transition={
                    isAscending
                      ? { duration: 0.55, ease: EASE_IN_EXPO }
                      : isChosen && phase === "CRACKING"
                        ? { duration: 0.45 }
                        : { type: "spring", stiffness: 280, damping: 22 }
                  }
                  onMouseEnter={function () {
                    if (phase === "SPREAD" && trinaPickingIdx === null && sinoPickingIdx === null && !isMobile) {
                      setHoveredSpreadIdx(i);
                      snd && snd.playHarpNote && snd.playHarpNote(i);
                    }
                  }}
                  onMouseLeave={function () { if (phase === "SPREAD") setHoveredSpreadIdx(null); }}
                  onClick={function (e) { onSelectCard && onSelectCard(card, i, e); }}
                  style={{ willChange: "transform" }}
                  className="absolute w-[84px] h-[146px] sm:w-[132px] sm:h-[230px] lg:w-[166px] lg:h-[290px] xl:w-[188px] xl:h-[328px] cursor-pointer"
                >
                  {CardBackOrnament && <CardBackOrnament isCracking={isChosen && phase === "CRACKING"} quality={quality} fastMotion={false} isMobile={isMobile} />}
                </motion.div>
              );
            })}
          </div>
        )}
        </main>
      </div>

      {/* Pie discreto con Guías Editoriales en PC (IDLE) */}
      {isIdle && (
        <footer style={UI_FONT} className="hidden lg:flex flex-shrink-0 w-full max-w-[1720px] mx-auto items-center justify-center gap-4 px-8 pt-2 pb-1 text-xs uppercase tracking-[0.1em] text-amber-200/85 z-30">
          <a href="tarot-del-amor.html" className="hover:text-rose-300 transition-colors">Guía Tarot del Amor</a>
          <span className="text-amber-500/35">•</span>
          <a href="tirada-en-cruz.html" className="hover:text-sky-300 transition-colors">Guía Tirada en Cruz</a>
          <span className="text-amber-500/35">•</span>
          <a href="cruz-celta.html" className="hover:text-amber-300 transition-colors">Guía Cruz Celta</a>
          <span className="text-amber-500/35">•</span>
          <a href="tarot-si-o-no.html" className="hover:text-emerald-300 transition-colors">Guía Sí o No</a>
                <span className="text-amber-500/35">•</span>
                <a href="combinaciones.html" className="hover:text-purple-300 transition-colors font-semibold">Combinaciones (231)</a>
          <span className="text-amber-500/35">•</span>
          <a href="sobre-nosotros.html" className="hover:text-amber-300 transition-colors">Sobre Nosotros</a>
          <span className="text-amber-500/35">•</span>
          <a href="privacidad.html" className="hover:text-amber-300 transition-colors">Privacidad</a>
        </footer>
      )}
    </div>
  );
});

window.VeloEscenarioAltar = {
  AltarStageView: AltarStageView
};
`;

(function compileEscenarioAltar() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + ESCENARIO_ALTAR_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Módulo escenario_altar.js v11 (Altar Panorámico PC + Tarot del Amor) activo.", "color: #fb7185; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de escenario_altar.js");
  }
})();
