// ============================================================================
// MÓDULO DE SIMBOLOGÍA E ICONOGRAFÍA RWS PARA build_prod.mjs (Node ESM)
// Oráculo del Velo Astral — Pre-renderizado estático + Schema FAQPage
// ============================================================================
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

export function escaparHtml(str = "") {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Busca los archivos simbologia_*.js tanto en datos_cartas/simbologia/,
 * como en datos_cartas/ o directamente en la raíz del proyecto.
 */
export function resolverArchivosSimbologia(dirBase) {
  const encontrados = new Map();

  const registrar = (rutaCompleta) => {
    const base = path.basename(rutaCompleta);
    if (!encontrados.has(base)) {
      encontrados.set(base, rutaCompleta);
    }
  };

  // 1. Subcarpeta datos_cartas/simbologia/
  const subDirSimb = path.join(dirBase, "datos_cartas", "simbologia");
  if (fs.existsSync(subDirSimb) && fs.statSync(subDirSimb).isDirectory()) {
    for (const f of fs.readdirSync(subDirSimb).sort()) {
      if (f.endsWith(".js")) registrar(path.join(subDirSimb, f));
    }
  }

  // 2. Carpeta datos_cartas/
  const dirDatos = path.join(dirBase, "datos_cartas");
  if (fs.existsSync(dirDatos) && fs.statSync(dirDatos).isDirectory()) {
    for (const f of fs.readdirSync(dirDatos).sort()) {
      if (/^simbologia_.*\.js$/i.test(f)) registrar(path.join(dirDatos, f));
    }
  }

  // 3. Raíz del proyecto (o el directorio pasado directamente)
  if (fs.existsSync(dirBase) && fs.statSync(dirBase).isDirectory()) {
    for (const f of fs.readdirSync(dirBase).sort()) {
      if (/^simbologia_(mayores|bastos|copas|espadas|oros)(_2)?\.js$/i.test(f)) {
        registrar(path.join(dirBase, f));
      }
    }
  }

  return Array.from(encontrados.values());
}

/**
 * Carga los archivos de simbología en un sandbox aislado con `window`.
 */
export function cargarSimbologiaEnNode(dirBase) {
  const archivos = resolverArchivosSimbologia(dirBase);
  if (!archivos.length) {
    throw new Error(
      `[Simbología] No se encontraron archivos simbologia_*.js en ${dirBase} ni en datos_cartas/`
    );
  }

  const sandbox = { window: {} };
  vm.createContext(sandbox);

  for (const ruta of archivos) {
    const codigo = fs.readFileSync(ruta, "utf8");
    vm.runInContext(codigo, sandbox, { filename: path.basename(ruta) });
  }

  const mapa = sandbox.window.SIMBOLOGIA_ILUSTRACIONES || {};
  const total = Object.keys(mapa).length;
  console.log(`[Simbología] Cargadas ${total} cartas desde ${archivos.length} archivo(s).`);
  return { mapa, archivos };
}

/**
 * Audita que cada carta de la simbología tenga su archivo .webp correspondiente
 * y viceversa, avisando antes de terminar el build si falta algún activo.
 */
export function auditarCruceSimbologia(simbologiaMap, dirImagenesWebp) {
  const slugsDatos = new Set(Object.keys(simbologiaMap));
  const reporte = {
    totalDatos: slugsDatos.size,
    faltanImagenes: [],
    faltanDatos: [],
  };

  if (!dirImagenesWebp || !fs.existsSync(dirImagenesWebp)) {
    return reporte;
  }

  const slugsWebp = new Set(
    fs
      .readdirSync(dirImagenesWebp)
      .filter((f) => f.endsWith(".webp") && f !== "dorso.webp")
      .map((f) => f.replace(/\.webp$/i, ""))
  );

  for (const slug of slugsDatos) {
    if (!slugsWebp.has(slug)) reporte.faltanImagenes.push(`${slug}.webp`);
  }
  for (const slug of slugsWebp) {
    if (!slugsDatos.has(slug)) reporte.faltanDatos.push(slug);
  }

  if (reporte.faltanImagenes.length) {
    console.warn("[Simbología] Faltan .webp para:", reporte.faltanImagenes.join(", "));
  }
  if (reporte.faltanDatos.length) {
    console.warn("[Simbología] Hay .webp sin ficha de simbología:", reporte.faltanDatos.join(", "));
  }
  return reporte;
}

/**
 * Genera el botón coherente debajo de la carta:
 * - En index.html (durante una tirada): abre la ficha en pestaña nueva sin perder la tirada.
 * - En cartas/<slug>.html: hace scroll suave hacia #simbologia-ilustracion.
 */
export function generarHtmlBotonSimbologia(
  slug,
  { enFicha = false, etiqueta = "Simbología de la Carta" } = {}
) {
  const href = enFicha
    ? "#simbologia-ilustracion"
    : `cartas/${encodeURIComponent(slug)}.html#simbologia-ilustracion`;

  const attrs = enFicha ? "data-scroll-simbologia" : 'target="_blank" rel="noopener"';

  return `<a class="btn-simbologia-lamina font-ui inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#d4af37]/75 bg-gradient-to-r from-[#121c38] via-[#1c2b54] to-[#121c38] text-amber-100 hover:text-white hover:border-amber-300 text-xs uppercase tracking-[0.1em] font-semibold shadow-lg transition-all no-underline" href="${href}" ${attrs}><span class="btn-simbologia-icono" aria-hidden="true">✦</span><span>${escaparHtml(etiqueta)}</span></a>`;
}

/**
 * Devuelve las preguntas SEO de la ilustración en formato Schema.org Question
 * para integrarlas dentro del @graph principal o como FAQPage independiente.
 */
export function obtenerEntidadesFaqSimbologia(carta) {
  if (!carta || !Array.isArray(carta.preguntas_seo) || !carta.preguntas_seo.length) {
    return [];
  }
  return carta.preguntas_seo.map((item) => ({
    "@type": "Question",
    name: item.pregunta,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.respuesta,
    },
  }));
}

