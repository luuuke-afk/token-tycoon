/* Token Tycoon - research.js: Forschung (Labor), FP, Regler, Baum */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var R = KI.research = {};
  var BRANCH_FALLBACK = [
    { id: 'eff', name: 'Efficiency', color: '#4fc3f7' }, { id: 'scale', name: 'Scaling', color: '#ffd23f' },
    { id: 'mkt', name: 'Marketing', color: '#ff8ad8' }, { id: 'safe', name: 'Safety', color: '#4cff6a' }
  ];
  var ui = null, sel = null;

  function D() { return KI.DATA || {}; }
  function st() { return KI.state; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function nodes() { return Array.isArray(D().research) ? D().research : []; }
  function branches() { var b = D().researchBranches; return (Array.isArray(b) && b.length) ? b : BRANCH_FALLBACK; }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }

  R.nodes = nodes;
  R.unlocked = function () { return st().level >= 1; };
  R.count = function () { var c = 0, r = st().research || {}; nodes().forEach(function (n) { if (r[n.id]) c++; }); return c; };
  R.has = function (id) { return !!(st().research && st().research[id]); };
  /* ---- Leerlauf-Forschung: 180 s ohne grosse Entscheidung -> Labor rechnet mit 50 % (nicht gespeichert) ---- */
  var IDLE_SECS = 180, IDLE_SHARE = 0.5;
  var idle = 0, idleOn = false, known = {};
  var BIG = ['upgrade', 'levelup', 'ceohired', 'auto', 'research', 'prestige', 'statereplaced', 'challengestart'];
  function syncKnown() { known = {}; var s = st(); if (s && s.ais) for (var id in s.ais) if (s.ais[id] && s.ais[id].n > 0) known[id] = true; }
  function setIdleOn(v) {
    if (idleOn === v) return;
    idleOn = v;
    if (KI.eco) KI.eco.invalidate();
    if (v && KI.ui && KI.ui.toast) KI.ui.toast('TOKI: Nothing going on? Then the lab researches at 50%. Your income drops until you buy something big again. Turn off: Opt.', 'event');
  }
  function bigDecision() { idle = 0; setIdleOn(false); }
  BIG.forEach(function (n) { KI.on(n, function () { if (n === 'statereplaced') syncKnown(); bigDecision(); }); });
  /** Option "Leerlauf-Forschung" (Opt-Tab); fehlt der Wert im Spielstand, gilt AN. */
  R.idleEnabled = function () { var s = st(); return !(s && s.settings && s.settings.idleResearch === false); };
  R.setIdleEnabled = function (v) {
    var s = st(); if (!s.settings) s.settings = {};
    s.settings.idleResearch = !!v;
    if (!v) bigDecision();
    if (KI.eco) KI.eco.invalidate();
  };
  /** true, solange die Leerlauf-Forschung den Regler auf mindestens 50 % hebt. */
  R.idleActive = function () { var s = st(); return idleOn && R.idleEnabled() && !!s && s.level >= 1; };
  R.resetIdle = function () { idle = 0; setIdleOn(false); };
  /** Regler-Wert ohne Leerlauf-Anhebung (0..0.5). */
  R.baseShare = function () { var s = st(); return (s && s.level >= 1) ? (s.researchShare || 0) : 0; };
  /** Anteil der Rechenzeit, der in die Forschung fliesst (0..0.5). */
  R.share = function () { var b = R.baseShare(); return R.idleActive() ? Math.max(b, IDLE_SHARE) : b; };
  R.setShare = function (v) {
    v = Math.max(0, Math.min(0.5, Math.round(Number(v) * 20) / 20));
    if (!isFinite(v)) v = 0;
    st().researchShare = v;
    if (KI.eco) KI.eco.invalidate();
  };
  R.fpRate = function () {
    var g = KI.eco ? KI.eco.gross() : 0;
    return R.share() * 0.01 * Math.pow(Math.max(0, g), 0.15) * (KI.eco ? KI.eco.fx().fpMult : 1);
  };
  R.prereq = function (n) {
    if (!n || (n.tier || 1) <= 1) return true;
    var list = nodes();
    for (var i = 0; i < list.length; i++) {
      if (list[i].branch === n.branch && (list[i].tier || 1) === (n.tier || 1) - 1) return R.has(list[i].id);
    }
    return true;
  };
  R.canBuy = function (n) {
    return !!n && !R.has(n.id) && R.unlocked() && R.prereq(n) && st().fp >= (Number(n.cost) || 0);
  };
  R.buy = function (id) {
    var n = null; nodes().forEach(function (x) { if (x.id === id) n = x; });
    if (!n || !R.canBuy(n)) return false;
    var s = st();
    s.fp -= Number(n.cost) || 0;
    s.research[id] = true;
    if (KI.eco) KI.eco.invalidate();
    KI.emit('research', { id: id, node: n });
    return true;
  };

  R.tick = function (dt) {
    var s = st();
    if (s.level >= 1 && s.ais) {
      for (var id in s.ais) if (s.ais[id] && s.ais[id].n > 0 && !known[id]) { known[id] = true; bigDecision(); } // neue KI-Sorte = grosse Entscheidung
      if (R.idleEnabled() && R.count() < nodes().length) { // nur wenn noch etwas zu erforschen ist
        idle += dt;
        if (idle >= IDLE_SECS && R.baseShare() < IDLE_SHARE) setIdleOn(true);
      } else if (idleOn) setIdleOn(false);
    }
    if (s.level < 1 || R.share() <= 0) return;
    s.fp += R.fpRate() * dt;
  };

  /* ---- UI ---- */
  R.build = function (p) {
    ui = { nodes: {}, cols: [] };
    var top = h('div', 'rs-top');
    ui.fp = h('div', 'rs-fp', ''); ui.rate = h('div', 'note', '');
    top.appendChild(ui.fp); top.appendChild(ui.rate);
    p.appendChild(top);
    var row = h('div', 'rs-slider');
    ui.slLabel = h('div', 'amt-label', '');
    ui.slider = document.createElement('input');
    ui.slider.type = 'range'; ui.slider.min = '0'; ui.slider.max = '50'; ui.slider.step = '5'; ui.slider.className = 'rs-range';
    ui.slider.setAttribute('aria-label', 'Compute time for research');
    ui.slider.value = String(Math.round(st().researchShare * 100));
    ui.slider.addEventListener('input', function () { R.setShare(Number(ui.slider.value) / 100); R.update(); });
    row.appendChild(ui.slLabel); row.appendChild(ui.slider);
    p.appendChild(row);
    p.appendChild(h('div', 'note', 'Compute time for research: this share of your revenue is missing, but you collect research points (RP). Research survives an exit. Idle: if nothing big happens for 3 minutes, the lab researches at 50% until you buy something again (can be turned off in Opt).'));
    var tree = h('div', 'rs-tree');
    var list = nodes();
    branches().forEach(function (b) {
      var col = h('div', 'rs-col');
      var hd = h('div', 'rs-head', b.name || b.id); hd.style.color = b.color || '#fff';
      col.appendChild(hd);
      list.filter(function (n) { return n.branch === b.id; })
        .sort(function (a, c) { return (a.tier || 0) - (c.tier || 0); })
        .forEach(function (n, i) {
          if (i > 0) { var ln = h('div', 'rs-link', ''); col.appendChild(ln); ui.nodes[n.id] = { ln: ln }; }
          var btn = h('button', 'rs-node', ''); btn.type = 'button';
          btn.style.setProperty('--bc', b.color || '#6a7ae0');
          var ic = h('span', 'rs-ico', n.icon || '*'), cs = h('span', 'rs-cost', '');
          btn.appendChild(ic); btn.appendChild(cs);
          btn.addEventListener('click', function () { sel = n.id; R.update(); });
          col.appendChild(btn);
          ui.nodes[n.id] = { btn: btn, cs: cs, n: n, ln: (ui.nodes[n.id] || {}).ln };
        });
      tree.appendChild(col);
    });
    if (!list.length) tree.appendChild(h('div', 'note', 'No research data loaded yet.'));
    p.appendChild(tree);
    var det = h('div', 'card rs-detail');
    var dm = h('div', 'rs-dmain');
    ui.dName = h('div', 'up-name', ''); ui.dDesc = h('div', 'up-desc', ''); ui.dEff = h('div', 'up-eff', ''); ui.dState = h('div', 'note', '');
    dm.appendChild(ui.dName); dm.appendChild(ui.dDesc); dm.appendChild(ui.dEff); dm.appendChild(ui.dState);
    ui.dBtn = h('button', 'btn green', ''); ui.dBtn.type = 'button';
    ui.dBtn.addEventListener('click', function () {
      var ok = sel ? R.buy(sel) : false;
      if (!ok && KI.audio && KI.audio.error) KI.audio.error();
      R.update();
    });
    det.appendChild(dm); det.appendChild(ui.dBtn);
    p.appendChild(det);
    ui.det = det;
  };

  R.update = function () {
    if (!ui) return;
    var s = st(), list = nodes();
    setT(ui.fp, 'Research points: ' + fmt(s.fp, 1) + ' RP');
    setT(ui.rate, '+' + fmt(R.fpRate(), 2) + ' RP/s  |  Revenue cut: ' + Math.round(R.share() * 100) + '%' + (R.idleActive() ? '  (idle)' : ''));
    setT(ui.slLabel, 'Research share: ' + Math.round(R.baseShare() * 100) + '%' + (R.idleActive() ? '  · Idle: 50%' : ''));
    if (document.activeElement !== ui.slider) {
      var v = String(Math.round(s.researchShare * 100));
      if (ui.slider.value !== v) ui.slider.value = v;
    }
    var first = null;
    list.forEach(function (n) {
      var o = ui.nodes[n.id]; if (!o || !o.btn) return;
      var owned = R.has(n.id), pre = R.prereq(n), can = R.canBuy(n);
      var state = owned ? 'owned' : (pre ? 'open' : 'locked');
      if (o.state !== state) { o.state = state; o.btn.className = 'rs-node ' + state; if (o.ln) o.ln.className = 'rs-link ' + (owned ? 'owned' : (pre ? 'open' : '')); }
      if (o.can !== can) { o.can = can; o.btn.classList.toggle('can', can); }
      setT(o.cs, owned ? 'OK' : fmt(Number(n.cost) || 0));
      if (!first && !owned && pre) first = n.id;
      if (o.ln) o.ln.className = 'rs-link ' + (owned ? 'owned' : (pre ? 'open' : ''));
      o.btn.classList.toggle('sel', sel === n.id);
    });
    if (!sel || !ui.nodes[sel]) sel = first || (list[0] && list[0].id) || null;
    var n = sel && ui.nodes[sel] ? ui.nodes[sel].n : null;
    ui.det.style.display = n ? '' : 'none';
    if (!n) return;
    var owned = R.has(n.id), pre = R.prereq(n);
    setT(ui.dName, (n.icon || '') + ' ' + (n.name || n.id));
    setT(ui.dDesc, n.desc || '');
    var ef = (n.effects || []).map(function (e) { return KI.eco ? KI.eco.effectText(e) : ''; }).filter(Boolean).join(' | ');
    setT(ui.dEff, ef);
    setT(ui.dState, owned ? 'Researched.' : (pre ? 'Cost: ' + fmt(Number(n.cost) || 0) + ' RP' : 'Locked: research the previous tier first.'));
    setT(ui.dBtn, owned ? 'RESEARCHED' : 'Research\n' + fmt(Number(n.cost) || 0) + ' RP');
    var dis = owned || !R.canBuy(n);
    if (ui.dBtn._d !== dis) { ui.dBtn._d = dis; ui.dBtn.disabled = dis; ui.dBtn.classList.toggle('off', dis); }
  };

  /** Anzahl erforschbarer (bezahlbarer) Knoten fuer Tab-Badge. */
  R.affordable = function () {
    var c = 0; nodes().forEach(function (n) { if (R.canBuy(n)) c++; }); return c;
  };
})();
