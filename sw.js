/* The Final — service worker (self-cleaning).
   Build stamp: 2026-12-13.127
   This site does NOT cache pages or content in a service worker. The shell and content are
   fetched from the network on every load, with localStorage as the only offline copy.
   Any older worker that cached pages gets replaced by this file: it activates immediately
   (skipWaiting + clientsClaim), deletes every cache, and unregisters itself, so a visitor
   can never be pinned to an old build by a service worker.
   The build stamp above changes on every deploy so browsers always see a new worker. */
var BUILD = '2026-12-13.127';

self.addEventListener('install', function () {
    self.skipWaiting();
});

self.addEventListener('activate', function (e) {
    e.waitUntil(
        caches.keys()
            .then(function (keys) {
                return Promise.all(keys.map(function (k) { return caches.delete(k); }));
            })
            .then(function () {
                return self.clients.claim();
            })
            .then(function () { return self.registration.unregister(); })
            .catch(function () {
                try { return self.registration.unregister(); } catch (err) {}
            })
    );
});

self.addEventListener('fetch', function () {});