export function generarSchemaFaqSimbologia(carta) {
  const mainEntity = obtenerEntidadesFaqSimbologia(carta);
  if (!mainEntity.length) return "";

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };

  const jsonSeguro = JSON.stringify(schema, null, 2).replace(/<\//g, "<\\/");
  return `<script type="application/ld+json">\n${jsonSeguro}\n</script>`;
}

/**
 * Genera la capa de los 3 nodos interactivos calibrados (x, y) sobre la imagen .webp.
 * Debe insertarse dentro del mismo contenedor `.carta-imagen-wrapper` que envuelve la <img>.
 */
export function generarHtmlNodosCalibrados(carta) {
  if (!carta || !Array.isArray(carta.nodos_calibrados) || !carta.nodos_calibrados.length) {
    return "";
  }

  const botones = carta.nodos_calibrados
    .map(
      (nodo) =>
        `<button type="button" class="nodo-simbolo" style="left:${Number(nodo.x)}%;top:${Number(nodo.y)}%;" data-nodo-id="${escaparHtml(nodo.id)}" data-nodo-x="${Number(nodo.x)}" data-nodo-y="${Number(nodo.y)}" data-nodo-titulo="${escaparHtml(nodo.titulo)}" data-nodo-resumen="${escaparHtml(nodo.resumen)}" aria-expanded="false" aria-label="${escaparHtml(nodo.titulo)}: ${escaparHtml(nodo.resumen)}"><span class="nodo-pulso" aria-hidden="true"></span><span class="nodo-numero">${escaparHtml(nodo.id)}</span></button>`
    )
    .join("");

  return `<div class="nodos-capa-interactiva" data-nodos-carta>${botones}<div class="nodo-popover" role="status" aria-live="polite" hidden><button type="button" class="nodo-popover-cerrar" aria-label="Cerrar detalle">&times;</button><strong class="nodo-popover-titulo"></strong><p class="nodo-popover-texto"></p></div></div>`;
}

