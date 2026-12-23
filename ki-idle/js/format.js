/* Token Tycoon - format.js: number format (US English) + kleiner Event-Bus */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};

  /* ---- Event-Bus ---- */
  var handlers = {};
  KI.on = function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); };
  KI.emit = function (name, data) {
    var list = handlers[name];
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      try { list[i](data); } catch (e) { if (window.console) console.error('[KI] handler error (' + name + ')', e); }
    }
  };

  /* ---- Zahlenformat ---- */
  var UNITS = [
    [1e51, 'SxDc'], [1e48, 'QiDc'], [1e45, 'QaDc'], [1e42, 'TDc'], [1e39, 'DDc'], [1e36, 'UDc'],
    [1e33, 'Dc'], [1e30, 'No'], [1e27, 'Oc'], [1e24, 'Sp'], [1e21, 'Sx'], [1e18, 'Qi'],
    [1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M']
  ];

  function thousands(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /** fmt(n, d): d = max. decimals below 1000 (default 1). */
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
      if (r < 1000) return String(parseFloat(r.toFixed(d)));
    }
    if (n < 1e6) return thousands(String(Math.floor(n)));
    if (n < 1e54) {
      for (var i = 0; i < UNITS.length; i++) {
        if (n >= UNITS[i][0]) {
          var v = n / UNITS[i][0];
          var s = v.toFixed(2);
          if (parseFloat(s) >= 1000) { // rounds up to 1000 -> next unit
            if (i > 0) return '1.00 ' + UNITS[i - 1][1];
            break; // above largest unit: exponent notation
          }
          return s + ' ' + UNITS[i][1];
        }
      }
    }
    var ex = n.toExponential(2); // 1.23e+33
    var parts = ex.split('e');
    return parts[0] + 'e' + parts[1].replace('+', '');
  }

  /** Integer with thousands commas (counts, clicks). */
  function fmtInt(n) {
    n = Math.floor(Number(n) || 0);
    if (n >= 1e15) return fmt(n);
    return (n < 0 ? '-' : '') + thousands(String(Math.abs(n)));
  }

  /** Percent, e.g. 12.5% */
  function fmtPct(p, d) {
    return String(parseFloat(Number(p || 0).toFixed(d == null ? 1 : d))) + '%';
  }

  /** Duration in seconds -> "2h 5min" */
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600),
        m = Math.floor(sec % 3600 / 60), s = sec % 60, out = [];
    if (d) out.push(d + 'd');
    if (h) out.push(h + 'h');
    if (m && d === 0) out.push(m + 'min');
    if (!d && !h && (s || !m)) out.push(s + 's');
    return out.slice(0, 2).join(' ');
  }

  /** Plural helper: KI.pl(1,'investor') = 'investor', KI.pl(2,'investor') = 'investors'. */
  function pl(n, word) { return Number(n) === 1 ? word : word + 's'; }
  KI.pl = pl;
  KI.fmt = fmt;
  KI.fmtInt = fmtInt;
  KI.fmtPct = fmtPct;
  KI.fmtTime = fmtTime;
  KI.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
})();
