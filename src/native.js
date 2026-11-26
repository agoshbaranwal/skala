/* Skala — when the game runs inside its iPhone/iPad app. Load before ui.js. On the web this file
 * does nothing. Inside the app it gives the game what a web page can't have for sure:
 *   - progress kept in the phone's own storage (iOS may clear a web view's storage when space is short)
 *   - a real tap in the hand (iPhones have no web vibration)
 *   - the phone's share sheet, with the picture
 *   - the evening reminder, set on the phone itself: no server, no account */
(function (root) {
  "use strict";
  const C = root.Capacitor;
  const on = !!C && ((C.isNativePlatform && C.isNativePlatform()) || (C.getPlatform && C.getPlatform() !== "web") || (C.platform && C.platform !== "web"));
  // The app's plugins, whichever way this version of its bridge offers them; nothing is bundled here.
  const plug = (name) => {
    if (C.Plugins && C.Plugins[name]) return C.Plugins[name];
    if (C.registerPlugin) return C.registerPlugin(name);
    if (C.nativePromise) return new Proxy({}, { get: (_, m) => (opts) => C.nativePromise(name, String(m), opts || {}) });
    return null;
  };
  const P = {};
  if (on) ["Preferences", "Haptics", "Share", "Filesystem", "LocalNotifications", "SplashScreen", "StatusBar", "App"].forEach((k) => { P[k] = plug(k); });
  const N = {
    on: on,
    platform: on && C.getPlatform ? C.getPlatform() : "web",
    /* Android (Round 21, the Play Store app): the phone's own back button, and Skala links opening in the app.
     *   onBack(fn): fn() returns true when the game went back a step; when it can't (on the home), the app goes to the
     *   background, as Android apps do. A link (https://playskala.vercel.app/?...) opens the game at that link. */
    onBack: function (fn) {
      if (!on || !P.App || N.platform !== "android") return;
      try { P.App.addListener("backButton", () => { if (!fn()) P.App.minimizeApp().catch(() => {}); }); } catch (e) { /* no back handling */ }
    },
    onLink: function () {
      if (!on || !P.App) return;
      try {
        P.App.addListener("appUrlOpen", (e) => {
          try { const u = new URL(e.url); if (u.search && u.search !== location.search) location.href = location.pathname + u.search; } catch (x) { /* not a link of ours */ }
        });
      } catch (e) { /* no links */ }
    },
    // Everything the game wrote, kept in the phone's storage too; put back if the web view lost it.
    restore: async function (prefix) {
      if (!on || !P.Preferences) return;
      try {
        const keys = (await P.Preferences.keys()).keys.filter((k) => k.indexOf(prefix) === 0);
        for (const k of keys) { if (localStorage.getItem(k) === null) { const v = await P.Preferences.get({ key: k }); if (v.value !== null) localStorage.setItem(k, v.value); } }
      } catch (e) { /* play on with what the web view has */ }
    },
    save: function (key, value) { if (on && P.Preferences) P.Preferences.set({ key: key, value: value }).catch(() => {}); },
    drop: function (key) { if (on && P.Preferences) P.Preferences.remove({ key: key }).catch(() => {}); },
    buzz: function (pattern, meaning) {
      if (!on || !P.Haptics) return false;
      const kind = meaning === "success" ? "SUCCESS" : meaning === "error" ? "ERROR" : Array.isArray(pattern) ? "ERROR" : pattern >= 18 ? "SUCCESS" : null;
      if (kind) P.Haptics.notification({ type: kind }).catch(() => {});
      else P.Haptics.impact({ style: pattern >= 12 ? "MEDIUM" : "LIGHT" }).catch(() => {});
      return true;
    },
    // Share a picture (a data: address) and words through the phone's own sheet.
    share: async function (text, url, dataUrl, name) {
      if (!on || !P.Share) return false;
      let files;
      if (dataUrl && P.Filesystem) {
        const f = await P.Filesystem.writeFile({ path: name || "skala.png", data: dataUrl.split(",")[1], directory: "CACHE" });
        files = [f.uri];
      }
      await P.Share.share(Object.assign({ text: text }, url ? { url: url } : {}, files ? { files: files } : {}));
      return true;
    },
    // The evening reminder: one notification at 8 pm, today if it's still ahead and not played, else tomorrow.
    canRemind: on && !!P.LocalNotifications,
    remindAsk: async function () {
      if (!N.canRemind) return false;
      try { const r = await P.LocalNotifications.requestPermissions(); return r.display === "granted"; } catch (e) { return false; }
    },
    remindSet: async function (playedToday, body) {
      if (!N.canRemind) return;
      try {
        await P.LocalNotifications.cancel({ notifications: [{ id: 2026 }] });
        const at = new Date(); at.setHours(20, 0, 0, 0);
        if (playedToday || at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
        await P.LocalNotifications.schedule({ notifications: [{ id: 2026, title: "Skala", body: body, schedule: { at: at, allowWhileIdle: true } }] });
      } catch (e) { /* the reminder is a nicety */ }
    },
    remindOff: async function () { if (N.canRemind) { try { await P.LocalNotifications.cancel({ notifications: [{ id: 2026 }] }); } catch (e) { /* gone */ } } },
    ready: function () {
      if (!on) return;
      try { if (P.SplashScreen) P.SplashScreen.hide(); } catch (e) { /* no splash */ }
      N.bar(true);
    },
    // "LIGHT" means dark text, for a light page.
    bar: function (dark) { if (!on || !P.StatusBar) return; try { const r = P.StatusBar.setStyle({ style: dark ? "DARK" : "LIGHT" }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* no bar */ } }
  };
  root.TriviwNative = N;
})(typeof window !== "undefined" ? window : globalThis);
