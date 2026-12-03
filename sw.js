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
