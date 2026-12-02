// ============================================================================
// ARCHIVO: tarot_diorama_renderer.js (v9.1 • Motor Visual WebP Rider-Waite-Smith)
// ============================================================================
// - JavaScript puro con React.createElement (0 dependencia de Babel en local
//   y 100% compatible con file:///, GitHub Pages y core.bundle.min.js).
// - Renderiza las 78 láminas WebP (img/cartas/<slug>.webp) y el dorso
//   (img/cartas/dorso.webp) cubriendo exactamente el marco sin rebordes fantasma.
// ============================================================================

(function initTarotWebpRenderer() {
  if (typeof window === "undefined") return;

  function getBasePrefix() {
    return typeof window.__VELO_BASE_PREFIX__ === "string"
      ? window.__VELO_BASE_PREFIX__
      : "";
  }

  function resolveCardAssetUrl(relPath) {
    if (!relPath) return "";
    if (
      relPath.startsWith("http://") ||
      relPath.startsWith("https://") ||
      relPath.startsWith("data:") ||
      relPath.startsWith("../")
    ) {
      return relPath;
    }
    return getBasePrefix() + relPath;
  }

  function slugifyCardFallback(texto) {
    var nfd = String(texto || "el-loco").toLowerCase().normalize("NFD");
    var clean = "";
    for (var i = 0; i < nfd.length; i++) {
      var code = nfd.charCodeAt(i);
      if (code >= 768 && code <= 879) continue;
      clean += (code >= 97 && code <= 122) || (code >= 48 && code <= 57) ? nfd[i] : "-";
    }
    return clean.replace(/^-+|-+$/g, "").replace(/-+/g, "-") || "el-loco";
  }

  function getCardWebpUrl(card) {
    if (!card) return resolveCardAssetUrl("img/cartas/el-loco.webp");
    if (card.slug && typeof card.slug === "string") {
      return resolveCardAssetUrl("img/cartas/" + card.slug.trim() + ".webp");
    }
    if (window.TarotRouter && typeof window.TarotRouter.getStaticSlug === "function") {
      var resolved = window.TarotRouter.getStaticSlug(card);
      if (resolved) return resolveCardAssetUrl("img/cartas/" + resolved + ".webp");
    }
    return resolveCardAssetUrl("img/cartas/" + slugifyCardFallback(card.name) + ".webp");
  }

  function getCardBackUrl() {
    var raw =
      typeof window.__VELO_CARD_BACK_URL__ === "string" && window.__VELO_CARD_BACK_URL__
        ? window.__VELO_CARD_BACK_URL__
        : "img/cartas/dorso.webp";
    return resolveCardAssetUrl(raw);
  }

  var wrapMemo =
    typeof React !== "undefined" && React && typeof React.memo === "function"
      ? React.memo
      : function (fn) {
          return fn;
        };

  var CardBackSprite = wrapMemo(function CardBackSprite(props) {
    var className = (props && props.className) || "";
    var src = getCardBackUrl();
    return React.createElement("img", {
      src: src,
      width: "440",
      height: "768",
      alt: "",
      "aria-hidden": "true",
      draggable: false,
      decoding: "async",
      fetchpriority: "high",
      className:
        "block w-full h-full object-cover rounded-[10px] pointer-events-none select-none " +
        className,
      style: { backfaceVisibility: "hidden", transform: "translateZ(0)" }
    });
  });

  var TarotCardArt = wrapMemo(function TarotCardArt(props) {
    var card = props && props.card;
    var priority = Boolean(props && props.priority);
    var imgUrl = getCardWebpUrl(card);
    var altText =
      (card && (card.imageAlt || "Carta del tarot " + card.name)) ||
      "Carta del Tarot Rider-Waite-Smith";
    var isRev = Boolean(card && card.isReversed);
    var borderClass = isRev ? "border-purple-300/75" : "border-[#d4af37]/80";

    return React.createElement(
      "div",
      {
        className:
          "relative w-full h-full rounded-xl overflow-hidden bg-[#f2e8d2] select-none pointer-events-none"
      },
      React.createElement("img", {
        src: imgUrl,
        width: "440",
        height: "768",
        alt: altText,
        draggable: false,
        loading: priority ? "eager" : "lazy",
        decoding: "async",
        className: "block w-full h-full object-contain pointer-events-none select-none"
      }),
      React.createElement("div", {
        "aria-hidden": "true",
        className: "absolute inset-0 rounded-xl border-2 pointer-events-none " + borderClass,
        style: { boxShadow: "inset 0 0 18px rgba(18, 11, 6, 0.34)" }
      })
    );
  });

  window.getCardWebpUrl = getCardWebpUrl;
  window.getCardBackUrl = getCardBackUrl;
  window.CardBackSprite = CardBackSprite;
  window.TarotCardArt = TarotCardArt;
  window.ArcanaDioramaArt = TarotCardArt;
  window.ArtV1B = TarotCardArt;
})();
