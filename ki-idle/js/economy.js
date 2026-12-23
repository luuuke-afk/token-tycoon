/* Token Tycoon - economy.js: Zyklen, Kosten, Multiplikatoren, Upgrades, CEOs, Prestige */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var D = KI.DATA;
  var E = KI.eco = {};
  var fx = null, dirty = true;
  var active = [];            // laufende Ereignisse {ev, rem}
  var evTimer = 90 + Math.random() * 150;
  var achTimer = 0;
  var evP = 1, evS = 1;
  var MILE_SPEED = [25, 50, 100], MILE_PROFIT = [200, 300, 400];
  var aiBy = {}, upBy = {}, ceoBy = {}, aiIdx = {}, chBy = {};

  E.active = active;
  E.MILE_SPEED = MILE_SPEED; E.MILE_PROFIT = MILE_PROFIT;

  function st() { return KI.state; }
  function reindex() {
    aiBy = {}; upBy = {}; ceoBy = {}; aiIdx = {}; chBy = {};
    D.ais.forEach(function (a, i) { aiBy[a.id] = a; aiIdx[a.id] = i; });
    (D.challenges || []).forEach(function (c) { chBy[c.id] = c; });
    D.upgrades.forEach(function (u) { upBy[u.id] = u; });
    D.ceos.forEach(function (c) { ceoBy[c.id] = c; });
  }
  reindex();
  E.ai = function (id) { return aiBy[id]; };
  E.upg = function (id) { return upBy[id]; };
  E.ceo = function (id) { return ceoBy[id]; };
  E.aiIndex = function (id) { return aiIdx[id] == null ? -1 : aiIdx[id]; };
  E.challenge = function (id) { return chBy[id]; };
  /** Ist die Herausforderungs-Regel `rule` gerade aktiv? */
  E.rule = function (rule) {
    var id = st().chActive, c = id ? chBy[id] : null;
    return !!c && c.rule === rule;
  };
  /** Faktor der aktuell laufenden Ereignisse auf den Umsatz. */
  E.evMult = function () { return evP; };

  E.invalidate = function () { dirty = true; };

  function recalc() {
    var s = st();
    var f = { aiProfit: {}, aiSpeed: {}, gProfit: 1, gSpeed: 1, autoAll: false, offline: 1, fee: 1, cost: 1, ceoMult: 1, lvl: 1, inv: 1, league: 0, hRate: 1, hTime: 0, autoCost: 1, ipo: 1,
      fpMult: 1, invPower: 0.1, quarter: 1.2, hAutofix: 0, rival: 1, startLevel: 0, startAuto: 0, keepCeo: false, ipoTwice: false, exitInv: 1 };
    function apply(e) {
      if (!e || !e.type) return;
      var v = Number(e.value);
      if (!isFinite(v)) v = 1;
      switch (e.type) {
        case 'ai_profit': f.aiProfit[e.target] = (f.aiProfit[e.target] || 1) * v; break;
        case 'ai_speed': f.aiSpeed[e.target] = (f.aiSpeed[e.target] || 1) * (v > 0 ? v : 1); break;
        case 'global_profit': f.gProfit *= v; break;
        case 'global_speed': f.gSpeed *= (v > 0 ? v : 1); break;
        case 'auto_all': f.autoAll = true; break;
        case 'offline': f.offline *= v; break;
        case 'stock_fee': f.fee *= v; break;
        case 'cost_mult': f.cost *= v; break;
        case 'auto_cost': f.autoCost *= v; break;
        case 'league_score': f.league += (v > 1 ? v / 100 : (v < 0 ? 0 : v)); break;
        case 'halluc_rate':
          if (v < 0) v = 1 + v; else if (v > 1) v = 1 - Math.min(100, v) / 100;
          f.hRate *= Math.max(0, v); break;
        case 'halluc_time': f.hTime += v; break;
        case 'speed_all': f.gSpeed *= (v > 0 ? v : 1); break;
        case 'fp_mult': f.fpMult *= (v > 0 ? v : 1); break;
        case 'offline_mult': f.offline *= (v > 0 ? v : 1); break;
        case 'start_level': f.startLevel = Math.max(f.startLevel, Math.floor(v) || 0); break;
        case 'start_auto': f.startAuto = Math.max(f.startAuto, Math.floor(v) || 0); break;
        case 'inv_power': f.invPower = Math.max(f.invPower, v); break;
        case 'quarter_target': if (v > 1) f.quarter = Math.min(f.quarter, v); break;
        case 'halluc_autofix': f.hAutofix = Math.max(f.hAutofix, Math.min(1, v)); break;
        case 'keep_ceo': f.keepCeo = true; break;
        case 'rival_handicap': if (v > 0) f.rival *= v; break;
        case 'ipo_twice': f.ipoTwice = true; break;
        case 'exit_inv': f.exitInv *= (v > 0 ? v : 1); break;
      }
    }
    (D.research || []).forEach(function (r) {
      if (s.research && s.research[r.id]) (r.effects || []).forEach(apply);
    });
    D.upgrades.forEach(function (u) { if (s.upgrades[u.id]) apply(u.effect); });
    (D.challenges || []).forEach(function (c) { // dauerhafte Belohnungen
      if (s.chDone && s.chDone[c.id]) (c.rewards || []).forEach(apply);
    });
    D.ceos.forEach(function (c) {
      if (s.ceos[c.id]) { f.ceoMult *= (Number(c.mult) || 1); apply(c.bonus); }
    });
    (D.corePerks || []).forEach(function (k) { if (s.corePerks && s.corePerks[k.id]) apply(k.effect); }); // Kern-Perks
    (D.deco || []).forEach(function (k) { if (s.deco && s.deco[k.id]) apply(k.effect); });               // Buero-Deko
    if (s.deal && s.deal.id && KI.deals && KI.deals.get) { // v0.17: Term Sheet des laufenden Laufs (Bonus + Haken)
      var dl = KI.deals.get(s.deal.id);
      if (dl) dl.perks.concat(dl.catch).forEach(apply);
    }
    for (var i = 0; i <= s.level && i < D.levels.length; i++) f.lvl *= (Number(D.levels[i].mult) || 1);
    f.inv = 1 + f.invPower * s.investors;
    f.gProfit *= 1 + (Number(D.singularity && D.singularity.coreBonus) || 30) * (s.cores || 0); // unverbrauchte Kerne
    if (s.ctx && s.ctx.k > 0) f.exitInv *= 1 + 0.01 * Math.max(0, Math.min(12, s.ctx.k)); // v0.19: Context Window, +1 % Exit-Investoren je Stufe
    if (s.ipo && s.ipo.done) f.ipo = 1.1;                 // Run-Bonus "Boersennotiert"
    if (E.rule('cost_x2')) f.cost *= 2;                    // Herausforderung
    fx = f; dirty = false;
  }
  E.fx = function () { if (dirty || !fx) recalc(); return fx; };

  /* ---- Meilensteine ---- */
  function count(list, n) { var c = 0; for (var i = 0; i < list.length; i++) if (n >= list[i]) c++; return c; }
  E.nextMilestone = function (n) {
    var all = [];
    MILE_SPEED.forEach(function (v) { all.push({ at: v, kind: 'speed' }); });
    MILE_PROFIT.forEach(function (v) { all.push({ at: v, kind: 'profit' }); });
    all.sort(function (a, b) { return a.at - b.at; });
    for (var i = 0; i < all.length; i++) if (all[i].at > n) return all[i];
    return null;
  };

  /* ---- Werte ---- */
  E.cycleTime = function (id) {
    var d = aiBy[id], a = st().ais[id], f = E.fx();
    if (!d || !a) return 1;
    var sp = (f.aiSpeed[id] || 1) * f.gSpeed * evS * Math.pow(2, count(MILE_SPEED, a.n));
    return Math.max(0.001, (Number(d.cycle) || 1) / sp);
  };
  E.profit = function (id) {
    var d = aiBy[id], a = st().ais[id], f = E.fx();
    if (!d || !a) return 0;
    return (Number(d.revenue) || 0) * a.n * (f.aiProfit[id] || 1) * f.gProfit * f.lvl * f.ceoMult * f.inv * f.ipo *
      Math.pow(2, count(MILE_PROFIT, a.n)) * evP * lgMult() * (1 - shareNow());
  };
  function stalled(id) { return !!(KI.office && KI.office.stalled(id)); }
  function lgMult() { return KI.league ? KI.league.mult() : 1; }
  function shareNow() { return KI.research ? KI.research.share() : 0; }
  /** Einkommen/s vor Forschungsabzug, ohne Liga-Bonus und Ereignisse (stabil, kein Kreislauf). */
  E.gross = function () {
    var d = lgMult() * (1 - shareNow()) * evP;
    return d > 0 ? E.income() / d : 0;
  };
  E.isAuto = function (id) { var a = st().ais[id]; return !!(a && (a.auto || E.fx().autoAll) && !E.rule('no_auto')); };
  E.income = function () {
    var sum = 0, s = st();
    for (var i = 0; i < D.ais.length; i++) {
      var id = D.ais[i].id, a = s.ais[id];
      if (a && a.n > 0 && E.isAuto(id) && !stalled(id)) sum += E.profit(id) / E.cycleTime(id);
    }
    return sum;
  };
  E.unlocked = function (id) {
    var d = aiBy[id];
    if (!d || st().level < (d.reqLevel || 0)) return false;
    return !(E.rule('max_tier3') && aiIdx[id] >= 3);
  };
  /** Gesperrt allein wegen einer Herausforderung (nicht wegen der Firmenstufe)? */
  E.lockedByRule = function (id) { var d = aiBy[id]; return !!d && st().level >= (d.reqLevel || 0) && !E.unlocked(id); };
  E.autoCost = function (id) { var d = aiBy[id]; return d ? (Number(d.autoCost) || 0) * E.fx().autoCost : 0; };

  E.earn = function (x) {
    var s = st();
    if (!(x > 0)) return;
    s.money += x; s.runEarned += x; s.totalEarned += x;
  };

  /* ---- Bedingungen ---- */
  function hiredCount() { var c = 0, s = st(); for (var k in s.ceos) if (s.ceos[k]) c++; return c; }
  E.hiredCount = hiredCount;
  function achCount() { var c = 0, a = st().achievements; for (var k in a) if (a[k]) c++; return c; }
  E.achCount = achCount;
  function decoCount() { var c = 0, d = st().deco; (D.deco || []).forEach(function (x) { if (d && d[x.id]) c++; }); return c; }
  E.decoCount = decoCount;
  function dealUnique() { var c = 0, m = st().deal && st().deal.seen; if (m) for (var k in m) if (m[k] > 0) c++; return c; }
  function feudCount() { var c = 0, f = st().board && st().board.feud; if (f) for (var k in f) if (f[k]) c += Math.max(0, Number(f[k]) || 0); return c; } // v0.19: Summe der Feud-Werte (Saison 1 = Anzahl)
  function seasonsDone() { var b = st().board; return b && b.season > 1 ? b.season - 1 : 0; }
  function ctxK() { var c = st().ctx; return c && c.k > 0 ? c.k : 0; }
  /** Zaehler fuer Context-Window-Prompts (v0.19). */
  E.metric = function (type) {
    var s = st();
    switch (type) {
      case 'visitors': return s.visitors || 0;
      case 'feuds': return feudCount();
      case 'prestige': return s.prestigeCount || 0;
      case 'singularity': return s.singularities || 0;
      case 'promotions': return E.rankSum();
      case 'research': return KI.research ? KI.research.count() : 0;
      case 'halluc_fixed': return s.hFixed || 0;
      case 'stars': return s.chron ? s.chron.stars || 0 : 0;
      case 'seasons': return seasonsDone();
      case 'ctx': return ctxK();
    }
    return 0;
  };
  function perkCount() { var c = 0, p = st().corePerks; for (var k in p) if (p[k]) c++; return c; }
  E.perkCount = perkCount;
  E.check = function (r) {
    if (!r || !r.type) return true;
    var s = st(), v = Number(r.value) || 0, a;
    switch (r.type) {
      case 'ai_count': a = s.ais[r.target]; return !!a && a.n >= v;
      case 'ai_all':
        for (var i = 0; i < D.ais.length; i++) { a = s.ais[D.ais[i].id]; if (!a || a.n < v) return false; }
        return true;
      case 'level': return s.level >= v;
      case 'runEarned': return s.runEarned >= v;
      case 'totalEarned': return s.totalEarned >= v;
      case 'cycles': return s.cycles >= v;
      case 'ceos': return hiredCount() >= v;
      case 'trades': return s.trades >= v;
      case 'stockProfit': return s.stockProfit >= v;
      case 'prestige': return s.prestigeCount >= v;
      case 'money': return s.money >= v;
      case 'research': return KI.research ? KI.research.count() >= v : false;
      case 'league_rank': return KI.league ? (s.level >= 1 && KI.league.rank() <= v) : false;
      case 'league_hold': return (s.chHold || 0) >= (Number(r.secs) || 600);
      case 'halluc_fixed': return (s.hFixed || 0) >= v;
      case 'chat': return (s.chatCount || 0) >= v;
      case 'ipo': return (s.ipoCount || 0) >= v;
      case 'quarters_beat': return (s.quartersBeat || 0) >= v;
      case 'challenges': return KI.challenges ? KI.challenges.doneCount() >= v : false;
      case 'skins': return KI.skins ? KI.skins.unlockedCount() >= v : false;
      case 'achievements': return achCount() >= v;
      case 'singularity': return (s.singularities || 0) >= v;
      case 'cores_spent': return (s.coresSpent || 0) >= v;
      case 'deco': return decoCount() >= v;
      case 'visitors': return (s.visitors || 0) >= v;
      case 'overheat_fixed': return (s.ohFixed || 0) >= v;
      case 'investors': return (s.investors || 0) >= v;
      case 'perks': return perkCount() >= v;
      case 'chapters': return !!s.chron && s.chron.i >= v;
      case 'stars': return !!s.chron && s.chron.stars >= v;
      case 'deals': return !!s.deal && s.deal.n >= v;
      case 'promotions': return E.rankSum() >= v;
      case 'feuds': return feudCount() >= v;
      case 'deals_unique': return !!s.deal && dealUnique() >= v;
      case 'ctx': return ctxK() >= v;
      case 'seasons': return seasonsDone() >= v;
    }
    return true; // unbekannter Typ: nicht blockieren
  };
  E.aiName = function (id) { return aiBy[id] ? aiBy[id].name : String(id); };
  E.levelName = function (i) { return D.levels[i] ? D.levels[i].name : '?'; };
  E.reqText = function (r) {
    if (!r || !r.type) return '';
    var F = KI.fmt, v = r.value;
    switch (r.type) {
      case 'ai_count': return F.call ? (v + ' x ' + E.aiName(r.target)) : '';
      case 'ai_all': return 'At least ' + v + ' of every AI';
      case 'level': return 'Reach the ' + E.levelName(v);
      case 'runEarned': return F(v) + ' earned (this run)';
      case 'totalEarned': return F(v) + ' earned in total';
      case 'cycles': return F(v) + ' cycles';
      case 'ceos': return v + ' ' + KI.pl(v, 'CEO') + ' hired';
      case 'trades': return v + ' stock trades';
      case 'stockProfit': return F(v) + ' stock profit';
      case 'prestige': return v + ' ' + KI.pl(v, 'exit');
      case 'money': return F(v) + ' in the bank';
      case 'research': return v + ' research nodes';
      case 'league_rank': return 'League rank ' + v + ' or better';
      case 'league_hold': return 'Hold league rank ' + v + ' for ' + Math.round((Number(r.secs) || 600) / 60) + ' minutes straight';
      case 'halluc_fixed': return v + ' hallucinations corrected';
      case 'chat': return v + ' questions asked to the AI';
      case 'ipo': return v > 1 ? v + ' IPOs' : 'IPO';
      case 'quarters_beat': return v + ' quarters beaten';
      case 'challenges': return v + ' ' + KI.pl(v, 'challenge') + ' completed';
      case 'skins': return v + ' skins unlocked';
      case 'achievements': return v + ' achievements';
      case 'singularity': return v > 1 ? v + ' singularities' : 'Singularity';
      case 'cores_spent': return v + ' cores spent';
      case 'deco': return v + ' decor ' + KI.pl(v, 'item') + ' bought';
      case 'visitors': return v + ' visitors clicked';
      case 'overheat_fixed': return v + ' overheats cooled';
      case 'investors': return v + ' investors';
      case 'perks': return v + ' core perks bought';
      case 'chapters': return v + ' chronicle chapters';
      case 'stars': return v + ' legend stars';
      case 'deals': return v + ' term sheets signed';
      case 'promotions': return v + ' promotions earned';
      case 'feuds': return v + (v === 1 ? ' rival feud won' : ' rival feuds won');
      case 'deals_unique': return v + ' different buyers';
      case 'ctx': return v >= 12 ? 'Context Window at ∞' : 'Context Window stage ' + v + ' of 12';
      case 'seasons': return 'Rival season ' + (v + 1) + ' reached';
    }
    return r.type;
  };
  E.effectText = function (e) {
    if (!e || !e.type) return '';
    var v = e.value, x = '×' + String(v);
    switch (e.type) {
      case 'ai_profit': return E.aiName(e.target) + ' revenue ' + x;
      case 'ai_speed': return E.aiName(e.target) + ' ' + x + ' faster';
      case 'global_profit': return 'All revenue ' + x;
      case 'global_speed': return (e.value < 1 ? 'All cycles slower (' + x + ')' : 'All cycles ' + x + ' faster');
      case 'auto_all': return 'Autopilot for all AIs';
      case 'offline': return 'Offline earnings ' + x;
      case 'stock_fee': return Number(v) === 0 ? 'Stock market fee-free' : 'Stock market fee ' + x;
      case 'cost_mult': return 'AI cost ' + x;
      case 'auto_cost': return 'Autopilot cost ' + x;
      case 'league_score': return 'League score +' + Math.round((v > 1 ? v : v * 100)) + '%';
      case 'halluc_rate': return 'Hallucinations ' + (v < 1 ? '-' + Math.round((1 - v) * 100) + '%' : x);
      case 'halluc_time': return 'Correction time +' + v + ' s';
      case 'speed_all': return 'All cycles ' + x + ' faster';
      case 'fp_mult': return 'Research points ' + x;
      case 'offline_mult': return 'Offline earnings ' + x;
      case 'start_level': return 'Every run starts at level ' + E.levelName(Math.floor(v));
      case 'start_auto': return 'Autopilot for the first ' + v + ' AIs from the start';
      case 'inv_power': return 'Each investor +' + Math.round(v * 100) + '% revenue';
      case 'quarter_target': return 'Quarterly target ×' + String(v);
      case 'halluc_autofix': return Math.round(v * 100) + '% of hallucinations fix themselves';
      case 'keep_ceo': return 'The first CEO stays through an exit';
      case 'rival_handicap': return 'Rival score ×' + String(v);
      case 'ipo_twice': return 'IPO twice per run';
      case 'exit_inv': return 'Exit investors ×' + String(v);
    }
    return '';
  };

  /* ---- Kosten ---- */
  E.aiCost = function (id, k) {
    var d = aiBy[id], a = st().ais[id];
    if (!d || !a || k <= 0) return 0;
    var g = Number(d.growth) || 1.1, f = E.fx();
    if (g === 1) return d.baseCost * k * f.cost;
    return d.baseCost * Math.pow(g, a.n) * (Math.pow(g, k) - 1) / (g - 1) * f.cost;
  };
  E.maxBuy = function (id) {
    var d = aiBy[id], a = st().ais[id], s = st();
    if (!d || !a) return 0;
    var g = Number(d.growth) || 1.1, f = E.fx();
    var first = d.baseCost * Math.pow(g, a.n) * f.cost;
    if (!(first > 0) || s.money < first) return 0;
    var k = g === 1 ? Math.floor(s.money / first) : Math.floor(Math.log(1 + s.money * (g - 1) / first) / Math.log(g));
    k = Math.min(Math.max(k, 1), 100000);
    while (k > 1 && E.aiCost(id, k) > s.money) k--;
    return E.aiCost(id, k) <= s.money ? k : 0;
  };
  E.buyCount = function (id, amt) { return amt === 'max' ? E.maxBuy(id) : Number(amt) || 1; };

  /* ---- Aktionen ---- */
  E.startCycle = function (id) {
    var a = st().ais[id];
    if (!a || a.n <= 0 || !E.unlocked(id) || a.running) return false;
    a.running = true; a.prog = 0;
    return true;
  };
  E.buyAi = function (id, amt) {
    var s = st(), a = s.ais[id];
    if (!a || !E.unlocked(id)) return false;
    var k = E.buyCount(id, amt);
    if (k < 1) return false;
    var c = E.aiCost(id, k);
    if (s.money < c) return false;
    s.money -= c; a.n += k;
    KI.emit('buy', { id: id, count: k });
    var before = a.n - k;
    [[MILE_SPEED, 'speed'], [MILE_PROFIT, 'profit']].forEach(function (g) { // Meilenstein ueberschritten: nur ein Event, keine Werte
      g[0].forEach(function (at) { if (before < at && a.n >= at) KI.emit('milestone', { id: id, at: at, kind: g[1] }); });
    });
    return true;
  };
  E.buyAuto = function (id) {
    var s = st(), a = s.ais[id], d = aiBy[id];
    if (!a || !d || a.auto || a.n < 1 || !E.unlocked(id)) return false;
    if (E.rule('no_auto')) return false;
    var c = E.autoCost(id);
    if (s.money < c) return false;
    s.money -= c; a.auto = true;
    if (!a.running) { a.running = true; a.prog = 0; }
    KI.emit('auto', { id: id });
    return true;
  };
  E.upgradeAvailable = function (u) { return !st().upgrades[u.id] && E.check(u.req); };
  E.buyUpgrade = function (id) {
    var s = st(), u = upBy[id];
    if (!u || s.upgrades[id] || (u.effect && u.effect.type === 'auto_all' && E.rule('no_auto')) || !E.check(u.req) || s.money < (Number(u.cost) || 0)) return false;
    s.money -= Number(u.cost) || 0;
    s.upgrades[id] = true; dirty = true;
    KI.emit('upgrade', { id: id });
    return true;
  };
  E.canHire = function (c) { return !st().ceos[c.id] && st().level >= (c.reqLevel || 0) && !E.rule('no_ceo'); };
  E.hire = function (id) {
    var s = st(), c = ceoBy[id];
    if (!c || !E.canHire(c) || s.money < (Number(c.cost) || 0)) return false;
    s.money -= Number(c.cost) || 0;
    s.ceos[id] = true; dirty = true;
    KI.emit('ceohired', { id: id });
    return true;
  };
  E.nextLevel = function () { var s = st(); return D.levels[s.level + 1] || null; };
  E.levelUp = function () {
    var s = st(), n = E.nextLevel();
    if (!n || s.money < (Number(n.cost) || 0)) return false;
    s.money -= Number(n.cost) || 0;
    s.level++; dirty = true;
    var sp = s.sprint || (s.sprint = KI.S.freshSprint()), tm = Number(s.runTime) || 0, old = sp.best[s.level];
    var rec = !(old > 0) || tm < old;
    if (rec && tm > 0) sp.best[s.level] = tm;
    // Rebuild Sprint (v0.17): Stufen unter der alten Hoechststufe = Wiederholung (kleiner Toast), genau die alte Stufe = Rekord-Banner
    KI.emit('levelup', { level: s.level, repeat: s.level < sp.prev, back: sp.prev > 0 && s.level === sp.prev, time: tm, record: rec, best: old > 0 ? old : 0 });
    return true;
  };
  E.rename = function (name) {
    name = String(name || '').replace(/[<>]/g, '').trim().slice(0, 28);
    if (name) st().company = name;
    KI.emit('renamed');
  };

  /** Exit-Empfehlung: gain = neue Investoren, target = max(3, halber Bestand), worth = lohnt sich jetzt. */
  E.exitAdvice = function () {
    var s = st(), gain = E.prestigeGain(), target = Math.max(3, Math.ceil(0.5 * (s.investors || 0)));
    return { gain: gain, target: target, worth: gain >= target };
  };

  /* ---- Prestige ---- */
  /** Investoren aus der Formel (ohne Boersengang-Bonus). */
  E.prestigeBase = function () {
    var s = st();
    return Math.max(0, Math.floor(Math.pow(E.eraEarned() / 2e16, 0.2)) - (s.invBase || 0));
  };
  /** Gesamtverdienst seit der letzten Singularität (Basis der Investoren-Formel). */
  E.eraEarned = function () { var s = st(); return Math.max(0, s.totalEarned - (s.sgBase || 0)); };
  E.prestigeBonus = function () { var s = st(); return (s.ipo && s.ipo.done ? 1.5 : 1) * (E.fx().exitInv || 1); };
  E.prestigeGain = function () {
    var b = E.prestigeBase();
    return b < 1 ? 0 : Math.max(1, Math.floor(b * E.prestigeBonus()));
  };
  /** Lauf zuruecksetzen (Exit oder Herausforderungs-Start). challengeId: neue Regel fuer den naechsten Lauf. */
  E.resetRun = function (challengeId, opts) {
    opts = opts || {};
    if (!opts.silent && KI.S && KI.S.backup) KI.S.backup(challengeId ? 'challenge' : 'exit'); // v0.16: Sicherung vor dem Reset
    var s = st(), f0 = E.fx(), noCeo = !!(challengeId && chBy[challengeId] && chBy[challengeId].rule === 'no_ceo');
    var keep = null;
    if (f0.keepCeo && !noCeo && D.ceos[0] && s.ceos[D.ceos[0].id]) keep = D.ceos[0].id;
    var base = opts.noGain ? 0 : E.prestigeBase(), g = opts.noGain ? 0 : E.prestigeGain();
    var isExit = !challengeId && !opts.noGain && !opts.silent && g >= 1, invBefore = s.investors, report = null;
    var runT = s.runTime, runE = s.runEarned, lvBefore = s.level;
    s.investors += g; s.invBase = (s.invBase || 0) + base;
    if (g >= 1) s.prestigeCount++;
    if (isExit) {
      var ip = f0.invPower, spb = s.sprint && s.sprint.best ? s.sprint.best[lvBefore] : 0;
      report = { run: s.prestigeCount, time: runT, earned: runE, invBefore: invBefore, invAfter: s.investors, gain: g, bonusBefore: Math.round(invBefore * ip * 100), bonusAfter: Math.round(s.investors * ip * 100), level: lvBefore, bestTime: spb > 0 ? spb : 0 };
    }
    if (!s.sprint) s.sprint = KI.S.freshSprint();
    s.sprint.prev = opts.noGain ? 0 : Math.max(0, Math.min(7, lvBefore)); // Rebuild Sprint: Singularitaet = alles neu, sonst Stufe vor dem Reset
    if (!s.deal) s.deal = KI.S.freshDeal();
    s.deal.id = null; s.deal.offer = []; // neuer Lauf: kein Deal; Exit fuellt unten ein neues Angebot
    s.money = 0; s.runEarned = 0; s.runStart = Date.now(); s.runTime = 0;
    s.ais = KI.S.freshAis(); s.upgrades = {}; s.ceos = {}; s.level = 0; s.depot = {};
    s.fp = 0; s.league = KI.S.freshLeague(); // Forschung bleibt erhalten
    s.ipo = KI.S.freshIpo();
    s.chActive = challengeId || null;
    if (keep) s.ceos[keep] = true;
    if (s.market) s.market.boost = 1;
    active.length = 0; dirty = true;
    E.applyStartPerks();
    if (isExit && KI.deals && KI.deals.makeOffer) s.deal.offer = KI.deals.makeOffer();
    if (!opts.silent) KI.emit('prestige', { gain: g, report: report });
    KI.emit('statereplaced');
    return g;
  };
  /** Kern-Perks start_level / start_auto auf einen frischen (oder laufenden) Lauf anwenden. */
  E.applyStartPerks = function () {
    var s = st(), f = E.fx();
    if (f.startLevel > s.level) s.level = Math.min(D.levels.length - 1, f.startLevel);
    for (var i = 0; i < f.startAuto && i < D.ais.length; i++) { var a = s.ais[D.ais[i].id]; if (a) a.auto = true; }
    dirty = true;
  };
  E.prestige = function () {
    if (E.prestigeGain() < 1) return false;
    E.resetRun(null);
    return true;
  };

  /* ---- Erfolge ---- */
  E.checkAchievements = function () {
    var s = st();
    D.achievements.forEach(function (a) {
      if (s.achievements[a.id]) return;
      if (E.check(a.cond)) { s.achievements[a.id] = true; KI.emit('achievement', a); }
    });
  };

  /* ---- Ereignisse ---- */
  function spawnEvent() {
    if (!D.events.length) return;
    var ev = D.events[Math.floor(Math.random() * D.events.length)];
    var v = Number(ev.value) || 1;
    if (ev.kind === 'profit' || ev.kind === 'speed') {
      active.push({ ev: ev, rem: Number(ev.duration) || 30 });
    } else if (ev.kind === 'cash') {
      var inc = E.income();
      if (inc <= 0) { for (var i = 0; i < D.ais.length; i++) { var id = D.ais[i].id; if (st().ais[id].n > 0) inc += E.profit(id) / E.cycleTime(id); } }
      E.earn(inc * v);
    } else if (ev.kind === 'stock') {
      if (KI.market && KI.market.applyEvent) KI.market.applyEvent(ev.target, v);
    }
    KI.emit('event', ev);
  }
  E.spawnEvent = spawnEvent;

  /* ---- Befoerderungen (v0.18): lebenslang bediente Anfragen je KI (s.fame[id] = { c, r }); offline zaehlt nicht ---- */
  function serve(id, x) {
    var s = st(), f = s.fame;
    if (!f || typeof f !== 'object') f = s.fame = {};
    var e = f[id];
    if (!e) e = f[id] = { c: 0, r: 0 };
    e.c += x;
  }
  E.served = function (id) { var e = st().fame && st().fame[id]; return e ? e.c : 0; };
  E.rank = function (id) { var e = st().fame && st().fame[id]; return e ? e.r : 0; };
  E.rankTitle = function (r) { var t = D.rankTitles; return (t && t[r - 1]) ? String(t[r - 1]) : 'Rank ' + r; };
  /** Schwelle fuer Rang r (1..8). */
  E.rankAt = function (r) { return Math.pow(10, 6 + 0.5 * (r - 1)); };
  /** Hoechstens 1x/s (aus dem Tick): neuer Rang -> Ereignis 'promotion' + 20 s Umsatz. */
  E.checkPromos = function () {
    var s = st(), f = s.fame, id, e, nr;
    if (!f) return;
    for (id in f) {
      e = f[id]; nr = KI.S.rankOf(e.c);
      while (e.r < nr) { e.r++; E.earn(20 * E.gross()); KI.emit('promotion', { id: id, rank: e.r, served: e.c }); }
    }
  };
  E.rankSum = function () { var f = st().fame, t = 0, k; if (f) for (k in f) t += f[k].r || 0; return t; };

  /* ---- Tick ---- */
  E.tick = function (dt) {
    var s = st();
    if (dirty || !fx) recalc();
    s.playTime += dt; s.runTime = (s.runTime || 0) + dt;
    var i;
    for (i = active.length - 1; i >= 0; i--) { active[i].rem -= dt; if (active[i].rem <= 0) active.splice(i, 1); }
    evTimer -= dt;
    if (evTimer <= 0) { spawnEvent(); evTimer = 90 + Math.random() * 150; }
    evP = 1; evS = 1;
    for (i = 0; i < active.length; i++) {
      var ev = active[i].ev, v = Number(ev.value) || 1;
      if (ev.kind === 'profit') evP *= v; else if (ev.kind === 'speed') evS *= (v > 0 ? v : 1);
    }
    for (i = 0; i < D.ais.length; i++) {
      var id = D.ais[i].id, a = s.ais[id];
      if (!a || a.n <= 0 || !E.unlocked(id) || stalled(id)) continue;
      var auto = E.isAuto(id);
      if (auto && !a.running) { a.running = true; a.prog = 0; }
      if (!a.running) continue;
      var ct = E.cycleTime(id), pr = E.profit(id);
      if (ct < 0.1) {
        if (auto) {
          var pay = pr * dt / ct;
          E.earn(pay); s.cycles += dt / ct; a.prog = ct; serve(id, a.n * dt / ct);
          KI.emit('cycle', { id: id, amount: pay, count: 0, cont: true });
        } else {
          E.earn(pr); s.cycles++; a.running = false; a.prog = 0; serve(id, a.n);
          KI.emit('cycle', { id: id, amount: pr, count: 1 });
        }
        continue;
      }
      a.prog += dt;
      if (a.prog >= ct) {
        var k = auto ? Math.floor(a.prog / ct) : 1;
        var amt = pr * k;
        E.earn(amt); s.cycles += k; serve(id, a.n * k);
        if (auto) a.prog -= k * ct; else { a.running = false; a.prog = 0; }
        KI.emit('cycle', { id: id, amount: amt, count: k });
      }
    }
    if (KI.market) KI.market.tick(dt);
    if (KI.research) KI.research.tick(dt);
    if (KI.league) KI.league.tick(dt);
    if (KI.halluc) KI.halluc.tick(dt);
    if (KI.ipo) KI.ipo.tick(dt);
    if (KI.office) KI.office.tick(dt);
    if (KI.challenges) KI.challenges.tick(dt);
    if (KI.chat) KI.chat.tick(dt);
    if (KI.graph) KI.graph.tick(dt);
    achTimer += dt;
    if (achTimer >= 1) { var ad = achTimer; achTimer = 0; if (KI.chron) KI.chron.check(); if (KI.ctx) KI.ctx.check(ad); E.checkAchievements(); E.checkPromos(); }
  };

  /* ---- Offline ---- */
  function s0() { return st(); }
  E.applyOffline = function (sec) {
    if (!(sec >= 180)) return null;
    if (KI.research && KI.research.resetIdle) KI.research.resetIdle(); // Offline gilt der Regler, nicht der Leerlauf
    if (KI.ctx && KI.ctx.offline) KI.ctx.offline(sec); // v0.19: Context Window fuellt sich offline mit 50 %
    active.length = 0; evP = 1; evS = 1;
    if (KI.office) KI.office.clear();
    var rankBefore = KI.league && KI.league.rank ? KI.league.rank() : 0;
    var f = E.fx(), t = Math.min(sec, 8 * 3600);
    var gain = E.income() * t * f.offline;
    if (!(gain > 0)) return null;
    var fp = KI.research ? KI.research.fpRate() * t * f.offline : 0;
    if (fp > 0) s0().fp += fp; else fp = 0;
    E.earn(gain);
    var lines = D.offlineHeadlines, h = 'While you were away, your AIs kept grinding: {money}.';
    if (lines.length) h = lines[Math.floor(Math.random() * lines.length)];
    h = String(h).replace('{money}', KI.fmt(gain));
    return { seconds: sec, money: gain, fp: fp, headline: h, rankBefore: rankBefore, capped: sec > t };
  };

  E.init = function () {
    D = KI.DATA; reindex(); dirty = true;
    recalc();
    KI.on('statereplaced', function () { reindex(); dirty = true; active.length = 0; });
  };
})();
