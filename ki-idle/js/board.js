/* Token Tycoon - board.js: Vorstandssitzung (v0.9)
 * Alle ~10 Minuten eine Entscheidung mit 2-3 Optionen (Daten: KI.DATA.boardEvents aus data-v5.js).
 * Karte #board-card (fixed, links unten ueber der Unterleiste); minimiert als Chip in #event-bar.
 * Zustand: KI.state.board = { t, last[], seen{}, n } (offene Karte wird nicht gespeichert).
 * Vorschauzeile und Wirkung kommen aus derselben Funktion (eff). */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var B = KI.board = {};
  var OPEN_SECS = 60, RESULT_SECS = 5, RECHECK = 5, KEEP_LAST = 6, FIRST = 360;
  var cur = null;            // { ev, opts, tout, rem, min, res:{head,nums,rem}|null }
  var card = null, ui = null;
  var chk = 0, wig = 0, pacc = 0, cnt = 0, vis = null, ign = 0;

  function st() { return KI.state; }
  function D() { return KI.DATA || {}; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(Math.round(n)); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function clamp(v, a, b, d) { v = Number(v); if (!isFinite(v)) v = d; return Math.max(a, Math.min(b, v)); }
  function num2(m) { return String(Math.round(m * 100) / 100); }
  function bs() {
    var s = st(); if (!s.board || typeof s.board !== 'object') s.board = KI.S.freshBoard();
    var b = s.board;
    if (!b.feud || typeof b.feud !== 'object') b.feud = {};
    if (!b.sstep || typeof b.sstep !== 'object') b.sstep = {};
    if (!(b.season >= 1)) b.season = 1;
    return b;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function nextGap() { return 480 + Math.random() * 240; }

  /* ---------- Daten ---------- */
  function validEv(ev) {
    if (!ev || typeof ev.id !== 'string' || !Array.isArray(ev.options) || !ev.options.length) return false;
    for (var i = 0; i < ev.options.length; i++) {
      var o = ev.options[i];
      if (!o || typeof o.label !== 'string' || !Array.isArray(o.effects)) return false;
    }
    return true;
  }
  function events() {
    var l = D().boardEvents;
    return Array.isArray(l) ? l.filter(validEv) : [];
  }
  B.events = events;

  /* ---------- Rival Feuds (v0.18): 5 Ketten a 3 Karten (Stichelei, Aktion, Showdown), data-v8.js darf fehlen ----------
   v0.19 Rival Seasons: s.board.season (>= 1), sstep{rival: 0..3}, feud[rival] = hoechste gewonnene Saison. Saison 1 = Karten ohne season-Feld (after-Ketten),
   Saison >= 2: Karten mit season/step (Gating feud < season und step = sstep + 1); ab Saison 3 dieselben Karten (Taunt, haerterer Showdown). */
  var FEUD_ORDER = ['DWL', 'FLK', 'GRS', 'SCH', 'NNA'], REMATCH_GAP = 2;
  function season() { var n = Math.floor(bs().season); return n >= 1 ? Math.min(99, n) : 1; }
  /** Hoechste Saison, fuer die Karten in den Daten stehen (>= 1). */
  function dataSeasons() { var m = 1; events().forEach(function (e) { if (e.rival && Number(e.season) > m) m = Math.floor(Number(e.season)); }); return m; }
  /** Welche Kartenserie gilt in Saison n (ab Saison 3 die hoechste vorhandene)? 0 = keine Daten fuer n >= 2. */
  function effSeason(n) { if (n <= 1) return 1; var m = dataSeasons(); return m < 2 ? 0 : Math.min(n, m); }
  function cardSeason(e) { var v = Math.floor(Number(e.season)); return v >= 1 ? v : 1; }
  B.season = function () { return season(); };
  B.sstep = function (rv) { return bs().sstep[rv] || 0; };
  function isRivalId(id) { var l = D().rivals; return typeof id === 'string' && Array.isArray(l) && l.some(function (r) { return r && r.id === id; }); }
  function rivName(id) {
    var l = D().stocks || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i].name || id;
    return id;
  }
  B.rivName = rivName;
  function evById(id) { var l = events(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  /** Karten eines Rivalen in Kettenreihenfolge: Saison 1 per after-Verweisen, ab Saison 2 nach step (n = Saison, Standard: aktuelle). */
  function chainOf(rv, n) {
    n = n || season();
    var es = effSeason(n);
    if (es < 1) return [];
    var l = events().filter(function (e) { return e.rival === rv && cardSeason(e) === es; }), out = [], k, cur = null, guard = 0;
    if (es >= 2) {
      l = l.filter(function (e) { var p = Math.floor(Number(e.step)); return p >= 1 && p <= 3; }).sort(function (a, b) { return a.step - b.step; });
      for (k = 0; k < l.length; k++) if (!out.length || out[out.length - 1].step !== l[k].step) out.push(l[k]);
      return out;
    }
    for (k = 0; k < l.length; k++) if (!l[k].after) { cur = l[k]; break; }
    while (cur && guard++ < 12) {
      out.push(cur);
      var nx = null;
      for (k = 0; k < l.length; k++) if (l[k].after === cur.id) { nx = l[k]; break; }
      cur = nx;
    }
    return out;
  }
  function feudOrder() {
    var out = FEUD_ORDER.filter(function (r) { return events().some(function (e) { return e.rival === r; }); });
    events().forEach(function (e) { if (e.rival && isRivalId(e.rival) && out.indexOf(e.rival) < 0) out.push(e.rival); });
    return out;
  }
  /** Stand einer Kette: { step: gesehene Karten, total, won, pos: Index der Karte ev (0-basiert) } oder null (keine Karten). */
  B.feudInfo = function (rv) {
    var n = season(), ch = chainOf(rv, n), b = bs(), seen = 0, v = b.feud[rv] || 0;
    if (!ch.length) return null;
    if (n === 1) ch.forEach(function (e) { if (b.seen[e.id] > 0) seen++; });
    else seen = Math.min(ch.length, b.sstep[rv] || 0);
    var won = v >= n, tag = '';
    if (won) tag = '🏆' + (n > 1 ? n : '');
    else if (seen > 0) tag = (n > 1 ? 'S' + n + ' ' : '') + '⚔ ' + seen + '/' + ch.length;
    else if (v > 0) tag = '🏆' + (v > 1 ? v : '');
    return { step: seen, total: ch.length, won: won, season: n, wins: v, tag: tag };
  };
  /** 5 Wimpel-Plaetze (feste Reihenfolge DWL, FLK, GRS, SCH, NNA): 1 = Sieg. */
  var slotArr = [0, 0, 0, 0, 0], slotSig = '00000'; // gecacht: wird jeden Frame gelesen (Szene), keine Allokation
  function slotsRefresh() {
    var f = bs().feud, ch = false, i, v;
    for (i = 0; i < 5; i++) { v = f[FEUD_ORDER[i]]; v = v > 0 ? (v > 5 ? 5 : v | 0) : 0; if (slotArr[i] !== v) { slotArr[i] = v; ch = true; } } // Wert = Saison des Wimpels (1..5, mehr bleibt 5)
    if (ch) slotSig = slotArr.join('');
  }
  B.feudSlots = function () { slotsRefresh(); return slotArr; };
  B.feudSig = function () { slotsRefresh(); return slotSig; };
  B.feudCount = function () { var f = bs().feud, c = 0; for (var k in f) if (f[k] > 0) c += Math.floor(f[k]); return c; }; // Summe der Saison-Siege (Saison 1: Anzahl)
  /** Zeile der Karte: 'RIVAL MOVE · Entropic · 2/3' bzw. ab Saison 2 '... · S3 · 1/3' (null, wenn keine Rivalen-Karte). */
  function rivalLine(ev) {
    if (!ev || !ev.rival) return null;
    var sn = season(), ch = chainOf(ev.rival, sn), n = 0;
    for (var k = 0; k < ch.length; k++) if (ch[k].id === ev.id) n = k + 1;
    return 'RIVAL MOVE · ' + rivName(ev.rival) + (sn > 1 ? ' · S' + sn : '') + (n ? ' · ' + n + '/' + ch.length : '');
  }
  /** Faellige Feud-Karte aus der gefilterten Liste l. Je Rivale in fester Reihenfolge: offene Kette -> naechste Karte bzw. Rematch (fruehestens nach 2 anderen Karten), sonst Start. Nicht spielbare (z. B. Exit-Sperre) Ketten werden uebergangen, genau eine spielbare Kette ist offen. */
  function feudDue(l, b) {
    var order = feudOrder(), k, i, ch, c, started, n = season(), sp;
    function inL(e) { return l.indexOf(e) >= 0; }
    for (k = 0; k < order.length; k++) {
      if ((b.feud[order[k]] || 0) >= n) continue;
      ch = chainOf(order[k], n); if (!ch.length) continue;
      if (n >= 2) { // Saison >= 2: Fortschritt steht in sstep, Rematch wie in Saison 1
        sp = b.sstep[order[k]] || 0;
        if (sp < ch.length) { c = ch[sp]; if (inL(c)) return c; continue; }
        c = ch[ch.length - 1];
        if (!c.trophy || !inL(c)) continue;
        return b.last.slice(-REMATCH_GAP).indexOf(c.id) < 0 ? c : null;
      }
      started = false;
      for (i = 0; i < ch.length; i++) if (b.seen[ch[i].id] > 0) started = true;
      if (!started) { if (inL(ch[0])) return ch[0]; continue; }
      for (i = 0; i < ch.length; i++) {
        c = ch[i];
        if (b.seen[c.id] > 0) continue;
        if (inL(c)) return c;
        break;
      }
      if (i < ch.length) continue; // naechste Karte gesperrt: Kette ruht
      c = ch[ch.length - 1]; // alles gesehen, Showdown nicht gewonnen
      if (!c.trophy || !inL(c)) continue;
      return b.last.slice(-REMATCH_GAP).indexOf(c.id) < 0 ? c : null; // Rematch erst nach 2 anderen Karten
    }
    return null;
  }

  function rivColor(id) {
    var l = D().rivals || [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id && typeof l[i].color === 'string' && /^#[0-9a-f]{3,8}$/i.test(l[i].color)) return l[i].color;
    return ''; // CSS: --red
  }

  /* ---------- Effekte: normieren (Werte aus der Spezifikationstabelle erzwingen) ---------- */
  function normOne(e, c) {
    if (!e || typeof e.type !== 'string') return null;
    var o = { type: e.type }, m;
    switch (e.type) {
      case 'cash':
        o.secs = c.timeout ? clamp(e.secs, 0, 10, 0) : clamp(e.secs, 15, 90, 15); return o;
      case 'cost':
        if (!c.plus) return null; // Kosten nur zusammen mit einem Plus-Effekt
        o.secs = clamp(e.secs, 10, 60, 10); return o;
      case 'profit':
        m = Number(e.mult); if (!isFinite(m)) return null;
        if (m < 1) { if (!c.lose) return null; o.mult = clamp(m, 0.8, 0.95, 0.9); o.dur = clamp(e.dur, 30, 180, 60); }
        else { o.mult = clamp(m, 1.25, 2, 1.5); o.dur = clamp(e.dur, 30, Math.min(180, 90 / (o.mult - 1)), 60); }
        return o;
      case 'speed':
        m = clamp(e.mult, 1.25, 2, 1.5); o.mult = m; o.dur = clamp(e.dur, 20, Math.min(120, 60 / (m - 1)), 30); return o;
      case 'fp':
        o.secs = clamp(e.secs, 120, 900, 120); return o;
      case 'rival':
        o.target = e.target === 'random' ? 'random' : (isRivalId(e.target) ? e.target : 'top'); o.pts = clamp(e.pts, -150, 100, 0); return o;
      case 'stock':
        o.target = typeof e.target === 'string' && e.target ? e.target : 'random';
        o.mult = o.target === 'OWN' ? clamp(e.mult, 0.85, 1.15, 1) : clamp(e.mult, 0.7, 1.4, 1); return o;
      case 'chance':
        if (c.inChance) return null;
        o.p = clamp(e.p, 0.3, 0.7, 0.5);
        o.win = normList(e.win, { plus: true, inChance: true }); o.lose = normList(e.lose, { plus: true, inChance: true, lose: true });
        return o;
    }
    return null;
  }
  function normList(list, c) {
    var out = [];
    if (!Array.isArray(list)) return out;
    c = c || {};
    var plus = c.plus != null ? c.plus : list.some(function (x) { return x && x.type !== 'cost'; });
    for (var q = 0; q < list.length && out.length < 3; q++) {
      var o = normOne(list[q], { plus: plus, timeout: c.timeout, lose: c.lose, inChance: c.inChance });
      if (o) out.push(o);
    }
    return out;
  }

  /* ---------- Effekte: Vorschau und Wirkung aus EINER Funktion ---------- */
  function incNow() {
    var E = KI.eco, g = E.gross(), s = st();
    if (!(g > 0)) {
      g = 0;
      KI.DATA.ais.forEach(function (d) { var a = s.ais[d.id]; if (a && a.n > 0 && E.unlocked(d.id)) g += E.profit(d.id) / E.cycleTime(d.id); });
    }
    return g;
  }
  function topRival() {
    var rows = KI.league && KI.league.rows ? KI.league.rows() : [];
    for (var k = 0; k < rows.length; k++) if (!rows[k].me) return rows[k].id;
    return null;
  }
  function randRival() {
    var l = KI.league && KI.league.rivals ? KI.league.rivals() : [];
    return l.length ? l[Math.floor(Math.random() * l.length)].id : null;
  }
  function randStock() {
    var l = D().stocks || [];
    return l.length ? l[Math.floor(Math.random() * l.length)].id : null;
  }
  function stockName(id) { var m = KI.market && KI.market.get ? KI.market.get(id) : null; return m && m.name ? m.name : id; }
  function mkBuff(kind, o, label) {
    var ev = { id: 'bd_' + kind + '_' + (++cnt), text: 'Board: ' + label + ' ×' + num2(o.mult), kind: kind, value: o.mult, duration: o.dur };
    KI.eco.active.push({ ev: ev, rem: o.dur });
  }
  /** doIt=false: Vorschau (erwartet), doIt=true: ausfuehren und tatsaechliche Zahlen liefern. out.win = Ergebnis eines Zufallswurfs. */
  function eff(o, doIt, out) {
    var s = st(), E = KI.eco, t, inc, x;
    switch (o.type) {
      case 'cash':
        x = incNow() * o.secs; if (doIt) E.earn(x);
        return '+' + fmt(x) + (doIt ? '' : ' instantly');
      case 'cost':
        x = Math.min(s.money, incNow() * o.secs); if (doIt) s.money = Math.max(0, s.money - x);
        return '−' + fmt(x) + (doIt ? '' : ' cost');
      case 'profit':
        if (doIt) mkBuff('profit', o, 'Revenue');
        return 'Revenue ×' + num2(o.mult) + ' · ' + Math.round(o.dur) + ' s';
      case 'speed':
        if (doIt) mkBuff('speed', o, 'Speed');
        return 'Speed ×' + num2(o.mult) + ' · ' + Math.round(o.dur) + ' s';
      case 'fp':
        if (s.level < 1) return '';
        x = o.secs * 0.0025 * Math.pow(Math.max(0, incNow()), 0.15) * E.fx().fpMult;
        if (doIt) s.fp += x;
        return '+' + fmt(x, 1) + ' RP';
      case 'rival':
        t = o.target === 'top' ? 'Frontrunner' : (o.target === 'random' ? 'Rival' : rivName(o.target));
        if (doIt) {
          var id = o.target === 'top' ? topRival() : (o.target === 'random' ? randRival() : o.target);
          if (!id) return '';
          if (!s.league) s.league = KI.S.freshLeague();
          s.league.jumps[id] = (s.league.jumps[id] || 0) + o.pts;
          if (KI.league && KI.league.compute) KI.league.compute();
        }
        return t + (o.pts < 0 ? ' −' + Math.round(-o.pts) : ' +' + Math.round(o.pts)) + ' pts';
      case 'stock':
        if (o.target === 'OWN') {
          if (!(s.ipo && s.ipo.done)) return '';
          if (doIt && KI.market && KI.market.boostOwn) KI.market.boostOwn(o.mult);
          return 'Own stock ×' + num2(o.mult);
        }
        if (doIt) {
          var sid = o.target === 'random' ? randStock() : o.target;
          if (!sid || !KI.market || !KI.market.applyEvent) return '';
          KI.market.applyEvent(sid, o.mult);
          return stockName(sid) + ' ×' + num2(o.mult);
        }
        return (o.target === 'random' ? 'Random stock' : 'Stock') + ' ×' + num2(o.mult);
      case 'chance':
        if (!doIt) return Math.round(o.p * 100) + '%: ' + (list(o.win, false) || 'nothing') + ' / else ' + (list(o.lose, false) || 'nothing');
        var win = Math.random() < o.p;
        if (out) out.win = win;
        return list(win ? o.win : o.lose, true, out);
    }
    return '';
  }
  function list(effs, doIt, out) {
    var r = [];
    for (var k = 0; k < effs.length; k++) { var t = eff(effs[k], doIt, out); if (t) r.push(t); }
    return r.join(doIt ? ' · ' : ' + ');
  }
  B.preview = function (effs) { return list(effs, false); };

  /* ---------- Auswahl und Start ---------- */
  function leagueOpen() { return !KI.tutorial || !KI.tutorial.tabUnlocked || KI.tutorial.tabUnlocked('league'); }
  /** Reihenfolge (v0.18): (1) faellige Feud-Karte (nur nach einer Nicht-Rivalen-Karte), (2) ungesehene Nicht-Rivalen-Karten, (3) bisherige Regel (Gewicht 1/(1+gesehen)). */
  /** Rivalen-Karte spielbar? Saison 1: after-Kette, noch kein Sieg. Saison >= 2: passende Kartenserie, feud < Saison, Schritt = sstep + 1 (oder Rematch des Showdowns). */
  function rivalOk(e, b, lg) {
    if (!lg) return false;
    var n = season(), es = effSeason(n), v = b.feud[e.rival] || 0, ch, pos, sp;
    if (es < 1 || cardSeason(e) !== es || v >= n) return false;
    if (es === 1) return !e.after || b.seen[e.after] > 0;
    ch = chainOf(e.rival, n); pos = ch.indexOf(e) + 1; sp = b.sstep[e.rival] || 0;
    return pos > 0 && (pos === sp + 1 || (sp >= ch.length && pos === ch.length));
  }
  function pick() {
    var s = st(), b = bs(), lvl = s.level, ex = s.prestigeCount || 0, sg = s.singularities || 0, lg = leagueOpen(), cx = s.ctx && s.ctx.k > 0 ? s.ctx.k : 0;
    var l = events().filter(function (e) {
      return (Number(e.minLevel) || 0) <= lvl && lvl <= (Number(e.maxLevel) || 99) && (Number(e.minExits) || 0) <= ex && (Number(e.minSg) || 0) <= sg && (Number(e.minCtx) || 0) <= cx &&
        (e.rival ? rivalOk(e, b, lg) : (!e.after || b.seen[e.after] > 0));
    });
    var lastEv = b.last.length ? evById(b.last[b.last.length - 1]) : null, k, c;
    if (!(lastEv && lastEv.rival)) { c = feudDue(l, b); if (c) return c; }
    var nf = l.filter(function (e) { return !e.rival; });
    if (nf.length) l = nf;
    var un = l.filter(function (e) { return !(b.seen[e.id] > 0); });
    if (un.length) return un[Math.floor(Math.random() * un.length)];
    var fresh = l.filter(function (e) { return b.last.indexOf(e.id) < 0; });
    if (fresh.length) l = fresh;
    if (!l.length) return null;
    var w = l.map(function (e) { return 1 / (1 + (b.seen[e.id] || 0)); }), sum = 0;
    for (k = 0; k < w.length; k++) sum += w[k];
    var r = Math.random() * sum;
    for (k = 0; k < l.length; k++) { r -= w[k]; if (r <= 0) return l[k]; }
    return l[l.length - 1];
  }
  B.pick = pick;
  function modalOpen() { var r = document.getElementById('modal-root'); return !!(r && r.firstChild); }
  function blocked() {
    return modalOpen() || !!(KI.halluc && KI.halluc.pending && KI.halluc.pending()) || !!(KI.tutorial && KI.tutorial.active && KI.tutorial.active());
  }
  function introDone() { var t = st().tutorial; return !t || t.off || t.step >= KI.S.TUT_STEPS; }
  function celebrating() { var c = document.getElementById('celebrate'); return !!(c && c.classList && c.classList.contains('show')); }
  function canStart() { var s = st(); return introDone() && !blocked() && !(KI.chron && KI.chron.busy && KI.chron.busy()) && !celebrating() && (s.runTime || 0) >= 60 && s.level >= 1; }
  B.canStart = canStart;

  /** Showdown ab Saison 3: Gewinnchance -0,05 je Saison (>= 0,4), Kosten x(1 + 0,25 je Saison); normList klemmt danach in die v0.9-Bereiche. */
  function harden(effs, d) {
    if (!Array.isArray(effs)) return effs;
    return effs.map(function (e) {
      if (!e || typeof e !== 'object') return e;
      if (e.type === 'chance') return { type: 'chance', p: Math.max(0.4, Number(e.p) - 0.05 * d), win: e.win, lose: e.lose };
      if (e.type === 'cost') return { type: 'cost', secs: Number(e.secs) * (1 + 0.25 * d) };
      return e;
    });
  }
  B.start = function (id) {
    var s = st(), b = bs(), ev = null;
    if (cur) return false;
    if (id) events().forEach(function (e) { if (e.id === id) ev = e; }); else ev = pick();
    if (!ev) { b.t = nextGap(); return false; }
    var sn = season(), dsn = ev.rival ? sn - cardSeason(ev) : 0, text = null, pos = 0;
    if (ev.rival && cardSeason(ev) >= 2) { pos = chainOf(ev.rival, sn).indexOf(ev) + 1; if (pos > 0) b.sstep[ev.rival] = Math.max(b.sstep[ev.rival] || 0, pos); }
    if (dsn > 0 && pos === 1) { // Saison >= 3, Schritt 1: neuer Taunt
      var tl = D().seasonTaunts && D().seasonTaunts[ev.rival];
      if (Array.isArray(tl) && typeof tl[dsn - 1] === 'string' && tl[dsn - 1]) text = tl[dsn - 1].slice(0, 160);
    }
    var opts = ev.options.slice(0, 3).map(function (o) {
      return { label: String(o.label), effs: normList(dsn > 0 && ev.trophy ? harden(o.effects, dsn) : o.effects), resultText: String(o.resultText || ''), failText: String(o.failText || '') };
    });
    var to = ev.timeout && typeof ev.timeout === 'object' ? ev.timeout : {};
    cur = { ev: ev, text: text, opts: opts, tout: { effs: normList(to.effects, { timeout: true }), resultText: String(to.resultText || '') }, rem: OPEN_SECS, min: false, res: null };
    b.last.push(ev.id); while (b.last.length > KEEP_LAST) b.last.shift();
    b.seen[ev.id] = (b.seen[ev.id] || 0) + 1;
    b.t = nextGap();
    if (KI.layout ? KI.layout.stacked() : window.innerWidth < 800) { cur.min = true; wig = 2; } // Handy: startet als Chip
    if (KI.audio && KI.audio.board) KI.audio.board();
    fill(); pacc = 0; show();
    return true;
  };

  /* ---------- Auflösen ---------- */
  function finish(head, nums, win, optIdx) {
    var s = st(), b = bs();
    b.n = (b.n || 0) + 1;
    var ev = cur.ev;
    var ws = ev.rival ? (cardSeason(ev) >= 2 ? season() : 1) : 0;
    if (ev.trophy && ev.rival && isRivalId(ev.rival) && optIdx !== 'timeout' && win !== false && (b.feud[ev.rival] || 0) < ws) { // Showdown gewonnen
      b.feud[ev.rival] = ws;
      KI.emit('feudwon', { rival: ev.rival, id: ev.id, season: ws });
      if (KI.ui && KI.ui.toast) KI.ui.toast('🏆 ' + (ws > 1 ? 'Season ' + ws + ': ' : '') + 'You outplayed ' + rivName(ev.rival) + '!', 'gold');
      if (KI.audio && KI.audio.milestone) KI.audio.milestone();
    }
    if (head && KI.ui && KI.ui.pushNews) KI.ui.pushNews(head);
    KI.emit('board', { id: cur.ev.id, opt: optIdx, win: win });
    if (cur.min || vis === false) { // niemand schaut hin: Toast statt Ergebniszeile
      if (KI.ui && KI.ui.toast) KI.ui.toast('Board: ' + (head || nums), 'gold');
      cur = null; show(); return;
    }
    cur.res = { head: head, nums: nums, rem: RESULT_SECS };
    cur.min = false;
    fill(); show();
  }
  B.choose = function (k) {
    if (!cur || cur.res) return false;
    var o = cur.opts[k]; if (!o) return false;
    var out = { win: null }, nums = list(o.effs, true, out);
    var head = out.win === false && o.failText ? o.failText : o.resultText;
    var a = KI.audio;
    if (a) { if (out.win === true && a.milestone) a.milestone(); else if (out.win === false && a.error) a.error(); else if (a.upgrade) a.upgrade(); }
    finish(head, nums, out.win, k);
    return true;
  };
  function timeout() {
    var t = cur.tout, nums = list(t.effs, true, null);
    finish(t.resultText, nums, null, 'timeout');
  }
  function close() { cur = null; show(); }

  /** Saisonwechsel: alle 5 Rivalen haben die aktuelle Saison gewonnen, Context Window offen, Singularitaeten >= Saison - 1, Daten fuer die naechste Saison vorhanden. */
  var seT = 0;
  B.seasonCheck = function () {
    var s = st(), b = bs(), n = season(), k, ok = true, any = false;
    if (cur || n >= 99 || !(s.ctx && s.ctx.open) || (s.singularities || 0) < n - 1 || dataSeasons() < 2) return false;
    for (k = 0; k < FEUD_ORDER.length; k++) { if (!isRivalId(FEUD_ORDER[k])) continue; any = true; if ((b.feud[FEUD_ORDER[k]] || 0) < n) ok = false; }
    if (!any || !ok) return false;
    b.season = n + 1; b.sstep = {};
    var intro = D().seasonIntro, txt = Array.isArray(intro) && intro.length ? intro[(n - 1) % intro.length] : '';
    txt = typeof txt === 'string' && txt ? txt : 'Season {n}: the rivals are back.';
    if (KI.ui && KI.ui.toast) KI.ui.toast('⚔ SEASON ' + (n + 1) + ' · The rivals are back', 'gold');
    if (KI.ui && KI.ui.pushNews) KI.ui.pushNews(txt.replace(/\{n\}/g, n + 1));
    if (KI.audio && KI.audio.milestone) KI.audio.milestone();
    KI.emit('season', { n: n + 1 });
    return true;
  };

  /* ---------- Frame ---------- */
  B.frame = function (dt) {
    var s = st();
    if (!s || !(dt > 0)) return;
    var b = bs();
    if (!cur) {
      seT -= dt; if (seT <= 0) { seT = 2; B.seasonCheck(); }
      if (s.level < 1) return;
      b.t -= dt;                       // Online-Sekunden (rAF pausiert im Hintergrund von selbst)
      if (b.t > 0) return;
      chk -= dt; if (chk > 0) return;
      chk = RECHECK;
      if (canStart()) B.start();
      return;
    }
    var bl = blocked();
    if (bl !== (vis === false)) show();
    if (bl) return;                    // Zeit steht, Karte ist ausgeblendet
    if (ign > 0) ign -= dt;
    if (!cur.res && !cur.min && ign <= 0 && card && card._vis && hitsFocus()) { cur.min = true; show(); } // Ueberhitzung/Besucher in der Szene unter der Karte: Karte wird zum Chip
    if (wig > 0) wig -= dt;
    if (cur.res) { cur.res.rem -= dt; if (cur.res.rem <= 0) close(); return; }
    cur.rem -= dt;
    if (cur.rem <= 0) { timeout(); return; }
    if (cur.min) return;
    pacc += dt;
    if (pacc >= 1) { pacc = 0; updPrev(); }
    var w = Math.round(cur.rem / OPEN_SECS * 200) / 2;
    if (ui && ui.bar._w !== w) { ui.bar._w = w; ui.fill.style.width = w + '%'; }
    setT(ui.time, mmss(cur.rem));
  };
  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60); }

  /* ---------- Chip (aus ui.js: updateTop) ---------- */
  /** In der ZENTRALE wuerde die Karte Bericht/Chat verdecken: dort nur als Chip zeigen. */
  function inHq() { return !!(document.body && document.body.classList && document.body.classList.contains('view-hq')); }
  B.chip = function () {
    if (!cur || cur.res || !(cur.min || inHq())) return null;
    return { t: 'BOARD ' + mmss(cur.rem), wig: wig > 0 };
  };
  /** Schneidet das dringende Szenen-Ziel (#scene-focus bei Ueberhitzung/Besucher) die offene Karte? */
  function hitsFocus() {
    var o = KI.office, f = document.getElementById('scene-focus');
    if (!o || !o.focusKey || !f || f.style.display === 'none' || !card || !card.getBoundingClientRect) return false;
    var k = o.focusKey();
    if (k.charAt(0) === 'i' || !k) return false; // nur Ueberhitzung / Besucher
    var a = f.getBoundingClientRect(), c = card.getBoundingClientRect();
    return a.width > 0 && c.width > 0 && a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
  }
  B.expand = function () {
    if (!cur || cur.res) return;
    ign = 20; // nach dem Aufklappen 20 s nicht sofort wieder einklappen
    if (inHq() && KI.ui && KI.ui.setView) KI.ui.setView('office'); // Chip in der ZENTRALE fuehrt zurueck ins Buero
    cur.min = false; fill(); show();
  };
  /** Karte einklappen (Esc); nur bei offenen Fragen. */
  B.minimize = function () { if (!cur || cur.res || cur.min) return false; cur.min = true; show(); return true; };
  B.active = function () { return !!cur; };
  /** Karte gerade sichtbar (Fragen oder Ergebnis)? */
  B.shown = function () { return !!(card && card.style.display !== 'none' && cur); };
  B.state = function () { return cur; };

  /* ---------- Karte ---------- */
  function build() {
    var app = document.getElementById('app') || document.body;
    card = h('div', 'box');
    card.id = 'board-card'; card.style.display = 'none';
    var hd = h('div', 'bd-head');
    hd.appendChild(h('span', 'bd-h', 'BOARD MEETING'));
    ui = { time: h('span', 'bd-time', ''), min: h('button', 'bd-min', '–') };
    ui.min.type = 'button'; ui.min.title = 'Minimize (keeps running)';
    ui.min.addEventListener('click', function () { if (cur && !cur.res) { cur.min = true; show(); } });
    hd.appendChild(ui.time); hd.appendChild(ui.min);
    ui.bar = h('div', 'bd-bar'); ui.fill = h('div', 'bd-fill'); ui.bar.appendChild(ui.fill);
    ui.rival = h('div', 'bd-rival', '');
    ui.title = h('div', 'bd-title', ''); ui.text = h('div', 'bd-text', '');
    ui.opts = h('div', 'bd-opts');
    ui.res = h('div', 'bd-res'); ui.resHead = h('div', 'bd-rh', ''); ui.resNums = h('div', 'bd-rn', '');
    ui.res.appendChild(ui.resHead); ui.res.appendChild(ui.resNums);
    [hd, ui.bar, ui.rival, ui.title, ui.text, ui.opts, ui.res].forEach(function (e) { card.appendChild(e); });
    app.appendChild(card);
  }
  /** Inhalt passend zu cur (Fragen oder Ergebnis) neu aufbauen. */
  function fill() {
    if (!card || !cur) return;
    var r = cur.res;
    ui.rival.style.display = ui.title.style.display = ui.text.style.display = ui.opts.style.display = ui.bar.style.display = ui.min.style.display = r ? 'none' : '';
    ui.res.style.display = r ? '' : 'none';
    if (r) {
      setT(ui.resHead, r.head || 'The board adjourns.'); setT(ui.resNums, r.nums ? 'Result: ' + r.nums : '');
      setT(ui.time, '');
      return;
    }
    var rl = rivalLine(cur.ev);
    ui.rival.style.display = rl ? '' : 'none';
    if (rl) { setT(ui.rival, rl); ui.rival.title = rl; ui.rival.style.color = rivColor(cur.ev.rival); }
    setT(ui.title, cur.ev.title || 'Meeting'); setT(ui.text, (cur.text != null ? cur.text : cur.ev.text) || '');
    clear(ui.opts);
    cur.btns = cur.opts.map(function (o, k) {
      var b = h('button', 'btn bd-opt'); b.type = 'button';
      var lb = h('span', 'bd-lbl', o.label), pv = h('span', 'bd-prev', '');
      b.appendChild(lb); b.appendChild(pv);
      b.addEventListener('click', function () { B.choose(k); });
      ui.opts.appendChild(b);
      return pv;
    });
    ui.bar._w = -1; updPrev();
  }
  function updPrev() {
    if (!cur || !cur.btns) return;
    cur.opts.forEach(function (o, k) { setT(cur.btns[k], list(o.effs, false) || '–'); });
  }
  /** Sichtbarkeit: Karte nur offen und unblockiert und nicht minimiert (oder Ergebnis). */
  function show() {
    if (!card) return;
    var bl = !!cur && blocked();
    var v = !!cur && !bl && ((!cur.min && !inHq()) || !!cur.res);
    vis = cur ? !bl : null;
    if (card._vis !== v) { card._vis = v; card.style.display = v ? '' : 'none'; }
  }

  /* ---------- Init ---------- */
  B.init = function () {
    if (!card) build();
    KI.on('statereplaced', function () { cur = null; chk = 0; wig = 0; show(); });
    var bump = function () { var b = bs(); b.t = Math.max(b.t, 120); };
    KI.on('prestige', bump);
    KI.on('singularity', bump);
    KI.on('levelup', function () { chk = 0; });
  };
})();
