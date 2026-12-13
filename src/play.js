/* Skala — Play, the shelves home (Round 29). Load after quiz.js.
 *
 * His picks, 27 Nov 2026 (ROUND29.md D1): the shelves home. Today's game first (one game for everyone, Rank, one tap),
 * then the yellow box ("we need to always have the yellow box": a friend's score to beat, or with no friends his own photo
 * and a made-up score), then the ways to play as chips (Rush with its clock, Quiz, Rank), then shelves of category cards;
 * a card starts the game in the way chosen.
 * The shelves are the player's own (his words: "I don't want to show every player the same topic and category
 * recommendation"): a heart on every topic and category; a hearted topic is a shelf of its categories, the hearted
 * categories share a shelf, then Keep going and New this week, then every topic as a collage of four photos.
 * The first time (every player, new and existing): pick up to three favourites, most common first, with his note that
 * Play can be changed anytime with the hearts. Existing players start with their most played already hearted. */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine, I = root.TriviwI18n;
  if (!T || !T._) throw new Error("Skala: load ui.js before play.js");
  const { App, h, s, tx, icon, art, win, WAYS, PATH, HEART, TOPICS, flag, byEase, homeDefault, rangeOf, buzz, bars } = T._;
  const fitName = T.fitName, fitText = T.fitText;

  const FAV_MAX = 2; // the first pick (his words: "Ask for upto 3 categories")
  const ME = { name: "Agosh", pic: "img/agosh.jpg" }; // his pick: his face and a made-up score until a player has friends

  // ---- favourites: { t: topic keys, c: category ids }, both in the order hearted --------------------------------------
  App.prototype.favs = function () {
    const f = this.st.get("favs", null);
    return { t: f && Array.isArray(f.t) ? f.t.slice() : [], c: f && Array.isArray(f.c) ? f.c.slice() : [] };
  };
  App.prototype.isFav = function (kind, key) { return this.favs()[kind].indexOf(key) >= 0; };
  App.prototype.setFav = function (kind, key, on) {
    const f = this.favs(), list = f[kind].filter((x) => x !== key);
    if (on) list.push(key);
    f[kind] = list;
    this.st.set("favs", f);
  };
  const heartSvg = () => { const sv = s("svg", { viewBox: "0 0 28 26", width: 18, height: 17, "aria-hidden": "true" }); sv.appendChild(s("path", { d: HEART })); return sv; };
  // The heart on a card or a page: tap and it's on Play (a short message says so); tap again and it comes off.
  App.prototype.heartBtn = function (kind, key, name, o) {
    o = o || {};
    const on = () => (o.pick ? o.pick.has(kind + ":" + key) : this.isFav(kind, key));
    const b = h("button", { class: "ru-heartbtn" + (o.cls ? " " + o.cls : ""), type: "button", "data-fav": kind + ":" + key, "aria-pressed": String(on()),
      "aria-label": tx("Favourite: {x}", { x: name }), onclick: (e) => {
        e.stopPropagation();
        const now = !on();
        if (o.pick) { if (!o.pick.toggle(kind + ":" + key, now)) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return; } }
        else { this.setFav(kind, key, now); this.toast(now ? tx("{x} is on Play", { x: name }) : tx("{x} is off Play", { x: name }), 2200); }
        b.setAttribute("aria-pressed", String(now));
        const card = b.closest("[data-fav-card]"); if (card) card.classList.toggle("fav", now);
        if (now) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
        buzz(now ? 12 : 6); this.tick();
        if (o.after) o.after(now);
      } }, heartSvg());
    return b;
  };

  // ---- pictures ------------------------------------------------------------------------------------------------------
  const app = () => root.TriviwNative && root.TriviwNative.on;
  const SITE = "https://playskala.vercel.app/";
  App.prototype.coverImg = function (deckId, cardId, eager) {
    if (!this.picsOn()) return null;
    const img = h("img", { class: "ru-pic", src: (app() ? SITE : "") + "pics/" + deckId + "/" + cardId + ".webp", alt: "", decoding: "async", loading: eager ? null : "lazy", draggable: "false" });
    img.addEventListener("error", () => img.remove());
    const shown = () => img.classList.add("in");
    if (img.complete && img.naturalWidth) shown(); else img.addEventListener("load", shown, { once: true });
    return img;
  };
  // Four photos from across a topic's categories (his words: "not just virat kohli but multiple images spanning across
  // what the topic has"): each category's cover for this region first, then its other covers.
  App.prototype.collage = function (t) {
    const r = this.region(), seen = new Set(), pairs = [];
    const add = (dk, id) => { if (id && !seen.has(dk.id + "/" + id) && pairs.length < 4) { seen.add(dk.id + "/" + id); pairs.push([dk.id, id]); } };
    t.decks.forEach((dk) => { if (dk.cv) add(dk, (r && dk.cv[r]) || dk.cv.w); });
    t.decks.forEach((dk) => { if (dk.cv) Object.keys(dk.cv).forEach((k) => add(dk, dk.cv[k])); });
    const look = TOPICS[t.key] || {};
    return h("span", { class: "ru-coll", "aria-hidden": "true", style: "--c:" + (look.c || "#4B2FD0") },
      [0, 1, 2, 3].map((i) => { const p = pairs[i % Math.max(1, pairs.length)], dk = p && t.decks.find((d) => d.id === p[0]);
        return h("span", { class: "cell", style: dk ? root.TriviwArt.skin(root.TriviwArt.has(dk.id) ? dk.id : "mix").css : null }, p ? this.coverImg(p[0], p[1]) : null); }));
  };

  // ---- cards ---------------------------------------------------------------------------------------------------------
  // A category's best in a way: Rush keeps one best with the clock and one without (Round 29, the ∞ chip).
  App.prototype.bestOfWay = function (w, id) {
    const lv = "climb";
    if (w === "rush") return this.st.get((this.rushClock() === "inf" ? "surv:best:" : "rush2:best:") + lv + ":" + id, 0);
    if (w === "real") return this.st.get("real:best:" + lv + ":" + id, 0);
    return this.deckBest(lv, id);
  };
  // One category card everywhere (Play's shelves, a topic's page, All topics, the first pick): its photo, its name, a
  // badge (your best in this way, or New), and its heart. The card plays; the heart only hearts.
  App.prototype.catCard = function (dk, o) {
    o = o || {};
    const w = this.way(), best = o.noBest ? 0 : this.bestOfWay(w, dk.id);
    const cover = this.coverOf(dk), group = (this.groups().find((g) => g.decks.indexOf(dk) >= 0) || { name: "" });
    const go = h("button", { class: "go", type: "button", "aria-label": dk.name + (best ? ", " + tx("best {n}", { n: best }) : ""),
      onclick: (e) => (o.onTap ? o.onTap(dk, e.currentTarget) : this.playCategory(dk, e.currentTarget.parentElement)) },
      h("span", { class: "art", style: root.TriviwArt.skin(root.TriviwArt.has(dk.id) ? dk.id : "mix").css, "aria-hidden": "true" }, win(dk.id, 56), cover),
      h("span", { class: "shade", "aria-hidden": "true" }),
      h("span", { class: "ru-cat-name nm", text: dk.name }),
      best ? h("span", { class: "badge", text: tx("Best {n}", { n: best }) }) : !o.pick && this.isNew(dk) ? h("span", { class: "badge new", text: tx("New") }) : null);
    const fav = o.pick ? o.pick.has("c:" + dk.id) : this.isFav("c", dk.id);
    return h("div", { class: "ru-ccard" + (o.size ? " " + o.size : "") + (fav && o.hearts !== false ? " fav" : ""), "data-deck": dk.id, "data-fav-card": "", "data-find": o.find ? this.findWords(dk, group) : null },
      go, o.hearts === false ? null : this.heartBtn("c", dk.id, dk.name, { pick: o.pick }));
  };
  // A topic as a collage of four photos, its name and its heart.
  App.prototype.topicTile = function (t, o) {
    o = o || {};
    const fav = o.pick ? o.pick.has("t:" + t.key) : this.isFav("t", t.key);
    return h("div", { class: "ru-tcoll" + (fav ? " fav" : ""), "data-topic": t.key, "data-fav-card": "" },
      h("button", { class: "go", type: "button", "aria-label": t.name, onclick: () => (o.onTap ? o.onTap(t) : this.topic(t.key)) },
        this.collage(t), h("span", { class: "shade", "aria-hidden": "true" }), h("b", { class: "nm", text: t.name })),
      this.heartBtn("t", t.key, t.name, { pick: o.pick }));
  };
  // A shelf: its label (with the heart that put it there, and All when it's a topic), then a row of cards.
  App.prototype.shelf = function (o) {
    if (!o.decks || !o.decks.length) return null;
    return h("section", { class: "ru-shelfsec", "data-shelf": o.key, "aria-label": o.title },
      h("div", { class: "ru-lbl" }, h("h2", { text: o.title }), o.heart ? h("span", { class: "ru-lblheart", "aria-hidden": "true" }, heartSvg()) : null, h("i", { "aria-hidden": "true" }),
        o.all ? h("button", { class: "ru-lbllink", type: "button", "data-act": "shelf-all", onclick: o.all }, tx("All"), icon(PATH.next, 14, "currentColor", 2.8)) : null),
      h("div", { class: "ru-shelfrow" }, o.decks.map((dk) => this.catCard(dk, { hearts: false }))));
  };

  // ---- the ways to play: Rush (with its clock), Quiz, Rank --------------------------------------------------------------
  const CHIPS = ["rush", "real", "classic"];
  App.prototype.wayChips = function (redraw) {
    const now = this.way(), box = h("div", { class: "ru-waychips", role: "radiogroup", "aria-label": tx("How to play") });
    const pickWay = (w, ev) => { if (this.way() === w) return; this.st.set("way", w); this.tick(); buzz(6);
      const go = () => (redraw || (() => this.home()))();
      // 13 Dec 2026 (his ask, from Round 5): the new colour spreads from the tapped chip across the screen.
      if (!document.startViewTransition || this.reduce) { go(); return; }
      const t = ev && ev.currentTarget, r0 = t ? t.getBoundingClientRect() : null, x = r0 ? r0.left + r0.width / 2 : root.innerWidth / 2, y = r0 ? r0.top + r0.height / 2 : 120;
      const doc = document.documentElement, end = () => doc.classList.remove("ru-wipe"); doc.classList.add("ru-wipe");
      const vt = document.startViewTransition(go);
      vt.ready.then(() => { const r = Math.hypot(Math.max(x, root.innerWidth - x), Math.max(y, root.innerHeight - y));
        doc.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] }, { duration: 520, easing: "cubic-bezier(.3,.6,.2,1)", pseudoElement: "::view-transition-new(root)" }); }).catch(() => {});
      vt.finished.then(end, end); };
    const clockWords = () => (this.rushClock() === "inf" ? tx("{n} s", { n: "\u221E" }) : tx("{n} s", { n: 60 }));
    CHIPS.forEach((w) => {
      const on = w === now, name = w === "real" ? tx("Quiz") : w === "classic" ? tx("Rank") : tx("Rush");
      if (w !== "rush") { box.append(h("button", { class: "ru-waychip", type: "button", role: "radio", "aria-checked": String(on), "data-way": w, onclick: (e) => pickWay(w, e) }, name)); return; }
      const menu = h("div", { class: "ru-clockmenu", role: "menu", hidden: true }, ["inf", "60"].map((v) => h("button", { type: "button", role: "menuitemradio", "aria-checked": String(this.rushClock() === v), "data-clock": v,
        onclick: (e) => { e.stopPropagation(); this.setRushClock(v); this.st.set("way", "rush"); this.tick(); buzz(6); (redraw || (() => this.home()))(); } }, v === "inf" ? tx("{n} s", { n: "\u221E" }) : tx("{n} s", { n: 60 }))));
      const shut = (e) => { if (!menu.hidden && !(e && menu.parentElement.contains(e.target))) { menu.hidden = true; document.removeEventListener("pointerdown", shut, true); } };
      box.append(h("div", { class: "ru-waychip split", role: "radio", "aria-checked": String(on), "data-way": "rush" },
        h("button", { class: "main", type: "button", onclick: (e) => pickWay("rush", e) }, name),
        h("button", { class: "clk", type: "button", "aria-haspopup": "menu", "aria-label": tx("Clock: {x}", { x: clockWords() }), "data-act": "clock",
          onclick: (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; if (!menu.hidden) setTimeout(() => document.addEventListener("pointerdown", shut, true)); } },
          h("span", { text: clockWords() }), icon("M6 9l6 6 6-6", 12, "currentColor", 3)),
        menu));
    });
    // Round 30 after (his pick, "Mode look"): the chosen way colours the page, and one card says what it is.
    this.el.dataset.way = now;
    if (this.skin) this.skin(now); // the top bar and the page's edges take the way's colour too
    return box;
  };

  /* ---- the first-open tour of the three ways (13 Dec 2026, his ask: "It takes first time users some time to find out that
   * there are three different modes on home screen. Add a visual tutorial ... any device that opens Skala after this latest
   * deploy sees the tutorial. Skippable and very easy to understand"; his pick: the spotlight). The page dims, the real chips
   * stay lit, and each step chooses one: the page takes its colour, a small moving example shows a turn of it, one line says
   * what you do. Skip at any time; once per device; Settings > How to play shows it again. */
  const TOUR = [
    { w: "rush", line: () => tx("Two cards at a time. Pick the one that answers the question"), sub: () => tx("Play with no clock, or against 60 seconds") },
    { w: "real", line: () => tx("10 timed questions. How many can you get right?") },
    { w: "classic", line: () => tx("Put the cards in order, one at a time. Three wrong and the game ends") }
  ];
  // 13 Dec 2026, his rule: everyone who opens the app from now on goes through the tour once (key tour1, set only when it is
  // finished or skipped); if a sheet or another page is in the way, it waits and tries again.
  App.prototype.tourSoon = function (n) { clearTimeout(this.tourWait); n = n || 0;
    this.tourWait = setTimeout(() => { this.modesTour(); if (this.coachDue("tour1") && !this.el.querySelector(".ru-tour") && n < 60) this.tourSoon(n + 1); }, n ? 1500 : 650); };
  App.prototype.modesTour = function (force) {
    if (!force && (!this.coachDue("tour1") || (this.termsOk && !this.termsOk()))) return;
    if (this.el.dataset.state !== "home" || this.el.querySelector(":scope > .ru-overlay, .ru-consent, .ru-tour")) return;
    const chips = this.el.querySelector(".ru-page .ru-waychips");
    if (!chips) return;
    const was = this.way(), pack = this.demoTiles ? this.demoTiles(4) : null;
    chips.scrollIntoView({ block: "center" });
    let at = 0, lit = null, bubble = null;
    const ov = h("div", { class: "ru-tour", role: "dialog", "aria-modal": "true", "aria-label": tx("How to play") });
    const done = () => { if (!ov.isConnected) return; this.coachSeen("tour1"); ov.remove(); root.removeEventListener("resize", place); document.removeEventListener("keydown", key, true); this.el.dataset.way = was; this.st.set("way", was); this.home(); };
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); done(); } };
    // A small moving example of each way, on real cards from Height (known everywhere) when they're loaded, plain ones when not.
    const tile = (c, cls) => { const d = pack && pack.deck, img = c && d ? this.pic(c, d.id, "ph") : null;
      return h("div", { class: "tc " + (cls || "") + (img ? " has-pic" : "") }, img || h("span", { class: "ph" }), h("b", { text: c ? c.label : "" }), h("span", { class: "v", text: c && d ? E.format(c.value, d.format) : "" })); };
    const fin = () => { const x = h("span", { class: "fin", "aria-hidden": "true" }); x.innerHTML = '<svg viewBox="0 0 48 48"><path d="M18 6a3 3 0 0 1 6 0v14l2-1a3 3 0 0 1 4 1l1 1 2-1a3 3 0 0 1 4 1l1 2 1-.5a3 3 0 0 1 4 2.5V36c0 6-4 10-10 10h-6c-4 0-7-2-9-5l-7-11a3 3 0 0 1 5-3l2 3z" fill="#fff" stroke="#111114" stroke-width="2.2" stroke-linejoin="round"/></svg>'; return x; };
    const cs = pack ? pack.cards : [null, null, null, null], q = pack ? (T._.sayLines(pack.deck.id).q || "") : "";
    const demo = (w) => {
      // The cards come tallest first (cs[0]); the finger taps the left card in Rush and the lower right one in the Quiz.
      if (w === "rush") return h("div", { class: "td rush" }, q ? h("p", { class: "q", text: q }) : null, h("div", { class: "pair" }, tile(cs[1], "win"), tile(cs[3])), fin());
      if (w === "real") return h("div", { class: "td real" }, pack && pack.deck.top ? h("p", { class: "q", text: pack.deck.top + "?" }) : null, h("i", { class: "clock" }), h("div", { class: "grid" }, [cs[2], cs[1], cs[3], cs[0]].map((c) => tile(c, c === cs[0] ? "win" : ""))), fin());
      return h("div", { class: "td classic" }, h("div", { class: "line" }, tile(cs[0], "set"), h("span", { class: "slot" }), tile(cs[3], "set")), tile(cs[2], "come"));
    };
    const place = () => {
      const r = chips.getBoundingClientRect(), vh = root.innerHeight || 700, b = bubble;
      const end = chips.lastElementChild ? chips.lastElementChild.getBoundingClientRect().right : r.right; // the ring hugs the chips, not the row
      if (lit) { lit.style.left = r.left + "px"; lit.style.top = r.top + "px"; lit.style.width = Math.min(r.width, end - r.left + 2) + "px"; }
      if (!b) return;
      const bh = b.offsetHeight;
      // A short screen: the chips go up to the top first, so the card fits under them and never covers them.
      if (r.bottom + 14 + bh > vh - 8 && r.top - 14 - bh < 8 && !place.moved) { place.moved = true; chips.scrollIntoView({ block: "start" });
        let sc = chips.parentElement; while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
        if (sc && sc !== document.body) sc.scrollTop -= 64; else root.scrollBy(0, -64); // room for Skip above the chips
        place(); return; }
      const below = r.bottom + 14 + bh <= vh - 8;
      b.style.left = Math.max(12, Math.min(r.left, (root.innerWidth || 400) - b.offsetWidth - 12)) + "px";
      b.style.top = (below ? r.bottom + 14 : Math.max(8, r.top - 14 - bh)) + "px";
      b.dataset.side = below ? "below" : "above";
    };
    const step = () => {
      const s0 = TOUR[at];
      this.el.dataset.way = s0.w; // the page takes this way's colour behind the dimming
      if (lit) lit.remove();
      lit = chips.cloneNode(true); lit.classList.add("ru-tourlit"); lit.setAttribute("aria-hidden", "true");
      lit.querySelectorAll("[aria-checked]").forEach((x) => x.setAttribute("aria-checked", String(x.dataset.way === s0.w)));
      lit.querySelectorAll(".ru-clockmenu").forEach((m) => m.remove());
      const name = s0.w === "real" ? tx("Quiz") : s0.w === "classic" ? tx("Rank") : tx("Rush");
      const last = at === TOUR.length - 1;
      const nb = h("section", { class: "ru-tourcard", "data-w": s0.w },
        h("p", { class: "hd" }, h("b", { text: name }), h("span", { class: "n", text: (at + 1) + "/" + TOUR.length })),
        demo(s0.w),
        h("p", { class: "ln", text: s0.line() }), s0.sub ? h("p", { class: "sb", text: s0.sub() }) : null,
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": last ? "tour-done" : "tour-next", text: last ? tx("Got it") : tx("Next"), onclick: () => { if (last) done(); else { at++; step(); } } }));
      if (bubble) bubble.replaceWith(nb); else ov.append(nb);
      bubble = nb; ov.append(lit);
      place(); requestAnimationFrame(place);
      const btn = nb.querySelector(".ru-btn"); if (btn) btn.focus({ preventScroll: true });
    };
    ov.append(h("button", { class: "ru-tourskip", type: "button", "data-act": "tour-skip", text: tx("Skip"), onclick: done }));
    this.el.append(ov);
    root.addEventListener("resize", place);
    document.addEventListener("keydown", key, true);
    step();
  };

  // ---- today's game: one game for everyone, Rank, one tap (D4) ---------------------------------------------------------
  App.prototype.todayCard = function () {
    const day = E.utcDay(), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
    const result = this.st.get("daily:" + day, null), going = !result && this.dailyGoing(day, deck);
    const score = result ? (result.length ? tx("{a} of {b}", { a: result.score, b: result.length }) : tx("{n} right", { n: result.score })) : null;
    const ends = deck.top && deck.bottom ? h("p", { class: "ends" }, h("span", { text: deck.top }), icon("M3 12h17M15 6.5l5.5 5.5-5.5 5.5", 13, "currentColor", 2.8), h("span", { text: deck.bottom })) : null;
    const play = () => (going ? this.start(deck, true, { level: going }) : this.playDaily("classic", "climb", false));
    return h("section", { class: "ru-today2" + (result ? " done" : ""), "aria-label": tx("Today's game"), style: this.picStyle(null, deck.id) },
      h("span", { class: "ghost", "aria-hidden": "true", text: String(no) }),
      h("p", { class: "kick" }, h("b", { text: tx("Today") }), h("span", { text: tx("No. {n}", { n: no }) }), h("span", { text: tx("Rank") })),
      h("h3", { class: "nm", text: deck.name }), ends,
      result
        ? h("div", { class: "act" }, h("p", { class: "sc", text: score }),
            h("button", { class: "ru-btn ru-todaykey", type: "button", "data-act": "daily-share", onclick: (e) => this.share(this.dailyShare(no, deck, result), e.currentTarget) }, icon(PATH.share, 18, "currentColor", 2.6), h("span", { text: tx("Share") })))
        : h("div", { class: "act" }, h("button", { class: "ru-btn ru-todaykey", type: "button", "data-play": "daily", "aria-label": tx("Play today's game: {deck}", { deck: deck.name }), onclick: play },
            h("span", { text: going ? tx("Continue") : tx("Play") }), icon(PATH.next, 14, "currentColor", 3))),
      this.friendsPlayed ? this.friendsPlayed() : null);
  };

  // ---- the yellow box, always (D1e) -------------------------------------------------------------------------------------
  // A friend's score waiting for you (src/friends.js fills challengeWaiting once friends send results back); with none,
  // his photo and a made-up score in a category this player likes, in the way they have chosen.
  App.prototype.madeUpScore = function () {
    const f = this.favs(), w = this.way(), day = E.utcDay();
    const fromTopic = f.t.map((k) => this.topicList().find((t) => t.key === k)).filter(Boolean).map((t) => t.decks[0]);
    // Round 30 after (his words): a music category for the high score, not calories or the player's own picks
    const music = ["spotifylisteners", "spotifyfollowers", "albumsales", "streams"].map((id) => this.deckById(id)).filter(Boolean)[0];
    const dk = music || f.c.map((id) => this.deckById(id)).filter(Boolean)[0] || fromTopic[0] || this.decks[0];
    const n = E.hash("skala:yellow:" + day + ":" + dk.id + ":" + w);
    const score = w === "real" ? 7 + (n % 2) : w === "classic" ? 12 + (n % 5) : this.rushClock() === "inf" ? 14 + (n % 5) : 16 + (n % 6);
    return { name: ME.name, pic: ME.pic, score: score, deck: dk, way: w, madeUp: true };
  };
  App.prototype.yellowBox = function () {
    const c = this.challengeWaiting() || this.madeUpScore();
    const wayName = c.way === "real" ? tx("Quiz") : c.way === "classic" ? tx("Rank") : tx("Rush");
    const face = c.pic ? h("img", { class: "face", src: c.pic, alt: "", decoding: "async" }) : h("span", { class: "face ini", text: (c.name || "?").slice(0, 1).toUpperCase() });
    return h("section", { class: "ru-yellow", "aria-label": tx("Waiting for you"), "data-made-up": c.madeUp ? "true" : null },
      face,
      h("div", { class: "tx" }, h("b", { text: c.madeUp ? tx("High score {n}", { n: c.score }) : tx("{name} got {n}", { name: c.name, n: c.score }) }), h("small", { text: (c.deck ? c.deck.name : c.deckName || tx("Mix")) + " \u00B7 " + wayName })),
      h("button", { class: "ru-btn ru-beat", type: "button", "data-act": "beat-it", onclick: (e) => this.beatIt(c, e.currentTarget) }, tx("Beat it")));
  };
  App.prototype.beatIt = function (c, from) {
    const beat = { beat: c.score, beatName: c.name, madeUp: !!c.madeUp };
    if (c.go) { c.go(); return; }
    this.zoom(from, () => {
      if (c.way === "real" && this.realGame) this.realGame(Object.assign({ deck: c.deck }, beat));
      else if (c.way === "classic") this.start(c.deck, false, { challenge: { score: c.score, name: c.name, madeUp: !!c.madeUp } });
      else this.tot(Object.assign({ deck: c.deck }, beat));
    });
  };

  // ---- the challenge loop (D5a): a result goes back to whoever sent the challenge -----------------------------------------
  // Each device has an inbox: a random code, nothing else about the player. A challenge link carries it and the sender's
  // first name; whoever finishes that game sends their score there (supabase/migrations/..._round29_challenges.sql).
  App.prototype.inbox = function () {
    let b = this.st.get("inbox", "");
    if (!/^[a-z0-9]{10}$/.test(b)) { b = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 10).padEnd(10, "0"); this.st.set("inbox", b); }
    return b;
  };
  App.prototype.fromParams = function () {
    if (!this.cloud) return {};
    const fn = (this.myName ? this.myName() : "").trim().slice(0, 20);
    return { by: this.inbox(), fn: fn || null };
  };
  const goodBy = (v) => (v && /^[a-z0-9]{6,16}$/.test(v) ? v : null);
  const goodName = (v) => { const t = String(v || "").replace(/[\u0000-\u001F<>]/g, "").trim().slice(0, 20); return t || null; };
  T._.goodBy = goodBy; T._.goodName = goodName;
  App.prototype.sendBack = function (by, way, score, x) {
    by = goodBy(by);
    if (!this.cloud || !by || by === this.inbox()) return;
    x = x || {};
    this.cloud.rpc("post_challenge", { inbox: by, dev: this.dev(), name: (this.myName ? this.myName() : "") || "", back: this.inbox(), way: way, deck: x.deck || "all",
      seed: x.seed || 0, code: x.code || "", rg: x.rg || "w", score: score, beat: x.beat === undefined || x.beat === null ? null : x.beat });
  };
  App.prototype.loadChallenges = async function (force) {
    if (!this.cloud) return;
    if (!force && this.chAt && Date.now() - this.chAt < 60000) return;
    this.chAt = Date.now();
    const r = await this.cloud.rpc("my_challenges", { inbox: this.inbox(), dev: this.dev() }); // Round 30: with the device, so a blocked sender never shows
    if (!r || !r.ok || !Array.isArray(r.data)) return;
    const before = JSON.stringify(this.st.get("chIn", []));
    if (JSON.stringify(r.data) === before) return;
    this.st.set("chIn", r.data);
    const y = this.el.querySelector(".ru-yellow"); if (y) y.replaceWith(this.yellowBox());
    const w = this.el.querySelector(".ru-fwait"); if (w) w.replaceWith(this.waitingSection());
  };
  App.prototype.challengesWaiting = function () {
    const done = new Set(this.st.get("chDone", []));
    return (this.st.get("chIn", []) || []).filter((x) => x && !done.has(x.id) && (x.way === "classic" ? x.code : x.seed)).map((x) => {
      const deck = x.deck && x.deck !== "all" ? this.deckById(x.deck) : null;
      return { id: x.id, key: x.key, name: goodName(x.name) || tx("A friend"), score: x.score, deck: deck, deckName: deck ? deck.name : tx("Mix"), way: x.way === "survival" ? "rush" : x.way, go: () => this.answerChallenge(x) };
    });
  };
  App.prototype.challengeWaiting = function () { return this.challengesWaiting()[0] || null; };
  // Beat it: the same game the friend played, their score to beat, and the answer goes back to them.
  App.prototype.answerChallenge = function (x) {
    this.st.set("chDone", [x.id].concat(this.st.get("chDone", [])).slice(0, 100));
    const deck = x.deck && x.deck !== "all" ? this.deckById(x.deck) : null, name = goodName(x.name) || tx("A friend"), by = goodBy(x.back);
    if (x.way === "classic") {
      const c = this.readChallenge(x.code);
      if (c) { c.score = x.score; c.name = name; c.by = by; c.code = x.code; this.start(c.stops[0].deck, false, { mode: "challenge", level: c.level, order: c.stops[0].order, challenge: c }); }
      return;
    }
    if (x.way === "real" && this.realGame) { this.realGame({ seed: +x.seed, deck: deck, rg: x.rg, beat: x.score, beatName: name, by: by }); return; }
    this.tot({ seed: +x.seed, deck: deck, rg: x.rg, surv: x.way === "survival", beat: x.score, beatName: name, by: by });
  };
  // Friends' "Waiting for you": every result not yet answered; with none, today's game to send.
  App.prototype.waitingSection = function () {
    const list = this.challengesWaiting().slice(0, 5);
    const wayName = (w) => (w === "real" ? tx("Quiz") : w === "classic" ? tx("Rank") : tx("Rush"));
    const body = list.length
      ? h("div", { class: "ru-card ru-rows" }, list.map((c) => h("div", { class: "ru-row ru-wrow" },
          h("span", { class: "face ini", "aria-hidden": "true", text: c.name.slice(0, 1).toUpperCase() }),
          h("span", { class: "tx" }, h("b", { text: tx("{name} got {n}", { name: c.name, n: c.score }) }), h("small", { text: c.deckName + " \u00B7 " + wayName(c.way) })),
          h("button", { class: "ru-btn ru-beat", type: "button", "data-act": "beat-it", onclick: () => c.go() }, tx("Beat it")))),
          // Round 30: Report and Block for the names here (the first names friends typed)
          this.safety ? this.safety("name", list.map((c) => c.id).join(",").slice(0, 40), list, () => this.loadChallenges(true)) : null)
      : h("div", { class: "ru-wempty" }, h("b", { text: tx("Send today's game") }), h("small", { text: tx("When a friend plays it, their score shows here") }),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send-today", onclick: (e) => this.shareText(tx("Can you beat me?"), this.linkWith(Object.assign({ p: "today" }, this.fromParams())), e.currentTarget, "today") }, tx("Send")));
    return h("section", { class: "ru-fwait", "aria-label": tx("Waiting for you") }, h("div", { class: "ru-lbl" }, h("h2", { text: tx("Waiting for you") }), h("i", { "aria-hidden": "true" })), body);
  };

  // ---- Play ---------------------------------------------------------------------------------------------------------
  App.prototype.home = function () {
    if (!this.st.get("favsAsked", false)) { this.welcome(); return; }
    // His ruling (14 Nov 2026): "cursor/highlight will always be on Rush from the start". Each visit opens on Rush; a way
    // picked during the visit stays picked until the next one.
    if (!this.wayOpened) { this.wayOpened = true; this.st.set("way", "rush"); }
    this.homeWide = (this.el.clientWidth || 400) >= 1120;
    const f = this.favs(), topics = this.topicList(), seen = new Set();
    const topicShelves = f.t.map((k) => topics.find((t) => t.key === k)).filter(Boolean).map((t) => this.shelf({ key: "t:" + t.key, title: t.name, heart: true, decks: t.decks, all: () => this.topic(t.key) }));
    const mine = f.c.map((id) => this.deckById(id)).filter(Boolean);
    const recent = (this.st.get("recent", []) || []).map((id) => this.deckById(id)).filter(Boolean).slice(0, 8);
    const fresh = this.decks.filter((dk) => this.isNew(dk));
    const row = (act, d, text, go) => h("button", { class: "ru-hrow", type: "button", "data-act": act, onclick: go },
      icon(d, 22, "currentColor", 2.3), h("span", { text: text }), icon(PATH.next, 16, "currentColor", 2.6));
    this.page("home", "play", [
      h("div", { class: "ru-homecol ru-play" },
        h("header", { class: "ru-top ru-hometop" },
          h("h1", { class: "ru-brand" }, h("span", { class: "ru-brand-mark" }, bars()), h("span", { class: "ru-brand-tx" }, h("span", { class: "nm", text: this.o.title }))),
          h("div", { class: "ru-top-end" }, h("button", { class: "ru-lang", type: "button", "data-act": "language", "aria-label": tx("Language"), title: tx("Language"), onclick: () => this.langSheet() }, flag(I.flagOf(I.lang), 28)),
            this.streakPill ? this.streakPill() : null)),
        this.o.daily ? this.todayCard() : null,
        this.yellowBox(),
        this.wayChips(),
        // Round 30 after (his words): the mix of every topic just below the modes
        h("div", { class: "ru-hlist ru-mixrow" }, row("mix", PATH.dice, tx("Mix of every topic"), () => this.playMix())),
        this.carryCard() ? h("div", { class: "ru-carrywrap" }, this.carryCard()) : null,
        topicShelves,
        this.shelf({ key: "mine", title: tx("Your categories"), heart: true, decks: mine }),
        h("section", { class: "ru-shelfsec", "data-shelf": "topics", "aria-label": tx("All topics") },
          h("div", { class: "ru-lbl" }, h("h2", { text: tx("All topics") }), h("i", { "aria-hidden": "true" }),
            h("button", { class: "ru-lbllink", type: "button", "data-act": "topics", onclick: () => this.topics() }, tx("Search"), icon(PATH.next, 14, "currentColor", 2.8))),
          h("div", { class: "ru-tcolls" }, topics.map((t) => this.topicTile(t)))))
    ]);
    seen.clear();
    this.fitCards();
    this.loadChallenges();
    if (this.afterHome) this.afterHome();
    if (this.coachDue("tour1")) this.tourSoon();
    else if (this.askDownloadNow()) setTimeout(() => { if (this.el.dataset.state === "home" && !this.el.querySelector(".ru-overlay") && !this.el.querySelector(".ru-consent") && !this.el.querySelector(".ru-tour")) this.downloadAsk(); }, 900);
  };
  App.prototype.fitCards = function () {
    const run = () => {
      this.el.querySelectorAll(".ru-ccard .nm").forEach((n) => fitName(n, 8.5));
      this.el.querySelectorAll(".ru-tcoll .nm").forEach((n) => fitName(n, 9));
      this.el.querySelectorAll(".ru-yellow .tx b, .ru-yellow .tx small").forEach((n) => fitName(n, 10.5)); // a long Dutch word on a 320 phone
      this.el.querySelectorAll(".ru-today2 .nm").forEach((n) => fitName(n, 20)); // two lines allowed, then smaller
    };
    run(); requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };

  // ---- a topic's page: its collage and heart at the top, the way chips, its categories with hearts ------------------------
  App.prototype.topic = function (key) {
    const t = this.topicList().find((x) => x.key === key);
    if (!t) { this.home(); return; }
    this.topicNow = key;
    this.page("topic", "play", [
      h("header", { class: "ru-top ru-subtop ru-tophead" }, T._.roundButton("back", tx("Back"), PATH.back, () => this.home()), h("h1", { class: "ru-page-title", text: t.name }),
        this.heartBtn("t", t.key, t.name, { cls: "big" })),
      h("div", { class: "ru-tband2" }, this.collage(t), h("span", { class: "shade", "aria-hidden": "true" }), h("p", { class: "ct", text: tx("{n} categories", { n: I.num(t.decks.length) }) }), h("b", { class: "nm", text: t.name })),
      this.wayChips(() => this.topic(key)),
      h("div", { class: "ru-cgrid", "data-topic": key }, t.decks.map((dk) => this.catCard(dk)))
    ]);
    this.fitCards();
  };
  // Every topic, a mix of all of them, and a search over every category.
  App.prototype.categoryGrid = function () {
    const cards = this.groups().flatMap((g) => g.decks).map((dk) => this.catCard(dk, { find: true }));
    const empty = h("p", { class: "ru-empty", role: "status" });
    const el = h("div", { class: "ru-regions ru-cgrid" }, cards, empty);
    const filter = (q) => {
      q = (q || "").trim().toLowerCase();
      let shown = 0;
      cards.forEach((b) => { const ok = !q || b.dataset.find.indexOf(q) >= 0; b.hidden = !ok; if (ok) shown++; });
      empty.textContent = shown ? "" : tx("No category matches “{q}”", { q: q });
    };
    return { el: el, filter: filter };
  };
  App.prototype.topics = function () {
    this.topicNow = null;
    const f = this.find || (this.find = { q: "", open: false });
    const grid = this.categoryGrid();
    const tiles = h("div", { class: "ru-tcolls" }, this.topicList().map((t) => this.topicTile(t)));
    const mix = h("button", { class: "ru-hrow ru-mixrow", type: "button", "data-act": "mix", onclick: () => this.playMix() },
      icon(PATH.dice, 22, "currentColor", 2.3), h("span", { text: tx("Mix of every topic") }), icon(PATH.next, 16, "currentColor", 2.6));
    const show = (q) => { f.q = q; grid.filter(q); grid.el.hidden = !q.trim(); tiles.hidden = mix.hidden = !!q.trim(); };
    const search = h("input", { type: "search", class: "ru-search-in", enterkeyhint: "search", autocomplete: "off", placeholder: tx("Search {cats}", { cats: T._.plural(this.decks.length, "category", "categories") }), "aria-label": tx("Search categories"),
      oninput: (e) => show(e.target.value) });
    search.value = f.q;
    this.page("topics", "play", [
      T._.pageHead(tx("All topics"), () => this.home()),
      h("label", { class: "ru-search" }, icon(PATH.search, 18, "currentColor", 2.4), search),
      this.wayChips(() => this.topics()),
      mix, tiles, grid.el
    ]);
    show(f.q || "");
    this.fitCards();
  };

  // ---- the first pick (D1b) -------------------------------------------------------------------------------------------
  // Topics in the order this region knows them; then every category, the most common first.
  const ONB_TOPICS = { in: ["pack:cricket", "Film and TV", "Food and drink", "Sport", "Music", "World", "pack:bollywood"], other: ["World", "Sport", "pack:football", "Film and TV", "Nature and science", "Music", "Food and drink"] };
  App.prototype.welcome = function () {
    const topics = this.topicList(), order = ONB_TOPICS[this.region() === "in" ? "in" : "other"];
    const tlist = order.map((k) => topics.find((t) => t.key === k)).filter(Boolean).concat(topics.filter((t) => order.indexOf(t.key) < 0));
    const cats = byEase(this.decks.slice(), this.region());
    // Someone who has played already starts with what they play most (his words: "existing players pre-hearted from their
    // most played"), at most three.
    const count = {};
    this.history().forEach((x) => { if (x && x.d && x.d !== "all" && this.deckById(x.d)) count[x.d] = (count[x.d] || 0) + 1; });
    const most = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, FAV_MAX);
    const was = this.favs(), chosen = new Set(was.t.map((k) => "t:" + k).concat(was.c.map((k) => "c:" + k)).concat(was.t.length || was.c.length ? [] : most.map((id) => "c:" + id)));
    const pick = {
      has: (k) => chosen.has(k),
      toggle: (k, on) => {
        if (on && chosen.size >= FAV_MAX) { this.toast(tx("Up to {n} for now", { n: FAV_MAX }), 1800); buzz([20, 30, 20]); return false; }
        if (on) chosen.add(k); else chosen.delete(k);
        this.el.querySelectorAll('[data-fav="' + k + '"]').forEach((b) => { b.setAttribute("aria-pressed", String(on)); const c = b.closest("[data-fav-card]"); if (c) c.classList.toggle("fav", on); });
        count1();
        return true;
      }
    };
    const counter = h("span", { class: "ru-onbcount", "aria-live": "polite" });
    const count1 = () => { counter.textContent = tx("{a} of {b}", { a: chosen.size, b: FAV_MAX }); };
    const done = () => {
      const t = [], c = [];
      chosen.forEach((k) => { const [kind, key] = [k.slice(0, 1), k.slice(2)]; (kind === "t" ? t : c).push(key); });
      this.st.set("favs", { t: t, c: c });
      this.st.set("favsAsked", true);
      this.home();
    };
    // A card here hearts (it doesn't play): tapping the photo is the same as tapping its heart.
    const tapHeart = (sel) => () => { const b = this.el.querySelector(sel); if (b) b.click(); };
    this.page("welcome", null, [
      h("div", { class: "ru-onb" },
        h("header", { class: "ru-top ru-onbtop" },
          h("h1", { class: "ru-brand" }, h("span", { class: "ru-brand-mark" }, bars()), h("span", { class: "ru-brand-tx" }, h("span", { class: "nm", text: this.o.title }))),
          h("button", { class: "ru-skip", type: "button", "data-act": "skip", onclick: () => { this.st.set("favsAsked", true); this.home(); } }, tx("Skip"))),
        h("h2", { class: "ru-onbtitle" }, h("span", { text: tx("Pick your favourites") }), counter),
        h("p", { class: "ru-onbnote" }, h("span", { class: "ic", "aria-hidden": "true" }, heartSvg()), h("span", { text: tx("You can change what Play shows anytime: tap the heart on any topic or category") })),
        h("div", { class: "ru-lbl" }, h("h2", { text: tx("Topics") }), h("i", { "aria-hidden": "true" })),
        h("div", { class: "ru-tcolls three" }, tlist.map((t) => this.topicTile(t, { pick: pick, onTap: () => tapHeart('.ru-tcoll [data-fav="t:' + t.key + '"]')() }))),
        h("div", { class: "ru-lbl" }, h("h2", { text: tx("Categories") }), h("i", { "aria-hidden": "true" })),
        h("div", { class: "ru-cgrid three" }, cats.map((dk) => this.catCard(dk, { pick: pick, noBest: true, size: "sq", onTap: () => tapHeart('.ru-ccard [data-fav="c:' + dk.id + '"]')() }))),
        h("div", { class: "ru-onbdock" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "start", text: tx("Start playing"), onclick: done })))
    ]);
    count1();
    this.fitCards();
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
