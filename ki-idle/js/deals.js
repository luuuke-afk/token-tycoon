/* Token Tycoon - deals.js: Term Sheets (v0.17) - nach jedem Exit "SOLD!": Laufbericht + 3 Kaeufer-Angebote.
 * Wahl = Modifikator (Bonus + optional Haken) fuer genau den NAECHSTEN Lauf. Daten: KI.DATA.termSheets (data-v7.js, darf fehlen).
 * Zustand: KI.state.deal = { id, offer[], seen{}, n }. Wirkung: economy.js recalc() ruft KI.deals.get(id).
 * Das Modal wartet in einer Warteschlange (pump), bis kein anderes Modal / Abspann / Tutorial offen ist. */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var Dl = KI.deals = {};
  var curOv = null, report = null, cache = null, cacheSrc = null, cacheLen = -1;

  /* Erlaubte Typen und Wertebereiche (der Rest wird verworfen bzw. geklemmt). */
  var PERK = { global_profit: [1.25, 2], global_speed: [1.25, 1.5], fp_mult: [2, 3], cost_mult: [0.7, 0.9], start_auto: [2, 4], league_score: [0.1, 0.25], offline: [1.5, 2], exit_inv: [1.1, 1.25] };
  var CATCH = { global_profit: [0.8, 0.9], global_speed: [0.8, 0.9], cost_mult: [1.1, 1.25], auto_cost: [1.5, 2] };

  function st() { return KI.state; }
  function ds() { var s = st(); if (!s.deal || typeof s.deal !== 'object') s.deal = KI.S.freshDeal(); return s.deal; }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function round2(v) { return Math.round(v * 100) / 100; }
  function str(v) { return typeof v === 'string' ? v : (v == null ? '' : String(v)); }

  function normEff(e, table) {
    if (!e || typeof e.type !== 'string' || !Object.prototype.hasOwnProperty.call(table, e.type)) return null;
    var v = Number(e.value);
    if (!isFinite(v)) return null;
    var r = table[e.type];
    v = Math.max(r[0], Math.min(r[1], v));
    v = e.type === 'start_auto' ? Math.round(v) : round2(v);
    return { type: e.type, value: v };
  }
  function firstEff(list, table) {
    if (!Array.isArray(list)) return null;
    for (var i = 0; i < list.length; i++) { var o = normEff(list[i], table); if (o) return o; }
    return null;
  }
  /** Eine Karte pruefen/klemmen: genau 1 perk, 0..1 catch. Ungueltig -> null. */
  function normCard(c) {
    if (!c || typeof c !== 'object' || typeof c.id !== 'string' || !c.id || c.id.length > 40) return null;
    var p = firstEff(c.perks, PERK);
    if (!p) return null;
    var k = firstEff(c.catch, CATCH);
    return {
      id: c.id, buyer: str(c.buyer) || 'Mystery Buyer', title: str(c.title) || 'Term Sheet', text: str(c.text),
      minExits: Math.max(0, Math.floor(Number(c.minExits) || 0)), minSg: Math.max(0, Math.min(99, Math.floor(Number(c.minSg) || 0))), perks: [p], catch: k ? [k] : []
    };
  }
  /** Gepruefte Kartenliste (Cache, solange KI.DATA.termSheets dasselbe Array mit gleicher Laenge ist). */
  Dl.pool = function () {
    var src = KI.DATA && KI.DATA.termSheets;
    if (!Array.isArray(src)) return [];
    if (cache && cacheSrc === src && cacheLen === src.length) return cache;
    var seen = {}, out = [];
    src.forEach(function (c) { var n = normCard(c); if (n && !seen[n.id]) { seen[n.id] = true; out.push(n); } });
    cache = out; cacheSrc = src; cacheLen = src.length;
    return out;
  };
  Dl.get = function (id) {
    var l = Dl.pool();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  };
  Dl.clampPerk = function (e) { return normEff(e, PERK); };
  Dl.clampCatch = function (e) { return normEff(e, CATCH); };

  function pct(v, up) { return (up ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + '%'; }
  /** Kurztext eines Effekts fuer den HUD-Chip. */
  function shortEff(e) {
    var v = e.value;
    switch (e.type) {
      case 'global_profit': return pct(v, v >= 1);
      case 'global_speed': return pct(v, v >= 1) + ' speed';
      case 'fp_mult': return '×' + v + ' RP';
      case 'cost_mult': return pct(v, v >= 1) + ' cost';
      case 'start_auto': return 'auto ×' + v;
      case 'league_score': return '+' + Math.round(v * 100) + '% league';
      case 'offline': return '×' + v + ' offline';
      case 'exit_inv': return '×' + v + ' exit inv.';
      case 'auto_cost': return '×' + v + ' auto cost';
    }
    return '';
  }
  Dl.effText = function (e) { return KI.eco ? KI.eco.effectText(e) : shortEff(e); };
  Dl.shortText = function (c) {
    if (!c) return '';
    var t = String(c.buyer).split(' ')[0] + ' · ' + shortEff(c.perks[0]);
    if (c.catch.length) t += ' / ' + shortEff(c.catch[0]);
    return t;
  };
  Dl.fullText = function (c) {
    if (!c) return '';
    return c.buyer + ' · ' + c.title + ': ' + Dl.effText(c.perks[0]) + (c.catch.length ? ' (catch: ' + Dl.effText(c.catch[0]) + ')' : '');
  };

  /** Aktuelle Karte des laufenden Laufs oder null. */
  Dl.active = function () { var d = st() && st().deal; return d && d.id ? Dl.get(d.id) : null; };

  /** Angebot nach einem Exit: bis zu 3 Karten, mindestens 1 noch nie gewaehlte (falls vorhanden). */
  Dl.makeOffer = function () {
    var s = st(), d = ds(), ex = s.prestigeCount || 0;
    var sg = s.singularities || 0; // v0.19: spaete Karten ab minSg Singularitaeten
    var avail = Dl.pool().filter(function (c) { return c.minExits <= ex && c.minSg <= sg; });
    if (!avail.length) return [];
    function take(list) { var i = Math.floor(Math.random() * list.length); return list.splice(i, 1)[0]; }
    var rest = avail.slice(), out = [];
    var fresh = rest.filter(function (c) { return !(d.seen[c.id] > 0); });
    if (fresh.length) { var f = take(fresh); out.push(f); rest.splice(rest.indexOf(f), 1); }
    while (out.length < 3 && rest.length) out.push(take(rest));
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } // Reihenfolge mischen
    return out.map(function (c) { return c.id; });
  };

  Dl.pending = function () { var d = st() && st().deal; return !!(d && !d.id && d.offer && d.offer.length); };
  function root() { return document.getElementById('modal-root'); }
  Dl.isOpen = function () { var r = root(); return !!(curOv && r && r.firstChild === curOv); };
  /** Offenes Modal oder wartendes Angebot (Tutorial-Tipps pausieren). */
  Dl.busy = function () { return Dl.isOpen() || Dl.pending(); };

  function applyChoice(id) {
    var d = ds();
    d.id = id; d.offer = [];
    if (id) { d.seen[id] = (d.seen[id] || 0) + 1; d.n = (d.n || 0) + 1; }
    if (KI.eco) { KI.eco.invalidate(); KI.eco.applyStartPerks(); }
  }
  /** Karte waehlen (nur aus dem offenen Angebot). */
  Dl.choose = function (id) {
    var d = ds();
    if (d.id || d.offer.indexOf(id) < 0 || !Dl.get(id)) return false;
    closeModal();
    applyChoice(id);
    var c = Dl.get(id);
    if (KI.ui) {
      if (KI.ui.toast) KI.ui.toast('Deal: ' + c.buyer + ' · ' + shortEff(c.perks[0]) + (c.catch.length ? ' (catch)' : ''), 'gold');
      if (KI.ui.update) KI.ui.update();
    }
    if (KI.audio && KI.audio.upgrade) KI.audio.upgrade();
    KI.emit('deal', { id: id });
    if (KI.eco && KI.eco.checkAchievements) KI.eco.checkAchievements();
    return true;
  };
  /** "No deal": Angebot verfaellt, neuer Lauf ohne Modifikator. */
  Dl.decline = function () {
    var d = ds();
    if (d.id) return false;
    closeModal();
    d.offer = [];
    if (KI.ui && KI.ui.update) KI.ui.update();
    KI.emit('dealnone', {});
    return true;
  };
  /** Esc-Taste (keys.js): offenes SOLD-Modal = "No deal". */
  Dl.onEsc = function () { if (!Dl.isOpen()) return false; Dl.decline(); return true; };
  function closeModal() { var r = root(); if (r) r.innerHTML = ''; curOv = null; }

  function mmss(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var h2 = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return h2 ? h2 + ':' + ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2) : m + ':' + ('0' + s).slice(-2);
  }
  Dl.mmss = mmss;

  function headline(buyer, inv) {
    var l = (KI.DATA && KI.DATA.exitHeadlines) || [], t = 'Sold to {buyer}! {inv} investors toast with tap water.';
    var ok = l.filter(function (x) { return typeof x === 'string' && x; });
    if (ok.length) t = ok[Math.floor(Math.random() * ok.length)];
    return t.replace(/\{buyer\}/g, buyer).replace(/\{inv\}/g, KI.fmtInt ? KI.fmtInt(inv) : String(inv));
  }

  function buildCard(c) {
    var b = h('button', 'ts-card'); b.type = 'button';
    b.appendChild(h('div', 'ts-buyer', c.buyer));
    b.appendChild(h('div', 'ts-title', c.title));
    if (c.text) b.appendChild(h('div', 'ts-text', c.text));
    b.appendChild(h('div', 'ts-perk', '+ ' + Dl.effText(c.perks[0])));
    b.appendChild(h('div', c.catch.length ? 'ts-catch' : 'ts-catch none', c.catch.length ? '− ' + Dl.effText(c.catch[0]) : 'No strings attached.'));
    b.addEventListener('click', function () { Dl.choose(c.id); });
    return b;
  }

  /** Modal bauen und zeigen (ohne Pruefung der Warteschlange). */
  Dl.show = function () {
    var U = KI.ui, d = ds();
    if (!U || !U.modal) return false;
    var cards = d.offer.map(Dl.get).filter(Boolean);
    if (!cards.length) { d.offer = []; return false; }
    var r = report, body = [];
    var head = headline(cards[0].buyer, r ? r.gain : 0);
    if (r) {
      var paper = h('div', 'paper');
      paper.appendChild(h('div', 'paper-title', 'THE TOKEN COURIER'));
      paper.appendChild(h('div', 'paper-head', head));
      body.push(paper);
      var grid = h('div', 'wb-grid');
      var row = function (k, v, cls) { var x = h('div', 'wb-row'); x.appendChild(h('span', 'wb-k', k)); x.appendChild(h('span', 'wb-v' + (cls ? ' ' + cls : ''), v)); grid.appendChild(x); };
      row('Run', '#' + r.run + ' · ' + mmss(r.time));
      row('Earned', KI.fmt(r.earned), 'gold');
      row('Investors', r.invBefore + ' → ' + r.invAfter + ' (+' + r.gain + ')', 'up');
      row('Revenue bonus', '+' + r.bonusBefore + '% → +' + r.bonusAfter + '%', 'up');
      if (r.bestTime > 0) row('Fastest to level ' + r.level, mmss(r.bestTime));
      body.push(grid);
    } else {
      body.push('Your sale went through. Pick a term sheet for the next run.');
    }
    body.push(h('div', 'ts-note', 'Pick a term sheet. It only applies to your next run.'));
    var g = h('div', 'ts-grid');
    cards.forEach(function (c) { g.appendChild(buildCard(c)); });
    body.push(g);
    U.modal('SOLD!', body, [{ label: 'No deal', fn: function () { Dl.decline(); } }]);
    var rt = root(), ov = rt && rt.firstChild;
    curOv = ov || null;
    if (ov && ov.firstChild && ov.firstChild.classList) ov.firstChild.classList.add('modal-wide', 'modal-sold');
    if (U.pushNews) U.pushNews(head);
    if (KI.audio && KI.audio.sold) KI.audio.sold();
    report = null;
    return true;
  };

  function introDone() { var t = st().tutorial; return !t || t.off || t.step >= (KI.S ? KI.S.TUT_STEPS : 7); }
  /** Warteschlange: zeigt das Modal, sobald nichts anderes im Weg ist (aus ui.update alle 0,2 s). */
  Dl.pump = function () {
    if (!Dl.pending() || Dl.isOpen()) return false;
    var r = root();
    if (!r || r.firstChild) return false;                                          // anderes Modal (Welcome back, Abspann, Rueckfrage ...)
    if (KI.chron && KI.chron.busy && KI.chron.busy()) return false;                // Abspann offen oder faellig
    if (KI.tutorial && KI.tutorial.active && KI.tutorial.active()) return false;   // Tutorial-Spotlight
    if (!introDone()) return false;
    return Dl.show();
  };

  KI.on('prestige', function (d) {
    if (!d || !d.report) return;
    report = d.report;
    if (!Dl.pending()) { // keine Karten (data-v7.js fehlt/leer): altes Verhalten, nur ein Toast
      report = null;
      if (KI.ui && KI.ui.toast) KI.ui.toast('Exit! +' + d.gain + ' ' + KI.pl(d.gain, 'investor'), 'gold');
    }
  });
  KI.on('statereplaced', function () { if (!Dl.pending()) { report = null; if (Dl.isOpen()) closeModal(); curOv = null; } });
})();
