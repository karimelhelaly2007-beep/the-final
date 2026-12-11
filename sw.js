/* This site no longer uses a service worker.
   Any older service worker that is still installed picks up this version,
   deletes every cache it made, and then unregisters itself. */
self.addEventListener('install', function () {
    self.skipWaiting();
});

self.addEventListener('activate', function (e) {
    e.waitUntil(
        caches.keys()
            .then(function (keys) {
                return Promise.all(keys.map(function (k) { return caches.delete(k); }));
            })
            .then(function () { return self.registration.unregister(); })
            .catch(function () { return self.registration.unregister(); })
    );
});

self.addEventListener('fetch', function () {});
