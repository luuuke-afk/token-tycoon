// TOKEN TYCOON - server/api.js: Login, Cloud-Spielstand, Bestenliste (JSON unter /api/, nur gleiche Herkunft).
'use strict';
const crypto = require('crypto');
const { openDb } = require('./db');

const BODY_MAX = 512 * 1024;
const SESSION_MS = 30 * 24 * 3600 * 1000;
const MAX_SESSIONS = 5;
const NAME_RE = /^[A-Za-z0-9_-]{3,16}$/;
const RESERVED = ['admin', 'administrator', 'root', 'system', 'toki', 'mod', 'moderator', 'support', 'staff', 'owner', 'server', 'null', 'undefined', 'anonymous', 'guest', 'tokentycoon', 'token_tycoon', 'anthropic', 'claude'];
const SCRYPT = { N: 16384, r: 8, p: 1 };
const BOARDS = {
  earned:    { title: 'Lifetime earnings' },
  investors: { title: 'Investors' },
  ctx:       { title: 'Context Window' },
  ach:       { title: 'Achievements' },
  feuds:     { title: 'Rivals beaten' }
};
const GENERIC_LOGIN_ERR = 'Wrong name or password.';

function scryptAsync(pw, salt) {
  return new Promise(function (res, rej) {
    crypto.scrypt(pw, salt, 64, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: 64 * 1024 * 1024 }, function (e, k) { if (e) rej(e); else res(k); });
  });
}
function sha256(s) { return crypto.createHash('sha256').update(s).digest('hex'); }
function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function fin(v) { v = Number(v); return isFinite(v) ? v : 0; }

class HttpErr extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra || {}; } }

/** Werte fuer Bestenlisten + Kurzinfo aus dem rohen Spielstand (nie vom Client geschickt). Gibt null zurueck, wenn der Stand unbrauchbar ist. */
function deriveStats(save) {
  if (!isObj(save) || (save.ais == null && save.money == null)) return null;
  for (const k of ['totalEarned', 'money', 'investors', 'playTime', 'level']) if (save[k] != null && (typeof save[k] !== 'number' || !isFinite(save[k]))) return null;
  const earned = fin(save.totalEarned);
  if (!(earned >= 0) || earned > 1e300) return null;
  const inv = Math.floor(fin(save.investors));
  let ach = 0;
  if (isObj(save.achievements)) { let n = 0; for (const k in save.achievements) { if (save.achievements[k] && ++n > 5000) return null; } ach = n; }
  let feuds = 0;
  if (isObj(save.board) && isObj(save.board.feud)) { let n = 0; for (const k in save.board.feud) { if (++n > 50) return null; const v = Math.floor(fin(save.board.feud[k])); if (v >= 1) feuds += Math.min(99, v); } }
  let ctxK = 0, ctxFill = 0;
  if (isObj(save.ctx)) { ctxK = Math.max(0, Math.min(12, Math.floor(fin(save.ctx.k)))); ctxFill = ctxK >= 12 ? 0 : Math.max(0, Math.min(9000, Math.floor(fin(save.ctx.fill)))); }
  return {
    earned: earned, investors: Math.max(0, inv), ach: ach, feuds: feuds, ctxK: ctxK, ctxFill: ctxFill,
    info: { money: Math.max(0, fin(save.money)), level: Math.max(0, Math.floor(fin(save.level))), inv: Math.max(0, inv), earned: earned, playTime: Math.max(0, fin(save.playTime)), sg: Math.max(0, Math.floor(fin(save.singularities))) }
  };
}

const ACH_MAX = 150;      // Spiel hat 81 Erfolge; grosszuegig fuer kuenftige Versionen
const CTX_CUM_MIN = [40, 90, 160, 250, 360, 490, 630, 780, 930, 1080, 1230, 1380]; // kumulierte Mindest-Fuellminuten je Context-Stufe (ctx.js DEF)

