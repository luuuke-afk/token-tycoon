/* Drachenhort AG - main.js: Start + Game-Loop */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};
  var lastTick = 0, lastFrame = 0, uiAcc = 0;

  function logicTick() {
    var now = Date.now();
    var dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt < 0) dt = 0;
    if (dt >= 180) { // Rechner schlief wirklich: als Abwesenheit werten
      var info = DH.eco.applyOffline(dt);
      DH.eco.tick(0.1);
      if (info) { DH.ui.showOffline(info); DH.S.save(); }
      return;
    }
    // Seite ist offen (auch im Hintergrund): voller Ertrag, in Schritten
    while (dt > 0) {
      var step = Math.min(dt, 5);
      DH.eco.tick(step);
      dt -= step;
    }
  }

  function frame(ts) {
    var dt = lastFrame ? (ts - lastFrame) / 1000 : 0.016;
    lastFrame = ts;
    if (dt > 0.25) dt = 0.25;
    DH.ui.frame(dt);
    DH.fx.render(dt);
    uiAcc += dt;
    if (uiAcc >= 0.2) { uiAcc = 0; DH.ui.update(); }
    window.requestAnimationFrame(frame);
  }

  function start() {
    var loaded = DH.S.load();
    DH.eco.init();

    var away = (Date.now() - DH.state.lastSave) / 1000;
    var offline = loaded ? DH.eco.applyOffline(away) : null;

    DH.ui.init();
    DH.fx.init(document.getElementById('hort-canvas'), { onClick: DH.ui.onHortClick });
    DH.audio.init();
    if (offline) DH.ui.showOffline(offline);
    DH.eco.checkAchievements();
    DH.S.save();

    lastTick = Date.now();
    window.setInterval(logicTick, 100);
    window.setInterval(function () { DH.S.save(); }, 15000);
    window.addEventListener('beforeunload', function () { DH.S.save(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) DH.S.save(); });
    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
