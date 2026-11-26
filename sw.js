/* Skala's offline copy. scripts/build.mjs makes sw.js from this file, with the
 * version and the list of files filled in: edit this one, not sw.js.
 *
 * The game's own files always come from the network first, so a new version is
 * never held back (a phone kept a two-rounds-old game on 7 Nov 2026). The saved
 * copy is used only with no connection, or after 4 seconds without an answer. */
const CACHE = "rankup-1ff72b676a";
const FILES = ["./","config.js","dist/rankup.css?v=68333998ae","dist/rankup.js?v=3a4280ceb0","dist/decks-meta.json?v=305b8b5ca7","dist/decks.json?v=6bc21ac401","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-180.png","icons/favicon-32.png","fonts/anton-latin-400-normal.woff2","fonts/anton-latin-ext-400-normal.woff2","fonts/inter-cyrillic-wght-normal.woff2","fonts/inter-latin-ext-wght-normal.woff2","fonts/inter-latin-wght-normal.woff2","fonts/rubik-cyrillic-wght-normal.woff2","fonts/rubik-latin-ext-wght-normal.woff2","fonts/rubik-latin-wght-normal.woff2"];

// Never all or nothing (11 Nov 2026: an Android kept an old version): on a poor connection one file that fails to save
// must not keep a phone on the old copy. What fails is fetched again when the game asks for it.
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => (k.indexOf("rankup-") === 0 && k !== CACHE) || k === "skala-pics").map((k) => caches.delete(k)))) // Round 27: the 192 px pictures go (320 px since)
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== self.location.origin && !fonts) return;
  // The typeface never changes: the saved copy first.
  // Round 26: a card's picture never changes under its name, so it's kept in a cache of its own, across versions (renamed in
  // Round 27, when every picture was made again at 320 px).
  if (url.pathname.indexOf("/pics/") >= 0 && url.origin === self.location.origin) {
    e.respondWith(caches.open("skala-pics-2").then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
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
      // The server failing (a 5xx, or the host paused: Round 21's launch check) is no answer: the saved copy answers if
      // there is one, so solo play goes on (friend games say they can't connect).
      if (res.status >= 500) return saved().then((hit) => answer(hit || res));
      if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      // The saved copy already answered a slow page: now that the network has, tell the page, so it can move to the newer one.
      if (done && req.mode === "navigate" && res.ok) self.clients.matchAll({ type: "window" }).then((list) => list.forEach((cl) => cl.postMessage({ kind: "fresh" })));
      answer(res);
    }).catch(() => {
      clearTimeout(slow);
      saved().then((hit) => answer(hit || Response.error()));
    });
  }));
});

// The evening reminder (his pick, 8 Nov 2026): the server sends an empty push around 8 pm to
// players who asked for it and haven't played today; this shows it, worded with the streak the
// game left in the cache ("triviw-meta"). The words vary: a fresh line works better than the
// same one every evening (Duolingo's finding), and nothing guilts.
const REMIND = {
  streak: ["Your %n-day streak is waiting", "One game makes it %m", "A quick game keeps your %n-day streak going"],
  start: ["Today's puzzle is waiting", "One quick game today?", "Eight tiles today, can you get them all?"]
};
self.addEventListener("push", (e) => {
  e.waitUntil(caches.open("triviw-meta").then((c) => c.match("/__streak")).then((r) => (r ? r.json() : null)).catch(() => null).then((s) => {
    const n = (s && s.n) || 0, words = (s && s.words) || REMIND, pool = n >= 3 ? words.streak : words.start;
    const body = pool[Math.floor(Math.random() * pool.length)].replace("%n", n).replace("%m", n + 1);
    return self.registration.showNotification("Skala", { body: body, icon: "icons/icon-192.png", badge: "icons/monochrome-512.png", tag: "streak", renotify: false, data: { url: "./?p=today" } });
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.indexOf(self.registration.scope) === 0);
    const url = (e.notification.data && e.notification.data.url) || "./";
    return open ? open.focus() : self.clients.openWindow(url);
  }));
});