/** Werte untereinander stimmig? (gilt fuer jeden Upload, auch den ersten eines schon weit fortgeschrittenen Stands). Gibt einen Grundtext zurueck oder ''. */
function consistency(st) {
  const i = st.info, h = i.playTime / 3600, sg = i.sg;
  if (i.playTime > 1000 * 3600) return 'play time out of range';
  if (st.ach > ACH_MAX) return 'more achievements than the game has';
  if (sg > 2 + h * 2) return 'singularities do not fit play time';
  if (st.feuds > 5 * (sg + 2)) return 'rival wins do not fit singularities';
  if (st.ctxK > 0 && !(i.level >= 7 || sg >= 1)) return 'context window before level 7';
  if (st.ctxK > 0 && CTX_CUM_MIN[st.ctxK - 1] > i.playTime / 60 * 2 + 30) return 'context window too far for play time';
  if (st.investors > (sg + 1) * 20 * Math.pow(st.earned / 2e16, 0.2) + 100) return 'investors do not fit lifetime earnings';
  return '';
}

/** Plausibilitaet gegenueber der letzten guten Basis (Zeit kommt vom Server, nie vom Client). Grosszuegig: Idle-Spiele sind client-seitig. Gibt einen Grundtext zurueck, wenn unplausibel, sonst ''. */
function plausibility(st, good, nowMs) {
  if (st.earned > 1e300 || st.info.playTime > 1e9) return 'absurd values';
  const bad = consistency(st);
  if (bad) return bad;
  if (!good) { // erster Upload: ein bereits fortgeschrittener lokaler Stand ist ok, wenn er in sich stimmt (Obergrenze nach angegebener Spielzeit)
    const h = st.info.playTime / 3600;
    if (st.earned > Math.min(1e150, Math.pow(10, 14 + 1.5 * h))) return 'first upload: earnings too high for play time (' + h.toFixed(1) + ' h)';
    return '';
  }
  const dtH = Math.min(Math.max(0, (nowMs - good.t) / 3600000), 24 * 30);
  const dPlay = st.info.playTime - good.play;
  if (dPlay > dtH * 3600 + 120) return 'play time grew faster than real time';
  const eff = Math.min(dtH, Math.max(0, dPlay) / 3600 + 8); // wirksame Stunden: Online-Zeit + hoechstens 8 h Offline-Gutschrift
  if (st.earned < good.earned * 0.99999) return 'lifetime earnings decreased';
  if (st.ach < good.ach) return 'achievements decreased';
  if (st.feuds < good.feuds) return 'rivals beaten decreased';
  if (st.ctxK < good.ctxK) return 'context window decreased';
  if (st.earned > Math.max(good.earned, 1e9) * Math.pow(10, 2 + 3 * eff)) return 'earnings jump too large for elapsed time (' + eff.toFixed(2) + ' h)';
  if (st.investors > Math.max(good.investors, 100) * Math.pow(10, 1 + eff)) return 'investors jump too large';
  if (st.ach > good.ach + 30 + 30 * eff) return 'achievement jump too large';
  if (st.feuds > good.feuds + 10 + 10 * eff) return 'rivals jump too large';
  if (st.ctxK > good.ctxK + 3 + eff) return 'context window jump too large';
  return '';
}

function boardValue(board, u) {
  const b = u.best;
  switch (board) {
    case 'earned': return b.earned;
    case 'investors': return b.investors;
    case 'ctx': return b.ctxK * 10000 + b.ctxFill;
    case 'ach': return b.ach;
    case 'feuds': return b.feuds;
  }
  return 0;
}

