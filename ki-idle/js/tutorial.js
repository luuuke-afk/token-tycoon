/* Token Tycoon - tutorial.js: Einfuehrung mit Maskottchen TOKI (v0.5)
 * Schrittweise freigeschaltete Tabs, "Naechstes Ziel"-Leiste (#goal), Spotlight-Schritte und Kontext-Tipps.
 * Zustand: KI.state.tutorial = { step, off, tips, tabs, seen } (siehe state.js). */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var T = KI.tutorial = {};

  function st() { return KI.state; }
  function E() { return KI.eco; }
  function ui() { return KI.ui; }
  function D() { return KI.DATA || {}; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function qs(sel) { try { return document.querySelector(sel); } catch (e) { return null; } }
  function tu() { var s = st(); if (!s.tutorial) s.tutorial = KI.S.freshTutorial(); return s.tutorial; }
  function ai(id) { var a = st().ais[id]; return a ? a.n : 0; }
  function eraEarned(s) { return Math.max(0, s.totalEarned - (s.sgBase || 0)); }
  function frac(a, b) { return b > 0 ? Math.max(0, Math.min(1, a / b)) : 0; }
  function curTab() { return ui() && ui().tab ? ui().tab() : 'ais'; }

  /* ---------- Tabs schrittweise freischalten ---------- */
  function lvl1(s) { return s.level >= 1; }
  var TAB_RULES = {
    ais: function () { return true; },
    office: function (s) { return s.totalEarned >= 2500; },
    company: function (s) { return s.runEarned >= 5000 || s.level >= 1; },
    ceos: function (s) { return s.totalEarned >= 25000; },
    upgrades: lvl1, market: lvl1, research: lvl1,
    league: function (s) { return s.level >= 2; },
    challenges: function (s) { return s.prestigeCount >= 1; },
    exit: function (s) { return eraEarned(s) >= 2e15 || s.prestigeCount >= 1 || (s.singularities || 0) >= 1 || s.level >= 4; }
  };
  var TAB_NAME = { upgrades: 'Upgrades', ceos: 'CEOs', company: 'Firm', market: 'Stocks', research: 'Lab', league: 'League', challenges: 'Challenges', office: 'Office', exit: 'Exit' };

  /* ---------- Schritte ---------- */
  var STEPS = [
    { id: 't_hallo', when: function () { return true; }, sel: '.card.ai[data-ai="mini"]', tab: 'ais',
      text: 'Beep! I’m TOKI, your mascot. This is Paperclip Pete 97, our entire company capital. Click him and he’ll crunch numbers and spit out money. Hopefully.',
      doneOn: 'cycle', done: function (s) { return s.cycles > 0; } },
    { id: 't_ziel', when: function () { return true; }, sel: '#goal',
      text: 'Ka-ching! Your next goal always shows up here. I wrote it down because Pete forgets everything instantly.',
      doneOn: 'next', done: function () { return false; } },
    { id: 't_kauf', when: function (s) { return s.money >= E().aiCost('mini', 1); }, sel: '.card.ai[data-ai="mini"] .btn.green', tab: 'ais',
      text: 'More Petes = more unsolicited advice = more revenue. That’s how the industry works. Buy another one!',
      doneOn: 'buy', evId: 'mini', done: function () { return ai('mini') >= 2; } },
    { id: 't_zweite', when: function (s) { return s.money >= 60; }, sel: '.card.ai[data-ai="chat"] .btn.green', tab: 'ais',
      text: 'Time for backup: ChattyGBT. Slower, but she chats in premium quality.',
      doneOn: 'buy', evId: 'chat', done: function () { return ai('chat') >= 1; } },
    { id: 't_auto', when: function (s) { return s.money >= E().autoCost('mini'); }, sel: '.card.ai[data-ai="mini"] .btn.cyan', tab: 'ais',
      text: 'Your clicking finger looks tired. With autopilot, Pete crunches on his own, even at night, even without purpose.',
      doneOn: 'auto', evId: 'mini', done: function () { var a = st().ais.mini; return !!(a && a.auto); } },
    { id: 't_erweitern', when: function (s) { var n = E().nextLevel(); return !!n && s.money >= 0.5 * (Number(n.cost) || 0); }, sel: ['#hud .btn', '#hud'],
      text: 'The garage is bursting at the seams. Off to the Back-Yard Office: more revenue, new AIs and an actual window!',
      doneOn: 'levelup', done: function (s) { return s.level >= 1; } },
    { id: 't_upgrade', when: function (s) { return firstUpgradeCost() > 0 && s.money >= firstUpgradeCost(); }, sel: '.card.up .btn.green', tab: 'upgrades',
      text: 'Upgrades multiply everything. It’s not a trick, it’s math. Okay, a little bit of a trick.',
      doneOn: 'upgrade', done: function (s) { return anyKey(s.upgrades); } }
  ];
  function anyKey(o) { for (var k in o) if (o[k]) return true; return false; }
  /** Preis des guenstigsten freigeschalteten, noch nicht gekauften Upgrades (0 = keins). */
  function firstUpgradeCost() {
    var best = 0;
    (D().upgrades || []).forEach(function (u) {
      if (!E().upgradeAvailable(u)) return;
      var c = Number(u.cost) || 0;
      if (!best || c < best) best = c;
    });
    return best;
  }

  /* ---------- Kontext-Tipps ---------- */
  var TIPS = [
    { id: 'tip_ceos', tab: 'ceos', sel: '.card.ceo', text: 'CEOs cost a lot but double everything. Plus they wander the office saying ‘synergy’.' },
    { id: 'tip_company', tab: 'company', sel: '.card.lv:not(.done)', text: 'Every level: bigger room, more revenue, new AIs. The landlord is happy too.' },
    { id: 'tip_market', tab: 'market', sel: '.mk-row:not(.mk-head)', text: 'Buy low, sell high. I did it the other way around, which is why I’m a mascot.' },
    { id: 'tip_research', tab: 'research', sel: '.rs-tree', text: 'Research costs no dollars, just research points. And nerves. Pick a node.' },
    { id: 'tip_league', tab: 'league', sel: '.lg-list', text: 'Rivals keep shipping new models. Overtake them! Benchmarks never lie. Almost never.' },
    { id: 'tip_office', tab: 'office', sel: '.card.deco', text: 'Decor gives permanent bonuses and even survives an exit. Coffee machine first, please.' },
    { id: 'tip_exit', tab: 'exit', sel: '.card.exit .btn.gold', text: 'Exit: sell the company, start over in the garage, keep the investors. Sounds like giving up, but it’s strategy.' },
    { id: 'tip_challenges', tab: 'challenges', sel: '.card.ch', text: 'A run with nasty rules, but a reward forever. Like a tax return, just with a trophy.' },
    { id: 'tip_ipo', tab: 'market', when: function (s) { return !!KI.ipo && s.level >= KI.ipo.minLevel; }, sel: '.ipo-box', text: 'IPO! Shares for cash. Afterwards shareholders want growth every quarter. Every. Quarter.' },
    { id: 'tip_halluc', event: 'halluc', sel: '.halluc-pop', text: 'An AI is hallucinating! Fix it fast, or it’ll be in the Token Courier tomorrow.' },
    { id: 'tip_overheat', when: function () { return !!(KI.office && KI.office.overheated()); }, sel: '#scene-focus', view: 'office', text: 'A rack is glowing! Click it to cool it down, or the AI takes 30 seconds of heat leave.' },
    { id: 'tip_visitor', when: function () { var v = KI.office && KI.office.visitor(); return !!(v && !v.clicked); }, sel: '#scene-focus', view: 'office', text: 'Visitor! Click the figure: investors, press and interns bring bonuses.' },
    { id: 'tip_lab_gift', tab: 'research', event: 'labgift', sel: '.rs-slider', text: 'Research costs no dollars, just research points. I slipped you 5 RP and set the slider to 10%.' },
    { id: 'tip_exit_ready', event: 'exitready', sel: '.tab[data-tab="exit"]', text: function () {
      var a = E().exitAdvice(), p = Math.round(a.gain * E().fx().invPower * 100);
      return 'Psst! An exit now brings +' + a.gain + ' investors, +' + p + '% revenue forever. The garage awaits, this time with a tailwind.';
    } },
    { id: 'tip_plateau', event: 'plateau', sel: '.tab[data-tab="exit"]', text: 'Two profit warnings. When nothing grows anymore, an exit is the faster way up.' },
    { id: 'tip_singularity', when: function () { return !!(KI.singularity && KI.singularity.unlocked()); }, sel: '.card.sg-card', at: 'exit', text: 'Singularity unlocked. Resets almost everything, gives cores. I’m a little scared. Click anyway.' }
  ];
  TIPS.push({ id: 'tip_chron', view: 'office', sel: '#chron-line', when: function () { return !!(KI.chron && KI.chron.lineVisible && KI.chron.lineVisible()); },
    text: function () { return (D().chronicleTips && D().chronicleTips.chron) || 'The company chronicle: 12 chapters with 3 tasks each. Done stays done, and there are rewards on top.'; } });
  var TIPBY = {}; TIPS.forEach(function (t) { TIPBY[t.id] = t; });

  /* ---------- Naechstes Ziel ---------- */
  function mini() { return st().ais.mini; }
  var GOALS = [
    { text: 'Click Paperclip Pete', sel: '.card.ai[data-ai="mini"]', tab: 'ais',
      done: function (s) { return s.cycles > 0; }, pct: function () { return 0; } },
    { text: 'Own 5 Paperclip Petes', sel: '.card.ai[data-ai="mini"] .btn.green', tab: 'ais',
      done: function () { return ai('mini') >= 5; }, pct: function () { return ai('mini') / 5; } },
    { text: 'Buy a ChattyGBT', sel: '.card.ai[data-ai="chat"] .btn.green', tab: 'ais',
      done: function () { return ai('chat') >= 1; }, pct: function (s) { return frac(s.money, E().aiCost('chat', 1)); } },
    { text: 'Unlock the autopilot', sel: '.card.ai[data-ai="mini"] .btn.cyan', tab: 'ais',
      done: function () { return E().isAuto('mini') || !!(mini() && mini().auto); }, pct: function (s) { return frac(s.money, E().autoCost('mini')); } },
    { text: 'Expand to the Back-Yard Office', sel: ['#hud .btn', '#hud'],
      done: function (s) { return s.level >= 1; }, pct: function (s) { var n = E().nextLevel(); return n ? frac(s.money, Number(n.cost) || 0) : 1; },
      eta: function (s) { var n = E().nextLevel(); return n ? etaText(etaSecs(n.cost, s)) : ''; } },
    { text: 'Hire your first CEO', sel: '.card.ceo .btn.gold', tab: 'ceos',
      done: function () { return E().hiredCount() > 0; },
      pct: function (s) { var c = (D().ceos || [])[0]; return c ? frac(s.money, Number(c.cost) || 0) : 0; } },
    { text: 'Buy your first upgrade', sel: '.card.up .btn.green', tab: 'upgrades',
      done: function (s) { return anyKey(s.upgrades); }, pct: function (s) { var c = firstUpgradeCost(); return c ? frac(s.money, c) : 0; } },
    { text: 'Own 25 Paperclip Petes', sel: '.card.ai[data-ai="mini"] .btn.green', tab: 'ais',
      done: function () { return ai('mini') >= 25; }, pct: function () { return ai('mini') / 25; } }
  ];
  /** Sekunden bis zum Preis bei aktuellem Einkommen (0 = schon bezahlbar, Infinity = kein Einkommen). */
  function etaSecs(cost, s) {
    var c = Number(cost) || 0;
    if (s.money >= c) return 0;
    var inc = E().income();
    return inc > 0 ? (c - s.money) / inc : Infinity;
  }
  function etaText(sec) {
    if (!isFinite(sec) || sec <= 0) return '';
    if (sec < 60) return '< 1 min';
    var m = Math.round(sec / 60);
    if (m < 120) return '≈ ' + m + ' min';
    var h = Math.round(sec / 3600);
    return h < 48 ? '≈ ' + h + ' h' : '';
  }
  /** Exit-Ziel (nur nach allen GOALS und fertiger Einfuehrung; null = nicht zeigen). */
  function exitGoalNew(s) {
    var t = tu();
    if (!(t.off || t.step >= STEPS.length)) return null; // nie waehrend Tutorial-Schritten
    var a = E().exitAdvice(), base = { sel: '.card.exit .btn.gold', tab: 'exit' };
    if (a.gain >= 1) {
      if (a.worth) { base.text = 'Exit pays off: +' + a.gain + ' investors (+' + Math.round(a.gain * E().fx().invPower * 100) + '% revenue)'; base.pct = 100; base.worth = true; }
      else { base.text = 'Prepare exit: +' + a.gain + ' of +' + a.target + ' investors'; base.pct = Math.round(frac(a.gain, a.target) * 100); }
      return base;
    }
    if (s.level >= 4 && !(s.prestigeCount >= 1) && !(s.investors >= 1)) { var g = exitGoal(s); g.text = 'First investor'; return g; }
    return null;
  }
  function exitGoal(s) {
    var need = Math.pow((s.invBase || 0) + E().prestigeBase() + 1, 5) * 2e16;
    return { text: 'Next investor (exit)', pct: Math.round(frac(eraEarned(s), need) * 100), sel: '.card.exit .btn.gold', tab: 'exit' };
  }
  /** { text, pct (0..100), sel, tab } des ersten unerfuellten Ziels. */
  T.goal = function () {
    var s = st(), i, g;
    for (i = 0; i < GOALS.length; i++) {
      g = GOALS[i];
      if (!g.done(s)) return { text: g.text, pct: Math.round(Math.max(0, Math.min(1, g.pct(s))) * 100), sel: g.sel, tab: g.tab, eta: g.eta ? g.eta(s) : '' };
    }
    var nl = E().nextLevel(), es = nl ? etaSecs(nl.cost, s) : Infinity;
    if (!nl || es > 900) { var eg = exitGoalNew(s); if (eg) return eg; } // naechste Stufe > 15 min weg oder fehlt
    if (nl) return { text: 'Expand to ' + nl.name, pct: Math.round(frac(s.money, Number(nl.cost) || 1) * 100), sel: ['#hud .btn', '#hud'], eta: etaText(es) };
    return exitGoal(s);
  };

  /* ---------- Tabs: Freischaltung ---------- */
  T.tabUnlocked = function (id) {
    if (id === 'ais' || id === 'options') return true;
    var t = tu();
    return !!t.tabs[id] || (!!TAB_RULES[id] && TAB_RULES[id](st()));
  };
  T.tabIsNew = function (id) {
    var t = tu();
    return id !== 'ais' && id !== 'options' && !!t.tabs[id] && !t.seen[id];
  };
  T.onTab = function (id) {
    tu().seen[id] = true;
    if (id === 'research') labGift();
  };
  /** Labor-Geschenk: beim ersten Oeffnen +5 FP und Regler auf 10 % (einmal pro Spielstand, Flag s.labGift). */
  function labGift() {
    var s = st();
    if (s.labGift || s.level < 1) return;
    s.labGift = true;
    s.fp = (s.fp || 0) + 5;
    if (!(s.researchShare > 0) && KI.research) KI.research.setShare(0.1);
    tu().tips.tip_research = true; // ersetzt den normalen Labor-Tipp
    enqueue('tip_lab_gift');
  }

  /** Alter Spielstand (vor v0.5): keine Einfuehrung, alle Tipps erledigt, Tabs und "gesehen" nach aktuellen Regeln. */
  T.migrate = function (s) {
    var t = s.tutorial;
    t.step = KI.S.TUT_STEPS; t.off = false; t.tips = {}; t.tabs = {}; t.seen = {};
    TIPS.forEach(function (x) { t.tips[x.id] = true; });
    for (var id in TAB_RULES) if (TAB_RULES[id](s)) { t.tabs[id] = true; t.seen[id] = true; }
  };

  /* ---------- Blase + Spotlight ---------- */
  var root = null, hole = null, arrow = null, bub = null, txt = null, bNext = null, bSkip = null;
  var cur = null;       // { kind: 'step'|'tip'|'point', id, step, sel, tab, text, btn, skippable }
  var queue = [];       // wartende Tipps (ids)
  var manual = false;   // "Tutorial neu starten": jeder Schritt mit "Weiter", kein Auto-Ueberspringen
  var lastEl = null, geo = '', shownKey = '', missRun = 0; // missRun: Gewinnwarnungen in Folge

  function buildDom() {
    root = document.getElementById('tut-root');
    if (!root) { root = el('div'); root.id = 'tut-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    hole = el('div', 'tut-hole'); arrow = el('div', 'tut-arrow', '▼');
    bub = el('div', 'tut-bubble box');
    var av = el('div', 'tut-av');
    if (KI.pixel && KI.pixel.element) av.appendChild(KI.pixel.element('mascot', 3));
    var main = el('div', 'tut-main');
    txt = el('div', 'tut-text', '');
    var row = el('div', 'tut-btns');
    bNext = el('button', 'btn small gold', 'Next'); bNext.type = 'button';
    bSkip = el('button', 'btn small', 'Skip'); bSkip.type = 'button';
    bNext.addEventListener('click', function () { T.next(); });
    bSkip.addEventListener('click', function () { T.skip(); });
    row.appendChild(bNext); row.appendChild(bSkip);
    main.appendChild(txt); main.appendChild(row);
    bub.appendChild(av); bub.appendChild(main);
    root.appendChild(hole); root.appendChild(arrow); root.appendChild(bub);
    root.style.display = 'none';
  }

  function show(item) {
    cur = item; lastEl = null; geo = '';
    txt.textContent = item.text;
    bNext.textContent = item.btn || 'Next';
    bNext.style.display = item.btn ? '' : 'none';
    bSkip.style.display = item.skippable ? '' : 'none';
    root.style.display = '';
    if (item.view && ui() && ui().setView && ui().view && ui().view() !== item.view) ui().setView(item.view); // Ziel in anderer Ansicht: vorher umschalten
  }
  function hide() { cur = null; lastEl = null; geo = ''; if (root) root.style.display = 'none'; }

  function visibleRect(e) {
    if (!e) return null;
    var r = e.getBoundingClientRect();
    return (r.width > 0 && r.height > 0) ? r : null;
  }
  /** Ziel des aktuellen Eintrags: Element im aktuellen Tab, sonst der Tab-Knopf; fehlt alles: null (nur Blase). */
  function target(item) {
    var tab = item.tab || item.at, e;
    if (tab && curTab() !== tab) { e = qs('.tab[data-tab="' + tab + '"]'); return visibleRect(e) ? e : null; }
    var sels = item.sel; if (!sels) return null;
    if (typeof sels === 'string') sels = [sels];
    for (var i = 0; i < sels.length; i++) { e = qs(sels[i]); if (visibleRect(e)) return e; }
    return null;
  }

  T.frame = function () {
    if (!root) return;
    var mr = document.getElementById('modal-root'), paused = !!(mr && mr.firstChild);
    if (!cur || paused) { if (root.style.display !== 'none') root.style.display = 'none'; return; }
    if (root.style.display === 'none') root.style.display = '';
    var e = target(cur), r = e ? e.getBoundingClientRect() : null, vw = window.innerWidth, vh = window.innerHeight;
    if (e && e !== lastEl) { lastEl = e; try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) { /* egal */ } r = e.getBoundingClientRect(); }
    if (!e) lastEl = null;
    var bw = Math.min(380, vw - 16), bh = bub.offsetHeight || 120, bx, by, key;
    var small = KI.layout ? KI.layout.stacked() : vw < 800, rt = document.getElementById('right'), fw = vw;
    if (!small && rt) { var rr = rt.getBoundingClientRect(); if (rr.width > 0 && rr.left > vw / 3) fw = Math.round(rr.left); }
    if (r) {
      var hx = Math.round(r.left - 6), hy = Math.round(r.top - 6), hw = Math.round(r.width + 12), hh = Math.round(r.height + 12);
      key = hx + ',' + hy + ',' + hw + ',' + hh + ',' + bh + ',' + vw + ',' + vh + ',' + fw;
      if (key === geo) return;
      geo = key;
      hole.style.display = ''; hole.style.left = hx + 'px'; hole.style.top = hy + 'px'; hole.style.width = hw + 'px'; hole.style.height = hh + 'px';
      var up = hy > 44;
      arrow.style.display = ''; arrow.textContent = up ? '▼' : '▲'; arrow.className = 'tut-arrow' + (up ? '' : ' below');
      arrow.style.left = Math.round(Math.max(8, Math.min(vw - 28, hx + hw / 2 - 10))) + 'px';
      arrow.style.top = (up ? hy - 28 : hy + hh + 4) + 'px';
      if (small) { bx = 8; by = 8; }
      else {
        bx = Math.max(8, Math.min(fw - bw - 8, hx + hw / 2 - bw / 2));
        if (hx + hw / 2 > fw) { bx = Math.max(8, fw - bw - 16); by = Math.max(8, Math.min(vh - bh - 8, hy + hh / 2 - bh / 2)); } // Ziel in der Seitenleiste: Blase links davon
        else if (hy + hh + bh + 40 < vh) by = hy + hh + 30;       // unter dem Ziel
        else if (hy - bh - 40 > 0) by = hy - bh - 34;         // ueber dem Ziel
        else { by = Math.max(8, Math.min(vh - bh - 8, hy + 20)); bx = (hx + hw / 2 > fw / 2) ? 12 : Math.max(8, fw - bw - 12); }
      }
    } else {
      key = 'none,' + bh + ',' + vw + ',' + vh + ',' + fw;
      if (key === geo) return;
      geo = key;
      hole.style.display = 'none'; arrow.style.display = 'none';
      bx = Math.max(8, (fw - bw) / 2); by = small ? 8 : Math.max(8, vh - bh - 90);
    }
    bub.style.width = bw + 'px'; bub.style.left = Math.round(bx) + 'px'; bub.style.top = Math.round(by) + 'px';
  };

  /* ---------- Ablauf ---------- */
  function finishStep() {
    var t = tu();
    t.step = Math.min(STEPS.length, t.step + 1);
    hide();
    if (t.step >= STEPS.length && ui() && ui().toast) ui().toast('TOKI: Onboarding done. From now on I only speak up when things are on fire.', 'gold');
  }
  function showStep(S) {
    show({ kind: 'step', id: S.id, step: S, sel: S.sel, tab: S.tab, view: S.view, text: S.text, btn: (manual || S.doneOn === 'next') ? 'Next' : null, skippable: true });
  }
  function enqueue(id) {
    var t = tu();
    if (!TIPBY[id] || t.tips[id] || queue.indexOf(id) >= 0 || (cur && cur.id === id)) return;
    queue.push(id);
  }
  function showTip(tp) {
    tu().tips[tp.id] = true;
    show({ kind: 'tip', id: tp.id, sel: tp.sel, tab: null, at: tp.at, view: tp.view, text: typeof tp.text === 'function' ? tp.text() : tp.text, btn: 'OK', skippable: false });
  }
  function pickNext() {
    if (cur) return;
    if (KI.deals && KI.deals.busy && KI.deals.busy()) return; // v0.17: keine Tipps bei offenem/wartendem SOLD-Modal
    var t = tu(), s = st(), i, tp;
    for (i = 0; i < queue.length; i++) { // Tipps zuerst (nur im passenden Tab)
      tp = TIPBY[queue[i]];
      if (!tp.tab || tp.tab === curTab()) { queue.splice(i, 1); showTip(tp); return; }
    }
    if (t.off || t.step >= STEPS.length) return;
    if (!manual) { // bereits erfuellte Schritte still ueberspringen
      while (t.step < STEPS.length && STEPS[t.step].done(s)) t.step++;
      if (t.step >= STEPS.length) return;
    }
    var S = STEPS[t.step];
    if (manual || S.when(s)) showStep(S);
  }

  /** Spotlight auf ein beliebiges Ziel (z. B. "Zeig mir" der Zielleiste). */
  T.point = function (sel, text, tab) {
    if (!root) return;
    show({ kind: 'point', id: 'point', sel: sel, tab: tab, text: text || '', btn: 'OK', skippable: false });
  };
  /** "Weiter" / "OK". */
  T.next = function () {
    if (!cur) return;
    if (cur.kind === 'step') finishStep(); else hide();
  };
  /** "Ueberspringen": Einfuehrung beenden (Tipps bleiben). */
  T.skip = function () { tu().off = true; hide(); };
  /** Opt-Button: bei Schritt 0 neu beginnen, Tipps wieder frei. */
  T.restart = function () {
    var t = tu();
    t.step = 0; t.off = false; t.tips = {};
    manual = true; queue = []; hide();
    if (ui() && ui().setTab) ui().setTab('ais');
  };
  T.active = function () { return !!cur; };
  /** Ein Einfuehrungsschritt (kein Tipp) ist offen: Tastenkuerzel ausser Esc sind gesperrt. */
  T.stepActive = function () { return !!cur && cur.kind === 'step'; };

  /* ---------- Update (aus U.update, ca. 5x/s) ---------- */
  var goalUi = null;
  function updateGoal() {
    if (!goalUi) return;
    var g = T.goal();
    var show = !!g;
    if (goalUi.root.style.display !== (show ? '' : 'none')) goalUi.root.style.display = show ? '' : 'none';
    if (!g) return;
    if (goalUi.t !== g.text) { goalUi.t = g.text; goalUi.text.textContent = g.text; goalUi.text.title = g.text; }
    var pk = g.pct + '|' + (g.eta || '');
    if (goalUi.p !== pk) { goalUi.p = pk; goalUi.fill.style.width = g.pct + '%'; goalUi.lab.textContent = g.pct + '%' + (g.eta ? ' · ' + g.eta : ''); goalUi.root.classList.toggle('ready', g.pct >= 100); }
    goalUi.g = g;
  }
  function buildGoal() {
    var box = document.getElementById('goal');
    if (!box) return;
    box.innerHTML = '';
    var lbl = el('div', 'g-lbl', 'GOAL'), text = el('div', 'g-text', '');
    var bw = el('div', 'g-barw'), bar = el('div', 'bar'), fill = el('div', 'fill'), lab = el('div', 'g-pct', ''); // v0.13: Prozent/ETA NEBEN dem Balken
    bar.appendChild(fill); bw.appendChild(bar);
    var b = el('button', 'btn small', 'Show me'); b.type = 'button';
    box.appendChild(lbl); box.appendChild(text); box.appendChild(bw); box.appendChild(lab); box.appendChild(b);
    goalUi = { root: box, text: text, fill: fill, lab: lab, g: null, t: null, p: -1 };
    b.addEventListener('click', function () { var g = goalUi.g || T.goal(); if (g) T.point(g.sel, g.text, g.tab); });
  }

  T.update = function () {
    if (!root) return;
    var s = st(), t = tu(), id, fresh = [], i, tp;
    for (id in TAB_RULES) { // einmal frei = bleibt frei
      if (!t.tabs[id] && TAB_RULES[id](s)) {
        t.tabs[id] = true;
        if (id === 'ais') t.seen[id] = true; else fresh.push(TAB_NAME[id] || id);
      }
    }
    if (fresh.length && ui() && ui().toast) ui().toast(fresh.length === 1 ? 'TOKI: New area: ' + fresh[0] + '!' : 'TOKI: New areas: ' + fresh.join(', ') + '!', 'gold');
    var tab = curTab();
    for (i = 0; i < TIPS.length; i++) { // Tipps ohne Ereignis: Tab offen und/oder Bedingung erfuellt
      tp = TIPS[i];
      if (t.tips[tp.id] || tp.event) continue;
      if (tp.tab && tp.tab !== tab) continue;
      if (tp.when && !tp.when(s)) continue;
      enqueue(tp.id);
    }
    if (cur && cur.kind === 'step' && !manual && cur.step.doneOn !== 'next' && cur.step.done(s)) finishStep();
    var gl = T.goal();
    if (gl && gl.worth) enqueue('tip_exit_ready');
    pickNext();
    updateGoal();
  };

  function onEvent(name, d) {
    if (!cur || cur.kind !== 'step' || manual) return;
    var S = cur.step;
    if (S.doneOn !== name) return;
    if (S.evId && !(d && d.id === S.evId)) return;
    finishStep();
  }

  T.init = function () {
    buildDom(); buildGoal();
    ['cycle', 'buy', 'auto', 'levelup', 'upgrade'].forEach(function (n) { KI.on(n, function (d) { onEvent(n, d); }); });
    KI.on('halluc', function (d) { if (!d || !d.lucky) enqueue('tip_halluc'); });
    KI.on('quarter', function (d) { if (d && d.ok) missRun = 0; else if (++missRun >= 2) enqueue('tip_plateau'); });
    KI.on('statereplaced', function () { hide(); queue = []; manual = false; missRun = 0; if (goalUi) goalUi.p = -1; });
    T.update();
  };
})();
