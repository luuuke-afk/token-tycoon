/* Token Tycoon - state.js: Zustand, Speichern/Laden */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var KEY = 'token_tycoon_save_v1';
  var VERSION = 7;
  var TUT_STEPS = 7; // Anzahl Einfuehrungsschritte (js/tutorial.js: STEPS.length)

  /* ---- Daten absichern (robust gegen fehlende Felder) ---- */
  var D = KI.DATA = KI.DATA || {};
  ['levels', 'ais', 'upgrades', 'ceos', 'stocks', 'events', 'news', 'achievements', 'offlineHeadlines'].forEach(function (k) {
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['research', 'researchBranches', 'rivals', 'hallucinations', 'achievementsV2'].forEach(function (k) {
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['challenges', 'skins', 'achievementsV3', 'newsV3'].forEach(function (k) {
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['corePerks', 'deco', 'visitors', 'achievementsV4', 'newsV4', 'boardEvents'].forEach(function (k) {
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['chronicle', 'achievementsV6', 'newsV6'].forEach(function (k) {
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['termSheets', 'boardEventsV7', 'achievementsV7', 'exitHeadlines'].forEach(function (k) { // v0.17 (data-v7.js darf fehlen)
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['boardEventsV8', 'achievementsV8', 'rankTitles', 'promoLines'].forEach(function (k) { // v0.18 (data-v8.js darf fehlen)
    if (!Array.isArray(D[k])) D[k] = [];
  });
  ['boardEventsV9', 'achievementsV9', 'termSheetsV9', 'ctxStages', 'seasonIntro'].forEach(function (k) { // v0.19 (data-v9.js darf fehlen)
    if (!Array.isArray(D[k])) D[k] = [];
  });
  if (!D.seasonTaunts || typeof D.seasonTaunts !== 'object' || Array.isArray(D.seasonTaunts)) D.seasonTaunts = {};
  if (!D.chronicleFinale || typeof D.chronicleFinale !== 'object') D.chronicleFinale = {};
  if (!D.chronicleTips || typeof D.chronicleTips !== 'object') D.chronicleTips = {};
  if (!D.singularity || typeof D.singularity !== 'object') D.singularity = {};
  if (!D.overheat || typeof D.overheat !== 'object') D.overheat = {};
  if (!D.chat || typeof D.chat !== 'object') D.chat = {};
  if (!D.ipo || typeof D.ipo !== 'object') D.ipo = {};
  // v0.2/v0.3-Erfolge und -Nachrichten anhaengen (ohne Duplikate)
  (function () {
    var have = {}, haveN = {};
    D.achievements.forEach(function (a) { have[a.id] = true; });
    D.achievementsV2.concat(D.achievementsV3, D.achievementsV4, D.achievementsV6, D.achievementsV7, D.achievementsV8, D.achievementsV9).forEach(function (a) { if (a && a.id && !have[a.id]) { D.achievements.push(a); have[a.id] = true; } });
    var haveB = {};
    D.boardEvents.forEach(function (b) { if (b && b.id) haveB[b.id] = true; });
    D.boardEventsV7.forEach(function (b) { if (b && b.id && !haveB[b.id]) { D.boardEvents.push(b); haveB[b.id] = true; } }); // v0.17: spaete Vorstandskarten
    D.boardEventsV8.forEach(function (b) { if (b && b.id && !haveB[b.id]) { D.boardEvents.push(b); haveB[b.id] = true; } }); // v0.18: Rivalen-Feuds
    D.boardEventsV9.forEach(function (b) { if (b && b.id && !haveB[b.id]) { D.boardEvents.push(b); haveB[b.id] = true; } }); // v0.19: Saisonkarten + spaete Karten (minCtx)
    var haveT = {};
    D.termSheets.forEach(function (t) { if (t && t.id) haveT[t.id] = true; });
    D.termSheetsV9.forEach(function (t) { if (t && t.id && !haveT[t.id]) { D.termSheets.push(t); haveT[t.id] = true; } }); // v0.19: spaete Term Sheets (minSg)
    D.news.forEach(function (n) { haveN[n] = true; });
    D.newsV3.concat(D.newsV4, D.newsV6).forEach(function (n) { if (n && !haveN[n]) { D.news.push(n); haveN[n] = true; } });
  })();
  if (!D.company || D.company === 'Garagen-Intelligenz GmbH') D.company = 'Garage Intelligence Inc.';
  if (!D.levels.length) D.levels = [{ id: 0, name: 'Garage', cost: 0, mult: 1, scene: 'garage' }];
  KI.SPRITES = KI.SPRITES || {};

  function num(v, def, min) {
    v = Number(v);
    if (!isFinite(v)) return def;
    if (min != null && v < min) return min;
    return v;
  }
  function boolMap(src) {
    var out = {};
    if (src && typeof src === 'object') {
      for (var k in src) { if (Object.prototype.hasOwnProperty.call(src, k) && src[k]) out[k] = true; }
    }
    return out;
  }

  function freshAis() {
    var a = {};
    D.ais.forEach(function (d, i) { a[d.id] = { n: i === 0 ? 1 : 0, auto: false, prog: 0, running: false }; });
    return a;
  }

  function defaultState() {
    var now = Date.now();
    return {
      version: VERSION,
      money: 0, runEarned: 0, totalEarned: 0,
      cycles: 0, trades: 0, stockProfit: 0, prestigeCount: 0, investors: 0,
      level: 0, company: D.company,
      ais: freshAis(), upgrades: {}, ceos: {}, achievements: {},
      depot: {}, market: null,
      research: {}, fp: 0, researchShare: 0, labGift: false, league: { jumps: {}, timers: {} },
      hFixed: 0, hTotal: 0, chatCount: 0,
      invBase: 0, bestLeague: 0, ipo: freshIpo(), ipoCount: 0, quartersBeat: 0,
      chDone: {}, chActive: null, chHold: 0, skin: 'classic',
      singularities: 0, cores: 0, coresTotal: 0, coresSpent: 0, corePerks: {}, deco: {}, sgBase: 0,
      visitors: 0, ohFixed: 0, ohMissed: 0,
      playTime: 0, runTime: 0, created: now, runStart: now, lastSave: now,
      tutorial: freshTutorial(), board: freshBoard(), ctx: freshCtx(), fame: {}, hist: null, chron: freshChron(), deal: freshDeal(), sprint: freshSprint(),
      settings: { mute: false, buyAmt: 1, stockAmt: 1, chatCollapsed: true, view: 'office', fx: 'voll', idleResearch: true, music: false }
    };
  }

  /** Einfuehrung: step = Index in STEPS (TUT_STEPS = fertig), off = uebersprungen, tips/tabs/seen = Wahrheitstabellen. */
  function freshTutorial() { return { step: 0, off: false, tips: {}, tabs: {}, seen: {} }; }
  /** Vorstandssitzung: t = Online-Sekunden bis zur naechsten Sitzung, last = zuletzt gezeigte ids, seen = Zaehler je id, n = Sitzungen. */
  function freshBoard() { return { t: 360, last: [], seen: {}, n: 0, feud: {}, season: 1, sstep: {} }; }
  /** Context Window (v0.19): open = geoeffnet, k = fertige Stufen 0..12, fill = Fuellung in Sekunden, base = Schnappschuss der Prompt-Zaehler seit Stufenbeginn. */
  function freshCtx() { return { open: false, k: 0, fill: 0, base: {} }; }
  function normCtx(rc, s) {
    if (KI.ctx && KI.ctx.normalize) return KI.ctx.normalize(rc, s);
    var o = freshCtx();
    o.open = rc && typeof rc === 'object' && rc.open != null ? !!rc.open : (s.level >= 7 || s.singularities >= 1);
    if (rc && typeof rc === 'object') { o.k = Math.max(0, Math.min(12, Math.floor(num(rc.k, 0, 0)))); o.fill = Math.max(0, Math.min(9000, num(rc.fill, 0, 0))); }
    return o;
  }
  /** Befoerderungen (v0.18): Rang aus lebenslang bedienten Anfragen c: Rang 1..8 bei 10^(6+0.5k), k = 0..7 (1M ... 3,2 Mrd). */
  var RANK_MAX = 8;
  function rankOf(c) { var r = 0; c = Number(c); if (!(c >= 1e6)) return 0; while (r < RANK_MAX && c >= Math.pow(10, 6 + 0.5 * r)) r++; return r; }
  function normFame(rf) {
    var out = {};
    if (!rf || typeof rf !== 'object') return out;
    D.ais.forEach(function (d) {
      var e = rf[d.id]; if (!e || typeof e !== 'object') return;
      var c = Number(e.c); if (!isFinite(c) || c <= 0) return;
      out[d.id] = { c: Math.min(c, 1e18), r: rankOf(Math.min(c, 1e18)) }; // Rang still aus c: kein Ereignis beim Laden
    });
    return out;
  }
  function normFeud(rf) {
    var out = {};
    if (!rf || typeof rf !== 'object') return out;
    D.rivals.forEach(function (r) { // v0.19: Wert = hoechste gewonnene Saison (alte 1 = Saison 1)
      if (!r || typeof r.id !== 'string' || !rf[r.id]) return;
      var v = Math.floor(Number(rf[r.id]));
      out[r.id] = isFinite(v) && v >= 1 ? Math.min(99, v) : 1;
    });
    return out;
  }
  function normSstep(rs) {
    var out = {};
    if (!rs || typeof rs !== 'object') return out;
    D.rivals.forEach(function (r) {
      if (!r || typeof r.id !== 'string' || rs[r.id] == null) return;
      var v = Math.floor(Number(rs[r.id]));
      if (isFinite(v) && v >= 1) out[r.id] = Math.min(3, v);
    });
    return out;
  }
  /** Firmenchronik: i = Kapitel (12 = fertig), got = erledigte Aufgaben, log = [{i, pt}], best/peak = Rekordlauf, stars = Legenden-Sterne, leg = Legenden-Aufgabe, fin = Abspann gesehen, mig = Nachtrag steht aus. */
  function freshChron() { return { i: 0, got: [], log: [], best: 0, peak: 0, stars: 0, leg: null, fin: false, mig: false }; }
  function normChron(rc, isOld) {
    var c = freshChron();
    if (!rc || typeof rc !== 'object') { c.mig = !!isOld; return c; }
    c.i = Math.max(0, Math.min(12, Math.floor(num(rc.i, 0, 0))));
    if (Array.isArray(rc.got) && c.i < 12) c.got = rc.got.slice(0, 3).map(function (x) { return !!x; });
    if (Array.isArray(rc.log)) rc.log.slice(0, 12).forEach(function (e) {
      if (e && typeof e === 'object') c.log.push({ i: Math.max(0, Math.min(11, Math.floor(num(e.i, 0, 0)))), pt: num(e.pt, 0, 0) });
    });
    c.best = num(rc.best, 0, 0); c.peak = num(rc.peak, 0, 0);
    c.stars = Math.floor(num(rc.stars, 0, 0));
    c.fin = !!rc.fin; c.mig = !!rc.mig;
    var l = rc.leg;
    if (l && typeof l === 'object' && (l.type === 'sg' || l.type === 'run')) c.leg = { type: l.type, n: Math.floor(num(l.n, 1, 0)) };
    return c;
  }
  /** Term Sheets (v0.17): id = gewaehlter Deal des laufenden Laufs, offer = offene Angebote, seen = Zaehler je id, n = Anzahl Deals. */
  function freshDeal() { return { id: null, offer: [], seen: {}, n: 0 }; }
  /** Rebuild Sprint (v0.17): prev = Stufe vor dem letzten Reset (0..7), best = Stufe -> Bestzeit in Sekunden. */
  function freshSprint() { return { prev: 0, best: {} }; }
  function normDeal(rd) {
    var d = freshDeal();
    if (!rd || typeof rd !== 'object') return d;
    var known = {};
    (D.termSheets || []).forEach(function (t) { if (t && typeof t.id === 'string') known[t.id] = true; });
    if (typeof rd.id === 'string' && known[rd.id]) d.id = rd.id;
    if (Array.isArray(rd.offer)) rd.offer.forEach(function (x) { if (typeof x === 'string' && known[x] && d.offer.indexOf(x) < 0 && d.offer.length < 3) d.offer.push(x); });
    if (d.id) d.offer = [];
    if (rd.seen && typeof rd.seen === 'object') for (var k in rd.seen) { var v = Math.floor(num(rd.seen[k], 0, 0)); if (v > 0 && String(k).length <= 40) d.seen[k] = Math.min(v, 9999); }
    d.n = Math.min(9999, Math.floor(num(rd.n, 0, 0)));
    return d;
  }
  function normSprint(rs) {
    var o = freshSprint();
    if (!rs || typeof rs !== 'object') return o;
    o.prev = Math.max(0, Math.min(7, Math.floor(num(rs.prev, 0, 0))));
    if (rs.best && typeof rs.best === 'object') for (var k in rs.best) {
      var lv = Math.floor(Number(k)), t = Number(rs.best[k]);
      if (isFinite(lv) && lv >= 0 && lv <= 20 && isFinite(t) && t > 0) o.best[lv] = Math.min(t, 1e7);
    }
    return o;
  }
  function freshLeague() { return { jumps: {}, timers: {} }; }
  /** IPO-Status eines Laufs: done, share (0..0.49), lastInc (Einkommen beim letzten Bericht), timer (s bis Bericht), hist (letzte Quartale). */
  function freshIpo() { return { done: false, share: 0, lastInc: 0, timer: 300, hist: [], n: 0 }; }

  function normAmt(v) { return (v === 'max' || v === 10 || v === 100) ? v : 1; }

  function normalize(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== 'object') return s;
    s.money = num(raw.money, 0, 0);
    s.runEarned = num(raw.runEarned, s.money, 0);
    s.totalEarned = Math.max(num(raw.totalEarned, s.runEarned, 0), s.runEarned);
    s.cycles = Math.floor(num(raw.cycles, 0, 0));
    s.trades = Math.floor(num(raw.trades, 0, 0));
    s.stockProfit = num(raw.stockProfit, 0);
    s.prestigeCount = Math.floor(num(raw.prestigeCount, 0, 0));
    s.investors = Math.floor(num(raw.investors, 0, 0));
    if (num(raw.version, 1) < 3) { // Investoren-Formel wurde geaendert: einmalig neu berechnen, nie mehr als vorher
      s.investors = Math.min(s.investors, Math.floor(Math.pow(s.totalEarned / 2e16, 0.2)));
    }
    s.invBase = Math.floor(num(raw.invBase, s.investors, 0));
    if (num(raw.version, 1) < 5) s.invBase = Math.floor(Math.pow(s.totalEarned / 2e16, 0.2)); // neue Formel; Investoren bleiben unveraendert
    s.bestLeague = num(raw.bestLeague, 0, 0);
    s.chHold = num(raw.chHold, 0, 0);
    s.level = Math.min(D.levels.length - 1, Math.floor(num(raw.level, 0, 0)));
    s.company = String(raw.company || D.company).slice(0, 40);
    if (s.company === 'Garagen-Intelligenz GmbH') s.company = 'Garage Intelligence Inc.'; // old default name -> new default
    s.playTime = num(raw.playTime, 0, 0);
    s.runTime = num(raw.runTime, 0, 0);
    s.created = num(raw.created, s.created, 0);
    s.runStart = num(raw.runStart, s.runStart, 0);
    s.lastSave = num(raw.lastSave, s.lastSave, 0);
    s.upgrades = boolMap(raw.upgrades);
    s.ceos = boolMap(raw.ceos);
    s.achievements = boolMap(raw.achievements);
    D.ais.forEach(function (d, i) {
      var r = raw.ais && raw.ais[d.id];
      var o = s.ais[d.id];
      if (r && typeof r === 'object') {
        o.n = Math.floor(num(r.n, i === 0 ? 1 : 0, 0));
        o.auto = !!r.auto;
        o.prog = num(r.prog, 0, 0);
        o.running = !!r.running;
      }
    });
    if (raw.depot && typeof raw.depot === 'object') {
      for (var id in raw.depot) {
        var p = raw.depot[id];
        if (p && Math.floor(num(p.n, 0, 0)) > 0) s.depot[id] = { n: Math.floor(num(p.n, 0, 0)), cost: num(p.cost, 0, 0) };
      }
    }
    if (raw.market && typeof raw.market === 'object') {
      var m = { p: {}, h: {}, noise: num(raw.market.noise, 1, 0.5), boost: Math.min(1.5, num(raw.market.boost, 1, 0.5)) };
      for (var k in (raw.market.p || {})) {
        var pv = num(raw.market.p[k], 0, 0);
        if (pv > 0) {
          m.p[k] = pv;
          var h = raw.market.h && raw.market.h[k];
          m.h[k] = Array.isArray(h) ? h.map(function (x) { return num(x, pv, 0); }).slice(-60) : [];
        }
      }
      s.market = m;
    }
    s.research = boolMap(raw.research);
    s.fp = num(raw.fp, 0, 0);
    s.researchShare = Math.min(0.5, Math.round(num(raw.researchShare, 0, 0) * 20) / 20);
    // Labor-Geschenk (+5 FP, Regler 10 %) nur einmal: Flag im Save; alte Staende ohne Flag gelten als abgeholt, wenn sie das Labor schon benutzt haben
    s.labGift = raw.labGift != null ? !!raw.labGift : (s.fp > 0 || s.researchShare > 0 || Object.keys(s.research).length > 0);
    s.hFixed = Math.floor(num(raw.hFixed, 0, 0));
    s.hTotal = Math.floor(num(raw.hTotal, 0, 0));
    s.chatCount = Math.floor(num(raw.chatCount, 0, 0));
    s.ipoCount = Math.floor(num(raw.ipoCount, 0, 0));
    s.quartersBeat = Math.floor(num(raw.quartersBeat, 0, 0));
    if (raw.ipo && typeof raw.ipo === 'object' && raw.ipo.done) {
      s.ipo = {
        done: true, share: Math.min(0.49, num(raw.ipo.share, 0.1, 0)), lastInc: num(raw.ipo.lastInc, 0, 0),
        timer: Math.min(300, num(raw.ipo.timer, 300, 0)),
        hist: Array.isArray(raw.ipo.hist) ? raw.ipo.hist.map(function (x) { return !!x; }).slice(-4) : [],
        n: Math.max(1, Math.min(2, Math.floor(num(raw.ipo.n, 1, 0))))
      };
    }
    s.singularities = Math.floor(num(raw.singularities, 0, 0));
    s.cores = Math.floor(num(raw.cores, 0, 0));
    s.coresTotal = Math.max(s.cores, Math.floor(num(raw.coresTotal, s.cores, 0)));
    s.coresSpent = Math.floor(num(raw.coresSpent, 0, 0));
    s.corePerks = boolMap(raw.corePerks);
    s.deco = boolMap(raw.deco);
    s.sgBase = Math.min(s.totalEarned, num(raw.sgBase, 0, 0));
    s.visitors = Math.floor(num(raw.visitors, 0, 0));
    s.ohFixed = Math.floor(num(raw.ohFixed, 0, 0));
    s.ohMissed = Math.floor(num(raw.ohMissed, 0, 0));
    s.chDone = boolMap(raw.chDone);
    s.chActive = null;
    if (typeof raw.chActive === 'string' && !s.chDone[raw.chActive]) {
      for (var ci = 0; ci < D.challenges.length; ci++) if (D.challenges[ci].id === raw.chActive) s.chActive = raw.chActive;
    }
    s.skin = (typeof raw.skin === 'string' && raw.skin.replace(/[^a-z0-9_-]/gi, '')) ? raw.skin.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) : 'classic';
    if (raw.league && typeof raw.league === 'object') {
      ['jumps', 'timers'].forEach(function (k) {
        var src = raw.league[k];
        if (src && typeof src === 'object') for (var id in src) s.league[k][id] = num(src[id], 0, 0);
      });
    }
    var rb = raw.board;
    if (rb && typeof rb === 'object') { // offene Karte wird nicht gespeichert: nach dem Laden hoechstens 120 s bis zur naechsten Sitzung
      s.board = { t: Math.min(120, num(rb.t, 360, 0)), last: [], seen: {}, n: Math.floor(num(rb.n, 0, 0)), feud: normFeud(rb.feud), season: 1, sstep: {} };
      if (Array.isArray(rb.last)) rb.last.forEach(function (x) { if (typeof x === 'string' && s.board.last.length < 6) s.board.last.push(x.slice(0, 40)); });
      if (rb.seen && typeof rb.seen === 'object') for (var bk in rb.seen) { var bn = Math.floor(num(rb.seen[bk], 0, 0)); if (bn > 0 && String(bk).length <= 40) s.board.seen[bk] = Math.min(bn, 9999); }
    }
    (function () { // v0.19: Saison (Fallback: 1 + kleinster Feud-Wert; ohne offenes Context Window bleibt es Saison 1), Schritte je Rivale
      var b = s.board, rv = Number(rb && rb.season), min = 99, k, n = 0, open = s.level >= 7 || s.singularities >= 1 || !!(raw.ctx && typeof raw.ctx === 'object' && raw.ctx.open);
      if (rb && typeof rb === 'object' && isFinite(rv) && rv >= 1) b.season = Math.min(99, Math.floor(rv));
      else {
        for (k = 0; k < D.rivals.length; k++) { n++; min = Math.min(min, b.feud[D.rivals[k].id] || 0); }
        b.season = n && open ? Math.max(1, Math.min(99, 1 + min)) : 1;
      }
      b.sstep = normSstep(rb && rb.sstep);
    })();
    s.fame = normFame(raw.fame);
    s.ctx = normCtx(raw.ctx, s);
    s.deal = normDeal(raw.deal);
    s.sprint = normSprint(raw.sprint);
    s.chron = normChron(raw.chron, !raw.chron && (s.cycles > 0 || s.totalEarned > 0));
    var rh = raw.hist; // Verlaufs-Graph des Laufs: Schrittweite (s) und bis zu 120 Werte (log10-Einkommen x 100)
    if (rh && typeof rh === 'object' && Array.isArray(rh.v)) {
      var hv = rh.v.slice(-120).map(function (x) { return Math.max(-1, Math.min(5000, Math.round(num(x, 0, -1)))); });
      if (hv.length) s.hist = { dt: Math.max(10, Math.min(20480, Math.round(num(rh.dt, 10, 10)))), v: hv };
    }
    var rt = raw.tutorial;
    if (rt && typeof rt === 'object') {
      s.tutorial = {
        step: Math.min(TUT_STEPS, Math.floor(num(rt.step, 0, 0))), off: !!rt.off,
        tips: boolMap(rt.tips), tabs: boolMap(rt.tabs), seen: boolMap(rt.seen)
      };
    } else if (s.cycles > 0) { // Alter Spielstand (vor v0.5): keine Einfuehrung, Tabs nach aktuellen Regeln frei
      s.tutorial = { step: TUT_STEPS, off: false, tips: {}, tabs: {}, seen: {} };
      if (KI.tutorial && KI.tutorial.migrate) KI.tutorial.migrate(s);
    }
    if (raw.labGift == null && s.tutorial && s.tutorial.seen && s.tutorial.seen.research) s.labGift = true; // Labor schon besucht (auch migrierte Staende)
    var st = raw.settings || {};
    s.settings.chatCollapsed = st.chatCollapsed == null ? s.settings.chatCollapsed : !!st.chatCollapsed;
    s.settings.view = st.view === 'hq' ? 'hq' : 'office';
    s.settings.fx = st.fx === 'ruhig' ? 'ruhig' : 'voll';
    s.settings.mute = !!st.mute;
    s.settings.music = st.music === true; // Chiptune-Musik: Standard AUS
    s.settings.buyAmt = normAmt(st.buyAmt);
    s.settings.stockAmt = normAmt(st.stockAmt);
    s.settings.idleResearch = st.idleResearch !== false;
    return s;
  }

  var S = { VERSION: VERSION, TUT_STEPS: TUT_STEPS, KEY: KEY, defaultState: defaultState, normalize: normalize, freshAis: freshAis, freshLeague: freshLeague, freshIpo: freshIpo, freshBoard: freshBoard, freshCtx: freshCtx, rankOf: rankOf, RANK_MAX: RANK_MAX, freshChron: freshChron, freshTutorial: freshTutorial, freshDeal: freshDeal, freshSprint: freshSprint };
  KI.S = S;
  KI.state = defaultState();

  /* ================= v0.16: Spielstand-Sicherheit ================= */
  var BKEY = 'token_tycoon_backups_v1';   // rotierende Backups (max. 3)
  var CKEY = 'token_tycoon_corrupt_v1';   // Kopie eines unlesbaren Hauptstands (nie stillschweigend ueberschreiben)
  var BMAX = 3;
  var PREFIX = 'TT1:';
  S.BKEY = BKEY; S.CKEY = CKEY; S.BMAX = BMAX; S.PREFIX = PREFIX;
  S.bkStamp = 0; S.loadStatus = 'none'; // 'ok' | 'none' (kein Stand) | 'corrupt'

  function ls() { try { return window.localStorage || null; } catch (e) { return null; } }
  function lsGet(k) { try { var l = ls(); return l ? l.getItem(k) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { var l = ls(); if (!l) return false; l.setItem(k, v); return true; } catch (e) { return false; } }

  /** Kurze Pruefsumme (FNV-1a 32 Bit, 8 Hex-Zeichen). */
  function sum32(str) {
    var hsh = 0x811c9dc5, i;
    for (i = 0; i < str.length; i++) { hsh ^= str.charCodeAt(i); hsh = Math.imul(hsh, 0x01000193) >>> 0; }
    return ('00000000' + (hsh >>> 0).toString(16)).slice(-8);
  }
  S.sum32 = sum32;
  function b64enc(json) { return btoa(unescape(encodeURIComponent(json))); }
  function b64dec(b64) { return decodeURIComponent(escape(atob(b64))); }

  /** Export-Code: "TT1:" + base64(JSON) + ":" + Pruefsumme. */
  S.exportCode = function () {
    S.save();
    var b = '';
    try { b = b64enc(JSON.stringify(KI.state)); } catch (e) { return ''; }
    return PREFIX + b + ':' + sum32(b);
  };
  S.exportText = S.exportCode;

  /** Code pruefen: { ok, obj, info, err }. Alte Codes ohne Pruefsumme (reines base64/JSON) werden noch gelesen, sonst strikt. */
  S.parseCode = function (text) {
    text = String(text == null ? '' : text).replace(/\s+/g, '');
    if (!text) return { ok: false, err: 'Nothing to import.' };
    var obj = null, legacy = false, json = null;
    if (text.indexOf(PREFIX) === 0) {
      var rest = text.slice(PREFIX.length), cut = rest.lastIndexOf(':');
      if (cut < 1) return { ok: false, err: 'Code is incomplete (checksum missing).' };
      var b = rest.slice(0, cut), chk = rest.slice(cut + 1).toLowerCase();
      if (!/^[A-Za-z0-9+/=]+$/.test(b)) return { ok: false, err: 'Code contains invalid characters.' };
      if (sum32(b) !== chk) return { ok: false, err: 'Checksum mismatch: the code is damaged or incomplete.' };
      try { json = b64dec(b); obj = JSON.parse(json); } catch (e) { return { ok: false, err: 'Code could not be read.' }; }
    } else {
      legacy = true;
      try { json = b64dec(text); obj = JSON.parse(json); } catch (e) { obj = null; }
      if (!obj) { try { obj = JSON.parse(text); } catch (e2) { obj = null; } }
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj) || (obj.ais == null && obj.money == null)) return { ok: false, err: 'This is not a Token Tycoon save.' };
    return { ok: true, obj: obj, legacy: legacy, info: infoOf(obj) };
  };

  /** Kurzinfo (Geld / Level / Investoren) eines rohen oder normalisierten Stands. */
  function infoOf(o) {
    o = o || {};
    return { money: num(o.money, 0, 0), level: Math.floor(num(o.level, 0, 0)), inv: Math.floor(num(o.investors, 0, 0)), earned: num(o.totalEarned, 0, 0) };
  }
  S.infoOf = infoOf;

  function readBackups() {
    var raw = lsGet(BKEY), arr = null;
    if (!raw) return [];
    try { arr = JSON.parse(raw); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (b) { return b && typeof b === 'object' && typeof b.data === 'string' && b.data.length > 2; }).slice(0, BMAX);
  }
  /** Liste der Backups (neueste zuerst): [{ t, tag, info }]. */
  S.backups = function () { return readBackups().map(function (b) { return { t: num(b.t, 0, 0), tag: String(b.tag || ''), info: b.info || {} }; }); };

  /** Backup des aktuellen Stands. Frische Staende (nichts verdient) werden nie gesichert. Auto-Backups belegen hoechstens EINEN Platz. Gibt true bei Erfolg zurueck. */
  S.backup = function (tag) {
    var st = KI.state;
    if (!st || (!(st.totalEarned > 0) && !(st.cycles > 0))) return false;
    var data;
    try { st.version = VERSION; data = JSON.stringify(st); } catch (e) { return false; }
    var entry = { t: Date.now(), tag: String(tag || 'auto'), info: infoOf(st), data: data };
    var list = readBackups();
    if (entry.tag === 'auto') list = list.filter(function (b) { return b.tag !== 'auto'; });
    list.unshift(entry);
    list = list.slice(0, BMAX);
    // Speicher voll (QuotaExceeded): aeltere Eintraege nacheinander opfern, nie den Hauptschluessel anfassen
    while (list.length) {
      if (lsSet(BKEY, JSON.stringify(list))) { S.bkStamp++; return true; }
      list.pop();
    }
    return false;
  };

  /** Stand aus Backup i (0 = neuester) wiederherstellen; vorher Backup des aktuellen Stands. */
  S.restoreBackup = function (i) {
    var list = readBackups(), b = list[i], obj = null;
    if (!b) return false;
    try { obj = JSON.parse(b.data); } catch (e) { return false; }
    if (!obj || typeof obj !== 'object') return false;
    S.backup('restore');
    KI.state = normalize(obj);
    KI.state.lastSave = Date.now();
    S.save();
    KI.emit('statereplaced');
    return true;
  };

  /** Import: Code pruefen, Backup, Stand ersetzen. Rueckgabe { ok, err }. Die Rueckfrage ("Ueberschreiben?") macht die Oberflaeche. */
  S.importCode = function (text) {
    var r = S.parseCode(text);
    if (!r.ok) return r;
    S.backup('import');
    KI.state = normalize(r.obj);
    KI.state.lastSave = Date.now();
    S.save();
    KI.emit('statereplaced');
    return { ok: true, info: r.info };
  };
  S.importText = function (text) { return S.importCode(text).ok; };

  S.load = function () {
    var raw = lsGet(KEY);
    if (!raw) { S.loadStatus = 'none'; KI.state = normalize(null); return false; }
    try {
      KI.state = normalize(JSON.parse(raw));
      S.loadStatus = 'ok';
      return true;
    } catch (e) {
      if (window.console) console.warn('[KI] Save corrupted, starting fresh (raw copy kept).', e);
      lsSet(CKEY, raw); // Rohtext sichern, bevor der naechste Auto-Save den Hauptschluessel ersetzt
      S.loadStatus = 'corrupt';
      KI.state = normalize(null);
      return false;
    }
  };

  S.save = function () {
    var st = KI.state;
    st.version = VERSION;
    st.lastSave = Date.now();
    try { window.localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
  };

  /** Reset (nur nach Bestaetigung im Spiel): das einzige, was den Hauptschluessel loescht. Vorher ein Backup. */
  S.reset = function () {
    S.backup('reset');
    try { window.localStorage.removeItem(KEY); } catch (e) { /* egal */ }
    var keep = KI.state && KI.state.settings ? KI.state.settings : null;
    KI.state = defaultState();
    if (keep) KI.state.settings = keep;
    S.save();
    KI.emit('statereplaced');
  };
})();
