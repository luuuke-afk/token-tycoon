/* Token Tycoon - chat.js: KI-Chat-Panel (Fragen, Tipp-Animation, Reaktionen) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var C = KI.chat = {};
  var ui = null, curId = null, typing = null, typeTimer = 0, lastReact = -1e9, lastBuy = 0, clock = 0;
  var qs = [], idleAt = 60, lastLine = '';

  function D() { return KI.DATA || {}; }
  function chat() { return D().chat || {}; }
  function st() { return KI.state; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function pickOf(a) { return Array.isArray(a) && a.length ? a[Math.floor(Math.random() * a.length)] : null; }

  /** Hoechste besessene KI-Sorte: { def, index }. */
  C.top = function () {
    var ais = D().ais || [], s = st(), best = 0;
    for (var i = 0; i < ais.length; i++) { var a = s.ais[ais[i].id]; if (a && a.n > 0) best = i; }
    return { def: ais[best], index: best };
  };

  function say(text, who) {
    if (!ui || !text) return;
    var line = el('div', 'chat-line ' + who);
    var name = el('span', 'chat-who', who === 'me' ? 'YOU: ' : 'AI: ');
    var body = el('span', 'chat-body', '');
    line.appendChild(name); line.appendChild(body);
    ui.log.appendChild(line);
    while (ui.log.children.length > 8) ui.log.removeChild(ui.log.firstChild);
    ui.log.scrollTop = ui.log.scrollHeight;
    if (who === 'me') { body.textContent = text; return; }
    lastLine = text;
    if (ui.ready && KI.ui && KI.ui.chatNote) KI.ui.chatNote();
    if (ui.last) ui.last.textContent = text;
    if (typing) { typing.body.textContent = typing.text; }
    typing = { body: body, text: text, i: 0 };
  }

  function typeStep() {
    if (!typing) return;
    typing.i += 1;
    typing.body.textContent = typing.text.slice(0, typing.i);
    if (ui && ui.log) ui.log.scrollTop = ui.log.scrollHeight;
    if (typing.i >= typing.text.length) typing = null;
  }

  function shuffleQs() {
    var list = (chat().questions || []).slice();
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
    qs = list.slice(0, 3);
    if (!ui) return;
    ui.btns.forEach(function (b, i) {
      b.textContent = qs[i] || '...';
      b.style.display = qs[i] ? '' : 'none';
    });
  }

  function ask(i) {
    var q = qs[i]; if (!q) return;
    var s = st(), k = C.top().index;
    s.chatCount++;
    say(q, 'me');
    var ans = chat().answers, a = pickOf(ans && ans[Math.min(k, (ans || []).length - 1)]) || '...';
    say(a, 'ai');
    shuffleQs();
    KI.emit('chatasked', {});
  }

  function react(kind, force) {
    if (!ui) return;
    if (!force && clock - lastReact < 45) return;
    var r = chat().reactions, arr = (r && r[kind]) || [];
    var cand = arr.filter(function (x) { return x !== lastLine; });
    var t = pickOf(cand.length ? cand : (kind === 'idle' ? [] : arr)); // gleiche Zeile nie direkt nacheinander
    if (!t) return;
    lastReact = clock;
    say(t, 'ai');
  }
  C.react = react;

  function avatar() {
    var t = C.top();
    if (!t.def || t.def.id === curId || !ui) return;
    curId = t.def.id;
    ui.av.innerHTML = '';
    var spr = t.def.sprite || ('ai_' + t.def.id);
    if (KI.pixel && KI.pixel.has(spr)) ui.av.appendChild(KI.pixel.element(spr, 3));
    ui.name.textContent = t.def.name + '  (Intelligence ' + t.index + '/' + Math.max(0, (D().ais || []).length - 1) + ')';
  }

  /** v0.6: Der Chat lebt in der Ansicht ZENTRALE und ist dort immer offen (Einklappen entfällt). */
  function forced() { return false; }
  function applyCollapsed() {
    var c = false;
    if (ui.shown === c) return;
    ui.shown = c;
    ui.body.style.display = c ? 'none' : '';
    ui.last.style.display = c ? '' : 'none';
    if (ui.root.classList) ui.root.classList.toggle('collapsed', c);
    ui.toggle.textContent = c ? '[+]' : '[-]';
  }
  function setCollapsed(c) {
    st().settings.chatCollapsed = !!c;
    ui.shown = null;
    applyCollapsed();
    ui.toggle.style.display = 'none';
  }

  C.init = function () {
    var root = document.getElementById('chat');
    if (!root) return;
    root.innerHTML = '';
    var head = el('div', 'chat-head');
    head.appendChild(el('span', 'rep-title', 'AI CHAT'));
    var tg = el('button', 'btn small', '[-]'); tg.type = 'button';
    head.appendChild(tg);
    root.appendChild(head);
    var last = el('div', 'chat-last', lastLine || 'Hello, boss. Ask me something.');
    root.appendChild(last);
    var body = el('div', 'chat-body');
    var who = el('div', 'chat-who-row'), av = el('div', 'chat-av'), nm = el('div', 'chat-name', '');
    who.appendChild(av); who.appendChild(nm); body.appendChild(who);
    var log = el('div', 'chat-log'); body.appendChild(log);
    var bw = el('div', 'chat-btns'), btns = [];
    for (var i = 0; i < 3; i++) {
      (function (k) {
        var b = el('button', 'btn small chat-q', ''); b.type = 'button';
        b.addEventListener('click', function () { ask(k); });
        btns.push(b); bw.appendChild(b);
      })(i);
    }
    body.appendChild(bw); root.appendChild(body);
    ui = { root: root, log: log, btns: btns, av: av, name: nm, body: body, toggle: tg, last: last, shown: null };
    tg.addEventListener('click', function () { setCollapsed(!st().settings.chatCollapsed); });
    curId = null; typing = null;
    if (!typeTimer) typeTimer = window.setInterval(typeStep, 35);
    setCollapsed(!!st().settings.chatCollapsed);
    shuffleQs(); avatar();
    if (!log.children.length) say('Hello, boss. Ask me something.', 'ai');
    ui.ready = true;
  };

  C.tick = function (dt) {
    clock += dt;
    if (!ui) return;
    if (clock - lastBuy > idleAt && clock - lastReact >= 45) { lastBuy = clock; react('idle'); }
    avatar();
    ui.toggle.style.display = 'none';
    applyCollapsed();
  };

  KI.on('buy', function () { lastBuy = clock; react('buy_ai'); });
  ['upgrade', 'auto', 'ceohired', 'levelup', 'research', 'trade'].forEach(function (n) { KI.on(n, function () { lastBuy = clock; }); });
  KI.on('ceohired', function () { react('hire_ceo'); });
  KI.on('levelup', function () { react('level_up'); });
  KI.on('research', function () { react('research'); });
  KI.on('leaguerank', function (d) { react(d.up ? 'league_up' : 'league_down'); });
  KI.on('halluc', function () { react('halluc'); });
  KI.on('prestige', function () { react('exit', true); });
  KI.on('statereplaced', function () { curId = null; if (ui) { setCollapsed(!!st().settings.chatCollapsed); avatar(); } });
})();
