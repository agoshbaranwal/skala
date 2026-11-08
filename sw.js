/* Triviw's offline copy. scripts/build.mjs makes sw.js from this file, with the
 * version and the list of files filled in: edit this one, not sw.js.
 *
 * The game's own files always come from the network first, so a new version is
 * never held back (a phone kept a two-rounds-old game on 7 Nov 2026). The saved
 * copy is used only with no connection, or after 4 seconds without an answer. */
const CACHE = "rankup-c935e984e7";
const FILES = ["./","config.js","dist/rankup.css?v=5f2be406ea","dist/rankup.js?v=344584f91f","dist/decks.json?v=a3aa5315ba","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-180.png"];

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

// The evening reminder (his pick, 8 Nov 2026): the server sends an empty push around 8 pm to
// players who asked for it and haven't played today; this shows it. Tapping it opens the game.
self.addEventListener("push", (e) => {
  e.waitUntil(self.registration.showNotification("Triviw", {
    body: "One game keeps your streak going.",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: "streak",
    renotify: false
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.indexOf(self.registration.scope) === 0);
    return open ? open.focus() : self.clients.openWindow("./");
  }));
});
