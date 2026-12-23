/* Token Tycoon - market.js: Börse (Kurse, Depot, Handel) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var D = KI.DATA;
  var M = KI.market = {};
  var acc = 0, HIST = 60, STEP = 2, FEE = 0.02, anchors = {};

  function st() { return KI.state; }
  function randn() { return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.7; }

  /** Liste inkl. eigener Firma. */
  M.list = function () {
    var arr = [{ id: 'OWN', sym: 'GARAGE', name: st().company, price: 1, vol: 0, desc: 'Your own company. The price grows with your income.' }];
    return arr.concat(D.stocks);
  };
  M.get = function (id) { var l = M.list(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  M.unlocked = function () { return st().level >= 1; };
  M.fee = function () { return FEE * KI.eco.fx().fee; };

  function ownTarget() { return Math.max(1, 10 * Math.pow(Math.max(0, KI.eco.income()), 0.5)); }

  M.init = function () {
    D = KI.DATA;
    var s = st();
    if (!s.market) s.market = { p: {}, h: {}, noise: 1 };
    var m = s.market;
    M.list().forEach(function (x) {
      if (m.p[x.id] > 0 && m.h[x.id] && m.h[x.id].length) return;
      if (x.id === 'OWN') {
        var t = ownTarget();
        m.p.OWN = t; m.h.OWN = [];
        for (var i = 0; i < HIST; i++) m.h.OWN.push(t);
      } else {
        var base = Number(x.price) || 10, lp = Math.log(base), vol = Number(x.vol) || 0.02, h = [];
        for (var j = 0; j < HIST; j++) {
          lp += vol * randn() - 0.03 * (lp - Math.log(base));
          h.push(Math.max(1, Math.exp(lp)));
        }
        m.p[x.id] = h[h.length - 1]; m.h[x.id] = h;
      }
    });
  };

  M.price = function (id) { var m = st().market; return (m && m.p[id]) || 1; };
  M.history = function (id) { var m = st().market; return (m && m.h[id]) || []; };
  /** Veränderung zum vorherigen Punkt in %. */
  M.change = function (id) {
    var h = M.history(id), n = h.length;
    if (n < 2 || !(h[n - 2] > 0)) return 0;
    return (h[n - 1] / h[n - 2] - 1) * 100;
  };

  function step() {
    var m = st().market;
    if (!m) return;
    M.list().forEach(function (x) {
      var p;
      if (x.id === 'OWN') {
        m.noise = Math.min(1.1, Math.max(0.9, (m.noise || 1) + (Math.random() - 0.5) * 0.05 - 0.1 * ((m.noise || 1) - 1)));
        m.boost = 1 + ((m.boost || 1) - 1) * 0.97; // Quartalsbericht-Effekt klingt ab
        p = Math.max(1, ownTarget() * m.noise * m.boost);
      } else {
        var base = Number(x.price) || 10, vol = Number(x.vol) || 0.02, lp = Math.log(m.p[x.id] || base);
        if (anchors[x.id] == null) anchors[x.id] = Math.log(base);
        anchors[x.id] += 0.3 * vol * randn();
        lp += vol * randn() - vol * vol / 2 - 0.0003 - 0.01 * (lp - anchors[x.id]);
        p = Math.max(1, Math.exp(lp));
      }
      m.p[x.id] = p;
      var h = m.h[x.id] || (m.h[x.id] = []);
      h.push(p);
      while (h.length > HIST) h.shift();
    });
  }

  M.tick = function (dt) {
    if (!st().market) M.init();
    acc += dt;
    var guard = 0;
    while (acc >= STEP && guard++ < 30) { acc -= STEP; step(); }
    if (acc > STEP * 30) acc = 0;
  };

  /** Ereignis: Kurssprung. */
  M.applyEvent = function (id, mult) {
    var m = st().market;
    if (!m || !m.p[id] || id === 'OWN') return;
    m.p[id] = Math.max(1, m.p[id] * (Number(mult) || 1));
    var h = m.h[id]; if (h && h.length) h[h.length - 1] = m.p[id];
  };

  /** Quartalsbericht: Kurs der eigenen Firma springt (und klingt langsam ab). */
  M.boostOwn = function (mult) {
    var m = st().market;
    if (!m) return;
    m.boost = Math.min(1.5, Math.max(0.6, (m.boost || 1) * (Number(mult) || 1)));
    m.p.OWN = Math.max(1, ownTarget() * (m.noise || 1) * m.boost);
    var h = m.h.OWN; if (h && h.length) h[h.length - 1] = m.p.OWN;
  };

  M.owned = function (id) { var d = st().depot[id]; return d ? d.n : 0; };
  M.avgCost = function (id) { var d = st().depot[id]; return d && d.n > 0 ? d.cost / d.n : 0; };
  M.depotValue = function () {
    var v = 0, dep = st().depot;
    for (var id in dep) v += dep[id].n * M.price(id);
    return v;
  };
  M.unrealized = function (id) { var d = st().depot[id]; return d ? d.n * M.price(id) - d.cost : 0; };

  M.maxBuy = function (id) {
    var unit = M.price(id) * (1 + M.fee());
    return Math.floor(st().money / unit * (1 - 1e-12));
  };
  M.count = function (id, amt, sell) {
    if (amt === 'max') return sell ? M.owned(id) : M.maxBuy(id);
    return Number(amt) || 1;
  };

  M.buy = function (id, amt) {
    var s = st();
    if (!M.unlocked() || !M.get(id) || id === 'OWN') return false;
    var k = M.count(id, amt, false), price = M.price(id);
    if (k < 1) return false;
    var unit = price * (1 + M.fee()), total = k * unit;
    if (s.money < total) return false;
    s.money -= total;
    var d = s.depot[id] || (s.depot[id] = { n: 0, cost: 0 });
    d.n += k; d.cost += total;
    s.trades++;
    KI.emit('trade', { id: id, kind: 'buy', count: k });
    return true;
  };

  M.sell = function (id, amt) {
    var s = st(), d = s.depot[id];
    if (id === 'OWN' || !d || d.n < 1) return false;
    var k = Math.min(M.count(id, amt, true), d.n);
    if (k < 1) return false;
    var proceeds = k * M.price(id) * (1 - M.fee());
    var basis = d.cost * k / d.n;
    s.money += proceeds;
    s.stockProfit += proceeds - basis;
    d.n -= k; d.cost -= basis;
    if (d.n <= 0) delete s.depot[id];
    s.trades++;
    KI.emit('trade', { id: id, kind: 'sell', count: k });
    return true;
  };

  KI.on('statereplaced', function () { M.init(); });
})();
