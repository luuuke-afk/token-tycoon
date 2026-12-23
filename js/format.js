/* Drachenhort AG - format.js: Zahlenformat (Deutsch) + kleiner Event-Bus */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};

  /* ---- Event-Bus ---- */
  var handlers = {};
  DH.on = function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); };
  DH.emit = function (name, data) {
    var list = handlers[name];
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      try { list[i](data); } catch (e) { if (window.console) console.error('[DH] Handler-Fehler (' + name + ')', e); }
    }
  };

  /* ---- Zahlenformat ---- */
  var UNITS = [
    [1e27, 'Quadrd.'], [1e24, 'Quadr.'], [1e21, 'Trd.'], [1e18, 'Trio.'],
    [1e15, 'Brd.'], [1e12, 'Bio.'], [1e9, 'Mrd.'], [1e6, 'Mio.']
  ];

  function thousands(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  /** fmt(n, d): d = max. Nachkommastellen unter 1000 (Standard 1). */
  function fmt(n, d) {
    n = Number(n);
    if (d == null) d = 1;
    if (n !== n) return '0';
    if (n === Infinity) return '∞';
    if (n === -Infinity) return '-∞';
    if (n < 0) return '-' + fmt(-n, d);
    if (n < 1000) {
      var p = Math.pow(10, d);
      var r = Math.round(n * p) / p;
      if (r < 1000) return String(parseFloat(r.toFixed(d))).replace('.', ',');
    }
    if (n < 1e6) return thousands(String(Math.floor(n)));
    if (n < 1e30) {
      for (var i = 0; i < UNITS.length; i++) {
        if (n >= UNITS[i][0]) {
          var v = n / UNITS[i][0];
          var s = v.toFixed(2);
          if (parseFloat(s) >= 1000 && i > 0) { // Rundung auf 1000 -> naechste Einheit
            return '1,00 ' + UNITS[i - 1][1];
          }
          return s.replace('.', ',') + ' ' + UNITS[i][1];
        }
      }
    }
    var ex = n.toExponential(2); // 1.23e+33
    var parts = ex.split('e');
    return parts[0].replace('.', ',') + 'e' + parts[1].replace('+', '');
  }

  /** Ganzzahl mit Tausenderpunkt (fuer Anzahlen, Klicks). */
  function fmtInt(n) {
    n = Math.floor(Number(n) || 0);
    if (n >= 1e15) return fmt(n);
    return (n < 0 ? '-' : '') + thousands(String(Math.abs(n)));
  }

  /** Prozent, z. B. 12,5 % */
  function fmtPct(p, d) {
    return String(parseFloat(Number(p || 0).toFixed(d == null ? 1 : d))).replace('.', ',') + ' %';
  }

  /** Dauer in Sekunden -> "2 Std. 5 Min." */
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600),
        m = Math.floor(sec % 3600 / 60), s = sec % 60, out = [];
    if (d) out.push(d + ' Tg.');
    if (h) out.push(h + ' Std.');
    if (m && d === 0) out.push(m + ' Min.');
    if (!d && !h && (s || !m)) out.push(s + ' Sek.');
    return out.slice(0, 2).join(' ');
  }

  DH.fmt = fmt;
  DH.fmtInt = fmtInt;
  DH.fmtPct = fmtPct;
  DH.fmtTime = fmtTime;
  DH.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
})();
