/* Token Tycoon - online.js (v0.20): Login, Cloud-Spielstand, Bestenliste. Nutzt die API des eigenen Servers (../serve.js, /api/...).
 * Ohne API (file://, Server ohne /api, Netzfehler) bleibt alles unsichtbar und das Spiel laeuft wie vorher.
 * Nie ohne Wahl ueberschreiben: weicht der Cloud-Stand vom Geraet ab, fragt ein Modal (Use cloud save / Keep this device). */
(function () {
  'use strict';
  var KI = window.KI = window.KI || {};
  var O = KI.online = {};
  var LSKEY = 'token_tycoon_online_v1';
  var AUTO_MS = 120000, GAP_MS = 20000, LB_MS = 120000, BOARDS = [
    { id: 'earned', label: 'Earnings', title: 'Lifetime earnings' }, { id: 'investors', label: 'Investors', title: 'Investors' },
    { id: 'ctx', label: 'Context', title: 'Context Window' }, { id: 'ach', label: 'Achiev.', title: 'Achievements' },
    { id: 'feuds', label: 'Rivals', title: 'Rivals beaten' }
  ];
  O.BOARDS = BOARDS;

  var S = { avail: false, checked: false, user: null, cloud: null, flagged: false, status: '', statusT: 0, busy: false, nextOk: 0, conflict: null, deferred: false, blocked: '', lastErr: '', lastSyncT: 0, adopting: false };
  var known = { name: '', rev: 0, sig: '', t: 0 };
  var lb = { board: 'earned', rows: null, me: null, total: 0, err: '', loading: false, t: 0, title: '' };
  var optUi = null, hqUi = null, timers = [];
  O.state = S; O.lb = lb;

  function $(id) { return document.getElementById(id); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function setT(el, v) { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } }
  function show(el, on) { on = !!on; if (el._shown !== on) { el._shown = on; el.style.display = on ? '' : 'none'; } }
  function btn(txt, cls, fn) { var b = h('button', 'btn ' + (cls || ''), txt); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function toast(t, k) { if (KI.ui && KI.ui.toast) KI.ui.toast(t, k); }
  function st() { return KI.state; }
  function modalRoot() { return $('modal-root'); }
  function modalOpen() { var r = modalRoot(); return !!(r && r.firstChild); }
  function closeModal() { var r = modalRoot(); if (r) r.innerHTML = ''; }
  function lsGet() { try { return window.localStorage.getItem(LSKEY); } catch (e) { return null; } }
  function lsSet(v) { try { window.localStorage.setItem(LSKEY, v); } catch (e) { /* egal */ } }

  function loadKnown() {
    var o = null; try { o = JSON.parse(lsGet() || 'null'); } catch (e) { o = null; }
    known = o && typeof o === 'object' ? { name: String(o.name || ''), rev: Math.floor(Number(o.rev) || 0), sig: String(o.sig || ''), t: Number(o.t) || 0 } : { name: '', rev: 0, sig: '', t: 0 };
  }
  function saveKnown() { lsSet(JSON.stringify(known)); }
  O.loadKnown = loadKnown;
  function knownRev() { return S.user && known.name.toLowerCase() === S.user.name.toLowerCase() ? known.rev : 0; }
  function setKnown(rev, sig) { known = { name: S.user ? S.user.name : '', rev: rev, sig: sig == null ? known.sig : sig, t: Date.now() }; saveKnown(); S.lastSyncT = known.t; }

  /* ---------- HTTP ---------- */
  /** Ruft die API auf. Gibt immer ein Promise zurueck, das nie ablehnt: { status (0 = Netzfehler), json, headers }. */
  function call(method, path, body, extra) {
    var opts = { method: method, credentials: 'same-origin', headers: { 'X-TT': '1' }, cache: 'no-store' };
    if (method !== 'GET') { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body == null ? {} : body); }
    if (extra && extra.keepalive && opts.body && opts.body.length < 60000) opts.keepalive = true;
    var f = window.fetch;
    if (typeof f !== 'function') return Promise.resolve({ status: 0, json: null });
    var p;
    try { p = f.call(window, '/api' + path, opts); } catch (e) { return Promise.resolve({ status: 0, json: null }); }
    return Promise.resolve(p).then(function (res) {
      var retry = res.headers && res.headers.get ? Number(res.headers.get('Retry-After')) : 0;
      return res.json().then(function (j) { return { status: res.status, json: j, retry: retry || 0 }; }, function () { return { status: res.status, json: null, retry: retry || 0 }; });
    }, function () { return { status: 0, json: null }; });
  }
  O._call = call;

  /* ---------- Start ---------- */
  O.init = function () {
    loadKnown();
    buildHq();
    var proto = ''; try { proto = String(window.location && window.location.protocol); } catch (e) { proto = ''; }
    if (!/^https?:$/.test(proto) || typeof window.fetch !== 'function') { S.checked = true; render(); return Promise.resolve(false); }
    timers.push(window.setInterval(tick, 1000));
    window.addEventListener('beforeunload', function () { O.flush(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) O.flush(); });
    ['prestige', 'singularity'].forEach(function (ev) { KI.on(ev, function () { soon(); }); });
    KI.on('statereplaced', function () { if (!S.adopting) soon(); });
    return O.recheck();
  };
  /** API pruefen (GET /api/me). */
  O.recheck = function () {
    return call('GET', '/me').then(function (r) {
      S.checked = true; S.blocked = '';
      if (r.status === 503 && r.json && (r.json.code === 'locked' || r.json.code === 'broken')) { S.avail = false; S.user = null; S.cloud = null; S.blocked = String(r.json.error || 'Online features are not available right now.'); }
      else if (r.status === 200 && r.json && r.json.ok === true && Object.prototype.hasOwnProperty.call(r.json, 'user')) {
        S.avail = true; applyMe(r.json);
      } else { S.avail = false; S.user = null; S.cloud = null; }
      render();
      if (S.avail && S.user) checkCloud(S.cloud);
      if (S.avail && lb.rows == null && !lb.loading && viewIsHq()) O.loadBoard();
      return S.avail;
    });
  };
  function applyMe(j) {
    S.user = j.user && j.user.name ? { name: String(j.user.name) } : null;
    S.cloud = S.user && j.save ? j.save : null;
    S.flagged = !!(S.cloud && S.cloud.flagged);
  }

  /* ---------- Auswahl bei abweichendem Cloud-Stand ---------- */
  function sigOf() {
    var s = st(), o = {}, k;
    for (k in s) if (k !== 'lastSave' && k !== 'market' && k !== 'hist') o[k] = s[k];
    try { return KI.S.sum32(JSON.stringify(o)); } catch (e) { return ''; }
  }
  function hasProgress() { var s = st(); return !!(s && (s.totalEarned > 0 || s.cycles > 0)); }
  function sameInfo(a, b) {
    if (!a || !b) return false;
    var ea = Number(a.earned) || 0, eb = Number(b.earned) || 0;
    return Math.abs(ea - eb) <= Math.max(1, 1e-9 * Math.max(ea, eb)) && (a.level | 0) === (b.level | 0) && (a.inv | 0) === (b.inv | 0);
  }
  /** Nach Login/Seitenstart: Cloud-Stand vs. Geraet. Gleich -> still synchron; sonst Auswahl (nie ohne Wahl ueberschreiben). */
  function checkCloud(meta) {
    if (!S.user || !meta) return;
    var rev = knownRev();
    // dieses Geraet ist auf dem Stand der Cloud – ausser der lokale Stand ist leer, die Cloud aber nicht (Chef: Spielstand verloren/geleert, Sync-Merker blieb)
    var ci = meta.info || {}, cloudHas = (Number(ci.earned) || 0) > 0 || (ci.level | 0) > 0 || (ci.inv | 0) > 0;
    if (rev === meta.rev && (hasProgress() || !cloudHas)) return;
    var dev = KI.S.infoOf(st()); dev.playTime = st().playTime;
    if (hasProgress() && sameInfo(dev, meta.info)) { setKnown(meta.rev, sigOf()); return; }
    S.conflict = { meta: meta, shown: false }; S.deferred = false;
  }
  function describe(i, t) {
    var wrap = h('div', 'wb-grid');
    function row(k, v, cls) { var r = h('div', 'wb-row'); r.appendChild(h('span', 'wb-k', k)); r.appendChild(h('span', 'wb-v' + (cls ? ' ' + cls : ''), v)); wrap.appendChild(r); }
    i = i || {};
    row('Money', KI.fmt(i.money || 0), 'gold');
    row('Level', String((i.level || 0) + 1));
    row('Investors', KI.fmtInt(i.inv || 0));
    row('Play time', KI.fmtTime(i.playTime || 0));
    row('Saved', t ? new Date(t).toLocaleString() : '-');
    return wrap;
  }
  function conflictFree() {
    if (modalOpen()) return false;
    if (KI.chron && KI.chron.free && !KI.chron.free()) return false;
    if (KI.chron && KI.chron.busy && KI.chron.busy()) return false;
    if (KI.deals && KI.deals.busy && KI.deals.busy()) return false;
    return true;
  }
  function showConflict() {
    var c = S.conflict; if (!c || !KI.ui || !KI.ui.modal) return;
    var dev = KI.S.infoOf(st()); dev.playTime = st().playTime;
    c.shown = true;
    var title = h('p', 'modal-text', 'The cloud save for ' + S.user.name + ' differs from this device. Nothing is overwritten until you choose.');
    var l1 = h('div', 'section', 'CLOUD'), l2 = h('div', 'section', 'THIS DEVICE');
    KI.ui.modal('Cloud save found', [title, l1, describe(c.meta.info, c.meta.t), l2, describe(dev, st().lastSave)], [
      { label: 'Keep this device', fn: function () { chooseKeep(); } },
      { label: 'Use cloud save', cls: 'gold', fn: function () { chooseCloud(); } }
    ]);
  }
  function chooseKeep() {
    var c = S.conflict; if (!c) return;
    S.conflict = null; S.deferred = false;
    setKnown(c.meta.rev, ''); // Revision bestaetigt: der naechste Sync ersetzt die Cloud durch dieses Geraet
    toast('Keeping this device. The cloud save is replaced on the next sync.');
    soon();
    render();
  }
  function chooseCloud() {
    var c = S.conflict; if (!c) return;
    call('GET', '/save').then(function (r) {
      if (r.status !== 200 || !r.json || !r.json.save) { toast('Could not load the cloud save.'); S.conflict = { meta: c.meta, shown: false }; S.deferred = true; render(); return; }
      S.conflict = null; S.deferred = false;
      S.adopting = true;
      try {
        KI.S.backup('cloud');                 // lokales Backup (bestehendes System), danach erst uebernehmen
        KI.state = KI.S.normalize(r.json.save);
        KI.state.lastSave = Date.now();
        KI.S.save();
        KI.emit('statereplaced');
      } finally { S.adopting = false; }
      setKnown(r.json.meta.rev, sigOf());
      S.cloud = r.json.meta;
      toast('Cloud save loaded. Your old game is in the backups.', 'gold');
      render();
    });
  }
  /** Manuell erneut anbieten (Options-Knopf nach Esc). */
  O.resolve = function () { if (S.conflict) { S.conflict.shown = false; S.deferred = false; } };

  /* ---------- Sync ---------- */
  var soonT = 0;
  function soon() { soonT = Date.now() + 1500; }
  function canSync(force) {
    if (!S.avail || !S.user || S.busy || S.conflict) return false;
    if (!hasProgress()) return false;
    if (Date.now() < S.nextOk) return false;
    if (!force && knownRev() === 0 && S.cloud) return false;   // unbekannte Revision, Cloud existiert: erst die Auswahl
    return true;
  }
  /** Spielstand hochladen. reason: 'auto' | 'manual' | 'event'. Gibt ein Promise zurueck ({ ok, ... }). */
  O.sync = function (reason) {
    var manual = reason === 'manual';
    if (!canSync(manual)) { if (manual) { if (S.conflict) { O.resolve(); return Promise.resolve({ ok: false, why: 'conflict' }); } toast(S.user ? (hasProgress() ? 'Sync not possible right now.' : 'Nothing to sync yet.') : 'Sign in first.'); } return Promise.resolve({ ok: false }); }
    var sig = sigOf();
    if (!manual && sig === known.sig && known.name === S.user.name) return Promise.resolve({ ok: true, skipped: true });
    if (manual && Date.now() < S.nextOk) return Promise.resolve({ ok: false });
    S.busy = true;
    KI.S.save();
    return call('PUT', '/save', { save: st(), rev: knownRev() }).then(function (r) {
      S.busy = false;
      if (r.status === 200 && r.json && r.json.ok) {
        setKnown(r.json.rev, sig); S.cloud = { rev: r.json.rev, t: r.json.t, info: KI.S.infoOf(st()), flagged: !!r.json.flagged }; S.cloud.info.playTime = st().playTime;
        S.flagged = !!r.json.flagged; S.lastErr = ''; S.nextOk = 0;
        if (manual) toast(S.flagged ? 'Synced, but this save is hidden from the leaderboard (values look implausible).' : 'Cloud save synced.', S.flagged ? '' : 'gold');
        else if (S.flagged && !S.flaggedToast) { S.flaggedToast = true; toast('Cloud save hidden from the leaderboard: values look implausible.'); }
        render(); return { ok: true, rev: r.json.rev };
      }
      if (r.status === 409 && r.json && r.json.code === 'conflict') { S.cloud = r.json.save || null; S.conflict = { meta: r.json.save, shown: false }; S.deferred = false; render(); return { ok: false, why: 'conflict' }; }
      if (r.status === 429) { S.nextOk = Date.now() + Math.max(1, r.retry || r.json && r.json.retryAfter || 20) * 1000; if (manual) toast('Please wait ' + Math.ceil((S.nextOk - Date.now()) / 1000) + ' s before syncing again.'); render(); return { ok: false, why: 'rate' }; }
      if (r.status === 401) { S.user = null; S.cloud = null; toast('You were signed out. Please sign in again.'); render(); return { ok: false, why: 'auth' }; }
      S.lastErr = r.status === 0 ? 'offline' : ((r.json && r.json.error) || 'error ' + r.status);
      S.nextOk = Date.now() + 30000;
      if (manual) toast('Sync failed: ' + S.lastErr);
      render(); return { ok: false, why: 'error' };
    });
  };
  /** Beim Schliessen/Verstecken: fetch mit keepalive, nur bei Aenderungen und ohne offene Auswahl. */
  O.flush = function () {
    if (!canSync(false) || Date.now() < S.nextOk) return false;
    var sig = sigOf();
    if (sig === known.sig && known.name === S.user.name) return false;
    KI.S.save();
    call('PUT', '/save', { save: st(), rev: knownRev() }, { keepalive: true }).then(function (r) { if (r.status === 200 && r.json && r.json.ok) setKnown(r.json.rev, sig); });
    return true;
  };

  /* ---------- Takt (1 s) ---------- */
  var lastAuto = Date.now();
  function viewIsHq() { return !!(KI.ui && KI.ui.view && KI.ui.view() === 'hq'); }
  function tick() {
    var now = Date.now();
    if (S.conflict && !S.conflict.shown && !S.deferred && conflictFree()) showConflict();
    else if (S.conflict && S.conflict.shown && !modalOpen() && !S.deferred) { S.deferred = true; render(); } // Esc ohne Wahl: spaeter ueber Options
    if (S.avail && S.user) {
      if (soonT && now >= soonT) { soonT = 0; O.sync('event'); }
      if (now - lastAuto >= AUTO_MS) { lastAuto = now; O.sync('auto'); }
    }
    if (S.avail && viewIsHq() && !lb.loading && (lb.rows == null || now - lb.t > LB_MS)) O.loadBoard();
    updateTexts();
  }
  O.tick = tick;

  /* ---------- Konto: Dialoge ---------- */
  function overlay(title, nodes, buttons) {
    var root = modalRoot(); if (!root) return null;
    root.innerHTML = '';
    var ov = h('div', 'overlay'), box = h('div', 'modal box');
    box.appendChild(h('div', 'modal-title', title));
    nodes.forEach(function (n) { box.appendChild(n); });
    var row = h('div', 'modal-btns');
    buttons.forEach(function (b) { row.appendChild(b); });
    box.appendChild(row); ov.appendChild(box); root.appendChild(ov);
    return { ov: ov, box: box };
  }
  function field(label, type, auto, max) {
    var wrap = h('label', 'on-field'); wrap.appendChild(h('span', 'on-lab', label));
    var inp = h('input', 'inp'); inp.type = type; inp.setAttribute('autocomplete', auto); inp.setAttribute('spellcheck', 'false'); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off');
    if (max) inp.setAttribute('maxlength', String(max));
    inp.setAttribute('aria-label', label);
    wrap.appendChild(inp);
    return { wrap: wrap, inp: inp };
  }
  /** Allgemeines Formular-Modal. spec: { title, fields:[{key,label,type,auto,max}], submit, note, onSubmit(values) -> Promise<{ok,error}>, extra: [Buttons] }. */
  function form(spec) {
    var fs = {}, nodes = [], err = h('div', 'on-err', ''), busy = false;
    if (spec.note) nodes.push(h('p', 'modal-text', spec.note));
    spec.fields.forEach(function (f) { var x = field(f.label, f.type, f.auto, f.max); fs[f.key] = x; nodes.push(x.wrap); });
    nodes.push(err);
    var ok = btn(spec.submit, 'gold', function () { go(); });
    var cancel = btn('Cancel', '', function () { closeModal(); });
    function go() {
      if (busy) return;
      var vals = {}; spec.fields.forEach(function (f) { vals[f.key] = fs[f.key].inp.value; });
      var bad = spec.check ? spec.check(vals) : '';
      if (bad) { err.textContent = bad; return; }
      busy = true; ok.disabled = true; err.textContent = '';
      spec.onSubmit(vals).then(function (r) {
        busy = false; ok.disabled = false;
        if (r && r.ok) { spec.fields.forEach(function (f) { if (f.type === 'password') fs[f.key].inp.value = ''; }); closeModal(); } // Passwoerter nie stehen lassen
        else err.textContent = (r && r.error) || 'Something went wrong.';
      });
    }
    spec.fields.forEach(function (f) {
      fs[f.key].inp.addEventListener('keydown', function (e) {
        var k = e && e.key; if (e && e.stopPropagation) e.stopPropagation();   // nie ans Spiel (Tastenkuerzel) weiterreichen
        if (k === 'Enter') { if (e.preventDefault) e.preventDefault(); go(); }
        else if (k === 'Escape' || k === 'Esc') closeModal();
      });
    });
    var btns = (spec.extra || []).concat([cancel, ok]);
    var o = overlay(spec.title, nodes, btns);
    var first = spec.fields.length ? fs[spec.fields[0].key].inp : null;
    if (first && first.focus) first.focus();
    return { err: err, fields: fs, ok: ok, o: o, go: go };
  }
  O._form = form;

  function authResult(r, isRegister) {
    if (r.status === 200 && r.json && r.json.ok) {
      S.user = { name: r.json.user.name }; S.cloud = r.json.save || null; S.flagged = !!(S.cloud && S.cloud.flagged); S.avail = true;
      lb.t = 0; lb.rows = null; lastAuto = Date.now();
      toast(isRegister ? 'Account created. Welcome, ' + S.user.name + '!' : 'Signed in as ' + S.user.name + '.', 'gold');
      render();
      if (isRegister) soon(); else checkCloud(S.cloud);
      if (viewIsHq()) O.loadBoard();
      return { ok: true };
    }
    if (r.status === 0) return { ok: false, error: 'Cannot reach the server.' };
    return { ok: false, error: (r.json && r.json.error) || 'Request failed (' + r.status + ').' };
  }
  O.showAuth = function (mode) {
    if (!S.avail) return;
    var reg = mode === 'register';
    var fields = [{ key: 'name', label: 'Name', type: 'text', auto: 'username', max: 16 }, { key: 'pw', label: 'Password', type: 'password', auto: reg ? 'new-password' : 'current-password', max: 128 }];
    if (reg) fields.push({ key: 'pw2', label: 'Repeat password', type: 'password', auto: 'new-password', max: 128 });
    var f = form({
      title: reg ? 'Create account' : 'Sign in',
      note: reg ? 'Name: 3–16 letters, digits, _ or -. Password: at least 8 characters. No e-mail needed. Stored only on this computer\'s server.' : 'Sign in to sync your save and join the leaderboard.',
      fields: fields, submit: reg ? 'Create account' : 'Sign in',
      check: function (v) {
        if (!/^[A-Za-z0-9_-]{3,16}$/.test(v.name)) return 'Name: 3–16 letters, digits, _ or -.';
        if (v.pw.length < 8) return 'Password must be at least 8 characters.';
        if (reg && v.pw !== v.pw2) return 'The passwords do not match.';
        return '';
      },
      onSubmit: function (v) { return call('POST', reg ? '/register' : '/login', { name: v.name, password: v.pw }).then(function (r) { return authResult(r, reg); }); },
      extra: [btn(reg ? 'I have an account' : 'Create account', '', function () { O.showAuth(reg ? 'login' : 'register'); })]
    });
    return f;
  };
  O.showPassword = function () {
    return form({
      title: 'Change password', fields: [{ key: 'old', label: 'Current password', type: 'password', auto: 'current-password', max: 128 }, { key: 'next', label: 'New password', type: 'password', auto: 'new-password', max: 128 }, { key: 'next2', label: 'Repeat new password', type: 'password', auto: 'new-password', max: 128 }],
      note: 'Other devices will be signed out.', submit: 'Change password',
      check: function (v) { if (v.next.length < 8) return 'New password must be at least 8 characters.'; if (v.next !== v.next2) return 'The new passwords do not match.'; return ''; },
      onSubmit: function (v) { return call('POST', '/password', { old: v.old, next: v.next }).then(function (r) { if (r.status === 200 && r.json && r.json.ok) { toast('Password changed.', 'gold'); return { ok: true }; } return { ok: false, error: r.status === 0 ? 'Cannot reach the server.' : (r.json && r.json.error) || 'Failed.' }; }); }
    });
  };
  O.showDelete = function () {
    return form({
      title: 'Delete account', fields: [{ key: 'pw', label: 'Password', type: 'password', auto: 'current-password', max: 128 }],
      note: 'This deletes your account, your cloud save and your leaderboard entries on the server. The game on this device is not touched. It cannot be undone.', submit: 'Delete account',
      check: function (v) { return v.pw ? '' : 'Enter your password.'; },
      onSubmit: function (v) { return call('DELETE', '/account', { password: v.pw }).then(function (r) { if (r.status === 200 && r.json && r.json.ok) { S.user = null; S.cloud = null; S.conflict = null; known = { name: '', rev: 0, sig: '', t: 0 }; saveKnown(); lb.rows = null; toast('Account deleted.'); render(); return { ok: true }; } return { ok: false, error: r.status === 0 ? 'Cannot reach the server.' : (r.json && r.json.error) || 'Failed.' }; }); }
    });
  };
  O.signOut = function () {
    return call('POST', '/logout', {}).then(function () { S.user = null; S.cloud = null; S.conflict = null; S.flagged = false; lb.me = null; lb.rows = null; toast('Signed out.'); render(); });
  };

  /* ---------- Bestenliste ---------- */
  O.loadBoard = function (board) {
    if (board) lb.board = board;
    if (!S.avail) return Promise.resolve(false);
    lb.loading = true; lb.err = ''; render();
    var want = lb.board;
    return call('GET', '/leaderboard?board=' + encodeURIComponent(want) + '&limit=50').then(function (r) {
      lb.loading = false; lb.t = Date.now();
      if (want !== lb.board) { return false; }
      if (r.status === 200 && r.json && r.json.ok) { lb.rows = r.json.rows || []; lb.me = r.json.me || null; lb.total = r.json.total || 0; lb.title = r.json.title || ''; lb.err = ''; }
      else lb.err = r.status === 0 ? 'Cannot reach the server.' : (r.json && r.json.error) || 'Could not load the leaderboard.';
      render(); return !lb.err;
    });
  };
  function valueText(board, v) {
    if (v == null) return '-';
    if (board === 'earned') return KI.fmt(v);
    if (board === 'investors') return KI.fmt(v);
    if (board === 'ctx') {
      var k = Math.floor(v / 10000), fill = v % 10000, names = (KI.ctx && KI.ctx.NAMES) || [];
      if (k >= 12) return '\u221E window';
      var need = KI.ctx && KI.ctx.need ? KI.ctx.need(k) : 0, pct = need > 0 ? Math.min(99, Math.floor(fill / need * 100)) : 0;
      return (k === 0 ? 'none' : String(names[k - 1] || k)) + ' \u00B7 ' + pct + ' %';
    }
    if (board === 'ach') return KI.fmtInt(v) + ' / ' + ((KI.DATA && KI.DATA.achievements) ? KI.DATA.achievements.length : '?');
    return KI.fmtInt(v);
  }
  O.valueText = valueText;

  /* ---------- Anzeige: Box in der ZENTRALE ---------- */
  function buildHq() {
    var box = $('hq-online'); if (!box) return;
    box.innerHTML = '';
    var head = h('div', 'on-head'), tt = h('div', 'ov-title', 'ONLINE RANKS'), who = h('div', 'on-who', '');
    head.appendChild(tt); head.appendChild(who);
    var tabs = h('div', 'on-tabs'), tb = {};
    BOARDS.forEach(function (b) { var x = btn(b.label, 'small', function () { lb.board = b.id; lb.rows = null; O.loadBoard(); }); x.title = b.title; tabs.appendChild(x); tb[b.id] = x; });
    var title = h('div', 'on-title', ''), list = h('div', 'on-list'), msg = h('div', 'on-msg', ''), mine = h('div', 'on-mine', '');
    var row = h('div', 'amt-row on-btns');
    var refresh = btn('Refresh', 'small', function () { O.loadBoard(); });
    var signin = btn('Sign in / Create account', 'small gold', function () { O.showAuth('login'); });
    row.appendChild(refresh); row.appendChild(signin);
    [head, tabs, title, list, mine, msg, row].forEach(function (e) { box.appendChild(e); });
    hqUi = { box: box, who: who, tabs: tb, title: title, list: list, msg: msg, mine: mine, refresh: refresh, signin: signin, sig: '' };
    box.style.display = 'none';
  }
  function renderHq() {
    var u = hqUi; if (!u) return;
    show(u.box, S.avail);
    if (!S.avail) return;
    setT(u.who, S.user ? S.user.name : 'not signed in');
    BOARDS.forEach(function (b) { if (u.tabs[b.id]._on !== (b.id === lb.board)) { u.tabs[b.id]._on = b.id === lb.board; u.tabs[b.id].classList.toggle('sel', b.id === lb.board); } });
    show(u.signin, !S.user);
    var title = (BOARDS.filter(function (b) { return b.id === lb.board; })[0] || {}).title || '';
    setT(u.title, title + (lb.rows ? ' \u00B7 Top ' + Math.min(50, lb.rows.length) + ' of ' + lb.total : ''));
    var sig = lb.board + '|' + (lb.rows ? JSON.stringify(lb.rows) : '-') + '|' + (S.user ? S.user.name : '');
    if (u.sig !== sig) {
      u.sig = sig; u.list.innerHTML = '';
      (lb.rows || []).forEach(function (r) {
        var row = h('div', 'on-row' + (r.me ? ' me' : '')), a = h('span', 'on-rk', '#' + r.rank), b = h('span', 'on-nm', r.name), c = h('span', 'on-val', valueText(lb.board, r.value));
        row.title = r.name + ' \u00B7 ' + valueText(lb.board, r.value);
        row.appendChild(a); row.appendChild(b); row.appendChild(c); u.list.appendChild(row);
      });
    }
    var msg = '';
    if (lb.err) msg = lb.err;
    else if (lb.loading && !lb.rows) msg = 'Loading\u2026';
    else if (lb.rows && !lb.rows.length) msg = 'Nobody on this board yet. Be the first!';
    else if (!S.user) msg = 'Sign in to join the leaderboard.';
    setT(u.msg, msg); show(u.msg, !!msg);
    var mine = '';
    if (S.user && lb.me) {
      if (lb.me.rank != null) { if (!(lb.rows || []).some(function (r) { return r.me; })) mine = 'You: #' + lb.me.rank + ' \u00B7 ' + valueText(lb.board, lb.me.value); }
      else if (lb.me.flagged) mine = 'Your save is hidden: its values looked implausible.';
      else if (lb.me.noSave) mine = 'Sync your save to appear here (Options \u2192 Online \u2192 Sync now).';
    }
    setT(u.mine, mine); show(u.mine, !!mine);
    setT(u.refresh, lb.loading ? 'Loading\u2026' : 'Refresh');
    if (u.refresh._d !== lb.loading) { u.refresh._d = lb.loading; u.refresh.disabled = lb.loading; }
  }

  /* ---------- Anzeige: Account in Options ---------- */
  O.build = function (p) {
    var box = h('div', 'on-opt');
    var sec = h('div', 'section', 'ONLINE ACCOUNT');
    var info = h('div', 'note', ''), line = h('div', 'on-line', ''), sync = h('div', 'on-line on-sync', ''), warn = h('div', 'note on-warn', '');
    var r1 = h('div', 'amt-row'), r2 = h('div', 'amt-row');
    var bIn = btn('Sign in / Create account', 'small gold', function () { O.showAuth('login'); });
    var bSync = btn('Sync now', 'small', function () { O.sync('manual'); });
    var bOut = btn('Sign out', 'small', function () { O.signOut(); });
    var bPw = btn('Change password', 'small', function () { O.showPassword(); });
    var bDel = btn('Delete account', 'small red', function () { O.showDelete(); });
    var bRes = btn('Resolve cloud save\u2026', 'small gold', function () { O.resolve(); });
    r1.appendChild(bIn); r1.appendChild(bSync); r1.appendChild(bRes); r1.appendChild(bOut); r2.appendChild(bPw); r2.appendChild(bDel);
    [sec, info, line, sync, warn, r1, r2].forEach(function (e) { box.appendChild(e); });
    p.appendChild(box);
    optUi = { box: box, info: info, line: line, sync: sync, warn: warn, in_: bIn, sync_: bSync, out: bOut, pw: bPw, del: bDel, res: bRes, r2: r2 };
    render();
  };
  function ago(t) {
    var s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (s < 10) return 'just now';
    if (s < 60) return s + ' s ago';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    return Math.floor(s / 86400) + ' d ago';
  }
  O.ago = ago;
  function syncText() {
    if (S.conflict) return 'Cloud save: differs from this device (choose which to keep)';
    if (S.busy) return 'Cloud save: syncing\u2026';
    if (S.lastErr) return 'Cloud save: sync failed (' + S.lastErr + '), retrying';
    var t = S.lastSyncT || (S.cloud && S.cloud.t) || 0;
    if (!t) return hasProgress() ? 'Cloud save: not synced yet' : 'Cloud save: nothing to sync yet';
    return 'Cloud save: synced ' + ago(t);
  }
  function updateTexts() {
    if (optUi && S.avail && S.user) setT(optUi.sync, syncText());
  }
  function renderOpt() {
    var u = optUi; if (!u) return;
    show(u.box, S.avail || !!S.blocked);
    if (!S.avail) { // z. B. zweites Server-Fenster: freundlicher Hinweis statt Knoepfen
      [u.in_, u.sync_, u.out, u.r2, u.line, u.sync, u.res, u.warn].forEach(function (e) { show(e, false); });
      setT(u.info, S.blocked); return;
    }
    show(u.in_, !S.user); show(u.sync_, !!S.user); show(u.out, !!S.user); show(u.r2, !!S.user); show(u.line, !!S.user); show(u.sync, !!S.user);
    show(u.res, !!(S.conflict && S.deferred));
    setT(u.line, S.user ? 'Signed in as ' + S.user.name : '');
    setT(u.info, S.user ? 'Your save is stored on this computer\'s own server. The leaderboard shows only players who use the same server.' : 'Sign in to sync your save to the cloud and join the leaderboard. No e-mail needed. Everything runs on this computer\'s own server.');
    setT(u.warn, S.flagged ? 'Your cloud save is stored, but hidden from the leaderboard because its values looked implausible.' : '');
    show(u.warn, S.flagged);
    updateTexts();
  }
  function render() { renderHq(); renderOpt(); }
  O.render = render;
  O.status = function () { return { avail: S.avail, user: S.user, conflict: !!S.conflict, flagged: S.flagged, rev: knownRev() }; };
})();
