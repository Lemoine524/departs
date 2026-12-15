// Garde l'appli en mémoire pour qu'elle s'ouvre même sans réseau. Les échanges avec le serveur ne passent jamais par ici.
const CACHE = 'esatpilot-departs-v1';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  // Réseau d'abord (pour recevoir les mises à jour), mémoire si pas de réseau
  e.respondWith(fetch(r).then(function (rep) {
    const copie = rep.clone();
    caches.open(CACHE).then(function (c) { c.put(r, copie); });
    return rep;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('./index.html'); }); }));
});
