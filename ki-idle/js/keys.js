/* Token Tycoon - keys.js: Tastenkuerzel (v0.16, Desktop). Nie bei Fokus in Eingabefeldern; im Tutorial-Schritt nur Esc. */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var K = KI.keys = {};
  var AMT = { q: 1, w: 10, e: 100, r: 'max' };
  // Hilfetext fuer Optionen: [Taste, Wirkung]
  K.help = [
    ['1-9, 0', 'Switch tab (unlocked tabs only)'],
    ['Space', 'Start a cycle on the first idle AI'],
    ['Q W E R', 'Amount ×1 / ×10 / ×100 / MAX'],
    ['M', 'Sound on / off'],
    ['H', 'Toggle Office / HQ'],
    ['Esc', 'Close dialog or card']
  ];

  function typing(t) {
    if (!t) return false;
    var tag = String(t.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!t.isContentEditable;
  }
  function modalOpen() { var r = document.getElementById('modal-root'); return !!(r && r.firstChild); }
  function closeModal() { var r = document.getElementById('modal-root'); if (r) r.innerHTML = ''; }

  /** Taste verarbeiten. Gibt true zurueck, wenn sie als Kuerzel galt (dann preventDefault). */
  K.onKey = function (e) {
    if (!e || e.ctrlKey || e.metaKey || e.altKey) return false;
    if (typing(e.target)) return false;
    var k = String(e.key || '');
    var ui = KI.ui, eco = KI.eco, s = KI.state;
    if (!ui || !eco || !s) return false;
    if (k === 'Escape' || k === 'Esc') {
      if (KI.deals && KI.deals.onEsc && KI.deals.onEsc()) return true; // SOLD-Modal: Esc = No deal
      if (modalOpen()) { closeModal(); return true; }
      if (KI.board && KI.board.minimize && KI.board.minimize()) return true;
      return false;
    }
    if (e.repeat || modalOpen()) return false;
    if (KI.tutorial && KI.tutorial.stepActive && KI.tutorial.stepActive()) return false;
    var lk = k.length === 1 ? k.toLowerCase() : k, i, ids;
    if (lk >= '0' && lk <= '9' && k.length === 1) {
      ids = ui.tabOrder();
      i = lk === '0' ? 9 : Number(lk) - 1;
      if (i < ids.length && ui.tabOpen(ids[i])) { ui.setTab(ids[i]); return true; }
      return false;
    }
    if (lk === ' ' || k === 'Spacebar') {
      var a = document.activeElement;
      if (a && a.blur && String(a.tagName).toUpperCase() === 'BUTTON') a.blur(); // sonst loest die Leertaste zusaetzlich den fokussierten Knopf aus
      var D = KI.DATA.ais;
      for (i = 0; i < D.length; i++) {
        if (eco.unlocked(D[i].id) && eco.startCycle(D[i].id)) { if (KI.audio && KI.audio.click) KI.audio.click(); break; }
      }
      return true;
    }
    if (AMT[lk] != null) { ui.setAmt(AMT[lk]); return true; }
    if (lk === 'm') { if (KI.audio) KI.audio.setMuted(!s.settings.mute); ui.update(); return true; }
    if (lk === 'h') { ui.setView(ui.view() === 'hq' ? 'office' : 'hq'); return true; }
    return false;
  };

  K.init = function () {
    document.addEventListener('keydown', function (e) { if (K.onKey(e)) e.preventDefault(); });
  };
})();
