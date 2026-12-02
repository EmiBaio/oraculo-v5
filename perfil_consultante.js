// ============================================================================
// ARCHIVO: perfil_consultante.js (v1.1 • Perfil del Consultante + Arcano Natal)
// Gestión 100% local (localStorage: velo_astral_profile_v1) del perfil personal:
// - Nombre / apodo, trato gramatical (Ella / Él / Neutro), fecha de nacimiento,
//   intención principal y nivel con el Tarot
// - Cálculo numerológico teosófico exacto de:
//   1) Arcano Natal (Constante de Vida • 0–21)
//   2) Arcano del Año Personal (Ciclo solar actual de cumpleaños a cumpleaños)
//   3) Signo Solar, Elemento Natal y cuenta regresiva de cumpleaños
// - Modal ritual de 2 pasos (Calibración rápida -> Revelación del Sello Natal)
// Expone: window.VeloPerfilConsultante
// Compatible 100% con file:/// y build_prod.mjs (Babel aislado, 0 backslashes)
// ============================================================================

const PERFIL_CONSULTANTE_SOURCE = `
const { useState, useEffect, useMemo, useCallback, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence } = Motion;

const PROFILE_KEY = "velo_astral_profile_v1";
const UI_FONT = { fontFamily: "'Plus Jakarta Sans', 'Jakarta Fallback', system-ui, sans-serif" };
const DISPLAY_FONT = { fontFamily: "'Cinzel', 'Cinzel Fallback', Georgia, serif" };

const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const ZODIAC_SIGNS = [
  { name: "Capricornio", symbol: "♑", element: "Tierra", startM: 12, startD: 22 },
  { name: "Acuario", symbol: "♒", element: "Aire", startM: 1, startD: 20 },
  { name: "Piscis", symbol: "♓", element: "Agua", startM: 2, startD: 19 },
  { name: "Aries", symbol: "♈", element: "Fuego", startM: 3, startD: 21 },
  { name: "Tauro", symbol: "♉", element: "Tierra", startM: 4, startD: 20 },
  { name: "Géminis", symbol: "♊", element: "Aire", startM: 5, startD: 21 },
  { name: "Cáncer", symbol: "♋", element: "Agua", startM: 6, startD: 21 },
  { name: "Leo", symbol: "♌", element: "Fuego", startM: 7, startD: 23 },
  { name: "Virgo", symbol: "♍", element: "Tierra", startM: 8, startD: 23 },
  { name: "Libra", symbol: "♎", element: "Aire", startM: 9, startD: 23 },
  { name: "Escorpio", symbol: "♏", element: "Agua", startM: 10, startD: 23 },
  { name: "Sagitario", symbol: "♐", element: "Fuego", startM: 11, startD: 22 }
];

const GENDER_OPTIONS = [
  { id: "f", label: "Ella (Femenino)" },
  { id: "m", label: "Él (Masculino)" },
  { id: "n", label: "Neutro" }
];

const INTENT_OPTIONS = [
  { id: "amor", label: "♥ Amor y Vínculos" },
  { id: "trabajo", label: "⚔ Trabajo y Proyectos" },
  { id: "decision", label: "✚ Decisiones" },
  { id: "autoconocimiento", label: "❂ Autoconocimiento" }
];

const LEVEL_OPTIONS = [
  { id: "beginner", label: "Recién empiezo" },
  { id: "intermediate", label: "A veces tiro" },
  { id: "physical", label: "🃏 Tengo mazo físico" }
];

const YEAR_ARCANA_THEMES = {
  0: "Año de hoja en blanco, saltos de fe y nuevos comienzos sin mochilas viejas.",
  1: "Año de iniciativa, herramientas listas y materializar proyectos con tus propias manos.",
  2: "Año de intuición afinada, gestación silenciosa y escuchar antes de apresurarte.",
  3: "Año de fertilidad creativa, disfrute, abundancia y expansión visible.",
  4: "Año de orden, límites claros, estructura sólida y consolidar bases duraderas.",
  5: "Año de aprendizaje profundo, mentores, acuerdos formales y valores propios.",
  6: "Año de decisiones del corazón, vínculos espejo y elegir desde la coherencia.",
  7: "Año de avance decidido, foco en una dirección y conquistar territorio propio.",
  8: "Año de coraje sereno, dominio emocional y transformar impulsos en templanza.",
  9: "Año de pausa sabia, revisión interior y encontrar respuestas lejos del ruido.",
  10: "Año de giros de destino, sincronicidades y aprovechar ventanas que se abren.",
  11: "Año de verdad, equilibrio, acuerdos justos y cosechar lo sembrado con honestidad.",
  12: "Año de cambiar de perspectiva, soltar el control y ver lo que antes pasaba inadvertido.",
  13: "Año de cierre definitivo de pieles viejas para renacer con ligereza real.",
  14: "Año de alquimia paciente, sanación gradual y armonizar extremos.",
  15: "Año de mirar deseos y ataduras de frente para recuperar tu poder personal.",
  16: "Año de revelaciones liberadoras que derrumban lo falso para despejar tu camino.",
  17: "Año de esperanza renovada, guía clara, sanación y reconexión con tu norte.",
  18: "Año de navegar la intuición, sueños reveladores y atravesar dudas sin miedo.",
  19: "Año de claridad solar, vitalidad alta, reconocimiento y celebración genuina.",
  20: "Año de despertar, llamado interior y responder a una versión más madura de vos.",
  21: "Año de culminación luminosa, integración de aprendizajes y apertura al mundo."
};

function safeReadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (e) {
    return null;
  }
}

function safeWriteProfile(obj) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(obj));
    return true;
  } catch (e) {
    return false;
  }
}

function sumDigits(n) {
  let num = Math.abs(Math.floor(Number(n) || 0));
  let total = 0;
  while (num > 0) {
    total += num % 10;
    num = Math.floor(num / 10);
  }
  return total;
}

function reduceToMajorArcana(rawSum) {
  let n = Math.abs(Math.floor(Number(rawSum) || 0));
  const steps = [n];
  while (n > 22) {
    n = sumDigits(n);
    steps.push(n);
  }
  const arcanaId = n === 22 ? 0 : n;
  return {
    arcanaId: arcanaId,
    reducedNumber: n,
    steps: steps
  };
}

function parseBirthDateParts(birthDateStr) {
  if (!birthDateStr || typeof birthDateStr !== "string") return null;
  const parts = birthDateStr.split("-");
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  const maxYear = new Date().getFullYear();
  if (!y || !m || !d || y < 1920 || y > maxYear || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, month: m, day: d };
}

function getZodiacSign(month, day) {
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return ZODIAC_SIGNS[0];
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return ZODIAC_SIGNS[1];
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return ZODIAC_SIGNS[2];
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return ZODIAC_SIGNS[3];
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return ZODIAC_SIGNS[4];
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return ZODIAC_SIGNS[5];
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return ZODIAC_SIGNS[6];
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return ZODIAC_SIGNS[7];
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return ZODIAC_SIGNS[8];
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return ZODIAC_SIGNS[9];
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return ZODIAC_SIGNS[10];
  return ZODIAC_SIGNS[11];
}

function resolveMajorById(arcanaId) {
  const idNum = Number(arcanaId);
  const majors = (window.TAROT_DB && typeof window.TAROT_DB.getMajorArcana === "function" && window.TAROT_DB.getMajorArcana()) ||
    window.MAJOR_ARCANA || (typeof MAJOR_ARCANA !== "undefined" ? MAJOR_ARCANA : []);
  const found = majors.find(function (c) { return Number(c.id) === idNum; });
  if (found) return found;
  return {
    id: String(idNum),
    numeral: idNum === 0 ? "0" : String(idNum),
    name: "Arcano " + idNum,
    subtitle: "",
    meaning: ""
  };
}

function computeNatalInsights(birthDateStr, refDate) {
  const parsed = parseBirthDateParts(birthDateStr);
  if (!parsed) return null;

  const now = refDate instanceof Date ? refDate : new Date();
  const todayY = now.getFullYear();
  const todayM = now.getMonth() + 1;
  const todayD = now.getDate();

  // 1. Arcano Natal (Constante de vida)
  const natalRaw = parsed.day + parsed.month + parsed.year;
  const natalRed = reduceToMajorArcana(natalRaw);
  const natalCard = resolveMajorById(natalRed.arcanaId);
  const natalFormula = String(parsed.day).padStart(2, "0") + " + " + String(parsed.month).padStart(2, "0") + " + " + parsed.year + " = " + natalRed.steps.join(" → ");

  // 2. Arcano del Año Personal (vigente desde el último cumpleaños)
  const hadBirthdayThisYear = (todayM > parsed.month) || (todayM === parsed.month && todayD >= parsed.day);
  const activeSolarYear = hadBirthdayThisYear ? todayY : (todayY - 1);
  const yearRaw = parsed.day + parsed.month + activeSolarYear;
  const yearRed = reduceToMajorArcana(yearRaw);
  const yearCard = resolveMajorById(yearRed.arcanaId);
  const yearFormula = String(parsed.day).padStart(2, "0") + " + " + String(parsed.month).padStart(2, "0") + " + " + activeSolarYear + " = " + yearRed.steps.join(" → ");

  // 3. Cumpleaños y Edad
  const isBirthdayToday = todayM === parsed.month && todayD === parsed.day;
  const age = Math.max(0, todayY - parsed.year - (hadBirthdayThisYear ? 0 : 1));
  const nextBdayYear = hadBirthdayThisYear && !isBirthdayToday ? (todayY + 1) : todayY;
  const nextBdayDate = new Date(nextBdayYear, parsed.month - 1, parsed.day);
  const todayStart = new Date(todayY, todayM - 1, todayD);
  const daysUntilBirthday = isBirthdayToday ? 0 : Math.max(0, Math.round((nextBdayDate.getTime() - todayStart.getTime()) / 86400000));

  // 4. Signo Solar y Elemento Natal
  const zodiac = getZodiacSign(parsed.month, parsed.day);

  return {
    birthDate: birthDateStr,
    day: parsed.day,
    month: parsed.month,
    year: parsed.year,
    age: age,
    isBirthdayToday: isBirthdayToday,
    daysUntilBirthday: daysUntilBirthday,
    activeSolarYear: activeSolarYear,
    zodiac: zodiac,
    natalArcana: {
      id: String(natalCard.id),
      card: natalCard,
      name: natalCard.name,
      numeral: natalCard.numeral || (natalRed.arcanaId === 0 ? "0" : String(natalRed.arcanaId)),
      subtitle: natalCard.subtitle || "",
      formula: natalFormula,
      theme: YEAR_ARCANA_THEMES[natalRed.arcanaId] || ""
    },
    yearArcana: {
      id: String(yearCard.id),
      card: yearCard,
      name: yearCard.name,
      numeral: yearCard.numeral || (yearRed.arcanaId === 0 ? "0" : String(yearRed.arcanaId)),
      subtitle: yearCard.subtitle || "",
      formula: yearFormula,
      theme: YEAR_ARCANA_THEMES[yearRed.arcanaId] || ""
    }
  };
}

function getProfile() {
  const stored = safeReadProfile();
  if (!stored) return null;
  const natal = stored.birthDate ? computeNatalInsights(stored.birthDate) : null;
  return Object.assign({}, stored, {
    name: String(stored.name || "").trim(),
    gender: (stored.gender === "f" || stored.gender === "m" || stored.gender === "n") ? stored.gender : "n",
    birthDate: stored.birthDate || "",
    intent: stored.intent || "autoconocimiento",
    level: stored.level || "beginner",
    natal: natal
  });
}

function saveProfile(payload) {
  const prev = safeReadProfile() || {};
  const cleanName = String((payload && payload.name) || "").trim().slice(0, 24);
  const cleanGender = (payload && (payload.gender === "f" || payload.gender === "m" || payload.gender === "n")) ? payload.gender : (prev.gender || "n");
  const cleanBirth = (payload && typeof payload.birthDate === "string") ? payload.birthDate.trim() : (prev.birthDate || "");
  const cleanIntent = (payload && payload.intent) || prev.intent || "autoconocimiento";
  const cleanLevel = (payload && payload.level) || prev.level || "beginner";

  const next = {
    name: cleanName,
    gender: cleanGender,
    birthDate: cleanBirth,
    intent: cleanIntent,
    level: cleanLevel,
    onboardingDone: true,
    updatedAt: Date.now()
  };
  safeWriteProfile(next);
  return getProfile();
}

function clearProfile() {
  try { localStorage.removeItem(PROFILE_KEY); } catch (e) {}
  return null;
}

function inflect(profile, fem, masc, neutral) {
  const g = profile && profile.gender;
  if (g === "f") return fem;
  if (g === "m") return masc;
  return neutral !== undefined ? neutral : masc;
}

function getCrossElementInsight(zodiacElement, dominantDrawElement) {
  if (!zodiacElement || !dominantDrawElement) return "";
  if (zodiacElement === dominantDrawElement) {
    return "Tu Sol natal (" + zodiacElement + ") y tus tiradas recientes vibran en sintonía directa: estás actuando desde tu naturaleza más genuina.";
  }
  const map = {
    "Fuego_Agua": "Tu Sol es Fuego, pero tus cartas piden Agua: bajá un cambio y escuchá lo emocional antes de arremeter.",
    "Fuego_Aire": "Tu Sol es Fuego y tus cartas traen Aire: las ideas están avivando tu impulso; es gran momento para comunicar tu visión.",
    "Fuego_Tierra": "Tu Sol es Fuego y tus cartas marcan Tierra: el tarot te invita a bajar esa chispa a pasos concretos y sostenidos.",
    "Agua_Fuego": "Tu Sol es Agua, pero tus tiradas vibran en Fuego: te piden coraje para pasar de sentirlo en silencio a moverte.",
    "Agua_Aire": "Tu Sol es Agua y tus cartas traen Aire: momento ideal para poner en palabras claras lo que venías guardando.",
    "Agua_Tierra": "Tu Sol es Agua y tus cartas marcan Tierra: buscás sostén, hechos comprobables y tranquilidad cotidiana.",
    "Aire_Fuego": "Tu Sol es Aire y tus cartas arden en Fuego: ya pensaste suficiente; ahora toca ejecutar con determinación.",
    "Aire_Agua": "Tu Sol es Aire, pero tus tiradas se llenan de Agua: tu mente busca lógica donde en realidad manda lo afectivo.",
    "Aire_Tierra": "Tu Sol es Aire y tus cartas piden Tierra: aterrizá tus planes en una sola meta medible esta semana.",
    "Tierra_Fuego": "Tu Sol es Tierra, pero tus cartas vibran en Fuego: hay un deseo de cambio que pide salir de la rutina cómoda.",
    "Tierra_Agua": "Tu Sol es Tierra y tus cartas traen Agua: abrí espacio a lo sensible sin exigir que todo tenga explicación práctica.",
    "Tierra_Aire": "Tu Sol es Tierra y tus cartas traen Aire: una conversación o idea nueva puede destrabar algo que venías sosteniendo por inercia."
  };
  return map[zodiacElement + "_" + dominantDrawElement] || ("Tu elemento natal es " + zodiacElement + " y tus tiradas actuales se concentran en " + dominantDrawElement + ".");
}

function getCardHref(cardOrId, isRev) {
  if (window.TarotRouter && typeof window.TarotRouter.getCardUrl === "function") {
    return window.TarotRouter.getCardUrl(cardOrId, { isReversed: Boolean(isRev) });
  }
  const id = typeof cardOrId === "object" && cardOrId !== null ? cardOrId.id : cardOrId;
  return "carta.html?arcano=" + encodeURIComponent(id) + (isRev ? "&modo=sombra" : "");
}

const CloseIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);
const SparklesIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
  </svg>
);

// ============================================================================
// MODAL DEL PERFIL DEL CONSULTANTE (CALIBRACIÓN -> REVELACIÓN NATAL)
// ============================================================================
const PerfilConsultanteModal = memo(function PerfilConsultanteModal({
  isOpen,
  onClose,
  onProfileSaved
}) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [gender, setGender] = useState("n");
  const [bDay, setBDay] = useState("");
  const [bMonth, setBMonth] = useState("");
  const [bYear, setBYear] = useState("");
  const [intent, setIntent] = useState("autoconocimiento");
  const [level, setLevel] = useState("beginner");
  const [savedProfile, setSavedProfile] = useState(null);

  const yearsList = useMemo(function () {
    const arr = [];
    const maxY = new Date().getFullYear() - 12;
    for (let y = maxY; y >= 1930; y--) arr.push(y);
    return arr;
  }, []);

  const daysList = useMemo(function () {
    const arr = [];
    for (let d = 1; d <= 31; d++) arr.push(d);
    return arr;
  }, []);

  useEffect(function () {
    if (!isOpen) return;
    const existing = getProfile();
    setStep(existing && existing.natal ? 2 : 1);
    setName((existing && existing.name) || "");
    setGender((existing && existing.gender) || "n");
    setIntent((existing && existing.intent) || "autoconocimiento");
    setLevel((existing && existing.level) || "beginner");
    if (existing && existing.birthDate) {
      const p = parseBirthDateParts(existing.birthDate);
      if (p) {
        setBDay(String(p.day));
        setBMonth(String(p.month));
        setBYear(String(p.year));
      }
    } else {
      setBDay(""); setBMonth(""); setBYear("");
    }
    setSavedProfile(existing);
  }, [isOpen]);

  useEffect(function () {
    if (!isOpen) return undefined;
    const onKey = function (e) { if (e.key === "Escape" && onClose) onClose(); };
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  const birthDateStr = useMemo(function () {
    if (!bDay || !bMonth || !bYear) return "";
    return bYear + "-" + String(bMonth).padStart(2, "0") + "-" + String(bDay).padStart(2, "0");
  }, [bDay, bMonth, bYear]);

  const liveNatal = useMemo(function () {
    return birthDateStr ? computeNatalInsights(birthDateStr) : null;
  }, [birthDateStr]);

  const canSave = Boolean(name.trim() || birthDateStr);
  const TarotArt = window.TarotCardArt || window.ArcanaDioramaArt;

  const handleSave = useCallback(function () {
    const snd = window.sound;
    snd && snd.init && snd.init();
    const prof = saveProfile({
      name: name,
      gender: gender,
      birthDate: birthDateStr,
      intent: intent,
      level: level
    });
    setSavedProfile(prof);
    onProfileSaved && onProfileSaved(prof);
    if (prof && prof.natal) {
      snd && snd.playSkyrimNodeChime && snd.playSkyrimNodeChime(2);
      snd && snd.playHarpNote && snd.playHarpNote(5);
      setStep(2);
    } else {
      snd && snd.playHarpNote && snd.playHarpNote(4);
      onClose && onClose();
    }
  }, [name, gender, birthDateStr, intent, level, onProfileSaved, onClose]);

  const handleClear = useCallback(function () {
    if (!window.confirm("¿Querés borrar tu perfil personal (nombre y fecha) de este dispositivo? Tus lecturas del Diario no se borran.")) return;
    clearProfile();
    setName(""); setGender("n"); setBDay(""); setBMonth(""); setBYear("");
    setSavedProfile(null);
    onProfileSaved && onProfileSaved(null);
    onClose && onClose();
  }, [onProfileSaved, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="perfil-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={function (e) { if (e.target === e.currentTarget && onClose) onClose(); }}
          className="fixed inset-0 z-[86] flex items-center justify-center p-2.5 sm:p-5 bg-[#030108]/95"
        >
          <motion.div
            key="perfil-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ contain: "layout style" }}
            className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#090513] border-2 border-[#d4af37]/80 shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden text-amber-50 select-text"
          >
            <header className="flex-shrink-0 px-5 sm:px-6 pt-4 pb-3.5 bg-gradient-to-b from-[#1a0d30] to-[#090513] border-b border-amber-500/30 flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <span style={UI_FONT} className="text-[11px] sm:text-xs uppercase tracking-[0.12em] text-amber-300 font-bold block">
                  {step === 1 ? "✦ Sello Personal • 100% Privado en tu Equipo" : "✦ Tu Mapa Natal en el Tarot"}
                </span>
                <h2 style={DISPLAY_FONT} className="text-lg sm:text-2xl text-amber-100 font-bold leading-tight">
                  {step === 1 ? "Calibrá tu Altar con Sibilia" : (savedProfile && savedProfile.name ? ("El Sello Astral de " + savedProfile.name) : "Tu Arcano Natal y Año Personal")}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar Perfil"
                className="p-2 rounded-full bg-white/[0.05] hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 transition-colors cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4" style={{ WebkitOverflowScrolling: "touch" }}>
              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-purple-100/90 italic">
                    Personalizá cómo te habla Sibilia y calculá al instante tu <strong>Arcano Natal</strong> y tu <strong>Arcano del Año Personal</strong>. Todo queda guardado únicamente en este dispositivo.
                  </p>

                  {/* Nombre + Género gramatical */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-6 space-y-1.5">
                      <label htmlFor="perfil-name-input" style={UI_FONT} className="text-xs uppercase tracking-[0.08em] text-amber-300 font-bold block">
                        ¿Cómo querés que te llame?
                      </label>
                      <input
                        id="perfil-name-input"
                        type="text"
                        maxLength={24}
                        value={name}
                        onChange={function (e) { setName(e.target.value); }}
                        placeholder="Tu nombre o apodo..."
                        style={{ userSelect: "text", WebkitUserSelect: "text" }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#05020a] border border-amber-500/40 focus:border-amber-300 focus:outline-none text-sm text-amber-50 placeholder:text-amber-200/50 select-text"
                      />
                    </div>

                    <div className="sm:col-span-6 space-y-1.5">
                      <span style={UI_FONT} className="text-xs uppercase tracking-[0.08em] text-amber-300 font-bold block">
                        Trato del Oráculo
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#05020a] border border-amber-500/35">
                        {GENDER_OPTIONS.map(function (g) {
                          const active = gender === g.id;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={function () { setGender(g.id); }}
                              style={UI_FONT}
                              className={
                                "py-2 px-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors " +
                                (active ? "bg-amber-400 text-[#09050e]" : "text-amber-100/80 hover:text-white")
                              }
                            >
                              {g.id === "f" ? "Ella" : g.id === "m" ? "Él" : "Neutro"}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Fecha de nacimiento (3 selectores cómodos en móvil y PC) */}
                  <div className="p-4 rounded-2xl bg-[#0d0719] border border-amber-400/40 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span style={UI_FONT} className="text-xs uppercase tracking-[0.1em] text-amber-300 font-bold">
                        ✦ Fecha de nacimiento (calcula tu Arcano Natal y del Año)
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <select
                        aria-label="Día de nacimiento"
                        value={bDay}
                        onChange={function (e) { setBDay(e.target.value); }}
                        className="px-3 py-2.5 rounded-xl bg-[#05020a] border border-amber-500/35 focus:border-amber-300 text-sm text-amber-50 cursor-pointer"
                      >
                        <option value="">Día</option>
                        {daysList.map(function (d) {
                          return <option key={d} value={String(d)}>{d}</option>;
                        })}
                      </select>

                      <select
                        aria-label="Mes de nacimiento"
                        value={bMonth}
                        onChange={function (e) { setBMonth(e.target.value); }}
                        className="px-3 py-2.5 rounded-xl bg-[#05020a] border border-amber-500/35 focus:border-amber-300 text-sm text-amber-50 cursor-pointer"
                      >
                        <option value="">Mes</option>
                        {MONTHS_ES.map(function (mLabel, idx) {
                          return <option key={mLabel} value={String(idx + 1)}>{mLabel}</option>;
                        })}
                      </select>

                      <select
                        aria-label="Año de nacimiento"
                        value={bYear}
                        onChange={function (e) { setBYear(e.target.value); }}
                        className="px-3 py-2.5 rounded-xl bg-[#05020a] border border-amber-500/35 focus:border-amber-300 text-sm text-amber-50 cursor-pointer"
                      >
                        <option value="">Año</option>
                        {yearsList.map(function (y) {
                          return <option key={y} value={String(y)}>{y}</option>;
                        })}
                      </select>
                    </div>

                    {liveNatal && (
                      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-emerald-300 font-semibold">
                          ✦ Arcano Natal: <strong>{liveNatal.natalArcana.numeral} · {liveNatal.natalArcana.name}</strong>
                        </span>
                        <span className="text-purple-200">
                          {liveNatal.zodiac.symbol} {liveNatal.zodiac.name} ({liveNatal.zodiac.element}) • Año {liveNatal.activeSolarYear}: <strong>{liveNatal.yearArcana.name}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Intención y Nivel */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <span style={UI_FONT} className="text-xs uppercase tracking-[0.08em] text-purple-200 font-bold block">
                        ¿Qué te trae hoy al Velo?
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {INTENT_OPTIONS.map(function (it) {
                          const act = intent === it.id;
                          return (
                            <button
                              key={it.id}
                              type="button"
                              onClick={function () { setIntent(it.id); }}
                              style={UI_FONT}
                              className={
                                "px-2.5 py-1 rounded-full text-xs border cursor-pointer transition-colors " +
                                (act ? "bg-purple-500 text-white border-purple-300 font-bold" : "bg-white/[0.04] border-white/15 text-amber-100/90 hover:border-purple-300/60")
                              }
                            >
                              {it.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span style={UI_FONT} className="text-xs uppercase tracking-[0.08em] text-purple-200 font-bold block">
                        Tu experiencia con el Tarot
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {LEVEL_OPTIONS.map(function (lv) {
                          const act = level === lv.id;
                          return (
                            <button
                              key={lv.id}
                              type="button"
                              onClick={function () { setLevel(lv.id); }}
                              style={UI_FONT}
                              className={
                                "px-2.5 py-1 rounded-full text-xs border cursor-pointer transition-colors " +
                                (act ? "bg-amber-400 text-[#09050e] border-amber-200 font-bold" : "bg-white/[0.04] border-white/15 text-amber-100/90 hover:border-amber-300/60")
                              }
                            >
                              {lv.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 2: REVELACIÓN DEL ARCANO NATAL Y ARCANO DEL AÑO PERSONAL */}
              {step === 2 && savedProfile && savedProfile.natal && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
                    <span style={UI_FONT} className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/50 text-indigo-100">
                      {savedProfile.natal.zodiac.symbol} Sol en {savedProfile.natal.zodiac.name} ({savedProfile.natal.zodiac.element})
                    </span>
                    <span style={UI_FONT} className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/45 text-amber-200">
                      {savedProfile.natal.isBirthdayToday
                        ? "🎂 ¡Feliz cumpleaños hoy!"
                        : ("Faltan " + savedProfile.natal.daysUntilBirthday + " días para tu nuevo ciclo solar")}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Tarjeta 1: Arcano Natal */}
                    <article className="p-4 rounded-2xl bg-gradient-to-b from-[#1e1233] to-[#0b0616] border border-[#d4af37]/70 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        <span style={UI_FONT} className="text-[11px] uppercase tracking-[0.12em] text-amber-300 font-bold block">
                          ☉ Tu Arcano Natal (Constante de Vida)
                        </span>
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-28 rounded-lg overflow-hidden border border-amber-300/80 flex-shrink-0 bg-[#07050a]">
                            {TarotArt && <TarotArt card={savedProfile.natal.natalArcana.card} />}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h3 style={DISPLAY_FONT} className="text-lg font-bold text-amber-100 leading-tight">
                              {savedProfile.natal.natalArcana.numeral} • {savedProfile.natal.natalArcana.name}
                            </h3>
                            <p className="text-xs text-purple-200/90 italic">
                              “{savedProfile.natal.natalArcana.subtitle}”
                            </p>
                            <span className="text-[11px] text-amber-300/80 block">
                              {savedProfile.natal.natalArcana.formula}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-amber-50/90 leading-relaxed">
                          {savedProfile.natal.natalArcana.theme}
                        </p>
                      </div>
                      <a
                        href={getCardHref(savedProfile.natal.natalArcana.card, false)}
                        style={UI_FONT}
                        className="w-full text-center py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs uppercase tracking-wider font-bold transition-colors"
                      >
                        Estudiar mi Arcano Natal ›
                      </a>
                    </article>

                    {/* Tarjeta 2: Arcano del Año Personal */}
                    <article className="p-4 rounded-2xl bg-gradient-to-b from-[#141033] to-[#0b0616] border border-purple-400/65 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        <span style={UI_FONT} className="text-[11px] uppercase tracking-[0.12em] text-purple-300 font-bold block">
                          ☽ Tu Arcano del Año ({savedProfile.natal.activeSolarYear}–{savedProfile.natal.activeSolarYear + 1})
                        </span>
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-28 rounded-lg overflow-hidden border border-purple-300/80 flex-shrink-0 bg-[#07050a]">
                            {TarotArt && <TarotArt card={savedProfile.natal.yearArcana.card} />}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h3 style={DISPLAY_FONT} className="text-lg font-bold text-purple-100 leading-tight">
                              {savedProfile.natal.yearArcana.numeral} • {savedProfile.natal.yearArcana.name}
                            </h3>
                            <p className="text-xs text-amber-200/90 italic">
                              “{savedProfile.natal.yearArcana.subtitle}”
                            </p>
                            <span className="text-[11px] text-purple-300/85 block">
                              {savedProfile.natal.yearArcana.formula}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-amber-50/90 leading-relaxed">
                          {savedProfile.natal.yearArcana.theme}
                        </p>
                      </div>
                      <a
                        href={getCardHref(savedProfile.natal.yearArcana.card, false)}
                        style={UI_FONT}
                        className="w-full text-center py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/50 text-purple-100 text-xs uppercase tracking-wider font-bold transition-colors"
                      >
                        Ver claves de mi Año ›
                      </a>
                    </article>
                  </div>

                  <p className="text-center text-xs text-purple-200/85 italic">
                    Tu Sello Natal ya quedó integrado en <strong>IV • Tu Espejo</strong> dentro del Grimorio para cruzarse con tus tiradas.
                  </p>
                </div>
              )}
            </div>

            <footer className="flex-shrink-0 px-5 sm:px-6 py-3.5 bg-[#06030c] border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-2">
              {step === 1 ? (
                <React.Fragment>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      style={UI_FONT}
                      className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/15 text-xs uppercase tracking-wider text-amber-200/85 cursor-pointer"
                    >
                      Ahora no
                    </button>
                    {savedProfile && (savedProfile.name || savedProfile.birthDate) && (
                      <button
                        type="button"
                        onClick={handleClear}
                        style={UI_FONT}
                        className="px-3 py-2 rounded-xl bg-white/[0.02] hover:bg-rose-500/15 border border-rose-400/30 text-xs uppercase tracking-wider text-rose-200/85 cursor-pointer"
                      >
                        Borrar perfil
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!canSave}
                    onClick={handleSave}
                    style={DISPLAY_FONT}
                    className={
                      "inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-bold uppercase tracking-[0.08em] text-xs sm:text-sm border transition-all " +
                      (canSave
                        ? "bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] border-amber-100 shadow-[0_0_22px_rgba(212,175,55,0.45)] cursor-pointer hover:brightness-105"
                        : "bg-white/[0.05] text-amber-200/40 border-white/10 cursor-not-allowed")
                    }
                  >
                    <SparklesIcon className="w-4 h-4" />
                    <span>{birthDateStr ? "Revelar mi Arcano Natal" : "Guardar Nombre"}</span>
                  </button>
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <button
                    type="button"
                    onClick={function () { setStep(1); }}
                    style={UI_FONT}
                    className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/15 text-xs uppercase tracking-wider text-amber-200/85 cursor-pointer"
                  >
                    ✎ Editar datos
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    style={DISPLAY_FONT}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] font-bold uppercase tracking-[0.08em] text-xs sm:text-sm border border-amber-100 shadow-[0_0_22px_rgba(212,175,55,0.45)] cursor-pointer hover:brightness-105"
                  >
                    ✦ Volver al Altar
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

window.VeloPerfilConsultante = {
  PROFILE_KEY: PROFILE_KEY,
  getProfile: getProfile,
  saveProfile: saveProfile,
  clearProfile: clearProfile,
  computeNatalInsights: computeNatalInsights,
  getCrossElementInsight: getCrossElementInsight,
  inflect: inflect,
  PerfilConsultanteModal: PerfilConsultanteModal
};
`;

(function compilePerfilConsultante() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + PERFIL_CONSULTANTE_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Perfil del Consultante v1.1 (Arcano Natal + Año Personal + Signo) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de perfil_consultante.js");
  }
})();
// --- FIN DEL ARCHIVO ---
