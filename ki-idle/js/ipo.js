/* Token Tycoon - ipo.js: Boersengang, Quartalsberichte (Boersen-Tab) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var I = KI.ipo = {};
  var MIN_LEVEL = 3, MK_SECONDS = 900, QUARTER = 300;
  var SHARES = [0.1, 0.25, 0.49];
  var ui = null;

  function D() { return (KI.DATA && KI.DATA.ipo) || {}; }
  function st() { return KI.state; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function pick(a, fb) { return Array.isArray(a) && a.length ? a[Math.floor(Math.random() * a.length)] : fb; }
  function pct(x) { return Math.round(x * 100) + '%'; }

  I.SHARES = SHARES;
  I.minLevel = MIN_LEVEL;
  I.unlocked = function () { return st().level >= MIN_LEVEL; };
  I.listed = function () { return !!(st().ipo && st().ipo.done); };
  function growth() { return KI.eco.fx().quarter || 1.2; }
  I.growth = growth;
  /** Zweiter Boersengang im Lauf (Kern-Perk ipo_twice). */
  I.twice = function () { return !!KI.eco.fx().ipoTwice; };
  I.canGo = function () { var ip = st().ipo; return I.unlocked() && (!I.listed() || (I.twice() && (ip.n || 1) < 2 && ip.share < 0.49 - 1e-9 && SHARES[0] + ip.share <= 0.49 + 1e-9)); };
  /** Darf dieser Anteil noch verkauft werden (Gesamtanteil max. 49 %)? */
  I.shareOk = function (sh) { var ip = st().ipo; return !I.listed() || ip.share + sh <= 0.49 + 1e-9; };
  /** Marktkapitalisierung = Einkommen/s x 900. */
  I.marketCap = function () { return Math.max(0, I.curInc()) * MK_SECONDS; };
  /** Einkommen ohne temporaere Ereignis-Effekte (fuer faire Quartalsvergleiche). */
  /** Brutto-Einkommen/s: ohne Forschungsabzug, Liga-Bonus und zeitlich begrenzte Ereignisse/Quartals-Buffs. Ohne Autopilot (no_auto): aus der Zyklen-Rate. */
  I.curInc = function () {
    var E = KI.eco, g = E.gross();
    if (g > 0) return g;
    var sum = 0, s = st();
    (KI.DATA.ais || []).forEach(function (d) {
      var a = s.ais[d.id];
      if (a && a.n > 0 && E.unlocked(d.id)) sum += E.profit(d.id) / E.cycleTime(d.id);
    });
    var lg = KI.league ? KI.league.mult() : 1, sh = KI.research ? KI.research.share() : 0, ev = E.evMult();
    var den = lg * (1 - sh) * (ev > 0 ? ev : 1);
    return den > 0 ? sum / den : 0;
  };
  I.target = function () { return st().ipo.lastInc * growth(); };

  I.go = function (share) {
    var s = st();
    if (!I.canGo() || SHARES.indexOf(share) < 0 || !I.shareOk(share)) return false;
    var mk = I.marketCap();
    if (!(mk > 0)) return false;
    var gain = share * mk;
    s.money += gain; // Kapitalzufuhr, kein "verdientes" Geld
    var old = s.ipo && s.ipo.done ? s.ipo : null;
    s.ipo = old ? { done: true, share: Math.min(0.49, old.share + share), lastInc: old.lastInc, timer: old.timer, hist: old.hist, n: (old.n || 1) + 1 }
      : { done: true, share: share, lastInc: I.curInc(), timer: QUARTER, hist: [], n: 1 };
    s.ipoCount = (s.ipoCount || 0) + 1;
    KI.eco.invalidate();
    KI.emit('ipo', { share: share, gain: gain });
    return gain;
  };

  function report() {
    var s = st(), ip = s.ipo, inc = I.curInc(), ok = inc >= ip.lastInc * growth();
    ip.hist.push(ok); while (ip.hist.length > 4) ip.hist.shift();
    ip.lastInc = inc;
    var U = KI.ui, head, d = D();
    if (ok) {
      s.quartersBeat = (s.quartersBeat || 0) + 1;
      KI.eco.active.push({ ev: { id: 'q_beat', text: 'Record quarter: revenue ×1.5', kind: 'profit', value: 1.5 }, rem: 120 });
      if (KI.market && KI.market.boostOwn) KI.market.boostOwn(1.1);
      head = pick(d.beatHeadlines, 'Record quarter: the numbers add up, and so does the stock.');
    } else {
      KI.eco.active.push({ ev: { id: 'q_miss', text: 'Profit warning: revenue ×0.85', kind: 'profit', value: 0.85 }, rem: 60 });
      if (KI.market && KI.market.boostOwn) KI.market.boostOwn(0.9);
      head = pick(d.missHeadlines, 'Profit warning: the quarter came in below plan.');
    }
    if (U) {
      if (U.toast) U.toast((ok ? 'RECORD QUARTER! ' : 'PROFIT WARNING! ') + head, ok ? 'paper' : 'paper bad');
      if (U.pushNews) U.pushNews(head);
    }
    if (KI.audio) { if (ok && KI.audio.achieve) KI.audio.achieve(); else if (!ok && KI.audio.error) KI.audio.error(); }
    KI.emit('quarter', { ok: ok });
    KI.eco.invalidate();
  }

  /** Nur online: wird aus dem Spiel-Tick aufgerufen (Offline-Zeit zaehlt nicht). */
  I.tick = function (dt) {
    var s = st();
    if (!s.ipo || !s.ipo.done || document.hidden) return; // pausiert bei Hintergrund-Tab
    s.ipo.timer -= dt;
    if (s.ipo.timer <= 0) { s.ipo.timer += QUARTER; if (s.ipo.timer <= 0) s.ipo.timer = QUARTER; report(); }
  };

  /* ---- UI (im Boersen-Tab) ---- */
  I.build = function (p) {
    ui = {};
    var box = h('div', 'card ipo-box');
    var m = h('div', 'ipo-main');
    ui.title = h('div', 'lv-name', D().title || 'IPO');
    ui.desc = h('div', 'ai-desc', D().desc || 'Sell shares of your company on the stock market.');
    ui.lock = h('div', 'ai-lock', '');
    ui.pre = h('div', '');
    ui.mk = h('div', 'note', '');
    var row = h('div', 'amt-row');
    ui.btns = SHARES.map(function (sh) {
      var b = h('button', 'btn gold small', ''); b.type = 'button';
      b.addEventListener('click', function () {
        var mk = I.marketCap();
        if (!I.canGo() || !(mk > 0) || !I.shareOk(sh)) { if (KI.audio) KI.audio.error(); return; }
        KI.ui.confirm('IPO?', 'Sell ' + pct(sh) + ' of the company on the stock market and receive ' + fmt(sh * mk) + ' right away? A quarterly report follows every 5 minutes. ' + (I.twice() ? 'You can do this twice per run.' : 'You can do this only once per run.'), 'Go public', function () {
          var g = I.go(sh);
          if (g) KI.ui.toast('IPO! +' + fmt(g), 'gold');
          KI.ui.update();
        });
      });
      b._sh = sh; row.appendChild(b); return b;
    });
    ui.pre.appendChild(ui.mk); ui.pre.appendChild(row);
    ui.post = h('div', '');
    ui.status = h('div', 'ipo-status', '');
    ui.count = h('div', 'note', '');
    ui.goal = h('div', 'note', '');
    ui.bar = h('div', 'bar'); ui.fill = h('div', 'fill'); ui.bar.appendChild(ui.fill);
    ui.histRow = h('div', 'ipo-hist', '');
    ui.hist = [];
    for (var i = 0; i < 4; i++) { var c = h('span', 'ipo-q', '-'); ui.hist.push(c); ui.histRow.appendChild(c); }
    ui.post.appendChild(ui.status); ui.post.appendChild(ui.count); ui.post.appendChild(ui.goal); ui.post.appendChild(ui.bar);
    ui.post.appendChild(h('div', 'note', 'Recent quarters:')); ui.post.appendChild(ui.histRow);
    m.appendChild(ui.title); m.appendChild(ui.desc); m.appendChild(ui.lock); m.appendChild(ui.pre); m.appendChild(ui.post);
    box.appendChild(m);
    p.appendChild(box);
  };

  I.update = function () {
    if (!ui) return;
    var s = st(), un = I.unlocked(), listed = I.listed();
    ui.lock.style.display = un ? 'none' : '';
    setT(ui.lock, 'Requires: ' + KI.eco.levelName(MIN_LEVEL));
    ui.pre.style.display = I.canGo() ? '' : 'none';
    ui.post.style.display = listed ? '' : 'none';
    if (I.canGo()) {
      var mk = I.marketCap();
      setT(ui.mk, 'Market cap: ' + fmt(mk) + '  (income × 900). Bonus: revenue ×1.1 during the run, exit investors ×1.5.');
      ui.btns.forEach(function (b) {
        setT(b, 'Sell ' + pct(b._sh) + '\n+' + fmt(b._sh * mk));
        var dis = !(mk > 0) || !I.shareOk(b._sh); if (b._d !== dis) { b._d = dis; b.disabled = dis; b.classList.toggle('off', dis); }
      });
    }
    if (listed) {
      var ip = s.ipo, cur = I.curInc(), tg = I.target(), pr = tg > 0 ? Math.min(100, Math.round(cur / tg * 100)) : 100;
      setT(ui.status, 'LISTED  |  ' + pct(ip.share) + ' sold  |  Revenue ×1.1  |  Exit investors ×1.5');
      setT(ui.count, 'Next quarterly report in ' + KI.fmtTime(Math.max(0, ip.timer)));
      setT(ui.goal, 'Target (×' + String(growth()) + '): ' + fmt(tg) + ' / s  (current ' + fmt(cur) + ' / s, ' + pr + '%)');
      if (ui.w !== pr) { ui.w = pr; ui.fill.style.width = pr + '%'; ui.fill.style.background = pr >= 100 ? 'var(--green)' : 'var(--gold)'; }
      for (var i = 0; i < 4; i++) {
        var v = ip.hist[ip.hist.length - 4 + i], c = ui.hist[i];
        setT(c, v === undefined ? '-' : (v ? '✔' : '✘'));
        c.className = 'ipo-q' + (v === undefined ? '' : (v ? ' up' : ' down'));
      }
    }
  };
})();
