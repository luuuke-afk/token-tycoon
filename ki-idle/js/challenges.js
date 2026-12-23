/* Token Tycoon - challenges.js: Herausforderungen (Spezialregeln, Ziele, dauerhafte Belohnungen) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var C = KI.challenges = {};
  var ui = null, acc = 0;

  function D() { return KI.DATA || {}; }
  function list() { return Array.isArray(D().challenges) ? D().challenges : []; }
  function st() { return KI.state; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  /** Karten nach empfohlenem Investorenstand aufsteigend (ohne Angabe: ans Ende, Reihenfolge stabil). */
  function sorted() {
    return list().map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) {
      var x = Number(a.c.recInv) > 0 ? Number(a.c.recInv) : 1e9, y = Number(b.c.recInv) > 0 ? Number(b.c.recInv) : 1e9;
      return x - y || a.i - b.i;
    }).map(function (o) { return o.c; });
  }
  function find(id) { var l = list(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

  C.list = list;
  C.find = find;
  /** Tab ab dem ersten Exit. */
  C.unlocked = function () { return st().prestigeCount >= 1; };
  C.doneCount = function () { var c = 0, d = st().chDone || {}; list().forEach(function (x) { if (d[x.id]) c++; }); return c; };
  C.active = function () { var id = st().chActive; return id ? find(id) : null; };
  C.status = function (c) {
    var s = st();
    if (s.chDone[c.id]) return 'done';
    if (s.chActive === c.id) return 'active';
    return C.unlocked() ? 'available' : 'locked';
  };

  /** Start = Exit (Investoren normal gutgeschrieben) + Regel fuer den neuen Lauf. */
  C.start = function (id) {
    var c = find(id), s = st();
    if (!c || !C.unlocked() || s.chDone[id] || s.chActive) return false;
    KI.eco.resetRun(id);
    s.chHold = 0;
    KI.emit('challengestart', { id: id });
    return true;
  };
  C.cancel = function () {
    var s = st();
    if (!s.chActive) return false;
    s.chActive = null; s.chHold = 0;
    KI.eco.invalidate();
    KI.emit('challengecancel', {});
    return true;
  };

  function complete(c) {
    var s = st();
    s.chDone[c.id] = true; s.chActive = null; s.chHold = 0;
    KI.eco.invalidate();
    if (KI.ui && KI.ui.toast) KI.ui.toast('Challenge completed: ' + c.name + '!', 'gold');
    if (KI.ui && KI.ui.pushNews) KI.ui.pushNews('Challenge "' + c.name + '" mastered. The reward is now permanent.');
    if (KI.audio && KI.audio.achieve) KI.audio.achieve();
    KI.emit('challengedone', { id: c.id });
  }

  C.tick = function (dt) {
    acc += dt;
    if (acc < 0.5) return;
    var step = Math.min(acc, 5); acc = 0;
    var c = C.active(), s = st();
    if (c && c.goal && c.goal.type === 'league_hold') {
      // Platz muss am Stueck gehalten werden: faellt man zurueck, startet die Uhr neu
      var ok = s.level >= 1 && KI.league && KI.league.rank() <= (Number(c.goal.value) || 1);
      s.chHold = ok ? (s.chHold || 0) + step : 0;
    }
    if (c && KI.eco.check(c.goal)) complete(c);
  };

  function progressText(c) {
    var s = st(), g = c.goal || {}, E = KI.eco;
    switch (g.type) {
      case 'level': return 'Level: ' + E.levelName(s.level) + ' / ' + E.levelName(g.value);
      case 'runEarned': return fmt(s.runEarned) + ' / ' + fmt(g.value);
      case 'league_rank': return 'League rank: ' + (s.level >= 1 && KI.league ? KI.league.rank() : '-') + ' (goal: ' + g.value + ')';
      case 'league_hold': return 'League rank: ' + (s.level >= 1 && KI.league ? KI.league.rank() : '-') + ' · held ' + KI.fmtTime(Math.floor(s.chHold || 0)) + ' / ' + KI.fmtTime(Number(g.secs) || 600);
    }
    return '';
  }

  /* ---- UI ---- */
  C.build = function (p) {
    ui = { cards: {} };
    ui.note = h('div', 'note', 'A challenge starts with an exit (investors are credited as usual) and applies a special rule to the new run. Goal reached: the rule goes away, the reward stays forever. You can abort any time, but then there is no reward.');
    p.appendChild(ui.note);
    ui.banner = h('div', 'card ch-banner');
    ui.bText = h('div', 'ch-btext', '');
    ui.bBtn = h('button', 'btn red small', 'Abort'); ui.bBtn.type = 'button';
    ui.bBtn.addEventListener('click', function () {
      var c = C.active(); if (!c) return;
      KI.ui.confirm('Abort?', 'The rule "' + c.name + '" goes away and the run continues normally. No reward.', 'Abort', function () { C.cancel(); KI.ui.toast('Challenge aborted.'); KI.ui.update(); });
    });
    ui.banner.appendChild(ui.bText); ui.banner.appendChild(ui.bBtn);
    p.appendChild(ui.banner);
    var l = h('div', 'list');
    sorted().forEach(function (c) {
      var card = h('div', 'card ch'), m = h('div', 'ch-main');
      var nm = h('div', 'lv-name', c.name), ds = h('div', 'ai-desc', c.desc || '');
      var gl = h('div', 'ch-goal', 'Goal: ' + (KI.eco.reqText(c.goal) || '-'));
      var pg = h('div', 'ch-prog', '');
      var rc = h('div', 'ch-rec', Number(c.recInv) > 0 ? 'Recommended: ' + KI.fmtInt(c.recInv) + '+ investors' : '');
      if (!(Number(c.recInv) > 0)) rc.style.display = 'none';
      var rw = h('div', 'ch-reward', 'Reward: ' + (c.rewardText || (c.rewards || []).map(function (e) { return KI.eco.effectText(e); }).join(', ')));
      m.appendChild(nm); m.appendChild(ds); m.appendChild(gl); m.appendChild(pg); m.appendChild(rc); m.appendChild(rw);
      var b = h('button', 'btn gold', ''); b.type = 'button';
      b.addEventListener('click', function () {
        var E = KI.eco, g = E.prestigeGain();
        KI.ui.confirm('Start challenge?', '"' + c.name + '" triggers an exit' + (g >= 1 ? ' (+' + g + ' investors)' : ' (no new investors)') + '. Money, AIs, upgrades, CEOs, company level and portfolio will be reset. Rule: ' + (c.desc || ''), 'Start', function () {
          if (C.start(c.id)) KI.ui.toast('Challenge started: ' + c.name, 'gold');
          KI.ui.update();
        });
      });
      card.appendChild(m); card.appendChild(b); l.appendChild(card);
      ui.cards[c.id] = { def: c, root: card, btn: b, pg: pg, rc: rc };
    });
    p.appendChild(l);
    ui.lock = h('div', 'note', 'Challenges unlock after your first exit.');
    p.appendChild(ui.lock);
  };

  C.update = function () {
    if (!ui) return;
    var s = st(), act = C.active(), open = C.unlocked();
    ui.lock.style.display = open ? 'none' : '';
    ui.banner.style.display = act ? '' : 'none';
    if (act) setT(ui.bText, 'ACTIVE: ' + act.name + '  |  ' + progressText(act));
    list().forEach(function (c) {
      var o = ui.cards[c.id], stt = C.status(c); if (!o) return;
      o.root.classList.toggle('done', stt === 'done');
      o.root.classList.toggle('locked', stt === 'locked');
      o.root.classList.toggle('active', stt === 'active');
      var dis, label;
      if (stt === 'done') { label = 'DONE ✔'; dis = true; }
      else if (stt === 'active') { label = 'RUNNING'; dis = true; }
      else if (stt === 'locked') { label = 'Locked'; dis = true; }
      else { label = 'Start\n(Exit)'; dis = !!s.chActive; }
      setT(o.btn, label);
      if (o.btn._d !== dis) { o.btn._d = dis; o.btn.disabled = dis; o.btn.classList.toggle('off', dis); }
      if (Number(c.recInv) > 0) {
        var low = s.investors < Number(c.recInv);
        if (o.rc._l !== low) { o.rc._l = low; o.rc.classList.toggle('low', low); }
      }
      setT(o.pg, stt === 'active' ? 'Progress: ' + progressText(c) : (stt === 'done' ? 'Reward active.' : ''));
    });
  };

  KI.on('statereplaced', function () { acc = 0; });
})();
