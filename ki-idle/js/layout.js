/* Token Tycoon - layout.js: gemeinsame Layout-Bedingung (v0.16). CSS-Media-Queries in style.css muessen exakt dieselbe Bedingung nutzen. */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  // Gestapelt = Raum oben voll breit, Panels darunter: Handy (< 800 px) ODER Tablet im Hochformat (800-1199 px).
  var QUERY = '(max-width: 799px), (min-width: 800px) and (max-width: 1199px) and (orientation: portrait)';

  /** Reine Rechnung (testbar): Breite/Hoehe in CSS-Pixeln. */
  function calc(w, h) { return w < 800 || (w <= 1199 && h >= w); }
  /** Aktueller Zustand aus Fenstergroesse (Breite wie CSS-Media-Query; Hochformat = Hoehe >= Breite wie orientation: portrait). */
  function stacked() { return calc(window.innerWidth || 1280, window.innerHeight || 720); }
  /** Tablet im Hochformat (gestapelt, aber nicht Handy). */
  function tablet() { return stacked() && (window.innerWidth || 0) >= 800; }

  KI.layout = { QUERY: QUERY, calc: calc, stacked: stacked, tablet: tablet };
})();
