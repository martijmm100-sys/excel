/* Excel Ladder — service worker (offline-first app shell).
   All paths are relative so the app works from any GitHub Pages subpath.
   Bump CACHE when you change any cached file to force an update. */
var CACHE = "excel-ladder-v2";
var ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "manifest.json",
  "js/courseData.js",
  "js/questionBank.js",
  "js/progressEngine.js",
  "js/rewardEngine.js",
  "js/gameEngine.js",
  "js/app.js",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "courseData.js",
  "questionBank.js",
  "progressEngine.js",
  "rewardEngine.js",
  "gameEngine.js",
  "app.js",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // cache individually so one 404 can't abort the whole install
      return Promise.all(ASSETS.map(function (url) {
        return c.add(url).catch(function () { /* ignore a missing optional asset */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        // cache successful same-origin GETs for next time
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        // offline navigation fallback -> app shell
        if (req.mode === "navigate") return caches.match("index.html");
      });
    })
  );
});
