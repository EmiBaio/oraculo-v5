// ============================================================================
// RESPALDO LIVIANO PRE-HIDRATACIÓN PARA NODOS Y SCROLL DE SIMBOLOGÍA
// React (layout_arcano.js y motor_tirada.js) controla la UI principal sin choques DOM.
// Este script solo da soporte interactivo al HTML estático antes de que monte React.
// ============================================================================
(function () {
  "use strict";

  function iniciarFallbackNodos() {
    document.querySelectorAll("[data-nodos-carta]").forEach(function (capa) {
      if (capa.dataset.nodosFallbackBound === "1") return;
      capa.dataset.nodosFallbackBound = "1";

      var popover = capa.querySelector(".nodo-popover");
      var tituloEl = capa.querySelector(".nodo-popover-titulo");
      var textoEl = capa.querySelector(".nodo-popover-texto");
      var cerrarBtn = capa.querySelector(".nodo-popover-cerrar");
      var botones = capa.querySelectorAll(".nodo-simbolo");
      if (!popover || !tituloEl || !textoEl) return;

      function cerrar() {
        popover.hidden = true;
        popover.classList.remove("pos-arriba");
        botones.forEach(function (b) {
          b.classList.remove("activo");
          b.setAttribute("aria-expanded", "false");
        });
      }

      botones.forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          var yaActivo = btn.classList.contains("activo");
          cerrar();
          if (yaActivo) return;

          btn.classList.add("activo");
          btn.setAttribute("aria-expanded", "true");
          tituloEl.textContent = btn.dataset.nodoTitulo || "";
          textoEl.textContent = btn.dataset.nodoResumen || "";

          var topActual = parseFloat(btn.style.top) || 50;
          if (topActual > 66) {
            popover.classList.add("pos-arriba");
          } else {
            popover.classList.remove("pos-arriba");
          }
          popover.hidden = false;
        });
      });

      if (cerrarBtn) {
        cerrarBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          cerrar();
        });
      }

      document.addEventListener("click", function (e) {
        if (!capa.contains(e.target)) cerrar();
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") cerrar();
      });
    });
  }

  function iniciarFallbackScroll() {
    document.querySelectorAll("[data-scroll-simbologia]").forEach(function (link) {
      if (link.dataset.scrollFallbackBound === "1") return;
      link.dataset.scrollFallbackBound = "1";
      link.addEventListener("click", function (e) {
        var destino = document.getElementById("simbologia-ilustracion");
        if (!destino) return;
        e.preventDefault();
        destino.scrollIntoView({ behavior: "smooth", block: "start" });
        try {
          history.replaceState(null, "", "#simbologia-ilustracion");
        } catch (_) {}
      });
    });
  }

  function bootFallback() {
    iniciarFallbackNodos();
    iniciarFallbackScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootFallback);
  } else {
    bootFallback();
  }
})();
