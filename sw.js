// Panora Offline-Cache. Speichert nur die App selbst und die Schriften, nie deine Fotos.
const V = 'panora-v6', CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k != V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keep = (r, res) => { if (res && res.ok && (res.type == 'basic' || res.type == 'cors')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; };
self.addEventListener('fetch', e => { const r = e.request; if (r.method != 'GET') return; const u = new URL(r.url);
  // Nur Dateien dieser App (innerhalb von /panora/) und Google Fonts. Alles andere geht unverändert durch.
  if (u.origin == location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname)) {
    e.respondWith(fetch(r).then(res => keep(r, res)).catch(() => caches.match(r).then(m => m || caches.match('./index.html')))); return; }
  if (u.hostname == 'fonts.googleapis.com' || u.hostname == 'fonts.gstatic.com') e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(r, res))));
});
