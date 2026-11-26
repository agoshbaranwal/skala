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
  const { h, icon, tx, rich, App, WAYS, LEVEL_NAMES, buzz, TICK, CROSS, art } = T._;
  const KNOWN_MAX = { easy: 1, normal: 2, hard: 3 };
  // New on the category sheet for two weeks from Round 27's release.
  const ADDED = "2026-11-28";
  const fresh = () => { const days = (Date.parse(E.utcDay() + "T00:00:00Z") - Date.parse(ADDED + "T00:00:00Z")) / 86400000; return days >= 0 && days < 14; };
  WAYS.survival = { art: "survival", fresh: fresh, get name() { return tx("Survival"); }, get line() { return tx("No clock: the third wrong answer ends it"); } };
  WAYS.fastest = { art: "fastest", fresh: fresh, get name() { return tx("Fastest Finger"); }, get line() { return tx("Put four in order, fast"); } };
  WAYS.groups = { art: "groups", fresh: fresh, get name() { return tx("Groups"); }, get line() { return tx("Sort 16 into four groups"); } };
  WAYS.real = { art: "real", fresh: fresh, get name() { return tx("Real or fake"); }, get line() { return tx("One of four numbers is real"); } };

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
    const after = panel.querySelector(".ru-marks") || panel.querySelector(".ru-end-head");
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
    const ff = keys("ff:best:").some((k) => (st.get(k, {}) || {}).s >= 10), grp = keys("grp:best:").some((k) => { const b = st.get(k, {}) || {}; return b.s === 4 && b.m === 0; });
    return [
      { id: "s7", mark: "7", name: tx("7-day streak"), got: bestStreak >= 7 },
      { id: "s30", mark: "30", name: tx("30-day streak"), got: bestStreak >= 30 },
      { id: "s100", mark: "100", name: tx("100-day streak"), got: bestStreak >= 100 },
      { id: "perfect", mark: "8/8", name: tx("A perfect puzzle"), got: dailies.some((d) => d.mode !== "rush" && d.length && d.score >= d.length) },
      { id: "album", mark: "60/60", name: tx("A full album"), got: fullAlbum },
      { id: "gold", mark: "1st", name: tx("First gold in Rank"), got: rankGold, m: "gold" },
      { id: "rushgold", mark: "1st", name: tx("First gold in Rush"), got: rushGold, m: "gold" },
      { id: "ff10", mark: "10/10", name: tx("All ten in Fastest Finger"), got: ff },
      { id: "groups", mark: "4/4", name: tx("Groups with no mistakes"), got: grp },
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

  /* ---- Fastest Finger -------------------------------------------------------------------------------------------- */
  const FF_SETS = 10;
  App.prototype.fastest = function (o) {
    if (this.cardsAll === false && !(o && o.deck && o.deck.cards && o.deck.cards.length)) { this.whenCards(() => this.fastest(o)); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level(), scope = deck0 ? deck0.id : "all";
    const seed = o.seed || newSeed(), rand = E.rng(seed), region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    this.playLvl = lvl;
    const bestKey = "ff:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, null);
    const seen = new Set(), sets = [], token = {};
    let set = 0, order = [], four = null, deck = null, t0 = 0, total = 0, timer = 0, locked = false;
    const stop = () => { clearInterval(timer); timer = 0; };
    this.stopX(); this.xRun = token;
    const deal = () => {
      for (let k = 0; k < 8; k++) {
        deck = this.modeDeck(deck0, rand);
        const got = pickApart(deck, this.modePool(deck, lvl, region, 12), 4, rand, seen, SPAN[lvl]);
        if (got) { got.forEach((c) => seen.add(c.id)); return got; }
      }
      return null;
    };
    const show = () => {
      if (this.xRun !== token) return;
      four = deal();
      if (!four) { end(); return; }
      order = []; locked = false;
      const right = sets.filter((x) => x.ok).length;
      const top = deck.top || tx("Highest");
      const tiles = four.map((c) => this.modeTile(c, deck, "ru-fftile", { "data-n": "", onclick: () => tapTile(c) }));
      const lock = h("button", { class: "ru-btn ru-btn-primary ru-fflock", type: "button", "data-act": "lock", text: tx("Lock it in"), disabled: true, onclick: () => lockIn() });
      const clock = h("div", { class: "ru-ffclock", role: "timer", "aria-label": tx("Time") }, h("span", { class: "t", text: secs(0) }));
      this.xScreen("ff", [
        this.xHead(deck0 ? deck0.name : deck.name, lvl, null, deck.id),
        this.xStrip(lvl, best0 ? best0.s : 0, h("div", { class: "ru-streak" }, rich("{n} right", { n: h("b", { text: String(right) }) }))),
        h("div", { class: "ru-ffbar" }, h("span", { class: "ru-ffset", text: tx("Set {a} of {b}", { a: set + 1, b: FF_SETS }) }), clock),
        h("div", { class: "ru-x-q" }, h("h1", { text: tx("{top} first", { top: top }) }),
          set === 0 ? coachLine(this, "fastest", tx("Tap them in order, then lock it in")) : null),
        h("div", { class: "ru-fflist", role: "list" }, tiles),
        lock
      ]);
      this.xRun = token; // the screen's own leave() let go of the last one
      t0 = performance.now();
      stop(); timer = setInterval(() => { if (this.xRun !== token || locked) return; const t = this.el.querySelector(".ru-ffclock .t"); if (t) t.textContent = secs(performance.now() - t0); }, 100);
      if (set === 0 && !o.again) this.note("play", "fastest", scope);
    };
    const paint = () => {
      this.el.querySelectorAll(".ru-fftile").forEach((b) => {
        const k = order.indexOf(b.dataset.card);
        b.dataset.n = k >= 0 ? String(k + 1) : "";
        b.setAttribute("aria-label", b.querySelector(".nm").textContent + (k >= 0 ? ", " + (k + 1) : ""));
      });
      const lock = this.el.querySelector(".ru-fflock");
      if (lock) lock.disabled = order.length < 4;
    };
    const tapTile = (c) => {
      if (locked || this.xRun !== token) return;
      const i = order.indexOf(c.id);
      if (i >= 0) order.splice(i, 1); else if (order.length < 4) order.push(c.id);
      if (this.coachDue("fastest")) { this.coachSeen("fastest"); const r = this.el.querySelector(".ru-mcoach"); if (r) r.classList.add("out"); }
      this.tone(440 + order.length * 110, 60, 0.03, "sine"); buzz(8);
      paint();
    };
    const lockIn = () => {
      if (locked || order.length < 4 || this.xRun !== token) return;
      locked = true;
      const ms = performance.now() - t0; stop();
      const truth = four.slice().sort((a, b) => b.value - a.value).map((c) => c.id);
      const ok = truth.every((id, k) => order[k] === id);
      sets.push({ ok: ok, ms: ms, ids: truth, picked: order.slice() });
      if (ok) { total += ms; this.albumAdd(deck.id, truth); }
      // The tiles go to where they belong, each showing its number; a tile you had in the wrong place says so.
      const list = this.el.querySelector(".ru-fflist");
      const first = new Map([...list.children].map((b) => [b.dataset.card, b.getBoundingClientRect()]));
      truth.forEach((id) => { const b = list.querySelector('[data-card="' + id + '"]'); if (b) list.append(b); });
      [...list.children].forEach((b, k) => {
        const v = b.querySelector(".val"); v.textContent = v.dataset.v; b.classList.add("shown");
        const mine = order.indexOf(b.dataset.card);
        b.dataset.n = String(k + 1);
        b.classList.add(mine === k ? "win" : "lose");
        b.disabled = true;
        const was = first.get(b.dataset.card), now = b.getBoundingClientRect();
        if (was && !this.reduce && b.animate) b.animate([{ transform: "translateY(" + (was.top - now.top) + "px)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.9,.3,1)" });
      });
      const t = this.el.querySelector(".ru-ffclock"); if (t) { t.classList.add(ok ? "ok" : "no"); t.querySelector(".t").textContent = secs(ms); }
      const lock = this.el.querySelector(".ru-fflock"); if (lock) lock.remove();
      if (ok) { this.sfx("right", Math.min(set, 10)); buzz(18, "success"); } else { this.sfx("wrong"); buzz([30, 40, 30], "error"); }
      this.countTile(ok, set === 0);
      this.say(ok ? tx("Right, in {s} seconds", { s: secs(ms) }) : tx("Wrong order"));
      set++;
      this.xWait = setTimeout(() => { if (this.xRun !== token) return; if (set >= FF_SETS) end(); else show(); }, ok ? 1100 : 2100);
    };
    const end = () => {
      if (this.xRun !== token) return;
      stop(); this.stopX();
      this.el.dataset.state = "ff-end";
      const right = sets.filter((x) => x.ok).length;
      const better = !best0 || right > best0.s || (right === best0.s && right > 0 && total < best0.t);
      if (better && sets.length) this.st.set(bestKey, { s: right, t: Math.round(total) });
      const tl = []; sets.forEach((x) => x.ids.forEach((id) => tl.push([id, x.ok ? 1 : 0, 0])));
      const items = []; sets.forEach((x) => x.ids.forEach((id, k) => items.push([id, "", x.picked[k] === id])));
      if (this.histAdd) this.histAdd({ m: "fastest", d: scope, l: lvl, s: right, n: FF_SETS, of: FF_SETS, r: right, b: better && best0 ? 1 : 0, tl: tl.slice(0, 60), ms: Math.round(total) });
      this.note("end", "fastest", scope, right, { deck: deck0 ? deck0.id : null, tiles: sets.length * 4 });
      if (better && best0 && right) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("fastest");
      if (deck0) this.markTried(deck0.id, "fastest");
      const words = right ? tx("{s} seconds for the ones you got right", { s: secs(total) }) : "";
      const sub = [better && best0 ? tx("New best") : best0 ? tx("Your best is {n}", { n: best0.s }) : "", words].filter(Boolean).join(" · ");
      const where = deck0 ? deck0.name : tx("Mix");
      const text = this.o.title + " · " + tx("Fastest Finger") + " · " + where + "\n" + (this.myName && this.myName() ? this.myName() + ": " : "") + tx("{a} of {b}", { a: right, b: FF_SETS }) + (right ? " · " + secs(total) + " s" : "") + "\n" + squares(sets.map((x) => x.ok));
      const link = this.linkWith({ ff: seed, s: right, cat: scope, lvl: lvl, rg: region || "w" });
      const star = sets.filter((x) => x.ok).map((x) => this.findCard(x.ids[0])).filter(Boolean)[0] || (sets[0] && this.findCard(sets[0].ids[0]));
      const missed = sets.filter((x) => !x.ok).map((x) => x.ids.map((id) => this.findCard(id)).filter(Boolean).map((f) => f.c)).flat();
      this.endPanel({ title: tx("{a} of {b}", { a: right, b: FF_SETS }), sub: sub, marks: sets.map((x) => x.ok), lesson: this.factLesson(missed.concat(sets.flatMap((x) => x.ids.map((id) => (this.findCard(id) || {}).c)))),
        lead: better && best0 ? "share" : null, art: better && best0 ? "trophy" : right >= 7 ? "medal" : "flag",
        photo: { card: star ? star.c : null, deck: star ? star.d.id : null, kicker: [tx("Fastest Finger"), where] },
        again: () => this.fastest({ deck: deck0, level: lvl }),
        share: [tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "fastest")],
        mode: "fastest", other: deck0, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed) this.countGame("fastest", scope, lvl, right, items, this.el.querySelector(".ru-panel"));
      this.say(tx("{a} of {b}", { a: right, b: FF_SETS }));
    };
    show();
  };

  /* ---- Groups ---------------------------------------------------------------------------------------------------- */
  App.prototype.groupsGame = function (o) {
    if (this.cardsAll === false && !(o && o.deck && o.deck.cards && o.deck.cards.length)) { this.whenCards(() => this.groupsGame(o)); return; }
    o = o || {};
    const lvl = E.LEVELS[o.level] ? o.level : this.level(), seed = o.seed || newSeed(), rand = E.rng(seed);
    const region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    let deck = this.modeDeck(o.deck || null, rand), tiles = null;
    for (let k = 0; k < 6 && !tiles; k++) { tiles = pickApart(deck, this.modePool(deck, lvl, region, 20), 16, rand, new Set(), Math.max(SPAN[lvl], 0.75)); if (!tiles && !o.deck) deck = this.modeDeck(null, rand); }
    if (!tiles) { this.toast(tx("This category is too small for Groups")); return; }
    this.playLvl = lvl;
    const scope = deck.id, bestKey = "grp:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, null), token = {};
    const ranked = tiles.slice().sort((a, b) => b.value - a.value), groupOf = new Map(ranked.map((c, i) => [c.id, Math.floor(i / 4)]));
    let left = shuffle(tiles, rand), picked = [], found = [], mistakes = 0, guesses = [], done = false, drawn = false;
    const GROUP = [tx("The top four"), tx("The next four"), tx("The four after that"), tx("The bottom four")];
    this.stopX(); this.xRun = token;
    this.note("play", "groups", scope);
    const band = (g) => { const four = ranked.slice(g * 4, g * 4 + 4); return h("div", { class: "ru-gband", "data-g": String(g) },
      h("b", { text: GROUP[g] }), h("span", { text: four.map((c) => c.label + " " + E.format(c.value, deck.format)).join(" · ") })); };
    const draw = () => {
      if (this.xRun !== token) return;
      const dots = h("span", { class: "ru-gdots", "aria-label": tx("{n} mistakes left", { n: 4 - mistakes }) }, [0, 1, 2, 3].map((k) => h("i", { "data-on": String(k < 4 - mistakes) })));
      this.xScreen("groups", [
        this.xHead(deck.name, lvl, null, deck.id),
        this.xStrip(lvl, best0 ? best0.s : 0, dots),
        h("div", { class: "ru-x-q" }, h("h1", { text: tx("Groups of four") }),
          coachLine(this, "groups", tx("The top four make a group, the next four another"))),
        h("div", { class: "ru-gbands" }, found.slice().sort((a, b) => a - b).map(band)),
        h("div", { class: "ru-ggrid", role: "group", "aria-label": tx("Tiles") }, left.map((c) => this.modeTile(c, deck, "ru-gtile" + (picked.indexOf(c.id) >= 0 ? " on" : ""), { "aria-pressed": String(picked.indexOf(c.id) >= 0), onclick: () => tap(c) }))),
        h("div", { class: "ru-gacts" },
          h("button", { class: "ru-btn", type: "button", "data-act": "shuffle", text: tx("Shuffle"), onclick: () => { left = shuffle(left, Math.random); draw(); } }),
          h("button", { class: "ru-btn", type: "button", "data-act": "clear", text: tx("Clear"), disabled: !picked.length, onclick: () => { picked = []; draw(); } }),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "check", text: tx("Check"), disabled: picked.length !== 4, onclick: () => check() }))
      ], drawn);
      drawn = true; this.xRun = token;
    };
    const tap = (c) => {
      if (done) return;
      const i = picked.indexOf(c.id);
      if (i >= 0) picked.splice(i, 1); else if (picked.length < 4) picked.push(c.id);
      if (this.coachDue("groups")) this.coachSeen("groups");
      buzz(6); draw();
    };
    const check = () => {
      if (picked.length !== 4 || done) return;
      const gs = picked.map((id) => groupOf.get(id)), g = gs[0], ok = gs.every((x) => x === g);
      guesses.push(gs.slice());
      if (ok) {
        found.push(g); left = left.filter((c) => picked.indexOf(c.id) < 0); picked = [];
        this.albumAdd(deck.id, ranked.slice(g * 4, g * 4 + 4).map((c) => c.id));
        this.sfx("right", found.length * 2); buzz(18, "success"); this.say(GROUP[g]);
        if (found.length === 4) { draw(); end(); return; }
        draw();
      } else {
        mistakes++;
        this.sfx("wrong"); buzz([30, 40, 30], "error"); this.say(tx("Not a group"));
        this.el.querySelectorAll(".ru-gtile.on").forEach((b) => { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); });
        if (mistakes >= 4) { setTimeout(() => { found = [0, 1, 2, 3]; left = []; draw(); end(); }, 500); return; }
        setTimeout(draw, 420);
      }
    };
    const end = () => {
      if (done) return;
      done = true; this.stopX();
      this.el.dataset.state = "groups-end";
      const got = guesses.filter((gs) => gs.every((x) => x === gs[0])).length, score = Math.min(4, got);
      const better = !best0 || score > best0.s || (score === best0.s && mistakes < best0.m);
      if (better) this.st.set(bestKey, { s: score, m: mistakes });
      if (this.histAdd) this.histAdd({ m: "groups", d: scope, l: lvl, s: score, n: 4, of: 4, r: score, mi: mistakes, b: better && best0 ? 1 : 0, tl: ranked.map((c) => [c.id, 1, 0]) });
      this.note("end", "groups", scope, score, { deck: scope, tiles: 16 });
      if (score === 4 && !mistakes) { this.celebrate(); this.sfx("best"); } else this.sfx(score === 4 ? "best" : "over");
      if (this.gameDone) this.gameDone("groups");
      this.markTried(scope, "groups");
      const COL = ["⬛", "\u{1F7EA}", "\u{1F7E7}", "\u{1F7E6}"];
      const grid = guesses.map((gs) => gs.map((x) => COL[x]).join("")).join("\n");
      const text = this.o.title + " · " + tx("Groups") + " · " + deck.name + "\n" + (this.myName && this.myName() ? this.myName() + "\n" : "") + grid;
      const link = this.linkWith({ grp: seed, s: score, cat: scope, lvl: lvl, rg: region || "w" });
      this.endPanel({ title: score === 4 ? (mistakes ? tx("Solved") : tx("Perfect")) : tx("{a} of {b} groups", { a: score, b: 4 }),
        sub: [tx("{n} mistakes", { n: mistakes }), best0 && !better ? tx("Your best is {n}", { n: best0.s }) : better && best0 ? tx("New best") : ""].filter(Boolean).join(" · "),
        lesson: this.factLesson(ranked.slice(0, 4).concat(ranked)), lead: score === 4 ? "share" : null, art: score === 4 ? "trophy" : "flag",
        photo: { card: ranked[0], deck: deck.id, kicker: [tx("Groups"), deck.name] },
        again: () => this.groupsGame({ deck: o.deck || null, level: lvl }),
        share: [tx("Share"), (e) => this.shareText(text, link, e.currentTarget, "groups")],
        mode: "groups", other: o.deck || null, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed) this.countGame("groups", scope, lvl, score, ranked.map((c) => [c.id, "", found.indexOf(groupOf.get(c.id)) >= 0 && guesses.some((gs) => gs.every((x) => x === groupOf.get(c.id)))]), this.el.querySelector(".ru-panel"));
    };
    draw();
  };

  /* ---- Real or fake ---------------------------------------------------------------------------------------------- */
  const REAL_N = 10;
  App.prototype.realGame = function (o) {
    if (this.cardsAll === false && !(o && o.deck && o.deck.cards && o.deck.cards.length)) { this.whenCards(() => this.realGame(o)); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level(), scope = deck0 ? deck0.id : "all";
    const seed = o.seed || newSeed(), rand = E.rng(seed), region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    this.playLvl = lvl;
    const bestKey = "real:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, 0), token = {}, seen = new Set(), marks = [], asked = [], answers = [];
    let k = 0, busy = false;
    this.stopX(); this.xRun = token;
    this.note("play", "real", scope);
    // The other three numbers belong to other tiles of the same category: real numbers, only not this tile's. Easy: far
    // from the real one; Hard: close (never a coin flip, never the same shown number).
    const ask = () => {
      for (let t = 0; t < 12; t++) {
        const deck = this.modeDeck(deck0, rand), pool = this.modePool(deck, lvl, region, 12), all = deck.cards.slice().sort((a, b) => a.value - b.value);
        const free = pool.filter((c) => !seen.has(c.id));
        if (!free.length) continue;
        const c = free[Math.floor(rand() * free.length)], i = all.indexOf(c), fmt = (x) => E.format(x.value, deck.format);
        const reach = Math.max(3, Math.round(all.length * (lvl === "easy" ? 0.45 : lvl === "normal" ? 0.25 : 0.12)));
        const near = shuffle(all.filter((x, j) => x !== c && Math.abs(j - i) <= reach && fmt(x) !== fmt(c) && !E.closeTo(deck, x, c)), rand);
        const fakes = [];
        for (const x of near) { if (fakes.length >= 3) break; if (fakes.every((f) => fmt(f) !== fmt(x))) fakes.push(x); }
        if (fakes.length < 3) continue;
        seen.add(c.id);
        return { deck: deck, c: c, opts: shuffle([c].concat(fakes), rand) };
      }
      return null;
    };
    const show = () => {
      if (this.xRun !== token) return;
      const q = ask();
      if (!q) { end(); return; }
      busy = false;
      const fmt = (x) => E.format(x.value, q.deck.format);
      const card = this.modeTile(q.c, q.deck, "ru-realcard", { tabindex: "-1", disabled: true });
      const opts = q.opts.map((x, n) => h("button", { class: "ru-realopt", type: "button", "data-opt": String(n), "data-real": x === q.c ? "1" : null, text: fmt(x), onclick: (e) => pick(q, x, e.currentTarget) }));
      this.xScreen("real", [
        this.xHead(deck0 ? deck0.name : q.deck.name, lvl, null, q.deck.id),
        this.xStrip(lvl, best0, h("div", { class: "ru-streak" }, rich("{n} right", { n: h("b", { text: String(marks.filter(Boolean).length) }) }))),
        h("div", { class: "ru-ffbar" }, h("span", { class: "ru-ffset", text: tx("{a} of {b}", { a: k + 1, b: REAL_N }) })),
        card,
        h("div", { class: "ru-x-q" }, h("h1", { text: tx("Which is real?") }), k === 0 ? coachLine(this, "real", tx("Three of these belong to other things")) : null),
        h("div", { class: "ru-realopts", role: "group" }, opts),
        h("div", { class: "ru-realfact", "aria-live": "polite" })
      ]);
      this.xRun = token;
    };
    const pick = (q, x, el) => {
      if (busy || this.xRun !== token) return;
      busy = true;
      if (this.coachDue("real")) this.coachSeen("real");
      const ok = x === q.c;
      marks.push(ok); asked.push([q.c.id, ok ? 1 : 0, 0]); answers.push([q.c.id, ok ? "" : x.id, ok]);
      if (ok) this.albumAdd(q.deck.id, [q.c.id]);
      if (!o.seed) { if (ok) this.noteRight(q.c.id); else this.noteMiss(q.c.id, q.deck.id); } // what you missed comes back to practise
      this.el.querySelectorAll(".ru-realopt").forEach((b) => { b.disabled = true; if (b.dataset.real) b.classList.add("win"); });
      if (!ok) el.classList.add("lose");
      const v = this.el.querySelector(".ru-realcard .val"); if (v) { v.textContent = v.dataset.v; this.el.querySelector(".ru-realcard").classList.add("shown", ok ? "win" : "lose"); }
      // What the wrong number belonged to, and the tile's fact: the part you learn.
      const fk = this.el.querySelector(".ru-realfact");
      const owner = !ok ? q.deck.cards.find((c) => c === x) : null;
      if (fk) fk.replaceChildren(
        owner ? h("p", { class: "who", text: tx("{n} is {x}", { n: E.format(x.value, q.deck.format), x: owner.label }) }) : null,
        q.c.fact ? h("p", { class: "fa", text: q.c.fact }) : null,
        this.ytButton(q.c),
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: k + 1 >= REAL_N ? tx("See how you did") : tx("Next"), onclick: () => next() }));
      if (ok) { this.sfx("right", Math.min(marks.length, 10)); buzz(18, "success"); } else { this.sfx("wrong"); buzz([30, 40, 30], "error"); }
      this.countTile(ok, k === 0);
      this.say(ok ? tx("Right") : tx("Wrong, it's {x}", { x: E.format(q.c.value, q.deck.format) }));
      const nx = fk && fk.querySelector("[data-act=next]"); if (nx) nx.focus({ preventScroll: true });
    };
    const next = () => { if (this.xRun !== token) return; k++; if (k >= REAL_N) end(); else show(); };
    const end = () => {
      if (this.xRun !== token) return;
      this.stopX(); this.el.dataset.state = "real-end";
      const right = marks.filter(Boolean).length, better = right > best0;
      if (better) this.st.set(bestKey, right);
      if (this.histAdd) this.histAdd({ m: "real", d: scope, l: lvl, s: right, n: marks.length, of: REAL_N, r: right, b: better && best0 ? 1 : 0, tl: asked.slice(0, 40) });
      this.note("end", "real", scope, right, { deck: deck0 ? deck0.id : null, tiles: marks.length });
      if (better && best0) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("real");
      if (deck0) this.markTried(deck0.id, "real");
      const where = deck0 ? deck0.name : tx("Mix");
      const text = this.o.title + " · " + tx("Real or fake") + " · " + where + "\n" + (this.myName && this.myName() ? this.myName() + ": " : "") + tx("{a} of {b}", { a: right, b: REAL_N }) + "\n" + squares(marks);
      const link = this.linkWith({ real: seed, s: right, cat: scope, lvl: lvl, rg: region || "w" });
      const first = asked.map((a) => this.findCard(a[0])).filter(Boolean);
      const star = first.find((f, i) => asked[i][1]) || first[0];
      this.endPanel({ title: tx("{a} of {b}", { a: right, b: REAL_N }), sub: better && best0 ? tx("New best, up from {n}", { n: best0 }) : best0 ? tx("Your best is {n}", { n: Math.max(best0, right) }) : "",
        marks: marks, lead: better && best0 ? "share" : null, art: right >= 8 ? "medal" : "flag",
        photo: { card: star ? star.c : null, deck: star ? star.d.id : null, kicker: [tx("Real or fake"), where] },
        again: () => this.realGame({ deck: deck0, level: lvl }),
        share: [tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "real")],
        mode: "real", other: deck0, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed) this.countGame("real", scope, lvl, right, answers, this.el.querySelector(".ru-panel"));
    };
    show();
  };
})(typeof window !== "undefined" ? window : globalThis);
