// DOUBLE. : cache simple pour un démarrage rapide (modèles et fichiers du jeu), page toujours prise sur le réseau d'abord.
const C = 'double-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (/\/(models|assets)\//.test(u.pathname) || /\.png$/.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { c.put(r, res.clone()); if (/\/assets\//.test(u.pathname)) c.keys().then(ks => ks.forEach(k => { if (/\/assets\//.test(k.url) && k.url !== r.url && k.url.split('.').pop() === r.url.split('.').pop()) c.delete(k); })); } return res; }))));
  } else {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const k = res.clone(); caches.open(C).then(c => c.put(r, k)); } return res; }).catch(() => caches.match(r).then(h => h || Response.error())));
  }
});
// notifications : le serveur envoie un signal sans contenu, on affiche un message général
self.addEventListener('push', e => {
  let body = 'Ton Double a vécu quelque chose pendant ton absence. Viens voir !';
  try { const d = e.data && e.data.text(); if (d) body = d; } catch (_) { /* */ }
  e.waitUntil(self.registration.showNotification('DOUBLE.', { body, icon: './icon-192.png', badge: './icon-192.png', tag: 'double' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { for (const c of L) if ('focus' in c) return c.focus(); return self.clients.openWindow('./'); }));
});
