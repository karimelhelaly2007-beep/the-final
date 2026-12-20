/* The Final — service worker: caches only the app shell so the site opens with no network.
   Content is never cached here; offline content lives in IndexedDB (see index.html).
   Build stamp: 2026-12-13.163 */
var BUILD = '2026-12-13.163';
var CACHE = 'tf-shell-' + BUILD;

self.addEventListener('install', function (e) {
    e.waitUntil(
        caches.open(CACHE)
            .then(function (c) { return c.addAll(['./', './index.html', './build.json']); })
            .catch(function () {})
            .then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener('activate', function (e) {
    e.waitUntil(
        caches.keys()
            .then(function (ks) {
                return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
            })
            .then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var url;
    try { url = new URL(req.url); } catch (err) { return; }
    if (url.origin !== self.location.origin) return;   /* Supabase and anything else: straight to the network */
    if (req.mode === 'navigate') {
        e.respondWith(
            fetch(req).then(function (r) {
                var cp = r.clone();
                caches.open(CACHE).then(function (c) { c.put('./index.html', cp); }).catch(function () {});
                return r;
            }).catch(function () {
                return caches.match('./index.html').then(function (m) { return m || caches.match('./'); });
            })
        );
        return;
    }
    if (/\.(js|json|css|png|svg|webmanifest)$/.test(url.pathname)) {
        e.respondWith(
            caches.match(req).then(function (m) {
                if (m) return m;
                return fetch(req).then(function (r) {
                    var cp = r.clone();
                    caches.open(CACHE).then(function (c) { c.put(req, cp); }).catch(function () {});
                    return r;
                });
            })
        );
    }
});
