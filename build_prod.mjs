// ============================================================================
// ARCHIVO: build_prod.mjs (v11.0 • 78 Cartas SEO + Enciclopedia Iconográfica RWS)
// Compilador de Producción para Oráculo del Velo Astral
// - Elimina @babel/standalone (-2.8 MB) y cdn.tailwindcss.com (-410 KB JIT)
// - Incrusta styles.min.css + simbologia.css inline en cada HTML (0 ms bloqueante)
// - Carga Google Fonts (Cinzel + Lora + Plus Jakarta Sans) de forma asíncrona
// - Separa core.bundle (~30 KB) de grimorio.bundle (sin SVG legacy ni /cartas/*.js)
// - Empaqueta los 4 palos menores editoriales (Bastos, Copas, Espadas, Oros)
// - Pre-renderiza 78 páginas HTML estáticas en dist/cartas/<slug>.html con:
//   <h1>, Luz y Sombra, 5 Dominios, Psicomagia, Enciclopedia Iconográfica RWS
//   (#simbologia-ilustracion), 3 Nodos Interactivos Calibrados, Botón de Lámina,
//   FAQs unificadas (Lectura + Simbología), Concilio y JSON-LD completo
// - Genera automáticamente dist/sitemap.xml con las 85 URLs canónicas
// ============================================================================

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import esbuild from "esbuild";
import {
  cargarSimbologiaEnNode,
  auditarCruceSimbologia,
  generarHtmlBotonSimbologia,
  generarHtmlNodosCalibrados,
  generarHtmlSimbologia,
  obtenerEntidadesFaqSimbologia
} from "./simbologia_builder.mjs";
import {
  cargarCombinacionesEnNode,
  renderCombinationPageHtml,
  renderCombinationsHubHtml,
  generarBloqueCombinacionesParaCarta
} from "./combinaciones_builder.mjs";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const ASSETS = path.join(DIST, "assets");
const DIST_CARDS = path.join(DIST, "cartas");
const DIST_COMBOS = path.join(DIST, "combinaciones");
const SITE_URL = "https://emibaio.github.io/oraculo-v5/";
const TODAY_ISO = new Date().toISOString().slice(0, 10);

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap";

function shortHash(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

function kb(bytes) {
  return (bytes / 1024).toFixed(1) + " KB";
}

function readUtf8(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    throw new Error("Falta el archivo requerido: " + relPath);
  }
  return fs.readFileSync(full, "utf8");
}

function resolveDataFile(relPath) {
  if (fs.existsSync(path.join(ROOT, relPath))) return relPath;
  const baseName = path.basename(relPath);
  if (fs.existsSync(path.join(ROOT, baseName))) return baseName;
  return null;
}

