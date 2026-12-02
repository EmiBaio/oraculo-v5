// ============================================================================
// ARCHIVO: motor_tirada.js (v24 • Arquitectura Modular Liviana)
// Orquestador Principal del Oráculo del Velo Astral (6 Modalidades)
// - Delega efectos en particulas.js (window.VeloFX)
// - Delega Diorama 2.5D y Diálogo en diorama_carta.js (window.VeloDiorama)
// - Delega lectura clásica en vista_carta_unica.js (window.VeloVistaCartaUnica)
// - Delega escenario del Altar en escenario_altar.js (window.VeloEscenarioAltar)
// - Coordina: Arcano Único, Tres Lunas, Sí o No, Tirada en Cruz (5),
//   Tarot del Amor (6) y Cruz Celta (10) + Diario del Grimorio
// Compatible 100% con protocolo local file:/// (Babel aislado, 0 backslashes)
// ============================================================================

const MOTOR_TIRADA_SOURCE = `
const { useState, useEffect, useRef, useMemo, useCallback } = React;
const Motion = window.Motion || {};
const { AnimatePresence, useMotionValue } = Motion;

const sound = window.sound;

function copyTextSafe(text) {
  if (!text) return Promise.resolve(false);
  if (typeof window.copyTextSafe === "function") return window.copyTextSafe(text);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return false; });
  }
  return Promise.resolve(false);
}

function ensureGrimorioLoaded() {
  if (typeof window !== "undefined" && typeof window.__veloEnsureGrimorio === "function") {
    return window.__veloEnsureGrimorio();
  }
  return Promise.resolve(true);
}

function resolvePolymorphicCard(card, isReversed, recordDraw) {
  if (!card) return null;
  const rev = Boolean(isReversed);
  const shouldRecord = recordDraw !== false;

  if (window.TAROT_DB && typeof window.TAROT_DB.resolveCardForDraw === "function") {
    const resolved = window.TAROT_DB.resolveCardForDraw(card, rev, shouldRecord);
    if (resolved) return resolved;
  }
  if (rev && window.LunarOracleEngine && typeof window.LunarOracleEngine.resolveShadowCard === "function") {
    const lun = window.LunarOracleEngine.resolveShadowCard(card.id, shouldRecord);
    if (lun) return Object.assign({}, card, lun, { isReversed: true });
  }
  if (!rev && window.SolarOracleEngine && typeof window.SolarOracleEngine.resolveLivingCard === "function") {
    const sol = window.SolarOracleEngine.resolveLivingCard(card.id, shouldRecord);
    if (sol) return Object.assign({}, card, sol, { isReversed: false });
  }
  if (rev && typeof REVERSED_DATA !== "undefined" && REVERSED_DATA[card.id]) {
    return Object.assign({}, card, REVERSED_DATA[card.id], { isReversed: true });
  }
  return Object.assign({}, card, { isReversed: rev });
}

function TarotSpreadApp() {
  const FX = window.VeloFX || {};
  const T = FX.T || { CHARGE: 1220, DIP: 110, SETTLE: 1600 };
  const ParticleCanvas = FX.ParticleCanvas;
  const RevealStage = FX.RevealStage;
  const runRevealSequence = FX.runRevealSequence || function (cb) { cb && cb.onReveal && cb.onReveal(); return function () {}; };
  const useTraumaHook = FX.useTrauma || function () { return { addTrauma: function () {}, rumble: function () {}, stopRumble: function () {} }; };

  const worldRef = useRef(null);
  const cardRef = useRef(null);
  const particles = useRef(null);
  const cancelRef = useRef(null);
  const timersRef = useRef([]);
  const selectionLockRef = useRef(false);
  const shuffleMetaRef = useRef(null);

  const { addTrauma, rumble, stopRumble } = useTraumaHook(worldRef);

  const [shuffleBoostMs, setShuffleBoostMs] = useState(0);
  const [phase, setPhase] = useState("IDLE");
  const [burst, setBurst] = useState(0);
  const [origin, setOrigin] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [spreadMode, setSpreadMode] = useState("single");

  // --- Estado: Tres Lunas (3) ---
  const [trinaAct, setTrinaAct] = useState(0);
  const [trinaCards, setTrinaCards] = useState([]);
  const [trinaPickingIdx, setTrinaPickingIdx] = useState(null);

  // --- Estado: Balanza Sí o No (1 o 3) ---
  const [sinoSetupOpen, setSinoSetupOpen] = useState(false);
  const [sinoSubMode, setSinoSubMode] = useState("single");
  const [sinoDomain, setSinoDomain] = useState("general");
  const [sinoQuestion, setSinoQuestion] = useState("");
  const [sinoAct, setSinoAct] = useState(0);
  const [sinoCards, setSinoCards] = useState([]);
  const [sinoPickingIdx, setSinoPickingIdx] = useState(null);
  const [sinoResult, setSinoResult] = useState(null);

  // --- Estado: Cruz Celta (10) ---
  const [celtaSetupOpen, setCeltaSetupOpen] = useState(false);
  const [celtaDomain, setCeltaDomain] = useState("general");
  const [celtaQuestion, setCeltaQuestion] = useState("");
  const [celtaCards, setCeltaCards] = useState([]);
  const [celtaRevealedMask, setCeltaRevealedMask] = useState([]);
  const [celtaSynthesis, setCeltaSynthesis] = useState(null);
  const [celtaJumpId, setCeltaJumpId] = useState(null);

  // --- Estado: Tirada en Cruz (5) ---
  const [cruzSetupOpen, setCruzSetupOpen] = useState(false);
  const [cruzMethod, setCruzMethod] = useState("drawn");
  const [cruzDomain, setCruzDomain] = useState("general");
  const [cruzQuestion, setCruzQuestion] = useState("");
  const [cruzCards, setCruzCards] = useState([]);
  const [cruzRevealedMask, setCruzRevealedMask] = useState([]);
  const [cruzSynthesis, setCruzSynthesis] = useState(null);
  const [cruzJumpId, setCruzJumpId] = useState(null);

  // --- Estado: Tarot del Amor (6 • El Espejo de los Dos Corazones) ---
  const [amorSetupOpen, setAmorSetupOpen] = useState(false);
  const [amorSituation, setAmorSituation] = useState("interes");
  const [amorOtherName, setAmorOtherName] = useState("");
  const [amorQuestion, setAmorQuestion] = useState("");
  const [amorCards, setAmorCards] = useState([]);
  const [amorRevealedMask, setAmorRevealedMask] = useState([]);
  const [amorSynthesis, setAmorSynthesis] = useState(null);
  const [amorJumpId, setAmorJumpId] = useState(null);

  // --- Mazo, Carta Única y Grimorio ---
  const [deckMode, setDeckMode] = useState("majors");
  const [grimorioRev, setGrimorioRev] = useState(0);

  useEffect(function () {
    const onReady = function () { setGrimorioRev(function (v) { return v + 1; }); };
    window.addEventListener("velo-grimorio-ready", onReady);
    return function () { window.removeEventListener("velo-grimorio-ready", onReady); };
  }, []);

  const MAJORS_POOL = useMemo(function () {
    if (window.TAROT_DB && window.TAROT_DB.getMajorArcana) {
      const maj = window.TAROT_DB.getMajorArcana();
      if (maj && maj.length > 0) return maj;
    }
    return typeof MAJOR_ARCANA !== "undefined" ? MAJOR_ARCANA : (window.MAJOR_ARCANA || []);
  }, [grimorioRev]);

  const CARTAS_DISPONIBLES = useMemo(function () {
    if (deckMode === "all" && window.TAROT_DB && window.TAROT_DB.getAllCards) {
      const all = window.TAROT_DB.getAllCards();
      if (all && all.length > 22) return all;
    }
    return MAJORS_POOL;
  }, [deckMode, MAJORS_POOL, grimorioRev]);

  const handleSelectDeckMode = useCallback(function (nextMode) {
    const target = nextMode === "all" ? "all" : "majors";
    if (target === deckMode) return;
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(target === "all" ? 4 : 2);
    setDeckMode(target);
    if (target === "all") {
      ensureGrimorioLoaded().then(function () { setGrimorioRev(function (v) { return v + 1; }); });
    }
  }, [deckMode]);

  const [deck, setDeck] = useState(function () { return CARTAS_DISPONIBLES.slice(0, 7); });
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [revealedCard, setRevealedCard] = useState(null);
  const [activeNode, setActiveNode] = useState(null);
  const [activeTab, setActiveTab] = useState("oracle");
  const [actSealed, setActSealed] = useState(false);
  const [grimoireStats, setGrimoireStats] = useState(function () {
    return (window.TAROT_DB && window.TAROT_DB.getGrimoireStats) ? window.TAROT_DB.getGrimoireStats() : null;
  });
  const [grimoireOpen, setGrimoireOpen] = useState(false);
  const [grimoireTab, setGrimoireTab] = useState("codice");
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [physicalModalOpen, setPhysicalModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(function () {
    return (window.VeloPerfilConsultante && window.VeloPerfilConsultante.getProfile) ? window.VeloPerfilConsultante.getProfile() : null;
  });
  const [readingsCount, setReadingsCount] = useState(function () {
    return (window.GrimorioPersonal && window.GrimorioPersonal.getReadings) ? window.GrimorioPersonal.getReadings().length : 0;
  });
  const [dailyState, setDailyState] = useState(function () {
    return (window.GrimorioPersonal && window.GrimorioPersonal.getDailyState) ? window.GrimorioPersonal.getDailyState() : null;
  });
  const [pendingCheckInsCount, setPendingCheckInsCount] = useState(function () {
    return (window.GrimorioPersonal && window.GrimorioPersonal.getPendingCheckInsCount) ? window.GrimorioPersonal.getPendingCheckInsCount() : 0;
  });

  const [hoveredSpreadIdx, setHoveredSpreadIdx] = useState(null);
  const [oracleReaction, setOracleReaction] = useState(0);
  const [viewportW, setViewportW] = useState(function () { return typeof window !== "undefined" ? window.innerWidth : 1280; });
  const [viewportH, setViewportH] = useState(function () { return typeof window !== "undefined" ? window.innerHeight : 800; });
  const [quality, setQuality] = useState("HIGH");

  const clearManagedTimers = useCallback(function () {
    timersRef.current.forEach(function (id) { clearTimeout(id); });
    timersRef.current = [];
  }, []);

  const refreshGrimoireUi = useCallback(function () {
    if (window.TAROT_DB && window.TAROT_DB.getGrimoireStats) {
      setGrimoireStats(window.TAROT_DB.getGrimoireStats());
    }
    if (window.GrimorioPersonal) {
      if (window.GrimorioPersonal.getReadings) setReadingsCount(window.GrimorioPersonal.getReadings().length);
      if (window.GrimorioPersonal.getDailyState) setDailyState(window.GrimorioPersonal.getDailyState());
      if (window.GrimorioPersonal.getPendingCheckInsCount) setPendingCheckInsCount(window.GrimorioPersonal.getPendingCheckInsCount());
    }
    if (window.VeloPerfilConsultante && window.VeloPerfilConsultante.getProfile) {
      setUserProfile(window.VeloPerfilConsultante.getProfile());
    }
  }, []);

  const openGrimoire = useCallback(function (tab) {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(3);
    ensureGrimorioLoaded().then(function () {
      refreshGrimoireUi();
      setGrimoireTab(tab || "codice");
      setGrimoireOpen(true);
    });
  }, [refreshGrimoireUi]);

  // --- Ritual Rápido: La Carta del Día (1 vez por fecha + Racha Lunar) ---
  const handleOpenDailyCard = useCallback(function () {
    sound && sound.init && sound.init();
    ensureGrimorioLoaded().then(function () {
      clearManagedTimers();
      cancelRef.current && cancelRef.current();
      stopRumble();
      particles.current && particles.current.stopCharge();
      shuffleMetaRef.current = null;
      setShuffleBoostMs(0);
      selectionLockRef.current = false;

      const gp = window.GrimorioPersonal;
      const curDaily = (gp && typeof gp.getDailyState === "function") ? gp.getDailyState() : null;
      const allPool = (window.TAROT_DB && window.TAROT_DB.getAllCards && window.TAROT_DB.getAllCards()) || CARTAS_DISPONIBLES;
      const activePool = deckMode === "all" && allPool.length > 22 ? allPool : (MAJORS_POOL.length > 0 ? MAJORS_POOL : allPool);

      let livingCard = null;
      if (curDaily && curDaily.drawnToday && curDaily.todayCard) {
        const snap = curDaily.todayCard;
        const foundBase = allPool.find(function (c) { return String(c.id) === String(snap.id); }) || activePool[0];
        livingCard = resolvePolymorphicCard(foundBase, Boolean(snap.isReversed), false);
        sound && sound.playHarpNote && sound.playHarpNote(4);
      } else {
        const picked = activePool[Math.floor(Math.random() * activePool.length)] || allPool[0];
        const isRev = Math.random() < 0.36;
        livingCard = resolvePolymorphicCard(picked, isRev, true);
        if (gp && typeof gp.claimDailyCard === "function" && livingCard) {
          setDailyState(gp.claimDailyCard(livingCard));
        }
        sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
        sound && sound.playHarpNote && sound.playHarpNote(5);
        particles.current && particles.current.burst();
      }

      if (!livingCard) return;
      setSpreadMode("single");
      setRevealedCard(livingCard);
      setActiveNode((livingCard.nodes && livingCard.nodes[0]) || null);
      setActiveTab("oracle");
      setActSealed((window.TAROT_DB && window.TAROT_DB.isPsychomagicActSealed) ? window.TAROT_DB.isPsychomagicActSealed(livingCard.id, livingCard.isReversed) : false);
      setGrimoireOpen(false);
      refreshGrimoireUi();
      setOracleReaction(function (c) { return c + 1; });
      setPhase("REVEAL");
    });
  }, [CARTAS_DISPONIBLES, MAJORS_POOL, deckMode, clearManagedTimers, stopRumble, refreshGrimoireUi]);

  // Detección de hardware y deep-links por URL (?modo=sino|cruz-celta|cruz|amor)
  useEffect(function () {
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const isMobileDevice = window.innerWidth < 768;
    const detected = (memory <= 4 || cores <= 4) ? "LOW" : (isMobileDevice || memory <= 6) ? "MEDIUM" : "ULTRA";
    setQuality(detected);

    try {
      const params = new URLSearchParams(window.location.search);
      const modo = params.get("modo");
      if (modo === "sino") {
        if (params.get("tipo") === "3" || params.get("tipo") === "trina") setSinoSubMode("triad");
        ensureGrimorioLoaded().then(function () {
          setGrimorioRev(function (v) { return v + 1; });
          if (window.SiNoSpreadEngine) setSinoSetupOpen(true);
        });
      } else if (modo === "cruz-celta" || modo === "celta") {
        ensureGrimorioLoaded().then(function () {
          setGrimorioRev(function (v) { return v + 1; });
          if (window.CruzCeltaSpreadEngine) setCeltaSetupOpen(true);
        });
      } else if (modo === "cruz" || modo === "tirada-en-cruz") {
        ensureGrimorioLoaded().then(function () {
          setGrimorioRev(function (v) { return v + 1; });
          if (window.CruzSimpleSpreadEngine) setCruzSetupOpen(true);
        });
      } else if (modo === "amor" || modo === "tarot-del-amor") {
        const sitParam = params.get("situacion");
        if (sitParam && ["interes", "pareja", "ex", "soltero", "complejo"].indexOf(sitParam) !== -1) {
          setAmorSituation(sitParam);
        }
        ensureGrimorioLoaded().then(function () {
          setGrimorioRev(function (v) { return v + 1; });
          if (window.TarotAmorSpreadEngine) setAmorSetupOpen(true);
        });
      } else if (modo === "mazo-fisico" || modo === "fisico") {
        ensureGrimorioLoaded().then(function () {
          setGrimorioRev(function (v) { return v + 1; });
          if (window.VeloMazoFisico) setPhysicalModalOpen(true);
        });
      } else if (modo === "perfil" || modo === "arcano-natal") {
        setProfileModalOpen(true);
      }
    } catch (e) {}
  }, []);

  const shuffleCards = useMemo(function () {
    const count = quality === "LOW" || quality === "MEDIUM" ? 10 : 14;
    return CARTAS_DISPONIBLES.slice(0, count);
  }, [CARTAS_DISPONIBLES, quality]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  useEffect(function () {
    let resizeRaf = 0;
    const updatePointer = function (clientX, clientY) {
      mouseX.set(Math.max(-1, Math.min(1, (clientX / window.innerWidth) * 2 - 1)));
      mouseY.set(Math.max(-1, Math.min(1, (clientY / window.innerHeight) * 2 - 1)));
    };
    const onMove = function (e) { updatePointer(e.clientX, e.clientY); };
    const onTouch = function (e) { if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY); };
    const onResize = function () {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        setViewportW(window.innerWidth);
        setViewportH(window.innerHeight);
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return function () {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("resize", onResize);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      cancelRef.current && cancelRef.current();
      clearManagedTimers();
    };
  }, [mouseX, mouseY, clearManagedTimers]);

  // --- Aceleración táctil/teclado de barajadas ---
  const handleAccelerateShuffle = useCallback(function () {
    const meta = shuffleMetaRef.current;
    if (!meta || meta.boosted || phase !== "SHUFFLING" || spreadMode === "sino") return;
    const elapsed = performance.now() - meta.startedAt;
    if (elapsed < 220) return;
    const remaining = meta.totalMs - elapsed;
    if (remaining <= 320) return;

    meta.boosted = true;
    const fastRemaining = Math.max(360, Math.min(920, Math.round(remaining * 0.42)));
    clearManagedTimers();
    setShuffleBoostMs(fastRemaining);
    setOracleReaction(function (c) { return c + 1; });

    sound && sound.init && sound.init();
    sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1.12);
    if (fastRemaining >= 500) {
      timersRef.current.push(setTimeout(function () { sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.96); }, Math.round(fastRemaining * 0.35)));
      timersRef.current.push(setTimeout(function () { sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1.08); }, Math.round(fastRemaining * 0.68)));
    } else {
      timersRef.current.push(setTimeout(function () { sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1.04); }, Math.round(fastRemaining * 0.45)));
    }
    timersRef.current.push(setTimeout(function () {
      if (typeof meta.finishFn === "function") meta.finishFn();
    }, fastRemaining));
  }, [phase, spreadMode, clearManagedTimers]);

  useEffect(function () {
    if (phase !== "SHUFFLING" || spreadMode === "sino" || grimoireOpen || sinoSetupOpen || celtaSetupOpen || cruzSetupOpen || amorSetupOpen) {
      return undefined;
    }
    const onPointerDown = function (e) {
      if (e.target && typeof e.target.closest === "function" && e.target.closest("header, button, a, input, textarea, select")) return;
      handleAccelerateShuffle();
    };
    const onKeyDown = function (e) {
      if (!e.repeat && (e.key === " " || e.key === "Enter")) handleAccelerateShuffle();
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return function () {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [phase, spreadMode, grimoireOpen, sinoSetupOpen, celtaSetupOpen, cruzSetupOpen, amorSetupOpen, handleAccelerateShuffle]);

  // --- Helper interno para secuencia de fractura 3D ---
  const triggerCrackingSequence = useCallback(function (traumaAmt) {
    cancelRef.current && cancelRef.current();
    const isMobileNow = window.innerWidth < 768;
    cancelRef.current = runRevealSequence({
      onCharge: function () {
        sound && sound.playCrackTensionRiser && sound.playCrackTensionRiser();
        particles.current && particles.current.startCharge(T.CHARGE);
        if (!isMobileNow) rumble(T.CHARGE);
      },
      onDetonate: function () {
        const r = cardRef.current ? cardRef.current.getBoundingClientRect() : null;
        if (r) setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        stopRumble();
        particles.current && particles.current.stopCharge();
        sound && sound.playLegendaryRevealImpact && sound.playLegendaryRevealImpact();
        particles.current && particles.current.burst();
        if (!isMobileNow) addTrauma(traumaAmt || 0.92);
        setBurst(function (c) { return c + 1; });
      },
      onReveal: function () {
        setPhase("REVEAL");
      }
    });
  }, [runRevealSequence, T.CHARGE, rumble, stopRumble, addTrauma]);

  // =========================================================================
  // 1. TIRADA CLÁSICA (1 CARTA)
  // =========================================================================
  const handleStartShuffle = useCallback(function () {
    ensureGrimorioLoaded();
    clearManagedTimers();
    cancelRef.current && cancelRef.current();
    stopRumble();
    particles.current && particles.current.stopCharge();
    selectionLockRef.current = false;
    shuffleMetaRef.current = null;
    setShuffleBoostMs(0);

    setSpreadMode("single");
    setTrinaAct(0); setTrinaCards([]); setTrinaPickingIdx(null);
    setSinoAct(0); setSinoCards([]); setSinoPickingIdx(null); setSinoResult(null); setSinoSetupOpen(false);
    setCeltaSetupOpen(false); setCeltaCards([]); setCeltaRevealedMask([]); setCeltaSynthesis(null); setCeltaJumpId(null);
    setCruzSetupOpen(false); setCruzCards([]); setCruzRevealedMask([]); setCruzSynthesis(null); setCruzJumpId(null);
    setAmorSetupOpen(false); setAmorCards([]); setAmorRevealedMask([]); setAmorSynthesis(null); setAmorJumpId(null);
    setSelectedIdx(null);

    sound && sound.init && sound.init();
    sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1);
    setPhase("SHUFFLING");
    [180, 380, 590, 820, 1060, 1320, 1580, 1860, 2150].forEach(function (ms, i) {
      timersRef.current.push(setTimeout(function () {
        sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.8 + (i % 5) * 0.08);
      }, ms));
    });

    const finishSingleShuffle = function () {
      shuffleMetaRef.current = null;
      setShuffleBoostMs(0);
      const livePool = (deckMode === "all" && window.TAROT_DB && window.TAROT_DB.getAllCards)
        ? window.TAROT_DB.getAllCards()
        : CARTAS_DISPONIBLES;
      const sourcePool = (livePool && livePool.length >= 7) ? livePool : CARTAS_DISPONIBLES;
      setDeck(
        sourcePool.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 7).map(function (card) {
          return Object.assign({}, card, { isReversed: Math.random() < 0.5 });
        })
      );
      selectionLockRef.current = false;
      sound && sound.playHarpNote && sound.playHarpNote(3);
      setPhase("SPREAD");
    };
    shuffleMetaRef.current = { startedAt: performance.now(), totalMs: 2550, boosted: false, finishFn: finishSingleShuffle };
    timersRef.current.push(setTimeout(finishSingleShuffle, 2550));
  }, [CARTAS_DISPONIBLES, deckMode, clearManagedTimers, stopRumble]);

  // =========================================================================
  // 2. EL HILO DE LAS TRES LUNAS (3 CARTAS)
  // =========================================================================
  const runTrinaShuffleAct = useCallback(function (actIndex, alreadyPicked) {
    clearManagedTimers();
    selectionLockRef.current = false;
    shuffleMetaRef.current = null;
    setShuffleBoostMs(0);
    setTrinaAct(actIndex);
    setHoveredSpreadIdx(null);
    setTrinaPickingIdx(null);
    setPhase("SHUFFLING");

    if (window.TrinaSpreadEngine && window.TrinaSpreadEngine.playTrinaShuffleAudio) {
      const audioTimers = window.TrinaSpreadEngine.playTrinaShuffleAudio(actIndex) || [];
      timersRef.current.push.apply(timersRef.current, audioTimers);
    } else {
      sound && sound.init && sound.init();
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1);
    }

    const usedIds = new Set((alreadyPicked || []).map(function (c) { return String(c.id); }));
    const finishTrinaShuffle = function () {
      shuffleMetaRef.current = null;
      setShuffleBoostMs(0);
      const livePool = (deckMode === "all" && window.TAROT_DB && window.TAROT_DB.getAllCards)
        ? window.TAROT_DB.getAllCards()
        : CARTAS_DISPONIBLES;
      const activePool = (livePool && livePool.length >= 7) ? livePool : CARTAS_DISPONIBLES;
      const remaining = activePool.filter(function (c) { return !usedIds.has(String(c.id)); });
      const fanSource = remaining.length >= 7 ? remaining : activePool;
      setDeck(
        fanSource.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 7).map(function (card) {
          return Object.assign({}, card, { isReversed: Math.random() < 0.5 });
        })
      );
      selectionLockRef.current = false;
      sound && sound.playHarpNote && sound.playHarpNote(2 + actIndex * 2);
      setPhase("SPREAD");
    };
    shuffleMetaRef.current = { startedAt: performance.now(), totalMs: 2550, boosted: false, finishFn: finishTrinaShuffle };
    timersRef.current.push(setTimeout(finishTrinaShuffle, 2550));
  }, [CARTAS_DISPONIBLES, deckMode, clearManagedTimers]);

  const handleStartTrina = useCallback(function () {
    ensureGrimorioLoaded();
    clearManagedTimers();
    cancelRef.current && cancelRef.current();
    stopRumble();
    particles.current && particles.current.stopCharge();
    selectionLockRef.current = false;

    setSpreadMode("trina");
    setTrinaCards([]); setTrinaPickingIdx(null);
    setSelectedIdx(null); setRevealedCard(null);
    setSinoResult(null); setSinoSetupOpen(false);
    setBurst(0);
    runTrinaShuffleAct(0, []);
  }, [clearManagedTimers, runTrinaShuffleAct, stopRumble]);

  // =========================================================================
  // 3. LA BALANZA SÍ O NO (1 O 3 CARTAS)
  // =========================================================================
  const openSiNoSetup = useCallback(function () {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(3);
    ensureGrimorioLoaded().then(function () { setSinoSetupOpen(true); });
  }, []);

  const runSiNoShuffleAct = useCallback(function (subModeArg, actIndex, alreadyPicked) {
    clearManagedTimers();
    selectionLockRef.current = false;
    setSinoAct(actIndex);
    setHoveredSpreadIdx(null);
    setSinoPickingIdx(null);
    setPhase("SHUFFLING");

    if (window.SiNoSpreadEngine && window.SiNoSpreadEngine.playSiNoShuffleAudio) {
      const audioTimers = window.SiNoSpreadEngine.playSiNoShuffleAudio(subModeArg, actIndex) || [];
      timersRef.current.push.apply(timersRef.current, audioTimers);
    } else {
      sound && sound.init && sound.init();
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.95);
    }

    const usedIds = new Set((alreadyPicked || []).map(function (c) { return String(c.id); }));
    const durMs = subModeArg === "triad" ? 1180 : 1220;
    timersRef.current.push(setTimeout(function () {
      const basePool = MAJORS_POOL.length > 0 ? MAJORS_POOL : CARTAS_DISPONIBLES;
      const remaining = basePool.filter(function (c) { return !usedIds.has(String(c.id)); });
      const fanSource = remaining.length >= 7 ? remaining : basePool;
      setDeck(
        fanSource.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 7).map(function (card) {
          return Object.assign({}, card, { isReversed: Math.random() < 0.5 });
        })
      );
      selectionLockRef.current = false;
      sound && sound.playHarpNote && sound.playHarpNote(3 + actIndex);
      setPhase("SPREAD");
    }, durMs));
  }, [MAJORS_POOL, CARTAS_DISPONIBLES, clearManagedTimers]);

  const handleStartSiNo = useCallback(function ({ subMode, domain, question }) {
    ensureGrimorioLoaded();
    clearManagedTimers();
    cancelRef.current && cancelRef.current();
    stopRumble();
    particles.current && particles.current.stopCharge();
    selectionLockRef.current = false;

    const chosenSub = subMode === "triad" ? "triad" : "single";
    shuffleMetaRef.current = null;
    setShuffleBoostMs(0);
    setSinoSetupOpen(false);
    setSpreadMode("sino");
    setSinoSubMode(chosenSub);
    setSinoDomain(domain || "general");
    setSinoQuestion(String(question || "").trim());
    setSinoCards([]); setSinoPickingIdx(null); setSinoResult(null);
    setSelectedIdx(null); setRevealedCard(null); setBurst(0);
    runSiNoShuffleAct(chosenSub, 0, []);
  }, [clearManagedTimers, runSiNoShuffleAct, stopRumble]);

  // =========================================================================
  // 4. LA CRUZ CELTA (10 CARTAS)
  // =========================================================================
  const openCruzCeltaSetup = useCallback(function () {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(4);
    ensureGrimorioLoaded().then(function () {
      setGrimorioRev(function (v) { return v + 1; });
      setCeltaSetupOpen(true);
    });
  }, []);

  const handleStartCruzCelta = useCallback(function ({ deckMode: chosenDeck, domain, question }) {
    ensureGrimorioLoaded().then(function () {
      clearManagedTimers();
      cancelRef.current && cancelRef.current();
      stopRumble();
      particles.current && particles.current.stopCharge();
      selectionLockRef.current = false;
      shuffleMetaRef.current = null;
      setShuffleBoostMs(0);

      const useFull = chosenDeck === "all";
      if (useFull && deckMode !== "all") setDeckMode("all");
      if (!useFull && deckMode !== "majors") setDeckMode("majors");

      setCeltaSetupOpen(false); setSinoSetupOpen(false); setCruzSetupOpen(false); setAmorSetupOpen(false);
      setSpreadMode("cruz_celta");
      setCeltaDomain(domain || "general");
      setCeltaQuestion(String(question || "").trim());
      setCeltaCards([]);
      setCeltaRevealedMask([false, false, false, false, false, false, false, false, false, false]);
      setCeltaSynthesis(null); setCeltaJumpId(null);
      setSelectedIdx(null); setRevealedCard(null); setBurst(0);
      setPhase("SHUFFLING");

      if (window.CruzCeltaSpreadEngine && window.CruzCeltaSpreadEngine.playCruzCeltaShuffleAudio) {
        const audioTimers = window.CruzCeltaSpreadEngine.playCruzCeltaShuffleAudio() || [];
        timersRef.current.push.apply(timersRef.current, audioTimers);
      } else {
        sound && sound.init && sound.init();
        sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1);
      }

      const finishCeltaShuffle = function () {
        shuffleMetaRef.current = null;
        setShuffleBoostMs(0);
        const livePool = (useFull && window.TAROT_DB && window.TAROT_DB.getAllCards)
          ? window.TAROT_DB.getAllCards()
          : (MAJORS_POOL.length >= 10 ? MAJORS_POOL : CARTAS_DISPONIBLES);
        const sourcePool = (livePool && livePool.length >= 10) ? livePool : CARTAS_DISPONIBLES;
        const picked10 = sourcePool.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 10).map(function (card) {
          return resolvePolymorphicCard(card, Math.random() < 0.38, true);
        });
        setCeltaCards(picked10);
        setCeltaRevealedMask([false, false, false, false, false, false, false, false, false, false]);
        refreshGrimoireUi();
        sound && sound.playHarpNote && sound.playHarpNote(5);
        setPhase("CELTA_BOARD");
      };
      shuffleMetaRef.current = { startedAt: performance.now(), totalMs: 2550, boosted: false, finishFn: finishCeltaShuffle };
      timersRef.current.push(setTimeout(finishCeltaShuffle, 2550));
    });
  }, [MAJORS_POOL, CARTAS_DISPONIBLES, deckMode, clearManagedTimers, stopRumble, refreshGrimoireUi]);

  const handleFlipCeltaCard = useCallback(function (idx, e) {
    setCeltaRevealedMask(function (prev) {
      if (!prev || prev[idx]) return prev;
      const next = prev.map(function (v, i) { return i === idx ? true : v; });
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.95 + (idx % 4) * 0.05);
      sound && sound.playHarpNote && sound.playHarpNote(idx % 7);
      if (e && e.currentTarget) {
        const r = e.currentTarget.getBoundingClientRect();
        particles.current && particles.current.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: 80, h: 110 });
      }
      setOracleReaction(function (c) { return c + 1; });
      return next;
    });
  }, []);

  const handleRevealAllCelta = useCallback(function () {
    clearManagedTimers();
    const unrevealed = [];
    for (let i = 0; i < 10; i++) {
      if (!celtaRevealedMask[i]) unrevealed.push(i);
    }
    unrevealed.forEach(function (slotIdx, step) {
      timersRef.current.push(setTimeout(function () {
        setCeltaRevealedMask(function (prev) { return prev.map(function (v, i) { return i === slotIdx ? true : v; }); });
        if (step % 2 === 0 || step === unrevealed.length - 1) sound && sound.playHarpNote && sound.playHarpNote(slotIdx % 7);
      }, step * 85));
    });
  }, [celtaRevealedMask, clearManagedTimers]);

  const handleOpenCeltaChronicle = useCallback(function (jumpTargetId) {
    if (!celtaCards || celtaCards.length < 10) return;
    let synth = celtaSynthesis;
    if (!synth && window.CruzCeltaOracleEngine && window.CruzCeltaOracleEngine.buildCelticSynthesis) {
      synth = window.CruzCeltaOracleEngine.buildCelticSynthesis(celtaCards, { domain: celtaDomain, question: celtaQuestion, record: true });
      setCeltaSynthesis(synth);
      refreshGrimoireUi();
    }
    setCeltaJumpId(jumpTargetId || null);
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    setPhase("REVEAL");
  }, [celtaCards, celtaSynthesis, celtaDomain, celtaQuestion, refreshGrimoireUi]);

  const handleToggleCeltaCardPolarity = useCallback(function (slotIdx) {
    setCeltaCards(function (prev) {
      if (!prev || !prev[slotIdx]) return prev;
      const target = prev[slotIdx];
      const nextRev = !target.isReversed;
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(nextRev ? 0.85 : 1.15);
      sound && sound.playHarpNote && sound.playHarpNote(nextRev ? 1 : 5);
      const switched = resolvePolymorphicCard(target, nextRev, false);
      const updated = prev.map(function (c, idx) { return idx === slotIdx ? switched : c; });
      if (window.CruzCeltaOracleEngine && window.CruzCeltaOracleEngine.buildCelticSynthesis) {
        setCeltaSynthesis(window.CruzCeltaOracleEngine.buildCelticSynthesis(updated, { domain: celtaDomain, question: celtaQuestion, record: false }));
      }
      return updated;
    });
  }, [celtaDomain, celtaQuestion]);

  // =========================================================================
  // 5. LA TIRADA EN CRUZ (5 CARTAS)
  // =========================================================================
  const openCruzSimpleSetup = useCallback(function () {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(3);
    ensureGrimorioLoaded().then(function () {
      setGrimorioRev(function (v) { return v + 1; });
      setCruzSetupOpen(true);
    });
  }, []);

  const handleStartCruzSimple = useCallback(function ({ method, deckMode: chosenDeck, domain, question }) {
    ensureGrimorioLoaded().then(function () {
      clearManagedTimers();
      cancelRef.current && cancelRef.current();
      stopRumble();
      particles.current && particles.current.stopCharge();
      selectionLockRef.current = false;
      shuffleMetaRef.current = null;
      setShuffleBoostMs(0);

      const useFull = chosenDeck === "all";
      if (useFull && deckMode !== "all") setDeckMode("all");
      if (!useFull && deckMode !== "majors") setDeckMode("majors");
      const chosenMethod = method === "theosophical" ? "theosophical" : "drawn";

      setCruzSetupOpen(false); setCeltaSetupOpen(false); setSinoSetupOpen(false); setAmorSetupOpen(false);
      setSpreadMode("cruz_simple");
      setCruzMethod(chosenMethod);
      setCruzDomain(domain || "general");
      setCruzQuestion(String(question || "").trim());
      setCruzCards([]); setCruzRevealedMask([false, false, false, false, false]);
      setCruzSynthesis(null); setCruzJumpId(null);
      setSelectedIdx(null); setRevealedCard(null); setBurst(0);
      setPhase("SHUFFLING");

      if (window.CruzSimpleSpreadEngine && window.CruzSimpleSpreadEngine.playCruzSimpleShuffleAudio) {
        const audioTimers = window.CruzSimpleSpreadEngine.playCruzSimpleShuffleAudio() || [];
        timersRef.current.push.apply(timersRef.current, audioTimers);
      } else {
        sound && sound.init && sound.init();
        sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1);
      }

      const finishCruzShuffle = function () {
        shuffleMetaRef.current = null;
        setShuffleBoostMs(0);
        const livePool = (useFull && window.TAROT_DB && window.TAROT_DB.getAllCards)
          ? window.TAROT_DB.getAllCards()
          : (MAJORS_POOL.length >= 5 ? MAJORS_POOL : CARTAS_DISPONIBLES);
        const sourcePool = (livePool && livePool.length >= 5) ? livePool : CARTAS_DISPONIBLES;
        const shuffled = sourcePool.slice().sort(function () { return Math.random() - 0.5; });

        let picked5 = [];
        if (chosenMethod === "theosophical" && window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.computeTheosophicalReduction) {
          const outer4 = shuffled.slice(0, 4).map(function (card) { return resolvePolymorphicCard(card, Math.random() < 0.38, true); });
          const red = window.CruzSimpleOracleEngine.computeTheosophicalReduction(outer4);
          const majorsLive = (window.TAROT_DB && window.TAROT_DB.getMajorArcana && window.TAROT_DB.getMajorArcana()) || MAJORS_POOL;
          const centerBase = majorsLive.find(function (c) { return Number(c.id) === Number(red.arcanaId); }) || shuffled[4];
          const revCountOuter = outer4.filter(function (c) { return c.isReversed; }).length;
          picked5 = outer4.concat([resolvePolymorphicCard(centerBase, revCountOuter >= 3, true)]);
        } else {
          picked5 = shuffled.slice(0, 5).map(function (card) { return resolvePolymorphicCard(card, Math.random() < 0.38, true); });
        }

        setCruzCards(picked5);
        setCruzRevealedMask([false, false, false, false, false]);
        refreshGrimoireUi();
        sound && sound.playHarpNote && sound.playHarpNote(4);
        setPhase("CRUZ_BOARD");
      };
      shuffleMetaRef.current = { startedAt: performance.now(), totalMs: 2450, boosted: false, finishFn: finishCruzShuffle };
      timersRef.current.push(setTimeout(finishCruzShuffle, 2450));
    });
  }, [MAJORS_POOL, CARTAS_DISPONIBLES, deckMode, clearManagedTimers, stopRumble, refreshGrimoireUi]);

  const handleFlipCruzCard = useCallback(function (idx, e) {
    setCruzRevealedMask(function (prev) {
      if (!prev || prev[idx]) return prev;
      const next = prev.map(function (v, i) { return i === idx ? true : v; });
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(idx === 4 ? 1.15 : 0.94 + idx * 0.05);
      if (idx === 4) {
        sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
        sound && sound.playHarpNote && sound.playHarpNote(6);
      } else {
        sound && sound.playHarpNote && sound.playHarpNote(idx + 1);
      }
      if (e && e.currentTarget) {
        const r = e.currentTarget.getBoundingClientRect();
        particles.current && particles.current.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: idx === 4 ? 140 : 85, h: idx === 4 ? 180 : 115 });
      }
      setOracleReaction(function (c) { return c + 1; });
      return next;
    });
  }, []);

  const handleRevealAllCruz = useCallback(function () {
    clearManagedTimers();
    const order = [0, 1, 2, 3, 4].filter(function (i) { return !cruzRevealedMask[i]; });
    order.forEach(function (slotIdx, step) {
      timersRef.current.push(setTimeout(function () {
        setCruzRevealedMask(function (prev) { return prev.map(function (v, i) { return i === slotIdx ? true : v; }); });
        if (slotIdx === 4) {
          sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
          sound && sound.playHarpNote && sound.playHarpNote(6);
        } else {
          sound && sound.playHarpNote && sound.playHarpNote(slotIdx + 1);
        }
      }, step * 110));
    });
  }, [cruzRevealedMask, clearManagedTimers]);

  const handleOpenCruzChronicle = useCallback(function (jumpTargetId) {
    if (!cruzCards || cruzCards.length < 5) return;
    let synth = cruzSynthesis;
    if (!synth && window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.buildCrossSynthesis) {
      synth = window.CruzSimpleOracleEngine.buildCrossSynthesis(cruzCards, { method: cruzMethod, domain: cruzDomain, question: cruzQuestion, record: true });
      setCruzSynthesis(synth);
      refreshGrimoireUi();
    }
    setCruzJumpId(jumpTargetId || null);
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    setPhase("REVEAL");
  }, [cruzCards, cruzSynthesis, cruzMethod, cruzDomain, cruzQuestion, refreshGrimoireUi]);

  const handleToggleCruzCardPolarity = useCallback(function (slotIdx) {
    setCruzCards(function (prev) {
      if (!prev || !prev[slotIdx]) return prev;
      const target = prev[slotIdx];
      const nextRev = !target.isReversed;
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(nextRev ? 0.85 : 1.15);
      sound && sound.playHarpNote && sound.playHarpNote(nextRev ? 1 : 5);
      const switched = resolvePolymorphicCard(target, nextRev, false);
      const updated = prev.map(function (c, idx) { return idx === slotIdx ? switched : c; });
      if (window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.buildCrossSynthesis) {
        setCruzSynthesis(window.CruzSimpleOracleEngine.buildCrossSynthesis(updated, { method: cruzMethod, domain: cruzDomain, question: cruzQuestion, record: false }));
      }
      return updated;
    });
  }, [cruzMethod, cruzDomain, cruzQuestion]);

  // =========================================================================
  // 6. TAROT DEL AMOR — EL ESPEJO DE LOS DOS CORAZONES (6 CARTAS)
  // =========================================================================
  const openTarotAmorSetup = useCallback(function () {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(4);
    ensureGrimorioLoaded().then(function () {
      setGrimorioRev(function (v) { return v + 1; });
      setAmorSetupOpen(true);
    });
  }, []);

  const handleStartTarotAmor = useCallback(function ({ situation, deckMode: chosenDeck, otherName, question }) {
    ensureGrimorioLoaded().then(function () {
      clearManagedTimers();
      cancelRef.current && cancelRef.current();
      stopRumble();
      particles.current && particles.current.stopCharge();
      selectionLockRef.current = false;
      shuffleMetaRef.current = null;
      setShuffleBoostMs(0);

      const useFull = chosenDeck === "all";
      if (useFull && deckMode !== "all") setDeckMode("all");
      if (!useFull && deckMode !== "majors") setDeckMode("majors");

      setAmorSetupOpen(false); setCruzSetupOpen(false); setCeltaSetupOpen(false); setSinoSetupOpen(false);
      setSpreadMode("tarot_amor");
      setAmorSituation(situation || "interes");
      setAmorOtherName(String(otherName || "").trim());
      setAmorQuestion(String(question || "").trim());
      setAmorCards([]);
      setAmorRevealedMask([false, false, false, false, false, false]);
      setAmorSynthesis(null); setAmorJumpId(null);
      setSelectedIdx(null); setRevealedCard(null); setBurst(0);
      setPhase("SHUFFLING");

      if (window.TarotAmorSpreadEngine && window.TarotAmorSpreadEngine.playTarotAmorShuffleAudio) {
        const audioTimers = window.TarotAmorSpreadEngine.playTarotAmorShuffleAudio() || [];
        timersRef.current.push.apply(timersRef.current, audioTimers);
      } else {
        sound && sound.init && sound.init();
        sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.95);
      }

      const finishAmorShuffle = function () {
        shuffleMetaRef.current = null;
        setShuffleBoostMs(0);
        const livePool = (useFull && window.TAROT_DB && window.TAROT_DB.getAllCards)
          ? window.TAROT_DB.getAllCards()
          : (MAJORS_POOL.length >= 6 ? MAJORS_POOL : CARTAS_DISPONIBLES);
        const sourcePool = (livePool && livePool.length >= 6) ? livePool : CARTAS_DISPONIBLES;
        const picked6 = sourcePool.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 6).map(function (card) {
          return resolvePolymorphicCard(card, Math.random() < 0.36, true);
        });
        setAmorCards(picked6);
        setAmorRevealedMask([false, false, false, false, false, false]);
        refreshGrimoireUi();
        sound && sound.playHarpNote && sound.playHarpNote(5);
        setPhase("AMOR_BOARD");
      };
      shuffleMetaRef.current = { startedAt: performance.now(), totalMs: 2450, boosted: false, finishFn: finishAmorShuffle };
      timersRef.current.push(setTimeout(finishAmorShuffle, 2450));
    });
  }, [MAJORS_POOL, CARTAS_DISPONIBLES, deckMode, clearManagedTimers, stopRumble, refreshGrimoireUi]);

  const handleFlipAmorCard = useCallback(function (idx, e) {
    setAmorRevealedMask(function (prev) {
      if (!prev || prev[idx]) return prev;
      const next = prev.map(function (v, i) { return i === idx ? true : v; });
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(idx === 5 ? 1.15 : 0.92 + idx * 0.04);
      if (idx === 5) {
        sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
        sound && sound.playHarpNote && sound.playHarpNote(6);
      } else {
        sound && sound.playHarpNote && sound.playHarpNote(idx + 1);
      }
      if (e && e.currentTarget) {
        const r = e.currentTarget.getBoundingClientRect();
        particles.current && particles.current.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: idx === 5 ? 140 : 85, h: idx === 5 ? 180 : 115 });
      }
      setOracleReaction(function (c) { return c + 1; });
      return next;
    });
  }, []);

  const handleRevealAllAmor = useCallback(function () {
    clearManagedTimers();
    const order = [0, 1, 2, 3, 4, 5].filter(function (i) { return !amorRevealedMask[i]; });
    order.forEach(function (slotIdx, step) {
      timersRef.current.push(setTimeout(function () {
        setAmorRevealedMask(function (prev) { return prev.map(function (v, i) { return i === slotIdx ? true : v; }); });
        if (slotIdx === 5) {
          sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
          sound && sound.playHarpNote && sound.playHarpNote(6);
        } else {
          sound && sound.playHarpNote && sound.playHarpNote(slotIdx + 1);
        }
      }, step * 105));
    });
  }, [amorRevealedMask, clearManagedTimers]);

  const handleOpenAmorChronicle = useCallback(function (jumpTargetId) {
    if (!amorCards || amorCards.length < 6) return;
    let synth = amorSynthesis;
    if (!synth && window.TarotAmorOracleEngine && window.TarotAmorOracleEngine.buildLoveSynthesis) {
      synth = window.TarotAmorOracleEngine.buildLoveSynthesis(amorCards, {
        situation: amorSituation,
        otherName: amorOtherName,
        question: amorQuestion,
        record: true
      });
      setAmorSynthesis(synth);
      refreshGrimoireUi();
    }
    setAmorJumpId(jumpTargetId || null);
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    setPhase("REVEAL");
  }, [amorCards, amorSynthesis, amorSituation, amorOtherName, amorQuestion, refreshGrimoireUi]);

  const handleToggleAmorCardPolarity = useCallback(function (slotIdx) {
    setAmorCards(function (prev) {
      if (!prev || !prev[slotIdx]) return prev;
      const target = prev[slotIdx];
      const nextRev = !target.isReversed;
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(nextRev ? 0.85 : 1.15);
      sound && sound.playHarpNote && sound.playHarpNote(nextRev ? 1 : 5);
      const switched = resolvePolymorphicCard(target, nextRev, false);
      const updated = prev.map(function (c, idx) { return idx === slotIdx ? switched : c; });
      if (window.TarotAmorOracleEngine && window.TarotAmorOracleEngine.buildLoveSynthesis) {
        setAmorSynthesis(window.TarotAmorOracleEngine.buildLoveSynthesis(updated, {
          situation: amorSituation,
          otherName: amorOtherName,
          question: amorQuestion,
          record: false
        }));
      }
      return updated;
    });
  }, [amorSituation, amorOtherName, amorQuestion]);

  // =========================================================================
  // SELECCIÓN DE CARTA EN ABANICO (SINGLE / TRINA / SINO)
  // =========================================================================
  const handleSelect = useCallback(function (card, index, e) {
    if (phase !== "SPREAD" || selectionLockRef.current) return;
    if (spreadMode === "trina" && trinaPickingIdx !== null) return;
    if (spreadMode === "sino" && sinoPickingIdx !== null) return;
    if (typeof window.__veloEnsureGrimorio === "function" && !window.__veloGrimorioReady) {
      selectionLockRef.current = true;
      window.__veloEnsureGrimorio().then(function () {
        selectionLockRef.current = false;
        handleSelect(card, index, e);
      });
      return;
    }
    selectionLockRef.current = true;

    const livingCard = resolvePolymorphicCard(card, card.isReversed, true);
    if (window.TAROT_DB && window.TAROT_DB.getGrimoireStats) {
      setGrimoireStats(window.TAROT_DB.getGrimoireStats());
    }

    if (spreadMode === "sino") {
      if (sinoSubMode === "triad") {
        const nextPicked = sinoCards.concat([livingCard]);
        if (sinoAct < 2) {
          setSinoPickingIdx(index);
          setHoveredSpreadIdx(null);
          setOracleReaction(function (c) { return c + 1; });
          sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(sinoAct);
          sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1.05);
          if (e && e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            particles.current && particles.current.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: 90, h: 120 });
          }
          timersRef.current.push(setTimeout(function () {
            setSinoCards(nextPicked);
            setSinoPickingIdx(null);
            runSiNoShuffleAct("triad", sinoAct + 1, nextPicked);
          }, 520));
          return;
        }
        const evalRes = (window.SiNoOracleEngine && window.SiNoOracleEngine.evaluateTriad)
          ? window.SiNoOracleEngine.evaluateTriad(nextPicked, { domain: sinoDomain, question: sinoQuestion, record: true })
          : null;
        if (evalRes && window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
          window.GrimorioPersonal.recordReading({
            type: "sino", sinoMode: "triad", cards: nextPicked, question: sinoQuestion, domain: sinoDomain,
            domainLabel: (evalRes.domainMeta && evalRes.domainMeta.label) || "General",
            verdictCode: (evalRes.seal && evalRes.seal.code) || "",
            verdictLabel: (evalRes.seal && evalRes.seal.label) || "",
            summary: evalRes.synthesisText || evalRes.headline || ""
          });
        }
        refreshGrimoireUi();
        setSelectedIdx(index); setSinoCards(nextPicked); setSinoResult(evalRes);
        setRevealedCard(livingCard); setHoveredSpreadIdx(null); setPhase("CRACKING");
        setOracleReaction(function (c) { return c + 1; });
        triggerCrackingSequence(0.9);
        return;
      }

      const singleEval = (window.SiNoOracleEngine && window.SiNoOracleEngine.evaluateSingle)
        ? window.SiNoOracleEngine.evaluateSingle(livingCard, { domain: sinoDomain, question: sinoQuestion, record: true })
        : null;
      if (singleEval && window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        window.GrimorioPersonal.recordReading({
          type: "sino", sinoMode: "single", cards: [livingCard], question: sinoQuestion, domain: sinoDomain,
          domainLabel: (singleEval.domainMeta && singleEval.domainMeta.label) || "General",
          verdictCode: (singleEval.seal && singleEval.seal.code) || "",
          verdictLabel: (singleEval.seal && singleEval.seal.label) || "",
          summary: singleEval.answerText || singleEval.headline || ""
        });
      }
      refreshGrimoireUi();
      setSelectedIdx(index); setSinoCards([livingCard]); setSinoResult(singleEval);
      setRevealedCard(livingCard); setHoveredSpreadIdx(null); setPhase("CRACKING");
      setOracleReaction(function (c) { return c + 1; });
      triggerCrackingSequence(0.9);
      return;
    }

    if (spreadMode === "trina") {
      const nextPicked = trinaCards.concat([livingCard]);
      if (trinaAct < 2) {
        setTrinaPickingIdx(index);
        setHoveredSpreadIdx(null);
        setOracleReaction(function (c) { return c + 1; });
        sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(trinaAct);
        sound && sound.playHeavyCardThud && sound.playHeavyCardThud(1.08);
        if (e && e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          particles.current && particles.current.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: 90, h: 120 });
        }
        timersRef.current.push(setTimeout(function () {
          setTrinaCards(nextPicked);
          setTrinaPickingIdx(null);
          runTrinaShuffleAct(trinaAct + 1, nextPicked);
        }, 620));
        return;
      }
      if (window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        const previewSynth = (window.TrinaOracleEngine && window.TrinaOracleEngine.buildTriadSynthesis)
          ? window.TrinaOracleEngine.buildTriadSynthesis(nextPicked[0], nextPicked[1], nextPicked[2], false)
          : null;
        window.GrimorioPersonal.recordReading({
          type: "trina", cards: nextPicked,
          arcTitle: (previewSynth && previewSynth.verdict && previewSynth.verdict.arcTitle) || "El Hilo de las Tres Lunas",
          arcBadge: (previewSynth && previewSynth.verdict && previewSynth.verdict.arcBadge) || "",
          summary: (previewSynth && previewSynth.verdict && previewSynth.verdict.narrativeSynthesis) || "",
          closingAdvice: (previewSynth && previewSynth.verdict && previewSynth.verdict.closingAdvice) || ""
        });
      }
      refreshGrimoireUi();
      setSelectedIdx(index); setTrinaCards(nextPicked); setRevealedCard(livingCard);
      setHoveredSpreadIdx(null); setPhase("CRACKING");
      setOracleReaction(function (c) { return c + 1; });
      triggerCrackingSequence(0.95);
      return;
    }

    // Modo 1 Carta Clásica
    setSelectedIdx(index);
    setRevealedCard(livingCard);
    setActiveNode((livingCard.nodes && livingCard.nodes[0]) || null);
    setActiveTab("oracle");
    setActSealed((window.TAROT_DB && window.TAROT_DB.isPsychomagicActSealed) ? window.TAROT_DB.isPsychomagicActSealed(livingCard.id, livingCard.isReversed) : false);
    if (window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
      window.GrimorioPersonal.recordReading({
        type: "single", cards: [livingCard],
        summary: livingCard.oracleVoice || livingCard.counsel || livingCard.meaning || ""
      });
    }
    refreshGrimoireUi();
    setPhase("CRACKING");
    setOracleReaction(function (c) { return c + 1; });
    triggerCrackingSequence(0.95);
  }, [phase, spreadMode, trinaAct, trinaCards, trinaPickingIdx, sinoSubMode, sinoAct, sinoCards, sinoPickingIdx, sinoDomain, sinoQuestion, runTrinaShuffleAct, runSiNoShuffleAct, refreshGrimoireUi, triggerCrackingSequence]);

  const handleToggleRevealedPolarity = useCallback(function () {
    if (!revealedCard) return;
    const nextRev = !revealedCard.isReversed;
    sound && sound.playHeavyCardThud && sound.playHeavyCardThud(nextRev ? 0.85 : 1.15);
    sound && sound.playHarpNote && sound.playHarpNote(nextRev ? 1 : 5);
    const switched = resolvePolymorphicCard(revealedCard, nextRev, false);
    setRevealedCard(switched);
    setActiveNode((switched.nodes && switched.nodes[0]) || null);
    setActSealed((window.TAROT_DB && window.TAROT_DB.isPsychomagicActSealed) ? window.TAROT_DB.isPsychomagicActSealed(switched.id, nextRev) : false);
  }, [revealedCard]);

  const handleToggleTrinaCardPolarity = useCallback(function (slotIdx) {
    setTrinaCards(function (prev) {
      if (!prev || !prev[slotIdx]) return prev;
      const nextRev = !prev[slotIdx].isReversed;
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(nextRev ? 0.85 : 1.15);
      sound && sound.playHarpNote && sound.playHarpNote(nextRev ? 1 : 5);
      const switched = resolvePolymorphicCard(prev[slotIdx], nextRev, false);
      return prev.map(function (c, idx) { return idx === slotIdx ? switched : c; });
    });
  }, []);

  const handleToggleSiNoCardPolarity = useCallback(function (slotIdx) {
    setSinoCards(function (prev) {
      if (!prev || !prev[slotIdx]) return prev;
      const nextRev = !prev[slotIdx].isReversed;
      sound && sound.playHeavyCardThud && sound.playHeavyCardThud(nextRev ? 0.85 : 1.15);
      sound && sound.playHarpNote && sound.playHarpNote(nextRev ? 1 : 5);
      const switched = resolvePolymorphicCard(prev[slotIdx], nextRev, false);
      const updated = prev.map(function (c, idx) { return idx === slotIdx ? switched : c; });
      if (window.SiNoOracleEngine) {
        const nextRes = updated.length >= 3
          ? window.SiNoOracleEngine.evaluateTriad(updated, { domain: sinoDomain, question: sinoQuestion, record: false })
          : window.SiNoOracleEngine.evaluateSingle(updated[0], { domain: sinoDomain, question: sinoQuestion, record: false });
        setSinoResult(nextRes);
      }
      return updated;
    });
  }, [sinoDomain, sinoQuestion]);

  const handleSealBurst = useCallback(function (burstOrigin) {
    if (burstOrigin && particles.current) particles.current.burst(burstOrigin);
    if (window.TAROT_DB && window.TAROT_DB.getGrimoireStats) {
      setGrimoireStats(window.TAROT_DB.getGrimoireStats());
    }
  }, []);

  const handleSealPsychomagic = useCallback(function (e) {
    if (!revealedCard) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const actObj = revealedCard.theAlchemy || revealedCard.actionOracle || {};
    if (window.TAROT_DB && window.TAROT_DB.sealPsychomagicAct) {
      window.TAROT_DB.sealPsychomagicAct(revealedCard.id, revealedCard.isReversed, actObj.talismanPhrase, actObj.command);
      setGrimoireStats(window.TAROT_DB.getGrimoireStats());
    }
    if (actObj.talismanPhrase) copyTextSafe(actObj.talismanPhrase);
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    sound && sound.playHarpNote && sound.playHarpNote(6);
    particles.current && particles.current.burst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: 120, h: 60 });
    setActSealed(true);
  }, [revealedCard]);

  // --- Modo Mazo Físico: abrir asistente e interpretar cartas de mesa ---
  const openProfileModal = useCallback(function () {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(4);
    setProfileModalOpen(true);
  }, []);

  const handleProfileSaved = useCallback(function (nextProf) {
    setUserProfile(nextProf || null);
    refreshGrimoireUi();
  }, [refreshGrimoireUi]);

  const openPhysicalDeckModal = useCallback(function () {
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(3);
    ensureGrimorioLoaded().then(function () {
      setGrimorioRev(function (v) { return v + 1; });
      setPhysicalModalOpen(true);
    });
  }, []);

  const handleApplyPhysicalReading = useCallback(function (payload) {
    if (!payload || !Array.isArray(payload.cards) || payload.cards.length === 0) return;
    clearManagedTimers();
    cancelRef.current && cancelRef.current();
    stopRumble();
    particles.current && particles.current.stopCharge();
    shuffleMetaRef.current = null;
    setShuffleBoostMs(0);
    selectionLockRef.current = false;

    const resolvedList = payload.cards.map(function (item) {
      return resolvePolymorphicCard(item.card, Boolean(item.isReversed), true);
    }).filter(Boolean);
    if (resolvedList.length === 0) return;

    const mode = payload.spreadMode || "single";
    const q = String(payload.question || "").trim();
    const dom = payload.domain || "general";
    const sit = payload.situation || "interes";
    const oName = String(payload.otherName || "").trim();

    setPhysicalModalOpen(false);
    setProfileModalOpen(false);
    setGrimoireOpen(false);
    setOracleReaction(function (c) { return c + 1; });
    particles.current && particles.current.burst();

    if (mode === "tarot_amor" && resolvedList.length >= 6) {
      const synth = (window.TarotAmorOracleEngine && window.TarotAmorOracleEngine.buildLoveSynthesis)
        ? window.TarotAmorOracleEngine.buildLoveSynthesis(resolvedList, { situation: sit, otherName: oName, question: q, record: false })
        : null;
      if (synth && window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        window.GrimorioPersonal.recordReading({
          type: "tarot_amor",
          isPhysical: true,
          cards: synth.items.map(function (it) {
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
          question: q,
          situation: sit,
          otherName: oName,
          domain: "love",
          domainLabel: "Tarot del Amor • " + (synth.situationMeta ? synth.situationMeta.shortLabel : ""),
          arcTitle: synth.verdict.arcTitle,
          arcBadge: synth.verdict.arcBadge,
          summary: synth.verdict.narrativeSynthesis,
          closingAdvice: synth.guide.talismanPhrase,
          verdictLabel: "Tarot del Amor • " + synth.metrics.tier.label
        });
      }
      setSpreadMode("tarot_amor"); setAmorSituation(sit); setAmorOtherName(oName); setAmorQuestion(q);
      setAmorCards(resolvedList.slice(0, 6)); setAmorRevealedMask([true, true, true, true, true, true]);
      setAmorSynthesis(synth); setAmorJumpId(null); refreshGrimoireUi(); setPhase("REVEAL");
      return;
    }

    if (mode === "cruz_simple" && resolvedList.length >= 5) {
      const synth = (window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.buildCrossSynthesis)
        ? window.CruzSimpleOracleEngine.buildCrossSynthesis(resolvedList, { method: "drawn", domain: dom, question: q, record: false })
        : null;
      if (synth && window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        window.GrimorioPersonal.recordReading({
          type: "cruz_simple",
          isPhysical: true,
          method: "drawn",
          cards: synth.items.map(function (it) {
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
          question: q,
          domain: dom,
          domainLabel: (synth.domainMeta && synth.domainMeta.label) || "General",
          arcTitle: synth.verdict.arcTitle,
          arcBadge: synth.verdict.arcBadge,
          summary: synth.verdict.narrativeSynthesis,
          closingAdvice: synth.guide.talismanPhrase
        });
      }
      setSpreadMode("cruz_simple"); setCruzMethod("drawn"); setCruzDomain(dom); setCruzQuestion(q);
      setCruzCards(resolvedList.slice(0, 5)); setCruzRevealedMask([true, true, true, true, true]);
      setCruzSynthesis(synth); setCruzJumpId(null); refreshGrimoireUi(); setPhase("REVEAL");
      return;
    }

    if (mode === "cruz_celta" && resolvedList.length >= 10) {
      const synth = (window.CruzCeltaOracleEngine && window.CruzCeltaOracleEngine.buildCelticSynthesis)
        ? window.CruzCeltaOracleEngine.buildCelticSynthesis(resolvedList, { domain: dom, question: q, record: false })
        : null;
      if (synth && window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        window.GrimorioPersonal.recordReading({
          type: "cruz_celta",
          isPhysical: true,
          cards: synth.items.map(function (it) {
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
          question: q,
          domain: dom,
          domainLabel: (synth.domainMeta && synth.domainMeta.label) || "General",
          arcTitle: synth.verdict.arcTitle,
          arcBadge: synth.verdict.arcBadge,
          summary: synth.verdict.narrativeSynthesis,
          closingAdvice: synth.guide.talismanPhrase
        });
      }
      setSpreadMode("cruz_celta"); setCeltaDomain(dom); setCeltaQuestion(q);
      setCeltaCards(resolvedList.slice(0, 10)); setCeltaRevealedMask([true, true, true, true, true, true, true, true, true, true]);
      setCeltaSynthesis(synth); setCeltaJumpId(null); refreshGrimoireUi(); setPhase("REVEAL");
      return;
    }

    if (mode === "sino") {
      const sub = resolvedList.length >= 3 ? "triad" : "single";
      const evalRes = window.SiNoOracleEngine
        ? (sub === "triad"
          ? window.SiNoOracleEngine.evaluateTriad(resolvedList, { domain: dom, question: q, record: false })
          : window.SiNoOracleEngine.evaluateSingle(resolvedList[0], { domain: dom, question: q, record: false }))
        : null;
      if (evalRes && window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        window.GrimorioPersonal.recordReading({
          type: "sino",
          isPhysical: true,
          sinoMode: sub,
          cards: resolvedList,
          question: q,
          domain: dom,
          domainLabel: (evalRes.domainMeta && evalRes.domainMeta.label) || "General",
          verdictCode: (evalRes.seal && evalRes.seal.code) || "",
          verdictLabel: (evalRes.seal && evalRes.seal.label) || "",
          summary: evalRes.synthesisText || evalRes.answerText || evalRes.headline || ""
        });
      }
      setSpreadMode("sino"); setSinoSubMode(sub); setSinoDomain(dom); setSinoQuestion(q);
      setSinoAct(sub === "triad" ? 2 : 0); setSinoCards(resolvedList); setSinoResult(evalRes);
      setRevealedCard(resolvedList[resolvedList.length - 1]); refreshGrimoireUi(); setPhase("REVEAL");
      return;
    }

    if (mode === "trina" && resolvedList.length >= 3) {
      const previewSynth = (window.TrinaOracleEngine && window.TrinaOracleEngine.buildTriadSynthesis)
        ? window.TrinaOracleEngine.buildTriadSynthesis(resolvedList[0], resolvedList[1], resolvedList[2], false)
        : null;
      if (window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
        window.GrimorioPersonal.recordReading({
          type: "trina",
          isPhysical: true,
          question: q,
          cards: resolvedList.slice(0, 3),
          arcTitle: (previewSynth && previewSynth.verdict && previewSynth.verdict.arcTitle) || "El Hilo de las Tres Lunas",
          arcBadge: (previewSynth && previewSynth.verdict && previewSynth.verdict.arcBadge) || "",
          summary: (previewSynth && previewSynth.verdict && previewSynth.verdict.narrativeSynthesis) || "",
          closingAdvice: (previewSynth && previewSynth.verdict && previewSynth.verdict.closingAdvice) || ""
        });
      }
      setSpreadMode("trina"); setTrinaAct(2); setTrinaCards(resolvedList.slice(0, 3));
      setRevealedCard(resolvedList[2]); refreshGrimoireUi(); setPhase("REVEAL");
      return;
    }

    const firstCard = resolvedList[0];
    if (window.GrimorioPersonal && window.GrimorioPersonal.recordReading) {
      window.GrimorioPersonal.recordReading({
        type: "single",
        isPhysical: true,
        question: q,
        cards: [firstCard],
        summary: firstCard.oracleVoice || firstCard.counsel || firstCard.meaning || ""
      });
    }
    setSpreadMode("single"); setTrinaCards([]); setRevealedCard(firstCard);
    setActiveNode((firstCard.nodes && firstCard.nodes[0]) || null); setActiveTab("oracle");
    setActSealed((window.TAROT_DB && window.TAROT_DB.isPsychomagicActSealed) ? window.TAROT_DB.isPsychomagicActSealed(firstCard.id, firstCard.isReversed) : false);
    refreshGrimoireUi(); setPhase("REVEAL");
  }, [clearManagedTimers, stopRumble, refreshGrimoireUi]);

  // --- Reabrir cualquier lectura del Diario del Grimorio ---
  const handleReopenReading = useCallback(function (entry) {
    if (!entry || !Array.isArray(entry.cards) || entry.cards.length === 0) return;
    clearManagedTimers();
    cancelRef.current && cancelRef.current();
    stopRumble();
    particles.current && particles.current.stopCharge();
    shuffleMetaRef.current = null;
    setShuffleBoostMs(0);
    selectionLockRef.current = false;
    sound && sound.init && sound.init();
    sound && sound.playHarpNote && sound.playHarpNote(4);

    const fullPool = (window.TAROT_DB && window.TAROT_DB.getAllCards && window.TAROT_DB.getAllCards()) || CARTAS_DISPONIBLES;
    const findBase = function (idStr) {
      return fullPool.find(function (c) { return String(c.id) === String(idStr); }) ||
        (window.TarotRouter && window.TarotRouter.getCard ? window.TarotRouter.getCard(idStr) : null) ||
        fullPool[0];
    };

    if (entry.type === "tarot_amor" || entry.cards.length === 6) {
      const restored6 = entry.cards.slice(0, 6).map(function (s) { return resolvePolymorphicCard(findBase(s.id), s.isReversed, false); });
      const sit = entry.situation || "interes";
      const oName = entry.otherName || "";
      const q = entry.question || "";
      const synth = (window.TarotAmorOracleEngine && window.TarotAmorOracleEngine.buildLoveSynthesis)
        ? window.TarotAmorOracleEngine.buildLoveSynthesis(restored6, { situation: sit, otherName: oName, question: q, record: false })
        : null;
      setSpreadMode("tarot_amor"); setAmorSituation(sit); setAmorOtherName(oName); setAmorQuestion(q);
      setAmorCards(restored6); setAmorRevealedMask([true, true, true, true, true, true]);
      setAmorSynthesis(synth); setAmorJumpId(null); setGrimoireOpen(false); setPhase("REVEAL");
      return;
    }

    if (entry.type === "cruz_simple" || entry.cards.length === 5) {
      const restored5 = entry.cards.slice(0, 5).map(function (s) { return resolvePolymorphicCard(findBase(s.id), s.isReversed, false); });
      const dom = entry.domain || "general";
      const q = entry.question || "";
      const mth = entry.method === "theosophical" ? "theosophical" : "drawn";
      const synth = (window.CruzSimpleOracleEngine && window.CruzSimpleOracleEngine.buildCrossSynthesis)
        ? window.CruzSimpleOracleEngine.buildCrossSynthesis(restored5, { method: mth, domain: dom, question: q, record: false })
        : null;
      setSpreadMode("cruz_simple"); setCruzMethod(mth); setCruzDomain(dom); setCruzQuestion(q);
      setCruzCards(restored5); setCruzRevealedMask([true, true, true, true, true]);
      setCruzSynthesis(synth); setCruzJumpId(null); setGrimoireOpen(false); setPhase("REVEAL");
      return;
    }

    if (entry.type === "cruz_celta" || entry.cards.length === 10) {
      const restored10 = entry.cards.slice(0, 10).map(function (s) { return resolvePolymorphicCard(findBase(s.id), s.isReversed, false); });
      const dom = entry.domain || "general";
      const q = entry.question || "";
      const synth = (window.CruzCeltaOracleEngine && window.CruzCeltaOracleEngine.buildCelticSynthesis)
        ? window.CruzCeltaOracleEngine.buildCelticSynthesis(restored10, { domain: dom, question: q, record: false })
        : null;
      setSpreadMode("cruz_celta"); setCeltaDomain(dom); setCeltaQuestion(q);
      setCeltaCards(restored10); setCeltaRevealedMask([true, true, true, true, true, true, true, true, true, true]);
      setCeltaSynthesis(synth); setCeltaJumpId(null); setGrimoireOpen(false); setPhase("REVEAL");
      return;
    }

    if (entry.type === "sino") {
      const restoredSiNo = entry.cards.map(function (s) { return resolvePolymorphicCard(findBase(s.id), s.isReversed, false); });
      const dom = entry.domain || "general";
      const q = entry.question || "";
      const sub = restoredSiNo.length >= 3 ? "triad" : "single";
      const evalRes = window.SiNoOracleEngine
        ? (sub === "triad"
          ? window.SiNoOracleEngine.evaluateTriad(restoredSiNo, { domain: dom, question: q, record: false })
          : window.SiNoOracleEngine.evaluateSingle(restoredSiNo[0], { domain: dom, question: q, record: false }))
        : null;
      setSpreadMode("sino"); setSinoSubMode(sub); setSinoDomain(dom); setSinoQuestion(q);
      setSinoAct(sub === "triad" ? 2 : 0); setSinoCards(restoredSiNo); setSinoResult(evalRes);
      setRevealedCard(restoredSiNo[restoredSiNo.length - 1]); setGrimoireOpen(false); setPhase("REVEAL");
      return;
    }

    if (entry.type === "trina" && entry.cards.length >= 3) {
      const restored3 = entry.cards.slice(0, 3).map(function (s) { return resolvePolymorphicCard(findBase(s.id), s.isReversed, false); });
      setSpreadMode("trina"); setTrinaAct(2); setTrinaCards(restored3);
      setRevealedCard(restored3[2]); setGrimoireOpen(false); setPhase("REVEAL");
      return;
    }

    const first = entry.cards[0];
    const restored1 = resolvePolymorphicCard(findBase(first.id), first.isReversed, false);
    setSpreadMode("single"); setTrinaCards([]); setRevealedCard(restored1);
    setActiveNode((restored1.nodes && restored1.nodes[0]) || null); setActiveTab("oracle");
    setActSealed((window.TAROT_DB && window.TAROT_DB.isPsychomagicActSealed) ? window.TAROT_DB.isPsychomagicActSealed(restored1.id, restored1.isReversed) : false);
    setGrimoireOpen(false); setPhase("REVEAL");
  }, [CARTAS_DISPONIBLES, clearManagedTimers, stopRumble]);

  const handleReset = useCallback(function () {
    clearManagedTimers();
    cancelRef.current && cancelRef.current();
    stopRumble();
    particles.current && particles.current.stopCharge();
    shuffleMetaRef.current = null;
    setShuffleBoostMs(0);
    selectionLockRef.current = false;
    sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.9);

    setSpreadMode("single");
    setTrinaAct(0); setTrinaCards([]); setTrinaPickingIdx(null);
    setSinoAct(0); setSinoCards([]); setSinoPickingIdx(null); setSinoResult(null); setSinoSetupOpen(false);
    setCeltaSetupOpen(false); setCeltaCards([]); setCeltaRevealedMask([]); setCeltaSynthesis(null); setCeltaJumpId(null);
    setCruzSetupOpen(false); setCruzCards([]); setCruzRevealedMask([]); setCruzSynthesis(null); setCruzJumpId(null);
    setAmorSetupOpen(false); setAmorCards([]); setAmorRevealedMask([]); setAmorSynthesis(null); setAmorJumpId(null);
    setShareModalOpen(false);
    setPhysicalModalOpen(false);
    setSelectedIdx(null); setRevealedCard(null); setActiveNode(null); setHoveredSpreadIdx(null); setBurst(0);
    setPhase("IDLE");
  }, [clearManagedTimers, stopRumble]);

  const toggleMute = useCallback(function () {
    if (sound) { sound.muted = !sound.muted; setIsMuted(sound.muted); }
  }, []);

  // --- Métricas responsivas (0 CLS) ---
  const isSmallMobile = viewportW < 420;
  const isMobile = viewportW < 640;
  const isDesktop = viewportW >= 1024;
  const isWideDesktop = viewportW >= 1440 && viewportH >= 820;
  const isUltraWide = viewportW >= 1880 && viewportH >= 960;
  const isCompactOracle = phase === "CRACKING" || phase === "REVEAL";
  const isDesktopIdle = isDesktop && phase === "IDLE";
  const baseOracleScale = isSmallMobile ? 0.58 : isMobile ? 0.68 : isUltraWide ? 1.38 : isWideDesktop ? 1.24 : isDesktop ? 1.08 : 0.96;
  const oracleScale = isCompactOracle ? baseOracleScale * 0.72 : (isDesktopIdle ? baseOracleScale * (isUltraWide ? 1.22 : 1.14) : baseOracleScale);
  const fixedOracleBoxHeight = Math.round(240 * (isDesktopIdle ? oracleScale : baseOracleScale));
  const spreadStep = useMemo(function () {
    const maxStep = isWideDesktop ? 132 : isDesktop ? 108 : isSmallMobile ? 38 : isMobile ? 46 : 78;
    const margin = isSmallMobile ? 136 : isMobile ? 132 : 150;
    return Math.min(maxStep, Math.max(24, (viewportW - margin) / 6));
  }, [viewportW, isSmallMobile, isMobile, isDesktop, isWideDesktop]);

  const shouldDimOracleBg = phase === "CRACKING" || phase === "REVEAL" || hoveredSpreadIdx !== null;
  const rigPaused = grimoireOpen || physicalModalOpen || profileModalOpen || sinoSetupOpen || celtaSetupOpen || cruzSetupOpen || amorSetupOpen || phase === "CELTA_BOARD" || phase === "CRUZ_BOARD" || phase === "AMOR_BOARD";

  // --- Referencias a motores montados ---
  const AltarStageComp = window.VeloEscenarioAltar && window.VeloEscenarioAltar.AltarStageView;
  const SingleCardRevealComp = window.VeloVistaCartaUnica && window.VeloVistaCartaUnica.SingleCardRevealView;

  const TrinaEngine = window.TrinaSpreadEngine;
  const TrinaVerticalRevealComp = TrinaEngine && TrinaEngine.TrinaVerticalReveal;
  const currentTrinaInfo = (TrinaEngine && TrinaEngine.ACT_LABELS) ? TrinaEngine.ACT_LABELS[trinaAct] : null;

  const SiNoEngine = window.SiNoSpreadEngine;
  const SiNoSetupModalComp = SiNoEngine && SiNoEngine.SiNoSetupModal;
  const SiNoRevealViewComp = SiNoEngine && SiNoEngine.SiNoRevealView;

  const CruzCeltaEngine = window.CruzCeltaSpreadEngine;
  const CruzCeltaSetupModalComp = CruzCeltaEngine && CruzCeltaEngine.CruzCeltaSetupModal;
  const CruzCeltaTableBoardComp = CruzCeltaEngine && CruzCeltaEngine.CruzCeltaTableBoard;
  const CruzCeltaRevealViewComp = CruzCeltaEngine && CruzCeltaEngine.CruzCeltaRevealView;
  const celtaRevealedCount = celtaRevealedMask.filter(Boolean).length;
  const celtaDomainMeta = ((CruzCeltaEngine && CruzCeltaEngine.DOMAINS_UI) || []).find(function (d) { return d.id === celtaDomain; }) || null;

  const CruzSimpleEngine = window.CruzSimpleSpreadEngine;
  const CruzSimpleSetupModalComp = CruzSimpleEngine && CruzSimpleEngine.CruzSimpleSetupModal;
  const CruzSimpleTableBoardComp = CruzSimpleEngine && CruzSimpleEngine.CruzSimpleTableBoard;
  const CruzSimpleRevealViewComp = CruzSimpleEngine && CruzSimpleEngine.CruzSimpleRevealView;
  const cruzRevealedCount = cruzRevealedMask.filter(Boolean).length;
  const cruzDomainMeta = ((CruzSimpleEngine && CruzSimpleEngine.DOMAINS_UI) || []).find(function (d) { return d.id === cruzDomain; }) || null;

  const TarotAmorEngine = window.TarotAmorSpreadEngine;
  const TarotAmorSetupModalComp = TarotAmorEngine && TarotAmorEngine.TarotAmorSetupModal;
  const TarotAmorTableBoardComp = TarotAmorEngine && TarotAmorEngine.TarotAmorTableBoard;
  const TarotAmorRevealViewComp = TarotAmorEngine && TarotAmorEngine.TarotAmorRevealView;
  const amorRevealedCount = amorRevealedMask.filter(Boolean).length;
  const amorSituationMeta = ((TarotAmorEngine && TarotAmorEngine.SITUATIONS_UI) || []).find(function (s) { return s.id === amorSituation; }) || null;

  const GrimorioModalComp = window.GrimorioModal;
  const PhysicalDeckModalComp = window.VeloMazoFisico && window.VeloMazoFisico.PhysicalDeckModal;
  const PerfilConsultanteModalComp = window.VeloPerfilConsultante && window.VeloPerfilConsultante.PerfilConsultanteModal;
  const ShareEngine = window.VeloTarjetaCompartible;
  const ShareModalComp = ShareEngine && ShareEngine.ShareCardModal;
  const ShareFloatingBtnComp = ShareEngine && ShareEngine.ShareFloatingButton;
  const sharePayload = useMemo(function () {
    if (phase !== "REVEAL" || !ShareEngine || typeof ShareEngine.extractSharePayload !== "function") return null;
    return ShareEngine.extractSharePayload({
      spreadMode: spreadMode,
      revealedCard: revealedCard,
      trinaCards: trinaCards,
      sinoResult: sinoResult,
      cruzSynthesis: cruzSynthesis,
      amorSynthesis: amorSynthesis,
      celtaSynthesis: celtaSynthesis
    });
  }, [phase, ShareEngine, grimorioRev, spreadMode, revealedCard, trinaCards, sinoResult, cruzSynthesis, amorSynthesis, celtaSynthesis]);
  const unlockedTotalCount = (grimoireStats && (grimoireStats.totalAllUnlocked != null ? grimoireStats.totalAllUnlocked : grimoireStats.totalMajorUnlocked)) || 0;
  const sealedCountUi = (grimoireStats && grimoireStats.sealedActsCount) || 0;

  return (
    <div style={{ background: "radial-gradient(ellipse at 50% 25%, #190e30 0%, #090510 55%, #040207 100%)" }} className="fixed inset-0 overflow-hidden select-none text-amber-50">
      {RevealStage && <RevealStage phase={phase} burst={burst} origin={origin} spreadMode={spreadMode} isMobile={isMobile} quality={quality} />}
      {ParticleCanvas && <ParticleCanvas ref={particles} originRef={cardRef} quality={quality} isMobile={isMobile} />}

      {AltarStageComp && (
        <AltarStageComp
          worldRef={worldRef}
          cardRef={cardRef}
          phase={phase}
          spreadMode={spreadMode}
          deckMode={deckMode}
          deck={deck}
          shuffleCards={shuffleCards}
          shuffleBoostMs={shuffleBoostMs}
          selectedIdx={selectedIdx}
          hoveredSpreadIdx={hoveredSpreadIdx}
          setHoveredSpreadIdx={setHoveredSpreadIdx}
          revealedCard={revealedCard}
          isMuted={isMuted}
          quality={quality}
          isSmallMobile={isSmallMobile}
          isMobile={isMobile}
          isDesktop={isDesktop}
          isWideDesktop={isWideDesktop}
          fixedOracleBoxHeight={fixedOracleBoxHeight}
          oracleScale={oracleScale}
          shouldDimOracleBg={shouldDimOracleBg}
          rigPaused={rigPaused}
          mouseX={mouseX}
          mouseY={mouseY}
          oracleReaction={oracleReaction}
          burst={burst}
          spreadStep={spreadStep}
          unlockedTotalCount={unlockedTotalCount}
          sealedCountUi={sealedCountUi}
          readingsCount={readingsCount}
          dailyState={dailyState}
          pendingCheckInsCount={pendingCheckInsCount}
          onOpenDailyCard={handleOpenDailyCard}
          trinaAct={trinaAct}
          trinaCards={trinaCards}
          trinaPickingIdx={trinaPickingIdx}
          currentTrinaInfo={currentTrinaInfo}
          sinoSubMode={sinoSubMode}
          sinoAct={sinoAct}
          sinoDomain={sinoDomain}
          sinoCards={sinoCards}
          sinoPickingIdx={sinoPickingIdx}
          celtaRevealedCount={celtaRevealedCount}
          celtaDomain={celtaDomain}
          cruzRevealedCount={cruzRevealedCount}
          cruzDomain={cruzDomain}
          amorRevealedCount={amorRevealedCount}
          amorSituation={amorSituation}
          onOpenGrimoire={openGrimoire}
          onToggleMute={toggleMute}
          onStartShuffle={handleStartShuffle}
          onSelectDeckMode={handleSelectDeckMode}
          onStartTrina={handleStartTrina}
          onOpenSiNo={openSiNoSetup}
          onOpenCruzSimple={openCruzSimpleSetup}
          onOpenCruzCelta={openCruzCeltaSetup}
          onOpenTarotAmor={openTarotAmorSetup}
          userProfile={userProfile}
          onOpenProfile={openProfileModal}
          onOpenPhysicalDeck={openPhysicalDeckModal}
          onSelectCard={handleSelect}
        />
      )}

      {/* 1. TAROT DEL AMOR (6 CARTAS) */}
      <AnimatePresence>
        {phase === "AMOR_BOARD" && spreadMode === "tarot_amor" && amorCards.length === 6 && TarotAmorTableBoardComp && (
          <TarotAmorTableBoardComp
            cards={amorCards}
            revealedMask={amorRevealedMask}
            situationMeta={amorSituationMeta}
            otherName={amorOtherName}
            question={amorQuestion}
            onFlipCard={handleFlipAmorCard}
            onRevealAll={handleRevealAllAmor}
            onOpenChronicle={handleOpenAmorChronicle}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "REVEAL" && spreadMode === "tarot_amor" && amorSynthesis && TarotAmorRevealViewComp && (
          <TarotAmorRevealViewComp
            synthesis={amorSynthesis}
            initialJumpId={amorJumpId}
            onToggleCardPolarity={handleToggleAmorCardPolarity}
            onNewAmor={function () { setPhase("IDLE"); setAmorSetupOpen(true); }}
            onSwitchToCruzCelta={function () { setPhase("IDLE"); setCeltaSetupOpen(true); }}
            onReset={handleReset}
            onOpenGrimoire={openGrimoire}
            onSealBurst={handleSealBurst}
          />
        )}
      </AnimatePresence>

      {/* 2. TIRADA EN CRUZ (5 CARTAS) */}
      <AnimatePresence>
        {phase === "CRUZ_BOARD" && spreadMode === "cruz_simple" && cruzCards.length === 5 && CruzSimpleTableBoardComp && (
          <CruzSimpleTableBoardComp
            cards={cruzCards}
            revealedMask={cruzRevealedMask}
            method={cruzMethod}
            domainMeta={cruzDomainMeta}
            question={cruzQuestion}
            onFlipCard={handleFlipCruzCard}
            onRevealAll={handleRevealAllCruz}
            onOpenChronicle={handleOpenCruzChronicle}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "REVEAL" && spreadMode === "cruz_simple" && cruzSynthesis && CruzSimpleRevealViewComp && (
          <CruzSimpleRevealViewComp
            synthesis={cruzSynthesis}
            initialJumpId={cruzJumpId}
            onToggleCardPolarity={handleToggleCruzCardPolarity}
            onNewCruz={function () { setPhase("IDLE"); setCruzSetupOpen(true); }}
            onSwitchToCruzCelta={function () { setPhase("IDLE"); setCeltaSetupOpen(true); }}
            onReset={handleReset}
            onOpenGrimoire={openGrimoire}
            onSealBurst={handleSealBurst}
          />
        )}
      </AnimatePresence>

      {/* 3. CRUZ CELTA (10 CARTAS) */}
      <AnimatePresence>
        {phase === "CELTA_BOARD" && spreadMode === "cruz_celta" && celtaCards.length === 10 && CruzCeltaTableBoardComp && (
          <CruzCeltaTableBoardComp
            cards={celtaCards}
            revealedMask={celtaRevealedMask}
            domainMeta={celtaDomainMeta}
            question={celtaQuestion}
            onFlipCard={handleFlipCeltaCard}
            onRevealAll={handleRevealAllCelta}
            onOpenChronicle={handleOpenCeltaChronicle}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "REVEAL" && spreadMode === "cruz_celta" && celtaSynthesis && CruzCeltaRevealViewComp && (
          <CruzCeltaRevealViewComp
            synthesis={celtaSynthesis}
            initialJumpId={celtaJumpId}
            onToggleCardPolarity={handleToggleCeltaCardPolarity}
            onNewCruzCelta={function () { setPhase("IDLE"); setCeltaSetupOpen(true); }}
            onReset={handleReset}
            onOpenGrimoire={openGrimoire}
            onSealBurst={handleSealBurst}
          />
        )}
      </AnimatePresence>

      {/* 4. BALANZA SÍ O NO */}
      <AnimatePresence>
        {phase === "REVEAL" && spreadMode === "sino" && sinoResult && SiNoRevealViewComp && (
          <SiNoRevealViewComp
            result={sinoResult}
            quality={quality}
            onToggleCardPolarity={handleToggleSiNoCardPolarity}
            onNewSiNo={function () { setPhase("IDLE"); setSinoSetupOpen(true); }}
            onSwitchToTrina={handleStartTrina}
            onSwitchToAmor={function () { setPhase("IDLE"); openTarotAmorSetup(); }}
            onSwitchToCruz={function () { setPhase("IDLE"); openCruzSimpleSetup(); }}
            onSwitchToCruzCelta={function () { setPhase("IDLE"); openCruzCeltaSetup(); }}
            onReset={handleReset}
            onOpenGrimoire={openGrimoire}
            onSealBurst={handleSealBurst}
          />
        )}
      </AnimatePresence>

      {/* 5. EL HILO DE LAS TRES LUNAS */}
      <AnimatePresence>
        {phase === "REVEAL" && spreadMode === "trina" && trinaCards.length === 3 && TrinaVerticalRevealComp && (
          <TrinaVerticalRevealComp
            cards={trinaCards}
            quality={quality}
            onToggleCardPolarity={handleToggleTrinaCardPolarity}
            onReset={handleReset}
            onSealBurst={handleSealBurst}
            onOpenGrimoire={openGrimoire}
          />
        )}
      </AnimatePresence>

      {/* 6. LECTURA CLÁSICA (1 CARTA) */}
      <AnimatePresence>
        {phase === "REVEAL" && spreadMode === "single" && revealedCard && SingleCardRevealComp && (
          <SingleCardRevealComp
            revealedCard={revealedCard}
            activeNode={activeNode}
            onSelectNode={setActiveNode}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            actSealed={actSealed}
            quality={quality}
            isMobile={isMobile}
            onTogglePolarity={handleToggleRevealedPolarity}
            onSealPsychomagic={handleSealPsychomagic}
            onOpenGrimoire={openGrimoire}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>

      {/* MODALES */}
      {GrimorioModalComp && (
        <GrimorioModalComp
          isOpen={grimoireOpen}
          initialTab={grimoireTab}
          onClose={function () { setGrimoireOpen(false); }}
          onReopenReading={handleReopenReading}
          onOpenPhysicalDeck={openPhysicalDeckModal}
          onOpenProfile={openProfileModal}
          onDataChanged={refreshGrimoireUi}
        />
      )}

      {PerfilConsultanteModalComp && (
        <PerfilConsultanteModalComp
          isOpen={profileModalOpen}
          onClose={function () { setProfileModalOpen(false); }}
          onProfileSaved={handleProfileSaved}
        />
      )}

      {PhysicalDeckModalComp && (
        <PhysicalDeckModalComp
          isOpen={physicalModalOpen}
          onClose={function () { setPhysicalModalOpen(false); }}
          onConfirmReading={handleApplyPhysicalReading}
        />
      )}

      {SiNoSetupModalComp && (
        <SiNoSetupModalComp
          isOpen={sinoSetupOpen}
          initialSubMode={sinoSubMode}
          initialDomain={sinoDomain}
          initialQuestion=""
          onClose={function () { setSinoSetupOpen(false); }}
          onStart={handleStartSiNo}
          onStartTrina={handleStartTrina}
          onStartAmor={openTarotAmorSetup}
          onStartCruz={openCruzSimpleSetup}
        />
      )}

      {CruzCeltaSetupModalComp && (
        <CruzCeltaSetupModalComp
          isOpen={celtaSetupOpen}
          initialDeckMode={deckMode}
          initialDomain={celtaDomain}
          onClose={function () { setCeltaSetupOpen(false); }}
          onStart={handleStartCruzCelta}
        />
      )}

      {CruzSimpleSetupModalComp && (
        <CruzSimpleSetupModalComp
          isOpen={cruzSetupOpen}
          initialDeckMode={deckMode}
          initialDomain={cruzDomain}
          onClose={function () { setCruzSetupOpen(false); }}
          onStart={handleStartCruzSimple}
        />
      )}

      {TarotAmorSetupModalComp && (
        <TarotAmorSetupModalComp
          isOpen={amorSetupOpen}
          initialDeckMode={deckMode}
          initialSituation={amorSituation}
          onClose={function () { setAmorSetupOpen(false); }}
          onStart={handleStartTarotAmor}
        />
      )}

      <AnimatePresence>
        {phase === "REVEAL" && sharePayload && !grimoireOpen && !shareModalOpen && ShareFloatingBtnComp && (
          <ShareFloatingBtnComp
            spreadMode={spreadMode}
            onClick={function () {
              sound && sound.playHarpNote && sound.playHarpNote(4);
              setShareModalOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {ShareModalComp && (
        <ShareModalComp
          isOpen={shareModalOpen}
          payload={sharePayload}
          onClose={function () { setShareModalOpen(false); }}
        />
      )}
    </div>
  );
}

window.TarotSpreadApp = TarotSpreadApp;

setTimeout(function () {
  const rootEl = document.getElementById("root");
  if (rootEl && !rootEl.hasChildNodes() && !window.__tarotSpreadMounted) {
    window.__tarotSpreadMounted = true;
    const r = ReactDOM.createRoot(rootEl);
    r.render(<TarotSpreadApp />);
  }
}, 0);
`;

(function compileMotorTirada() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + MOTOR_TIRADA_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Motor de Tirada Modular v24 (6 Modalidades • Incluye Tarot del Amor) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de motor_tirada.js");
  }
})();
// --- FIN DEL ARCHIVO ---
