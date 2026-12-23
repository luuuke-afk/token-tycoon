/* Token Tycoon - audio.js: Chiptune per WebAudio (Rechteck-Wellen) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var A = KI.audio = {};
  var ctx = null, master = null, musicBus = null, armed = false, coinTimes = [], noiseBuf = null, comboN = 0, comboT = -9, beepT = 1;
  function semi(n) { return Math.pow(2, n / 12); }

  function muted() { return !!(KI.state && KI.state.settings && KI.state.settings.mute); }

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();           // Musik ca. 1/3 der Effekte: Bus 0,5 und leise Einzelstimmen
      musicBus.gain.value = 0.5;
      musicBus.connect(master);
    } catch (e) { ctx = null; }
    return ctx;
  }

  A.init = function () {
    if (armed) return;
    armed = true;
    var unlock = function () {
      ensure();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* egal */ } }
      A.musicSync();
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
  };

  function ready() { return ctx && ctx.state === 'running' && !muted(); }

  function note(freq, t0, dur, vol, slideTo, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  /** Kassen-Pling, max. 8/s. */
  A.coin = function () {
    if (!ready()) return;
    var now = performance.now();
    while (coinTimes.length && now - coinTimes[0] > 1000) coinTimes.shift();
    if (coinTimes.length >= 8) return;
    coinTimes.push(now);
    var t = ctx.currentTime;
    note(988, t, 0.06, 0.07);
    note(1319, t + 0.06, 0.16, 0.07);
  };
  /** Rack-Klick; mehrere Klicks innerhalb 0,6 s steigen je +1 Halbton (max. +7). */
  A.click = function () {
    if (!ready()) return;
    var now = performance.now();
    comboN = now - comboT < 600 ? Math.min(7, comboN + 1) : 0;
    comboT = now;
    var k = semi(comboN);
    note(440 * k, ctx.currentTime, 0.05, 0.06, 660 * k);
  };
  /** Kaufton nach Menge: x1 / x10 / x100 / Max = +0 / +3 / +5 / +7 Halbtoene. */
  A.buy = function (amt) {
    if (!ready()) return;
    var t = ctx.currentTime, k = semi(amt === 10 ? 3 : (amt === 100 ? 5 : (amt === 'max' ? 7 : 0)));
    note(330 * k, t, 0.06, 0.08); note(494 * k, t + 0.06, 0.06, 0.08); note(659 * k, t + 0.12, 0.12, 0.08);
  };
  /** Meilenstein: 4-Ton-Arpeggio + Oktave, ca. 0,5 s. */
  A.milestone = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    [523, 659, 784, 1047].forEach(function (f, i) { note(f, t + i * 0.08, 0.09, 0.08); });
    note(2093, t + 0.32, 0.2, 0.06);
  };
  /** Stufenaufstieg: C-E-G-C' (Rechteck) + Dreieck-Bass, ca. 1,2 s. */
  A.fanfare = function () {
    A.duck();
    if (!ready()) return;
    var t = ctx.currentTime;
    note(262, t, 0.14, 0.08); note(330, t + 0.15, 0.14, 0.08); note(392, t + 0.3, 0.14, 0.08); note(523, t + 0.45, 0.7, 0.09);
    note(131, t, 1.2, 0.09, null, 'triangle');
  };
  /** Rauschen durch Bandpass 400 -> 2000 Hz, 0,4 s (Umbau-Wipe). Puffer einmalig angelegt. */
  A.whoosh = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2000, t + 0.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t + 0.42);
  };
  /** Pro Frame: leiser Doppel-Piep alle 1,5 s, solange ein Rack ueberhitzt ist. */
  A.frame = function (dt) {
    var oh = KI.office && KI.office.overheated && KI.office.overheated();
    if (!oh) { beepT = 1.0; return; }
    beepT += dt;
    if (beepT < 1.5) return;
    beepT = 0;
    if (!ready()) return;
    var t = ctx.currentTime;
    note(1200, t, 0.05, 0.04); note(1200, t + 0.12, 0.05, 0.04);
  };
  A.upgrade = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    note(523, t, 0.07, 0.08); note(784, t + 0.07, 0.14, 0.08);
  };
  A.achieve = function () {
    if (!ready()) return;
    var t = ctx.currentTime, n = [523, 659, 784, 1047, 784, 1047, 1319];
    n.forEach(function (f, i) { note(f, t + i * 0.09, 0.12, 0.08); });
  };
  A.ceo = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    note(262, t, 0.1, 0.08); note(330, t + 0.1, 0.1, 0.08); note(392, t + 0.2, 0.1, 0.08); note(523, t + 0.3, 0.3, 0.09);
  };
  A.level = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    for (var i = 0; i < 6; i++) note(262 * Math.pow(1.26, i), t + i * 0.07, 0.1, 0.07);
  };
  A.prestige = function () {
    A.duck();
    if (!ready()) return;
    var t = ctx.currentTime;
    note(880, t, 0.6, 0.08, 110); note(440, t + 0.1, 0.8, 0.06, 55, 'triangle');
  };
  /** Term-Sheets-Modal "SOLD!": Arpeggio abwaerts + Bass, ca. 0,8 s. */
  A.sold = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    [1047, 880, 698, 523, 392].forEach(function (f, i) { note(f, t + i * 0.1, 0.16, 0.07); });
    note(131, t, 0.8, 0.09, 65, 'triangle');
  };
  A.error = function () {
    if (!ready()) return;
    note(160, ctx.currentTime, 0.12, 0.07, 100);
  };
  A.event = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    note(784, t, 0.08, 0.06); note(1047, t + 0.1, 0.12, 0.06);
  };

  /** Vorstandssitzung: Gong (Rechteck 784 -> 523 Hz + Dreieck 196 Hz), ca. 0,5 s. */
  A.board = function () {
    A.duck();
    if (!ready()) return;
    var t = ctx.currentTime;
    note(784, t, 0.5, 0.06, 523); note(196, t, 0.5, 0.06, null, 'triangle');
  };

  /* ---------- Chiptune-Musik (v0.9) ----------
   * Scheduler per setInterval(100 ms): plant Noten mit Start < currentTime + 0,3 s im 16tel-Raster. Je Note ein Oszillator + Gain
   * (stop() gesetzt, ca. 25 Knoten/s). Pulse-25-%-Welle und Rauschpuffer werden einmal angelegt. Stoppt bei Musik AUS und hidden Tab. */
  var MUS = { on: false, timer: 0, next: 0, step: 0, g: 0, want: 0, sd: 0.15, pulse: null, hatHP: null, resumeArmed: false, hidden: false };
  var GROUPS = [
    { bpm: 100, key: 60, scale: [0, 2, 4, 7, 9], ch: [[0, 0, 4, 7], [9, 0, 3, 7], [5, 0, 4, 7], [7, 0, 4, 7]], arp: false, wave: 'square', mg: 2, hat: 2, seed: 11 },
    { bpm: 112, key: 55, scale: [0, 2, 4, 5, 7, 9, 10], ch: [[0, 0, 4, 7], [10, 0, 4, 7], [5, 0, 4, 7], [0, 0, 4, 7]], arp: true, wave: 'square', mg: 2, hat: 2, seed: 23 },
    { bpm: 124, key: 57, scale: [0, 2, 3, 5, 7, 8, 10], ch: [[0, 0, 3, 7], [8, 0, 4, 7], [3, 0, 4, 7], [10, 0, 4, 7]], arp: true, wave: 'square', mg: 2, hat: 2, seed: 37 },
    { bpm: 84, key: 62, scale: [0, 2, 3, 5, 7, 9, 10], ch: [[0, 0, 3, 7], [5, 0, 4, 7], [0, 0, 3, 7], [10, 0, 4, 7]], arp: true, wave: 'triangle', mg: 2, hat: 4, seed: 41 },
    { bpm: 72, key: 64, scale: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 0, 4, 7], [2, 0, 4, 7], [0, 0, 4, 7], [11, 0, 3, 6]], arp: false, wave: 'square', mg: 8, hat: 4, seed: 53, slow: true }
  ];
  function groupFor(lv) { return lv <= 1 ? 0 : (lv <= 3 ? 1 : (lv === 4 ? 2 : (lv <= 6 ? 3 : 4))); }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** Melodie einer Gruppe: 8 Takte x 16 Schritte, MIDI-Note oder 0 (Pause). Aufbau A A' B A; fester Seed; starke Zaehlzeiten = Akkordton; 30 % Pausen. */
  function genMel(g) {
    var mel = new Array(128), n = g.scale.length, lo = 0, hi = n * 2 - 1;
    function pitch(d) { return g.key + 12 + g.scale[((d % n) + n) % n] + 12 * Math.floor(d / n); }
    function chordTone(d, chord) { // naechster Skalenschritt, dessen Tonhoehe ein Akkordton ist
      for (var k = 0; k <= n; k++) for (var sg = -1; sg <= 1; sg += 2) {
        var dd = d + sg * k; if (dd < lo || dd > hi) continue;
        var pc = ((pitch(dd) - g.key - chord[0]) % 12 + 12) % 12;
        if (pc === chord[1] || pc === chord[2] || pc === chord[3]) return dd;
      }
      return d;
    }
    var SEC = [0, 0, 1, 0];
    for (var bar = 0; bar < 8; bar++) {
      var sec = SEC[bar >> 1], r = rng(g.seed * 1000 + sec * 100 + (bar & 1) * 7), d = Math.floor(n * 0.7), chord = g.ch[bar & 3];
      for (var s = 0; s < 16; s++) {
        var idx = bar * 16 + s; mel[idx] = 0;
        if (s % g.mg !== 0) continue;
        var strong = s === 0 || s === 8;
        d = Math.max(lo, Math.min(hi, d + Math.floor(r() * 5) - 2));
        var rest = r() < 0.3;
        if (strong) d = chordTone(d, chord);
        if (rest && !strong) continue;
        mel[idx] = pitch(d);
      }
    }
    // A' (Takte 2-3): A mit zwei geaenderten Toenen
    var ch = 0;
    for (var q = 40; q < 64 && ch < 2; q++) { if (mel[q] && (q & 15) !== 0 && (q & 15) !== 8) { mel[q] += (ch ? -2 : 2); ch++; } }
    return mel;
  }
  function pulseWave() {
    if (MUS.pulse) return MUS.pulse;
    var N = 32, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
    for (var k = 1; k <= N; k++) re[k] = 2 * Math.sin(k * Math.PI * 0.25) / (k * Math.PI);
    try { MUS.pulse = ctx.createPeriodicWave(re, im); } catch (e) { MUS.pulse = null; }
    return MUS.pulse;
  }
  function noiseBuffer() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }
  /** Eine Musiknote auf den musicBus. wave: 'square' | 'triangle' | 'sine' | 'pulse'. */
  function mnote(freq, t0, dur, vol, wave, slideTo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    if (wave === 'pulse') { var pw = pulseWave(); if (pw) o.setPeriodicWave(pw); else o.type = 'square'; } else o.type = wave;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(musicBus);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function hat(t0, vol) {
    if (!MUS.hatHP) { MUS.hatHP = ctx.createBiquadFilter(); MUS.hatHP.type = 'highpass'; MUS.hatHP.frequency.value = 6000; MUS.hatHP.connect(musicBus); }
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = noiseBuffer();
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
    src.connect(g); g.connect(MUS.hatHP);
    src.start(t0); src.stop(t0 + 0.05);
  }
  function playStep(step, t) {
    var g = GROUPS[MUS.g], bar = step >> 4, s = step & 15, c = g.ch[bar & 3], sd = MUS.sd, mel = g.mel;
    var root = g.key - 24 + c[0];
    // Bass (Dreieck): Achtel Grundton / Quinte (slow: nur auf 1 und 3)
    if (g.slow ? s % 8 === 0 : s % 2 === 0) mnote(mtof(root + ((g.slow ? s === 8 : s % 4 === 2) ? c[3] : 0)), t, sd * (g.slow ? 7.5 : 1.9), 0.06, 'triangle');
    // Arpeggio (Puls 25 %): 16tel Akkordtoene
    if (g.arp) mnote(mtof(g.key + 12 + c[0] + c[1 + [0, 1, 2, 1][s & 3]]), t, sd * 0.9, 0.025, 'pulse');
    // Melodie
    var m = mel[step];
    if (m) mnote(mtof(m), t, sd * g.mg * 0.9, 0.045, g.wave);
    // Hi-Hat (Achtel, in manchen Gruppen Viertel)
    if (s % g.hat === 0) hat(t, 0.012);
    // Kick (Sinus 120 -> 40 Hz) auf 1 und 3
    if (s === 0 || s === 8) mnote(120, t, 0.08, 0.05, 'sine', 40);
  }
  function sched() {
    if (!MUS.on || MUS.hidden) return;
    if (!ctx || ctx.state !== 'running') { armResume(); return; }
    var now = ctx.currentTime;
    if (MUS.next < now - 0.05) MUS.next = now + 0.05;      // Rueckstand (z. B. nach Pause): neu aufsetzen
    var guard = 0;
    while (MUS.next < now + 0.3 && guard++ < 16) {
      if (MUS.step === 0) { MUS.g = MUS.want; var gg = GROUPS[MUS.g]; if (!gg.mel) gg.mel = genMel(gg); MUS.sd = 60 / gg.bpm / 4; }
      playStep(MUS.step, MUS.next);
      MUS.next += MUS.sd; MUS.step = (MUS.step + 1) % 128;
    }
  }
  function armResume() {
    if (MUS.resumeArmed || !ctx) return;
    MUS.resumeArmed = true;
    var f = function () { MUS.resumeArmed = false; window.removeEventListener('pointerdown', f, true); try { ctx.resume(); } catch (e) { /* egal */ } };
    window.addEventListener('pointerdown', f, true);
  }
  function busTo(v, tc) {
    if (!musicBus || !ctx) return;
    var t = ctx.currentTime, p = musicBus.gain;
    try { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tc || 0.05); } catch (e) { p.value = v; }
  }
  function startMusic() {
    if (!ctx || MUS.timer) return;
    MUS.g = MUS.want = groupFor(KI.state ? KI.state.level : 0);
    MUS.step = 0; MUS.next = ctx.currentTime + 0.1;
    busTo(0.5, 0.05);
    MUS.timer = window.setInterval(sched, 100);
  }
  function stopMusic() {
    if (MUS.timer) { window.clearInterval(MUS.timer); MUS.timer = 0; }
    busTo(0, 0.03);
  }
  /** Zustand mit settings.music und Tab-Sichtbarkeit abgleichen (nach Klick, Resume, Laden). */
  A.musicSync = function () {
    var on = !!(KI.state && KI.state.settings && KI.state.settings.music);
    MUS.on = on;
    if (on && ctx && !MUS.hidden) startMusic(); else stopMusic();
  };
  /** Schalter. Der Klick darauf ist die Nutzergeste: Kontext anlegen und fortsetzen. */
  A.setMusic = function (on) {
    if (KI.state && KI.state.settings) KI.state.settings.music = !!on;
    if (on) { ensure(); if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* egal */ } } }
    A.musicSync();
  };
  A.musicOn = function () { return !!(KI.state && KI.state.settings && KI.state.settings.music); };
  A.musicPlaying = function () { return !!MUS.timer; };
  /** Ducking: Musik 1,5 s auf 40 % (Fanfare, Singularitaet, Gong). */
  A.duck = function () {
    if (!MUS.timer || !ctx || !musicBus) return;
    var t = ctx.currentTime, p = musicBus.gain;
    try { p.cancelScheduledValues(t); p.setTargetAtTime(0.2, t, 0.04); p.setTargetAtTime(0.5, t + 1.5, 0.3); } catch (e) { /* egal */ }
  };
  A.musicLevel = function (lv) { MUS.want = groupFor(lv); }; // Wechsel beim naechsten Loop-Anfang
  document.addEventListener('visibilitychange', function () {
    MUS.hidden = !!document.hidden;
    if (!MUS.on) return;
    if (MUS.hidden) stopMusic(); else A.musicSync();
  });

  A.setMuted = function (m) { if (KI.state) KI.state.settings.mute = !!m; };
  A.isMuted = muted;

  KI.on('cycle', function () { A.coin(); });
  KI.on('buy', function () { A.buy(KI.state && KI.state.settings ? KI.state.settings.buyAmt : 1); });
  KI.on('milestone', function () { A.milestone(); });
  KI.on('auto', function () { A.upgrade(); });
  KI.on('upgrade', function () { A.upgrade(); });
  KI.on('trade', function () { A.coin(); });
  KI.on('achievement', function () { A.achieve(); });
  KI.on('ceohired', function () { A.ceo(); });
  KI.on('levelup', function (d) { if (!(d && (d.repeat || d.back))) A.fanfare(); }); // Rebuild Sprint: Wiederholungen ohne Fanfare
  KI.on('prestige', function () { A.prestige(); });
  KI.on('event', function () { A.event(); });
  KI.on('levelup', function (d) { A.musicLevel(d && d.level != null ? d.level : (KI.state ? KI.state.level : 0)); });
  KI.on('statereplaced', function () { A.musicLevel(KI.state ? KI.state.level : 0); });
})();