/**
 * Genera el bloque editorial completo #simbologia-ilustracion pre-renderizado para SEO.
 */
export function generarHtmlSimbologia(carta) {
  if (!carta) return "";

  const parrafosEscena = String(carta.la_escena || "")
    .split(/\n\n+/)
    .filter((p) => p.trim())
    .map((p) => `            <p>${escaparHtml(p.trim())}</p>`)
    .join("\n");

  const itemsSimbolos = (carta.simbolos || [])
    .map(
      (s) => `            <article class="simbolo-card">
              <header class="simbolo-card-header">
                <h4>${escaparHtml(s.nombre)}</h4>
                <span class="simbolo-ubicacion">${escaparHtml(s.ubicacion)}</span>
              </header>
              <p>${escaparHtml(s.significado)}</p>
            </article>`
    )
    .join("\n");

  const itemsColores = (carta.paleta_colores || [])
    .map(
      (c) => `            <li class="color-swatch-item">
              <span class="color-muestra" style="background-color:${escaparHtml(c.hex)};" aria-hidden="true"></span>
              <div class="color-info">
                <div class="color-encabezado">
                  <strong>${escaparHtml(c.color)}</strong>
                  <code>${escaparHtml(c.hex)}</code>
                </div>
                <p class="color-presencia">${escaparHtml(c.presencia)}</p>
                <p class="color-significado">${escaparHtml(c.significado)}</p>
              </div>
            </li>`
    )
    .join("\n");

  const itemsFaq = (carta.preguntas_seo || [])
    .map(
      (faq, idx) => `            <details class="simbologia-faq-item"${idx === 0 ? " open" : ""}>
              <summary>${escaparHtml(faq.pregunta)}</summary>
              <p>${escaparHtml(faq.respuesta)}</p>
            </details>`
    )
    .join("\n");

  const detalleTitulo = carta.detalle_oculto ? escaparHtml(carta.detalle_oculto.titulo) : "";
  const detalleTexto = carta.detalle_oculto ? escaparHtml(carta.detalle_oculto.explicacion) : "";

  return `<section id="simbologia-ilustracion" class="simbologia-seccion" aria-labelledby="titulo-simbologia">
          <header class="simbologia-header">
            <p class="simbologia-eyebrow">Enciclopedia Iconográfica · Rider-Waite-Smith (1909) · ${escaparHtml(carta.palo)} · ${escaparHtml(carta.numeral)}</p>
            <h2 id="titulo-simbologia">${escaparHtml(carta.titulo_seo)}</h2>
            <p class="simbologia-bajada">${escaparHtml(carta.subtitulo_editorial)}</p>
          </header>

          <div class="simbologia-bloque simbologia-escena">
            <h3>La escena en detalle</h3>
${parrafosEscena}
          </div>

          <div class="simbologia-bloque">
            <h3>Desglose símbolo por símbolo</h3>
            <div class="simbolos-grid">
${itemsSimbolos}
            </div>
          </div>

          <div class="simbologia-bloque">
            <h3>Clave cromática de la carta</h3>
            <ul class="paleta-grid">
${itemsColores}
            </ul>
          </div>

          <aside class="simbologia-detalle-oculto">
            <span class="detalle-oculto-etiqueta">✦ Detalle que casi todos pasan por alto</span>
            <h3>${detalleTitulo}</h3>
            <p>${detalleTexto}</p>
          </aside>

          <div class="simbologia-bloque simbologia-sombra" data-bloque-sombra>
            <h3>Lectura visual en Modo Sombra (Carta Invertida)</h3>
            <p>${escaparHtml(carta.lectura_invertida_visual)}</p>
          </div>

          <div class="simbologia-bloque simbologia-faq">
            <h3>Preguntas frecuentes sobre la ilustración</h3>
${itemsFaq}
          </div>
        </section>`;
}
