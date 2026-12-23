/* Token Tycoon - ctx.js: Context Window (v0.19)
 * Dauerziel ab der ersten Dyson-Stufe (Level 7): 12 Stufen 8K ... ∞. Jede Stufe braucht FUELLUNG (Minuten auf Level 7) UND einen PROMPT
 * (kleine Aufgabe, Zaehler seit Stufenbeginn ueber E.metric). Wirkung: +1 % Exit-Investoren je Stufe (economy.js recalc), Reward 600 s Einkommen.
 * Daten: KI.DATA.ctxStages (data-v9.js, nur Texte, darf fehlen). Werte stehen als DEF hier (wie chron.js).
 * Zustand: KI.state.ctx = { open, k, fill (Sekunden), base{typ: Zaehler bei Stufenbeginn} }. Anzeige: ZENTRALE-Box #hq-ctx, HUD-Chip #ctx-chip, Panel im Buero (pixel.js). */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var C = KI.ctx = {};
  var N = 12, LEVEL = 7, OFFLINE_CAP = 4 * 3600, OFFLINE_RATE = 0.5, REWARD_SECS = 600;
  var NAMES = ['8K', '16K', '32K', '64K', '128K', '256K', '512K', '1M', '2M', '4M', '10M', '∞'];
  /* Fuellung (Minuten auf Level 7) und Prompt je Stufe; d = Delta seit Stufenbeginn ("+n"), sonst absoluter Zaehler. */
  var DEF = [
    { min: 40, t: 'visitors', v: 10, d: 1 }, { min: 50, t: 'feuds', v: 1, d: 1 }, { min: 70, t: 'prestige', v: 2, d: 1 }, { min: 90, t: 'singularity', v: 1, d: 0 },
    { min: 110, t: 'promotions', v: 3, d: 1 }, { min: 130, t: 'research', v: 20, d: 0 }, { min: 140, t: 'halluc_fixed', v: 15, d: 1 }, { min: 150, t: 'feuds', v: 3, d: 1 },
    { min: 150, t: 'visitors', v: 25, d: 1 }, { min: 150, t: 'feuds', v: 2, d: 1 }, { min: 150, t: 'stars', v: 3, d: 0 }, { min: 150, t: 'feuds', v: 3, d: 1 }
  ];
  var TYPES = ['visitors', 'feuds', 'prestige', 'singularity', 'promotions', 'research', 'halluc_fixed', 'stars'];
  C.DEF = DEF; C.count = N; C.TYPES = TYPES; C.NAMES = NAMES;

  function st() { return KI.state; }
  function E() { return KI.eco; }
  function D() { return KI.DATA || {}; }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function pl(n, a, b) { return n === 1 ? a : b; }
  function cs() {
    var s = st();
    if (!s.ctx || typeof s.ctx !== 'object') s.ctx = KI.S.freshCtx();
    if (!s.ctx.base || typeof s.ctx.base !== 'object') s.ctx.base = {};
    return s.ctx;
  }
  function need(k) { return DEF[Math.max(0, Math.min(N - 1, k))].min * 60; }
  C.need = need;

  /* ---------- Speichern: normieren ---------- */
  /** Rohwert -> gueltiger Zustand. open fehlt -> level >= 7 oder Singularitaet; base nur bekannte Typen (endlich, >= 0); beim Laden schliesst keine Stufe. */
  C.normalize = function (raw, s) {
    var o = KI.S.freshCtx();
    s = s || {};
    var r = raw && typeof raw === 'object' ? raw : null;
    o.open = r && r.open != null ? !!r.open : ((s.level || 0) >= LEVEL || (s.singularities || 0) >= 1);
    o.k = r ? Math.max(0, Math.min(N, Math.floor(num(r.k, 0)))) : 0;
    if (o.k > 0) o.open = true;
    o.fill = r ? Math.max(0, Math.min(o.k >= N ? 0 : need(o.k), num(r.fill, 0))) : 0;
    if (r && r.base && typeof r.base === 'object') TYPES.forEach(function (t) { var v = Number(r.base[t]); if (r.base[t] != null && isFinite(v) && v >= 0) o.base[t] = v; });
    return o;
  };

  /* ---------- Prompt ---------- */
  function metric(t) { return E().metric(t); }
  function snap() { var c = cs(); c.base = {}; TYPES.forEach(function (t) { c.base[t] = metric(t); }); }
  /** Prompt der naechsten Stufe: { type, need, cur, ok, d, text } (fuer k >= 12: null). */
  function promptText(p) {
    var n = p.v;
    switch (p.t) {
      case 'visitors': return 'Click ' + n + ' ' + pl(n, 'visitor', 'visitors');
      case 'feuds': return 'Win ' + n + ' rival ' + pl(n, 'showdown', 'showdowns');
      case 'prestige': return 'Exit ' + n + ' more ' + pl(n, 'time', 'times');
      case 'singularity': return 'Trigger a singularity';
      case 'promotions': return 'Earn ' + n + ' ' + pl(n, 'promotion', 'promotions');
      case 'research': return 'Own ' + n + ' research nodes';
      case 'halluc_fixed': return 'Correct ' + n + ' ' + pl(n, 'hallucination', 'hallucinations');
      case 'stars': return 'Earn ' + n + ' legend stars';
    }
    return p.t;
  }
  var pr = { type: '', need: 0, cur: 0, ok: false, d: 0, text: '', pct: 0 };
  C.prompt = function () {
    var c = cs();
    if (c.k >= N) return null;
    var p = DEF[c.k], m = metric(p.t), cur;
    if (p.d) { if (c.base[p.t] == null || !isFinite(c.base[p.t])) c.base[p.t] = m; cur = Math.max(0, m - c.base[p.t]); } else cur = m;
    pr.type = p.t; pr.need = p.v; pr.cur = Math.min(cur, p.v); pr.ok = cur >= p.v; pr.d = p.d; pr.text = promptText(p);
    pr.pct = Math.max(0, Math.min(1, cur / p.v));
    return pr;
  };

  /* ---------- Namen/Texte ---------- */
  function stageData(i) { var l = D().ctxStages; return Array.isArray(l) && l[i] && typeof l[i] === 'object' ? l[i] : {}; }
  C.stageName = function (i) { i = Math.max(0, Math.min(N - 1, i)); return NAMES[i]; };
  C.stageTitle = function (i) { var t = stageData(i).title; return typeof t === 'string' && t ? t.slice(0, 40) : 'Window ' + NAMES[Math.max(0, Math.min(N - 1, i))]; };
  C.doneText = function (i) { var t = stageData(i).doneText; return typeof t === 'string' && t ? t.slice(0, 120) : 'The context window grows to ' + NAMES[Math.max(0, Math.min(N - 1, i))] + '.'; };
  /** Name des aktuellen Fensters ('–' solange keine Stufe fertig). */
  C.curName = function () { var k = cs().k; return k > 0 ? NAMES[k - 1] : '–'; };

  /* ---------- Anzeige-Daten ---------- */
  C.isOpen = function () { var s = st(); return !!(s && s.ctx && s.ctx.open); };
  C.k = function () { var s = st(); return s && s.ctx ? s.ctx.k : 0; };
  /** Fuellstand der naechsten Stufe 0..1. */
  C.fillPct = function () { var c = cs(); return c.k >= N ? 1 : Math.max(0, Math.min(1, c.fill / need(c.k))); };
  /** Bonus auf Exit-Investoren in Prozent. */
  C.bonusPct = function () { return cs().k; };
  var panelInfo = { open: false, k: 0, pct: 0 };
  /** Gecachtes Objekt fuer die Szene (jeden Frame gelesen, keine Allokation). */
  C.panel = function () {
    var s = st(), c = s && s.ctx;
    if (!c) { panelInfo.open = false; return panelInfo; }
    panelInfo.open = !!c.open; panelInfo.k = c.k; panelInfo.pct = c.k >= N ? 1 : c.fill / need(c.k);
    return panelInfo;
  };
  C.panelW = function (k) { return 12 + 7 * Math.max(0, Math.min(N, k)); };
  var hv = { sig: '', txt: '' };
  /** "Context Window 128K · 256K: 62 % · Prompt 1/3" */
  C.hoverText = function () {
    var c = cs(), pct = Math.floor(C.fillPct() * 100), p = C.prompt(), sig = c.k + '|' + pct + '|' + (p ? p.cur + '/' + p.need : '');
    if (sig !== hv.sig) {
      hv.sig = sig;
      hv.txt = c.k >= N ? 'Context Window ∞ · fully open' : 'Context Window ' + C.curName() + ' · ' + NAMES[c.k] + ': ' + pct + ' % · Prompt ' + p.cur + '/' + p.need;
    }
    return hv.txt;
  };
  /** { short, text, pct } fuer den HUD-Chip. */
  C.line = function () {
    var c = cs(), p = C.prompt(), pct = Math.floor(C.fillPct() * 100);
    if (c.k >= N) return { short: '🪟 ∞ · max', text: 'Context Window ∞: fully open (+12 % exit investors)', pct: 100 };
    var full = c.fill >= need(c.k), tail = full && p && !p.ok ? 'prompt ' + p.cur + '/' + p.need : pct + ' %';
    return { short: '🪟 ' + C.curName() + ' · ' + tail, text: 'Context Window ' + C.curName() + ' → ' + NAMES[c.k] + ': fill ' + pct + ' %' + (p ? ' · ' + p.text + ' ' + p.cur + '/' + p.need : '') + ' (click: HQ)', pct: pct };
  };
  C.briefLine = function () { var c = cs(); return c.open ? 'Context window: ' + C.curName() + (c.k < N ? ' · ' + Math.floor(C.fillPct() * 100) + ' % to ' + NAMES[c.k] : '') : ''; };

  /* ---------- Stufe abschliessen ---------- */
  function ui() { return KI.ui; }
  /** Banner-Warteschlange frei? (kein Stau nach Singularitaet: Stufe wartet auf Banner, Kapitel, SOLD, Welcome back, Abspann, Tutorial) */
  function ready() {
    var U = ui();
    if (KI.chron && KI.chron.free && !KI.chron.free()) return false;
    if (KI.chron && KI.chron.busy && KI.chron.busy()) return false;
    if (KI.deals && KI.deals.busy && KI.deals.busy()) return false;
    if (U && U.bannerBusy && U.bannerBusy()) return false;
    return true;
  }
  function complete() {
    var c = cs(), e = E(), U = ui(), x = REWARD_SECS * e.gross();
    c.k++; c.fill = 0; snap();
    e.invalidate();
    if (x > 0) e.earn(x);
    var i = c.k - 1, nm = NAMES[i], dt = C.doneText(i);
    if (U && U.banner) U.banner('CONTEXT WINDOW ' + nm, dt);
    if (KI.audio && KI.audio.milestone) KI.audio.milestone();
    if (KI.pixel && KI.pixel.flashGold) KI.pixel.flashGold();
    if (U && U.pushNews) U.pushNews(dt);
    KI.emit('ctxstage', { k: c.k, name: nm, reward: x });
  }

  var skip = true; // direkt nach Laden/Start schliesst keine Stufe
  /** Einmal pro Sekunde aus E.tick (dt = vergangene Sekunden). */
  C.check = function (dt) {
    var s = st(), c = s && s.ctx ? s.ctx : null;
    if (!s || !c) return;
    dt = dt > 0 && dt <= 60 ? dt : 1;
    if (!c.open) {
      if (s.level < LEVEL) return;
      c.open = true; snap();
      var U = ui();
      if (U && U.toast) U.toast('Context window opened · see HQ', 'gold');
      KI.emit('ctxopen', {});
    }
    if (c.k >= N) return;
    var p = C.prompt(); // legt fehlende Schnappschuesse an
    if (s.level >= LEVEL) c.fill = Math.min(need(c.k), c.fill + dt);
    if (skip) { skip = false; return; }
    if (c.fill >= need(c.k) && p && p.ok && ready()) complete();
  };
  /** Offline: +50 % der Zeit, wenn das Spiel auf Level 7 gespeichert wurde (max. 4 h); schliesst keine Stufe. */
  C.offline = function (sec) {
    var s = st(), c = s && s.ctx;
    if (!c || !c.open || c.k >= N || s.level < LEVEL || !(sec > 0)) return 0;
    var add = Math.min(sec, OFFLINE_CAP) * OFFLINE_RATE;
    c.fill = Math.min(need(c.k), c.fill + add);
    return add;
  };

  /* ---------- DOM: Box in der ZENTRALE ---------- */
  var hq = null, chip = null;
  function buildHq() {
    var box = document.getElementById('hq-ctx');
    if (!box) return;
    box.innerHTML = '';
    var head = h('div', 'cx-head'), tt = h('div', 'ov-title', 'CONTEXT WINDOW'), cnt = h('div', 'cx-count', '');
    head.appendChild(tt); head.appendChild(cnt);
    var name = h('div', 'cx-name', ''), dots = h('div', 'cx-dots'), ds = [], i;
    for (i = 0; i < N; i++) { var d = h('span', 'cx-dot'); dots.appendChild(d); ds.push({ el: d, on: null }); }
    function row(cls) { var r = h('div', 'cx-row ' + cls), tx = h('div', 'cx-tx', ''), bar = h('div', 'cx-bar'), fl = h('div', 'cx-fill'); bar.appendChild(fl); r.appendChild(tx); r.appendChild(bar); return { root: r, tx: tx, fill: fl, w: -1 }; }
    var f = row('cx-fillrow'), p = row('cx-prompt');
    var note = h('div', 'cx-note', ''), bonus = h('div', 'cx-bonus', '');
    [head, name, dots, f.root, p.root, bonus, note].forEach(function (e) { box.appendChild(e); });
    box.style.display = 'none';
    hq = { box: box, cnt: cnt, name: name, dots: ds, f: f, p: p, note: note, bonus: bonus, show: false };
  }
  function bar(r, pct) { pct = Math.round(pct); if (r.w !== pct) { r.w = pct; r.fill.style.width = pct + '%'; } }
  function updateHq() {
    if (!hq) return;
    var c = cs(), show = !!c.open;
    if (hq.show !== show) { hq.show = show; hq.box.style.display = show ? '' : 'none'; }
    if (!show) return;
    var i, p = C.prompt(), pct = Math.floor(C.fillPct() * 100);
    setT(hq.cnt, c.k + ' / ' + N);
    for (i = 0; i < N; i++) { var on = i < c.k, d = hq.dots[i]; if (d.on !== on) { d.on = on; d.el.classList.toggle('on', on); } }
    if (c.k >= N) {
      setT(hq.name, '∞ · ' + C.stageTitle(N - 1));
      setT(hq.f.tx, 'Window fully open'); bar(hq.f, 100);
      setT(hq.p.tx, 'No more prompts. The AI remembers everything now.'); bar(hq.p, 100);
    } else {
      setT(hq.name, 'NEXT · ' + NAMES[c.k] + ' · ' + C.stageTitle(c.k));
      var left = Math.max(0, Math.ceil((need(c.k) - c.fill) / 60));
      setT(hq.f.tx, 'Fill: ' + pct + ' %' + (c.fill >= need(c.k) ? ' · full' : ' · ' + left + ' min left'));
      bar(hq.f, pct);
      setT(hq.p.tx, 'Prompt: ' + p.text + ' · ' + p.cur + '/' + p.need);
      bar(hq.p, p.pct * 100);
    }
    setT(hq.bonus, '+1 % exit investors per stage · now +' + c.k + ' %');
    setT(hq.note, 'Fills only at the ' + E().levelName(LEVEL) + ' level. Challenge runs below it pause the fill.');
  }

  /* ---------- DOM: HUD-Chip ---------- */
  function buildChip() {
    var el = document.getElementById('ctx-chip');
    if (!el) return;
    el.style.display = 'none';
    el.addEventListener('click', function () { if (ui() && ui().setView) ui().setView('hq'); });
    chip = { el: el, show: false };
  }
  function updateChip() {
    if (!chip) return;
    var show = C.isOpen();
    if (chip.show !== show) { chip.show = show; chip.el.style.display = show ? '' : 'none'; }
    if (!show) return;
    var l = C.line();
    setT(chip.el, l.short);
    if (chip.title !== l.text) { chip.title = l.text; chip.el.title = l.text; }
  }

  C.update = function () {
    if (!st()) return;
    updateChip();
    var U = ui();
    if (U && U.view && U.view() === 'hq') updateHq();
  };

  C.init = function () {
    buildHq(); buildChip();
    cs();
    skip = true;
    C.update();
    KI.on('statereplaced', function () { skip = true; hv.sig = ''; if (hq) hq.show = null; C.update(); });
  };
})();
