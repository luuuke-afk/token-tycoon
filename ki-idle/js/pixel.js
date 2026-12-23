/* Token Tycoon - pixel.js: Sprite-Renderer, Büro-Szene, Münzen, Pixel-Chart */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var P = KI.pixel = {};
  var cache = {}, sizeCache = {};

  function hash(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
  function def(name) { var S = KI.SPRITES; return S && S[name] && S[name].rows ? S[name] : null; }
  P.has = function (name) { return !!def(name); };

  function guessSize(name) {
    if (/^ceo|^visitor_/.test(name)) return [16, 24];
    if (/^fx_/.test(name)) return [8, 8];
    if (/^rack/.test(name)) return [12, 20];
    if (/^coin/.test(name)) return [8, 8];
    return [16, 16];
  }
  /** Sprite-Groesse {w,h} (gecacht; Rueckgabe nur lesen). */
  P.size = function (name) {
    if (sizeCache[name]) return sizeCache[name];
    var d = def(name), r;
    if (!d) r = { w: guessSize(name)[0], h: guessSize(name)[1] };
    else {
      var w = 0;
      d.rows.forEach(function (row) { if (row.length > w) w = row.length; });
      r = { w: w, h: d.rows.length };
      sizeCache[name] = r;
    }
    return r;
  };

  /** Sprite -> Canvas (gecacht pro Name + Skalierung). Fehlt er: Platzhalter. */
  P.sprite = function (name, scale) {
    scale = Math.max(1, Math.floor(scale || 1));
    var key = name + '@' + scale;
    if (cache[key]) return cache[key];
    var d = def(name), sz = P.size(name), c = document.createElement('canvas');
    c.width = sz.w * scale; c.height = sz.h * scale;
    var g = c.getContext('2d');
    if (d) {
      var pal = d.palette || {};
      for (var y = 0; y < d.rows.length; y++) {
        var row = d.rows[y];
        for (var x = 0; x < row.length; x++) {
          var ch = row.charAt(x);
          if (ch === '.' || ch === ' ') continue;
          var col = pal[ch];
          if (!col) continue;
          g.fillStyle = col;
          g.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    } else {
      var hue = hash(name) % 360;
      g.fillStyle = 'hsl(' + hue + ',55%,30%)'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = 'hsl(' + hue + ',65%,58%)';
      g.fillRect(scale, scale, c.width - 2 * scale, c.height - 2 * scale);
      g.fillStyle = 'hsl(' + hue + ',55%,42%)';
      g.fillRect(2 * scale, 2 * scale, c.width - 4 * scale, c.height - 4 * scale);
    }
    cache[key] = c;
    return c;
  };

  /** Einfarbige Silhouette (für gesperrte Karten). */
  P.silhouette = function (name, scale) {
    scale = Math.max(1, Math.floor(scale || 1));
    var key = name + '@' + scale + '#sil';
    if (cache[key]) return cache[key];
    var src = P.sprite(name, scale), c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    var g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#1b2250';
    g.fillRect(0, 0, c.width, c.height);
    cache[key] = c;
    return c;
  };

  /** Frische Canvas-Kopie fürs DOM. */
  P.element = function (name, scale, sil) {
    var src = sil ? P.silhouette(name, scale) : P.sprite(name, scale);
    var c = document.createElement('canvas');
    c.width = src.width; c.height = src.height; c.className = 'px';
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  };

  /* ================= Pixel-Chart ================= */
  P.drawChart = function (cv, data) {
    var W = 120, H = 48;
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    var g = cv.getContext('2d');
    g.fillStyle = '#080c26'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#18204e';
    for (var gy = 8; gy < H; gy += 10) for (var gx = 0; gx < W; gx += 4) g.fillRect(gx, gy, 2, 1);
    if (!data || data.length < 2) return;
    var min = Infinity, max = -Infinity, i;
    for (i = 0; i < data.length; i++) { if (data[i] < min) min = data[i]; if (data[i] > max) max = data[i]; }
    if (max - min < max * 0.01) { var mid = (max + min) / 2; min = mid * 0.99; max = mid * 1.01; }
    var n = data.length, up = data[n - 1] >= data[0];
    var col = up ? '#4cff6a' : '#ff5470', dim = up ? '#1d6b2c' : '#7a2236';
    var pts = [];
    for (i = 0; i < n; i++) {
      pts.push([Math.round(2 + i * (W - 5) / (n - 1)), Math.round(H - 4 - (data[i] - min) / (max - min) * (H - 9))]);
    }
    g.fillStyle = dim;
    for (i = 0; i < n - 1; i++) {
      var x0 = pts[i][0], x1 = pts[i + 1][0];
      for (var x = x0; x <= x1; x++) {
        var t = x1 === x0 ? 0 : (x - x0) / (x1 - x0), yy = Math.round(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t);
        for (var y = yy + 2; y < H - 1; y += 2) g.fillRect(x, y, 1, 1);
      }
    }
    g.fillStyle = col;
    for (i = 0; i < n - 1; i++) {
      var ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
      var dx = Math.abs(bx - ax), dy = -Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1, err = dx + dy;
      for (var guard = 0; guard < 400; guard++) {
        g.fillRect(ax, ay, 1, 1);
        if (ax === bx && ay === by) break;
        var e2 = 2 * err;
        if (e2 >= dy) { err += dy; ax += sx; }
        if (e2 <= dx) { err += dx; ay += sy; }
      }
    }
    var last = pts[n - 1];
    g.fillStyle = '#ffffff'; g.fillRect(last[0] - 1, last[1] - 1, 3, 3);
  };


  /* ================= Büro-Szene (v0.11: Raum 256x144, Stationsraster 4x3) ================= */
  var W = 256, H = 144, WALL = 36;
  /** Raster: 4 Spalten (x links), 3 Reihen (Fuss-Linie y); Station 52 breit, Luecken 10 px; Gaenge (Fuss) 45/79/113; Kabelkanaele y 42/77/111. */
  var COL_X = [10, 72, 134, 196], ROW_F = [68, 102, 136], STW = 52, GANG = [45, 79, 113], CH_Y = [42, 77, 111];
  var BOX_X = [67, 129, 191], BOX_OF = [0, 1, 1, 2], LAMP_X = [36, 98, 160, 222], LANE_Y = 45;
  var cv = null, ctx = null, scale = 3, bgKey = '', bg = null;
  var T = 0, walkers = [], walkSig = '';
  var LED = ['#4cff6a', '#ffd23f', '#35d0ff', '#ff5470'];

  /* ================= v0.7: Effekte (Partikel-Pool, Ringe, Wipe, Mitarbeiter) ================= */
  var mqRM = (window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);
  /** true = ruhige Effekte (Option "ruhig" oder prefers-reduced-motion): kein Wackeln/Blitz, Partikel durch 3. */
  KI.calm = function () { var s = KI.state; return !!((s && s.settings && s.settings.fx === 'ruhig') || (mqRM && mqRM.matches)); };
  var POOL_MAX = 120, pool = [], dropT = {}, rings = [], COIN_MAX = 16, coinPool = [], PKT_MAX = 32, pkts = [];
  var hoverId = null, wipeT = 0, WIPE_DUR = 0.6, oldBg = null, oldEnv = null, shakeT = 0, flashEl = null, staff = [];
  var GOLDC = ['#ffd23f', '#fff6a0', '#ffffff'], MSC = ['#ffd23f', '#fff6a0', '#ffb000'], CONF = ['#4cff6a', '#ffd23f', '#35d0ff', '#ff5470', '#ffffff'];
  var STAFF_N = [1, 2, 3, 4, 5, 5, 6, 6], SHIRT = ['#e05a5a', '#4a8ae0', '#4cc060', '#e0a030', '#a060e0', '#35c0c8'], HAIR = ['#3a2a20', '#d8b040', '#1a1a22', '#8a4a2a'];
  var GLYPHS = [['.###.', '#.#..', '.###.', '..#.#', '.###.'], ['..#..', '..#..', '..#..', '.....', '..#..'], ['.....', '.....', '.....', '.....', '#.#.#'], ['.###.', '#...#', '..##.', '.....', '..#..']];
  var staffCache = {}, order = [], visFig = { name: '', x: 0, y: 0, dir: 1, fr: 0 };
  (function () {
    var i;
    for (i = 0; i < POOL_MAX; i++) pool.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, g: 140, life: 0, w: 1, h: 1, c: '#fff' });
    for (i = 0; i < 4; i++) rings.push({ on: false, x: 0, y: 0, t: 0 });
    for (i = 0; i < COIN_MAX; i++) coinPool.push({ on: false, fly: false, ph: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 0, sx: 0, sy: 0 });
    for (i = 0; i < PKT_MAX; i++) pkts.push({ on: false, d: 0, sx: 0, cy: 0, bx: 0, bi: 0, c: 0 });
  })();

  var THEME = {
    garage:     { wall: '#3a4058', wall2: '#333950', f1: '#5a5a62', f2: '#50505a', base: '#22253a' },
    office:     { wall: '#4a5a8a', wall2: '#43527f', f1: '#7a6a52', f2: '#6e5f49', base: '#2a3252' },
    loft:       { wall: '#7a4a3a', wall2: '#6e4234', f1: '#8a8a94', f2: '#7c7c86', base: '#3a2420' },
    campus:     { wall: '#3d6a7a', wall2: '#386272', f1: '#a8b0b8', f2: '#9aa2aa', base: '#1f3a46' },
    datacenter: { wall: '#262e4c', wall2: '#20263e', f1: '#3a4468', f2: '#343d5e', base: '#10142a' },
    orbit:      { wall: '#2a2f4a', wall2: '#242842', f1: '#636e95', f2: '#586388', base: '#10132a' },
    moon:       { wall: '#2c2e38', wall2: '#262831', f1: '#8a8c94', f2: '#7e8088', base: '#16171e' },
    dyson:      { wall: '#24183a', wall2: '#1e1430', f1: '#4a3a66', f2: '#423460', base: '#0e0818' }
  };
  /** Bauplatten, Lichtfarbe und Tonlage je Stufe (pad: Fuell-/Randfarbe der Bauplatz-Platte, lite: Lichtstreifen der kalten Raeume). */
  var PAD = {
    garage: ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.12)', null], office: ['rgba(60,36,16,0.22)', 'rgba(255,230,180,0.14)', null],
    loft: ['rgba(150,50,80,0.34)', 'rgba(230,130,150,0.5)', null], campus: ['rgba(110,160,220,0.16)', 'rgba(255,255,255,0.3)', null],
    datacenter: ['rgba(53,208,255,0.06)', 'rgba(53,208,255,0.32)', '53,208,255'], orbit: ['rgba(255,210,63,0.06)', 'rgba(255,210,63,0.28)', '138,180,255'],
    moon: ['rgba(255,138,42,0.06)', 'rgba(255,170,100,0.26)', '255,176,112'], dyson: ['rgba(160,96,255,0.12)', 'rgba(190,140,255,0.45)', '160,96,255']
  };

  /* ================= v0.12: Büro-Wow - Licht je Stufe, Farben je KI/Skin ================= */
  // amb = Schattenfarbe, fa/wa = max. Abdunklung Boden/Wand, lc = Lichtfarbe, k = Lichtart (cone: Haengelampen, sun: Sonnenstreifen, strip: kalte Lichtleisten)
  var LIGHT = {
    garage:     { amb: '12,8,24',  fa: 0.58, wa: 0.40, lc: '255,184,104', k: 'cone' },
    office:     { amb: '10,12,34', fa: 0.46, wa: 0.30, lc: '255,226,168', k: 'cone' },
    loft:       { amb: '22,6,26',  fa: 0.54, wa: 0.34, lc: '255,140,96',  k: 'cone' },
    campus:     { amb: '12,30,52', fa: 0.22, wa: 0.00, lc: '255,248,220', k: 'sun' },
    datacenter: { amb: '2,6,24',   fa: 0.58, wa: 0.40, lc: '53,208,255',  k: 'strip' },
    orbit:      { amb: '4,8,32',   fa: 0.50, wa: 0.16, lc: '138,180,255', k: 'strip' },
    moon:       { amb: '10,8,18',  fa: 0.52, wa: 0.16, lc: '255,176,112', k: 'strip' },
    dyson:      { amb: '14,2,30',  fa: 0.58, wa: 0.16, lc: '170,110,255', k: 'strip' }
  };
  /** Lichtfarbe je KI (Schein um die Station, Neonleiste ab x50). */
  var AICOL = { mini: '#5fe08a', chat: '#5aa0ff', code: '#39ff88', bild: '#ff6fb8', agent: '#ff9f43', forscher: '#c15cff', super: '#ff8fc8', agi: '#a070ff', quant: '#3ef0c8', schwarm: '#ffd23f', sim: '#3ed8f0', kosmos: '#ff4fd8' };
  /** Datenfarbe je Skin (Pakete, Datenbus, Bauplan-Hologramm): [Hauptfarbe, Zweitfarbe]. */
  /* Quelle der Wahrheit ist --neon/--neon2 je Skin in css/style.css (dataCol liest sie); diese Tabelle ist nur Rueckfall. Beide synchron halten. */
  P.aiColor = function (id) { return AICOL[id] || ('#' + ((hash(id) & 0x7f7f7f) | 0x404040).toString(16)); };
  var SKIN_DATA = { classic: ['#7af0ff', '#ffd23f'], matrix: ['#00ff41', '#a8ffbc'], amber: ['#ffb000', '#ffe08a'], handheld: ['#9bbc0f', '#e0f080'], vapor: ['#ff71ce', '#01cdfe'] };
  var BAYER = [0, 0.5, 0.75, 0.25]; // 2x2-Ordered-Dither
  var rgbCache = {};
  function rgbOf(hex) {
    if (rgbCache[hex]) return rgbCache[hex];
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    var v = parseInt(h, 16) || 0;
    return (rgbCache[hex] = ((v >> 16) & 255) + ',' + ((v >> 8) & 255) + ',' + (v & 255));
  }
  /** Feld f(x,y) -> Alpha als quantisierte, geditherte Pixelflaeche (Laeufe je Zeile, nur beim Cachen). */
  function paintField(g, x0, y0, w, h, rgb, step, f) {
    var strs = [], x, y, lv, run, rx, maxLv = Math.ceil(1 / step);
    for (y = y0; y < y0 + h; y++) {
      run = 0; rx = x0;
      for (x = x0; x <= x0 + w; x++) {
        lv = x < x0 + w ? Math.min(maxLv, Math.floor(f(x, y) / step + BAYER[((y & 1) << 1) | (x & 1)])) : -1;
        if (lv < 0 && x < x0 + w) lv = 0;
        if (lv !== run) {
          if (run > 0) { g.fillStyle = strs[run] || (strs[run] = 'rgba(' + rgb + ',' + Math.min(1, run * step).toFixed(3) + ')'); g.fillRect(rx, y, x - rx, 1); }
          run = lv; rx = x;
        }
      }
    }
  }
  var glowCache = {};
  /** Pixel-Lichtschein (Ellipse rx/ry, Spitze peak, 5 harte Stufen + Dither), gecacht. Gezeichnet mit 'lighter'. */
  function glowImg(rgb, rx, ry, peak, ex) {
    ex = ex || 1.3;
    var key = rgb + '|' + rx + '|' + ry + '|' + peak + '|' + ex;
    if (glowCache[key]) return glowCache[key];
    var c = mk(rx * 2 + 1, ry * 2 + 1);
    paintField(c.getContext('2d'), 0, 0, c.width, c.height, rgb, peak / 5, function (x, y) {
      var dx = (x - rx) / rx, dy = (y - ry) / ry, d = Math.sqrt(dx * dx + dy * dy);
      return d >= 1 ? 0 : peak * Math.pow(1 - d, ex);
    });
    return (glowCache[key] = c);
  }
  /** Lampenlicht je Lichtart (Alpha 0..~0.16) - fuer Lampen-Ebene und Schatten-Feld. */
  function lampF(k, x, y) {
    var v = 0, i, d, u, px, py;
    if (k === 'cone') {
      for (i = 0; i < 4; i++) {
        var lx = LAMP_X[i], ax = Math.abs(x - lx);
        if (y >= 3 && y < 66) { var half = 2 + (y - 3) * 0.42; if (ax < half) v = Math.max(v, 0.11 * (1 - (y - 3) / 90) * (1 - Math.pow(ax / half, 3))); }
        px = (x - lx) / 31; py = (y - 61) / 12; d = px * px + py * py;
        if (d < 1) v = Math.max(v, 0.2 * (1 - d));
      }
    } else if (k === 'sun') { // schraege Sonnenstreifen aus der Glasfront
      if (y >= WALL) for (i = -1; i < 5; i++) { u = x - (i * 64 + 18) - (y - WALL) * 0.6; if (u >= 0 && u < 24) v = Math.max(v, 0.1 * (1 - (y - WALL) / 150) * (u < 3 || u > 20 ? 0.55 : 1)); }
    } else { // Lichtleisten an der Decke + kalte Baender ueber den Kabelkanaelen
      if (y < 12) for (i = 0; i < 4; i++) { u = Math.abs(x - LAMP_X[i]); if (u < 18) v = Math.max(v, 0.12 * (1 - y / 12) * (1 - u / 18)); }
      for (i = 0; i < 3; i++) { d = Math.abs(y - CH_Y[i]) / 6; if (d < 1) v = Math.max(v, 0.11 * (1 - d) * (1 - d)); }
    }
    return v;
  }
  /** Abdunklung (Raum im Halbdunkel; hinten an den Lampen heller, vorn dunkler). */
  function shadeRoom(g, id) {
    var L = LIGHT[id] || LIGHT.garage;
    paintField(g, 0, 0, W, H, L.amb, 0.04, function (x, y) {
      var d;
      if (y < WALL) { d = L.wa * (0.75 + 0.25 * (1 - y / WALL)); return Math.max(0, d - lampF(L.k, x, y + 26) * 2); }
      d = L.fa * (0.62 + 0.58 * (y - WALL) / (H - WALL));
      return Math.max(0, Math.min(0.8, d - lampF(L.k, x, y) * 2.4));
    });
  }
  var lampImg = null, lampKey = '', lampY0 = 0, lampY1 = H;
  var GL = { fence: null, beacon: null, shelf: null, hot: null, holo: null, holoC: '' };
  function glFix() { if (!GL.fence) { GL.fence = glowImg('255,56,96', 30, 12, 0.3); GL.beacon = glowImg('255,138,42', 9, 6, 0.45); GL.shelf = glowImg('255,210,63', 30, 16, 0.3); GL.hot = glowImg('255,50,30', 36, 24, 0.62, 0.75); } return GL; }
  /** Schein einer Station in ihrer KI-Farbe (am Platz gecacht). */
  function slGlow(sl) { return sl.glow || (sl.glow = glowImg(rgbOf(sl.hue), 36, 24, 0.62, 0.75)); }
  function buildLamps(id) {
    var L = LIGHT[id] || LIGHT.garage, c = mk(W, H), x, y;
    paintField(c.getContext('2d'), 0, 0, W, H, L.lc, 0.02, function (x, y) { return lampF(L.k, x, y); });
    lampY0 = H; lampY1 = 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x += 2) if (lampF(L.k, x, y) >= 0.01) { if (y < lampY0) lampY0 = y; lampY1 = y + 1; break; }
    if (lampY1 <= lampY0) { lampY0 = 0; lampY1 = 1; }
    return c;
  }

  function sceneId() {
    var s = KI.state, d = KI.DATA.levels[s.level];
    if (d && d.scene && THEME[d.scene]) return d.scene;
    var fb = ['garage', 'office', 'loft', 'campus', 'datacenter', 'orbit', 'moon', 'dyson'];
    return fb[Math.min(s.level, fb.length - 1)];
  }
  function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  P.sceneId = sceneId;

  /** Boden-Material je Stufe (auf den 8x8-Kacheln; Perspektiv-Fugen kommen danach). */
  function floorMat(g, id, t, rd) {
    var x, y, i;
    for (y = WALL + 3; y < H; y += 8) for (x = 0; x < W; x += 8) R(g, x, y, 8, 8, ((x + y) >> 3) & 1 ? t.f1 : t.f2);
    if (id === 'garage' || id === 'loft') { // Beton: Sprenkel, Risse, Oelfleck
      for (i = 0; i < 110; i++) R(g, Math.floor(rd() * W), WALL + 3 + Math.floor(rd() * (H - WALL - 3)), 1, 1, rd() < 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.12)');
      if (id === 'garage') {
        R(g, 214, 40, 14, 3, 'rgba(8,8,20,0.38)'); R(g, 217, 39, 8, 1, 'rgba(8,8,20,0.3)');
        for (i = 0; i < 12; i++) R(g, 150 + i * 2 + (i & 1), 40 + (i % 3), 2, 1, 'rgba(0,0,0,0.3)');
      }
    } else if (id === 'office') { // Parkett
      for (y = WALL + 3, i = 0; y < H; y += 4, i++) { R(g, 0, y, W, 1, 'rgba(0,0,0,0.2)'); for (x = (i & 1) * 12; x < W; x += 24) R(g, x, y, 1, 4, 'rgba(0,0,0,0.16)'); }
    } else if (id === 'campus') { // helle Fliesen
      for (x = 0; x < W; x += 8) R(g, x, WALL + 3, 1, H - WALL - 3, 'rgba(0,0,0,0.1)');
      for (y = WALL + 3; y < H; y += 8) R(g, 0, y, W, 1, 'rgba(0,0,0,0.1)');
    } else if (id === 'datacenter') { // Doppelboden, gelocht
      for (y = WALL + 4; y < H; y += 4) for (x = 0; x < W; x += 4) R(g, x + 1, y, 2, 1, 'rgba(5,7,26,0.7)');
      for (x = 0; x < W; x += 16) R(g, x, WALL + 3, 1, H - WALL - 3, 'rgba(0,0,0,0.35)');
    } else if (id === 'orbit') { // Nietplatten
      for (y = WALL + 3; y < H; y += 16) for (x = 0; x < W; x += 16) { R(g, x, y, 16, 1, 'rgba(0,0,0,0.3)'); R(g, x, y, 1, 16, 'rgba(0,0,0,0.3)'); R(g, x + 2, y + 2, 1, 1, 'rgba(255,255,255,0.35)'); R(g, x + 13, y + 2, 1, 1, 'rgba(255,255,255,0.35)'); R(g, x + 2, y + 13, 1, 1, 'rgba(255,255,255,0.35)'); R(g, x + 13, y + 13, 1, 1, 'rgba(255,255,255,0.35)'); }
    } else if (id === 'moon') { // Gitterrost
      for (y = WALL + 4; y < H; y += 3) R(g, 0, y, W, 1, 'rgba(0,0,0,0.28)');
      for (x = 0; x < W; x += 8) R(g, x, WALL + 3, 1, H - WALL - 3, 'rgba(255,255,255,0.1)');
    } else { // dyson: violettes Leuchtgitter
      for (x = 0; x < W; x += 16) R(g, x, WALL + 3, 1, H - WALL - 3, 'rgba(160,96,255,0.4)');
      for (y = WALL + 3; y < H; y += 16) { R(g, 0, y, W, 1, 'rgba(160,96,255,0.4)'); for (x = 0; x < W; x += 16) R(g, x - 1, y - 1, 3, 3, 'rgba(200,160,255,0.5)'); }
    }
  }

  /** Rueckwand-Props je Stufe (nur y <= 35; Regal-Bereich x 106-150 / y 0-22 bleibt frei). */
  function wallProps(g, id, t) {
    var i, x;
    if (id === 'garage') {
      R(g, 18, 6, 64, 29, '#6a7080'); R(g, 20, 8, 60, 25, '#8a90a0');
      for (i = 0; i < 6; i++) R(g, 20, 11 + i * 4, 60, 1, '#6a7080');
      R(g, 46, 31, 8, 2, '#2a2a34');
      R(g, 154, 26, 46, 3, '#9a7a44'); R(g, 154, 29, 46, 1, '#5a4224'); R(g, 156, 30, 3, 6, '#3a3a44'); R(g, 195, 30, 3, 6, '#3a3a44');
      R(g, 160, 20, 10, 6, '#c04a4a'); R(g, 176, 17, 2, 9, '#c8ccd8'); R(g, 175, 16, 4, 2, '#8a90a0'); R(g, 184, 21, 12, 5, '#4a6aa0');
      R(g, 206, 8, 32, 24, '#2a3a5a'); R(g, 208, 10, 28, 20, '#6aa0d8'); R(g, 221, 10, 2, 20, '#2a3a5a'); R(g, 208, 19, 28, 2, '#2a3a5a');
      R(g, 240, 22, 14, 14, '#b8924a'); R(g, 240, 22, 14, 2, '#d8b266'); R(g, 246, 22, 2, 14, '#8a6a30');
      R(g, 92, 26, 10, 10, '#b8924a'); R(g, 92, 26, 10, 2, '#d8b266');
    } else if (id === 'office') {
      R(g, 18, 6, 50, 28, '#20284a'); R(g, 20, 8, 46, 24, '#7ab8f0'); R(g, 20, 20, 46, 12, '#4a6aa0');
      for (i = 0; i < 6; i++) R(g, 22 + i * 7, 14 + (i % 3) * 4, 5, 18 - (i % 3) * 4, '#2e4678');
      R(g, 42, 8, 2, 24, '#20284a');
      R(g, 76, 8, 24, 24, '#20284a'); R(g, 78, 10, 20, 20, '#7ab8f0'); R(g, 78, 22, 20, 8, '#4a6aa0'); R(g, 87, 10, 2, 20, '#20284a');
      R(g, 160, 8, 28, 22, '#d8c8a0'); R(g, 162, 10, 24, 18, '#c04a4a'); R(g, 168, 13, 12, 12, '#ffd23f');
      R(g, 198, 9, 11, 11, '#e8ecff'); R(g, 199, 10, 9, 9, '#b8c0e0'); R(g, 203, 11, 1, 5, '#20284a'); R(g, 203, 15, 3, 1, '#20284a');
      R(g, 228, 26, 10, 10, '#8a5a32'); R(g, 224, 10, 18, 16, '#2f9a48'); R(g, 228, 6, 10, 8, '#3fc060');
    } else if (id === 'loft') {
      R(g, 0, 0, W, 4, '#2a2a34');
      for (x = 14; x < W; x += 44) { if (x > 90 && x < 150) continue; R(g, x, 6, 40, 30, '#2a2a34'); R(g, x + 2, 8, 36, 26, '#8ac8ff'); R(g, x + 19, 8, 2, 26, '#2a2a34'); R(g, x + 2, 20, 36, 2, '#2a2a34'); }
      R(g, 154, 36, 30, 1, '#ff3aa8'); R(g, 70, 0, 4, 9, '#2a2a34');
      R(g, 100, 26, 2, 9, '#ff3aa8');
    } else if (id === 'campus') {
      R(g, 0, 0, W, WALL, '#7ad0ff'); R(g, 0, 24, W, 12, '#4ca85a');
      for (i = 0; i < 8; i++) { R(g, 12 + i * 32, 17, 6, 12, '#7a4a2a'); R(g, 8 + i * 32, 8, 14, 14, '#2f8a3a'); R(g, 11 + i * 32, 5, 8, 5, '#4cb05a'); }
      for (i = 0; i <= W; i += 64) R(g, i, 0, 3, WALL, '#cfe6f0');
      R(g, 0, 33, W, 3, '#cfe6f0'); R(g, 10, 7, 40, 5, '#ffffff'); R(g, 200, 5, 32, 4, '#ffffff');
    } else if (id === 'datacenter') {
      for (i = 0; i < 4; i++) { R(g, 0, 5 + i * 4, W, 2, '#2c3350'); R(g, 0, 7 + i * 4, W, 1, '#10142a'); }
      for (i = 0; i < 16; i++) R(g, 8 + i * 16, 2, 6, 1, i % 3 === 0 ? '#4cff6a' : '#35d0ff');
      for (i = 0; i < W; i += 32) R(g, i, 24, 2, 12, '#2c3350');
      R(g, 190, 8, 52, 22, '#0a0d1e'); R(g, 192, 10, 48, 18, '#1a5a7a'); R(g, 192, 10, 48, 6, '#2a8aaa'); R(g, 215, 10, 2, 18, '#0a0d1e'); R(g, 192, 20, 48, 1, '#0a0d1e');
      R(g, 20, 14, 40, 18, '#0a0d1e'); R(g, 22, 16, 36, 14, '#10142a'); for (i = 0; i < 6; i++) R(g, 24 + i * 6, 18 + (i % 3) * 3, 4, 2, i % 2 ? '#35d0ff' : '#4cff6a');
    } else if (id === 'orbit') {
      R(g, 0, 0, W, WALL, '#05071a');
      for (i = 0; i < 52; i++) R(g, (i * 53) % W, (i * 17) % 34, 1, 1, i % 4 ? '#ffffff' : '#ffd23f');
      g.fillStyle = '#2a6ac8'; g.fillRect(150, 24, 106, 12); g.fillStyle = '#3a8ae0'; g.fillRect(162, 20, 80, 6);
      R(g, 176, 22, 16, 3, '#5ac060'); R(g, 200, 27, 12, 3, '#5ac060');
      for (i = 0; i < 6; i++) R(g, i * 52, 0, 3, WALL, '#8a94b8');
      R(g, 0, 33, W, 3, '#8a94b8');
    } else if (id === 'moon') {
      R(g, 0, 0, W, WALL, '#05071a');
      for (i = 0; i < 46; i++) R(g, (i * 47) % W, (i * 13) % 30, 1, 1, i % 5 ? '#ffffff' : '#ffd23f');
      disc(g, 36, 16, 11, '#2a6ac8'); R(g, 28, 14, 8, 5, '#5ac060'); R(g, 38, 20, 6, 4, '#5ac060'); R(g, 30, 8, 8, 2, '#e8f0ff');
      R(g, 0, 28, W, 8, '#6e707a'); R(g, 0, 33, W, 3, '#4a4c56');
      for (i = 0; i < 8; i++) { R(g, 6 + i * 34, 27 + (i % 2) * 2, 14, 3, '#56585f'); R(g, 8 + i * 34, 28 + (i % 2) * 2, 10, 1, '#3a3c44'); }
      for (i = 0; i < 6; i++) R(g, i * 52, 0, 3, WALL, '#8a8e9c');
    } else {
      R(g, 0, 0, W, WALL, '#03020a');
      for (i = 0; i < 50; i++) R(g, (i * 41) % W, (i * 11) % 32, 1, 1, i % 3 ? '#ffffff' : '#ff9ad8');
      R(g, 36, 5, 36, 29, '#6a5a8a'); R(g, 38, 7, 32, 25, '#14082a'); disc(g, 54, 20, 11, '#7a3a00'); disc(g, 54, 20, 8, '#ffb000'); disc(g, 54, 20, 5, '#ffe070');
      R(g, 53, 7, 2, 25, '#6a5a8a'); R(g, 38, 19, 32, 2, '#6a5a8a'); R(g, 36, 5, 36, 1, '#a090c0');
      for (i = 0; i < W; i += 4) { var ry = 20 + Math.round(Math.sin(i / 30) * 7); if (i < 34 || i > 74) { R(g, i, ry, 4, 3, '#35d0ff'); R(g, i, ry + 3, 4, 1, '#0a5a8a'); } }
      for (i = 0; i < 6; i++) R(g, i * 52, 0, 3, WALL, '#6a5a8a');
    }
  }

  /** Statischer Raum (gecacht je Stufe): Rueckwand, Boden mit Material/Fugen, Bauplatten, Kabelkanaele, Verteilerkaesten, Licht, Vignette. */
  function buildBg(id) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), t = THEME[id], pd = PAD[id], rd = rng(hash(id) + 11), x, y, i, j, k;
    // Rueckwand + Mauerfugen
    R(g, 0, 0, W, WALL, t.wall);
    for (y = 0; y < WALL; y += 8) {
      R(g, 0, y + 7, W, 1, t.wall2);
      for (x = (y / 8 % 2) * 8; x < W; x += 16) R(g, x, y, 1, 8, t.wall2);
    }
    wallProps(g, id, t);
    // Seitenwand-Schraegen (Tiefe) + Decken-Schatten
    for (y = 0; y < WALL; y++) { var sw = 9 - Math.floor(y / 4); if (sw > 0) { R(g, 0, y, sw, 1, 'rgba(0,0,0,0.3)'); R(g, W - sw, y, sw, 1, 'rgba(0,0,0,0.3)'); } }
    R(g, 0, 0, W, 2, 'rgba(0,0,0,0.25)');
    // Seitentuer links (Besucher kommen hier herein)
    R(g, 2, 11, 12, 26, '#0a0d1e'); R(g, 3, 12, 10, 25, '#2c3350'); R(g, 4, 13, 8, 12, '#3a4468'); R(g, 4, 27, 8, 9, '#232a44'); R(g, 11, 27, 1, 2, '#ffd23f');
    // Boden: Material, drei Helligkeitsbaender (hinten dunkler), Perspektiv-Fugen auf (128,-60)
    floorMat(g, id, t, rd);
    R(g, 0, WALL + 3, W, 32, 'rgba(0,0,0,0.16)'); R(g, 0, WALL + 35, W, 34, 'rgba(0,0,0,0.08)');
    for (i = -9; i <= 17; i++) {
      var xb = i * 32 - 16;
      for (y = WALL + 3; y < H; y++) { x = Math.round(128 + (xb - 128) * (y + 60) / (H - 1 + 60)); if (x >= 0 && x < W) R(g, x, y, 1, 1, 'rgba(0,0,0,0.09)'); }
    }
    var js = [44, 52, 61, 72, 85, 100, 118, 139];
    for (i = 0; i < js.length; i++) R(g, 0, js[i], W, 1, 'rgba(0,0,0,0.09)');
    // Sockel mit Lichtkante
    R(g, 0, WALL, W, 3, t.base); R(g, 0, WALL, W, 1, 'rgba(255,255,255,0.18)'); R(g, 0, WALL + 2, W, 1, 'rgba(0,0,0,0.3)');
    if (pd[2]) R(g, 0, WALL + 3, W, 1, 'rgba(' + pd[2] + ',0.55)');
    // Bauplatten (12 Plaetze) mit Rand + Schatten unter der Plakette
    for (j = 0; j < 3; j++) for (i = 0; i < 4; i++) {
      x = COL_X[i]; y = ROW_F[j];
      R(g, x - 1, y - 25, 54, 34, pd[0]);
      R(g, x - 1, y - 25, 54, 1, pd[1]); R(g, x - 1, y - 25, 1, 34, pd[1]);
      R(g, x - 1, y + 8, 54, 1, 'rgba(0,0,0,0.3)'); R(g, x + 52, y - 25, 1, 34, 'rgba(0,0,0,0.22)');
      if (id === 'loft') for (k = 0; k < 9; k++) R(g, x + 1 + k * 6, y - 20 + (k % 3) * 7, 1, 1, 'rgba(255,200,210,0.25)');
      R(g, x, y + 7, 52, 1, 'rgba(0,0,0,0.35)');
    }
    // Kabelkanaele in den Gaengen + Steigleitungen in den Luecken zu den Verteilerkaesten am Sockel
    for (j = 0; j < 3; j++) {
      R(g, 4, CH_Y[j], W - 8, 1, t.base); R(g, 4, CH_Y[j] - 1, W - 8, 1, 'rgba(255,255,255,0.1)');
      for (i = 0; i < 9; i++) R(g, 12 + i * 28, CH_Y[j] - 1, 2, 3, t.base);
    }
    for (i = 0; i < 3; i++) {
      R(g, BOX_X[i], WALL + 5, 1, CH_Y[2] - WALL - 4, t.base);
      for (j = 0; j < 3; j++) R(g, BOX_X[i] - 1, CH_Y[j] - 1, 3, 3, t.base);
      var bx = BOX_X[i] - 4;
      R(g, bx, WALL + 1, 9, 7, '#10142a'); R(g, bx + 1, WALL + 2, 7, 5, '#2c3350'); R(g, bx + 1, WALL + 2, 7, 1, '#6a7ab0'); R(g, bx + 2, WALL + 6, 5, 1, '#10142a');
    }
    // v0.12: Datenbus-Steigleitung vom mittleren Verteilerkasten hoch zum Pokalregal
    R(g, 129, 20, 1, WALL - 19, t.base); R(g, 130, 20, 1, WALL - 19, 'rgba(255,255,255,0.08)');
    for (y = 23; y < WALL; y += 5) R(g, 128, y, 3, 1, t.base);
    // v0.12: Raum im Halbdunkel (gedithertes Schatten-Feld); Licht kommt dynamisch dazu (Lampen-Ebene, Stationsschein)
    if (pd[2]) R(g, 0, WALL + 3, W, H - WALL - 3, 'rgba(' + pd[2] + ',0.05)');
    shadeRoom(g, id);
    if (pd[2]) for (j = 0; j < 3; j++) R(g, 6, CH_Y[j] + (j ? -2 : 1), W - 12, 1, 'rgba(' + pd[2] + ',0.4)');
    for (k = 0; k < 4; k++) {
      var lp = LAMP_X[k];
      if (!pd[2]) { R(g, lp - 3, 0, 6, 1, '#8a8a94'); R(g, lp - 3, 1, 6, 2, '#ffe080'); R(g, lp - 1, 1, 2, 1, '#fffbe0'); }
      else { R(g, lp - 14, 0, 28, 1, '#5a6488'); R(g, lp - 12, 1, 24, 1, 'rgb(' + pd[2] + ')'); R(g, lp - 8, 2, 16, 1, 'rgba(' + pd[2] + ',0.4)'); }
    }
    // Vignette als Dither an den Raumkanten
    g.fillStyle = 'rgba(0,0,0,0.3)';
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var d = Math.min(x, W - 1 - x, H - 1 - y);
      if (d < 5 && ((x + y) & 1) === 0 && (d < 2 || (((x >> 1) + (y >> 1)) & 1) === 0)) g.fillRect(x, y, 1, 1);
    }
    return c;
  }
  /* ================= v0.10/v0.11: Pokalregal (fest an der Rueckwand, in allen Raeumen gleich) ================= */
  // 36x16 Regal (2 Bretter a 6 Plaetze), 4 px darueber die Legenden-Sterne; gecachte Ebene, nur die Kernpixel pulsieren.
  var SHELF = [110, 4];
  var SH_W = 36, SH_H = 16, SH_TOP = 4, SH_PEN = 7; // SH_PEN: Wimpel (Rival Feuds) unter dem Regal
  var PENNANT = ['#ff5470', '#35d0ff', '#4cff6a', '#ff8a2a', '#c090ff'];
  var PEN_SEASON = ['#c47a3a', '#c8d0dc', '#ffd23f']; // Saison 1-3: Bronze, Silber, Gold; 4: Skin-Datenfarbe, ab 5: Skin-Akzent (v0.19)
  function penCol(k, v) { return v <= 3 ? PEN_SEASON[(v < 1 ? 1 : v) - 1] : dataC[v === 4 ? 0 : 1]; }
  var TROPHY = {
    cup:    ['#####', '#.#.#', '.###.', '..#..', '..#..', '.###.'],
    star:   ['..#..', '#####', '.###.', '.###.', '.#.#.', '#...#'],
    disk:   ['.###.', '#####', '##.##', '#####', '#####', '.###.'],
    rocket: ['..#..', '.###.', '.###.', '.###.', '#.#.#', '..#..'],
    gem:    ['.....', '.###.', '#####', '.###.', '..#..', '..#..'],
    chip:   ['.....', '#####', '#####', '#####', '#####', '#.#.#']
  };
  var shelfImg = null, shelfSig = '', shelfInfo = null, shelfDC = '';
  function buildShelf(info) {
    var c = document.createElement('canvas'); c.width = SH_W; c.height = SH_TOP + SH_H + SH_PEN;
    var g = c.getContext('2d'), b = SH_TOP, k, x, y, i;
    for (k = 0; k < info.stars; k++) { x = 1 + k * 4; R(g, x + 1, 0, 1, 3, '#ffd23f'); R(g, x, 1, 3, 1, '#ffd23f'); R(g, x + 1, 1, 1, 1, '#fff6a0'); }
    R(g, 0, b, SH_W, SH_H, '#2e1f12');
    if (info.sg > 0) { R(g, 0, b, SH_W, 1, '#35d0ff'); R(g, 0, b + SH_H - 1, SH_W, 1, '#35d0ff'); R(g, 0, b, 1, SH_H, '#35d0ff'); R(g, SH_W - 1, b, 1, SH_H, '#35d0ff'); }
    R(g, 0, b + 6, SH_W, 1, '#a47a48'); R(g, 0, b + 13, SH_W, 1, '#a47a48');
    for (k = 0; k < 12; k++) {
      var row = k < 6 ? 0 : 1, col = k % 6, by = b + row * 7, sx = 1 + col * 6, tr = info.trophies[k];
      if (!tr) { R(g, sx + 2, by + 5, 1, 1, '#5a4630'); continue; }
      var m = TROPHY[tr.shape] || TROPHY.cup, glint = false;
      g.fillStyle = tr.color;
      for (y = 0; y < 6; y++) for (x = 0; x < 5; x++) if (m[y].charAt(x) === '#') {
        g.fillRect(sx + x, by + y, 1, 1);
        if (!glint) { glint = true; g.globalAlpha = 0.75; g.fillStyle = '#ffffff'; g.fillRect(sx + x, by + y, 1, 1); g.globalAlpha = 1; g.fillStyle = tr.color; }
      }
    }
    for (k = 0; k < 5; k++) { // v0.18: je gewonnenem Rival Feud ein 4x6-Wimpel (feste Plaetze, 8 px Abstand)
      if (!(info.feud && info.feud[k])) continue;
      x = k * 8; y = b + SH_H + 1;
      var pc = penCol(k, info.feud[k]); // v0.19: Farbe = hoechste gewonnene Saison (Bronze, Silber, Gold, Neon, ab 5 Skin-Akzent)
      R(g, x, y, 1, 6, '#a47a48'); R(g, x + 1, y, 3, 2, pc); R(g, x + 1, y + 2, 2, 1, pc); R(g, x + 1, y + 3, 1, 1, pc);
      if (info.feud[k] >= 2) R(g, x + 3, y + 3, 1, 1, '#ffffff'); // Saison >= 2: weisser Glanzpunkt
    }
    for (i = 0; i < info.exits; i++) R(g, 1 + i + Math.floor(i / 5), b + 14, 1, 2, i % 5 === 4 ? '#ffd23f' : '#e8e0c8');
    if (info.over) { x = 1 + 20 + 4 + 1; R(g, x + 1, b + 14, 1, 2, '#ffd23f'); R(g, x, b + 15, 3, 1, '#ffd23f'); }
    return c;
  }
  function drawShelf() {
    var pos = SHELF, C = KI.chron;
    if (!pos || !C || !C.shelf) return;
    var info = C.shelf(), dc0 = dataCol()[0];
    if (info.sig !== shelfSig || !shelfImg || shelfDC !== dc0) { shelfSig = info.sig; shelfDC = dc0; shelfImg = buildShelf(info); }
    shelfInfo = info;
    ctx.drawImage(shelfImg, pos[0], pos[1] - SH_TOP);
    var n = Math.min(info.sg, 5), calm = KI.calm(), a;
    for (var k = 0; k < n; k++) { // pulsierender Kernpixel je Singularitaet
      a = calm ? 1 : 0.45 + 0.55 * Math.abs(Math.sin(T * 2 + k * 0.9));
      ctx.globalAlpha = a; ctx.fillStyle = '#e8ffff'; ctx.fillRect(pos[0] + 5 + k * 6, pos[1], 1, 1); ctx.globalAlpha = 1;
    }
  }
  /** Liegt der Raum-Punkt auf dem Regal (samt Sternen)? */
  P.shelfAt = function (x, y) {
    return !!KI.chron && x >= SHELF[0] && x <= SHELF[0] + SH_W && y >= SHELF[1] - SH_TOP && y <= SHELF[1] + SH_H;
  };
  P.shelfPos = function () { return SHELF; };

  /* ================= v0.19: Context-Window-Panel (Rueckwand rechts vom Regal, 96x18 bei x154,y3) ================= */
  // Breite des hellen Fensters = 12 + 7k px (k = 0: Rollladen, 12: voll). Gecachte Ebene je k und Skin-Farbe, 1 s Aufziehen bei neuer Stufe,
  // darin hoechstens 12 fallende 2x3-Token-Glyphen je Frame (ruhig: statisch). Keine Allokation pro Frame.
  var CXP = [154, 3], CX_W = 96, CX_H = 18;
  var cxImg = null, cxKey = -1, cxCol = '', cxShown = -1, cxFrom = 0, cxAnim = 0;
  function buildCtxPanel(k, c0, c1) {
    var w = KI.ctx.panelW(k), c = document.createElement('canvas'), g, y, x;
    c.width = w; c.height = CX_H; g = c.getContext('2d');
    R(g, 0, 0, w, CX_H, '#0b1020');
    g.globalAlpha = 0.14; R(g, 1, 1, w - 2, CX_H - 2, c0); g.globalAlpha = 1;
    if (k === 0) { // Rollladen: dunkle Lamellen, Griff
      for (y = 2; y < CX_H - 2; y += 3) { R(g, 1, y, w - 2, 2, '#2b3248'); R(g, 1, y + 2, w - 2, 1, '#171c2e'); }
      R(g, (w >> 1) - 2, CX_H - 5, 4, 2, '#8a93b0');
    } else {
      g.globalAlpha = 0.28;
      for (x = 24; x < w - 4; x += 24) R(g, x, 1, 1, CX_H - 2, c0); // Sprossen
      g.globalAlpha = 1;
    }
    g.globalAlpha = 0.85; R(g, 0, 0, w, 1, c0); R(g, 0, CX_H - 1, w, 1, c0); R(g, 0, 0, 1, CX_H, c0); R(g, w - 1, 0, 1, CX_H, c0); g.globalAlpha = 1;
    if (k >= 12) { R(g, 0, 0, 3, 1, c1); R(g, 0, 0, 1, 3, c1); R(g, w - 3, CX_H - 1, 3, 1, c1); R(g, w - 1, CX_H - 3, 1, 3, c1); } // ∞: goldene Ecken
    return c;
  }
  function drawCtxPanel(calm, dt) {
    var X = KI.ctx, inf = X && X.panel ? X.panel() : null, i, n, wv, w, c0, c1, ph, y;
    if (!inf || !inf.open) { cxShown = -1; return; }
    c0 = dataCol()[0]; c1 = dataC[1];
    if (cxKey !== inf.k || cxCol !== c0 || !cxImg) { cxKey = inf.k; cxCol = c0; cxImg = buildCtxPanel(inf.k, c0, c1); }
    w = X.panelW(inf.k);
    if (cxShown < 0 || inf.k < cxShown || calm) { cxAnim = 0; }
    else if (inf.k > cxShown) { cxFrom = X.panelW(cxShown); cxAnim = 1; }
    cxShown = inf.k;
    wv = w;
    if (cxAnim > 0) { cxAnim -= dt; if (cxAnim < 0) cxAnim = 0; ph = 1 - cxAnim; wv = Math.round(cxFrom + (w - cxFrom) * (ph * ph * (3 - 2 * ph))); }
    ctx.globalAlpha = 0.7; R(ctx, CXP[0], CXP[1], CX_W, CX_H, '#05070f'); ctx.globalAlpha = 1; // Mauernische
    ctx.drawImage(cxImg, 0, 0, wv, CX_H, CXP[0], CXP[1], wv, CX_H);
    n = inf.k > 0 ? Math.min(12, 3 + inf.k) : 0;
    if (n > 0 && wv > 10) {
      ctx.fillStyle = c0;
      for (i = 0; i < n; i++) {
        y = calm ? 2 + (i * 5) % 12 : 1 + (T * (7 + (i % 3) * 3) + i * 5.7) % 14;
        ctx.globalAlpha = (i & 1) ? 0.55 : 0.9;
        ctx.fillRect(CXP[0] + 2 + (i * 29 + 7) % (wv - 6), CXP[1] + (y | 0), 2, 3);
      }
      ctx.globalAlpha = 1;
    }
    if (inf.k < 12 && wv > 6) { ctx.fillStyle = c1; ctx.fillRect(CXP[0] + 1, CXP[1] + CX_H - 2, Math.floor((wv - 2) * Math.min(1, inf.pct)), 1); } // Fuellstand der naechsten Stufe
  }
  /** Liegt der Raum-Punkt auf dem Context-Window-Panel? */
  P.ctxAt = function (x, y) {
    return !!KI.ctx && KI.ctx.isOpen() && x >= CXP[0] && x <= CXP[0] + CX_W && y >= CXP[1] && y <= CXP[1] + CX_H;
  };

  /* ================= v0.6/v0.11: Szene fullscreen, Kamera, Eingabe ================= */
  var roomHKey = 0, IW = W, IH = H, OXs = 0, OYs = 0, env = null, envKey = '', rc = null;
  var camOn = false, camMin = 0, camX = 0, camTarget = 0, camDrag = null, camIdle = 0, camFW = W, focusKey = '';
  var layer = null, focusEl = null, hoverEl = null, hoverTxt = '', hoverL = '', hoverT = '', hoverKind = 0, shelfHot = false, ctxHot = false, tapId = null, tapT = 0;
  function layerEl() { return layer || (layer = document.getElementById('scene-labels')); }

  /** Seitenleistenbreite (identisch zu --side-w im CSS). */
  function sideW(vw) { return vw >= 800 ? (vw >= 1200 ? Math.min(460, Math.max(360, Math.round(vw * 0.25))) : 340) : 0; } // v0.13: clamp(360px, 25vw, 460px) / 340 px
  /** Raum in Client-Pixeln: { ox, oy, s } (ox/oy = interne Einheiten der Raum-Ecke links oben). */
  P.room = function () { return { ox: OXs, oy: OYs, s: scale }; };
  /** Raum-Koordinate (x,y) -> Client-Pixel (ohne Wackeln). */
  P.toScreen = function (x, y) {
    var r = rc || (cv ? cv.getBoundingClientRect() : { left: 0, top: 0 });
    return { x: r.left + (OXs + x) * scale, y: r.top + (OYs + y) * scale };
  };
  function relPos(pt) {
    var lay = layerEl(), lr = lay ? lay.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: pt.x - lr.left, y: pt.y - lr.top };
  }
  /** Kamera-Info (nur Handy/Tablet < Raumbreite): { on, x, min, vis } - Fuer Tests und Auto-Schwenk. */
  P.camera = function () { return { on: camOn, x: camX, min: camMin, vis: camFW, target: camTarget, drag: !!(camDrag && camDrag.moved), idle: camIdle }; };
  /** Kamera so schwenken, dass Raum-Rechteck {x,w} sichtbar ist (nur wenn noetig). */
  P.panTo = function (x, w) {
    if (!camOn) return false;
    var l = -camX, r = -camX + camFW;
    if (x >= l + 2 && x + w <= r - 2) return false;
    camTarget = Math.max(camMin, Math.min(0, camFW / 2 - (x + w / 2)));
    return true;
  };

  function inRoom(p) { return p.x >= 0 && p.y >= 0 && p.x <= W && p.y <= H; }
  function doClick(p, touch) {
    var rid = P.rackAt(p.x, p.y);
    if (rid && touch) { tapId = rid; tapT = 2; }
    if (KI.office && KI.office.click(p.x, p.y)) { cv._cur = 'default'; cv.style.cursor = 'default'; return; } // Station/Besucher/Regal getroffen
    for (var i = 0; i < 3; i++) addCoin(p.x, p.y);
  }

  P.initScene = function (canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    P.resize();
    P.syncWalkers();
    function pos(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) / scale - OXs, y: (e.clientY - r.top) / scale - OYs };
    }
    cv.addEventListener('pointerdown', function (e) {
      var p = pos(e);
      if (camOn) { // Kamera: Klick erst beim Loslassen (bei < 6 px Weg), Ziehen schwenkt
        camDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, cx0: camX, moved: false };
        if (cv.setPointerCapture) { try { cv.setPointerCapture(e.pointerId); } catch (err) { /* egal */ } }
        return;
      }
      if (!inRoom(p)) return; // ausserhalb des Raums: kein Treffer, keine Muenzen
      doClick(p, e.pointerType === 'touch');
    });
    cv.addEventListener('pointermove', function (e) {
      if (camDrag && camDrag.id === e.pointerId) {
        var dx = e.clientX - camDrag.x0, dy = e.clientY - camDrag.y0;
        if (!camDrag.moved && Math.sqrt(dx * dx + dy * dy) >= 6) camDrag.moved = true;
        if (camDrag.moved) { camX = Math.max(camMin, Math.min(0, camDrag.cx0 + dx / scale)); camTarget = camX; camIdle = 1.5; }
        return;
      }
      var p = pos(e), ok = inRoom(p), hot = ok && KI.office ? KI.office.hit(p.x, p.y) : null;
      var c = hot ? 'pointer' : 'default';
      if (cv._cur !== c) { cv._cur = c; cv.style.cursor = c; }
      var hid = ok ? P.rackAt(p.x, p.y) : null;
      if (hid !== hoverId) hoverId = hid;
      shelfHot = !!(ok && !hid && P.shelfAt(p.x, p.y));
      ctxHot = !!(ok && !hid && !shelfHot && P.ctxAt(p.x, p.y));
    });
    function up(e) {
      if (!camDrag || camDrag.id !== e.pointerId) return;
      var d = camDrag; camDrag = null;
      if (d.moved) { camIdle = 1.5; return; }
      var p = pos(e);
      if (inRoom(p) && e.type === 'pointerup') doClick(p, e.pointerType === 'touch');
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', function () { camDrag = null; });
    cv.addEventListener('pointerleave', function () { hoverId = null; shelfHot = false; ctxHot = false; });
    window.addEventListener('resize', P.resize);
    if (window.ResizeObserver) { try { new window.ResizeObserver(function () { P.resize(); }).observe(cv.parentNode); } catch (e) { /* egal */ } }
    // Layout steht erst nach Schriften/Load endgueltig fest → dann nochmal anpassen
    window.addEventListener('load', P.resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(P.resize);
    setTimeout(P.resize, 300); setTimeout(P.resize, 1500);
    KI.on('cycle', function (d) {
      var sl = slotOf(d.id);
      P.spawnCoins(d.id, d.cont ? 0.15 : 1);
      if (!d.cont) { P.pop(d.id, d.amount); if (sl) { flashT[d.id] = 0.18; sl.flare = 0.3; } }
      spawnPacket(sl, d.cont);
    });
    KI.on('ceohired', P.syncWalkers);
    KI.on('statereplaced', P.syncWalkers);
    KI.on('statereplaced', function () { for (var i = 0; i < slotArr.length; i++) { slotArr[i].seen = false; slotArr[i].lit = 0; slotArr[i].unl = 0; slotArr[i].beam = 0; } bootT = 0; });
    // v0.7: Kauf-Funken + neues Rack faellt, Meilenstein-Ring + Funken + Plakette blitzt gold
    KI.on('buy', function (d) {
      var a = KI.state.ais[d.id], sl = slotOf(d.id);
      if (!a || !sl) return;
      var before = a.n - (d.count || 1);
      if (before <= 0 || rackCnt(before) !== rackCnt(a.n)) dropT[d.id] = 0.3;
      P.burst(sl.x + 36, sl.y - 14, 6, GOLDC);
      if (before <= 0) { sl.lit = LIT_DUR; sl.beam = 0.45; } else sl.beam = 0.3; // v0.12: Licht an / Kauf-Lichtstrahl
    });
    KI.on('milestone', function (d) {
      var sl = slotOf(d.id);
      if (!sl) return;
      var cx = sl.x + 26, cy = sl.y - 12;
      for (var i = 0; i < rings.length; i++) if (!rings[i].on) { rings[i].on = true; rings[i].x = cx; rings[i].y = cy; rings[i].t = 0; break; }
      P.burst(cx, cy, 14, MSC);
      goldT[d.id] = 0.7;
      if (!KI.calm()) { // v0.12: Bodenwelle + Goldblitz
        for (i = 0; i < SHOCK_N; i++) if (!shocks[i].on) { shocks[i].on = true; shocks[i].x = cx; shocks[i].y = sl.y - 4; shocks[i].t = 0; break; }
        goldFlashT = 0.3;
      }
    });
  };

  /** Ganzzahlig so gross wie moeglich in der freien Flaeche (Desktop: Fenster minus Seitenleiste/HUD/Ticker; Handy: Band oben).
   *  Ist der Raum dann breiter als die freie Flaeche (Handy, schmales Tablet): s = 2 und waagerechte Kamera. */
  P.resize = function () {
    if (!cv) return;
    var vw = window.innerWidth || 1280, vh = window.innerHeight || 720, mobile = KI.layout ? KI.layout.stacked() : vw < 800, CW = vw, CH, FW, FH, top, pad;
    if (mobile) { // gestapelt: Handy = Band 320-380 px; Tablet-Hochformat = Raum voll breit, ganzzahlig (--room-h steuert die CSS-Hoehe)
      if (vw >= 800) CH = 40 + H * Math.max(2, Math.min(5, Math.floor(vw / W))) + 8; else CH = Math.max(320, Math.min(380, Math.round(vh * 0.5)));
      FW = CW; top = 40; FH = CH - top - 4; pad = 0;
      if (roomHKey !== CH) { roomHKey = CH; document.documentElement.style.setProperty('--room-h', CH + 'px'); }
    } else {
      if (roomHKey) { roomHKey = 0; document.documentElement.style.removeProperty('--room-h'); } // Raum beginnt unter den HUD-Karten (--hud-h aus main.js), damit die Ziel-Karte nichts verdeckt
      var hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-h')) || 0;
      CH = vh; FW = vw - sideW(vw); top = Math.max(120, Math.min(Math.round(vh * 0.32), hh + 6)); FH = vh - top - 44; pad = 48; }
    var s = Math.max(1, Math.min(12, Math.floor(Math.min((FW - pad) / W, FH / H))));
    if (s < 2) s = 2;
    var cam = W * s > FW;
    var iw = Math.ceil(CW / s), ih = Math.ceil(CH / s), ox, oy;
    if (cam) ox = 0;
    else ox = Math.max(0, Math.round((FW / s - W) / 2));
    if (mobile) oy = Math.min(Math.round(top / s + (FH / s - H) / 2), Math.floor((CH - 2) / s - H)); // zu wenig Hoehe: oben Wand anschneiden, nie den Boden
    else oy = Math.round(top / s + Math.max(0, Math.min(8, (FH / s - H) / 2)));
    camOn = cam; camFW = FW / s; camMin = Math.min(0, camFW - W);
    if (cam) { camX = Math.max(camMin, Math.min(0, camX)); camTarget = Math.max(camMin, Math.min(0, camTarget)); ox = Math.round(camX); }
    else { camX = 0; camTarget = 0; camDrag = null; }
    if (s === scale && iw === IW && ih === IH && ox === OXs && oy === OYs && cv.width === iw * s) return;
    scale = s; IW = iw; IH = ih; OXs = ox; OYs = oy;
    cv.width = iw * s; cv.height = ih * s;
    cv.style.width = (iw * s) + 'px'; cv.style.height = (ih * s) + 'px';
    bgKey = ''; envKey = '';
  };
  /* ================= v0.6: Umgebung je Stufe (gecacht, nur Rechtecke) ================= */
  function rng(seed) { var a = (seed >>> 0) || 1; return function () { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; }
  function disc(g, cx, cy, r, c) { g.fillStyle = c; for (var dy = -r; dy <= r; dy++) { var hw = Math.floor(Math.sqrt(r * r - dy * dy)); g.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1); } }
  /** Himmel in harten Farbbaendern + 2-px-Dither an den Kanten. */
  function bands(g, w, y0, y1, cols) {
    var n = cols.length, bh = (y1 - y0) / n, i, x;
    for (i = 0; i < n; i++) {
      var ya = Math.round(y0 + i * bh), yb = Math.round(y0 + (i + 1) * bh);
      R(g, 0, ya, w, yb - ya, cols[i]);
      if (i < n - 1) {
        g.fillStyle = cols[i + 1];
        for (x = 0; x < w; x += 2) { g.fillRect(x, yb - 1, 1, 1); g.fillRect(x + 1, yb - 2, 1, 1); }
      }
    }
  }
  function groundFill(g, w, y0, h, c1, c2) {
    R(g, 0, y0, w, h, c1);
    for (var y = y0 + 4, k = 0; y < y0 + h; y += 5, k++) for (var x = (k % 2) * 4; x < w; x += 8) R(g, x, y, 3, 1, c2);
  }
  function cloudImg(wd, c1, c2) {
    var c = document.createElement('canvas'); c.width = wd; c.height = 8;
    var g = c.getContext('2d');
    R(g, 2, 3, wd - 4, 4, c1); R(g, 6, 1, wd - 14, 3, c1); R(g, 3, 6, wd - 6, 2, c2);
    return c;
  }
  /** Gebaeude-Reihe hinter dem Raum: Silhouetten auf der Horizontlinie. o.lt sammelt Fensterpositionen (Nachtlichter). */
  function skyline(g, iw, hz, rd, o) {
    var x = -6, hmax = Math.min(o.hmax || 52, hz - 4);
    while (x < iw) {
      var w = o.w0 + Math.floor(rd() * o.wr), h = Math.max(10, Math.floor(o.h0 + rd() * (hmax - o.h0)));
      R(g, x, hz - h, w, h, o.c[Math.floor(rd() * o.c.length)]);
      if (o.roof) R(g, x - 1, hz - h - 1, w + 2, 1, o.roof);
      if (o.win) for (var wy = hz - h + 3; wy < hz - 3; wy += 5) for (var wx = x + 2; wx < x + w - 2; wx += 4) if (rd() < o.winp) { R(g, wx, wy, 2, 2, o.win); if (o.lt && o.lt.length < 80) o.lt.push(wx, wy); }
      x += w + (o.gap || 0) + Math.floor(rd() * (o.gapr || 1));
    }
  }
  function starsTo(g, iw, hz, rd, n, anim, c1, c2) {
    for (var i = 0; i < n; i++) {
      var x = Math.floor(rd() * iw), y = Math.floor(rd() * (hz - 2)), big = rd() < 0.15;
      R(g, x, y, 1, 1, rd() < 0.2 ? c2 : c1);
      if (big) R(g, x - 1, y, 3, 1, 'rgba(255,255,255,0.35)');
      if (anim && anim.length < 14 && i % 4 === 0) anim.push({ x: x, y: y, w: 1, h: 1, c: '#ffffff', f: 1.5 + rd() * 2, p: Math.floor(rd() * 4) });
    }
  }
  /** Dach/Abschluss je Stufe, Rahmen und Sockel um den Raum. */
  function roomShell(g, id, t, ox, oy) {
    var k, x;
    R(g, ox - 2, oy - 2, W + 4, 2, t.base); R(g, ox - 2, oy + H, W + 4, 3, t.base);
    R(g, ox - 2, oy - 2, 2, H + 5, t.base); R(g, ox + W, oy - 2, 2, H + 5, t.base);
    if (id === 'garage') { // Giebeldach
      for (k = 0; k < 9; k++) R(g, ox - 5 + k * 2, oy - 3 - k, W + 10 - k * 4, 1, k % 3 === 2 ? '#6a4a44' : '#4a3430');
      R(g, ox + W / 2 - 1, oy - 12, 2, 1, '#8a6a60');
    } else if (id === 'office') { // Flachdach mit Schornstein
      R(g, ox - 4, oy - 7, W + 8, 5, '#5a3a32'); R(g, ox - 4, oy - 7, W + 8, 1, '#8a5a4a'); R(g, ox + 150, oy - 16, 7, 10, '#7a4a3a'); R(g, ox + 149, oy - 17, 9, 2, '#3a2420');
    } else if (id === 'loft') { // Saegezahndach
      for (k = 0; k < 4; k++) { x = ox - 4 + k * 50; for (var j = 0; j < 8; j++) R(g, x, oy - 3 - j, 8 + j * 5, 1, '#3a2a34'); R(g, x + 8, oy - 11, 2, 9, '#6a5a70'); }
    } else if (id === 'campus') { // Glasdach + Solar
      R(g, ox - 4, oy - 6, W + 8, 4, '#cfe6f0'); R(g, ox - 4, oy - 6, W + 8, 1, '#ffffff');
      for (k = 0; k < 8; k++) { R(g, ox + 8 + k * 22, oy - 10, 16, 4, '#2a4a8a'); R(g, ox + 8 + k * 22, oy - 10, 16, 1, '#5a8ae0'); }
    } else if (id === 'datacenter') { // Klimagerate + Antenne
      R(g, ox - 4, oy - 6, W + 8, 4, '#2c3350'); for (k = 0; k < 5; k++) { R(g, ox + 12 + k * 34, oy - 12, 18, 6, '#4a5578'); R(g, ox + 14 + k * 34, oy - 11, 14, 1, '#10142a'); }
      R(g, ox + 176, oy - 22, 1, 16, '#8a94b8');
    } else { // Orbit, Mond, Dyson: Fachwerk
      var tc = id === 'dyson' ? '#6a5a8a' : '#8a94b8';
      R(g, ox - 4, oy - 6, W + 8, 3, tc); for (k = 0; k < W + 8; k += 6) R(g, ox - 4 + k, oy - 9, 1, 4, tc);
      R(g, ox + 170, oy - 18, 1, 12, tc); R(g, ox + 166, oy - 20, 9, 2, tc);
    }
    R(g, ox - 5, oy + H + 3, W + 10, 2, 'rgba(0,0,0,0.35)');
  }
  function carImg(body, dir) { // 10x4, Scheinwerfer gelb vorn, Ruecklicht rot hinten
    var c = document.createElement('canvas'); c.width = 10; c.height = 4; var g = c.getContext('2d');
    R(g, 0, 1, 10, 2, body); R(g, 2, 0, 5, 1, body); R(g, 3, 0, 3, 1, '#bfe0ff'); R(g, 1, 3, 2, 1, '#10101a'); R(g, 7, 3, 2, 1, '#10101a');
    R(g, dir > 0 ? 9 : 0, 1, 1, 1, '#fff6a0'); R(g, dir > 0 ? 0 : 9, 1, 1, 1, '#ff5470');
    return c;
  }
  function birdImg(f) {
    var c = document.createElement('canvas'); c.width = 3; c.height = 2; var g = c.getContext('2d'); g.fillStyle = '#20284a';
    if (f) { g.fillRect(0, 1, 1, 1); g.fillRect(1, 0, 1, 1); g.fillRect(2, 1, 1, 1); } else { g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1); g.fillRect(2, 0, 1, 1); }
    return c;
  }
  function planeImg() { var c = document.createElement('canvas'); c.width = 10; c.height = 3; var g = c.getContext('2d'); R(g, 1, 1, 8, 1, '#f0f4ff'); R(g, 4, 0, 2, 3, '#c8d4ea'); R(g, 0, 0, 1, 1, '#c8d4ea'); return c; }
  var ENV_HORIZON = 40;
  function buildEnv(id, iw, ih, ox, oy) {
    var c = document.createElement('canvas'); c.width = iw; c.height = ih;
    var g = c.getContext('2d'), t = THEME[id] || THEME.garage, hz = oy + ENV_HORIZON, rd = rng(hash(id) + iw * 7 + ih), anim = [], drift = [], movers = [], rawLt = [], steam = [];
    var i, x, y, ground = ih - hz;
    var br = Math.max(5, Math.min(14, Math.floor(oy * 0.45))), bx = ox + W - 28; // Sonne/Erde rechts (nicht hinter der Ziel-Karte)
    if (id === 'garage') { // Vorstadt in der Daemmerung
      bands(g, iw, 0, hz, ['#1c1a44', '#3a2a5e', '#7a3a66', '#c0584e', '#f09050']);
      starsTo(g, iw, Math.floor(hz * 0.4), rd, 18, anim, '#e8e0ff', '#ffd23f');
      x = -8;
      while (x < iw) {
        var hw = 16 + Math.floor(rd() * 12), hh = 14 + Math.floor(rd() * 12);
        R(g, x, hz - hh, hw, hh, '#14122c');
        for (i = 0; i < 4; i++) R(g, x + i * 2, hz - hh - 1 - i, hw - i * 4, 1, '#14122c');
        if (rd() < 0.6) { R(g, x + 3, hz - hh + 5, 3, 3, '#ffd23f'); if (rawLt.length < 80) rawLt.push(x + 3, hz - hh + 5); }
        if (rd() < 0.4) R(g, x + hw - 7, hz - hh + 9, 3, 3, '#f09050');
        x += hw + 2 + Math.floor(rd() * 8);
      }
      groundFill(g, iw, hz, ground, '#26263a', '#34344a');
      R(g, 0, hz + 2, iw, 2, '#3a3a50'); for (x = 0; x < iw; x += 14) R(g, x, hz + 12, 7, 1, '#6a6a80');
      R(g, ox - 14, hz - 26, 2, 26, '#0c0a1c'); R(g, ox - 18, hz - 28, 8, 3, '#0c0a1c'); R(g, ox - 17, hz - 25, 6, 2, '#ffd23f');
      anim.push({ x: ox - 16, y: hz - 24, w: 4, h: 1, c: '#fff6a0', f: 3, p: 0 });
      drift.push({ img: cloudImg(26, '#6a4a7a', '#4a3a66'), y: Math.floor(hz * 0.3), sp: 2, x0: 20 });
    } else if (id === 'office') { // Altbau-Rueckseiten, Waescheleine
      bands(g, iw, 0, hz, ['#5a7ab0', '#7a98c8', '#9ab4d8', '#b8cce6']);
      skyline(g, iw, hz, rd, { w0: 22, wr: 14, h0: 24, c: ['#8a4a3a', '#7a3e32', '#94503e'], roof: '#4a2a22', win: '#c8d8f0', winp: 0.55, gap: 2, gapr: 4, lt: rawLt });
      groundFill(g, iw, hz, ground, '#5a5a4e', '#6a6a5c');
      R(g, ox - 24, hz - 26, 2, 30, '#3a2a22'); R(g, ox - 24, hz - 24, 22, 1, '#d8d8e0');
      var lc = ['#ff5470', '#35d0ff', '#ffd23f', '#4cff6a']; for (i = 0; i < 4; i++) R(g, ox - 22 + i * 5, hz - 23, 3, 5, lc[i]);
      for (i = 0; i < 3; i++) { x = ox - 40 - i * 12; R(g, x, hz + 4, 7, 9, '#6a707a'); R(g, x - 1, hz + 3, 9, 2, '#8a909a'); R(g, x + 2, hz + 6, 3, 1, '#4a505a'); }
      drift.push({ img: cloudImg(30, '#ffffff', '#c8d4ea'), y: 4 + Math.floor(rd() * 6), sp: 2, x0: 0 });
    } else if (id === 'loft') { // Industrie-Skyline, Wasserturm, Kran
      bands(g, iw, 0, hz, ['#4a3a64', '#7a4a6a', '#b0605a', '#e08a58', '#f0b068']);
      skyline(g, iw, hz, rd, { w0: 10, wr: 12, h0: 18, hmax: 56, c: ['#2a2236', '#322840', '#241c30'], win: '#ffcf60', winp: 0.25, gap: 0, gapr: 3, lt: rawLt });
      x = ox - 30; R(g, x, hz - 50, 14, 5, '#5a3a3a'); R(g, x + 1, hz - 51, 12, 1, '#7a4a4a'); R(g, x + 2, hz - 45, 1, 14, '#3a2a2a'); R(g, x + 11, hz - 45, 1, 14, '#3a2a2a');
      x = ox + 70; R(g, x, hz - 70, 2, 70, '#d8a030'); R(g, x - 10, hz - 70, 38, 2, '#d8a030'); R(g, x + 24, hz - 68, 1, 8, '#a07820'); R(g, x + 22, hz - 60, 5, 3, '#a07820');
      anim.push({ x: x + 1, y: hz - 72, w: 2, h: 2, c: '#ff5470', f: 1.2, p: 0 });
      groundFill(g, iw, hz, ground, '#2e2a36', '#3a3644');
      drift.push({ img: cloudImg(34, '#c0705a', '#9a5a5a'), y: 6, sp: 2, x0: 40 });
    } else if (id === 'campus') { // Huegel, Glasbauten, Baeume, Wolken
      bands(g, iw, 0, hz, ['#6ac4f8', '#8ad4fa', '#a8e2fc', '#c8f0fe']);
      for (i = 0; i < iw + 60; i += 70) disc(g, i, hz + 6, 22 + (i % 3) * 4, '#3c9048');
      for (i = 20; i < iw + 60; i += 90) disc(g, i, hz + 8, 16, '#4ca85a');
      skyline(g, iw, hz, rd, { w0: 14, wr: 12, h0: 16, hmax: 40, c: ['#8ac8e0', '#7ab8d8', '#9ad4ea'], roof: '#ffffff', win: '#ffffff', winp: 0.2, gap: 14, gapr: 30, lt: rawLt });
      groundFill(g, iw, hz, ground, '#4ca85a', '#3c9048');
      for (i = 0; i < iw; i += 24 + Math.floor(rd() * 14)) { R(g, i + 3, hz - 6, 2, 8, '#7a4a2a'); disc(g, i + 4, hz - 8, 5, '#2f8a3a'); R(g, i + 2, hz - 11, 3, 1, '#4cb05a'); }
      drift.push({ img: cloudImg(36, '#ffffff', '#d8ecf6'), y: 4, sp: 2, x0: 0 }); drift.push({ img: cloudImg(26, '#ffffff', '#d8ecf6'), y: 12, sp: 1.5, x0: 150 });
    } else if (id === 'datacenter') { // Nacht, Kuehltuerme, Strommasten
      bands(g, iw, 0, hz, ['#04061a', '#080e2c', '#0e1a40']);
      starsTo(g, iw, Math.floor(hz * 0.6), rd, 26, anim, '#a8b8e8', '#35d0ff');
      for (i = 0; i < 3; i++) {
        x = ox - 36 + i * 90 + (i % 2) * 20; var th = 38 + (i % 2) * 8;
        for (y = 0; y < th; y++) { var tw = 14 + Math.round(Math.pow((y - th * 0.55) / th, 2) * 26); R(g, x - tw, hz - th + y, tw * 2, 1, y % 6 === 0 ? '#2a3250' : '#3a4262'); R(g, x - tw, hz - th + y, 2, 1, '#5a6488'); }
        disc(g, x - 4, hz - th - 4, 4, '#aab4cc'); disc(g, x + 3, hz - th - 8, 3, '#8a94b0'); steam.push(x - 2, hz - th - 8);
      }
      for (i = 0; i < 4; i++) { x = ox + 20 + i * 60; R(g, x, hz - 34, 2, 34, '#1a2040'); R(g, x - 7, hz - 32, 16, 1, '#1a2040'); R(g, x - 5, hz - 28, 12, 1, '#1a2040'); anim.push({ x: x, y: hz - 36, w: 2, h: 2, c: '#ff5470', f: 1 + i * 0.4, p: i }); }
      groundFill(g, iw, hz, ground, '#10142a', '#1a2040');
      for (x = 0; x < iw; x += 12) R(g, x, hz + 8, 6, 1, '#10607a');
    } else if (id === 'orbit') { // Weltraum, Erdkruemmung unten
      R(g, 0, 0, iw, ih, '#03040e');
      starsTo(g, iw, ih - 6, rd, 80, anim, '#ffffff', '#ffd23f');
      var er = Math.floor(iw * 0.9), ec = Math.floor(iw / 2), ey = hz + 36 + er;
      disc(g, ec, ey, er + 2, '#5ab0ff'); disc(g, ec, ey, er, '#1e56a8');
      for (i = 0; i < 26; i++) { var lx = Math.floor(rd() * iw), ly = hz + 38 + Math.floor(rd() * (ih - hz - 38)), dx = lx - ec, dy = ly - ey; if (dx * dx + dy * dy < (er - 8) * (er - 8)) R(g, lx, ly, 6 + Math.floor(rd() * 14), 2 + Math.floor(rd() * 3), '#4aa84e'); }
      for (i = 0; i < 12; i++) { var cx2 = Math.floor(rd() * iw), cy2 = hz + 38 + Math.floor(rd() * (ih - hz - 38)), ddx = cx2 - ec, ddy = cy2 - ey; if (ddx * ddx + ddy * ddy < (er - 8) * (er - 8)) R(g, cx2, cy2, 10 + Math.floor(rd() * 10), 1, '#e8f0ff'); }
      R(g, 0, oy - 12, iw, 2, '#5a6488'); for (x = 0; x < iw; x += 8) R(g, x, oy - 14, 1, 6, '#5a6488');
      R(g, ox - 40, oy + 20, 30, 12, '#2a4a9a'); for (i = 0; i < 5; i++) R(g, ox - 38 + i * 6, oy + 20, 1, 12, '#5a8ae0'); R(g, ox - 10, oy + 25, 8, 2, '#8a94b8');
      var dr = document.createElement('canvas'); dr.width = 7; dr.height = 4; R(dr.getContext('2d'), 0, 1, 7, 2, '#8a94b8'); R(dr.getContext('2d'), 3, 0, 1, 4, '#ffd23f');
      drift.push({ img: dr, y: oy - 22, sp: 6, x0: 0 });
    } else if (id === 'moon') { // Kraterboden, Erde am Himmel
      R(g, 0, 0, iw, hz, '#03040a');
      starsTo(g, iw, hz, rd, 70, anim, '#ffffff', '#ffd23f');
      var ex = Math.floor(bx), ey2 = Math.floor(br + 4);
      disc(g, ex, ey2, br, '#2a6ac8'); disc(g, ex + 2, ey2 + 2, Math.max(2, br - 3), '#1e56a8');
      R(g, ex - br + 3, ey2 - 3, 5, 3, '#5ac060'); R(g, ex + 1, ey2 + 1, 4, 3, '#5ac060'); R(g, ex - 2, ey2 - br + 2, 6, 1, '#e8f0ff');
      groundFill(g, iw, hz, ground, '#6e707a', '#5a5c64');
      for (i = 0; i < iw; i += 22 + Math.floor(rd() * 20)) { var cw = 8 + Math.floor(rd() * 10), cyy = hz + 3 + Math.floor(rd() * (ground - 8)); R(g, i, cyy, cw, 2, '#4a4c56'); R(g, i + 1, cyy + 2, cw - 2, 1, '#8a8c94'); }
      R(g, 0, hz, iw, 2, '#8a8c94');
    } else { // dyson: Sonne mit Ringsegmenten
      bands(g, iw, 0, hz, ['#03020a', '#0a0418', '#14082a']);
      starsTo(g, iw, hz, rd, 60, anim, '#ffffff', '#ff9ad8');
      var sx = Math.floor(bx), sy = Math.floor(br + 4);
      disc(g, sx, sy, br + 3, '#7a3a00'); disc(g, sx, sy, br, '#ffb000'); disc(g, sx, sy, Math.max(2, br - 4), '#ffe070');
      for (i = 0; i < 8; i++) { var an = i * Math.PI / 4; R(g, Math.round(sx + Math.cos(an) * (br + 6)), Math.round(sy + Math.sin(an) * (br + 6)), 2, 2, '#ffb000'); }
      for (x = 0; x < iw; x += 4) { var ry = hz - 8 + Math.round(Math.sin(x / 30) * 6); R(g, x, ry, 4, 3, '#35d0ff'); R(g, x, ry + 3, 4, 1, '#0a5a8a'); if (x % 12 === 0) R(g, x, ry - 1, 2, 1, '#ffffff'); }
      groundFill(g, iw, hz, ground, '#1c1030', '#2a1a4a');
      for (x = 0; x < iw; x += 24) R(g, x, hz + 6, 12, 1, '#a060ff');
      anim.push({ x: 0, y: hz - 2, w: 3, h: 1, c: '#ffffff', f: 2, p: 0, run: 14 });
    }
    // v0.7: bewegte Details (max. 6) + Fensterlichter fuer die Nacht (Stufe 0-3)
    var day = id === 'garage' || id === 'office' || id === 'loft' || id === 'campus';
    if (id === 'garage') movers.push({ k: 'car', img: carImg('#c04a4a', 1), y: hz + 8, sp: 16, x0: 10, dir: 1 });
    else if (id === 'office') { movers.push({ k: 'car', img: carImg('#4a6aa0', -1), y: hz + 8, sp: 12, x0: 60, dir: -1 }); movers.push({ k: 'bird', a: birdImg(0), b: birdImg(1), y: 14, sp: 10, x0: 20 }); movers.push({ k: 'bird', a: birdImg(0), b: birdImg(1), y: 22, sp: 8, x0: 120 }); }
    else if (id === 'loft') { movers.push({ k: 'car', img: carImg('#d8a030', 1), y: hz + 8, sp: 20, x0: 90, dir: 1 }); movers.push({ k: 'car', img: carImg('#8a4ac8', -1), y: hz + 8, sp: 14, x0: 30, dir: -1 }); }
    else if (id === 'campus') { movers.push({ k: 'bird', a: birdImg(0), b: birdImg(1), y: 16, sp: 11, x0: 40 }); movers.push({ k: 'plane', img: planeImg(), y: 8, sp: 9, x0: 0 }); }
    else if (id === 'datacenter') { var pf = cloudImg(16, '#aab4cc', '#8a94b0'); for (i = 0; i < steam.length && i < 6; i += 2) { movers.push({ k: 'steam', img: pf, x: steam[i], y: steam[i + 1], ph: 0 }); movers.push({ k: 'steam', img: pf, x: steam[i], y: steam[i + 1], ph: 0.5 }); } }
    else if (id === 'orbit') movers.push({ k: 'sat', y: Math.max(6, oy - 36), sp: 3, x0: 30 });
    else if (id === 'moon') { movers.push({ k: 'sat', y: Math.max(6, hz - 22), sp: 3, x0: 90 }); movers.push({ k: 'met', t0: -1, next: 4 + rd() * 4, x: 0, y: 0, hz: hz }); }
    else if (id === 'dyson') movers.push({ k: 'met', t0: -1, next: 4 + rd() * 4, x: 0, y: 0, hz: hz });
    var lt = [], ln = rawLt.length / 2, lstep = Math.max(1, Math.floor(ln / 12));
    for (i = 0; i < ln && lt.length < 24; i += lstep) lt.push(rawLt[i * 2], rawLt[i * 2 + 1]);
    roomShell(g, id, t, ox, oy);
    return { img: c, anim: anim.slice(0, 20), drift: drift.slice(0, 2), movers: movers.slice(0, 6), lights: lt, day: day, iw: iw, hz: hz };
  }
  /** Pro Frame ueber dem Cache: Blinken, Wolken/Drohnen, bewegte Details (max. ~30 Rechtecke). */
  function drawEnvAnim(e) {
    var i, a;
    for (i = 0; i < e.anim.length; i++) {
      a = e.anim[i];
      if (((Math.floor(T * a.f) + a.p) % 2) === 0) continue;
      ctx.fillStyle = a.c;
      if (a.run) ctx.fillRect(Math.round(((T * 20) % (e.iw + 20))) - 10, a.y, a.w, a.h);
      else ctx.fillRect(a.x, a.y, a.w, a.h);
    }
    for (i = 0; i < e.drift.length; i++) {
      a = e.drift[i];
      ctx.drawImage(a.img, Math.round(((a.x0 + T * a.sp) % (e.iw + a.img.width * 2))) - a.img.width, a.y);
    }
    for (i = 0; i < e.movers.length; i++) drawMover(e.movers[i], e);
  }
  var METEOR = ['#ffffff', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0.15)'];
  function drawMover(m, e) {
    var x, y, u, k;
    if (m.k === 'car') { x = (m.x0 + T * m.sp) % (e.iw + 40); if (m.dir < 0) x = e.iw + 40 - x; ctx.drawImage(m.img, Math.round(x) - 20, m.y); }
    else if (m.k === 'bird') { x = (m.x0 + T * m.sp) % (e.iw + 20) - 10; y = m.y + Math.round(Math.sin(T * 1.3 + m.x0) * 3); ctx.drawImage(((Math.floor(T * 4 + m.x0) & 1) ? m.a : m.b), Math.round(x), y); }
    else if (m.k === 'plane') { x = Math.round((m.x0 + T * m.sp) % (e.iw + 40)) - 20; ctx.drawImage(m.img, x, m.y); if (Math.floor(T * 2) % 2 === 0) { ctx.fillStyle = '#ff5470'; ctx.fillRect(x, m.y - 1, 1, 1); } }
    else if (m.k === 'steam') { u = (T / 8 + m.ph) % 1; ctx.globalAlpha = 0.8 * (1 - u); ctx.drawImage(m.img, m.x - 8, Math.round(m.y - u * 32)); ctx.globalAlpha = 1; }
    else if (m.k === 'sat') { x = Math.round((m.x0 + T * m.sp) % (e.iw + 10)) - 5; ctx.fillStyle = '#ffffff'; ctx.fillRect(x, m.y, 1, 1); if (Math.floor(T * 2) % 2 === 0) { ctx.fillStyle = '#ff5470'; ctx.fillRect(x + 1, m.y, 1, 1); } }
    else if (m.k === 'met') { // Sternschnuppe alle 6-12 s, 0,4 s lang
      if (m.t0 < 0) { if (T >= m.next) { m.t0 = T; m.x = e.iw * (0.2 + Math.random() * 0.6); m.y = 2 + Math.random() * Math.max(4, m.hz - 18); } return; }
      u = (T - m.t0) / 0.4;
      if (u >= 1) { m.t0 = -1; m.next = T + 6 + Math.random() * 6; return; }
      for (k = 4; k >= 0; k--) { ctx.fillStyle = METEOR[k]; ctx.fillRect(Math.round(m.x + u * 36 - k * 2), Math.round(m.y + u * 14 - k * 0.8), 1, 1); }
    }
  }
  /** Tag/Nacht (nur Stufe 0-3): Overlay nur ueber der Umgebung, Zyklus 300 s. Farbstring nur alle 1,5 s neu. */
  var dnKey = -1, dnStr = '', dnNight = 0, dnRoom = '';
  function dayNight() {
    var k = Math.floor((T % 300) / 1.5);
    if (k === dnKey) return;
    dnKey = k;
    var ph = (k * 1.5) / 300, ev = 0, ni = 0;
    if (ph < 0.30) ev = 0;
    else if (ph < 0.40) ev = (ph - 0.30) / 0.10;
    else if (ph < 0.50) { ev = 1 - (ph - 0.40) / 0.10; ni = (ph - 0.40) / 0.10; }
    else if (ph < 0.80) ni = 1;
    else if (ph < 0.90) { ni = 1 - (ph - 0.80) / 0.10; ev = (ph - 0.80) / 0.10; }
    else ev = 1 - (ph - 0.90) / 0.10;
    var a = 0.12 * ev + 0.45 * ni;
    dnNight = ni;
    dnRoom = ni > 0.03 ? 'rgba(4,6,26,' + (0.26 * ni).toFixed(2) + ')' : ''; // v0.12: nachts auch der Raum dunkler (Lampen dafuer heller)
    if (a < 0.01) { dnStr = ''; return; }
    var r = Math.round((255 * 0.12 * ev + 8 * 0.45 * ni) / a), g = Math.round((120 * 0.12 * ev + 10 * 0.45 * ni) / a), b = Math.round((60 * 0.12 * ev + 40 * 0.45 * ni) / a);
    dnStr = 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(2) + ')';
  }

  P.SW = W; P.SH = H; P.WALL = WALL;
  P.COL_X = COL_X; P.ROW_F = ROW_F; P.STW = STW; P.GANG = GANG; P.LANE_Y = LANE_Y;

  /* ================= v0.11: Pixel-Schrift 3x5 (Plaketten, Zaehler) ================= */
  var FONT = {
    A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
    E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'], G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
    I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
    M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
    Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
    U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
    'Ä': ['#.#', '...', '###', '#.#', '#.#'], 'Ö': ['#.#', '...', '#.#', '#.#', '.#.'], 'Ü': ['#.#', '...', '#.#', '#.#', '###'],
    '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['##.', '..#', '.#.', '#..', '###'], '3': ['##.', '..#', '.#.', '..#', '##.'],
    '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '##.', '..#', '##.'], '6': ['.##', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'],
    '8': ['###', '#.#', '###', '#.#', '###'], '9': ['###', '#.#', '###', '..#', '##.'],
    '×': ['...', '#.#', '.#.', '#.#', '...'], '+': ['...', '.#.', '###', '.#.', '...'], '.': ['...', '...', '...', '...', '.#.'], '-': ['...', '...', '###', '...', '...']
  };
  var TAG = { mini: 'PAPERCLIP 97', chat: 'CHATTYGBT', code: 'GITPASSENGER', bild: 'HALFWAY V7', agent: 'AUTOGBT 1000', forscher: 'PUZZLEMENT', super: 'BERRY O9', agi: 'Q-STAR 9.9', quant: 'MARJORAM 1', schwarm: 'MIXTRAIL 8×7', sim: 'SORRY 2', kosmos: 'STARGAIT' };
  function tagOf(d) {
    var t = TAG[d.id];
    if (!t) t = String(d.name || d.id).toUpperCase().split(' ')[0];
    return t.substring(0, 12);
  }
  function textW(str) { var w = 0; for (var i = 0; i < str.length; i++) w += (str.charAt(i) === ' ' ? 2 : 3) + (i ? 1 : 0); return w; }
  function drawText(g, str, x, y, col) {
    g.fillStyle = col;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i), gl = FONT[ch];
      if (ch === ' ') { x += 3; continue; }
      if (gl) for (var r = 0; r < 5; r++) for (var c = 0; c < 3; c++) if (gl[r].charAt(c) === '#') g.fillRect(x + c, y + r, 1, 1);
      x += 4;
    }
  }
  function cntText(n) { return '×' + (n < 1000 ? n : (n < 1e6 ? Math.floor(n / 1000) + 'K' : Math.floor(n / 1e6) + 'M')); }

  /* ================= v0.11: Stationen (je Stufe eigene Optik) ================= */
  var ERA = {
    garage:     { body: '#cfc6a8', face: '#bdb393', hi: '#ece4c8', lo: '#7a7058', bar: '#5a5242', mon: '#cfc6a8', monHi: '#ece4c8', monLo: '#7a7058', desk: '#9a6a3a', deskHi: '#c8924e', acc: '#c8924e' },
    office:     { body: '#8a90a0', face: '#767c8c', hi: '#b8bece', lo: '#4a5060', bar: '#2a2f3e', mon: '#c8ccd8', monHi: '#f0f2f8', monLo: '#7a8090', desk: '#7a8090', deskHi: '#a0a6b8', acc: '#7ab8f0' },
    loft:       { body: '#1e1e26', face: '#2a2a34', hi: '#4a4a58', lo: '#0a0a10', bar: '#0a0a10', mon: '#14141a', monHi: '#3a3a46', monLo: '#08080c', desk: '#2a2a34', deskHi: '#ff8a2a', acc: '#ff8a2a' },
    campus:     { body: '#e8eef8', face: '#d0dcee', hi: '#ffffff', lo: '#8aa0c8', bar: '#4a7ae0', mon: '#f0f4ff', monHi: '#ffffff', monLo: '#9ab0d8', desk: '#d8e2f4', deskHi: '#ffffff', acc: '#4a7ae0' },
    datacenter: { body: '#10142a', face: '#1a2040', hi: '#3a4468', lo: '#05071a', bar: '#05071a', mon: '#10142a', monHi: '#35d0ff', monLo: '#05071a', desk: '#2c3350', deskHi: '#35d0ff', acc: '#35d0ff' },
    orbit:      { body: '#dce4f0', face: '#c4d0e4', hi: '#ffffff', lo: '#8a9ab8', bar: '#5a6a88', mon: '#e8eef8', monHi: '#ffd23f', monLo: '#8a9ab8', desk: '#c8d4e6', deskHi: '#ffd23f', acc: '#ffd23f' },
    moon:       { body: '#8a8c94', face: '#76787f', hi: '#b0b2ba', lo: '#4a4c54', bar: '#34363e', mon: '#9a9ca4', monHi: '#c8cad2', monLo: '#4a4c54', desk: '#6e707a', deskHi: '#ff8a2a', acc: '#ff8a2a' },
    dyson:      { body: '#3a2a66', face: '#2e2058', hi: '#7a5ac8', lo: '#14082a', bar: '#14082a', mon: '#2a1c52', monHi: '#a060ff', monLo: '#0e0818', desk: '#2e2058', deskHi: '#35d0ff', acc: '#a060ff' }
  };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /** Ein Rack 10x20 (Ursprung ox,oy) im Stil der Stufe; LED-Positionen (x+2, y+3/7/11) bleiben dunkel (dynamisch beleuchtet). */
  function drawRackBase(g, id, E, ox, oy) {
    var k;
    R(g, ox, oy, 10, 20, E.body); R(g, ox, oy, 10, 1, E.hi); R(g, ox, oy, 1, 20, E.hi); R(g, ox + 9, oy, 1, 20, E.lo); R(g, ox, oy + 19, 10, 1, E.lo);
    R(g, ox + 1, oy + 1, 8, 17, E.face);
    if (id === 'garage') { // PC-Turm: Laufwerksschaechte, Diskette, Power-Knopf
      R(g, ox + 4, oy + 2, 5, 2, E.bar); R(g, ox + 4, oy + 5, 5, 2, E.bar); R(g, ox + 4, oy + 9, 5, 1, E.bar); R(g, ox + 7, oy + 13, 2, 2, E.lo);
      for (k = 0; k < 3; k++) R(g, ox + 2, oy + 16 + k, 6, 1, k & 1 ? E.face : E.lo);
    } else {
      for (k = 0; k < 3; k++) { R(g, ox + 1, oy + 5 + k * 4, 8, 1, E.lo); R(g, ox + 5, oy + 3 + k * 4, 4, 1, E.bar); }
      for (k = 0; k < 3; k++) R(g, ox + 2 + k * 2, oy + 15 + (k & 1) * 2, 2, 1, E.lo);
    }
    if (id === 'office') R(g, ox + 2, oy + 17, 6, 1, '#e8ecff');
    else if (id === 'loft') { R(g, ox, oy, 10, 1, '#ff8a2a'); R(g, ox + 9, oy + 1, 1, 18, '#ff8a2a'); }
    else if (id === 'campus') { R(g, ox + 1, oy + 1, 8, 1, '#4a7ae0'); R(g, ox + 4, oy + 17, 2, 1, '#8aa0c8'); }
    else if (id === 'datacenter') { for (k = 2; k < 17; k += 2) { R(g, ox + 5, oy + k, 1, 1, '#0a5a7a'); R(g, ox + 7, oy + k, 1, 1, '#0a5a7a'); } }
    else if (id === 'orbit') { R(g, ox, oy, 10, 2, '#ffd23f'); R(g, ox, oy + 15, 10, 2, '#c8a028'); R(g, ox + 1, oy, 3, 1, '#fff6a0'); }
    else if (id === 'moon') { for (k = 0; k < 5; k++) R(g, ox + k * 2, oy + 17, 1, 2, '#ff8a2a'); }
    else if (id === 'dyson') { R(g, ox + 3, oy + 13, 4, 5, '#14082a'); R(g, ox + 3, oy + 13, 4, 1, '#a060ff'); }
    for (k = 0; k < 3; k++) R(g, ox + 2, oy + 3 + k * 4, 2, 1, '#0a0d1e'); // dunkle LEDs
  }
  /** Anzahl Racks je Station: 1/2/3 ab 1/10/25 KIs. */
  function rackCnt(n) { return n >= 25 ? 3 : (n >= 10 ? 2 : (n >= 1 ? 1 : 0)); }
  P.rackCount = rackCnt;
  function bakeRacks(r, id, E) {
    var g = r.rk.getContext('2d'), k, y;
    g.clearRect(0, 0, 32, 23);
    for (k = 0; k < 3; k++) {
      if (k < r.cn) drawRackBase(g, id, E, k * 11, 3);
      else { // leerer Rack-Platz: gestrichelter Umriss
        g.fillStyle = 'rgba(255,255,255,0.16)';
        for (y = 0; y < 20; y += 2) { g.fillRect(k * 11, 3 + y, 1, 1); g.fillRect(k * 11 + 9, 3 + y, 1, 1); }
        for (y = 0; y < 10; y += 2) { g.fillRect(k * 11 + y, 3, 1, 1); g.fillRect(k * 11 + y, 22, 1, 1); }
      }
    }
    if (r.n >= 100) { // Kuehlkrone ueber den Racks
      R(g, 0, 0, 32, 3, E.body); R(g, 0, 0, 32, 1, E.hi); R(g, 0, 2, 32, 1, E.lo);
      R(g, 3, 0, 5, 3, E.lo); R(g, 23, 0, 5, 3, E.lo);
    }
    r.rEra = id; r.rCn = r.cn; r.rCrown = r.n >= 100 ? 1 : 0;
  }
  /** Monitor 18x18 mit scharfem 16x16-Icon, Pult mit Zaehler "×n", Meilenstein-Goldpixel auf der Monitorkante. 20x24 (Ursprung x, F-24). */
  function bakeFrame(r, id, E, ai) {
    var g = r.fr.getContext('2d'), stars = starsOf(r.n), k;
    g.clearRect(0, 0, 20, 24);
    R(g, 1, 0, 18, 18, E.mon); R(g, 1, 0, 18, 1, E.monHi); R(g, 1, 0, 1, 18, E.monHi); R(g, 1, 17, 18, 1, E.monLo); R(g, 18, 0, 1, 18, E.monLo);
    R(g, 2, 1, 16, 16, '#05071a');
    g.drawImage(P.sprite(ai.sprite || ('ai_' + ai.id), 1), 2, 1);
    g.globalAlpha = 0.14; R(g, 2, 1, 16, 2, '#ffffff'); g.globalAlpha = 1;
    for (k = 0; k < stars; k++) R(g, 3 + k * 3, 0, 2, 1, '#ffd23f');
    R(g, 0, 18, 20, 6, E.desk); R(g, 0, 18, 20, 1, E.deskHi); R(g, 0, 19, 1, 5, 'rgba(0,0,0,0.3)');
    R(g, 2, 19, 16, 5, '#05071a');
    var txt = cntText(r.n);
    drawText(g, txt, 2 + Math.floor((16 - textW(txt)) / 2), 19, '#ffd23f');
    r.fEra = id; r.fN = r.n; r.fAi = ai;
  }
  /** Plakette 52x7 in drei Varianten (0 normal, 1 rot, 2 gold); unterste Zeile = Zyklusbalken-Bahn. */
  function bakePlaque(r, id, E) {
    var v, col = [[E.acc, '#0a0d1e', '#e8ecff'], ['#ff5470', '#3a0a14', '#ffb0b8'], ['#ffd23f', '#4a3a08', '#fff6a0']], tw = textW(r.tag), g, c;
    for (v = 0; v < 3; v++) {
      g = r.pl[v].getContext('2d'); c = col[v];
      R(g, 0, 0, 52, 7, c[1]); R(g, 0, 0, 52, 1, c[0]); R(g, 0, 0, 1, 7, c[0]); R(g, 51, 0, 1, 7, c[0]);
      R(g, 1, 6, 50, 1, '#1b2250');
      drawText(g, r.tag, 2 + Math.floor((48 - tw) / 2), 1, c[2]);
    }
    r.pEra = id;
  }

  /* ----- Plaetze ----- */
  var slotArr = [], slotBy = {}, rpOut = [], rpNs = [], rpLen = -1, rpSame = false;
  function layoutSlots() {
    var ais = KI.DATA.ais;
    slotArr.length = 0; slotBy = {};
    ais.forEach(function (d, i) {
      var row = Math.min(2, Math.floor(i / 4)), col = i % 4, x = COL_X[col], F = ROW_F[row];
      var sl = { id: d.id, idx: i, n: 0, row: row, col: col, x: x, y: F, w: STW, cn: 0, rx: x + 20, top: F - 20, sy: F, isStation: true, tag: tagOf(d),
        fr: mk(20, 24), rk: mk(32, 23), pl: [mk(52, 7), mk(52, 7), mk(52, 7)], fEra: '', fN: -1, fAi: null, rEra: '', rCn: -1, rCrown: -1, pEra: '', hN: -1, hText: '', ghost: null,
        hue: AICOL[d.id] || ('#' + ((hash(d.id) & 0x7f7f7f) | 0x404040).toString(16)), flare: 0, beam: 0, lit: 0, unl: 0, blink: 0, blNext: 2 + i * 0.7, seen: false, wasU: false, lkTxt: '', lkN: null, plL: mk(52, 7), glow: null };
      slotArr.push(sl); slotBy[d.id] = sl;
    });
    rpLen = ais.length; rpNs.length = 0; rpSame = false;
  }
  function slotOf(id) { return slotBy[id] || null; }
  /** Alle Bauplaetze (Index = KI.DATA.ais): { id, idx, n, row, col, x, y: Fuss, w: 52, cn, rx, top } - Rueckgabe nur lesen. */
  P.slots = function () { rackPositions(); return slotArr; };
  /** Besessene Stationen (Treffer-Test, Fokus): gleiche Objekte wie in slots(), nur n > 0. Ergebnis gecacht - Rueckgabe nur lesen. */
  function rackPositions() {
    var s = KI.state, ais = KI.DATA.ais, i, same = rpLen === ais.length;
    if (!same) layoutSlots();
    same = rpSame;
    for (i = 0; i < ais.length; i++) {
      var a = s.ais[ais[i].id], n = a && a.n > 0 ? a.n : 0;
      if (rpNs[i] !== n) { rpNs[i] = n; same = false; slotArr[i].n = n; slotArr[i].cn = rackCnt(n); }
    }
    if (same) return rpOut;
    rpOut.length = 0;
    for (i = 0; i < slotArr.length; i++) if (slotArr[i].n > 0) rpOut.push(slotArr[i]);
    rpSame = true;
    return rpOut;
  }
  P.rackPositions = rackPositions;
  /** Station unter Raum-Punkt (x,y) (Rechteck 54x32 samt Rand) - unabhaengig von der Klickbarkeit (fuer Hover). */
  P.rackAt = function (x, y) {
    var rp = rackPositions();
    for (var i = rp.length - 1; i >= 0; i--) {
      var r = rp[i];
      if (x >= r.x - 1 && x <= r.x + r.w + 1 && y >= r.y - 24 && y <= r.y + 8) return r.id;
    }
    return null;
  };

  /* ----- v0.12: gesperrte Plaetze = abgedeckte Baustelle (Plane, Absperrband, Warnlicht), freie = Bauplan-Hologramm ----- */
  // Beide Bilder 54x25, Ursprung (x-1, F-25) wie der Bauplatz; die Plakettenzeile (F..F+6) bleibt frei.
  var tarpImgs = [null, null, null], holoImg = null, holoCol = '', LOCKPX = [1, 0, 3, 1, 0, 1, 1, 2, 4, 1, 1, 2, 0, 3, 5, 3];
  /** Gesperrter Platz, 54x25: v0 Plane ueber Monitor+Racks, v1 Kistenstapel auf Palette (Garage-Campus), v2 Sperrfeld-Rahmen (ab Rechenzentrum; Laser kommen pro Frame). */
  function tarpImage(v) {
    if (tarpImgs[v]) return tarpImgs[v];
    var c = mk(54, 25), g = c.getContext('2d'), x, y, k;
    function blob(x0, x1, y0) { // Plane: runde Oberkante, senkrechte Faltenwuerfe, ausgefranster Saum
      for (y = y0; y < 24; y++) { var ins = y === y0 ? 2 : (y === y0 + 1 ? 1 : 0); R(g, x0 + ins, y, x1 - x0 - ins * 2, 1, y < y0 + 3 ? '#262a44' : (y < 16 ? '#1c1f34' : '#16182a')); }
      R(g, x0 + 2, y0, x1 - x0 - 4, 1, '#363c60');
      for (x = x0 + 4; x < x1 - 2; x += 6) { R(g, x, y0 + 3, 1, 21 - y0, '#2a2f4c'); R(g, x + 1, y0 + 5, 1, 19 - y0, '#10121f'); }
      for (x = x0 + 1; x < x1 - 1; x += 3) R(g, x, 24, 2, 1, '#10121f');
    }
    function crate(x0, y0, w, h) { // Lattenkiste: Rahmen, Diagonalstrebe, Etikett
      R(g, x0, y0, w, h, '#4a3420'); R(g, x0, y0, w, 1, '#7a5a34'); R(g, x0, y0 + h - 1, w, 1, '#2a1c10'); R(g, x0, y0, 1, h, '#6a4c2c'); R(g, x0 + w - 1, y0, 1, h, '#2a1c10');
      R(g, x0 + 1, y0 + 1, w - 2, 1, '#6a4c2c'); R(g, x0 + 1, y0 + h - 2, w - 2, 1, '#5a4026');
      for (k = 0; k < w - 4; k++) R(g, x0 + 2 + k, y0 + h - 3 - Math.floor(k * (h - 5) / (w - 4)), 1, 1, '#6a4c2c');
      R(g, x0 + 3, y0 + 3, 3, 2, '#9a8458');
    }
    if (v === 0) { blob(2, 21, 1); blob(21, 53, 3); R(g, 12, 1, 1, 23, '#3e3426'); R(g, 37, 3, 1, 21, '#3e3426'); }
    else if (v === 1) {
      R(g, 3, 22, 48, 3, '#2a1e12'); for (x = 4; x < 50; x += 6) R(g, x, 23, 3, 2, '#120c08'); // Palette
      crate(4, 8, 20, 14); crate(26, 12, 22, 10); crate(29, 3, 14, 9);
      R(g, 6, 5, 9, 3, '#2a2f4c'); R(g, 6, 5, 9, 1, '#3a4266'); // Kabelrolle obenauf
    } else {
      for (k = 0; k < 2; k++) { x = k ? 51 : 1; R(g, x, 6, 2, 19, '#232a44'); R(g, x, 6, 2, 1, '#5a6488'); for (y = 10; y <= 20; y += 5) R(g, x, y, 2, 1, '#5a1424'); }
      R(g, 4, 23, 5, 1, '#5a1424'); R(g, 45, 23, 5, 1, '#5a1424'); R(g, 4, 2, 5, 1, '#5a1424'); R(g, 45, 2, 5, 1, '#5a1424'); // Bodenmarken
      for (x = 6; x < 48; x += 4) R(g, x, 24, 2, 1, '#2a0c14');
      return (tarpImgs[v] = c);
    }
    R(g, 0, 9, 2, 16, '#4a5068'); R(g, 52, 9, 2, 16, '#4a5068'); R(g, 0, 9, 2, 1, '#7a84a0'); R(g, 52, 9, 2, 1, '#7a84a0'); // Absperrpfosten
    for (x = 0; x < 54; x++) R(g, x, 15, 1, 2, ((x + 54) % 6) < 3 ? '#a8881e' : '#141219'); // Absperrband
    g.fillStyle = '#6a7098'; for (k = 0; k < LOCKPX.length; k += 4) g.fillRect(24 + LOCKPX[k], 7 + LOCKPX[k + 1], LOCKPX[k + 2], LOCKPX[k + 3]); R(g, 26, 11, 1, 1, '#1b2250'); // Schloss
    return (tarpImgs[v] = c);
  }
  /** Laser-Sperrfeld (ab Rechenzentrum): drei rote Strahlen zwischen den Pfosten, ein Lauflicht, schwebendes Schloss. */
  function drawFence(x0, y0, i, calm) {
    var k, b = calm ? 0 : Math.round(Math.sin(T * 2 + i) * 1);
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ff3860';
    for (k = 0; k < 3; k++) { ctx.globalAlpha = calm ? 0.45 : 0.35 + 0.15 * Math.sin(T * 9 + k * 2 + i); ctx.fillRect(x0 + 3, y0 + 10 + k * 5, 48, 1); }
    if (!calm) { k = Math.floor((T * 40 + i * 13) % 60); if (k < 44) { ctx.globalAlpha = 0.8; ctx.fillRect(x0 + 3 + k, y0 + 10 + ((i + Math.floor(T)) % 3) * 5, 4, 1); } }
    ctx.globalAlpha = 0.85; ctx.fillStyle = '#ff5470';
    for (k = 0; k < LOCKPX.length; k += 4) ctx.fillRect(x0 + 24 + LOCKPX[k], y0 + 3 + b + LOCKPX[k + 1], LOCKPX[k + 2], LOCKPX[k + 3]);
    ctx.globalAlpha = 0.3; ctx.drawImage(glFix().fence, x0 - 3, y0 + 3);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function holoImage(c) {
    if (holoImg && holoCol === c) return holoImg;
    var g, x, y, k, rgb = rgbOf(c);
    holoImg = mk(54, 25); holoCol = c; g = holoImg.getContext('2d');
    g.fillStyle = 'rgba(' + rgb + ',0.12)'; // Bodenraster
    for (y = 3; y < 25; y += 4) for (x = 1; x < 53; x += 2) g.fillRect(x, y, 1, 1);
    g.fillStyle = 'rgba(' + rgb + ',0.6)'; // Monitor + Pult (gepunktet)
    for (x = 2; x < 20; x += 2) { g.fillRect(x, 1, 1, 1); g.fillRect(x, 18, 1, 1); g.fillRect(x, 24, 1, 1); }
    for (y = 1; y < 25; y += 2) { g.fillRect(2, y, 1, 1); g.fillRect(19, y, 1, 1); }
    g.fillStyle = 'rgba(' + rgb + ',0.4)'; // drei Racks
    for (k = 0; k < 3; k++) { x = 21 + k * 11; for (y = 3; y < 24; y += 2) { g.fillRect(x, y, 1, 1); g.fillRect(x + 9, y, 1, 1); } for (y = 0; y < 10; y += 2) { g.fillRect(x + y, 3, 1, 1); g.fillRect(x + y, 23, 1, 1); } }
    g.fillStyle = 'rgba(' + rgb + ',0.85)'; // Ecken
    g.fillRect(0, 0, 4, 1); g.fillRect(0, 0, 1, 4); g.fillRect(50, 0, 4, 1); g.fillRect(53, 0, 1, 4); g.fillRect(0, 24, 4, 1); g.fillRect(0, 21, 1, 4); g.fillRect(50, 24, 4, 1); g.fillRect(53, 21, 1, 4);
    return holoImg;
  }
  /** Dunkle Plakette fuer gesperrte Plaetze: "LEVEL n+" bzw. "LOCKED" (Herausforderung). */
  function bakeLockPlaque(sl, txt) {
    var g = sl.plL.getContext('2d');
    g.clearRect(0, 0, 52, 7);
    R(g, 0, 0, 52, 7, '#0c0e1c'); R(g, 0, 0, 52, 1, '#3a3f5a'); R(g, 0, 0, 1, 7, '#3a3f5a'); R(g, 51, 0, 1, 7, '#3a3f5a');
    drawText(g, txt, 2 + Math.floor((48 - textW(txt)) / 2), 1, '#7a809c');
    sl.lkTxt = txt;
  }
  function ghostOf(sl, ai) {
    if (sl.ghost) return sl.ghost;
    var c = mk(16, 16), g = c.getContext('2d');
    g.globalAlpha = 0.28; g.drawImage(P.sprite(ai.sprite || ('ai_' + ai.id), 1), 0, 0);
    sl.ghost = c; return c;
  }

  /* ================= v0.12: Büro-Wow - Licht-Durchgang, Baustellen, Spektakel, Leben ================= */
  // Alles mit festen Pools; pro Frame keine Allokation. Ruhig (settings.fx / prefers-reduced-motion): kein Flackern, keine Strahlen/Blitze/Wellen, keine Schwebeteilchen.
  var BOOT_DUR = 1.5, LIT_DUR = 1.0, UNL_DUR = 0.8, bootT = 0, goldFlashT = 0, shelfPulse = 0, dataC = SKIN_DATA.classic, skinT = -9, lampCol = '#fff';
  var SHOCK_N = 3, shocks = [], SPARK_N = 12, sparks = [], MOTE_N = 14, motes = [], ELL = 32, ECOS = [], ESIN = [];
  (function () {
    var i;
    for (i = 0; i < SHOCK_N; i++) shocks.push({ on: false, x: 0, y: 0, t: 0 });
    for (i = 0; i < SPARK_N; i++) sparks.push({ on: false, x: 0, y: 0, tx: 0, ph: 0, c: 0 });
    for (i = 0; i < MOTE_N; i++) motes.push({ x: 0, y: 0, vx: 0, vy: 0, ph: i * 1.7, k: i, life: 0, max: 1 });
    for (i = 0; i < ELL; i++) { ECOS.push(Math.cos(i / ELL * Math.PI * 2)); ESIN.push(Math.sin(i / ELL * Math.PI * 2)); }
  })();
  function cssCol(name) { try { var v = String(window.getComputedStyle(document.body).getPropertyValue(name) || '').trim(); return /^#[0-9a-fA-F]{6}$/.test(v) ? v : null; } catch (e) { return null; } }
  /** Datenfarben des aktiven Skins (einmal pro Sekunde nachgesehen; CSS-Variablen --neon/--neon2, sonst SKIN_DATA). */
  function dataCol() {
    if (T - skinT > 1 || skinT > T) { skinT = T; var k = KI.skins && KI.skins.current ? KI.skins.current() : 'classic', base = SKIN_DATA[k] || SKIN_DATA.classic; dataC = [cssCol('--neon') || base[0], cssCol('--neon2') || base[1]]; }
    return dataC;
  }
  /** "Licht an" nach dem ersten Kauf: Neonroehren-Flackern (aus/an/aus/an/aus), dann Aufblitzen. */
  function litF(sl) {
    if (!(sl.lit > 0)) return 1;
    var e = LIT_DUR - sl.lit;
    if (e < 0.12) return 0;
    if (e < 0.18) return 1;
    if (e < 0.3) return 0.1;
    if (e < 0.36) return 1;
    if (e < 0.44) return 0;
    return 1 + 1.4 * sl.lit / (LIT_DUR - 0.44);
  }
  /** Stufenaufstieg: Stromausfall, dann gehen die Stationen reihenweise flackernd wieder an. */
  function bootF(sl) {
    if (!(bootT > 0)) return 1;
    var e = BOOT_DUR - bootT, dl = 0.35 + sl.row * 0.16 + sl.col * 0.06;
    if (e < dl) return 0.05;
    if (e < dl + 0.12) return (Math.floor(e * 40) & 1) ? 1 : 0.15;
    return 1 + Math.max(0, 1 - (e - dl - 0.12) / 0.35);
  }

  /** Freie Plaetze: gesperrt = abgedeckte Baustelle mit Warnlicht + "AB STUFE n"; freigeschaltet = Bauplan-Hologramm mit Scanlinie.
   *  Wird ein Platz frei, rutscht die Plane ab und das Hologramm bootet flackernd. */
  function drawEmptySlots(id, E, A, ais, calm, dt) {
    var i, sl, e, k, un, on, x0, y0, hc = dataCol()[0], cold = (LIGHT[id] || LIGHT.garage).k === 'strip', tv;
    for (i = 0; i < slotArr.length; i++) {
      sl = slotArr[i];
      un = A.unlocked(sl.id);
      if (!sl.seen) { sl.seen = true; sl.wasU = un; }
      else if (un !== sl.wasU) { sl.wasU = un; if (un && sl.n <= 0 && !calm) { sl.unl = UNL_DUR; P.burst(sl.x + 26, sl.y - 12, 10, dataC); } }
      if (sl.unl > 0) sl.unl -= dt;
      if (sl.n > 0) continue;
      x0 = sl.x - 1; y0 = sl.y - 25; tv = cold ? 2 : (i % 3 === 1 ? 1 : 0);
      if (un) {
        on = true;
        if (sl.unl > 0) {
          e = UNL_DUR - sl.unl; on = e > 0.5 || (Math.floor(e * 24) & 1) === 1;
          if (e < 0.5) { k = Math.min(24, Math.round(e * e * 90)); ctx.globalAlpha = 1 - e / 0.5; ctx.drawImage(tarpImage(tv), 0, 0, 54, 25 - k, x0, y0 + k, 54, 25 - k); ctx.globalAlpha = 1; } // Plane sackt ab
        }
        if (on) {
          ctx.drawImage(holoImage(hc), x0, y0);
          if (calm || (Math.floor(T * 7 + i * 3) % 17) !== 0) ctx.drawImage(ghostOf(sl, ais[i]), sl.x + 2, sl.y - 23);
          if (!calm) { k = Math.floor((T * 14 + i * 5) % 34); if (k < 25) { ctx.globalAlpha = 0.4; ctx.fillStyle = hc; ctx.fillRect(sl.x, y0 + k, 52, 1); ctx.globalAlpha = 1; } }
        }
        if (sl.pEra !== id) bakePlaque(sl, id, E);
        ctx.globalAlpha = 0.35; ctx.drawImage(sl.pl[0], sl.x, sl.y); ctx.globalAlpha = 1;
      } else {
        ctx.drawImage(tarpImage(tv), x0, y0);
        if (tv === 2) drawFence(x0, y0, i, calm);
        k = A.lockedByRule && A.lockedByRule(sl.id) ? -1 : (ais[i].reqLevel || 0);
        if (sl.lkN !== k) { sl.lkN = k; bakeLockPlaque(sl, k < 0 ? 'LOCKED' : 'LEVEL ' + k + '+'); }
        ctx.drawImage(sl.plL, sl.x, sl.y);
        if (tv === 2) continue;
        // Warnlicht auf dem linken Pfosten (blinkt langsam, versetzt je Platz)
        on = calm || ((T * 0.7 + i * 0.37) % 1) < 0.2;
        ctx.fillStyle = on ? '#ffa040' : '#5a2a10'; ctx.fillRect(x0, y0 + 7, 2, 2);
        if (on) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = calm ? 0.4 : 0.9; ctx.drawImage(glFix().beacon, x0 - 8, y0 + 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      }
    }
  }

  /** Licht (mit 'lighter'): Tag/Nacht-Schatten, Lampen-Ebene, Vitrinenlicht am Regal, farbiger Schein je Station, Hologramm-Schein freier Plaetze. */
  function lightPass(id, rp, hotId, calm, s) {
    var i, r, a, m, img, e = bootT > 0 ? BOOT_DUR - bootT : 9, la;
    if (lampKey !== id || !lampImg) { lampImg = buildLamps(id); lampKey = id; lampCol = 'rgb(' + (LIGHT[id] || LIGHT.garage).lc + ')'; }
    if (env && env.day && dnRoom) { ctx.fillStyle = dnRoom; ctx.fillRect(0, 0, W, H); } // Nacht: Raum dunkler, Lampen heller
    ctx.globalCompositeOperation = 'lighter';
    la = env && env.day ? 0.5 + 0.5 * dnNight : 1;
    if (!calm) { if (e < 0.3) la = 0; else if (e < 0.45) la *= (Math.floor(e * 30) & 1) ? 1 : 0.2; }
    if (la > 0) { ctx.globalAlpha = la; ctx.drawImage(lampImg, 0, lampY0, W, lampY1 - lampY0, 0, lampY0, W, lampY1 - lampY0); }
    if (KI.chron) { // Vitrinenlicht: pulsiert, wenn Daten ueber den Bus ankommen
      if (shelfPulse > 0) shelfPulse -= fdt;
      ctx.globalAlpha = Math.min(1, 0.45 + Math.max(0, shelfPulse) * 1.8) * (e < 0.3 ? 0.2 : 1);
      ctx.drawImage(glFix().shelf, SHELF[0] + SH_W / 2 - 30, SHELF[1] + 6 - 16);
    }
    for (i = 0; i < rp.length; i++) {
      r = rp[i]; a = s.ais[r.id];
      if (r.flare > 0) r.flare -= fdt;
      if (r.lit > 0) r.lit -= fdt;
      if (hotId === r.id) { ctx.globalAlpha = calm ? 0.7 : 0.55 + 0.35 * Math.sin(T * 8); ctx.drawImage(glFix().hot, r.x - 10, r.y - 32); continue; }
      m = KI.office && KI.office.stalled(r.id) ? 0.1 : (a && a.running ? (calm ? 0.85 : 0.78 + 0.14 * Math.sin(T * 4 + r.idx * 1.3)) : 0.6);
      if (r.n >= 50) m += 0.15;
      if (!calm) { if (r.flare > 0) m += r.flare * 2.2; m *= litF(r) * bootF(r); }
      img = slGlow(r);
      while (m > 0.02) { ctx.globalAlpha = Math.min(1, m); ctx.drawImage(img, r.x - 10, r.y - 32); m -= 1; }
    }
    if (GL.holoC !== dataC[0]) { GL.holoC = dataC[0]; GL.holo = glowImg(rgbOf(dataC[0]), 30, 18, 0.22); }
    img = GL.holo;
    for (i = 0; i < slotArr.length; i++) {
      r = slotArr[i];
      if (r.n > 0 || !r.wasU) continue;
      ctx.globalAlpha = r.unl > 0 ? (Math.floor(T * 24) & 1) * 0.9 : 0.75; ctx.drawImage(img, r.x - 4, r.y - 26);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  /** Datenbus: Funke vom Verteilerkasten am Sockel entlang zur Mitte und die Steigleitung hoch ins Pokalregal. */
  function busSpark(bi, c) {
    for (var i = 0; i < SPARK_N; i++) {
      var p = sparks[i];
      if (p.on) continue;
      p.on = true; p.x = BOX_X[bi]; p.y = WALL; p.tx = 129; p.ph = bi === 1 ? 1 : 0; p.c = c;
      if (p.ph) p.x = 129;
      return;
    }
  }
  function drawSparks(dt) {
    for (var i = 0; i < SPARK_N; i++) {
      var p = sparks[i], st = 110 * dt, d;
      if (!p.on) continue;
      if (p.ph === 0) { d = p.tx - p.x; if (Math.abs(d) <= st) { p.x = p.tx; p.ph = 1; } else p.x += d > 0 ? st : -st; }
      else { p.y -= st; if (p.y <= SHELF[1] + SH_H) { p.on = false; shelfPulse = 0.35; continue; } }
      var x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = dataC[p.c];
      ctx.globalAlpha = 0.25; ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.globalAlpha = 1; ctx.fillRect(x, y, 1, 1);
    }
  }

  /** Schwebeteilchen: Staub in den Lampenkegeln / Sonnenstreifen, kalte Luft steigt aus dem Doppelboden (ab Rechenzentrum). */
  function moteSpawn(m, k) {
    var y, half, u;
    if (k === 'cone') { y = 8 + Math.random() * 52; half = 2 + (y - 3) * 0.42; m.x = LAMP_X[m.k & 3] + (Math.random() * 2 - 1) * half * 0.8; m.y = y; m.vx = (Math.random() - 0.5) * 2; m.vy = (Math.random() - 0.5) * 2; }
    else if (k === 'sun') { y = WALL + Math.random() * 70; u = Math.random() * 22; m.x = ((m.k % 5) - 1) * 64 + 18 + (y - WALL) * 0.6 + u; m.y = y; m.vx = 1.2; m.vy = 0.7; }
    else { m.x = 4 + Math.random() * (W - 8); m.y = H - 4 - Math.random() * 70; m.vx = 0; m.vy = -3 - Math.random() * 4; }
    m.max = m.life = 3 + Math.random() * 4;
  }
  function drawMotes(id, dt) {
    var k = (LIGHT[id] || LIGHT.garage).k, i, m, a;
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lampCol;
    for (i = 0; i < MOTE_N; i++) {
      m = motes[i];
      if (m.life <= 0) moteSpawn(m, k);
      m.life -= dt; m.x += m.vx * dt + Math.sin(T * 0.8 + m.ph) * 0.05; m.y += m.vy * dt;
      a = Math.min(1, m.life, m.max - m.life) * (0.35 + 0.2 * Math.sin(T * 2 + m.ph));
      if (a <= 0) continue;
      ctx.globalAlpha = a; ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  /** Hausroboter: Saugroboter (Garage-Campus) bzw. Wartungsdrohne mit Lichtkegel (ab Rechenzentrum); faehrt die Gaenge A/B ab, wechselt durch die Luecken. */
  var bot = { x: 128, y: GANG[1], wx: [0, 0, 0], wy: [0, 0, 0], wn: 0, wi: 0, pause: 1.5, ft: 0, fr: 0, sy: GANG[1], isBot: true, scan: 0 }, BOT_GAP = [67, 129, 191], botImgs = {};
  function planBot() {
    var k = 0, other = bot.y < 96 ? GANG[2] : GANG[1], gx;
    bot.wi = 0;
    if (Math.random() < 0.35) { gx = BOT_GAP[Math.floor(Math.random() * 3)]; bot.wx[k] = gx; bot.wy[k] = bot.y; k++; bot.wx[k] = gx; bot.wy[k] = other; k++; bot.wx[k] = 8 + Math.random() * (W - 16); bot.wy[k] = other; k++; }
    else { bot.wx[k] = 8 + Math.random() * (W - 16); bot.wy[k] = bot.y; k++; }
    bot.wn = k;
  }
  function updateBot(dt) {
    if (bot.wn === 0) { bot.pause -= dt; if (bot.pause <= 0) planBot(); }
    else {
      var tx = bot.wx[bot.wi], ty = bot.wy[bot.wi], dx = tx - bot.x, dy = ty - bot.y, st = 18 * dt;
      if (Math.abs(dx) > 0.5) bot.x += (dx > 0 ? 1 : -1) * Math.min(Math.abs(dx), st);
      else if (Math.abs(dy) > 0.5) bot.y += (dy > 0 ? 1 : -1) * Math.min(Math.abs(dy), st);
      else { bot.x = tx; bot.y = ty; bot.wi++; if (bot.wi >= bot.wn) { bot.wn = 0; bot.pause = 1 + Math.random() * 3; bot.scan = 0.9; } }
    }
    bot.ft += dt; if (bot.ft > 0.08) { bot.ft = 0; bot.fr = 1 - bot.fr; }
    if (bot.scan > 0) bot.scan -= dt;
    bot.sy = bot.y;
  }
  function botImage(fly, f) {
    var key = fly + '_' + f;
    if (botImgs[key]) return botImgs[key];
    var c, g;
    if (!fly) { c = mk(8, 4); g = c.getContext('2d'); R(g, 1, 0, 6, 1, '#e8ecf4'); R(g, 0, 1, 8, 1, '#b8bece'); R(g, 3, 1, 2, 1, '#2a2f3e'); R(g, 0, 2, 8, 1, '#9aa0b0'); R(g, 1, 3, 6, 1, '#3a3f50'); }
    else {
      c = mk(9, 4); g = c.getContext('2d');
      if (f) { R(g, 0, 0, 3, 1, '#c8d4e6'); R(g, 6, 0, 3, 1, '#c8d4e6'); } else { R(g, 1, 0, 1, 1, '#8a94b8'); R(g, 7, 0, 1, 1, '#8a94b8'); }
      R(g, 1, 1, 7, 1, '#5a6488'); R(g, 2, 2, 5, 1, '#8a94b8'); R(g, 3, 3, 3, 1, '#3a4468');
    }
    return (botImgs[key] = c);
  }
  function drawBot(id, E, calm) {
    var x = Math.round(bot.x), y = Math.round(bot.y), fly = (LIGHT[id] || LIGHT.garage).k === 'strip', b;
    if (!fly) {
      ctx.drawImage(botImage(0, 0), x - 4, y - 4);
      ctx.fillStyle = bot.wn ? '#4cff6a' : ((Math.floor(T * 2) & 1) ? '#ffd23f' : '#5a4a10'); ctx.fillRect(x + 1, y - 4, 1, 1);
      return;
    }
    b = calm ? 0 : Math.round(Math.sin(T * 3));
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 3, y - 1, 7, 1);
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lampCol; // Lichtkegel nach unten
    ctx.globalAlpha = bot.scan > 0 ? 0.35 : 0.16; ctx.fillRect(x - 1, y - 8 + b, 3, 2); ctx.fillRect(x - 2, y - 6 + b, 5, 2);
    ctx.globalAlpha *= 0.7; ctx.fillRect(x - 3, y - 4 + b, 7, 3);
    if (bot.scan > 0 && !calm) { ctx.globalAlpha = 0.6; ctx.fillRect(x - 3, y - 4 + b + (Math.floor(T * 12) % 4), 7, 1); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(botImage(1, bot.fr), x - 4, y - 12 + b);
    ctx.fillStyle = E.acc; ctx.fillRect(x, y - 9 + b, 1, 1);
  }

  /** Nach allem: Kauf-Lichtstrahl, Meilenstein-Bodenwelle, Goldblitz, "Licht an"-Flackern, Stromausfall beim Stufenaufstieg. */
  function postFx(rp, calm, dt) {
    var i, j, r, u, w, sh, cx, cy, rx, ry, e;
    if (goldFlashT > 0) goldFlashT -= dt;
    if (bootT > 0) bootT -= dt;
    if (calm) { for (i = 0; i < rp.length; i++) rp[i].beam = 0; for (i = 0; i < SHOCK_N; i++) shocks[i].on = false; return; }
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < rp.length; i++) {
      r = rp[i];
      if (!(r.beam > 0)) continue;
      u = r.beam / 0.45; r.beam -= dt; w = Math.max(2, Math.round(30 * u));
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.14 * u; ctx.fillRect(r.x + 36 - (w >> 1) - 2, 0, w + 4, r.y - 1);
      ctx.globalAlpha = 0.3 * u; ctx.fillRect(r.x + 36 - (w >> 1), 0, w, r.y - 1);
      ctx.globalAlpha = 0.8 * u; ctx.drawImage(slGlow(r), r.x - 10, r.y - 32);
    }
    for (i = 0; i < SHOCK_N; i++) {
      sh = shocks[i];
      if (!sh.on) continue;
      sh.t += dt; u = sh.t / 0.7;
      if (u >= 1) { sh.on = false; continue; }
      rx = 8 + u * 50; ry = rx * 0.42; cx = sh.x; cy = sh.y;
      ctx.fillStyle = '#ffd23f'; ctx.globalAlpha = 0.9 * (1 - u);
      for (j = 0; j < ELL; j++) ctx.fillRect(Math.round(cx + ECOS[j] * rx) - 1, Math.round(cy + ESIN[j] * ry), 2, 1);
    }
    if (goldFlashT > 0) { ctx.fillStyle = '#ffd23f'; ctx.globalAlpha = 0.16 * goldFlashT / 0.3; ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#04061a';
    for (i = 0; i < rp.length; i++) { // flackernde Station (Licht an / Wiederanlauf) in den Aus-Phasen abdunkeln; Plakette bleibt lesbar
      r = rp[i];
      if (litF(r) < 0.5 || bootF(r) < 0.5) { ctx.globalAlpha = 0.7; ctx.fillRect(r.x - 1, r.y - 25, 54, 25); }
    }
    if (bootT > 0) { e = BOOT_DUR - bootT; if (e < 0.35) { ctx.globalAlpha = 0.65 * (1 - e / 0.35); ctx.fillRect(0, 0, W, H); } }
    ctx.globalAlpha = 1;
  }
  P.wowState = function () { return { boot: bootT, gold: goldFlashT, shocks: shocks.filter(function (q) { return q.on; }).length, sparks: sparks.filter(function (q) { return q.on; }).length, bot: { x: bot.x, y: bot.y }, data: dataC[0], lamp: lampKey }; };

  /* ================= Muenzen (Pool 16): Bogen aus dem Monitor, dann Flug zum Konto ================= */
  var coinT = {}, flashT = {}, goldT = {}, pktT = {}, boxT = [0, 0, 0], moneyEl = null, mrx = 0, mry = 0, mrT = -9, mrOk = false;
  function addCoin(x, y) { // Klick auf leeren Boden: Muenzen fallen wie frueher (Raum-Koordinaten)
    for (var i = 0; i < COIN_MAX; i++) {
      var c = coinPool[i];
      if (c.on) continue;
      c.on = true; c.fly = false; c.ph = 0; c.t = 0; c.life = 1.1; c.x = x + OXs; c.y = y + OYs; c.vx = (Math.random() - 0.5) * 30; c.vy = -50 - Math.random() * 40;
      return;
    }
  }
  function stationCoin(sl) {
    for (var i = 0; i < COIN_MAX; i++) {
      var c = coinPool[i];
      if (c.on) continue;
      var calm = KI.calm();
      c.on = true; c.fly = !calm; c.ph = 0; c.t = 0; c.life = 0.5; c.x = sl.x + 10 + OXs; c.y = sl.y - 24 + OYs; c.vx = (Math.random() - 0.5) * 24; c.vy = -46 - Math.random() * 10;
      return;
    }
  }
  /** Befoerderung: 8 Goldfunken am Schild (nicht im ruhigen Modus). */
  P.promoBurst = function (aiId) {
    var sl = slotOf(aiId);
    if (!cv || !sl || !(sl.n > 0) || KI.calm()) return;
    P.burst(sl.x + 26, sl.y + 3, 8, ['#ffd23f', '#fff6a0', '#ffffff']);
  };
  /** Muenze aus Station aiId (max. 1 je 1,5 s und Station; global <= 16). n >= 1: sicher, sonst Wahrscheinlichkeit. force: Zeitsperre ignorieren. */
  P.spawnCoins = function (aiId, n, force) {
    if (!cv) return;
    var sl = slotOf(aiId);
    if (!sl || !(sl.n > 0)) return;
    if (!force && coinT[aiId] != null && T - coinT[aiId] < 1.5) return;
    if (!(n >= 1) && !(Math.random() < n)) return;
    coinT[aiId] = T;
    stationCoin(sl);
  };
  function refreshMoney() {
    if (T - mrT < 0.5) return;
    mrT = T;
    if (!moneyEl) moneyEl = document.getElementById('card-money');
    var r = moneyEl && moneyEl.getBoundingClientRect ? moneyEl.getBoundingClientRect() : null, cr = rc;
    if (r && cr && r.width > 0) { mrx = (r.left + r.width * 0.3 - cr.left) / scale; mry = (r.top + r.height * 0.5 - cr.top) / scale; mrOk = true; }
    else { mrx = OXs + 20; mry = 4; mrOk = false; }
  }
  function drawCoins(dt) {
    refreshMoney();
    var coin = P.sprite('coin', 1), cw = P.size('coin'), has = P.has('coin');
    for (var i = 0; i < COIN_MAX; i++) {
      var c = coinPool[i], u, e;
      if (!c.on) continue;
      c.t += dt;
      if (c.ph === 0) {
        c.vy += (c.fly ? 200 : 140) * dt; c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.fly) { if (c.t >= 0.35) { c.ph = 1; c.sx = c.x; c.sy = c.y; c.t = 0; } }
        else { c.life -= dt; if (c.life <= 0 || c.y > IH + 4) { c.on = false; continue; } }
      } else {
        u = c.t / 0.55;
        if (u >= 1) { c.on = false; if (KI.ui && KI.ui.bump) KI.ui.bump(); continue; }
        e = u * u;
        c.x = c.sx + (mrx - c.sx) * e; c.y = c.sy + (mry - c.sy) * e;
      }
      if (has) ctx.drawImage(coin, Math.round(c.x - cw.w / 2), Math.round(c.y - cw.h / 2));
      else { ctx.fillStyle = '#ffd23f'; ctx.fillRect(Math.round(c.x) - 2, Math.round(c.y) - 2, 4, 4); ctx.fillStyle = '#fff6a0'; ctx.fillRect(Math.round(c.x) - 2, Math.round(c.y) - 2, 2, 2); }
    }
  }

  /* ================= Datenpakete (Pool 32): Station -> Kanal -> Verteilerkasten ================= */
  function spawnPacket(sl, cont) {
    if (!sl || !cv || !(sl.n > 0)) return;
    if (pktT[sl.id] != null && T - pktT[sl.id] < (cont ? 1.2 : 0.4)) return;
    for (var i = 0; i < PKT_MAX; i++) {
      var p = pkts[i];
      if (p.on) continue;
      pktT[sl.id] = T;
      p.on = true; p.d = 0; p.sx = sl.x + 10; p.cy = CH_Y[sl.row]; p.bi = BOX_OF[sl.col]; p.bx = BOX_X[p.bi]; p.c = sl.idx & 1;
      return;
    }
  }
  function drawPackets(dt) {
    var i, p, l1, x, y, tx, ty, dc = dataCol();
    ctx.globalCompositeOperation = 'lighter'; // v0.12: leuchtende Pakete mit Schweif + Lichthof (Skin-Farben), am Kasten weiter als Bus-Funke
    for (i = 0; i < PKT_MAX; i++) {
      p = pkts[i];
      if (!p.on) continue;
      p.d += 80 * dt;
      l1 = Math.abs(p.bx - p.sx);
      if (p.d < l1) { x = p.sx + (p.bx > p.sx ? p.d : -p.d); y = p.cy; tx = p.bx > p.sx ? -1 : 1; ty = 0; }
      else { x = p.bx; y = p.cy - (p.d - l1); tx = 0; ty = 1; if (y <= WALL + 6) { p.on = false; boxT[p.bi] = 0.25; busSpark(p.bi, p.c); continue; } }
      x = Math.round(x); y = Math.round(y) - 1;
      ctx.fillStyle = dc[p.c];
      ctx.globalAlpha = 0.2; ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.globalAlpha = 0.55; ctx.fillRect(x + tx, y + ty, 1, 1);
      ctx.globalAlpha = 0.3; ctx.fillRect(x + tx * 2, y + ty * 2, 1, 1);
      ctx.globalAlpha = 0.15; ctx.fillRect(x + tx * 3, y + ty * 3, 1, 1);
      ctx.globalAlpha = 1; ctx.fillRect(x, y, 1, 1);
    }
    drawSparks(dt);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    for (i = 0; i < 3; i++) { // Verteilerkasten-LEDs: ruhiges Blinken, bei Paketeingang hell
      if (boxT[i] > 0) boxT[i] -= dt;
      ctx.fillStyle = boxT[i] > 0 ? dc[0] : '#4cff6a';
      ctx.globalAlpha = boxT[i] > 0 ? 1 : 0.3 + 0.25 * Math.abs(Math.sin(T * 1.7 + i * 2));
      ctx.fillRect(BOX_X[i] - 2, WALL + 3, 2, 1); ctx.fillRect(BOX_X[i] + 1, WALL + 3, 2, 1);
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- v0.7: Pixel-Funken (Pool), Konfetti, Umbau-Wipe ---------- */
  /** Pixel-Funken (1x1) am Raum-Punkt (x,y); Pool-Cap 120, ruhig: n/3. */
  P.burst = function (x, y, n, cols) {
    if (!cv) return;
    if (KI.calm()) n = Math.ceil(n / 3);
    for (var i = 0, k = 0; i < POOL_MAX && k < n; i++) {
      var q = pool[i];
      if (q.on) continue;
      q.on = true; q.x = x + OXs + (Math.random() * 4 - 2); q.y = y + OYs; q.vx = (Math.random() - 0.5) * 40; q.vy = -40 - Math.random() * 30;
      q.g = 140; q.life = 0.6; q.w = 1; q.h = 1; q.c = cols[k % cols.length]; k++;
    }
  };
  /** Konfetti ueber den ganzen Canvas (2x1 in LED-Farben). */
  function confetti(n) {
    if (KI.calm()) n = Math.ceil(n / 3);
    for (var i = 0, k = 0; i < POOL_MAX && k < n; i++) {
      var q = pool[i];
      if (q.on) continue;
      q.on = true; q.x = Math.random() * IW; q.y = -2 - Math.random() * 16; q.vx = (Math.random() - 0.5) * 20; q.vy = 30 + Math.random() * 50;
      q.g = 25; q.life = 1.4 + Math.random() * 0.6; q.w = 2; q.h = 1; q.c = CONF[k % CONF.length]; k++;
    }
  }
  function drawParticles(dt) {
    for (var i = 0; i < POOL_MAX; i++) {
      var q = pool[i];
      if (!q.on) continue;
      q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.life <= 0 || q.y > IH + 4) { q.on = false; continue; }
      ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.w, q.h);
    }
  }
  /** Stufenaufstieg: Blitz, Umbau-Wipe (altes Bild bleibt, neues wird von links aufgedeckt), Konfetti, Wackeln. */
  P.levelup = function () {
    if (!cv) return;
    var calm = KI.calm();
    if (bg && env && !camOn) { oldBg = bg; oldEnv = env; wipeT = WIPE_DUR; }
    if (!calm) {
      shakeT = 0.3;
      if (!flashEl) flashEl = document.getElementById('lv-flash');
      if (flashEl) { flashEl.classList.remove('gold'); flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on'); }
    }
    confetti(80);
    if (!calm) bootT = BOOT_DUR; // v0.12: Stromausfall, dann Lichtwelle
    if (KI.audio && KI.audio.whoosh) KI.audio.whoosh();
  };
  /** Rebuild-Sprint-Rekord: kurzer Goldblitz (ruhig: nichts). */
  P.flashGold = function () {
    if (KI.calm()) return;
    if (!flashEl) flashEl = document.getElementById('lv-flash');
    if (!flashEl) return;
    flashEl.classList.add('gold'); flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on');
    window.setTimeout(function () { if (flashEl) flashEl.classList.remove('gold'); }, 400);
  };
  function dropOff(t) { // Racks fallen 8 px mit einem Abpraller
    var p = 1 - t / 0.3, u;
    if (p < 0.65) { u = p / 0.65; return Math.round(-8 * (1 - u * u)); }
    u = (p - 0.65) / 0.35; return Math.round(-2 * Math.sin(u * Math.PI));
  }

  /** "+Betrag" steigt aus der Station (DOM in #scene-labels, max. 2 pro Sekunde). */
  var popT = -9;
  P.pop = function (aiId, amount) {
    if (!cv || !(amount > 0) || T - popT < 0.5 || document.hidden) return;
    var pos = slotOf(aiId), lay = layerEl();
    if (!pos || !lay || !(pos.n > 0)) return;
    popT = T;
    var el = document.createElement('div'), rel = relPos(P.toScreen(pos.x + 36, pos.y - 24));
    el.className = 'sc-pop'; el.textContent = '+' + KI.fmt(amount);
    el.style.left = Math.round(rel.x) + 'px';
    el.style.top = Math.round(rel.y) + 'px';
    lay.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  };
  var klick = null, klickL = '', klickT = '';
  function klickBubble(pos) {
    var lay = layerEl();
    if (!lay) return;
    if (!pos) { if (klick && klick.style.display !== 'none') klick.style.display = 'none'; return; }
    if (!klick) { klick = document.createElement('div'); klick.className = 'sc-bubble'; klick.textContent = 'CLICK!'; }
    if (klick.parentNode !== lay) lay.appendChild(klick);
    var bob = Math.abs(Math.sin(T * 5)) * 3, rel = relPos(P.toScreen(pos.x + 10, pos.y - 34 - bob));
    klick.style.display = '';
    var l = Math.round(rel.x) + 'px', t = Math.round(rel.y) + 'px';
    if (l !== klickL) { klickL = l; klick.style.left = l; }
    if (t !== klickT) { klickT = t; klick.style.top = t; }
  }

  /* ---------- Meilenstein-Sterne ---------- */
  var MS = null;
  /** Erreichte Meilensteine (max. 3 Sterne) - ohne Allokation. */
  function starsOf(n) {
    if (!MS) { var E = KI.eco; MS = E.MILE_SPEED.concat(E.MILE_PROFIT).sort(function (a, b) { return a - b; }); }
    var c = 0;
    while (c < MS.length && c < 3 && MS[c] <= n) c++;
    return c;
  }

  /* ---------- Hover-Label (EIN DOM-Element: Station "Name ×n ★" oder Regal) und Fokus-Rechteck fuers Tutorial ---------- */
  function hoverText(sl) {
    if (sl.hN !== sl.n) { var d = KI.DATA.ais[sl.idx], k = starsOf(sl.n); sl.hN = sl.n; sl.hText = String(d.name || sl.id) + ' ×' + sl.n + (k ? ' ' + new Array(k + 1).join('★') : ''); }
    return sl.hText;
  }
  function updateHover(dt) {
    var lay = layerEl(), kind = 0, sl = null, txt = '', px = 0, py = 0;
    if (tapT > 0) tapT -= dt;
    if (!lay) return;
    var hid = tapT > 0 ? tapId : hoverId;
    if (hid) { sl = slotOf(hid); if (sl && sl.n > 0) { kind = 1; txt = hoverText(sl); px = sl.x + 26; py = sl.y - 26; } }
    if (!kind && shelfHot && KI.chron) { kind = 2; txt = KI.chron.shelfText ? KI.chron.shelfText() : ''; px = SHELF[0] + SH_W / 2; py = SHELF[1] - SH_TOP - 1; }
    if (!kind && ctxHot && KI.ctx && KI.ctx.hoverText) { kind = 3; txt = KI.ctx.hoverText(); px = CXP[0] + CX_W / 2; py = CXP[1] - 1; }
    if (!kind || !txt) { if (hoverEl && hoverEl.style.display !== 'none') hoverEl.style.display = 'none'; hoverKind = 0; return; }
    if (!hoverEl) { hoverEl = document.createElement('div'); hoverEl.className = 'rk-label hover'; }
    if (hoverEl.parentNode !== lay) lay.appendChild(hoverEl);
    if (hoverTxt !== txt) { hoverTxt = txt; hoverEl.textContent = txt; }
    if ((kind >= 2) !== hoverEl.classList.contains('shelf-label')) hoverEl.classList.toggle('shelf-label', kind >= 2);
    var rel = relPos(P.toScreen(px, py)), l = Math.round(rel.x) + 'px', t = Math.round(rel.y) + 'px';
    if (hoverEl.style.display === 'none') hoverEl.style.display = '';
    if (l !== hoverL) { hoverL = l; hoverEl.style.left = l; }
    if (t !== hoverT) { hoverT = t; hoverEl.style.top = t; }
    hoverKind = kind;
  }
  function updateFocus(dt) {
    if (!focusEl) focusEl = document.getElementById('scene-focus');
    if (!focusEl) return;
    var fr = KI.office && KI.office.focusRect ? KI.office.focusRect() : null, key = fr && KI.office.focusKey ? KI.office.focusKey() : '';
    if (camOn && key !== focusKey) { focusKey = key; if (fr && key.charAt(0) !== 'i' && camIdle <= 0 && !(camDrag && camDrag.moved)) P.panTo(fr.x, fr.w); } // erst schwenken ...
    if (!camOn) focusKey = key;
    if (fr && camOn && (fr.x < -camX || fr.x + fr.w > -camX + camFW)) fr = null; // ... dann #scene-focus setzen
    if (!fr) { if (focusEl.style.display !== 'none') focusEl.style.display = 'none'; return; }
    var a = P.toScreen(fr.x, fr.y), b = P.toScreen(fr.x + fr.w, fr.y + fr.h);
    focusEl.style.display = 'block';
    focusEl.style.left = Math.round(a.x) + 'px'; focusEl.style.top = Math.round(a.y) + 'px';
    focusEl.style.width = Math.max(1, Math.round(b.x - a.x)) + 'px'; focusEl.style.height = Math.max(1, Math.round(b.y - a.y)) + 'px';
  }

  /* ================= Personal, Maskottchen, CEOs ================= */
  P.syncWalkers = function () {
    var s = KI.state, names = ['mascot'], sig;
    KI.DATA.ceos.forEach(function (c) { if (s.ceos[c.id]) names.push(c.sprite || c.id); });
    sig = names.join(',');
    if (sig === walkSig) return;
    walkSig = sig;
    var old = {}; walkers.forEach(function (w) { old[w.name] = w; });
    walkers = names.map(function (n, i) { // Spuren 45/79/113 nach Index
      return old[n] || { name: n, x: 20 + Math.random() * 200, y: GANG[i % 3], dir: Math.random() < 0.5 ? -1 : 1, speed: 10 + Math.random() * 8, pause: 0, ft: 0, fr: 0, sy: 0 };
    });
    walkers.forEach(function (w, i) { w.y = GANG[i % 3]; });
  };
  function walkSprite(w) {
    var wn = w.name + '_walk';
    return (w.fr && P.has(wn)) ? wn : w.name;
  }

  /* ---------- v0.7: Mitarbeiter (prozedural, 8x14, gecacht) ---------- */
  /** Frame f: 0/1 = Stehen/Gehen, 2/3 = Tippen. */
  /* ---------- v0.7: Mitarbeiter (prozedural, 8x14, gecacht) ---------- */
  /** Frame f: 0/1 = Stehen/Gehen, 2/3 = Tippen. */
  P.staff = function (i, f) {
    var key = i + '_' + f;
    if (staffCache[key]) return staffCache[key];
    var c = document.createElement('canvas'); c.width = 8; c.height = 14;
    var g = c.getContext('2d'), sh = SHIRT[i % SHIRT.length], hr = HAIR[i % HAIR.length], skin = '#e8b890', pants = '#2a2f50';
    R(g, 2, 0, 4, 2, hr); R(g, 2, 2, 4, 2, skin); R(g, 3, 2, 1, 1, '#20202a'); R(g, 5, 2, 1, 1, '#20202a');
    R(g, 1, 4, 6, 5, sh);
    if (f >= 2) { // Tippen: Arme nach vorn, Haende wechseln
      R(g, 0, 5, 1, 3, sh); R(g, 7, 5, 1, 3, sh);
      R(g, f === 2 ? 0 : 1, 8, 2, 1, skin); R(g, f === 2 ? 5 : 6, 8, 2, 1, skin);
      R(g, 2, 9, 2, 5, pants); R(g, 4, 9, 2, 5, pants);
    } else {
      R(g, 0, 5, 1, 4, sh); R(g, 7, 5, 1, 4, sh); R(g, 0, 9, 1, 1, skin); R(g, 7, 9, 1, 1, skin);
      if (f === 0) { R(g, 2, 9, 2, 5, pants); R(g, 4, 9, 2, 5, pants); }
      else { R(g, 1, 9, 2, 5, pants); R(g, 5, 9, 2, 5, pants); }
    }
    R(g, 2, 13, 2, 1, '#10101a'); R(g, 4, 13, 2, 1, '#10101a');
    staffCache[key] = c;
    return c;
  };

  function newStaff(i) {
    var g = i % 3;
    return { i: i, x: 20 + Math.random() * 200, y: GANG[g], dir: 1, work: false, idle: true, t: 0, ft: 0, fr: 0, bub: 0, glyph: 0, nextB: 3 + Math.random() * 8, sy: GANG[g],
      isStaff: true, wx: [0, 0, 0], wy: [0, 0, 0], wn: 0, wi: 0, row: g, inGap: false };
  }
  function syncStaff() {
    var lv = KI.state ? KI.state.level : 0, n = STAFF_N[Math.max(0, Math.min(lv, STAFF_N.length - 1))];
    while (staff.length > n) staff.pop();
    while (staff.length < n) staff.push(newStaff(staff.length));
  }
  /** Neues Ziel: aus der Luecke auf den Gang, waagerecht zur Ziel-Luecke, senkrecht an den Platz neben dem Monitor (x = Stationsx - 9, Fuss F). */
  function planStaff(m, rp) {
    var r = rp.length ? rp[Math.floor(Math.random() * rp.length)] : null, k = 0;
    m.wi = 0;
    if (m.inGap) { m.wx[k] = m.x; m.wy[k] = GANG[m.row]; k++; }
    if (!r) { m.wx[k] = 20 + Math.random() * 200; m.wy[k] = GANG[m.row]; k++; m.wn = k; m.inGap = false; m.idle = true; return; }
    m.wx[k] = r.x - 9; m.wy[k] = GANG[m.inGap ? m.row : Math.max(0, Math.min(2, Math.round((m.y - GANG[0]) / 34)))]; k++;
    m.wx[k] = r.x - 9; m.wy[k] = r.y; k++;
    m.wn = k; m.row = r.row; m.idle = false;
  }
  function updateStaff(dt, rp) {
    for (var i = 0; i < staff.length; i++) {
      var m = staff[i];
      if (m.work) {
        m.t -= dt; m.ft += dt;
        if (m.ft > 0.18) { m.ft = 0; m.fr = 1 - m.fr; }
        if (m.t <= 0) { m.work = false; m.fr = 0; planStaff(m, rp); }
      } else if (m.wn === 0) planStaff(m, rp);
      else {
        var tx = m.wx[m.wi], ty = m.wy[m.wi], dx = tx - m.x, dy = ty - m.y, st = 16 * dt;
        if (Math.abs(dx) > 0.5) { m.dir = dx > 0 ? 1 : -1; m.x += m.dir * Math.min(Math.abs(dx), st); }
        else if (Math.abs(dy) > 0.5) m.y += (dy > 0 ? 1 : -1) * Math.min(Math.abs(dy), st);
        else {
          m.x = tx; m.y = ty; m.wi++;
          if (m.wi >= m.wn) { m.work = true; m.t = m.idle ? 1 + Math.random() * 2 : 3 + Math.random() * 3; m.fr = 0; m.ft = 0; if (!m.idle) { m.dir = 1; m.inGap = true; } }
        }
        m.ft += dt;
        if (m.ft > 0.2) { m.ft = 0; m.fr = 1 - m.fr; }
      }
      if (m.bub > 0) m.bub -= dt;
      else { m.nextB -= dt; if (m.nextB <= 0) { m.bub = 1.5; m.glyph = Math.floor(Math.random() * GLYPHS.length); m.nextB = 8 + Math.random() * 7; } }
      m.sy = m.y;
    }
  }
  function drawGlyph(px, py, k) { // 7x7 Blase mit 5x5-Glyphe ueber dem Kopf
    var gl = GLYPHS[k], r, c;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py - 9, 7, 7); ctx.fillRect(px + 3, py - 2, 1, 1);
    ctx.fillStyle = '#20284a';
    for (r = 0; r < 5; r++) for (c = 0; c < 5; c++) if (gl[r].charAt(c) === '#') ctx.fillRect(px + 1 + c, py - 8 + r, 1, 1);
  }
  function drawFig(spr, w, h, x, y, dir) {
    var px = Math.round(x), py = Math.round(y - h);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(px + 1, Math.round(y) - 1, w - 2, 2);
    if (dir < 0) { ctx.save(); ctx.translate(px + w, py); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); }
    else ctx.drawImage(spr, px, py);
  }
  function bySy(a, b) { return a.sy - b.sy; }

  /** Ueberhitzte Station: rote Glut ueber der Station, roter Bodenschein, Rauch, blinkendes Warnschild in der Luecke links. */
  function drawHot(r) {
    var pulse = 0.2 + 0.14 * Math.sin(T * 8), x = r.x, F = r.y, k;
    ctx.globalAlpha = pulse; ctx.fillStyle = '#ff281e'; ctx.fillRect(x - 1, F - 25, 54, 33);
    ctx.globalAlpha = 0.5 + 0.25 * Math.sin(T * 8); ctx.fillStyle = '#ff5a28'; ctx.fillRect(x - 4, F + 8, 60, 2); ctx.fillRect(x - 2, F + 10, 56, 1);
    ctx.globalAlpha = 1;
    var hasS = P.has('fx_smoke');
    for (k = 0; k < 3; k++) {
      var ph = (T * 0.8 + k / 3) % 1, sx = x + 24 + k * 8 + Math.round(Math.sin(T * 3 + k * 2) * 2), sy = F - 26 - Math.round(ph * 14);
      ctx.globalAlpha = 1 - ph;
      if (hasS) ctx.drawImage(P.sprite('fx_smoke', 1), sx, sy);
      else { ctx.fillStyle = '#9aa0b0'; ctx.fillRect(sx + 2, sy + 2, 4, 4); }
      ctx.globalAlpha = 1;
    }
    if (Math.floor(T * 3) % 2 === 0) {
      if (P.has('fx_warn')) ctx.drawImage(P.sprite('fx_warn', 1), x - 9, F - 22);
      else { ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 8, F - 21, 6, 6); ctx.fillStyle = '#ff5470'; ctx.fillRect(x - 6, F - 20, 2, 3); }
    }
  }

  /** v0.12: KI-Gesichter blinzeln (Sprite-Koordinaten im 16x16-Bildschirm: x, y, w, h, Farbe). */
  var BLINK = {
    mini: [4, 5, 2, 2, '#5fe08a', 9, 5, 2, 2, '#5fe08a', 4, 6, 2, 1, '#1a1626', 9, 6, 2, 1, '#1a1626'],
    agent: [2, 2, 1, 1, '#ff9f43', 4, 2, 1, 1, '#ff9f43', 11, 2, 1, 1, '#a26bff', 13, 2, 1, 1, '#a26bff', 6, 10, 1, 1, '#3ed8f0', 8, 10, 1, 1, '#3ed8f0'],
    agi: [4, 6, 8, 4, '#1b1040', 3, 8, 10, 1, '#f0e8ff'],
    code: [5, 12, 2, 1, '#0f1a14']
  };
  /** Eine Station (52x31): Monitor mit Icon, Pult mit Zaehler, Racks im Stil der Stufe (gecachte Bilder) + LEDs/Luefter/Halo; Plakette am Sockel. */
  function drawStation(r, a, id, E, hotId) {
    var x = r.x, F = r.y, top = F - 24, ai = KI.DATA.ais[r.idx], run = !!(a && a.running), stall = !!(KI.office && KI.office.stalled(r.id)), hot = hotId === r.id;
    var k, j, dy = 0, rx, ry, v;
    if (r.fEra !== id || r.fN !== r.n || r.fAi !== ai) bakeFrame(r, id, E, ai);
    if (r.rEra !== id || r.rCn !== r.cn || r.rCrown !== (r.n >= 100 ? 1 : 0)) bakeRacks(r, id, E);
    if (r.pEra !== id) bakePlaque(r, id, E);
    if (dropT[r.id] > 0) { dy = dropOff(dropT[r.id]); dropT[r.id] -= fdt; }
    ctx.drawImage(r.fr, x, top);
    ctx.drawImage(r.rk, x + 20, F - 23 + dy);
    ry = F - 20 + dy;
    var rate = run ? 5 : 1.2, thr = run ? 0.55 : 0.4;
    for (k = 0; k < r.cn; k++) {
      rx = x + 20 + k * 11;
      for (j = 0; j < 3; j++) {
        if (((T * rate + r.idx * 0.37 + (k * 3 + j) * 0.23) % 1) < thr) { ctx.fillStyle = LED[(j + r.idx + k) & 3]; ctx.fillRect(rx + 2, ry + 3 + j * 4, 2, 1); }
      }
      if (id === 'dyson') { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 3 + k); ctx.fillStyle = '#c090ff'; ctx.fillRect(rx + 4, ry + 14, 2, 3); ctx.globalAlpha = 1; }
    }
    if (run) { ctx.globalAlpha = 0.28; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 22, ry + 14 + (Math.floor(T * 10) % 4), 8, 1); ctx.globalAlpha = 1; } // Luefter-Streifen rotiert
    if (r.n >= 50) { ctx.fillStyle = r.hue; ctx.globalAlpha = KI.calm() ? 1 : 0.7 + 0.3 * Math.sin(T * 3 + r.idx); ctx.fillRect(x + 20, F - 1 + dy, 32, 1); ctx.globalAlpha = 1; } // v0.12: Neonleiste ab x50
    if (r.n >= 200) { // v0.12: Antenne mit Blinklicht ab x200
      ctx.fillStyle = '#8a94b8'; ctx.fillRect(x + 47, F - 26 + dy, 1, 3); ctx.fillRect(x + 46, F - 25 + dy, 3, 1);
      ctx.fillStyle = (Math.floor(T * 1.6 + r.idx * 0.3) & 1) ? '#ff5470' : '#5a1a28'; ctx.fillRect(x + 47, F - 27 + dy, 1, 1);
    }
    if (r.n >= 100) { // Kuehlkrone: zwei Luefter
      var fy = F - 23 + dy, fo = run ? (Math.floor(T * 8) & 1) : 0;
      for (k = 0; k < 2; k++) {
        var fx = x + 24 + k * 20;
        ctx.fillStyle = '#05071a'; ctx.fillRect(fx, fy, 3, 3); ctx.fillStyle = '#c8d4e6';
        if (fo) { ctx.fillRect(fx, fy, 1, 1); ctx.fillRect(fx + 2, fy, 1, 1); ctx.fillRect(fx + 1, fy + 1, 1, 1); ctx.fillRect(fx, fy + 2, 1, 1); ctx.fillRect(fx + 2, fy + 2, 1, 1); }
        else { ctx.fillRect(fx + 1, fy, 1, 3); ctx.fillRect(fx, fy + 1, 3, 1); }
      }
    }
    if (run) { // Monitor-Halo (1 px, pulsiert) + Scanline
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 6); ctx.fillStyle = E.acc;
      ctx.fillRect(x, top - 1, 20, 1); ctx.fillRect(x, top + 18, 20, 1); ctx.fillRect(x, top, 1, 18); ctx.fillRect(x + 19, top, 1, 18);
      ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, top + 1 + (Math.floor(T * 12) % 16), 16, 1); ctx.globalAlpha = 1;
    }
    var bl = BLINK[r.id];
    if (bl) {
      if (T >= r.blNext || r.blNext - T > 20) { r.blink = 0.13; r.blNext = T + 2.5 + Math.random() * 4; }
      if (r.blink > 0) { r.blink -= fdt; if (!stall) for (k = 0; k < bl.length; k += 5) { ctx.fillStyle = bl[k + 4]; ctx.fillRect(x + 2 + bl[k], top + 1 + bl[k + 1], bl[k + 2], bl[k + 3]); } }
    }
    if (r.n >= 1000) { // v0.12: zwei Holo-Pixel kreisen ueber dem Monitor ab x1000
      k = Math.floor(T * 5) % ELL; ctx.fillStyle = '#ffd23f';
      ctx.fillRect(x + 10 + Math.round(ECOS[k] * 9), top - 2 + Math.round(ESIN[k] * 2), 1, 1); ctx.fillRect(x + 10 - Math.round(ECOS[k] * 9), top - 2 - Math.round(ESIN[k] * 2), 1, 1);
    }
    if (flashT[r.id] > 0) { ctx.globalAlpha = Math.min(1, flashT[r.id] / 0.18) * 0.6; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, top + 1, 16, 16); ctx.globalAlpha = 1; flashT[r.id] -= fdt; }
    if (stall) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#05071a'; ctx.fillRect(x + 20, F - 23, 32, 23); ctx.fillRect(x + 1, top, 18, 18); ctx.globalAlpha = 1; }
    v = (stall || hot) ? 1 : ((goldT[r.id] > 0 && (Math.floor(T * 10) & 1)) ? 2 : 0);
    if (goldT[r.id] > 0) goldT[r.id] -= fdt;
    r.plV = v; // Plakette wird erst nach den Figuren gezeichnet (P.render), damit niemand die Namen verdeckt
  }

  /** Zyklusbalken (unterste Plakettenzeile), Autopilot-LED, goldener blinkender Plakettenrand + huepfender Pfeil, Hover-Rahmen. */
  var RANK_COL = ['#c8803a', '#c8803a', '#d0d8e8', '#d0d8e8', '#ffd23f', '#ffd23f', '#3dffe0'];
  function drawStationFx(r, a, auto, click, hotId) {
    var x = r.x, F = r.y, ct = KI.eco.cycleTime(r.id), f = 0, ax, ay;
    var fm = KI.state.fame && KI.state.fame[r.id], rk = fm ? fm.r : 0;
    if (rk > 0) { // v0.18: Rangstreifen unter dem Schild (1-2 Bronze, 3-4 Silber, 5-6 Gold, 7 Neon, 8 Skin-Akzent), Laenge waechst mit dem Rang
      // Chef v0.18: als Rang-Punkte (2x2 je Rang, dunkler Rahmen) oben rechts am Schild statt 1-px-Linie – sonst unsichtbar
      var pc = rk >= 8 ? dataCol()[0] : RANK_COL[rk - 1], px0 = x + 51 - 3 * rk;
      ctx.fillStyle = '#0b0d1a'; ctx.fillRect(px0 - 1, F - 11, 3 * rk + 1, 4);
      ctx.fillStyle = pc; for (var ri = 0; ri < rk; ri++) ctx.fillRect(px0 + 3 * ri, F - 10, 2, 2);
    }
    if (auto && ct < 0.1) f = 1; else if (a && a.running) f = Math.min(1, a.prog / ct);
    if (f > 0) { ctx.fillStyle = '#4cff6a'; ctx.fillRect(x + 1, F + 6, Math.max(1, Math.round(50 * f)), 1); }
    if (auto) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 4); ctx.fillStyle = '#4cff6a'; ctx.fillRect(x + 3, F - 10, 2, 2); ctx.globalAlpha = 1; }
    if (hotId === r.id) drawHot(r);
    if (click) {
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(T * 6); ctx.fillStyle = '#ffd23f';
      ctx.fillRect(x, F, 52, 1); ctx.fillRect(x, F + 6, 52, 1); ctx.fillRect(x, F, 1, 7); ctx.fillRect(x + 51, F, 1, 7);
      ctx.globalAlpha = 1;
      ay = F - 31 + Math.round(Math.abs(Math.sin(T * 5)) * 3); ax = x + 7; // Pfeil ▼ (7 breit) ueber dem Monitor
      ctx.fillStyle = '#2a1e00'; ctx.fillRect(ax - 1, ay - 1, 9, 2); ctx.fillRect(ax + 1, ay + 1, 5, 1); ctx.fillRect(ax + 2, ay + 2, 3, 1); ctx.fillRect(ax + 3, ay + 3, 1, 1);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(ax, ay, 7, 1); ctx.fillRect(ax + 1, ay + 1, 5, 1); ctx.fillRect(ax + 2, ay + 2, 3, 1); ctx.fillRect(ax + 3, ay + 3, 1, 1);
    }
    if (hoverId === r.id) { // Hover: Station 1 px weiss gerahmt
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, F - 25, 54, 1); ctx.fillRect(x - 1, F + 8, 54, 1); ctx.fillRect(x - 1, F - 25, 1, 34); ctx.fillRect(x + 52, F - 25, 1, 34);
    }
  }

  function camUpdate(dt) {
    if (camIdle > 0) camIdle -= dt;
    if (camDrag && camDrag.moved) return;
    var d = camTarget - camX;
    if (Math.abs(d) > 0.05) camX += d * Math.min(1, dt * 10); else camX = camTarget;
  }
  function edgeArrow(x, y, dir) { // Pixel-Pfeil 3x5 am Bildrand, blinkt
    ctx.globalAlpha = (Math.floor(T * 2) & 1) ? 1 : 0.55;
    ctx.fillStyle = '#05071a'; ctx.fillRect(x - 1, y - 1, 5, 7);
    ctx.fillStyle = '#ffd23f';
    if (dir < 0) { ctx.fillRect(x + 2, y, 1, 5); ctx.fillRect(x + 1, y + 1, 1, 3); ctx.fillRect(x, y + 2, 1, 1); }
    else { ctx.fillRect(x, y, 1, 5); ctx.fillRect(x + 1, y + 1, 1, 3); ctx.fillRect(x + 2, y + 2, 1, 1); }
    ctx.globalAlpha = 1;
  }

  var fdt = 0.016;
  P.render = function (dt) {
    if (!cv) return;
    fdt = dt; T += dt;
    rc = cv.getBoundingClientRect();
    var id = sceneId(), E = ERA[id] || ERA.garage, i, r, a, sl;
    if (id !== bgKey) { bg = buildBg(id); bgKey = id; }
    if (camOn) { camUpdate(dt); OXs = Math.round(camX); }
    var eox = camOn ? 0 : OXs, eiw = camOn ? W + 8 : IW;
    if (!env || id !== envKey || env.iw !== eiw || env.img.height !== IH || env.ox !== eox || env.oy !== OYs) { env = buildEnv(id, eiw, IH, eox, OYs); env.ox = eox; env.oy = OYs; envKey = id; }
    var calm = KI.calm(), sx = 0, sy = 0, co = camOn ? OXs : 0;
    if (shakeT > 0) { shakeT -= dt; if (!calm) { var q = Math.floor(T * 60); sx = (q % 3) - 1; sy = ((q >> 1) % 3) - 1; } } // Wackeln +-1 interner Pixel, nur beim Zeichnen
    if (camOn) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
    ctx.setTransform(scale, 0, 0, scale, (co + sx) * scale, sy * scale);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(env.img, 0, 0);
    var wiping = false, wcols = 0;
    if (wipeT > 0) { // Umbau-Wipe: altes Bild bleibt rechts stehen, neues wird in 8-px-Spalten von links aufgedeckt
      wipeT -= dt;
      if (wipeT > 0 && !camOn && oldEnv && oldBg && oldEnv.iw === env.iw && oldEnv.img.height === env.img.height) { wiping = true; wcols = Math.floor((1 - wipeT / WIPE_DUR) * IW / 8) * 8; }
      else { wipeT = 0; oldEnv = null; oldBg = null; }
    }
    if (wiping && wcols < IW) ctx.drawImage(oldEnv.img, wcols, 0, IW - wcols, IH, wcols, 0, IW - wcols, IH);
    else drawEnvAnim(env);
    if (env.day) { // Tag/Nacht nur ueber der Umgebung (Raum bleibt hell)
      dayNight();
      if (dnStr) { ctx.fillStyle = dnStr; ctx.fillRect(0, 0, env.img.width, IH); }
      if (dnNight > 0.5 && env.lights.length) { ctx.fillStyle = '#ffd23f'; for (i = 0; i < env.lights.length; i += 2) ctx.fillRect(env.lights[i], env.lights[i + 1], 2, 2); }
    }
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, (OXs + sx) * scale, sy * scale + OYs * scale); // Raum 256x144 an (OX,OY), Clip auf den Raum
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bg, 0, 0);
    if (wiping && wcols < IW + OXs) { var xr = Math.max(0, wcols - OXs); if (xr < W) ctx.drawImage(oldBg, xr, 0, W - xr, H, xr, 0, W - xr, H); }
    drawShelf();
    drawCtxPanel(calm, dt);
    if (KI.office) KI.office.frame(dt);

    var s = KI.state, rp = rackPositions(), ais = KI.DATA.ais, A = KI.eco;
    var hotId = KI.office ? KI.office.overheated() : null, dec = KI.office ? KI.office.decoDraw() : [], vs = KI.office ? KI.office.visitor() : null;
    if (vs && vs.x < 26) { ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffe9a0'; ctx.fillRect(4, 13, 8, 12); ctx.fillRect(4, 27, 8, 9); ctx.globalAlpha = 1; } // Seitentuer steht offen
    drawEmptySlots(id, E, A, ais, calm, dt); // v0.12: Baustellen / Bauplan-Hologramme
    lightPass(id, rp, hotId, calm, s);      // v0.12: Licht (Lampen, Stationsschein, Vitrine)
    drawPackets(dt);

    // Figuren, Mitarbeiter, Deko UND Stationen nach Fusslinie (y) sortiert; der Besucher kommt immer zuletzt
    syncStaff();
    updateStaff(dt, rp);
    order.length = 0;
    for (i = 0; i < rp.length; i++) order.push(rp[i]);
    for (i = 0; i < walkers.length; i++) {
      var w = walkers[i];
      if (w.pause > 0) { w.pause -= dt; }
      else {
        w.x += w.dir * w.speed * dt;
        w.ft += dt;
        if (w.ft > 0.22) { w.ft = 0; w.fr = 1 - w.fr; }
        if (w.x < 4) { w.x = 4; w.dir = 1; }
        if (w.x > W - 24) { w.x = W - 24; w.dir = -1; }
        if (Math.random() < dt * 0.15) { w.pause = 0.8 + Math.random() * 2; w.fr = 0; }
        if (Math.random() < dt * 0.1) w.dir = -w.dir;
      }
      w.sy = w.y; order.push(w);
    }
    for (i = 0; i < staff.length; i++) order.push(staff[i]);
    updateBot(dt); order.push(bot);
    for (i = 0; i < dec.length; i++) { dec[i].sy = dec[i].y + P.size(dec[i].sprite).h; order.push(dec[i]); }
    order.sort(bySy);
    for (i = 0; i < order.length; i++) {
      var wk = order[i];
      if (wk.isStation) { drawStation(wk, s.ais[wk.id], id, E, hotId); continue; }
      if (wk.isBot) { drawBot(id, E, calm); continue; }
      if (wk.sprite) { ctx.drawImage(P.sprite(wk.sprite, 1), wk.x, wk.y); continue; } // Deko
      if (wk.isStaff) {
        drawFig(P.staff(wk.i, wk.work && !wk.idle ? 2 + wk.fr : wk.fr), 8, 14, wk.x, wk.y, wk.dir);
        if (wk.bub > 0) drawGlyph(Math.round(wk.x), Math.round(wk.y - 14), wk.glyph);
        continue;
      }
      var wsz = P.size(wk.name);
      drawFig(P.sprite(walkSprite(wk), 1), wsz.w, wsz.h, wk.x, wk.y, wk.dir);
    }
    if (vs) { visFig.name = vs.sprite; visFig.fr = vs.fr; var vsz = P.size(vs.sprite); drawFig(P.sprite(walkSprite(visFig), 1), vsz.w, vsz.h, vs.x, vs.y, vs.dir); }

    if (!calm) drawMotes(id, dt);
    // Balken, Autopilot-LED, Klick-Hinweise, Ueberhitzung (immer ueber den Figuren)
    var first = null;
    for (i = 0; i < rp.length; i++) {
      r = rp[i]; a = s.ais[r.id];
      var click = !!(KI.office && KI.office.clickable(r.id));
      if (click && !first) first = r;
      if (r.pl) ctx.drawImage(r.pl[r.plV || 0], r.x, r.y);
      drawStationFx(r, a, A.isAuto(r.id), click, hotId);
    }
    klickBubble(first && s.cycles < 20 && !(document.hidden) ? first : null);
    postFx(rp, calm, dt); // v0.12: Strahlen, Wellen, Blitz, Flackern

    // Meilenstein-Ringe (goldene Quadrat-Linie waechst 0 -> 26 px, 0,5 s)
    for (i = 0; i < rings.length; i++) {
      var rg = rings[i];
      if (!rg.on) continue;
      rg.t += dt;
      var u = rg.t / 0.5;
      if (u >= 1) { rg.on = false; continue; }
      var hh = Math.round(26 * u) + 1, rx0 = Math.round(rg.x) - hh, ry0 = Math.round(rg.y) - hh, rw = hh * 2 + 1;
      ctx.globalAlpha = 1 - u * 0.6; ctx.fillStyle = '#ffd23f';
      ctx.fillRect(rx0, ry0, rw, 1); ctx.fillRect(rx0, ry0 + rw - 1, rw, 1); ctx.fillRect(rx0, ry0, 1, rw); ctx.fillRect(rx0 + rw - 1, ry0, 1, rw);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.setTransform(scale, 0, 0, scale, 0, 0); // Muenzen, Partikel, Pfeile ohne Wackeln, ueber dem ganzen Canvas
    drawCoins(dt);
    drawParticles(dt);
    if (camOn) {
      if (camX < -0.5) edgeArrow(2, OYs + 92, -1);
      if (camX > camMin + 0.5) edgeArrow(Math.floor(camFW) - 5, OYs + 92, 1);
    }
    updateHover(dt);
    updateFocus(dt);
  };
})();
