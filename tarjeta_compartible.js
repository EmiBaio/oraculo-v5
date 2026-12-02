// ============================================================================
// ARCHIVO: tarjeta_compartible.js (v3 • Edición Triple-A 100% Legible)
// Generador AAA de Tarjetas Compartibles (100% Client-Side • HTML5 Canvas)
// - Auto-ajuste tipográfico inteligente: 0 textos cortados ni "..." en píldoras,
//   títulos, subtítulos ni talismanes (100% completo y legible en 9:16 y 16:9)
// - 2 Formatos HD: Stories / WhatsApp / TikTok (1080×1920) y X / Feed (1200×675)
// - 2 Acabados Editoriales: "Terciopelo & Oro" y "Marfil & Lacre"
// - Botones dedicados con logos oficiales: Descargar PNG, X (Twitter),
//   WhatsApp (logo oficial con teléfono) e Instagram Stories (logo oficial)
// Expone: window.VeloTarjetaCompartible
// ============================================================================

const TARJETA_COMPARTIBLE_SOURCE = `
const { useState, useEffect, useRef, useMemo, useCallback, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence } = Motion;

const SITE_BASE = "https://emibaio.github.io/oraculo-rework-v3-2/";

// --- Íconos SVG Oficiales y Limpios ---
const ShareIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>
  </svg>
);
const DownloadIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
  </svg>
);
const XBrandIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);
const WhatsAppBrandIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.031 2C6.51 2 2.02 6.486 2.02 12c0 1.763.46 3.485 1.335 5.002L2 22l5.134-1.345A9.96 9.96 0 0 0 12.031 22C17.55 22 22.04 17.514 22.04 12S17.55 2 12.031 2zm0 18.285a8.24 8.24 0 0 1-4.205-1.152l-.301-.179-3.047.798.813-2.97-.196-.312A8.234 8.234 0 0 1 3.74 12c0-4.565 3.72-8.28 8.291-8.28 4.57 0 8.29 3.715 8.29 8.28s-3.72 8.285-8.29 8.285zm4.547-6.205c-.249-.125-1.474-.727-1.702-.81-.229-.083-.395-.125-.561.125-.166.249-.644.81-.79.976-.145.166-.29.187-.54.062-.249-.125-1.052-.388-2.004-1.236-.741-.66-1.241-1.476-1.386-1.725-.145-.25-.016-.384.11-.508.111-.112.249-.291.374-.436.124-.146.166-.25.249-.416.083-.166.041-.312-.021-.436-.062-.125-.561-1.351-.769-1.85-.202-.486-.408-.42-.561-.428l-.478-.008c-.166 0-.436.062-.665.312-.228.25-.872.852-.872 2.078 0 1.226.893 2.411 1.018 2.577.124.166 1.757 2.683 4.257 3.762.595.257 1.059.41 1.421.525.597.19 1.141.163 1.571.099.479-.072 1.474-.603 1.682-1.185.207-.582.207-1.08.145-1.185-.062-.104-.228-.166-.478-.291z"/>
  </svg>
);
const InstagramBrandIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
  </svg>
);
const CheckIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
  </svg>
);
const CloseIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);

const THEMES = {
  tarot_amor: {
    bgTop: "#420e2c",
    bgMid: "#18071f",
    bgBot: "#06020a",
    accent: "#fb7185",
    accentGlow: "rgba(251,113,133,0.34)",
    ivoryAccent: "#9f1d45",
    ivoryTint: "rgba(159,29,69,0.09)",
    gold: "#f3d06b",
    soft: "#ffe4e6",
    pillBg: "rgba(251,113,133,0.14)",
    pillBorder: "rgba(251,113,133,0.52)",
    btnClass: "from-[#59122e] via-[#fb7185] to-[#59122e] text-[#11030b] border-rose-200 shadow-[0_0_24px_rgba(251,113,133,0.52)]"
  },
  cruz_simple: {
    bgTop: "#0f2950",
    bgMid: "#0a0e21",
    bgBot: "#030308",
    accent: "#38bdf8",
    accentGlow: "rgba(56,189,248,0.3)",
    ivoryAccent: "#164e78",
    ivoryTint: "rgba(22,78,120,0.09)",
    gold: "#f3d06b",
    soft: "#e0f2fe",
    pillBg: "rgba(56,189,248,0.14)",
    pillBorder: "rgba(56,189,248,0.52)",
    btnClass: "from-[#0e325c] via-[#38bdf8] to-[#0e325c] text-[#050814] border-sky-200 shadow-[0_0_24px_rgba(56,189,248,0.48)]"
  },
  sino: {
    bgTop: "#0a3327",
    bgMid: "#081417",
    bgBot: "#030608",
    accent: "#34d399",
    accentGlow: "rgba(52,211,153,0.3)",
    ivoryAccent: "#115e49",
    ivoryTint: "rgba(17,94,73,0.09)",
    gold: "#f3d06b",
    soft: "#d1fae5",
    pillBg: "rgba(52,211,153,0.14)",
    pillBorder: "rgba(52,211,153,0.52)",
    btnClass: "from-[#073326] via-[#34d399] to-[#073326] text-[#04120d] border-emerald-200 shadow-[0_0_24px_rgba(52,211,153,0.45)]"
  },
  cruz_celta: {
    bgTop: "#381f07",
    bgMid: "#130a20",
    bgBot: "#040208",
    accent: "#fbbf24",
    accentGlow: "rgba(251,191,36,0.32)",
    ivoryAccent: "#8c5712",
    ivoryTint: "rgba(140,87,18,0.09)",
    gold: "#fde047",
    soft: "#fef3c7",
    pillBg: "rgba(251,191,36,0.14)",
    pillBorder: "rgba(251,191,36,0.54)",
    btnClass: "from-[#7a5410] via-[#f3d06b] to-[#7a5410] text-[#09050e] border-amber-100 shadow-[0_0_24px_rgba(251,191,36,0.5)]"
  },
  trina: {
    bgTop: "#28114a",
    bgMid: "#0f071c",
    bgBot: "#040208",
    accent: "#c084fc",
    accentGlow: "rgba(192,132,252,0.32)",
    ivoryAccent: "#5b2186",
    ivoryTint: "rgba(91,33,134,0.09)",
    gold: "#f3d06b",
    soft: "#f3e8ff",
    pillBg: "rgba(192,132,252,0.15)",
    pillBorder: "rgba(192,132,252,0.52)",
    btnClass: "from-[#3b1566] via-[#c084fc] to-[#3b1566] text-[#0a0412] border-purple-200 shadow-[0_0_24px_rgba(192,132,252,0.48)]"
  },
  single: {
    bgTop: "#251240",
    bgMid: "#0d0719",
    bgBot: "#040208",
    accent: "#d4af37",
    accentGlow: "rgba(212,175,55,0.32)",
    ivoryAccent: "#7c5514",
    ivoryTint: "rgba(124,85,20,0.09)",
    gold: "#fde047",
    soft: "#fef9c3",
    pillBg: "rgba(212,175,55,0.14)",
    pillBorder: "rgba(212,175,55,0.55)",
    btnClass: "from-[#8c6416] via-[#f3d06b] to-[#8c6416] text-[#09050e] border-amber-100 shadow-[0_0_24px_rgba(212,175,55,0.5)]"
  }
};

let cachedGrainCanvas = null;

function getEditorialGrainPattern(ctx) {
  if (!cachedGrainCanvas) {
    const gc = document.createElement("canvas");
    gc.width = 160;
    gc.height = 160;
    const gctx = gc.getContext("2d");
    const imgData = gctx.createImageData(160, 160);
    const data = imgData.data;
    let s = 42013;
    for (let i = 0; i < data.length; i += 4) {
      s = (s * 16807) % 2147483647;
      const v = (s & 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 14;
    }
    gctx.putImageData(imgData, 0, 0);
    cachedGrainCanvas = gc;
  }
  return ctx.createPattern(cachedGrainCanvas, "repeat");
}

function makeGoldFoil(ctx, x0, y0, x1, y1, isIvory) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  if (isIvory) {
    g.addColorStop(0, "#755013");
    g.addColorStop(0.28, "#c29232");
    g.addColorStop(0.52, "#9a6c1d");
    g.addColorStop(0.78, "#d4a644");
    g.addColorStop(1, "#6b470f");
  } else {
    g.addColorStop(0, "#9b6f1c");
    g.addColorStop(0.24, "#fbe9a6");
    g.addColorStop(0.5, "#d4af37");
    g.addColorStop(0.76, "#fff5cc");
    g.addColorStop(1, "#8f6416");
  }
  return g;
}

// Limpia espacios sin cortar nunca con "..."
function normalizeText(txt) {
  return String(txt || "")
    .split(String.fromCharCode(10)).join(" ")
    .split(" ").filter(Boolean).join(" ")
    .trim();
}

// Extrae una oración completa y natural (sin truncar jamás a mitad de palabra)
function completeSentence(txt, idealMax) {
  const clean = normalizeText(txt);
  if (!clean) return "";
  if (!idealMax || clean.length <= idealMax) return clean;
  const dotIdx = clean.indexOf(".");
  if (dotIdx > 32 && dotIdx <= idealMax + 35) {
    return clean.slice(0, dotIdx + 1);
  }
  const semiIdx = clean.indexOf(";");
  if (semiIdx > 32 && semiIdx <= idealMax + 20) {
    return clean.slice(0, semiIdx) + ".";
  }
  return clean;
}

// Normaliza el Elemento a su forma limpia y completa (sin "(Escorpio...)" cortado)
function cleanRootElement(card, rawEl) {
  const probe = normalizeText((card && card.rootElement) || rawEl || (card && card.suitName) || "").toLowerCase();
  if (probe.indexOf("fuego") !== -1 || probe.indexOf("basto") !== -1) return "Fuego";
  if (probe.indexOf("agua") !== -1 || probe.indexOf("copa") !== -1) return "Agua";
  if (probe.indexOf("aire") !== -1 || probe.indexOf("espada") !== -1) return "Aire";
  if (probe.indexOf("tierra") !== -1 || probe.indexOf("oro") !== -1) return "Tierra";
  const firstWord = normalizeText(rawEl).split("(")[0].split("•")[0].trim();
  return firstWord || "Éter";
}

// Normaliza el veredicto Sí / No a un texto breve, completo y 100% legible
function cleanShortYesNo(rawYesNo, isRev) {
  const s = normalizeText(rawYesNo);
  if (!s) return isRev ? "Pausa" : "Sí";
  // Si ya es corto y completo (<= 16 caracteres), se deja intacto
  if (s.length <= 16) return s;

  const low = s.toLowerCase();
  const hasSi = low.indexOf("sí") !== -1 || low.indexOf("si ") === 0 || low === "si";
  const hasNo = low.indexOf("no ") === 0 || low.indexOf(" no ") !== -1 || low.indexOf("no,") === 0 || low.indexOf("no.") === 0;

  if (low.indexOf("cambio") !== -1 || low.indexOf("transform") !== -1 || low.indexOf("renac") !== -1) {
    return hasNo && hasSi ? "Sí al cambio" : (isRev ? "No ahora" : "Transformación");
  }
  if (low.indexOf("pausa") !== -1 || low.indexOf("espera") !== -1 || low.indexOf("todavía") !== -1 || low.indexOf("aún no") !== -1) {
    return "En pausa";
  }
  if (low.indexOf("depende") !== -1 || low.indexOf("tal vez") !== -1 || low.indexOf("neutr") !== -1 || low.indexOf("incierto") !== -1) {
    return "Depende";
  }
  if (low.indexOf("sí") === 0 || low.indexOf("si ") === 0 || low.indexOf("si,") === 0) {
    if (low.indexOf("cautela") !== -1 || low.indexOf("calma") !== -1 || low.indexOf("condic") !== -1 || low.indexOf("matiz") !== -1) {
      return "Sí con calma";
    }
    if (low.indexOf("rotundo") !== -1 || low.indexOf("claro") !== -1 || low.indexOf("absoluto") !== -1 || low.indexOf("pleno") !== -1) {
      return "Sí rotundo";
    }
    return "Sí";
  }
  if (low.indexOf("no") === 0 || low.indexOf("rotundo no") !== -1) {
    return low.indexOf("todavía") !== -1 || low.indexOf("ahora") !== -1 ? "No ahora" : "No";
  }
  if (hasSi && !hasNo) return "Sí";
  if (hasNo && !hasSi) return "No";
  return isRev ? "Revisión" : "Sí con matiz";
}

function resolveCardImagePath(card) {
  if (!card) return "";
  const prefix = (typeof window !== "undefined" && window.__VELO_BASE_PREFIX__) ? window.__VELO_BASE_PREFIX__ : "";
  if (card.slug) return prefix + "img/cartas/" + card.slug + ".webp";
  if (window.TarotRouter && typeof window.TarotRouter.getCard === "function") {
    const found = window.TarotRouter.getCard(card.id);
    if (found && found.slug) return prefix + "img/cartas/" + found.slug + ".webp";
  }
  return "";
}

function packCard(card, tag) {
  if (!card) return null;
  return {
    id: card.id,
    name: card.name || "Arcano",
    numeral: card.numeral || "",
    subtitle: card.subtitle || "",
    isReversed: Boolean(card.isReversed),
    tag: tag || "",
    imgUrl: resolveCardImagePath(card)
  };
}

// ============================================================================
// 1. EXTRACTOR UNIFICADO DE DATOS (SIN RECORTES CON "...")
// ============================================================================
function extractSharePayload(ctx) {
  if (!ctx) return null;
  const mode = ctx.spreadMode || "single";
  const theme = THEMES[mode] || THEMES.single;

  if (mode === "tarot_amor" && ctx.amorSynthesis) {
    const s = ctx.amorSynthesis;
    const items = s.items || [];
    const m = s.metrics || {};
    const heroCards = [
      packCard(items[0] && items[0].card, "I. Tu Corazón"),
      packCard(items[5] && items[5].card, "VI. Horizonte"),
      packCard(items[1] && items[1].card, s.otherName ? ("II. " + s.otherName) : "II. Su Corazón")
    ].filter(Boolean);
    const quoteRaw = (s.unspokenLetter && s.unspokenLetter.text) || (s.guide && s.guide.talismanPhrase) || s.verdict.narrativeSynthesis;
    const quote = completeSentence(quoteRaw, 185);
    const shareUrl = SITE_BASE + "tarot-del-amor.html";
    const xCopy =
      "♥ Mi lectura de Tarot del Amor: Sintonía " + m.overall + "% (" +
      (items[5] ? items[5].card.name : "") + "). " +
      "“" + quote + "” #TarotDelAmor #Tarot";

    return {
      mode: mode,
      theme: theme,
      eyebrow: "TAROT DEL AMOR • EL ESPEJO DE LOS DOS CORAZONES",
      title: normalizeText(s.verdict.arcTitle),
      subtitle: (s.situationMeta ? s.situationMeta.shortLabel : "Amor") + " • Sintonía " + m.overall + "% • " + s.lightsCount + "/6 en Luz",
      loveGauge: {
        overall: Number(m.overall) || 72,
        chemistry: Number(m.chemistry) || 75,
        reciprocity: Number(m.reciprocity) || 70,
        projection: Number(m.projection) || 74
      },
      metrics: [
        { label: "Sintonía", value: m.overall + "%" },
        { label: "Química", value: m.chemistry + "%" },
        { label: "Reciprocidad", value: m.reciprocity + "%" }
      ],
      quoteLabel: s.unspokenLetter ? "✉ Carta No Enviada" : "♥ Mantra del Corazón",
      quote: quote,
      cards: heroCards,
      filename: "velo-astral-tarot-del-amor",
      shareUrl: shareUrl,
      xCopy: xCopy,
      waCopy: xCopy + " " + shareUrl
    };
  }

  if (mode === "cruz_simple" && ctx.cruzSynthesis) {
    const s = ctx.cruzSynthesis;
    const items = s.items || [];
    const heroCards = [
      packCard(items[0] && items[0].card, "I. A Favor"),
      packCard(items[4] && items[4].card, "V. Síntesis"),
      packCard(items[3] && items[3].card, "IV. Resultado")
    ].filter(Boolean);
    const quote = completeSentence((s.plan72h && s.plan72h.talismanPhrase) || s.verdict.narrativeSynthesis, 185);
    const shareUrl = SITE_BASE + "tirada-en-cruz.html";
    const xCopy =
      "✦ Mi Tirada en Cruz (5 Cartas): " + normalizeText(s.verdict.arcTitle) +
      " • Sello " + s.reduction.numeral + " " + s.reduction.name +
      ". “" + quote + "” #Tarot #TiradaEnCruz";

    return {
      mode: mode,
      theme: theme,
      eyebrow: "LA TIRADA EN CRUZ • 5 CARTAS",
      title: normalizeText(s.verdict.arcTitle),
      subtitle: s.balance.balanceLabel + " • Sello " + s.reduction.numeral + " · " + s.reduction.name,
      metrics: [
        { label: "A Favor", value: s.balance.favorPercent + "%" },
        { label: "En Luz", value: s.lightsCount + "/5" },
        { label: "Sello", value: s.reduction.numeral + " · " + s.reduction.name }
      ],
      quoteLabel: "✦ Decreto de la Cruz",
      quote: quote,
      cards: heroCards,
      filename: "velo-astral-tirada-en-cruz",
      shareUrl: shareUrl,
      xCopy: xCopy,
      waCopy: xCopy + " " + shareUrl
    };
  }

  if (mode === "cruz_celta" && ctx.celtaSynthesis) {
    const s = ctx.celtaSynthesis;
    const items = s.items || [];
    const heroCards = [
      packCard(items[0] && items[0].card, "I. Presente"),
      packCard(items[9] && items[9].card, "X. Destino"),
      packCard(items[1] && items[1].card, "II. Desafío")
    ].filter(Boolean);
    const quote = completeSentence((s.verdict && (s.verdict.closingAdvice || s.verdict.narrativeSynthesis)) || "", 185);
    const shareUrl = SITE_BASE + "cruz-celta.html";
    const xCopy =
      "✦ Mi Cruz Celta (10 Cartas): " + normalizeText(s.verdict.arcTitle) +
      " • Destino: " + (items[9] ? items[9].card.name : "") +
      ". “" + quote + "” #Tarot #CruzCelta";

    return {
      mode: mode,
      theme: theme,
      eyebrow: "LA CRUZ CELTA • TIRADA MAESTRA DE 10 CARTAS",
      title: normalizeText(s.verdict.arcTitle),
      subtitle: (s.domainMeta ? s.domainMeta.label : "Destino") + " • " + (s.verdict.arcBadge || "10 Cartas"),
      metrics: [
        { label: "Presente", value: items[0] ? items[0].card.name : "" },
        { label: "Destino X", value: items[9] ? items[9].card.name : "" },
        { label: "En Luz", value: (s.lightsCount || 0) + "/10" }
      ],
      quoteLabel: "✦ Sentencia de la Cruz Celta",
      quote: quote,
      cards: heroCards,
      filename: "velo-astral-cruz-celta",
      shareUrl: shareUrl,
      xCopy: xCopy,
      waCopy: xCopy + " " + shareUrl
    };
  }

  if (mode === "sino" && ctx.sinoResult) {
    const r = ctx.sinoResult;
    const cardsList = Array.isArray(r.cards) ? r.cards : (r.card ? [r.card] : []);
    const heroCards = cardsList.length >= 3
      ? [packCard(cardsList[0], "I. Base"), packCard(cardsList[1], "II. Clave"), packCard(cardsList[2], "III. Cierre")]
      : [packCard(cardsList[0], cardsList[0] && cardsList[0].isReversed ? "☽ En Sombra" : "☉ En Luz")];
    const sealLabel = (r.seal && r.seal.label) || "Veredicto del Oráculo";
    const quote = completeSentence(r.answerText || r.synthesisText || r.headline || "", 185);
    const shareUrl = SITE_BASE + "tarot-si-o-no.html";
    const xCopy =
      "⚖ Mi consulta en La Balanza Sí o No: " + sealLabel +
      (cardsList[0] ? (" (" + cardsList[0].name + ")") : "") +
      ". “" + quote + "” #TarotSiONo #Tarot";

    return {
      mode: mode,
      theme: theme,
      eyebrow: "LA BALANZA SÍ O NO • VEREDICTO ORACULAR",
      title: normalizeText(sealLabel),
      subtitle: (r.domainMeta ? r.domainMeta.label : "Consulta") + " • " + (cardsList[0] ? cardsList[0].name : ""),
      metrics: [
        { label: "Veredicto", value: cleanShortYesNo(sealLabel, cardsList[0] && cardsList[0].isReversed) },
        { label: "Cartas", value: String(cardsList.length) },
        { label: "Polaridad", value: cardsList[0] && cardsList[0].isReversed ? "☽ Sombra" : "☉ Luz" }
      ],
      quoteLabel: "⚖ Respuesta del Oráculo",
      quote: quote,
      cards: heroCards.filter(Boolean),
      filename: "velo-astral-si-o-no",
      shareUrl: shareUrl,
      xCopy: xCopy,
      waCopy: xCopy + " " + shareUrl
    };
  }

  if (mode === "trina" && Array.isArray(ctx.trinaCards) && ctx.trinaCards.length === 3) {
    const tc = ctx.trinaCards;
    const synth = (window.TrinaOracleEngine && window.TrinaOracleEngine.buildTriadSynthesis)
      ? window.TrinaOracleEngine.buildTriadSynthesis(tc[0], tc[1], tc[2], false)
      : null;
    const title = (synth && synth.verdict && synth.verdict.arcTitle) || (tc[0].name + " → " + tc[2].name);
    const quote = completeSentence((synth && synth.verdict && (synth.verdict.closingAdvice || synth.verdict.narrativeSynthesis)) || tc[2].counsel || "", 185);
    const shareUrl = SITE_BASE;
    const xCopy =
      "☾ El Hilo de las Tres Lunas: " + tc[0].name + " → " + tc[1].name + " → " + tc[2].name +
      ". “" + quote + "” #Tarot #TresLunas";

    return {
      mode: mode,
      theme: theme,
      eyebrow: "EL HILO DE LAS TRES LUNAS • PASADO · PRESENTE · FUTURO",
      title: normalizeText(title),
      subtitle: tc[0].name + " • " + tc[1].name + " • " + tc[2].name,
      metrics: [
        { label: "Pasado", value: tc[0].name },
        { label: "Presente", value: tc[1].name },
        { label: "Futuro", value: tc[2].name }
      ],
      quoteLabel: "☾ Consejo del Destino",
      quote: quote,
      cards: [
        packCard(tc[0], "I. Pasado"),
        packCard(tc[1], "II. Presente"),
        packCard(tc[2], "III. Futuro")
      ].filter(Boolean),
      filename: "velo-astral-tres-lunas",
      shareUrl: shareUrl,
      xCopy: xCopy,
      waCopy: xCopy + " " + shareUrl
    };
  }

  if (ctx.revealedCard) {
    const c = ctx.revealedCard;
    const isRev = Boolean(c.isReversed);
    const corr = c.correspondences || {};
    const act = c.theAlchemy || c.actionOracle || {};
    const quote = completeSentence(act.talismanPhrase || c.oracleVoice || c.counsel || c.meaning || "", 185);
    const rootEl = cleanRootElement(c, corr.element);
    const shortYN = cleanShortYesNo(corr.yesNo || c.yesNo, isRev);
    const shareUrl = SITE_BASE;
    const xCopy =
      "✦ Mi carta de hoy en el Oráculo del Velo Astral: " + c.name +
      (isRev ? " (En Sombra)" : " (En Luz)") + ". " +
      "“" + quote + "” #Tarot #OraculoDelVeloAstral";

    return {
      mode: "single",
      theme: theme,
      eyebrow: c.type === "minor" ? ("ARCANO MENOR • " + (c.suitName || "").toUpperCase()) : ("ARCANO MAYOR " + (c.numeral || "")),
      title: c.name + (isRev ? " (En Sombra)" : ""),
      subtitle: (c.subtitle || "Mensaje del Oráculo") + " • " + (isRev ? "☽ Faz Lunar" : "☉ Faz Solar"),
      metrics: [
        { label: "Elemento", value: rootEl },
        { label: "Polaridad", value: isRev ? "☽ Sombra" : "☉ Luz" },
        { label: "Sí / No", value: shortYN }
      ],
      quoteLabel: "✦ Talismán del Arcano",
      quote: quote,
      cards: [packCard(c, isRev ? "☽ En Sombra" : "☉ En Luz")].filter(Boolean),
      filename: "velo-astral-" + (c.slug || String(c.id || "arcano")),
      shareUrl: shareUrl,
      xCopy: xCopy,
      waCopy: xCopy + " " + shareUrl
    };
  }

  return null;
}

// ============================================================================
// 2. MOTOR DE AUTO-AJUSTE TIPOGRÁFICO (100% LEGIBLE, CERO RECORTES "...")
// ============================================================================
function loadImageSafe(url, useCors) {
  return new Promise(function (resolve) {
    if (!url) return resolve(null);
    const img = new Image();
    if (useCors) img.crossOrigin = "anonymous";
    let done = false;
    const finish = function (val) {
      if (done) return;
      done = true;
      resolve(val);
    };
    const timer = setTimeout(function () { finish(null); }, 3500);
    img.onload = function () { clearTimeout(timer); finish(img); };
    img.onerror = function () { clearTimeout(timer); finish(null); };
    img.src = url;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// Envuelve texto completo en todas las líneas necesarias (SIN perder palabras ni meter "...")
function wrapWordsFull(ctx, text, maxWidth) {
  const words = normalizeText(text).split(" ").filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = current + " " + words[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

// Encuentra el tamaño máximo de fuente que permite mostrar el 100% del texto en <= maxLines y <= maxHeight
function fitParagraph(ctx, text, fontStylePrefix, fontFamily, maxWidth, maxHeight, startSize, minSize, maxLines, lineRatio) {
  const ratio = lineRatio || 1.32;
  let chosenSize = minSize;
  let chosenLines = [];
  for (let sz = startSize; sz >= minSize; sz -= 1) {
    ctx.font = fontStylePrefix + " " + sz + "px " + fontFamily;
    const lines = wrapWordsFull(ctx, text, maxWidth);
    const widest = lines.reduce(function (m, ln) { return Math.max(m, ctx.measureText(ln).width); }, 0);
    const totalH = lines.length * sz * ratio;
    if (lines.length <= maxLines && widest <= maxWidth + 1 && totalH <= maxHeight) {
      chosenSize = sz;
      chosenLines = lines;
      break;
    }
    chosenSize = sz;
    chosenLines = lines;
  }
  ctx.font = fontStylePrefix + " " + chosenSize + "px " + fontFamily;
  return {
    size: chosenSize,
    lineHeight: Math.round(chosenSize * ratio),
    lines: chosenLines
  };
}

// Dibuja una línea única que reduce automáticamente el tamaño si supera maxWidth (cero cortes)
function drawFittedSingleLine(ctx, text, x, y, maxWidth, fontPrefix, fontFamily, startSize, minSize) {
  let sz = startSize;
  while (sz > minSize) {
    ctx.font = fontPrefix + " " + sz + "px " + fontFamily;
    if (ctx.measureText(text).width <= maxWidth) break;
    sz -= 1;
  }
  ctx.font = fontPrefix + " " + sz + "px " + fontFamily;
  ctx.fillText(text, x, y);
  return sz;
}

// Dibuja el valor dentro de una píldora (1 o 2 líneas centradas verticalmente, 100% completo)
function drawMetricPill(ctx, label, value, x, y, w, h, foil, accentCol, inkTitle, isIvory, isX) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, isX ? 14 : 20);
  ctx.fillStyle = isIvory ? "rgba(255,252,245,0.9)" : "rgba(16,8,28,0.84)";
  ctx.fill();
  ctx.strokeStyle = foil;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = isX ? 1.5 : 1.8;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Etiqueta superior
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = accentCol;
  drawFittedSingleLine(
    ctx,
    String(label || "").toUpperCase(),
    x + w / 2,
    y + (isX ? 25 : 38),
    w - 20,
    "700",
    "'Plus Jakarta Sans', system-ui, sans-serif",
    isX ? 13 : 18,
    10
  );

  // Valor auto-ajustado (1 o 2 líneas si el nombre de la carta es largo)
  const valZoneTop = y + (isX ? 32 : 48);
  const valZoneH = h - (isX ? 38 : 58);
  const fit = fitParagraph(
    ctx,
    String(value || ""),
    "700",
    "'Cinzel', Georgia, serif",
    w - 22,
    valZoneH,
    isX ? 20 : 28,
    isX ? 13 : 17,
    2,
    1.18
  );

  ctx.fillStyle = inkTitle;
  ctx.textBaseline = "middle";
  const blockH = fit.lines.length * fit.lineHeight;
  const startY = valZoneTop + (valZoneH - blockH) / 2 + fit.lineHeight / 2;
  fit.lines.forEach(function (ln, idx) {
    ctx.fillText(ln, x + w / 2, startY + idx * fit.lineHeight);
  });
  ctx.textBaseline = "alphabetic";
  ctx.restore();
}

function drawDiamondStar(ctx, cx, cy, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r * 0.85, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r * 0.85, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCornerFlourish(ctx, x, y, sx, sy, foilStroke, accentColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = foilStroke;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 46);
  ctx.lineTo(0, 12);
  ctx.quadraticCurveTo(0, 0, 12, 0);
  ctx.lineTo(46, 0);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.moveTo(10, 34);
  ctx.lineTo(10, 16);
  ctx.quadraticCurveTo(10, 10, 16, 10);
  ctx.lineTo(34, 10);
  ctx.stroke();

  drawDiamondStar(ctx, 16, 16, 6.5, accentColor, 0.9);
  ctx.restore();
}

function drawAstrolabe(ctx, cx, cy, radius, foilStroke, accentColor, isIvory) {
  ctx.save();
  ctx.translate(cx, cy);

  const rayCount = 24;
  for (let r = 0; r < rayCount; r++) {
    const a = (r / rayCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    const rg = ctx.createLinearGradient(0, 0, radius * 1.25, 0);
    rg.addColorStop(0, isIvory ? "rgba(154,108,29,0.09)" : "rgba(253,224,71,0.09)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius * 1.25, -radius * 0.045);
    ctx.lineTo(radius * 1.25, radius * 0.045);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = foilStroke;
  ctx.globalAlpha = isIvory ? 0.24 : 0.22;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2); ctx.stroke();

  ctx.setLineDash([4, 8]);
  ctx.globalAlpha = 0.28;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.74, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 72; i++) {
    const ang = (i / 72) * Math.PI * 2;
    const isMajorTick = i % 6 === 0;
    const innerR = isMajorTick ? radius * 0.89 : radius * 0.94;
    ctx.globalAlpha = isMajorTick ? (isIvory ? 0.42 : 0.46) : 0.2;
    ctx.lineWidth = isMajorTick ? 2.2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * innerR, Math.sin(ang) * innerR);
    ctx.lineTo(Math.cos(ang) * radius, Math.sin(ang) * radius);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.21;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-radius * 1.08, 0); ctx.lineTo(radius * 1.08, 0);
  ctx.moveTo(0, -radius * 1.08); ctx.lineTo(0, radius * 1.08);
  ctx.stroke();

  [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(function (ang) {
    drawDiamondStar(ctx, Math.cos(ang) * radius, Math.sin(ang) * radius, 7, accentColor, isIvory ? 0.5 : 0.65);
  });

  ctx.restore();
}

function drawLuxuryBackdropAndFrame(ctx, W, H, theme, finish, isX) {
  const isIvory = finish === "ivory";
  const foil = makeGoldFoil(ctx, 0, 0, W, H, isIvory);
  const accentCol = isIvory ? theme.ivoryAccent : theme.accent;

  if (isIvory) {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.28, 30, W * 0.5, H * 0.5, Math.max(W, H) * 0.88);
    bg.addColorStop(0, "#fdf9f0");
    bg.addColorStop(0.58, "#f3e8d4");
    bg.addColorStop(1, "#e1d0b3");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const wash = ctx.createRadialGradient(isX ? W * 0.26 : W * 0.5, isX ? H * 0.5 : H * 0.43, 15, isX ? W * 0.26 : W * 0.5, isX ? H * 0.5 : H * 0.43, Math.min(W, H) * 0.52);
    wash.addColorStop(0, theme.ivoryTint);
    wash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
  } else {
    const bg = ctx.createRadialGradient(isX ? W * 0.28 : W * 0.5, isX ? H * 0.46 : H * 0.28, 24, W * 0.5, H * 0.5, Math.max(W, H) * 0.88);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(0.5, theme.bgMid);
    bg.addColorStop(1, theme.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const haloCx = isX ? W * 0.24 : W * 0.5;
    const haloCy = isX ? H * 0.5 : H * 0.43;
    const halo = ctx.createRadialGradient(haloCx, haloCy, 12, haloCx, haloCy, Math.min(W, H) * 0.46);
    halo.addColorStop(0, theme.accentGlow);
    halo.addColorStop(0.55, "rgba(212,175,55,0.08)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    let seed = 1337;
    const rnd = function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 95; i++) {
      const sx = rnd() * W;
      const sy = rnd() * H;
      const sr = 0.7 + rnd() * 1.9;
      if (i % 13 === 0) {
        drawDiamondStar(ctx, sx, sy, 4.5 + rnd() * 4.5, i % 26 === 0 ? theme.gold : theme.soft, 0.35 + rnd() * 0.45);
      } else {
        ctx.fillStyle = i % 5 === 0 ? theme.gold : "rgba(255,250,238,0.75)";
        ctx.globalAlpha = 0.14 + rnd() * 0.48;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  const astroCx = isX ? W * 0.235 : W * 0.5;
  const astroCy = isX ? H * 0.5 : H * 0.435;
  const astroR = isX ? 250 : 395;
  drawAstrolabe(ctx, astroCx, astroCy, astroR, foil, accentCol, isIvory);

  const grain = getEditorialGrainPattern(ctx);
  if (grain) {
    ctx.save();
    ctx.globalAlpha = isIvory ? 0.38 : 0.28;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  const pad = isX ? 24 : 38;
  ctx.save();
  ctx.strokeStyle = foil;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 26);
  ctx.stroke();

  ctx.strokeStyle = foil;
  ctx.globalAlpha = isIvory ? 0.45 : 0.4;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, pad + 11, pad + 11, W - (pad + 11) * 2, H - (pad + 11) * 2, 20);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const cfPad = pad + 16;
  drawCornerFlourish(ctx, cfPad, cfPad, 1, 1, foil, accentCol);
  drawCornerFlourish(ctx, W - cfPad, cfPad, -1, 1, foil, accentCol);
  drawCornerFlourish(ctx, cfPad, H - cfPad, 1, -1, foil, accentCol);
  drawCornerFlourish(ctx, W - cfPad, H - cfPad, -1, -1, foil, accentCol);
  ctx.restore();
}

function drawMuseumCardPlate(ctx, cardInfo, img, cx, cy, w, h, angleDeg, theme, finish, isPrimary) {
  const isIvory = finish === "ivory";
  const foil = makeGoldFoil(ctx, -w / 2, -h / 2, w / 2, h / 2, isIvory);
  const accentCol = isIvory ? theme.ivoryAccent : theme.accent;

  ctx.save();
  ctx.translate(cx, cy);
  if (angleDeg) ctx.rotate((angleDeg * Math.PI) / 180);

  ctx.save();
  ctx.shadowColor = isIvory ? "rgba(32,16,8,0.34)" : (isPrimary ? theme.accentGlow : "rgba(0,0,0,0.92)");
  ctx.shadowBlur = isPrimary ? 44 : 28;
  ctx.shadowOffsetY = isPrimary ? 18 : 12;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = isIvory ? "#fcf7ec" : "#0b0614";
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = isIvory ? "#f7efe0" : "#0d0718";
  ctx.fill();

  const inset = isPrimary ? 8 : 6;
  ctx.save();
  drawRoundedRect(ctx, -w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2, 12);
  ctx.clip();

  if (img) {
    if (cardInfo.isReversed) {
      ctx.save();
      ctx.rotate(Math.PI);
      ctx.drawImage(img, -w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2);
      ctx.restore();
    } else {
      ctx.drawImage(img, -w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2);
    }
  } else {
    const cg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    if (isIvory) {
      cg.addColorStop(0, "#fcf8ef");
      cg.addColorStop(0.55, "#efe2ca");
      cg.addColorStop(1, "#dfd0b2");
    } else {
      cg.addColorStop(0, theme.bgTop);
      cg.addColorStop(0.55, "#120822");
      cg.addColorStop(1, "#06020b");
    }
    ctx.fillStyle = cg;
    ctx.fillRect(-w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2);

    ctx.strokeStyle = foil;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -h * 0.08, w * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -h * 0.08, w * 0.23, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.fillStyle = foil;
    ctx.font = "700 " + Math.round(w * 0.17) + "px 'Cinzel', Georgia, serif";
    ctx.fillText(cardInfo.numeral || "✦", 0, -h * 0.02);

    ctx.fillStyle = isIvory ? "#261522" : "#fffbeb";
    const nmFit = fitParagraph(ctx, cardInfo.name, "700", "'Cinzel', Georgia, serif", w - 34, h * 0.32, Math.round(w * 0.09), 13, 3, 1.2);
    nmFit.lines.forEach(function (ln, li) {
      ctx.fillText(ln, 0, h * 0.15 + li * nmFit.lineHeight);
    });

    ctx.fillStyle = accentCol;
    ctx.font = "700 " + Math.round(w * 0.056) + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(cardInfo.isReversed ? "☽ EN SOMBRA" : "☉ EN LUZ", 0, h * 0.4);
  }

  const sheen = ctx.createLinearGradient(-w * 0.6, -h * 0.55, w * 0.45, h * 0.35);
  sheen.addColorStop(0, "rgba(255,255,255,0.22)");
  sheen.addColorStop(0.35, "rgba(255,250,235,0.06)");
  sheen.addColorStop(0.52, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(0,0,0,0.16)");
  ctx.fillStyle = sheen;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();

  ctx.strokeStyle = cardInfo.isReversed ? (isIvory ? "#6d28d9" : "#c084fc") : foil;
  ctx.lineWidth = isPrimary ? 3.8 : 2.6;
  drawRoundedRect(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 17);
  ctx.stroke();

  ctx.strokeStyle = foil;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, -w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (cardInfo.tag) {
    const tagTxt = normalizeText(cardInfo.tag).toUpperCase();
    const maxPillW = w + 24;
    let fontSize = Math.max(13, Math.round(w * 0.062));
    ctx.font = "700 " + fontSize + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    while (fontSize > 10 && ctx.measureText(tagTxt).width + 26 > maxPillW) {
      fontSize -= 1;
      ctx.font = "700 " + fontSize + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    }
    const tw = Math.min(maxPillW, ctx.measureText(tagTxt).width + 28);
    const th = Math.max(28, Math.round(w * 0.11));
    const ty = h / 2 + 12;

    drawRoundedRect(ctx, -tw / 2, ty, tw, th, th / 2);
    ctx.fillStyle = isIvory ? (isPrimary ? "#2b1623" : "rgba(253,248,238,0.95)") : (isPrimary ? "rgba(26,14,40,0.95)" : "rgba(12,6,22,0.9)");
    ctx.fill();
    ctx.strokeStyle = isPrimary ? foil : accentCol;
    ctx.lineWidth = isPrimary ? 1.8 : 1.3;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isIvory ? (isPrimary ? "#fde68a" : "#3a2130") : (isPrimary ? "#fef08a" : theme.soft);
    ctx.fillText(tagTxt, 0, ty + th / 2 + 1);
    ctx.textBaseline = "alphabetic";
  }

  ctx.restore();
}

function drawLoveGaugePanel(ctx, gauge, x, y, w, h, theme, finish) {
  const isIvory = finish === "ivory";
  const foil = makeGoldFoil(ctx, x, y, x + w, y + h, isIvory);
  const accentCol = isIvory ? theme.ivoryAccent : theme.accent;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = isIvory ? "rgba(255,252,245,0.86)" : "rgba(16,7,28,0.8)";
  ctx.fill();
  ctx.strokeStyle = foil;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.globalAlpha = 1;

  const rCx = x + 116;
  const rCy = y + h / 2;
  const rad = 64;

  ctx.beginPath();
  ctx.arc(rCx, rCy, rad, 0, Math.PI * 2);
  ctx.strokeStyle = isIvory ? "rgba(159,29,69,0.16)" : "rgba(255,255,255,0.12)";
  ctx.lineWidth = 12;
  ctx.stroke();

  const startA = -Math.PI / 2;
  const endA = startA + (Math.max(10, Math.min(100, gauge.overall)) / 100) * Math.PI * 2;
  const arcGrad = ctx.createLinearGradient(rCx - rad, rCy - rad, rCx + rad, rCy + rad);
  arcGrad.addColorStop(0, accentCol);
  arcGrad.addColorStop(1, isIvory ? "#c29232" : "#fde047");
  ctx.beginPath();
  ctx.arc(rCx, rCy, rad, startA, endA);
  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = isIvory ? "#26121e" : "#fffbeb";
  ctx.font = "700 36px 'Cinzel', Georgia, serif";
  ctx.fillText(gauge.overall + "%", rCx, rCy + 8);
  ctx.fillStyle = accentCol;
  ctx.font = "700 13px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("SINTONÍA", rCx, rCy + 30);

  const barsX = x + 216;
  const barsW = w - 252;
  const rows = [
    { label: "QUÍMICA AFECTIVA", val: gauge.chemistry, c1: accentCol, c2: isIvory ? "#c29232" : "#fde047" },
    { label: "RECIPROCIDAD REAL", val: gauge.reciprocity, c1: isIvory ? "#7c2d64" : "#f472b6", c2: accentCol },
    { label: "PROYECCIÓN DEL VÍNCULO", val: gauge.projection, c1: isIvory ? "#9a6c1d" : "#f59e0b", c2: isIvory ? "#15803d" : "#34d399" }
  ];

  rows.forEach(function (row, idx) {
    const ry = y + 34 + idx * 52;
    ctx.textAlign = "left";
    ctx.fillStyle = isIvory ? "#59384a" : theme.soft;
    ctx.font = "700 16px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(row.label, barsX, ry);

    ctx.textAlign = "right";
    ctx.fillStyle = isIvory ? "#26121e" : "#fef3c7";
    ctx.font = "700 18px 'Cinzel', Georgia, serif";
    ctx.fillText(row.val + "%", barsX + barsW, ry);

    const trackY = ry + 11;
    drawRoundedRect(ctx, barsX, trackY, barsW, 13, 6.5);
    ctx.fillStyle = isIvory ? "rgba(38,18,30,0.1)" : "rgba(255,255,255,0.1)";
    ctx.fill();

    const fillW = Math.max(24, Math.round((Math.max(10, Math.min(100, row.val)) / 100) * barsW));
    const bgBar = ctx.createLinearGradient(barsX, trackY, barsX + fillW, trackY);
    bgBar.addColorStop(0, row.c1);
    bgBar.addColorStop(1, row.c2);
    drawRoundedRect(ctx, barsX, trackY, fillW, 13, 6.5);
    ctx.fillStyle = bgBar;
    ctx.fill();
  });

  ctx.restore();
}

function drawOrnamentalDivider(ctx, cx, y, halfW, foil, accentCol) {
  ctx.save();
  ctx.strokeStyle = foil;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, y);
  ctx.lineTo(cx - 20, y);
  ctx.moveTo(cx + 20, y);
  ctx.lineTo(cx + halfW, y);
  ctx.stroke();
  drawDiamondStar(ctx, cx, y, 8, accentCol, 0.95);
  ctx.restore();
}

async function renderTarotShareCanvas(canvas, payload, format, finish, forceVectorOnly) {
  if (!canvas || !payload) return;
  const isX = format === "xpost";
  const isIvory = finish === "ivory";
  const W = isX ? 1200 : 1080;
  const H = isX ? 675 : 1920;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const theme = payload.theme;
  const foil = makeGoldFoil(ctx, 0, 0, W, H, isIvory);
  const accentCol = isIvory ? theme.ivoryAccent : theme.accent;
  const inkTitle = isIvory ? "#22111d" : "#fef3c7";
  const inkBody = isIvory ? "#3d2633" : "#fffbeb";
  const inkSub = isIvory ? "#634252" : theme.soft;

  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 550); })]);
  }

  const useCors = typeof window !== "undefined" && window.location && window.location.protocol !== "file:";
  const loadedImgs = forceVectorOnly
    ? payload.cards.map(function () { return null; })
    : await Promise.all(payload.cards.map(function (c) { return loadImageSafe(c.imgUrl, useCors); }));

  drawLuxuryBackdropAndFrame(ctx, W, H, theme, finish, isX);

  if (!isX) {
    // =====================================================================
    // LAYOUT VERTICAL TRIPLE-A 1080 × 1920 (STORIES / WHATSAPP / TIKTOK)
    // =====================================================================
    ctx.textAlign = "center";

    // Píldora superior de modalidad (auto-ajustada)
    const ebTxt = "✦  " + payload.eyebrow + "  ✦";
    let ebFont = 20;
    ctx.font = "700 " + ebFont + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    while (ebFont > 14 && ctx.measureText(ebTxt).width + 52 > W - 140) {
      ebFont -= 1;
      ctx.font = "700 " + ebFont + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    }
    const ebW = Math.min(W - 140, ctx.measureText(ebTxt).width + 52);
    drawRoundedRect(ctx, (W - ebW) / 2, 90, ebW, 44, 22);
    ctx.fillStyle = isIvory ? "rgba(255,252,245,0.88)" : theme.pillBg;
    ctx.fill();
    ctx.strokeStyle = isIvory ? foil : theme.pillBorder;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = accentCol;
    ctx.textBaseline = "middle";
    ctx.fillText(ebTxt, W / 2, 113);
    ctx.textBaseline = "alphabetic";

    // Título principal auto-ajustado (cero recortes)
    const tFit = fitParagraph(ctx, payload.title, "700", "'Cinzel', Georgia, serif", W - 160, 140, 50, 32, 2, 1.22);
    ctx.fillStyle = inkTitle;
    tFit.lines.forEach(function (ln, idx) {
      ctx.fillText(ln, W / 2, 196 + idx * tFit.lineHeight);
    });

    const afterTitleY = 196 + tFit.lines.length * tFit.lineHeight + 8;
    ctx.fillStyle = inkSub;
    drawFittedSingleLine(ctx, payload.subtitle, W / 2, afterTitleY, W - 150, "600", "'Plus Jakarta Sans', system-ui, sans-serif", 25, 17);

    drawOrnamentalDivider(ctx, W / 2, afterTitleY + 26, 175, foil, accentCol);

    // Escenario de Cartas en Abanico 3D
    const stageCenterY = afterTitleY + 370;
    if (payload.cards.length === 1) {
      drawMuseumCardPlate(ctx, payload.cards[0], loadedImgs[0], W / 2, stageCenterY, 392, 678, 0, theme, finish, true);
    } else {
      if (payload.cards[0]) {
        drawMuseumCardPlate(ctx, payload.cards[0], loadedImgs[0], W / 2 - 278, stageCenterY + 36, 258, 448, -7.5, theme, finish, false);
      }
      if (payload.cards[2]) {
        drawMuseumCardPlate(ctx, payload.cards[2], loadedImgs[2], W / 2 + 278, stageCenterY + 36, 258, 448, 7.5, theme, finish, false);
      }
      if (payload.cards[1]) {
        drawMuseumCardPlate(ctx, payload.cards[1], loadedImgs[1], W / 2, stageCenterY - 22, 314, 546, 0, theme, finish, true);
      }
    }

    // Bloque de Métricas
    const metricsTop = 1142;
    if (payload.mode === "tarot_amor" && payload.loveGauge) {
      drawLoveGaugePanel(ctx, payload.loveGauge, 88, metricsTop, W - 176, 192, theme, finish);
    } else {
      const metrics = (payload.metrics || []).slice(0, 3);
      if (metrics.length > 0) {
        const pw = 286;
        const ph = 122;
        const pGap = 22;
        const pStartX = (W - (pw * metrics.length + pGap * (metrics.length - 1))) / 2;
        const pY = metricsTop + 32;
        metrics.forEach(function (mt, idx) {
          drawMetricPill(ctx, mt.label, mt.value, pStartX + idx * (pw + pGap), pY, pw, ph, foil, accentCol, inkTitle, isIvory, false);
        });
      }
    }

    // Caja de Cita / Talismán (auto-ajustada 100% legible, cero cortes)
    const boxX = 88;
    const boxY = 1368;
    const boxW = W - 176;
    const boxH = 312;
    ctx.save();
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 26);
    ctx.fillStyle = isIvory ? "rgba(255,252,245,0.92)" : "rgba(12,6,22,0.88)";
    ctx.fill();
    ctx.strokeStyle = foil;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.fillStyle = isIvory ? theme.ivoryAccent : theme.gold;
    drawFittedSingleLine(ctx, String(payload.quoteLabel || "✦ MENSAJE DEL ORÁCULO").toUpperCase(), W / 2, boxY + 48, boxW - 70, "700", "'Plus Jakarta Sans', system-ui, sans-serif", 21, 15);

    drawOrnamentalDivider(ctx, W / 2, boxY + 70, 110, foil, accentCol);

    const qZoneTop = boxY + 86;
    const qZoneH = boxH - 108;
    const qFit = fitParagraph(ctx, "“" + payload.quote + "”", "italic", "'Lora', Georgia, serif", boxW - 88, qZoneH, 34, 21, 5, 1.34);
    ctx.fillStyle = inkBody;
    ctx.textBaseline = "middle";
    const qBlockH = qFit.lines.length * qFit.lineHeight;
    const qStartY = qZoneTop + (qZoneH - qBlockH) / 2 + qFit.lineHeight / 2;
    qFit.lines.forEach(function (ln, li) {
      ctx.fillText(ln, W / 2, qStartY + li * qFit.lineHeight);
    });
    ctx.textBaseline = "alphabetic";
    ctx.restore();

    // Sello de Marca y Pie
    ctx.textAlign = "center";
    ctx.fillStyle = foil;
    ctx.font = "700 30px 'Cinzel', Georgia, serif";
    ctx.fillText("✦   ORÁCULO DEL VELO ASTRAL   ✦", W / 2, 1762);
    ctx.fillStyle = inkSub;
    ctx.globalAlpha = 0.85;
    ctx.font = "600 21px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("Tarot Interactivo 2.5D Gratis • 78 Arcanos Rider-Waite-Smith", W / 2, 1806);
    ctx.globalAlpha = 1;
  } else {
    // =====================================================================
    // LAYOUT HORIZONTAL TRIPLE-A 1200 × 675 (X / TWITTER FEED 16:9)
    // =====================================================================
    if (payload.cards.length === 1) {
      drawMuseumCardPlate(ctx, payload.cards[0], loadedImgs[0], 246, H / 2 - 8, 260, 452, -2, theme, finish, true);
    } else {
      const fanCx = 276;
      const fanCy = H / 2 + 2;
      if (payload.cards[0]) {
        drawMuseumCardPlate(ctx, payload.cards[0], loadedImgs[0], fanCx - 134, fanCy + 20, 150, 260, -8.5, theme, finish, false);
      }
      if (payload.cards[2]) {
        drawMuseumCardPlate(ctx, payload.cards[2], loadedImgs[2], fanCx + 134, fanCy + 20, 150, 260, 8.5, theme, finish, false);
      }
      if (payload.cards[1]) {
        drawMuseumCardPlate(ctx, payload.cards[1], loadedImgs[1], fanCx, fanCy - 18, 190, 330, 0, theme, finish, true);
      }
    }

    const rightX = payload.cards.length === 1 ? 436 : 518;
    const rightW = W - rightX - 60;
    ctx.textAlign = "left";

    ctx.fillStyle = accentCol;
    drawFittedSingleLine(ctx, "✦  " + payload.eyebrow, rightX, 94, rightW, "700", "'Plus Jakarta Sans', system-ui, sans-serif", 16, 12);

    const xTitleFit = fitParagraph(ctx, payload.title, "700", "'Cinzel', Georgia, serif", rightW, 92, 36, 23, 2, 1.2);
    ctx.fillStyle = inkTitle;
    xTitleFit.lines.forEach(function (ln, idx) {
      ctx.fillText(ln, rightX, 142 + idx * xTitleFit.lineHeight);
    });

    const subY = 142 + xTitleFit.lines.length * xTitleFit.lineHeight + 6;
    ctx.fillStyle = inkSub;
    drawFittedSingleLine(ctx, payload.subtitle, rightX, subY, rightW, "600", "'Plus Jakarta Sans', system-ui, sans-serif", 18, 13);

    // 3 Píldoras auto-ajustadas (más altas y 100% legibles sin ningún "...")
    const mList = (payload.metrics || []).slice(0, 3);
    const pillY = subY + 20;
    const pillH = 84;
    const pillGap = 12;
    const pillW = Math.floor((rightW - pillGap * Math.max(0, mList.length - 1)) / Math.max(1, mList.length));
    mList.forEach(function (mt, idx) {
      drawMetricPill(ctx, mt.label, mt.value, rightX + idx * (pillW + pillGap), pillY, pillW, pillH, foil, accentCol, inkTitle, isIvory, true);
    });

    // Caja de cita auto-ajustada
    const qBoxY = pillY + pillH + 18;
    const qBoxH = H - qBoxY - 88;
    ctx.save();
    drawRoundedRect(ctx, rightX, qBoxY, rightW, qBoxH, 18);
    ctx.fillStyle = isIvory ? "rgba(255,252,245,0.92)" : "rgba(12,6,22,0.88)";
    ctx.fill();
    ctx.strokeStyle = foil;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = "left";
    ctx.fillStyle = isIvory ? theme.ivoryAccent : theme.gold;
    drawFittedSingleLine(ctx, String(payload.quoteLabel || "✦ MENSAJE DEL ORÁCULO").toUpperCase(), rightX + 24, qBoxY + 32, rightW - 48, "700", "'Plus Jakarta Sans', system-ui, sans-serif", 14, 11);

    const xqTop = qBoxY + 46;
    const xqH = qBoxH - 60;
    const xqFit = fitParagraph(ctx, "“" + payload.quote + "”", "italic", "'Lora', Georgia, serif", rightW - 48, xqH, 23, 15, 5, 1.32);
    ctx.fillStyle = inkBody;
    ctx.textBaseline = "middle";
    const xqBlockH = xqFit.lines.length * xqFit.lineHeight;
    const xqStartY = xqTop + (xqH - xqBlockH) / 2 + xqFit.lineHeight / 2;
    xqFit.lines.forEach(function (ln, li) {
      ctx.fillText(ln, rightX + 24, xqStartY + li * xqFit.lineHeight);
    });
    ctx.textBaseline = "alphabetic";
    ctx.restore();

    // Footer de marca
    ctx.textAlign = "left";
    ctx.fillStyle = foil;
    ctx.font = "700 20px 'Cinzel', Georgia, serif";
    ctx.fillText("✦ ORÁCULO DEL VELO ASTRAL", rightX, H - 50);
    ctx.textAlign = "right";
    ctx.fillStyle = inkSub;
    ctx.globalAlpha = 0.85;
    ctx.font = "600 15px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("Tarot Gratis 2.5D • 78 Arcanos", W - 60, H - 50);
    ctx.globalAlpha = 1;
  }
}

async function exportCleanPngBlob(canvas, payload, format, finish) {
  const tryToBlob = function (c) {
    return new Promise(function (resolve) {
      try {
        c.toBlob(function (blob) { resolve(blob || null); }, "image/png");
      } catch (e) {
        resolve(null);
      }
    });
  };
  const direct = await tryToBlob(canvas);
  if (direct) return { blob: direct, fallbackEmblem: false };

  const off = document.createElement("canvas");
  await renderTarotShareCanvas(off, payload, format, finish, true);
  const cleanBlob = await tryToBlob(off);
  return { blob: cleanBlob, fallbackEmblem: true };
}

function triggerPngDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
}

// ============================================================================
// 3. MODAL INTERACTIVO DE COMPARTIR (DESCARGAR · X · WHATSAPP · INSTAGRAM)
// ============================================================================
const ShareCardModal = memo(function ShareCardModal({ isOpen, payload, onClose }) {
  const canvasRef = useRef(null);
  const [format, setFormat] = useState("story");
  const [finish, setFinish] = useState("velvet");
  const [rendering, setRendering] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(function () {
    if (!isOpen) return undefined;
    const onKey = function (e) { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  useEffect(function () {
    if (!isOpen || !payload || !canvasRef.current) return undefined;
    let alive = true;
    setRendering(true);
    setStatusMsg("");
    renderTarotShareCanvas(canvasRef.current, payload, format, finish, false).then(function () {
      if (alive) setRendering(false);
    });
    return function () { alive = false; };
  }, [isOpen, payload, format, finish]);

  const showToast = useCallback(function (msg) {
    setStatusMsg(msg);
    setTimeout(function () { setStatusMsg(""); }, 4200);
  }, []);

  const handleDownloadPng = useCallback(async function () {
    if (!canvasRef.current || !payload) return;
    const res = await exportCleanPngBlob(canvasRef.current, payload, format, finish);
    if (!res.blob) {
      showToast("No se pudo generar el PNG en este navegador.");
      return;
    }
    triggerPngDownload(res.blob, payload.filename + "-" + finish + "-" + (format === "xpost" ? "X-16x9" : "story-9x16") + ".png");
    window.sound && window.sound.playSkyrimNodeChime && window.sound.playSkyrimNodeChime(2);
    showToast(res.fallbackEmblem
      ? "PNG descargado (en la versión online https:// incluye además las láminas WebP completas)."
      : "✦ Imagen PNG descargada en HD.");
  }, [payload, format, finish, showToast]);

  const handleShareX = useCallback(function () {
    if (!payload) return;
    if (format !== "xpost") setFormat("xpost");
    const tweetUrl =
      "https://x.com/intent/tweet?text=" +
      encodeURIComponent(payload.xCopy) +
      "&url=" +
      encodeURIComponent(payload.shareUrl);
    window.open(tweetUrl, "_blank", "noopener,noreferrer");
    window.sound && window.sound.playHarpNote && window.sound.playHarpNote(4);
    showToast("✦ Borrador abierto en X • Descargá el PNG 16:9 para adjuntarlo a tu post.");
  }, [payload, format, showToast]);

  const handleShareWhatsApp = useCallback(async function () {
    if (!canvasRef.current || !payload) return;
    const res = await exportCleanPngBlob(canvasRef.current, payload, format, finish);
    if (res.blob && typeof File !== "undefined" && navigator.share && navigator.canShare) {
      const pngFile = new File([res.blob], payload.filename + ".png", { type: "image/png" });
      try {
        if (navigator.canShare({ files: [pngFile] })) {
          await navigator.share({
            files: [pngFile],
            title: payload.title,
            text: payload.waCopy
          });
          showToast("✦ Enviado con éxito.");
          return;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    const waUrl = "https://wa.me/?text=" + encodeURIComponent(payload.waCopy);
    window.open(waUrl, "_blank", "noopener,noreferrer");
    window.sound && window.sound.playHarpNote && window.sound.playHarpNote(5);
    showToast("Abriendo WhatsApp • Descargá el PNG si querés adjuntar también la lámina.");
  }, [payload, format, finish, showToast]);

  const handleShareInstagram = useCallback(async function () {
    if (!payload) return;
    const storyCanvas = document.createElement("canvas");
    if (format !== "story") setFormat("story");
    await renderTarotShareCanvas(storyCanvas, payload, "story", finish, false);
    const res = await exportCleanPngBlob(storyCanvas, payload, "story", finish);

    if (res.blob && typeof File !== "undefined" && navigator.share && navigator.canShare) {
      const storyFile = new File([res.blob], payload.filename + "-instagram-story.png", { type: "image/png" });
      try {
        if (navigator.canShare({ files: [storyFile] })) {
          await navigator.share({
            files: [storyFile],
            title: payload.title
          });
          showToast("✦ Story 9:16 lista para publicar en Instagram.");
          return;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }

    if (res.blob) {
      triggerPngDownload(res.blob, payload.filename + "-" + finish + "-instagram-story-9x16.png");
      window.sound && window.sound.playSkyrimNodeChime && window.sound.playSkyrimNodeChime(2);
      showToast("✦ Story 9:16 (1080×1920) descargada. Subila directo a Instagram Stories desde tu galería.");
    }
  }, [payload, format, finish, showToast]);

  if (!payload) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="share-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-5 bg-[#030108]/95 overflow-y-auto"
        >
          <motion.div
            key="share-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24 }}
            className="relative w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-3xl bg-[#0a0514] border-2 border-[#d4af37]/80 shadow-[0_24px_80px_rgba(0,0,0,0.96)] overflow-hidden text-amber-50"
          >
            <header className="flex-shrink-0 px-5 sm:px-6 py-4 bg-gradient-to-b from-[#1b0e30] to-[#0a0514] border-b border-amber-400/30 flex items-center justify-between gap-3">
              <div>
                <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-xs uppercase tracking-[0.12em] text-amber-300 font-bold flex items-center gap-1.5">
                  <ShareIcon className="w-3.5 h-3.5" /> Estudio Editorial de Tarjetas • Edición Triple-A
                </span>
                <h2 style={{ fontFamily: "'Cinzel', Georgia, serif" }} className="text-lg sm:text-2xl text-amber-100 font-bold leading-tight mt-0.5">
                  Compartí tu Lectura en Stories, WhatsApp o X
                </h2>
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

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center" style={{ WebkitOverflowScrolling: "touch" }}>
              {/* Columna Izquierda: Formato + Acabado + Vista Previa */}
              <div className="lg:col-span-7 flex flex-col items-center gap-3">
                <div className="flex flex-col sm:flex-row items-center gap-2 w-full max-w-lg">
                  <div
                    role="group"
                    aria-label="Formato de tarjeta compartible"
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                    className="inline-flex items-center gap-1 p-1 rounded-full bg-[#05020a] border border-amber-400/40 w-full sm:flex-1"
                  >
                    <button
                      type="button"
                      onClick={function () { setFormat("story"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors " + (format === "story" ? "bg-amber-400 text-[#09050e]" : "text-amber-100/85 hover:text-white")}
                    >
                      📱 9:16 Stories
                    </button>
                    <button
                      type="button"
                      onClick={function () { setFormat("xpost"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors " + (format === "xpost" ? "bg-white text-black" : "text-amber-100/85 hover:text-white")}
                    >
                      𝕏 16:9 Post
                    </button>
                  </div>

                  <div
                    role="group"
                    aria-label="Acabado visual de la tarjeta"
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                    className="inline-flex items-center gap-1 p-1 rounded-full bg-[#05020a] border border-amber-400/40 w-full sm:flex-1"
                  >
                    <button
                      type="button"
                      onClick={function () { setFinish("velvet"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors " + (finish === "velvet" ? "bg-gradient-to-r from-[#59122e] to-[#8c6416] text-amber-100" : "text-amber-100/85 hover:text-white")}
                    >
                      ✦ Terciopelo
                    </button>
                    <button
                      type="button"
                      onClick={function () { setFinish("ivory"); }}
                      className={"flex-1 py-1.5 px-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors " + (finish === "ivory" ? "bg-[#f3e6cc] text-[#2a1520]" : "text-amber-100/85 hover:text-white")}
                    >
                      📜 Marfil
                    </button>
                  </div>
                </div>

                <div className="relative w-full flex items-center justify-center p-2 rounded-2xl bg-[#05020a] border border-white/10">
                  <canvas
                    ref={canvasRef}
                    className={
                      "rounded-xl shadow-[0_18px_45px_rgba(0,0,0,0.9)] border border-amber-400/30 transition-opacity duration-200 " +
                      (rendering ? "opacity-55 " : "opacity-100 ") +
                      (format === "story" ? "max-h-[455px] sm:max-h-[495px] w-auto" : "w-full max-w-[540px] h-auto")
                    }
                  />
                </div>
              </div>

              {/* Columna Derecha: 4 Botones Dedicados con Logos Oficiales */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-amber-400/25 space-y-1.5">
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }} className="text-[11px] uppercase tracking-[0.12em] text-amber-300 font-bold block">
                    ✦ Acabado {finish === "ivory" ? "Marfil & Lacre" : "Oro & Terciopelo"} • HD
                  </span>
                  <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                    {format === "story"
                      ? "Lámina vertical 1080×1920 lista para Instagram Stories, Estados de WhatsApp y TikTok."
                      : "Lámina horizontal 1200×675 optimizada para el feed de X (Twitter) sin recortes."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] font-black text-xs sm:text-sm uppercase tracking-[0.08em] border-2 border-amber-100 shadow-[0_0_24px_rgba(251,191,36,0.4)] hover:scale-[1.02] transition-transform cursor-pointer"
                >
                  <DownloadIcon className="w-4 h-4" />
                  <span>Descargar PNG ({format === "xpost" ? "16:9" : "9:16"})</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareX}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#111114] hover:bg-[#1e1e24] text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] border border-white/30 transition-colors cursor-pointer"
                >
                  <XBrandIcon className="w-4 h-4" />
                  <span>Publicar en X (Twitter)</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#094a2b] via-[#1ea857] to-[#094a2b] hover:brightness-110 text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] border border-emerald-300/70 transition-all cursor-pointer"
                >
                  <WhatsAppBrandIcon className="w-5 h-5" />
                  <span>Compartir en WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareInstagram}
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#58227a] via-[#c12767] to-[#d9702b] hover:brightness-110 text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] border border-pink-300/65 shadow-[0_0_18px_rgba(193,39,103,0.3)] transition-all cursor-pointer"
                >
                  <InstagramBrandIcon className="w-5 h-5" />
                  <span>Compartir en Instagram</span>
                </button>

                {statusMsg && (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-400/55 text-xs text-emerald-200 flex items-center gap-2">
                    <CheckIcon className="w-4 h-4 flex-shrink-0 text-emerald-300" />
                    <span>{statusMsg}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

// ============================================================================
// 4. BOTÓN FLOTANTE AAA UNIVERSAL (APARECE EN LAS 6 MODALIDADES AL REVELAR)
// ============================================================================
const ShareFloatingButton = memo(function ShareFloatingButton({ spreadMode, onClick }) {
  const theme = THEMES[spreadMode] || THEMES.single;
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      style={{ fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" }}
      className={
        "fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[65] inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-gradient-to-r border-2 font-black text-xs sm:text-[13px] uppercase tracking-[0.07em] cursor-pointer " +
        theme.btnClass
      }
      title="Generar tarjeta editorial Triple-A para Instagram Stories, WhatsApp y X"
    >
      <ShareIcon className="w-4 h-4" />
      <span>Compartir • IG / WA / X</span>
    </motion.button>
  );
});

window.VeloTarjetaCompartible = {
  extractSharePayload: extractSharePayload,
  renderTarotShareCanvas: renderTarotShareCanvas,
  ShareCardModal: ShareCardModal,
  ShareFloatingButton: ShareFloatingButton
};
`;

(function compileTarjetaCompartible() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + TARJETA_COMPARTIBLE_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Módulo tarjeta_compartible.js v3 (100% Legible • Logos Oficiales X / WhatsApp / Instagram) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de tarjeta_compartible.js");
  }
})();
// --- FIN DEL ARCHIVO ---
