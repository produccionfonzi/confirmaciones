/* Fonzi · para que se pueda instalar como app y abra aunque no haya señal.
   Siempre busca la versión nueva en internet; solo si no hay conexión usa la última que guardó. Los datos (Supabase) nunca se guardan acá. */
var CACHE = 'fonzi-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/i.html') >= 0) return;   // solo las páginas propias (la invitación de los invitados queda afuera)
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var c = res.clone(); caches.open(CACHE).then(function (cc) { cc.put(r, c); }); }
    return res;
  }).catch(function () { return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match(u.pathname.split('/').pop() || 'mi.html', { ignoreSearch: true }); }); }));
});
/* v0.39: avisos al celular. Lo urgente vibra largo y queda fijo hasta que lo tocás (en Android; iPhone lo muestra normal). */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { t: 'Fonzi', b: e.data ? e.data.text() : '' }; }
  var urg = !!d.urg;
  e.waitUntil(self.registration.showNotification(d.t || 'Fonzi', {
    body: d.b || '', icon: 'icono.png', badge: 'favicon.png', data: { u: d.u || 'mi.html' }, tag: urg ? 'urg-' + (d.id || Date.now()) : 'fz-' + (d.id || Date.now()),
    renotify: true, requireInteraction: urg, vibrate: urg ? [600, 150, 600, 150, 600, 150, 1200] : [180, 80, 180], silent: false
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var u = new URL((e.notification.data && e.notification.data.u) || 'mi.html', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ws) {
    for (var i = 0; i < ws.length; i++) { if (ws[i].url === u && 'focus' in ws[i]) return ws[i].focus(); }
    return clients.openWindow(u);
  }));
});
