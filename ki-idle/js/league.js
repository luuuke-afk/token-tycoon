/* Token Tycoon - league.js: Benchmark-Liga (Rivalen, Releases, Platz-Multiplikator) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var L = KI.league = {};
  var MULT = [2, 1.5, 1.25, 1.1, 1, 1];
  var acc = 0, cache = { rank: 6, mult: 1, my: 0, rows: [] }, lastRank = 0;
  var ui = null, sig = '';

  function D() { return KI.DATA || {}; }
  function st() { return KI.state; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }

  /** Rivalen: aus D.rivals, sonst Fallback aus den Aktien. */
  function rivals() {
    var d = D();
    if (Array.isArray(d.rivals) && d.rivals.length) return d.rivals;
    return (d.stocks || []).map(function (x, i) { return { id: x.id, base: 100 + i * 20, rate: 4 + i, jump: 40, releaseEvery: 240, model: x.name }; });
  }
  function rivalName(r) {
    var s = (D().stocks || []).filter(function (x) { return x.id === r.id; })[0];
    return (s && s.name) || r.name || r.id;
  }
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }

  L.rivals = rivals;
  L.rivalName = rivalName;
  L.mult = function () { return st() && st().level >= 1 ? cache.mult : 1; };
  L.rank = function () { return cache.rank; };
  L.rows = function () { return cache.rows; };
  L.myScore = function () { return cache.my; };

  L.score = function () {
    var s = st(), f = KI.eco.fx(), inc = KI.eco.gross();
    var research = KI.research ? KI.research.count() : 0;
    return 100 * Math.log10(1 + Math.max(0, inc)) * (1 + f.league) + 5 * research;
  };
  /** Herausforderung rivals_x2: Rivalen-Score waechst doppelt so schnell. */
  function rivalFactor() { return KI.eco && KI.eco.rule('rivals_x2') ? 2 : 1; }
  function rivalScore(r) {
    var s = st(), min = Math.max(0, (s.runTime || 0) / 60);
    var base = num(r.base, 100);
    // rivals_x2: Rivalen starten bei 80 % des besten bisherigen Liga-Score des Spielers (wachsen mit)
    if (rivalFactor() > 1) base = Math.max(base, 0.8 * (s.bestLeague || 0));
    return (base + num(r.rate, 5) * min * rivalFactor() + (s.league.jumps[r.id] || 0)) * KI.eco.fx().rival;
  }

  function compute() {
    var my = L.score(), rows = [], rank = 1;
    rivals().forEach(function (r) {
      var sc = rivalScore(r);
      rows.push({ id: r.id, name: rivalName(r), model: r.model || '', score: sc, me: false });
      if (sc > my) rank++;
    });
    rows.push({ id: 'OWN', name: st().company, model: '', score: my, me: true });
    rows.sort(function (a, b) { return b.score - a.score || (a.me ? -1 : 1); });
    rank = 1 + rows.filter(function (r) { return !r.me && r.score > my; }).length;
    cache.rows = rows; cache.my = my; cache.rank = rank;
    if (st().level >= 1 && !(my <= st().bestLeague)) st().bestLeague = my;
    cache.mult = MULT[Math.min(rank, MULT.length) - 1] || 1;
    if (st().level >= 1 && lastRank && rank !== lastRank) {
      KI.emit('leaguerank', { from: lastRank, to: rank, up: rank < lastRank });
    }
    lastRank = rank;
  }
  L.compute = compute;

  function release(r) {
    var s = st(), j = num(r.jump, 40) * rivalFactor();
    s.league.jumps[r.id] = (s.league.jumps[r.id] || 0) + j;
    if (KI.market && KI.market.applyEvent) KI.market.applyEvent(r.id, 1.15);
    KI.emit('rivalrelease', { id: r.id, name: rivalName(r), model: r.model || '', jump: j, quote: r.quote || '' });
  }

  L.tick = function (dt) {
    var s = st();
    if (!s.league) s.league = KI.S.freshLeague();
    if (s.level >= 1) {
      rivals().forEach(function (r) {
        var every = Math.max(30, num(r.releaseEvery, 240));
        if (!(s.league.timers[r.id] > 0)) s.league.timers[r.id] = every * (0.7 + Math.random() * 0.6);
        s.league.timers[r.id] -= dt;
        if (s.league.timers[r.id] <= 0) { s.league.timers[r.id] = every * (0.7 + Math.random() * 0.6); release(r); }
      });
    }
    acc += dt;
    if (acc >= 0.5 || !cache.rows.length) { acc = 0; compute(); }
  };

  KI.on('statereplaced', function () { lastRank = 0; cache.rows = []; acc = 99; });

  /* ---- UI ---- */
  L.build = function (p) {
    ui = { rows: {} };
    sig = '';
    ui.info = h('div', 'lg-info', ''); ui.next = h('div', 'note', '');
    p.appendChild(ui.info); p.appendChild(ui.next);
    p.appendChild(h('div', 'note', 'Rank 1: revenue ×2, rank 2: ×1.5, rank 3: ×1.25, rank 4: ×1.1. Rivals keep releasing new models.'));
    ui.list = h('div', 'lg-list'); p.appendChild(ui.list);
    ui.lock = h('div', 'note', 'The league opens with the ' + (KI.eco ? KI.eco.levelName(2) : 'Startup Loft') + '.');
    p.appendChild(ui.lock);
  };

  L.update = function () {
    if (!ui) return;
    var s = st(), open = s.level >= 1;
    ui.lock.style.display = open ? 'none' : '';
    ui.list.style.display = ui.info.style.display = ui.next.style.display = open ? '' : 'none';
    if (!open) return;
    var rows = cache.rows;
    if (!rows.length) { compute(); rows = cache.rows; }
    var max = 1; rows.forEach(function (r) { if (r.score > max) max = r.score; });
    var order = rows.map(function (r) { return r.id; }).join(',');
    rows.forEach(function (r) {
      var o = ui.rows[r.id];
      if (!o) {
        var root = h('div', 'lg-row'), pos = h('span', 'lg-pos', ''), nm = h('span', 'lg-name', ''), nt = h('span', 'lg-nt', ''), tg = h('span', 'lg-tag', ''), bar = h('div', 'bar lg-bar'), fill = h('div', 'fill'), lb = h('div', 'bar-label', '');
        bar.appendChild(fill); bar.appendChild(lb);
        nm.appendChild(nt); nm.appendChild(tg); tg.style.display = 'none';
        root.appendChild(pos); root.appendChild(nm); root.appendChild(bar);
        o = ui.rows[r.id] = { root: root, pos: pos, nm: nt, tg: tg, fill: fill, lb: lb };
      }
      setT(o.pos, '#' + (rows.indexOf(r) + 1));
      setT(o.nm, r.me ? r.name + ' (YOU)' : r.name + (r.model ? ' - ' + r.model : ''));
      var tag = '', fi = !r.me && KI.board && KI.board.feudInfo ? KI.board.feudInfo(r.id) : null; // v0.18: Rival Feud
      if (fi) tag = fi.tag != null ? fi.tag : (fi.won ? '🏆' : (fi.step > 0 ? '⚔ ' + fi.step + '/' + fi.total : ''));
      if (o.tag !== tag) { o.tag = tag; o.tg.style.display = tag ? '' : 'none'; o.tg.textContent = tag; o.tg.title = tag ? (fi.won ? 'Feud won' + (fi.season > 1 ? ' (season ' + fi.season + ')' : '') : (fi.step > 0 ? 'Rival feud' + (fi.season > 1 ? ' season ' + fi.season : '') + ': ' + fi.step + ' of ' + fi.total + ' board cards' : 'Feud won in season ' + fi.wins)) : ''; }
      setT(o.lb, fmt(r.score, 0));
      var w = Math.round(r.score / max * 100);
      if (o.w !== w) { o.w = w; o.fill.style.width = w + '%'; }
      o.root.classList.toggle('me', r.me);
      o.fill.style.background = r.me ? 'var(--gold)' : 'var(--cyan)';
    });
    if (order !== sig) {
      sig = order; ui.list.innerHTML = '';
      rows.forEach(function (r) { ui.list.appendChild(ui.rows[r.id].root); });
    }
    var rank = cache.rank, mult = cache.mult;
    setT(ui.info, 'Rank ' + rank + ' of ' + rows.length + '  |  Market share: revenue ×' + String(mult) + '  |  Your score: ' + fmt(cache.my, 0));
    var idx = rows.findIndex(function (r) { return r.me; });
    if (idx > 0) setT(ui.next, 'Next rival: ' + rows[idx - 1].name + ' - ' + fmt(rows[idx - 1].score - cache.my + 1, 0) + ' points to go');
    else setT(ui.next, 'You lead! Margin: ' + fmt(cache.my - (rows[1] ? rows[1].score : 0), 0) + ' points');
  };
})();
