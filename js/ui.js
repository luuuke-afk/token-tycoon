/* Drachenhort AG - ui.js: DOM-Aufbau, Listen, Tooltips, Modals, Ticker */
(function () {
  'use strict';
  var DH = window.DH = window.DH || {};
  var U = DH.ui = {};
  var E, D, S;
  var fmt, fmtInt, esc;

  var TABS = [
    { id: 'gens', label: 'Generatoren', icon: '🏭' },
    { id: 'upgrades', label: 'Upgrades', icon: '⚡' },
    { id: 'prestige', label: 'Schlaf', icon: '💤' },
    { id: 'options', label: 'Optionen', icon: '⚙️' },
    { id: 'stats', label: 'Stats', icon: '📊', mobileOnly: true }
  ];

  var refs = {};
  var genCards = [];
  var upTiles = [];
  var upSig = null, boughtSig = null;
  var statRows = [];
  var achTiles = [];
  var tab = 'gens';
  var dispGold = 0;
  var lastGoldText = '';
  var epochIdx = -1;
  var tipFn = null, tipEl = null, tipPinned = false;
  var gem = null; // { el, x, y, vx, vy, t, seq }
  var effSig = '';
  var lastHeadline = '';
  var mq = window.matchMedia ? window.matchMedia('(max-width: 799px)') : null;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function setText(node, text) { if (node && node._t !== text) { node._t = text; node.textContent = text; } }
  function setHtml(node, html) { if (node && node._h !== html) { node._h = html; node.innerHTML = html; } }
  function toggle(node, cls, on) {
    if (!node) return;
    on = !!on;
    var c = node._c || (node._c = {});
    if (c[cls] !== on) { c[cls] = on; node.classList.toggle(cls, on); }
  }
  function isMobile() { return mq ? mq.matches : window.innerWidth < 800; }

  /* ================= Tooltips ================= */
  function tipPos(x, y) {
    var t = refs.tooltip, w = t.offsetWidth, h = t.offsetHeight;
    var nx = x + 16, ny = y + 18;
    if (nx + w > window.innerWidth - 8) nx = x - w - 16;
    if (nx < 8) nx = 8;
    if (ny + h > window.innerHeight - 8) ny = y - h - 14;
    if (ny < 8) ny = 8;
    t.style.left = nx + 'px'; t.style.top = ny + 'px';
  }
  function showTip(node, x, y) {
    if (!node || !node._tip) return;
    tipEl = node; tipFn = node._tip;
    refs.tooltip.innerHTML = tipFn();
    refs.tooltip.classList.add('show');
    tipPos(x, y);
  }
  function hideTip() {
    tipEl = null; tipFn = null; tipPinned = false;
    if (refs.tooltip) refs.tooltip.classList.remove('show');
  }
  function bindTip(node, fn) { node._tip = fn; }
  function initTooltips() {
    document.addEventListener('mouseover', function (e) {
      if (tipPinned) return;
      var n = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (n && n._tip) showTip(n, e.clientX, e.clientY); else if (tipEl) hideTip();
    });
    document.addEventListener('mousemove', function (e) {
      if (tipEl && !tipPinned) tipPos(e.clientX, e.clientY);
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' && tipPinned) {
        var n = e.target.closest ? e.target.closest('[data-tip]') : null;
        if (!n) hideTip();
      }
    });
    window.addEventListener('scroll', hideTip, true);
  }
  function refreshTip() {
    if (tipEl && tipFn && document.body.contains(tipEl)) refs.tooltip.innerHTML = tipFn();
    else if (tipEl) hideTip();
  }

  /* ================= Toasts & Modals ================= */
  U.toast = function (html, cls, ms) {
    var t = el('div', 'toast ' + (cls || ''), html);
    refs.toasts.appendChild(t);
    while (refs.toasts.children.length > 3) refs.toasts.removeChild(refs.toasts.firstChild);
    requestAnimationFrame(function () { t.classList.add('in'); });
    setTimeout(function () {
      t.classList.remove('in'); t.classList.add('out');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 450);
    }, ms || 4500);
  };

  U.closeModal = function () {
    refs.modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
  };
  U.modal = function (node, opts) {
    opts = opts || {};
    U.closeModal();
    var ov = el('div', 'modal-overlay');
    var box = el('div', 'modal ' + (opts.cls || ''));
    box.appendChild(node);
    ov.appendChild(box);
    if (!opts.sticky) {
      ov.addEventListener('pointerdown', function (e) { if (e.target === ov) U.closeModal(); });
    }
    refs.modalRoot.appendChild(ov);
    document.body.classList.add('modal-open');
    return box;
  };
  U.confirm = function (title, text, okLabel, cb, danger) {
    var n = el('div', 'dialog');
    n.innerHTML = '<h3>' + esc(title) + '</h3><p>' + text + '</p><div class="dialog-btns"></div>';
    var btns = n.querySelector('.dialog-btns');
    var no = el('button', 'btn', 'Abbrechen');
    var ok = el('button', 'btn btn-gold' + (danger ? ' btn-danger' : ''), esc(okLabel || 'OK'));
    no.onclick = U.closeModal;
    ok.onclick = function () { U.closeModal(); cb(); };
    btns.appendChild(no); btns.appendChild(ok);
    U.modal(n, { sticky: true });
  };

  var pendingOffline = null;
  U.showOffline = function (info) {
    if (!info) return;
    if (document.body.classList.contains('modal-open') || document.hidden) {
      if (pendingOffline) { pendingOffline.gain += info.gain; pendingOffline.away += info.away; }
      else {
        pendingOffline = info;
        var iv = setInterval(function () {
          if (document.hidden || document.body.classList.contains('modal-open')) return;
          clearInterval(iv);
          var p = pendingOffline; pendingOffline = null; U.showOffline(p);
        }, 1000);
      }
      return;
    }
    var heads = D.offlineHeadlines || [];
    var goldTxt = fmt(info.gain);
    var head = heads.length ? heads[Math.floor(Math.random() * heads.length)] : 'Hort wächst über Nacht: {gold} Gold!';
    head = esc(head).replace(/\{gold\}/g, '<b>' + goldTxt + '</b>');
    var dateTxt = '';
    try { dateTxt = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { dateTxt = ''; }
    var n = el('div', 'paper');
    n.innerHTML =
      '<div class="paper-top"><span>Nr. ' + (100 + (S.prestigeCount * 7 + Math.floor(S.playTime / 600)) % 900) + '</span><span>' + esc(dateTxt) + '</span><span>Preis: 1 Goldstück</span></div>' +
      '<div class="paper-title">Der Drachenkurier</div>' +
      '<div class="paper-rule"></div>' +
      '<h2 class="paper-head">' + head + '</h2>' +
      '<div class="paper-cols"><p><span class="paper-drop">D</span>er Hort hat während deiner Abwesenheit von <b>' + esc(DH.fmtTime(info.away)) +
      '</b> weitergearbeitet. Deine Mitarbeiter erwirtschafteten <b>' + goldTxt + ' Gold</b> (' +
      (info.capped ? 'angerechnet wurden höchstens 8 Stunden zu ' + DH.fmt(50 * E.mods.offline, 0) + ' %' : 'angerechnet zu ' + DH.fmt(50 * E.mods.offline, 0) + ' % der üblichen Produktion') +
      '). Ein Sprecher bestätigte: „Wir haben nichts gestohlen. Nur umgebucht.“</p>' +
      '<p class="paper-small">Wetter: bewölkt mit Aussicht auf Feuer. Kurs der Kobold-Anleihe: stabil gierig.</p></div>';
    var b = el('button', 'btn btn-gold btn-big', '💰 Gold einsacken');
    b.onclick = U.closeModal;
    n.appendChild(b);
    U.modal(n, { cls: 'modal-paper' });
  };

  /* ================= Layout-Aufbau ================= */
  function buildTabs() {
    var nav = refs.tabs, i;
    for (i = 0; i < TABS.length; i++) {
      (function (t) {
        var b = el('button', 'tab' + (t.mobileOnly ? ' mobile-only' : ''), '<span class="tab-ico">' + t.icon + '</span><span class="tab-lbl">' + t.label + '</span>');
        b.type = 'button';
        b.dataset.tab = t.id;
        b.onclick = function () { U.setTab(tab === t.id && isMobile() ? '' : t.id); };
        nav.appendChild(b);
        t.btn = b;
      })(TABS[i]);
    }
  }

  U.setTab = function (id) {
    var mobile = isMobile();
    if (!mobile && (id === '' || id === 'stats')) id = 'gens';
    tab = id;
    document.body.setAttribute('data-tab', id);
    document.body.classList.toggle('sheet-open', mobile && !!id);
    for (var i = 0; i < TABS.length; i++) TABS[i].btn.classList.toggle('active', TABS[i].id === id);
    var panels = refs.panels.children;
    for (var j = 0; j < panels.length; j++) panels[j].classList.toggle('active', panels[j].dataset.panel === id);
    refs.left.classList.toggle('active', id === 'stats');
    hideTip();
    U.update();
  };

  /* ---- Linke Spalte: Statistik + Erfolge ---- */
  function buildLeft() {
    var L = refs.left;
    var st = el('section', 'card');
    st.innerHTML = '<h3 class="card-title">📊 Hortbuch</h3>';
    var dl = el('dl', 'stats');
    var rows = [
      ['Gold gesamt verdient', function () { return fmt(S.totalEarned); }],
      ['Gold in diesem Lauf', function () { return fmt(S.runEarned); }],
      ['Gold pro Sekunde', function () { return fmt(E.gps, 2); }],
      ['Gold pro Klick', function () { return fmt(E.clickValue(), 2); }],
      ['Klicks', function () { return fmtInt(S.clicks); }],
      ['Generatoren', function () { var n = 0; for (var k in S.gens) n += S.gens[k]; return fmtInt(n); }],
      ['Upgrades', function () { return E.ownedUpgrades() + ' / ' + D.upgrades.length; }],
      ['Edelsteine gefangen', function () { return fmtInt(S.bonusClicked); }],
      ['Sagenruhm', function () { return fmtInt(S.sagenruhm) + ' (+' + fmt(S.sagenruhm * 5, 0) + ' %)'; }],
      ['Jahrhundertschlafe', function () { return fmtInt(S.prestigeCount); }],
      ['Erfolgsbonus', function () { return '+' + E.ownedAchievements() + ' %'; }],
      ['Spielzeit', function () { return DH.fmtTime(S.playTime); }]
    ];
    statRows = [];
    rows.forEach(function (r) {
      var dt = el('dt', '', r[0]), dd = el('dd', '', '0');
      dl.appendChild(dt); dl.appendChild(dd);
      statRows.push({ dd: dd, fn: r[1] });
    });
    st.appendChild(dl);
    L.appendChild(st);

    var ac = el('section', 'card');
    ac.innerHTML = '<h3 class="card-title">🏆 Erfolge <span class="card-count" id="ach-count">0</span></h3>';
    var grid = el('div', 'ach-grid');
    achTiles = [];
    D.achievements.forEach(function (a) {
      var t = el('div', 'ach', '<span>' + esc(a.icon || '🏅') + '</span>');
      t.setAttribute('data-tip', '1');
      bindTip(t, function () {
        var got = !!S.achievements[a.id];
        return '<div class="tt-title">' + esc(a.icon || '🏅') + ' ' + esc(got ? a.name : a.name) + '</div><div class="tt-desc">' + esc(a.desc || '') +
          '</div><div class="tt-line ' + (got ? 'ok' : 'bad') + '">' + (got ? 'Freigeschaltet · +1 % Produktion' : 'Noch gesperrt · gibt +1 % Produktion') + '</div>';
      });
      grid.appendChild(t);
      achTiles.push({ a: a, node: t });
    });
    ac.appendChild(grid);
    L.appendChild(ac);
    refs.achCount = ac.querySelector('#ach-count');
  }

  /* ---- Generatoren ---- */
  function buildGens() {
    var p = el('div', 'panel'); p.dataset.panel = 'gens';
    var bar = el('div', 'buybar');
    bar.innerHTML = '<span class="buybar-lbl">Menge</span>';
    var opts = [[1, '×1'], [10, '×10'], [100, '×100'], ['max', 'Max']];
    refs.amtBtns = [];
    opts.forEach(function (o) {
      var b = el('button', 'amt', o[1]);
      b.type = 'button';
      b.onclick = function () { S.settings.buyAmt = o[0]; U.update(true); };
      bar.appendChild(b);
      refs.amtBtns.push({ v: o[0], b: b });
    });
    p.appendChild(bar);
    var list = el('div', 'gen-list');
    genCards = [];
    D.generators.forEach(function (g, i) {
      var c = el('div', 'gen');
      c.setAttribute('data-tip', '1');
      c.innerHTML =
        '<div class="gen-icon">' + esc(g.icon || '❔') + '</div>' +
        '<div class="gen-main"><div class="gen-name"></div><div class="gen-desc"></div>' +
        '<div class="gen-stats"><span class="gen-prod"></span><span class="gen-share"></span></div>' +
        '<div class="gen-bar"><i></i></div></div>' +
        '<div class="gen-buy"><div class="gen-count">0</div><div class="gen-cost"></div><div class="gen-qty"></div></div>';
      c.onclick = function () {
        if (c._mystery) return;
        if (E.buyGen(g.id, S.settings.buyAmt)) { U.update(true); }
      };
      bindTip(c, function () { return genTip(g, i); });
      var card = {
        g: g, node: c, state: '',
        name: c.querySelector('.gen-name'), desc: c.querySelector('.gen-desc'),
        prod: c.querySelector('.gen-prod'), share: c.querySelector('.gen-share'),
        bar: c.querySelector('.gen-bar i'), count: c.querySelector('.gen-count'),
        cost: c.querySelector('.gen-cost'), qty: c.querySelector('.gen-qty'),
        icon: c.querySelector('.gen-icon')
      };
      list.appendChild(c);
      genCards.push(card);
    });
    p.appendChild(list);
    refs.panels.appendChild(p);
  }

  function genTip(g, i) {
    var info = E.genInfo[g.id] || { count: 0, each: 0, total: 0, ms: 1 };
    var nm = E.nextMilestone(info.count);
    var share = E.baseGps > 0 ? info.total / E.baseGps * 100 : 0;
    var h = '<div class="tt-title">' + esc(g.icon) + ' ' + esc(g.name) + '</div>';
    if (g.desc) h += '<div class="tt-desc">' + esc(g.desc) + '</div>';
    h += '<div class="tt-line">Anzahl: <b>' + fmtInt(info.count) + '</b></div>';
    h += '<div class="tt-line">Je Stück: <b>' + fmt(info.each, 2) + '</b> Gold/s</div>';
    h += '<div class="tt-line">Gesamt: <b>' + fmt(info.total, 2) + '</b> Gold/s (' + DH.fmtPct(share) + ')</div>';
    if (info.ms > 1) h += '<div class="tt-line ok">Meilensteine: ×' + fmt(info.ms, 0) + '</div>';
    h += '<div class="tt-line">' + (nm ? 'Nächster Meilenstein bei <b>' + nm + '</b>: Produktion ×2' : 'Alle Meilensteine erreicht') + '</div>';
    return h;
  }

  function updateGens(force) {
    var amt = S.settings.buyAmt, prevOpen = true, i;
    for (i = 0; i < refs.amtBtns.length; i++) toggle(refs.amtBtns[i].b, 'active', refs.amtBtns[i].v === amt);
    for (i = 0; i < genCards.length; i++) {
      var c = genCards[i], g = c.g, info = E.genInfo[g.id] || { count: 0, each: 0, total: 0 };
      var open = info.count > 0 || i === 0 || S.runEarned >= (Number(g.baseCost) || 0) * 0.25 || S.gold >= (Number(g.baseCost) || 0) * 0.5;
      var st = open ? 'open' : (prevOpen ? 'mystery' : 'hidden');
      prevOpen = open;
      if (c.state !== st || force) {
        c.state = st;
        c.node.style.display = st === 'hidden' ? 'none' : '';
        c.node._mystery = st === 'mystery';
        c.node.classList.toggle('mystery', st === 'mystery');
        if (st === 'mystery') {
          setText(c.name, '???'); setText(c.desc, 'Ein Geheimnis, das noch Gold kostet.');
          setText(c.icon, '❔');
          c.prod.textContent = ''; c.share.textContent = ''; c.prod._t = c.share._t = '';
          c.node.removeAttribute('data-tip');
          c.node.setAttribute('data-tip-off', '1');
        } else if (st === 'open') {
          setText(c.name, g.name || g.id); setText(c.desc, g.desc || '');
          setText(c.icon, g.icon || '❔');
          c.node.setAttribute('data-tip', '1');
        }
      }
      if (st === 'hidden') continue;
      if (st === 'mystery') {
        setText(c.count, '');
        setText(c.cost, '🪙 ' + fmt(g.baseCost));
        setText(c.qty, '');
        toggle(c.node, 'afford', false);
        continue;
      }
      var k = amt === 'max' ? Math.max(1, E.maxAfford(g)) : amt;
      var cost = E.bulkCost(g, k);
      var can = S.gold >= cost;
      toggle(c.node, 'afford', can);
      toggle(c.node, 'poor', !can);
      setText(c.count, fmtInt(info.count));
      setText(c.cost, '🪙 ' + fmt(cost));
      setText(c.qty, 'Kaufe ×' + k);
      var each = info.each, total = info.total;
      setText(c.prod, info.count > 0 ? fmt(total, 2) + ' /s' : fmt(each, 2) + ' /s je Stück');
      var share = E.baseGps > 0 ? total / E.baseGps * 100 : 0;
      setText(c.share, info.count > 0 ? DH.fmtPct(share, share < 10 ? 1 : 0) : '');
      var w = Math.round(share * 10) / 10 + '%';
      if (c.bar._w !== w) { c.bar._w = w; c.bar.style.width = w; }
    }
  }

  /* ---- Upgrades ---- */
  function effectText(e) {
    if (!e) return '';
    var v = Number(e.value);
    switch (e.type) {
      case 'click_mult': return 'Klickwert ×' + fmt(v, 2);
      case 'click_gps_pct': return 'Klick bringt zusätzlich ' + fmt(v, 2) + ' % der Gold/s';
      case 'gen_mult':
        var g = E.genById(e.target);
        return (g ? g.name : e.target) + ': Produktion ×' + fmt(v, 2);
      case 'global_mult': return 'Gesamte Produktion ×' + fmt(v, 2);
      case 'cost_mult': return 'Alle Generator-Kosten ×' + fmt(v, 2);
      case 'bonus_freq': return '💎 erscheint ×' + fmt(v, 2) + ' so oft';
      case 'offline_mult': return 'Offline-Ertrag ×' + fmt(v, 2);
      default: return String(e.type);
    }
  }
  function reqText(r) {
    if (!r) return '';
    var v = fmt(Number(r.value) || 0, 0);
    switch (r.type) {
      case 'gen': var g = E.genById(r.target); return v + '× ' + (g ? g.name : r.target) + ' besitzen';
      case 'runEarned': return v + ' Gold in diesem Lauf verdienen';
      case 'totalEarned': return v + ' Gold insgesamt verdienen';
      case 'clicks': return v + ' Klicks';
      case 'gps': return v + ' Gold pro Sekunde';
      case 'prestige': return v + '× den Jahrhundertschlaf halten';
      case 'bonusClicked': return v + '× einen 💎 fangen';
      case 'upgrades': return v + ' Upgrades gekauft';
      case 'genAll': return 'Von jedem Generator mindestens ' + v;
      default: return '';
    }
  }
  function upTip(u, owned) {
    var h = '<div class="tt-title">' + esc(u.icon || '⚡') + ' ' + esc(u.name) + '</div>';
    if (u.desc) h += '<div class="tt-desc">' + esc(u.desc) + '</div>';
    h += '<div class="tt-line ok">Effekt: ' + esc(effectText(u.effect)) + '</div>';
    if (owned) h += '<div class="tt-line">✔ Gekauft</div>';
    else {
      var can = S.gold >= (Number(u.cost) || 0);
      h += '<div class="tt-line ' + (can ? 'ok' : 'bad') + '">Kosten: <b>' + fmt(u.cost) + '</b> Gold</div>';
    }
    return h;
  }

  function buildUpgrades() {
    var p = el('div', 'panel'); p.dataset.panel = 'upgrades';
    p.innerHTML = '<div class="up-empty" id="up-empty"></div><div class="up-grid" id="up-grid"></div>' +
      '<h4 class="sub-title" id="up-bought-title" style="display:none">Gekauft</h4><div class="up-grid owned" id="up-bought"></div>';
    refs.panels.appendChild(p);
    refs.upGrid = p.querySelector('#up-grid');
    refs.upBought = p.querySelector('#up-bought');
    refs.upBoughtTitle = p.querySelector('#up-bought-title');
    refs.upEmpty = p.querySelector('#up-empty');
  }

  function makeUpTile(u, owned) {
    var t = el('button', 'up' + (owned ? ' bought' : ''), '<span class="up-ico">' + esc(u.icon || '⚡') + '</span>' +
      (owned ? '' : '<span class="up-cost"></span>'));
    t.type = 'button';
    t.setAttribute('data-tip', '1');
    bindTip(t, function () { return upTip(u, owned); });
    if (!owned) {
      t.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') {
          if (tipEl !== t) { var r = t.getBoundingClientRect(); showTip(t, r.left, r.top - 10); tipPinned = true; t._skip = true; }
          else t._skip = false;
        }
      });
      t.onclick = function () {
        if (t._skip) { t._skip = false; return; }
        if (E.buyUpgrade(u.id)) { hideTip(); U.update(true); }
      };
    }
    return { u: u, node: t, cost: t.querySelector('.up-cost') };
  }

  function updateUpgrades(force) {
    var avail = [], bought = [], hiddenCount = 0, i, u;
    for (i = 0; i < D.upgrades.length; i++) {
      u = D.upgrades[i];
      if (S.upgrades[u.id]) bought.push(u);
      else if (E.upgradeAvailable(u)) avail.push(u);
      else hiddenCount++;
    }
    avail.sort(function (a, b) { return (a.cost || 0) - (b.cost || 0); });
    var sig = avail.map(function (x) { return x.id; }).join(',');
    if (sig !== upSig || force === 'rebuild') {
      upSig = sig;
      refs.upGrid.innerHTML = '';
      upTiles = avail.map(function (x) { var t = makeUpTile(x, false); refs.upGrid.appendChild(t.node); return t; });
    }
    var bsig = bought.length + '';
    if (bsig !== boughtSig || force === 'rebuild') {
      boughtSig = bsig;
      refs.upBought.innerHTML = '';
      bought.forEach(function (x) { refs.upBought.appendChild(makeUpTile(x, true).node); });
      refs.upBoughtTitle.style.display = bought.length ? '' : 'none';
      if (refs.upBoughtTitle._n !== bought.length) { refs.upBoughtTitle._n = bought.length; refs.upBoughtTitle.textContent = 'Gekauft (' + bought.length + ')'; }
    }
    var msg = avail.length ? '' : (hiddenCount ? 'Gerade nichts zu kaufen. Noch ' + hiddenCount + ' Upgrades warten auf ihren großen Auftritt.' : 'Alle Upgrades gekauft. Der Vorstand ist stolz.');
    if (avail.length && hiddenCount) msg = '';
    setText(refs.upEmpty, msg);
    refs.upEmpty.style.display = msg ? '' : 'none';
    for (i = 0; i < upTiles.length; i++) {
      var t = upTiles[i], c = Number(t.u.cost) || 0, can = S.gold >= c;
      toggle(t.node, 'afford', can); toggle(t.node, 'poor', !can);
      setText(t.cost, fmt(c));
    }
  }

  /* ---- Prestige ---- */
  function buildPrestige() {
    var p = el('div', 'panel'); p.dataset.panel = 'prestige';
    p.innerHTML =
      '<div class="presti">' +
      '<div class="presti-ico">💤</div><h3 class="presti-title">Der Jahrhundertschlaf</h3>' +
      '<p class="presti-text">Leg dich für 100 Jahre aufs Ohr. Während du schläfst, wird dein Konzern zur Legende – und du erhältst <b>Sagenruhm</b>. Jeder Punkt bringt dauerhaft <b>+5 % Gesamtproduktion und Klickwert</b>.</p>' +
      '<ul class="presti-list"><li><b>Zurückgesetzt:</b> Gold, Generatoren, Upgrades, Lauf-Verdienst</li><li><b>Behalten:</b> Erfolge, Sagenruhm, Statistik, Gesamtverdienst</li></ul>' +
      '<div class="presti-box"><div class="presti-small">Bisheriger Sagenruhm</div><div class="presti-have" id="pr-have">0</div><div class="presti-small" id="pr-bonus">Bonus: +0 %</div></div>' +
      '<div class="presti-preview"><div class="presti-small">Bei einem Schlaf jetzt</div><div class="presti-gain" id="pr-gain">+0 Sagenruhm</div></div>' +
      '<div class="presti-progress"><div class="presti-bar"><i id="pr-bar"></i></div><div class="presti-small" id="pr-next"></div></div>' +
      '<button class="btn btn-gold btn-big" id="pr-btn" type="button">💤 Jahrhundertschlaf antreten</button>' +
      '<p class="presti-formula">Formel: ⌊√(Gesamtverdienst ÷ 1 Mrd.)⌋ − bisheriger Sagenruhm</p>' +
      '</div>';
    refs.panels.appendChild(p);
    refs.prHave = p.querySelector('#pr-have');
    refs.prBonus = p.querySelector('#pr-bonus');
    refs.prGain = p.querySelector('#pr-gain');
    refs.prBar = p.querySelector('#pr-bar');
    refs.prNext = p.querySelector('#pr-next');
    refs.prBtn = p.querySelector('#pr-btn');
    refs.prBtn.onclick = function () {
      var g = E.prestigeGain();
      if (g < 1) return;
      U.confirm('Jahrhundertschlaf antreten?',
        'Du erhältst <b>+' + fmtInt(g) + ' Sagenruhm</b> (+' + fmt(g * 5, 0) + ' % Produktion und Klick). Gold, Generatoren und Upgrades werden zurückgesetzt. Erfolge und Statistik bleiben.',
        'Schlafen gehen', function () {
          if (E.doPrestige()) {
            DH.S.save();
            U.refreshAll();
            U.toast('<span class="toast-ico">💤</span><div><b>Du erwachst!</b><br>+' + fmtInt(g) + ' Sagenruhm. Der Konzern wartet.</div>', 'toast-gold', 5500);
          }
        });
    };
  }
  function updatePrestige() {
    var gain = E.prestigeGain();
    setText(refs.prHave, fmtInt(S.sagenruhm));
    setText(refs.prBonus, 'Bonus: +' + fmt(S.sagenruhm * 5, 0) + ' % Produktion und Klick');
    setText(refs.prGain, '+' + fmtInt(gain) + ' Sagenruhm');
    toggle(refs.prGain, 'zero', gain < 1);
    var target = E.prestigeNextTarget();
    var prevTarget = Math.pow(S.sagenruhm + gain, 2) * 1e9;
    var pr = target > prevTarget ? clamp01((S.totalEarned - prevTarget) / (target - prevTarget)) : 0;
    var w = Math.round(pr * 1000) / 10 + '%';
    if (refs.prBar._w !== w) { refs.prBar._w = w; refs.prBar.style.width = w; }
    setText(refs.prNext, 'Nächster Punkt bei ' + fmt(target) + ' Gold Gesamtverdienst');
    refs.prBtn.disabled = gain < 1;
    toggle(refs.prBtn, 'locked', gain < 1);
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---- Optionen ---- */
  function buildOptions() {
    var p = el('div', 'panel'); p.dataset.panel = 'options';
    p.innerHTML =
      '<div class="opt">' +
      '<h4 class="sub-title">Ton</h4><button class="btn" id="op-mute" type="button"></button>' +
      '<h4 class="sub-title">Speichern</h4><div class="opt-row"><button class="btn" id="op-save" type="button">💾 Jetzt speichern</button><span class="opt-note" id="op-saved"></span></div>' +
      '<h4 class="sub-title">Export / Import</h4>' +
      '<div class="opt-row"><button class="btn" id="op-export" type="button">📤 Exportieren</button><button class="btn" id="op-import" type="button">📥 Importieren</button></div>' +
      '<textarea id="op-text" rows="4" spellcheck="false" placeholder="Spielstand-Text hier einfügen (Import) oder hier kopieren (Export)"></textarea>' +
      '<h4 class="sub-title">Gefahrenzone</h4><button class="btn btn-danger" id="op-reset" type="button">🗑️ Alles zurücksetzen</button>' +
      '<p class="opt-note">Drachenhort AG v0.1 · Autosave alle 15 Sekunden</p></div>';
    refs.panels.appendChild(p);
    var mute = p.querySelector('#op-mute');
    refs.opMute = mute;
    mute.onclick = function () { toggleMute(); };
    p.querySelector('#op-save').onclick = function () {
      DH.S.save();
      p.querySelector('#op-saved').textContent = 'Gespeichert um ' + new Date().toLocaleTimeString('de-DE');
    };
    var ta = p.querySelector('#op-text');
    p.querySelector('#op-export').onclick = function () {
      ta.value = DH.S.exportText();
      ta.focus(); ta.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () { U.toast('<span class="toast-ico">📋</span><div>Spielstand in die Zwischenablage kopiert.</div>'); }, function () { /* egal */ });
      }
    };
    p.querySelector('#op-import').onclick = function () {
      var txt = ta.value;
      if (!txt.trim()) { U.toast('<span class="toast-ico">⚠️</span><div>Zuerst den Spielstand-Text einfügen.</div>'); return; }
      U.confirm('Spielstand importieren?', 'Der aktuelle Spielstand wird überschrieben.', 'Importieren', function () {
        if (DH.S.importText(txt)) { U.toast('<span class="toast-ico">✅</span><div>Spielstand importiert.</div>'); ta.value = ''; }
        else U.toast('<span class="toast-ico">⚠️</span><div>Das war kein gültiger Spielstand.</div>');
      }, true);
    };
    p.querySelector('#op-reset').onclick = function () {
      U.confirm('Wirklich alles löschen?', 'Gold, Sagenruhm, Erfolge – <b>alles</b> wird unwiderruflich gelöscht.', 'Ja, löschen', function () {
        DH.S.reset();
        U.toast('<span class="toast-ico">🗑️</span><div>Neustart. Der Hort ist leer.</div>');
      }, true);
    };
  }

  function toggleMute() {
    S.settings.mute = !S.settings.mute;
    updateMuteBtns();
    DH.S.save();
  }
  function updateMuteBtns() {
    var m = S.settings.mute;
    refs.btnMute.textContent = m ? '🔇' : '🔊';
    if (refs.opMute) refs.opMute.textContent = m ? '🔇 Ton ist aus – einschalten' : '🔊 Ton ist an – ausschalten';
  }

  /* ================= Bonus-Objekt 💎 ================= */
  function spawnGem() {
    removeGem();
    var o = E.bonus.obj;
    if (!o) return;
    var b = el('button', 'gem', '💎');
    b.type = 'button';
    b.setAttribute('aria-label', 'Funkelnder Edelstein');
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      var r = E.bonusClick();
      if (r) {
        var rect = refs.hort.getBoundingClientRect();
        DH.fx.burst(gem ? gem.x + 24 : rect.width / 2, gem ? gem.y + 24 : rect.height / 2, 14);
        if (r.gain > 0) DH.fx.popup(gem ? gem.x + 24 : rect.width / 2, gem ? gem.y : 60, '+' + fmt(r.gain), true);
      }
      U.update(true);
    });
    refs.bonusLayer.appendChild(b);
    var w = refs.bonusLayer.clientWidth || 300, h = refs.bonusLayer.clientHeight || 300;
    var fromLeft = Math.random() < 0.5;
    gem = {
      el: b, seq: o.seq, w: 52,
      x: fromLeft ? -50 : w + 10, y: h * (0.12 + Math.random() * 0.35),
      vx: (fromLeft ? 1 : -1) * (40 + Math.random() * 40), vy: 0, t: Math.random() * 6
    };
    gem.baseY = gem.y;
    U.toast('<span class="toast-ico">💎</span><div><b>Ein Edelstein funkelt!</b><br>Schnell fangen, bevor er verschwindet.</div>', '', 3500);
  }
  function removeGem() {
    if (gem && gem.el && gem.el.parentNode) gem.el.parentNode.removeChild(gem.el);
    gem = null;
  }
  function moveGem(dt) {
    var o = E.bonus.obj;
    if (!gem) { if (o) spawnGem(); return; }
    if (!o) { removeGem(); return; }
    var w = refs.bonusLayer.clientWidth || 300, h = refs.bonusLayer.clientHeight || 300;
    gem.t += dt;
    gem.x += gem.vx * dt;
    var maxX = Math.max(0, w - gem.w);
    if (!gem.entered && gem.x >= 0 && gem.x <= maxX) gem.entered = true;
    if (gem.entered) {
      if (gem.x > maxX) { gem.x = maxX; gem.vx = -Math.abs(gem.vx); }
      else if (gem.x < 0) { gem.x = 0; gem.vx = Math.abs(gem.vx); }
    }
    gem.baseY = clamp(gem.baseY + Math.sin(gem.t * 0.7) * 12 * dt, 10, h * 0.6);
    gem.y = gem.baseY + Math.sin(gem.t * 2.2) * 14;
    gem.el.style.transform = 'translate(' + gem.x.toFixed(1) + 'px,' + gem.y.toFixed(1) + 'px)';
    gem.el.classList.toggle('fading', o.ttl < 3);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---- Effekt-Anzeige ---- */
  function updateEffects() {
    var act = E.bonus.active, now = Date.now(), sig = act.map(function (a) { return a.id; }).join(',');
    if (sig !== effSig) {
      effSig = sig;
      refs.effects.innerHTML = '';
      act.forEach(function (a) {
        var c = el('div', 'eff', '<span class="eff-ico">' + esc(a.icon || '💎') + '</span><span class="eff-name">' + esc(a.name) + '</span><span class="eff-time"></span><i class="eff-bar"></i>');
        c.dataset.id = a.id;
        refs.effects.appendChild(c);
      });
    }
    var chips = refs.effects.children;
    for (var i = 0; i < chips.length && i < act.length; i++) {
      var a = act[i], left = Math.max(0, (a.until - now) / 1000);
      setText(chips[i].querySelector('.eff-time'), Math.ceil(left) + ' s');
      var bar = chips[i].querySelector('.eff-bar'), w = clamp(left / (a.duration || 1), 0, 1) * 100 + '%';
      if (bar._w !== w) { bar._w = w; bar.style.width = w; }
    }
  }

  /* ================= Ticker ================= */
  function nextHeadline() {
    var th = (E.epoch() || {}).theme || 'cave';
    var list = (D.news && D.news[th]) || [];
    if (!list.length) list = ['Drachenkurier: Heute keine Neuigkeiten – der Drache hat die Redaktion gefressen.'];
    var h = list[Math.floor(Math.random() * list.length)], tries = 0;
    while (h === lastHeadline && list.length > 1 && tries++ < 6) h = list[Math.floor(Math.random() * list.length)];
    lastHeadline = h;
    var t = refs.tickerText, track = t.parentNode;
    t.textContent = h + '    ✦    ';
    t.style.animation = 'none';
    void t.offsetWidth;
    var tw = track.clientWidth || 400;
    t.style.setProperty('--tw', tw + 'px');
    var dur = Math.max(14, (tw + t.offsetWidth) / 60);
    t.style.animation = 'tick ' + dur.toFixed(1) + 's linear 1';
  }

  /* ================= Frame / Update ================= */
  U.onHortClick = function (x, y) {
    var v = E.click();
    DH.fx.burst(x, y, 4 + Math.floor(Math.random() * 4));
    DH.fx.popup(x, y, '+' + fmt(v, v < 10 ? 1 : 0));
    DH.fx.wobble();
    DH.audio.coin();
    refs.hint.classList.add('gone');
  };

  U.frame = function (dt) {
    // rollender Goldzaehler
    var g = S.gold;
    var diff = g - dispGold;
    if (Math.abs(diff) < 0.5 || Math.abs(diff) < g * 1e-6) dispGold = g;
    else dispGold += diff * Math.min(1, dt * 9);
    var txt = fmt(dispGold, 0);
    if (txt !== lastGoldText) { lastGoldText = txt; refs.goldCount.textContent = txt; }
    moveGem(dt);
  };

  U.update = function (force) {
    if (!refs.goldCount) return;
    var i;
    setText(refs.gps, fmt(E.gps, 2) + ' pro Sekunde' + (E.tempProd > 1 ? ' 🔥' : ''));
    setText(refs.clickVal, 'Klick: +' + fmt(E.clickValue(), 1));
    toggle(refs.goldbox, 'boost', E.tempProd > 1 || E.tempClick > 1);

    // Epoche / Theme
    var ei = E.epochIndex();
    if (ei !== epochIdx) {
      var ep = D.epochs[ei] || {};
      document.body.classList.remove('theme-cave', 'theme-bank', 'theme-tower');
      document.body.classList.add('theme-' + (ep.theme || 'cave'));
      setText(refs.epochName, ep.name || '');
      if (epochIdx >= 0 && ei > epochIdx) {
        U.toast('<span class="toast-ico">🏛️</span><div><b>Neue Epoche!</b><br>' + esc(ep.name || '') + '</div>', 'toast-gold', 5500);
      }
      epochIdx = ei;
    }

    // Tab-Badges: kaufbare Dinge leuchten
    var canUp = false;
    for (i = 0; i < upTiles.length; i++) { if (S.gold >= (Number(upTiles[i].u.cost) || 0)) { canUp = true; break; } }
    var canGen = false;
    for (i = 0; i < genCards.length; i++) { if (genCards[i].node.classList.contains('afford')) { canGen = true; break; } }
    toggle(TABS[0].btn, 'glow', canGen);
    toggle(TABS[1].btn, 'glow', canUp);
    toggle(TABS[2].btn, 'glow', E.prestigeGain() >= 1);

    updateEffects();
    updateGens(force === 'rebuild');
    updateUpgrades(force === 'rebuild' ? 'rebuild' : undefined);
    updatePrestige();

    // Statistik + Erfolge
    for (i = 0; i < statRows.length; i++) setText(statRows[i].dd, statRows[i].fn());
    var got = 0;
    for (i = 0; i < achTiles.length; i++) {
      var has = !!S.achievements[achTiles[i].a.id];
      if (has) got++;
      toggle(achTiles[i].node, 'got', has);
    }
    setText(refs.achCount, got + ' / ' + achTiles.length);
    refreshTip();
  };

  U.refreshAll = function () {
    S = DH.state;
    dispGold = S.gold;
    lastGoldText = '';
    epochIdx = -1;
    removeGem();
    updateMuteBtns();
    hideTip();
    U.update('rebuild');
  };

  /* ================= Init ================= */
  U.init = function () {
    E = DH.eco; D = DH.DATA; S = DH.state;
    fmt = DH.fmt; fmtInt = DH.fmtInt; esc = DH.esc;
    refs.tabs = $('tabs'); refs.panels = $('panels'); refs.left = $('left');
    refs.toasts = $('toasts'); refs.modalRoot = $('modal-root'); refs.tooltip = $('tooltip');
    refs.goldCount = $('gold-count'); refs.gps = $('gps'); refs.clickVal = $('click-val');
    refs.goldbox = $('goldbox'); refs.effects = $('effects'); refs.hort = $('hort');
    refs.bonusLayer = $('bonus-layer'); refs.hint = $('hort-hint');
    refs.epochName = $('epoch-name'); refs.btnMute = $('btn-mute');
    refs.tickerText = $('ticker-text');

    buildTabs();
    buildLeft();
    buildGens();
    buildUpgrades();
    buildPrestige();
    buildOptions();
    initTooltips();

    refs.btnMute.onclick = toggleMute;
    $('btn-save').onclick = function () { DH.S.save(); U.toast('<span class="toast-ico">💾</span><div>Gespeichert.</div>', '', 1800); };
    refs.tickerText.addEventListener('animationend', nextHeadline);
    window.addEventListener('resize', function () {
      if (!isMobile() && (tab === '' || tab === 'stats')) U.setTab('gens');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { U.closeModal(); hideTip(); } });

    DH.on('achievement', function (a) {
      U.toast('<span class="toast-ico">' + esc(a.icon || '🏅') + '</span><div><b>Erfolg: ' + esc(a.name) + '</b><br>' + esc(a.desc || '') + '</div>', 'toast-gold', 5000);
    });
    DH.on('bonusspawn', function () { spawnGem(); });
    DH.on('bonusgone', function () { removeGem(); });
    DH.on('bonus', function (r) {
      var ef = r.effect || {};
      var msg = r.gain > 0 ? '+' + fmt(r.gain) + ' Gold sofort!' : esc(ef.desc || '');
      U.toast('<span class="toast-ico">' + esc(ef.icon || '💎') + '</span><div><b>' + esc(ef.name || 'Bonus') + '</b><br>' + msg + '</div>', 'toast-gold', 5000);
    });
    DH.on('statereplaced', function () { U.refreshAll(); });

    dispGold = S.gold;
    updateMuteBtns();
    U.setTab(isMobile() ? '' : 'gens');
    U.update('rebuild');
    nextHeadline();
  };
})();
