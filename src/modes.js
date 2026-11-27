/* Skala — Round 27's new ways to play, all alone (his words, 26 Nov 2026: "I don't need any new matches with other
 * people/friends. We need to bring users that play as a single player first ... implement as many as you think is best").
 * Each is a format people already know (his "familiar patterns" rule), on Rush's and Rank's pieces (one look):
 *   Survival        Rush without the clock; the third wrong answer ends it (chess.com's Puzzle Rush Survival). Lives in
 *                   src/more.js (tot with surv), so it shares every piece of Rush.
 *   Fastest Finger  four tiles: tap them in order, lock it in, against the clock; ten sets (KBC's Fastest Finger First).
 *   Groups          sixteen tiles of one category: find the four biggest, the next four, and so on; four mistakes
 *                   (NYT's Connections grid).
 *   Real or fake    one tile, four numbers: only one is its own (the others belong to other tiles of the category); ten
 *                   tiles, a fact after each one (the learning one).
 * The judge of every piece, his words of 26 Nov 2026: "genuinely engaging and thrilling gameplay. The fact that the user
 * learns something. If it is genuinely relevant for the players. If the games are fun." */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine, I = root.TriviwI18n;
  if (!T || !T._ || !E) return;
  const { h, icon, tx, rich, App, WAYS, LEVEL_NAMES, buzz, TICK, CROSS, art, plural } = T._;
  const KNOWN_MAX = { easy: 1, normal: 2, hard: 3 };
  // New on the category sheet for two weeks from Round 27's release.
  const ADDED = "2026-11-28";
  const fresh = () => { const days = (Date.parse(E.utcDay() + "T00:00:00Z") - Date.parse(ADDED + "T00:00:00Z")) / 86400000; return days >= 0 && days < 14; };
  WAYS.survival = { art: "survival", fresh: fresh, get name() { return tx("Survival"); }, get line() { return tx("Three lives, no clock"); } };
  WAYS.fastest = { art: "fastest", fresh: fresh, get name() { return tx("Fastest Finger"); }, get line() { return tx("Put four in order, fast"); } };

  const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
  const shuffle = (list, rand) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const squares = (list) => list.map((x) => (x ? "\u{1F7E9}" : "\u{1F7E5}")).join("");
  const secs = (ms) => I.dec1(Math.round(ms / 100) / 10);

  // Which way to play starts from a category (or the mix, deck null). Rush and Rank are the board's own.
  App.prototype.playWay = function (w, dk, o) {
    o = Object.assign({ deck: dk || null }, o || {});
    if (w === "survival" && this.tot) { this.tot(Object.assign(o, { surv: true })); return true; }
    if (w === "fastest") { this.fastest(o); return true; }
    if (w === "groups") { this.groupsGame(o); return true; }
    if (w === "real") { this.realGame(o); return true; }
    return false;
  };

  /* Round 27, B0 and A6: a game played alone, counted when it ends (only with the counting consent: UK and Europe ask
   * first): its result and each answer as [card, the other card or "", right], against the device's random code. Then, when
   * at least five others played the same game today, "Equal or better than X% of today's players" (only from 50% up: the
   * research, never a line that makes most players feel worse). */
  App.prototype.countGame = function (mode, what, lvl, score, items, panel) {
    if (!this.cloud || !this.counting || !this.counting()) return;
    const args = { dev: this.dev(), mode: mode, what: what || "all", lvl: lvl || "normal", region: this.region() || "w", score: score, items: (items || []).slice(0, 120) };
    this.cloud.rpc("count_game", args).then(() => (panel ? this.standLine(panel, args) : null)).catch(() => {});
  };
  App.prototype.standLine = async function (panel, a) {
    const r = await this.cloud.rpc("game_standing", { mode: a.mode, what: a.what, lvl: a.lvl, score: a.score, dev: a.dev });
    if (!r || !r.ok || !r.data || !panel.isConnected) return;
    const n = r.data.players, pct = n ? Math.round((100 * r.data.atOrBelow) / n) : 0;
    if (n < 5 || pct < 50 || panel.querySelector(".ru-standx")) return;
    const box = h("div", { class: "ru-stand ru-standx" }, h("p", { class: "ru-standline" }, rich("Equal or better than {n}% of today's players", { n: h("b", { text: String(pct) }) })));
    const after = panel.querySelector(".ru-marks") || panel.querySelector(".ru-mtrack") || panel.querySelector(".ru-end-head"); // Round 28: the compact panel can have a photo and a medal track and no marks
    if (after) after.after(box);
    this.lastStand = { mode: a.mode, what: a.what, pct: pct };
  };
  // How often players get each of these tiles right (tiles with 20 answers or more): { card: [answers, right] }.
  App.prototype.crowdOf = async function (ids) {
    if (!this.cloud || !ids.length) return {};
    try { const r = await this.cloud.rpc("card_stats", { cards: ids.slice(0, 200) }); return r && r.ok && r.data && typeof r.data === "object" ? r.data : {}; } catch (e) { return {}; }
  };

  /* Badges (Round 27, D2, his pick): a small set on You, each a thing you did, never points or levels. Worked out from
   * what this device already keeps, so a saved game brings them along. */
  App.prototype.badges = function () {
    const st = this.st, keys = (p) => st.keys(p), num = (k) => +st.get(k, 0) || 0;
    const streak = st.get("streak", {}) || {}, bestStreak = Math.max(streak.best || 0, streak.n || 0);
    const dailies = keys("daily:").map((k) => st.get(k, null)).filter(Boolean);
    const decks = (this.allDecks || this.decks).filter((d) => d.cards && d.cards.length);
    const fullAlbum = decks.some((d) => this.albumOf(d).size >= d.cards.length);
    const rankGold = keys("best:").some((k) => /^best:(easy|normal|hard):/.test(k) && num(k) >= 15);
    const rushGold = ["easy", "normal", "hard"].some((l) => keys("rush2:best:" + l + ":").some((k) => num(k) >= T._.RUSH_MEDALS[l][0][0]));
    const friends = new Set(); (this.history() || []).forEach((x) => (x.w || []).forEach((n) => friends.add(n)));
    const ff = keys("ff:best:").some((k) => (st.get(k, {}) || {}).s >= 5), grp = keys("grp:best:").some((k) => { const b = st.get(k, {}) || {}; return b.s >= 20; });
    return [
      { id: "s7", mark: "7", name: tx("7-day streak"), got: bestStreak >= 7 },
      { id: "s30", mark: "30", name: tx("30-day streak"), got: bestStreak >= 30 },
      { id: "s100", mark: "100", name: tx("100-day streak"), got: bestStreak >= 100 },
      { id: "perfect", mark: "8/8", name: tx("A perfect puzzle"), got: dailies.some((d) => d.mode !== "rush" && d.length && d.score >= d.length) },
      { id: "album", mark: "60/60", name: tx("A full album"), got: fullAlbum },
      { id: "gold", mark: "1st", name: tx("First gold in Rank"), got: rankGold, m: "gold" },
      { id: "rushgold", mark: "1st", name: tx("First gold in Rush"), got: rushGold, m: "gold" },
      { id: "ff10", mark: "5/5", name: tx("Perfect Fastest Finger"), got: ff },
      { id: "groups", mark: "20", name: tx("A perfect Spot"), got: grp },
      { id: "friends", mark: "5", name: tx("Played with five friends"), got: friends.size >= 5 }
    ];
  };
  App.prototype.badgeBox = function () {
    const list = this.badges(), got = list.filter((b) => b.got).length;
    return h("section", { class: "ru-card ru-badges", "aria-label": tx("Badges") },
      h("div", { class: "hd" }, h("h2", { text: tx("Badges") }), h("span", { class: "n", text: tx("{a} of {b}", { a: got, b: list.length }) })),
      h("div", { class: "grid" }, list.map((b) => h("div", { class: "ru-badge", "data-got": String(b.got), "data-m": b.m || null, role: "img", "aria-label": b.name + ", " + (b.got ? tx("earned") : tx("not yet")) },
        h("span", { class: "mk", text: b.mark }), h("small", { text: b.name })))));
  };

  /* Music through YouTube (Round 27, C7, his pick: "Let's do youtube video"). A song's official video, after you've
   * answered: a button on the tile's details, in Review and in Real or fake. YouTube's own player in its privacy-enhanced
   * mode (youtube-nocookie.com), loaded only when tapped (nothing reaches YouTube before), at least 200 x 200 and nothing
   * drawn over it (YouTube's rules), the channel named under it. YouTube may show its own ads; Skala has none of its own. */
  App.prototype.ytButton = function (card) {
    if (!card || !card.yt || !/^[A-Za-z0-9_-]{11}$/.test(card.yt)) return null;
    return h("button", { class: "ru-btn ru-ytbtn", type: "button", "data-act": "video", onclick: () => this.ytSheet(card) },
      h("span", { class: "ru-ytplay", "aria-hidden": "true" }), h("span", { text: tx("Play the video") }));
  };
  App.prototype.ytSheet = function (card) {
    const app = root.TriviwNative && root.TriviwNative.on, origin = app ? "https://playskala.vercel.app" : location.origin;
    const src = "https://www.youtube-nocookie.com/embed/" + card.yt + "?autoplay=1&playsinline=1&rel=0&modestbranding=1&origin=" + encodeURIComponent(origin);
    let close;
    const frame = h("iframe", { class: "ru-ytframe", src: src, title: card.label, allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true, referrerpolicy: "strict-origin-when-cross-origin" });
    const panel = h("section", { class: "ru-sheet ru-ytsheet", role: "dialog", "aria-modal": "true", "aria-label": card.label },
      h("div", { class: "hd" }, h("h3", { text: card.label }), h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3))),
      h("div", { class: "ru-ytbox" }, frame),
      card.ytChannel ? h("p", { class: "ru-ytcredit", text: tx("Official video from {channel} on YouTube", { channel: card.ytChannel }) }) : null);
    close = this.overlay(panel, () => frame.remove(), false);
    if (this.hush) this.hush(); // the game's own sounds step aside
  };

  /* The tiles a way to play may deal from one category: the ones this region knows at this difficulty, lowest first; another
   * region's own tiles never (9). Few left (a small category on Easy): the next ring out. */
  App.prototype.modePool = function (deck, lvl, region, least) {
    let p = deck.cards.filter((c) => E.knownIn(c, region) <= KNOWN_MAX[lvl]);
    if (p.length < least) p = deck.cards.filter((c) => E.knownIn(c, region) < 9);
    if (p.length < least) p = deck.cards.slice();
    return p.slice().sort((a, b) => a.value - b.value);
  };
  // k tiles of one category, no two a coin flip (the same shown number, or closer than the category's gap). `span` is the
  // share of the pool they come from: all of it on Easy (far apart), a narrower window on Hard (close calls).
  const pickApart = (deck, pool, k, rand, seen, span) => {
    const fmt = (c) => E.format(c.value, deck.format);
    for (let tries = 0; tries < 50; tries++) {
      const free = pool.filter((c) => !seen.has(c.id));
      if (free.length < k) return null;
      const w = Math.max(k * 2, Math.round(free.length * span)), at = Math.floor(rand() * Math.max(1, free.length - w + 1));
      const window = shuffle(free.slice(at, at + w), rand), out = [];
      for (const c of window) {
        if (out.length >= k) break;
        if (out.every((o) => fmt(o) !== fmt(c) && !E.closeTo(deck, o, c) && o.value !== c.value)) out.push(c);
      }
      if (out.length === k) return out;
    }
    return null;
  };
  const SPAN = { easy: 1, normal: 0.6, hard: 0.32 };
  // The mix: a category for each set, from the ones that show here.
  App.prototype.modeDeck = function (deck0, rand) {
    if (deck0) return deck0;
    const list = this.soloMix().filter((d) => d.cards && d.cards.length >= 16);
    return list[Math.floor(rand() * list.length)] || this.decks[0];
  };
  // A photo tile: the thing's photo (or its category's colour and drawing), its name, and room for its number.
  App.prototype.modeTile = function (c, deck, cls, extra) {
    const img = this.pic(c, deck.id, "ru-mpic");
    return h("button", Object.assign({ class: "ru-mtile " + (img ? "has-pic" : "no-pic") + (cls ? " " + cls : ""), type: "button", "data-card": c.id, style: this.picStyle(c, deck.id) }, extra || {}),
      img || h("span", { class: "ru-mart", "aria-hidden": "true" }, art(T._.artKey(deck.id), 64)),
      h("span", { class: "ru-mshade", "aria-hidden": "true" }),
      h("b", { class: "nm", text: c.label }),
      h("span", { class: "val", "data-v": E.format(c.value, deck.format) }));
  };
  const coachLine = (app, k, words) => (app.coachDue(k) ? h("p", { class: "ru-x-rules ru-mcoach", "aria-live": "polite" }, h("span", { text: words })) : null);

  /* ---- First-time demos (Round 28, his ask: "a quick visual animated tutorial that is quick and easy to go through if a
   * user is playing them for the first time"). Shown once per way, before anything is timed: a small copy of the game
   * played by a ghost hand on real tiles from Height (known everywhere), two or three short captions, one Play button
   * that also skips. Replay from the game's settings ("How to play"). Quiz needs none (the format everyone knows). */
  const DEMO = { fastest: 1, survival: 1, groups: 1 };
  const HAND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 6a3 3 0 0 1 6 0v14l2-1a3 3 0 0 1 4 1l1 1 2-1a3 3 0 0 1 4 1l1 2 1-.5a3 3 0 0 1 4 2.5V36c0 6-4 10-10 10h-6c-4 0-7-2-9-5l-7-11a3 3 0 0 1 5-3l2 3z" fill="#fff" stroke="#111114" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  App.prototype.demoTiles = function (n) {
    const d = this.deckById("height") || this.decks.find((x) => x.cards && x.cards.length >= 20);
    if (!d || !d.cards || d.cards.length < n * 2) return null;
    const pool = d.cards.filter((c) => c.pic && E.knownIn(c, null) === 1).sort((a, b) => b.value - a.value);
    if (pool.length < n) return null;
    const out = []; for (let i = 0; i < n; i++) out.push(pool[Math.round((i * (pool.length - 1)) / Math.max(1, n - 1))]);
    return { deck: d, cards: out };
  };
  App.prototype.demoSheet = function (w, start) {
    const pack = this.demoTiles(w === "groups" ? 6 : 4);
    if (!pack) { start(); return; }
    const d = pack.deck, cs = pack.cards, fmt = (c) => E.format(c.value, d.format);
    const tile = (c, cls, extra) => h("div", Object.assign({ class: "ru-dtile " + (cls || ""), style: this.picStyle(c, d.id) }, extra || {}), this.pic(c, d.id, "ru-dpic"), h("span", { class: "ru-dshade" }), h("b", { text: c.label }), h("span", { class: "v", text: fmt(c) }));
    const hand = () => { const x = h("span", { class: "ru-dhand", "aria-hidden": "true" }); x.innerHTML = HAND; return x; };
    let stage, caps;
    if (w === "fastest") {
      caps = [tx("{top} first", { top: d.top || tx("Highest") }), tx("Fast and right wins")];
      const shown = [cs[2], cs[0], cs[3], cs[1]];
      stage = h("div", { class: "ru-dstage ff" }, shown.map((c) => tile(c, "strip", { "data-n": String(cs.indexOf(c) + 1) })), hand());
    } else if (w === "survival") {
      caps = [T._.sayLines(d.id).q || (d.top + "?"), tx("Three misses and you're out")];
      stage = h("div", { class: "ru-dstage sv" }, h("div", { class: "hearts" }, [0, 1, 2].map(() => h("i"))), h("div", { class: "pair" }, tile(cs[0], "card win"), tile(cs[2], "card")), hand());
    } else {
      const line = cs[2].value * 1.6;
      caps = [tx("Tap all that fit"), tx("Then check")];
      stage = h("div", { class: "ru-dstage sp" }, h("p", { class: "line", text: tx("Which are over {v}?", { v: E.format(Math.round(line), d.format) }) }),
        h("div", { class: "grid" }, [cs[3], cs[0], cs[4], cs[1], cs[5], cs[2]].map((c) => tile(c, "sq" + (c.value > line ? " yes" : "")))), h("span", { class: "ck", text: tx("Check") }), hand());
    }
    let close;
    const go = () => { if (close) close(); this.coachSeen("demo:" + w); start(); };
    const panel = h("section", { class: "ru-sheet ru-demo", role: "dialog", "aria-modal": "true", "aria-label": WAYS[w].name, "data-w": w },
      h("div", { class: "grab", "aria-hidden": "true" }),
      // Round 29 (the design sweep's D10, rule 4): a way out on every sheet, the same X as the other sheets.
      h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, T._.icon(T._.CROSS, 20, "currentColor", 3)),
      h("h3", { class: "ru-dtitle", text: WAYS[w].name }),
      h("p", { class: "ru-dcap", "aria-live": "polite" }, caps.map((t, i) => h("span", { style: "--i:" + i, text: t }))),
      stage,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "demo-play", text: tx("Play"), onclick: go }));
    close = this.overlay(panel, null, false); // a tap outside or Escape closes it too
  };
  const basePlayWay = App.prototype.playWay;
  App.prototype.playWay = function (w, dk, o) {
    if (DEMO[w] && this.coachDue("demo:" + w) && !(o && o.again)) { this.demoSheet(w, () => basePlayWay.call(this, w, dk, o)); return true; }
    return basePlayWay.call(this, w, dk, o);
  };
  App.prototype.demoAgain = function (w) { if (DEMO[w]) this.demoSheet(w, () => {}); };

  /* Round 28: today's puzzle in any way to play. The first game finished in today's category is the day's result, like
   * Rush's and Rank's; the streak counts it the same. */
  App.prototype.dailyFinish = function (o, mode, score, length, marks, deckId, lvl) {
    if (!o || !o.daily || o.again || this.st.get("daily:" + o.daily, null)) return;
    this.st.set("daily:" + o.daily, { score: score, length: length, marks: (marks || []).slice(0, 40), deck: deckId, mode: mode, level: lvl });
    if (this.dailyDayDone) this.dailyDayDone(o.daily);
  };

  /* ---- Fastest Finger (Round 28: "the timer starts before a player can read the options", his note, 27 Nov 2026) -----
   * Five sets. Each set: the question, then the four tiles deal in; the clock waits for the first tap, or 2.5 s after the
   * tiles land (reading time), then a 10 s limit drains. Tap them in order; the fourth tap locks (no Lock button); tapping a
   * numbered tile takes it back. The reveal slides them into the true order and counts each number up; a perfect set moves
   * on by itself, a missed one waits for Next so the four numbers can be read. Sets get closer as you go. */
  const FF_SETS = 5, FF_LIMIT = 10000, FF_WAIT = 2500;
  App.prototype.fastest = function (o) {
    if (this.needCards(o && o.deck)) { this.whenCards(() => this.fastest(o), o && o.deck); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level(), scope = deck0 ? deck0.id : "all";
    const seed = o.seed || newSeed(), rand = E.rng(seed), region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    this.playLvl = lvl;
    const bestKey = "ff:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, null);
    const seen = new Set(), sets = [], token = {};
    let set = 0, order = [], four = null, deck = null, t0 = 0, total = 0, timer = 0, waitT = 0, locked = false, started = false;
    const stop = () => { clearInterval(timer); timer = 0; clearTimeout(waitT); waitT = 0; };
    this.stopX(); this.xRun = token;
    const spanOf = (n) => Math.min(1, SPAN[lvl] * (n < 2 ? 1.5 : n < 4 ? 1 : 0.7));
    const deal = () => {
      for (let k = 0; k < 8; k++) {
        deck = this.modeDeck(deck0, rand);
        const got = pickApart(deck, this.modePool(deck, lvl, region, 12), 4, rand, seen, spanOf(set));
        if (got) { got.forEach((c) => seen.add(c.id)); return got; }
      }
      return null;
    };
    const perfect = () => sets.filter((x) => x.ok).length;
    const segs = () => h("div", { class: "ru-qzsegs ff", "aria-hidden": "true" }, Array.from({ length: FF_SETS }, (_, j) => h("i", { "data-s": j < sets.length ? (sets[j].ok ? "ok" : "no") : j === set ? "now" : "" })));
    const show = () => {
      if (this.xRun !== token) return;
      four = deal();
      if (!four) { end(); return; }
      order = []; locked = false; started = false;
      const top = deck.top || tx("Highest");
      const tiles = four.map((c, k) => this.modeTile(c, deck, "ru-fftile", { "data-n": "", style: this.picStyle(c, deck.id) + ";--k:" + k, onclick: () => tapTile(c) }));
      this.xScreen("ff", [
        this.xHead(deck0 ? deck0.name : deck.name, lvl, null, deck.id),
        this.xStrip(lvl, best0 ? best0.s : 0, h("div", { class: "ru-streak" }, rich("{n} perfect", { n: h("b", { text: String(perfect()) }) }))),
        segs(),
        h("div", { class: "ru-x-q ru-ffq" }, h("h1", { text: tx("{top} first", { top: top }) }), h("p", { class: "ru-ffverdict", "aria-live": "polite" })),
        h("div", { class: "ru-qztime ru-fftime", "data-wait": "1", "aria-hidden": "true" }, h("i")),
        h("div", { class: "ru-fflist deal", role: "list" }, tiles),
        h("div", { class: "ru-ffnext" })
      ]);
      this.xRun = token; this.helpNow = () => this.demoAgain("fastest");
      // Reading time: the clock starts at the first tap, or by itself once the tiles have been on screen for 2.5 s.
      waitT = setTimeout(() => startClock(), (this.reduce ? 0 : 700) + FF_WAIT);
      if (set === 0 && !o.again) this.note("play", "fastest", scope);
    };
    const startClock = () => {
      if (started || locked || this.xRun !== token) return;
      started = true; clearTimeout(waitT);
      t0 = performance.now();
      const bar = this.el.querySelector(".ru-fftime"); if (bar) delete bar.dataset.wait;
      const fill = bar && bar.querySelector("i");
      timer = setInterval(() => {
        if (this.xRun !== token || locked) return;
        const left = Math.max(0, 1 - (performance.now() - t0) / FF_LIMIT);
        if (fill) { fill.style.width = (left * 100).toFixed(1) + "%"; bar.dataset.low = left < 0.3 ? "1" : ""; }
        if (left <= 0) lockIn(true);
      }, 100);
    };
    const paint = () => {
      this.el.querySelectorAll(".ru-fftile").forEach((b) => {
        const k = order.indexOf(b.dataset.card);
        b.dataset.n = k >= 0 ? String(k + 1) : "";
        b.classList.toggle("on", k >= 0);
        b.setAttribute("aria-label", b.querySelector(".nm").textContent + (k >= 0 ? ", " + (k + 1) : ""));
      });
    };
    const tapTile = (c) => {
      if (locked || this.xRun !== token) return;
      if (!started) startClock();
      const i = order.indexOf(c.id);
      if (i >= 0) order.splice(i, 1); else if (order.length < 4) order.push(c.id);
      this.tone(440 + order.length * 110, 60, 0.03, "sine"); buzz(8);
      paint();
      if (order.length === 4) { locked = true; this.xWait = setTimeout(() => { locked = false; lockIn(false); }, 160); }
    };
    const lockIn = (timedOut) => {
      if (this.xRun !== token || (locked && !timedOut && order.length < 4)) return;
      locked = true;
      const ms = started ? Math.min(FF_LIMIT, performance.now() - t0) : FF_LIMIT; stop();
      const truth = four.slice().sort((a, b) => b.value - a.value).map((c) => c.id);
      const ok = !timedOut && truth.every((id, k) => order[k] === id);
      const inPlace = truth.filter((id, k) => order[k] === id).length;
      sets.push({ ok: ok, ms: ms, ids: truth, picked: order.slice() });
      if (ok) { total += ms; this.albumAdd(deck.id, truth); }
      // The tiles slide to where they belong, each number counting up; a tile you had elsewhere says where you put it.
      const list = this.el.querySelector(".ru-fflist");
      list.classList.remove("deal");
      const first = new Map([...list.children].map((b) => [b.dataset.card, b.getBoundingClientRect()]));
      truth.forEach((id) => { const b = list.querySelector('[data-card="' + id + '"]'); if (b) list.append(b); });
      const fmt = (v) => E.format(v, deck.format);
      [...list.children].forEach((b, k) => {
        const c = four.find((x) => x.id === b.dataset.card), mine = order.indexOf(b.dataset.card);
        b.classList.remove("on"); b.classList.add("shown", mine === k ? "win" : "lose");
        b.dataset.n = String(k + 1); b.disabled = true;
        if (mine !== k && mine >= 0) b.append(h("small", { class: "you", text: tx("you {n}", { n: mine + 1 }) }));
        const v = b.querySelector(".val");
        if (v) { if (this.reduce || !T._.roll) v.textContent = v.dataset.v; else T._.roll(v, Math.max(1, c.value / 20), c.value, fmt, 420); }
        const was = first.get(b.dataset.card), now = b.getBoundingClientRect();
        if (was && !this.reduce && b.animate) b.animate([{ transform: "translateY(" + (was.top - now.top) + "px)" }, { transform: "none" }], { duration: 380, delay: k * 60, easing: "cubic-bezier(.2,.9,.3,1)", fill: "backwards" });
      });
      const verdict = ok ? tx("Perfect · {s} s", { s: secs(ms) }) : timedOut ? tx("Time's up") : tx("{n} of 4 in place", { n: inPlace });
      const vd = this.el.querySelector(".ru-ffverdict"); if (vd) { vd.textContent = verdict; vd.dataset.s = ok ? "ok" : "no"; vd.classList.add("in"); }
      const sg = this.el.querySelectorAll(".ru-qzsegs i")[set]; if (sg) sg.dataset.s = ok ? "ok" : "no";
      const sc = this.el.querySelector(".ru-xstrip .ru-streak b"); if (sc) { sc.textContent = String(perfect()); sc.classList.remove("bump"); void sc.offsetWidth; sc.classList.add("bump"); }
      const bar = this.el.querySelector(".ru-fftime"); if (bar) bar.dataset.done = ok ? "ok" : "no";
      if (ok) { this.sfx("right", Math.min(set, 10)); buzz(18, "success"); } else { this.sfx("wrong"); buzz([30, 40, 30], "error"); }
      this.countTile(ok, set === 0);
      this.say(verdict);
      set++;
      const go = () => { if (this.xRun !== token) return; if (set >= FF_SETS) end(); else show(); };
      if (ok) this.xWait = setTimeout(go, 1600);
      else { const nx = this.el.querySelector(".ru-ffnext"); if (nx) { T._.refill(nx, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: set >= FF_SETS ? tx("See how you did") : tx("Next"), onclick: go })); const b = nx.querySelector("button"); if (b) b.focus({ preventScroll: true }); } }
    };
    const end = () => {
      if (this.xRun !== token) return;
      stop(); this.stopX();
      this.el.dataset.state = "ff-end";
      const right = perfect();
      const better = !best0 || right > best0.s || (right === best0.s && right > 0 && total < best0.t);
      if (better && sets.length) this.st.set(bestKey, { s: right, t: Math.round(total) });
      this.dailyFinish(o, "fastest", right, FF_SETS, sets.map((x) => x.ok), deck0 ? deck0.id : null, lvl);
      const tl = []; sets.forEach((x) => x.ids.forEach((id) => tl.push([id, x.ok ? 1 : 0, 0])));
      const items = []; sets.forEach((x) => x.ids.forEach((id, k) => items.push([id, "", x.picked[k] === id])));
      if (this.histAdd) this.histAdd({ m: "fastest", d: scope, l: lvl, s: right, n: FF_SETS, of: FF_SETS, r: right, b: better && best0 ? 1 : 0, tl: tl.slice(0, 60), ms: Math.round(total) });
      this.note("end", "fastest", scope, right, { deck: deck0 ? deck0.id : null, tiles: sets.length * 4 });
      if (better && best0 && right) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("fastest");
      if (deck0) this.markTried(deck0.id, "fastest");
      const words = right ? tx("in {s} s", { s: secs(total) }) : "";
      const sub = [words, better && best0 ? tx("New best") : best0 ? tx("Your best is {n}", { n: best0.s }) : ""].filter(Boolean).join(" · ");
      const where = deck0 ? deck0.name : tx("Mix");
      const text = this.o.title + " · " + tx("Fastest Finger") + " · " + where + "\n" + (this.myName && this.myName() ? this.myName() + ": " : "") + tx("{a} of {b}", { a: right, b: FF_SETS }) + (right ? " · " + secs(total) + " s" : "") + "\n" + squares(sets.map((x) => x.ok));
      const link = this.linkWith({ ff: seed, s: right, cat: scope, lvl: lvl, rg: region || "w" });
      const star = sets.filter((x) => x.ok).map((x) => this.findCard(x.ids[0])).filter((f) => f && f.c.pic)[0] || (sets[0] && this.findCard(sets[0].ids[0]));
      const missed = sets.filter((x) => !x.ok).map((x) => x.ids.map((id) => this.findCard(id)).filter(Boolean).map((f) => f.c)).flat();
      this.endPanel({ title: tx("{a} of {b}", { a: right, b: FF_SETS }), sub: sub, best: !!(better && best0), marks: sets.map((x) => x.ok), lesson: this.factLesson(missed.concat(sets.flatMap((x) => x.ids.map((id) => (this.findCard(id) || {}).c)))),
        lead: better && best0 ? "share" : null, art: better && best0 ? "trophy" : right >= 4 ? "medal" : "flag",
        photo: { card: star ? star.c : null, deck: star ? star.d.id : null, kicker: [tx("Fastest Finger"), where] },
        again: () => this.fastest({ deck: deck0, level: lvl }),
        share: [tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "fastest")],
        mode: "fastest", other: deck0, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed) this.countGame("fastest", scope, lvl, right, items, this.el.querySelector(".ru-panel"));
      this.say(tx("{a} of {b}", { a: right, b: FF_SETS }));
    };
    show();
  };

  /* ---- Spot (Round 28: Groups redone and renamed, his note: "if the group game gives us a number of images and asks us
   * which of these ... are above 300 m, the player has to select them ... and that's pretty much it") ----------------
   * Five rounds. Each: a line with a round number ("Which are over 200 m?"), nine photo tiles, 2 to 6 of them fit (the
   * count stays hidden, so every tile is judged against the line). Tap all that fit, then Check. A right pick scores 1, a
   * wrong pick costs 1 (a round never goes below 0); a game is out of 20. No clock, no lives, no hints: the reveal counts
   * every number up and teaches the scale. No tile sits within 10% of the line (never a coin flip). Internally the way
   * keeps its old key, "groups" (links, History and counts stay valid). Research: research_notes/Round 28/select_mode.md. */
  const SPOT_ROUNDS = [2, 3, 4, 5, 6], SPOT_N = 9;
  WAYS.groups = { art: "groups", fresh: fresh, get name() { return tx("Spot"); }, get line() { return tx("Tap all that fit"); } };
  // Round numbers to draw the line at: 1, 2, 2.5, 5 x 10^k; years at tens, fifties and hundreds.
  const linesFor = (deck, lo, hi) => {
    const out = [];
    if (deck.format && deck.format.kind === "year") { for (let y = Math.ceil(lo / 10) * 10; y <= hi; y += 10) out.push(y); return out; }
    for (let e = -3; e <= 13; e++) for (const m of [1, 2, 2.5, 5]) { const v = m * Math.pow(10, e); if (v > lo && v < hi) out.push(v); }
    return out;
  };
  App.prototype.groupsGame = function (o) {
    if (this.needCards(o && o.deck)) { this.whenCards(() => this.groupsGame(o), o && o.deck); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level(), scope = deck0 ? deck0.id : "all";
    const seed = o.seed || newSeed(), rand = E.rng(seed), region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    this.playLvl = lvl;
    const bestKey = "grp:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, null), token = {}, seen = new Set();
    const order = shuffle(SPOT_ROUNDS, rand), rounds = [];
    let k = 0, picked = [], cur = null, checked = false, score = 0;
    this.stopX(); this.xRun = token;
    const isYear = (d) => d.format && d.format.kind === "year";
    // A round: a line and nine tiles, `need` of them on the asked side, none within 10% of the line (3 years for years).
    const deal = (need) => {
      for (let t = 0; t < 30; t++) {
        const deck = this.modeDeck(deck0, rand), pool = this.modePool(deck, lvl, region, 14).filter((c) => !seen.has(c.id));
        if (pool.length < SPOT_N) continue;
        const vals = pool.map((c) => c.value), lines = linesFor(deck, Math.min(...vals), Math.max(...vals));
        if (!lines.length) continue;
        const line = lines[Math.floor(rand() * lines.length)], over = rand() < 0.5, yr = isYear(deck);
        const far = (c) => (yr ? Math.abs(c.value - line) >= 3 : c.value > line * 1.1 || c.value < line / 1.1);
        const fits = (c) => (over ? c.value > line : c.value < line);
        // Easy deals tiles far from the line; Hard nearer (still never within 10%).
        const dist = (c) => (yr ? Math.abs(c.value - line) : Math.abs(Math.log(c.value / line)));
        const keep = (list) => { const s = list.slice().sort((a, b) => dist(a) - dist(b)); const n = s.length; const from = lvl === "hard" ? 0 : lvl === "normal" ? Math.floor(n * 0.25) : Math.floor(n * 0.5); return shuffle(s.slice(from).length >= 2 ? s.slice(from) : s, rand); };
        const yes = keep(pool.filter((c) => far(c) && fits(c))), no = keep(pool.filter((c) => far(c) && !fits(c)));
        if (yes.length < need || no.length < SPOT_N - need) continue;
        const tiles = shuffle(yes.slice(0, need).concat(no.slice(0, SPOT_N - need)), rand);
        tiles.forEach((c) => seen.add(c.id));
        return { deck: deck, line: line, over: over, tiles: tiles, need: need };
      }
      return null;
    };
    const fmtLine = (r) => E.format(r.line, r.deck.format);
    const ask = (r) => (isYear(r.deck) ? (r.over ? tx("Which came after {v}?", { v: fmtLine(r) }) : tx("Which came before {v}?", { v: fmtLine(r) })) : (r.over ? tx("Which are over {v}?", { v: fmtLine(r) }) : tx("Which are under {v}?", { v: fmtLine(r) })));
    const segs = () => h("div", { class: "ru-qzsegs ff", "aria-hidden": "true" }, order.map((_, j) => h("i", { "data-s": j < rounds.length ? (rounds[j].perfect ? "ok" : "no") : j === k ? "now" : "" })));
    const show = () => {
      if (this.xRun !== token) return;
      cur = deal(order[k]);
      if (!cur) { end(); return; }
      picked = []; checked = false;
      const fmt = (c) => E.format(c.value, cur.deck.format);
      const tiles = cur.tiles.map((c, j) => this.modeTile(c, cur.deck, "ru-sptile", { "aria-pressed": "false", style: this.picStyle(c, cur.deck.id) + ";--k:" + j, onclick: () => tap(c) }));
      this.xScreen("groups", [
        this.xHead(deck0 ? deck0.name : cur.deck.name, lvl, null, cur.deck.id),
        this.xStrip(lvl, best0 ? best0.s : 0, h("div", { class: "ru-streak" }, rich("Score {n}", { n: h("b", { text: String(score) }) }))),
        segs(),
        h("div", { class: "ru-x-q ru-spq" }, h("p", { class: "kick", text: cur.deck.property || cur.deck.name }), h("h1", null, T._.bigNums(ask(cur))), h("p", { class: "ru-ffverdict", "aria-live": "polite" })),
        h("div", { class: "ru-spgrid deal", role: "group", "aria-label": ask(cur) }, tiles),
        h("div", { class: "ru-ffnext" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "check", text: tx("Check"), disabled: true, onclick: () => check() }))
      ]);
      this.xRun = token; this.helpNow = () => this.demoAgain("groups");
      // A long name gets a little smaller, never broken in two (his rule).
      this.el.querySelectorAll(".ru-sptile .nm").forEach((n) => T.fitName(n, 10));
      if (k === 0 && !o.again) this.note("play", "groups", scope);
      void fmt;
    };
    const tap = (c) => {
      if (checked || this.xRun !== token) return;
      const i = picked.indexOf(c.id);
      if (i >= 0) picked.splice(i, 1); else picked.push(c.id);
      const b = this.el.querySelector('.ru-sptile[data-card="' + c.id + '"]');
      if (b) { b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", String(i < 0)); }
      this.tone(i < 0 ? 520 + picked.length * 70 : 380, 50, 0.03, "sine"); buzz(8);
      const ck = this.el.querySelector("[data-act=check]"); if (ck) ck.disabled = !picked.length;
    };
    const check = () => {
      if (checked || !picked.length || this.xRun !== token) return;
      checked = true;
      const r = cur, fit = (c) => (r.over ? c.value > r.line : c.value < r.line);
      let rightPicks = 0, wrong = 0;
      const fmt = (v) => E.format(v, r.deck.format);
      this.el.querySelectorAll(".ru-sptile").forEach((b, j) => {
        const c = r.tiles.find((x) => x.id === b.dataset.card), mine = picked.indexOf(c.id) >= 0, yes = fit(c);
        b.classList.remove("on"); b.disabled = true;
        const v = b.querySelector(".val");
        this.xWait2 = setTimeout(() => {
          if (this.xRun !== token) return;
          b.classList.add("shown", mine && yes ? "win" : mine && !yes ? "lose" : !mine && yes ? "missed" : "left");
          if (v) { if (this.reduce || !T._.roll) v.textContent = v.dataset.v; else T._.roll(v, Math.max(1, c.value / 20), c.value, fmt, 400); }
        }, this.reduce ? 0 : j * 60);
        if (mine && yes) rightPicks++; else if (mine && !yes) wrong++;
      });
      const got = Math.max(0, rightPicks - wrong), perfect = rightPicks === r.need && !wrong;
      score += got;
      rounds.push({ perfect: perfect, got: got, need: r.need, wrong: wrong, ids: r.tiles.map((c) => c.id), picks: picked.slice(), line: r.line, over: r.over });
      if (perfect) this.albumAdd(r.deck.id, r.tiles.filter(fit).map((c) => c.id));
      r.tiles.forEach((c) => { if (o.seed) return; const mine = picked.indexOf(c.id) >= 0; if (mine !== fit(c)) this.noteMiss(c.id, r.deck.id); else if (fit(c)) this.noteRight(c.id); });
      const verdict = perfect ? tx("Perfect") : wrong ? tx("{a} of {b} · {w} wrong", { a: rightPicks, b: r.need, w: wrong }) : tx("{a} of {b}", { a: rightPicks, b: r.need });
      this.xWait = setTimeout(() => {
        if (this.xRun !== token) return;
        const vd = this.el.querySelector(".ru-spq .ru-ffverdict"); if (vd) { vd.textContent = verdict; vd.dataset.s = perfect ? "ok" : "no"; vd.classList.add("in"); }
        const sg = this.el.querySelectorAll(".ru-qzsegs i")[k]; if (sg) sg.dataset.s = perfect ? "ok" : "no";
        const sc = this.el.querySelector(".ru-xstrip .ru-streak b"); if (sc) { sc.textContent = String(score); sc.classList.remove("bump"); void sc.offsetWidth; sc.classList.add("bump"); }
        if (perfect) { this.sfx("right", Math.min(k * 2 + 2, 10)); buzz(18, "success"); } else if (wrong) { this.sfx("wrong"); buzz([30, 40, 30], "error"); } else this.sfx("right", 0);
        this.say(verdict);
        this.countTile(perfect, k === 0);
        k++;
        const go = () => { if (this.xRun !== token) return; if (k >= order.length) end(); else show(); };
        const nx = this.el.querySelector(".ru-ffnext");
        if (perfect) this.xWait = setTimeout(go, 1400);
        if (nx) { T._.refill(nx, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: k >= order.length ? tx("See how you did") : tx("Next"), onclick: go })); const b = nx.querySelector("button"); if (b && !perfect) b.focus({ preventScroll: true }); }
      }, this.reduce ? 0 : 600);
    };
    const end = () => {
      if (this.xRun !== token) return;
      this.stopX(); this.el.dataset.state = "groups-end";
      const total = order.reduce((a, b) => a + b, 0), perfects = rounds.filter((x) => x.perfect).length;
      const better = !best0 || score > best0.s || (score === best0.s && perfects > (best0.p || 0));
      if (better && rounds.length) this.st.set(bestKey, { s: score, p: perfects });
      this.dailyFinish(o, "groups", score, total, rounds.map((x) => x.perfect), deck0 ? deck0.id : null, lvl);
      if (this.histAdd) this.histAdd({ m: "groups", d: scope, l: lvl, s: score, n: total, of: total, r: score, b: better && best0 ? 1 : 0, tl: rounds.flatMap((x) => x.ids.map((id) => [id, 1, 0])).slice(0, 60) });
      this.note("end", "groups", scope, score, { deck: deck0 ? deck0.id : null, tiles: rounds.length * SPOT_N });
      if (better && best0) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("groups");
      if (deck0) this.markTried(deck0.id, "groups");
      const where = deck0 ? deck0.name : tx("Mix");
      const text = this.o.title + " · " + tx("Spot") + " · " + where + "\n" + (this.myName && this.myName() ? this.myName() + ": " : "") + tx("{a} of {b}", { a: score, b: total }) + "\n" + squares(rounds.map((x) => x.perfect));
      const link = this.linkWith({ grp: seed, s: score, cat: scope, lvl: lvl, rg: region || "w" });
      const firstPic = rounds.flatMap((x) => x.ids).map((id) => this.findCard(id)).filter((f) => f && f.c.pic)[0];
      const sub = [perfects ? plural(perfects, "perfect round", "perfect rounds") : "", better && best0 ? tx("New best") : best0 ? tx("Your best is {n}", { n: best0.s }) : ""].filter(Boolean).join(" · ");
      this.endPanel({ title: tx("{a} of {b}", { a: score, b: total }), sub: sub, best: !!(better && best0), marks: rounds.map((x) => x.perfect), lead: better && best0 ? "share" : null, art: perfects >= 3 ? "medal" : "flag",
        photo: { card: firstPic ? firstPic.c : null, deck: firstPic ? firstPic.d.id : null, kicker: [tx("Spot"), where] },
        again: () => this.groupsGame({ deck: deck0, level: lvl }),
        share: [tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "groups")],
        mode: "groups", other: deck0, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed) this.countGame("groups", scope, lvl, score, rounds.flatMap((x) => x.ids.map((id) => [id, "", x.picks.indexOf(id) >= 0])), this.el.querySelector(".ru-panel"));
    };
    show();
  };

  /* ---- Quiz (Round 28: Real or fake redone as the standard trivia round, his pick A) --------------------------------
   * Ten questions, four answers each, made from the category's own tiles. Three kinds, mixed:
   *   number   a tile's photo and name; which of four numbers is its own (the other three are other tiles' numbers, so a
   *            wrong pick still teaches: "604 m is the Canton Tower").
   *   top      four tiles; which one is at the top ("Tallest?").
   *   which    a number; which of four tiles it belongs to.
   * A short reading beat first, then the answers appear and a 15 s clock runs (the clock never starts before the player
   * can read: his note on Fastest Finger, 27 Nov 2026). The tapped answer holds in amber for half a second (the KBC lock),
   * then turns green or red and the right one shows. The answer sheet gives the fact and a Next that never moves.
   * Internally the way keeps its old key, "real" (links, History and counts stay valid). */
  const QUIZ_N = 10, QUIZ_MS = 15000, READ_MS = 800, LOCK_MS = 500;
  WAYS.real = { art: "real", fresh: fresh, get name() { return tx("Quiz"); }, get line() { return tx("Ten questions, four answers"); } };
  App.prototype.realGame = function (o) {
    if (this.needCards(o && o.deck)) { this.whenCards(() => this.realGame(o), o && o.deck); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level(), scope = deck0 ? deck0.id : "all";
    const seed = o.seed || newSeed(), rand = E.rng(seed), region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    this.playLvl = lvl;
    const bestKey = "real:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, 0), token = {}, seen = new Set(), marks = [], asked = [], answers = [];
    let k = 0, busy = false, run = 0, bestRun = 0, clock = 0, t0 = 0, qnow = null;
    this.stopX(); this.xRun = token;
    this.note("play", "real", scope);
    const fmtOf = (dk) => (x) => E.format(x.value, dk.format);
    // Which kind for question k: the first three alternate the two easiest kinds, then all three; the last two are closer calls.
    const kindOf = (n) => (n < 3 ? (n % 2 ? "top" : "number") : ["number", "top", "which"][Math.floor(rand() * 3)]);
    const reachOf = (n) => (n >= QUIZ_N - 2 ? 0.6 : 1) * (lvl === "easy" ? 0.45 : lvl === "normal" ? 0.25 : 0.12);
    const ask = (n) => {
      for (let t = 0; t < 14; t++) {
        const deck = this.modeDeck(deck0, rand), pool = this.modePool(deck, lvl, region, 12), fmt = fmtOf(deck);
        const kind = kindOf(n);
        if (kind === "number") {
          const all = deck.cards.slice().sort((a, b) => a.value - b.value), free = pool.filter((c) => !seen.has(c.id));
          if (!free.length) continue;
          // Photo tiles first for the big picture (a question about a blank slab is no fun).
          const withPic = free.filter((c) => c.pic), from = withPic.length ? withPic : free;
          const c = from[Math.floor(rand() * from.length)], i = all.indexOf(c);
          const reach = Math.max(3, Math.round(all.length * reachOf(n)));
          const near = shuffle(all.filter((x, j) => x !== c && Math.abs(j - i) <= reach && fmt(x) !== fmt(c) && !E.closeTo(deck, x, c)), rand);
          const fakes = [];
          for (const x of near) { if (fakes.length >= 3) break; if (fakes.every((f) => fmt(f) !== fmt(x))) fakes.push(x); }
          if (fakes.length < 3) continue;
          seen.add(c.id);
          return { kind: kind, deck: deck, c: c, opts: [c].concat(fakes).sort((a, b) => a.value - b.value) };
        }
        const four = pickApart(deck, pool, 4, rand, seen, n >= QUIZ_N - 2 ? SPAN.hard : SPAN[lvl]);
        if (!four) continue;
        four.forEach((c) => seen.add(c.id));
        const c = kind === "top" ? four.slice().sort((a, b) => b.value - a.value)[0] : four[Math.floor(rand() * 4)];
        return { kind: kind, deck: deck, c: c, opts: shuffle(four, rand) };
      }
      return null;
    };
    const stopClock = () => { clearInterval(clock); clock = 0; };
    const segs = () => h("div", { class: "ru-qzsegs", "aria-hidden": "true" }, Array.from({ length: QUIZ_N }, (_, j) => h("i", { "data-s": j < marks.length ? (marks[j] ? "ok" : "no") : j === k ? "now" : "" })));
    const show = () => {
      if (this.xRun !== token) return;
      const q = ask(k);
      if (!q) { end(); return; }
      qnow = q; busy = true;
      const fmt = fmtOf(q.deck), right = marks.filter(Boolean).length;
      const question = q.kind === "number" ? (q.deck.property || tx("Number")) + "?" : q.kind === "top" ? (q.deck.top || tx("Highest")) + "?" : tx("Which one: {v}?", { v: fmt(q.c) });
      const hero = q.kind === "number" ? h("div", { class: "ru-qzhero", style: this.picStyle(q.c, q.deck.id) },
        this.pic(q.c, q.deck.id, "ru-qzpic") || h("span", { class: "ru-mart", "aria-hidden": "true" }, art(T._.artKey(q.deck.id), 72)),
        h("span", { class: "ru-mshade", "aria-hidden": "true" }), h("b", { class: "nm", text: q.c.label }), h("span", { class: "val", "data-v": fmt(q.c) })) : null;
      const opt = (x, j) => q.kind === "number"
        ? h("button", { class: "ru-qzopt num", type: "button", "data-opt": String(j), "data-right": x === q.c ? "1" : null, onclick: (e) => pick(x, e.currentTarget) },
          h("span", { class: "v", text: fmt(x) }), h("small", { class: "who", text: x === q.c ? "" : x.label }))
        : h("button", { class: "ru-qzopt row", type: "button", "data-opt": String(j), "data-right": x === q.c ? "1" : null, onclick: (e) => pick(x, e.currentTarget) },
          h("span", { class: "th", style: this.picStyle(x, q.deck.id) }, this.pic(x, q.deck.id, "ru-qzth") || h("span", { class: "ru-mart", "aria-hidden": "true" }, art(T._.artKey(q.deck.id), 30))),
          h("span", { class: "nm", text: x.label }), h("span", { class: "v", text: fmt(x) }));
      this.xScreen("real", [
        this.xHead(deck0 ? deck0.name : q.deck.name, lvl, null, q.deck.id),
        this.xStrip(lvl, best0, h("div", { class: "ru-streak" }, rich("{n} right", { n: h("b", { text: String(right) }) }))),
        segs(),
        hero,
        h("div", { class: "ru-x-q ru-qzq" }, h("h1", { text: question })),
        h("div", { class: "ru-qztime", "aria-hidden": "true" }, h("i")),
        h("div", { class: "ru-qzopts " + (q.kind === "number" ? "grid" : "list"), role: "group", "aria-label": question }, q.opts.map(opt)),
        h("div", { class: "ru-qzsheet", "aria-live": "polite" })
      ]);
      this.xRun = token;
      // The reading beat, then the answers and the clock.
      this.xWait = setTimeout(() => {
        if (this.xRun !== token) return;
        const box = this.el.querySelector(".ru-qzopts"); if (box) box.classList.add("in");
        busy = false; t0 = performance.now();
        const bar = this.el.querySelector(".ru-qztime i");
        stopClock();
        clock = setInterval(() => {
          if (this.xRun !== token) { stopClock(); return; }
          const left = Math.max(0, 1 - (performance.now() - t0) / QUIZ_MS);
          if (bar) { bar.style.width = (left * 100).toFixed(1) + "%"; bar.parentElement.dataset.low = left < 0.34 ? "1" : ""; }
          if (left <= 0) { stopClock(); if (!busy) pick(null, null); }
        }, 100);
      }, this.reduce ? 0 : READ_MS);
      if (k === 0 && !o.again) this.note("play", "real", scope);
    };
    const pick = (x, el) => {
      if (busy || this.xRun !== token) return;
      busy = true; stopClock();
      const q = qnow, ok = x === q.c, ms = performance.now() - t0;
      if (el) el.classList.add("lock");
      this.tone(520, 70, 0.03, "sine");
      this.xWait = setTimeout(() => {
        if (this.xRun !== token) return;
        marks.push(ok); asked.push([q.c.id, ok ? 1 : 0, 0]); answers.push([q.c.id, ok || !x ? "" : x.id, ok]);
        run = ok ? run + 1 : 0; bestRun = Math.max(bestRun, run);
        if (ok) this.albumAdd(q.deck.id, [q.c.id]);
        if (!o.seed) { if (ok) this.noteRight(q.c.id); else this.noteMiss(q.c.id, q.deck.id); }
        const fmt = fmtOf(q.deck);
        this.el.querySelectorAll(".ru-qzopt").forEach((b) => { b.disabled = true; b.classList.add("shown"); if (b.dataset.right) b.classList.add("win"); });
        if (el) { el.classList.remove("lock"); if (!ok) el.classList.add("lose"); }
        const hero = this.el.querySelector(".ru-qzhero .val"); if (hero) { hero.textContent = hero.dataset.v; hero.parentElement.classList.add("shown"); }
        const sc = this.el.querySelector(".ru-xstrip .ru-streak b"); if (sc) { sc.textContent = String(marks.filter(Boolean).length); sc.classList.remove("bump"); void sc.offsetWidth; sc.classList.add("bump"); }
        const sg = this.el.querySelectorAll(".ru-qzsegs i")[k]; if (sg) sg.dataset.s = ok ? "ok" : "no";
        const sheet = this.el.querySelector(".ru-qzsheet");
        const head = ok ? tx("Right") : !x ? tx("Time's up · it's {x}", { x: q.kind === "number" ? fmt(q.c) : q.c.label }) : tx("It's {x}", { x: q.kind === "number" ? fmt(q.c) : q.c.label });
        const owner = !ok && x && q.kind === "number" ? tx("{n} is {x}", { n: fmt(x), x: x.label }) : !ok && x ? tx("{x} is {n}", { x: x.label, n: fmt(x) }) : "";
        if (sheet) T._.refill(sheet,
          h("p", { class: "hd " + (ok ? "ok" : "no") }, h("span", { class: "mk", "aria-hidden": "true" }), h("b", { text: head }), ok && ms < 4000 ? h("small", { text: tx("{s} s", { s: secs(ms) }) }) : null),
          owner ? h("p", { class: "who", text: owner }) : null,
          q.c.fact ? h("p", { class: "fa", text: (q.kind === "number" ? "" : q.c.label + " · ") + q.c.fact }) : null,
          this.ytButton(q.c),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: k + 1 >= QUIZ_N ? tx("See how you did") : tx("Next"), onclick: () => next() }));
        if (sheet) sheet.classList.add("open");
        if (ok) { this.sfx("right", Math.min(run, 10)); buzz(18, "success"); } else { this.sfx("wrong"); buzz([30, 40, 30], "error"); }
        if (ok && run >= 3 && this.sticker) this.sticker(tx("{n} in a row", { n: run }), "run"); // Round 28's look: a run earns a sticker
        this.countTile(ok, k === 0);
        this.say(head);
        const nx = sheet && sheet.querySelector("[data-act=next]"); if (nx) nx.focus({ preventScroll: true });
      }, this.reduce ? 0 : LOCK_MS);
    };
    const next = () => { if (this.xRun !== token) return; k++; if (k >= QUIZ_N) end(); else show(); };
    const end = () => {
      if (this.xRun !== token) return;
      stopClock(); this.stopX(); this.el.dataset.state = "real-end";
      const right = marks.filter(Boolean).length, better = right > best0;
      if (better) this.st.set(bestKey, right);
      this.dailyFinish(o, "real", right, QUIZ_N, marks, deck0 ? deck0.id : null, lvl);
      if (this.histAdd) this.histAdd({ m: "real", d: scope, l: lvl, s: right, n: marks.length, of: QUIZ_N, r: right, b: better && best0 ? 1 : 0, tl: asked.slice(0, 40) });
      this.note("end", "real", scope, right, { deck: deck0 ? deck0.id : null, tiles: marks.length });
      if (better && best0) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("real");
      if (deck0) this.markTried(deck0.id, "real");
      const where = deck0 ? deck0.name : tx("Mix");
      const text = this.o.title + " · " + tx("Quiz") + " · " + where + "\n" + (this.myName && this.myName() ? this.myName() + ": " : "") + tx("{a} of {b}", { a: right, b: QUIZ_N }) + "\n" + squares(marks);
      const link = this.linkWith({ real: seed, s: right, cat: scope, lvl: lvl, rg: region || "w" });
      const first = asked.map((a) => this.findCard(a[0])).filter(Boolean);
      const star = first.find((f, i) => asked[i][1] && f.c.pic) || first.find((f) => f.c.pic) || first[0];
      const sub = [better && best0 ? tx("New best, up from {n}", { n: best0 }) : best0 ? tx("Your best is {n}", { n: Math.max(best0, right) }) : "", bestRun >= 3 ? tx("Best run {n}", { n: bestRun }) : ""].filter(Boolean).join(" · ");
      const missedC = asked.filter((a) => !a[1]).map((a) => (this.findCard(a[0]) || {}).c).filter(Boolean);
      this.endPanel({ title: tx("{a} of {b}", { a: right, b: QUIZ_N }), sub: sub, best: !!(better && best0), lesson: this.factLesson ? this.factLesson(missedC.concat(first.map((f) => f.c))) : null,
        marks: marks, lead: better && best0 ? "share" : null, art: right >= 8 ? "medal" : "flag",
        photo: { card: star ? star.c : null, deck: star ? star.d.id : null, kicker: [tx("Quiz"), where] },
        again: () => this.realGame({ deck: deck0, level: lvl }),
        share: [tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "real")],
        mode: "real", other: deck0, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed) this.countGame("real", scope, lvl, right, answers, this.el.querySelector(".ru-panel"));
    };
    show();
  };
})(typeof window !== "undefined" ? window : globalThis);
