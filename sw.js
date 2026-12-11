/* The Final - offline cache. Bump BUILD whenever the site changes. */
var BUILD = '2026-12-13.51';
var CORE = 'tf-core-' + BUILD;
var BOOKS = 'tf-books';
/* Inside the Android app the page is served from https://localhost (bundled
   files). There the live site is the source of truth for content, so a newer
   build on the site is mirrored into the cache and served from then on. */
var REMOTE = (self.location.origin.indexOf('localhost') !== -1)
    ? 'https://karimelhelaly2007-beep.github.io/the-final/'
    : '';

var CORE_FILES = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./arabic-1.js?v=2026-12-1325",
    "./arabic-1-b.js?v=2026-12-1325",
    "./arabic-1-c.js?v=2026-12-1325",
    "./fikr-arabi.js?v=2026121327",
    "./fikr-arabi-b.js?v=2026121327",
    "./fikr-arabi-c.js?v=2026121327",
    "./fikr-arabi-d.js?v=2026121327",
    "./fikr-arabi-e.js?v=2026121327",
    "./sociology-intro.js?v=2026121328",
    "./sociology-intro-b.js?v=2026121328",
    "./sociology-intro-c.js?v=2026121328",
    "./sociology-intro-d.js?v=2026121328",
    "./sociology-intro-e.js?v=2026121328",
    "./social-psychology.js?v=2026-12-1326",
    "./social-psychology-b.js?v=2026-12-1326",
    "./social-psychology-c.js?v=2026-12-1326",
    "./social-psychology-d.js?v=2026-12-1326",
    "./social-psychology-e.js?v=2026-12-1326",
    "./social-psychology-f.js?v=2026-12-1326",
    "./anthropology.js?v=2026121329",
    "./anthropology-b.js?v=2026121329",
    "./anthropology-c.js?v=2026121329",
    "./anthropology-d.js?v=2026121329",
    "./anthropology-e.js?v=2026121329",
    "./anthropology-f.js?v=2026121329",
    "./anthropology-g.js?v=2026121329",
    "./politics.js?v=2026121331",
    "./politics-b.js?v=2026121331",
    "./politics-c.js?v=2026121331",
    "./politics-d.js?v=2026121331",
    "./politics-e.js?v=2026121331",
    "./politics-f.js?v=2026121331",
    "./politics-g.js?v=2026121331",
    "./politics-h.js?v=2026121331",
    "./politics-i.js?v=2026121331",
    "./politics-j.js?v=2026121331",
    "./social-work.js?v=2026121333",
    "./social-work-b.js?v=2026121333",
    "./social-work-c.js?v=2026121333",
    "./social-work-d.js?v=2026121333",
    "./social-work-e.js?v=2026121333",
    "./social-work-f.js?v=2026121333",
    "./social-work-g.js?v=2026121333",
    "./social-work-h.js?v=2026121333",
    "./social-work-i.js?v=2026121333",
    "./english-1.js?v=2026121341",
    "./english-1-b.js?v=2026121341",
    "./english-1-c.js?v=2026121341",
    "./english-1-d.js?v=2026121341",
    "./english-1-e.js?v=2026121341",
    "./english-1-f.js?v=2026121341",
    "./english-1-g.js?v=2026121341",
    "./english-1-h.js?v=2026121341",
    "./english-1-i.js?v=2026121341"
];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CORE).then(function (c) {
        return Promise.all(CORE_FILES.map(function (u) {
            return fetch(u, { credentials: 'same-origin' }).then(function (r) {
                if (r && (r.ok || r.type === 'opaque')) return c.put(u, r);
            }).catch(function () {});
        }));
    }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (ks) {
        return Promise.all(ks.map(function (k) {
            return (k === CORE || k === BOOKS) ? null : caches.delete(k);
        }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var u = new URL(req.url);
    if (u.origin !== self.location.origin) return;
    if (/\/build\.json$/.test(u.pathname)) return;

    if (req.mode === 'navigate' && REMOTE) {
        e.respondWith(caches.open(CORE).then(function (c) {
            return c.match('./index.html').then(function (hit) {
                if (hit) return hit;
                return fetch(req).then(function (r) { return r; });
            });
        }));
        return;
    }

    if (req.mode === 'navigate') {
        e.respondWith(fetch(req).then(function (r) {
            if (r && r.ok) {
                var a = r.clone(), b = r.clone();
                caches.open(CORE).then(function (c) { c.put('./index.html', a); c.put('./', b); }).catch(function () {});
            }
            return r;
        }).catch(function () {
            return caches.open(CORE).then(function (c) {
                return c.match('./index.html').then(function (hit) { return hit || c.match('./'); });
            }).then(function (hit) {
                if (hit) return hit;
                return new Response('<!doctype html><meta charset="utf-8"><title>The Final</title>'
                    + '<body style="background:#05060f;color:#edeaf7;font-family:system-ui;padding:28px;line-height:1.8">'
                    + '\u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u062d\u062a\u0627\u062c \u0646\u062a \u0623\u0648\u0644 \u0645\u0631\u0629 \u0639\u0634\u0627\u0646 \u064a\u062d\u0641\u0638 \u0646\u0641\u0633\u0647 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632.',
                    { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
            });
        }));
        return;
    }

    if (/\/books-[^\/]*\.js$/.test(u.pathname) || /\.pdf$/.test(u.pathname)) {
        e.respondWith(caches.open(BOOKS).then(function (c) {
            return c.match(req, { ignoreSearch: true }).then(function (hit) {
                if (hit) return hit;
                return fetch(req).then(function (r) {
                    if (r && r.ok) c.put(req, r.clone());
                    return r;
                });
            });
        }));
        return;
    }

    e.respondWith(caches.open(CORE).then(function (c) {
        return c.match(req, { ignoreSearch: true }).then(function (hit) {
            if (hit) return hit;
            return fetch(req).then(function (r) {
                if (r && r.ok && r.type === 'basic') c.put(req, r.clone());
                return r;
            }).catch(function () { return new Response('', { status: 504, statusText: 'offline' }); });
        });
    }));
});


/* ---- over the air content refresh (Android app only) ---- */
async function tfMirror(remote) {
    var bust = '?t=' + Date.now();
    var bres = await fetch(remote + 'build.json' + bust, { cache: 'no-store' });
    if (!bres.ok) return false;
    var bj = await bres.json();
    var ver = String((bj && bj.v) || '');
    if (!ver) return false;
    var hres = await fetch(remote + 'index.html' + bust, { cache: 'no-store' });
    if (!hres.ok) return false;
    var html = await hres.text();
    if (!html || html.length < 5000) return false;
    var srcs = [], re = /<script[^>]*\ssrc="([^"]+)"/g, m;
    while ((m = re.exec(html))) srcs.push(m[1]);
    if (!srcs.length) return false;
    var files = [], fail = 0;
    for (var i = 0; i < srcs.length; i++) {
        var path = srcs[i].replace(/^\.?\//, '');
        try {
            var r = await fetch(remote + path, { cache: 'no-store' });
            if (!r.ok) { fail++; continue; }
            files.push([path, await r.text()]);
        } catch (err) { fail++; }
    }
    if (fail) return false;
    var c = await caches.open(CORE);
    for (var j = 0; j < files.length; j++) {
        await c.put('./' + files[j][0], new Response(files[j][1], {
            headers: { 'Content-Type': 'application/javascript; charset=utf-8' }
        }));
    }
    await c.put('./index.html', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    await c.put('./', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    await c.put('./ota-version', new Response(ver));
    return true;
}

self.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type !== 'mirror' || !d.remote) return;
    var client = e.source;
    tfMirror(d.remote).then(function (ok) {
        if (client) client.postMessage({ type: 'ota-done', ok: !!ok });
    }).catch(function () {
        if (client) client.postMessage({ type: 'ota-done', ok: false });
    });
});
