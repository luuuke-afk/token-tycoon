/* Token Tycoon - halluc.js: Halluzinationen (Rate, Pop-up, Korrigieren, Effekte) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var H = KI.halluc = {};
  var timer = 40 + Math.random() * 40;
  var pend = null; // { h, rem, total, el, ... }

  function D() { return KI.DATA || {}; }
  function st() { return KI.state; }
  function toast(t, k) { if (KI.ui && KI.ui.toast) KI.ui.toast(t, k); }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /** Halluzinationsrate 0..0.4 (vor Sicherheits-Forschung) * Faktoren. */
  H.baseRate = function () {
    var n = 0, a = st().ais;
    for (var k in a) n += a[k].n || 0;
    return Math.max(0, Math.min(0.4, 0.18 + 0.025 * Math.log(1 + n) / Math.LN2));
  };
  H.rate = function () { return Math.min(1, H.baseRate() * KI.eco.fx().hRate * (KI.eco.rule('halluc_x3') ? 3 : 1)); };
  H.time = function () { return 10 + KI.eco.fx().hTime; };
  H.pending = function () { return !!pend; };

  function pick() {
    var list = D().hallucinations;
    if (!Array.isArray(list) || !list.length) return null;
    var lucky = list.filter(function (x) { return x && x.lucky; });
    var bad = list.filter(function (x) { return x && !x.lucky; });
    var wantLucky = Math.random() < 0.1;
    var pool = wantLucky ? (lucky.length ? lucky : bad) : (bad.length ? bad : lucky);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }

  function applyEffect(hl) {
    var e = hl.effect || {}, s = st(), v = Number(e.value);
    if (!isFinite(v)) v = 1;
    if (e.type === 'profit') {
      KI.eco.active.push({ ev: { id: 'hl_' + hl.id, text: 'Hallucination: revenue ×' + String(v), kind: 'profit', value: v }, rem: Number(e.duration) || 30 });
    } else if (e.type === 'cash_loss') {
      var share = Math.max(0, Math.min(0.05, v)), loss = s.money * share;
      s.money = Math.max(0, s.money - loss);
      return loss;
    } else if (e.type === 'stock') {
      if (KI.market && KI.market.applyEvent) KI.market.applyEvent(e.target, v);
    }
    return 0;
  }

  function closePopup() {
    if (pend && pend.el && pend.el.parentNode) pend.el.parentNode.removeChild(pend.el);
    pend = null;
  }

  function fix() {
    if (!pend) return;
    var s = st();
    s.hFixed++;
    var inc = KI.eco.income();
    if (!(inc > 0)) { for (var id in s.ais) if (s.ais[id].n > 0) { var d = KI.eco.ai(id); if (d) inc += KI.eco.profit(id) / KI.eco.cycleTime(id); } }
    var bonus = inc * 30;
    KI.eco.earn(bonus);
    closePopup();
    toast('Fact-check hero! +' + fmt(bonus), 'gold');
    if (KI.audio && KI.audio.buy) KI.audio.buy();
    KI.emit('hallucfixed', {});
  }

  function fail() {
    if (!pend) return;
    var hl = pend.h, loss = applyEffect(hl);
    closePopup();
    toast('Not corrected! ' + (hl.text || '') + (loss > 0 ? ' (-' + fmt(loss) + ')' : ''), 'event');
    if (KI.audio && KI.audio.error) KI.audio.error();
    KI.emit('hallucfail', { id: hl.id });
  }

  function popup(hl) {
    var root = document.getElementById('app') || document.body;
    var box = el('div', 'halluc-pop box');
    box.appendChild(el('div', 'halluc-title', '! HALLUCINATION !'));
    box.appendChild(el('div', 'halluc-text', hl.text || 'Your AI is claiming something very bold.'));
    var bar = el('div', 'bar'), fillEl = el('div', 'fill'), lab = el('div', 'bar-label', '');
    fillEl.style.background = 'var(--red)';
    bar.appendChild(fillEl); bar.appendChild(lab); box.appendChild(bar);
    var b = el('button', 'btn red', 'Correct it!'); b.type = 'button';
    b.addEventListener('click', fix);
    box.appendChild(b);
    root.appendChild(box);
    return { box: box, fill: fillEl, lab: lab };
  }

  function spawn() {
    var hl = pick(); if (!hl) return;
    var s = st();
    s.hTotal++;
    if (hl.lucky) {
      applyEffect(hl);
      toast('Lucky hallucination! ' + (hl.text || ''), 'gold');
      KI.emit('halluc', { lucky: true });
      return;
    }
    if (Math.random() < (KI.eco.fx().hAutofix || 0)) { // Kern-Perk: korrigiert sich selbst (mit Bonus)
      s.hFixed++;
      var inc0 = KI.eco.income();
      if (!(inc0 > 0)) { for (var id0 in s.ais) if (s.ais[id0].n > 0 && KI.eco.ai(id0)) inc0 += KI.eco.profit(id0) / KI.eco.cycleTime(id0); }
      KI.eco.earn(inc0 * 30);
      toast('The AI corrected itself! +' + fmt(inc0 * 30), 'gold');
      KI.emit('hallucfixed', {});
      return;
    }
    var total = H.time(), ui = popup(hl);
    pend = { h: hl, rem: total, total: total, el: ui.box, fill: ui.fill, lab: ui.lab };
    KI.emit('halluc', { lucky: false });
  }

  H.tick = function (dt) {
    var s = st();
    var mr = document.getElementById('modal-root');
    if (document.hidden || (mr && mr.firstChild)) return; // pausiert: Tab im Hintergrund oder Modal offen
    if (pend) {
      pend.rem -= dt;
      if (pend.rem <= 0) { fail(); return; }
      pend.fill.style.width = Math.max(0, pend.rem / pend.total * 100).toFixed(0) + '%';
      var t = Math.ceil(pend.rem) + ' s';
      if (pend.lab._v !== t) { pend.lab._v = t; pend.lab.textContent = t; }
      return;
    }
    if (s.level < 1) return;
    timer -= dt;
    if (timer <= 0) {
      timer = 40 + Math.random() * 40;
      if (Math.random() < H.rate()) spawn();
    }
  };

  KI.on('statereplaced', function () { closePopup(); timer = 40 + Math.random() * 40; });
})();
