/* Token Tycoon - sw.js (v0.20): NETWORK-FIRST. Der Cache ist nur der Offline-Rueckfall; es werden nie veraltete Dateien bevorzugt. /api/ wird nie angefasst (nie gecacht). */
var CACHE_VERSION = 'tt-cache-v20-2'; // bei Aenderungen an dieser Datei hochzaehlen; alte Caches werden beim Aktivieren geloescht
var SHELL = ['./', './index.html', './css/style.css', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_VERSION).then(function (c) { return c.addAll(SHELL); }).catch(function () { /* egal */ }));
});

// Nur eigene Caches (tt-cache-*) loeschen: auf github.io teilen sich alle Projekte eines Kontos dieselbe Origin.
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('tt-cache-') === 0 && k !== CACHE_VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }).catch(function () { /* egal */ })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (x) { return; }
  if (url.origin !== self.location.origin) return; // Schriften u. a. Fremdquellen: Browser entscheidet
  if (url.pathname.indexOf('/api/') === 0 || url.pathname === '/api') return; // v0.20: API (Login, Cloud-Save, Bestenliste) nie ueber den Cache: Browser geht direkt ans Netz
  e.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE_VERSION).then(function (c) { c.put(req, copy); }).catch(function () { /* egal */ });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined) || Response.error();
      });
    })
  );
});
