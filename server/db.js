// TOKEN TYCOON - server/db.js: kleine JSON-Datei-Datenbank (nur node-Bordmittel).
// - tycoon-db.json: Nutzer, Sessions, Save-Metadaten (atomar: tmp + rename, gebuendelt, Backoff bei Fehlern)
// - saves/<id>.json: je ein Cloud-Spielstand (atomar)
// - tycoon.lock: nur eine Instanz schreibt; weitere laufen schreibgeschuetzt (locked)
// Sicherheitsregeln: nie eine leere DB ueber eine vorhandene, nicht lesbare Datei schreiben; kaputte Datei -> Kopie .corrupt-<zeit>.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function emptyDb() { return { v: 2, users: {}, sessions: {}, saves: {} }; }
function isPlain(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function sleepSync(ms) { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch (e) { /* egal */ } }
function pidAlive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }

function openDb(opts) {
  const dir = opts.dir;
  const file = path.join(dir, 'tycoon-db.json');
  const lockFile = path.join(dir, 'tycoon.lock');
  const savesDir = path.join(dir, 'saves');
  const flushMs = opts.flushMs == null ? 2000 : opts.flushMs;
  const log = opts.log || function () {};
  const token = crypto.randomBytes(8).toString('hex');
  let data = emptyDb(), dirty = false, timer = null, closed = false, backoff = 0;
  const st = { locked: false, broken: '', corruptCopy: null, haveLock: false };

  fs.mkdirSync(savesDir, { recursive: true });

  /* ---- Lock ---- */
  function acquire() {
    for (let i = 0; i < 2; i++) {
      try { fs.writeFileSync(lockFile, JSON.stringify({ pid: process.pid, t: Date.now(), token: token }), { flag: 'wx' }); st.haveLock = true; return true; }
      catch (e) {
        if (e.code !== 'EEXIST') { st.broken = 'cannot create lock file: ' + e.message; return false; }
        let cur = null; try { cur = JSON.parse(fs.readFileSync(lockFile, 'utf8')); } catch (x) { cur = null; }
        if (cur && cur.pid && pidAlive(cur.pid)) return false; // lebt noch (auch dieselbe Prozess-ID, z. B. zweite Instanz im selben Prozess)
        try { fs.unlinkSync(lockFile); } catch (x) { /* naechster Versuch */ } // verwaist
      }
    }
    return false;
  }
  function release() { if (!st.haveLock) return; try { const cur = JSON.parse(fs.readFileSync(lockFile, 'utf8')); if (cur.token === token) fs.unlinkSync(lockFile); } catch (e) { /* egal */ } st.haveLock = false; }

  function keepCorrupt(raw, why) {
    const name = file + '.corrupt-' + new Date().toISOString().replace(/[:.]/g, '-');
    try { if (fs.existsSync(file)) fs.copyFileSync(file, name); else if (raw != null) fs.writeFileSync(name, raw); st.corruptCopy = name; log('[db] database file damaged (' + why + '): copy kept at ' + name + ', starting empty.'); return true; }
    catch (e) { st.broken = 'damaged database could not be copied: ' + e.message; log('[db] ' + st.broken); return false; }
  }
  function load() {
    let raw = null;
    try { raw = fs.readFileSync(file, 'utf8'); }
    catch (e) {
      if (e.code === 'ENOENT') return emptyDb();
      st.broken = 'cannot read ' + file + ': ' + e.message; // z. B. EBUSY: NIE leer weiterlaufen und ueberschreiben
      log('[db] ' + st.broken + ' - online features disabled, nothing will be written.');
      return emptyDb();
    }
    let obj = null;
    try { obj = JSON.parse(raw); } catch (e) { obj = null; }
    if (!isPlain(obj) || !isPlain(obj.users) || !isPlain(obj.sessions) || !isPlain(obj.saves)) {
      if (!keepCorrupt(raw, 'invalid JSON or structure')) return emptyDb();
      return emptyDb();
    }
    obj.v = 2;
    return obj;
  }

  const readOnly = function () { return st.locked || !!st.broken; };
  if (!acquire()) { st.locked = !st.broken; if (st.locked) log('[db] ' + dir + ' is in use by another server instance: online features are disabled here.'); }
  else {
    data = load();
    // Nutzer-IDs (Dateinamen der Saves) nachtragen; alte Staende mit eingebettetem Save in Dateien auslagern
    for (const k in data.users) if (!data.users[k].id) { data.users[k].id = crypto.randomBytes(8).toString('hex'); dirty = true; }
    for (const k in data.saves) {
      const rec = data.saves[k], u = data.users[k];
      if (rec && typeof rec.data === 'string' && u && !st.broken) { try { writeSaveFile(u.id, rec.data); delete rec.data; dirty = true; } catch (e) { log('[db] save migration failed: ' + e.message); } }
    }
  }

  function atomicWrite(target, text) {
    const tmp = target + '.tmp';
    fs.writeFileSync(tmp, text);
    let tries = 0, last = null;
    while (tries++ < 6) {
      try { fs.renameSync(tmp, target); return; } catch (e) { last = e; sleepSync(30 * tries); } // Windows: Virenscanner haelt die Datei kurz offen
    }
    try { fs.unlinkSync(tmp); } catch (e) { /* egal */ }
    throw last;
  }
  function saveFile(id) { if (!/^[0-9a-f]{16}$/.test(String(id))) throw new Error('bad id'); return path.join(savesDir, id + '.json'); }
  function writeSaveFile(id, text) { if (readOnly()) throw new Error('database is read-only'); atomicWrite(saveFile(id), text); }
  function readSaveFile(id) { try { return fs.readFileSync(saveFile(id), 'utf8'); } catch (e) { return null; } }
  function deleteSaveFile(id) { try { fs.unlinkSync(saveFile(id)); } catch (e) { /* egal */ } }

  function writeNow() {
    if (!dirty || readOnly()) return true;
    try { atomicWrite(file, JSON.stringify(data)); dirty = false; backoff = 0; return true; }
    catch (e) { log('[db] write failed (' + e.code + '), will retry: ' + e.message); return false; } // dirty bleibt erhalten
  }
  function arm(ms) {
    if (timer || closed) return;
    timer = setTimeout(function () { timer = null; if (!writeNow()) { backoff = Math.min(30000, (backoff || 500) * 2); arm(backoff); } }, ms);
    if (timer.unref) timer.unref();
  }
  function touch() { if (readOnly()) return; dirty = true; arm(flushMs); }
  function flush() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!writeNow() && !closed) { backoff = Math.min(30000, (backoff || 500) * 2); arm(backoff); }
  }
  function close() { flush(); closed = true; if (timer) { clearTimeout(timer); timer = null; } release(); }
  if (dirty && !readOnly()) arm(flushMs);

  const api = { data: data, file: file, dir: dir, state: st, touch: touch, flush: flush, close: close, isDirty: function () { return dirty; }, readOnly: readOnly,
    writeSave: writeSaveFile, readSave: readSaveFile, deleteSave: deleteSaveFile, savesDir: savesDir };
  Object.defineProperty(api, 'locked', { get: function () { return st.locked; } });
  Object.defineProperty(api, 'broken', { get: function () { return st.broken; } });
  Object.defineProperty(api, 'info', { get: function () { return st; } });
  return api;
}

module.exports = { openDb };
