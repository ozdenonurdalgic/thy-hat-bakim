/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Service worker: tüm dosyaları ilk açılışta önbelleğe alır, sonra ağsız çalışır.
// ASSETS listesi ve sürüm `node scripts/sw-assets.mjs` ile üretilir; dosya ekleyince yeniden çalıştırın.
const VERSION = '821b6c422b';
const CACHE = 'hat-bakim-' + VERSION;
const ASSETS = [
  "./",
  "app.js",
  "data-a320.js",
  "data-a330.js",
  "data-b787.js",
  "data-cabin.js",
  "data-common.js",
  "data-fuselage.js",
  "data-gear-doors.js",
  "data-systems.js",
  "data-systems2.js",
  "data-systems3.js",
  "data-tail-engine.js",
  "data-wings.js",
  "data.js",
  "geom.js",
  "groups.js",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "img/aft-cargo.jpg",
  "img/cockpit.jpg",
  "img/credits.js",
  "img/fwd-cargo.jpg",
  "img/outflow.jpg",
  "img/packs.jpg",
  "img/vhf.jpg",
  "index.html",
  "inspections.js",
  "manifest.webmanifest",
  "model-cabin.js",
  "model-engine-gear.js",
  "model.js",
  "names.js",
  "parts-cabin.js",
  "parts.js",
  "pwa.js",
  "style.css",
  "takip.html",
  "tracker-data.js",
  "tracker-views.js",
  "tracker.css",
  "tracker.js",
  "vendor/three/BufferGeometryUtils.js",
  "vendor/three/OrbitControls.js",
  "vendor/three/RoomEnvironment.js",
  "vendor/three/three.min.js"
];

self.addEventListener('install', e => {
  // Yönlendirilmiş yanıtlar (ör. index.html → /) sayfa olarak sunulamaz; temiz kopyası saklanır
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(u => fetch(u).then(r => {
    if (!r.ok) throw new Error(u + ' ' + r.status);
    return c.put(u, r.redirected ? new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers }) : r);
  })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Önce önbellek; yoksa ağ (gelen yanıt önbelleğe eklenir)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  })));
});
