/* Drachenhort AG - state.js: Zustand, Speichern/Laden */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};
  var KEY = 'drachenhort_save_v1';
  var VERSION = 1;

  /* ---- Daten absichern (robust gegen fehlende Felder) ---- */
  var D = DH.DATA = DH.DATA || {};
  ['epochs', 'generators', 'upgrades', 'achievements', 'bonusEffects', 'offlineHeadlines'].forEach(function (k) {
    if (!Array.isArray(D[k])) D[k] = [];
  });
  if (!D.news || typeof D.news !== 'object') D.news = {};
  if (!D.epochs.length) D.epochs = [{ id: 0, name: 'Die Höhle', minRunEarned: 0, theme: 'cave' }];
  D.epochs.sort(function (a, b) { return (a.minRunEarned || 0) - (b.minRunEarned || 0); });

  function num(v, def, min) {
    v = Number(v);
    if (!isFinite(v)) return def;
    if (min != null && v < min) return min;
    return v;
  }
  function boolMap(src) {
    var out = {};
    if (src && typeof src === 'object') {
      for (var k in src) { if (Object.prototype.hasOwnProperty.call(src, k) && src[k]) out[k] = true; }
    }
    return out;
  }

  function defaultState() {
    var now = Date.now();
    return {
      version: VERSION,
      gold: 0, runEarned: 0, totalEarned: 0,
      clicks: 0, clickGold: 0, bonusClicked: 0,
      gens: {}, upgrades: {}, achievements: {},
      sagenruhm: 0, prestigeCount: 0,
      playTime: 0, created: now, runStart: now, lastSave: now,
      settings: { mute: false, buyAmt: 1 }
    };
  }

  /** Beliebiges (altes/kaputtes) Objekt -> gueltiger Zustand mit Defaults. */
  function normalize(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== 'object') return s;
    s.gold = num(raw.gold, 0, 0);
    s.runEarned = num(raw.runEarned, s.gold, 0);
    s.totalEarned = Math.max(num(raw.totalEarned, s.runEarned, 0), s.runEarned);
    s.clicks = Math.floor(num(raw.clicks, 0, 0));
    s.clickGold = num(raw.clickGold, 0, 0);
    s.bonusClicked = Math.floor(num(raw.bonusClicked, 0, 0));
    s.sagenruhm = Math.floor(num(raw.sagenruhm, 0, 0));
    s.prestigeCount = Math.floor(num(raw.prestigeCount, 0, 0));
    s.playTime = num(raw.playTime, 0, 0);
    s.created = num(raw.created, s.created, 0);
    s.runStart = num(raw.runStart, s.runStart, 0);
    s.lastSave = num(raw.lastSave, s.lastSave, 0);
    s.upgrades = boolMap(raw.upgrades);
    s.achievements = boolMap(raw.achievements);
    D.generators.forEach(function (g) {
      s.gens[g.id] = Math.floor(num(raw.gens && raw.gens[g.id], 0, 0));
    });
    var st = raw.settings || {};
    s.settings.mute = !!st.mute;
    var ba = st.buyAmt;
    s.settings.buyAmt = (ba === 'max' || ba === 10 || ba === 100) ? ba : 1;
    return s;
  }

  var S = { VERSION: VERSION, KEY: KEY, defaultState: defaultState, normalize: normalize };
  DH.S = S;
  DH.state = defaultState();
  D.generators.forEach(function (g) { DH.state.gens[g.id] = 0; });

  /** Laedt Spielstand. Rueckgabe: true, wenn ein Spielstand existierte. */
  S.load = function () {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) {
      DH.state = normalize(null);
      return false;
    }
    try {
      DH.state = normalize(JSON.parse(raw));
      return true;
    } catch (e) {
      if (window.console) console.warn('[DH] Spielstand defekt, starte neu.', e);
      DH.state = normalize(null);
      return false;
    }
  };

  S.save = function () {
    var st = DH.state;
    st.version = VERSION;
    st.lastSave = Date.now();
    try {
      window.localStorage.setItem(KEY, JSON.stringify(st));
      return true;
    } catch (e) { return false; }
  };

  S.exportText = function () {
    S.save();
    var json = JSON.stringify(DH.state);
    try { return btoa(unescape(encodeURIComponent(json))); } catch (e) { return ''; }
  };

  /** Import aus Base64-Text (oder rohem JSON). true bei Erfolg. */
  S.importText = function (text) {
    text = String(text || '').replace(/\s+/g, '');
    if (!text) return false;
    var obj = null;
    try { obj = JSON.parse(decodeURIComponent(escape(atob(text)))); } catch (e) { obj = null; }
    if (!obj) { try { obj = JSON.parse(text); } catch (e2) { obj = null; } }
    if (!obj || typeof obj !== 'object' || (obj.gens == null && obj.gold == null)) return false;
    DH.state = normalize(obj);
    DH.state.lastSave = Date.now();
    S.save();
    DH.emit('statereplaced');
    return true;
  };

  S.reset = function () {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* egal */ }
    var keep = DH.state && DH.state.settings ? DH.state.settings : null;
    DH.state = defaultState();
    D.generators.forEach(function (g) { DH.state.gens[g.id] = 0; });
    if (keep) DH.state.settings = keep;
    S.save();
    DH.emit('statereplaced');
  };
})();
