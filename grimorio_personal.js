// ============================================================================
// ARCHIVO: grimorio_personal.js (v15 • Desktop Panorámico + Tu Espejo + Arcano Natal)
// Grimorio Personal del Consultante: Índice Códice (78 Arcanos) + Talismanes + Diario
// - Progreso unificado 78 Arcanos (Mayores X/22 • Menores Y/56 • Luz y Sombra)
// - Filtros limpios de palos sin mojibake (🔥 Bastos, 💧 Copas, ⚔ Espadas, ◈ Oros)
// - Diario completo con soporte nativo para las 6 modalidades:
//   Tarot del Amor (6), Tirada en Cruz (5), Cruz Celta (10), Balanza Sí o No,
//   El Hilo de las Tres Lunas (3) y Arcano Único (1)
// - API centralizada window.GrimorioPersonal.recordReading() con normalización y deduplicación
// Integrado con localStorage de motor_tarot.js y protocolo local file:/// (Babel aislado)
// ============================================================================

const GRIMORIO_PERSONAL_SOURCE = `
const { useState, useEffect, useRef, useMemo, useCallback, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence } = Motion;

const sound = window.sound;

// Copia segura al portapapeles: delega en window.copyTextSafe (motor_tarot.js)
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

const SOLAR_KEY = "velo_astral_solar_grimoire_v2";
const LUNAR_KEY = "velo_astral_lunar_grimoire_v2";
const SEALS_KEY = "velo_astral_psychomagic_seals_v1";
const DIARY_KEY = "velo_astral_consultante_diario_v1";
const DAILY_KEY = "velo_astral_carta_del_dia_v1";
const PREFS_KEY = "velo_astral_prefs_v1";
const MAX_DIARY_ENTRIES = 60;
const CHECKIN_DAYS = 7;
const CHECKIN_WINDOW_MS = CHECKIN_DAYS * 24 * 60 * 60 * 1000;

const SOUTH_TZ_HINTS = [
  "argentina", "buenos_aires", "cordoba", "rosario", "mendoza", "salta", "tucuman", "ushuaia",
  "santiago", "montevideo", "asuncion", "lima", "la_paz", "sao_paulo", "rio_branco", "bahia",
  "fortaleza", "recife", "manaus", "guayaquil", "australia", "auckland", "johannesburg", "antarctica"
];

// En el Hemisferio Sur la Luna creciente se ilumina por la izquierda y la menguante por la derecha
const LUNAR_PHASES = [
  { name: "Luna Nueva", iconNorth: "🌑", iconSouth: "🌑", hint: "Sembrar intenciones limpias" },
  { name: "Luna Creciente", iconNorth: "🌒", iconSouth: "🌘", hint: "Dar el primer impulso" },
  { name: "Cuarto Creciente", iconNorth: "🌓", iconSouth: "🌗", hint: "Superar dudas y accionar" },
  { name: "Gibosa Creciente", iconNorth: "🌔", iconSouth: "🌖", hint: "Ajustar y pulir tu rumbo" },
  { name: "Luna Llena", iconNorth: "🌕", iconSouth: "🌕", hint: "Claridad máxima y revelación" },
  { name: "Gibosa Menguante", iconNorth: "🌖", iconSouth: "🌔", hint: "Agradecer e integrar lo vivido" },
  { name: "Cuarto Menguante", iconNorth: "🌗", iconSouth: "🌓", hint: "Soltar cargas y cerrar cabos" },
  { name: "Luna Menguante", iconNorth: "🌘", iconSouth: "🌒", hint: "Pausa fértil y descanso profundo" }
];

const CHECKIN_OUTCOMES = {
  hit: {
    id: "hit",
    label: "✦ ¡Acertó!",
    badgeCls: "bg-emerald-500/20 border-emerald-400/65 text-emerald-200"
  },
  partial: {
    id: "partial",
    label: "◐ En parte",
    badgeCls: "bg-amber-500/20 border-amber-400/65 text-amber-200"
  },
  changed: {
    id: "changed",
    label: "↺ Cambió el rumbo",
    badgeCls: "bg-purple-500/20 border-purple-400/65 text-purple-200"
  }
};

function detectDefaultHemisphere() {
  try {
    const tz = String((Intl && Intl.DateTimeFormat && Intl.DateTimeFormat().resolvedOptions().timeZone) || "").toLowerCase();
    for (let i = 0; i < SOUTH_TZ_HINTS.length; i++) {
      if (tz.indexOf(SOUTH_TZ_HINTS[i]) !== -1) return "south";
    }
    const lang = String((typeof navigator !== "undefined" && navigator.language) || "").toLowerCase();
    if (lang === "es-ar" || lang === "es-cl" || lang === "es-uy" || lang === "es-py" || lang === "es-pe" || lang === "es-bo") {
      return "south";
    }
  } catch (e) {}
  return "north";
}

function getHemisphere() {
  const prefs = safeReadJson(PREFS_KEY, null);
  if (prefs && (prefs.hemisphere === "south" || prefs.hemisphere === "north")) {
    return prefs.hemisphere;
  }
  return detectDefaultHemisphere();
}

function setHemisphere(hemi) {
  const next = hemi === "north" ? "north" : "south";
  const prefs = safeReadJson(PREFS_KEY, {});
  safeWriteJson(PREFS_KEY, Object.assign({}, prefs, { hemisphere: next }));
  return next;
}

function getSeasonForDate(dateObj, hemisphereOverride) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const hemi = (hemisphereOverride === "south" || hemisphereOverride === "north") ? hemisphereOverride : getHemisphere();
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  if (hemi === "south") {
    if (md >= 1221 || md < 320) return "Verano";
    if (md >= 320 && md < 621) return "Otoño";
    if (md >= 621 && md < 922) return "Invierno";
    return "Primavera";
  }
  if (md >= 1221 || md < 320) return "Invierno";
  if (md >= 320 && md < 621) return "Primavera";
  if (md >= 621 && md < 922) return "Verano";
  return "Otoño";
}

function getLunarPhaseInfo(dateObj, hemisphereOverride) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const hemi = (hemisphereOverride === "south" || hemisphereOverride === "north") ? hemisphereOverride : getHemisphere();
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (d.getTime() - knownNewMoon) / 86400000;
  let age = diffDays % synodicMonth;
  if (age < 0) age += synodicMonth;
  const fraction = age / synodicMonth;
  const phaseIdx = Math.floor(((fraction * 8) + 0.5) % 8);
  const illuminationPct = Math.round(((1 - Math.cos(fraction * Math.PI * 2)) / 2) * 100);
  const meta = LUNAR_PHASES[phaseIdx] || LUNAR_PHASES[0];
  return {
    name: meta.name,
    icon: hemi === "south" ? meta.iconSouth : meta.iconNorth,
    hint: meta.hint,
    illuminationPct: illuminationPct,
    phaseIndex: phaseIdx,
    hemisphere: hemi,
    hemisphereLabel: hemi === "south" ? "Hemisferio Sur" : "Hemisferio Norte",
    hemisphereShort: hemi === "south" ? "H. Sur" : "H. Norte",
    seasonName: getSeasonForDate(d, hemi)
  };
}

function getLocalDateKey(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function getYesterdayDateKey(dateObj) {
  const d = dateObj instanceof Date ? new Date(dateObj.getTime()) : new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

const MAJOR_ELEMENTS_MAP = {
  0: "Aire", 1: "Aire", 2: "Agua", 3: "Tierra", 4: "Fuego",
  5: "Tierra", 6: "Aire", 7: "Agua", 8: "Fuego", 9: "Tierra",
  10: "Fuego", 11: "Aire", 12: "Agua", 13: "Agua", 14: "Fuego",
  15: "Tierra", 16: "Fuego", 17: "Aire", 18: "Agua", 19: "Fuego",
  20: "Fuego", 21: "Tierra"
};

const ACCENT_MAP = {
  "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ü": "u", "ñ": "n",
  "à": "a", "è": "e", "ì": "i", "ò": "o", "ù": "u"
};

// Registro centralizado de las 6 modalidades del Oráculo del Velo Astral
const READING_MODES = {
  tarot_amor: {
    id: "tarot_amor",
    badge: "♥ Tarot del Amor (6)",
    filterLabel: "♥ Amor",
    copyHeader: "♥ TAROT DEL AMOR • EL ESPEJO DE LOS DOS CORAZONES",
    cardCls: "bg-gradient-to-r from-[#28091b] via-[#100616] to-[#28091b] border-rose-400/55",
    badgeCls: "bg-rose-500/20 border-rose-300/65 text-rose-100",
    filterActiveCls: "bg-rose-400 text-[#11030b] border-rose-200 font-bold",
    defaultPositions: [
      "I. Tu Corazón",
      "II. Su Corazón",
      "III. Lo que Une",
      "IV. Lo que Frena",
      "V. Lo No Dicho",
      "VI. Horizonte"
    ]
  },
  cruz_simple: {
    id: "cruz_simple",
    badge: "✚ Tirada en Cruz (5)",
    filterLabel: "✚ Cruz (5)",
    copyHeader: "✚ LA TIRADA EN CRUZ (5 CARTAS)",
    cardCls: "bg-gradient-to-r from-[#091830] via-[#0c0818] to-[#091830] border-sky-400/55",
    badgeCls: "bg-sky-500/20 border-sky-300/60 text-sky-100",
    filterActiveCls: "bg-sky-400 text-[#050814] border-sky-200 font-bold",
    defaultPositions: [
      "I. A Favor",
      "II. En Contra",
      "III. El Consejo",
      "IV. El Resultado",
      "V. La Síntesis"
    ]
  },
  cruz_celta: {
    id: "cruz_celta",
    badge: "✦ Cruz Celta (10)",
    filterLabel: "✦ Celta (10)",
    copyHeader: "✦ LA CRUZ CELTA (10 CARTAS)",
    cardCls: "bg-gradient-to-r from-[#241506] via-[#100818] to-[#241506] border-amber-300/60",
    badgeCls: "bg-amber-500/20 border-amber-300/65 text-amber-100",
    filterActiveCls: "bg-amber-400 text-[#09050e] border-amber-100 font-bold",
    defaultPositions: [
      "I. El Corazón del Asunto",
      "II. Lo que Cruza",
      "III. La Raíz Inconsciente",
      "IV. El Pasado Reciente",
      "V. La Corona",
      "VI. El Futuro Próximo",
      "VII. Tu Actitud",
      "VIII. El Entorno",
      "IX. Esperanzas y Temores",
      "X. El Desenlace Final"
    ]
  },
  sino: {
    id: "sino",
    badge: "♎ Balanza Sí o No",
    filterLabel: "♎ Sí o No",
    copyHeader: "♎ LA BALANZA SÍ O NO",
    cardCls: "bg-gradient-to-r from-[#081b18] via-[#0c0817] to-[#081b18] border-emerald-400/45",
    badgeCls: "bg-emerald-500/15 border-emerald-400/55 text-emerald-200",
    filterActiveCls: "bg-emerald-400 text-[#04120d] border-emerald-200 font-bold",
    defaultPositions: ["I. El Impulso", "II. El Fiel", "III. El Desenlace"]
  },
  trina: {
    id: "trina",
    badge: "☽ El Hilo de las Tres Lunas",
    filterLabel: "☽ Tres Lunas",
    copyHeader: "☽ EL HILO DE LAS TRES LUNAS",
    cardCls: "bg-gradient-to-r from-[#160b29] via-[#0c0617] to-[#160b29] border-purple-400/55",
    badgeCls: "bg-purple-500/20 border-purple-300/55 text-purple-200",
    filterActiveCls: "bg-purple-400 text-[#090412] border-purple-200 font-bold",
    defaultPositions: ["I. Pasado", "II. Presente", "III. Futuro"]
  },
  single: {
    id: "single",
    badge: "☉ Arcano Único",
    filterLabel: "☉ Arcano Único",
    copyHeader: "✦ LECTURA DE ARCANO ÚNICO",
    cardCls: "bg-[#0d0718] border-amber-500/40",
    badgeCls: "bg-amber-500/15 border-amber-400/50 text-amber-200",
    filterActiveCls: "bg-amber-400 text-black border-amber-200 font-bold",
    defaultPositions: ["Arcano del Día"]
  }
};

const VALID_MODE_KEYS = ["tarot_amor", "cruz_simple", "cruz_celta", "sino", "trina", "single"];

function normalizeReadingType(rawType, cards) {
  const t = String(rawType || "").toLowerCase().trim();
  if (VALID_MODE_KEYS.indexOf(t) !== -1) return t;
  if (t === "amor" || t === "love") return "tarot_amor";
  if (t === "cruz" || t === "tirada_cruz") return "cruz_simple";
  if (t === "celta" || t === "celtic") return "cruz_celta";
  const count = Array.isArray(cards) ? cards.length : 0;
  if (count === 10) return "cruz_celta";
  if (count === 6) return "tarot_amor";
  if (count === 5) return "cruz_simple";
  if (count === 3) return "trina";
  return "single";
}

function getDefaultPositionLabel(modeType, idx, totalCards) {
  if (modeType === "sino") {
    return totalCards >= 3
      ? (READING_MODES.sino.defaultPositions[idx] || "Balanza")
      : "Pulso Sí o No";
  }
  const meta = READING_MODES[modeType] || READING_MODES.single;
  return (meta.defaultPositions && meta.defaultPositions[idx]) || ("Carta " + (idx + 1));
}

function normalizeSearchText(str) {
  const lower = String(str || "").toLowerCase();
  let out = "";
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    out += ACCENT_MAP[ch] || ch;
  }
  return out.trim();
}

function resolveCardElement(card) {
  if (!card) return "Aire";
  if (window.TrinaOracleEngine && typeof window.TrinaOracleEngine.resolveRootElement === "function") {
    return window.TrinaOracleEngine.resolveRootElement(card);
  }
  if (card.rootElement && ["Fuego", "Agua", "Aire", "Tierra"].indexOf(card.rootElement) !== -1) {
    return card.rootElement;
  }
  const raw = normalizeSearchText(card.correspondences && card.correspondences.element);
  if (raw.indexOf("fuego") !== -1) return "Fuego";
  if (raw.indexOf("agua") !== -1) return "Agua";
  if (raw.indexOf("tierra") !== -1) return "Tierra";
  if (raw.indexOf("aire") !== -1) return "Aire";
  return MAJOR_ELEMENTS_MAP[Number(card.id)] || "Aire";
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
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

function formatArgentineDate(ts) {
  if (!ts) return "";
  try {
    const d = new Date(ts);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const mins = String(d.getMinutes()).padStart(2, "0");
    return day + "/" + month + "/" + year + " • " + hours + ":" + mins;
  } catch (e) {
    return "";
  }
}

// ============================================================================
// 1. API CENTRALIZADA DEL GRIMORIO PERSONAL (window.GrimorioPersonal)
// ============================================================================
function getMajorPool() {
  if (window.TAROT_DB && typeof window.TAROT_DB.getMajorArcana === "function") {
    const list = window.TAROT_DB.getMajorArcana();
    if (list && list.length > 0) return list;
  }
  if (window.MAJOR_ARCANA && window.MAJOR_ARCANA.length > 0) return window.MAJOR_ARCANA;
  if (typeof MAJOR_ARCANA !== "undefined" && MAJOR_ARCANA.length > 0) return MAJOR_ARCANA;
  return [];
}

function normalizeDiaryEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  const rawCards = Array.isArray(raw.cards) ? raw.cards : [];
  const normType = normalizeReadingType(raw.type, rawCards);
  return Object.assign({}, raw, {
    type: normType,
    cards: rawCards.map(function (c, idx) {
      return Object.assign({}, c, {
        id: String(c.id),
        name: c.name || ("Arcano " + c.id),
        numeral: c.numeral || "",
        subtitle: c.subtitle || "",
        isReversed: Boolean(c.isReversed),
        element: c.element || resolveCardElement(c),
        positionLabel: c.positionLabel || getDefaultPositionLabel(normType, idx, rawCards.length)
      });
    })
  });
}

function getReadings() {
  const data = safeReadJson(DIARY_KEY, { entries: [] });
  const rawList = Array.isArray(data.entries) ? data.entries : [];
  return rawList.map(normalizeDiaryEntry).filter(Boolean);
}

function recordReading(payload) {
  if (!payload || !Array.isArray(payload.cards) || payload.cards.length === 0) return null;
  const data = safeReadJson(DIARY_KEY, { entries: [] });
  const entries = Array.isArray(data.entries) ? data.entries : [];

  const normalizedType = normalizeReadingType(payload.type, payload.cards);
  const now = Number(payload.timestamp) || Date.now();
  const totalCards = payload.cards.length;

  const entry = {
    id: "lectura_" + now + "_" + Math.floor(Math.random() * 10000),
    type: normalizedType,
    timestamp: now,
    cards: payload.cards.map(function (c, idx) {
      return {
        id: String(c.id),
        name: c.name || ("Arcano " + c.id),
        numeral: c.numeral || "",
        subtitle: c.subtitle || "",
        isReversed: Boolean(c.isReversed),
        element: c.element || resolveCardElement(c),
        positionLabel: c.positionLabel || getDefaultPositionLabel(normalizedType, idx, totalCards)
      };
    }),
    summary: payload.summary || "",
    arcTitle: payload.arcTitle || "",
    arcBadge: payload.arcBadge || "",
    closingAdvice: payload.closingAdvice || "",
    question: payload.question || "",
    domain: payload.domain || (normalizedType === "tarot_amor" ? "love" : ""),
    domainLabel: payload.domainLabel || "",
    verdictCode: payload.verdictCode || "",
    verdictLabel: payload.verdictLabel || "",
    sinoMode: payload.sinoMode || (normalizedType === "sino" ? (totalCards >= 3 ? "triad" : "single") : ""),
    method: payload.method || "",
    situation: payload.situation || "",
    otherName: payload.otherName || "",
    isDaily: Boolean(payload.isDaily),
    isPhysical: Boolean(payload.isPhysical),
    dailyDateKey: payload.dailyDateKey || "",
    lunarLabel: payload.lunarLabel || "",
    checkIn: payload.checkIn || null,
    note: payload.note || ""
  };

  // Deduplicación segura (evita doble guardado si un motor llama a recordReading en < 4 s)
  const latest = entries[0];
  if (
    latest &&
    normalizeReadingType(latest.type, latest.cards) === normalizedType &&
    Math.abs((Number(latest.timestamp) || 0) - now) < 4000 &&
    latest.cards && latest.cards[0] && entry.cards[0] &&
    String(latest.cards[0].id) === String(entry.cards[0].id) &&
    latest.cards.length === entry.cards.length
  ) {
    return latest;
  }

  const nextEntries = [entry].concat(entries).slice(0, MAX_DIARY_ENTRIES);
  safeWriteJson(DIARY_KEY, { entries: nextEntries });
  return entry;
}

function updateReadingNote(entryId, noteText) {
  const data = safeReadJson(DIARY_KEY, { entries: [] });
  const entries = Array.isArray(data.entries) ? data.entries : [];
  let updated = null;
  const next = entries.map(function (item) {
    if (item.id === entryId) {
      updated = Object.assign({}, item, { note: String(noteText || "").slice(0, 600) });
      return updated;
    }
    return item;
  });
  safeWriteJson(DIARY_KEY, { entries: next });
  return updated;
}

function deleteReading(entryId) {
  const data = safeReadJson(DIARY_KEY, { entries: [] });
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const next = entries.filter(function (item) { return item.id !== entryId; });
  safeWriteJson(DIARY_KEY, { entries: next });
  return next;
}

function isReadingDueForCheckIn(entry, nowMs) {
  if (!entry || entry.checkIn) return false;
  const now = Number(nowMs) || Date.now();
  const ts = Number(entry.timestamp) || 0;
  if (!ts) return false;
  return (now - ts) >= CHECKIN_WINDOW_MS;
}

function getDaysElapsed(ts, nowMs) {
  const now = Number(nowMs) || Date.now();
  const diff = Math.max(0, now - (Number(ts) || now));
  return Math.floor(diff / 86400000);
}

function getPendingCheckInsCount() {
  const list = getReadings();
  const now = Date.now();
  let count = 0;
  list.forEach(function (item) {
    if (isReadingDueForCheckIn(item, now)) count += 1;
  });
  return count;
}

function saveReadingCheckIn(entryId, outcome, reflectionText) {
  const validOutcome = CHECKIN_OUTCOMES[outcome] ? outcome : "hit";
  const data = safeReadJson(DIARY_KEY, { entries: [] });
  const entries = Array.isArray(data.entries) ? data.entries : [];
  let updated = null;
  const next = entries.map(function (item) {
    if (item.id === entryId) {
      updated = Object.assign({}, item, {
        checkIn: {
          outcome: validOutcome,
          reflection: String(reflectionText || "").trim().slice(0, 500),
          checkedAt: Date.now()
        }
      });
      return updated;
    }
    return item;
  });
  safeWriteJson(DIARY_KEY, { entries: next });
  return updated;
}

function getDailyState() {
  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);
  const lunar = getLunarPhaseInfo(now);
  const stored = safeReadJson(DAILY_KEY, null) || {};
  const lastDateKey = stored.lastDateKey || "";
  const isToday = lastDateKey === todayKey && Boolean(stored.todayCard);
  const streakAlive = lastDateKey === todayKey || lastDateKey === yesterdayKey;
  const activeStreak = streakAlive ? (Number(stored.streak) || 0) : 0;

  return {
    todayKey: todayKey,
    lunar: lunar,
    drawnToday: isToday,
    todayCard: isToday ? stored.todayCard : null,
    streak: activeStreak,
    bestStreak: Math.max(activeStreak, Number(stored.bestStreak) || 0),
    totalDays: Number(stored.totalDays) || 0,
    lastDateKey: lastDateKey
  };
}

function claimDailyCard(resolvedCard) {
  if (!resolvedCard) return getDailyState();
  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);
  const lunar = getLunarPhaseInfo(now);
  const stored = safeReadJson(DAILY_KEY, null) || {};

  if (stored.lastDateKey === todayKey && stored.todayCard) {
    return getDailyState();
  }

  const nextStreak = stored.lastDateKey === yesterdayKey ? ((Number(stored.streak) || 0) + 1) : 1;
  const nextBest = Math.max(nextStreak, Number(stored.bestStreak) || 0);
  const nextTotal = (Number(stored.totalDays) || 0) + 1;

  const cardSnapshot = {
    id: String(resolvedCard.id),
    name: resolvedCard.name || ("Arcano " + resolvedCard.id),
    numeral: resolvedCard.numeral || "",
    subtitle: resolvedCard.subtitle || "",
    isReversed: Boolean(resolvedCard.isReversed),
    element: resolveCardElement(resolvedCard),
    dateKey: todayKey,
    lunarName: lunar.name,
    lunarIcon: lunar.icon,
    drawnAt: now.getTime()
  };

  safeWriteJson(DAILY_KEY, {
    lastDateKey: todayKey,
    streak: nextStreak,
    bestStreak: nextBest,
    totalDays: nextTotal,
    todayCard: cardSnapshot
  });

  recordReading({
    type: "single",
    isDaily: true,
    dailyDateKey: todayKey,
    lunarLabel: lunar.icon + " " + lunar.name,
    domainLabel: "☀ Carta del Día • " + lunar.icon + " " + lunar.name,
    cards: [Object.assign({}, resolvedCard, { positionLabel: "Carta del Día (" + todayKey + ")" })],
    summary: resolvedCard.oracleVoice || resolvedCard.counsel || resolvedCard.meaning || ""
  });

  return getDailyState();
}

function getAllCardsPool() {
  if (window.TAROT_DB && typeof window.TAROT_DB.getAllCards === "function") {
    const all = window.TAROT_DB.getAllCards();
    if (Array.isArray(all) && all.length > 0) return all;
  }
  const majors = getMajorPool();
  const minors = (window.TAROT_DB && typeof window.TAROT_DB.getMinorArcana === "function")
    ? window.TAROT_DB.getMinorArcana()
    : (window.MINOR_ARCANA || []);
  return majors.concat(Array.isArray(minors) ? minors : []);
}

function getGrimoireCardHref(cardOrId, isRev) {
  if (window.TarotRouter && typeof window.TarotRouter.getCardUrl === "function") {
    return window.TarotRouter.getCardUrl(cardOrId, { isReversed: Boolean(isRev) });
  }
  const id = typeof cardOrId === "object" && cardOrId !== null ? cardOrId.id : cardOrId;
  return "carta.html?arcano=" + encodeURIComponent(id) + (isRev ? "&modo=sombra" : "");
}

function getSealedActsList() {
  const sealsData = safeReadJson(SEALS_KEY, { seals: {} });
  const sealsMap = sealsData.seals || {};
  const allCards = getAllCardsPool();
  const byId = {};
  allCards.forEach(function (c) { byId[String(c.id)] = c; });

  return Object.keys(sealsMap)
    .map(function (sealKey) {
      const s = sealsMap[sealKey] || {};
      const card = byId[String(s.cardId)] || null;
      return {
        key: sealKey,
        cardId: String(s.cardId),
        cardName: (card && card.name) || ("Arcano " + s.cardId),
        cardNumeral: (card && card.numeral) || "",
        element: card ? resolveCardElement(card) : (MAJOR_ELEMENTS_MAP[Number(s.cardId)] || "Aire"),
        polarity: s.polarity === "lunar" ? "lunar" : "solar",
        isReversed: s.polarity === "lunar",
        talismanPhrase: s.talismanPhrase || "",
        command: s.command || "",
        sealedAt: s.sealedAt || 0,
        completed: Boolean(s.completed)
      };
    })
    .sort(function (a, b) { return (b.sealedAt || 0) - (a.sealedAt || 0); });
}

function toggleSealCompleted(sealKey) {
  const data = safeReadJson(SEALS_KEY, { seals: {} });
  if (!data.seals || !data.seals[sealKey]) return false;
  data.seals[sealKey].completed = !data.seals[sealKey].completed;
  return safeWriteJson(SEALS_KEY, data);
}

function releaseSeal(sealKey) {
  const data = safeReadJson(SEALS_KEY, { seals: {} });
  if (!data.seals || !data.seals[sealKey]) return false;
  delete data.seals[sealKey];
  return safeWriteJson(SEALS_KEY, data);
}

function getArcanaProgressList() {
  const allCards = getAllCardsPool();
  const solarCards = (safeReadJson(SOLAR_KEY, { cards: {} }).cards) || {};
  const lunarCards = (safeReadJson(LUNAR_KEY, { cards: {} }).cards) || {};
  const sealsMap = (safeReadJson(SEALS_KEY, { seals: {} }).seals) || {};

  return allCards.map(function (card) {
    const idStr = String(card.id);
    const isMinor = card.type === "minor" || card.arcanaType === "minor" || Boolean(card.suit);
    const suitGroup = isMinor ? (card.suit || "wands") : "major";
    const solarDraws = Number(solarCards[idStr] && solarCards[idStr].totalDraws) || 0;
    const lunarDraws = Number(lunarCards[idStr] && lunarCards[idStr].totalDraws) || 0;
    const totalDraws = solarDraws + lunarDraws;
    const hasSolarSeal = Boolean(sealsMap[idStr + "_solar"]);
    const hasLunarSeal = Boolean(sealsMap[idStr + "_lunar"]);
    return {
      card: card,
      id: idStr,
      isMinor: isMinor,
      suitGroup: suitGroup,
      suitName: isMinor ? ("Palo de " + (card.suitName || "")) : "Arcanos Mayores",
      name: card.name || ("Arcano " + idStr),
      numeral: card.numeral || "",
      subtitle: card.subtitle || "",
      element: resolveCardElement(card),
      astro: (card.correspondences && card.correspondences.astro) || "",
      keywords: (card.correspondences && card.correspondences.keywords) || [],
      solarDraws: solarDraws,
      lunarDraws: lunarDraws,
      totalDraws: totalDraws,
      unlocked: totalDraws > 0,
      hasSolarSeal: hasSolarSeal,
      hasLunarSeal: hasLunarSeal
    };
  });
}

function getSummaryCounts() {
  const list = getArcanaProgressList();
  let unlockedAll = 0;
  let majorUnlockedCount = 0;
  let minorUnlockedCount = 0;
  let solarUnlockedAll = 0;
  let lunarUnlockedAll = 0;
  let totalDraws = 0;

  list.forEach(function (item) {
    if (item.unlocked) {
      unlockedAll += 1;
      if (item.isMinor) minorUnlockedCount += 1;
      else majorUnlockedCount += 1;
    }
    if (item.solarDraws > 0) solarUnlockedAll += 1;
    if (item.lunarDraws > 0) lunarUnlockedAll += 1;
    totalDraws += item.totalDraws;
  });

  const seals = getSealedActsList();
  const readings = getReadings();
  const daily = getDailyState();
  const nowMs = Date.now();
  let pendingCheckIns = 0;
  readings.forEach(function (r) {
    if (isReadingDueForCheckIn(r, nowMs)) pendingCheckIns += 1;
  });

  return {
    unlockedCount: majorUnlockedCount,
    totalUnlockedAll: unlockedAll,
    minorUnlockedCount: minorUnlockedCount,
    totalMajors: 22,
    totalMinors: 56,
    totalCards: list.length >= 78 ? list.length : 78,
    solarUnlocked: solarUnlockedAll,
    lunarUnlocked: lunarUnlockedAll,
    totalDraws: totalDraws,
    sealedCount: seals.length,
    readingsCount: readings.length,
    dailyStreak: daily.streak,
    dailyBestStreak: daily.bestStreak,
    dailyLunar: daily.lunar,
    pendingCheckIns: pendingCheckIns
  };
}

const ELEMENT_MIRROR_INSIGHTS = {
  Fuego: "Tu energía actual vibra en Fuego: impulso, deseo de cambio y decisiones que piden acción valiente.",
  Agua: "Tu energía actual vibra en Agua: sensibilidad alta, vínculos en foco y procesos emocionales profundos.",
  Aire: "Tu energía actual vibra en Aire: necesidad de claridad mental, conversaciones honestas y orden de ideas.",
  Tierra: "Tu energía actual vibra en Tierra: búsqueda de resultados concretos, paciencia y estabilidad cotidiana."
};

function getMirrorAnalytics(progressArg, readingsArg, dailyArg) {
  const progress = Array.isArray(progressArg) ? progressArg : getArcanaProgressList();
  const readings = Array.isArray(readingsArg) ? readingsArg : getReadings();
  const daily = dailyArg || getDailyState();

  let totalDraws = 0;
  let solarDraws = 0;
  let lunarDraws = 0;
  let majorDraws = 0;
  let minorDraws = 0;
  const elemCounts = { Fuego: 0, Agua: 0, Aire: 0, Tierra: 0 };

  const drawnCards = [];
  progress.forEach(function (item) {
    if (item.totalDraws > 0) {
      totalDraws += item.totalDraws;
      solarDraws += item.solarDraws;
      lunarDraws += item.lunarDraws;
      if (item.isMinor) minorDraws += item.totalDraws;
      else majorDraws += item.totalDraws;
      if (elemCounts[item.element] !== undefined) {
        elemCounts[item.element] += item.totalDraws;
      }
      drawnCards.push(item);
    }
  });

  drawnCards.sort(function (a, b) {
    if (b.totalDraws !== a.totalDraws) return b.totalDraws - a.totalDraws;
    return b.solarDraws - a.solarDraws;
  });

  const topArcana = drawnCards.slice(0, 3);
  const elemOrder = ["Fuego", "Agua", "Aire", "Tierra"];
  let dominantElement = null;
  let dominantCount = 0;
  const elements = elemOrder.map(function (el) {
    const cnt = elemCounts[el] || 0;
    if (cnt > dominantCount) {
      dominantCount = cnt;
      dominantElement = el;
    }
    return {
      name: el,
      count: cnt,
      pct: totalDraws > 0 ? Math.round((cnt / totalDraws) * 100) : 0
    };
  });

  const solarPct = totalDraws > 0 ? Math.round((solarDraws / totalDraws) * 100) : 0;
  const lunarPct = totalDraws > 0 ? (100 - solarPct) : 0;
  let polarityInsight = "Todavía no hay suficientes revelaciones para trazar tu balance Luz / Sombra.";
  if (totalDraws > 0) {
    if (solarPct >= 65) {
      polarityInsight = "Predomina la Faz Solar (Luz): tus lecturas muestran empuje abierto y energía disponible para avanzar.";
    } else if (lunarPct >= 65) {
      polarityInsight = "Predomina la Faz Lunar (Sombra): estás atravesando una etapa de revisión interna, límites y limpieza de viejos patrones.";
    } else {
      polarityInsight = "Balance armónico entre Luz y Sombra: combinás momentos de apertura clara con pausas honestas de introspección.";
    }
  }

  const modeCounts = { tarot_amor: 0, cruz_simple: 0, cruz_celta: 0, sino: 0, trina: 0, single: 0 };
  let checkTotal = 0;
  let checkHit = 0;
  let checkPartial = 0;
  let checkChanged = 0;
  let checkPending = 0;
  const nowMs = Date.now();

  readings.forEach(function (r) {
    if (modeCounts[r.type] !== undefined) modeCounts[r.type] += 1;
    if (r.checkIn && r.checkIn.outcome) {
      checkTotal += 1;
      if (r.checkIn.outcome === "hit") checkHit += 1;
      else if (r.checkIn.outcome === "partial") checkPartial += 1;
      else if (r.checkIn.outcome === "changed") checkChanged += 1;
    } else if (isReadingDueForCheckIn(r, nowMs)) {
      checkPending += 1;
    }
  });

  const modeBreakdown = VALID_MODE_KEYS.map(function (k) {
    return {
      id: k,
      label: READING_MODES[k].filterLabel,
      count: modeCounts[k] || 0
    };
  });

  return {
    totalDraws: totalDraws,
    solarDraws: solarDraws,
    lunarDraws: lunarDraws,
    solarPct: solarPct,
    lunarPct: lunarPct,
    polarityInsight: polarityInsight,
    majorDraws: majorDraws,
    minorDraws: minorDraws,
    majorPct: totalDraws > 0 ? Math.round((majorDraws / totalDraws) * 100) : 0,
    minorPct: totalDraws > 0 ? Math.round((minorDraws / totalDraws) * 100) : 0,
    topArcana: topArcana,
    elements: elements,
    dominantElement: dominantElement,
    elementInsight: dominantElement ? ELEMENT_MIRROR_INSIGHTS[dominantElement] : "Realizá tus primeras tiradas para descubrir qué elemento domina tu etapa actual.",
    modeBreakdown: modeBreakdown,
    checkInStats: {
      total: checkTotal,
      hit: checkHit,
      partial: checkPartial,
      changed: checkChanged,
      pending: checkPending,
      hitPct: checkTotal > 0 ? Math.round(((checkHit + checkPartial * 0.5) / checkTotal) * 100) : 0
    },
    streak: daily.streak || 0,
    bestStreak: daily.bestStreak || 0,
    totalDays: daily.totalDays || 0,
    lunar: daily.lunar
  };
}

function exportGrimoireBackup() {
  const payloadData = {};
  let count = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf("velo_astral_") === 0) {
        const rawVal = localStorage.getItem(k);
        if (rawVal !== null) {
          try {
            payloadData[k] = JSON.parse(rawVal);
          } catch (e) {
            payloadData[k] = rawVal;
          }
          count += 1;
        }
      }
    }
  } catch (e) {}

  const dateStr = getLocalDateKey(new Date());
  return {
    app: "Oraculo del Velo Astral",
    formatVersion: 1,
    exportedAt: Date.now(),
    exportedDate: dateStr,
    keyCount: count,
    data: payloadData
  };
}

function importGrimoireBackup(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return { ok: false, error: "El archivo seleccionado está vacío." };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch (e) {
    return { ok: false, error: "El archivo no es un JSON válido del Grimorio." };
  }
  if (!parsed || typeof parsed !== "object" || !parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) {
    return { ok: false, error: "El archivo no corresponde a un respaldo de Oráculo del Velo Astral." };
  }

  const keys = Object.keys(parsed.data).filter(function (k) {
    return typeof k === "string" && k.indexOf("velo_astral_") === 0;
  });
  if (keys.length === 0) {
    return { ok: false, error: "No se encontraron registros válidos del Grimorio dentro del archivo." };
  }

  let restored = 0;
  try {
    keys.forEach(function (k) {
      const val = parsed.data[k];
      const serialized = typeof val === "string" ? val : JSON.stringify(val);
      localStorage.setItem(k, serialized);
      restored += 1;
    });
  } catch (e) {
    return { ok: false, error: "Tu navegador bloqueó la escritura en la memoria local." };
  }

  return { ok: true, restoredKeys: restored, exportedDate: parsed.exportedDate || "" };
}

// ============================================================================
// 2. ÍCONOS SVG AISLADOS PARA EL MODAL DEL GRIMORIO
// ============================================================================
const BookOpenIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);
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
const SunIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
  </svg>
);
const MoonIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
  </svg>
);
const FlameIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
  </svg>
);
const ScrollIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/>
  </svg>
);
const LockIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const CopyIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </svg>
);
const CheckIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
  </svg>
);
const TrashIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
  </svg>
);
const ExternalIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
  </svg>
);
const MirrorIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>
  </svg>
);
const DownloadIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
  </svg>
);
const UploadIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>
  </svg>
);
const GlobeIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

const ELEMENT_BAR_GRADIENTS = {
  Fuego: "linear-gradient(90deg, #ea580c 0%, #fbbf24 100%)",
  Agua: "linear-gradient(90deg, #0284c7 0%, #38bdf8 100%)",
  Aire: "linear-gradient(90deg, #7e22ce 0%, #c084fc 100%)",
  Tierra: "linear-gradient(90deg, #059669 0%, #34d399 100%)"
};

const ELEMENT_BADGE_STYLES = {
  Fuego: "bg-amber-500/15 border-amber-400/40 text-amber-200",
  Agua: "bg-sky-500/15 border-sky-400/40 text-sky-200",
  Aire: "bg-purple-500/15 border-purple-400/40 text-purple-200",
  Tierra: "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
};

const SINO_VERDICT_BADGES = {
  YES_STRONG: "bg-emerald-500/20 border-emerald-400/60 text-emerald-200",
  YES_CONDITIONAL: "bg-amber-500/20 border-amber-400/60 text-amber-200",
  VEILED: "bg-purple-500/20 border-purple-400/60 text-purple-200",
  NO_YET: "bg-indigo-500/20 border-indigo-400/60 text-indigo-200",
  NO_STRONG: "bg-rose-500/20 border-rose-400/60 text-rose-200"
};

// ============================================================================
// 3. MODAL PRINCIPAL DEL GRIMORIO PERSONAL (78 ARCANOS + 6 MODALIDADES)
// ============================================================================
const GrimorioModal = memo(function GrimorioModal({
  isOpen,
  initialTab = "codice",
  onClose,
  onReopenReading,
  onOpenPhysicalDeck,
  onOpenProfile,
  onDataChanged
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [refreshTick, setRefreshTick] = useState(0);

  // Filtros del Códice (78 Arcanos: 22 Mayores + 56 Menores)
  const [searchQuery, setSearchQuery] = useState("");
  const [suitFilter, setSuitFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [elementFilter, setElementFilter] = useState("all");

  // Filtros y edición del Diario (las 6 modalidades + 'all' + 'pending_checkin')
  const [diaryFilter, setDiaryFilter] = useState("all");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [checkInOpenId, setCheckInOpenId] = useState(null);
  const [checkInOutcome, setCheckInOutcome] = useState("hit");
  const [checkInDraft, setCheckInDraft] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);
  const [backupNotice, setBackupNotice] = useState(null);
  const copyTimerRef = useRef(null);
  const importInputRef = useRef(null);

  useEffect(function () {
    return function () {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(function () {
    if (isOpen) {
      setActiveTab(initialTab || "codice");
      setRefreshTick(function (t) { return t + 1; });
    }
  }, [isOpen, initialTab]);

  useEffect(function () {
    if (!isOpen) return undefined;
    const onKey = function (e) {
      if (e.key === "Escape") onClose && onClose();
    };
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  const snapshot = useMemo(function () {
    if (!isOpen) {
      return {
        progress: [],
        seals: [],
        readings: [],
        mirror: null,
        summary: {
          unlockedCount: 0,
          totalUnlockedAll: 0,
          minorUnlockedCount: 0,
          totalMajors: 22,
          totalMinors: 56,
          totalCards: 78,
          solarUnlocked: 0,
          lunarUnlocked: 0,
          totalDraws: 0,
          sealedCount: 0,
          readingsCount: 0,
          dailyStreak: 0,
          dailyBestStreak: 0,
          dailyLunar: getLunarPhaseInfo(),
          pendingCheckIns: 0
        }
      };
    }
    const progressList = getArcanaProgressList();
    const readingsList = getReadings();
    const dailyObj = getDailyState();
    const profileObj = (window.VeloPerfilConsultante && typeof window.VeloPerfilConsultante.getProfile === "function")
      ? window.VeloPerfilConsultante.getProfile()
      : null;
    return {
      progress: progressList,
      seals: getSealedActsList(),
      readings: readingsList,
      summary: getSummaryCounts(),
      mirror: getMirrorAnalytics(progressList, readingsList, dailyObj),
      profile: profileObj
    };
  }, [isOpen, refreshTick]);

  const diaryCountsByType = useMemo(function () {
    const counts = { all: snapshot.readings.length, tarot_amor: 0, cruz_simple: 0, cruz_celta: 0, sino: 0, trina: 0, single: 0 };
    snapshot.readings.forEach(function (r) {
      if (counts[r.type] !== undefined) counts[r.type] += 1;
    });
    return counts;
  }, [snapshot.readings]);

  const filteredArcana = useMemo(function () {
    const q = normalizeSearchText(searchQuery);
    return snapshot.progress.filter(function (item) {
      if (suitFilter !== "all" && item.suitGroup !== suitFilter) return false;
      if (statusFilter === "unlocked" && !item.unlocked) return false;
      if (statusFilter === "locked" && item.unlocked) return false;
      if (elementFilter !== "all" && item.element !== elementFilter) return false;
      if (q) {
        const haystack = normalizeSearchText(
          item.name + " " + item.numeral + " " + item.suitName + " " + item.subtitle + " " + item.element + " " + item.astro + " " + (item.keywords || []).join(" ")
        );
        if (haystack.indexOf(q) === -1) return false;
      }
      return true;
    });
  }, [snapshot.progress, searchQuery, suitFilter, statusFilter, elementFilter]);

  const filteredReadings = useMemo(function () {
    if (diaryFilter === "all") return snapshot.readings;
    if (diaryFilter === "pending_checkin") {
      const nowMs = Date.now();
      return snapshot.readings.filter(function (r) { return isReadingDueForCheckIn(r, nowMs); });
    }
    return snapshot.readings.filter(function (r) { return r.type === diaryFilter; });
  }, [snapshot.readings, diaryFilter]);

  const triggerRefresh = useCallback(function () {
    setRefreshTick(function (t) { return t + 1; });
    onDataChanged && onDataChanged();
  }, [onDataChanged]);

  const handleCopyText = useCallback(function (keyId, text) {
    if (!text) return;
    copyTextSafe(text).then(function (ok) {
      if (!ok) return;
      sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(1);
      setCopiedKey(keyId);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(function () {
        setCopiedKey(function (curr) { return curr === keyId ? null : curr; });
      }, 2000);
    });
  }, []);

  const handleToggleSealDone = useCallback(function (sealKey) {
    toggleSealCompleted(sealKey);
    sound && sound.playHarpNote && sound.playHarpNote(4);
    triggerRefresh();
  }, [triggerRefresh]);

  const handleReleaseSeal = useCallback(function (sealKey) {
    releaseSeal(sealKey);
    sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.85);
    triggerRefresh();
  }, [triggerRefresh]);

  const handleSaveNote = useCallback(function (entryId) {
    updateReadingNote(entryId, noteDraft);
    sound && sound.playHarpNote && sound.playHarpNote(3);
    setEditingNoteId(null);
    setNoteDraft("");
    triggerRefresh();
  }, [noteDraft, triggerRefresh]);

  const handleSaveCheckIn = useCallback(function (entryId) {
    saveReadingCheckIn(entryId, checkInOutcome, checkInDraft);
    sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
    sound && sound.playHarpNote && sound.playHarpNote(5);
    setCheckInOpenId(null);
    setCheckInDraft("");
    setCheckInOutcome("hit");
    triggerRefresh();
  }, [checkInOutcome, checkInDraft, triggerRefresh]);

  const handleToggleHemisphere = useCallback(function (targetHemi) {
    const current = getHemisphere();
    const next = (targetHemi === "south" || targetHemi === "north") ? targetHemi : (current === "south" ? "north" : "south");
    setHemisphere(next);
    sound && sound.playHarpNote && sound.playHarpNote(next === "south" ? 3 : 5);
    triggerRefresh();
  }, [triggerRefresh]);

  const handleExportBackup = useCallback(function () {
    const bundle = exportGrimoireBackup();
    try {
      const jsonStr = JSON.stringify(bundle, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "oraculo-velo-astral-respaldo-" + bundle.exportedDate + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(1);
      setBackupNotice({ ok: true, text: "✔ Respaldo descargado (" + bundle.keyCount + " módulos privados guardados en tu equipo)." });
    } catch (e) {
      setBackupNotice({ ok: false, text: "No se pudo generar la descarga desde esta ventana." });
    }
  }, []);

  const handleImportBackupFile = useCallback(function (e) {
    const file = e && e.target && e.target.files && e.target.files[0];
    if (e && e.target) e.target.value = "";
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setBackupNotice({ ok: false, text: "El archivo supera el tamaño máximo permitido (4 MB)." });
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      const text = String(reader.result || "");
      const okConfirm = window.confirm("¿Restaurar este respaldo del Grimorio? Se actualizarán tu Códice, Talismanes, Racha y Diario en este navegador.");
      if (!okConfirm) return;
      const res = importGrimoireBackup(text);
      if (res.ok) {
        sound && sound.playSkyrimNodeChime && sound.playSkyrimNodeChime(2);
        sound && sound.playHarpNote && sound.playHarpNote(5);
        setBackupNotice({
          ok: true,
          text: "✔ Grimorio restaurado con éxito (" + res.restoredKeys + " módulos recuperados" + (res.exportedDate ? (" del " + res.exportedDate) : "") + ")."
        });
        triggerRefresh();
      } else {
        setBackupNotice({ ok: false, text: res.error || "No se pudo importar el archivo." });
      }
    };
    reader.onerror = function () {
      setBackupNotice({ ok: false, text: "No se pudo leer el archivo seleccionado." });
    };
    reader.readAsText(file);
  }, [triggerRefresh]);

  const handleDeleteEntry = useCallback(function (entryId) {
    deleteReading(entryId);
    sound && sound.playHeavyCardThud && sound.playHeavyCardThud(0.8);
    if (editingNoteId === entryId) setEditingNoteId(null);
    triggerRefresh();
  }, [editingNoteId, triggerRefresh]);

  const handleCopyReading = useCallback(function (entry) {
    const modeMeta = READING_MODES[entry.type] || READING_MODES.single;
    const header = modeMeta.copyHeader + " • " + formatArgentineDate(entry.timestamp);
    const lines = [header, ""];

    if (entry.otherName) {
      lines.push("Vínculo consultado: " + entry.otherName);
    }
    if (entry.question) {
      lines.push("Pregunta: “" + entry.question + "”");
    }
    if (entry.verdictLabel) {
      lines.push("Veredicto: " + entry.verdictLabel + (entry.domainLabel && entry.verdictLabel.indexOf(entry.domainLabel) === -1 ? (" (" + entry.domainLabel + ")") : ""));
    } else if (entry.domainLabel) {
      lines.push("Enfoque: " + entry.domainLabel);
    }

    lines.push("");
    const cardsList = entry.cards || [];
    cardsList.forEach(function (c, i) {
      const posTxt = c.positionLabel || getDefaultPositionLabel(entry.type, i, cardsList.length);
      lines.push(posTxt + " • " + (c.numeral ? (c.numeral + " · ") : "") + c.name + (c.isReversed ? " (En Sombra)" : " (En Luz)"));
    });

    if (entry.arcTitle) {
      lines.push("");
      lines.push("Síntesis: " + entry.arcTitle + (entry.arcBadge ? (" (" + entry.arcBadge + ")") : ""));
    }
    if (entry.summary) {
      lines.push("");
      lines.push("“" + entry.summary + "”");
    }
    if (entry.closingAdvice) {
      lines.push("");
      lines.push("✦ Mantra / Consejo: “" + entry.closingAdvice + "”");
    }
    if (entry.note) {
      lines.push("");
      lines.push("Nota personal: " + entry.note);
    }
    handleCopyText("reading_" + entry.id, lines.join(String.fromCharCode(10)));
  }, [handleCopyText]);

  const totalCardsDenom = Math.max(1, snapshot.summary.totalCards || 78);
  const pctAll = Math.round((snapshot.summary.totalUnlockedAll / totalCardsDenom) * 100);
  const pctMajors = Math.round((snapshot.summary.unlockedCount / Math.max(1, snapshot.summary.totalMajors)) * 100);
  const pctMinors = Math.round((snapshot.summary.minorUnlockedCount / Math.max(1, snapshot.summary.totalMinors || 56)) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="grimorio-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-5 lg:p-8 bg-[#030108]/95"
        >
          <motion.div
            key="grimorio-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ contain: "layout style" }}
            className="relative w-full max-w-6xl xl:max-w-[1440px] max-h-[92dvh] flex flex-col rounded-3xl bg-[#090513] border-2 border-[#d4af37]/75 shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden text-amber-50 select-text"
          >
            {/* CABECERA DEL GRIMORIO PERSONAL */}
            <header className="flex-shrink-0 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-4 bg-gradient-to-b from-[#170c2b] to-[#090513] border-b border-amber-500/30 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-amber-400">
                    <BookOpenIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs sm:text-[13px] uppercase tracking-[0.12em] font-bold">
                      Grimorio Personal del Consultante
                    </span>
                  </div>
                  <h2 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-xl sm:text-2xl md:text-3xl text-amber-200 font-bold leading-tight">
                    Códice del Velo Astral
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar Grimorio"
                  className="p-2 rounded-full bg-white/[0.05] hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 transition-colors cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Barra de Maestría Real de los 78 Arcanos + Doble Medidor Mayores / Menores */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-amber-300 font-bold">
                      {snapshot.summary.totalUnlockedAll}/{totalCardsDenom} Arcanos Desbloqueados ({pctAll}%)
                    </span>
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] sm:text-xs font-semibold">
                      ✦ Mayores {snapshot.summary.unlockedCount}/{snapshot.summary.totalMajors} ({pctMajors}%)
                    </span>
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/40 text-purple-200 text-[11px] sm:text-xs font-semibold">
                      ◈ Menores {snapshot.summary.minorUnlockedCount}/{snapshot.summary.totalMinors || 56} ({pctMinors}%)
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {snapshot.summary.dailyLunar && (
                      <button
                        type="button"
                        onClick={function () { handleToggleHemisphere(); }}
                        title="Tocá para cambiar entre Hemisferio Sur y Hemisferio Norte"
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 hover:bg-indigo-500/30 border border-indigo-400/45 text-indigo-100 font-semibold transition-colors cursor-pointer"
                      >
                        <span>{snapshot.summary.dailyLunar.icon} {snapshot.summary.dailyLunar.name}</span>
                        <span className="text-indigo-200/90 border-l border-indigo-300/30 pl-1.5 text-[11px]">{snapshot.summary.dailyLunar.hemisphereShort} ⇄</span>
                      </button>
                    )}
                    {snapshot.summary.dailyStreak > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/55 text-orange-200 font-bold">
                        🔥 Racha: {snapshot.summary.dailyStreak} {snapshot.summary.dailyStreak === 1 ? "día" : "días"}
                      </span>
                    )}
                    <span className="text-amber-200/95 flex items-center gap-1">
                      <SunIcon className="w-3 h-3 text-amber-300" /> {snapshot.summary.solarUnlocked} Luz
                    </span>
                    <span className="text-purple-100/95 flex items-center gap-1">
                      <MoonIcon className="w-3 h-3 text-purple-300" /> {snapshot.summary.lunarUnlocked} Sombra
                    </span>
                    <span className="text-purple-100/85">
                      {snapshot.summary.totalDraws} {snapshot.summary.totalDraws === 1 ? "revelación" : "revelaciones"}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#160b29] border border-amber-500/25 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: pctAll + "%",
                      background: "linear-gradient(90deg, #9333ea 0%, #d4af37 55%, #fef08a 100%)"
                    }}
                  />
                </div>
              </div>

              {/* 4 PESTAÑAS PRINCIPALES */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#05020a] border border-amber-500/25">
                {[
                  { id: "codice", label: "I • Códice", icon: BookOpenIcon, count: snapshot.summary.totalUnlockedAll + "/" + totalCardsDenom },
                  { id: "seals", label: "II • Talismanes", icon: FlameIcon, count: String(snapshot.summary.sealedCount) },
                  { id: "diary", label: "III • Diario", icon: ScrollIcon, count: snapshot.summary.pendingCheckIns > 0 ? (snapshot.summary.readingsCount + " • " + snapshot.summary.pendingCheckIns + "✦") : String(snapshot.summary.readingsCount) },
                  { id: "mirror", label: "IV • Tu Espejo", icon: MirrorIcon, count: snapshot.summary.dailyStreak > 0 ? ("🔥" + snapshot.summary.dailyStreak) : "✦" }
                ].map(function (tab) {
                  const IconC = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={function () {
                        sound && sound.playHarpNote && sound.playHarpNote(2);
                        setActiveTab(tab.id);
                      }}
                      style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                      className={
                        "flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-[13px] uppercase tracking-wider font-bold transition-colors cursor-pointer " +
                        (active
                          ? "bg-gradient-to-r from-amber-500 to-amber-300 text-black shadow-[0_0_16px_rgba(251,191,36,0.35)]"
                          : "text-amber-200/95 hover:text-amber-100 hover:bg-white/[0.04]")
                      }
                    >
                      <IconC className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{tab.label}</span>
                      <span className={"hidden sm:inline px-1.5 py-0.5 rounded-full text-xs " + (active ? "bg-black/20 text-black" : "bg-white/10 text-amber-200")}>
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </header>

            {/* CUERPO SCROLLEABLE */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5" style={{ WebkitOverflowScrolling: "touch" }}>
              {/* PESTAÑA I: ÍNDICE DEL CÓDICE (78 ARCANOS) */}
              {activeTab === "codice" && (
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
                    <div className="relative flex-1">
                      <SearchIcon className="w-4 h-4 text-amber-300/95 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={function (e) { setSearchQuery(e.target.value); }}
                        placeholder="Buscar arcano por nombre, numeral, palo, planeta o palabra clave..."
                        style={{ userSelect: "text", WebkitUserSelect: "text" }}
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#05020a] border border-amber-500/35 focus:border-amber-300 focus:outline-none text-sm sm:text-base text-amber-50 placeholder:text-amber-200/60 select-text"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: "all", label: "Todos" },
                        { id: "unlocked", label: "Revelados" },
                        { id: "locked", label: "Velados" }
                      ].map(function (f) {
                        const sel = statusFilter === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={function () { setStatusFilter(f.id); }}
                            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                            className={
                              "px-2.5 py-1.5 rounded-lg text-xs sm:text-[13px] uppercase tracking-wider border transition-colors cursor-pointer " +
                              (sel ? "bg-amber-400 text-black border-amber-200 font-bold" : "bg-white/[0.03] border-white/15 text-amber-200/80 hover:border-amber-400/50")
                            }
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Filtros limpios de Palos (cero mojibake) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-amber-300/95 mr-1">
                      Mazo:
                    </span>
                    {[
                      { id: "all", label: "Todos (78)" },
                      { id: "major", label: "✦ Mayores (22)" },
                      { id: "wands", label: "🔥 Bastos (14)" },
                      { id: "cups", label: "💧 Copas (14)" },
                      { id: "swords", label: "⚔ Espadas (14)" },
                      { id: "pentacles", label: "◈ Oros (14)" }
                    ].map(function (sf) {
                      const sel = suitFilter === sf.id;
                      return (
                        <button
                          key={sf.id}
                          type="button"
                          onClick={function () { setSuitFilter(sf.id); }}
                          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                          className={
                            "px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer " +
                            (sel
                              ? "bg-amber-400 border-amber-200 text-black"
                              : "bg-white/[0.04] border-white/15 text-amber-50/95 hover:border-amber-400/50")
                          }
                        >
                          {sf.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-widest text-purple-200/95 mr-1">
                      Elemento:
                    </span>
                    {["all", "Fuego", "Agua", "Aire", "Tierra"].map(function (el) {
                      const sel = elementFilter === el;
                      return (
                        <button
                          key={el}
                          type="button"
                          onClick={function () { setElementFilter(el); }}
                          className={
                            "px-2.5 py-0.5 rounded-full text-xs border transition-colors cursor-pointer " +
                            (sel
                              ? "bg-purple-500/35 border-purple-300 text-white font-semibold"
                              : "bg-white/[0.03] border-white/15 text-amber-50/95 hover:border-amber-400/40")
                          }
                        >
                          {el === "all" ? "Todos" : el}
                        </button>
                      );
                    })}
                  </div>

                  {filteredArcana.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-amber-200/95 italic">
                      Ningún arcano coincide con ese filtro. Probá limpiando la búsqueda.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                      {filteredArcana.map(function (item) {
                        const elBadge = ELEMENT_BADGE_STYLES[item.element] || ELEMENT_BADGE_STYLES.Aire;
                        return (
                          <article
                            key={item.id}
                            className={
                              "relative rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors " +
                              (item.unlocked
                                ? "bg-gradient-to-b from-[#160c29] to-[#0a0514] border-[#d4af37]/65 shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
                                : "bg-[#07040e] border-white/10 opacity-85 hover:opacity-100 hover:border-purple-400/40")
                            }
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                                    className={
                                      "w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-black flex-shrink-0 " +
                                      (item.unlocked
                                        ? "bg-amber-400/15 border-amber-300/75 text-amber-200"
                                        : "bg-white/[0.03] border-white/15 text-purple-200/50")
                                    }
                                  >
                                    {item.numeral === "CABALLERO" ? "CAB" : item.numeral === "REINA" ? "REI" : item.numeral === "SOTA" ? "SOT" : item.numeral}
                                  </span>
                                  <div className="min-w-0">
                                    <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className={"text-base font-bold truncate " + (item.unlocked ? "text-amber-200" : "text-purple-100/90")}>
                                      {item.name}
                                    </h3>
                                    <p className="text-sm italic text-purple-100/90 truncate">
                                      {item.unlocked ? ("“" + item.subtitle + "”") : "Aguarda revelación en el altar"}
                                    </p>
                                  </div>
                                </div>

                                {!item.unlocked && (
                                  <span title="Aún no revelada en tus tiradas" className="text-purple-300/45 mt-1">
                                    <LockIcon className="w-3.5 h-3.5" />
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                <span className={"px-2 py-0.5 rounded-md border " + elBadge}>
                                  {item.isMinor ? item.suitName : item.element}
                                </span>
                                {item.unlocked ? (
                                  <React.Fragment>
                                    <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-md border " + (item.solarDraws > 0 ? "bg-amber-400/15 border-amber-300/50 text-amber-200" : "bg-white/[0.02] border-white/10 text-white/30")}>
                                      <SunIcon className="w-3 h-3" /> {item.solarDraws}
                                    </span>
                                    <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-md border " + (item.lunarDraws > 0 ? "bg-purple-500/20 border-purple-300/50 text-purple-200" : "bg-white/[0.02] border-white/10 text-white/30")}>
                                      <MoonIcon className="w-3 h-3" /> {item.lunarDraws}
                                    </span>
                                    {(item.hasSolarSeal || item.hasLunarSeal) && (
                                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 font-semibold">
                                        ✦ Sellado
                                      </span>
                                    )}
                                  </React.Fragment>
                                ) : (
                                  item.astro && (
                                    <span className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/10 text-purple-100/85 truncate max-w-[140px]">
                                      {item.astro}
                                    </span>
                                  )
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 pt-2 border-t border-white/10">
                              <a
                                href={getGrimoireCardHref(item.card || item.id, false)}
                                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                className={
                                  "flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs uppercase tracking-wider font-bold border transition-colors " +
                                  (item.unlocked
                                    ? "bg-amber-500/15 hover:bg-amber-500/30 border-amber-400/50 text-amber-200"
                                    : "bg-white/[0.03] hover:bg-purple-500/20 border-white/15 text-purple-100/95")
                                }
                              >
                                <span>{item.unlocked ? "✦ Códice Luz" : "Explorar Códice"}</span>
                                <ExternalIcon className="w-3 h-3" />
                              </a>
                              <a
                                href={getGrimoireCardHref(item.card || item.id, true)}
                                title="Abrir directamente en Faz Lunar (Sombra)"
                                style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg text-xs uppercase tracking-wider border bg-purple-950/50 hover:bg-purple-900/70 border-purple-400/40 text-purple-200 transition-colors"
                              >
                                <MoonIcon className="w-3 h-3" />
                                <span>Sombra</span>
                              </a>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA II: TALISMANES SELLADOS */}
              {activeTab === "seals" && (
                <div className="space-y-4">
                  {snapshot.seals.length === 0 ? (
                    <div className="p-8 sm:p-10 rounded-2xl bg-[#0d0719] border border-amber-500/30 text-center space-y-3">
                      <FlameIcon className="w-8 h-8 text-amber-400 mx-auto opacity-80" />
                      <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-200 font-bold">
                        Tu Altar de Talismanes está en silencio
                      </h3>
                      <p className="text-sm sm:text-base text-purple-100/95 max-w-lg mx-auto italic">
                        Cuando reveles una carta y selles su decreto en <strong>Psicomagia</strong> o al cierre de cualquiera de las <strong>6 modalidades</strong>, tus mantras y compromisos activos quedarán guardados acá.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {snapshot.seals.map(function (seal) {
                        const isCopied = copiedKey === "seal_" + seal.key;
                        return (
                          <article
                            key={seal.key}
                            className={
                              "rounded-2xl border p-5 flex flex-col justify-between gap-4 " +
                              (seal.completed
                                ? "bg-[#08120e] border-emerald-400/50"
                                : seal.isReversed
                                  ? "bg-gradient-to-b from-[#1a0d2b] to-[#0a0514] border-purple-400/60"
                                  : "bg-gradient-to-b from-[#1e1307] to-[#0a0514] border-[#d4af37]/65")
                            }
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg font-bold text-amber-200">
                                      {seal.cardNumeral ? (seal.cardNumeral + " • ") : ""}{seal.cardName}
                                    </span>
                                    <span className={"px-2 py-0.5 rounded-full text-xs uppercase tracking-wider font-bold border " + (seal.isReversed ? "bg-purple-950 border-purple-400/60 text-purple-200" : "bg-amber-500/15 border-amber-400/50 text-amber-200")}>
                                      {seal.isReversed ? "☽ Sombra" : "☉ Luz"}
                                    </span>
                                    {seal.completed && (
                                      <span className="px-2 py-0.5 rounded-full text-xs uppercase tracking-wider font-bold bg-emerald-500/20 border border-emerald-400/60 text-emerald-200">
                                        ✔ Cumplido
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-xs text-purple-100/90 block mt-0.5">
                                    Sellado el {formatArgentineDate(seal.sealedAt)}
                                  </span>
                                </div>

                                <a
                                  href={getGrimoireCardHref(seal.cardId, seal.isReversed)}
                                  className="text-xs text-purple-300 hover:text-amber-300 inline-flex items-center gap-1"
                                >
                                  <span>Códice</span>
                                  <ExternalIcon className="w-3 h-3" />
                                </a>
                              </div>

                              {seal.talismanPhrase && (
                                <blockquote className="p-3.5 rounded-xl bg-black/45 border border-amber-400/35 text-base sm:text-lg italic font-semibold text-amber-100 leading-snug">
                                  “{seal.talismanPhrase}”
                                </blockquote>
                              )}

                              {seal.command && (
                                <p className="text-sm sm:text-[15px] text-amber-50/95 leading-relaxed">
                                  <strong className="text-emerald-300">✦ Decreto: </strong>{seal.command}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                              <div className="flex items-center gap-1.5">
                                {seal.talismanPhrase && (
                                  <button
                                    type="button"
                                    onClick={function () { handleCopyText("seal_" + seal.key, seal.talismanPhrase); }}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/45 text-xs uppercase tracking-wider text-amber-200 cursor-pointer transition-colors"
                                  >
                                    {isCopied ? <React.Fragment><CheckIcon /> Copiado</React.Fragment> : <React.Fragment><CopyIcon /> Copiar Mantra</React.Fragment>}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={function () { handleToggleSealDone(seal.key); }}
                                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                  className={
                                    "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs uppercase tracking-wider cursor-pointer transition-colors " +
                                    (seal.completed
                                      ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                                      : "bg-white/[0.04] hover:bg-emerald-500/20 border-white/15 text-amber-50/95")
                                  }
                                >
                                  <CheckIcon /> {seal.completed ? "Cumplido" : "Marcar Cumplido"}
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={function () { handleReleaseSeal(seal.key); }}
                                title="Liberar sello del altar"
                                className="p-1.5 rounded-lg text-rose-300/70 hover:text-rose-200 hover:bg-rose-500/15 transition-colors cursor-pointer"
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA III: DIARIO DEL CONSULTANTE (6 MODALIDADES + SEGUIMIENTO 7 DÍAS) */}
              {activeTab === "diary" && (
                <div className="space-y-4">
                  {snapshot.summary.pendingCheckIns > 0 && (
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-[#07241c] via-[#130a24] to-[#07241c] border border-emerald-400/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[0_8px_24px_rgba(16,185,129,0.16)]">
                      <div className="space-y-0.5">
                        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.1em] text-emerald-300 font-bold block">
                          ✦ Diario Vivo • Seguimiento a 7 días
                        </span>
                        <p className="text-sm sm:text-base text-amber-50/95">
                          Tenés <strong>{snapshot.summary.pendingCheckIns} {snapshot.summary.pendingCheckIns === 1 ? "lectura lista" : "lecturas listas"}</strong> para contrastar: ¿qué se cumplió en tu vida?
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={function () { setDiaryFilter(diaryFilter === "pending_checkin" ? "all" : "pending_checkin"); }}
                        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                        className={
                          "flex-shrink-0 px-4 py-2 rounded-full text-xs uppercase tracking-wider font-bold border transition-colors cursor-pointer whitespace-nowrap " +
                          (diaryFilter === "pending_checkin"
                            ? "bg-emerald-400 text-[#04120d] border-emerald-200"
                            : "bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-300/70 text-emerald-100")
                        }
                      >
                        {diaryFilter === "pending_checkin" ? "Ver Todas" : ("Solo pendientes (" + snapshot.summary.pendingCheckIns + ")")}
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: "all", label: "Todas", activeCls: "bg-amber-400 text-black border-amber-200 font-bold" },
                        { id: "tarot_amor", label: READING_MODES.tarot_amor.filterLabel, activeCls: READING_MODES.tarot_amor.filterActiveCls },
                        { id: "cruz_simple", label: READING_MODES.cruz_simple.filterLabel, activeCls: READING_MODES.cruz_simple.filterActiveCls },
                        { id: "cruz_celta", label: READING_MODES.cruz_celta.filterLabel, activeCls: READING_MODES.cruz_celta.filterActiveCls },
                        { id: "sino", label: READING_MODES.sino.filterLabel, activeCls: READING_MODES.sino.filterActiveCls },
                        { id: "trina", label: READING_MODES.trina.filterLabel, activeCls: READING_MODES.trina.filterActiveCls },
                        { id: "single", label: READING_MODES.single.filterLabel, activeCls: READING_MODES.single.filterActiveCls }
                      ].map(function (f) {
                        const sel = diaryFilter === f.id;
                        const cnt = diaryCountsByType[f.id] || 0;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={function () { setDiaryFilter(f.id); }}
                            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                            className={
                              "px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider border transition-colors cursor-pointer " +
                              (sel ? f.activeCls : "bg-white/[0.03] border-white/15 text-amber-200/85 hover:border-amber-400/50")
                            }
                          >
                            {f.label}{cnt > 0 || f.id === "all" ? (" (" + cnt + ")") : ""}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-purple-100/85 italic">
                        Se guardan automáticamente tus últimas {MAX_DIARY_ENTRIES} consultas de las 6 modalidades en este navegador (100% privado).
                      </span>
                      {onOpenPhysicalDeck && (
                        <button
                          type="button"
                          onClick={function () { onClose && onClose(); onOpenPhysicalDeck(); }}
                          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors"
                        >
                          🃏 + Registrar tirada física
                        </button>
                      )}
                    </div>
                  </div>

                  {filteredReadings.length === 0 ? (
                    <div className="p-8 sm:p-10 rounded-2xl bg-[#0d0719] border border-purple-500/30 text-center space-y-3">
                      <ScrollIcon className="w-8 h-8 text-purple-300 mx-auto opacity-80" />
                      <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-xl text-amber-200 font-bold">
                        {diaryFilter === "all" ? "Aún no hay crónicas registradas" : "Aún no tenés lecturas en esta modalidad"}
                      </h3>
                      <p className="text-sm sm:text-base text-purple-100/95 max-w-lg mx-auto italic">
                        Cada tirada de <strong>Tarot del Amor</strong>, <strong>La Tirada en Cruz</strong>, <strong>La Cruz Celta</strong>, <strong>La Balanza Sí o No</strong>, <strong>El Hilo de las Tres Lunas</strong> o <strong>Arcano Único</strong> quedará asentada aquí para releerla, anotar tus reflexiones o revivirla en el altar.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {filteredReadings.map(function (entry) {
                        const modeMeta = READING_MODES[entry.type] || READING_MODES.single;
                        const isSiNo = entry.type === "sino";
                        const isAmor = entry.type === "tarot_amor";
                        const isCruzSimple = entry.type === "cruz_simple";
                        const cardsList = entry.cards || [];
                        const gridCls = cardsList.length >= 5
                          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                          : cardsList.length >= 3
                            ? "grid-cols-1 sm:grid-cols-3"
                            : "grid-cols-1";
                        const isEditing = editingNoteId === entry.id;
                        const isCopied = copiedKey === "reading_" + entry.id;
                        const isDueCheckIn = isReadingDueForCheckIn(entry, Date.now());
                        const daysAgo = getDaysElapsed(entry.timestamp, Date.now());
                        const isCheckingIn = checkInOpenId === entry.id;
                        const savedCheckInMeta = entry.checkIn ? (CHECKIN_OUTCOMES[entry.checkIn.outcome] || CHECKIN_OUTCOMES.hit) : null;
                        const verdictCls = SINO_VERDICT_BADGES[entry.verdictCode] || "bg-emerald-500/20 border-emerald-400/50 text-emerald-200";

                        return (
                          <article
                            key={entry.id}
                            className={"rounded-2xl border p-4 sm:p-5 space-y-3.5 " + modeMeta.cardCls}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                  className={"px-2.5 py-0.5 rounded-full text-xs uppercase tracking-wider font-bold border " + modeMeta.badgeCls}
                                >
                                  {entry.isDaily ? "☀ Carta del Día" : modeMeta.badge}
                                </span>
                                {entry.isPhysical && (
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wider font-bold bg-amber-500/15 border border-amber-300/55 text-amber-100">
                                    🃏 Mazo Físico
                                  </span>
                                )}
                                {isDueCheckIn && (
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wider font-bold bg-emerald-500/20 border border-emerald-300/70 text-emerald-200">
                                    ✦ Lista para contrastar ({daysAgo}d)
                                  </span>
                                )}
                                {savedCheckInMeta && (
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wider font-bold border " + savedCheckInMeta.badgeCls}>
                                    {savedCheckInMeta.label}
                                  </span>
                                )}

                                {isSiNo && entry.verdictLabel && (
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className={"px-2.5 py-0.5 rounded-full text-xs uppercase tracking-wider font-bold border " + verdictCls}>
                                    {entry.verdictLabel}
                                  </span>
                                )}

                                {isAmor && entry.otherName && (
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2.5 py-0.5 rounded-full text-xs bg-rose-500/15 border border-rose-300/45 text-rose-100 font-semibold">
                                    ♥ Con {entry.otherName}
                                  </span>
                                )}

                                {isCruzSimple && entry.method === "theosophical" && (
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="px-2 py-0.5 rounded-full text-xs bg-sky-500/15 border border-sky-300/45 text-sky-100">
                                    Reducción Teosófica
                                  </span>
                                )}

                                {entry.domainLabel && (
                                  <span className="px-2 py-0.5 rounded-full text-xs bg-white/[0.05] border border-white/15 text-amber-50/95">
                                    {entry.domainLabel}
                                  </span>
                                )}

                                {!isSiNo && entry.arcTitle && (
                                  <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-sm sm:text-base font-bold text-amber-200">
                                    {entry.arcTitle}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-purple-100/90">
                                {formatArgentineDate(entry.timestamp)}
                              </span>
                            </div>

                            {entry.question && (
                              <p className="text-sm sm:text-base text-purple-100/95 font-semibold italic">
                                Pregunta: “{entry.question}”
                              </p>
                            )}

                            {/* Cartas de la lectura (1, 3, 5, 6 o 10 cartas ordenadas) */}
                            <div className={"grid gap-2 " + gridCls}>
                              {cardsList.map(function (c, idx) {
                                return (
                                  <div
                                    key={entry.id + "_c_" + idx}
                                    className={
                                      "p-2.5 sm:p-3 rounded-xl border flex items-center justify-between gap-2 " +
                                      (c.isReversed
                                        ? "bg-purple-950/35 border-purple-400/40"
                                        : "bg-amber-500/[0.07] border-amber-400/35")
                                    }
                                  >
                                    <div className="min-w-0">
                                      <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] sm:text-xs uppercase tracking-wider text-amber-300/95 block truncate">
                                        {c.positionLabel} • {c.isReversed ? "Sombra" : "Luz"}
                                      </span>
                                      <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-sm sm:text-base font-bold text-amber-100 block truncate">
                                        {c.numeral ? (c.numeral + " • ") : ""}{c.name}
                                      </span>
                                    </div>
                                    <a
                                      href={getGrimoireCardHref(c.id, c.isReversed)}
                                      title="Abrir en el Códice"
                                      className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-amber-400/20 text-amber-200 flex-shrink-0"
                                    >
                                      <ExternalIcon />
                                    </a>
                                  </div>
                                );
                              })}
                            </div>

                            {entry.summary && (
                              <p className="text-[15px] sm:text-base italic text-amber-50/95 leading-relaxed bg-black/30 p-3 rounded-xl border border-white/10">
                                “{entry.summary}”
                              </p>
                            )}

                            {isEditing ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={3}
                                  value={noteDraft}
                                  onChange={function (e) { setNoteDraft(e.target.value); }}
                                  placeholder="Anotá qué preguntaste, cómo te sentías o qué ocurrió después..."
                                  style={{ userSelect: "text", WebkitUserSelect: "text" }}
                                  className="w-full p-3 rounded-xl bg-[#05020a] border border-amber-400/50 focus:border-amber-300 focus:outline-none text-sm text-amber-50 placeholder:text-amber-200/60 resize-none select-text"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={function () { handleSaveNote(entry.id); }}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-black text-xs uppercase tracking-wider font-bold cursor-pointer hover:bg-amber-300"
                                  >
                                    Guardar Nota
                                  </button>
                                  <button
                                    type="button"
                                    onClick={function () { setEditingNoteId(null); setNoteDraft(""); }}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] text-amber-200/80 text-xs uppercase tracking-wider cursor-pointer hover:bg-white/10"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              entry.note && (
                                <div className="p-3 rounded-xl bg-emerald-950/25 border border-emerald-400/30 text-xs sm:text-sm text-emerald-100/90">
                                  <strong className="text-emerald-300">✦ Nota personal: </strong>{entry.note}
                                </div>
                              )
                            )}

                            {/* Seguimiento a 7 días / Contraste de Resultado */}
                            {entry.checkIn && !isCheckingIn && (
                              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-400/40 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                                    ✦ Contraste registrado • {savedCheckInMeta ? savedCheckInMeta.label : "¡Acertó!"}
                                  </span>
                                  <span className="text-[11px] text-emerald-200/80">{formatArgentineDate(entry.checkIn.checkedAt)}</span>
                                </div>
                                {entry.checkIn.reflection && (
                                  <p className="text-xs sm:text-sm text-amber-50/95 leading-relaxed">“{entry.checkIn.reflection}”</p>
                                )}
                              </div>
                            )}

                            {(isCheckingIn || isDueCheckIn) && !entry.checkIn && (
                              <div className="p-3.5 sm:p-4 rounded-xl bg-gradient-to-r from-[#07211a] via-[#100a20] to-[#07211a] border border-emerald-400/50 space-y-2.5">
                                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-wider text-emerald-300 font-bold block">
                                  ✦ {isDueCheckIn ? ("Pasaron " + daysAgo + " días desde esta lectura: ¿qué se cumplió?") : "Contrastá esta lectura: ¿qué se cumplió?"}
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {["hit", "partial", "changed"].map(function (outId) {
                                    const om = CHECKIN_OUTCOMES[outId];
                                    const activeOut = (isCheckingIn ? checkInOutcome : "hit") === outId;
                                    return (
                                      <button
                                        key={outId}
                                        type="button"
                                        onClick={function () {
                                          setCheckInOpenId(entry.id);
                                          setCheckInOutcome(outId);
                                        }}
                                        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                        className={
                                          "px-3 py-1.5 rounded-full text-xs uppercase tracking-wider font-bold border cursor-pointer transition-colors " +
                                          (activeOut && isCheckingIn
                                            ? "bg-emerald-400 text-[#04120d] border-emerald-200"
                                            : "bg-white/[0.04] hover:bg-emerald-500/20 border-white/20 text-amber-100")
                                        }
                                      >
                                        {om.label}
                                      </button>
                                    );
                                  })}
                                </div>
                                {isCheckingIn && (
                                  <div className="space-y-2 pt-1">
                                    <input
                                      type="text"
                                      maxLength={320}
                                      value={checkInDraft}
                                      onChange={function (e) { setCheckInDraft(e.target.value); }}
                                      placeholder="Opcional: anotá qué pasó o qué señal reconociste..."
                                      style={{ userSelect: "text", WebkitUserSelect: "text" }}
                                      className="w-full px-3 py-2 rounded-lg bg-[#05020a] border border-emerald-400/45 focus:border-emerald-300 focus:outline-none text-xs sm:text-sm text-amber-50 placeholder:text-amber-200/60 select-text"
                                    />
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={function () { handleSaveCheckIn(entry.id); }}
                                        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                        className="px-3.5 py-1.5 rounded-lg bg-emerald-400 text-[#04120d] text-xs uppercase tracking-wider font-bold cursor-pointer hover:bg-emerald-300"
                                      >
                                        Guardar Contraste
                                      </button>
                                      <button
                                        type="button"
                                        onClick={function () { setCheckInOpenId(null); setCheckInDraft(""); }}
                                        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                        className="px-3 py-1.5 rounded-lg bg-white/[0.05] text-amber-200/80 text-xs uppercase tracking-wider cursor-pointer"
                                      >
                                        Cerrar
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {onReopenReading && (
                                  <button
                                    type="button"
                                    onClick={function () { onReopenReading(entry); }}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/25 to-purple-500/25 hover:brightness-125 border border-amber-300/60 text-xs uppercase tracking-wider font-bold text-amber-100 cursor-pointer transition"
                                  >
                                    <SparklesIcon className="w-3.5 h-3.5 text-amber-300" /> Revivir en el Altar
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={function () {
                                    setEditingNoteId(entry.id);
                                    setNoteDraft(entry.note || "");
                                  }}
                                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                  className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/15 text-xs uppercase tracking-wider text-amber-200/85 cursor-pointer transition-colors"
                                >
                                  {entry.note ? "Editar Nota" : "+ Añadir Nota"}
                                </button>
                                {!entry.checkIn && !isDueCheckIn && !isCheckingIn && (
                                  <button
                                    type="button"
                                    onClick={function () {
                                      setCheckInOpenId(entry.id);
                                      setCheckInOutcome("hit");
                                      setCheckInDraft("");
                                    }}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs uppercase tracking-wider text-emerald-200 cursor-pointer transition-colors"
                                  >
                                    ✦ Contrastar
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={function () { handleCopyReading(entry); }}
                                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/15 text-xs uppercase tracking-wider text-amber-200/85 cursor-pointer transition-colors"
                                >
                                  {isCopied ? <React.Fragment><CheckIcon /> Copiada</React.Fragment> : <React.Fragment><CopyIcon /> Copiar</React.Fragment>}
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={function () { handleDeleteEntry(entry.id); }}
                                title="Eliminar del diario"
                                className="p-1.5 rounded-lg text-rose-300/70 hover:text-rose-200 hover:bg-rose-500/15 transition-colors cursor-pointer"
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA IV: TU ESPEJO (SELLO NATAL + ANALÍTICA PERSONAL + HEMISFERIO + RESPALDO .JSON) */}
              {activeTab === "mirror" && snapshot.mirror && (
                <div className="space-y-5">
                  {/* FILA 0: TU SELLO NATAL Y ARCANO DEL AÑO PERSONAL */}
                  {snapshot.profile && snapshot.profile.natal ? (
                    <section className="p-5 rounded-2xl bg-gradient-to-r from-[#1d1036] via-[#0e071c] to-[#1a0f2e] border border-[#d4af37]/65 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold">
                            ✦ Sello Natal{snapshot.profile.name ? (" de " + snapshot.profile.name) : ""}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/45 text-[11px] text-indigo-100 font-semibold">
                            {snapshot.profile.natal.zodiac.symbol} {snapshot.profile.natal.zodiac.name} ({snapshot.profile.natal.zodiac.element})
                          </span>
                        </div>
                        {onOpenProfile && (
                          <button
                            type="button"
                            onClick={function () { onClose && onClose(); onOpenProfile(); }}
                            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                            className="px-3 py-1 rounded-full bg-white/[0.05] hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors"
                          >
                            ✎ Editar Perfil
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-amber-500/[0.08] border border-amber-300/50 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-wider text-amber-300 font-bold block">
                              ☉ Arcano Natal (Constante)
                            </span>
                            <strong style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-amber-100 block truncate">
                              {snapshot.profile.natal.natalArcana.numeral} • {snapshot.profile.natal.natalArcana.name}
                            </strong>
                            <span className="text-xs text-purple-100/85 block truncate">{snapshot.profile.natal.natalArcana.formula}</span>
                          </div>
                          <a
                            href={getGrimoireCardHref(snapshot.profile.natal.natalArcana.card || snapshot.profile.natal.natalArcana.id, false)}
                            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                            className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/60 text-amber-100 text-xs uppercase tracking-wider font-bold"
                          >
                            Códice ›
                          </a>
                        </div>

                        <div className="p-3.5 rounded-xl bg-purple-500/[0.1] border border-purple-300/50 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-wider text-purple-200 font-bold block">
                              ☽ Arcano del Año ({snapshot.profile.natal.activeSolarYear}–{snapshot.profile.natal.activeSolarYear + 1})
                            </span>
                            <strong style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-purple-100 block truncate">
                              {snapshot.profile.natal.yearArcana.numeral} • {snapshot.profile.natal.yearArcana.name}
                            </strong>
                            <span className="text-xs text-amber-200/85 block truncate">
                              {snapshot.profile.natal.isBirthdayToday ? "🎂 ¡Hoy comienza tu nuevo ciclo!" : ("Próximo ciclo en " + snapshot.profile.natal.daysUntilBirthday + " días")}
                            </span>
                          </div>
                          <a
                            href={getGrimoireCardHref(snapshot.profile.natal.yearArcana.card || snapshot.profile.natal.yearArcana.id, false)}
                            style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                            className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-300/60 text-purple-100 text-xs uppercase tracking-wider font-bold"
                          >
                            Códice ›
                          </a>
                        </div>
                      </div>

                      {snapshot.mirror.dominantElement && window.VeloPerfilConsultante && window.VeloPerfilConsultante.getCrossElementInsight && (
                        <p className="text-xs sm:text-sm text-amber-100/95 italic bg-black/30 px-3.5 py-2.5 rounded-xl border border-white/10">
                          ✦ {window.VeloPerfilConsultante.getCrossElementInsight(snapshot.profile.natal.zodiac.element, snapshot.mirror.dominantElement)}
                        </p>
                      )}
                    </section>
                  ) : (
                    onOpenProfile && (
                      <section className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1d1036] via-[#100820] to-[#1d1036] border border-[#d4af37]/55 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold block">
                            ✦ Descubrí tu Arcano Natal y tu Carta del Año
                          </span>
                          <p className="text-xs sm:text-sm text-purple-100/90">
                            Ingresá tu nombre y fecha de nacimiento (100% privado en este dispositivo) para revelar tu Arcano de vida, tu ciclo solar y cruzar tu elemento natal con tus tiradas.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={function () { onClose && onClose(); onOpenProfile(); }}
                          style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                          className="flex-shrink-0 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 text-[#09050e] text-xs uppercase tracking-wider font-black cursor-pointer hover:brightness-105 whitespace-nowrap shadow-[0_0_16px_rgba(251,191,36,0.3)]"
                        >
                          ✦ Calcular ahora ›
                        </button>
                      </section>
                    )
                  )}

                  {/* FILA 1: ARCANO RECURRENTE + RITUAL LUNAR Y HEMISFERIO */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <section className="lg:col-span-7 p-5 rounded-2xl bg-gradient-to-br from-[#190e31] via-[#0d0719] to-[#0a0514] border border-[#d4af37]/60 space-y-4">
                      <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-2.5">
                        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold">
                          ✦ Tu Arcano Recurrente
                        </span>
                        <span className="text-xs text-purple-100/85">
                          {snapshot.mirror.totalDraws} {snapshot.mirror.totalDraws === 1 ? "revelación total" : "revelaciones totales"}
                        </span>
                      </div>

                      {snapshot.mirror.topArcana.length === 0 ? (
                        <p className="text-sm sm:text-base text-purple-100/90 italic py-4">
                          Aún no registraste revelaciones en este dispositivo. Cuando hagas tu primera Carta del Día o cualquier tirada, acá aparecerá el arcano que más insiste en tu camino.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {snapshot.mirror.topArcana.map(function (item, idx) {
                            const isPrimary = idx === 0;
                            return (
                              <div
                                key={item.id}
                                className={
                                  "p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 " +
                                  (isPrimary
                                    ? "bg-amber-500/[0.09] border-amber-300/65"
                                    : "bg-white/[0.03] border-white/10")
                                }
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className={"w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-black flex-shrink-0 " + (isPrimary ? "bg-amber-400 text-black border-amber-100" : "bg-white/[0.05] text-amber-200 border-amber-400/35")}>
                                    #{idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <h3 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg font-bold text-amber-100 truncate">
                                      {item.numeral ? (item.numeral + " • ") : ""}{item.name}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-purple-100/90 truncate">
                                      Salió <strong>{item.totalDraws} {item.totalDraws === 1 ? "vez" : "veces"}</strong> • ☉ {item.solarDraws} Luz / ☽ {item.lunarDraws} Sombra
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <a
                                    href={getGrimoireCardHref(item.card || item.id, false)}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-xs uppercase tracking-wider font-bold"
                                  >
                                    Luz ›
                                  </a>
                                  <a
                                    href={getGrimoireCardHref(item.card || item.id, true)}
                                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                    className="px-2.5 py-1 rounded-lg bg-purple-950/60 hover:bg-purple-900/80 border border-purple-400/45 text-purple-200 text-xs uppercase tracking-wider font-bold"
                                  >
                                    Sombra
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    <section className="lg:col-span-5 p-5 rounded-2xl bg-[#0d0719] border border-indigo-400/45 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 border-b border-indigo-400/20 pb-2.5">
                          <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-indigo-300 font-bold flex items-center gap-1.5">
                            <GlobeIcon /> Cielo Real y Racha Lunar
                          </span>
                          <span className="text-xs text-indigo-200/90 font-semibold">
                            {snapshot.mirror.lunar.seasonName}
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5 p-3 rounded-xl bg-indigo-950/35 border border-indigo-400/30">
                          <span className="text-3xl sm:text-4xl" aria-hidden="true">{snapshot.mirror.lunar.icon}</span>
                          <div className="min-w-0">
                            <strong style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-base sm:text-lg text-amber-100 block">
                              {snapshot.mirror.lunar.name} ({snapshot.mirror.lunar.illuminationPct}%)
                            </strong>
                            <p className="text-xs sm:text-sm text-purple-100/90 italic">
                              {snapshot.mirror.lunar.hint}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-wider text-amber-200/85 block">
                            Hemisferio para fases lunares y estaciones:
                          </span>
                          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#05020a] border border-indigo-400/30">
                            {[
                              { id: "south", label: "🌎 Hemisferio Sur" },
                              { id: "north", label: "🌍 Hemisferio Norte" }
                            ].map(function (h) {
                              const activeH = snapshot.mirror.lunar.hemisphere === h.id;
                              return (
                                <button
                                  key={h.id}
                                  type="button"
                                  onClick={function () { handleToggleHemisphere(h.id); }}
                                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                                  className={
                                    "py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer " +
                                    (activeH
                                      ? "bg-indigo-400 text-[#050714]"
                                      : "text-indigo-200/85 hover:bg-white/[0.05]")
                                  }
                                >
                                  {h.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                        <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
                          <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg font-bold text-orange-300 block">
                            🔥 {snapshot.mirror.streak}
                          </span>
                          <span className="text-[11px] text-purple-100/85">Racha actual</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
                          <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg font-bold text-amber-300 block">
                            ★ {snapshot.mirror.bestStreak}
                          </span>
                          <span className="text-[11px] text-purple-100/85">Mejor racha</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
                          <span style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg font-bold text-emerald-300 block">
                            {snapshot.mirror.totalDays}
                          </span>
                          <span className="text-[11px] text-purple-100/85">Días totales</span>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* FILA 2: BRÚJULA ELEMENTAL + BALANCE LUZ / SOMBRA Y DIARIO VIVO */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <section className="p-5 rounded-2xl bg-[#0d0719] border border-amber-500/35 space-y-3.5">
                      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold">
                          ✦ Brújula Elemental
                        </span>
                        {snapshot.mirror.dominantElement && (
                          <span className={"px-2.5 py-0.5 rounded-full text-xs border font-semibold " + (ELEMENT_BADGE_STYLES[snapshot.mirror.dominantElement] || ELEMENT_BADGE_STYLES.Aire)}>
                            Domina: {snapshot.mirror.dominantElement}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {snapshot.mirror.elements.map(function (el) {
                          return (
                            <div key={el.name} className="space-y-1">
                              <div className="flex items-center justify-between text-xs sm:text-sm">
                                <span className="font-semibold text-amber-100">{el.name}</span>
                                <span className="text-purple-100/90">{el.count} ({el.pct}%)</span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-[#160b29] overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: el.pct + "%",
                                    background: ELEMENT_BAR_GRADIENTS[el.name] || ELEMENT_BAR_GRADIENTS.Aire
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <p className="text-xs sm:text-sm text-purple-100/90 italic pt-1">
                        {snapshot.mirror.elementInsight}
                      </p>
                    </section>

                    <section className="p-5 rounded-2xl bg-[#0d0719] border border-purple-400/40 space-y-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                          <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-purple-300 font-bold">
                            ☯ Balance Luz vs. Sombra
                          </span>
                          <span className="text-xs text-amber-200/90">
                            ☉ {snapshot.mirror.solarPct}% • ☽ {snapshot.mirror.lunarPct}%
                          </span>
                        </div>

                        <div className="w-full h-3 rounded-full bg-[#160b29] border border-white/10 overflow-hidden flex">
                          <div
                            className="h-full transition-all duration-500"
                            style={{ width: snapshot.mirror.solarPct + "%", background: "linear-gradient(90deg, #d97706 0%, #fde047 100%)" }}
                          />
                          <div
                            className="h-full transition-all duration-500"
                            style={{ width: snapshot.mirror.lunarPct + "%", background: "linear-gradient(90deg, #7e22ce 0%, #c084fc 100%)" }}
                          />
                        </div>

                        <p className="text-xs sm:text-sm text-purple-100/90 italic">
                          {snapshot.mirror.polarityInsight}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-emerald-300 font-bold">
                            ✦ Pulso del Diario Vivo (7 días)
                          </span>
                          {snapshot.mirror.checkInStats.total > 0 && (
                            <span className="text-xs font-bold text-emerald-200">
                              Resonancia: {snapshot.mirror.checkInStats.hitPct}%
                            </span>
                          )}
                        </div>

                        {snapshot.mirror.checkInStats.total === 0 ? (
                          <p className="text-xs sm:text-sm text-purple-100/85 italic">
                            Todavía no contrastaste lecturas en tu Diario. Cuando marques qué se cumplió (✦ ¡Acertó!, ◐ En parte o ↺ Cambió el rumbo), acá verás tu tasa real de resonancia.
                          </p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="p-2 rounded-xl bg-emerald-950/35 border border-emerald-400/35">
                              <span className="text-base font-bold text-emerald-200 block">{snapshot.mirror.checkInStats.hit}</span>
                              <span className="text-[11px] text-emerald-100/90">✦ ¡Acertó!</span>
                            </div>
                            <div className="p-2 rounded-xl bg-amber-950/35 border border-amber-400/35">
                              <span className="text-base font-bold text-amber-200 block">{snapshot.mirror.checkInStats.partial}</span>
                              <span className="text-[11px] text-amber-100/90">◐ En parte</span>
                            </div>
                            <div className="p-2 rounded-xl bg-purple-950/35 border border-purple-400/35">
                              <span className="text-base font-bold text-purple-200 block">{snapshot.mirror.checkInStats.changed}</span>
                              <span className="text-[11px] text-purple-100/90">↺ Cambió</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>

                  {/* FILA 3: RESPALDO PORTABLE DEL GRIMORIO (.JSON) */}
                  <section className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#130a24] via-[#0b0616] to-[#130a24] border border-[#d4af37]/55 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold block">
                          ✦ Respaldo Portable de tu Grimorio (100% Privado)
                        </span>
                        <p className="text-xs sm:text-sm text-purple-100/90">
                          Tus lecturas, notas, Talismanes, Racha Lunar y progreso de los 78 Arcanos viven solo en tu dispositivo. Guardá una copia <code className="px-1.5 py-0.5 rounded bg-black/50 border border-amber-400/30 text-amber-200">.json</code> antes de cambiar de celular o limpiar el navegador.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-300 text-[#09050e] text-xs uppercase tracking-wider font-black cursor-pointer hover:brightness-110 shadow-[0_0_16px_rgba(251,191,36,0.3)] transition"
                      >
                        <DownloadIcon className="w-4 h-4" /> Exportar Respaldo (.json)
                      </button>

                      <button
                        type="button"
                        onClick={function () { importInputRef.current && importInputRef.current.click(); }}
                        style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-purple-500/20 border border-purple-300/55 text-purple-100 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors"
                      >
                        <UploadIcon className="w-4 h-4" /> Importar Respaldo (.json)
                      </button>

                      <input
                        ref={importInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleImportBackupFile}
                        className="hidden"
                      />
                    </div>

                    {backupNotice && (
                      <p className={"text-xs sm:text-sm font-semibold pt-1 " + (backupNotice.ok ? "text-emerald-300" : "text-rose-300")}>
                        {backupNotice.text}
                      </p>
                    )}
                  </section>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

window.GrimorioPersonal = {
  READING_MODES: READING_MODES,
  CHECKIN_OUTCOMES: CHECKIN_OUTCOMES,
  getHemisphere: getHemisphere,
  setHemisphere: setHemisphere,
  getSeasonForDate: getSeasonForDate,
  getLunarPhaseInfo: getLunarPhaseInfo,
  getMirrorAnalytics: getMirrorAnalytics,
  exportGrimoireBackup: exportGrimoireBackup,
  importGrimoireBackup: importGrimoireBackup,
  getDailyState: getDailyState,
  claimDailyCard: claimDailyCard,
  isReadingDueForCheckIn: isReadingDueForCheckIn,
  getPendingCheckInsCount: getPendingCheckInsCount,
  saveReadingCheckIn: saveReadingCheckIn,
  recordReading: recordReading,
  getReadings: getReadings,
  updateReadingNote: updateReadingNote,
  deleteReading: deleteReading,
  getSealedActsList: getSealedActsList,
  toggleSealCompleted: toggleSealCompleted,
  releaseSeal: releaseSeal,
  getArcanaProgressList: getArcanaProgressList,
  getSummaryCounts: getSummaryCounts,
  formatArgentineDate: formatArgentineDate
};
window.GrimorioModal = GrimorioModal;
`;

(function compileGrimorioPersonal() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + GRIMORIO_PERSONAL_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Grimorio Personal v15 (Desktop Panorámico + Tu Espejo + Arcano Natal) compilado y activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de grimorio_personal.js");
  }
})();
// --- FIN DEL ARCHIVO ---
