/* Skala — the rest of the game (his final decisions, 8 Nov 2026). Load after ui.js.
 *
 *   Three ways to play the one game (the home picks one; a category tap starts it at once):
 *   Classic (in ui.js), Rush: 60 seconds to place as many as you can, a wrong one costs 3
 *   seconds; Higher (his "this or that", renamed 9 Nov 2026): two at a time, tap the higher
 *   one, one wrong and it's over.
 *   Friends (a tab): Settle it (everyone ranks the same list) and Know me (friends
 *     guess your order). He said both get repurposed later; for now they are as tried.
 *   Links: today's puzzle opens straight into it; a friend's Rush, Higher,
 *     Know me or debate opens on it.
 *   The server (Supabase, or the Mac's stand-in tools/dev-cloud.mjs, same calls):
 *     Settle it's debates, saved progress for players who choose to sign in (never a
 *     wall), and anonymous counts. The game plays without it; only Settle it,
 *     signing in and the counts need it.
 * Text from players and decks is only ever set with textContent. */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._) throw new Error("Skala: load ui.js before more.js");
  const { App, h, icon, plural, label, pageHead, PATH, LEVEL_NAMES, LEVEL_TEXT, buzz, tx, tnw, rich, refill, bars } = T._;
  const I = root.TriviwI18n;

  const ICON = {
    classic: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6",
    rush: "M12 8v4.5l3 1.8M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM10 2h4",
    tot: "M3 6h7v12H3zM14 6h7v12h-7z",
    settle: "M4 6h10M4 12h16M4 18h7M17 15l3 3-3 3",
    knowme: "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6"
  };
  const RUSH_TIME = 60, RUSH_PENALTY = 5, RUSH_RUN = 3, RUSH_BONUS = 3; // +3 s for 3 right in a row since 13 Nov 2026 (his pick; +2 before)
  const KNOWN_MAX = { easy: 1, normal: 2, hard: 3 };

  // ---- small helpers -------------------------------------------------------------

  const ord = (k) => I.ord(k);
  const names = (list) => I.list(list);
  const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
  function shuffle(list, rand) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const tickRow = (list) => list.map((x) => (x ? "\u{1F7E9}" : "\u{1F7E5}")).join("");
  function squares(list) {
    return h("div", { class: "ru-sq-row", role: "img", "aria-label": tx("{a} right, {b} wrong", { a: list.filter(Boolean).length, b: list.filter((x) => !x).length }) },
      list.map((ok) => h("i", { "data-ok": String(ok) })));
  }
  // Over plain http (the Mac's Wi-Fi address) phones allow neither the share sheet nor
  // the clipboard; the old way of copying still works there.
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* try the old way */ }
    const box = h("textarea", { style: "position:fixed;left:-9999px;top:0", readonly: true });
    box.value = text; document.body.append(box); box.select(); box.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { /* no way to copy */ }
    box.remove();
    return ok;
  }

  // The phone's share sheet where there is one, else the words are copied.
  App.prototype.shareText = async function (text, link0, btn, kind) {
    const [link, ref] = this.tagLink(link0);
    // Counted once it goes: shared, or copied. A share sheet closed unsent counts nothing (his analytics, 11 Nov 2026).
    const went = () => this.note("share", null, kind || this.mode, null, { ref: ref });
    const all = text + (link ? "\n" + link : ""), old = btn ? btn.textContent : "";
    const show = (words) => { if (!btn) return; btn.textContent = words; setTimeout(() => { btn.textContent = old; }, 2000); };
    if (root.TriviwNative && root.TriviwNative.on) { try { await root.TriviwNative.share(text, link); went(); return; } catch (e) { if (e && /cancel/i.test(e.message || "")) return; } }
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) { await navigator.share({ text: all }); went(); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const copied = await copyText(all);
    if (copied) went();
    show(copied ? tx("Copied") : tx("Couldn't copy"));
  };

  App.prototype.linkWith = function (params) {
    const base = this.shareLink();
    if (!base) return "";
    const u = new URL(base);
    if (params && (params.rush || params.real) && this.fromParams) params = Object.assign({}, this.fromParams(), params); // Round 29: who sent it
    for (const k in params) if (params[k] !== null && params[k] !== undefined && params[k] !== "") u.searchParams.set(k, params[k]);
    if (I.lang !== "en") u.searchParams.set("hl", I.lang); // so the link's preview speaks the sender's language
    return u.href;
  };

  // A random code made on this device: it tells one device's plays from another's, nothing more.
  App.prototype.dev = function () {
    let d = this.st.get("dev", "");
    if (!/^[a-z0-9]{8}$/.test(d)) { d = Math.random().toString(36).slice(2, 10).padEnd(8, "0"); this.st.set("dev", d); }
    return d;
  };

  // A screen of its own, like the board: no tab bar. Its timers stop when you leave it.
  App.prototype.stopX = function () { clearInterval(this.xTimer); this.xTimer = 0; clearTimeout(this.xWait); this.xWait = 0; this.xRun = null; };
  const baseLeave = App.prototype.leave, baseStart = App.prototype.start;
  App.prototype.leave = function () { this.stopX(); baseLeave.call(this); };
  App.prototype.start = function (deck, daily, opts) {
    this.stopX();
    if (!(opts && (opts.room || opts.mode === "tour")) && this.dropRoom) this.dropRoom();
    return baseStart.apply(this, arguments);
  };
  // `again`: the same screen drawn anew (its clock keeps running).
  App.prototype.xScreen = function (state, kids, again) {
    if (this.el.dataset.paged !== undefined) this.from = this.el.dataset.state;
    this.pageNow = { state: state, tab: null };
    if (this.armBack) this.armBack();
    if (again) this.clearLayers(); else this.leave();
    this.skin("tot");
    this.el.dataset.state = state;
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    const box = h("div", { class: "ru-x ru-x-" + state }, kids);
    this.screen.replaceChildren(box);
    return box;
  };
  // Classic's game header: Exit, the name and level, and what's counting on the right.
  /* His pick A, 10 Nov 2026: Higher made easy to film. A clean upright screen: the score big at the top, the two cards,
   * the web address at the bottom, the buttons faint. Turned on and off in Higher's settings. */
  // The address people type to find the game, as it reads on a screen: "playskala.vercel.app" (Skala's own address since
  // 11 Nov 2026). No https://, and no /go (the live site's shared links pass through it).
  const SITE = "https://playskala.vercel.app/";
  const siteName = (link) => {
    try { const u = new URL(link || root.SKALA_HOME || SITE); return u.host + u.pathname.replace(/\/(go|index\.html)?$/, ""); }
    catch (e) { return new URL(SITE).host; }
  };
  T.siteName = siteName;
  App.prototype.siteName = function () { return siteName(this.shareLink()); };
  App.prototype.setFilm = function (on) { this.st.set("film", !!on); this.el.dataset.film = String(!!on); };
  App.prototype.xHead = function (title, lvl, right, deckId) {
    return h("div", { class: "ru-info ru-xinfo" }, h("div", { class: "ru-bar" },
      h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": tx("Exit"), title: tx("Exit"), onclick: () => { if (this.roomQuit) this.roomQuit(); this.goBack(); } }, icon(T._.CROSS, 22, "currentColor", 3)),
      h("div", { class: "ru-titlebox" }, deckId ? h("span", { class: "ru-gameart", "aria-hidden": "true" }, this.deckById(deckId) ? this.thumb(this.deckById(deckId), 62) : T._.win(deckId, 62)) : null, h("span", { class: "ru-titlestack" }, h("h2", { class: "ru-title", text: title }), deckId && this.deckById(deckId) && this.deckById(deckId).scope ? h("small", { class: "ru-scopeline", text: this.deckById(deckId).scope }) : null),
        null),
      this.helpButtons(() => this.higherHelp())));
  };
  /* His note, 10 Nov 2026: "the top line is too crowded ... shift some elements from the top line to a second strip just
   * below the top". The top keeps Exit, the category and the buttons; the strip under it has the difficulty, your best
   * and the count. */
  App.prototype.xStrip = function (lvl, best, right) {
    return h("div", { class: "ru-xstrip" },
      lvl && LEVEL_NAMES[lvl] ? h("span", { class: "lvl", role: "img", "aria-label": tx("Difficulty: {level}", { level: LEVEL_NAMES[lvl] }) }, T._.levelBars(lvl), h("span", { text: LEVEL_NAMES[lvl] })) : null,
      best ? h("span", { class: "best" }, T._.bigNums(tx("best {n}", { n: best }))) : null,
      right || null);
  };
  App.prototype.higherHelp = function () {
    const wide = this.el.clientWidth >= 900;
    const step = (n, words) => h("li", null, h("span", { class: "ru-num", text: String(n) }), h("span", { text: words }));
    const got = h("button", { class: "ru-btn", type: "button", text: tx("Got it"), onclick: () => close() });
    const card = h("div", { class: "ru-hints-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-hints-title" },
      h("h2", { id: "ru-hints-title", text: tx("How to play") }),
      h("ol", null, step(1, wide ? tx("Click the higher one") : tx("Tap the higher one")), step(2, tx("A wrong one costs 5 seconds")), step(3, tx("3 right in a row adds 3 seconds"))),
      wide ? h("p", { class: "ru-keys", text: tx("Keys: 1 or 2, or the arrows") }) : null,
      got);
    const close = this.overlay(card, null, false);
    got.focus({ preventScroll: true });
  };
  // Classic's end panel: a drawing, the score, a line, the marks, Play again, Challenge, Home.
  App.prototype.endPanel = function (o) {
    const button = (cls, words, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: words, "data-act": act, onclick: fn });
    /* Round 28 (design review C4): the score sits on the photo (a tile without a photo never gets an empty coloured
     * block: then the drawing and the score head the panel); one goal strip (the medal track, or a short row of marks:
     * Rush's long row lives in Review and the share text); the fact; Play again; one row of three; the other way to play
     * as a slim row. */
    const titleBox = h("div", { class: "ru-end-tb" }, h("h2", { id: "ru-end-title" }, T._.bigNums(o.title)), o.sub ? h("p", { class: "ru-end-sub", text: o.sub }) : null,
      // Round 28's look: a new best is a sticker slapped on the score (the words are in the line under it too).
      o.best ? h("span", { class: "ru-stk ru-endbest", "data-k": "best", "aria-hidden": "true" }, h("span", { text: tx("New best") })) : null);
    const photo = o.photo && o.photo.card && o.photo.card.pic && this.picsOn() ? this.endPhoto(o.photo.card, o.photo.deck, o.photo.kicker) : null;
    // Round 28's look: the score on a raised plaque that overlaps the photo's lower edge (its own block, right under it).
    if (photo) titleBox.classList.add("on-photo");
    const goal = o.track || (o.marks && o.marks.length && o.marks.length <= 12 ? T._.marks(o.marks) : null);
    const panel = h("section", { class: "ru-panel" + (photo ? " has-photo" : ""), role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      photo, photo ? titleBox : null,
      photo ? null : h("div", { class: "ru-end-head" }, h("div", { class: "ru-end-art", "data-art": o.art }, T._.endArt(o.art)), titleBox),
      goal,
      o.lesson || null,
      // Round 26 (the research: people who did well share about three times as often): after a new best or beating a friend,
      // Challenge leads and Play again follows; after any other game, Play again leads.
      // Round 29 (his D5a: "Challenge beside Play again, same size"): the two side by side, the one that leads in ink
      // (Challenge after a new best or a beaten friend, else Play again); Review and Home under them; pinned to the
      // bottom of the panel so they never fall off the screen (the design sweep's D5).
      h("div", { class: "ru-actions" },
        h("div", { class: "ru-actions-pair" },
          button(o.lead === "share" && o.share ? "" : " ru-btn-primary", tx("Play again"), "again", o.again),
          o.share ? button(o.lead === "share" ? " ru-btn-primary" : "", o.share[0], "send", o.share[1]) : null),
        h("div", { class: "ru-actions-row" }, o.review ? button("", tx("Review"), "review", o.review) : null, button("", tx("Home"), "home", () => this.home())),
        o.other && this.otherMode ? this.otherMode(o.mode, o.other, o.level) : null),
      // Round 29: the category's album (the tiles you've got right), reached from here now the play sheet is gone.
      o.album && this.albumRow ? this.albumRow(o.album, () => this.album(o.album, () => this.home())) : null,
      o.keep && this.keepGoing ? this.keepGoing("rush", o.keep) : null,
      this.endExtras ? this.endExtras(o.challenge ? "challenge" : o.mode) : null);
    this.overlay(panel, () => this.goBack(), true);
    if (this.fitButtons) this.fitButtons(panel);
    return panel;
  };

  App.prototype.rushTrack = function (deck, best, lvl) {
    const steps = (T._.RUSH_MEDALS[lvl] || T._.RUSH_MEDALS.normal).slice().reverse(), top = steps[steps.length - 1][0], next = steps.find(([n]) => best < n);
    const pct = Math.min(100, Math.round((100 * best) / top));
    const nextWords = next ? (next[1] === "gold" ? tx("{n} right for gold", { n: next[0] }) : next[1] === "silver" ? tx("{n} right for silver", { n: next[0] }) : tx("{n} right for bronze", { n: next[0] })) : tx("Gold on {deck}", { deck: deck.name });
    return h("div", { class: "ru-mtrack", role: "img", "aria-label": nextWords },
      h("div", { class: "hd" }, h("b", { text: nextWords }), h("span", { text: tx("Best {n}", { n: best }) + (T._.LEVEL_NAMES[lvl] ? " \u00B7 " + T._.LEVEL_NAMES[lvl] : "") })),
      h("div", { class: "bar" }, h("i", { style: "width:" + pct + "%" }),
        steps.map(([n, kind]) => h("span", { class: "stop", "data-m": kind, "data-won": String(best >= n), style: "left:" + Math.round((100 * n) / top) + "%" }, h("em", { text: String(n) })))));
  };
  // Counts a tile in You's numbers, as the board does: a game counts once, at its first tile.
  App.prototype.countTile = function (ok, first) {
    const s = this.st.get("stats", {});
    s.tiles = (s.tiles || 0) + 1;
    if (ok) s.right = (s.right || 0) + 1;
    if (first) s.games = (s.games || 0) + 1;
    if (!s.since) s.since = E.utcDay();
    this.st.set("stats", s);
  };

  // A friend's score, when the link carried one.
  // Round 29: the score's owner by name when it's known (the yellow box, a challenge that names its sender).
  function beatLine(score, given, name, madeUp) {
    if (given === null || given === undefined) return null;
    // Round 30 after: the yellow box's own score is a high score, not a person's (his words: "High score", no name in the game)
    if (madeUp) return score > given ? tx("You beat the high score of {n}!", { n: given }) : score === given ? tx("You matched the high score, {n}", { n: given }) : tx("High score {n}", { n: given });
    if (name) return score > given ? tx("You beat {name}'s {n}!", { name: name, n: given }) : score === given ? tx("A tie with {name} on {n}", { name: name, n: given }) : tx("{name} got {n}", { name: name, n: given });
    return score > given ? tx("You beat your friend's {n}!", { n: given }) : score === given ? tx("A tie with your friend on {n}", { n: given }) : tx("Your friend got {n}", { n: given });
  }
  T._.beatLine = beatLine;

  // A tile placed in a friends' room: the others see it.
  App.prototype.onPlaced = function () { if (this.roomTouched) this.roomTouched(); };

  // ---- Rush (his words, 11 Nov 2026: "Only two modes. Classic and Rush ... this third mode with timer will be rush") ----

  /* Two things: tap the higher one, as many as you can in 60 seconds. The clock starts at your first tap and stops while
   * an answer shows, so seeing it never costs time. A wrong pick costs 5 seconds (at 3, tapping fast at random scored as
   * well as thinking, in a simulation of both); every 3 right in a row gives 2 back. Pairs start far apart in their
   * category and get closer as the run grows; a miss starts them far apart again. How far apart is counted in places,
   * not by how big the numbers are, so years and temperatures work too. A seed gives a friend the same pairs. */
  // Rush's clock (Round 29): "inf" (no clock, three hearts: what Survival was) unless the player picked 60 seconds.
  App.prototype.rushClock = function () { return this.st.get("rushClock", "inf") === "60" ? "60" : "inf"; };
  App.prototype.setRushClock = function (v) { this.st.set("rushClock", v === "60" ? "60" : "inf"); };
  App.prototype.tot = function (o) {
    if (this.needCards(o && o.deck)) { this.whenCards(() => this.tot(o), o && o.deck); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level();
    this.playLvl = lvl; // its screens wear this difficulty's colour
    if (this.climbReset) this.climbReset();
    if (!o.room && this.dropRoom) this.dropRoom();
    const seed = o.seed || newSeed(), scope = deck0 ? deck0.id : "all", given = o.beat === undefined || o.beat === null ? null : o.beat;
    // Round 27: Survival (o.surv) is Rush without the clock; the third wrong answer ends it. Its own bests.
    // Round 29 (his pick, 27 Nov 2026: the split chip, "∞ s" first, 60 s on a tap): Survival lives inside Rush. Alone, the
    // player's clock setting decides (∞ unless they chose 60 s); a friend's link carries its own; a room keeps 60 seconds.
    const surv = !o.room && (o.surv !== undefined && o.surv !== null ? !!o.surv : o.seed || o.daily ? false : this.rushClock() === "inf"), bestKey = (surv ? "surv:best:" : "rush2:best:") + lvl + ":" + scope;
    const rand = E.rng(seed), best0 = this.st.get(bestKey, 0);
    // Round 25: alone, the tiles your region knows; today's Rush, a room or a friend's seed, the tiles known everywhere.
    // A friend's challenge link names the region its pairs were dealt for (rg), so the friend gets the same pairs anywhere;
    // a link from before Round 25 has none and was dealt on the worldwide ratings.
    const region = o.daily ? this.sharedRegion(o.daily) : o.room ? "all" : o.seed ? (["in", "eu", "us", "all"].indexOf(o.rg) >= 0 ? o.rg : null) : this.region();
    const pools = new Map(), gapOn = this.sharedGap(o.daily), alone0 = !o.daily && !o.room && !o.seed;
    // All categories: a list the friend's phone makes alike from the link's region (Round 26), never what one phone shows.
    const mix = deck0 ? null : this.sharedMix(region === "all" ? null : region);
    // The climb (Round 29): the stage reached sets how known the cards may be and how close a pair sits.
    const stage = () => (lvl === "climb" ? E.stageOf(right) : lvl);
    // Round 29 (E1): a category of two kinds (Population: countries or cities) deals one kind per game, the same for
    // everyone who plays the same seed.
    const kindSel = new Map();
    const kindCards = (d) => {
      if (!T._.hasKinds || !T._.hasKinds(d) || !this.kindCards) return d.cards;
      if (!kindSel.has(d.id)) kindSel.set(d.id, new Set(this.kindCards(d, E.rng(((seed ^ E.hash(d.id)) >>> 0) || 1), region).map((c) => c.id)));
      const ks = kindSel.get(d.id);
      return d.cards.filter((c) => ks.has(c.id));
    };
    const poolOf = (d) => {
      const key = d.id + ":" + stage();
      if (pools.has(key)) return pools.get(key);
      const cards = kindCards(d);
      let p = cards.filter((c) => E.knownIn(c, region) <= KNOWN_MAX[stage()]);
      if (p.length < 24 && KNOWN_MAX[stage()] === 1) p = cards.filter((c) => E.knownIn(c, region) <= 2); // Round 30 after (his note: three ways in Sugar showed the same cards): an easy pool under 24 cards (Sugar in India: 14) takes the next tier too, so the cards and the fewer-repeats memory have room
      if (p.length < 8) p = cards.filter((c) => E.knownIn(c, region) < 9); // 9: another region's own card
      if (p.length < 8) p = cards.slice();
      if (alone0) p = this.freshOf(d.id, p); // Round 29 (A7): what came up lately in any way, last
      p = p.slice().sort((a, b) => a.value - b.value);
      pools.set(key, p);
      return p;
    };
    // How far apart, as a share of the category's places: 40%, then 25%, 15%, 8%, next door.
    const apart = (n) => [0.4, 0.4, 0.4, 0.25, 0.25, 0.25, 0.25, 0.15, 0.15, 0.15, 0.15, 0.15, 0.08][n] || 0.03;
    let start = lvl === "easy" ? 0 : lvl === "normal" ? 3 : lvl === "hard" ? 7 : 0;
    const STEP0 = { easy: 0, normal: 3, hard: 7 };
    // How far into the closing-in pairs: the climb starts each stage further in, and the run within it adds up to three.
    const closeness = () => (lvl === "climb" ? STEP0[stage()] + Math.min(3, surv ? right - (stage() === "easy" ? 0 : stage() === "normal" ? 8 : 16) : run) : start + (surv ? right : run));
    let right = 0, run = 0, busy = false, firstDone = false, drawn = false, lastMiss = null, done = false;
    let left = RUSH_TIME * 1000, since = 0, lastTick = 0, bar = null, lives = 3, paused = false;
    /* Round 29 (A6): the clock stops when the page is hidden (a call, another app) and waits for a tap to go on. Never in a
     * room (the others are racing) and never without a clock. */
    const pauseCard = () => {
      const box = this.el.querySelector(".ru-x-tot");
      if (!box || box.querySelector(".ru-pause")) return;
      const card = h("div", { class: "ru-pause", role: "dialog", "aria-modal": "true", "aria-label": tx("Paused") },
        h("div", { class: "in" }, h("b", { text: tx("Paused") }), h("p", { class: "t", text: tx("{s} s left", { s: Math.ceil(timeLeft() / 1000) }) }),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "resume", text: tx("Go on"), onclick: () => { card.remove(); paused = false; if (firstDone && !busy) since = performance.now(); } })));
      box.append(card);
      const b = card.querySelector("button"); if (b) b.focus({ preventScroll: true });
    };
    this.xPause = (hidden) => {
      if (this.xRun !== token || surv || o.room) return;
      if (hidden) { if (since) { left -= performance.now() - since; since = 0; } paused = true; }
      else if (paused) pauseCard();
    };
    if (!this.xVis) { this.xVis = () => { if (this.xPause) this.xPause(document.hidden); }; document.addEventListener("visibilitychange", this.xVis); }
    const marks = [], pairs = [], token = {}, seen = new Set();
    /* Round 27 upgrades (his picks, 26 Nov 2026), alone and never in a shared game (today's, a room, a friend's link):
     *   winner stays (Easy): the higher card of the last pair stays, its number showing, and a new card takes it on (The
     *     Higher Lower Game);
     *   race your best: after each right answer, how far ahead or behind your best run you are, in seconds (racing ghosts);
     *   fairer first pairs: on Easy the first five pairs are at least 3 times apart, on Medium 1.5 times (size categories). */
    const alone = !o.daily && !o.room && !o.seed, staysAt0 = (alone && (lvl === "easy" || lvl === "climb") && !surv) || (!!o.ws && !o.daily && !o.room);
    const stays = () => staysAt0 && (lvl !== "climb" || stage() === "easy" || !!o.ws); // winner stays while the climb is on Easy
    const ghostKey = "rush2:ghost:" + lvl + ":" + scope, ghost = alone && !surv ? this.st.get(ghostKey, null) : null, splits = [];
    let kept = null, ghostNow = null, easier = false;
    const frand = E.rng((seed ^ 0x5bd1e995) >>> 0); // practice picks draw from their own numbers: a friend's link deals the same pairs
    // Round 27 (B20, his pick "difficulty that adapts"): after two runs well under your best here, the next one starts a step
    // easier (its first pairs further apart). Your own runs only; the crowd's numbers join in once tiles have enough answers.
    { const recent = alone && !surv ? this.history().filter((x) => x.m === "rush" && x.d === scope && x.l === lvl).slice(0, 2) : [];
      if ((best0 >= 6 && recent.length === 2 && recent.every((x) => x.s < best0 * 0.5)) || (o.ez && !o.daily && !o.room)) { start = Math.max(0, start - 2); easier = true; } }
    const sizeLike = (d) => d && d.format && d.format.kind !== "year" && !/°/.test(d.format.suffix || "") && d.cards.every((c) => c.value > 0);
    /* 13 Dec 2026 (his note: "randomly easy in even hard and medium"): pairs were chosen by places apart in the category's
     * list, never by how far apart their numbers are, so in a category whose numbers spread widely (followers, area, years)
     * a Medium or Hard pair was often obvious: measured, 56% of Medium and 64% of Hard pairs were over 4 times (2.2 on Hard)
     * or decades apart. Now Medium and Hard pairs come from a band of the numbers themselves (T._.band). */
    const inBand = (d, x, y, p) => T._.band(d, x, y, stage(), p);
    const ratioOk = (d, x, y) => { if (run >= 5 || !sizeLike(d)) return true; const r = Math.max(x.value, y.value) / Math.min(x.value, y.value), st = stage(); return r >= (st === "easy" ? 3 : st === "normal" ? 1.5 : 1); };
    const timeLeft = () => Math.max(0, left - (since ? performance.now() - since : 0));
    const pair = () => {
      if (kept) {
        const d = kept.deck, p = poolOf(d), i = p.indexOf(kept.card), want = Math.max(1, Math.round(apart(closeness()) * p.length));
        const near = p.filter((x, j) => x !== kept.card && Math.abs(j - i) >= want && Math.abs(j - i) <= want * 3 && !seen.has(x.id) && !E.closeTo(d, kept.card, x) && E.format(x.value, d.format) !== E.format(kept.card.value, d.format) && ratioOk(d, kept.card, x) && (!T._.apart || T._.apart(kept.card, x))
          // On Medium the kept card's partner keeps the rule every new pair keeps: one of the two is known well here (Round 30).
          && (stage() !== "normal" || E.knownIn(kept.card, region) === 1 || E.knownIn(x, region) === 1));
        if (i >= 0 && near.length) { const b = near[Math.floor(rand() * near.length)]; seen.add(b.id); return { deck: d, a: kept.card, b: b, kept: true }; }
        kept = null;
      }
      // Round 27 (B17, B18): alone in one category, about one pair in three is built round a tile that's due for practice,
      // or, past 80% of the album, one you haven't met yet.
      const focus = alone && deck0 && marks.length >= 3 && frand() < 0.34 ? this.dueFor(deck0.id).concat(this.albumUnmet(deck0)).filter((id) => !seen.has(id)) : [];
      for (let tries = 0; tries < 60; tries++) {
        const deck = deck0 || mix[Math.floor(rand() * mix.length)];
        const p = poolOf(deck), want = Math.max(1, Math.round(apart(closeness()) * p.length));
        const fi = focus.length && tries < 20 ? p.findIndex((c) => c.id === focus[tries % focus.length]) : -1;
        // On Medium, after 20 tries with no pair that has a card known well here, the pair starts from a card known well
        // here, so the rule holds and the distance stays (Round 30).
        // A small pool (22 cities) is soon all seen: then a well-known card comes round again rather than the rule going.
        const well = stage() === "normal" && tries >= 20 ? p.filter((c) => E.knownIn(c, region) === 1) : [];
        const known1 = well.filter((c) => !seen.has(c.id)).length ? well.filter((c) => !seen.has(c.id)) : well;
        const i = fi >= 0 ? fi : known1.length ? p.indexOf(known1[Math.floor(rand() * known1.length)]) : Math.floor(rand() * p.length);
        const banded = stage() !== "easy" && tries < 48; // Medium and Hard: any card in the band, wherever it sits in the list
        const lo = banded ? 0 : Math.max(0, i - want * 2), hi = banded ? p.length - 1 : Math.min(p.length - 1, i + want * 2);
        const near = [];
        // Never two cards that show the same number or sit closer than the category's gap (Round 26): a coin flip. On
        // Medium, one card of every pair is one this region knows well (recognition guides most such choices).
        const anchored = (j) => stage() !== "normal" || tries >= 40 || E.knownIn(p[i], region) === 1 || E.knownIn(p[j], region) === 1;
        for (let j = lo; j <= hi; j++) { const d = Math.abs(j - i); if (j !== i && (banded ? inBand(deck, p[i], p[j], p) : d >= want && d <= want * 2) && !seen.has(p[j].id) && !seen.has(p[i].id) && !(gapOn && E.closeTo(deck, p[i], p[j])) && anchored(j) && (tries >= 45 || ratioOk(deck, p[i], p[j])) && (!T._.apart || T._.apart(p[i], p[j]))) near.push(j); }
        if (!near.length && tries < 50) continue;
        let j = near.length ? near[Math.floor(rand() * near.length)] : (i === 0 ? 1 : i - 1);
        if (!near.length && gapOn) { // the nearest card that isn't a coin flip, if there is one
          for (let k = 1; k < p.length; k++) {
            const up = i + k < p.length && !E.closeTo(deck, p[i], p[i + k]) ? i + k : -1, down = i - k >= 0 && !E.closeTo(deck, p[i], p[i - k]) ? i - k : -1;
            if (up >= 0 || down >= 0) { j = down >= 0 ? down : up; break; }
          }
        }
        const a = p[i], b = p[j];
        seen.add(a.id); seen.add(b.id);
        return rand() < 0.5 ? { deck: deck, a: a, b: b } : { deck: deck, a: b, b: a };
      }
      seen.clear();
      return pair();
    };
    // The clock: a thick bar that drains in tenths (his pick B, 9 Nov 2026), red under 10 seconds, ticking under 5; three
    // dots count the run, the third pays out.
    const hearts = () => h("div", { class: "ru-survbar", role: "status", "aria-label": tx("{n} lives left", { n: lives }) },
      [0, 1, 2].map((k) => { const sv = T._.s("svg", { viewBox: "0 0 28 26", width: 26, height: 24, "aria-hidden": "true" }); sv.appendChild(T._.s("path", { d: T._.HEART, fill: "currentColor" })); return h("i", { class: "ru-survheart", "data-on": String(k < lives) }, sv); }),
      null);
    // The seconds big, the tenth small, as a stopwatch sets them ("42" ".3"; the text still reads 42.3 in each language).
    const secs = (ms) => { const t = I.dec1(Math.floor(ms / 100) / 10), m = /^(.*?)(\D\d)$/.exec(t); return m ? [m[1], h("small", { text: m[2] })] : [t]; };
    const clock = () => surv ? hearts() : h("div", { class: "ru-rushbar", role: "timer", "aria-label": tx("Time left"), "data-low": String(timeLeft() < 10000) },
      h("span", { class: "trk" }, h("i", { style: "width:" + Math.min(100, 100 * timeLeft() / (RUSH_TIME * 1000)).toFixed(2) + "%" })), h("span", { class: "t" }, ...secs(timeLeft())),
      h("span", { class: "pips", "aria-hidden": "true" }, Array.from({ length: RUSH_RUN }, (_, i) => h("b", { "data-on": String(i < run % RUSH_RUN) }))));
    const draw = () => {
      if (!bar || !bar.isConnected) return;
      if (surv) { bar.querySelectorAll(".ru-survheart").forEach((b, k) => { b.dataset.on = String(k < lives); }); bar.dataset.last = String(lives === 1); bar.setAttribute("aria-label", tx("{n} lives left", { n: lives })); return; }
      const ms = timeLeft(), sec = Math.ceil(ms / 1000);
      bar.querySelector("i").style.width = Math.min(100, 100 * ms / (RUSH_TIME * 1000)).toFixed(2) + "%";
      bar.querySelector(".t").replaceChildren(...secs(ms));
      bar.dataset.low = String(ms < 10000);
      bar.querySelectorAll(".pips b").forEach((b, i) => { b.dataset.on = String(i < run % RUSH_RUN); });
      if (since && ms > 0 && sec <= 5 && sec !== lastTick) { lastTick = sec; this.sfx("hurry"); buzz(8); }
    };
    const flash = (cls, words) => { if (!bar) return; const m = h("span", { class: cls, text: words, "aria-hidden": "true" }); bar.append(m); setTimeout(() => m.remove(), 900); };
    /* Round 26 (the research on the testers' missing green): the verdict outlasts the swap. A row of ticks and crosses under
     * the clock (the last ten, the share's squares), and the last pair's two numbers in one slim line until the next. */
    let lastPair = null;
    const trail = () => h("div", { class: "ru-x-trail", "aria-hidden": "true" },
      h("span", { class: "marks" }, marks.slice(-10).map((ok, k, arr) => h("i", { "data-ok": ok ? "1" : "0", class: k === arr.length - 1 ? "new" : null }))),
      lastPair ? h("span", { class: "last", text: lastPair }) : null);
    // From 5 right in a row the cards warm, a little more at 10 and 15 (feedback that grows with success, never on a miss).
    const heat = () => (run >= 15 ? 3 : run >= 10 ? 2 : run >= 5 ? 1 : 0);
    const show = () => {
      if (this.xRun !== token) return;
      const { deck, a, b, kept: keep } = pair();
      const fmt = (c) => E.format(c.value, deck.format);
      // Big Picture (Round 27): the photo fills the card, the words sit on its lower part, and the number comes up there.
      // No photo: the category's own colour and its drawing.
      const card = (c, other) => { const img = this.pic(c, deck.id); return h("button", { class: "ru-x-pick " + (img ? "has-pic" : "no-pic"), type: "button", "data-card": c.id, style: this.picStyle(c, deck.id), onclick: (e) => pickOne(c, other, e.currentTarget, A, B) },
        img || h("span", { class: "ru-x-art", "aria-hidden": "true" }, T._.art(T._.artKey(deck.id), 120)), h("span", { class: "ru-x-plate" }, h("b", { text: c.label }), c.detail ? h("small", { text: c.detail }) : null), h("span", { class: "val", "data-v": fmt(c) })); };
      const A = card(a, b), B = card(b, a);
      if (keep) { const v = A.querySelector(".val"); v.textContent = v.dataset.v; A.classList.add("kept"); requestAnimationFrame(() => T.fitText(v, 24)); }
      // The next pair slides in where the answered one was (only transform and opacity move); the answered pair's verdict
      // stays in the row of ticks and crosses and its numbers in the slim line.
      const come = drawn && !this.reduce;
      // Round 27 (owed from Round 26, A4): the answered pair, verdict and all, slides out to the left over the new one.
      const gone = come ? this.el.querySelector(".ru-x-tot .ru-x-pair") : null;
      bar = clock();
      // Classic's header and strip (his rule: similar games look the same); the clock and the two cards are the difference.
      // Round 29: with no clock, the three hearts take the clock's row under the score (one scoreboard for every way).
      const count = h("div", { class: "ru-streak" }, ghost ? h("span", { class: "ru-ghost", hidden: !ghostNow, "data-ahead": ghostNow ? String(ghostNow.ahead) : null, text: ghostNow ? ghostNow.txt : "" }) : null, rich("{n} right", { n: h("b", { text: String(right) }) }));
      this.xScreen("tot", [
        this.xHead(deck0 ? deck0.name : deck.name, lvl, null, deck.id),
        this.xStrip(lvl, best0, count),
        bar,
        // Film mode only (hidden otherwise): the score big at the top and the address at the bottom of the screen.
        h("div", { class: "ru-filmscore", "aria-hidden": "true" }, rich("{n} right", { n: h("b", { text: String(right) }) })),
        o.room && this.roomStrip ? this.roomStrip() : null,
        given !== null && !marks.length && !o.madeUp ? h("div", { class: "ru-x-banner", text: o.beatName ? tx("{name} got {n}", { name: o.beatName, n: given }) : tx("Your friend got {n}", { n: given }) }) : null,
        h("div", { class: "ru-x-q" }, h("h1", { text: T._.sayLines(deck.id).q || (deck.top || tx("Higher")) + "?" }),
          // A first Rush: its rules, under the question, until the first tap (the clock waits for it). Once.
          surv && best0 > 0 && right < best0 && best0 - right <= 3 ? h("p", { class: "ru-survnote", "aria-live": "polite", text: tx("{n} to beat your best", { n: best0 - right }) }) :
          surv && best0 > 0 && right > best0 ? h("p", { class: "ru-survnote best", text: tx("New best") }) :
          !firstDone && !surv && this.coachDue("rush") ? h("p", { class: "ru-x-rules", "aria-live": "polite" }, h("span", { text: tx("A wrong one costs 5 seconds") }), h("span", { text: tx("3 right in a row adds 3 seconds") })) : null),
        h("div", { class: "ru-x-pair" + (come ? " come" : "") }, A, h("span", { class: "ru-x-or", text: tx("or") }), B),
        h("p", { class: "ru-filmurl", "aria-hidden": "true", text: this.siteName() })
      ], drawn);
      const box = this.el.querySelector(".ru-x-tot");
      if (box && this.climbHost) { this.climbHost(box); this.climbAt(right, { quiet: true }); }
      if (surv && this.demoAgain) this.helpNow = () => this.demoAgain("survival");
      if (box) { box.dataset.heat = String(heat()); if (marks.length) bar.after(trail()); }
      // A long word ("Hähnchenbrust" on a half-width card) gets a little smaller, never broken in two (his rule, 9 Nov).
      if (box) box.querySelectorAll(".ru-x-pair:not(.going) .ru-x-pick b").forEach((b) => T.fitName(b, 13));
      // Round 30 after: the two name plates as tall as the taller one, so the names line up when one description takes three lines.
      if (box) { const pl = [...box.querySelectorAll(".ru-x-pair:not(.going) .ru-x-plate")]; pl.forEach((x) => { x.style.minHeight = ""; }); const hi = Math.max(0, ...pl.map((x) => x.offsetHeight)); if (pl.length === 2 && hi) pl.forEach((x) => { x.style.minHeight = hi + "px"; }); }
      if (gone && box) { const nu = box.querySelector(".ru-x-pair"); if (nu) { gone.classList.remove("come"); gone.classList.add("going"); gone.setAttribute("aria-hidden", "true"); gone.querySelectorAll(".ru-x-pick").forEach((b) => { b.tabIndex = -1; b.removeAttribute("data-card"); b.classList.replace("ru-x-pick", "ru-x-was"); b.removeAttribute("onclick"); b.disabled = true; }); nu.append(gone); setTimeout(() => gone.remove(), 200); } }
      if (!this.xKeys) { this.xKeys = (e) => { if (this.el.dataset.state !== "tot" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const first = e.key === "1" || e.key === "ArrowLeft" || e.key === "ArrowUp", second = e.key === "2" || e.key === "ArrowRight" || e.key === "ArrowDown"; if (!first && !second) return; const picks = this.el.querySelectorAll(".ru-x-pick"); if (picks.length === 2 && !picks[0].disabled) { e.preventDefault(); picks[first ? 0 : 1].click(); } }; document.addEventListener("keydown", this.xKeys); }
      this.xDeck = deck;
      drawn = true;
      this.xRun = token;
      if (firstDone && !(paused || (document.hidden && !surv && !o.room))) since = performance.now(); // the clock runs again
      else if (firstDone && !surv && !o.room) { paused = true; } // hidden: it waits for the player's tap (A6)
    };
    const pickOne = (c, other, el, A, B) => {
      if (busy || done || this.xRun !== token) return;
      busy = true;
      if (!firstDone) {
        firstDone = true; this.note("play", o.daily ? (o.again ? "replay" : "daily-rush") : surv ? "survival" : "rush", scope);
        const ck = surv ? "survival" : "rush";
        if (this.coachDue(ck)) { this.coachSeen(ck); const r = this.el.querySelector(".ru-x-rules"); if (r) r.classList.add("out"); }
        if (!surv) { clearInterval(this.xTimer); this.xTimer = setInterval(() => { if (this.xRun !== token) return; draw(); if (since && timeLeft() <= 0 && !busy) end(); }, 50); }
      } else if (!surv) { left -= performance.now() - since; }
      since = 0; // stopped while the answer shows
      const ok = c.value > other.value;
      pairs.push([c.id, other.id, ok ? 1 : 0]); // for History: what was picked, against what
      if (ok) this.albumAdd(this.xDeck.id, [c.id, other.id]); // both cards of a pair got right go in the album (Round 26)
      if (alone && this.noteRight && this.noteMiss) { if (ok) { this.noteRight(c.id); this.noteRight(other.id); } else this.noteMiss(other.id, this.xDeck.id); } // Round 27: Rush practises too
      { const hi = ok ? c : other, lo = ok ? other : c, f = (x) => E.format(x.value, this.xDeck.format); lastPair = hi.label + " " + f(hi) + " \u00B7 " + lo.label + " " + f(lo); }
      [A, B].forEach((x) => { const v = x.querySelector(".val"); v.textContent = v.dataset.v; x.disabled = true; x.classList.add("shown"); T.fitText(v, 24); }); // a long number shrinks to fit its card, never cut
      (ok ? el : el === A ? B : A).classList.add("win");
      if (!ok) el.classList.add("lose");
      marks.push(ok);
      // Winner stays (Easy, alone): the higher card of this pair takes on the next one.
      kept = stays() ? { deck: this.xDeck, card: ok ? c : other } : null;
      if (ok) {
        right++; run++;
        // Race your best: where your best run stood at this many right, in seconds of clock left.
        if (alone && !surv) {
          splits.push(Math.round(left));
          if (ghost && ghost[right - 1] !== undefined) {
            const dt = (left - ghost[right - 1]) / 1000, g = this.el.querySelector(".ru-ghost");
            const txt = (dt >= 0 ? "+" : "\u2212") + I.dec1(Math.round(Math.abs(dt) * 10) / 10) + " s";
            ghostNow = { txt: txt, ahead: dt >= 0 };
            if (g) { g.textContent = txt; g.dataset.ahead = String(dt >= 0); g.hidden = false; g.setAttribute("aria-label", dt >= 0 ? tx("{s} seconds ahead of your best", { s: I.dec1(Math.round(dt * 10) / 10) }) : tx("{s} seconds behind your best", { s: I.dec1(Math.round(-dt * 10) / 10) })); }
          }
        }
        if (run % RUSH_RUN === 0 && !surv) {
          left += RUSH_BONUS * 1000; flash("ru-plus", tx("+{n} s", { n: RUSH_BONUS }));
          if (this.sticker) this.sticker(tx("{n} in a row", { n: run }), "run");
          if (this.soundOn && this.soundOn()) { this.tone(880, 90, 0.05, "triangle"); this.tone(1318, 150, 0.05, "triangle", null, 0.08); }
          buzz([12, 30, 18], "success"); this.say(tx("+{n} s", { n: RUSH_BONUS }));
        } else { this.sfx("right", Math.min(run - 1, 12)); buzz(18, "success"); }
        if (run === 5 || run === 10 || run === 15) burst(run);
        if (this.climbAt) this.climbAt(right); // the climb: a new stage stamps its name; the next colour seeps in
        if (!o.room && best0 > 0 && right === best0 + 1 && this.sticker) this.sticker(tx("New best"), "best"); // Round 28: passing your best mid-run
      } else {
        run = 0;
        if (surv) { lives--; const lost = bar && bar.querySelectorAll(".ru-survheart")[lives]; if (lost) lost.classList.add("lost"); }
        else { left -= RUSH_PENALTY * 1000; flash("ru-minus", tx("−{n} s", { n: RUSH_PENALTY })); }
        lastMiss = { deck: this.xDeck, picked: c, higher: other };
        this.sfx("wrong"); buzz([30, 40, 30], "error");
      }
      draw();
      const strong = this.el.querySelector(".ru-xstrip .ru-streak b"), film = this.el.querySelector(".ru-filmscore b");
      if (strong) strong.textContent = String(right);
      if (film) film.textContent = String(right);
      if (o.room) { o.room.live = right; o.room.liveTiles = marks.length; o.room.liveMarks = marks; if (this.roomTouched) this.roomTouched(); }
      this.countTile(ok, marks.length === 1);
      this.say(ok ? tx("Right") : tx("Wrong, {x} is higher", { x: other.label }));
      if (surv && !ok) { // 13 Dec 2026 (his note: an answer shown too briefly in a game with no clock): the third miss answers in the same sheet, then the results
        this.xWait = setTimeout(() => {
          if (this.xRun !== token) return;
          const fmtv = (x) => E.format(x.value, this.xDeck.format), box = this.el.querySelector(".ru-x-tot");
          const go = () => { busy = false; if (this.xRun !== token) return; if (lives <= 0) end(); else show(); };
          // Round 29 (uniformity): a miss answers in the Quiz's answer sheet, the same red line, the numbers, the fact, Next.
          if (box) box.append(h("div", { class: "ru-survmiss ru-qzsheet open", "aria-live": "polite" }, h("div", { class: "in" },
            h("p", { class: "hd no" }, h("span", { class: "mk", "aria-hidden": "true" }), h("b", { text: tx("It's {x}", { x: other.label }) })),
            h("p", { class: "who" }, tx("{x} is {n}", { x: c.label, n: fmtv(c) }) + " \u00B7 ", h("span", { class: "v", text: tx("{x} is {n}", { x: other.label, n: fmtv(other) }) })),
            other.fact ? h("p", { class: "fa", text: other.fact }) : null,
            h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: lives <= 0 ? tx("See how you did") : tx("Next"), onclick: go }))));
          const nx = box && box.querySelector(".ru-survmiss [data-act=next]"); if (nx) nx.focus({ preventScroll: true });
        }, 650);
        return;
      }
      // The pause before the next pair (his pick A, 13 Nov 2026; was 450 and 1100 ms). With no clock (13 Dec 2026, his note:
      // "the solution for non timed games is shown for a very short amount of time") both numbers stay a full second.
      this.xWait = setTimeout(() => { busy = false; if (this.xRun !== token) return; if (surv ? lives <= 0 : left <= 0) end(); else show(); }, ok ? (surv ? 1000 : 250) : 700);
    };
    // A small burst at 5, 10 and 15 right in a row: only the number, over the cards, gone in under a second.
    const burst = (n) => {
      const box = this.el.querySelector(".ru-x-tot");
      if (!box || this.reduce) return;
      const m = h("span", { class: "ru-x-burst", "aria-hidden": "true", "data-n": String(n), text: String(n) });
      box.append(m); setTimeout(() => m.remove(), 800);
    };
    const end = () => {
      if (done) return;
      done = true;
      left = 0; since = 0; draw();
      this.stopX();
      this.el.dataset.state = "tot-end";
      if (o.by && this.sendBack) this.sendBack(o.by, surv ? "survival" : "rush", right, { deck: scope, seed: seed, rg: region || "w", beat: given });
      if (alone0 && this.seenAdd) { const by = {}; pairs.forEach((p) => { const f = this.findCard(p[0]); if (f) (by[f.d.id] = by[f.d.id] || []).push(p[0], p[1]); }); Object.keys(by).forEach((id) => this.seenAdd(id, by[id], (this.deckById(id) || { cards: [] }).cards.length)); }
      if (this.histAdd) this.histAdd({ m: surv ? "survival" : "rush", d: scope || "all", l: lvl, s: right, n: marks.length, r: right, b: !o.room && right > best0 ? 1 : 0, f: o.room ? 1 : 0, rc: o.room && this.room ? this.room.code : undefined, pr: pairs.slice(0, 80) });
      if (o.room && this.roomOver) { this.roomOver({ score: right, tiles: marks.length, marks: marks.slice(), board: false }); return; }
      const newBest = right > best0;
      if (newBest) this.st.set(bestKey, right);
      if (newBest && alone && !surv && splits.length) this.st.set(ghostKey, splits); // the run to race next time
      // Today's puzzle played in Rush (13 Nov 2026): the first game finished in today's category is the day's result.
      let daily = null;
      if (o.daily && !o.again && !this.st.get("daily:" + o.daily, null)) {
        daily = { score: right, length: null, marks: marks.slice(0, 40), deck: deck0.id, mode: surv ? "survival" : "rush", level: lvl };
        this.st.set("daily:" + o.daily, daily);
        if (this.dailyDayDone) this.dailyDayDone(o.daily);
      }
      this.note("end", o.daily ? (o.again ? "replay" : "daily-rush") : surv ? "survival" : "rush", scope, right, { deck: scope && scope !== "all" ? scope : null, tiles: marks.length });
      if (newBest || (given !== null && right > given)) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone(surv ? "survival" : "rush");
      // The game ends on its best moment (Round 26, peak-end): the best news first, then the longest run in a row.
      const words = beatLine(right, given, o.beatName, o.madeUp) || (newBest && best0 ? tx("New best, up from {n}", { n: best0 }) : best0 > right && best0 - right <= 3 ? tx("{n} from your best", { n: best0 - right }) : Math.max(best0, right) ? tx("Your best is {n}", { n: Math.max(best0, right) }) : "");
      let bestRun = 0; marks.reduce((k, ok) => { const r = ok ? k + 1 : 0; bestRun = Math.max(bestRun, r); return r; }, 0);
      const sub = [words, bestRun >= 3 ? tx("Best run: {n} in a row", { n: bestRun }) : ""].filter(Boolean).join(" \u00B7 ") || (surv ? "" : tx("In {s} seconds", { s: RUSH_TIME }));
      const good = !o.room && !o.daily && ((newBest && best0 > 0) || (given !== null && right > given));
      const where = deck0 ? deck0.name : tx("Mix");
      const inTime = surv ? tx("{n} right before the third miss", { n: right }) : tx("{n} right in {s} seconds", { n: right, s: RUSH_TIME });
      // Round 27 (D3): the player's first name on their result, when they've given one (Friends asks for it).
      const who = this.myName ? this.myName() : "";
      const text = this.o.title + " · " + (surv ? tx("Survival") : tx("Rush")) + " · " + where + "\n" + (who ? who + ": " : "") + inTime + "\n" + tickRow(marks.slice(0, 30));
      const link = this.linkWith({ rush: seed, s: right, cat: scope, lvl: lvl, rg: region || "w", surv: surv ? 1 : null, ws: staysAt0 && lvl !== "climb" ? 1 : null, ez: easier ? 1 : null }); // the friend gets the same start
      // The pair that ended a run: a fact about one of them, when either has one (both numbers are on the cards above it).
      const lesson = lastMiss ? this.factLesson([lastMiss.higher, lastMiss.picked]) : null;
      const won = pairs.filter((p) => p[2]).map((p) => this.findCard(p[0])).filter(Boolean), seenLast = pairs.length ? this.findCard(pairs[pairs.length - 1][0]) : null;
      const star = won.length ? won.reduce((a, b) => (b.c.pic && !a.c.pic ? b : a.c.pic && !b.c.pic ? a : (E.knownIn(b.c, region) < E.knownIn(a.c, region) ? b : a))) : seenLast;
      // Round 27: Rush's medals (his pick), on a track like Rank's: what you have, what the next one takes.
      const track = alone && !surv && deck0 ? this.rushTrack(deck0, Math.max(best0, right), lvl) : null;
      this.endPanel({ title: tx("{n} right", { n: right }), sub: sub, marks: marks, lesson: lesson, lead: good ? "share" : null, track: track, best: !o.room && newBest && best0 > 0,
        photo: { card: star ? star.c : null, deck: star ? star.d.id : null, kicker: [o.daily ? tx("Today's puzzle") : surv ? tx("Survival") : tx("Rush"), deck0 ? deck0.name : tx("Mix")] },
        art: newBest || (given !== null && right > given) ? "trophy" : right >= 10 ? "medal" : "flag",
        again: () => this.tot(o.daily ? { deck: deck0, level: lvl, seed: seed, daily: o.daily, again: true } : { deck: deck0, level: lvl, surv: surv }),
        share: daily ? [tx("Share"), (e) => this.share(this.dailyShare(E.dayNumber(o.daily, this.o.epoch), deck0, daily), e.currentTarget)]
          : [given !== null && !o.madeUp ? tx("Send it back") : tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "rush")],
        album: deck0 && !o.daily && !o.room ? deck0 : null, challenge: given !== null && !o.madeUp, mode: surv ? "survival" : "rush", keep: o.daily && deck0 ? deck0 : null, other: !o.daily && !o.room && given === null && deck0 ? deck0 : null, level: lvl,
        review: () => this.review(this.history()[0], "end") }); // Round 23
      if (deck0 && this.markTried) this.markTried(deck0.id, surv ? "survival" : "rush");
      // Round 27 (B0, A6): each pair as [the higher card, the lower, right]; then where you stand today.
      if (alone && this.countGame) this.countGame(surv ? "survival" : "rush", scope, lvl, right, pairs.map((p) => (p[2] ? [p[0], p[1], true] : [p[1], p[0], false])), this.el.querySelector(".ru-panel"));
      this.say(inTime + (words ? ", " + words : ""));
    };
    this.stopX();
    this.xRun = token;
    this.xCtl = given === null && !o.room ? { level: lvl, placed: () => marks.length, again: (l) => { this.st.set("level", l); this.tot({ deck: deck0, level: l }); } } : null;
    show();
  };

  // ---- the move to Skala's own address -------------------------------------------------------

  /* His words, 11 Nov 2026: "triviw.vercel.app must keep working and send people to the new address ... (progress is saved
   * per address)". And later the same day: no one cares about the streak line yet; show "Triviw is now Skala" only to
   * people who played before, else nothing. So the old address asks nothing: it packs what this device saved after a #
   * (never sent to any server) and goes straight to the same link on the new address, which unpacks it, tidies the
   * address, and tells only someone who had played that the game has a new name. Off until the build knows the new
   * address (SKALA_HOME, written into config.js); the old addresses are in MOVE_FROM. */
  const MOVE_FROM = ["triviw.vercel.app"];
  const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
  // What a person would miss: streak, records, medals, notebook, settings, and the device's own random code (so the counts
  // see one device, not a new player). Not the long lists of tiles already seen.
  const carried = (k) => !/^(seen:|dailyMoves:|recent$)/.test(k);
  const played = (st) => { const s = st.get("stats", {}), k = st.get("streak", null); return (s.games || 0) > 0 || !!(k && (k.n || k.best)); };
  // An app installed from the old address belongs to that address: sent elsewhere, the phone shows the new one as a web
  // page in a browser bar (his note, 11 Nov 2026). So an installed app stays where it is, with its own progress.
  const asApp = () => { try { return !!((root.matchMedia && (root.matchMedia("(display-mode: standalone)").matches || root.matchMedia("(display-mode: minimal-ui)").matches)) || (root.navigator && root.navigator.standalone)); } catch (e) { return false; } };
  T.moveTarget = function () {
    const home = root.SKALA_HOME, from = root.SKALA_MOVE_FROM || MOVE_FROM;
    if (!home || !root.location || from.indexOf(location.hostname) < 0 || asApp()) return null;
    try { const to = new URL(home); return to.host === location.host ? null : to; } catch (e) { return null; }
  };
  App.prototype.moveOut = function () {
    const to = T.moveTarget();
    if (!to) return false;
    const data = {};
    this.st.keys("").forEach((k) => { if (carried(k)) data[k] = this.st.get(k, null); });
    const packed = Object.keys(data).length ? b64(JSON.stringify({ v: 1, d: data })) : "";
    location.replace(to.origin + "/" + location.search + (packed ? "#move=" + packed : ""));
    return true;
  };
  App.prototype.moveIn = function () {
    const m = /[#&]move=([A-Za-z0-9_-]+)/.exec(root.location ? location.hash : "");
    if (!m) return;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* the address stays as it was */ }
    let p;
    try { p = JSON.parse(unb64(m[1])); } catch (e) { return; }
    if (!p || p.v !== 1 || !p.d || typeof p.d !== "object") return;
    const fresh = !played(this.st), num = (v) => (typeof v === "number" ? v : 0);
    Object.keys(p.d).forEach((k) => {
      if (!carried(k)) return;
      const v = p.d[k], mine = this.st.get(k, null);
      if (fresh || mine === null) { this.st.set(k, v); return; }
      // Played here already: the better of the two, never less than either.
      if (/(^|:)best(:|$)|^best/.test(k) && typeof v === "number") this.st.set(k, Math.max(num(mine), v));
      else if (k === "streak" && v && (v.n || 0) > (mine.n || 0)) this.st.set(k, Object.assign({}, v, { best: Math.max(v.best || 0, mine.best || 0) }));
    });
    // Only someone who had played hears about the new name; a visitor who never played just carries on.
    const had = { get: (k, d) => (p.d[k] === undefined || p.d[k] === null ? d : p.d[k]) };
    this.moved = played(had) ? "played" : "visited";
  };

  // ---- the streak: days you played (his picks, 8 Nov 2026; finished 9 Nov) --------------------

  /* Any finished game keeps it (one a day is enough). A freeze arrives every 7 days, up to 2
   * waiting, and covers a missed day by itself. If a streak ends after a short miss, finishing
   * 3 games on the day you come back brings it back (Duolingo's "earn back": free, never sold).
   * Days are the player's own calendar days; a clock that runs backwards breaks nothing.
   * "Streak" is days and the fire; tiles right one after another are "in a row". */
  const MILESTONES = [7, 30, 50, 100, 200, 365, 500, 1000], FREEZE_EVERY = 7, FREEZE_MAX = 2, REPAIR_GAMES = 3;
  const pad2 = (n) => (n < 10 ? "0" : "") + n;
  const localDay = (d) => { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); };
  const dayNo = (x) => Math.round(Date.UTC(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10)) / 86400000);
  const dayOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
  const isMilestone = (n) => MILESTONES.indexOf(n) >= 0 || (n > 1000 && n % 365 === 0);
  const nextMilestone = (n) => MILESTONES.find((m) => m > n) || (Math.floor(n / 365) + 1) * 365;

  App.prototype.streak = function () {
    let s = this.st.get("streak", null), changed = false;
    if (!s || typeof s !== "object" || typeof s.n !== "number") {
      // The first time: the daily puzzle's days in a row carry over.
      s = { n: 0, last: null, best: 0, freezes: FREEZE_MAX, played: [], frozen: [], fz2: 1 }; // everyone starts with 2 (13 Nov 2026)
      const dd = this.st.get("dailyDays", null);
      if (dd) { // nothing to keep yet otherwise
        // A puzzle finished a moment ago is the game being counted now, not a day already kept: it earns its fire.
        const gap = dd.last ? dayNo(localDay()) - dayNo(dd.last) : 99, doneNow = gap === 0;
        const n = (dd.n || 0) - (doneNow ? 1 : 0), last = doneNow ? dayOf(dayNo(dd.last) - 1) : dd.last;
        if (dd.last && n > 0 && gap <= 1) { s.n = n; s.last = last; s.played = [last]; }
        s.best = Math.max(doneNow && (dd.best || 0) <= (dd.n || 0) ? 0 : dd.best || 0, n);
        changed = true;
      }
    }
    // His rule, 13 Nov 2026: "Every user starts with 2 streak freezes". Players from before it are topped up to 2, once.
    if (!s.fz2) { if ((s.freezes || 0) < FREEZE_MAX) s.freezes = FREEZE_MAX; s.fz2 = 1; changed = true; }
    const today = dayNo(localDay());
    // A chance to bring an ended streak back lasts until the end of the day it was offered.
    if (s.repair && s.repair.day !== localDay()) { delete s.repair; changed = true; }
    // Days missed since the last game: freezes cover them, or the streak ends.
    if (s.n > 0 && s.last && dayNo(s.last) < today - 1) {
      const missed = today - 1 - dayNo(s.last);
      if ((s.freezes || 0) >= missed) {
        for (let k = 1; k <= missed; k++) s.frozen = (s.frozen || []).concat([dayOf(dayNo(s.last) + k)]);
        s.freezes -= missed;
        s.last = dayOf(today - 1);
        s.notice = { kind: "frozen", days: missed, n: s.n, left: s.freezes };
      } else {
        if (s.n >= 2) s.notice = { kind: "lost", n: s.n, best: Math.max(s.best || 0, s.n) };
        // A short miss can be won back today; a long one can't.
        if (missed <= 2 && s.n >= 3) s.repair = { n: s.n, from: s.last, day: localDay(), games: 0 };
        s.n = 0;
      }
      s.frozen = (s.frozen || []).slice(-200);
      changed = true;
    }
    if (changed) this.st.set("streak", s);
    return s;
  };
  App.prototype.playedToday = function () { const s = this.streak(); return !!s.last && dayNo(s.last) >= dayNo(localDay()); };

  // A game finished: the day's first one keeps the streak, and gets its moment.
  App.prototype.gameDone = function () {
    const s = this.streak(), today = localDay();
    let m = null;
    if (s.repair && s.repair.day === today) {
      s.repair.games += 1;
      if (s.repair.games >= REPAIR_GAMES) {
        // Brought back: the missed days count as saved, and today counts too.
        const old = s.repair.n, gapFrom = dayNo(s.repair.from);
        for (let k = gapFrom + 1; k < dayNo(today); k++) s.frozen = (s.frozen || []).concat([dayOf(k)]);
        const from = s.n;
        s.n = old + 1; s.last = today; s.best = Math.max(s.best || 0, s.n);
        if ((s.played || []).indexOf(today) < 0) s.played = (s.played || []).concat([today]).slice(-400);
        delete s.repair;
        this.st.set("streak", s);
        m = { from: from, to: s.n, kind: "repaired", freeze: false, milestone: false, best: false };
      } else this.st.set("streak", s);
    }
    if (!m) {
      if (s.last && dayNo(s.last) >= dayNo(today)) {
        // Already counted today (or the clock went back): nothing to celebrate, unless a win-back is under way.
        this.syncStreak(s);
        if (s.repair && s.repair.games > 0) { clearTimeout(this.momentWait); this.momentWait = setTimeout(() => this.repairMoment(s.repair.games, s.repair.n), this.reduce ? 200 : 700); }
        return null;
      }
      const from = s.n, yesterday = dayOf(dayNo(today) - 1), prevBest = s.best || 0;
      const kind = from === 0 ? (prevBest > 0 ? "restart" : "first") : (s.frozen || []).indexOf(yesterday) >= 0 ? "thawed" : "extend";
      s.n += 1;
      s.last = today;
      s.best = Math.max(prevBest, s.n);
      s.played = (s.played || []).concat([today]).slice(-400);
      let freeze = false;
      if (s.n % FREEZE_EVERY === 0 && (s.freezes || 0) < FREEZE_MAX) { s.freezes = (s.freezes || 0) + 1; freeze = true; }
      this.st.set("streak", s);
      m = { from: from, to: s.n, kind: kind, freeze: freeze, milestone: isMilestone(s.n), best: s.n > prevBest && prevBest >= 3, repair: s.repair ? REPAIR_GAMES - s.repair.games : 0, oldN: s.repair ? s.repair.n : 0, prevBest: prevBest };
    }
    if (this.cloud && this.st.get("reminder", false)) this.cloud.rpc("reminder_played", { dev: this.dev(), day: today });
    this.note("streak", null, m.milestone ? "milestone" : m.kind === "repaired" ? "repaired" : null, m.to);
    this.syncStreak(s);
    if (this.nativeRemind) this.nativeRemind();
    clearTimeout(this.momentWait);
    this.momentWait = setTimeout(() => this.streakMoment(m), this.reduce ? 200 : 700);
    return m;
  };
  // The offline script reads this to word the evening reminder ("your 12-day streak").
  App.prototype.syncStreak = function (s) {
    try { if (root.caches) caches.open("triviw-meta").then((c) => c.put("/__streak", new Response(JSON.stringify({ n: s.n, last: s.last, best: s.best || 0, words: { streak: [tx("Your {n}-day streak is waiting", { n: "%n" }), tx("One game makes it {n}", { n: "%m" }), tx("A quick game keeps your {n}-day streak going", { n: "%n" })], start: [tx("Today's puzzle is waiting"), tx("One quick game today?"), tx("Eight tiles today, can you get them all?")] } }), { headers: { "Content-Type": "application/json" } }))).catch(() => {}); } catch (e) { /* no cache here */ }
  };

  // The number, digit by digit, like an odometer: changed digits roll up.
  function odometer(from, to) {
    const a = String(to), b = String(from).padStart(a.length, " ");
    return h("span", { class: "ru-odo", "aria-label": String(to) }, a.split("").map((d, i) => {
      const old = b[i];
      if (old === d) return h("span", { class: "dg" }, h("span", { class: "now", text: d }));
      return h("span", { class: "dg roll" }, h("span", { class: "was", text: old === " " ? "" : old }), h("span", { class: "now", text: d }));
    }));
  }
  /* The last seven days, today at the right (his note, 10 Nov 2026: the row "does not look good or polished"; the pattern
   * apps like Duolingo use): the day's letter above a round mark, a tick for a day played, a snowflake for a day a freeze
   * kept, an empty ring for a day missed, and days kept one after another sitting in one soft band. */
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v17M4.6 7.75l14.8 8.5M4.6 16.25l14.8-8.5M9.6 4.8 12 7.2l2.4-2.4M9.6 19.2 12 16.8l2.4 2.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* A streak freeze (his pick B, 14 Nov 2026, from the research: the freeze that explains itself is the streak's own fire
   * turned to ice): the frozen fire with how many you hold on it. Shown wherever freezes are counted. */
  const freezeBadge = (n, size, cls) => h("span", { class: "ru-fzbadge" + (cls ? " " + cls : ""), role: "img", "aria-label": plural(n, "streak freeze", "streak freezes") },
    T.Flame.icon("frozen", size, 1).el, h("em", { text: "\u00d7" + n }));
  const weekMark = (kind) => { const i = h("i", { "aria-hidden": "true" }); if (kind !== "none") i.innerHTML = kind === "frozen" ? FLAKE : TICK; return i; };
  App.prototype.weekRow = function (fresh) {
    const s = this.streak(), today = dayNo(localDay()), played = new Set(s.played || []), frozen = new Set(s.frozen || []);
    const kindOf = (back) => { const day = dayOf(today - back); return played.has(day) && !(fresh && back === 0) ? "played" : frozen.has(day) ? "frozen" : "none"; };
    return h("div", { class: "ru-week", role: "img", "aria-label": tx("The last seven days") }, [6, 5, 4, 3, 2, 1, 0].map((back) => {
      const kind = fresh && back === 0 ? "played" : kindOf(back);
      const prev = back < 6 ? (fresh && back + 1 === 0 ? "played" : kindOf(back + 1)) : "none", next = back > 0 ? (fresh && back - 1 === 0 ? "played" : kindOf(back - 1)) : "none";
      return h("span", { class: "d", "data-kind": kind, "data-today": String(back === 0), "data-fresh": String(!!fresh && back === 0),
        "data-joinl": String(kind !== "none" && prev !== "none"), "data-joinr": String(kind !== "none" && next !== "none") },
        h("small", { text: I.weekday(new Date(Date.UTC(1970, 0, 1 + today - back)).getUTCDay()) }), weekMark(kind));
    }));
  };

  // What the moment says under the number.
  function momentWords(m, n) {
    if (m.kind === "repaired") return tx("Your streak is back");
    if (m.kind === "first") return tx("7 days makes it a habit");
    if (m.kind === "restart") return m.repair ? tx("Finish {games} today to bring back your {n}-day streak", { games: plural(m.repair, "more game", "more games"), n: m.oldN }) : tx("New streak, your best is {days}", { days: plural(m.prevBest, "day", "days") });
    if (m.milestone) return n === 7 ? tx("A whole week") : n === 30 ? tx("A whole month") : n === 365 ? tx("A whole year") : n === 100 ? tx("100 days, very few get here") : tx("{days} in a row", { days: plural(n, "day", "days") });
    if (m.best) return tx("Your longest streak yet");
    if (m.kind === "thawed") return tx("Your freeze kept it going");
    return tx("Come back tomorrow to make it {n}", { n: n + 1 });
  }

  App.prototype.streakMoment = function (m) {
    return; // 13 Dec 2026: no streak screen after a game (his ruling)
    if (!m || this.el.querySelector(".ru-moment")) return;
    const big = m.milestone;
    const tier = T.Flame.tierOf(m.to), was = T.Flame.tierOf(Math.max(0, m.to - 1));
    // It starts as yesterday left it: asleep, frozen by a freeze, a grey ember, or (won back) lit.
    const start = m.kind === "restart" ? "broken" : m.kind === "thawed" ? "frozen" : m.kind === "repaired" ? "lit" : "dozing";
    const flame = T.Flame.create({ size: big ? 250 : 230, state: start, tier: was, still: this.reduce });
    const num = odometer(m.from, m.to);
    const close = () => {
      this.hush();
      layer.classList.add("out");
      setTimeout(() => { flame.destroy(); layer.remove(); }, this.reduce ? 0 : 240);
      const b = this.el.querySelector(".ru-panel .ru-btn-primary"); if (b && !this.pointer) b.focus({ preventScroll: true });
    };
    const share = big || m.kind === "repaired" ? h("button", { class: "ru-btn", type: "button", "data-act": "share-streak", text: tx("Share"), onclick: (e) => { e.stopPropagation(); this.shareStreak(m.to, e.currentTarget); } }) : null;
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: tx("Continue"), onclick: (e) => { e.stopPropagation(); close(); } });
    const headline = big ? tx("{n} day streak!", { n: m.to }) : m.best ? tx("Longest streak yet") : tnw(m.to, "day streak", "day streak");
    const layer = h("div", { class: "ru-moment" + (big ? " big" : "") + (m.kind === "repaired" ? " back" : "") + (m.kind === "thawed" ? " thawed" : ""), role: "dialog", "aria-modal": "true", "aria-label": tx("{n} day streak", { n: m.to }), onclick: () => close() },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl", onclick: (e) => { e.stopPropagation(); flame.tap(); } }, flame.el),
        h("div", { class: "n" }, num),
        h("p", { class: "w", text: headline }),
        h("p", { class: "sub", text: momentWords(m, m.to) }),
        this.weekRow(true),
        m.freeze ? h("p", { class: "fz" }, T.Flame.icon("frozen", 26, 1).el, tx("You earned a streak freeze")) : null,
        h("div", { class: "b" }, go, share)));
    this.el.append(layer);
    this.say(tx("{n} day streak", { n: m.to }) + ", " + momentWords(m, m.to) + (m.freeze ? ", " + tx("You earned a streak freeze") : ""));
    const roll = (at) => setTimeout(() => num.classList.add("go"), at), fill = (at) => setTimeout(() => { const w = layer.querySelector(".ru-week"); if (w) w.classList.add("go"); }, at);
    const beats = T.Flame.BEATS;
    if (this.reduce) { flame.set("lit", tier); num.classList.add("go"); fill(0); }
    else if (m.kind === "thawed") { flame.thaw(); this.later(() => this.sfx("shatter"), 1500); roll(beats.thaw[0]); fill(beats.thaw[1]); }
    else if (m.kind === "restart") { flame.relight(); this.later(() => this.sfx("whoosh"), 2300); roll(beats.relight[0]); fill(beats.relight[1]); }
    else if (big || m.kind === "repaired") { flame.milestone(tier); this.later(() => this.sfx("whoosh"), 700); this.later(() => this.sfx("roar"), 1850); roll(beats.milestone[0]); fill(beats.milestone[1]); }
    else { flame.set("lit", tier); flame.extend(); this.later(() => this.sfx("whoosh"), 500); roll(beats.extend[0]); fill(beats.extend[1]); }
    if (m.freeze && !this.reduce) this.later(() => { flame.kiss(); this.tone(1760, 180, 0.04, "sine"); this.tone(2640, 260, 0.03, "sine", null, 0.09); }, big ? 4200 : 2300);
    if (!this.pointer) go.focus({ preventScroll: true });
  };

  // Games 1 and 2 of the three that bring a streak back: the ember glows brighter each time.
  App.prototype.repairMoment = function (done, old) {
    if (this.el.querySelector(".ru-moment")) return;
    const flame = T.Flame.create({ size: 170, state: "broken", still: this.reduce });
    const left = REPAIR_GAMES - done;
    const close = () => { layer.classList.add("out"); setTimeout(() => { flame.destroy(); layer.remove(); }, this.reduce ? 0 : 240); };
    const layer = h("div", { class: "ru-moment lost", role: "dialog", "aria-modal": "true", "aria-label": tx("{a} of {b}", { a: done, b: REPAIR_GAMES }), onclick: () => close() },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl small", onclick: (e) => { e.stopPropagation(); flame.tap(); } }, flame.el),
        h("p", { class: "w", text: tx("{a} of {b}", { a: done, b: REPAIR_GAMES }) }),
        h("p", { class: "sub", text: tx("{games} back your {n}-day streak", { games: plural(left, "more game brings", "more games bring"), n: old }) }),
        h("div", { class: "ru-repair big", "aria-hidden": "true" }, Array.from({ length: REPAIR_GAMES }, (_, i) => h("i", { "data-on": String(i < done) }))),
        h("div", { class: "b" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: tx("Keep going"), onclick: (e) => { e.stopPropagation(); close(); } }))));
    this.el.append(layer);
    this.say(tx("{a} of {b}", { a: done, b: REPAIR_GAMES }) + ", " + tx("{games} back your {n}-day streak", { games: plural(left, "more game brings", "more games bring"), n: old }));
    setTimeout(() => flame.tap(), 300);
  };

  // A share card: the fire, the number, the name.
  App.prototype.shareStreak = async function (n, btn) {
    const text = tx("{n} day streak on {title}", { n: n, title: this.o.title });
    const link = this.shareLink();
    try {
      const inApp = root.TriviwNative && root.TriviwNative.on;
      if (inApp || (navigator.share && navigator.canShare)) {
        if (document.fonts && document.fonts.load) await document.fonts.load("800 120px Rubik");
        const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
        const x = c.getContext("2d");
        const g = x.createRadialGradient(540, 820, 60, 540, 900, 1250); g.addColorStop(0, "#7A2E1C"); g.addColorStop(0.5, "#3A1630"); g.addColorStop(1, "#170B24");
        x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
        const box = (l, t, w, hh, r, fill) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
        const u = 112 / 96, mx = 330, my = 150;
        T._.drawMark(box, mx, my, u, "#4B2FD0", "#FFFFFF"); // the Ordo mark, as everywhere
        x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.font = "800 96px Rubik, system-ui, sans-serif"; x.fillText(this.o.title, mx + 136, my + 92);
        await T.Flame.paint(x, 540, 1130, 760, "lit", T.Flame.tierOf(n));
        x.fillStyle = "#FFFFFF"; x.textAlign = "center";
        x.font = "800 260px Rubik, system-ui, sans-serif"; x.fillText(String(n), 540, 1420);
        x.font = "800 88px Rubik, system-ui, sans-serif"; x.fillText(tnw(n, "day streak", "day streak"), 540, 1540);
        x.fillStyle = "#FFD23F"; x.font = "800 60px Rubik, system-ui, sans-serif"; x.fillText(this.siteName(), 540, 1740);
        if (inApp) { await root.TriviwNative.share(text, link, c.toDataURL("image/png"), "streak.png"); this.note("share", null, "streak"); return; }
        const blob = await new Promise((res) => c.toBlob(res, "image/png"));
        const file = blob && new File([blob], "streak.png", { type: "image/png" });
        if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: text + (link ? "\n" + link : "") }); this.note("share", null, "streak"); return; }
      }
    } catch (e) { if (e && (e.name === "AbortError" || /cancel/i.test(e.message || ""))) return; }
    this.shareText(text, link, btn, "streak");
  };

  /* Your week, as a picture (his pick, 11 Nov 2026: "Your week"): the three numbers from History on the game's violet,
   * the mark and the address. Where a picture can't be shared, the words go instead. */
  App.prototype.shareWeek = async function (w, btn) {
    const pct = w.pct === null ? "–" : I.pct(w.pct);
    const text = tx("My week on {name}: {games}, {pct} placed right", { name: this.o.title, games: plural(w.games, "game", "games"), pct: pct });
    const link = this.shareLink();
    try {
      const inApp = root.TriviwNative && root.TriviwNative.on;
      if (inApp || (navigator.share && navigator.canShare)) {
        if (document.fonts && document.fonts.load) await document.fonts.load("800 120px Rubik");
        const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
        const x = c.getContext("2d");
        const bg = x.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, "#5B41E0"); bg.addColorStop(1, "#3B22B0");
        x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
        const box = (l, t, ww, hh, r, fill) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + ww, t, l + ww, t + hh, r); x.arcTo(l + ww, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + ww, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
        const u = 96 / 96;
        T._.drawMark(box, 90, 90, u, "#FFFFFF", "#4B2FD0");
        x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.font = "800 64px Rubik, system-ui, sans-serif"; x.fillText(this.o.title, 210, 160);
        x.font = "900 120px Rubik, system-ui, sans-serif"; x.fillText(tx("My week"), 90, 380);
        const fit = (t, size, max) => { let f = size; do { x.font = "900 " + f + "px Rubik, system-ui, sans-serif"; f -= 4; } while (x.measureText(t).width > max && f > 40); };
        [[String(w.games), tnw(w.games, "game played", "games played")], [pct, tx("placed right")], [w.top ? w.top.name : "–", tx("most played")]].forEach(([v, words], i) => {
          const top = 470 + i * 260;
          box(90, top, 900, 220, 44, "#FFFFFF");
          x.fillStyle = "#17122B"; x.textAlign = "left"; fit(v, 104, 820); x.fillText(v, 140, top + 122);
          x.fillStyle = "#5C5677"; x.font = "700 44px Rubik, system-ui, sans-serif"; x.fillText(words, 140, top + 182);
        });
        x.fillStyle = "#FFD23F"; x.textAlign = "center"; x.font = "800 52px Rubik, system-ui, sans-serif"; x.fillText(this.siteName(), 540, 1300);
        if (inApp) { await root.TriviwNative.share(text, link, c.toDataURL("image/png"), "week.png"); this.note("share", null, "week"); return; }
        const blob = await new Promise((res) => c.toBlob(res, "image/png"));
        const file = blob && new File([blob], "week.png", { type: "image/png" });
        if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: text + (link ? "\n" + link : "") }); this.note("share", null, "week"); return; }
      }
    } catch (e) { if (e && (e.name === "AbortError" || /cancel/i.test(e.message || ""))) return; }
    this.shareText(text, link, btn, "week");
  };

  // How the fire looks now: lit once today's game is done; dozing before; at risk in the
  // evening; frozen the day a freeze is used; a grey ember after a streak ends.
  App.prototype.flameState = function () {
    const s = this.streak();
    if (this.playedToday()) return "lit";
    if (s.notice && s.notice.kind === "frozen") return "frozen";
    if (s.n === 0) return s.best > 0 ? "broken" : "dozing";
    if ((s.frozen || []).indexOf(dayOf(dayNo(localDay()) - 1)) >= 0) return "frozen";
    return new Date().getHours() >= 18 ? "risk" : "dozing";
  };
  // One line on where the streak stands, for the streak page and the home.
  App.prototype.streakLine = function () {
    const s = this.streak(), st = this.flameState();
    if (s.repair) return tx("Finish {games} today to bring back your {n}-day streak", { games: plural(REPAIR_GAMES - s.repair.games, "more game", "more games"), n: s.repair.n });
    if (st === "lit") return tx("Done for today");
    if (s.n === 0) return ""; // a streak needs no explaining (13 Nov 2026)
    if (st === "frozen") return tx("A freeze saved your streak");
    if (st === "risk") {
      const left = 24 - new Date().getHours();
      return left <= 2 ? (left === 1 ? tx("Less than an hour left to keep your {n}-day streak", { n: s.n }) : tx("Less than 2 hours left to keep your {n}-day streak", { n: s.n })) : tx("Play today to keep your {n}-day streak", { n: s.n });
    }
    return tx("Play today to make it {n}", { n: s.n + 1 });
  };
  App.prototype.streakPill = function () {
    const s = this.streak(), state = this.flameState();
    return h("button", { class: "ru-chip ru-toppill ru-streakpill", type: "button", "data-act": "streak", "data-state": state,
      "aria-label": tx("{n}-day streak", { n: s.n }) + ", " + this.streakLine(), onclick: () => this.streakPage(this.el.dataset.state) },
      T.Flame.icon(state, 24, T.Flame.tierOf(s.n)).el, h("b", { text: String(s.n) }));
  };

  /* Round 28's look (his pick, "A's pages"): the dateline under each tab's header, a paper's folio between two rules:
   * today's date, and this week (Monday to Sunday) as seven squares: orange for a day played, pale blue for a day a freeze
   * kept, an outlined square for today until it's played, grey for the rest. */
  App.prototype.folio = function () {
    const s = this.streak(), now = new Date(), today = dayNo(localDay()), mon = today - ((now.getDay() + 6) % 7);
    const played = new Set(s.played || []), frozen = new Set(s.frozen || []);
    const days = [0, 1, 2, 3, 4, 5, 6].map((k) => { const d = dayOf(mon + k); return played.has(d) ? "on" : frozen.has(d) ? "fz" : mon + k === today ? "now" : ""; });
    return h("div", { class: "ru-folio" }, h("span", { class: "dt", text: I.date(now, { weekday: "short", day: "numeric", month: "long" }) }),
      h("span", { class: "wk", role: "img", "aria-label": tx("This week") + ": " + plural(days.filter((k) => k === "on").length, "day", "days") }, days.map((k) => h("i", { "data-k": k }))));
  };

  // On the home, only when the streak needs something today: one line that opens the streak page.
  App.prototype.streakStrip = function () {
    const s = this.streak(), st = this.flameState();
    if (!(s.repair || st === "risk" || (st === "frozen" && s.n > 0))) return null;
    return h("button", { class: "ru-sstrip", type: "button", "data-act": "streak-strip", "data-state": s.repair ? "repair" : st, onclick: () => this.streakPage("home") },
      T.Flame.icon(s.repair ? "broken" : st, 28).el, h("span", { class: "tx", text: this.streakLine() }), icon(PATH.next, 16, "currentColor", 2.6));
  };

  // A computer's home: the streak, with the live fire, in the column on the right.
  App.prototype.streakPanel = function () {
    const s = this.streak(), st = this.flameState();
    if (this.panelFlame) this.panelFlame.destroy();
    const flame = this.panelFlame = T.Flame.create({ size: 118, state: st, tier: T.Flame.tierOf(s.n), still: this.reduce });
    return h("button", { class: "ru-spanel", type: "button", "data-act": "streak-panel", "data-state": st, onclick: () => this.streakPage("home") },
      h("span", { class: "top" }, h("span", { class: "fl" }, flame.el), h("span", { class: "n" }, h("b", { text: String(s.n) }), h("span", { text: tnw(s.n, "day streak", "day streak") }))),
      this.streakLine() ? h("span", { class: "line", text: this.streakLine() }) : null,
      this.weekRow(false));
  };

  // Coming back after missed days: a freeze saved it, or it ended. Shown once.
  App.prototype.afterHome = function () {
    const s = this.streak(), n = s.notice;
    if (!n || this.el.querySelector(".ru-moment")) return;
    delete s.notice;
    this.st.set("streak", s);
    if (this.tourSoon && this.coachDue("tour1")) this.tourSoon();
    return; // 13 Dec 2026, his words: no streak screens that disrupt playing; the streak stays on its own page
    const frozen = n.kind === "frozen", repair = !frozen && s.repair;
    const flame = T.Flame.create({ size: 220, state: "lit", tier: T.Flame.tierOf(n.n), still: this.reduce });
    const close = (play) => {
      this.hush();
      layer.classList.add("out");
      setTimeout(() => { flame.destroy(); layer.remove(); if (play) this.playNow(); else if (this.el.dataset.state === "home") this.home(); }, this.reduce ? 0 : 240);
    };
    const sub = frozen
      ? (n.days === 1 ? tx("A freeze covered the day you missed") : tx("Freezes covered the {n} days you missed", { n: n.days }))
      : n.best > n.n ? tx("It was {days}, your best is {n}", { days: plural(n.n, "day", "days"), n: n.best }) : tx("It was {days}", { days: plural(n.n, "day", "days") });
    const layer = h("div", { class: "ru-moment " + (frozen ? "frozen" : "lost"), role: "dialog", "aria-modal": "true", "aria-label": frozen ? tx("Your streak is safe") : tx("Your streak ended"), onclick: () => close(false) },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl", onclick: (e) => { e.stopPropagation(); flame.tap(); } }, flame.el),
        // Round 27 (A7): when it can still come back, the headline is the way back, not the loss.
        h("p", { class: "w", text: frozen ? tx("Your {n}-day streak is safe", { n: n.n }) : repair ? tx("Bring your {n}-day streak back", { n: n.n }) : tx("Your streak ended") }),
        h("p", { class: "sub", text: sub }),
        repair ? h("p", { class: "sub", text: tx("Finish {n} games today to bring it back", { n: REPAIR_GAMES }) }) : null,
        frozen ? h("p", { class: "sub", text: n.left ? tx("{freezes} left", { freezes: plural(n.left, "freeze", "freezes") }) : tx("No freezes left") }) : null,
        frozen ? this.weekRow(false) : null,
        h("div", { class: "b" },
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: frozen ? tx("Continue") : repair ? tx("Bring it back") : tx("Play"), onclick: (e) => { e.stopPropagation(); close(!frozen); } }),
          frozen ? null : h("button", { class: "ru-btn", type: "button", "data-act": "moment-later", text: tx("Not now"), onclick: (e) => { e.stopPropagation(); close(false); } }))));
    this.el.append(layer);
    this.say(frozen ? tx("A freeze saved your streak") : (repair ? tx("Bring your {n}-day streak back", { n: n.n }) : tx("Your streak ended")) + ", " + sub);
    setTimeout(() => { if (frozen) { flame.freeze(); this.sfx("freeze"); } else { flame.breakDown(); this.sfx("fizzle"); } }, this.reduce ? 0 : 500);
  };
  // "Play" from a streak screen: today's puzzle if it's waiting, else a quick game.
  App.prototype.playNow = function () {
    const day = E.utcDay();
    if (this.o.daily && !this.st.get("daily:" + day, null)) { this.start(this.dailyDeck(day), true); return; }
    if (this.playMix) this.playMix(); else this.quickPlay();
  };

  // The streak page: the fire, the week, freezes, the next milestone, the month, reminders.
  App.prototype.streakPage = function (from) {
    this.streakFrom = from;
    const s = this.streak(), state = this.flameState(), back = from === "you" ? () => this.you() : () => this.home();
    if (this.streakFlame) { this.streakFlame.destroy(); this.streakFlame = null; }
    // His note, 11 Nov 2026: "Make the fire smaller on the streak page" (190 to 124).
    const flame = T.Flame.create({ size: 124, state: state, tier: T.Flame.tierOf(s.n), still: this.reduce });
    this.streakFlame = flame;
    const nextM = nextMilestone(s.n), prevM = MILESTONES.filter((x) => x <= s.n).pop() || 0;
    const toGo = nextM - s.n, pct = Math.round((100 * (s.n - prevM)) / Math.max(1, nextM - prevM));
    const fz = s.freezes || 0;
    const rules = h("section", { class: "ru-card ru-srules", id: "ru-srules", hidden: true },
      h("p", { text: tx("Every 7 days you earn a freeze for a day you miss") }),
      h("p", { text: tx("Lost it? Win 3 games the day you're back to get it back") }));
    const rulesBtn = h("button", { class: "ru-qbtn", type: "button", "data-act": "freeze-rules", "aria-label": tx("About freezes"), "aria-expanded": "false", "aria-controls": "ru-srules", text: "?",
      onclick: (e) => { rules.hidden = !rules.hidden; e.currentTarget.setAttribute("aria-expanded", String(!rules.hidden)); } });
    const stat = (big, small) => h("div", { class: "ru-sstat" }, h("b", { text: big }), h("span", { text: small }));
    const redraw = () => { const y = this.el.querySelector(".ru-streakpage"); if (y) this.streakPage(from); };
    this.page("streakpage", null, [
      pageHead(tx("Streak"), back),
      h("section", { class: "ru-card ru-streakhero", "data-state": state },
        h("div", { class: "fl", role: "button", tabindex: "0", "aria-label": tx("The fire"), onclick: () => flame.tap(), onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flame.tap(); } } }, flame.el),
        h("div", { class: "num" }, h("b", { text: String(s.n) }), h("span", { text: tnw(s.n, "day streak", "day streak") })),
        this.streakLine() ? h("p", { class: "line", text: this.streakLine() }) : null,
        state !== "lit" ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "streak-play", text: s.repair ? tx("Bring it back") : tx("Play now"), onclick: () => this.playNow() }) : null,
        s.n > 0 && state === "lit" ? h("button", { class: "ru-btn", type: "button", "data-act": "streak-share", text: tx("Share my streak"), onclick: (e) => this.shareStreak(s.n, e.currentTarget) }) : null,
        s.repair ? h("div", { class: "ru-repair", role: "img", "aria-label": tx("{a} of {b}", { a: s.repair.games, b: REPAIR_GAMES }) }, Array.from({ length: REPAIR_GAMES }, (_, i) => h("i", { "data-on": String(i < s.repair.games) }))) : null,
        this.weekRow(false)),
      // Freezes beside the longest streak, a ? with the two rules worth knowing (13 Nov 2026: "Every game user knows what a
      // streak is. No need to state the obvious ... you can add a small question mark ... beside the streak freeze area").
      h("div", { class: "ru-sstats" },
        stat(plural(Math.max(s.best || 0, s.n), "day", "days"), tx("Longest streak")),
        h("div", { class: "ru-sstat ru-sfreeze", "data-left": String(fz) }, h("div", { class: "row" }, freezeBadge(fz, 46), rulesBtn), h("span", { text: tx("Streak freezes") }))),
      rules,
      h("section", { class: "ru-card ru-streakinfo" },
        h("div", { class: "ru-mile" },
          h("div", { class: "hd" }, h("b", { text: tx("Next milestone: {days}", { days: plural(nextM, "day", "days") }) }), h("span", { text: tx("{n} to go", { n: toGo }) })),
          h("div", { class: "bar", role: "img", "aria-label": tx("{n}% of the way", { n: pct }) }, h("i", { style: "width:" + pct + "%" })))),
      h("section", { class: "ru-card ru-streakcal" }, this.calendar(this.calMonth || localDay().slice(0, 7))),
      this.reminderRow ? this.reminderRow(redraw) : null
    ]);
  };
  // You: one row that leads to the streak page.
  App.prototype.streakCard = function () {
    const s = this.streak(), state = this.flameState();
    return h("button", { class: "ru-card ru-streakrow", type: "button", "data-act": "to-streak", onclick: () => this.streakPage("you") },
      T.Flame.icon(state, 40).el,
      h("span", { class: "tx" }, h("b", { text: tx("{n}-day streak", { n: s.n }) }), this.streakLine() ? h("small", { text: this.streakLine() }) : null),
      // How many freezes are waiting (13 Nov 2026: "User should be able to see how many streak freeze they have").
      freezeBadge(s.freezes || 0, 22, "ru-fzchip"),
      icon(PATH.next, 18, "currentColor", 2.4));
  };
  App.prototype.calendar = function (ym) {
    const s = this.streak(), played = new Set(s.played || []), frozen = new Set(s.frozen || []), today = localDay();
    const y = +ym.slice(0, 4), mo = +ym.slice(5, 7), first = new Date(y, mo - 1, 1), days = new Date(y, mo, 0).getDate();
    const lead = (first.getDay() - I.weekStart() + 7) % 7;
    const shift = (k) => { const d = new Date(y, mo - 1 + k, 1); this.calMonth = d.getFullYear() + "-" + pad2(d.getMonth() + 1); const old = this.el.querySelector(".ru-cal2"); if (old) old.replaceWith(this.calendar(this.calMonth)); };
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(h("span", { class: "c pad" }));
    for (let d = 1; d <= days; d++) {
      const day = ym + "-" + pad2(d), kind = played.has(day) ? "played" : frozen.has(day) ? "frozen" : "none";
      cells.push(h("span", { class: "c", "data-kind": kind, "data-today": String(day === today), "aria-label": d + (kind === "played" ? ", " + tx("played") : kind === "frozen" ? ", " + tx("saved by a freeze") : "") }, String(d)));
    }
    const name = I.date(first, { month: "long", year: "numeric" });
    const atStart = ym <= ((s.played || [])[0] || today).slice(0, 7), atEnd = ym >= today.slice(0, 7);
    return h("div", { class: "ru-cal2" },
      h("div", { class: "hd" },
        h("button", { class: "ru-plain", type: "button", "aria-label": tx("Previous month"), disabled: atStart, onclick: () => shift(-1) }, icon(PATH.back, 18, "currentColor", 2.4)),
        h("b", { text: name }),
        h("button", { class: "ru-plain", type: "button", "aria-label": tx("Next month"), disabled: atEnd, onclick: () => shift(1) }, icon(PATH.next, 18, "currentColor", 2.4))),
      h("div", { class: "wk", "aria-hidden": "true" }, [0, 1, 2, 3, 4, 5, 6].map((x) => h("span", { text: I.weekday((x + I.weekStart()) % 7) }))),
      h("div", { class: "gr" }, cells));
  };

  // ---- the evening reminder (his pick, 8 Nov 2026) ----------------------------------------

  /* Around 8 pm, if you haven't played that day. The browser's own notifications through the
   * offline script; the server holds only where to send an empty push, the time zone, and the
   * days played. On an iPhone it works once the game is on the home screen. */
  const canPush = () => "serviceWorker" in navigator && "PushManager" in root && "Notification" in root && root.isSecureContext;
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed = () => (root.matchMedia && root.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  function keyBytes(k) { const t = atob(k.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((k.length + 3) % 4)); return Uint8Array.from(t, (ch) => ch.charCodeAt(0)); }
  const Native = root.TriviwNative;
  App.prototype.nativeRemind = function () {
    if (!Native || !Native.canRemind || !this.st.get("reminder", false)) return;
    const s = this.streak();
    Native.remindSet(this.playedToday(), s.n > 0 ? tx("Your {n}-day streak is waiting", { n: s.n }) : tx("Today's puzzle is waiting"));
  };
  App.prototype.reminderRow = function (redraw) {
    if (Native && Native.canRemind) {
      const on = !!this.st.get("reminder", false);
      return h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": "reminder",
        onclick: async (e) => { const b = e.currentTarget; b.disabled = true; if (on) { this.st.set("reminder", false); await Native.remindOff(); } else if (await Native.remindAsk()) { this.st.set("reminder", true); this.nativeRemind(); } else this.say(tx("Turn on notifications for Skala in your phone's settings")); b.disabled = false; redraw(); } },
        h("span", { class: "tx" }, h("b", { text: tx("Evening reminder") }), h("small", { text: tx("Around 8 pm, if you haven't played that day") })), h("span", { class: "knob", "aria-hidden": "true" }));
    }
    if (!this.cloud || !this.cloud.vapid) return null;
    if (!canPush()) {
      if (!isIOS() || installed()) return null;
      return h("div", { class: "ru-row", "data-act": "reminder-info" }, h("span", { class: "tx" }, h("b", { text: tx("Evening reminder") }), h("small", { text: tx("Add Skala to your home screen first") })));
    }
    const on = !!this.st.get("reminder", false) && Notification.permission === "granted";
    return h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": "reminder",
      onclick: async (e) => { const b = e.currentTarget; b.disabled = true; if (on) await this.reminderOff(); else await this.reminderOn(); b.disabled = false; redraw(); } },
      h("span", { class: "tx" }, h("b", { text: tx("Evening reminder") }), h("small", { text: tx("Around 8 pm, if you haven't played that day") })), h("span", { class: "knob", "aria-hidden": "true" }));
  };
  App.prototype.reminderSave = async function (ask) {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub && !ask) return false;
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(this.cloud.vapid) });
    const j = sub.toJSON();
    const r = await this.cloud.rpc("save_reminder", { dev: this.dev(), endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, tz_min: new Date().getTimezoneOffset(), hour: 20 });
    if (r.ok && this.playedToday()) this.cloud.rpc("reminder_played", { dev: this.dev(), day: localDay() });
    return r.ok;
  };
  App.prototype.reminderOn = async function () {
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { this.say(tx("Turn on notifications for Skala in your phone's settings")); return false; }
      const ok = await this.reminderSave(true);
      if (ok) { this.st.set("reminder", true); this.say(tx("Evening reminder on")); }
      return ok;
    } catch (e) { return false; }
  };
  App.prototype.reminderOff = async function () {
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* already gone */ }
    if (this.cloud) this.cloud.rpc("stop_reminder", { dev: this.dev() });
    this.st.set("reminder", false);
    this.say(tx("Evening reminder off"));
  };

  // ---- Friends ----------------------------------------------------------------------------

  /* The Friends page (Round 21, his pick A of four drawn layouts, 14 Nov 2026: "the games table ... but the design is still
   * not looking good at all ... this page needs some major update"). The friend games are boxes on a table, each with its
   * own colour, its own drawing on the lid, and a sticker that only ever says something live: a friend waiting in a room,
   * how many answered your quiz, when the next calls close. The research behind it: what makes a friends page feel like a
   * game is live information on it, not decoration, and most players start with no friends in the game, so the boxes
   * carry the page on their own; the people you play with sit underneath (src/friends.js, friendsRow). */
  // The lids' drawings, in the sticker style of the fire (a white rim, the thick shadow under it), 120 square.
  const LID = {
    together: '<g transform="translate(0 7)" fill="#9A7000"><rect x="27" y="14" width="66" height="66" rx="17" transform="rotate(-6 60 47)"/><circle cx="22" cy="88" r="15"/><circle cx="99" cy="89" r="14"/></g>'
      + '<g transform="rotate(-6 60 47)"><rect x="27" y="14" width="66" height="66" rx="17" fill="#4B2FD0" stroke="#FFFFFF" stroke-width="7"/>'
      + '<rect x="46" y="27" width="28" height="12" rx="5" fill="#FFFFFF"/><rect x="39" y="43" width="42" height="12" rx="5" fill="#FFFFFF"/><rect x="33" y="59" width="54" height="12" rx="5" fill="#FFD23F"/></g>'
      + '<g stroke="#FFFFFF" stroke-width="6"><circle cx="22" cy="88" r="15" fill="#FF7A6B"/><circle cx="99" cy="89" r="14" fill="#1FCB7A"/></g>'
      + '<g fill="#FFFFFF"><circle cx="22" cy="84" r="5"/><path d="M13.5 97a8.5 8.5 0 0 1 17 0z"/><circle cx="99" cy="85" r="4.6"/><path d="M91 97.5a8 8 0 0 1 16 0z"/></g>',
    // Round 23 (his words: "Two hearts, no smiling or faces on any hearts"): a yellow heart and a white one, overlapping.
    knowme: '<g fill="#8E0F4B"><path transform="translate(2 19) scale(3.4)" d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/><path transform="translate(40 37) scale(3)" d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></g>'
      + '<path transform="translate(2 13) scale(3.4)" d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#FFD23F" stroke="#FFFFFF" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path transform="translate(40 31) scale(3)" d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>'
      + '<path transform="translate(40 31) scale(3)" d="M7.6 9.2c.3-1.3 1.3-2.1 2.5-2.2" fill="none" stroke="#F4B7D2" stroke-width="1.1" stroke-linecap="round"/>'
      + '<path transform="translate(2 13) scale(3.4)" d="M7.4 9.4c.3-1.3 1.3-2.1 2.5-2.2" fill="none" stroke="#FFF3C4" stroke-width="1" stroke-linecap="round"/>',
    callit: '<g transform="translate(0 7)" fill="#07502D"><circle cx="60" cy="50" r="36"/><path d="M30 92h60l-7 16H37z"/></g>'
      + '<path d="M30 92h60l-7 16H37z" fill="#FFD23F" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/><path d="M40 86h40v8H40z" fill="#C79400"/>'
      + '<circle cx="60" cy="50" r="36" fill="#C9ECFF" stroke="#FFFFFF" stroke-width="7"/><circle cx="60" cy="50" r="28" fill="#9ED8FA"/>'
      + '<rect x="41" y="52" width="11" height="16" rx="3" fill="#4B2FD0"/><rect x="54.5" y="40" width="11" height="28" rx="3" fill="#FFD23F"/><rect x="68" y="47" width="11" height="21" rx="3" fill="#4B2FD0"/>'
      + '<path d="M39 34c4-7 11-11 19-12" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>'
  };
  T._.LID = LID; // History's rows for Know me and Call it wear their box's drawing (Round 22)
  App.prototype.friends = function () {
    const box = (key, cls, name, line, fn, wide) => {
      const art = h("span", { class: "gart", "aria-hidden": "true" });
      art.innerHTML = '<svg viewBox="0 0 120 120" width="100%" height="100%">' + LID[key] + "</svg>";
      return h("div", { class: "ru-gbox-w" + (wide ? " wide" : ""), "data-box": key },
        h("button", { class: "ru-gbox " + cls, type: "button", "data-act": key === "together" ? "together" : key === "knowme" ? "quiz" : "call", onclick: fn },
          art, h("span", { class: "gname" }, h("b", { text: name }), line ? h("small", { text: line }) : null)),
        h("span", { class: "ru-gstk", hidden: true }));
    };
    /* Round 28 (his note: "first 3 jumbled buttons. Then a friend section ... then a games section. Simply no harmony"):
     * what needs you first (your turn: calls to make or settle, rooms waiting, games in progress), then the three ways to
     * start a game as three equal tiles, then your friends as a list. Finished friend games live in History. */
    const turn = [this.partyMine ? this.partyMine() : null, this.myRooms ? this.myRooms() : null].filter(Boolean);
    this.page("friends", "friends", [
      h("header", { class: "ru-top ru-ftop" }, h("h1", { class: "ru-page-title", text: tx("Friends") }),
        h("button", { class: "ru-round", type: "button", "data-act": "add-friend", "aria-label": tx("Play with friends"), onclick: () => this.together() }, icon("M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M19 8v6M16 11h6", 20, "currentColor", 2))),
      this.folio(),
      // Round 29 (his D5): what friends sent you first (a score to beat), then your turn, then your friends, then the games
      // to play with them.
      this.waitingSection ? this.waitingSection() : null,
      turn.length ? h("h2", { class: "ru-label ru-fturnh", text: tx("Your turn") }) : null,
      turn.length ? h("section", { class: "ru-fturn", "aria-label": tx("Your turn") }, turn) : null,
      this.friendsRow ? this.friendsRow() : null,
      h("h2", { class: "ru-label ru-fstart", text: tx("More with friends") }),
      h("section", { class: "ru-ftable", "aria-label": tx("More with friends") },
        box("together", "g-together", tx("Play together"), "", () => this.together(), false),
        this.cloud ? box("knowme", "g-knowme", tx("Know me"), "", () => this.quizMake()) : null,
        this.cloud ? box("callit", "g-callit", tx("Call it"), "", () => (this.callHome ? this.callHome() : this.callMake())) : null)
    ]);
    if (this.loadChallenges) this.loadChallenges(true);
    if (this.boxStickers) this.boxStickers();
    // A long name gets a little smaller rather than broken.
    const fit = () => T.fitAlike(this.el.querySelectorAll(".ru-ftable .ru-gbox .gname b"), 12.5); // 17 px, down to 12.5 on a small phone, all three alike
    fit(); requestAnimationFrame(fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(fit));
  };
  const back = (app) => () => app.friends();
  App.prototype.myName = function () { return this.st.get("fname", ""); };
  App.prototype.nameBox = function (placeholder, label_) {
    const el = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: placeholder || tx("Your first name"), "aria-label": label_ || tx("Your first name"), autocomplete: "given-name", autocapitalize: "words" });
    el.value = this.myName();
    return el;
  };

  /* Tap the items in order: the first tap is number 1, the last fills itself in; tap a
   * numbered one to take it back. done(order) gets the items' numbers, number 1 first
   * (null while not all are numbered). `shown` is the order they appear in. */
  function ranker(items, done, shown, autoLast, pic) { // pic(i): a picture for item i (Call it's photos, Round 21)
    const order = [], at = shown || items.map((_, i) => i);
    const box = h("div", { class: "ru-items" });
    const draw = () => box.replaceChildren.apply(box, at.map((i) => {
      const k = order.indexOf(i);
      return h("button", { class: "ru-item", type: "button", "data-rank": k >= 0 ? String(k + 1) : null, "aria-pressed": String(k >= 0), "data-item": String(i),
        onclick: () => {
          if (k >= 0) order.splice(k, 1); else order.push(i);
          if (autoLast && k < 0 && order.length === items.length - 1) order.push(at.find((x) => order.indexOf(x) < 0));
          draw(); done(order.length === items.length ? order.slice() : null);
          const again = box.querySelector('[data-item="' + i + '"]'); if (again) again.focus({ preventScroll: true });
        } },
        h("span", { class: "no", text: k >= 0 ? String(k + 1) : "" }), pic ? pic(i) : null, h("span", { class: "nm", text: items[i] }));
    }));
    draw();
    return box;
  }

  // ---- Know me: friends guess your order (everything travels in the link) ---------------

  const LISTS = [
    { id: "food", get name() { return tx("Foods"); }, get what() { return tx("favourite foods"); }, get items() { return [tx("Pizza"), tx("Biryani"), tx("Sushi"), tx("Ice cream"), tx("Tacos")]; } },
    { id: "trip", get name() { return tx("Holidays"); }, get what() { return tx("favourite kinds of holiday"); }, get items() { return [tx("Beach"), tx("Mountains"), tx("City break"), tx("Road trip"), tx("Staying home")]; } },
    { id: "weekend", get name() { return tx("Weekends"); }, get what() { return tx("favourite ways to spend a weekend"); }, get items() { return [tx("Sleeping in"), tx("A party"), tx("Sport"), tx("Films and series"), tx("Seeing family")]; } },
    { id: "power", get name() { return tx("Superpowers"); }, get what() { return tx("favourite superpowers"); }, get items() { return [tx("Flying"), tx("Being invisible"), tx("Reading minds"), tx("Teleporting"), tx("Time travel")]; } },
    { id: "pet", get name() { return tx("Pets"); }, get what() { return tx("favourite pets"); }, get items() { return [tx("Dog"), tx("Cat"), tx("Fish"), tx("Rabbit"), tx("Parrot")]; } },
    { id: "drink", get name() { return tx("Drinks"); }, get what() { return tx("favourite drinks"); }, get items() { return [tx("Coffee"), tx("Tea"), tx("Juice"), tx("Fizzy drinks"), tx("Water")]; } }
  ];
  const findList = (id) => LISTS.find((l) => l.id === id);
  Object.assign(T._, { ranker: ranker, LISTS: LISTS, findList: findList, squares: squares, tickRow: tickRow }); // for src/party.js

  /* Know me (round 3: a visible next step): tap them in your order (the last one fills itself in),
   * your name after the list, then Next, lit once all are ranked, so you can look your order over. */
  App.prototype.knowMe = function (listId) {
    const list = findList(listId) || LISTS[0];
    const name = this.nameBox(tx("Your first name (optional)"), tx("Your first name"));
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const hint = h("p", { class: "ru-small ru-kmhint", role: "status" });
    const next = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "knowme-next", text: tx("Done"), disabled: true, onclick: () => {
      if (!picked) { err.textContent = tx("Pick all {n} first", { n: list.items.length }); return; }
      const n = name.value.trim().slice(0, 20);
      this.st.set("fname", n || this.myName());
      this.knowMeReady(list, picked, n);
    } });
    this.page("knowme", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("h2", { class: "ru-x-h", text: tx("How well do your friends know you?") }),
      h("p", { class: "ru-sub", text: tx("Pick them in your order, favourite first") }),
      h("div", { class: "ru-filters ru-lists", role: "group", "aria-label": tx("Lists") }, LISTS.map((l) => h("button", { type: "button", "aria-pressed": String(l.id === list.id), text: l.name, "data-list": l.id, onclick: () => this.knowMe(l.id) }))),
      ranker(list.items, (order) => { picked = order; next.disabled = !order; err.textContent = ""; hint.textContent = order ? tx("Pick one again to change it") : ""; }, null, true),
      hint,
      name,
      err,
      next
    ]);
  };
  App.prototype.knowMeReady = function (list, order, name) {
    this.note("play", "knowme", list.id);
    const link = this.linkWith(Object.assign({ k: list.id, o: order.join("") }, name ? { n: name } : {}));
    const text = tx("How well do you know me? Rank my {what}", { what: list.what });
    this.page("knowme-ready", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("h2", { class: "ru-x-h", text: tx("Your {what}", { what: list.what }) }),
      h("div", { class: "ru-items" }, order.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: list.items[i] })))),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: tx("Send to friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "knowme") }),
        h("button", { class: "ru-btn", type: "button", "data-act": "change", text: tx("Change it"), onclick: () => this.knowMe(list.id) }))
    ]);
  };
  App.prototype.knowMeGuess = function (list, truth, name) {
    let picked = null;
    const allOf = () => tx("Pick all {n} in their order", { n: list.items.length });
    const hint = h("p", { class: "ru-small ru-kmhint", role: "status", text: allOf() });
    const done = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: tx("Done: see my score"), disabled: true,
      onclick: () => { if (picked) this.knowMeReveal(list, truth, picked, name); } });
    this.page("knowme-guess", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("div", { class: "ru-x-banner", text: name ? tx("How well do you know {name}?", { name: name }) : tx("How well do you know your friend?") }),
      h("h2", { class: "ru-x-h", text: name ? tx("Rank {name}'s {what}", { name: name, what: list.what }) : tx("Rank their {what}", { what: list.what }) }),
      ranker(list.items, (order) => { picked = order; done.disabled = !order; hint.textContent = order ? tx("Pick one again to change it") : allOf(); }, null, true),
      hint,
      done
    ]);
  };
  App.prototype.knowMeReveal = function (list, truth, order, name) {
    const right = order.filter((x, k) => x === truth[k]).length;
    this.note("end", "knowme", list.id, right);
    this.gameDone("knowme");
    const text = name ? tx("I got {a} of {b} on {name}'s {what}", { a: right, b: truth.length, name: name, what: list.what }) : tx("I got {a} of {b} on your {what}", { a: right, b: truth.length, what: list.what });
    this.page("knowme-reveal", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: right, b: truth.length }) }),
        h("p", { class: "ru-sub", text: right >= 4 ? (name ? tx("You know {name} well", { name: name }) : tx("You know your friend well")) : right >= 2 ? tx("Not bad") : name ? tx("Time to get to know {name} better", { name: name }) : tx("Time to get to know your friend better") })),
      squares(order.map((x, k) => x === truth[k])),
      h("p", { class: "ru-small", text: name ? tx("{name}'s order:", { name: name }) : tx("Their order:") }),
      h("div", { class: "ru-items" }, truth.map((i, k) => h("div", { class: "ru-item " + (order[k] === i ? "ok" : "miss") }, h("span", { class: "no", text: String(k + 1) }),
        h("span", { class: "nm" }, list.items[i], order[k] === i ? null : h("small", { text: tx("You said {x}", { x: list.items[order[k]] }) }))))),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "make", text: tx("Make your own"), onclick: () => this.knowMe(list.id) }),
        h("button", { class: "ru-btn", type: "button", "data-act": "send-back", text: tx("Send your score back"), onclick: (e) => this.shareText(text, "", e.currentTarget, "knowme-score") }))
    ]);
  };

  // ---- Settle it: a debate the group ranks together -----------------------------------------

  const MIN = 3, MAX = 6;
  const READY = [
    { id: "friends", get q() { return tx("Best Friends character"); }, items: ["Rachel", "Monica", "Phoebe", "Joey", "Chandler", "Ross"] },
    { id: "season", get q() { return tx("Best season"); }, get items() { return [tx("Summer"), tx("Winter"), tx("Spring"), tx("Autumn")]; } },
    { id: "travel", get q() { return tx("Best way to travel"); }, get items() { return [tx("Train"), tx("Flight"), tx("Road trip"), tx("Bus"), tx("Bike")]; } },
    { id: "pizza", get q() { return tx("Best pizza topping"); }, get items() { return [tx("Extra cheese"), tx("Mushroom"), tx("Pepperoni"), tx("Olives"), tx("Pineapple")]; } },
    { id: "chore", get q() { return tx("Worst chore"); }, get items() { return [tx("Washing dishes"), tx("Laundry"), tx("Ironing"), tx("Cleaning the bathroom"), tx("Making the bed")]; } },
    { id: "icecream", get q() { return tx("Best ice cream flavour"); }, get items() { return [tx("Chocolate"), tx("Vanilla"), tx("Strawberry"), tx("Pistachio"), tx("Mint")]; } },
    { id: "day", get q() { return tx("Best day of the week"); }, get items() { return [tx("Friday"), tx("Saturday"), tx("Sunday"), tx("Monday")]; } },
    { id: "film", get q() { return tx("Best kind of film"); }, get items() { return [tx("Comedy"), tx("Action"), tx("Horror"), tx("Romance"), tx("Thriller")]; } },
    { id: "breakfast", get q() { return tx("Best breakfast"); }, get items() { return [tx("Eggs"), tx("Pancakes"), tx("Cereal"), tx("Toast"), tx("Fruit")]; } }
  ];
  // Funnier, more specific lists (Round 19, from the research: Knowsy's topics start arguments, "favourite foods" doesn't).
  READY.push(
    { id: "excuse", get q() { return tx("Worst excuse for being late"); }, get items() { return [tx("My alarm didn't go off"), tx("Traffic was terrible"), tx("I forgot"), tx("I was on my way"), tx("My phone died")]; } },
    { id: "habit", get q() { return tx("Most annoying habit"); }, get items() { return [tx("Chewing loudly"), tx("Always being late"), tx("Phone at the table"), tx("Dishes left in the sink"), tx("Replying with just k")]; } },
    { id: "latenight", get q() { return tx("Best snack at 2 am"); }, get items() { return [tx("Instant noodles"), tx("Leftover pizza"), tx("Cereal"), tx("Chocolate"), tx("Toast")]; } },
    { id: "fire", get q() { return tx("First thing to save in a fire"); }, get items() { return [tx("My phone"), tx("Old photos"), tx("My passport"), tx("My laptop"), tx("The pet")]; } },
    { id: "wakeup", get q() { return tx("Worst way to wake up"); }, get items() { return [tx("An alarm clock"), tx("Cold water"), tx("A barking dog"), tx("A phone call"), tx("Building work next door")]; } },
    { id: "badtrip", get q() { return tx("Worst thing on a holiday"); }, get items() { return [tx("Rain every day"), tx("Lost luggage"), tx("Food poisoning"), tx("A missed flight"), tx("Sunburn")]; } }
  );
  const readyLists = () => READY.filter((r) => !r.india || I.lang === "en");
  const ideas = () => [tx("Where shall we eat tonight?"), tx("Which film tonight?"), tx("Where should we go on the trip?"), tx("Best pizza place in town")];
  const offline = () => tx("Couldn't connect, try again");

  /* The sums. Each order lists item numbers, top first. The group's order is by average
   * place (more first places breaks a tie, then the list's own order). How alike two
   * orders are: 100% the same order, 0% as far apart as two orders can be. */
  function tally(items, ranks) {
    const n = items.length, idx = items.map((_, i) => i);
    const pos = ranks.map((r) => { const p = []; r.order.forEach((it, k) => { p[it] = k; }); return p; });
    const avg = idx.map((i) => pos.reduce((s_, p) => s_ + p[i], 0) / pos.length);
    const firsts = idx.map((i) => pos.filter((p) => p[i] === 0).length);
    const group = idx.slice().sort((a, b) => avg[a] - avg[b] || firsts[b] - firsts[a] || a - b);
    const gpos = []; group.forEach((it, k) => { gpos[it] = k; });
    const most = Math.floor((n * n) / 2);
    const alike = (p, q) => Math.round(100 * (1 - idx.reduce((s_, i) => s_ + Math.abs(p[i] - q[i]), 0) / most));
    const out = { group: group, gpos: gpos, pos: pos, alike: alike, odd: null, twin: null, split: null, all: null };
    const people = ranks.length;
    // The odd one out: furthest from the group's order, and alone down there.
    if (people >= 3) {
      const scores = pos.map((p) => alike(p, gpos)), low = Math.min.apply(null, scores);
      if (low < 100 && scores.filter((x) => x === low).length === 1) {
        const r = scores.indexOf(low), p = pos[r];
        const far = group.slice().sort((a, b) => Math.abs(p[b] - gpos[b]) - Math.abs(p[a] - gpos[a]) || gpos[a] - gpos[b])[0];
        out.odd = { who: r, item: far, put: p[far], group: gpos[far] };
      }
    }
    // Your twin: whoever ranked most like you.
    const me = ranks.findIndex((r) => r.me);
    if (me >= 0 && people >= 2) {
      let best = -1, score = -1;
      pos.forEach((p, r) => { if (r !== me && alike(pos[me], p) > score) { score = alike(pos[me], p); best = r; } });
      out.twin = { who: best, score: score, of: people };
    }
    // Everyone (or everyone but the odd one out) put the same one top; or what split the
    // group most. Both leave the odd one out aside: one person against the rest is the
    // odd one out's story, not a split.
    const rest = out.odd ? pos.filter((_, r) => r !== out.odd.who) : pos;
    if (rest.length >= 2) {
      const top = idx.find((i) => rest.every((p) => p[i] === 0));
      if (top !== undefined) out.all = { item: top, but: out.odd && pos[out.odd.who][top] !== 0 ? out.odd.who : null };
      const spread = (i) => Math.max.apply(null, rest.map((p) => p[i])) - Math.min.apply(null, rest.map((p) => p[i]));
      const sp = group.slice().sort((a, b) => spread(b) - spread(a) || gpos[a] - gpos[b])[0];
      if (spread(sp) >= 2) out.split = { item: sp, hi: Math.min.apply(null, rest.map((p) => p[sp])), lo: Math.max.apply(null, rest.map((p) => p[sp])) };
    }
    return out;
  }
  // "Everyone put Swades first", or "Everyone but Rahul put Swades first".
  const agree = (d, t, me) => {
    const item = d.items[t.all.item];
    if (t.all.but === null) return tx("Everyone put {item} first", { item: item });
    const who = d.ranks[t.all.but];
    return who.me && !me ? tx("Everyone but you put {item} first", { item: item }) : tx("Everyone but {name} put {item} first", { name: who.me ? me : who.name, item: item });
  };

  /* With no server (the site before Supabase is set up), debates live on this phone, made and
   * answered exactly as supabase/migrations does it (the same checks, names rule, 30 days, and the
   * same view of a debate). Sending it to the group needs the
   * server, so that button only shows when there is one. */
  function localDebates(app) {
    const L = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i: easy to read out
    const clean = (v, most) => String(v === null || v === undefined ? "" : v).trim().slice(0, most);
    const isOrder = (o, n) => Array.isArray(o) && o.length === n && o.every((x) => Number.isInteger(x) && x >= 0 && x < n) && new Set(o).size === n;
    const load = () => {
      const o = app.st.get("localDebates", {}), now = Date.now();
      let gone = false;
      for (const k in o) if (!o[k] || now - o[k].at > 30 * 86400000) { delete o[k]; gone = true; }
      if (gone) app.st.set("localDebates", o);
      return o;
    };
    const view = (d, dev) => {
      const ranked = !!dev && d.ranks.some((r) => r.dev === dev);
      const v = { code: d.code, q: d.q, items: d.items.slice(), n: d.maker, mine: !!dev && d.maker_dev === dev, count: d.ranks.length, names: d.ranks.map((r) => r.name), ranked: ranked };
      if (ranked) v.ranks = d.ranks.map((r) => ({ name: r.name, order: r.ord.slice(), table: r.at_table, me: r.dev === dev && !r.at_table }));
      return v;
    };
    return {
      create_debate(a) {
        const items = (Array.isArray(a.items) ? a.items : []).map((x) => clean(x, 30)), q = clean(a.q, 80), name = clean(a.name, 20), dev = clean(a.dev, 20);
        if (!q || !dev || !name || items.length < 3 || items.length > 6 || items.some((x) => !x) || new Set(items.map((x) => x.toLowerCase())).size !== items.length || !isOrder(a.ord, items.length)) return { error: "bad" };
        const o = load();
        let code;
        do { code = Array.from({ length: 5 }, () => L[Math.floor(Math.random() * L.length)]).join(""); } while (o[code]);
        o[code] = { code: code, q: q, items: items, maker: name, maker_dev: dev, own: !!a.own, at: Date.now(), ranks: [{ dev: dev, name: name, ord: a.ord.slice(), at_table: false }] };
        app.st.set("localDebates", o);
        return view(o[code], dev);
      },
      get_debate(a) { const d = load()[clean(a.code, 10)]; return d ? view(d, clean(a.dev, 20)) : { error: "gone" }; },
      rank_debate(a) {
        const o = load(), d = o[clean(a.code, 10)], dev = clean(a.dev, 20), name = clean(a.name, 20), table = !!a.at_table;
        if (!d) return { error: "gone" };
        if (!dev || !name || !isOrder(a.ord, d.items.length)) return { error: "bad" };
        // Someone else already goes by this name; the same phone (or the same name at its table) is the same person.
        if (d.ranks.some((r) => r.name.toLowerCase() === name.toLowerCase() && !(r.dev === dev && r.at_table === table))) return { error: "taken" };
        const old = d.ranks.find((r) => r.dev === dev && (table ? r.at_table && r.name.toLowerCase() === name.toLowerCase() : !r.at_table));
        if (old) { old.name = name; old.ord = a.ord.slice(); } else d.ranks.push({ dev: dev, name: name, ord: a.ord.slice(), at_table: table });
        if (!table && d.maker_dev === dev) d.maker = name;
        app.st.set("localDebates", o);
        return view(d, dev);
      }
    };
  }
  // The server keeps debates. {error} when it says no ("taken", "gone", "bad"), "offline" when it can't be reached.
  App.prototype.debateCall = async function (fn, args) {
    if (!this.cloud) { const here = localDebates(this); return here[fn] ? here[fn](args) : { error: "offline" }; }
    const r = await this.cloud.rpc(fn, args);
    return r.ok ? r.data : { error: r.error || "offline" };
  };
  const getDebate = (app, code) => app.debateCall("get_debate", { code: code, dev: app.dev() });
  App.prototype.debateLink = function (code) { return this.linkWith({ debate: code }); };

  App.prototype.myDebates = function () {
    const mine = this.st.get("debates", []);
    if (!mine.length) return null;
    const box = h("section", { class: "ru-mine", "aria-label": tx("Your debates") }, label(tx("Your debates")));
    const rows = h("div", { class: "ru-card ru-rows" });
    box.append(rows);
    mine.slice(-4).reverse().forEach(async (code) => {
      const row = h("button", { class: "ru-row", type: "button", "data-debate": code, onclick: () => this.openDebate(code) },
        h("span", { class: "tx" }, h("b", { text: "…" }), h("small", { text: "" })), icon(PATH.next, 18, "currentColor", 2.4));
      rows.append(row);
      const d = await getDebate(this, code);
      if (!d || d.error) { row.remove(); if (!rows.childElementCount) box.remove(); return; }
      row.querySelector("b").textContent = d.q;
      row.querySelector("small").textContent = tx("{people} ranked", { people: plural(d.count, "person", "people") });
    });
    return box;
  };

  App.prototype.settle = function (note) {
    const pick = (d, k) => h("button", { class: "ru-deb", type: "button", "data-c": String(k % 6), "data-q": d.q, text: d.q,
      onclick: () => this.settleRankFirst({ q: d.q, items: d.items.slice(), own: false }) });
    this.page("settle", "friends", [
      pageHead(tx("Settle it"), back(this)),
      note ? h("div", { class: "ru-x-banner", text: note }) : null,
      // One heading (round 3): the Friends card has just said what this is.
      h("button", { class: "ru-btn ru-write", type: "button", "data-act": "write", onclick: () => this.settleWrite() }, h("span", { class: "plus", "aria-hidden": "true", text: "+" }), tx("Write your own")),
      this.myDebates(),
      label(tx("Or pick one")),
      h("div", { class: "ru-debs" }, readyLists().map(pick))
    ]);
  };

  App.prototype.settleWrite = function (draft) {
    let d = draft || this.st.get("draft", null);
    if (!d || typeof d.q !== "string" || !Array.isArray(d.items)) d = { q: "", items: [] };
    d = { q: d.q, items: d.items.filter((x) => typeof x === "string").slice(0, MAX), own: true };
    const save = () => this.st.set("draft", { q: d.q, items: d.items });
    const err = h("p", { class: "ru-err", role: "status" });
    const q = h("input", { class: "ru-in", type: "text", maxlength: "80", placeholder: tx("What's the debate?"), "aria-label": tx("The debate"), enterkeyhint: "next",
      oninput: () => { d.q = q.value; save(); err.textContent = ""; },
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); add.focus(); } } });
    q.value = d.q;
    const chips = h("div", { class: "ru-chips" });
    // No length limit on the box: a pasted list ("a, b, c") is split, and each one is cut to 30.
    const add = h("input", { class: "ru-in", type: "text", maxlength: "300", placeholder: tx("Type one"), "aria-label": tx("Type one thing to rank"), enterkeyhint: "done", autocapitalize: "sentences",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); take(add.value); } },
      oninput: () => { if (/[,\n]/.test(add.value)) take(add.value); } });
    const addBtn = h("button", { class: "ru-btn", type: "button", text: tx("Add"), "data-act": "add", onclick: () => { take(add.value); add.focus(); } });
    const again = h("div", { class: "ru-swipe", role: "group", "aria-label": tx("Used before") });
    const againWrap = h("div", null, h("p", { class: "ru-small", text: tx("Used before") }), again);
    const drawItems = () => {
      chips.replaceChildren.apply(chips, d.items.map((x, k) => h("button", { class: "ru-chip ru-chip-dark", type: "button", "aria-label": tx("Remove {x}", { x: x }), onclick: () => { d.items.splice(k, 1); save(); drawItems(); } }, x, h("span", { class: "x", "aria-hidden": "true", text: "×" }))));
      const full = d.items.length >= MAX;
      add.disabled = addBtn.disabled = full;
      add.placeholder = full ? tx("That's {n}, the most", { n: MAX }) : d.items.length ? tx("Add another") : tx("Type one");
      const old = this.st.get("used", []).filter((x) => d.items.every((a) => a.toLowerCase() !== x.toLowerCase()));
      again.replaceChildren.apply(again, full ? [] : old.slice(0, 10).map((x) => h("button", { class: "ru-chip", type: "button", text: "+ " + x, onclick: () => take(x) })));
      againWrap.hidden = !again.childElementCount;
    };
    const take = (raw) => {
      const parts = String(raw).split(/[,\n]/).map((x) => x.trim().slice(0, 30)).filter(Boolean);
      let dup = "";
      const left = [];
      for (const x of parts) {
        if (d.items.some((a) => a.toLowerCase() === x.toLowerCase())) { dup = x; continue; }
        if (d.items.length >= MAX) { left.push(x); continue; }
        d.items.push(x);
      }
      add.value = ""; save(); drawItems();
      err.textContent = left.length ? tx("{n} is the most, so these were left out: {list}", { n: MAX, list: left.join(", ") }) : dup ? tx("“{x}” is already there", { x: dup }) : "";
    };
    drawItems();
    this.page("settle-write", "friends", [
      pageHead(tx("Your own debate"), () => this.settle()),
      label(tx("The debate")), q,
      h("div", { class: "ru-swipe", role: "group", "aria-label": tx("Ideas") }, ideas().map((x) => h("button", { class: "ru-chip", type: "button", text: x,
        onclick: () => { d.q = q.value = x; save(); err.textContent = ""; add.focus(); } }))),
      label(tx("What to rank, {a} to {b}", { a: MIN, b: MAX })),
      chips,
      h("div", { class: "ru-addrow" }, add, addBtn),
      againWrap,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: tx("Next: your order"), onclick: () => {
        if (add.value.trim()) take(add.value);
        const problem = !d.q.trim() ? tx("Write the debate first") : d.items.length < MIN ? tx("Add {n} more to rank", { n: MIN - d.items.length }) : "";
        err.textContent = problem;
        if (!problem) this.settleRankFirst({ q: d.q.trim(), items: d.items.slice(), own: true });
      } })
    ]);
  };

  // The one who starts it ranks first.
  App.prototype.settleRankFirst = function (d) {
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const name = this.nameBox();
    this.page("settle-first", "friends", [
      pageHead(tx("Settle it"), () => (d.own ? this.settleWrite(d) : this.settle())),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, null, true),
      d.own ? null : h("button", { class: "ru-link", type: "button", "data-act": "change-list", text: tx("Change the list"), onclick: () => this.settleWrite({ q: d.q, items: d.items.slice() }) }),
      label(tx("Your first name")), name,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: tx("Done"), onclick: async (e) => {
        const n = name.value.trim().slice(0, 20);
        if (!picked) { err.textContent = tx("Pick all {n} first", { n: d.items.length }); return; }
        if (!n) { err.textContent = tx("Add your name first"); name.focus(); return; }
        this.st.set("fname", n);
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("create_debate", { q: d.q, items: d.items, dev: this.dev(), name: n, ord: picked, own: d.own });
        btn.disabled = false;
        if (!got || got.error) { err.textContent = got && got.error === "bad" ? tx("Something in the list isn't allowed") : offline(); return; }
        this.st.set("debates", this.st.get("debates", []).filter((c) => c !== got.code).concat([got.code]).slice(-20));
        if (d.own) { this.st.set("used", d.items.concat(this.st.get("used", []).filter((x) => d.items.every((a) => a.toLowerCase() !== x.toLowerCase()))).slice(0, 16)); this.st.del("draft"); }
        this.note("play", "settle-make", d.own ? "own" : "ready", d.items.length);
        this.gameDone("settle");
        this.settleResult(got.code, got);
      } })
    ]);
  };

  // A friend's link: rank it, then see the group.
  App.prototype.settleRankIt = function (code, d, again) {
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const name = this.nameBox();
    const mix = shuffle(d.items.map((_, i) => i), E.rng(E.hash("settle:" + code + ":" + this.dev())));
    this.page("settle-rank", "friends", [
      pageHead(tx("{people} ranked", { people: plural(d.count, "person", "people") }), again ? () => this.settleResult(code, d) : () => this.settle()),
      again ? null : h("div", { class: "ru-x-banner", text: d.count > 1 ? tx("{name} started this, {n} have ranked", { name: d.n, n: d.count }) : tx("{name} started this", { name: d.n }) }),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, mix, true),
      label(tx("Your first name")), name,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: again ? tx("Save my order") : tx("Done: see the group's order"), onclick: async (e) => {
        const n = name.value.trim().slice(0, 20);
        if (!picked) { err.textContent = tx("Pick all {n} first", { n: d.items.length }); return; }
        if (!n) { err.textContent = tx("Add your name first"); name.focus(); return; }
        this.st.set("fname", n);
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("rank_debate", { code: code, dev: this.dev(), name: n, ord: picked, at_table: false });
        btn.disabled = false;
        if (got && got.error === "taken") { err.textContent = tx("{name} has ranked already, try {name} S", { name: n }); return; }
        if (got && got.error === "gone") { this.settle(tx("That debate has closed")); return; }
        if (!got || got.error) { err.textContent = offline(); return; }
        if (!again) { this.note("play", "settle-rank", null, d.items.length); this.gameDone("settle"); }
        this.st.set("debates", this.st.get("debates", []).filter((c) => c !== code).concat([code]).slice(-20));
        this.settleResult(code, got);
      } })
    ]);
  };

  App.prototype.settleResult = function (code, d) {
    let open = false;
    const draw = () => {
      const me = (d.ranks || []).find((r) => r.me);
      const who = (d.ranks || []).filter((r) => !r.me).map((r) => r.name).concat(me ? [tx("you")] : []);
      if (d.count < 2) {
        this.page("settle-result", "friends", [
          pageHead(tx("{people} ranked", { people: plural(1, "person", "people") }), () => this.settle()),
          h("h2", { class: "ru-x-h", text: d.q }),
          this.cloud ? h("div", { class: "ru-x-banner", text: tx("Only you so far, send it to the group") }) : null,
          this.cloud ? h("div", { class: "ru-x-buttons" },
            h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: tx("Send to the group"), onclick: (e) => this.settleSend(code, d, "debate", e.currentTarget) })) : null,
          me ? label(tx("Your order")) : null,
          me ? h("div", { class: "ru-order" }, me.order.map((it, k) => h("div", { class: "ru-gr" }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[it] })))) : null,
          h("button", { class: "ru-link", type: "button", "data-act": "new", text: tx("Start a new debate"), onclick: () => this.settle() })
        ]);
        return;
      }
      const t = tally(d.items, d.ranks), calls = [];
      if (t.odd) {
        const r = d.ranks[t.odd.who];
        calls.push(h("div", { class: "ru-call odd", "data-call": "odd" }, h("b", { text: tx("Odd one out") }), h("span", { text: r.me ? tx("You") : r.name }),
          h("small", { text: r.me ? tx("You put {item} {a}, the group says {b}", { item: d.items[t.odd.item], a: ord(t.odd.put + 1), b: ord(t.odd.group + 1) }) : tx("Put {item} {a}, the group says {b}", { item: d.items[t.odd.item], a: ord(t.odd.put + 1), b: ord(t.odd.group + 1) }) })));
      }
      if (t.twin) {
        const r = d.ranks[t.twin.who];
        calls.push(t.twin.of > 2
          ? h("div", { class: "ru-call twin", "data-call": "twin" }, h("b", { text: tx("Your twin") }), h("span", { text: r.name }), h("small", { text: tx("{n}% the same order as you", { n: t.twin.score }) }))
          : h("div", { class: "ru-call twin", "data-call": "twin" }, h("b", { text: tx("You and {name}", { name: r.name }) }), h("span", { text: tx("{n}% the same order", { n: t.twin.score }) })));
      }
      if (t.all) calls.push(h("div", { class: "ru-call all", "data-call": "all" }, h("b", { text: t.all.but === null ? tx("Everyone agrees") : tx("All but one agree") }), h("span", { text: agree(d, t) })));
      else if (t.split) calls.push(h("div", { class: "ru-call split", "data-call": "split" }, h("b", { text: tx("Split the group") }), h("span", { text: d.items[t.split.item] }),
        h("small", { text: tx("Ranked anywhere from {a} to {b}", { a: ord(t.split.hi + 1), b: ord(t.split.lo + 1) }) })));
      const mypos = me ? (() => { const p = []; me.order.forEach((it, k) => { p[it] = k; }); return p; })() : null;
      const all = h("details", { class: "ru-allorders" }, h("summary", { text: tx("Everyone's order") }),
        d.ranks.map((r) => h("div", { class: "each" }, h("b", { text: I.colon(r.me ? tx("You") : r.name) }), h("span", { text: r.order.map((it, k) => (k + 1) + " " + d.items[it]).join(" · ") }))));
      all.open = open;
      all.addEventListener("toggle", () => { open = all.open; });
      this.page("settle-result", "friends", [
        pageHead(tx("{people} ranked", { people: plural(d.count, "person", "people") }), () => this.settle()),
        h("h2", { class: "ru-x-h", text: d.q }),
        h("p", { class: "ru-sub", text: tx("{names} ranked it", { names: names(who) }) }),
        h("div", { class: "ru-calls" }, calls),
        label(tx("The group's order")),
        h("div", { class: "ru-order" }, t.group.map((it, k) => h("div", { class: "ru-gr", "data-item": d.items[it] }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[it] }),
          mypos ? h("span", { class: "you" + (mypos[it] === k ? " same" : ""), text: tx("You: {place}", { place: ord(mypos[it] + 1) }) }) : null))),
        this.cloud ? h("div", { class: "ru-x-buttons" },
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: tx("Send to the group"), onclick: (e) => this.settleSend(code, d, "result", e.currentTarget) })) : null,
        all,
        h("div", { class: "ru-x-buttons" },
          h("button", { class: "ru-btn", type: "button", "data-act": "final", text: tx("Share the final order"), onclick: (e) => this.settleSend(code, d, "final", e.currentTarget) }),
          me ? h("button", { class: "ru-link", type: "button", "data-act": "change", text: tx("Change my order"), onclick: () => this.settleRankIt(code, d, true) }) : null,
          h("button", { class: "ru-link", type: "button", "data-act": "new", text: tx("Start a new debate"), onclick: () => this.settle() }))
      ]);
    };
    // Rankings arrive while you look. Drawing the page stops timers, so the check starts
    // again after every draw; leaving the page stops it for good.
    const poll = () => {
      this.xTimer = setInterval(async () => {
        if (document.visibilityState !== "visible" || this.el.dataset.state !== "settle-result") return;
        const now = await getDebate(this, code);
        if (this.el.dataset.state === "settle-result" && now && !now.error && now.ranked && JSON.stringify(now.ranks) !== JSON.stringify(d.ranks)) { d = now; draw(); poll(); }
      }, 5000);
    };
    draw();
    poll();
  };

  /* What goes to the group. The debate and the "so far" news never give the order away
   * (anyone who hasn't ranked would only copy it); the final order is its own button. */
  App.prototype.settleSend = function (code, d, what, btn) {
    // A debate kept only on this phone (no server) can't be opened elsewhere: share the words alone.
    const link = this.cloud ? this.debateLink(code) : "", me = this.myName() || tx("me");
    let words;
    const head = tx("Settle it") + ": " + d.q;
    if (what === "debate") words = head + "\n" + tx("I've ranked it, your turn");
    else {
      const t = tally(d.items, d.ranks);
      const agreed = t.all ? agree(d, t, me) : "";
      const oddName = t.odd ? (d.ranks[t.odd.who].me ? me : d.ranks[t.odd.who].name) : "";
      if (what === "result") {
        words = head + "\n" + tx("{n} of us have ranked", { n: d.count }) + (t.odd ? "\n" + tx("Odd one out so far: {name}", { name: oddName }) : "") +
          (agreed ? "\n" + agreed : "") + "\n" + tx("Your turn");
      } else {
        words = head + "\n" + tx("The group's order ({n} ranked):", { n: d.count }) + "\n" + t.group.map((it, k) => (k + 1) + " " + d.items[it]).join("\n") +
          (t.odd ? "\n" + tx("Odd one out: {name}", { name: oddName }) : "") + (agreed ? "\n" + agreed : "");
        return this.settlePicture(d, words, link, btn);
      }
    }
    this.shareText(words, link, btn, "settle-" + what);
  };

  // The final order as a picture where the phone can share one (https only), else the words.
  App.prototype.settlePicture = async function (d, words, link, btn) {
    try {
      if (navigator.share && navigator.canShare) {
        if (document.fonts && document.fonts.load) await document.fonts.load("800 40px Rubik");
        const canvas = drawCard(d, this.o.title);
        const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
        const file = blob && new File([blob], "settle-it.png", { type: "image/png" });
        if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: words + "\n" + link }); this.note("share", null, "settle-final"); return; }
      }
    } catch (e) { if (e && e.name === "AbortError") return; }
    this.shareText(words, link, btn, "settle-final");
  };
  function drawCard(d, title) {
    const t = tally(d.items, d.ranks), W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    const box = (l, tp, w, hh, r, fill) => { x.beginPath(); if (x.roundRect) x.roundRect(l, tp, w, hh, r); else x.rect(l, tp, w, hh); x.fillStyle = fill; x.fill(); };
    const fit = (text, size, weight, maxW) => { let sz = size; do { x.font = weight + " " + sz + "px Rubik, system-ui, sans-serif"; sz -= 2; } while (x.measureText(text).width > maxW && sz > 20); };
    x.fillStyle = "#F5F4F9"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#4B2FD0"; x.font = "800 40px Rubik, system-ui, sans-serif"; x.fillText(tx("Settle it"), 80, 120);
    x.fillStyle = "#17122B"; fit(d.q, 76, 800, W - 160); x.fillText(d.q, 80, 215);
    x.fillStyle = "#5C5677"; x.font = "600 36px Rubik, system-ui, sans-serif"; x.fillText(tx("The group's order") + " · " + tx("{n} ranked", { n: d.count }), 80, 285);
    const rowH = Math.min(130, Math.floor(720 / t.group.length));
    t.group.forEach((it, k) => {
      const top = 330 + k * rowH, mid = top + (rowH - 20) / 2;
      box(80, top, W - 160, rowH - 20, 28, "#FFFFFF");
      box(110, mid - 34, 68, 68, 34, k === 0 ? "#FFD23F" : "#EEEBF6");
      x.fillStyle = "#17122B"; x.font = "800 36px Rubik, system-ui, sans-serif"; x.textAlign = "center"; x.fillText(String(k + 1), 144, mid + 13);
      x.textAlign = "left"; fit(d.items[it], 46, 700, W - 340); x.fillText(d.items[it], 205, mid + 16);
    });
    const line = t.odd ? tx("Odd one out: {name}", { name: d.ranks[t.odd.who].name }) : t.all ? agree(d, t) : null;
    if (line) { fit(line, 44, 800, W - 240); const w = Math.min(x.measureText(line).width + 80, W - 160); box(80, 1100, w, 96, 48, t.odd ? "#FFDAD5" : "#C8F3DD"); x.fillStyle = "#17122B"; x.fillText(line, 120, 1162); }
    x.fillStyle = "#5C5677"; x.font = "700 34px Rubik, system-ui, sans-serif"; x.fillText(title, 80, 1290);
    return c;
  }

  App.prototype.openDebate = async function (code) {
    if (!/^[a-z0-9]{5}$/.test(code)) { this.settle(); return; }
    this.page("settle-open", "friends", [pageHead(tx("Settle it"), () => this.settle()), h("p", { class: "ru-sub", text: tx("Loading the debate…") })]);
    const d = await getDebate(this, code);
    if (this.el.dataset.state !== "settle-open") return;
    if (!d || d.error) {
      this.page("settle-open", "friends", [pageHead(tx("Settle it"), () => this.settle()),
        h("h2", { class: "ru-x-h", text: tx("This debate isn't here") }),
        h("p", { class: "ru-sub", text: d && d.error === "gone" ? tx("It may have closed or the link was cut short") : offline() }),
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "new", text: tx("Start a debate"), onclick: () => this.settle() })]);
      return;
    }
    if (d.ranked) this.settleResult(code, d); else this.settleRankIt(code, d);
  };

  // ---- links that open on something ---------------------------------------------------------

  const LINK_KEYS = ["by", "fn", "p", "debate", "k", "o", "n", "rush", "tot", "s", "cat", "lvl", "go", "from", "room", "m", "hl", "r", "pack", "of", "surv", "ff", "grp", "real", "rg", "ws", "ez"];
  App.prototype.linkKind = function (q) {
    return q.get("p") === "today" ? "daily" : q.get("room") ? "room" : q.get("debate") ? "debate" : q.get("k") ? "knowme" : q.get("rush") ? (q.get("surv") === "1" ? "survival" : "rush") : q.get("ff") ? "fastest" : q.get("grp") ? "groups" : q.get("real") ? "real" : q.get("tot") ? "tot" : q.get("c") ? "challenge" : q.get("pack") ? "pack" : null;
  };
  App.prototype.openLink = function () {
    if (!root.location || !root.URLSearchParams) return;
    const q = new URLSearchParams(location.search);
    if (!LINK_KEYS.some((k) => q.has(k))) return;
    if (root.history && history.replaceState) { const u = new URL(location.href); LINK_KEYS.forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u); }
    const deckOf = (id) => (id && id !== "all" ? this.deckById(id) || null : null);
    const num = (k) => { const v = q.get(k); return v !== null && /^\d{1,10}$/.test(v) ? +v : undefined; };
    const lvl = E.LEVELS[q.get("lvl")] ? q.get("lvl") : undefined;
    // The installed app's shortcuts (manifest.webmanifest) and its start address.
    const go = q.get("go");
    if (go === "streak") { this.streakPage("home"); return; }
    if (go === "learned") { this.notebook(); return; }
    if (go === "friends" && this.friends) { this.friends(); return; }
    // Settle it and Know me left the Friends tab on 11 Nov 2026 (Round 17); their links still open, and so do these.
    if (go === "settle") { this.settle(); return; }
    if (go === "knowme") { this.knowMe(); return; }
    // A fan pack's link (?pack=cricket): that pack's page, its categories.
    const pack = q.get("pack");
    if (pack && this.packs && this.packs().some((x) => x.id === pack)) { this.topic("pack:" + pack); return; }
    if (q.get("p") === "today") {
      const day = E.utcDay(), deck = this.dailyDeck(day);
      if (!this.st.get("daily:" + day, null)) this.start(deck, true);
      return;
    }
    if (q.get("room") && this.openRoom) { this.openRoom(q.get("room")); return; }
    if (q.get("debate")) { this.openDebate(q.get("debate")); return; }
    if (q.get("k")) {
      const list = findList(q.get("k")), o = q.get("o") || "";
      const truth = list && new RegExp("^[0-" + (list.items.length - 1) + "]{" + list.items.length + "}$").test(o) && new Set(o).size === list.items.length ? o.split("").map(Number) : null;
      if (list && truth) this.knowMeGuess(list, truth, (q.get("n") || "").trim().slice(0, 20));
      else this.knowMe();
      return;
    }
    // Rush links: right answers in 60 seconds, the same pairs from the same seed. A link from before 11 Nov 2026's Rush
    // (the board against a clock) counted the same thing, so its score stays one to beat; the old untimed two-card
    // game's (tot=) counted a run, so it opens Rush with no score to beat.
    const by = T._.goodBy ? T._.goodBy(q.get("by")) : null, fn = T._.goodName ? T._.goodName(q.get("fn")) : null; // Round 29: who sent it
    if (q.get("rush") && num("rush")) { this.tot({ seed: num("rush"), beat: num("s"), beatName: fn, by: by, deck: deckOf(q.get("cat")), level: lvl, rg: q.get("rg"), surv: q.get("surv") === "1", ws: q.get("ws") === "1", ez: q.get("ez") === "1" }); return; }
    // Round 27's ways to play: the same tiles from the same seed.
    if (q.get("ff") && num("ff") && this.fastest) { this.fastest({ seed: num("ff"), deck: deckOf(q.get("cat")), level: lvl, rg: q.get("rg") }); return; }
    if (q.get("grp") && num("grp") && this.groupsGame) { this.groupsGame({ seed: num("grp"), deck: deckOf(q.get("cat")), level: lvl, rg: q.get("rg") }); return; }
    if (q.get("real") && num("real") && this.realGame) { this.realGame({ seed: num("real"), beat: num("s"), beatName: fn, by: by, deck: deckOf(q.get("cat")), level: lvl, rg: q.get("rg") }); return; }
    if (q.get("tot") && num("tot")) { this.tot({ seed: num("tot"), deck: deckOf(q.get("cat")), level: lvl }); }
  };

  // ---- the server: Supabase's calls, from the browser, with nothing to install --------------

  /* cfg = { url, key }: the project's address and its public key (safe in a web page: it
   * only lets the game call the functions in supabase/migrations, never read a table). */
  function Cloud(cfg, st) {
    this.url = String(cfg.url).replace(/\/+$/, "");
    this.key = cfg.key;
    this.vapid = cfg.vapid || "";
    this.st = st;
  }
  Cloud.prototype.session = function () { return this.st.get("session", null); };
  Cloud.prototype.headers = function (token) {
    return { apikey: this.key, Authorization: "Bearer " + (token || this.key), "Content-Type": "application/json" };
  };
  // A fresh access token, or null when signed out (or the sign-in has run out).
  Cloud.prototype.token = async function () {
    const s = this.session();
    if (!s) return null;
    if (s.exp * 1000 - Date.now() > 60000) return s.access;
    try {
      const r = await fetch(this.url + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: this.headers(), body: JSON.stringify({ refresh_token: s.refresh }) });
      if (r.status === 400 || r.status === 401 || r.status === 403) { this.st.del("session"); return null; }
      if (!r.ok) return s.access;
      this.keep(await r.json());
      return this.session().access;
    } catch (e) { return s.access; }
  };
  function claims(jwt) {
    try { return JSON.parse(decodeURIComponent(escape(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return {}; }
  }
  Cloud.prototype.keep = function (t) {
    const c = claims(t.access_token || "");
    this.st.set("session", { access: t.access_token, refresh: t.refresh_token, exp: c.exp || Math.floor(Date.now() / 1000) + (+t.expires_in || 3600), email: c.email || (t.user && t.user.email) || "", id: c.sub || "" });
  };
  Cloud.prototype.rpc = async function (fn, args, asUser) {
    try {
      const token = asUser ? await this.token() : null;
      if (asUser && !token) return { ok: false, error: "signed out" };
      const r = await fetch(this.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: this.headers(token), body: JSON.stringify(args || {}), keepalive: fn === "count_event" || fn === "save_progress" });
      const text = await r.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
      if (r.ok) return { ok: true, data: data };
      const msg = data && data.message ? String(data.message) : "";
      return { ok: false, error: /taken/.test(msg) ? "taken" : /gone/.test(msg) ? "gone" : /full/.test(msg) ? "full" : /^closed$/.test(msg) ? "closed" : /^locked$/.test(msg) ? "locked" : /signed out|JWT/.test(msg) ? "signed out" : /^no$/.test(msg) ? "no" : "bad" };
    } catch (e) { return { ok: false, error: "offline" }; }
  };
  // Where a sign-in comes back to: this page, without any link it was opened with.
  const here = () => location.origin + location.pathname;
  Cloud.prototype.emailLink = async function (email) {
    try {
      const r = await fetch(this.url + "/auth/v1/otp?redirect_to=" + encodeURIComponent(here()), { method: "POST", headers: this.headers(), body: JSON.stringify({ email: email, create_user: true }) });
      return r.ok ? "sent" : r.status === 429 ? "busy" : "bad";
    } catch (e) { return "offline"; }
  };
  Cloud.prototype.google = function () { location.assign(this.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(here())); };
  // After a sign-in link or Google, the tokens arrive after the # in the address.
  Cloud.prototype.takeTokens = function () {
    if (!location.hash || location.hash.indexOf("access_token=") < 0) {
      if (location.hash && /error_description=/.test(location.hash)) { history.replaceState(null, "", location.pathname + location.search); return "failed"; }
      return null;
    }
    const p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, "", location.pathname + location.search);
    if (!p.get("access_token") || !p.get("refresh_token")) return "failed";
    this.keep({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token"), expires_in: p.get("expires_in") });
    return "in";
  };
  Cloud.prototype.signOut = async function () {
    const s = this.session();
    this.st.del("session");
    if (s) { try { await fetch(this.url + "/auth/v1/logout", { method: "POST", headers: this.headers(s.access) }); } catch (e) { /* signed out here anyway */ } }
  };

  // ---- saved progress: what follows a signed-in player to another device ---------------------

  // Kept on each device only: the device's own choices, the unfinished game, the sign-in itself.
  const DEVICE_ONLY = ["session", "dev", "theme", "sound", "volume", "vibrate", "facts", "lang", "motion", "level", "region", "cb", "way", "openRegions", "localDebates", "carry", "how", "draft", "savePrompted", "syncedAt", "reminder"];
  const synced = (k) => DEVICE_ONLY.indexOf(k) < 0;
  /* Two copies of someone's progress become one. Safe to repeat: numbers keep the higher,
   * lists the longer, records join key by key, a streak of days keeps the later day, and
   * the date counting started keeps the earlier. */
  function merge(a, b, key) {
    if (a === undefined || a === null) return b;
    if (b === undefined || b === null) return a;
    if (key === "dailyDays" && typeof a === "object" && typeof b === "object") {
      const later = String(a.last || "") >= String(b.last || "") ? a : b;
      return Object.assign({}, later, { best: Math.max(a.best || 0, b.best || 0, a.n || 0, b.n || 0) });
    }
    if (key === "since") return String(a) <= String(b) ? a : b;
    if (key === "streak" && typeof a === "object" && typeof b === "object") {
      const later = String(a.last || "") >= String(b.last || "") ? a : b;
      const join = (x, y) => Array.from(new Set((x || []).concat(y || []))).sort().slice(-400);
      return Object.assign({}, later, { best: Math.max(a.best || 0, b.best || 0, a.n || 0, b.n || 0), played: join(a.played, b.played), frozen: join(a.frozen, b.frozen) });
    }
    if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
    if (Array.isArray(a) && Array.isArray(b)) return b.length > a.length ? b : a;
    if (typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
      const out = {};
      Object.keys(a).concat(Object.keys(b)).forEach((k) => { if (!(k in out)) out[k] = merge(a[k], b[k], k); });
      return out;
    }
    return a;
  }
  App.prototype.progressNow = function () {
    const out = {};
    this.st.keys("").forEach((k) => { if (synced(k)) out[k] = this.st.get(k, null); });
    return out;
  };
  App.prototype.pullProgress = async function () {
    if (!this.cloud || !this.cloud.session()) return false;
    const r = await this.cloud.rpc("get_progress", {}, true);
    if (!r.ok) { if (r.error === "signed out") this.cloud.st.del("session"); return false; }
    const mine = this.progressNow(), theirs = r.data && typeof r.data === "object" ? r.data : {};
    const both = merge(mine, theirs);
    this.quiet = true;
    Object.keys(both).forEach((k) => { if (synced(k) && JSON.stringify(both[k]) !== JSON.stringify(mine[k])) this.st.set(k, both[k]); });
    this.quiet = false;
    await this.pushProgress();
    return true;
  };
  App.prototype.pushProgress = async function () {
    clearTimeout(this.pushWait); this.pushWait = 0;
    if (!this.cloud || !this.cloud.session()) return;
    const r = await this.cloud.rpc("save_progress", { data: this.progressNow() }, true);
    if (r.ok) { this.quiet = true; this.st.set("syncedAt", Date.now()); this.quiet = false; }
  };

  // ---- the start: the server, a returning sign-in, and the first count ----------------------

  App.prototype.ready = function () {
    const cfg = this.o.cloud || root.TRIVIW_CLOUD || null;
    this.cloud = cfg && cfg.url && cfg.key ? new Cloud(cfg, this.st) : null;
    this.via = root.URLSearchParams && root.location ? this.linkKind(new URLSearchParams(location.search)) : null;
    { const r = root.URLSearchParams && root.location ? new URLSearchParams(location.search).get("r") : null; this.viaRef = r && /^[a-z0-9]{4,12}$/.test(r) ? r : null; }
    // The day turns over with the game open: the fire, today's puzzle and the week turn over with it.
    this.dayNow = localDay();
    const turnover = () => {
      const d = localDay();
      if (d === this.dayNow) return;
      this.dayNow = d;
      const st = this.el.dataset.state;
      if (st === "home") this.home();
      else if (st === "streakpage") this.streakPage(this.streakFrom);
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) turnover(); });
    root.addEventListener("focus", turnover);
    setInterval(turnover, 30000);
    if (root.TriviwNative && root.TriviwNative.on) { root.TriviwNative.ready(); root.TriviwNative.bar(true); this.nativeRemind(); }
    // Arrived from the old address (moveIn): counted, and someone who had played there is told the new name, once.
    if (this.moved) { this.note("move", null, this.moved); if (this.moved === "played") setTimeout(() => this.toast(tx("Triviw is now Skala"), 5000), 700); this.moved = null; }
    // Film mode is this device's own setting: it comes back on every load, with or without the cloud (Round 30).
    this.el.dataset.film = String(this.st.get("film", false) === true);
    this.termsAsk();
    if (!this.cloud) return;
    this.watchErrors();
    const came = this.cloud.takeTokens();
    if (came === "in") { this.note("signin"); this.after = () => { this.you(); this.say(tx("Signed in, your progress is saved")); }; }
    if (came === "failed") this.after = () => { this.you(); this.say(tx("That sign-in link didn't work, ask for a new one")); };
    // Anything saved while signed in goes to the server a few seconds later, or as the page closes.
    this.st.changed = (k) => {
      if (this.quiet || !synced(k)) return;
      if (this.cloud.session()) { clearTimeout(this.pushWait); this.pushWait = setTimeout(() => this.pushProgress(), 4000); }
    };
    document.addEventListener("visibilitychange", () => { if (document.hidden && this.pushWait) this.pushProgress(); });
    this.askGoogle();
    if (this.cloud.session()) this.pullProgress().then((changed) => { if (changed && this.el.dataset.state === "home") this.home(); if (changed && this.el.dataset.state === "you") this.you(); });
    // A first visit says so (n = 1), and a visit from a shared link says which share (ref).
    const first = !this.st.get("seen", null);
    if (first) this.st.set("seen", localDay());
    // A device that had never played when Round 9 arrived: its first games start easier (see isStarter in ui.js).
    if (first && !this.st.get("hintsSeen", false) && !(this.st.get("stats", {}).games || 0) && !this.st.get("recent", []).length) this.st.set("starter", true);
    this.openFirst = first;
    this.consentStart();
    this.note("open", null, this.via, first ? 1 : null, { ref: this.viaRef });
    if (this.st.get("reminder", false) && canPush() && Notification.permission === "granted") this.reminderSave(false).catch(() => {});
    if (this.after) { const go = this.after; this.after = null; setTimeout(go, 0); }
  };

  /* Cookies (Round 21, his pick, 14 Nov 2026: "Keep as it is. Add consent for UK and Europe", then "a small pop up ... at the
   * bottom ... extremely generic ... as few words as possible"): players in the UK, the EU, Norway, Iceland, Liechtenstein
   * and Switzerland are asked once, with a small plain card above the tabs ("We use cookies to improve the game", Reject and
   * Accept, the same size), and nothing is counted for them, not even a visit, until they accept. Anyone can change it in
   * Settings (Cookies). The place is read from the phone's time zone at once and from the connection's country (api/where,
   * nothing stored), so a phone set to another zone is still asked. Friend games work either way: they need the code. */
  const CONSENT_TZ = /^(Europe\/(London|Dublin|Belfast|Guernsey|Jersey|Isle_of_Man|Gibraltar|Lisbon|Madrid|Paris|Brussels|Amsterdam|Luxembourg|Berlin|Busingen|Zurich|Vaduz|Vienna|Rome|Vatican|San_Marino|Malta|Ljubljana|Zagreb|Budapest|Bratislava|Prague|Warsaw|Copenhagen|Stockholm|Oslo|Helsinki|Mariehamn|Tallinn|Riga|Vilnius|Bucharest|Sofia|Athens|Nicosia|Monaco|Andorra)|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Arctic\/Longyearbyen|Asia\/(Nicosia|Famagusta))$/;
  App.prototype.consentArea = function () {
    if (this.consentHere === undefined) { let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* no time zone */ } this.consentHere = CONSENT_TZ.test(tz); }
    return this.consentHere;
  };
  // Counting is on unless the switch says no; in the UK and Europe, only once they've said yes.
  App.prototype.counting = function () { const c = this.st.get("cookies", null); return c === null ? !this.consentArea() : c === true; };
  // Vercel's count of visits (page views, countries, devices; no cookies of its own), on the live site only, once counting is on.
  App.prototype.loadVisits = function () {
    if (this.visitsOn || !root.document || !root.location) return;
    const live = /(^|\.)vercel\.app$/.test(location.hostname) || (root.SKALA_HOME && location.host === new URL(root.SKALA_HOME).host);
    if (!live) return;
    this.visitsOn = true;
    root.va = root.va || function () { (root.vaq = root.vaq || []).push(arguments); };
    const s = document.createElement("script"); s.defer = true; s.src = "/_vercel/insights/script.js"; document.head.appendChild(s);
  };
  App.prototype.setCookies = function (yes) {
    const was = this.counting();
    this.st.set("cookies", !!yes);
    const box = this.el.querySelector(".ru-consent"); if (box) { box.remove(); if (this.tourSoon) this.tourSoon(); }
    if (yes) { this.loadVisits(); if (!was) this.note("open", null, this.via, this.openFirst ? 1 : null, { ref: this.viaRef }); }
  };
  App.prototype.consentAsk = function () {
    if (!this.termsOk()) return; // one thing at a time: the Terms first, then cookies
    if (this.st.get("cookies", null) !== null || !this.consentArea() || this.el.querySelector(".ru-consent")) return;
    const privacy = (this.o.home || root.SKALA_HOME || "https://playskala.vercel.app/").replace(/\/?$/, "/") + "privacy.html";
    this.el.append(h("div", { class: "ru-consent", role: "dialog", "aria-label": tx("Cookies") },
      h("p", null, tx("We use cookies to improve the game"), " ", h("a", { href: privacy, target: "_blank", rel: "noopener", text: tx("Privacy") })),
      h("div", { class: "bt" },
        h("button", { type: "button", "data-act": "cookies-no", text: tx("Reject"), onclick: () => this.setCookies(false) }),
        h("button", { type: "button", "data-act": "cookies-yes", text: tx("Accept"), onclick: () => this.setCookies(true) }))));
  };
  App.prototype.consentStart = function () {
    if (this.counting()) this.loadVisits();
    this.consentAsk();
    // The connection's country, for a phone whose time zone doesn't say (a traveller, a phone set to another zone).
    if (this.st.get("cookies", null) !== null || this.consentArea() || !root.fetch) return;
    const home = this.o.home || root.SKALA_HOME || (root.location && /^https?:$/.test(location.protocol) ? location.origin + "/" : "");
    if (!home) return;
    fetch(home.replace(/\/?$/, "/") + "api/where", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.ask === true) { this.consentHere = true; this.consentAsk(); } }).catch(() => { /* offline: the time zone stands */ });
  };

  /* Round 30 after (4 Dec 2026), his list: "Crash and error reports from real phones". A script error or a failed promise
   * on a player's phone goes to the dashboard: the message, the file and line, the app's version, web/android/ios, the
   * browser and system family, and the screen. Never who (no device code, name or score), at most 5 a visit, each once.
   * Errors from browser extensions (another file) are left out. Native crashes come from Play Console and App Store
   * Connect themselves once the apps are in the stores. */
  App.prototype.watchErrors = function () {
    if (this.errWatch || !this.cloud || !root.addEventListener) return;
    this.errWatch = true;
    const seen = new Set();
    const cap = root.Capacitor, plat = cap && cap.isNativePlatform && cap.isNativePlatform() ? String(cap.getPlatform ? cap.getPlatform() : "app") : "web";
    const u = (root.navigator && navigator.userAgent) || "";
    const os = /Android/.test(u) ? "Android" : /iPhone|iPad|iPod/.test(u) ? "iOS" : /Mac OS X/.test(u) ? "macOS" : /Windows/.test(u) ? "Windows" : /CrOS/.test(u) ? "ChromeOS" : /Linux/.test(u) ? "Linux" : "other";
    const m = u.match(/(Edg|OPR|SamsungBrowser|Firefox|FxiOS|CriOS|Chrome|Version)\/(\d+)/), ua = os + (m ? " " + (m[1] === "Version" ? "Safari" : m[1]) + " " + m[2] : "");
    const ver = T._.VERSION || "";
    const send = (msg, src, stack) => {
      msg = String(msg || "").slice(0, 300);
      if (!msg || seen.size >= 5 || seen.has(msg + "|" + src)) return;
      seen.add(msg + "|" + src);
      this.cloud.rpc("log_error", { msg: msg, src: String(src || "").slice(0, 200), stack: String(stack || "").slice(0, 1500), ver: String(ver).slice(0, 20), plat: plat, ua: ua, state: this.el.dataset.state || "" });
    };
    root.addEventListener("error", (e) => {
      if (!e || !e.message) return;
      const file = e.filename || "";
      if (file && !/rankup|\/dist\//.test(file)) return; // not ours: an extension or another page's script
      send(e.message, file.replace(/^.*\//, "").replace(/\?.*$/, "") + ":" + (e.lineno || 0) + ":" + (e.colno || 0), e.error && e.error.stack);
    });
    root.addEventListener("unhandledrejection", (e) => {
      const r = e && e.reason;
      if (!r || !r.stack || !/rankup|\/dist\//.test(String(r.stack))) return; // a promise of ours, with a stack to read
      send(r.message || String(r), "promise", r.stack);
    });
  };
  // One anonymous count: what happened, never who. Nothing at all without the server, or without the player's yes.
  App.prototype.note = function (kind, mode, what, n, more) {
    if (!this.cloud || !this.counting()) return;
    const m = more || {};
    this.cloud.rpc("count_event", { kind: kind, dev: this.dev(), mode: mode || null, what: what || null, n: typeof n === "number" ? n : null,
      ref: m.ref || null, deck: m.deck || null, tiles: typeof m.tiles === "number" ? m.tiles : null });
  };
  /* Round 30 (4 Dec 2026): the Terms of Use, accepted once, with one tap. His words: "if we benefit from having this ...
   * add a terms of accept. A lot of games have this." Google Play's user-generated content policy asks that players accept
   * the app's terms before they can write anything other players see (here: names in friend games and challenges, Call it
   * questions and options, Know me lists) and that the step can't be skipped; App Review asks for the same "I agree".
   * So: on the first open (and once for players from before), a sheet over whatever opened (the home, a friend's link),
   * with links to the Terms and the Privacy policy and one Accept; no close, no tap-outside, no Back. When the terms
   * change in a way that matters, a new TERMS date asks again (terms.html section 7). Cookies are asked after it. */
  const TERMS = "2026-12-04";
  App.prototype.termsOk = function () { return this.st.get("terms", null) === TERMS; };
  App.prototype.termsAsk = function () {
    if (this.termsOk() || this.el.querySelector(".ru-termsov")) return;
    const site = (this.o.home || root.SKALA_HOME || "https://playskala.vercel.app/").replace(/\/?$/, "/");
    const link = (href, words) => h("a", { href: site + href, target: "_blank", rel: "noopener", text: words });
    let dim;
    const yes = () => { this.st.set("terms", TERMS); dim.remove(); this.consentAsk(); if (this.tourSoon) this.tourSoon(); };
    const panel = h("section", { class: "ru-sheet ru-terms", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-terms-h" },
      h("span", { class: "ru-dlicon", "aria-hidden": "true" }, bars()),
      h("h2", { id: "ru-terms-h", text: tx("Terms of Use") }),
      h("p", { class: "ru-fp-sub", text: tx("To play, accept the Terms of Use and confirm you're 13 or older") }),
      h("p", { class: "ru-termslinks" }, link("terms.html", tx("Terms of Use")), link("privacy.html", tx("Privacy policy"))),
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "terms-yes", text: tx("Accept"), onclick: yes }));
    dim = h("div", { class: "ru-overlay ru-termsov" }, panel);
    this.el.append(dim);
    const b = panel.querySelector("[data-act=terms-yes]"); if (b) b.focus({ preventScroll: true });
  };
  /* Round 9: each link that leaves the game carries a short random code (r), so a visit can be traced to the share that
   * brought it and the counts can say which kinds of share bring new players. No name, no device: just the share. */
  App.prototype.tagLink = function (link) {
    if (!link) return [link, null];
    try {
      const u = new URL(link), a = new Uint32Array(6);
      if (root.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 4294967295); });
      const ref = Array.from(a, (x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
      u.searchParams.set("r", ref);
      return [u.href, ref];
    } catch (e) { return [link, null]; }
  };

  App.prototype.privacyText = function () {
    return this.cloud
      ? [this.signInOn() ? tx("Your scores stay on this device unless you sign in") : tx("Your scores stay on this device"), tx("Plays and shares are counted with no names"), tx("Friends you've played with can see if you played today's puzzle"), tx("In a game with friends, your first name and score are shared with them and deleted after 7 days"), tx("When you play a friend's challenge, your first name and score go back to them and are deleted after 30 days")]
      : [tx("Your scores stay on this device")];
  };

  // ---- signing in (optional, never a wall) ----------------------------------------------------

  /* Saving your progress (Round 21, 14 Nov 2026). His rule: "do what works in real life, with what users are most used
   * to": Continue with Google, nothing else (a progress code and its QR were built and taken out the same day: "I have
   * never seen these"). The email link is retired for new players: the server's built-in sender allowed 2 emails an hour
   * for the whole game. The save card shows once Google sign-in is switched on at the server (asked once a session,
   * /auth/v1/settings) or by config; players already signed in by email stay signed in. */
  App.prototype.googleOn = function () { return !!(this.cloud && (this.o.google || root.SKALA_GOOGLE || this.googleLive) && !(root.TriviwNative && root.TriviwNative.on)); };
  App.prototype.askGoogle = function () {
    if (!this.cloud || this.googleAsked) return;
    this.googleAsked = true;
    fetch(this.cloud.url + "/auth/v1/settings", { headers: { apikey: this.cloud.key } }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      const on = !!(d && d.external && d.external.google);
      if (on && !this.googleLive) { this.googleLive = true; if (this.el.dataset.state === "you" && !this.cloud.session()) this.you(); }
    }).catch(() => {});
  };
  App.prototype.signInBox = function () {
    return h("div", { class: "ru-signin" }, h("button", { class: "ru-btn ru-btn-google", type: "button", "data-act": "google", onclick: () => {
      location.href = this.cloud.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(location.origin + location.pathname);
    } }, h("span", { class: "g", "aria-hidden": "true" }), tx("Continue with Google")));
  };

  // The database is on for rooms and counts; signing in is its own switch, off until he decides (see BLUEPRINT).
  App.prototype.signInOn = function () { return !!(this.cloud && (this.o.signIn || root.TRIVIW_SIGNIN) && !(root.TriviwNative && root.TriviwNative.on)); };
  App.prototype.accountCard = function () {
    if (!this.cloud || (!this.cloud.session() && !this.googleOn())) return null;
    const s = this.cloud.session();
    if (s) {
      return h("section", { class: "ru-card ru-account in", "aria-label": tx("Your account") },
        h("p", null, rich("Signed in as {who}", { who: h("b", { text: s.email || tx("you") }) })),
        h("button", { class: "ru-btn", type: "button", "data-act": "signout", text: tx("Sign out"), onclick: async () => { await this.cloud.signOut(); this.you(); this.say(tx("Signed out, your progress stays on this device")); } }));
    }
    return h("section", { class: "ru-card ru-account", "aria-labelledby": "ru-save-title" },
      h("h2", { id: "ru-save-title", class: "ru-account-h", text: tx("Save your progress") }),
      h("p", { class: "ru-small", text: tx("Keep your streak and medals on every phone") }),
      this.signInBox());
  };

  App.prototype.accountRows = function (from) {
    const rem = this.reminderRow(() => this.settings(from));
    const out = rem ? [label(tx("Reminders")), h("div", { class: "ru-card ru-rows" }, rem)] : [];
    const row = (act, words, sub, fn, danger) => h("button", { class: "ru-row" + (danger ? " ru-row-danger" : ""), type: "button", "data-act": act, onclick: fn },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), icon(PATH.next, 18, "currentColor", 2.4));
    if (!this.cloud || !this.cloud.session()) return out.length ? out : null;
    return out.concat([label(tx("Account")), h("div", { class: "ru-card ru-rows" },
      row("signout", tx("Sign out"), this.cloud.session().email || null, async () => { await this.cloud.signOut(); this.settings(from); this.say(tx("Signed out")); }),
      row("delete-account", tx("Delete my account"), tx("This device keeps its progress"), () => this.confirmDeleteAccount(from), true))]);
  };

  /* Reporting what someone typed (Round 21, Google Play's rule for things players write): a name in a game, a call's
   * question and options, a quiz. One quiet link at the foot of the page; three reasons; it goes to the dashboard. */
  App.prototype.reportLink = function (kind, code) {
    if (!this.cloud || !code) return null;
    return h("button", { class: "ru-link ru-report", type: "button", "data-act": "report", text: tx("Report"), onclick: () => {
      const pick = (reason, words) => h("button", { class: "ru-btn", type: "button", "data-reason": reason, text: words, onclick: async (e) => {
        e.currentTarget.disabled = true;
        const r = await this.cloud.rpc("report_content", { kind: kind, code: code, reason: reason, dev: this.dev() });
        close(); this.say(r.ok ? tx("Thanks, we'll look at it") : offline());
      } });
      const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-rep-title" },
        h("h3", { id: "ru-rep-title", text: tx("Report this") }),
        h("div", { class: "ru-actions" }, pick("offensive", tx("Offensive")), pick("spam", tx("Spam")), pick("other", tx("Something else")),
          h("button", { class: "ru-btn ru-btn-plain", type: "button", text: tx("Cancel"), onclick: () => close() })));
      const close = this.overlay(card, null, false);
    } });
  };
  /* Round 30 after the release (4 Dec 2026): Block beside Report, wherever players see what other players wrote (both
   * stores ask apps where players interact for a way to block abusive users). people: the other players on this screen,
   * [{ key, name }], key being the server's short key for a player (never a device code). Blocking hides them both ways:
   * their names, rooms, quizzes, calls and challenges, and neither can join a room the other is in (supabase round30_block). */
  App.prototype.safety = function (kind, code, people, after) {
    const seen = new Set(), ps = (people || []).filter((x) => x && x.key && x.name && !seen.has(x.key) && seen.add(x.key));
    const rep = code ? this.reportLink(kind, code) : null;
    const blk = this.cloud && ps.length ? h("button", { class: "ru-link ru-report", type: "button", "data-act": "block", text: tx("Block"), onclick: () => this.blockPick(ps, after) }) : null;
    return rep || blk ? h("div", { class: "ru-safety" }, rep, blk) : null;
  };
  App.prototype.blockPick = function (ps, after) {
    if (ps.length === 1) { this.blockAsk(ps[0], after); return; }
    let close;
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-blk-title" },
      h("h3", { id: "ru-blk-title", text: tx("Block a player") }),
      h("div", { class: "ru-actions" }, ps.slice(0, 12).map((x) => h("button", { class: "ru-btn", type: "button", "data-block": x.key, text: x.name, onclick: () => { close(); this.blockAsk(x, after); } })),
        h("button", { class: "ru-btn ru-btn-plain", type: "button", text: tx("Cancel"), onclick: () => close() })));
    close = this.overlay(card, null, false);
  };
  App.prototype.blockAsk = function (x, after) {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "block-yes", text: tx("Block") });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "block-no", text: tx("Cancel") });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-blk-q", "aria-describedby": "ru-blk-t" },
      h("h3", { id: "ru-blk-q", text: tx("Block {name}?", { name: x.name }) }),
      h("p", { id: "ru-blk-t", text: tx("You won't see their names, games or challenges, and they can't join your games") }),
      h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", async () => {
      yes.disabled = true;
      const r = await this.cloud.rpc("block_player", { dev: this.dev(), key: x.key, name: x.name });
      close();
      if (!r.ok) { this.say(offline()); return; }
      this.say(tx("{name} is blocked", { name: x.name }));
      if (after) after();
    });
  };
  // Settings: the players this device blocked, each with Unblock.
  App.prototype.blockedPage = async function (from) {
    const back = () => this.settings(from);
    const box = h("div", { class: "ru-card ru-rows" }, h("p", { class: "ru-small", text: tx("Loading") }));
    this.page("blocked", "you", [pageHead(tx("Blocked players"), back), box]);
    const r = await this.cloud.rpc("my_blocks", { dev: this.dev() });
    if (!this.el.querySelector(".ru-blockedlist") && this.el.dataset.state !== "blocked") return;
    const list = r.ok && Array.isArray(r.data) ? r.data : [];
    box.classList.add("ru-blockedlist");
    box.replaceChildren(...(list.length ? list.map((b) => h("div", { class: "ru-row" },
        h("span", { class: "tx" }, h("b", { text: b.name || tx("A friend") })),
        h("button", { class: "ru-link", type: "button", "data-act": "unblock", "data-key": b.key, text: tx("Unblock"), onclick: async (e) => {
          e.currentTarget.disabled = true;
          const u = await this.cloud.rpc("unblock_player", { dev: this.dev(), key: b.key });
          if (!u.ok) { e.currentTarget.disabled = false; this.say(offline()); return; }
          this.blockedPage(from);
        } })))
      : [h("p", { class: "ru-small", text: r.ok ? tx("You haven't blocked anyone") : offline() })]));
  };
  App.prototype.confirmDeleteAccount = function (from) {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "delete-yes", text: tx("Delete my account") });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "delete-no", text: tx("Cancel") });
    const err = h("p", { class: "ru-err", role: "status" });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-del-title", "aria-describedby": "ru-del-text" },
      h("h3", { id: "ru-del-title", text: tx("Delete your account?") }),
      h("p", { id: "ru-del-text", text: tx("Your account and saved progress will be deleted, and you can't undo it") }),
      err, h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", async () => {
      yes.disabled = true;
      const r = await this.cloud.rpc("delete_my_account", {}, true);
      yes.disabled = false;
      if (!r.ok && r.error !== "signed out") { err.textContent = offline(); return; }
      this.st.del("session");
      close();
      this.settings(from);
      this.say(tx("Your account was deleted"));
    });
    no.focus({ preventScroll: true });
  };

  // After the first daily puzzle, once: the moment a streak is worth keeping.
  App.prototype.endExtras = function (mode) {
    if ((mode !== "daily" && mode !== "challenge") || !this.cloud || this.cloud.session() || !this.googleOn() || this.st.get("savePrompted", false)) return null;
    this.st.set("savePrompted", true);
    // Round 29 (D5a): also after a friend's challenge, the moment their scores are worth keeping.
    return h("div", { class: "ru-savenote" },
      h("span", { text: mode === "challenge" ? tx("Keep your scores on every device") : tx("Keep your streak on every device") }),
      h("button", { class: "ru-link", type: "button", "data-act": "save-progress", text: mode === "challenge" ? tx("Save your scores") : tx("Save your progress"), onclick: () => {
        const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-si-title" },
          h("h3", { id: "ru-si-title", text: tx("Save your progress") }),
          h("p", { text: tx("Keep your streak and medals on every device") }),
          this.signInBox(),
          h("button", { class: "ru-btn", type: "button", "data-act": "not-now", text: tx("Not now"), onclick: () => closeIt() }));
        const closeIt = this.overlay(card, null, false);
      } }));
  };

  T.tally = tally;
  T.merge = merge;
  T.drawDebateCard = drawCard;
})(typeof globalThis !== "undefined" ? globalThis : this);
