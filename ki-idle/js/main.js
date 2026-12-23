/* Token Tycoon - main.js: Start + Game-Loop */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var lastTick = 0, lastFrame = 0, uiAcc = 0;

  function logicTick() {
    var now = Date.now();
    var dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt < 0) dt = 0;
    if (dt >= 180) { // Rechner schlief wirklich: Abwesenheit
      var info = KI.eco.applyOffline(dt);
      KI.eco.tick(0.1);
      if (info) { KI.ui.showOffline(info); KI.S.save(); }
      return;
    }
    while (dt > 0) { // Seite offen (auch im Hintergrund): voller Ertrag in Schritten
      var step = Math.min(dt, 5);
      KI.eco.tick(step);
      dt -= step;
    }
  }

  function frame(ts) {
    var dt = lastFrame ? (ts - lastFrame) / 1000 : 0.016;
    lastFrame = ts;
    if (dt > 0.25) dt = 0.25;
    KI.ui.frame(dt);
    KI.pixel.render(dt);
    uiAcc += dt;
    if (uiAcc >= 0.2) { uiAcc = 0; KI.ui.update(); }
    window.requestAnimationFrame(frame);
  }

  function start() {
    var loaded = KI.S.load();
    KI.eco.init();
    if (KI.skins) KI.skins.init();
    KI.market.init();
    if (KI.league) KI.league.compute();
    var away = (Date.now() - KI.state.lastSave) / 1000;
    var offline = loaded ? KI.eco.applyOffline(away) : null;

    KI.ui.init();
    if (KI.chron) KI.chron.init();
    if (KI.ctx) KI.ctx.init();
    if (KI.chat) KI.chat.init();
    KI.pixel.initScene(document.getElementById('scene'));
    if (KI.tutorial) KI.tutorial.init();
    if (KI.board) KI.board.init();
    if (KI.graph) KI.graph.init();
    KI.audio.init();
    if (KI.audio.musicSync) KI.audio.musicSync(); // Musik startet erst nach der ersten Nutzergeste (Autoplay-Sperre)
    if (KI.keys) KI.keys.init();
    if (KI.online) KI.online.init(); // v0.20: erkennt die API selbst; ohne API bleibt alles unsichtbar
    if (offline) KI.ui.showOffline(offline);
    else if (KI.S.loadStatus === 'corrupt' && KI.S.backups().length) { // v0.16: Hauptstand unlesbar -> neuestes Backup anbieten
      var bk = KI.S.backups()[0];
      KI.ui.modal('Save damaged', ['Your save could not be read. A backup from ' + new Date(bk.t).toLocaleString() + ' is available.'], [{ label: 'Keep new game' }, { label: 'Restore backup', cls: 'gold', fn: function () { KI.S.restoreBackup(0); } }]);
    }
    KI.eco.checkAchievements();
    KI.S.save();

    lastTick = Date.now();
    window.setInterval(logicTick, 100);
    window.setInterval(function () { KI.S.save(); }, 15000);
    window.setInterval(function () { KI.S.backup('auto'); }, 600000); // v0.16: Sicherung alle 10 min (max. 3, rotierend)
    window.addEventListener('beforeunload', function () { KI.S.save(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) KI.S.save(); });
    // ZENTRALE beginnt unter den schwebenden HUD-Karten: deren Unterkante als CSS-Variable (einmalig angelegt)
    var hc = document.getElementById('hud-cards');
    if (hc && window.ResizeObserver) new ResizeObserver(function () { document.documentElement.style.setProperty('--hud-h', Math.ceil(hc.getBoundingClientRect().bottom) + 'px'); if (KI.pixel && KI.pixel.resize) KI.pixel.resize(); }).observe(hc);
    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