function createApi(opts) {
  const now = opts.now || Date.now;
  const log = opts.log || function () {};
  const db = openDb({ dir: opts.dataDir, flushMs: opts.flushMs, log: log });
  const D = db.data;
  const lim = Object.assign({ authMax: 10, authWindowMs: 15 * 60 * 1000, saveGapMs: 20000, maxUsers: 5000, nameMax: 100, ipMax: 50 }, opts.limits || {});
  const dummySalt = crypto.randomBytes(16);
  let dummyHash = null;
  const rl = new Map(); // key -> { n, reset }
  const lastPut = new Map(); // user -> ms

  /* ---------- Rate-Limits (Speicher) ---------- */
  function rlHit(key, max, windowMs, count) {
    const t = now(); let e = rl.get(key);
    if (!e || e.reset <= t) { if (rl.size > 20000) for (const [k, v] of rl) if (v.reset <= t) rl.delete(k); e = { n: 0, reset: t + windowMs }; rl.set(key, e); }
    if (e.n >= max) throw new HttpErr(429, 'Too many attempts. Try again later.', { retryAfter: Math.max(1, Math.ceil((e.reset - t) / 1000)) });
    if (count !== false) e.n++;
  }
  function rlClear(key) { rl.delete(key); }
  /** Login/Passwort/Loeschen: je Name+IP (authMax), je IP gesamt (ipMax), je Name global grosszuegig (nameMax gegen verteiltes Raten). Fremde IPs sperren das Opfer nicht aus. */
  function authLimit(ip, nameKey) {
    rlHit('ip:' + ip, lim.ipMax, lim.authWindowMs);
    if (nameKey) { rlHit('ipn:' + ip + '|' + nameKey, lim.authMax, lim.authWindowMs); rlHit('nm:' + nameKey, lim.nameMax, lim.authWindowMs); }
  }

  /* ---------- Hilfen ---------- */
  function cookies(req) {
    const out = {}, h = req.headers.cookie;
    if (!h) return out;
    String(h).split(';').forEach(function (p) { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
    return out;
  }
  function isHttps(req) { return !!(req.socket && req.socket.encrypted) || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase() === 'https'; }
  function setCookie(req, value, maxAgeSec) {
    return 'tt_session=' + value + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + maxAgeSec + (isHttps(req) ? '; Secure' : '');
  }
  function clientIp(req) { return String((req.socket && req.socket.remoteAddress) || '?'); }
  function validName(name) {
    if (typeof name !== 'string' || !NAME_RE.test(name)) return 'Name must be 3–16 characters: letters, digits, _ or -.';
    if (RESERVED.indexOf(name.toLowerCase()) >= 0) return 'This name is reserved.';
    return '';
  }
  function validPw(pw) { return typeof pw === 'string' && pw.length >= 8 && pw.length <= 128; }

  async function hashPw(pw) {
    const salt = crypto.randomBytes(16), key = await scryptAsync(pw, salt);
    return { salt: salt.toString('base64'), hash: key.toString('base64'), kdf: 'scrypt', N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p };
  }
  async function checkPw(user, pw) {
    if (typeof pw !== 'string' || pw.length > 1024) pw = '';
    if (!user) { // keine Nutzer-Enumeration per Timing: trotzdem rechnen
      const k = await scryptAsync(pw, dummySalt);
      if (!dummyHash) dummyHash = k;
      crypto.timingSafeEqual(k, dummyHash);
      return false;
    }
    const k = await scryptAsync(pw, Buffer.from(user.salt, 'base64'));
    const want = Buffer.from(user.hash, 'base64');
    return k.length === want.length && crypto.timingSafeEqual(k, want);
  }

  function pruneSessions() {
    const t = now();
    for (const h in D.sessions) if (D.sessions[h].e <= t) delete D.sessions[h];
  }
  function newSession(req, uname) {
    const t = now();
    pruneSessions();
    const mine = Object.keys(D.sessions).filter(function (h) { return D.sessions[h].u === uname; }).sort(function (a, b) { return D.sessions[a].c - D.sessions[b].c; });
    while (mine.length >= MAX_SESSIONS) delete D.sessions[mine.shift()];
    const token = crypto.randomBytes(32).toString('hex');
    D.sessions[sha256(token)] = { u: uname, c: t, e: t + SESSION_MS };
    db.touch();
    return token;
  }
  function sessionOf(req) {
    const tok = cookies(req).tt_session;
    if (!tok || !/^[0-9a-f]{64}$/.test(tok)) return null;
    const h = sha256(tok), s = D.sessions[h];
    if (!s) return null;
    if (s.e <= now()) { delete D.sessions[h]; db.touch(); return null; }
    const u = D.users[s.u];
    if (!u) { delete D.sessions[h]; db.touch(); return null; }
    return { hash: h, user: u, key: s.u };
  }
  function needUser(req) { const s = sessionOf(req); if (!s) throw new HttpErr(401, 'Not signed in.'); return s; }

  function saveMeta(key) {
    const sv = D.saves[key];
    if (!sv) return null;
    return { rev: sv.rev, t: sv.t, info: sv.info, flagged: !!sv.flagged };
  }

  /* ---------- Handler ---------- */
  const routes = {
    'POST /register': async function (req, body) {
      const ip = clientIp(req);
      const name = body.name, bad = validName(name);
      rlHit('reg:' + ip, lim.authMax, lim.authWindowMs); // Registrierungen je IP
      if (bad) throw new HttpErr(400, bad);
      if (!validPw(body.password)) throw new HttpErr(400, 'Password must be 8–128 characters.');
      const key = name.toLowerCase();
      if (D.users[key]) throw new HttpErr(409, 'This name is already taken.');
      if (Object.keys(D.users).length >= lim.maxUsers) throw new HttpErr(503, 'Registration is closed (user limit reached).');
      const pw = await hashPw(body.password);
      if (D.users[key]) throw new HttpErr(409, 'This name is already taken.'); // Rennen waehrend scrypt
      D.users[key] = { id: crypto.randomBytes(8).toString('hex'), name: name, salt: pw.salt, hash: pw.hash, kdf: pw.kdf, N: pw.N, r: pw.r, p: pw.p, created: now() };
      const tok = newSession(req, key);
      db.touch();
      return { body: { ok: true, user: { name: name }, save: null }, cookie: setCookie(req, tok, SESSION_MS / 1000) };
    },
    'POST /login': async function (req, body) {
      const ip = clientIp(req);
      const nm = typeof body.name === 'string' ? body.name.toLowerCase().slice(0, 32) : '';
      authLimit(ip, nm || '?');
      const user = nm && Object.prototype.hasOwnProperty.call(D.users, nm) ? D.users[nm] : null;
      const ok = await checkPw(user, body.password);
      if (!ok || !user) throw new HttpErr(401, GENERIC_LOGIN_ERR);
      rlClear('ipn:' + ip + '|' + nm);
      const tok = newSession(req, nm);
      return { body: { ok: true, user: { name: user.name }, save: saveMeta(nm) }, cookie: setCookie(req, tok, SESSION_MS / 1000) };
    },
    'POST /logout': async function (req) {
      const s = sessionOf(req);
      if (s) { delete D.sessions[s.hash]; db.touch(); }
      return { body: { ok: true }, cookie: setCookie(req, '', 0) };
    },
    'GET /me': async function (req) {
      const s = sessionOf(req);
      if (!s) return { body: { ok: true, user: null, save: null, serverTime: now() } };
      return { body: { ok: true, user: { name: s.user.name }, save: saveMeta(s.key), serverTime: now() } };
    },
    'GET /save': async function (req) {
      const s = needUser(req), sv = D.saves[s.key];
      const text = sv ? db.readSave(s.user.id) : null;
      if (!sv || !text) return { body: { ok: true, save: null } };
      const meta = JSON.stringify({ rev: sv.rev, t: sv.t, info: sv.info, flagged: !!sv.flagged });
      return { raw: '{"ok":true,"meta":' + meta + ',"save":' + text + '}' };
    },
    'PUT /save': async function (req, body) {
      const s = needUser(req);
      const t = now(), last = lastPut.get(s.key) || 0;
      if (t - last < lim.saveGapMs) throw new HttpErr(429, 'Cloud save is rate-limited. Try again shortly.', { retryAfter: Math.max(1, Math.ceil((lim.saveGapMs - (t - last)) / 1000)) });
      if (!isObj(body.save)) throw new HttpErr(400, 'Missing save.');
      const text = JSON.stringify(body.save);
      if (text.length > BODY_MAX) throw new HttpErr(413, 'Save is too large.');
      const st = deriveStats(body.save);
      if (!st) throw new HttpErr(400, 'This is not a valid Token Tycoon save.');
      const cur = D.saves[s.key], curRev = cur ? cur.rev : 0, rev = Math.floor(Number(body.rev) || 0);
      if (rev !== curRev) throw new HttpErr(409, 'The cloud save changed since you last synced.', { code: 'conflict', save: cur ? { rev: cur.rev, t: cur.t, info: cur.info, flagged: !!cur.flagged } : null });
      const why = plausibility(st, cur && cur.good ? cur.good : null, t);
      const rec = cur || { rev: 0, best: null, good: null };
      try { db.writeSave(s.user.id, text); } catch (e) { log('[cloud] cannot write save: ' + e.message); throw new HttpErr(500, 'Could not store the save.'); }
      lastPut.set(s.key, t);
      rec.rev = curRev + 1; rec.t = t; rec.info = st.info;
      if (why) { rec.flagged = true; rec.flagWhy = why; log('[cloud] user "' + s.user.name + '" flagged: ' + why); }
      else {
        rec.flagged = false; delete rec.flagWhy;
        rec.good = { t: t, play: st.info.playTime, earned: st.earned, investors: st.investors, ach: st.ach, feuds: st.feuds, ctxK: st.ctxK };
        const b = rec.best || { earned: 0, investors: 0, ach: 0, feuds: 0, ctxK: 0, ctxFill: 0 };
        b.earned = Math.max(b.earned, st.earned); b.investors = Math.max(b.investors, st.investors); b.ach = Math.max(b.ach, st.ach); b.feuds = Math.max(b.feuds, st.feuds);
        if (st.ctxK > b.ctxK || (st.ctxK === b.ctxK && st.ctxFill > b.ctxFill)) { b.ctxK = st.ctxK; b.ctxFill = st.ctxFill; }
        rec.best = b; rec.bestT = t;
      }
      D.saves[s.key] = rec;
      db.touch();
      return { body: { ok: true, rev: rec.rev, t: rec.t, flagged: !!rec.flagged } };
    },
    'GET /leaderboard': async function (req, body, url) {
      const board = String(url.searchParams.get('board') || 'earned');
      if (!BOARDS[board]) throw new HttpErr(400, 'Unknown board.');
      let limit = Math.floor(Number(url.searchParams.get('limit') || 50)); if (!isFinite(limit) || limit < 1) limit = 50; limit = Math.min(50, limit);
      const rows = [];
      for (const key in D.saves) {
        const sv = D.saves[key], u = D.users[key];
        if (!u || !sv || sv.flagged || !sv.best) continue;
        rows.push({ key: key, name: u.name, value: boardValue(board, sv), t: sv.bestT || sv.t });
      }
      rows.sort(function (a, b) { return b.value - a.value || a.t - b.t || (a.key < b.key ? -1 : 1); });
      const s = sessionOf(req);
      let me = null;
      const out = rows.slice(0, limit).map(function (r, i) { return { rank: i + 1, name: r.name, value: r.value, me: !!(s && s.key === r.key) }; });
      if (s) {
        const i = rows.findIndex(function (r) { return r.key === s.key; });
        const sv = D.saves[s.key];
        me = i >= 0 ? { rank: i + 1, name: s.user.name, value: rows[i].value } : { rank: null, name: s.user.name, value: null, flagged: !!(sv && sv.flagged), noSave: !sv };
      }
      return { body: { ok: true, board: board, title: BOARDS[board].title, rows: out, total: rows.length, me: me } };
    },
    'POST /password': async function (req, body) {
      const s = needUser(req);
      authLimit(clientIp(req), s.key);
      if (!validPw(body.next)) throw new HttpErr(400, 'New password must be 8–128 characters.');
      if (!(await checkPw(s.user, body.old))) throw new HttpErr(403, 'Current password is wrong.');
      const pw = await hashPw(body.next);
      Object.assign(s.user, { salt: pw.salt, hash: pw.hash, kdf: pw.kdf, N: pw.N, r: pw.r, p: pw.p });
      for (const h in D.sessions) if (D.sessions[h].u === s.key && h !== s.hash) delete D.sessions[h]; // andere Geraete abmelden
      db.touch();
      return { body: { ok: true } };
    },
    'DELETE /account': async function (req, body) {
      const s = needUser(req);
      authLimit(clientIp(req), s.key);
      if (!(await checkPw(s.user, body.password))) throw new HttpErr(403, 'Password is wrong.');
      for (const h in D.sessions) if (D.sessions[h].u === s.key) delete D.sessions[h];
      db.deleteSave(s.user.id); delete D.saves[s.key]; delete D.users[s.key]; lastPut.delete(s.key);
      db.touch();
      return { body: { ok: true }, cookie: setCookie(req, '', 0) };
    }
  };

  function readBody(req) {
    return new Promise(function (resolve, reject) {
      const len = Number(req.headers['content-length']);
      if (isFinite(len) && len > BODY_MAX) { return reject(new HttpErr(413, 'Request too large.', { close: true })); }
      const parts = []; let n = 0, done = false;
      req.on('data', function (c) {
        if (done) return;
        n += c.length;
        if (n > BODY_MAX) { done = true; parts.length = 0; reject(new HttpErr(413, 'Request too large.', { close: true })); return; }
        parts.push(c);
      });
      req.on('end', function () { if (!done) { done = true; resolve(Buffer.concat(parts).toString('utf8')); } });
      req.on('error', function (e) { if (!done) { done = true; reject(e); } });
    });
  }

  function send(req, res, status, obj, extraHeaders, raw) {
    const text = raw != null ? raw : JSON.stringify(obj);
    const h = Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'Content-Length': Buffer.byteLength(text) }, extraHeaders || {});
    res.writeHead(status, h);
    res.end(text);
  }

  /** Behandelt /api/...; req.url beginnt mit /api/. */
  async function handle(req, res) {
    let url;
    try { url = new URL(req.url, 'http://x'); } catch (e) { return send(req, res, 400, { ok: false, error: 'Bad request.' }); }
    const sub = url.pathname.slice(4) || '/'; // "/api" abschneiden
    const method = req.method;
    try {
      if (db.locked) throw new HttpErr(503, 'Online features are running in another window.', { code: 'locked' });
      if (db.broken) throw new HttpErr(503, 'Online features are unavailable: the database could not be read. See the server window.', { code: 'broken' });
      const key = method + ' ' + sub.replace(/\/+$/, '');
      const route = routes[key];
      if (!route) {
        const known = Object.keys(routes).some(function (k) { return k.split(' ')[1] === sub.replace(/\/+$/, ''); });
        throw new HttpErr(known ? 405 : 404, known ? 'Method not allowed.' : 'Not found.');
      }
      let body = {};
      if (method !== 'GET') {
        // CSRF: eigener Header + Origin/Referer muessen zum Host passen
        if (req.headers['x-tt'] !== '1') throw new HttpErr(403, 'Missing X-TT header.');
        const oh = req.headers.origin || req.headers.referer;
        if (oh !== undefined) {
          let ok = false;
          try { ok = new URL(oh).host === req.headers.host; } catch (e) { ok = false; }
          if (!ok) throw new HttpErr(403, 'Cross-origin request refused.');
        }
        const ct = String(req.headers['content-type'] || '').toLowerCase();
        if (ct.indexOf('application/json') !== 0) throw new HttpErr(415, 'Content-Type must be application/json.');
        const text = await readBody(req);
        if (text.length) { try { body = JSON.parse(text); } catch (e) { throw new HttpErr(400, 'Invalid JSON.'); } }
        if (!isObj(body)) throw new HttpErr(400, 'JSON object expected.');
      }
      const r = await route(req, body, url);
      const hdr = {};
      if (r.cookie) hdr['Set-Cookie'] = r.cookie;
      send(req, res, 200, r.body, hdr, r.raw);
    } catch (e) {
      if (e instanceof HttpErr) {
        const hdr = {};
        if (e.extra.retryAfter) hdr['Retry-After'] = String(e.extra.retryAfter);
        if (e.extra.close) hdr.Connection = 'close';
        const body = Object.assign({ ok: false, error: e.message }, e.extra.code ? { code: e.extra.code } : {}, e.extra.save !== undefined ? { save: e.extra.save } : {}, e.extra.retryAfter ? { retryAfter: e.extra.retryAfter } : {});
        send(req, res, e.status, body, hdr);
        if (e.extra.close && req.destroy) setTimeout(function () { try { req.destroy(); } catch (x) { /* egal */ } }, 50);
      } else {
        log('[api] error: ' + (e && e.stack || e));
        send(req, res, 500, { ok: false, error: 'Server error.' });
      }
    }
  }

  return { handle: handle, db: db, flush: db.flush, close: db.close, _D: D };
}

module.exports = { createApi, deriveStats, plausibility, consistency, BOARDS, RESERVED, NAME_RE };
