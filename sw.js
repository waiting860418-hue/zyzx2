const CACHE_NAME = "zyzx-go-v2-1-mobile";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./zhuyin.js",
  "./zixing.js",
  "./manifest.webmanifest",
  "./logo.svg",
  "./icon-192.svg",
  "./icon-512.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
