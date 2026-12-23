/* Drachenhort AG - fx.js: Canvas-Hort, Partikel, Popups */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};
  var F = DH.fx = {};

  var MAXC = 900;
  var cv = null, ctx = null, onClick = null;
  var W = 0, H = 0, dpr = 1, time = 0;
  var sprites = [], coins = [];
  var parts = [], pops = [], sparks = [];
  var dispLog = 0, ambient = 0, sparkT = 0.5;
  var wob = 0, wobV = 0, punch = 0, punchV = 0;
  var geo = { cx: 0, baseY: 0, pw: 0, ph: 0, s: 1, n: 0, topY: 0 };

  var EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---- Muenz-Sprites (vorgerendert) ---- */
  function makeCoin(light, mid, dark, rim) {
    var s = document.createElement('canvas');
    s.width = 64; s.height = 46;
    var g = s.getContext('2d');
    // Seite (Dicke)
    g.fillStyle = dark;
    g.beginPath(); g.ellipse(32, 26, 28, 16, 0, 0, Math.PI * 2); g.fill();
    // Oberseite
    var gr = g.createLinearGradient(0, 4, 0, 32);
    gr.addColorStop(0, light); gr.addColorStop(0.55, mid); gr.addColorStop(1, dark);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(32, 21, 28, 16, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = rim;
    g.beginPath(); g.ellipse(32, 21, 27, 15, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(32, 21, 18, 9.5, 0, 0, Math.PI * 2); g.stroke();
    // Glanz
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.ellipse(32, 21, 22, 12, 0, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
    return s;
  }
  function buildSprites() {
    sprites = [
      makeCoin('#fff3a8', '#ffd23c', '#b07a0e', '#8a5a05'),
      makeCoin('#ffe9a0', '#f0b92a', '#9a6608', '#74480a'),
      makeCoin('#fff7c8', '#ffe066', '#c58a14', '#98650a')
    ];
  }

  /* ---- Hort-Form (einmal berechnet) ---- */
  function mound(x) { // x in [-1,1] -> Hoehe 0..1
    var a = 1 - x * x;
    return a <= 0 ? 0 : Math.pow(a, 1.25);
  }
  F.mound = mound;
  function buildPile() {
    var list = [];
    for (var i = 0; i < MAXC; i++) {
      var x = (Math.random() + Math.random() + Math.random()) / 1.5 - 1; // glockenfoermig
      x = clamp(x, -0.98, 0.98);
      var h = mound(x);
      var y = Math.pow(Math.random(), 0.8) * h;
      list.push({
        x: x, y: y, h: h,
        size: rnd(0.85, 1.2), tint: Math.floor(Math.random() * 3),
        prio: Math.abs(x) * 0.6 + y * 0.9 + Math.random() * 0.35, rank: 0
      });
    }
    list.slice().sort(function (a, b) { return a.prio - b.prio; })
      .forEach(function (c, i) { c.rank = i; });
    // Zeichenreihenfolge: hinten/oben zuerst
    list.sort(function (a, b) { return b.y - a.y; });
    coins = list;
  }

  var dragonSpr = null;
  function getDragon() {
    if (dragonSpr && dragonSpr.W === W && dragonSpr.H === H && dragonSpr.dpr === dpr) return dragonSpr;
    var size = clamp(Math.min(W * 0.4, H * 0.42), 64, 220) * 1.02;
    var pad = Math.ceil(size * 0.35);
    var c = document.createElement('canvas');
    c.width = Math.ceil((size + pad * 2) * dpr); c.height = Math.ceil((size + pad * 2) * dpr);
    var g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.font = size + 'px ' + EMOJI_FONT;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,190,60,0.55)'; g.shadowBlur = 24;
    g.fillText('🐉', size / 2 + pad, size / 2 + pad);
    dragonSpr = { cv: c, size: size, dpr: dpr, W: W, H: H };
    return dragonSpr;
  }

  function resize() {
    if (!cv) return;
    var w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(3, window.devicePixelRatio || 1);
    W = w; H = h;
    var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  F.resize = resize;

  F.init = function (canvas, opts) {
    cv = canvas;
    ctx = cv.getContext('2d');
    onClick = opts && opts.onClick;
    buildSprites();
    buildPile();
    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv);
    cv.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return;
      var r = cv.getBoundingClientRect();
      if (onClick) onClick(e.clientX - r.left, e.clientY - r.top);
    });
    cv.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat && onClick) onClick(W / 2 + rnd(-40, 40), geo.topY || H / 2);
      }
    });
    var g = DH.state ? DH.state.gold : 0;
    dispLog = Math.log10(g + 1);
  };

  F.getDragonPos = function () { return { x: geo.cx, y: geo.topY }; };

  /* ---- Effekte ausloesen ---- */
  F.wobble = function () {
    wobV += (Math.random() < 0.5 ? -1 : 1) * rnd(3.5, 5.5);
    punchV += 3.2;
  };

  F.burst = function (x, y, n) {
    n = n || 6;
    for (var i = 0; i < n && parts.length < 260; i++) {
      var a = -Math.PI / 2 + rnd(-0.9, 0.9), sp = rnd(220, 520);
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        rot: rnd(0, 6.28), vr: rnd(-9, 9), size: rnd(0.38, 0.62),
        tint: Math.floor(Math.random() * 3), life: 0, max: rnd(0.9, 1.5), ambient: false
      });
    }
  };

  F.popup = function (x, y, text, big) {
    if (pops.length > 40) pops.shift();
    pops.push({ x: x + rnd(-14, 14), y: y - 8, text: text, age: 0, life: big ? 1.4 : 0.95, big: !!big });
  };

  /* ---- Rendern ---- */
  function computeGeo(dt) {
    var g = DH.state ? DH.state.gold : 0;
    var target = Math.log10(Math.max(0, g) + 1);
    dispLog += (target - dispLog) * Math.min(1, dt * 3);
    var lg = dispLog;
    var s = 0.3 + 0.7 * clamp(lg / 14, 0, 1);
    geo.s = s;
    geo.n = Math.min(MAXC, Math.floor(10 + lg * 58));
    geo.cx = W / 2;
    geo.baseY = H * 0.94;
    geo.pw = W * 0.46 * s;
    geo.ph = H * 0.5 * s;
    geo.topY = geo.baseY - geo.ph;
  }

  function surfaceY(x) {
    var u = (x - geo.cx) / (geo.pw || 1);
    if (u <= -1 || u >= 1) return geo.baseY;
    return geo.baseY - mound(u) * geo.ph;
  }

  function drawCoinSprite(sp, x, y, w, rot, sy, alpha) {
    var h = w * 46 / 64;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (sy !== 1) ctx.scale(1, sy);
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.drawImage(sp, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawStar(x, y, r, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.fillStyle = '#fffbe0';
    ctx.fillStyle = 'rgba(255,226,122,0.28)';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.22, -r * 0.22); ctx.lineTo(r, 0); ctx.lineTo(r * 0.22, r * 0.22);
    ctx.lineTo(0, r); ctx.lineTo(-r * 0.22, r * 0.22); ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.22, -r * 0.22);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  F.render = function (dt) {
    if (!ctx) return;
    if (!W || !H) { resize(); if (!W) return; }
    dt = clamp(dt || 0.016, 0.001, 0.05);
    time += dt;
    computeGeo(dt);
    ctx.clearRect(0, 0, W, H);

    var gps = DH.eco ? DH.eco.gps : 0;
    var cx = geo.cx, baseY = geo.baseY, s = geo.s;

    // Schatten + Glimmer unter dem Hort
    ctx.save();
    var gl = ctx.createRadialGradient(cx, baseY - geo.ph * 0.5, 10, cx, baseY - geo.ph * 0.5, Math.max(80, geo.pw * 1.25));
    gl.addColorStop(0, 'rgba(255,205,70,' + (0.18 + 0.12 * s) + ')');
    gl.addColorStop(1, 'rgba(255,205,70,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 4, geo.pw * 1.05, 14 + 8 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Muenzhaufen
    var base = clamp(W * 0.05, 18, 44) * (0.8 + 0.4 * s);
    var n = geo.n, len = coins.length, i, c;
    for (i = 0; i < len; i++) {
      c = coins[i];
      if (c.rank >= n) continue;
      var px = cx + c.x * geo.pw;
      var py = baseY - c.y * geo.ph;
      ctx.drawImage(sprites[c.tint], px - base * c.size / 2, py - base * c.size * 0.36, base * c.size, base * c.size * 46 / 64);
    }

    // Drache
    var spring = 90, damp = 6;
    wobV += (-wob * spring - wobV * damp) * dt; wob += wobV * dt;
    punchV += (-punch * 140 - punchV * 9) * dt; punch += punchV * dt;
    var dsize = clamp(Math.min(W * 0.4, H * 0.42), 64, 220) * (0.82 + 0.2 * s);
    var bob = Math.sin(time * 1.6) * 3;
    var dy = geo.topY - dsize * 0.12 + bob;
    ctx.save();
    ctx.translate(cx, dy);
    ctx.rotate(wob * 0.22);
    var sc = 1 + punch * 0.1;
    ctx.scale(sc, 1 / sc * (1 + punch * 0.05));
    var ds = getDragon();
    if (ds) { var k = dsize / ds.size, dw = ds.cv.width / ds.dpr * k, dh = ds.cv.height / ds.dpr * k; ctx.drawImage(ds.cv, -dw / 2, -dh / 2, dw, dh); }
    ctx.restore();

    // Ambient: Muenzen fallen auf den Hort
    if (gps > 0 && !document.hidden) {
      ambient += dt * Math.min(5, 0.6 + Math.log10(gps + 1) * 0.7);
      while (ambient >= 1) {
        ambient -= 1;
        if (parts.length < 200) {
          var ax = cx + rnd(-0.7, 0.7) * geo.pw;
          parts.push({ x: ax, y: -10, vx: rnd(-14, 14), vy: rnd(40, 140), rot: rnd(0, 6.28), vr: rnd(-5, 5),
            size: rnd(0.22, 0.34), tint: Math.floor(Math.random() * 3), life: 0, max: 6, ambient: true });
        }
      }
    }

    // Glitzern
    sparkT -= dt;
    if (sparkT <= 0 && n > 3) {
      sparkT = rnd(0.12, 0.45);
      var cc = coins[Math.floor(Math.random() * len)];
      if (cc.rank < n && sparks.length < 14) {
        sparks.push({ x: cx + cc.x * geo.pw, y: baseY - cc.y * geo.ph - 4, age: 0, life: rnd(0.5, 0.9), r: rnd(4, 9) });
      }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var sp = sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
      var k = sp.age / sp.life, tri = k < 0.5 ? k * 2 : (1 - k) * 2;
      drawStar(sp.x, sp.y, sp.r * (0.4 + 0.6 * tri), tri);
    }

    // Partikel (Muenzen mit Schwerkraft)
    for (i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt;
      p.vy += 1500 * dt * (p.ambient ? 0.45 : 1);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      var dead = p.life >= p.max || p.y > H + 30;
      if (p.ambient && p.y >= surfaceY(p.x) - 3) dead = true;
      if (!p.ambient && p.vy > 0 && p.y >= surfaceY(p.x) - 2 && p.y < baseY) dead = true;
      if (dead) { parts.splice(i, 1); continue; }
      var al = p.ambient ? 1 : clamp((p.max - p.life) / 0.3, 0, 1);
      drawCoinSprite(sprites[p.tint], p.x, p.y, base * p.size * 1.15, 0, Math.max(0.15, Math.abs(Math.cos(p.rot))), al);
    }

    // Popups
    for (i = pops.length - 1; i >= 0; i--) {
      var o = pops[i];
      o.age += dt;
      if (o.age >= o.life) { pops.splice(i, 1); continue; }
      var t = o.age / o.life;
      var a = t < 0.7 ? 1 : (1 - t) / 0.3;
      var py2 = o.y - 70 * (1 - Math.pow(1 - t, 2)) - (o.big ? 20 : 0);
      var fs = o.big ? 30 : 22 + (t < 0.15 ? (0.15 - t) * 40 : 0);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '800 ' + fs + 'px "Trebuchet MS","Segoe UI",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(60,32,0,0.85)';
      ctx.strokeText(o.text, o.x, py2);
      var tg = ctx.createLinearGradient(0, py2 - fs / 2, 0, py2 + fs / 2);
      tg.addColorStop(0, '#fffbd0'); tg.addColorStop(1, '#ffc928');
      ctx.fillStyle = tg;
            ctx.fillText(o.text, o.x, py2);
      ctx.restore();
    }
  };
})();
