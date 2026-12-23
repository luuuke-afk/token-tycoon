/* Token Tycoon - chron.js: Firmenchronik (v0.10)
 * 12 Kapitel mit je 3 Aufgaben (rasten ein), Belohnung in Sekunden Einkommen, Pokal fuers Regal,
 * Ziel-Karten-Zeile #chron-line, Box #hq-chron in der ZENTRALE, Abspann + Legenden-Sterne.
 * Daten: KI.DATA.chronicle / chronicleFinale / chronicleTips (js/data-v6.js) - alles optional, Fallbacks eingebaut.
 * Zustand: KI.state.chron = { i, got[], log[{i,pt}], best, peak, stars, leg, fin, mig } */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var C = KI.chron = {};
  var N = 12;
  var SHAPES = ['cup', 'star', 'disk', 'rocket', 'gem', 'chip'];
  var TYPES = ['ai_count', 'ai_all', 'level', 'runEarned', 'totalEarned', 'cycles', 'ceos', 'trades', 'stockProfit', 'prestige', 'money', 'research', 'league_rank',
    'halluc_fixed', 'chat', 'ipo', 'quarters_beat', 'challenges', 'skins', 'achievements', 'singularity', 'cores_spent', 'deco', 'visitors', 'overheat_fixed',
    'investors', 'perks', 'chapters', 'stars'];
  var MONEY = { runEarned: 1, totalEarned: 1, money: 1, stockProfit: 1 };
  var MIG_CAP = 1800;

  function T(type, value, target) { var o = { type: type, value: value }; if (target) o.target = target; return o; }
  /* Verbindliche Aufgaben/Belohnungen (DESIGN.md v0.10); Daten aus data-v6.js duerfen sie nur mit gueltigen Werten ersetzen. */
  var DEF = [
    { tasks: [T('level', 1), T('ceos', 1), T('research', 1)], secs: 60 },
    { tasks: [T('level', 2), T('deco', 3), T('ai_count', 10, 'agent')], secs: 90 },
    { tasks: [T('level', 3), T('ipo', 1), T('research', 5)], secs: 120 },
    { tasks: [T('level', 5), T('league_rank', 1), T('quarters_beat', 5)], secs: 150 },
    { tasks: [T('prestige', 1), T('investors', 5), T('halluc_fixed', 10)], secs: 180 },
    { tasks: [T('prestige', 2), T('challenges', 1), T('research', 10)], secs: 240 },
    { tasks: [T('quarters_beat', 20), T('level', 6), T('investors', 50)], secs: 300 },
    { tasks: [T('investors', 150), T('visitors', 25), T('prestige', 6)], secs: 360 },
    { tasks: [T('ceos', 8), T('prestige', 7), T('research', 20)], secs: 420 },
    { tasks: [T('investors', 1000), T('deco', 10), T('achievements', 45)], secs: 480 },
    { tasks: [T('singularity', 1), T('perks', 4), T('challenges', 3)], secs: 540 },
    { tasks: [T('singularity', 4), T('perks', 12), T('challenges', 6)], secs: 600 }
  ];

  function st() { return KI.state; }
  function E() { return KI.eco; }
  function D() { return KI.DATA || {}; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(Math.round(n)); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function cs() {
    var s = st();
    if (!s.chron || typeof s.chron !== 'object') s.chron = KI.S.freshChron();
    if (!Array.isArray(s.chron.got)) s.chron.got = [];
    if (!Array.isArray(s.chron.log)) s.chron.log = [];
    return s.chron;
  }
  function tips() { return D().chronicleTips || {}; }
  function ui() { return KI.ui; }
  function introDone() { var t = st().tutorial; return !t || t.off || t.step >= KI.S.TUT_STEPS; }
  function validHex(c) { return typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c); }

  /* ---------- Kapitel (Daten + Fallback) ---------- */
  var chCache = null, chSrc = null;
  function validTask(t) { return !!t && typeof t === 'object' && TYPES.indexOf(t.type) >= 0 && isFinite(Number(t.value)) && Number(t.value) > 0; }
  function build(k) {
    var list = Array.isArray(D().chronicle) ? D().chronicle : [], id = 'ch' + (k < 9 ? '0' : '') + (k + 1), d = null, j;
    for (j = 0; j < list.length; j++) if (list[j] && list[j].id === id) d = list[j];
    if (!d && list[k] && !list[k].id) d = list[k];
    d = d || {};
    var base = DEF[k], tasks = base.tasks;
    if (Array.isArray(d.tasks) && d.tasks.length >= 1 && d.tasks.length <= 3 && d.tasks.every(validTask)) tasks = d.tasks.map(function (t) { return { type: t.type, value: Number(t.value), target: t.target }; });
    var secs = d.reward && Number(d.reward.secs) > 0 && Number(d.reward.secs) <= 3600 ? Number(d.reward.secs) : base.secs;
    var tr = d.trophy || {};
    return {
      id: id, k: k, title: String(d.title || ('Chapter ' + (k + 1))).slice(0, 40), intro: String(d.intro || '').slice(0, 200), doneText: String(d.doneText || '').slice(0, 160),
      tasks: tasks, secs: secs,
      trophy: { shape: SHAPES.indexOf(tr.shape) >= 0 ? tr.shape : SHAPES[k % SHAPES.length], color: validHex(tr.color) ? tr.color : '#c8a256' }
    };
  }
  function chapter(k) {
    var src = D().chronicle;
    if (!chCache || chSrc !== src) { chCache = []; chSrc = src; }
    if (!chCache[k]) chCache[k] = build(k);
    return chCache[k];
  }
  C.chapter = chapter;
  C.count = N;

  /* ---------- Werte und Fortschritt ---------- */
  function curVal(t) {
    var s = st(), e = E();
    switch (t.type) {
      case 'level': return s.level;
      case 'ceos': return e.hiredCount();
      case 'research': return KI.research ? KI.research.count() : 0;
      case 'deco': return e.decoCount();
      case 'ai_count': var a = s.ais[t.target]; return a ? a.n : 0;
      case 'ipo': return s.ipoCount || 0;
      case 'quarters_beat': return s.quartersBeat || 0;
      case 'prestige': return s.prestigeCount || 0;
      case 'investors': return s.investors || 0;
      case 'halluc_fixed': return s.hFixed || 0;
      case 'challenges': return KI.challenges ? KI.challenges.doneCount() : 0;
      case 'visitors': return s.visitors || 0;
      case 'achievements': return e.achCount();
      case 'perks': return e.perkCount();
      case 'chapters': return cs().i;
      case 'stars': return cs().stars;
      case 'chat': return s.chatCount || 0;
      case 'trades': return s.trades || 0;
      case 'cycles': return s.cycles || 0;
      case 'skins': return KI.skins ? KI.skins.unlockedCount() : 0;
      case 'cores_spent': return s.coresSpent || 0;
      case 'overheat_fixed': return s.ohFixed || 0;
      case 'runEarned': return s.runEarned; case 'totalEarned': return s.totalEarned; case 'money': return s.money; case 'stockProfit': return s.stockProfit;
    }
    return null;
  }
  /** Fortschritt einer Aufgabe 0..1 (Zaehler linear, Geld log10, Singularitaet inkl. Investoren-Weg, sonst 0/1). */
  C.pct = function (cond) {
    if (!cond) return 0;
    var v = Number(cond.value) || 0, s = st();
    if (cond.type === 'singularity') {
      var sg = s.singularities || 0, f = 0;
      if (sg < v && KI.singularity) f = Math.max(0, Math.min(1, KI.singularity.inv() / KI.singularity.cfg().min));
      return Math.max(0, Math.min(1, (Math.min(sg, v) + (sg < v ? f : 0)) / v));
    }
    if (E().check(cond)) return 1;
    var c = curVal(cond);
    if (c == null || !(v > 0)) return 0;
    if (MONEY[cond.type]) return Math.max(0, Math.min(1, Math.log(Math.max(1, c) + 1) / Math.log(v + 1)));
    return Math.max(0, Math.min(1, c / v));
  };

  /** Nachtrag alter Staende: Dinge, die ein Exit zuruecksetzt, gelten nach Exits/Singularitaeten als erreicht (sinnvoll, aber vorsichtig). */
  function inferred(t) {
    var s = st(), ex = s.prestigeCount || 0, sg = s.singularities || 0, v = Number(t.value) || 0;
    switch (t.type) {
      case 'level': return v <= (sg >= 1 ? 7 : ex >= 1 ? 5 : 0);
      case 'ceos': return v <= (sg >= 1 ? 8 : ex >= 1 ? 2 : 0);
      case 'ai_count': return ex >= 1 || sg >= 1;
      case 'league_rank': return sg >= 1;
      case 'research': return sg >= 1 && v <= 20;
      case 'deco': return sg >= 1 && v <= 10;
    }
    return false;
  }
  function taskOk(t, relaxed) { return E().check(t) || (relaxed && inferred(t)); }

  /** Einkommen/s fuer Belohnungen (auch ohne Autopilot ein sinnvoller Wert). */
  function incomeNow() {
    var e = E(), g = e.gross(), s = st();
    if (!(g > 0)) {
      g = 0;
      (D().ais || []).forEach(function (d) { var a = s.ais[d.id]; if (a && a.n > 0 && e.unlocked(d.id)) g += e.profit(d.id) / e.cycleTime(d.id); });
    }
    return g > 0 ? g : 0;
  }

  /* ---------- Kapitel abschliessen ---------- */
  function complete(silent) {
    var c = cs(), def = chapter(c.i);
    c.log.push({ i: c.i, pt: Math.round(st().playTime) });
    while (c.log.length > N) c.log.shift();
    c.i++; c.got = [];
    return def;
  }
  function rewardNow(def) {
    var x = def.secs * incomeNow();
    if (x > 0) E().earn(x);
    return x;
  }
  function stepChapter(relaxed) {
    var c = cs(), def = chapter(c.i), ok = true, t;
    for (t = 0; t < def.tasks.length; t++) {
      if (c.got[t]) continue;
      if (taskOk(def.tasks[t], relaxed)) c.got[t] = true; else ok = false;
    }
    return ok;
  }
  function cascade() {
    var c = cs(), n = 0, secs = 0, def;
    while (c.i < N && stepChapter(true)) { def = complete(true); secs += def.secs; n++; }
    c.mig = false;
    if (n > 0) {
      var x = Math.min(secs, MIG_CAP) * incomeNow();
      if (x > 0) E().earn(x);
      var txt = String(tips().cascade || 'Chronicle caught up: {n} chapters').replace(/\{n\}/g, n);
      if (ui() && ui().toast) ui().toast(txt, 'gold');
      KI.emit('chapter', { cascade: true, n: n });
    }
  }

  /* ---------- Legenden-Modus ---------- */
  function newLeg() {
    var c = cs(), s = st();
    return (c.stars % 2 === 0) ? { type: 'sg', n: (s.singularities || 0) + 1 } : { type: 'run', n: Math.floor(Math.max(0, c.peak || 0, s.runEarned || 0)) }; // run: n = Stand des laufenden Laufs (kein Sofort-Stern)
  }
  function legBase() { var c = cs(); return Math.max(c.best, (c.leg && c.leg.type === 'run' && c.leg.n) || 0, 1e6); }
  function legOk(l) {
    var s = st();
    if (l.type === 'sg') return (s.singularities || 0) >= l.n;
    return s.runEarned >= 2 * legBase();
  }
  C.legPct = function () {
    var c = cs(), l = c.leg, s = st();
    if (!l) return 0;
    if (l.type === 'sg') {
      if ((s.singularities || 0) >= l.n) return 1;
      return KI.singularity ? Math.max(0, Math.min(1, KI.singularity.inv() / KI.singularity.cfg().min)) : 0;
    }
    return Math.max(0, Math.min(1, s.runEarned / (2 * legBase())));
  };
  function legendStep() {
    var c = cs();
    if (!c.leg) c.leg = newLeg();
    if (!legOk(c.leg)) return;
    c.stars++;
    var x = 600 * incomeNow();
    if (x > 0) E().earn(x);
    var txt = String(tips().legendStar || 'Legend star ★{n}').replace(/\{n\}/g, c.stars);
    if (ui() && ui().toast) ui().toast(/★/.test(txt) ? txt : '★' + c.stars + ' ' + txt, 'gold');
    if (KI.audio && KI.audio.milestone) KI.audio.milestone();
    c.leg = newLeg();
    KI.emit('legendstar', { n: c.stars });
  }

  /* ---------- Abspann ---------- */
  var finT = 0;
  function qs(sel) { try { return document.querySelector(sel); } catch (e) { return null; } }
  function finOpen() { return !!qs('.credits'); }
  /** Abspann/Banner nur, wenn nichts anderes im Vordergrund ist. */
  C.free = function () {
    var mr = document.getElementById('modal-root'), cel = document.getElementById('celebrate');
    if (mr && mr.firstChild) return false;
    if (KI.halluc && KI.halluc.pending && KI.halluc.pending()) return false;
    if (KI.tutorial && KI.tutorial.active && KI.tutorial.active()) return false;
    if (cel && cel.classList && cel.classList.contains('show')) return false;
    if (KI.board && KI.board.shown && KI.board.shown()) return false;
    return true;
  };
  /** Abspann offen oder faellig (Vorstand startet dann nicht). */
  C.busy = function () { var c = cs(); return finOpen() || (c.i >= N && !c.fin); };
  function showFinale() {
    var c = cs(), s = st(), F = D().chronicleFinale || {}, U = ui();
    if (!U || !U.modal) return;
    var lines = Array.isArray(F.lines) && F.lines.length ? F.lines : ['One garage, one Paperclip Pete, twelve chapters.', 'Thanks for playing.'];
    var box = h('div', 'credits'), inn = h('div', 'credits-in');
    lines.forEach(function (l) { inn.appendChild(h('div', 'cr-line', String(l))); });
    inn.appendChild(h('div', 'cr-sep', '* * *'));
    var stats = [
      ['Play time', KI.fmtTime(s.playTime)], ['Exits', KI.fmtInt(s.prestigeCount || 0)], ['Singularities', KI.fmtInt(s.singularities || 0)],
      ['Total earned', fmt(s.totalEarned)], ['Achievements', E().achCount() + ' / ' + D().achievements.length],
      ['Board meetings', KI.fmtInt((s.board && s.board.n) || 0)]
    ];
    stats.forEach(function (r) {
      var row = h('div', 'cr-stat'); row.appendChild(h('span', 'cr-k', r[0])); row.appendChild(h('span', 'cr-v', r[1])); inn.appendChild(row);
    });
    if (F.toki) inn.appendChild(h('div', 'cr-toki', String(F.toki)));
    if (F.legendIntro) inn.appendChild(h('div', 'cr-line cr-legend', String(F.legendIntro)));
    box.appendChild(inn);
    U.modal(String(F.title || 'CREDITS'), [box], [{ label: 'Continue as a legend', cls: 'gold', fn: function () {
      var cc = cs(); cc.fin = true; if (!cc.leg) cc.leg = newLeg();
      if (KI.audio && KI.audio.upgrade) KI.audio.upgrade();
      if (U.update) U.update();
    } }]);
    if (KI.audio) { if (KI.audio.fanfare) KI.audio.fanfare(); if (KI.audio.duck) KI.audio.duck(); }
    KI.emit('finale');
  }

  /* ---------- Pruefung (1x pro Sekunde aus E.tick) ---------- */
  C.check = function () {
    var s = st(), c = cs(), E0 = E();
    if (!s || !E0) return;
    // Rekordlauf: peak = hoechster runEarned des laufenden Laufs, best = bester abgeschlossener Lauf
    if (s.runEarned < c.peak) c.best = Math.max(c.best, c.peak);
    c.peak = s.runEarned;
    if (c.mig) cascade();
    if (c.i < N) {
      if (stepChapter(false)) {
        var def = complete(false), x = rewardNow(def), U = ui(), n = c.i;
        var title = 'CHAPTER ' + n + ' · ' + String(def.title).toUpperCase();
        var sub = def.doneText || ('Reward: ' + fmt(x));
        if (U && U.banner) U.banner(title, sub);
        if (KI.audio && KI.audio.milestone) KI.audio.milestone();
        if (U && U.pushNews) U.pushNews(def.doneText || ('Chapter ' + n + ' completed: ' + def.title));
        KI.emit('chapter', { i: n, def: def, reward: x });
      }
    } else if (c.fin) legendStep();
    if (c.i >= N && !c.fin) {
      finT += 1;
      if (finT >= 5 || finT === 1) { // alle 5 s probieren
        if (finT >= 5) finT = 0;
        if (!finOpen() && introDone() && C.free() && !(ui() && ui().bannerBusy && ui().bannerBusy())) showFinale();
      }
    }
  };

  /* ---------- Anzeige-Daten ---------- */
  C.doneCount = function () { return cs().i; };
  C.shelf = function () {
    var s = st(), c = cs(), out = { i: c.i, exits: Math.min(s.prestigeCount || 0, 20), over: (s.prestigeCount || 0) > 20, sg: s.singularities || 0, stars: Math.min(c.stars, 6), trophies: [], feud: KI.board && KI.board.feudSlots ? KI.board.feudSlots() : [0, 0, 0, 0, 0] };
    for (var k = 0; k < Math.min(c.i, N); k++) out.trophies.push(chapter(k).trophy);
    out.sig = out.i + '|' + out.exits + (out.over ? '+' : '') + '|' + Math.min(out.sg, 5) + '|' + out.stars + '|' + (chSrc ? chSrc.length : 0) + '|' + (KI.board && KI.board.feudSig ? KI.board.feudSig() : '');
    return out;
  };
  C.shelfText = function () {
    var s = st(), c = cs(), ex = s.prestigeCount || 0, sg = s.singularities || 0;
    return 'Chronicle ' + Math.min(c.i, N) + '/' + N + ' · ' + ex + (ex === 1 ? ' exit' : ' exits') + ' · ' + sg + (sg === 1 ? ' singularity' : ' singularities') + (c.stars > 0 ? ' · ★' + c.stars : '') + (KI.board && KI.board.feudCount && KI.board.feudCount() > 0 ? ' · 🏆' + KI.board.feudCount() : '') + (KI.ctx && KI.ctx.isOpen && KI.ctx.isOpen() ? ' · 🪟' + KI.ctx.curName() : '');
  };
  C.lineVisible = function () { return introDone(); };
  /** { text, short, pct 0..100 } fuer #chron-line (short = Chip im HUD, text = Langtext fuer title). */
  C.line = function () {
    var c = cs();
    if (c.i < N) {
      var def = chapter(c.i), done = 0, tot = def.tasks.length, sum = 0, t;
      for (t = 0; t < tot; t++) { if (c.got[t]) { done++; sum += 1; } else sum += C.pct(def.tasks[t]) * 0.999; }
      return { text: '📜 CH. ' + (c.i + 1) + '/' + N + ' · ' + def.title + ' · ' + done + '/' + tot, short: '📜 ' + (c.i + 1) + '/' + N + ' · ' + done + '/' + tot, pct: Math.round(sum / tot * 100) };
    }
    if (!c.fin) return { text: '📜 CHRONICLE COMPLETE', short: '📜 ' + N + '/' + N, pct: 100 };
    var l = c.leg || newLeg(), p = Math.round(C.legPct() * 100);
    return { text: '★ LEGEND ' + c.stars + ' · ' + (l.type === 'run' ? 'Record run' : 'Singularity ' + l.n) + ': ' + p + '%', short: '★ ' + c.stars + ' · ' + p + '%', pct: p };
  };
  /** Zeile fuer den Token-Kurier (Offline-Meldung). */
  C.briefLine = function () {
    var c = cs();
    if (!introDone()) return '';
    if (c.i >= N) return c.fin ? 'Chronicle: complete · Legend stars ' + c.stars : 'Chronicle: complete';
    var def = chapter(c.i), done = 0; for (var t = 0; t < def.tasks.length; t++) if (c.got[t]) done++;
    return 'Chronicle: chapter ' + (c.i + 1) + ' · ' + done + '/' + def.tasks.length;
  };

  /* ---------- DOM: Ziel-Karten-Zeile ---------- */
  var ln = null, hq = null;
  function buildLine() {
    var box = document.getElementById('chron-line');
    if (!box) return;
    box.innerHTML = '';
    var tx = h('div', 'cl-text', ''), bar = h('div', 'cl-bar'), fill = h('div', 'cl-fill');
    bar.appendChild(fill); box.appendChild(tx); box.appendChild(bar);
    box.style.display = 'none';
    box.title = 'Company chronicle: click to open HQ';
    box.addEventListener('click', function () { if (ui() && ui().setView) ui().setView('hq'); });
    ln = { box: box, tx: tx, fill: fill, w: -1, show: false };
  }
  function updateLine() {
    if (!ln) return;
    var show = C.lineVisible();
    if (ln.show !== show) { ln.show = show; ln.box.style.display = show ? '' : 'none'; }
    if (!show) return;
    var l = C.line();
    setT(ln.tx, l.short || l.text); ln.box.title = 'Company chronicle: ' + l.text + ' (click: HQ)';
    if (ln.w !== l.pct) { ln.w = l.pct; ln.fill.style.width = l.pct + '%'; }
    var leg = cs().i >= N && cs().fin;
    if (ln.leg !== leg) { ln.leg = leg; ln.box.classList.toggle('legend', leg); }
  }

  /* ---------- DOM: Box in der ZENTRALE ---------- */
  function buildHq() {
    var box = document.getElementById('hq-chron');
    if (!box) return;
    box.innerHTML = '';
    var head = h('div', 'chr-head'), tt = h('div', 'ov-title', 'COMPANY CHRONICLE'), cnt = h('div', 'chr-count', '');
    head.appendChild(tt); head.appendChild(cnt);
    var name = h('div', 'chr-name', ''), intro = h('div', 'chr-intro', '');
    var tasks = h('div', 'chr-tasks'), rows = [];
    for (var i = 0; i < 3; i++) {
      var r = h('div', 'chr-task'), mk = h('span', 'chr-mk', ''), tx = h('span', 'chr-tx', ''), bar = h('div', 'chr-bar'), fl = h('div', 'chr-fill');
      bar.appendChild(fl); r.appendChild(mk); r.appendChild(tx); r.appendChild(bar); tasks.appendChild(r);
      rows.push({ root: r, mk: mk, tx: tx, fill: fl, w: -1 });
    }
    var rew = h('div', 'chr-reward', '');
    var log = h('div', 'chr-log');
    var ab = h('button', 'btn small chr-ach', ''); ab.type = 'button';
    ab.addEventListener('click', function () { var U = ui(); if (U) { if (U.setView) U.setView('office'); if (U.setTab) U.setTab('options'); } });
    [head, name, intro, tasks, rew, log, ab].forEach(function (e) { box.appendChild(e); });
    hq = { box: box, cnt: cnt, name: name, intro: intro, tasks: tasks, rows: rows, rew: rew, log: log, ab: ab, logSig: '' };
  }
  function updateHq() {
    if (!hq) return;
    var c = cs(), s = st(), E0 = E(), i, r;
    setT(hq.cnt, Math.min(c.i, N) + ' / ' + N);
    if (c.i < N) {
      var def = chapter(c.i);
      setT(hq.name, 'CHAPTER ' + (c.i + 1) + ' · ' + def.title);
      setT(hq.intro, def.intro);
      hq.intro.style.display = def.intro ? '' : 'none';
      for (i = 0; i < 3; i++) {
        r = hq.rows[i];
        var t = def.tasks[i];
        r.root.style.display = t ? '' : 'none';
        if (!t) continue;
        var got = !!c.got[i], p = got ? 100 : Math.round(C.pct(t) * 100);
        setT(r.mk, got ? '✔' : '○'); setT(r.tx, E0.reqText(t));
        if (r.root._g !== got) { r.root._g = got; r.root.classList.toggle('got', got); }
        if (r.w !== p) { r.w = p; r.fill.style.width = p + '%'; }
      }
      setT(hq.rew, 'Reward: ' + def.secs + ' s of income · trophy');
    } else {
      setT(hq.name, c.fin ? '★ LEGEND ' + c.stars : 'CHRONICLE COMPLETE');
      setT(hq.intro, c.fin ? String((D().chronicleFinale || {}).legendIntro || 'All twelve chapters are written.') : 'The credits are waiting for a quiet moment.');
      hq.intro.style.display = '';
      var l = c.fin ? (c.leg || newLeg()) : null;
      for (i = 0; i < 3; i++) {
        r = hq.rows[i];
        r.root.style.display = (i === 0 && l) ? '' : 'none';
        if (i === 0 && l) {
          var lp = Math.round(C.legPct() * 100);
          setT(r.mk, '○'); setT(r.tx, l.type === 'run' ? 'Record run: reach a run of ' + fmt(2 * legBase()) + ' (2× your best)' : 'Trigger singularity #' + l.n);
          if (r.root._g) { r.root._g = false; r.root.classList.remove('got'); }
          if (r.w !== lp) { r.w = lp; r.fill.style.width = lp + '%'; }
        }
      }
      setT(hq.rew, c.fin ? 'Reward: 600 s of income · legend star' : '');
    }
    var sig = c.log.map(function (e) { return e.i + ':' + e.pt; }).join(',');
    if (sig !== hq.logSig) {
      hq.logSig = sig; hq.log.innerHTML = '';
      c.log.slice().sort(function (a, b) { return a.i - b.i; }).forEach(function (e) {
        var hrs = Math.floor(e.pt / 3600), mins = Math.floor(e.pt % 3600 / 60);
        hq.log.appendChild(h('div', 'chr-li', '✔ ' + (e.i + 1) + ' ' + chapter(Math.min(N - 1, e.i)).title + ' · ' + hrs + ':' + (mins < 10 ? '0' : '') + mins));
      });
    }
    setT(hq.ab, 'Achievements ' + E0.achCount() + '/' + D().achievements.length + ' ›');
  }

  C.update = function () {
    if (!st()) return;
    updateLine();
    var U = ui();
    if (U && U.view && U.view() === 'hq') updateHq();
  };

  C.init = function () {
    buildLine(); buildHq();
    cs();
    C.check(); // Nachtrag alter Staende (Kaskade) und erste Pruefung
    C.update();
    KI.on('statereplaced', function () { finT = 0; chCache = null; if (ln) ln.w = -1; if (hq) hq.logSig = ''; C.check(); C.update(); });
  };
})();
