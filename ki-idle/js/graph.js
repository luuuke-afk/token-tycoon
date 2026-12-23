/* Token Tycoon - graph.js: Verlaufs-Graph "EINKOMMEN/S" in der ZENTRALE (v0.9)
 * Alle 10 s ein Wert log10(1 + Einkommen). Zwei Ansichten: 30 MIN (Ringpuffer, nur seit Seitenstart) und LAUF
 * (bis 120 Werte, voll -> Paare mitteln, Intervall x2; als KI.state.hist = {dt, v:[round(x*100)]} gespeichert, -1 = Luecke).
 * Gezeichnet wird nur bei neuem Wert / Moduswechsel / Skinwechsel und nur, wenn die ZENTRALE sichtbar ist. */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var G = KI.graph = {};
  var W = 180, H = 56, RING = 180, RUN_MAX = 120, STEP = 10, GAP_MS = 150000;
  var ring = new Float32Array(RING), ringMk = new Uint8Array(RING), rHead = 0, rN = 0;   // Ring: zuletzt geschriebener Index = rHead-1
  var runMk = [], runSum = 0, runCnt = 0, pendGap = false, pendMk = 0;
  var acc = 0, lastWall = 0, mode = 'ring', dirty = true, skinSig = '', ui = null, col = null, pat = null, hover = -1;

  function st() { return KI.state; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(Math.round(n)); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function hist() { var s = st(); if (!s.hist || !Array.isArray(s.hist.v)) s.hist = { dt: STEP, v: [] }; return s.hist; }

  /* ---------- Daten ---------- */
  function ringPush(v, mk) {
    ring[rHead] = v; ringMk[rHead] = mk || 0;
    rHead = (rHead + 1) % RING; if (rN < RING) rN++;
  }
  function ringAt(k) { return (rHead - rN + k + RING * 2) % RING; }   // k = 0 aelteste ... rN-1 neueste
  function runPush(v, mk) {
    var hs = hist(); hs.v.push(v); runMk.push(mk || 0);
    while (runMk.length < hs.v.length) runMk.unshift(0);
    if (hs.v.length > RUN_MAX) { // Paare mitteln, Intervall x2
      var nv = [], nm = [];
      for (var k = 0; k + 1 < hs.v.length; k += 2) {
        var a = hs.v[k], b = hs.v[k + 1];
        nv.push(a < 0 ? b : (b < 0 ? a : Math.round((a + b) / 2))); nm.push((runMk[k] || 0) | (runMk[k + 1] || 0));
      }
      if (hs.v.length % 2) { nv.push(hs.v[hs.v.length - 1]); nm.push(runMk[hs.v.length - 1] || 0); }
      hs.v = nv; runMk = nm; hs.dt *= 2; runSum = 0; runCnt = 0;
    }
  }
  /** Ein Messwert (alle 10 s). v < 0 = Luecke. */
  function sample(v) {
    var mk = pendMk; pendMk = 0;
    ringPush(v, mk);
    var hs = hist(), per = Math.max(1, Math.round(hs.dt / STEP));
    if (v < 0) { runPush(-1, mk); runSum = 0; runCnt = 0; }
    else {
      runSum += v; runCnt++;
      if (runCnt >= per) { runPush(Math.round(runSum / runCnt * 100), mk); runSum = 0; runCnt = 0; }
      else if (mk && runMk.length) runMk[runMk.length - 1] |= mk;
    }
    dirty = true;
  }
  /** Marker auf den juengsten Wert: 1 = Stufenaufstieg, 2 = Vorstand. */
  G.mark = function (kind) {
    if (rN) { ringMk[(rHead - 1 + RING) % RING] |= kind; if (runMk.length) runMk[runMk.length - 1] |= kind; dirty = true; }
    else pendMk |= kind;
  };
  G.tick = function (dt) {
    if (!KI.state) return;
    acc += dt;
    if (acc < STEP) return;
    acc = acc > STEP * 3 ? 0 : acc - STEP;
    var now = Date.now();
    if ((lastWall && now - lastWall > GAP_MS) || pendGap) { sample(-1); pendGap = false; }
    lastWall = now;
    sample(Math.log10(1 + Math.max(0, KI.eco.income())));
  };
  G.reset = function () { var s = st(); if (s) s.hist = null; runMk = []; runSum = 0; runCnt = 0; dirty = true; };
  G.values = function () { // fuer Tests: aktuelle Werte der gewaehlten Ansicht (log10) ; -1 = Luecke
    var out = [], k;
    if (mode === 'ring') for (k = 0; k < rN; k++) out.push(ring[ringAt(k)]);
    else hist().v.forEach(function (x) { out.push(x < 0 ? -1 : x / 100); });
    return out;
  };
  G.mode = function () { return mode; };
  G.setMode = function (m) { mode = m === 'run' ? 'run' : 'ring'; hover = -1; dirty = true; if (ui) { ui.p1.classList.toggle('sel', mode === 'ring'); ui.p2.classList.toggle('sel', mode === 'run'); } };

  /* ---------- Zeichnen ---------- */
  function cssVar(cs, name, fb) { var v = cs && cs.getPropertyValue ? String(cs.getPropertyValue(name)).trim() : ''; return v || fb; }
  function colors() {
    var sig = document.body ? document.body.className : '';
    if (col && sig === skinSig) return col;
    skinSig = sig; dirty = true;
    var cs = window.getComputedStyle && document.body ? window.getComputedStyle(document.body) : null;
    col = { bg: cssVar(cs, '--deep', '#0a1030'), grid: cssVar(cs, '--bd-lo', '#2a3690'), line: cssVar(cs, '--gold', '#ffd23f'), dith: cssVar(cs, '--gold-d', '#8a6a10'),
      lvl: cssVar(cs, '--cyan', '#35d0ff'), brd: cssVar(cs, '--red', '#ff5470') };
    pat = null;
    return col;
  }
  function pattern(ctx) {
    if (pat) return pat;
    var c = document.createElement('canvas'); c.width = 2; c.height = 2;
    var g = c.getContext ? c.getContext('2d') : null;
    if (!g) return col.dith;
    g.fillStyle = col.dith; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1);
    pat = ctx.createPattern ? ctx.createPattern(c, 'repeat') : null;
    return pat || col.dith;
  }
  /** Daten der aktuellen Ansicht: { v: [log10 | -1], mk: [..], span(s) pro Wert } */
  function series() {
    var v = [], mk = [], k;
    if (mode === 'ring') {
      for (k = 0; k < rN; k++) { var ix = ringAt(k); v.push(ring[ix]); mk.push(ringMk[ix]); }
      return { v: v, mk: mk, dt: STEP, slots: RING };
    }
    var hs = hist();
    for (k = 0; k < hs.v.length; k++) { v.push(hs.v[k] < 0 ? -1 : hs.v[k] / 100); mk.push(runMk[k] || 0); }
    return { v: v, mk: mk, dt: hs.dt, slots: RUN_MAX };
  }
  var cur = null; // zuletzt gezeichnete Serie (fuer Hover)
  function draw() {
    if (!ui || !ui.ctx) return;
    var c = colors(), ctx = ui.ctx, d = series(), n = d.v.length, k, lo = 1e9, hi = -1e9;
    cur = d;
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, W, H);
    for (k = 0; k < n; k++) if (d.v[k] >= 0) { if (d.v[k] < lo) lo = d.v[k]; if (d.v[k] > hi) hi = d.v[k]; }
    if (hi < lo) { setAxis(0, 1, d); return; }                       // noch keine Daten
    lo = Math.floor(lo); hi = Math.max(Math.ceil(hi), lo + 1);       // Gitter je Zehnerpotenz
    var top = 3, bot = H - 2, span = hi - lo;
    function yOf(val) { return Math.round(bot - (val - lo) / span * (bot - top)); }
    ctx.fillStyle = c.grid;
    for (var g = lo; g <= hi; g++) ctx.fillRect(0, yOf(g), W, 1);
    var x0 = W - n * W / d.slots;                                    // Daten rechtsbuendig (neueste rechts)
    var colW = W / d.slots, prevY = -1, prevX = -1, dith = pattern(ctx), pxW = Math.max(1, Math.floor(colW));
    for (k = 0; k < n; k++) {
      var x = Math.round(x0 + k * colW);
      if (d.v[k] < 0) { prevY = -1; continue; }                      // Offline-Luecke bleibt Luecke
      var y = yOf(d.v[k]);
      ctx.fillStyle = dith; ctx.fillRect(x, y + 1, pxW, H - y - 1);
      ctx.fillStyle = c.line;
      if (prevY >= 0 && prevY !== y) ctx.fillRect(x, Math.min(y, prevY), 1, Math.abs(y - prevY) + 1); // Treppe
      ctx.fillRect(x, y, pxW, 1);
      prevY = y; prevX = x;
    }
    for (k = 0; k < n; k++) {                                        // Marker zuletzt (liegen ueber der Linie)
      if (!d.mk[k]) continue;
      var mx = Math.round(x0 + k * colW);
      if (d.mk[k] & 1) { ctx.fillStyle = c.lvl; ctx.fillRect(mx, 0, 1, H); }
      if ((d.mk[k] & 2) && d.v[k] >= 0) { ctx.fillStyle = c.brd; ctx.fillRect(mx - 1, Math.max(0, yOf(d.v[k]) - 3), 3, 3); }
    }
    if (hover >= 0 && hover < n && d.v[hover] >= 0) { ctx.fillStyle = c.lvl; ctx.fillRect(Math.round(x0 + hover * colW) - 1, yOf(d.v[hover]) - 1, 3, 3); }
    setAxis(lo, hi, d);
  }
  function setAxis(lo, hi, d) {
    setT(ui.yTop, fmt(Math.pow(10, hi) - 1) + '/s'); setT(ui.yBot, lo <= 0 ? '0' : fmt(Math.pow(10, lo) - 1));
    setT(ui.xL, mode === 'ring' ? '30 min ago' : 'Run start'); setT(ui.xR, 'now');
  }
  function ago(k, d) {
    var sec = (d.v.length - 1 - k) * d.dt;
    if (sec < 5) return 'now';
    return sec < 90 ? Math.round(sec) + ' s ago' : (sec < 5400 ? Math.round(sec / 60) + ' min ago' : (Math.round(sec / 360) / 10).toString() + ' h ago');
  }
  function onMove(ev) {
    if (!cur || !cur.v.length) return;
    var r = ui.canvas.getBoundingClientRect(), w = r.width || 1, fx = ((ev.clientX || 0) - r.left) / w * W;
    var x0 = W - cur.v.length * W / cur.slots, k = Math.floor((fx - x0) / (W / cur.slots));
    if (k < 0 || k >= cur.v.length) { onLeave(); return; }
    if (k !== hover) { hover = k; dirty = true; }
    var v = cur.v[k];
    setT(ui.tip, v < 0 ? 'Offline gap' : fmt(Math.pow(10, v) - 1) + '/s · ' + ago(k, cur));
    ui.tip.style.display = '';
  }
  function onLeave() { if (hover >= 0) { hover = -1; dirty = true; } if (ui) ui.tip.style.display = 'none'; }

  /* ---------- UI ---------- */
  G.init = function () {
    var box = document.getElementById('hq-graph');
    if (!box || ui) return;
    ui = {};
    var hd = h('div', 'hg-head');
    hd.appendChild(h('span', 'hg-title', 'INCOME/S'));
    var pills = h('span', 'hg-pills');
    ui.p1 = h('button', 'hg-pill sel', '30 MIN'); ui.p2 = h('button', 'hg-pill', 'RUN');
    ui.p1.type = ui.p2.type = 'button';
    ui.p1.addEventListener('click', function () { G.setMode('ring'); });
    ui.p2.addEventListener('click', function () { G.setMode('run'); });
    pills.appendChild(ui.p1); pills.appendChild(ui.p2); hd.appendChild(pills);
    box.appendChild(hd);
    var wrap = h('div', 'hg-wrap');
    ui.canvas = h('canvas', 'hg-canvas'); ui.canvas.width = W; ui.canvas.height = H;
    ui.ctx = ui.canvas.getContext ? ui.canvas.getContext('2d') : null;
    ui.canvas.addEventListener('mousemove', onMove); ui.canvas.addEventListener('mouseleave', onLeave);
    ui.yTop = h('span', 'hg-y hg-ytop', ''); ui.yBot = h('span', 'hg-y hg-ybot', '');
    ui.tip = h('div', 'hg-tip', ''); ui.tip.style.display = 'none';
    wrap.appendChild(ui.canvas); wrap.appendChild(ui.yTop); wrap.appendChild(ui.yBot); wrap.appendChild(ui.tip);
    box.appendChild(wrap);
    var ax = h('div', 'hg-x'); ui.xL = h('span', '', ''); ui.xR = h('span', '', '');
    ax.appendChild(ui.xL); ax.appendChild(ui.xR); box.appendChild(ax);
    pendGap = hist().v.length > 0; // gespeicherter Lauf: zwischen Sitzungen war Pause
    KI.on('levelup', function () { G.mark(1); });
    KI.on('board', function () { G.mark(2); });
    KI.on('prestige', function () { G.reset(); });
    KI.on('singularity', function () { G.reset(); });
    KI.on('statereplaced', function () { runMk = []; runSum = 0; runCnt = 0; pendGap = !!(st().hist && st().hist.v && st().hist.v.length); dirty = true; });
    if (window.addEventListener) window.addEventListener('resize', function () { dirty = true; });
  };
  /** Aus U.update (5x/s), nur wenn die ZENTRALE offen ist. */
  G.update = function () {
    if (!ui) return;
    if (document.body && document.body.className !== skinSig) dirty = true; // Skinwechsel
    if (!dirty) return;
    dirty = false; draw();
  };
  G.markDirty = function () { dirty = true; };
})();
