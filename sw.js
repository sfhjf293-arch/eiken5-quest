const CACHE_NAME = "eiken5-quest-v4-chameleon";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/data-meta.js",
  "./js/data-vocab.js",
  "./js/data-grammar.js",
  "./js/data-reorder.js",
  "./js/data-listening.js",
  "./js/sound.js",
  "./js/action-bubble.js",
  "./js/action-chameleon.js",
  "./js/app.js",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-preview.jpg",
  "./icons/mascot-cheer.jpg",
  "./assets/world-map.jpg",
  "./assets/boss-slime.jpg",
  "./assets/boss-dragon.jpg",
  "./assets/boss-golem.jpg",
  "./assets/boss-phoenix.jpg",
  "./assets/gacha-chest.jpg",
  "./assets/chameleon-hero.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
