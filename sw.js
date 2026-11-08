/* RankUp's offline copy. scripts/build.mjs makes sw.js from this file, with the
 * version and the list of files filled in: edit this one, not sw.js.
 *
 * The game's own files always come from the network first, so a new version is
 * never held back (a phone kept a two-rounds-old game on 7 Nov 2026). The saved
 * copy is used only with no connection, or after 4 seconds without an answer. */
const CACHE = "rankup-ce519ba604";
const FILES = ["./","config.js","dist/rankup.css?v=cdd283d597","dist/rankup.js?v=5cd947650b","dist/decks.json?v=af5c0fd11e","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-180.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.indexOf("rankup-") === 0 && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== self.location.origin && !fonts) return;
  // The typeface never changes: the saved copy first.
  if (fonts) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    })));
    return;
  }
  e.respondWith(new Promise((resolve) => {
    let done = false;
    const answer = (res) => { if (!done && res) { done = true; resolve(res); } };
    const saved = () => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("./") : null));
    const slow = setTimeout(() => saved().then(answer), 4000);
    fetch(req).then((res) => {
      clearTimeout(slow);
      if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      answer(res);
    }).catch(() => {
      clearTimeout(slow);
      saved().then((hit) => answer(hit || Response.error()));
    });
  }));
});
