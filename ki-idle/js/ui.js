/* Token Tycoon - ui.js: Oberfläche (Tabs, Karten, Börse, Modale) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var D = KI.DATA, E = KI.eco, M = KI.market, P = KI.pixel, fmt = KI.fmt;
  var U = KI.ui = {};

  // 10 Tabs in 2 Reihen (5 Spalten, schrittweise freigeschaltet); 'options' ist der Zahnrad-Knopf #btn-opt. Schmal nur Icons
  var TABS = [
    { id: 'ais', label: 'AIs', icon: '🤖', title: 'AIs' }, { id: 'upgrades', label: 'Upg', icon: '⬆', title: 'Upgrades' },
    { id: 'ceos', label: 'CEOs', icon: '👔', title: 'CEOs' }, { id: 'company', label: 'Firm', icon: '🏢', title: 'Expand company' },
    { id: 'market', label: 'Stocks', icon: '📈', title: 'Stock market' }, { id: 'research', label: 'Lab', icon: '🔬', title: 'Lab (research)' },
    { id: 'league', label: 'League', icon: '🏆', title: 'Benchmark League' }, { id: 'challenges', label: 'Chall.', icon: '⚔', title: 'Challenges' },
    { id: 'office', label: 'Office', icon: '🪑', title: 'Office decor' },
    { id: 'exit', label: 'Exit', icon: '💰', title: 'Exit (sell the company)' }, { id: 'options', label: 'Opt', icon: '⚙', title: 'Options' }
  ];
  var tabBadge = {};
  var cur = 'ais';
  var tabBtns = {}, panels = {}, built = {}, stale = {};
  var top = {};
  var aiMore = null, aiCards = {}, ceoCards = {}, lvRows = [], upSig = '', upList = null, upCount = null;
  var mk = {}, selStock = 'OWN', mkSig = '';
  var newsTimer = 0;
  var ovCards = {}, ovSig = '', ov = {}, hud = {};

  function $(id) { return document.getElementById(id); }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function st() { return KI.state; }
  /** Text nur schreiben, wenn geändert. */
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function setCls(el, cls, on) { var k = '_c_' + cls; on = !!on; if (el[k] !== on) { el[k] = on; el.classList.toggle(cls, on); } }
  function setDis(el, dis) { dis = !!dis; if (el._d !== dis) { el._d = dis; el.disabled = dis; el.classList.toggle('off', dis); } }
  function btn(txt, cls, fn) {
    var b = h('button', 'btn ' + (cls || ''), txt);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function fx(ok) { if (!ok && KI.audio) KI.audio.error(); }
  /** Fuellstand (--p, 0-1) fuer unbezahlbare Knoepfe: zeigt, wie nah man dran ist. poor = Knopf ist nur wegen fehlendem Geld gesperrt. */
  function setP(b, money, cost, poor) {
    var p = poor && cost > 0 ? Math.max(0, Math.min(1, money / cost)) : 1, q = Math.round(p * 50) / 50;
    if (b._p !== q) { b._p = q; b.style.setProperty('--p', q); }
  }

  /* ---------- v0.7: Geldzaehler, Kauf-Feedback, Stufen-Feier ---------- */
  var mf = { shown: -1, prev: -1, delta: null, dAcc: 0, dAge: 9, spendRem: 0, bumpRem: 0, reset: false, cbT: 0, bt: {} };
  function buildMoneyFx() {
    var cm = $('card-money');
    if (!cm) return;
    mf.delta = h('div', 'money-delta', '');
    cm.appendChild(mf.delta);
  }
  /** Kontostand zaehlt weich nach (Einnahme), springt bei Ausgabe sofort; Ausgabe: rotes Blinken + "-Betrag" steigt auf. */
  function moneyFrame(dt) {
    if (!top.money) return;
    var m = st().money, calm = KI.calm && KI.calm();
    if (mf.shown < 0 || mf.reset) { mf.shown = m; mf.prev = m; mf.reset = false; }
    mf.dAge += dt;
    if (m < mf.prev - 1e-9) { // Ausgabe
      var d = mf.prev - m;
      mf.shown = m; mf.spendRem = 0.25;
      if (d >= 1 && mf.delta) {
        mf.dAcc = mf.dAge < 0.5 ? mf.dAcc + d : d; mf.dAge = 0;
        mf.delta.textContent = '−' + fmt(mf.dAcc);
        mf.delta.classList.remove('on'); void mf.delta.offsetWidth; mf.delta.classList.add('on');
      }
    } else if (m > mf.prev && mf.prev > 0 && m - mf.prev > 0.05 * mf.prev && !calm) mf.bumpRem = 0.15; // grosse Einnahme: kurzer Puls
    mf.prev = m;
    if (mf.shown !== m) {
      mf.shown += (m - mf.shown) * Math.min(1, dt * 8);
      if (Math.abs(m - mf.shown) < Math.max(0.5, Math.abs(m) * 1e-6)) mf.shown = m;
    }
    setT(top.money, fmt(mf.shown));
    if (mf.spendRem > 0) mf.spendRem -= dt;
    if (mf.bumpRem > 0) mf.bumpRem -= dt;
    setCls(top.money, 'spend', mf.spendRem > 0);
    setCls(top.money, 'bump', mf.bumpRem > 0);
  }
  function mmss(sec) { sec = Math.max(0, Math.floor(Number(sec) || 0)); var hh = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), x = sec % 60; return hh ? hh + ':' + ('0' + m).slice(-2) + ':' + ('0' + x).slice(-2) : m + ':' + ('0' + x).slice(-2); }
  /** Stufenaufstieg: Banner "STUFE n · NAME" + "Neu: ..." (pointer-events: none, steht 2,5 s). */
  function celebrate(level) {
    var un = unlocksOf(level).map(function (x) { return x.replace(/^AI: /, '').replace(/^CEO: /, 'CEO '); });
    showBanner('LEVEL ' + level + ' · ' + String(E.levelName(level)).toUpperCase(), un.length ? 'New: ' + un.slice(0, 3).join(' · ') + (un.length > 3 ? ' · +' + (un.length - 3) : '') : 'Bigger room, more revenue');
  }
  function showBanner(title, sub) {
    var c = $('celebrate');
    if (!c) return;
    if (c.children.length < 2) { c.innerHTML = ''; c.appendChild(h('div', 'cb-title')); c.appendChild(h('div', 'cb-sub')); }
    c.children[0].textContent = title;
    c.children[1].textContent = sub || '';
    c.children[1].style.display = sub ? '' : 'none';
    c.classList.remove('show'); void c.offsetWidth; c.classList.add('show');
    window.clearTimeout(mf.cbT);
    mf.cbT = window.setTimeout(function () { c.classList.remove('show'); }, 3300);
  }
  /* Kapitel-Banner (Chronik): warten, bis kein Tutorial-Spotlight, Modal, Vorstandskarte, Halluzination oder Stufen-Feier im Weg ist */
  var bq = [];
  function bannerFree() { return !!(KI.chron && KI.chron.free ? KI.chron.free() : true); }
  function pumpBanner() {
    if (!bq.length || !bannerFree()) return;
    var b = bq.shift();
    showBanner(b.t, b.s);
  }
  U.banner = function (title, sub) { bq.push({ t: String(title || ''), s: String(sub || '') }); while (bq.length > 4) bq.shift(); pumpBanner(); };
  U.bannerBusy = function () { return bq.length > 0; };
  function applyFx() { if (document.body && document.body.classList) document.body.classList.toggle('fx-calm', !!(KI.calm && KI.calm())); }
  U.applyFx = applyFx;

  /* ---------- Toasts / Modal ---------- */
  /** Toasts: max. 2 sichtbar (v0.13, Desktop in der Unterleiste), gleiche Texte werden zu "x3" zusammengefasst, 3,2 s. */
  U.toast = function (text, kind) {
    var root = $('toasts'), k = kind || '', i, ex;
    function drop(el) { return window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3200); }
    for (i = 0; i < root.children.length; i++) {
      ex = root.children[i];
      if (ex._base === text && ex._kind === k) {
        ex._n = (ex._n || 1) + 1; ex.textContent = text + ' ×' + ex._n; ex.title = text;
        window.clearTimeout(ex._tm); ex._tm = drop(ex);
        return;
      }
    }
    var t = h('div', 'toast box ' + k, text);
    t._base = text; t._kind = k; t._n = 1; t.title = text;
    root.appendChild(t);
    while (root.children.length > 2) root.removeChild(root.firstChild);
    t._tm = drop(t);
  };
  U.modal = function (title, bodyNodes, buttons) {
    var root = $('modal-root');
    root.innerHTML = '';
    var ov = h('div', 'overlay'), box = h('div', 'modal box');
    box.appendChild(h('div', 'modal-title', title));
    (bodyNodes || []).forEach(function (n) { box.appendChild(typeof n === 'string' ? h('p', 'modal-text', n) : n); });
    var row = h('div', 'modal-btns');
    (buttons || [{ label: 'OK' }]).forEach(function (b) {
      row.appendChild(btn(b.label, b.cls || '', function () { root.innerHTML = ''; if (b.fn) b.fn(); }));
    });
    box.appendChild(row); ov.appendChild(box); root.appendChild(ov);
  };
  U.confirm = function (title, text, okLabel, fn) {
    U.modal(title, [text], [{ label: 'Cancel' }, { label: okLabel, cls: 'gold', fn: fn }]);
  };
  /** Welcome back (v0.16): nur bei > 2 min Abwesenheit; Zeit, Ertrag, RP, Liga, Kapitel, Collect mit kleinem Effekt. */
  U.showOffline = function (info) {
    if (!info || !(info.seconds > 120)) return false;
    var paper = h('div', 'paper');
    paper.appendChild(h('div', 'paper-title', 'THE TOKEN COURIER'));
    paper.appendChild(h('div', 'paper-head', info.headline));
    var grid = h('div', 'wb-grid');
    function row(k, v, cls) { var r = h('div', 'wb-row'); r.appendChild(h('span', 'wb-k', k)); r.appendChild(h('span', 'wb-v' + (cls ? ' ' + cls : ''), v)); grid.appendChild(r); }
    row('Time away', fmtTime(info.seconds) + (info.capped ? ' (counted: 8h)' : ''));
    row('Earned', '+' + fmt(info.money), 'gold');
    if (info.fp > 0) row('Research', '+' + fmt(info.fp, 1) + ' RP');
    if (KI.league && KI.league.rank && st().level >= 1 && info.rankBefore > 0) {
      var rk = KI.league.rank(), rb = info.rankBefore;
      row('League', rk === rb ? '#' + rk + ' (unchanged)' : '#' + rb + ' \u2192 #' + rk + (rk < rb ? ' \u25B2' : ' \u25BC'), rk < rb ? 'up' : (rk > rb ? 'down' : ''));
    }
    var cl = KI.chron && KI.chron.briefLine ? KI.chron.briefLine() : '';
    if (cl) row('Chronicle', cl.replace(/^Chronicle:\s*/, ''));
    var xl = KI.ctx && KI.ctx.briefLine ? KI.ctx.briefLine() : '';
    if (xl) row('Context', xl.replace(/^Context window:\s*/, ''));
    U.modal('Welcome back', [paper, grid], [{ label: 'Collect', cls: 'gold', fn: function () { collectFx(info); } }]);
    return true;
  };
  /** Kleiner Effekt beim Einsammeln: Toast, Muenzklang, Geldanzeige pulsiert (ruhig: nur Toast). */
  function collectFx(info) {
    U.toast('+' + fmt(info.money) + ' collected', 'gold');
    if (KI.audio && KI.audio.coin) KI.audio.coin();
    var cm = $('card-money');
    if (cm && !(KI.calm && KI.calm())) {
      cm.classList.remove('collect-pop'); void cm.offsetWidth; cm.classList.add('collect-pop');
      window.setTimeout(function () { cm.classList.remove('collect-pop'); }, 900);
    }
  }
  function fmtTime(s) { return KI.fmtTime(s); }

  /* ---------- Tabs ---------- */
  function buildTabs() {
    var nav = $('tabs'), pn = $('panels');
    TABS.forEach(function (t) {
      var b = h('button', 'tab'); b.type = 'button';
      b.title = t.title || t.label; b.setAttribute('aria-label', t.title || t.label);
      b.appendChild(h('span', 'ti', t.icon)); b.appendChild(h('span', 'tl', t.label));
      tabBadge[t.id] = h('span', 'tb', ''); b.appendChild(tabBadge[t.id]);
      b.setAttribute('data-tab', t.id);
      b.addEventListener('click', function () { U.setTab(t.id); });
      if (t.id !== 'options') nav.appendChild(b); // Optionen: Zahnrad in der Kopfzeile
      tabBtns[t.id] = b;
      var p = h('div', 'panel'); pn.appendChild(p); panels[t.id] = p;
    });
  }
  U.tab = function () { return cur; };
  U.setTab = function (id) {
    cur = id;
    TABS.forEach(function (t) {
      tabBtns[t.id].classList.toggle('active', t.id === id);
      panels[t.id].style.display = t.id === id ? 'block' : 'none';
    });
    var ob = $('btn-opt'); if (ob) ob.classList.toggle('sel', id === 'options');
    var rt = $('right'); if (rt) rt.classList.toggle('wide', id === 'market' || id === 'research');
    if (document.body && document.body.classList) document.body.classList.toggle('side-wide', id === 'market' || id === 'research');
    ensureBuilt(id);
    if (KI.tutorial) KI.tutorial.onTab(id);
    U.update();
  };
  function ensureBuilt(id) {
    if (built[id] && !stale[id]) return;
    var p = panels[id];
    p.innerHTML = '';
    ({ ais: buildAis, upgrades: buildUpgrades, ceos: buildCeos, company: buildCompany, market: buildMarket, research: KI.research.build, league: KI.league.build, challenges: KI.challenges.build, office: KI.office.build, exit: buildExit, options: buildOptions })[id](p);
    built[id] = true; stale[id] = false;
  }
  function invalidateAll() { TABS.forEach(function (t) { stale[t.id] = true; }); }

  /* ---------- Panel: KIs ---------- */
  function amtBar(key, onChange, label) {
    var row = h('div', 'amt-row'), btns = [];
    row.appendChild(h('span', 'amt-label', label || 'AMOUNT'));
    [1, 10, 100, 'max'].forEach(function (a) {
      var b = btn(a === 'max' ? 'MAX' : '×' + a, 'small seg', function () { st().settings[key] = a; refresh(); if (onChange) onChange(); });
      b._a = a; btns.push(b); row.appendChild(b);
    });
    function refresh() { btns.forEach(function (b) { b.classList.toggle('sel', st().settings[key] === b._a); }); }
    refresh(); row._refresh = refresh;
    return row;
  }

  /** Meilensteine (Tempo/Umsatz) bereits erreicht bei n Stueck. */
  function milesDone(n) { var c = 0, m = E.nextMilestone(-1); while (m && m.at <= n && c < 20) { c++; m = E.nextMilestone(m.at); } return c; }
  U.milesDone = milesDone;

  /* v0.13: KI-Karte = Icon · Name · Anzahl/Ertrag/Autopilot-Zustand · Zyklusbalken (ohne Text) · EIN Kaufknopf · Meilenstein-Hinweis + Schwellenleiste */
  function buildAis(p) {
    aiCards = {};
    p.appendChild(amtBar('buyAmt', null, 'AMOUNT'));
    var list = h('div', 'list');
    D.ais.forEach(function (d) {
      var c = h('div', 'card ai'); c.setAttribute('data-ai', d.id);
      c.title = d.desc || d.name;
      if (P.aiColor) c.style.setProperty('--ai', P.aiColor(d.id));
      var ico = h('div', 'ai-ico');
      var real = P.element(d.sprite || ('ai_' + d.id), 3), sil = P.element(d.sprite || ('ai_' + d.id), 3, true);
      ico.appendChild(real); ico.appendChild(sil);
      var nmBox = h('div', 'ai-name', ''), nm = h('span', 'ai-nt', d.name), rk = h('span', 'ai-rank', '');
      rk.style.display = 'none'; nmBox.appendChild(nm); nmBox.appendChild(rk);
      rk.addEventListener('mouseenter', function () { rk.title = rankTip(d.id); });
      var goBtn = btn('To Firm', 'small gold ai-go', function (e) { e.stopPropagation(); U.setTab('company'); });
      goBtn.style.display = 'none';
      var line = h('div', 'ai-line'), cnt = h('span', 'ai-count', ''), yl = h('span', 'ai-yield', '');
      var state = h('span', 'ai-state', ''); state.style.display = 'none';
      var auto = btn('', 'cyan small ai-auto', function (e) { e.stopPropagation(); fx(E.buyAuto(d.id)); U.update(); });
      line.appendChild(cnt); line.appendChild(yl); line.appendChild(state); line.appendChild(auto);
      var cyc = h('div', 'ai-cyc'), bar = h('div', 'bar cyc'), fill = h('div', 'fill'), cv = h('span', 'ai-cv', '');
      bar.appendChild(fill); cyc.appendChild(bar); cyc.appendChild(cv);
      var buy = btn('', 'green ai-buy', function (e) { e.stopPropagation(); fx(E.buyAi(d.id, st().settings.buyAmt)); U.update(); });
      var mt = h('div', 'ai-mtxt', ''), mb = h('div', 'ai-mbar'), mf = h('div', 'ai-mfill');
      mb.appendChild(mf);
      c.appendChild(ico); c.appendChild(nmBox); c.appendChild(goBtn); c.appendChild(line); c.appendChild(cyc); c.appendChild(buy); c.appendChild(mt); c.appendChild(mb);
      c.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('button')) return;
        if (E.startCycle(d.id)) { if (KI.audio) KI.audio.click(); }
      });
      list.appendChild(c);
      aiCards[d.id] = { def: d, root: c, ico: ico, real: real, sil: sil, cnt: cnt, nm: nm, rk: rk, yl: yl, state: state, fill: fill, cv: cv, cyc: cyc, line: line, buy: buy, auto: auto, go: goBtn, mt: mt, mb: mb, mf: mf, w: -1, mw: -1 };
    });
    aiMore = h('div', 'note ai-more', '');
    list.appendChild(aiMore);
    p.appendChild(list);
  }

  /* ---------- Befoerderungen (v0.18) ---------- */
  /** 1000000 -> '1M', 3162277 -> '3.2M', 1e9 -> '1B' */
  function servedStr(n) {
    var u = n >= 1e9 ? 'B' : 'M', v = n / (n >= 1e9 ? 1e9 : 1e6);
    return String(Math.round(v * 10) / 10) + u;
  }
  U.servedStr = servedStr;
  function rankTip(id) {
    var r = E.rank(id), c = E.served(id), max = KI.S.RANK_MAX;
    return (r > 0 ? E.rankTitle(r) + ' (rank ' + r + ')' : 'Unranked') + ' · ' + servedStr(Math.max(c, 0)) + ' served' + (r < max ? ' · next at ' + servedStr(E.rankAt(r + 1)) : ' · top rank');
  }
  var PROMO_GAP = 45, promoQ = [], promoT = 0;
  function promoFree() {
    var t = st().tutorial, mr = document.getElementById('modal-root'), cel = document.getElementById('celebrate');
    if (t && !t.off && t.step < KI.S.TUT_STEPS) return false;                                  // Einfuehrung laeuft: nur zaehlen
    if (mr && mr.firstChild) return false;                                                      // SOLD, Welcome back, Term Sheets, Abspann ...
    if (KI.tutorial && KI.tutorial.active && KI.tutorial.active()) return false;
    if (KI.chron && KI.chron.busy && KI.chron.busy()) return false;
    if (cel && cel.classList && cel.classList.contains('show')) return false;                    // Stufen-Banner
    return true;
  }
  /** Beförderungs-Toasts: hoechstens einer je 45 s, Rest gebuendelt; wartet auf freie Buehne. */
  function promoPump(dt) {
    if (promoT > 0) promoT -= dt;
    if (!promoQ.length || promoT > 0 || !promoFree()) return;
    var first = promoQ[0], more = promoQ.length - 1, nm = E.aiName(first.id) || first.id;
    promoQ.length = 0; promoT = PROMO_GAP;
    var line = KI.DATA.promoLines && KI.DATA.promoLines[first.rank - 1];
    U.toast('PROMOTED! ' + nm + ' → ' + E.rankTitle(first.rank) + ' · ' + servedStr(E.rankAt(first.rank)) + ' served · +20 s revenue', 'gold');
    if (more > 0) U.toast('+' + more + ' more ' + (more === 1 ? 'promotion' : 'promotions'), 'gold');
    if (line) U.pushNews(String(line).replace(/\{ai\}/g, nm));
    if (KI.audio && KI.audio.upgrade) KI.audio.upgrade();
    if (P.promoBurst) P.promoBurst(first.id);
  }
  U.promoPending = function () { return promoQ.length; };

  function updateAis() {
    var s = st(), amt = s.settings.buyAmt, previewDone = false, hidden = 0;
    D.ais.forEach(function (d) {
      var c = aiCards[d.id], a = s.ais[d.id];
      if (!c || !a) return;
      var unl = E.unlocked(d.id), own = a.n > 0;
      // Nur die erste gesperrte KI als Vorschaukarte, der Rest bleibt verborgen
      var prev = !unl && !previewDone;
      if (!unl) { if (prev) previewDone = true; else hidden++; }
      c.root.style.display = (unl || prev) ? '' : 'none';
      setCls(c.root, 'preview', prev);
      c.go.style.display = prev && !E.lockedByRule(d.id) && KI.tutorial && KI.tutorial.tabUnlocked('company') ? '' : 'none';
      setCls(c.root, 'locked', !unl);
      setCls(c.root, 'idle', unl && own && !a.running && !E.isAuto(d.id));
      c.real.parentNode.style.display = unl || prev ? '' : 'none'; // Vorschau: Silhouette
      c.real.style.display = unl ? '' : 'none';
      c.sil.style.display = unl ? 'none' : '';
      setT(c.nm, unl ? d.name : 'Up next: ??? – ' + (E.lockedByRule(d.id) ? 'locked (challenge)' : 'needs ' + E.levelName(d.reqLevel || 0)));
      c.line.style.display = unl ? '' : 'none';
      c.cyc.style.display = unl && own ? '' : 'none';
      c.buy.style.display = unl ? '' : 'none';
      c.mt.style.display = unl ? '' : 'none';
      c.mb.style.display = unl ? '' : 'none';
      if (!unl) { setT(c.cnt, ''); c.rk.style.display = 'none'; return; }
      var rnk = E.rank(d.id); // v0.18: Abzeichen ★r (Tooltip beim Ueberfahren)
      if (c.rkN !== rnk) { c.rkN = rnk; c.rk.style.display = rnk > 0 ? '' : 'none'; c.rk.textContent = '★' + rnk; c.rk.title = rnk > 0 ? rankTip(d.id) : ''; }
      setT(c.cnt, '×' + KI.fmtInt(a.n));
      var ct = E.cycleTime(d.id), auto = E.isAuto(d.id), noAuto = E.rule('no_auto');
      var isAuto = !noAuto && (a.auto || E.fx().autoAll), hot = !!(KI.office && KI.office.stalled && KI.office.stalled(d.id));
      var mi = E.nextMilestone(a.n);
      setT(c.mt, mi ? '→' + mi.at + ': ' + (mi.kind === 'speed' ? 'Speed ×2' : 'Revenue ×2') : 'All milestones reached');
      var mw = mi ? Math.round(Math.min(1, a.n / mi.at) * 100) : 100;
      if (c.mw !== mw) { c.mw = mw; c.mf.style.width = mw + '%'; }
      setCls(c.root, 'hot', own && hot);
      setCls(c.root, 'dauer', own && ct < 0.1 && auto);
      if (own) {
        setT(c.yl, isAuto ? fmt(E.profit(d.id) / Math.max(0.1, ct)) + '/s' : '+' + fmt(E.profit(d.id)) + '/cycle');
        var cvt, ready = false;
        if (hot) cvt = 'HEAT';
        else if (ct < 0.1 && auto) cvt = 'NONSTOP';
        else if (!a.running && !auto) { cvt = '▶ START'; ready = true; }
        else cvt = (ct < 10 ? fmt(ct, 2) : fmt(ct, 1)) + ' s';
        setT(c.cv, cvt); setCls(c.cv, 'go', ready);
      } else setT(c.yl, '');
      var k = E.buyCount(d.id, amt), shown = Math.max(1, k), cost = E.aiCost(d.id, shown);
      setT(c.buy, (amt === 'max' ? 'Max ×' : '×') + shown + ' · ' + fmt(cost));
      setDis(c.buy, k < 1 || s.money < cost); setP(c.buy, s.money, cost, k >= 1 && s.money < cost);
      // Autopilot ist ein Zustand: gekauft = Chip "AUTO", gesperrt = "AUTO ✕", sonst kleiner Knopf
      c.state.style.display = (isAuto || noAuto) ? '' : 'none';
      c.auto.style.display = (isAuto || noAuto) ? 'none' : '';
      setCls(c.state, 'off', noAuto && !isAuto);
      if (isAuto) { setT(c.state, '● AUTO'); c.state.title = 'Autopilot running'; }
      else if (noAuto) { setT(c.state, 'AUTO ✕'); c.state.title = 'Autopilot locked in this challenge'; }
      else { var ac = E.autoCost(d.id); setT(c.auto, 'AUTO ' + fmt(ac)); setDis(c.auto, a.n < 1 || s.money < ac); setP(c.auto, s.money, ac, a.n >= 1 && s.money < ac); }
    });
    if (aiMore) {
      aiMore.style.display = hidden > 0 ? '' : 'none';
      setT(aiMore, hidden === 1 ? '+1 more AI waiting for bigger rooms.' : '+' + hidden + ' more AIs waiting for bigger rooms.');
    }
  }

  /** Muenze aus der Szene ist im Konto angekommen (v0.11): #money huepft kurz (nicht im ruhigen Modus). */
  U.bump = function () { if (!(KI.calm && KI.calm())) mf.bumpRem = 0.15; };

  /* Balken je Frame (per rAF) */
  U.frame = function (dt) {
    var s = st(), id, c, a, w;
    dt = dt || 0.016;
    moneyFrame(dt);
    if (KI.audio && KI.audio.frame) KI.audio.frame(dt);
    if (KI.tutorial) KI.tutorial.frame();
    if (KI.board) KI.board.frame(dt);
    promoPump(dt);
    for (id in ovCards) { // KI-Uebersicht (immer sichtbar)
      c = ovCards[id]; a = s.ais[id];
      if (E.isAuto(id) && E.cycleTime(id) < 0.1) w = 100;
      else w = a && a.running ? Math.min(100, a.prog / E.cycleTime(id) * 100) : 0;
      w = Math.round(w * 2) / 2;
      if (w !== c.w) { c.w = w; c.fill.style.width = w + '%'; }
    }
    if (cur !== 'ais' || !built.ais) return;
    for (id in aiCards) {
      c = aiCards[id]; a = s.ais[id];
      if (!a || a.n < 1) continue;
      if (E.isAuto(id) && E.cycleTime(id) < 0.1) w = 100;
      else w = a.running ? Math.min(100, a.prog / E.cycleTime(id) * 100) : 0;
      w = Math.round(w * 2) / 2;
      if (w !== c.w) { c.w = w; c.fill.style.width = w + '%'; }
    }
  };

  /* ---------- Panel: Upgrades ---------- */
  function buildUpgrades(p) {
    upSig = '';
    upCount = h('div', 'note', '');
    upList = h('div', 'list');
    p.appendChild(upCount); p.appendChild(upList);
  }
  function updateUpgrades() {
    var s = st(), avail = [], locked = [], owned = 0;
    D.upgrades.forEach(function (u) {
      if (s.upgrades[u.id]) owned++;
      else if (E.check(u.req)) avail.push(u);
      else locked.push(u);
    });
    avail.sort(function (a, b) { return (a.cost || 0) - (b.cost || 0); });
    locked.sort(function (a, b) { return (a.cost || 0) - (b.cost || 0); });
    locked = locked.slice(0, 3);
    var sig = avail.map(function (u) { return u.id; }).join(',') + '|' + locked.map(function (u) { return u.id; }).join(',');
    if (sig !== upSig) {
      upSig = sig; upList.innerHTML = '';
      avail.forEach(function (u) {
        var c = h('div', 'card up'), ic = h('div', 'up-ico', u.icon || '*'), m = h('div', 'up-main');
        m.appendChild(h('div', 'up-name', u.name)); m.appendChild(h('div', 'up-desc', u.desc || E.effectText(u.effect)));
        var ef = E.effectText(u.effect); if (ef && u.desc) m.appendChild(h('div', 'up-eff', ef));
        var b = btn(fmt(u.cost || 0), 'green', function () { fx(E.buyUpgrade(u.id)); U.update(); });
        b._cost = u.cost || 0; b._auto = !!(u.effect && u.effect.type === 'auto_all');
        c.appendChild(ic); c.appendChild(m); c.appendChild(b); c._b = b; upList.appendChild(c);
      });
      locked.forEach(function (u) {
        var c = h('div', 'card up locked'), ic = h('div', 'up-ico', '?'), m = h('div', 'up-main');
        m.appendChild(h('div', 'up-name', u.name)); m.appendChild(h('div', 'up-desc', 'Requires: ' + E.reqText(u.req)));
        c.appendChild(ic); c.appendChild(m); c.appendChild(h('div', 'up-cost dim', fmt(u.cost || 0))); upList.appendChild(c);
      });
      if (!avail.length && !locked.length) upList.appendChild(h('div', 'note', owned ? 'All upgrades bought.' : 'No upgrades available yet.'));
    }
    setT(upCount, 'Bought: ' + owned + ' / ' + D.upgrades.length);
    var kids = upList.children;
    for (var i = 0; i < kids.length; i++) if (kids[i]._b) { var kb = kids[i]._b, blk = kb._auto && E.rule('no_auto'); setT(kb, blk ? 'LOCKED' : fmt(kb._cost)); setDis(kb, blk || s.money < kb._cost); setP(kb, s.money, kb._cost, !blk && s.money < kb._cost); }
  }

  /* ---------- Panel: CEOs ---------- */
  function bonusText(c) {
    var t = 'Profit ×' + String(c.mult || 1);
    if (c.bonus) { var e = E.effectText(c.bonus); if (e) t += ' | ' + e; }
    return t;
  }
  function buildCeos(p) {
    ceoCards = {};
    p.appendChild(h('div', 'note', 'Hired CEOs wander the office. All bonuses multiply.'));
    var list = h('div', 'list');
    D.ceos.forEach(function (c) {
      var card = h('div', 'card ceo'), ico = h('div', 'ceo-ico');
      var sprName = c.sprite || c.id;
      var real = P.element(sprName, 2), sil = P.element(sprName, 2, true);
      ico.appendChild(real); ico.appendChild(sil);
      var m = h('div', 'ceo-main');
      var nm = h('div', 'ceo-name', c.name), tt = h('div', 'ceo-title', c.title || '');
      var ds = h('div', 'ceo-desc', c.desc || ''), q = h('div', 'ceo-quote', c.quote || '');
      card.title = c.quote || c.desc || c.name;
      var bn = h('div', 'ceo-bonus', bonusText(c));
      m.appendChild(nm); m.appendChild(tt); m.appendChild(bn); // Beschreibung/Zitat nur als title
      var b = btn('', 'gold', function () { fx(E.hire(c.id)); U.update(); });
      card.appendChild(ico); card.appendChild(m); card.appendChild(b);
      list.appendChild(card);
      ceoCards[c.id] = { def: c, root: card, real: real, sil: sil, nm: nm, m: m, btn: b, ds: ds, q: q };
    });
    p.appendChild(list);
  }
  function updateCeos() {
    var s = st();
    D.ceos.forEach(function (c) {
      var k = ceoCards[c.id]; if (!k) return;
      var hired = !!s.ceos[c.id], ok = s.level >= (c.reqLevel || 0);
      setCls(k.root, 'locked', !ok && !hired);
      setCls(k.root, 'hired', hired);
      k.real.style.display = ok || hired ? '' : 'none';
      k.sil.style.display = ok || hired ? 'none' : '';
      setT(k.nm, ok || hired ? c.name : '???');
      k.ds.style.display = k.q.style.display = ok || hired ? '' : 'none';
      if (hired) { setT(k.btn, 'HIRED'); setDis(k.btn, true); }
      else if (!ok) { setT(k.btn, 'Needs:\n' + E.levelName(c.reqLevel || 0)); setDis(k.btn, true); }
      else if (E.rule('no_ceo')) { setT(k.btn, 'LOCKED\n(challenge)'); setDis(k.btn, true); }
      else { setT(k.btn, 'Hire\n' + fmt(c.cost || 0)); setDis(k.btn, s.money < (c.cost || 0)); setP(k.btn, s.money, c.cost || 0, s.money < (c.cost || 0)); }
      if (hired || !ok || E.rule('no_ceo')) setP(k.btn, 0, 0, false);
    });
  }

  /* ---------- Panel: Firma ---------- */
  function unlocksOf(lv) {
    var out = [];
    D.ais.forEach(function (a) { if ((a.reqLevel || 0) === lv) out.push('AI: ' + a.name); });
    D.ceos.forEach(function (c) { if ((c.reqLevel || 0) === lv) out.push('CEO: ' + c.name); });
    if (lv === 1) out.push('Stock market');
    if (KI.ipo && lv === KI.ipo.minLevel) out.push('IPO');
    return out;
  }
  function buildCompany(p) {
    lvRows = [];
    var row = h('div', 'name-row'), inp = h('input', 'inp'); inp.type = 'text'; inp.maxLength = 28; inp.value = st().company;
    inp.setAttribute('aria-label', 'Company name');
    row.appendChild(h('span', 'amt-label', 'Firm')); row.appendChild(inp);
    row.appendChild(btn('Rename', 'small', function () { E.rename(inp.value); U.toast('Company renamed.'); U.update(); }));
    p.appendChild(row);
    p.appendChild(h('div', 'note', 'Expand the company: bigger rooms, bigger AIs, better CEOs. Every level boosts revenue.'));
    var list = h('div', 'list');
    D.levels.forEach(function (lv, i) {
      var c = h('div', 'card lv'), m = h('div', 'lv-main');
      m.appendChild(h('div', 'lv-name', lv.name));
      m.appendChild(h('div', 'lv-mult', i === 0 ? 'Starting level' : 'Revenue ×' + String(lv.mult || 1)));
      var un = unlocksOf(i);
      var ul = h('div', 'lv-unlock', un.length ? un.join(', ') : ''); ul.title = un.join(', '); m.appendChild(ul);
      var b = btn('', 'gold', function () { fx(E.levelUp()); U.update(); });
      c.appendChild(m); c.appendChild(b); list.appendChild(c);
      lvRows.push({ root: c, btn: b, i: i, lv: lv });
    });
    p.appendChild(list);
  }
  function updateCompany() {
    var s = st();
    lvRows.forEach(function (r) {
      var done = r.i <= s.level, next = r.i === s.level + 1;
      setCls(r.root, 'done', done); setCls(r.root, 'locked', !done && !next);
      if (done) { setT(r.btn, r.i === s.level ? 'CURRENT' : 'REACHED'); setDis(r.btn, true); }
      else if (next) { setT(r.btn, 'Expand\n' + fmt(r.lv.cost || 0)); setDis(r.btn, s.money < (r.lv.cost || 0)); setP(r.btn, s.money, r.lv.cost || 0, s.money < (r.lv.cost || 0)); }
      else { setT(r.btn, fmt(r.lv.cost || 0)); setDis(r.btn, true); }
    });
  }

  /* ---------- Panel: Börse ---------- */
  function buildMarket(p) {
    mk = { rows: {} };
    mk.lock = h('div', 'note', 'The stock market opens with the ' + E.levelName(1) + '.');
    mk.body = h('div', '');
    p.appendChild(mk.lock); p.appendChild(mk.body);
    var sum = h('div', 'mk-sum');
    mk.depot = h('span', '', ''); mk.profit = h('span', '', ''); mk.fee = h('span', 'dim', '');
    sum.appendChild(mk.depot); sum.appendChild(mk.profit); sum.appendChild(mk.fee);
    mk.body.appendChild(sum);
    mk.amt = amtBar('stockAmt');
    mk.body.appendChild(mk.amt);
    var head = h('div', 'mk-row mk-head');
    ['Stock', 'Price', 'Δ', 'Held', 'P/L'].forEach(function (t) { head.appendChild(h('span', '', t)); });
    mk.body.appendChild(head);
    mk.list = h('div', 'mk-list'); mk.body.appendChild(mk.list);
    M.list().forEach(function (x) {
      var r = h('div', 'mk-row'), a = h('span', 'mk-name', ''), b = h('span', '', ''), c = h('span', '', ''), d = h('span', '', ''), e = h('span', '', '');
      r.appendChild(a); r.appendChild(b); r.appendChild(c); r.appendChild(d); r.appendChild(e);
      r.addEventListener('click', function () { selStock = x.id; U.update(); });
      mk.list.appendChild(r);
      mk.rows[x.id] = { root: r, a: a, b: b, c: c, d: d, e: e };
    });
    var det = h('div', 'card mk-detail');
    mk.dTitle = h('div', 'mk-dtitle', ''); mk.dDesc = h('div', 'ai-desc', '');
    mk.chart = document.createElement('canvas'); mk.chart.className = 'chart px';
    mk.dInfo = h('div', 'mk-dinfo', '');
    var br = h('div', 'mk-btns');
    mk.buy = btn('', 'green', function () { fx(M.buy(selStock, st().settings.stockAmt)); U.update(); });
    mk.sell = btn('', 'red', function () { fx(M.sell(selStock, st().settings.stockAmt)); U.update(); });
    br.appendChild(mk.buy); br.appendChild(mk.sell);
    det.appendChild(mk.dTitle); det.appendChild(mk.dDesc); det.appendChild(mk.chart); det.appendChild(mk.dInfo); det.appendChild(br);
    mk.body.appendChild(det);
    if (KI.ipo) KI.ipo.build(mk.body);
  }
  function updateMarket() {
    var s = st(), open = M.unlocked();
    mk.lock.style.display = open ? 'none' : '';
    mk.body.style.display = open ? '' : 'none';
    if (!open) return;
    var list = M.list();
    list.forEach(function (x) {
      var r = mk.rows[x.id]; if (!r) return;
      var ch = M.change(x.id), n = M.owned(x.id), pl = M.unrealized(x.id);
      setT(r.a, (x.id === 'OWN' ? 'COMPANY VALUE' : (x.sym || x.id)));
      setT(r.b, fmt(M.price(x.id), 2));
      setT(r.c, (ch >= 0 ? '+' : '') + ch.toFixed(1) + '%');
      r.c.className = ch >= 0 ? 'up' : 'down';
      setT(r.d, n && x.id !== 'OWN' ? KI.fmtInt(n) : '-');
      setT(r.e, n ? (pl >= 0.05 ? '+' : '') + (Math.abs(pl) < 0.05 ? '0' : fmt(pl)) : '-');
      r.e.className = pl >= 0 ? 'up' : 'down';
      setCls(r.root, 'sel', x.id === selStock);
    });
    var sel = M.get(selStock) || list[0]; selStock = sel.id;
    setT(mk.depot, 'Portfolio: ' + fmt(M.depotValue()));
    setT(mk.profit, 'Trading profit: ' + (s.stockProfit >= 0.05 ? '+' : '') + (Math.abs(s.stockProfit) < 0.05 ? '0' : fmt(s.stockProfit)));
    setT(mk.fee, 'Fee: ' + fmt(M.fee() * 100, 2) + '%');
    setT(mk.dTitle, sel.name + ' (' + (sel.sym || sel.id) + ')'); // sym = Anzeigekuerzel, id bleibt Save-Schluessel
    var own = sel.id === 'OWN';
    setT(mk.dDesc, own ? (KI.ipo && KI.ipo.listed() ? 'Your company is publicly listed: the price reacts to quarterly reports. Not tradable, display only.' : 'Your own stock: company value only (price and chart). An IPO is waiting further down.') : (sel.desc || ''));
    mk.buy.parentNode.style.display = own ? 'none' : '';
    var n = M.owned(sel.id), avg = M.avgCost(sel.id);
    setT(mk.dInfo, own ? 'Company value ' + fmt(M.price(sel.id), 2) : 'Price ' + fmt(M.price(sel.id), 2) + (n ? '  |  Held ' + KI.fmtInt(n) + '  |  Avg. buy ' + fmt(avg, 2) : '  |  Held 0'));
    var amt = s.settings.stockAmt;
    var kb = M.count(sel.id, amt, false), ks = M.count(sel.id, amt, true);
    setT(mk.buy, 'Buy ×' + Math.max(1, kb) + '\n' + fmt(Math.max(1, kb) * M.price(sel.id) * (1 + M.fee())));
    setDis(mk.buy, kb < 1 || M.maxBuy(sel.id) < kb);
    setT(mk.sell, 'Sell ×' + Math.max(1, Math.min(ks, n || 1)) + '\n' + fmt(Math.max(1, Math.min(ks, n || 1)) * M.price(sel.id) * (1 - M.fee())));
    setDis(mk.sell, n < 1 || ks < 1);
    var hist = M.history(sel.id), sig = sel.id + ':' + hist.length + ':' + (hist.length ? hist[hist.length - 1] : 0);
    if (sig !== mkSig) { mkSig = sig; P.drawChart(mk.chart, hist); }
    if (KI.ipo) KI.ipo.update();
  }

  /* ---------- Panel: Exit ---------- */
  function buildExit(p) {
    var c = h('div', 'card exit');
    c.appendChild(h('div', 'lv-name', 'EXIT: Sell the company'));
    var ul = h('ul', 'exit-list');
    ['You lose: money, AIs, upgrades, CEOs, level.', 'You keep: investors, research, decor, achievements.', 'Worth it at +3 investors or +50% of your current ones.', 'Investors stay: each adds +10% revenue.', 'Went public this run? Exit investors ×1.5.'].forEach(function (t) { var li = h('li', '', t); ul.appendChild(li); if (/^Investors stay/.test(t)) U.exInvLi = li; });
    c.appendChild(ul);
    var kv = h('div', 'kv');
    function kvRow(label) { var r = h('div', 'kv-row'), v = h('div', 'kv-v', ''); r.appendChild(h('div', 'kv-k', label)); r.appendChild(v); kv.appendChild(r); return v; }
    U.ex = { inv: kvRow('Investors now'), gain: kvRow('New investors on exit'), adv: kvRow('Advice'), next: kvRow('Next investor at') };
    c.appendChild(kv);
    U.ex.btn = btn('', 'gold', function () {
      var g = E.prestigeGain();
      if (g < 1) { fx(false); return; }
      var chW = KI.challenges ? KI.challenges.active() : null;
      U.confirm('Exit?', 'Sell the company for ' + g + ' new ' + KI.pl(g, 'investor') + '? Money, AIs, upgrades, CEOs, company level and portfolio will be reset.' + (chW ? ' WARNING: challenge "' + chW.name + '" will be aborted (no reward).' : ''), 'Sell', function () {
        E.prestige(); // v0.17: SOLD-Modal (KI.deals) ersetzt den Exit-Toast
      });
    });
    c.appendChild(U.ex.btn);
    p.appendChild(c);
    if (KI.singularity) KI.singularity.build(p);
  }
  function round2x(v) { return String(Math.round(v * 100) / 100); }
  function updateExit() {
    var s = st(), g = E.prestigeGain();
    setT(U.ex.inv, s.investors + '  (revenue +' + Math.round(s.investors * E.fx().invPower * 100) + '%)');
    if (U.exInvLi) setT(U.exInvLi, 'Investors stay: each adds +' + Math.round(E.fx().invPower * 100) + '% revenue.');
    setT(U.ex.gain, '+' + g + (s.ipo && s.ipo.done && g > 0 ? '  (IPO bonus ×1.5)' : '') + (E.fx().exitInv > 1 && g > 0 ? '  (deal ×' + round2x(E.fx().exitInv) + ')' : ''));
    var adv = E.exitAdvice();
    setT(U.ex.adv, g < 1 ? '-' : (adv.worth ? 'Worth it now (+' + adv.gain + ' ≥ +' + adv.target + ')' : 'Keep waiting (+' + adv.gain + ' of +' + adv.target + ')'));
    var need = Math.pow((s.invBase || 0) + E.prestigeBase() + 1, 5) * 2e16;
    setT(U.ex.next, fmt(need) + ' earned in total (so far ' + fmt(E.eraEarned()) + ')');
    setT(U.ex.btn, g >= 1 ? 'EXIT (+' + g + ' ' + KI.pl(g, 'investor') + ')' : 'No new investor yet');
    setDis(U.ex.btn, g < 1);
    if (KI.singularity) KI.singularity.update();
  }

  /* ---------- Panel: Optionen ---------- */
  var opt = {};
  var BK_TAGS = { auto: 'Auto', exit: 'Before Exit', singularity: 'Before Singularity', challenge: 'Before challenge', 'import': 'Before import', restore: 'Before restore', reset: 'Before reset' };
  function describeInfo(i) { i = i || {}; return fmt(i.money || 0) + ', level ' + ((i.level || 0) + 1) + ', ' + KI.fmtInt(i.inv || 0) + ' ' + KI.pl(i.inv || 0, 'investor'); }
  function stampText(t) {
    var d = new Date(t), n = new Date(), hm = '';
    try { hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { hm = ''; }
    if (d.toDateString() === n.toDateString()) return hm;
    try { return d.toLocaleDateString([], { day: '2-digit', month: '2-digit' }) + ' ' + hm; } catch (e2) { return hm; }
  }
  /** Text in die Zwischenablage; Fallback: Textfeld markieren. cb(ok). */
  function copyText(text, ta, cb) {
    function fallback() {
      var ok = false;
      try { ta.focus(); ta.select(); ok = !!(document.execCommand && document.execCommand('copy')); } catch (e) { ok = false; }
      cb(ok);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { cb(true); }, fallback); return; }
    } catch (e) { /* weiter */ }
    fallback();
  }
  U.copyText = copyText;
  function renderBackups() {
    if (!opt || !opt.bkList) return;
    var list = KI.S.backups(), box = opt.bkList;
    opt.bkStamp = KI.S.bkStamp || 0;
    box.innerHTML = '';
    box.appendChild(h('div', 'bk-title', 'RESTORE BACKUP'));
    if (!list.length) { box.appendChild(h('div', 'note', 'No backups yet. The first one is made after 10 minutes of play.')); return; }
    list.forEach(function (b, i) {
      var r = h('div', 'bk-row');
      var tx = h('div', 'bk-txt');
      tx.appendChild(h('div', 'bk-head', (BK_TAGS[b.tag] || 'Backup') + ' \u00B7 ' + stampText(b.t)));
      tx.appendChild(h('div', 'bk-sub', describeInfo(b.info)));
      r.appendChild(tx);
      r.appendChild(btn('Restore', 'small', function () {
        U.confirm('Restore backup?', 'Replace the current game with the backup from ' + stampText(b.t) + ' (' + describeInfo(b.info) + ')? Your current game is backed up first.', 'Restore', function () {
          U.toast(KI.S.restoreBackup(i) ? 'Backup restored.' : 'Restore failed.', 'gold');
        });
      }));
      box.appendChild(r);
    });
  }
  function buildOptions(p) {
    opt = {};
    var row = h('div', 'amt-row');
    opt.mute = btn('', 'small', function () { KI.audio.setMuted(!st().settings.mute); U.update(); });
    row.appendChild(opt.mute);
    opt.music = btn('', 'small', function () { KI.audio.setMusic(!KI.audio.musicOn()); U.update(); });
    opt.music.title = 'Chiptune music (default: OFF). Independent of sound.';
    row.appendChild(opt.music);
    opt.fx = btn('', 'small', function () { st().settings.fx = st().settings.fx === 'ruhig' ? 'voll' : 'ruhig'; applyFx(); U.update(); });
    opt.fx.title = 'Effects: FULL = shake, flash, lots of particles · CALM = no shake/flash, fewer particles';
    row.appendChild(opt.fx);
    row.appendChild(btn('Save', 'small', function () { KI.S.save(); U.toast('Saved.'); }));
    p.appendChild(row);
    p.appendChild(h('div', 'section', 'SAVE & BACKUP'));
    var ta = h('textarea', 'inp area save-code'); ta.rows = 3; ta.placeholder = 'Export fills this box with your save code. To import, paste a code here.';
    ta.setAttribute('spellcheck', 'false'); ta.setAttribute('aria-label', 'Save code');
    p.appendChild(ta);
    var r2 = h('div', 'amt-row');
    r2.appendChild(btn('Export save', 'small', function () {
      var code = KI.S.exportCode();
      if (!code) { U.toast('Export failed.'); return; }
      ta.value = code;
      copyText(code, ta, function (ok) { U.toast(ok ? 'Save code copied to clipboard.' : 'Select the text and press Ctrl+C to copy.'); });
    }));
    r2.appendChild(btn('Import save', 'small', function () {
      var r = KI.S.parseCode(ta.value);
      if (!r.ok) { U.toast(r.err || 'Import failed.'); return; }
      U.confirm('Import save?', 'Overwrite the current game with this save (' + describeInfo(r.info) + ')?' + (r.legacy ? ' (Old code without checksum.)' : '') + ' A backup of your current game is made first.', 'Import', function () {
        var res = KI.S.importCode(ta.value);
        U.toast(res.ok ? 'Import successful.' : (res.err || 'Import failed.'), res.ok ? 'gold' : '');
        if (res.ok) ta.value = '';
      });
    }));
    r2.appendChild(btn('Reset', 'small red', function () {
      U.confirm('Delete everything?', 'Your entire save will be deleted. A backup is kept under Restore backup.', 'Delete', function () { KI.S.reset(); U.toast('Fresh start.'); });
    }));
    p.appendChild(r2);
    opt.bkNote = h('div', 'note', 'Automatic backups: every 10 min and before Exit, Singularity, Challenge and Import (last 3).');
    p.appendChild(opt.bkNote);
    opt.bkList = h('div', 'bk-list'); p.appendChild(opt.bkList);
    opt.bkStamp = -1;
    renderBackups();
    var r3 = h('div', 'amt-row');
    r3.appendChild(btn('Restart tutorial', 'small', function () { if (KI.tutorial) { KI.tutorial.restart(); U.toast('TOKI: Fine, once more from the top.'); } }));
    opt.idle = btn('', 'small', function () { KI.research.setIdleEnabled(!KI.research.idleEnabled()); U.update(); });
    opt.idle.title = 'Idle research: if nothing big happens for 3 minutes, the lab researches at 50% (income drops) until you buy something again.';
    r3.appendChild(opt.idle);
    p.appendChild(r3);
    if (KI.online && KI.online.build) KI.online.build(p); // v0.20: Konto/Cloud (nur sichtbar, wenn die API da ist)
    p.appendChild(h('div', 'section', 'KEYBOARD SHORTCUTS'));
    var kb = h('div', 'kb-help');
    ((KI.keys && KI.keys.help) || []).forEach(function (l) { var r = h('div', 'kb-row'); r.appendChild(h('span', 'kb-k', l[0])); r.appendChild(h('span', 'kb-d', l[1])); kb.appendChild(r); });
    p.appendChild(kb);
    if (KI.skins) KI.skins.build(p);
    opt.stats = h('div', 'stats'); p.appendChild(opt.stats);
    p.appendChild(h('div', 'section', 'ACHIEVEMENTS'));
    opt.achCount = h('div', 'note', ''); p.appendChild(opt.achCount);
    var g = h('div', 'ach-grid'); opt.ach = [];
    D.achievements.forEach(function (a) {
      var c = h('div', 'ach'), ic = h('div', 'ach-ico', a.icon || '*'), t = h('div', 'ach-txt');
      var n = h('div', 'ach-name', ''), d = h('div', 'ach-desc', '');
      t.appendChild(n); t.appendChild(d); c.appendChild(ic); c.appendChild(t); g.appendChild(c);
      opt.ach.push({ a: a, root: c, n: n, d: d, ic: ic });
    });
    p.appendChild(g);
  }
  function updateOptions() {
    var s = st();
    if (opt.bkList && opt.bkStamp !== (KI.S.bkStamp || 0)) renderBackups();
    setT(opt.mute, s.settings.mute ? 'Sound: OFF' : 'Sound: ON');
    setT(opt.music, s.settings.music ? 'Music: ON' : 'Music: OFF');
    setT(opt.fx, 'Effects: ' + (s.settings.fx === 'ruhig' ? 'CALM' : 'FULL'));
    if (opt.idle && KI.research) setT(opt.idle, 'Idle research: ' + (KI.research.idleEnabled() ? 'ON' : 'OFF'));
    if (KI.skins) KI.skins.update();
    var lines = [
      ['Play time', fmtTime(s.playTime)], ['Total cycles', KI.fmtInt(s.cycles)], ['Total earned', fmt(s.totalEarned)],
      ['This run', fmt(s.runEarned)], ['Stock trades', KI.fmtInt(s.trades)], ['Exits', s.prestigeCount],
      ['Singularities', KI.fmtInt(s.singularities || 0)], ['Cores (free / total)', KI.fmtInt(s.cores || 0) + ' / ' + KI.fmtInt(s.coresTotal || 0)],
      ['Visitors clicked', KI.fmtInt(s.visitors || 0)], ['Overheats (cooled / missed)', KI.fmtInt(s.ohFixed || 0) + ' / ' + KI.fmtInt(s.ohMissed || 0)]
    ];
    var txt = lines.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n');
    setT(opt.stats, txt);
    var got = 0;
    opt.ach.forEach(function (o) {
      var has = !!s.achievements[o.a.id]; if (has) got++;
      setCls(o.root, 'got', has);
      setT(o.n, has ? o.a.name : '???'); setT(o.d, has ? (o.a.desc || '') : 'Still locked');
    });
    setT(opt.achCount, got + ' / ' + D.achievements.length);
  }

  /* ---------- Kopfzeile, Events, Ticker ---------- */
  function updateTop() {
    var s = st();
    setT(top.company, s.company);
    var chA = KI.challenges ? KI.challenges.active() : null;
    setT(top.chall, chA ? '⚔ ' + chA.name : '');
    top.chall.style.display = chA ? '' : 'none';
    top.chall.title = chA ? 'Challenge: ' + chA.name : '';
    setT(top.income, '+' + fmt(E.income()) + ' /s');
    updateInvChip(s); updateDealChip();
    setT(top.mute, s.settings.mute ? '🔇' : '♪');
    if (top.music) { var mo = !!s.settings.music; if (top.music._on !== mo) { top.music._on = mo; top.music.classList.toggle('sel', mo); top.music.classList.toggle('off', !mo); } }
    var bc = KI.board && KI.board.chip ? KI.board.chip() : null;
    var ev = $('event-bar'), ost = KI.office.status(), idl = !!(KI.research && KI.research.idleActive()), sig = E.active.map(function (a) { return a.ev.id + Math.ceil(a.rem); }).join('|') + '#' + ost.join('|') + '#' + view + '#' + idl + '#' + (bc ? bc.t + (bc.wig ? 'w' : '') : '');
    if (ev._sig !== sig) { // Chips: max. 3 + "+n", einzeilig
      ev._sig = sig; ev.innerHTML = '';
      var chips = [];
      if (bc) chips.push({ t: bc.t, cls: 'board' + (bc.wig ? ' wig' : ''), tip: 'Board meeting: click to open the card (time is ticking)', board: true });
      if (idl) chips.push({ t: 'Idle: lab computing at 50%', cls: 'idle', tip: 'Nothing big bought: the lab researches at 50%, your income drops. The next big purchase ends it. Turn off: Opt.', tab: 'research' });
      ost.forEach(function (t) { chips.push({ t: t, cls: 'warn', go: true }); });
      E.active.forEach(function (a) { chips.push({ t: (a.ev.text || a.ev.id) + ' · ' + Math.ceil(a.rem) + ' s', cls: '' }); });
      chips.slice(0, 3).forEach(function (c) {
        var e = h('div', 'event-chip box ' + c.cls, c.t); e.title = c.tip || c.t;
        if (c.tab) { e.classList.add('go'); e.addEventListener('click', function () { U.setTab(c.tab); }); }
        if (c.board) { e.classList.add('go'); e.addEventListener('click', function () { KI.board.expand(); }); }
        if (c.go) { e.classList.add('go'); e.addEventListener('click', function () { U.setView('office'); }); }
        ev.appendChild(e);
      });
      if (chips.length > 3) ev.appendChild(h('div', 'event-chip box more', '+' + (chips.length - 3)));
    }
  }
  function updateReport() {
    var s = st(), r = top.rep;
    if (!r) return;
    var ais = 0; for (var k in s.ais) ais += s.ais[k].n;
    setT(r.inc, fmt(E.income()) + '/s');
    setT(r.ais, KI.fmtInt(ais));
    setT(r.ceo, E.hiredCount() + ' / ' + D.ceos.length);
    setT(r.inv, s.investors + ' (+' + Math.round(s.investors * E.fx().invPower * 100) + '%)');
    var showH = !!KI.halluc && s.level >= 1; // Halluzinationsrate erst ab Stufe 1
    r.hrow.style.display = r.hbar.style.display = showH ? '' : 'none';
    if (showH) {
      var hr = KI.halluc.rate(), hw = Math.min(100, Math.round(hr / 0.4 * 100));
      setT(r.hal, fmt(hr * 100, 1) + '%');
      if (r.hw !== hw) { r.hw = hw; r.hfill.style.width = hw + '%'; r.hfill.style.background = hw > 66 ? 'var(--red)' : (hw > 33 ? 'var(--gold)' : 'var(--green)'); }
    }
  }
  function buildReport() {
    var box = $('report'); if (!box) return;
    var r = {};
    box.appendChild(h('div', 'rep-title', 'COMPANY REPORT'));
    var grid = h('div', 'rep-grid');
    [['inc', 'Income/s'], ['ais', 'AIs'], ['ceo', 'CEOs'], ['inv', 'Investors']].forEach(function (p) {
      var tile = h('div', 'rep-tile'); tile.appendChild(h('div', 'rep-k', p[1])); r[p[0]] = h('div', 'rep-v', ''); tile.appendChild(r[p[0]]); grid.appendChild(tile);
    });
    box.appendChild(grid);
    r.hrow = h('div', 'rep-row'); r.hrow.appendChild(h('span', 'dim', 'Hallucination rate')); r.hal = h('span', '', ''); r.hrow.appendChild(r.hal); box.appendChild(r.hrow);
    r.hbar = h('div', 'bar warn'); r.hfill = h('div', 'fill'); r.hbar.appendChild(r.hfill); box.appendChild(r.hbar);
    top.rep = r;
  }
  function updateTabBadges() {
    var s = st(), up = 0, ce = 0;
    D.upgrades.forEach(function (u) { if (E.upgradeAvailable(u) && s.money >= (u.cost || 0)) up++; });
    D.ceos.forEach(function (c) { if (E.canHire(c) && s.money >= (c.cost || 0)) ce++; });
    var nl = E.nextLevel();
    var map = { upgrades: up, ceos: ce, company: nl && s.money >= nl.cost ? 1 : 0, research: KI.research ? KI.research.affordable() : 0, exit: (E.prestigeGain() >= Math.max(1, Math.ceil(s.investors * 0.25)) || (KI.singularity && (KI.singularity.canDo() || KI.singularity.affordable() > 0))) ? 1 : 0, office: KI.office.affordable() > 0 ? 1 : 0 };
    for (var k in map) setT(tabBadge[k], map[k] ? '!' : '');
    var TU = KI.tutorial;
    TABS.forEach(function (t) {
      if (t.id === 'options') return;
      var open = TU ? TU.tabUnlocked(t.id) : true, nw = TU ? TU.tabIsNew(t.id) : false;
      tabBtns[t.id].style.display = open ? '' : 'none';
      setCls(tabBtns[t.id], 'new', open && nw && cur !== t.id);
    });
    if (tabBtns[cur] && tabBtns[cur].style.display === 'none') U.setTab('ais');
  }

  U.newsQueue = [];
  U.pushNews = function (t) { U.newsQueue.push(t); if (U.newsQueue.length > 4) U.newsQueue.shift(); };
  function nextNews() {
    var el = top.news, pool = D.news.length ? D.news : ['Token Tycoon: No news today. That is the news.'];
    el.textContent = U.newsQueue.length ? U.newsQueue.shift() : pool[Math.floor(Math.random() * pool.length)];
    el.style.animation = 'none'; void el.offsetWidth;
    var track = el.parentNode.clientWidth || 600;
    var dur = Math.max(12, (el.textContent.length * 11 + track) / 55);
    el.style.animation = 'ticker ' + dur.toFixed(1) + 's linear 1';
  }

  /* ---------- HUD (Stufe, naechste Stufe, Erweitern) ---------- */
  function buildHud() {
    var box = $('hud'); if (!box) return;
    hud.lv = h('div', 'hud-lv', '');
    var bw = h('div', 'hud-barw'), bar = h('div', 'bar mini');
    hud.fill = h('div', 'fill');
    bar.appendChild(hud.fill); bw.appendChild(bar);
    hud.btn = btn('', 'gold small', function () { fx(E.levelUp()); U.update(); });
    box.appendChild(hud.lv); box.appendChild(bw); box.appendChild(hud.btn);
    hud.deal = $('deal-chip');
    if (hud.deal) { hud.deal.style.display = 'none'; hud.deal.addEventListener('click', function () { if (!KI.tutorial || KI.tutorial.tabUnlocked('exit')) U.setTab('exit'); }); }
    hud.inv = $('inv-chip');
    if (hud.inv) { hud.inv.style.display = 'none'; hud.inv.addEventListener('click', function () { if (!KI.tutorial || KI.tutorial.tabUnlocked('exit')) U.setTab('exit'); }); }
  }
  /** v0.13: HUD-Chip "Investoren" (ab 1 Investor), Langtext im title. */
  function updateInvChip(s) {
    var c = hud.inv; if (!c) return;
    var on = s.investors > 0;
    if (c._on !== on) { c._on = on; c.style.display = on ? '' : 'none'; }
    if (!on) return;
    var pct = Math.round(s.investors * E.fx().invPower * 100);
    setT(c, '👥 ' + s.investors + ' · +' + pct + '%');
    c.title = 'Investors: ' + s.investors + ' (revenue +' + pct + '%). Click: Exit tab';
  }
  /** v0.17: HUD-Chip des gewaehlten Term Sheets (Kaeufer + Bonus), Klick = Exit-Tab. */
  function updateDealChip() {
    var c = hud.deal; if (!c) return;
    var d = KI.deals ? KI.deals.active() : null, t = d ? '🤝 ' + KI.deals.shortText(d) : '';
    if (c._on !== !!d) { c._on = !!d; c.style.display = d ? '' : 'none'; }
    if (!d) return;
    setT(c, t); c.title = KI.deals.fullText(d) + '. Click: Exit tab';
  }
  function updateHud() {
    if (!hud.lv) return;
    var s = st(), nl = E.nextLevel(), c = nl ? Number(nl.cost) || 1 : 1;
    var lt = 'LEVEL ' + s.level + ' · ' + E.levelName(s.level) + (nl ? ' ▸ ' + nl.name : ' (max)');
    setT(hud.lv, lt); hud.lv.title = lt + (nl ? ' · ' + fmt(s.money) + ' / ' + fmt(c) : '');
    var pct = nl ? Math.max(0, Math.min(100, s.money / c * 100)) : 100, w = Math.round(pct);
    if (hud.w !== w) { hud.w = w; hud.fill.style.width = w + '%'; }
    setT(hud.btn, nl ? 'Expand ' + fmt(c) : 'MAX');
    setDis(hud.btn, !nl || s.money < c);
    var showBtn = !!nl && s.money >= 0.5 * c; // nur wenn bezahlbar oder ab 50 %
    if (hud.shown !== showBtn) { hud.shown = showBtn; hud.btn.style.display = showBtn ? '' : 'none'; }
  }

  /* ---------- KI-Uebersicht unter der Szene ---------- */
  function buildOverview() {
    var box = $('overview'); if (!box) return;
    ov.box = box; ov.shown = true;
    ov.title = h('div', 'ov-title', 'YOUR AIs');
    ov.grid = h('div', 'ov-grid');
    box.appendChild(ov.title); box.appendChild(ov.grid);
    ovSig = ''; ovCards = {};
  }
  function updateOverview() {
    if (!ov.grid) return;
    var s = st(), owned = D.ais.filter(function (d) { var a = s.ais[d.id]; return a && a.n > 0 && E.unlocked(d.id); });
    var sig = owned.map(function (d) { return d.id; }).join(',');
    if (sig !== ovSig) {
      ovSig = sig; ovCards = {}; ov.grid.innerHTML = '';
      if (!owned.length) ov.grid.appendChild(h('div', 'ov-empty', 'No AI bought yet.'));
      owned.forEach(function (d) {
        var it = h('div', 'ov-item'), main = h('div', 'ov-main'), nm = h('div', 'ov-name', ''), cnt = h('b', '', '');
        var bar = h('div', 'bar'), fill = h('div', 'fill');
        var ic = P.element(d.sprite || ('ai_' + d.id), 2);
        nm.appendChild(h('span', '', d.name + ' ')); nm.appendChild(cnt);
        bar.appendChild(fill); main.appendChild(nm); main.appendChild(bar);
        it.appendChild(ic); it.appendChild(main);
        it.title = d.name + ' (click: start cycle)';
        it.addEventListener('click', function () { if (E.startCycle(d.id) && KI.audio) KI.audio.click(); });
        ov.grid.appendChild(it);
        ovCards[d.id] = { cnt: cnt, fill: fill, w: -1 };
      });
    }
    owned.forEach(function (d) { var o = ovCards[d.id]; if (o) setT(o.cnt, '×' + KI.fmtInt(s.ais[d.id].n)); });
  }

  /* ---------- Liga (Zielkarte + Kurzliste in der Zentrale) ---------- */
  var lg = {};
  function buildLeagueBox() {
    var box = $('hq-league'); if (!box) return;
    lg.box = box; lg.rows = [];
    box.appendChild(h('div', 'ov-title', 'LEAGUE'));
    lg.info = h('div', 'ov-empty', ''); box.appendChild(lg.info);
    lg.list = h('div', 'lg-short'); box.appendChild(lg.list);
  }
  function updateLeague() {
    var s = st(), rows = KI.league && KI.league.rows ? KI.league.rows() : [], ll = $('league-line');
    var open = s.level >= 1 && rows.length > 0;
    if (ll) { ll.style.display = open ? '' : 'none'; if (open) { setT(ll, '🏆 ' + KI.league.rank() + '/' + rows.length); ll.title = 'League: rank ' + KI.league.rank() + ' of ' + rows.length + ' (click: League tab)'; } }
    if (!lg.box || view !== 'hq') return;
    setT(lg.info, open ? 'Rank ' + KI.league.rank() + ' of ' + rows.length + ' · Revenue ×' + String(KI.league.mult()) : 'The league opens with the ' + E.levelName(2) + '.');
    while (lg.rows.length < rows.length && lg.rows.length < 8) { var r = h('div', 'lg-srow', ''); lg.list.appendChild(r); lg.rows.push(r); }
    lg.rows.forEach(function (r, i) {
      var x = open ? rows[i] : null;
      r.style.display = x ? '' : 'none';
      if (x) { setT(r, '#' + (i + 1) + '  ' + (x.me ? x.name + ' (YOU)' : x.name) + '  ' + fmt(x.score, 0)); setCls(r, 'me', x.me); }
    });
  }

  /* ---------- Ansicht BUERO / ZENTRALE ---------- */
  var view = 'office';
  U.view = function () { return view; };
  /** Tab-Reihenfolge der Leiste (ohne Optionen) und Freischaltung, fuer Tastenkuerzel. */
  U.tabOrder = function () { return TABS.filter(function (t) { return t.id !== 'options'; }).map(function (t) { return t.id; }); };
  U.tabOpen = function (id) { return !KI.tutorial || KI.tutorial.tabUnlocked(id); };
  /** Menge setzen: Boerse = stockAmt, sonst buyAmt. */
  U.setAmt = function (a) {
    var s = st().settings;
    if (cur === 'market') s.stockAmt = a; else s.buyAmt = a;
    U.update();
  };
  U.setView = function (v) {
    v = v === 'hq' ? 'hq' : 'office';
    view = v;
    if (st() && st().settings) st().settings.view = v;
    if (document.body && document.body.classList) document.body.classList.toggle('view-hq', v === 'hq');
    var b1 = $('vs-office'), b2 = $('vs-hq'), dot = $('vs-dot');
    if (b1) b1.classList.toggle('sel', v === 'office');
    if (b2) b2.classList.toggle('sel', v === 'hq');
    if (v === 'hq' && dot) dot.style.display = 'none';
    ovSig = '';
    U.update();
  };
  /** Neue Chat-Zeile: Punkt auf "HQ", solange die Szene vorn ist. */
  U.chatNote = function () { var dot = $('vs-dot'); if (dot && view !== 'hq') dot.style.display = 'inline-block'; };

  /* ---------- Update ---------- */
  U.update = function () {
    if (!top.money) return;
    ensureBuilt(cur);
    if (KI.tutorial) KI.tutorial.update();
    updateTop(); updateTabBadges(); updateHud(); updateLeague();
    if (KI.chron) KI.chron.update();
    if (KI.ctx) KI.ctx.update();
    pumpBanner();
    if (KI.deals) KI.deals.pump(); // v0.17: SOLD-Modal wartet in der Warteschlange
    if (view === 'hq') { updateReport(); updateOverview(); if (KI.graph) KI.graph.update(); }
    switch (cur) {
      case 'ais': updateAis(); if (panels.ais.firstChild && panels.ais.firstChild._refresh) panels.ais.firstChild._refresh(); break;
      case 'upgrades': updateUpgrades(); break;
      case 'ceos': updateCeos(); break;
      case 'company': updateCompany(); break;
      case 'market': updateMarket(); if (mk.amt) mk.amt._refresh(); break;
      case 'research': KI.research.update(); break;
      case 'league': KI.league.update(); break;
      case 'challenges': KI.challenges.update(); break;
      case 'office': KI.office.update(); break;
      case 'exit': updateExit(); break;
      case 'options': updateOptions(); break;
    }
  };

  U.init = function () {
    D = KI.DATA; E = KI.eco; M = KI.market; P = KI.pixel; fmt = KI.fmt;
    top = {
      company: $('company-name'), money: $('money'), income: $('income'),
      chall: $('chall-badge'), mute: $('btn-mute'), music: $('btn-music'), news: $('ticker-text')
    };
    buildTabs(); buildReport(); buildHud(); (function () { var ll = $('league-line'); if (ll) ll.addEventListener('click', function () { if (!KI.tutorial || KI.tutorial.tabUnlocked('league')) U.setTab('league'); }); })(); buildOverview(); buildLeagueBox(); buildMoneyFx();
    mf.shown = -1; setT(top.money, fmt(st().money)); applyFx();
    $('vs-office').addEventListener('click', function () { U.setView('office'); });
    $('vs-hq').addEventListener('click', function () { U.setView('hq'); });
    view = st().settings && st().settings.view === 'hq' ? 'hq' : 'office';
    if (document.body && document.body.classList) document.body.classList.toggle('view-hq', view === 'hq');
    $('vs-office').classList.toggle('sel', view === 'office'); $('vs-hq').classList.toggle('sel', view === 'hq');
    $('btn-mute').addEventListener('click', function () { KI.audio.setMuted(!st().settings.mute); U.update(); });
    if (top.music) top.music.addEventListener('click', function () { KI.audio.setMusic(!KI.audio.musicOn()); U.update(); });
    $('btn-opt').addEventListener('click', function () { U.setTab(cur === 'options' ? 'ais' : 'options'); });
    $('btn-save').addEventListener('click', function () { KI.S.save(); U.toast('Saved.'); });
    top.news.addEventListener('animationend', nextNews);
    nextNews();

    KI.on('achievement', function (a) { U.toast('Achievement: ' + (a.name || a.id), 'gold'); });
    KI.on('ceohired', function (d) { var c = E.ceo(d.id); U.toast('New CEO: ' + (c ? c.name : d.id), 'gold'); });
    KI.on('levelup', function (d) { // Banner + Szene statt Toast; Rebuild Sprint (v0.17): Wiederholungen nur Toast, alte Hoechststufe = Rekord-Banner
      stale.ais = false;
      if (d && d.repeat) { U.toast('▲ Level ' + d.level + ' · ' + mmss(d.time), ''); if (KI.audio && KI.audio.upgrade) KI.audio.upgrade(); return; }
      if (d && d.back) {
        U.banner('BACK AT LEVEL ' + d.level, 'Rebuilt in ' + mmss(d.time) + (d.record ? ' · new record!' : (d.best > 0 ? ' · best ' + mmss(d.best) : '')));
        if (d.record) { if (KI.audio && KI.audio.milestone) KI.audio.milestone(); if (P.flashGold) P.flashGold(); } else if (KI.audio && KI.audio.upgrade) KI.audio.upgrade();
        return;
      }
      celebrate(d.level); if (P.levelup) P.levelup();
    });
    KI.on('buy', function (d) { // Kauf: Karte blitzt weiss -> gold
      var c = aiCards[d.id];
      if (!c || cur !== 'ais') return;
      c.root.classList.remove('bought'); void c.root.offsetWidth; c.root.classList.add('bought');
      window.clearTimeout(mf.bt[d.id]);
      mf.bt[d.id] = window.setTimeout(function () { c.root.classList.remove('bought'); }, 350);
    });
    KI.on('milestone', function (d) {
      var nm = String(E.aiName(d.id) || d.id).split(' ')[0];
      U.toast(nm + ' ×' + d.at + ': ' + (d.kind === 'speed' ? 'Speed ×2!' : 'Revenue ×2!'), 'gold');
    });
    KI.on('event', function (ev) { U.toast(ev.text || ev.id, 'event'); });
    KI.on('statereplaced', function () { invalidateAll(); mkSig = ''; ovSig = ''; mf.reset = true; applyFx(); U.setView(st().settings && st().settings.view); });
    KI.on('research', function (d) { U.toast('Researched: ' + (d.node && d.node.name || d.id), 'gold'); if (KI.audio && KI.audio.upgrade) KI.audio.upgrade(); });
    KI.on('rivalrelease', function (d) {
      var t = d.name + ' releases ' + (d.model || 'a new model') + '!' + (d.quote ? ' ' + d.quote : '');
      if (!KI.tutorial || KI.tutorial.tabUnlocked('league')) U.toast(d.name + ': ' + (d.model || 'new model') + ' (+' + KI.fmt(d.jump, 0) + ' points)', 'event');
      U.pushNews(t);
    });
    KI.on('leaguerank', function (d) {
      var t = d.up ? 'You overtook a rival: league rank ' + d.to + '!' : 'Overtaken! You drop to league rank ' + d.to + '.';
      if (!KI.tutorial || KI.tutorial.tabUnlocked('league')) U.toast(t, d.up ? 'gold' : 'event');
      U.pushNews(t);
    });
    KI.on('promotion', function (d) { if (d && d.id) { promoQ.push(d); if (promoQ.length > 40) promoQ.shift(); } });
    KI.on('statereplaced', function () { promoQ.length = 0; });
    KI.on('renamed', function () { top.company._v = null; });

    U.setTab('ais');
  };
})();
