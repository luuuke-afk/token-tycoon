/* Drachenhort AG - audio.js: synthetische WebAudio-Sounds */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};
  var A = DH.audio = {};
  var ctx = null, master = null, lastCoin = 0, armed = false;

  function muted() { return !!(DH.state && DH.state.settings && DH.state.settings.mute); }

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  /** Audio erst nach erster Nutzerinteraktion starten. */
  A.init = function () {
    if (armed) return;
    armed = true;
    var unlock = function () {
      ensure();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* egal */ } }
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
  };

  function ready() { return ctx && ctx.state === 'running' && !muted(); }

  function tone(freq, t0, dur, type, vol, slideTo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  A.coin = function () {
    if (!ready()) return;
    var now = performance.now();
    if (now - lastCoin < 45) return;
    lastCoin = now;
    var t = ctx.currentTime, p = 0.9 + Math.random() * 0.3;
    tone(1320 * p, t, 0.18, 'triangle', 0.16);
    tone(1980 * p, t + 0.03, 0.22, 'sine', 0.12);
  };

  A.buy = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    tone(220, t, 0.07, 'square', 0.07, 110);          // Kassenschublade
    tone(1568, t + 0.06, 0.35, 'triangle', 0.16);     // Kaching
    tone(2093, t + 0.12, 0.45, 'sine', 0.13);
  };

  A.upgrade = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    tone(660, t, 0.12, 'triangle', 0.14);
    tone(990, t + 0.08, 0.2, 'triangle', 0.14);
  };

  A.achieve = function () {
    if (!ready()) return;
    var t = ctx.currentTime, notes = [523, 659, 784, 1047, 1319];
    notes.forEach(function (f, i) { tone(f, t + i * 0.09, 0.4, 'triangle', 0.15); });
    tone(1047, t + 0.5, 0.8, 'sine', 0.12);
  };

  A.bonusSpawn = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    tone(1760, t, 0.5, 'sine', 0.1);
    tone(2349, t + 0.12, 0.6, 'sine', 0.08);
  };

  A.bonus = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    for (var i = 0; i < 6; i++) tone(800 + i * 220, t + i * 0.05, 0.3, 'triangle', 0.11);
  };

  A.prestige = function () {
    if (!ready()) return;
    var t = ctx.currentTime;
    tone(110, t, 1.6, 'sine', 0.25, 55);
    tone(330, t + 0.2, 1.2, 'triangle', 0.1);
  };

  A.setMuted = function (m) {
    if (DH.state) DH.state.settings.mute = !!m;
  };
  A.isMuted = muted;

  DH.on('buy', function () { A.buy(); });
  DH.on('upgrade', function () { A.upgrade(); });
  DH.on('achievement', function () { A.achieve(); });
  DH.on('bonusspawn', function () { A.bonusSpawn(); });
  DH.on('bonus', function () { A.bonus(); });
  DH.on('prestige', function () { A.prestige(); });
})();
