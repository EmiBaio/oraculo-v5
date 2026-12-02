// ============================================================================
// ARCHIVO: combinaciones_builder.mjs (v1.0 • Node ESM • Multi-Idioma Ready)
// Pre-renderizador AAA de las 231 Páginas SEO de Combinaciones + Hub Interactivo
// - Busca datos_cartas/combinaciones_datos.js (o en la raíz como respaldo)
// - Genera dist/combinaciones.html y 231 archivos en dist/combinaciones/*.html
// - Inyecta bloque de combinaciones relacionadas en las 22 fichas de Arcanos Mayores
// - Soporta múltiples idiomas vía parámetro `lang` + etiquetas hreflang automáticas
// ============================================================================

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function escHtml(val = "") {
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

/**
 * Localiza combinaciones_datos.js en datos_cartas/ o en la raíz del proyecto.
 */
export function resolverArchivoCombinaciones(dirBase) {
  const candidatos = [
    path.join(dirBase, "datos_cartas", "combinaciones_datos.js"),
    path.join(dirBase, "combinaciones_datos.js")
  ];
  for (const ruta of candidatos) {
    if (fs.existsSync(ruta)) return ruta;
  }
  throw new Error(
    "[Combinaciones] No se encontró datos_cartas/combinaciones_datos.js ni combinaciones_datos.js en " + dirBase
  );
}

/**
 * Carga combinaciones_datos.js en un sandbox aislado de Node.js.
 */
export function cargarCombinacionesEnNode(dirBase) {
  const ruta = resolverArchivoCombinaciones(dirBase);
  const codigo = fs.readFileSync(ruta, "utf8");
  const sandbox = { window: {}, globalThis: null, console };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(codigo, sandbox, { filename: path.basename(ruta) });

  const engine = sandbox.window.VELO_COMBOS_ENGINE;
  const i18n = sandbox.window.VELO_COMBOS_I18N;
  if (!engine || !i18n) {
    throw new Error("[Combinaciones] El archivo " + ruta + " no expuso VELO_COMBOS_ENGINE.");
  }
  return { engine, i18n, ruta };
}

function buildHreflangBlock(siteUrl, relPath, activeLocales, localeConfigMap) {
  const locales = Array.isArray(activeLocales) && activeLocales.length ? activeLocales : ["es"];
  const lines = locales.map((code) => {
    const cfg = localeConfigMap[code] || localeConfigMap.es;
    const url = siteUrl + (cfg.basePrefix || "") + relPath;
    return '  <link rel="alternate" hreflang="' + escHtml(cfg.htmlLang || code) + '" href="' + escHtml(url) + '" />';
  });
  const defUrl = siteUrl + ((localeConfigMap.es && localeConfigMap.es.basePrefix) || "") + relPath;
  lines.push('  <link rel="alternate" hreflang="x-default" href="' + escHtml(defUrl) + '" />');
  return lines.join("\n");
}

/**
 * Renderiza una página estática AAA para una combinación específica de 2 Arcanos Mayores.
 */
export function renderCombinationPageHtml({
  combo,
  related,
  ui,
  localeCfg,
  localeConfigMap,
  activeLocales = ["es"],
  siteUrl,
  todayIso,
  googleFontsUrl,
  inlineCssBlock
}) {
  const relPath = localeCfg.combosDir + "/" + combo.slug + ".html";
  const canonicalUrl = siteUrl + (localeCfg.basePrefix || "") + relPath;
  const ogImgAbs = siteUrl + "img/og-cover.jpg";
  const imgA = "../img/cartas/" + combo.cardA.slug + ".webp";
  const imgB = "../img/cartas/" + combo.cardB.slug + ".webp";
  const cardHrefA = "../" + localeCfg.cardsDir + "/" + combo.cardA.slug + ".html";
  const cardHrefB = "../" + localeCfg.cardsDir + "/" + combo.cardB.slug + ".html";
  const hubHref = "../" + localeCfg.hubFile;

  const pageTitle = combo.pairName + " " + ui.titleSuffix + " | " + ui.siteBrand;
  const rawDesc =
    "Descubre el significado de " + combo.pairName + " juntos en el tarot: " +
    combo.headline + ". Lectura en amor, trabajo, cartas invertidas y respuesta Sí o No (" +
    combo.yesNo.shortLabel + ").";
  const metaDesc = rawDesc.replace(/\s+/g, " ").trim().slice(0, 158).replace(/\s+\S*$/, "") + ".";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "headline": combo.pairName + " " + ui.titleSuffix,
        "description": metaDesc,
        "inLanguage": localeCfg.htmlLang,
        "mainEntityOfPage": canonicalUrl,
        "image": [siteUrl + "img/cartas/" + combo.cardA.slug + ".webp", siteUrl + "img/cartas/" + combo.cardB.slug + ".webp"],
        "dateModified": todayIso,
        "author": {
          "@type": "Organization",
          "name": ui.siteBrand,
          "url": siteUrl
        },
        "publisher": {
          "@type": "Organization",
          "name": ui.siteBrand,
          "url": siteUrl
        }
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": ui.breadcrumbHome, "item": siteUrl },
          { "@type": "ListItem", "position": 2, "name": ui.breadcrumbHub, "item": siteUrl + (localeCfg.basePrefix || "") + localeCfg.hubFile },
          { "@type": "ListItem", "position": 3, "name": combo.pairName, "item": canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": combo.faqs.map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a }
        }))
      }
    ]
  };

  const faqHtml = combo.faqs
    .map((f, idx) => (
      '<details class="cb-faq-item"' + (idx === 0 ? " open" : "") + '>\n' +
      '          <summary class="font-ui">' + escHtml(f.q) + '</summary>\n' +
      '          <p>' + escHtml(f.a) + '</p>\n' +
      '        </details>'
    ))
    .join("\n        ");

  const relatedHtml = (related || [])
    .map((r) => (
      '<a class="cb-mini-link" href="' + escHtml(r.slug) + '.html">\n' +
      '          <span class="cb-mini-num font-ui">' + escHtml(r.cardA.numeral + " + " + r.cardB.numeral + " · " + r.yesNo.shortLabel) + '</span>\n' +
      '          <span class="cb-mini-title font-display">' + escHtml(r.pairName) + '</span>\n' +
      '          <span class="cb-mini-sub">' + escHtml(r.headline) + '</span>\n' +
      '        </a>'
    ))
    .join("\n        ");

  const inlinePolarityData = safeJsonLd({
    states: combo.polarityStates,
    labels: {
      light: ui.stateLight,
      shadow: ui.stateShadow,
      toShadow: ui.flipToShadow,
      toLight: ui.flipToLight,
      copied: ui.copiedBtn,
      copy: ui.copyBtn
    },
    copyText:
      "✦ " + combo.pairName.toUpperCase() + " — " + ui.siteBrand + "\n" +
      combo.headline + "\n\n" +
      "• Dinámica: " + combo.dynamicMain + "\n" +
      "• Amor: " + combo.loveMain + "\n" +
      "• Trabajo: " + combo.workMain + "\n" +
      "• Sí o No: " + combo.yesNo.label + "\n" +
      "• Consejo: " + combo.adviceText + "\n" +
      canonicalUrl
  });

  const hreflangBlock = buildHreflangBlock(siteUrl, relPath, activeLocales, localeConfigMap);

  return (
    '<!DOCTYPE html>\n' +
    '<html lang="' + escHtml(localeCfg.htmlLang) + '">\n' +
    '<head>\n' +
    '  <meta charset="UTF-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />\n' +
    '  <meta name="theme-color" content="#040207" />\n' +
    '  <title>' + escHtml(pageTitle) + '</title>\n' +
    '  <meta name="description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta name="robots" content="index, follow" />\n' +
    '  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />\n' +
    '  <link rel="canonical" href="' + escHtml(canonicalUrl) + '" />\n' +
    hreflangBlock + '\n' +
    '  <meta property="og:type" content="article" />\n' +
    '  <meta property="og:locale" content="' + escHtml(localeCfg.ogLocale) + '" />\n' +
    '  <meta property="og:site_name" content="' + escHtml(ui.siteBrand) + '" />\n' +
    '  <meta property="og:title" content="' + escHtml(pageTitle) + '" />\n' +
    '  <meta property="og:description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta property="og:url" content="' + escHtml(canonicalUrl) + '" />\n' +
    '  <meta property="og:image" content="' + escHtml(ogImgAbs) + '" />\n' +
    '  <meta name="twitter:card" content="summary_large_image" />\n' +
    '  <meta name="twitter:title" content="' + escHtml(pageTitle) + '" />\n' +
    '  <meta name="twitter:description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta name="twitter:image" content="' + escHtml(ogImgAbs) + '" />\n\n' +
    '  <script type="application/ld+json">' + safeJsonLd(jsonLd) + '</script>\n\n' +
    '  <link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
    '  <link rel="preload" as="style" href="' + googleFontsUrl + '" />\n' +
    '  <link rel="stylesheet" href="' + googleFontsUrl + '" media="print" onload="this.media=\'all\'" />\n' +
    '  <noscript><link rel="stylesheet" href="' + googleFontsUrl + '" /></noscript>\n' +
    '  ' + inlineCssBlock + '\n' +
    '</head>\n' +
    '<body>\n' +
    '  <header class="cb-header">\n' +
    '    <div class="cb-header-inner">\n' +
    '      <nav class="cb-breadcrumb font-ui" aria-label="Ruta de navegación">\n' +
    '        <a href="../index.html">' + escHtml(ui.breadcrumbHome) + '</a>\n' +
    '        <span class="cb-breadcrumb-sep" aria-hidden="true">›</span>\n' +
    '        <a href="' + escHtml(hubHref) + '">' + escHtml(ui.breadcrumbHub) + '</a>\n' +
    '        <span class="cb-breadcrumb-sep" aria-hidden="true">›</span>\n' +
    '        <span class="cb-breadcrumb-cur">' + escHtml(combo.pairName) + '</span>\n' +
    '      </nav>\n' +
    '      <div class="cb-header-actions">\n' +
    '        <button type="button" id="cb-copy-btn" class="cb-btn-pill cb-btn-ghost font-ui">' + escHtml(ui.copyBtn) + '</button>\n' +
    '        <a href="../index.html" class="cb-btn-pill cb-btn-gold font-ui">' + escHtml(ui.ctaAltarBtn) + '</a>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </header>\n\n' +
    '  <main class="cb-main">\n' +
    '    <section class="cb-hero">\n' +
    '      <span class="cb-eyebrow font-ui">✦ ' + escHtml(ui.eyebrowCombo) + ' · ' + escHtml(combo.cardA.numeral + " + " + combo.cardB.numeral) + '</span>\n' +
    '      <h1 class="cb-h1 font-display">' + escHtml(combo.pairName) + ' en el Tarot</h1>\n' +
    '      <p class="cb-headline">“' + escHtml(combo.headline) + '”</p>\n\n' +
    '      <div class="cb-badges-row font-ui">\n' +
    '        <span class="cb-chip ' + escHtml(combo.alchemy.css) + '">' + escHtml(combo.elementA.icon + " " + combo.elementB.icon + " " + combo.alchemy.tag) + '</span>\n' +
    '        <span class="cb-chip ' + escHtml(combo.yesNo.css) + '">♎ Sí / No: ' + escHtml(combo.yesNo.shortLabel) + '</span>\n' +
    '        <span class="cb-chip">✦ Regentes: ' + escHtml(combo.cardA.astro + " · " + combo.cardB.astro) + '</span>\n' +
    '      </div>\n\n' +
    '      <div class="cb-stage" aria-label="Escenario interactivo de combinación de cartas">\n' +
    '        <div class="cb-card-slot">\n' +
    '          <div id="cb-frame-a" class="cb-card-frame">\n' +
    '            <img src="' + escHtml(imgA) + '" width="440" height="768" alt="Carta del tarot ' + escHtml(combo.cardA.name) + '" fetchpriority="high" decoding="async" />\n' +
    '          </div>\n' +
    '          <div class="cb-card-meta">\n' +
    '            <a href="' + escHtml(cardHrefA) + '" class="cb-card-title font-display">' + escHtml(combo.cardA.numeral + " · " + combo.cardA.name) + '</a>\n' +
    '            <span id="cb-state-a" class="cb-card-state font-ui">' + escHtml(ui.stateLight) + '</span>\n' +
    '          </div>\n' +
    '          <button type="button" id="cb-flip-a" class="cb-flip-btn font-ui" aria-pressed="false">' + escHtml(ui.flipToShadow) + '</button>\n' +
    '        </div>\n\n' +
    '        <div class="cb-connector" aria-hidden="true">\n' +
    '          <div class="cb-connector-orb">✦</div>\n' +
    '        </div>\n\n' +
    '        <div class="cb-card-slot">\n' +
    '          <div id="cb-frame-b" class="cb-card-frame">\n' +
    '            <img src="' + escHtml(imgB) + '" width="440" height="768" alt="Carta del tarot ' + escHtml(combo.cardB.name) + '" fetchpriority="high" decoding="async" />\n' +
    '          </div>\n' +
    '          <div class="cb-card-meta">\n' +
    '            <a href="' + escHtml(cardHrefB) + '" class="cb-card-title font-display">' + escHtml(combo.cardB.numeral + " · " + combo.cardB.name) + '</a>\n' +
    '            <span id="cb-state-b" class="cb-card-state font-ui">' + escHtml(ui.stateLight) + '</span>\n' +
    '          </div>\n' +
    '          <button type="button" id="cb-flip-b" class="cb-flip-btn font-ui" aria-pressed="false">' + escHtml(ui.flipToShadow) + '</button>\n' +
    '        </div>\n' +
    '      </div>\n\n' +
    '      <div class="cb-polarity-box" role="region" aria-live="polite" aria-label="' + escHtml(ui.polarityTitle) + '">\n' +
    '        <div class="cb-polarity-head font-ui">\n' +
    '          <span id="cb-pol-badge" class="cb-polarity-badge">' + escHtml(combo.polarityStates.ll.badge) + '</span>\n' +
    '          <span class="cb-polarity-hint">' + escHtml(ui.polarityHint) + '</span>\n' +
    '        </div>\n' +
    '        <p id="cb-pol-text" class="cb-polarity-text">' + escHtml(combo.polarityStates.ll.text) + '</p>\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section class="cb-panel">\n' +
    '      <h2 class="font-display">' + escHtml(ui.secDynamic) + ': ' + escHtml(combo.pairName) + '</h2>\n' +
    '      <p>' + escHtml(combo.dynamicMain) + '</p>\n' +
    '      <div class="cb-alchemy-banner">\n' +
    '        <strong class="font-ui">' + escHtml(combo.alchemy.tag) + '</strong>\n' +
    '        <p>' + escHtml(combo.alchemy.summary) + '</p>\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section class="cb-grid-2" aria-label="Significado en amor y trabajo">\n' +
    '      <article class="cb-domain-card love">\n' +
    '        <div>\n' +
    '          <span class="cb-domain-label font-ui">♥ ' + escHtml(ui.secLove) + '</span>\n' +
    '          <h2 class="font-display">' + escHtml(combo.pairName) + ' en el Amor</h2>\n' +
    '          <p>' + escHtml(combo.loveMain) + '</p>\n' +
    '        </div>\n' +
    '        <div class="cb-domain-foot font-ui">\n' +
    '          <span style="font-size:0.78rem;color:rgba(254,205,211,0.85);">¿Quieres ver el espejo completo de tu vínculo?</span>\n' +
    '          <a href="../index.html?modo=amor" class="cb-btn-pill cb-btn-ghost">' + escHtml(ui.ctaLove) + ' ›</a>\n' +
    '        </div>\n' +
    '      </article>\n\n' +
    '      <article class="cb-domain-card work">\n' +
    '        <div>\n' +
    '          <span class="cb-domain-label font-ui">⚔ ' + escHtml(ui.secWork) + '</span>\n' +
    '          <h2 class="font-display">' + escHtml(combo.pairName) + ' en el Trabajo y Dinero</h2>\n' +
    '          <p>' + escHtml(combo.workMain) + '</p>\n' +
    '        </div>\n' +
    '        <div class="cb-domain-foot font-ui">\n' +
    '          <span style="font-size:0.78rem;color:rgba(186,230,253,0.85);">¿Evalúas una decisión práctica?</span>\n' +
    '          <a href="../index.html?modo=cruz" class="cb-btn-pill cb-btn-ghost">' + escHtml(ui.ctaCross) + ' ›</a>\n' +
    '        </div>\n' +
    '      </article>\n' +
    '    </section>\n\n' +
    '    <section class="cb-grid-2">\n' +
    '      <article class="cb-panel">\n' +
    '        <h2 class="font-display">♎ ' + escHtml(ui.secYesNo) + '</h2>\n' +
    '        <span class="cb-chip font-ui ' + escHtml(combo.yesNo.css) + '">' + escHtml(combo.yesNo.label) + '</span>\n' +
    '        <div class="cb-meter-wrap" aria-label="Indicador de balanza Sí o No">\n' +
    '          <div class="cb-meter-labels font-ui">\n' +
    '            <span style="color:#fda4af;">No</span>\n' +
    '            <span style="color:#e9d5ff;">Pausa / Matiz</span>\n' +
    '            <span style="color:#6ee7b7;">Sí</span>\n' +
    '          </div>\n' +
    '          <div class="cb-meter-track">\n' +
    '            <div class="cb-meter-dot" style="left:' + Number(combo.yesNo.percent) + '%;"></div>\n' +
    '          </div>\n' +
    '        </div>\n' +
    '        <p>' + escHtml(combo.yesNo.explanation) + '</p>\n' +
    '      </article>\n\n' +
    '      <article class="cb-panel">\n' +
    '        <h2 class="font-display">✦ ' + escHtml(ui.secAdvice) + '</h2>\n' +
    '        <p>' + escHtml(combo.adviceText) + '</p>\n' +
    '        <blockquote class="cb-quote-box">“' + escHtml(combo.reflectionQuestion) + '”</blockquote>\n' +
    '      </article>\n' +
    '    </section>\n\n' +
    '    <section class="cb-panel">\n' +
    '      <h2 class="font-display">' + escHtml(ui.secReadIndividual) + '</h2>\n' +
    '      <div class="cb-grid-2">\n' +
    '        <a class="cb-mini-link" href="' + escHtml(cardHrefA) + '">\n' +
    '          <span class="cb-mini-num font-ui">Arcano Mayor ' + escHtml(combo.cardA.numeral + " · " + combo.elementA.es) + '</span>\n' +
    '          <span class="cb-mini-title font-display">' + escHtml(ui.readCardBtn + " " + combo.cardA.name) + ' ›</span>\n' +
    '          <span class="cb-mini-sub">' + escHtml(combo.cardA.essence) + '</span>\n' +
    '        </a>\n' +
    '        <a class="cb-mini-link" href="' + escHtml(cardHrefB) + '">\n' +
    '          <span class="cb-mini-num font-ui">Arcano Mayor ' + escHtml(combo.cardB.numeral + " · " + combo.elementB.es) + '</span>\n' +
    '          <span class="cb-mini-title font-display">' + escHtml(ui.readCardBtn + " " + combo.cardB.name) + ' ›</span>\n' +
    '          <span class="cb-mini-sub">' + escHtml(combo.cardB.essence) + '</span>\n' +
    '        </a>\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section aria-label="' + escHtml(ui.secFaq) + '">\n' +
    '      <h2 class="font-display" style="margin:0 0 1rem;font-size:clamp(1.35rem,2.4vw,1.8rem);color:#fde68a;">' + escHtml(ui.secFaq) + '</h2>\n' +
    '      <div class="cb-faq-list">\n' +
    '        ' + faqHtml + '\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section class="cb-cta-box" aria-label="Tiradas interactivas gratuitas">\n' +
    '      <span class="cb-eyebrow font-ui">' + escHtml(ui.ctaBoxEyebrow) + '</span>\n' +
    '      <h2 class="font-display">' + escHtml(ui.ctaBoxTitle) + '</h2>\n' +
    '      <p>' + escHtml(ui.ctaBoxDesc) + '</p>\n' +
    '      <div class="cb-cta-grid font-ui">\n' +
    '        <a href="../index.html?modo=amor" class="cb-btn-pill cb-btn-gold">' + escHtml(ui.ctaLove) + '</a>\n' +
    '        <a href="../index.html?modo=cruz" class="cb-btn-pill cb-btn-ghost">' + escHtml(ui.ctaCross) + '</a>\n' +
    '        <a href="../index.html?modo=cruz-celta" class="cb-btn-pill cb-btn-ghost">' + escHtml(ui.ctaCelta) + '</a>\n' +
    '        <a href="../index.html?modo=sino" class="cb-btn-pill cb-btn-ghost">' + escHtml(ui.ctaYesNo) + '</a>\n' +
    '        <a href="../index.html?modo=mazo-fisico" class="cb-btn-pill cb-btn-ghost">' + escHtml(ui.ctaPhysical) + '</a>\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section aria-label="' + escHtml(ui.secRelated) + '">\n' +
    '      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1rem;">\n' +
    '        <h2 class="font-display" style="margin:0;font-size:clamp(1.3rem,2.3vw,1.7rem);color:#fde68a;">' + escHtml(ui.secRelated) + '</h2>\n' +
    '        <a href="' + escHtml(hubHref) + '" class="cb-btn-pill cb-btn-ghost font-ui">Ver las 231 Combinaciones ›</a>\n' +
    '      </div>\n' +
    '      <div class="cb-related-grid">\n' +
    '        ' + relatedHtml + '\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <footer class="cb-footer font-ui">\n' +
    '      <span>✦ ' + escHtml(ui.siteBrand) + '</span>\n' +
    '      <div class="cb-footer-links">\n' +
    '        <a href="../index.html">' + escHtml(ui.navAltar) + '</a>\n' +
    '        <a href="' + escHtml(hubHref) + '">' + escHtml(ui.navHub) + '</a>\n' +
    '        <a href="../tarot-del-amor.html">' + escHtml(ui.navLove) + '</a>\n' +
    '        <a href="../tirada-en-cruz.html">' + escHtml(ui.navCross) + '</a>\n' +
    '        <a href="../cruz-celta.html">' + escHtml(ui.navCelta) + '</a>\n' +
    '        <a href="../tarot-si-o-no.html">' + escHtml(ui.navYesNo) + '</a>\n' +
    '        <a href="../sobre-nosotros.html">' + escHtml(ui.navAbout) + '</a>\n' +
    '        <a href="../privacidad.html">' + escHtml(ui.navPrivacy) + '</a>\n' +
    '      </div>\n' +
    '    </footer>\n' +
    '  </main>\n\n' +
    '  <script>\n' +
    '    (function initComboPage() {\n' +
    '      var DATA = ' + inlinePolarityData + ';\n' +
    '      var revA = false, revB = false;\n' +
    '      var fA = document.getElementById("cb-frame-a");\n' +
    '      var fB = document.getElementById("cb-frame-b");\n' +
    '      var sA = document.getElementById("cb-state-a");\n' +
    '      var sB = document.getElementById("cb-state-b");\n' +
    '      var bA = document.getElementById("cb-flip-a");\n' +
    '      var bB = document.getElementById("cb-flip-b");\n' +
    '      var pBadge = document.getElementById("cb-pol-badge");\n' +
    '      var pText = document.getElementById("cb-pol-text");\n' +
    '      function sync() {\n' +
    '        if (fA) fA.classList.toggle("is-shadow", revA);\n' +
    '        if (fB) fB.classList.toggle("is-shadow", revB);\n' +
    '        if (sA) sA.textContent = revA ? DATA.labels.shadow : DATA.labels.light;\n' +
    '        if (sB) sB.textContent = revB ? DATA.labels.shadow : DATA.labels.light;\n' +
    '        if (bA) { bA.textContent = revA ? DATA.labels.toLight : DATA.labels.toShadow; bA.classList.toggle("is-shadow", revA); bA.setAttribute("aria-pressed", String(revA)); }\n' +
    '        if (bB) { bB.textContent = revB ? DATA.labels.toLight : DATA.labels.toShadow; bB.classList.toggle("is-shadow", revB); bB.setAttribute("aria-pressed", String(revB)); }\n' +
    '        var key = (!revA && !revB) ? "ll" : (revA && !revB) ? "sl" : (!revA && revB) ? "ls" : "ss";\n' +
    '        var st = DATA.states[key] || DATA.states.ll;\n' +
    '        if (pBadge) pBadge.textContent = st.badge;\n' +
    '        if (pText) pText.textContent = st.text;\n' +
    '      }\n' +
    '      if (bA) bA.addEventListener("click", function () { revA = !revA; sync(); });\n' +
    '      if (bB) bB.addEventListener("click", function () { revB = !revB; sync(); });\n' +
    '      var copyBtn = document.getElementById("cb-copy-btn");\n' +
    '      if (copyBtn) {\n' +
    '        copyBtn.addEventListener("click", function () {\n' +
    '          var done = function () { copyBtn.textContent = DATA.labels.copied; setTimeout(function () { copyBtn.textContent = DATA.labels.copy; }, 2200); };\n' +
    '          if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(DATA.copyText).then(done).catch(function () {}); }\n' +
    '        });\n' +
    '      }\n' +
    '    })();\n' +
    '  </script>\n' +
    '</body>\n' +
    '</html>\n'
  );
}

