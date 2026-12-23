/* Drachenhort AG - economy.js: Kosten, Produktion, Kaufen, Prestige, Upgrades/Erfolge */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};
  var D = DH.DATA;
  var E = DH.eco = {};

  var GROWTH = 1.15;
  var MILESTONES = [25, 50, 100, 200, 300, 400];
  var PRESTIGE_DIV = 1e9;
  var PRESTIGE_BONUS = 0.05;
  var ACH_BONUS = 0.01;
  var OFFLINE_RATE = 0.5;
  var OFFLINE_MAX = 8 * 3600;
  var OFFLINE_MIN_AWAY = 60;
  var BONUS_TTL = 12;
  var MAX_BULK = 3000;

  E.GROWTH = GROWTH;
  E.MILESTONES = MILESTONES;
  E.OFFLINE_MIN_AWAY = OFFLINE_MIN_AWAY;

  E.mods = null;
  E.genInfo = {};
  E.gps = 0;        // inkl. temporaerer Boni
  E.baseGps = 0;    // ohne temporaere Boni
  E.tempProd = 1;
  E.tempClick = 1;
  E.dirty = true;
  E.bonus = { nextIn: 60, obj: null, active: [], seq: 0 };
  E.unknownTypes = {};

  var genMap = {};
  D.generators.forEach(function (g) { genMap[g.id] = g; });
  E.genById = function (id) { return genMap[id]; };

  function warnUnknown(kind, type) {
    var k = kind + ':' + type;
    if (!E.unknownTypes[k]) {
      E.unknownTypes[k] = true;
      if (window.console) console.warn('[DH] Unbekannter ' + kind + '-Typ: ' + type);
    }
  }

  function count(id) { return DH.state.gens[id] || 0; }
  function ownedUpgrades() {
    var n = 0, u = DH.state.upgrades;
    for (var k in u) { if (u[k]) n++; }
    return n;
  }
  function ownedAchievements() {
    var n = 0, u = DH.state.achievements;
    for (var k in u) { if (u[k]) n++; }
    return n;
  }
  E.ownedUpgrades = ownedUpgrades;
  E.ownedAchievements = ownedAchievements;

  function milestoneCount(n) {
    var c = 0;
    for (var i = 0; i < MILESTONES.length; i++) { if (n >= MILESTONES[i]) c++; }
    return c;
  }
  E.nextMilestone = function (n) {
    for (var i = 0; i < MILESTONES.length; i++) { if (n < MILESTONES[i]) return MILESTONES[i]; }
    return 0;
  };

  /* ---------- Bedingungen (req / cond) ---------- */
  E.test = function (c) {
    if (!c) return true;
    var S = DH.state, v = Number(c.value);
    if (!isFinite(v)) v = 0;
    switch (c.type) {
      case 'gen': return count(c.target) >= v;
      case 'runEarned': return S.runEarned >= v;
      case 'totalEarned': return S.totalEarned >= v;
      case 'clicks': return S.clicks >= v;
      case 'gps': return E.baseGps >= v;
      case 'prestige': return S.prestigeCount >= v;
      case 'bonusClicked': return S.bonusClicked >= v;
      case 'upgrades': return ownedUpgrades() >= v;
      case 'genAll':
        for (var i = 0; i < D.generators.length; i++) {
          if (count(D.generators[i].id) < v) return false;
        }
        return D.generators.length > 0;
      default:
        warnUnknown('req/cond', c.type);
        return false;
    }
  };

  /* ---------- Neuberechnung aller Multiplikatoren ---------- */
  E.recalc = function () {
    var S = DH.state, now = Date.now();
    var m = { click: 1, clickPct: 0, genMult: {}, global: 1, cost: 1, bonusFreq: 1, offline: 1 };
    D.upgrades.forEach(function (u) {
      if (!S.upgrades[u.id] || !u.effect) return;
      var e = u.effect, v = Number(e.value);
      if (!isFinite(v)) return;
      switch (e.type) {
        case 'click_mult': m.click *= v; break;
        case 'click_gps_pct': m.clickPct += v; break;
        case 'gen_mult': m.genMult[e.target] = (m.genMult[e.target] || 1) * v; break;
        case 'global_mult': m.global *= v; break;
        case 'cost_mult': m.cost *= v; break;
        case 'bonus_freq': m.bonusFreq *= v; break;
        case 'offline_mult': m.offline *= v; break;
        default: warnUnknown('effect', e.type);
      }
    });
    m.ach = 1 + ACH_BONUS * ownedAchievements();
    m.prestige = 1 + PRESTIGE_BONUS * S.sagenruhm;
    E.mods = m;

    // temporaere Boni
    var tp = 1, tc = 1;
    E.bonus.active.forEach(function (a) {
      if (a.until <= now) return;
      if (a.kind === 'prod_mult') tp *= a.value;
      else if (a.kind === 'click_mult') tc *= a.value;
    });
    E.tempProd = tp;
    E.tempClick = tc;

    var total = 0, info = {};
    D.generators.forEach(function (g) {
      var n = count(g.id);
      var ms = Math.pow(2, milestoneCount(n));
      var gm = m.genMult[g.id] || 1;
      var each = (Number(g.baseProd) || 0) * gm * ms * m.global * m.ach * m.prestige;
      info[g.id] = { count: n, each: each, total: each * n, ms: ms, genMult: gm };
      total += each * n;
    });
    E.genInfo = info;
    E.baseGps = total;
    E.gps = total * tp;
    E.dirty = false;
  };

  /* ---------- Kosten ---------- */
  E.unitCost = function (g, n) {
    if (n == null) n = count(g.id);
    return (Number(g.baseCost) || 1) * Math.pow(GROWTH, n) * E.mods.cost;
  };
  E.bulkCost = function (g, k) {
    var n = count(g.id);
    return (Number(g.baseCost) || 1) * E.mods.cost * Math.pow(GROWTH, n) *
      (Math.pow(GROWTH, k) - 1) / (GROWTH - 1);
  };
  E.maxAfford = function (g) {
    var gold = DH.state.gold, first = E.unitCost(g);
    if (gold < first) return 0;
    var k = Math.floor(Math.log(1 + gold * (GROWTH - 1) / first) / Math.log(GROWTH));
    if (k > MAX_BULK) k = MAX_BULK;
    while (k > 0 && E.bulkCost(g, k) > gold) k--;
    return Math.max(0, k);
  };

  E.addGold = function (x) {
    var S = DH.state;
    if (!(x > 0) || !isFinite(x)) return;
    var M = Number.MAX_VALUE;
    S.gold = Math.min(M, S.gold + x); S.runEarned = Math.min(M, S.runEarned + x); S.totalEarned = Math.min(M, S.totalEarned + x);
  };

  E.clickValue = function () {
    var m = E.mods;
    return (m.click * m.prestige + E.baseGps * m.clickPct / 100) * E.tempClick;
  };

  E.click = function () {
    var v = E.clickValue(), S = DH.state;
    E.addGold(v);
    S.clicks++;
    S.clickGold += v;
    return v;
  };

  E.buyGen = function (id, amt) {
    var g = genMap[id], S = DH.state;
    if (!g) return false;
    var k = amt === 'max' ? E.maxAfford(g) : Number(amt) || 1;
    if (k < 1) return false;
    var cost = E.bulkCost(g, k);
    if (S.gold < cost) return false;
    S.gold -= cost;
    S.gens[id] = count(id) + k;
    E.recalc();
    DH.emit('buy', { id: id, k: k });
    return true;
  };

  /* ---------- Upgrades ---------- */
  E.upgradeAvailable = function (u) { return E.test(u.req); };
  E.canBuyUpgrade = function (u) {
    var S = DH.state;
    return !S.upgrades[u.id] && DH.state.gold >= (Number(u.cost) || 0) && E.upgradeAvailable(u);
  };
  E.buyUpgrade = function (id) {
    var S = DH.state, u = null;
    for (var i = 0; i < D.upgrades.length; i++) { if (D.upgrades[i].id === id) { u = D.upgrades[i]; break; } }
    if (!u || !E.canBuyUpgrade(u)) return false;
    S.gold -= Number(u.cost) || 0;
    S.upgrades[id] = true;
    E.recalc();
    DH.emit('upgrade', u);
    return true;
  };

  /* ---------- Erfolge ---------- */
  E.checkAchievements = function () {
    var S = DH.state, got = false;
    for (var i = 0; i < D.achievements.length; i++) {
      var a = D.achievements[i];
      if (S.achievements[a.id]) continue;
      if (a.cond && E.test(a.cond)) {
        S.achievements[a.id] = true;
        got = true;
        E.dirty = true;
        DH.emit('achievement', a);
      }
    }
    if (got) E.recalc();
  };

  /* ---------- Epochen ---------- */
  E.epochIndex = function () {
    var r = DH.state.runEarned, idx = 0;
    for (var i = 0; i < D.epochs.length; i++) {
      if (r >= (Number(D.epochs[i].minRunEarned) || 0)) idx = i;
    }
    return idx;
  };
  E.epoch = function () { return D.epochs[E.epochIndex()]; };

  /* ---------- Prestige ---------- */
  E.prestigeGain = function () {
    var S = DH.state;
    return Math.max(0, Math.floor(Math.sqrt(S.totalEarned / PRESTIGE_DIV)) - S.sagenruhm);
  };
  /** Gesamtverdienst, der fuer den naechsten Punkt noetig ist. */
  E.prestigeNextTarget = function () {
    var S = DH.state, p = S.sagenruhm + E.prestigeGain() + 1;
    return p * p * PRESTIGE_DIV;
  };
  E.doPrestige = function () {
    var S = DH.state, gain = E.prestigeGain();
    if (gain < 1) return false;
    S.sagenruhm += gain;
    S.prestigeCount++;
    S.gold = 0;
    S.runEarned = 0;
    S.gens = {};
    D.generators.forEach(function (g) { S.gens[g.id] = 0; });
    S.upgrades = {};
    S.runStart = Date.now();
    E.bonus.active = [];
    E.bonus.obj = null;
    E.scheduleBonus();
    E.recalc();
    DH.emit('prestige', { gain: gain });
    DH.emit('bonusgone');
    return true;
  };

  /* ---------- Bonus-Objekt ---------- */
  E.scheduleBonus = function () {
    var f = Math.max(0.1, E.mods ? E.mods.bonusFreq : 1);
    E.bonus.nextIn = (120 + Math.random() * 180) / f;
  };
  E.bonusClick = function () {
    var b = E.bonus, S = DH.state;
    if (!b.obj) return null;
    var ef = b.obj.effect, gain = 0, now = Date.now();
    var val = Number(ef.value) || 1, dur = Number(ef.duration) || 0;
    if (ef.kind === 'instant') {
      gain = val * Math.max(E.baseGps, E.clickValue(), 1);
      E.addGold(gain);
    } else if (ef.kind === 'prod_mult' || ef.kind === 'click_mult') {
      b.active = b.active.filter(function (a) { return a.id !== ef.id; });
      b.active.push({ id: ef.id, name: ef.name, icon: ef.icon, kind: ef.kind, value: val, duration: dur, until: now + dur * 1000 });
      E.dirty = true;
    } else {
      warnUnknown('bonus-kind', ef.kind);
    }
    S.bonusClicked++;
    b.obj = null;
    E.scheduleBonus();
    if (E.dirty) E.recalc();
    DH.emit('bonus', { effect: ef, gain: gain });
    DH.emit('bonusgone');
    return { effect: ef, gain: gain };
  };

  /* ---------- Tick ---------- */
  E.tick = function (dt) {
    var S = DH.state, now = Date.now(), b = E.bonus;
    if (b.active.length) {
      var keep = b.active.filter(function (a) { return a.until > now; });
      if (keep.length !== b.active.length) { b.active = keep; E.dirty = true; }
    }
    if (E.dirty) E.recalc();
    if (dt > 0) {
      E.addGold(E.gps * dt);
      S.playTime += dt;
      if (!b.obj) {
        b.nextIn -= dt;
        if (b.nextIn <= 0 && D.bonusEffects.length) {
          var ef = D.bonusEffects[Math.floor(Math.random() * D.bonusEffects.length)];
          b.seq++;
          b.obj = { effect: ef, ttl: BONUS_TTL, seq: b.seq };
          DH.emit('bonusspawn', b.obj);
        } else if (b.nextIn <= 0) {
          E.scheduleBonus();
        }
      } else {
        b.obj.ttl -= dt;
        if (b.obj.ttl <= 0) {
          b.obj = null;
          E.scheduleBonus();
          DH.emit('bonusgone');
        }
      }
    }
    E.checkAchievements();
  };

  /* ---------- Offline ---------- */
  /** away = Sekunden Abwesenheit. Gibt Info zurueck oder null (unter 60 s). */
  E.applyOffline = function (away) {
    if (!(away >= OFFLINE_MIN_AWAY)) return null;
    var secs = Math.min(away, OFFLINE_MAX);
    var gain = E.baseGps * secs * OFFLINE_RATE * E.mods.offline;
    E.addGold(gain);
    return { away: away, secs: secs, gain: gain, capped: away > OFFLINE_MAX };
  };

  E.init = function () {
    D = DH.DATA;
    E.bonus.active = [];
    E.bonus.obj = null;
    E.dirty = true;
    E.recalc();
    E.scheduleBonus();
  };
  DH.on('statereplaced', function () { E.init(); });
})();
