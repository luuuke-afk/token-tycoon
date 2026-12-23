// Mini-Webserver + Online-API (v0.20): node serve.js  →  http://localhost:8080  (PORT=8090 per Umgebungsvariable)
// Nur node-Bordmittel. Daten (Konten, Cloud-Staende) liegen AUSSERHALB des ausgelieferten Ordners: ..\Tycoon-data\ (per Umgebungsvariable TT_DATA aenderbar).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createApi } = require('./server/api');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};
// Statik-Allowlist: nur diese Endungen werden ausgeliefert (alles andere 403); Server-Code und Datenordner nie
const BLOCKED_FIRST = ['server', 'serve.js', 'tycoon-data', 'node_modules'];
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN' };

function within(base, file) { const rel = path.relative(base, file); return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel)); }

/** Einmalig: alte Daten aus Tycoon\.data (frueher im Root!) in den neuen Ordner ausserhalb uebernehmen; Original wird zu .migrated. */
function migrateOld(oldDir, newDir, log) {
  try {
    const oldDb = path.join(oldDir, 'tycoon-db.json');
    if (!fs.existsSync(oldDb) || fs.existsSync(path.join(newDir, 'tycoon-db.json'))) return;
    fs.mkdirSync(newDir, { recursive: true });
    fs.copyFileSync(oldDb, path.join(newDir, 'tycoon-db.json'));
    fs.renameSync(oldDb, oldDb + '.migrated');
    log('Daten von ' + oldDir + ' nach ' + newDir + ' uebernommen (Original: tycoon-db.json.migrated).');
  } catch (e) { log('Migration der alten Daten fehlgeschlagen: ' + e.message); }
}

function createServer(opts) {
  opts = opts || {};
  const root = path.resolve(opts.root || __dirname);
  const dataDir = path.resolve(opts.dataDir || process.env.TT_DATA || path.join(path.dirname(root), 'Tycoon-data'));
  if (!opts.dataDir && !process.env.TT_DATA) migrateOld(path.join(root, '.data'), dataDir, opts.quiet ? function () {} : console.log);
  const log = opts.quiet ? function () {} : function (m) { console.log(m); };
  const api = createApi({ dataDir: dataDir, now: opts.now, limits: opts.limits, flushMs: opts.flushMs, log: log });
  let realRoot = root, realData = dataDir;
  try { realRoot = fs.realpathSync.native(root); } catch (e) { /* egal */ }
  try { realData = fs.realpathSync.native(dataDir); } catch (e) { /* egal */ }

  function deny(res, code, msg) { res.writeHead(code, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }, SEC)); res.end(msg); }

  const server = http.createServer(function (req, res) {
    const rawPath = String(req.url || '/').split('?')[0].split('#')[0];
    if (rawPath === '/api' || rawPath.indexOf('/api/') === 0) {
      Object.keys(SEC).forEach(function (k) { res.setHeader(k, SEC[k]); });
      return api.handle(req, res);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return deny(res, 405, 'Method not allowed');
    let urlPath;
    try { urlPath = decodeURIComponent(rawPath); } catch (e) { return deny(res, 400, 'Bad request'); }
    if (urlPath.indexOf('\0') >= 0) return deny(res, 400, 'Bad request');
    const segs = urlPath.split(/[\\/]+/).filter(Boolean);
    // Segmente mit "." am Anfang oder "~" (8.3-Kurznamen), Zeichen die NTFS/Windows umdeuten, Segmente mit Punkt/Leerzeichen am Ende
    if (segs.some(function (s) { return s.charAt(0) === '.' || s.indexOf('~') >= 0 || /[<>:"|?*\x00-\x1f]/.test(s) || /[. ]$/.test(s); })) return deny(res, 403, 'Forbidden');
    if (segs.length && BLOCKED_FIRST.indexOf(segs[0].toLowerCase()) >= 0) return deny(res, 403, 'Forbidden');
    const isDir = /[\\/]$/.test(urlPath) || urlPath === '';
    const file = path.resolve(root, '.' + path.sep + segs.join(path.sep) + (isDir ? path.sep + 'index.html' : ''));
    if (!within(root, file) || within(dataDir, file)) return deny(res, 403, 'Forbidden');
    fs.realpath.native(file, function (e0, real) {
      if (e0) return deny(res, 404, 'Not found');
      // Echten Pfad (Gross-/Kleinschreibung, Kurznamen, Links aufgeloest) erneut pruefen
      const rel = path.relative(realRoot, real);
      const rsegs = rel.split(path.sep);
      if (rel.startsWith('..') || path.isAbsolute(rel) || within(realData, real)) return deny(res, 403, 'Forbidden');
      if (BLOCKED_FIRST.indexOf(rsegs[0].toLowerCase()) >= 0 || rsegs.some(function (x) { return x.charAt(0) === '.'; })) return deny(res, 403, 'Forbidden');
      const type = types[path.extname(real).toLowerCase()];
      if (!type) return deny(res, 403, 'Forbidden'); // Allowlist der Endungen
      fs.readFile(real, function (err, data) {
        if (err) return deny(res, 404, 'Not found');
        res.writeHead(200, Object.assign({ 'Content-Type': type, 'Cache-Control': 'no-store' }, SEC));
        res.end(req.method === 'HEAD' ? undefined : data);
      });
    });
  });
  server.api = api;
  server.dataDir = dataDir;
  server.on('close', function () { api.close(); });
  return server;
}

module.exports = { createServer, migrateOld };

if (require.main === module) {
  const port = process.env.PORT || 8080;
  const server = createServer({ root: __dirname });
  server.listen(port, function () { console.log('Drachenhort AG / TOKEN TYCOON läuft auf http://localhost:' + port + '  (Daten: ' + server.dataDir + ')');
    if (server.api.db.locked) console.log('Hinweis: Der Datenordner wird von einem anderen Server-Fenster benutzt - Online-Funktionen (Login, Bestenliste) sind hier aus.');
    if (server.api.db.broken) console.log('FEHLER: ' + server.api.db.broken + ' - Online-Funktionen aus, es wird nichts geschrieben.');
  });
  let bye = false;
  function stop() { if (bye) return; bye = true; try { server.api.flush(); } catch (e) { /* egal */ } process.exit(0); }
  process.on('SIGINT', stop); process.on('SIGTERM', stop); process.on('SIGHUP', stop);
  process.on('exit', function () { try { server.api.flush(); } catch (e) { /* egal */ } });
}