/**
 * Renderiza el Hub Interactivo de las 231 Combinaciones (dist/combinaciones.html).
 */
export function renderCombinationsHubHtml({
  allCombos,
  majors,
  ui,
  localeCfg,
  localeConfigMap,
  activeLocales = ["es"],
  siteUrl,
  todayIso,
  googleFontsUrl,
  inlineCssBlock
}) {
  const relPath = localeCfg.hubFile;
  const canonicalUrl = siteUrl + (localeCfg.basePrefix || "") + relPath;
  const ogImgAbs = siteUrl + "img/og-cover.jpg";
  const pageTitle = ui.hubTitle + " (231 Guías) | " + ui.siteBrand;
  const metaDesc =
    "Explora las 231 combinaciones de los 22 Arcanos Mayores del Tarot Rider-Waite. Buscador interactivo con significado en amor, trabajo, cartas invertidas y Sí o No.";

  const featured = allCombos.filter((c) => c.isCurated);
  const optionsHtml = majors
    .map((m) => '<option value="' + escHtml(m.id) + '">' + escHtml(m.numeral + " · " + m.name) + '</option>')
    .join("");

  const slugLookup = {};
  for (const c of allCombos) {
    slugLookup[c.pairKey] = localeCfg.combosDir + "/" + c.slug + ".html";
  }

  const featuredCardsHtml = featured
    .map((c) => (
      '<a class="cb-mini-link" href="' + escHtml(localeCfg.combosDir + "/" + c.slug) + '.html">\n' +
      '          <span class="cb-mini-num font-ui">' + escHtml(c.cardA.numeral + " + " + c.cardB.numeral + " · " + c.alchemy.tag) + '</span>\n' +
      '          <span class="cb-mini-title font-display">' + escHtml(c.pairName) + '</span>\n' +
      '          <span class="cb-mini-sub">' + escHtml(c.headline) + '</span>\n' +
      '        </a>'
    ))
    .join("\n        ");

  const allCardsHtml = allCombos
    .map((c) => {
      const elems = c.cardA.element + " " + c.cardB.element;
      const searchStr = (c.pairName + " " + c.cardA.numeral + " " + c.cardB.numeral + " " + c.headline + " " + c.alchemy.tag + " " + c.yesNo.label)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return (
        '<a class="cb-mini-link cb-combo-item" href="' + escHtml(localeCfg.combosDir + "/" + c.slug) + '.html"' +
        ' data-search="' + escHtml(searchStr) + '"' +
        ' data-elems="' + escHtml(elems) + '"' +
        ' data-curated="' + (c.isCurated ? "1" : "0") + '"' +
        ' data-yn="' + escHtml(c.yesNo.code) + '">\n' +
        '          <span class="cb-mini-num font-ui">' + escHtml(c.cardA.numeral + " + " + c.cardB.numeral + " · " + c.yesNo.shortLabel) + '</span>\n' +
        '          <span class="cb-mini-title font-display">' + escHtml(c.pairName) + '</span>\n' +
        '          <span class="cb-mini-sub">' + escHtml(c.headline) + '</span>\n' +
        '        </a>'
      );
    })
    .join("\n        ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "name": ui.hubTitle,
        "description": metaDesc,
        "url": canonicalUrl,
        "inLanguage": localeCfg.htmlLang,
        "dateModified": todayIso,
        "numberOfItems": allCombos.length
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": ui.breadcrumbHome, "item": siteUrl },
          { "@type": "ListItem", "position": 2, "name": ui.breadcrumbHub, "item": canonicalUrl }
        ]
      }
    ]
  };

  const hreflangBlock = buildHreflangBlock(siteUrl, relPath, activeLocales, localeConfigMap);

  return (
    '<!DOCTYPE html>\n' +
    '<html lang="' + escHtml(localeCfg.htmlLang) + '">\n' +
    '<head>\n' +
    '  <meta charset="UTF-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />\n' +
    '  <meta name="theme-color" content="#040207" />\n' +
    '  <title>' + escHtml(pageTitle) + '</title>\n' +
    '  <meta name="description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta name="robots" content="index, follow" />\n' +
    '  <link rel="icon" type="image/svg+xml" href="favicon.svg" />\n' +
    '  <link rel="canonical" href="' + escHtml(canonicalUrl) + '" />\n' +
    hreflangBlock + '\n' +
    '  <meta property="og:type" content="website" />\n' +
    '  <meta property="og:locale" content="' + escHtml(localeCfg.ogLocale) + '" />\n' +
    '  <meta property="og:site_name" content="' + escHtml(ui.siteBrand) + '" />\n' +
    '  <meta property="og:title" content="' + escHtml(pageTitle) + '" />\n' +
    '  <meta property="og:description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta property="og:url" content="' + escHtml(canonicalUrl) + '" />\n' +
    '  <meta property="og:image" content="' + escHtml(ogImgAbs) + '" />\n' +
    '  <meta name="twitter:card" content="summary_large_image" />\n' +
    '  <meta name="twitter:title" content="' + escHtml(pageTitle) + '" />\n' +
    '  <meta name="twitter:description" content="' + escHtml(metaDesc) + '" />\n' +
    '  <meta name="twitter:image" content="' + escHtml(ogImgAbs) + '" />\n\n' +
    '  <script type="application/ld+json">' + safeJsonLd(jsonLd) + '</script>\n\n' +
    '  <link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
    '  <link rel="preload" as="style" href="' + googleFontsUrl + '" />\n' +
    '  <link rel="stylesheet" href="' + googleFontsUrl + '" media="print" onload="this.media=\'all\'" />\n' +
    '  <noscript><link rel="stylesheet" href="' + googleFontsUrl + '" /></noscript>\n' +
    '  ' + inlineCssBlock + '\n' +
    '</head>\n' +
    '<body>\n' +
    '  <header class="cb-header">\n' +
    '    <div class="cb-header-inner">\n' +
    '      <nav class="cb-breadcrumb font-ui" aria-label="Ruta de navegación">\n' +
    '        <a href="index.html">' + escHtml(ui.breadcrumbHome) + '</a>\n' +
    '        <span class="cb-breadcrumb-sep" aria-hidden="true">›</span>\n' +
    '        <span class="cb-breadcrumb-cur">' + escHtml(ui.breadcrumbHub) + '</span>\n' +
    '      </nav>\n' +
    '      <div class="cb-header-actions">\n' +
    '        <a href="index.html" class="cb-btn-pill cb-btn-gold font-ui">' + escHtml(ui.ctaAltarBtn) + '</a>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </header>\n\n' +
    '  <main class="cb-main">\n' +
    '    <section class="cb-hero">\n' +
    '      <span class="cb-eyebrow font-ui">✦ ' + escHtml(ui.hubEyebrow) + '</span>\n' +
    '      <h1 class="cb-h1 font-display">' + escHtml(ui.hubTitle) + '</h1>\n' +
    '      <p class="cb-headline">' + escHtml(ui.hubSubtitle) + '</p>\n' +
    '    </section>\n\n' +
    '    <section class="cb-explorer" aria-label="Buscador interactivo de combinaciones">\n' +
    '      <div class="cb-picker-row">\n' +
    '        <div class="cb-field">\n' +
    '          <label for="cb-pick-a" class="font-ui">' + escHtml(ui.hubCard1Label) + '</label>\n' +
    '          <select id="cb-pick-a" class="cb-select font-ui">' + optionsHtml + '</select>\n' +
    '        </div>\n' +
    '        <button type="button" id="cb-swap" class="cb-btn-pill cb-btn-ghost font-ui" style="height:44px;">' + escHtml(ui.hubSwapBtn) + '</button>\n' +
    '        <div class="cb-field">\n' +
    '          <label for="cb-pick-b" class="font-ui">' + escHtml(ui.hubCard2Label) + '</label>\n' +
    '          <select id="cb-pick-b" class="cb-select font-ui">' + optionsHtml + '</select>\n' +
    '        </div>\n' +
    '      </div>\n' +
    '      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">\n' +
    '        <span id="cb-pick-warn" class="font-ui" style="font-size:0.84rem;color:#fda4af;min-height:1.2em;"></span>\n' +
    '        <button type="button" id="cb-pick-go" class="cb-btn-pill cb-btn-gold font-ui" style="padding:0.7rem 1.45rem;font-size:0.84rem;">' + escHtml(ui.hubGoBtn) + '</button>\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section aria-label="' + escHtml(ui.hubFeaturedTitle) + '">\n' +
    '      <h2 class="font-display" style="margin:0 0 1rem;font-size:clamp(1.35rem,2.4vw,1.8rem);color:#fde68a;">✦ ' + escHtml(ui.hubFeaturedTitle) + ' (' + featured.length + ')</h2>\n' +
    '      <div class="cb-related-grid">\n' +
    '        ' + featuredCardsHtml + '\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <section aria-label="' + escHtml(ui.hubAllTitle) + '" style="display:flex;flex-direction:column;gap:1.1rem;">\n' +
    '      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">\n' +
    '        <h2 class="font-display" style="margin:0;font-size:clamp(1.35rem,2.4vw,1.8rem);color:#fde68a;">' + escHtml(ui.hubAllTitle) + '</h2>\n' +
    '        <span id="cb-count-label" class="font-ui" style="font-size:0.82rem;color:#fde68a;font-weight:700;">' + allCombos.length + ' combinaciones</span>\n' +
    '      </div>\n' +
    '      <input id="cb-search-input" type="search" class="cb-search font-ui" placeholder="' + escHtml(ui.hubSearchPlaceholder) + '" />\n' +
    '      <div class="cb-filter-pills font-ui" role="group" aria-label="Filtrar combinaciones">\n' +
    '        <button type="button" class="cb-filter-btn active" data-filter="all">' + escHtml(ui.hubFilterAll) + '</button>\n' +
    '        <button type="button" class="cb-filter-btn" data-filter="curated">' + escHtml(ui.hubFilterCurated) + '</button>\n' +
    '        <button type="button" class="cb-filter-btn" data-filter="fire">🔥 Fuego</button>\n' +
    '        <button type="button" class="cb-filter-btn" data-filter="water">💧 Agua</button>\n' +
    '        <button type="button" class="cb-filter-btn" data-filter="air">🌬 Aire</button>\n' +
    '        <button type="button" class="cb-filter-btn" data-filter="earth">🌿 Tierra</button>\n' +
    '        <button type="button" class="cb-filter-btn" data-filter="yes">✓ Sí Favorable</button>\n' +
    '      </div>\n' +
    '      <div id="cb-all-grid" class="cb-related-grid">\n' +
    '        ' + allCardsHtml + '\n' +
    '      </div>\n' +
    '    </section>\n\n' +
    '    <footer class="cb-footer font-ui">\n' +
    '      <span>✦ ' + escHtml(ui.siteBrand) + '</span>\n' +
    '      <div class="cb-footer-links">\n' +
    '        <a href="index.html">' + escHtml(ui.navAltar) + '</a>\n' +
    '        <a href="tarot-del-amor.html">' + escHtml(ui.navLove) + '</a>\n' +
    '        <a href="tirada-en-cruz.html">' + escHtml(ui.navCross) + '</a>\n' +
    '        <a href="cruz-celta.html">' + escHtml(ui.navCelta) + '</a>\n' +
    '        <a href="tarot-si-o-no.html">' + escHtml(ui.navYesNo) + '</a>\n' +
    '        <a href="sobre-nosotros.html">' + escHtml(ui.navAbout) + '</a>\n' +
    '        <a href="privacidad.html">' + escHtml(ui.navPrivacy) + '</a>\n' +
    '      </div>\n' +
    '    </footer>\n' +
    '  </main>\n\n' +
    '  <script>\n' +
    '    (function initCombosHub() {\n' +
    '      var MAP = ' + safeJsonLd(slugLookup) + ';\n' +
    '      var WARN_SAME = ' + JSON.stringify(ui.hubSameCardWarn) + ';\n' +
    '      var selA = document.getElementById("cb-pick-a");\n' +
    '      var selB = document.getElementById("cb-pick-b");\n' +
    '      var btnGo = document.getElementById("cb-pick-go");\n' +
    '      var btnSwap = document.getElementById("cb-swap");\n' +
    '      var warn = document.getElementById("cb-pick-warn");\n' +
    '      if (selA && selB) { selA.value = "0"; selB.value = "13"; }\n' +
    '      if (btnSwap && selA && selB) {\n' +
    '        btnSwap.addEventListener("click", function () { var t = selA.value; selA.value = selB.value; selB.value = t; if (warn) warn.textContent = ""; });\n' +
    '      }\n' +
    '      if (btnGo && selA && selB) {\n' +
    '        btnGo.addEventListener("click", function () {\n' +
    '          var a = Number(selA.value), b = Number(selB.value);\n' +
    '          if (a === b) { if (warn) warn.textContent = WARN_SAME; return; }\n' +
    '          var key = Math.min(a, b) + "_" + Math.max(a, b);\n' +
    '          if (MAP[key]) window.location.href = MAP[key];\n' +
    '        });\n' +
    '      }\n' +
    '      var searchInput = document.getElementById("cb-search-input");\n' +
    '      var countLbl = document.getElementById("cb-count-label");\n' +
    '      var items = Array.prototype.slice.call(document.querySelectorAll(".cb-combo-item"));\n' +
    '      var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".cb-filter-btn"));\n' +
    '      var activeFilter = "all";\n' +
    '      function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim(); }\n' +
    '      function applyFilters() {\n' +
    '        var q = norm(searchInput ? searchInput.value : "");\n' +
    '        var shown = 0;\n' +
    '        items.forEach(function (el) {\n' +
    '          var ok = true;\n' +
    '          if (activeFilter === "curated") ok = el.getAttribute("data-curated") === "1";\n' +
    '          else if (activeFilter === "yes") ok = el.getAttribute("data-yn") === "YES_STRONG" || el.getAttribute("data-yn") === "YES_CONDITIONAL";\n' +
    '          else if (activeFilter !== "all") ok = (el.getAttribute("data-elems") || "").indexOf(activeFilter) !== -1;\n' +
    '          if (ok && q) ok = (el.getAttribute("data-search") || "").indexOf(q) !== -1;\n' +
    '          el.style.display = ok ? "" : "none";\n' +
    '          if (ok) shown++;\n' +
    '        });\n' +
    '        if (countLbl) countLbl.textContent = shown + " combinaciones";\n' +
    '      }\n' +
    '      filterBtns.forEach(function (btn) {\n' +
    '        btn.addEventListener("click", function () {\n' +
    '          activeFilter = btn.getAttribute("data-filter") || "all";\n' +
    '          filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });\n' +
    '          applyFilters();\n' +
    '        });\n' +
    '      });\n' +
    '      if (searchInput) searchInput.addEventListener("input", applyFilters);\n' +
    '    })();\n' +
    '  </script>\n' +
    '</body>\n' +
    '</html>\n'
  );
}

