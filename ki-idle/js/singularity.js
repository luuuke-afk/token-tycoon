/* Token Tycoon - singularity.js: Singularitaet (2. Prestige-Ebene), Kerne, Kern-Perks (Exit-Tab) */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var S = KI.singularity = {};
  var ui = null;

  function D() { return (KI.DATA && KI.DATA.singularity) || {}; }
  function st() { return KI.state; }
  function fmt(n, d) { return KI.fmt ? KI.fmt(n, d) : String(n); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function num(v, d) { v = Number(v); return isFinite(v) && v > 0 ? v : d; }
  function perks() { return (KI.DATA && Array.isArray(KI.DATA.corePerks)) ? KI.DATA.corePerks : []; }
  function pick(a, fb) { return Array.isArray(a) && a.length ? a[Math.floor(Math.random() * a.length)] : fb; }

  S.cfg = function () {
    var d = D();
    return { min: num(d.minInvestors, 2000), div: num(d.div, 24), exp: num(d.exp, 1), bonus: num(d.coreBonus, 30) };
  };
  S.perks = perks;
  S.hasPerk = function (id) { return !!(st().corePerks && st().corePerks[id]); };
  /** Investoren inkl. dem, was ein Exit jetzt noch gutschreiben wuerde. */
  S.inv = function () { return st().investors + KI.eco.prestigeGain(); };
  /** Anteil der Investoren, der die Singularitaet ueberlebt. */
  S.keepFrac = function () {
    var d = D(), a = d.keepBySg, v;
    if (Array.isArray(a) && a.length) v = Number(a[Math.min(Math.max(0, Math.floor((st() && st().singularities) || 0)), a.length - 1)]);
    else v = Number(d.keepInvestors);
    if (isFinite(v) && v >= 0 && v <= 1) return v;
    v = Number(d.keepInvestors);
    return isFinite(v) && v >= 0 && v <= 1 ? v : 0.5;
  };
  S.keepCount = function () { return Math.floor(S.inv() * S.keepFrac()); };
  /** Kerne, die eine Singularitaet jetzt bringen wuerde. */
  S.gain = function () {
    var c = S.cfg(), inv = S.inv();
    if (inv < c.min) return 0;
    return Math.max(0, Math.floor(Math.pow(inv / c.div, c.exp)));
  };
  S.canDo = function () { return S.gain() >= 1; };
  /** Investoren, ab denen der naechste Kern dazukommt. */
  S.nextAt = function () {
    var c = S.cfg(), g = S.gain();
    return Math.max(c.min, Math.ceil(c.div * Math.pow(g + 1, 1 / c.exp)));
  };
  /** Sichtbar: freigeschaltet oder schon einmal ausgeloest. */
  S.unlocked = function () { var s = st(); return S.inv() >= S.cfg().min || (s.singularities || 0) > 0; };
  S.bonusPct = function () { return Math.round(S.cfg().bonus * (st().cores || 0) * 100); };
  S.canBuy = function (k) { return !!k && !S.hasPerk(k.id) && st().cores >= (Number(k.cost) || 0); };
  S.affordable = function () { var c = 0; perks().forEach(function (k) { if (S.canBuy(k)) c++; }); return c; };

  S.buyPerk = function (id) {
    var k = null; perks().forEach(function (x) { if (x.id === id) k = x; });
    if (!k || !S.canBuy(k)) return false;
    var s = st(), c = Number(k.cost) || 0;
    s.cores -= c; s.coresSpent = (s.coresSpent || 0) + c;
    s.corePerks[id] = true;
    KI.eco.invalidate();
    KI.eco.applyStartPerks();
    KI.emit('coreperk', { id: id, perk: k });
    return true;
  };

  function flash() {
    var f = h('div', 'sg-flash');
    document.body.appendChild(f);
    window.setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1600);
  }

  S.go = function () {
    var g = S.gain(), s = st();
    if (g < 1) return false;
    if (KI.S && KI.S.backup) KI.S.backup('singularity'); // v0.16: Sicherung vor dem Reset
    var E0 = KI.eco, pb = E0.prestigeBase(), pg = E0.prestigeGain();
    s.investors += pg; s.invBase = (s.invBase || 0) + pb; if (pg >= 1) s.prestigeCount++; // offene Exit-Investoren zaehlen mit
    var keep = S.keepCount();
    s.cores = (s.cores || 0) + g; s.coresTotal = (s.coresTotal || 0) + g;
    s.singularities = (s.singularities || 0) + 1;
    s.investors = keep; s.invBase = 0; s.sgBase = s.totalEarned;        // Anteil bleibt, Investoren-Kurve startet neu (kein Sprung)
    s.research = {}; s.fp = 0; s.deco = {};                              // Forschung und Deko werden zurueckgesetzt
    KI.eco.resetRun(null, { noGain: true, silent: true });               // Lauf-Reset wie beim Exit (Erfolge, Skins, Belohnungen, Kerne bleiben)
    flash();
    var head = pick(D().headlines, 'Singularity reached: the company starts over, only smarter.');
    if (KI.ui) { if (KI.ui.toast) KI.ui.toast('SINGULARITY! +' + g + ' cores. ' + head, 'paper'); if (KI.ui.pushNews) KI.ui.pushNews(head); }
    if (KI.audio) { if (KI.audio.prestige) KI.audio.prestige(); else if (KI.audio.achieve) KI.audio.achieve(); }
    KI.emit('singularity', { gain: g });
    return g;
  };

  /* ---------- UI (im Exit-Tab) ---------- */
  S.build = function (p) {
    ui = {};
    var d = D(), c = h('div', 'card exit sg-card');
    c.appendChild(h('div', 'lv-name', d.title || 'SINGULARITY'));
    c.appendChild(h('div', 'ai-desc', d.desc || 'The second prestige layer: investors, research and office decor are traded for singularity cores.'));
    var ul = h('ul', 'exit-list');
    ['', 'Stays: achievements, challenge rewards, skins, stats, cores and core perks.', 'Every unspent core: +' + Math.round(S.cfg().bonus * 100) + '% revenue.'].forEach(function (t, i) { var li = h('li', '', t); if (i === 0) ui.keepLi = li; ul.appendChild(li); });
    c.appendChild(ul);
    var kv = h('div', 'kv');
    function kvRow(label) { var r = h('div', 'kv-row'), v = h('div', 'kv-v', ''); r.appendChild(h('div', 'kv-k', label)); r.appendChild(v); kv.appendChild(r); return v; }
    ui.inv = kvRow('Investors (required: ' + S.cfg().min + ')');
    ui.gain = kvRow('Cores on singularity');
    ui.next = kvRow('Next core at');
    ui.have = kvRow('Cores available');
    ui.count = kvRow('Singularities so far');
    c.appendChild(kv);
    ui.btn = h('button', 'btn gold', ''); ui.btn.type = 'button';
    ui.btn.addEventListener('click', function () {
      var g = S.gain();
      if (g < 1) { if (KI.audio) KI.audio.error(); return; }
      KI.ui.modal('!!! SINGULARITY !!!', [
        h('div', 'sg-warn', 'WARNING: IRREVERSIBLE'),
        String(d.warn || 'Everything is reset: money, AIs, upgrades, CEOs, company level, portfolio, research and office decor ({keep}% of investors stay).').replace(/\{keep\}/g, Math.round(S.keepFrac() * 100)),
        Math.round(S.keepFrac() * 100) + '% of your investors stay: ' + S.keepCount() + ' of ' + S.inv() + '. Pending exit investors are credited first.',
        'You receive ' + g + ' singularity ' + KI.pl(g, 'core') + '. Achievements, challenge rewards, skins, stats and core perks stay.'
      ], [{ label: 'Cancel' }, { label: 'Trigger singularity', cls: 'red', fn: function () { S.go(); KI.ui.update(); } }]);
    });
    c.appendChild(ui.btn);
    p.appendChild(c);
    ui.perkBox = h('div', '');
    ui.perkBox.appendChild(h('div', 'section', 'CORE PERKS'));
    ui.perkNote = h('div', 'note', '');
    ui.perkBox.appendChild(ui.perkNote);
    var g = h('div', 'perk-grid'); ui.perks = {};
    perks().forEach(function (k) {
      var b = h('button', 'perk'); b.type = 'button';
      var hd = h('div', 'perk-head'), ic = h('span', 'perk-ico', k.icon || '*'), nm = h('span', 'perk-name', k.name || k.id);
      hd.appendChild(ic); hd.appendChild(nm);
      var ds = h('div', 'perk-desc', k.desc || (KI.eco ? KI.eco.effectText(k.effect) : '')), cs = h('div', 'perk-cost', '');
      b.appendChild(hd); b.appendChild(ds); b.appendChild(cs);
      b.addEventListener('click', function () {
        var ok = S.buyPerk(k.id);
        if (ok) { KI.ui.toast('Core perk: ' + (k.name || k.id), 'gold'); if (KI.audio && KI.audio.upgrade) KI.audio.upgrade(); }
        else if (KI.audio) KI.audio.error();
        KI.ui.update();
      });
      g.appendChild(b); ui.perks[k.id] = { root: b, cs: cs, k: k };
    });
    if (!perks().length) g.appendChild(h('div', 'note', 'No core perks loaded yet.'));
    ui.perkBox.appendChild(g);
    p.appendChild(ui.perkBox);
  };

  S.update = function () {
    if (!ui) return;
    var s = st(), g = S.gain(), un = S.unlocked();
    setT(ui.keepLi, 'Resets: everything an exit resets, plus research and office decor. ' + Math.round(S.keepFrac() * 100) + '% of your investors stay.');
    setT(ui.inv, S.inv() + ' / ' + S.cfg().min + '  (' + S.keepCount() + ' stay)');
    setT(ui.gain, '+' + g);
    setT(ui.next, S.nextAt() + ' investors (now ' + S.inv() + ')');
    setT(ui.have, (s.cores || 0) + '  (revenue +' + S.bonusPct() + '%)');
    setT(ui.count, String(s.singularities || 0));
    setT(ui.btn, g >= 1 ? 'SINGULARITY  (+' + g + ' cores)' : (un ? 'Not enough investors' : 'Locked: ' + S.cfg().min + ' investors'));
    var dis = g < 1; if (ui.btn._d !== dis) { ui.btn._d = dis; ui.btn.disabled = dis; ui.btn.classList.toggle('off', dis); }
    var showPerks = un || (s.cores || 0) > 0 || (s.coresSpent || 0) > 0;
    ui.perkBox.style.display = showPerks ? '' : 'none';
    if (!showPerks) return;
    setT(ui.perkNote, 'Available cores: ' + (s.cores || 0) + '. Spending them lowers the passive revenue bonus.');
    for (var id in ui.perks) {
      var o = ui.perks[id], got = S.hasPerk(id), can = S.canBuy(o.k);
      setT(o.cs, got ? 'BOUGHT ✔' : (Number(o.k.cost) || 0) + ' core' + ((Number(o.k.cost) || 0) === 1 ? '' : 's'));
      o.root.classList.toggle('got', got);
      o.root.classList.toggle('can', can);
      o.root.classList.toggle('dear', !got && !can);
    }
  };
})();
