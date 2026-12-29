// Offline: Lektionen und Tastatur liegen komplett im Cache. Mit Netz gilt immer die neueste Fassung.
// Der Emulator (emu/) bleibt draußen: Er ist groß und lädt seine Firmware ohnehin aus dem Netz.
const CACHE = "fm1-companion-8";
const FILES = ["./", "index.html", "style.css", "app.js", "music.js", "panel.js", "keyboard.js", "exercises.js", "studio.js",
  "lesson01.js", "lesson02.js", "lesson03.js", "lesson04.js", "lesson05.js", "lesson06.js", "lesson07.js", "songs.js", "final.js", "build.js", "mine.js",
  "test.html", "test.css", "test.js", "manifest.webmanifest", "icons/192.png", "icons/512.png",
  "fonts/dm-mono-400.woff2", "fonts/dm-mono-500.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((names) => Promise.all(names.filter((n) => n.startsWith("fm1-companion-") && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (url.pathname.startsWith(scope.pathname + "emu/")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const kept = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!kept) return fresh;
    fresh.catch(() => {});
    const late = new Promise((done) => setTimeout(() => done(kept), 2500));   // schlechtes Netz: nicht warten
    return Promise.race([fresh.catch(() => kept), late]);
  })());
});