/**
 * Genera el bloque de enlaces internos hacia combinaciones clave para inyectar
 * en cada una de las 22 páginas de Arcanos Mayores (dist/cartas/<slug>.html).
 */
export function generarBloqueCombinacionesParaCarta(cardId, cardName, allCombos, combosDir = "combinaciones", hubFile = "combinaciones.html") {
  const numId = Number(cardId);
  if (isNaN(numId) || numId < 0 || numId > 21) return "";
  const matches = allCombos
    .filter((c) => c.idA === numId || c.idB === numId)
    .sort((a, b) => (a.isCurated === b.isCurated ? 0 : a.isCurated ? -1 : 1))
    .slice(0, 6);
  if (!matches.length) return "";

  const links = matches
    .map((c) => (
      '<a href="../' + escHtml(combosDir + "/" + c.slug) + '.html" class="p-3.5 rounded-xl bg-white/[0.03] hover:bg-amber-500/15 border border-amber-400/35 hover:border-amber-300 transition block">' +
      '<span class="font-ui text-xs text-amber-300 uppercase tracking-wider font-bold block">' + escHtml(c.cardA.numeral + " + " + c.cardB.numeral + " · " + c.yesNo.shortLabel) + '</span>' +
      '<strong class="font-display text-base text-amber-100 block mt-0.5">' + escHtml(c.pairName) + '</strong>' +
      '</a>'
    ))
    .join("");

  return (
    '<section class="p-6 sm:p-8 rounded-3xl bg-[#0c0717]/95 border border-amber-400/40 space-y-4">\n' +
    '          <div class="flex flex-wrap items-center justify-between gap-2">\n' +
    '            <h2 class="font-display text-2xl sm:text-3xl text-amber-200">Combinaciones clave con ' + escHtml(cardName) + '</h2>\n' +
    '            <a href="../' + escHtml(hubFile) + '" class="font-ui text-xs uppercase tracking-wider text-amber-300 hover:underline font-bold">Explorar las 231 combinaciones ›</a>\n' +
    '          </div>\n' +
    '          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">' + links + '</div>\n' +
    '        </section>'
  );
}
