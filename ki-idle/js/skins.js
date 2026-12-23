/* Token Tycoon - skins.js: Farbthemen (CSS-Variablen auf body.skin-<id>), Freischaltung, Auswahl im Opt.-Tab */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var K = KI.skins = {};
  var ui = null, applied = null;
  var FALLBACK = [
    { id: 'classic', name: 'Classic', desc: 'The default look.', unlock: null, colors: ['#1a1f4a', '#f5c542', '#4fc3f7'] },
    { id: 'matrix', name: 'Matrix Green', desc: 'Black and green.', unlock: { type: 'achievements', value: 10 }, colors: ['#050805', '#00ff41', '#008f11'] },
    { id: 'amber', name: 'Amber Terminal', desc: 'Warm orange.', unlock: { type: 'achievements', value: 20 }, colors: ['#1a0e00', '#ffb000', '#ff8c00'] },
    { id: 'handheld', name: 'Handheld Green', desc: 'Four shades of green.', unlock: { type: 'challenges', value: 1 }, colors: ['#9bbc0f', '#8bac0f', '#306230'] },
    { id: 'vapor', name: 'Vaporwave', desc: 'Pink and cyan.', unlock: { type: 'challenges', value: 3 }, colors: ['#ff71ce', '#01cdfe', '#b967ff'] }
  ];

  function st() { return KI.state; }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }

  K.list = function () {
    var l = KI.DATA && KI.DATA.skins;
    return Array.isArray(l) && l.length ? l : FALLBACK;
  };
  K.find = function (id) { var l = K.list(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  K.isUnlocked = function (sk) { return !sk.unlock || sk.id === 'classic' || KI.eco.check(sk.unlock); };
  K.unlockedCount = function () { var c = 0; K.list().forEach(function (x) { if (x.id !== 'classic' && K.isUnlocked(x)) c++; }); return c; };
  K.current = function () {
    var sk = K.find(st().skin);
    return sk && K.isUnlocked(sk) ? sk.id : 'classic';
  };

  /** Skin-Klasse am body setzen (genau eine body.skin-<id>). */
  K.apply = function () {
    var id = K.current(), b = document.body;
    if (!b || applied === id) return;
    var cls = b.className.split(/\s+/).filter(function (c) { return c && c.indexOf('skin-') !== 0; });
    cls.push('skin-' + id);
    b.className = cls.join(' ');
    applied = id;
  };
  K.select = function (id) {
    var sk = K.find(id);
    if (!sk || !K.isUnlocked(sk)) return false;
    st().skin = id;
    K.apply();
    return true;
  };

  K.init = function () { applied = null; K.apply(); };

  /* ---- UI (Abschnitt im Opt.-Tab) ---- */
  K.build = function (p) {
    ui = { tiles: {} };
    p.appendChild(h('div', 'section', 'SKINS'));
    ui.count = h('div', 'note', '');
    p.appendChild(ui.count);
    var g = h('div', 'skin-grid');
    K.list().forEach(function (sk) {
      var t = h('button', 'skin-tile'), sw = h('div', 'skin-sw');
      t.type = 'button';
      (sk.colors || []).forEach(function (c) { var d = h('span', 'skin-c'); d.style.background = c; sw.appendChild(d); });
      var nm = h('div', 'skin-name', sk.name), ds = h('div', 'skin-desc', sk.desc || ''), stt = h('div', 'skin-state', '');
      t.appendChild(sw); t.appendChild(nm); t.appendChild(ds); t.appendChild(stt);
      t.addEventListener('click', function () {
        if (!K.select(sk.id)) { if (KI.audio) KI.audio.error(); return; }
        if (KI.ui && KI.ui.update) KI.ui.update();
      });
      t.title = sk.name;
      g.appendChild(t); ui.tiles[sk.id] = { root: t, stt: stt, ds: ds };
    });
    p.appendChild(g);
  };

  K.update = function () {
    if (!ui) return;
    var cur = K.current();
    setT(ui.count, (K.unlockedCount() + 1) + ' / ' + K.list().length + ' unlocked');
    K.list().forEach(function (sk) {
      var o = ui.tiles[sk.id]; if (!o) return;
      var un = K.isUnlocked(sk);
      o.root.classList.toggle('locked', !un);
      o.root.classList.toggle('sel', un && cur === sk.id);
      setT(o.stt, !un ? 'Locked: ' + KI.eco.reqText(sk.unlock) : (cur === sk.id ? 'ACTIVE' : 'Select'));
    });
  };

  KI.on('statereplaced', function () { K.init(); });
})();
