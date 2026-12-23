/* Token Tycoon - office.js: Lebendige Firma (Ueberhitzung, Besucher) und Buero-Deko (Tab "Buero") */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var O = KI.office = {};
  var OH_TIME = 15, OH_STALL = 30, SW = 256, SH = 144, LANE_Y = 45; // v0.11: Raum 256x144, Besucher im hinteren Gang (Fuss 45); Werte kommen zusaetzlich aus KI.pixel.SW/SH/LANE_Y
  var VIS_FB = [
    { id: 'investor', name: 'Investor', sprite: 'visitor_investor', reward: { type: 'cash', seconds: 45 }, lines: ['I love disruption. Here, take money.', 'We’re so scalable right now!'] },
    { id: 'journalist', name: 'Journalist', sprite: 'visitor_journalist', reward: { type: 'buff_profit', mult: 2, seconds: 20 }, lines: ['Can I quote you on that?', 'Exclusive: your AI is AI!'] },
    { id: 'intern', name: 'Intern', sprite: 'visitor_intern', reward: { type: 'buff_speed', mult: 2, seconds: 15 }, lines: ['Coffee? I work for coffee!', 'I made everything faster.'] }
  ];
  var FIX_FB = ['Cooled! The rack purrs again.', 'Phew, saved just in time.'];
  var MISS_FB = ['The rack burned out and needs a break.', 'Ran too hot: forced timeout.'];

  var oh = null;                 // aktive Ueberhitzung {id, rem}
  var stall = {};                // KI-id -> verbleibende Stillstandzeit
  var vis = null;                // aktueller Besucher
  var bub = null;                // Sprechblase {el, rem}
  var ohT = 150 + Math.random() * 90, visT = 180 + Math.random() * 120;
  var ui = null;

  function D() { return KI.DATA || {}; }
  function st() { return KI.state; }
  function E() { return KI.eco; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function pick(a, fb) { return Array.isArray(a) && a.length ? a[Math.floor(Math.random() * a.length)] : (fb || ''); }
  function toast(t, k) { if (KI.ui && KI.ui.toast) KI.ui.toast(t, k); }
  function visitors() { var v = D().visitors; return Array.isArray(v) && v.length ? v : VIS_FB; }
  function decoList() { return Array.isArray(D().deco) ? D().deco : []; }

  /** Zwischen Aussetzer: Tab im Hintergrund oder Modal offen. */
  function paused() {
    var mr = document.getElementById('modal-root');
    return !!document.hidden || !!(mr && mr.firstChild);
  }
  /** Einkommen/s (auch ohne Autopilot ein sinnvoller Wert) fuer Sofort-Boni. */
  function incNow() {
    var inc = E().income(), ev = E().evMult();
    if (!(ev > 0)) ev = 1;
    if (!(inc > 0)) {
      var s = st();
      (D().ais || []).forEach(function (d) { var a = s.ais[d.id]; if (a && a.n > 0 && E().unlocked(d.id)) inc += E().profit(d.id) / E().cycleTime(d.id); });
    }
    return inc / ev; // laufende Buffs nicht doppelt einrechnen
  }

  O.stalled = function (id) { return stall[id] > 0; };
  O.overheated = function () { return oh ? oh.id : null; };
  O.clear = function () {
    oh = null; stall = {}; vis = null;
    if (bub && bub.el && bub.el.parentNode) bub.el.parentNode.removeChild(bub.el);
    bub = null;
  };
  O.visitor = function () { return vis; };

  /* ---------- Status-Chips (Ereignisleiste) ---------- */
  O.status = function () {
    var out = [];
    if (oh) out.push('OVERHEAT: ' + E().aiName(oh.id) + ' - click the rack in the scene! (' + Math.ceil(oh.rem) + ' s)');
    for (var id in stall) if (stall[id] > 0) out.push(E().aiName(id) + ' is stalled (' + Math.ceil(stall[id]) + ' s)');
    if (vis && !vis.clicked) out.push('Visitor in the office: ' + vis.def.name + ' - click them!');
    return out;
  };

  /* ---------- Treffer-Test (Raum-Koordinaten, Raum 256x144) ---------- */
  function dims() { var P = KI.pixel; if (P && P.SW) { SW = P.SW; SH = P.SH; LANE_Y = P.LANE_Y || LANE_Y; } }
  /** Klickflaeche einer Station (Slot-Raster 4x3, 52x31 plus 1 px Rand). */
  function rackRect(id) {
    var rp = KI.pixel && KI.pixel.rackPositions ? KI.pixel.rackPositions() : [];
    for (var i = 0; i < rp.length; i++) if (rp[i].id === id) return rackBox(rp[i]);
    return null;
  }
  function rackBox(p) { return { x: p.x - 1, y: p.y - 24, w: 54, h: 32 }; }
  /** Rack bereit fuer einen Klick (besessen, steht still, kein Autopilot, nicht ausgefallen)? */
  O.clickable = function (id) {
    var a = st().ais[id];
    return !!(a && a.n > 0 && !a.running && E().unlocked(id) && !E().isAuto(id) && !(stall[id] > 0) && !(oh && oh.id === id));
  };
  function visRect() {
    if (!vis) return null;
    var sz = KI.pixel.size(vis.sprite);
    return { x: vis.x - 4, y: vis.y - sz.h - 4, w: sz.w + 8, h: sz.h + 8 };
  }
  function inR(r, x, y) { return !!r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  /** { kind: 'visitor' | 'rack' | 'idle', id } oder null. Ueberhitzung hat Vorrang vor dem Zyklus-Klick. */
  function findHit(x, y) {
    if (paused()) return null;
    dims();
    if (!(x >= 0 && y >= 0 && x <= SW && y <= SH)) return null; // ausserhalb des Raums: kein Treffer
    if (vis && !vis.clicked && inR(visRect(), x, y)) return { kind: 'visitor' };
    if (oh && inR(rackRect(oh.id), x, y)) return { kind: 'rack', id: oh.id };
    var rp = KI.pixel && KI.pixel.rackPositions ? KI.pixel.rackPositions() : [];
    for (var i = rp.length - 1; i >= 0; i--) { // untere Reihe zuerst
      if (O.clickable(rp[i].id) && inR(rackBox(rp[i]), x, y)) return { kind: 'idle', id: rp[i].id };
    }
    if (KI.pixel && KI.pixel.shelfAt && KI.pixel.shelfAt(x, y)) return { kind: 'shelf' }; // Pokalregal (niedrigste Prioritaet)
    return null;
  }
  /** Art des aktuellen Fokus-Ziels: 'oh:id' | 'vis' | 'idle:id' | '' (fuer Kamera-Auto-Schwenk: nur oh/vis schwenken). */
  var idleKey = {};
  O.focusKey = function () {
    if (oh) return oh.key;
    if (vis && !vis.clicked) return 'vis';
    var rp = KI.pixel && KI.pixel.rackPositions ? KI.pixel.rackPositions() : [];
    for (var i = 0; i < rp.length; i++) if (O.clickable(rp[i].id)) return idleKey[rp[i].id] || (idleKey[rp[i].id] = 'idle:' + rp[i].id);
    return '';
  };
  /** Raum-Rechteck {x,y,w,h} des aktuellen Ziels (ueberhitzte Station > Besucher > erste klickbare Station) oder null. Fuer #scene-focus. */
  O.focusRect = function () {
    dims();
    if (oh) { var r0 = rackRect(oh.id); if (r0) return r0; }
    if (vis && !vis.clicked) { var vr = visRect(); if (vr) { var vx0 = Math.max(0, vr.x), vx1 = Math.min(SW, vr.x + vr.w); if (vx1 > vx0) return { x: vx0, y: vr.y, w: vx1 - vx0, h: vr.h }; } }
    var rp = KI.pixel && KI.pixel.rackPositions ? KI.pixel.rackPositions() : [];
    for (var i = 0; i < rp.length; i++) if (O.clickable(rp[i].id)) return rackBox(rp[i]);
    return null;
  };
  /** 'visitor' | 'rack' | 'idle' | 'shelf' | null */
  O.hit = function (x, y) { var h = findHit(x, y); return h ? h.kind : null; };
  /** Klick auf die Szene: true, wenn etwas Klickbares getroffen wurde. */
  O.click = function (x, y) {
    var k = findHit(x, y);
    if (!k) return false;
    if (k.kind === 'visitor') { rewardVisitor(); return true; }
    if (k.kind === 'rack') { coolDown(); return true; }
    if (k.kind === 'shelf') { if (KI.ui && KI.ui.setView) KI.ui.setView('hq'); return true; }
    if (E().startCycle(k.id) && KI.audio && KI.audio.click) KI.audio.click();
    return true;
  };

  /* ---------- Ueberhitzung ---------- */
  function startOverheat() {
    var s = st(), c = [];
    (D().ais || []).forEach(function (d) { var a = s.ais[d.id]; if (a && a.n > 0 && E().unlocked(d.id) && !(stall[d.id] > 0)) c.push(d.id); });
    if (!c.length) return false;
    oh = { id: c[Math.floor(Math.random() * c.length)], rem: OH_TIME }; oh.key = 'oh:' + oh.id;
    toast('OVERHEAT: ' + E().aiName(oh.id) + '! Click the rack in the scene (' + OH_TIME + ' s).', 'event');
    if (KI.audio && KI.audio.event) KI.audio.event();
    return true;
  }
  function coolDown() {
    if (!oh) return;
    var s = st(), id = oh.id, bonus = incNow() * 15;
    oh = null;
    E().earn(bonus);
    s.ohFixed = (s.ohFixed || 0) + 1;
    toast('Cooled! ' + pick(D().overheat.fixedLines, pick(FIX_FB)) + ' +' + fmt(bonus), 'gold');
    if (KI.audio && KI.audio.buy) KI.audio.buy();
    if (KI.pixel && KI.pixel.spawnCoins) { KI.pixel.spawnCoins(id, 1, true); }
    KI.emit('overheatfixed', { id: id, bonus: bonus });
  }
  function missOverheat() {
    var s = st(), id = oh.id;
    oh = null;
    if (!s.ais[id] || s.ais[id].n < 1) return;
    stall[id] = OH_STALL;
    s.ohMissed = (s.ohMissed || 0) + 1;
    toast(E().aiName(id) + ': ' + pick(D().overheat.missedLines, pick(MISS_FB)) + ' (' + OH_STALL + ' s stalled)', 'event');
    if (KI.audio && KI.audio.error) KI.audio.error();
    KI.emit('overheatmissed', { id: id });
  }

  /* ---------- Besucher ---------- */
  function spawnVisitor() {
    var list = visitors(), def = list[Math.floor(Math.random() * list.length)];
    vis = { def: def, sprite: def.sprite || ('visitor_' + def.id), x: -18, y: LANE_Y + Math.round(Math.random() * 6 - 3), dir: 1,
      tx: 60 + Math.random() * 150, phase: 'in', pause: 0, speed: 28, ft: 0, fr: 0, clicked: false };
    if (KI.audio && KI.audio.coin) KI.audio.coin();
  }
  function rewardVisitor() {
    if (!vis || vis.clicked) return;
    var s = st(), r = vis.def.reward || {}, msg = '';
    if (r.type === 'cash') {
      var g = incNow() * (Number(r.seconds) || 45);
      E().earn(g); msg = '+' + fmt(g);
    } else if (r.type === 'buff_profit') {
      var m = Number(r.mult) || 2, t = Number(r.seconds) || 20;
      E().active.push({ ev: { id: 'vis_' + vis.def.id, text: (vis.def.name || 'Visitor') + ': Revenue ×' + String(m), kind: 'profit', value: m }, rem: t });
      msg = 'Revenue ×' + String(m) + ' for ' + t + ' s';
    } else if (r.type === 'buff_speed') {
      var m2 = Number(r.mult) || 2, t2 = Number(r.seconds) || 15;
      E().active.push({ ev: { id: 'vis_' + vis.def.id, text: (vis.def.name || 'Visitor') + ': Cycles ×' + String(m2) + ' faster', kind: 'speed', value: m2 }, rem: t2 });
      msg = 'Cycles ×' + String(m2) + ' faster for ' + t2 + ' s';
    }
    s.visitors = (s.visitors || 0) + 1;
    vis.clicked = true; vis.phase = 'out'; vis.dir = -1; vis.speed = 38;
    say(pick(vis.def.lines, 'Thanks!'));
    toast((vis.def.name || 'Visitor') + ': ' + msg, 'gold');
    if (KI.audio && KI.audio.buy) KI.audio.buy();
    KI.emit('visitor', { id: vis.def.id });
  }

  /* ---------- Sprechblase (DOM ueber der Szene) ---------- */
  function say(text) {
    var box = document.getElementById('scene-labels');
    if (!box) return;
    if (bub && bub.el && bub.el.parentNode) bub.el.parentNode.removeChild(bub.el);
    var el = h('div', 'sc-bubble', text);
    box.appendChild(el);
    bub = { el: el, rem: 3.5 };
    placeBubble();
  }
  function placeBubble() {
    var lay = document.getElementById('scene-labels');
    if (!bub || !lay || !vis || !KI.pixel || !KI.pixel.toScreen) return;
    var sz = KI.pixel.size(vis.sprite), pt = KI.pixel.toScreen(vis.x + sz.w / 2, vis.y - sz.h - 2), lr = lay.getBoundingClientRect();
    var hw = (bub.el.offsetWidth || 0) / 2, lw = lr.width || (window.innerWidth || 800);
    var x = Math.max(hw, Math.min(lw - hw, pt.x - lr.left)), y = Math.max((bub.el.offsetHeight || 0), pt.y - lr.top);
    bub.el.style.left = Math.round(x) + 'px';
    bub.el.style.top = Math.round(y) + 'px';
  }

  /* ---------- Zeit ---------- */
  O.tick = function (dt) {
    var id;
    for (id in stall) { if (stall[id] > 0) { stall[id] -= dt; if (stall[id] <= 0) delete stall[id]; } } // Stillstand laeuft in Echtzeit ab
    if (paused()) return;
    if (oh) { oh.rem -= dt; if (oh.rem <= 0) missOverheat(); }
    else if (!oh) {
      if (st().level >= 1) ohT -= dt;
      if (ohT <= 0) { ohT = (150 + Math.random() * 90); if (!startOverheat()) ohT = 15; }
    }
    if (!vis) {
      visT -= dt;
      if (visT <= 0) { visT = 180 + Math.random() * 120; if (document.getElementById('scene')) spawnVisitor(); }
    }
  };
  /** Bewegung je Bildschirm-Frame (vom Szenen-Renderer aufgerufen). */
  O.frame = function (dt) {
    if (paused()) return;
    if (bub) { bub.rem -= dt; if (bub.rem <= 0) { if (bub.el.parentNode) bub.el.parentNode.removeChild(bub.el); bub = null; } else placeBubble(); }
    if (!vis) return;
    if (vis.pause > 0) vis.pause -= dt;
    else {
      vis.x += vis.dir * vis.speed * dt;
      vis.ft += dt; if (vis.ft > 0.2) { vis.ft = 0; vis.fr = 1 - vis.fr; }
      if (vis.phase === 'in' && vis.x >= vis.tx) { vis.phase = 'stay'; vis.pause = 1.5; }
      else if (vis.phase === 'stay') { vis.phase = 'out'; vis.dir = -1; }
      if (vis.phase === 'out' && vis.dir < 0 && vis.x < -22) { vis = null; }
    }
    if (vis && vis.phase === 'stay' && vis.pause <= 0) { vis.phase = 'out'; vis.dir = -1; }
  };

  /* ---------- Buero-Deko ---------- */
  O.decoOwned = function (id) { return !!(st().deco && st().deco[id]); };
  O.decoCanBuy = function (d) { var s = st(); return !O.decoOwned(d.id) && s.level >= (d.reqLevel || 0) && s.money >= (Number(d.cost) || 0); };
  O.buyDeco = function (id) {
    var d = null; decoList().forEach(function (x) { if (x.id === id) d = x; });
    if (!d || !O.decoCanBuy(d)) return false;
    var s = st();
    s.money -= Number(d.cost) || 0;
    s.deco[id] = true;
    E().invalidate();
    KI.emit('deco', { id: id });
    return true;
  };
  O.affordable = function () { var c = 0; decoList().forEach(function (d) { if (O.decoCanBuy(d)) c++; }); return c; };
  /** Gekaufte Deko: 10 feste Plaetze im hinteren Gang (x = 22 + i*22, Fuss 45; vor der Wand, unter dem Regal). Liste gecacht (nur bei geaenderter Auswahl neu). */
  var decoOut = [], decoKey = -1, decoLen = -1;
  O.decoDraw = function () {
    var list = decoList(), n = list.length, key = 0, i;
    for (i = 0; i < n; i++) if (O.decoOwned(list[i].id)) key |= (1 << i);
    if (key === decoKey && n === decoLen) return decoOut;
    decoKey = key; decoLen = n; decoOut.length = 0;
    list.forEach(function (d, k) {
      if (!O.decoOwned(d.id)) return;
      var sprite = d.sprite || ('deco_' + d.id), sz = KI.pixel.size(sprite);
      decoOut.push({ sprite: sprite, x: 22 + k * 22, y: LANE_Y - sz.h, sy: LANE_Y });
    });
    return decoOut;
  };

  O.build = function (p) {
    ui = { cards: {} };
    p.appendChild(h('div', 'note', 'Office decor costs money, is a one-time purchase and then shows up in your scene. It survives an exit and is only lost in a singularity.'));
    ui.count = h('div', 'note', '');
    p.appendChild(ui.count);
    var list = h('div', 'list');
    decoList().forEach(function (d) {
      var c = h('div', 'card deco'), ico = h('div', 'deco-ico');
      var real = KI.pixel.element(d.sprite || ('deco_' + d.id), 3), sil = KI.pixel.element(d.sprite || ('deco_' + d.id), 3, true);
      ico.appendChild(real); ico.appendChild(sil);
      var m = h('div', 'up-main');
      var nm = h('div', 'up-name', d.name || d.id), ds = h('div', 'up-desc', d.desc || ''), ef = h('div', 'up-eff', E().effectText(d.effect));
      m.appendChild(nm); m.appendChild(ds); m.appendChild(ef);
      var b = h('button', 'btn green', ''); b.type = 'button';
      b.addEventListener('click', function () {
        var ok = O.buyDeco(d.id);
        if (ok) { toast('New decor: ' + (d.name || d.id), 'gold'); if (KI.audio && KI.audio.upgrade) KI.audio.upgrade(); }
        else if (KI.audio) KI.audio.error();
        KI.ui.update();
      });
      c.appendChild(ico); c.appendChild(m); c.appendChild(b);
      list.appendChild(c);
      ui.cards[d.id] = { d: d, root: c, btn: b, real: real, sil: sil, nm: nm, ds: ds, ef: ef };
    });
    if (!decoList().length) list.appendChild(h('div', 'note', 'No decor loaded yet.'));
    p.appendChild(list);
  };
  O.update = function () {
    if (!ui) return;
    var s = st();
    setT(ui.count, 'Bought: ' + E().decoCount() + ' / ' + decoList().length);
    decoList().forEach(function (d) {
      var o = ui.cards[d.id]; if (!o) return;
      var own = O.decoOwned(d.id), ok = s.level >= (d.reqLevel || 0), cost = Number(d.cost) || 0;
      o.root.classList.toggle('locked', !ok && !own);
      o.root.classList.toggle('done', own);
      o.real.style.display = ok || own ? '' : 'none';
      o.sil.style.display = ok || own ? 'none' : '';
      setT(o.nm, ok || own ? (d.name || d.id) : '???');
      o.ds.style.display = o.ef.style.display = ok || own ? '' : 'none';
      var label, dis;
      if (own) { label = 'BOUGHT'; dis = true; }
      else if (!ok) { label = 'Needs:\n' + E().levelName(d.reqLevel || 0); dis = true; }
      else { label = 'Buy\n' + fmt(cost); dis = s.money < cost; }
      setT(o.btn, label);
      if (o.btn._d !== dis) { o.btn._d = dis; o.btn.disabled = dis; o.btn.classList.toggle('off', dis); }
    });
  };

  KI.on('statereplaced', function () { O.clear(); });
})();