function escHtml(val) {
  return String(val == null ? "" : val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/<\//g, "<\\/");
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function extractBabelJsx(relPath, rawCode) {
  const captured = [];
  const sandbox = {
    window: {},
    globalThis: null,
    console: { log() {}, warn() {}, error() {} },
    Babel: {
      transform(code) {
        captured.push(String(code || ""));
        return { code: "" };
      }
    }
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(rawCode, sandbox, { filename: relPath });
  if (captured.length === 0) return null;
  return captured.join("\n;\n");
}

async function compileJsxFile(relPath) {
  const raw = readUtf8(relPath);
  const jsxCode = extractBabelJsx(relPath, raw);
  if (jsxCode !== null) {
    const res = await esbuild.transform(jsxCode, {
      loader: "jsx",
      jsx: "transform",
      jsxFactory: "React.createElement",
      jsxFragment: "React.Fragment",
      target: "es2019",
      minify: true,
      legalComments: "none",
      sourcefile: relPath
    });
    return res.code;
  }
  const res = await esbuild.transform(raw, {
    loader: "js",
    target: "es2019",
    minifyWhitespace: true,
    minifySyntax: true,
    minifyIdentifiers: false,
    legalComments: "none"
  });
  return res.code;
}

async function minifyPlainJs(rawCode, label) {
  const res = await esbuild.transform(rawCode, {
    loader: "js",
    target: "es2019",
    minifyWhitespace: true,
    minifySyntax: true,
    minifyIdentifiers: false,
    legalComments: "none",
    sourcefile: label
  });
  return res.code;
}

function writeAssetAndReport(filename, contentStr, reportRows) {
  const fullPath = path.join(ASSETS, filename);
  fs.writeFileSync(fullPath, contentStr, "utf8");
  const buf = Buffer.from(contentStr, "utf8");
  const gz = zlib.gzipSync(buf, { level: 9 });
  const hash = shortHash(buf);

  if (filename.endsWith(".js")) {
    try {
      new vm.Script(contentStr, { filename });
    } catch (err) {
      throw new Error("Error de sintaxis en bundle generado " + filename + ": " + err.message);
    }
  }

  reportRows.push({
    file: "assets/" + filename,
    raw: kb(buf.length),
    gzip: kb(gz.length),
    hash
  });
  return { filename, hash, path: "assets/" + filename + "?v=" + hash };
}

function makeGoogleFontsNonBlocking(html) {
  return html.replace(
    /<link\s+href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+"\s+rel="stylesheet"\s*\/?>/i,
    function () {
      return (
        '<link rel="preload" as="style" href="' + GOOGLE_FONTS_URL + '" />\n' +
        '  <link rel="stylesheet" href="' + GOOGLE_FONTS_URL + '" media="print" onload="this.media=\'all\'" />\n' +
        '  <noscript><link rel="stylesheet" href="' + GOOGLE_FONTS_URL + '" /></noscript>'
      );
    }
  );
}

function addMetricFontFallback(html) {
  return html
    .replace(
      /font-family:\s*'Cormorant Garamond',\s*Georgia,\s*serif;/g,
      "font-family: 'Lora', 'Lora Fallback', Georgia, serif;"
    )
    .replace(
      /font-family:\s*'Cinzel',\s*Georgia,\s*serif;/g,
      "font-family: 'Cinzel', 'Cinzel Fallback', Georgia, serif;"
    );
}

function buildAltarPrepaintShell(cardBackPath) {
  return (
    '<div style="background:radial-gradient(ellipse at 50% 25%, #190e30 0%, #090510 55%, #040207 100%)" class="fixed inset-0 overflow-hidden select-none text-amber-50">' +
    '<div class="absolute inset-0 flex flex-col justify-start z-10 pt-2 sm:pt-3 lg:pt-4 pb-8 lg:pb-10 overflow-y-auto overflow-x-hidden">' +
    '<header class="flex items-center justify-between px-4 sm:px-6 lg:px-10 z-40 flex-shrink-0 h-11 lg:h-12">' +
    '<div class="font-ui flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 rounded-full bg-[#130b24]/95 border border-[#d4af37]/60 text-xs sm:text-sm font-semibold text-amber-100">' +
    '<span>Grimorio: <strong class="text-amber-300">0/78</strong> Arcanos</span>' +
    '</div>' +
    '<div aria-hidden="true" class="w-10 h-10 rounded-full bg-[#120a22]/90 border border-[#d4af37]/50"></div>' +
    '</header>' +
    '<section class="relative z-10 flex flex-col items-center justify-start flex-shrink-0 w-full">' +
    '<div class="velo-shell-oracle relative flex items-center justify-center w-full">' +
    '<div aria-hidden="true" class="rounded-full" style="width:7.5rem;height:7.5rem;background:radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(147,51,234,0.12) 48%, transparent 72%)"></div>' +
    '</div>' +
    '<div class="relative w-[94%] max-w-3xl lg:max-w-4xl mt-1.5 lg:mt-2.5 px-5 sm:px-7 lg:px-8 py-3 sm:py-3.5 lg:py-4 rounded-2xl bg-[#0c0717]/95 border border-[#d4af37]/55 shadow-[0_14px_38px_rgba(0,0,0,0.88)]">' +
    '<div class="flex items-center justify-between gap-2 mb-1">' +
    '<span class="font-ui text-xs sm:text-sm uppercase tracking-[0.08em] sm:tracking-[0.12em] text-amber-400 font-bold">Sibilia del Velo • Oráculo</span>' +
    '<span class="text-xs uppercase tracking-wider text-purple-200/95 font-semibold">Altar en Calma</span>' +
    '</div>' +
    '<div class="grid text-[15px] sm:text-lg md:text-[19px] lg:text-xl text-amber-50 italic leading-relaxed min-h-[6.25rem] sm:min-h-[5.25rem] lg:min-h-[5.5rem]">' +
    '<p class="col-start-1 row-start-1">“Las hebras del destino aguardan tu toque. Mi mirada sigue tu pulso... cuando tu mente esté en calma, barajá el mazo.”</p>' +
    '</div>' +
    '</div>' +
    '</section>' +
    '<main class="relative z-30 flex-1 flex flex-col items-center justify-start lg:justify-center w-full">' +
    '<div class="relative z-20 flex flex-col items-center gap-3.5 sm:gap-6 lg:gap-7 mt-1 mb-6">' +
    '<div class="relative w-24 h-[168px] sm:w-36 sm:h-[252px] lg:w-[166px] lg:h-[288px] xl:w-[190px] xl:h-[330px]">' +
    '<div aria-hidden="true" class="absolute -inset-10 lg:-inset-14 rounded-full pointer-events-none" style="background:radial-gradient(circle, rgba(245,158,11,0.24) 0%, rgba(168,85,247,0.12) 45%, transparent 72%)"></div>' +
    '<img src="' + cardBackPath + '" width="440" height="768" alt="Mazo del Oráculo del Velo Astral" fetchpriority="high" decoding="async" class="relative block w-full h-full object-contain rounded-xl shadow-xl" />' +
    '</div>' +
    '<div class="flex flex-col items-center gap-3 sm:gap-3.5 z-50 px-4 w-full max-w-3xl">' +
    '<div class="font-display px-8 sm:px-11 lg:px-14 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#b88920] via-[#f3d06b] to-[#b88920] text-[#09050e] font-bold tracking-[0.12em] uppercase text-sm sm:text-base shadow-xl">✦ Barajar el Destino</div>' +
    '</div>' +
    '</div>' +
    '</main>' +
    '</div>' +
    '</div>'
  );
}

// Carga los 78 Arcanos normalizados y el Concilio en un sandbox Node para pre-renderizar SEO
function loadFullTarotCatalog() {
  const win = {
    location: { search: "", pathname: "/", protocol: "https:", href: SITE_URL },
    history: { pushState() {} },
    dispatchEvent() {},
    scrollTo() {},
    localStorage: { getItem() { return null; }, setItem() {} }
  };
  const sandbox = {
    window: win,
    self: win,
    globalThis: win,
    localStorage: win.localStorage,
    URLSearchParams,
    navigator: { userAgent: "node-build" },
    document: { body: null },
    console: { log() {}, warn() {}, error() {} }
  };
  win.window = win;
  const ctx = vm.createContext(sandbox);

  const loadList = [
    "datos_cartas.js",
    "datos_cartas/datos_sol_1.js",
    "datos_cartas/datos_sol_2.js",
    "datos_cartas/datos_sol_3.js",
    "datos_cartas/datos_sol_4.js",
    "datos_cartas/datos_sol_5.js",
    "datos_cartas/datos_sol_6.js",
    "datos_cartas/datos_luna_1.js",
    "datos_cartas/datos_luna_2.js",
    "datos_cartas/datos_luna_3.js",
    "datos_cartas/datos_luna_4.js",
    "datos_cartas/datos_luna_5.js",
    "datos_cartas/datos_luna_6.js",
    "datos_cartas/datos_menores_bastos.js",
    "datos_cartas/datos_menores_copas.js",
    "datos_cartas/datos_menores_espadas.js",
    "datos_cartas/datos_menores_oros.js",
    "datos_cartas_menores.js",
    "concilio_tarotistas.js",
    "motor_tarot.js"
  ];

  for (const rel of loadList) {
    const actualRel = resolveDataFile(rel);
    if (!actualRel) continue;
    const code = readUtf8(actualRel);
    vm.runInContext(code, ctx, { filename: actualRel });
    if (rel === "datos_cartas.js") {
      vm.runInContext(
        'if(typeof MAJOR_ARCANA!=="undefined")window.MAJOR_ARCANA=MAJOR_ARCANA;' +
        'if(typeof REVERSED_DATA!=="undefined")window.REVERSED_DATA=REVERSED_DATA;',
        ctx
      );
    }
  }
  vm.runInContext("if(window.TAROT_DB&&window.TAROT_DB.syncExtendedData)window.TAROT_DB.syncExtendedData();", ctx);

  const allCards = win.TAROT_DB.getAllCards();
  if (!Array.isArray(allCards) || allCards.length !== 78) {
    throw new Error("Se esperaban 78 cartas en TAROT_DB, se obtuvieron: " + (allCards ? allCards.length : 0) + ". Verificá que los 4 archivos datos_menores_*.js estén en datos_cartas/ o en la raíz.");
  }

  return {
    cards: allCards,
    router: win.TarotRouter,
    db: win.TAROT_DB,
    concilio: win.ConcilioEditorial
  };
}

// Reemplaza enlaces carta.html?arcano=ID en landings estáticas hacia cartas/<slug>.html
function rewriteStaticCardLinks(html, slugById) {
  return html.replace(
    /href="carta\.html\?arcano=([a-z0-9_]+)(?:(?:&amp;|&)modo=sombra)?"/gi,
    function (match, idKey) {
      const slug = slugById[String(idKey).toLowerCase()];
      if (!slug) return match;
      const isShadow = /modo=sombra/i.test(match);
      return 'href="cartas/' + slug + '.html' + (isShadow ? '?modo=sombra' : '') + '"';
    }
  );
}

// Genera una página HTML estática completa e hidratable en dist/cartas/<slug>.html
function renderStaticCardHtml({ card, cardSimbologia, combosBlockHtml = "", neighbors, author, reviewer, slug, inlineCssBlock, vendorAsset, coreAsset, grimorioAsset, cartaAsset }) {
  const isMajor = card.type === "major" || card.arcanaType === "major" || Number(card.id) <= 21;
  const canonicalUrl = SITE_URL + "cartas/" + slug + ".html";
  const cardImageRel = "../img/cartas/" + slug + ".webp";
  const cardImageAbs = SITE_URL + "img/cartas/" + slug + ".webp";
  const corr = card.correspondences || {};
  const rev = card.reversed || {};
  const revCorr = rev.correspondences || {};
  const domains = card.domains || {};
  const revDomains = rev.domains || {};
  const action = card.theAlchemy || card.actionOracle || null;

  const pageTitle = isMajor
    ? card.name + " (" + card.numeral + ") en el Tarot: Significado en Amor, Trabajo y Sombra | Oráculo del Velo Astral"
    : card.name + " en el Tarot (" + card.suitName + "): Significado en Amor, Dinero y Sombra | Oráculo del Velo Astral";

  const rawDesc =
    "Significado completo de " + card.name + " al derecho e invertida: amor, trabajo, dinero, salud, respuesta Sí o No (" +
    (corr.yesNo || "consultar") + "), simbología de la ilustración Rider-Waite y consejo práctico. " + String(card.meaning || "");
  const metaDesc = rawDesc.replace(/\s+/g, " ").trim().slice(0, 158).replace(/\s+\S*$/, "") + ".";

  const faqs = [
    {
      question: "¿Qué responde " + card.name + " en una tirada de Tarot Sí o No?",
      answer:
        "Al derecho (En Luz), la respuesta oracular de " + card.name + " es: “" + (corr.yesNo || "Sí") +
        "”. En polaridad invertida (En Sombra), señala: “" +
        (revCorr.yesNo || rev.yesNo || "Pausa o revisión previa antes de avanzar") + "”."
    },
    {
      question: isMajor
        ? "¿Cuál es la correspondencia cabalística y alquímica de " + card.name + "?"
        : "¿Cuál es el elemento, decanato astrológico y tiempo de " + card.name + "?",
      answer:
        (corr.hebrewLetter
          ? "Está regida por la letra hebrea " + corr.hebrewLetter + (corr.treeOfLifePath ? " (" + corr.treeOfLifePath + ")" : "") + ". "
          : "Pertenece al elemento " + (corr.element || "") + " (" + (corr.astro || "") + "). ") +
        (corr.alchemy ? "En alquimia representa: " + corr.alchemy + ". " : "") +
        (corr.tarotTiming ? "Tiempo orientativo: " + corr.tarotTiming + "." : "")
    },
    {
      question: "¿Qué significa " + card.name + " en el amor, el trabajo y el dinero?",
      answer:
        "En el amor: " + (domains.love || "") +
        " En el trabajo: " + (domains.work || "") +
        (domains.money ? " En el dinero: " + domains.money : "")
    },
    {
      question: "¿Qué consejo práctico o acto simbólico propone " + card.name + "?",
      answer:
        (action && action.psychomagicAct
          ? action.psychomagicAct + (action.talismanPhrase ? " Mantra: “" + action.talismanPhrase + "”. " : " ")
          : "") +
        "Consejo: “" + (card.counsel || "") + "”."
    }
  ];

  // Unifica en un solo FAQPage JSON-LD las preguntas de lectura + las 3 preguntas SEO de la lámina RWS
  const faqMainEntity = faqs.map(function (f) {
    return {
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": { "@type": "Answer", "text": f.answer }
    };
  }).concat(obtenerEntidadesFaqSimbologia(cardSimbologia));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "headline": pageTitle.replace(" | Oráculo del Velo Astral", ""),
        "description": metaDesc,
        "inLanguage": "es",
        "mainEntityOfPage": canonicalUrl,
        "image": cardImageAbs,
        "dateModified": TODAY_ISO,
        "author": {
          "@type": "Person",
          "name": author.name,
          "jobTitle": author.role,
          "image": SITE_URL + author.image,
          "url": SITE_URL + "sobre-nosotros.html#" + author.id,
          "knowsAbout": author.focusTags || []
        },
        "reviewedBy": {
          "@type": "Person",
          "name": reviewer.name,
          "jobTitle": reviewer.role,
          "image": SITE_URL + reviewer.image,
          "url": SITE_URL + "sobre-nosotros.html#" + reviewer.id,
          "knowsAbout": reviewer.focusTags || []
        },
        "publisher": {
          "@type": "Organization",
          "name": "Oráculo del Velo Astral",
          "url": SITE_URL
        }
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Oráculo", "item": SITE_URL },
          {
            "@type": "ListItem",
            "position": 2,
            "name": isMajor ? "Arcanos Mayores" : "Palo de " + card.suitName,
            "item": SITE_URL + "tarot-si-o-no.html"
          },
          { "@type": "ListItem", "position": 3, "name": card.name, "item": canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqMainEntity
      }
    ]
  };

  const nodosCalibradosHtml = generarHtmlNodosCalibrados(cardSimbologia);
  const botonSimbologiaHtml = generarHtmlBotonSimbologia(slug, { enFicha: true });
  const seccionSimbologiaHtml = generarHtmlSimbologia(cardSimbologia);
  const perCardSimbologiaScript = cardSimbologia
    ? "window.SIMBOLOGIA_ILUSTRACIONES=window.SIMBOLOGIA_ILUSTRACIONES||{};window.SIMBOLOGIA_ILUSTRACIONES[" +
      JSON.stringify(slug) +
      "]=" +
      safeJsonLd(cardSimbologia) +
      ";"
    : "";

  const prevLink = neighbors && neighbors.prev
    ? '<a href="' + escHtml(neighbors.prev.slug) + '.html" class="p-4 rounded-xl bg-[#0c0717]/95 border border-amber-500/35 hover:border-amber-300 transition flex items-center gap-4">' +
      '<span class="font-display text-amber-300 font-bold">' + escHtml(neighbors.prev.numeral) + '</span>' +
      '<span><span class="block font-ui text-xs uppercase text-amber-300/95">← Carta Anterior</span><strong class="font-display text-lg text-amber-100">' + escHtml(neighbors.prev.name) + '</strong></span></a>'
    : "";

  const nextLink = neighbors && neighbors.next
    ? '<a href="' + escHtml(neighbors.next.slug) + '.html" class="p-4 rounded-xl bg-[#0c0717]/95 border border-amber-500/35 hover:border-amber-300 transition flex items-center justify-end gap-4 text-right">' +
      '<span><span class="block font-ui text-xs uppercase text-amber-300/95">Carta Siguiente →</span><strong class="font-display text-lg text-amber-100">' + escHtml(neighbors.next.name) + '</strong></span>' +
      '<span class="font-display text-amber-300 font-bold">' + escHtml(neighbors.next.numeral) + '</span></a>'
    : "";

  const relatedLinks = ((neighbors && neighbors.related) || []).map(function (rel) {
    return (
      '<a href="' + escHtml(rel.slug) + '.html" class="p-3 rounded-xl bg-[#0c0717]/95 border border-purple-500/30 hover:border-amber-300 transition text-center">' +
      '<span class="font-display text-xs text-amber-300 block">' + escHtml(rel.numeral) + '</span>' +
      '<span class="font-ui text-sm font-bold text-amber-100">' + escHtml(rel.name) + '</span></a>'
    );
  }).join("");

  const faqHtml = faqs.map(function (f) {
    return (
      '<details class="p-4 rounded-2xl bg-[#0c0717]/95 border border-amber-500/30" open>' +
      '<summary class="font-ui cursor-pointer font-bold text-amber-200">' + escHtml(f.question) + '</summary>' +
      '<p class="mt-3 text-base text-amber-50/95 leading-relaxed">' + escHtml(f.answer) + '</p>' +
      '</details>'
    );
  }).join("\n        ");

  const nodesHtml = (card.nodes || []).map(function (n) {
    return (
      '<li class="p-4 rounded-xl bg-white/[0.03] border border-amber-400/30">' +
      '<strong class="font-ui text-sm text-amber-200 block">' + escHtml(n.title) + '</strong>' +
      '<p class="text-base text-amber-50/95 mt-1">' + escHtml(n.secret) + '</p></li>'
    );
  }).join("");

  return (
    '<!DOCTYPE html>\n' +
    '<html lang="es">\n' +
    '<head>\n' +
    '  <meta charset="UTF-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />\n' +
    '  <meta name="theme-color" content="#040207" />\n' +
    '  <title>' + escHtml(pageTitle) + '</title>\n' +
    '  <meta name="description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta name="robots" content="index, follow" />\n' +
    '  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />\n' +
    '  <link rel="canonical" href="' + escHtml(canonicalUrl) + '" />\n' +
    '  <meta property="og:type" content="article" />\n' +
    '  <meta property="og:locale" content="es_AR" />\n' +
    '  <meta property="og:site_name" content="Oráculo del Velo Astral" />\n' +
    '  <meta property="og:title" content="' + escHtml(pageTitle) + '" />\n' +
    '  <meta property="og:description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta property="og:url" content="' + escHtml(canonicalUrl) + '" />\n' +
    '  <meta property="og:image" content="' + escHtml(cardImageAbs) + '" />\n' +
    '  <meta name="twitter:card" content="summary_large_image" />\n' +
    '  <meta name="twitter:title" content="' + escHtml(pageTitle) + '" />\n' +
    '  <meta name="twitter:description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta name="twitter:image" content="' + escHtml(cardImageAbs) + '" />\n\n' +
    '  <script type="application/ld+json">' + safeJsonLd(jsonLd) + '</script>\n\n' +
    '  <link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
    '  <link rel="preload" as="style" href="' + GOOGLE_FONTS_URL + '" />\n' +
    '  <link rel="stylesheet" href="' + GOOGLE_FONTS_URL + '" media="print" onload="this.media=\'all\'" />\n' +
    '  <noscript><link rel="stylesheet" href="' + GOOGLE_FONTS_URL + '" /></noscript>\n' +
    '  ' + inlineCssBlock + '\n\n' +
    '  <script>window.__VELO_STATIC_CARDS__=true;window.__VELO_STATIC_CARD_ID__=' + JSON.stringify(String(card.id)) + ';window.__VELO_BASE_PREFIX__="../";' + perCardSimbologiaScript + '</script>\n' +
    '  <script defer src="../' + vendorAsset.path + '"></script>\n' +
    '  <script defer src="../' + coreAsset.path + '"></script>\n' +
    '  <script defer src="../' + grimorioAsset.path + '"></script>\n' +
    '  <script defer src="../' + cartaAsset.path + '"></script>\n\n' +
    '  <style>\n' +
    '    * { box-sizing: border-box; }\n' +
    '    html { margin: 0; padding: 0; min-height: 100%; background-color: #040207; color: #fffbeb; font-family: \'Lora\', \'Lora Fallback\', Georgia, serif; font-size: 16px; line-height: 1.65; overflow-x: hidden; -webkit-font-smoothing: antialiased; }\n' +
    '    body { margin: 0; padding: 0; min-height: 100%; background-color: #040207; color: #fffbeb; font-size: 1rem; overflow-x: hidden; }\n' +
    '    @media (min-width: 1280px) { html { font-size: 17px; } }\n' +
    '    @media (min-width: 1600px) { html { font-size: 19px; } }\n' +
    '    @media (min-width: 2048px) { html { font-size: 21px; } }\n' +
    '    .font-ui { font-family: \'Plus Jakarta Sans\', \'Jakarta Fallback\', system-ui, -apple-system, sans-serif; }\n' +
    '    .font-body { font-family: \'Lora\', \'Lora Fallback\', Georgia, serif; }\n' +
    '    .font-display, .font-cinzel, .font-cinzel-dec { font-family: \'Cinzel\', Georgia, serif; }\n' +
    '  </style>\n' +
    '</head>\n' +
    '<body>\n' +
    '  <div id="root">\n' +
    '    <div style="background:radial-gradient(ellipse at 50% 25%, #190e30 0%, #090510 55%, #040207 100%)" class="min-h-screen text-amber-50 pb-24">\n' +
    '      <header class="sticky top-0 z-50 bg-[#040207] border-b border-[#d4af37]/35 px-4 py-3">\n' +
    '        <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">\n' +
    '          <nav aria-label="Breadcrumb" class="font-ui text-xs sm:text-[13px] uppercase tracking-[0.08em] text-amber-200/95 flex items-center gap-2">\n' +
    '            <a href="../index.html" class="hover:text-amber-300">Oráculo</a>\n' +
    '            <span class="text-amber-500">›</span>\n' +
    '            <span>' + escHtml(isMajor ? "Arcanos Mayores" : "Palo de " + card.suitName) + '</span>\n' +
    '            <span class="text-amber-500">›</span>\n' +
    '            <span class="text-amber-300 font-bold">' + escHtml(card.name) + '</span>\n' +
    '          </nav>\n' +
    '          <a href="../index.html" class="font-ui px-4 py-1.5 rounded-full bg-amber-400 text-[#09050e] text-xs font-bold uppercase tracking-wider">✦ Consultar Altar</a>\n' +
    '        </div>\n' +
    '      </header>\n\n' +
    '      <main class="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-12">\n' +
    '        <header class="text-center space-y-4">\n' +
    '          <span class="font-ui inline-block px-4 py-1 rounded-full bg-amber-500/10 border border-amber-400/40 text-xs uppercase tracking-[0.12em] text-amber-300">' +
    escHtml(isMajor ? "Arcano Mayor " + card.numeral : "Arcano Menor • Palo de " + card.suitName + " (" + card.numeral + ")") + '</span>\n' +
    '          <h1 class="font-display text-3xl sm:text-5xl md:text-6xl font-bold text-amber-200">' + escHtml(card.name) + '</h1>\n' +
    '          <p class="font-ui text-sm sm:text-base uppercase tracking-[0.08em] text-amber-400">“' + escHtml(card.subtitle) + '”</p>\n' +
    '          <div class="flex flex-col items-center pt-2">\n' +
    '            <div class="carta-imagen-wrapper" style="max-width:252px;">\n' +
    '              <img src="' + escHtml(cardImageRel) + '" width="440" height="768" alt="' + escHtml(card.imageAlt || ("Carta del tarot " + card.name)) + '" fetchpriority="high" decoding="async" class="w-[224px] h-[390px] sm:w-[252px] sm:h-[438px] object-contain rounded-xl bg-[#f2e8d2] border-2 border-[#d4af37]/80 shadow-xl" />\n' +
    (nodosCalibradosHtml ? '              ' + nodosCalibradosHtml + '\n' : '') +
    '            </div>\n' +
    (botonSimbologiaHtml ? '            <div class="simbologia-btn-row">' + botonSimbologiaHtml + '</div>\n' : '') +
    '          </div>\n' +
    '          <div class="flex flex-wrap justify-center gap-2 pt-2 text-xs font-ui">\n' +
    '            <span class="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200">Elemento: <strong>' + escHtml(corr.element || card.rootElement) + '</strong></span>\n' +
    '            <span class="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/40 text-purple-200">Regente: <strong>' + escHtml(corr.astro || "") + '</strong></span>\n' +
    '            <span class="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-200">Tarot Sí/No: <strong>' + escHtml(corr.yesNo || "") + '</strong></span>\n' +
    (corr.tarotTiming ? '            <span class="px-3 py-1 rounded-full bg-white/[0.05] border border-amber-400/30 text-amber-100">Tiempo: <strong>' + escHtml(corr.tarotTiming) + '</strong></span>\n' : "") +
    '          </div>\n' +
    '        </header>\n\n' +
    (card.oracleVoice
      ? '        <section class="p-6 sm:p-8 rounded-3xl bg-[#0c0717]/95 border-2 border-[#d4af37]/60 space-y-3">\n' +
        '          <span class="font-ui text-xs uppercase tracking-[0.12em] font-bold text-amber-300 block">☉ La Voz de ' + escHtml(card.name) + ' en Luz</span>\n' +
        '          <blockquote class="text-xl sm:text-2xl italic text-amber-50 leading-relaxed">“' + escHtml(card.oracleVoice) + '”</blockquote>\n' +
        (corr.hermeticAxiom ? '          <p class="text-sm text-amber-200/95 pt-2 border-t border-white/10"><strong>Axioma:</strong> ' + escHtml(corr.hermeticAxiom) + '</p>\n' : "") +
        '        </section>\n\n'
      : "") +
    '        <section class="p-6 sm:p-8 rounded-3xl bg-[#0c0717]/95 border border-amber-400/35 space-y-5">\n' +
    '          <h2 class="font-display text-2xl sm:text-3xl text-amber-200">Significado de ' + escHtml(card.name) + ' al Derecho (En Luz)</h2>\n' +
    '          <p class="text-lg text-amber-50/95 leading-relaxed">' + escHtml(card.meaning) + '</p>\n' +
    (card.psyche ? '          <div class="p-5 rounded-2xl bg-purple-950/30 border border-purple-400/30"><h3 class="font-ui text-xs uppercase tracking-wider text-purple-300 font-bold mb-2">Espejo Psicológico</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(card.psyche) + '</p></div>\n' : "") +
    (nodesHtml ? '          <div><h3 class="font-ui text-xs uppercase tracking-wider text-amber-300 font-bold mb-3">Claves Simbólicas de la Carta</h3><ul class="grid grid-cols-1 md:grid-cols-3 gap-4">' + nodesHtml + '</ul></div>\n' : "") +
    '        </section>\n\n' +
    '        <section class="space-y-5">\n' +
    '          <h2 class="font-display text-2xl sm:text-3xl text-amber-200">Los 5 Dominios de ' + escHtml(card.name) + '</h2>\n' +
    '          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">\n' +
    '            <article class="p-6 rounded-2xl bg-[#0c0717]/95 border border-rose-500/40 flex flex-col justify-between gap-3"><div class="space-y-2"><h3 class="font-ui text-sm uppercase tracking-wider text-rose-300 font-bold">♥ Amor y Vínculos</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(domains.love || "") + '</p></div><div class="pt-3 border-t border-rose-400/20 flex flex-wrap items-center justify-between gap-2"><span class="font-ui text-xs text-rose-200/85">¿Resuena con tu historia?</span><a href="../index.html?modo=amor" class="font-ui px-3 py-1 rounded-full bg-rose-500/20 border border-rose-300/65 text-rose-100 text-xs uppercase tracking-wider font-bold">♥ Probar en Tarot del Amor (6) ›</a></div></article>\n' +
    '            <article class="p-6 rounded-2xl bg-[#0c0717]/95 border border-amber-500/30 flex flex-col justify-between gap-3"><div class="space-y-2"><h3 class="font-ui text-sm uppercase tracking-wider text-amber-300 font-bold">✦ Trabajo y Vocación</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(domains.work || "") + '</p></div><div class="pt-3 border-t border-amber-400/20 flex flex-wrap items-center justify-between gap-2"><span class="font-ui text-xs text-amber-200/85">¿Decisión laboral?</span><a href="../index.html?modo=cruz" class="font-ui px-3 py-1 rounded-full bg-sky-500/20 border border-sky-300/65 text-sky-100 text-xs uppercase tracking-wider font-bold">✚ Evaluar en Tirada en Cruz (5) ›</a></div></article>\n' +
    (domains.money ? '            <article class="p-6 rounded-2xl bg-[#0c0717]/95 border border-emerald-400/40 space-y-2"><h3 class="font-ui text-sm uppercase tracking-wider text-emerald-300 font-bold">◈ Dinero y Recursos</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(domains.money) + '</p></article>\n' : "") +
    '            <article class="p-6 rounded-2xl bg-[#0c0717]/95 border border-purple-500/30 space-y-2"><h3 class="font-ui text-sm uppercase tracking-wider text-purple-300 font-bold">☾ Espíritu y Propósito</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(domains.spirit || "") + '</p></article>\n' +
    (domains.healthAndEnergy ? '            <article class="p-6 rounded-2xl bg-[#0c0717]/95 border border-sky-500/40 space-y-2"><h3 class="font-ui text-sm uppercase tracking-wider text-sky-300 font-bold">✧ Cuerpo y Energía</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(domains.healthAndEnergy) + '</p></article>\n' : "") +
    '          </div>\n' +
    '        </section>\n\n' +
    '        <section class="p-6 sm:p-8 rounded-3xl bg-[#0c0717]/95 border border-purple-400/45 space-y-5">\n' +
    '          <h2 class="font-display text-2xl sm:text-3xl text-purple-200">' + escHtml(card.name) + ' Invertida (En Sombra)</h2>\n' +
    (rev.subtitle ? '          <p class="font-ui text-sm uppercase tracking-wider text-purple-300">“' + escHtml(rev.subtitle) + '”</p>\n' : "") +
    '          <p class="text-lg text-amber-50/95 leading-relaxed">' + escHtml(rev.meaning || card.lightAndShadow || "") + '</p>\n' +
    (rev.theWound || rev.theIllusion
      ? '          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
        (rev.theWound ? '<div class="p-5 rounded-2xl bg-white/[0.03] border border-purple-400/35"><h3 class="font-ui text-xs uppercase tracking-wider text-purple-300 font-bold mb-2">✦ La Herida Raíz</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(rev.theWound) + '</p></div>' : "") +
        (rev.theIllusion ? '<div class="p-5 rounded-2xl bg-amber-500/[0.06] border border-amber-400/35"><h3 class="font-ui text-xs uppercase tracking-wider text-amber-300 font-bold mb-2">✦ El Espejismo del Ego</h3><p class="text-base text-amber-50/95 leading-relaxed">' + escHtml(rev.theIllusion) + '</p></div>' : "") +
        '</div>\n'
      : "") +
    (revDomains.love || revDomains.work
      ? '          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
        (revDomains.love ? '<div class="p-4 rounded-xl bg-white/[0.02] border border-white/10"><strong class="font-ui text-xs uppercase text-rose-300 block mb-1">Amor en Sombra</strong><p class="text-base text-amber-50/95">' + escHtml(revDomains.love) + '</p></div>' : "") +
        (revDomains.work ? '<div class="p-4 rounded-xl bg-white/[0.02] border border-white/10"><strong class="font-ui text-xs uppercase text-amber-300 block mb-1">Trabajo en Sombra</strong><p class="text-base text-amber-50/95">' + escHtml(revDomains.work) + '</p></div>' : "") +
        '</div>\n'
      : "") +
    '        </section>\n\n' +
    (action
      ? '        <section class="p-6 sm:p-8 rounded-3xl bg-[#0c0717]/95 border border-amber-400/45 space-y-4">\n' +
        '          <h2 class="font-display text-2xl sm:text-3xl text-amber-200">Oráculo de Acción y Psicomagia</h2>\n' +
        '          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">\n' +
        '            <div class="p-5 rounded-2xl bg-emerald-950/35 border border-emerald-400/40"><h3 class="font-ui text-xs uppercase tracking-wider text-emerald-300 font-bold mb-1">✦ Decreto Ejecutivo</h3><p class="text-base text-amber-50/95">' + escHtml(action.command || "") + '</p></div>\n' +
        '            <div class="p-5 rounded-2xl bg-rose-950/35 border border-rose-400/40"><h3 class="font-ui text-xs uppercase tracking-wider text-rose-300 font-bold mb-1">⊘ Prohibición Iniciática</h3><p class="text-base text-amber-50/95">' + escHtml(action.prohibition || "") + '</p></div>\n' +
        '          </div>\n' +
        '          <div class="p-5 rounded-2xl bg-amber-500/[0.08] border border-amber-400/45"><h3 class="font-ui text-xs uppercase tracking-wider text-amber-300 font-bold mb-1">⚗ Acto Simbólico</h3><p class="text-base text-amber-100">' + escHtml(action.psychomagicAct || "") + '</p></div>\n' +
        (action.talismanPhrase ? '          <p class="text-center text-xl italic text-amber-200 font-semibold pt-2">“' + escHtml(action.talismanPhrase) + '”</p>\n' : "") +
        '        </section>\n\n'
      : "") +
    (seccionSimbologiaHtml ? '        ' + seccionSimbologiaHtml + '\n\n' : '') +
    (combosBlockHtml ? '        ' + combosBlockHtml + '\n\n' : '') +
    '        <section class="space-y-4">\n' +
    '          <h2 class="font-display text-2xl sm:text-3xl text-amber-200">Preguntas Frecuentes sobre ' + escHtml(card.name) + '</h2>\n' +
    '          ' + faqHtml + '\n' +
    '        </section>\n\n' +
    '        <section class="p-6 rounded-3xl bg-[#0c0717]/95 border border-amber-500/35 space-y-3">\n' +
    '          <span class="font-ui text-xs uppercase tracking-wider text-amber-300 font-bold block">✦ Autoría y Revisión del Concilio del Velo Astral</span>\n' +
    '          <p class="text-base text-amber-50/95">Redacción: <a href="../sobre-nosotros.html#' + escHtml(author.id) + '" class="text-amber-200 underline">' + escHtml(author.name) + '</a> (' + escHtml(author.role) + ') • Revisión simbólica: <a href="../sobre-nosotros.html#' + escHtml(reviewer.id) + '" class="text-emerald-300 underline">' + escHtml(reviewer.name) + '</a>.</p>\n' +
    '        </section>\n\n' +
    '        <section aria-label="Tiradas interactivas recomendadas" class="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#1a0f2e] to-[#090513] border-2 border-[#d4af37]/75 text-center space-y-4">\n' +
    '          <span class="font-ui text-xs uppercase tracking-[0.12em] text-amber-300 font-bold block">✦ Llevá la energía de ' + escHtml(card.name) + ' al Altar Interactivo</span>\n' +
    '          <h2 class="font-display text-2xl sm:text-3xl text-amber-100 font-bold">Elegí tu tirada gratuita ahora</h2>\n' +
    '          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1 font-ui text-xs uppercase tracking-wider font-bold">\n' +
    '            <a href="../index.html?modo=amor" class="px-4 py-2.5 rounded-full bg-[#380b24] hover:bg-[#5e143a] border border-rose-300/80 text-rose-100">♥ Tarot del Amor (6)</a>\n' +
    '            <a href="../index.html?modo=cruz" class="px-4 py-2.5 rounded-full bg-[#0a1830] hover:bg-[#153159] border border-sky-300/80 text-sky-100">✚ Tirada en Cruz (5)</a>\n' +
    '            <a href="../index.html?modo=cruz-celta" class="px-4 py-2.5 rounded-full bg-[#231506] hover:bg-[#4a2b0d] border border-amber-300/80 text-amber-100">✦ Cruz Celta (10)</a>\n' +
    '            <a href="../tarot-si-o-no.html" class="px-4 py-2.5 rounded-full bg-[#07211b] hover:bg-[#13352f] border border-emerald-400/75 text-emerald-100">♎ Tarot Sí o No</a>\n' +
    '          </div>\n' +
    '        </section>\n\n' +
    '        <footer class="pt-8 border-t border-amber-500/30 space-y-6">\n' +
    '          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' + prevLink + nextLink + '</div>\n' +
    (relatedLinks ? '          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">' + relatedLinks + '</div>\n' : "") +
    '          <div class="pt-6 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-3 text-xs font-ui text-amber-200/90">\n' +
    '            <span>✦ Oráculo del Velo Astral</span>\n' +
    '            <div class="flex flex-wrap gap-4"><a href="../index.html">Altar</a><a href="../tarot-del-amor.html">Tarot del Amor</a><a href="../tirada-en-cruz.html">Tirada en Cruz</a><a href="../cruz-celta.html">Cruz Celta</a><a href="../tarot-si-o-no.html">Tarot Sí o No</a><a href="../sobre-nosotros.html">Sobre Nosotros</a><a href="../privacidad.html">Privacidad</a></div>\n' +
    '          </div>\n' +
    '        </footer>\n' +
    '      </main>\n' +
    '    </div>\n' +
    '  </div>\n\n' +
    '  <script>\n' +
    '    document.addEventListener("DOMContentLoaded", function mountStaticCard() {\n' +
    '      if (!window.React || !window.ReactDOM || !window.ArcanaPageLayout || !window.TarotRouter) return;\n' +
    '      const { useState, useEffect } = React;\n' +
    '      function StaticCardApp() {\n' +
    '        const [routeData, setRouteData] = useState(function () { return window.TarotRouter.resolveCurrentUrl(' + JSON.stringify(String(card.id)) + '); });\n' +
    '        useEffect(function () {\n' +
    '          function onPop() { setRouteData(window.TarotRouter.resolveCurrentUrl(' + JSON.stringify(String(card.id)) + ')); }\n' +
    '          window.addEventListener("popstate", onPop);\n' +
    '          return function () { window.removeEventListener("popstate", onPop); };\n' +
    '        }, []);\n' +
    '        if (!routeData || !routeData.card) return null;\n' +
    '        return React.createElement(window.ArcanaPageLayout, { card: routeData.card, neighbors: routeData.neighbors });\n' +
    '      }\n' +
    '      const rootEl = document.getElementById("root");\n' +
    '      if (rootEl) {\n' +
    '        ReactDOM.createRoot(rootEl).render(React.createElement(StaticCardApp));\n' +
    '      }\n' +
    '    });\n' +
    '  </script>\n' +
    '</body>\n' +
    '</html>\n'
  );
}

function buildSitemapXml(cards, combos = []) {
  const entries = [
    { loc: SITE_URL, changefreq: "weekly", priority: "1.0" },
    { loc: SITE_URL + "tarot-del-amor.html", changefreq: "weekly", priority: "0.95" },
    { loc: SITE_URL + "tirada-en-cruz.html", changefreq: "weekly", priority: "0.95" },
    { loc: SITE_URL + "cruz-celta.html", changefreq: "weekly", priority: "0.95" },
    { loc: SITE_URL + "tarot-si-o-no.html", changefreq: "weekly", priority: "0.9" },
    { loc: SITE_URL + "combinaciones.html", changefreq: "weekly", priority: "0.92" },
    { loc: SITE_URL + "sobre-nosotros.html", changefreq: "monthly", priority: "0.7" },
    { loc: SITE_URL + "privacidad.html", changefreq: "yearly", priority: "0.4" }
  ];
  for (const c of cards) {
    const isMajor = c.type === "major" || c.arcanaType === "major" || Number(c.id) <= 21;
    entries.push({
      loc: SITE_URL + "cartas/" + c.slug + ".html",
      changefreq: "monthly",
      priority: isMajor ? "0.85" : "0.75"
    });
  }
  for (const cb of combos) {
    entries.push({
      loc: SITE_URL + "combinaciones/" + cb.slug + ".html",
      changefreq: "monthly",
      priority: cb.isCurated ? "0.8" : "0.72"
    });
  }
  const body = entries.map(function (e) {
    return (
      "  <url>\n" +
      "    <loc>" + escHtml(e.loc) + "</loc>\n" +
      "    <lastmod>" + TODAY_ISO + "</lastmod>\n" +
      "    <changefreq>" + e.changefreq + "</changefreq>\n" +
      "    <priority>" + e.priority + "</priority>\n" +
      "  </url>"
    );
  }).join("\n");

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    body + "\n" +
    "</urlset>\n"
  );
}

async function main() {
  const t0 = Date.now();
  console.log("✦ Iniciando build de producción v11.0 (78 Láminas WebP RWS + Enciclopedia Iconográfica + 0 SVG Legacy)...\n");

  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true, force: true });
  }
  fs.mkdirSync(ASSETS, { recursive: true });
  fs.mkdirSync(DIST_CARDS, { recursive: true });
  fs.mkdirSync(DIST_COMBOS, { recursive: true });
  fs.writeFileSync(path.join(DIST, ".nojekyll"), "", "utf8");

  copyDirRecursive(path.join(ROOT, "img"), path.join(DIST, "img"));
  for (const staticFile of ["favicon.svg", "robots.txt", "oraculo.html", "CNAME"]) {
    const src = path.join(ROOT, staticFile);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(DIST, staticFile));
    }
  }

  const reportRows = [];

  // --------------------------------------------------------------------------
  // 0. Cargar Enciclopedia Iconográfica Rider-Waite-Smith (78 cartas)
  // --------------------------------------------------------------------------
  const { mapa: simbologiaMap, archivos: archivosSimbologia } = cargarSimbologiaEnNode(ROOT);
  auditarCruceSimbologia(simbologiaMap, path.join(ROOT, "img", "cartas"));

  const { engine: combosEngine } = cargarCombinacionesEnNode(ROOT);
  const activeLocale = "es";
  const localeCtx = combosEngine.getLocaleData(activeLocale);
  const allCombinations = combosEngine.buildAllCombinations(activeLocale);
  if (allCombinations.length !== 231) {
    throw new Error("[Combinaciones] Se esperaban 231 pares de Arcanos Mayores, se obtuvieron: " + allCombinations.length);
  }
  console.log("[Combinaciones] Generadas " + allCombinations.length + " combinaciones relacionales (" + allCombinations.filter((c) => c.isCurated).length + " curadas a mano).");

  const combosCssMin = await esbuild.transform(readUtf8("combinaciones.css"), {
    loader: "css",
    minify: true,
    legalComments: "none",
    sourcefile: "combinaciones.css"
  });
  const combosCssClean = combosCssMin.code.trim().replace(/<\/style/gi, "<\\/style");
  const combosInlineCssBlock = '<style id="velo-combos-css">' + combosCssClean + "</style>";

  // --------------------------------------------------------------------------
  // 1. Compilar Tailwind CSS v3 + simbologia.css -> assets/styles.min.css (inline)
  // --------------------------------------------------------------------------
  const twBin = path.join(ROOT, "node_modules", "tailwindcss", "lib", "cli.js");
  if (!fs.existsSync(twBin)) {
    throw new Error("No se encontró tailwindcss en node_modules. Ejecutá primero: npm install");
  }
  const cssOutPath = path.join(ASSETS, "styles.min.css");
  execFileSync(
    process.execPath,
    [
      twBin,
      "-c", path.join(ROOT, "tailwind.config.cjs"),
      "-i", path.join(ROOT, "tailwind.input.css"),
      "-o", cssOutPath,
      "--minify"
    ],
    { stdio: "inherit" }
  );
  let cssStr = fs.readFileSync(cssOutPath, "utf8");
  if (fs.existsSync(path.join(ROOT, "simbologia.css"))) {
    const simbCssMin = await esbuild.transform(readUtf8("simbologia.css"), {
      loader: "css",
      minify: true,
      legalComments: "none",
      sourcefile: "simbologia.css"
    });
    cssStr += "\n" + simbCssMin.code.trim();
  }
  cssStr += "\n@media (min-width:1280px){html{font-size:17px}}@media (min-width:1600px){html{font-size:19px}}@media (min-width:2048px){html{font-size:21px}}";
  cssStr = cssStr.replace(/<\/style/gi, "<\\/style");
  fs.writeFileSync(cssOutPath, cssStr, "utf8");

  const cssBuf = Buffer.from(cssStr, "utf8");
  const cssGz = zlib.gzipSync(cssBuf, { level: 9 });
  const cssHash = shortHash(cssBuf);
  reportRows.push({ file: "assets/styles.min.css (inline)", raw: kb(cssBuf.length), gzip: kb(cssGz.length), hash: cssHash });
  const inlineCssBlock = '<style id="velo-tw-css">' + cssStr + "</style>";

  // --------------------------------------------------------------------------
  // 1B. Dorso WebP Real (img/cartas/dorso.webp con hash de caché)
  // --------------------------------------------------------------------------
  const dorsoDiskPath = path.join(ROOT, "img", "cartas", "dorso.webp");
  if (!fs.existsSync(dorsoDiskPath)) {
    throw new Error("Falta el dorso en img/cartas/dorso.webp. Copiá el archivo antes de compilar.");
  }
  const dorsoBuf = fs.readFileSync(dorsoDiskPath);
  const dorsoHash = shortHash(dorsoBuf);
  const cardBackAsset = { path: "img/cartas/dorso.webp?v=" + dorsoHash, hash: dorsoHash };
  reportRows.push({
    file: "img/cartas/dorso.webp",
    raw: kb(dorsoBuf.length),
    gzip: kb(dorsoBuf.length),
    hash: dorsoHash
  });

  // --------------------------------------------------------------------------
  // 1C. Bundle Vendor Autónomo Local (React 18.3.1 + ReactDOM + Framer Motion 10.18.0)
  //     Elimina redirecciones HTTP 302 de unpkg.com y habilita modo 100% offline en file:///
  // --------------------------------------------------------------------------
  const vendorSources = [
    "node_modules/react/umd/react.production.min.js",
    "node_modules/react-dom/umd/react-dom.production.min.js",
    "node_modules/framer-motion/dist/framer-motion.js"
  ];
  const vendorParts = vendorSources.map((rel) => {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      throw new Error("Falta dependencia vendor: " + rel + ". Ejecutá primero: npm install");
    }
    return fs.readFileSync(full, "utf8").replace(/^\/\/#\s*sourceMappingURL=.*$/gm, "").trim();
  });
  const vendorAsset = writeAssetAndReport("vendor.bundle.min.js", vendorParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 2. Bundle Crítico 1: assets/core.bundle.min.js (~45 KB gzip)
  // --------------------------------------------------------------------------
  const coreParts = [];
  coreParts.push(await minifyPlainJs(readUtf8("datos_cartas.js"), "datos_cartas.js"));
  coreParts.push(
    'if(typeof MAJOR_ARCANA!=="undefined"&&!window.MAJOR_ARCANA)window.MAJOR_ARCANA=MAJOR_ARCANA;' +
    'if(typeof REVERSED_DATA!=="undefined"&&!window.REVERSED_DATA)window.REVERSED_DATA=REVERSED_DATA;'
  );
  coreParts.push(await minifyPlainJs(readUtf8("motor_tarot.js"), "motor_tarot.js"));
  coreParts.push(await minifyPlainJs(readUtf8("motor_audio.js"), "motor_audio.js"));
  coreParts.push(await compileJsxFile("tarot_diorama_renderer.js"));
  const coreAsset = writeAssetAndReport("core.bundle.min.js", coreParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 3. Bundle Diferido: assets/grimorio.bundle.min.js
  //    Incluye los 4 palos menores editoriales + 12 volúmenes + Trina + Sí/No + Concilio + Simbología RWS
  // --------------------------------------------------------------------------
  const grimorioParts = [];
  for (const mf of [
    "datos_cartas/datos_menores_bastos.js",
    "datos_cartas/datos_menores_copas.js",
    "datos_cartas/datos_menores_espadas.js",
    "datos_cartas/datos_menores_oros.js"
  ]) {
    const actualMf = resolveDataFile(mf);
    if (actualMf) {
      grimorioParts.push(await minifyPlainJs(readUtf8(actualMf), actualMf));
    }
  }
  grimorioParts.push(await minifyPlainJs(readUtf8("datos_cartas_menores.js"), "datos_cartas_menores.js"));
  grimorioParts.push('if(typeof MINOR_ARCANA!=="undefined"&&!window.MINOR_ARCANA)window.MINOR_ARCANA=MINOR_ARCANA;');

  const grimoireFiles = [
    "datos_cartas/datos_sol_1.js",
    "datos_cartas/datos_sol_2.js",
    "datos_cartas/datos_sol_3.js",
    "datos_cartas/datos_sol_4.js",
    "datos_cartas/datos_sol_5.js",
    "datos_cartas/datos_sol_6.js",
    "datos_cartas/datos_luna_1.js",
    "datos_cartas/datos_luna_2.js",
    "datos_cartas/datos_luna_3.js",
    "datos_cartas/datos_luna_4.js",
    "datos_cartas/datos_luna_5.js",
    "datos_cartas/datos_luna_6.js",
    "datos_cartas/datos_trina.js",
    "datos_cartas/datos_sino.js",
    "datos_cartas/datos_cruz_celta_arcanos.js",
    "datos_cartas/datos_cruz_celta.js",
    "datos_cartas/datos_cruz_simple_ext.js",
    "datos_cartas/datos_cruz_simple.js",
    "datos_cartas/datos_tarot_amor_ext.js",
    "datos_cartas/datos_tarot_amor.js"
  ];
  for (const gf of grimoireFiles) {
    const actualGf = resolveDataFile(gf);
    if (actualGf) {
      grimorioParts.push(await minifyPlainJs(readUtf8(actualGf), actualGf));
    }
  }
  if (fs.existsSync(path.join(ROOT, "concilio_tarotistas.js"))) {
    grimorioParts.push(await minifyPlainJs(readUtf8("concilio_tarotistas.js"), "concilio_tarotistas.js"));
  }
  // Nota v11.0: Los 5 archivos simbologia_*.js ya NO inflan grimorio.bundle.min.js (-163 KB gzip).
  // Cada dist/cartas/<slug>.html recibe inline solo su propia carta y dist/carta.html carga simbologia.all.min.js.

  const finalizeGrimorio = await minifyPlainJs(`
    (function finalizeExtendedGrimorio() {
      if (window.TAROT_DB && typeof window.TAROT_DB.syncExtendedData === "function") {
        window.TAROT_DB.syncExtendedData();
      }
      if (!window.__VELO_HAS_EXTRA_BUNDLE__) {
        window.__veloGrimorioReady = true;
        try { window.dispatchEvent(new CustomEvent("velo-grimorio-ready")); } catch (e) {}
      }
    })();
  `, "finalize_grimorio.js");
  grimorioParts.push(finalizeGrimorio);

  const grimorioAsset = writeAssetAndReport("grimorio.bundle.min.js", grimorioParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 4. Bundle Crítico 2 (index.html): assets/altar.bundle.min.js (Liviano • Móvil Fast)
  // --------------------------------------------------------------------------
  const altarParts = [];
  for (const af of [
    "rig_sibilia.js",
    "motor_tirada_trina.js",
    "motor_tirada_sino.js",
    "perfil_consultante.js",
    "grimorio_personal.js",
    "particulas.js",
    "diorama_carta.js",
    "vista_carta_unica.js",
    "escenario_altar.js",
    "motor_tirada.js"
  ]) {
    if (fs.existsSync(path.join(ROOT, af))) {
      altarParts.push(await compileJsxFile(af));
    }
  }
  // motor_tirada.js renderiza el botón de simbología nativamente en React (0 MutationObserver).
  const altarAsset = writeAssetAndReport("altar.bundle.min.js", altarParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 4B. Bundle Bajo Demanda (index.html): assets/motores_extra.bundle.min.js
  //     Motores secundarios (Cruz Celta, Tirada en Cruz, Tarot del Amor y Tarjeta
  //     Compartible): se descargan en paralelo con el Grimorio al primer toque o ?modo=
  //     sin frenar la apertura inicial en celulares ni inflar las 78 fichas SEO.
  // --------------------------------------------------------------------------
  const extraParts = [];
  for (const ef of [
    "motor_cruz_celta.js",
    "motor_cruz_simple.js",
    "motor_tarot_amor.js",
    "tarjeta_compartible.js",
    "modo_mazo_fisico.js"
  ]) {
    if (fs.existsSync(path.join(ROOT, ef))) {
      extraParts.push(await compileJsxFile(ef));
    }
  }
  const motoresExtraAsset = writeAssetAndReport("motores_extra.bundle.min.js", extraParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 5. Bundle Crítico 2 (carta.html y 78 páginas): assets/carta.bundle.min.js
  // --------------------------------------------------------------------------
  const cartaParts = [await compileJsxFile("layout_arcano.js")];
  if (fs.existsSync(path.join(ROOT, "simbologia_ui.js"))) {
    cartaParts.push(await minifyPlainJs(readUtf8("simbologia_ui.js"), "simbologia_ui.js"));
  }
  const cartaAsset = writeAssetAndReport("carta.bundle.min.js", cartaParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 5B. Bundle de Simbología completo SOLO para respaldo legacy (dist/carta.html)
  // --------------------------------------------------------------------------
  const simbAllParts = [];
  for (const sfAbs of archivosSimbologia) {
    const relLabel = path.relative(ROOT, sfAbs);
    simbAllParts.push(await minifyPlainJs(fs.readFileSync(sfAbs, "utf8"), relLabel));
  }
  simbAllParts.push('try{window.dispatchEvent(new CustomEvent("velo-simbologia-ready"));}catch(e){}');
  const simbologiaAllAsset = writeAssetAndReport("simbologia.all.min.js", simbAllParts.join(";\n"), reportRows);

  // --------------------------------------------------------------------------
  // 6. Módulos livianos independientes para landings SEO
  // --------------------------------------------------------------------------
  const sinoMiniAsset = writeAssetAndReport(
    "datos_sino.min.js",
    await minifyPlainJs(readUtf8("datos_cartas/datos_sino.js"), "datos_sino.js"),
    reportRows
  );
  const concilioMiniAsset = writeAssetAndReport(
    "concilio.min.js",
    await minifyPlainJs(readUtf8("concilio_tarotistas.js"), "concilio_tarotistas.js"),
    reportRows
  );

  // --------------------------------------------------------------------------
  // 7. Cargar catálogo unificado de 78 Arcanos para SEO estático + mapa de slugs
  // --------------------------------------------------------------------------
  const catalog = loadFullTarotCatalog();
  const slugById = {};
  for (const c of catalog.cards) {
    slugById[String(c.id).toLowerCase()] = c.slug;
  }

  // --------------------------------------------------------------------------
  // 8. Reescritura optimizada de las 5 páginas principales hacia dist/
  // --------------------------------------------------------------------------
  // 8A. index.html (0 unpkg, 0 timer prematuro de Grimorio, LCP pre-pintado instantáneo)
  {
    let html = readUtf8("index.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      '<link rel="preload" as="image" href="' + cardBackAsset.path + '" fetchpriority="high" />\n  ' + inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    html = html.replace(/^[ \t]*<script[^>]*unpkg\.com[^>]*><\/script>[ \t]*\r?\n?/gim, "");

    const lazyLoaderInline =
      '<script>' +
      'window.__VELO_STATIC_CARDS__=true;' +
      'window.__VELO_HAS_EXTRA_BUNDLE__=true;' +
      'window.__VELO_CARD_BACK_URL__="' + cardBackAsset.path + '";' +
      '(function(){' +
      'var urls=["' + grimorioAsset.path + '","' + motoresExtraAsset.path + '"];' +
      'var p=null;' +
      'window.__veloGrimorioReady=false;' +
      'function loadJs(u){return new Promise(function(res){var s=document.createElement("script");s.src=u;s.async=true;s.onload=function(){res(true);};s.onerror=function(){res(false);};document.head.appendChild(s);});}' +
      'window.__veloEnsureGrimorio=function(){' +
        'if(window.__veloGrimorioReady)return Promise.resolve(true);' +
        'if(p)return p;' +
        'p=Promise.all(urls.map(loadJs)).then(function(r){' +
          'var ok=r.every(Boolean);' +
          'if(ok){' +
            'if(window.TAROT_DB&&typeof window.TAROT_DB.syncExtendedData==="function")window.TAROT_DB.syncExtendedData();' +
            'window.__veloGrimorioReady=true;' +
            'try{window.dispatchEvent(new CustomEvent("velo-grimorio-ready"));}catch(e){}' +
          '}' +
          'return ok;' +
        '});' +
        'return p;' +
      '};' +
      'function kick(){window.__veloEnsureGrimorio();}' +
      'if(window.location.search.indexOf("modo=sino")!==-1||window.location.search.indexOf("modo=cruz-celta")!==-1||window.location.search.indexOf("modo=celta")!==-1||window.location.search.indexOf("modo=cruz")!==-1||window.location.search.indexOf("modo=tirada-en-cruz")!==-1||window.location.search.indexOf("modo=amor")!==-1||window.location.search.indexOf("modo=tarot-del-amor")!==-1||window.location.search.indexOf("modo=mazo-fisico")!==-1||window.location.search.indexOf("modo=fisico")!==-1){kick();}' +
      'else{' +
        '["pointerdown","touchstart","keydown"].forEach(function(ev){window.addEventListener(ev,kick,{once:true,passive:true});});' +
      '}' +
      '})();' +
      '</script>';

    html = html.replace(
      /<!--\s*1\.\s*Bases de datos[\s\S]*?<script\s+src="motor_tirada\.js[^"]*"><\/script>/i,
      '<!-- Bundles críticos locales (0 unpkg, 0 Babel, 0 Tailwind CDN, Grimorio 78 cartas bajo demanda real) -->\n' +
      '  ' + lazyLoaderInline + '\n' +
      '  <script defer src="' + vendorAsset.path + '"></script>\n' +
      '  <script defer src="' + coreAsset.path + '"></script>\n' +
      '  <script defer src="' + altarAsset.path + '"></script>'
    );

    html = html.replace(
      '<div id="root"></div>',
      '<div id="root">' + buildAltarPrepaintShell(cardBackAsset.path) + '</div>'
    );

    html = html.replace(
      /\(function mountOraculoApp\(\) \{([\s\S]*?)\}\)\(\);/,
      'document.addEventListener("DOMContentLoaded", function mountOraculoApp() {$1});'
    );
    fs.writeFileSync(path.join(DIST, "index.html"), html, "utf8");
  }

  // 8B. carta.html (respaldo retrocompatible para URLs ?arcano=...; noindex para evitar duplicado con /cartas/*.html)
  {
    let html = readUtf8("carta.html");
    html = html.replace(
      /<meta\s+name="robots"\s+content="index,\s*follow"\s*\/?>/i,
      '<meta name="robots" content="noindex, follow" />'
    );
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = html.replace(/^[ \t]*<link[^>]*href="simbologia\.css[^"]*"[^>]*>[ \t]*\r?\n?/gim, "");
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = html.replace(/^[ \t]*<script[^>]*unpkg\.com[^>]*><\/script>[ \t]*\r?\n?/gim, "");
    html = html.replace(
      /(\s*<style>)/i,
      '\n  <script>window.__VELO_STATIC_CARDS__=true;window.__VELO_CARD_BACK_URL__="' + cardBackAsset.path + '";</script>\n' +
      '  <script defer src="' + vendorAsset.path + '"></script>\n' +
      '  <script defer src="' + coreAsset.path + '"></script>\n' +
      '  <script defer src="' + grimorioAsset.path + '"></script>\n' +
      '  <script defer src="' + simbologiaAllAsset.path + '"></script>\n' +
      '  <script defer src="' + cartaAsset.path + '"></script>\n$1'
    );
    html = html.replace(
      /<!--\s*1\.\s*Bases de datos[\s\S]*?<script\s+src="layout_arcano\.js[^"]*"><\/script>/i,
      '<!-- Scripts locales empaquetados en assets/*.bundle.min.js -->'
    );
    html = html.replace(
      /\(function mountCartaApp\(\) \{([\s\S]*?)\}\)\(\);/,
      'document.addEventListener("DOMContentLoaded", function mountCartaApp() {$1});'
    );
    fs.writeFileSync(path.join(DIST, "carta.html"), html, "utf8");
  }

  // 8C. tarot-si-o-no.html (con enlaces estáticos hacia cartas/<slug>.html)
  {
    let html = readUtf8("tarot-si-o-no.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    html = html.replace(
      /href="carta\.html\?arcano='\s*\+\s*encodeURIComponent\(([^)]+)\)\s*\+\s*\(([^?]+)\?\s*"&modo=sombra"\s*:\s*""\)\s*\+\s*'"/g,
      function (_, idExpr, revExpr) {
        return (
          'href="cartas/\' + ((window.__VELO_SLUG_MAP__ && window.__VELO_SLUG_MAP__[String(' +
          idExpr.trim() +
          ').toLowerCase()]) || "el-loco") + \'.html\' + (' +
          revExpr.trim() +
          ' ? "?modo=sombra" : "") + \'"'
        );
      }
    );
    html = html.replace(
      /(<script>\s*\(function initTarotSiNoLanding)/i,
      '<script>window.__VELO_SLUG_MAP__=' + JSON.stringify(slugById) + ';</script>\n  $1'
    );
    html = html.replace(/\s*<script>\s*window\.__loadSiNoFallback[\s\S]*?<\/script>/i, "");
    html = html.replace(/^\s*<script\s+src="datos_cartas\/datos_sino\.js[^"]*"[^>]*><\/script>\s*\r?\n?/gim, "");
    html = html.replace(/^\s*<script\s+src="concilio_tarotistas\.js[^"]*"[^>]*><\/script>\s*\r?\n?/gim, "");
    html = html.replace(
      /(<script>\s*\(function initTarotSiNoLanding)/i,
      '<script src="' + sinoMiniAsset.path + '"></script>\n  <script src="' + concilioMiniAsset.path + '"></script>\n  $1'
    );
    fs.writeFileSync(path.join(DIST, "tarot-si-o-no.html"), html, "utf8");
  }

  // 8D. sobre-nosotros.html (con enlaces estáticos hacia cartas/<slug>.html)
  {
    let html = readUtf8("sobre-nosotros.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    html = html.replace(
      /href="carta\.html\?arcano='\s*\+\s*encodeURIComponent\(([^)]+)\)\s*\+\s*'"/g,
      function (_, idExpr) {
        return (
          'href="cartas/\' + ((window.__VELO_SLUG_MAP__ && window.__VELO_SLUG_MAP__[String(' +
          idExpr.trim() +
          ').toLowerCase()]) || "el-loco") + \'.html"'
        );
      }
    );
    html = html.replace(
      /(<script>\s*\(function hydrateConcilioPage)/i,
      '<script>window.__VELO_SLUG_MAP__=' + JSON.stringify(slugById) + ';</script>\n  $1'
    );
    html = html.replace(/^\s*<script\s+src="concilio_tarotistas\.js[^"]*"[^>]*><\/script>\s*\r?\n?/gim, "");
    html = html.replace(
      /(<script>\s*\(function hydrateConcilioPage)/i,
      '<script src="' + concilioMiniAsset.path + '"></script>\n  $1'
    );
    fs.writeFileSync(path.join(DIST, "sobre-nosotros.html"), html, "utf8");
  }

  // 8E. privacidad.html
  {
    let html = readUtf8("privacidad.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    fs.writeFileSync(path.join(DIST, "privacidad.html"), html, "utf8");
  }

  // 8F. cruz-celta.html (Landing SEO de La Cruz Celta de 10 Cartas)
  if (fs.existsSync(path.join(ROOT, "cruz-celta.html"))) {
    let html = readUtf8("cruz-celta.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    html = html.replace(/^\s*<script\s+src="concilio_tarotistas\.js[^"]*"[^>]*><\/script>\s*\r?\n?/gim, "");
    html = html.replace(
      /(<script>\s*\(function initCruzCeltaLanding)/i,
      '<script src="' + concilioMiniAsset.path + '"></script>\n  $1'
    );
    fs.writeFileSync(path.join(DIST, "cruz-celta.html"), html, "utf8");
  }

  // 8G. tirada-en-cruz.html (Landing SEO de La Tirada en Cruz de 5 Cartas)
  if (fs.existsSync(path.join(ROOT, "tirada-en-cruz.html"))) {
    let html = readUtf8("tirada-en-cruz.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    html = html.replace(/^\s*<script\s+src="concilio_tarotistas\.js[^"]*"[^>]*><\/script>\s*\r?\n?/gim, "");
    html = html.replace(
      /(<script>\s*\(function initTiradaEnCruzLanding)/i,
      '<script src="' + concilioMiniAsset.path + '"></script>\n  $1'
    );
    fs.writeFileSync(path.join(DIST, "tirada-en-cruz.html"), html, "utf8");
  }

  // 8H. tarot-del-amor.html (Landing SEO de Tarot del Amor • 6 Cartas)
  if (fs.existsSync(path.join(ROOT, "tarot-del-amor.html"))) {
    let html = readUtf8("tarot-del-amor.html");
    html = html.replace(
      /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i,
      inlineCssBlock
    );
    html = makeGoogleFontsNonBlocking(html);
    html = addMetricFontFallback(html);
    html = rewriteStaticCardLinks(html, slugById);
    html = html.replace(/^\s*<script\s+src="concilio_tarotistas\.js[^"]*"[^>]*><\/script>\s*\r?\n?/gim, "");
    html = html.replace(
      /(<script>\s*\(function initTarotAmorLanding)/i,
      '<script src="' + concilioMiniAsset.path + '"></script>\n  $1'
    );
    fs.writeFileSync(path.join(DIST, "tarot-del-amor.html"), html, "utf8");
  }

  // --------------------------------------------------------------------------
  // 9. PASO 3 SEO: Generar las 78 páginas HTML estáticas en dist/cartas/<slug>.html
  // --------------------------------------------------------------------------
  let totalStaticBytes = 0;
  let simbologiaCount = 0;
  for (const card of catalog.cards) {
    const neighbors = catalog.router.getNeighbors(card);
    const pair = catalog.concilio.getPairForCard(card.id);
    const cardSimbologia = simbologiaMap[card.slug] || null;
    if (cardSimbologia) simbologiaCount++;

    const combosBlockHtml = generarBloqueCombinacionesParaCarta(card.id, card.name, allCombinations, localeCtx.config.combosDir, localeCtx.config.hubFile);
    const pageHtml = renderStaticCardHtml({
      card,
      cardSimbologia,
      combosBlockHtml,
      neighbors,
      author: pair.author,
      reviewer: pair.reviewer,
      slug: card.slug,
      inlineCssBlock,
      vendorAsset,
      coreAsset,
      grimorioAsset,
      cartaAsset
    });
    const outPath = path.join(DIST_CARDS, card.slug + ".html");
    fs.writeFileSync(outPath, pageHtml, "utf8");
    totalStaticBytes += Buffer.byteLength(pageHtml, "utf8");
  }

  if (simbologiaCount !== 78) {
    throw new Error("Se esperaban 78 cartas con simbología inyectada, se encontraron: " + simbologiaCount);
  }

  // --------------------------------------------------------------------------
  // 9B. PASO 4 SEO: Generar Hub + 231 páginas estáticas en dist/combinaciones/
  // --------------------------------------------------------------------------
  let totalCombosBytes = 0;
  const hubHtml = renderCombinationsHubHtml({
    allCombos: allCombinations,
    majors: localeCtx.dict.majors,
    ui: localeCtx.dict.ui,
    localeCfg: localeCtx.config,
    localeConfigMap: combosEngine.LOCALE_CONFIG,
    activeLocales: [activeLocale],
    siteUrl: SITE_URL,
    todayIso: TODAY_ISO,
    googleFontsUrl: GOOGLE_FONTS_URL,
    inlineCssBlock: combosInlineCssBlock
  });
  fs.writeFileSync(path.join(DIST, localeCtx.config.hubFile), hubHtml, "utf8");
  totalCombosBytes += Buffer.byteLength(hubHtml, "utf8");

  for (const combo of allCombinations) {
    const related = combosEngine.getRelatedForCombo(combo, allCombinations, 6);
    const comboHtml = renderCombinationPageHtml({
      combo,
      related,
      ui: localeCtx.dict.ui,
      localeCfg: localeCtx.config,
      localeConfigMap: combosEngine.LOCALE_CONFIG,
      activeLocales: [activeLocale],
      siteUrl: SITE_URL,
      todayIso: TODAY_ISO,
      googleFontsUrl: GOOGLE_FONTS_URL,
      inlineCssBlock: combosInlineCssBlock
    });
    fs.writeFileSync(path.join(DIST_COMBOS, combo.slug + ".html"), comboHtml, "utf8");
    totalCombosBytes += Buffer.byteLength(comboHtml, "utf8");
  }

  // --------------------------------------------------------------------------
  // 10. Generar dist/sitemap.xml con las 317 URLs canónicas (8 principales + 78 arcanos + 231 combinaciones)
  // --------------------------------------------------------------------------
  const sitemapXml = buildSitemapXml(catalog.cards, allCombinations);
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemapXml, "utf8");

  // --------------------------------------------------------------------------
  // 11. Auditoría automática post-build (5 principales + 78 cartas + sitemap)
  // --------------------------------------------------------------------------
  const htmlPages = ["index.html", "carta.html", "tarot-si-o-no.html", "sobre-nosotros.html", "privacidad.html"].concat(fs.existsSync(path.join(DIST, "cruz-celta.html")) ? ["cruz-celta.html"] : []).concat(fs.existsSync(path.join(DIST, "tirada-en-cruz.html")) ? ["tirada-en-cruz.html"] : []).concat(fs.existsSync(path.join(DIST, "tarot-del-amor.html")) ? ["tarot-del-amor.html"] : []);
  for (const page of htmlPages) {
    const content = fs.readFileSync(path.join(DIST, page), "utf8");
    if (content.includes("@babel/standalone")) throw new Error(page + " aún contiene @babel/standalone");
    if (content.includes("cdn.tailwindcss.com")) throw new Error(page + " aún contiene cdn.tailwindcss.com");
    if (content.includes("unpkg.com")) throw new Error(page + " aún contiene unpkg.com");
    if (!content.includes('id="velo-tw-css"')) throw new Error(page + " no recibió CSS inline");
    if (!content.includes('media="print" onload="this.media=\'all\'"')) throw new Error(page + " aún tiene Google Fonts bloqueante");
    const refs = [...content.matchAll(/(?:src|href)="(assets\/[^"?]+)(?:\?[^"]*)?"/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (!fs.existsSync(path.join(DIST, ref))) throw new Error(page + " referencia asset inexistente: " + ref);
    }
  }

  if (!fs.existsSync(path.join(ASSETS, "motores_extra.bundle.min.js"))) throw new Error("Falta assets/motores_extra.bundle.min.js en dist/");
  const generatedCardFiles = fs.readdirSync(DIST_CARDS).filter((f) => f.endsWith(".html"));
  if (generatedCardFiles.length !== 78) {
    throw new Error("Se esperaban 78 páginas en dist/cartas/, se generaron: " + generatedCardFiles.length);
  }
  for (const cf of generatedCardFiles) {
    const content = fs.readFileSync(path.join(DIST_CARDS, cf), "utf8");
    if (!content.includes("<h1")) throw new Error("dist/cartas/" + cf + " no tiene <h1>");
    if (!content.includes("application/ld+json")) throw new Error("dist/cartas/" + cf + " no tiene JSON-LD");
    if (!content.includes('id="simbologia-ilustracion"')) throw new Error("dist/cartas/" + cf + " no tiene #simbologia-ilustracion");
    if (!content.includes('id="velo-tw-css"')) throw new Error("dist/cartas/" + cf + " no tiene CSS inline");
    if (content.includes("unpkg.com")) throw new Error("dist/cartas/" + cf + " aún contiene unpkg.com");
  }
  const generatedComboFiles = fs.readdirSync(DIST_COMBOS).filter((f) => f.endsWith(".html"));
  if (generatedComboFiles.length !== 231) {
    throw new Error("Se esperaban 231 páginas en dist/combinaciones/, se generaron: " + generatedComboFiles.length);
  }
  for (const cbf of generatedComboFiles) {
    const content = fs.readFileSync(path.join(DIST_COMBOS, cbf), "utf8");
    if (!content.includes("<h1")) throw new Error("dist/combinaciones/" + cbf + " no tiene <h1>");
    if (!content.includes("application/ld+json")) throw new Error("dist/combinaciones/" + cbf + " no tiene JSON-LD");
    if (!content.includes('id="velo-combos-css"')) throw new Error("dist/combinaciones/" + cbf + " no tiene CSS inline");
  }
  if (!fs.existsSync(path.join(DIST, "combinaciones.html"))) {
    throw new Error("Falta dist/combinaciones.html");
  }

  const urlCount = (sitemapXml.match(/<url>/g) || []).length;
  if (urlCount !== 317) {
    throw new Error("sitemap.xml debería tener 317 URLs, tiene: " + urlCount);
  }

  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  // Auditar cobertura de las 78 láminas WebP en dist/img/cartas/
  const distCardsImgDir = path.join(DIST, "img", "cartas");
  const missingWebps = [];
  for (const c of catalog.cards) {
    if (!fs.existsSync(path.join(distCardsImgDir, c.slug + ".webp"))) {
      missingWebps.push(c.slug + ".webp");
    }
  }
  if (missingWebps.length > 0) {
    console.warn("⚠ Faltan " + missingWebps.length + " láminas WebP en img/cartas/: " + missingWebps.slice(0, 8).join(", ") + (missingWebps.length > 8 ? "..." : ""));
  } else {
    console.log("✦ Láminas WebP verificadas en dist/img/cartas/: 78/78 + dorso.webp");
  }

  console.log("\n✔ BUILD v11.0 COMPLETADO EN " + elapsed + " s (78 Láminas WebP RWS + Enciclopedia Iconográfica + 0 SVG Legacy + Sitemap 317 URLs)\n");
  console.table(reportRows);
  console.log("✦ Páginas SEO pre-renderizadas en dist/cartas/: " + generatedCardFiles.length + " (" + kb(totalStaticBytes) + " totales, 78/78 con simbología RWS)");
  console.log("✦ Combinaciones SEO pre-renderizadas en dist/combinaciones/: " + generatedComboFiles.length + " + Hub (" + kb(totalCombosBytes) + " totales, i18n-ready)");
  console.log("✦ dist/sitemap.xml actualizado automáticamente con " + urlCount + " URLs canónicas.\n");
}

main().catch((err) => {
  console.error("\n✖ ERROR EN BUILD DE PRODUCCIÓN:\n", err);
  process.exit(1);
});
