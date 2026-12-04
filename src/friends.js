/* Skala — playing the game with friends (his note, 9 Nov 2026: "the existing game modes ... play them with a friend.
 * They could send an invite link for the game and play"). Load after more.js.
 *
 *   A room is one game: a mode, a category, a difficulty and a seed. The seed deals the same tiles to everyone, so
 *   friends can play at the same moment and watch each other's scores, or later and land on the same results list.
 *   The server (supabase/migrations/20261109000000_rooms.sql) keeps first names and scores for 7 days, nothing else.
 * Names typed by players are only ever set with textContent. */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._) throw new Error("Skala: load more.js before friends.js");
  const { App, h, icon, PATH, CROSS, TICK, LEVEL_NAMES, WAYS, segment, setting, win, pageHead, refill, tx, rich, plural } = T._;

  const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
  const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i: easy to read out
  function newCode() {
    const a = new Uint32Array(6);
    if (root.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 4294967295); });
    return Array.from(a, (x) => LETTERS[x % LETTERS.length]).join("");
  }
  const COLOURS = ["#5B3FE0", "#BF6510", "#12806A", "#C2336B", "#1F6FD1", "#7A47C2", "#8A6A00", "#B23A2E"];
  const MOST = 6; // players on one phone
  const LEFT_AFTER = 180; // seconds without a word from a game: they've gone

  const first = (name) => (Array.from(String(name || "?").trim())[0] || "?").toLocaleUpperCase();
  function avatar(name, i, cls) { return h("span", { class: "ru-av" + (cls ? " " + cls : ""), style: "background:" + COLOURS[i % COLOURS.length], "aria-hidden": "true" }, first(name)); }
  const scoreWords = (n, mode) => (mode === "tot" ? tx("{n} in a row", { n: n }) : tx("{n} right", { n: n }));

  App.prototype.roomDeckName = function (mode, deck) {
    if (deck === "all") return mode === "classic" ? tx("World Tour") : tx("Mix");
    const d = this.deckById(deck);
    return d ? d.name : deck;
  };
  const deckArt = (mode, deck) => win(deck === "all" ? (mode === "classic" ? "tour" : "mix") : deck, 52);
  App.prototype.roomLine = function (mode, level) { return [T._.wayName(mode), LEVEL_NAMES[level]].join(" · "); };
  App.prototype.gameCardEl = function (v) {
    return h("div", { class: "ru-gamecard" }, deckArt(v.mode, v.deck), h("div", { class: "tx" }, h("b", { text: this.roomDeckName(v.mode, v.deck) }), h("small", { text: this.roomLine(v.mode, v.level) })));
  };
  App.prototype.roomLink = function (code, mode, deck, name) { return this.linkWith({ room: code, m: mode, cat: deck, n: name }); };
  App.prototype.inviteText = function (mode, deck) { return deck === "all" && mode !== "classic" ? tx("Mixed trivia: who gets more right?") : tx("{game} trivia: who gets more right?", { game: this.roomDeckName(mode, deck) }); };
  const shareCopies = () => !((root.TriviwNative && root.TriviwNative.on) || (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches));

  // ---- starting one: the sheet behind "With a friend" ------------------------------------------------

  App.prototype.pickDeckFor = function () {
    const recent = this.st.get("recent", []).map((id) => this.deckById(id)).filter(Boolean);
    const mix = this.soloMix();
    return (recent[0] || mix[Math.floor(Math.random() * mix.length)]).id;
  };
  // `o`: what the category sheet had chosen (a mode, a category), else the last ones played.
  App.prototype.together = function (o) {
    o = o || {};
    // Rush first, always (Round 23).
    const c = { mode: o.mode === "classic" ? "classic" : "rush", deck: o.deck || this.pickDeckFor(), level: "normal", picking: false, name: this.myName(), err: "" }; // Round 29: a room deals everyone the same game; the climb moves with each player's answers, so rooms play Medium
    let close;
    const panel = h("section", { class: "ru-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-tg-title" });
    const head = (title, back) => h("div", { class: "hd" },
      back ? h("button", { class: "ru-plain x", type: "button", "data-act": "back", "aria-label": tx("Back"), onclick: back }, icon(PATH.back, 20, "currentColor", 2.6)) : null,
      h("h3", { id: "ru-tg-title", text: title, style: back ? "flex:1" : null }),
      h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3)));
    const send = () => {
      const name = c.name.trim().slice(0, 20);
      if (!name) { c.err = tx("Type your first name"); draw(); const b = panel.querySelector("input"); if (b) b.focus(); return; }
      this.st.set("fname", name);
      const code = newCode(), seed = newSeed(), link = this.roomLink(code, c.mode, c.deck, name);
      // The link is made here, so the share sheet can open at once: phones only allow it straight after a tap.
      const made = this.cloud.rpc("create_room", { code: code, mode: c.mode, deck: c.deck, level: c.level, seed: seed, dev: this.dev(), name: name });
      this.shareText(this.inviteText(c.mode, c.deck), link, null, "room");
      this.note("play", "room", c.mode);
      made.then((r) => {
        if (r.ok) { close(); this.roomPage(r.data, { sent: true }); return; }
        c.err = tx("Couldn't connect, try again"); draw();
      });
    };
    const pickList = () => {
      const row = (id, name, art, onpick) => h("button", { class: "ru-pickrow", type: "button", "data-deck": id, "aria-pressed": String(id === c.deck), onclick: onpick }, art, h("span", { class: "nm", text: name }), id === c.deck ? icon(TICK, 20, "currentColor", 3.2) : null);
      const choose = (id) => () => { c.deck = id; c.picking = false; draw("pick"); };
      return [
        head(tx("Category"), () => { c.picking = false; draw("pick"); }),
        h("div", { class: "ru-picklist" },
          row("all", this.roomDeckName(c.mode, "all"), win(c.mode === "classic" ? "tour" : "mix", 40), choose("all")),
          this.groups().map((g) => g.decks.map((d) => row(d.id, d.name, win(d.id, 40), choose(d.id)))))
      ];
    };
    const draw = (focus) => {
      if (c.picking) { refill(panel, pickList()); return; }
      const nameBox = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: tx("Your first name"), "aria-label": tx("Your first name"), autocomplete: "given-name", autocapitalize: "words", oninput: (e) => { c.name = e.target.value; } });
      nameBox.value = c.name;
      refill(panel,
        h("div", { class: "grab", "aria-hidden": "true" }),
        head(tx("Play with friends"), o.back ? () => { close(); o.back(); } : null),
        // Friends play Rush or Rank (Round 27's ways to play are for one player: his rule, single player first).
        setting(tx("Mode"), null, segment(tx("Mode"), ["rush", "classic"].map((k) => [k, WAYS[k].name]), c.mode, (m) => { c.mode = m; draw("seg"); })),
        setting(tx("Category"), null, h("button", { class: "ru-pickrow on", type: "button", "data-act": "pick", onclick: () => { c.picking = true; draw(); } }, deckArt(c.mode, c.deck), h("span", { class: "nm", text: this.roomDeckName(c.mode, c.deck) }), h("span", { class: "ch", text: tx("Change") }))),
        setting(tx("Your first name"), null, nameBox),
        c.err ? h("p", { class: "ru-err", role: "status", text: c.err }) : null,
        h("button", { class: "ru-btn ru-btn-primary ru-sheetgo", type: "button", "data-act": "send-invite", text: tx("Send invite"), onclick: send }));
      if (focus === "seg" && !this.pointer) { const b = panel.querySelector('[role="radio"][aria-checked="true"]'); if (b) b.focus({ preventScroll: true }); }
      if (focus === "pick" && !this.pointer) { const b = panel.querySelector('[data-act="pick"]'); if (b) b.focus({ preventScroll: true }); }
    };
    draw();
    close = this.overlay(panel, null, false);
  };

  // ---- the room ---------------------------------------------------------------------------------------

  App.prototype.stopRoomPoll = function () { clearInterval(this.roomTimer); this.roomTimer = 0; };
  App.prototype.dropRoom = function () { this.stopRoomPoll(); this.room = null; this.roomChips = null; this.roomList = null; };
  const basePage = App.prototype.page;
  App.prototype.page = function (state) {
    if (state !== "room") this.dropRoom();
    return basePage.apply(this, arguments);
  };
  App.prototype.roomEvery = function (ms, fn) {
    this.stopRoomPoll();
    let busy = false;
    this.roomTimer = setInterval(async () => {
      if (busy || document.hidden) return;
      busy = true;
      try { await fn(); } finally { busy = false; }
    }, ms);
  };
  App.prototype.roomRemember = function (v) {
    const list = this.st.get("rooms", []).filter((x) => x.c !== v.code);
    this.st.set("rooms", [{ c: v.code, m: v.mode, d: v.deck, at: Date.now() }].concat(list).slice(0, 5));
  };
  const finished = (p) => p.state === "done" || p.state === "left" || (p.state === "playing" && p.idle > LEFT_AFTER);

  // Everyone in the room, by the order they came in; once it's being played, how each is doing.
  App.prototype.waitingList = function (v) {
    const status = (p) => (p.state === "done" ? scoreWords(p.score, v.mode) : p.state === "left" ? tx("Left") : p.state === "playing" ? (p.idle > LEFT_AFTER ? tx("Left") : tx("Playing")) : tx("Ready"));
    const rows = v.players.map((p, i) => h("div", { class: "row" }, avatar(p.name, i), h("span", { class: "n", text: p.me ? tx("{name} (you)", { name: p.name }) : p.name }), h("span", { class: "s", text: status(p) })));
    const more = v.joined && v.players.length < 2 ? h("div", { class: "row wait" }, h("span", { class: "ru-av none", "aria-hidden": "true" }, "?"), h("span", { class: "n", text: tx("Waiting for friends") })) : null;
    return h("div", { class: "ru-players" }, rows, more);
  };
  /* The room's page: who's in, and what you can do. It keeps itself up to date, and when whoever made the room presses
   * Start, everyone waiting begins together. */
  App.prototype.roomPage = function (v, opts) {
    const o = opts || {};
    this.room = { code: v.code, mode: v.mode, deck: v.deck, level: v.level, seed: v.seed, view: v };
    if (v.joined) this.roomRemember(v);
    const me = v.players.find((p) => p.me);
    const over = !!me && finished(me) && me.state !== "playing";
    if (over) { this.roomResultsPage(v); return; }
    const err = h("p", { class: "ru-err", role: "status" });
    const inviteBtn = () => h("button", { class: "ru-btn", type: "button", "data-act": "invite-more", text: o.sent && shareCopies() ? tx("Link copied") : tx("Invite more friends"),
      onclick: (e) => this.shareText(this.inviteText(v.mode, v.deck), this.roomLink(v.code, v.mode, v.deck, me ? me.name : v.host), e.currentTarget, "room") });
    const nameBox = !v.joined ? this.nameBox(tx("Your first name"), tx("Your first name")) : null;
    if (nameBox) nameBox.classList.add("ru-in-card");
    const join = async (btn) => {
      const name = nameBox.value.trim().slice(0, 20);
      if (!name) { err.textContent = tx("Type your first name"); nameBox.focus(); return; }
      btn.disabled = true;
      const r = await this.cloud.rpc("join_room", { code: v.code, dev: this.dev(), name: name });
      btn.disabled = false;
      if (!r.ok) { err.textContent = r.error === "taken" ? tx("Someone here already has that name") : r.error === "full" ? tx("This game is full") : tx("Couldn't connect, try again"); return; }
      this.st.set("fname", name);
      this.roomRemember(r.data);
      if (r.data.started) this.roomGo(r.data); else this.roomPage(r.data);
    };
    const actions = !v.joined
      ? [h("button", { class: "ru-btn ru-btn-primary ru-roomgo", type: "button", "data-act": "join", text: tx("Join and play"), onclick: (e) => join(e.currentTarget) })]
      : v.mine && !v.started
        ? [h("button", { class: "ru-btn ru-btn-primary ru-roomgo", type: "button", "data-act": "room-start", text: tx("Start"), onclick: async (e) => {
            const b = e.currentTarget; b.disabled = true;
            const r = await this.cloud.rpc("start_room", { code: v.code, dev: this.dev() });
            b.disabled = false;
            if (!r.ok) { err.textContent = tx("Couldn't connect, try again"); return; }
            this.roomCount(r.data);
          } }), inviteBtn()]
        : [v.started ? null : h("p", { class: "ru-roomwait", role: "status", text: tx("Waiting for {name} to start", { name: v.host }) }),
           h("button", { class: "ru-btn" + (v.started ? " ru-btn-primary ru-roomgo" : ""), type: "button", "data-act": "room-play", text: v.started ? tx("Play") : tx("Don't wait, play now"), onclick: () => this.roomGo(this.room.view) }), inviteBtn()];
    const list = this.waitingList(v);
    this.roomList = list;
    this.page("room", null, [
      h("div", { class: "ru-roomwrap" },
        pageHead(tx("Play with friends"), () => this.home()),
        !v.joined ? h("div", { class: "ru-x-banner ru-invited", text: tx("{name} invited you to play", { name: v.host }) }) : null,
        this.gameCardEl(v),
        list,
        nameBox,
        err,
        h("div", { class: "ru-roomend" }, actions),
        this.safety ? this.safety("room", v.code, (v.players || []).filter((x) => !x.me), () => this.friends()) : null)
    ]);
    const before = JSON.stringify(v);
    let last = before;
    this.roomEvery(1300, async () => {
      const r = await this.cloud.rpc("get_room", { code: v.code, dev: this.dev() });
      if (this.el.dataset.state !== "room" || !this.room || this.room.code !== v.code) return;
      // Round 30: gone while open (it ended, or someone here blocked you): the room's own "isn't available" page.
      if (!r.ok) { if (r.error === "gone") { this.stopRoomPoll(); this.openRoom(v.code); } return; }
      this.room.view = r.data;
      const now = JSON.stringify(r.data.players.map((p) => [p.name, p.state, p.score])) + r.data.started + r.data.joined;
      if (now === last) return;
      last = now;
      const fresh = this.waitingList(r.data);
      if (this.roomList && this.roomList.isConnected) { this.roomList.replaceWith(fresh); this.roomList = fresh; }
      // Report and Block follow who is in the room (Block names the other players).
      const sf = this.el.querySelector(".ru-roomwrap > .ru-safety, .ru-roomwrap > .ru-report"), nsf = this.safety ? this.safety("room", v.code, (r.data.players || []).filter((x) => !x.me), () => this.friends()) : null;
      if (sf && nsf) sf.replaceWith(nsf); else if (!sf && nsf) { const w = this.el.querySelector(".ru-roomwrap"); if (w) w.append(nsf); }
      // Whoever made it pressed Start: everyone waiting goes together.
      if (r.data.started && !v.started && r.data.joined) this.roomCount(r.data);
    });
  };
  // Three, two, one, then everyone's in.
  App.prototype.roomCount = function (v) {
    this.stopRoomPoll();
    this.room.view = v;
    if (this.reduce) { this.roomGo(v); return; }
    const num = h("span", { text: "3" }), box = h("div", { class: "ru-countdown", role: "status" }, num);
    this.el.append(box);
    let n = 3;
    this.tone(660, 110, 0.06, "sine");
    const step = setInterval(() => {
      n--;
      if (n <= 0) { clearInterval(step); box.remove(); if (this.room && this.room.code === v.code && this.el.dataset.state === "room") this.roomGo(v); return; }
      num.textContent = String(n);
      this.tone(660, 110, 0.06, "sine");
      num.style.animation = "none"; void num.offsetWidth; num.style.animation = "";
    }, 700);
  };
  App.prototype.openRoom = async function (code) {
    if (!/^[a-z0-9]{6}$/.test(code)) { this.home(); return; }
    this.page("room", null, [pageHead(tx("Play with friends"), () => this.home()), h("p", { class: "ru-sub", text: tx("Loading the game…") })]);
    const r = this.cloud ? await this.cloud.rpc("get_room", { code: code, dev: this.dev() }) : { ok: false, error: "offline" };
    if (this.el.dataset.state !== "room") return;
    if (r.ok && !this.roomDeckKnown(r.data)) r.ok = false, r.error = "gone";
    if (!r.ok) {
      this.page("room", null, [pageHead(tx("Play with friends"), () => this.home()),
        h("h2", { class: "ru-x-h", text: tx("This game isn't here") }),
        h("p", { class: "ru-sub", text: r.error === "gone" ? tx("It may have ended or the link was cut short") : tx("Couldn't connect, try again") }),
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "room-new", text: tx("Play with friends"), onclick: () => { this.home(); this.together(); } })]);
      return;
    }
    this.roomPage(r.data);
  };
  App.prototype.roomDeckKnown = function (v) { return v.deck === "all" || !!this.deckById(v.deck); };

  // ---- playing it ------------------------------------------------------------------------------------

  App.prototype.roomGo = function (v) {
    const r = this.room || {};
    Object.assign(r, { code: v.code, mode: v.mode, deck: v.deck, level: v.level, seed: v.seed, view: v, live: 0, liveTiles: 0 });
    this.room = r;
    this.playRoom(r);
    this.roomSend("playing");
    this.roomEvery(2500, () => this.roomSend("playing"));
  };
  // The same call for a room and for a turn on one phone: the seed deals the same tiles to everyone.
  App.prototype.playRoom = function (r) {
    const deck = r.deck === "all" ? null : this.deckById(r.deck);
    // Rush is the two cards against a clock (11 Nov 2026); a room made before then for the two-card game plays it too.
    if (r.mode === "rush" || r.mode === "tot") this.tot({ seed: r.seed, deck: deck, level: r.level, room: r });
    else if (!deck) this.startTour({ room: r, level: r.level, seed: r.seed });
    else this.start(deck, false, { mode: "room", level: r.level, rand: E.rng(r.seed), room: r });
  };
  // Where you are: the score, how many tiles you've placed, and every answer so far, right or wrong, in order.
  const bits = (m) => (m || []).map((ok) => (ok ? "1" : "0")).join("").slice(0, 500);
  App.prototype.roomNow = function () {
    const r = this.room;
    if (r.mode === "rush" || r.mode === "tot") return [r.live || 0, r.liveTiles || 0, bits(r.liveMarks)];
    const g = this.g;
    if (!g) return [0, 0, ""];
    const now = g.placements.map((p) => p.correct);
    if (this.mode === "tour") return [this.tour.right + g.score, this.tour.marks.length + g.placements.length, bits(this.tour.marks.concat(now))];
    return [g.score, g.placements.length, bits(now)];
  };
  App.prototype.roomSend = async function (state) {
    const r = this.room;
    if (!r || r.local) return null;
    const [score, tiles, path] = this.roomNow();
    const res = await this.cloud.rpc("room_update", { code: r.code, dev: this.dev(), state: state, score: score, tiles: tiles, path: path });
    if (res.ok && this.room === r) { r.view = res.data; this.roomDrawChips(); }
    return res;
  };
  // Everyone's score along the top of a game, yours first and the rest by how they're doing.
  App.prototype.roomStrip = function () {
    if (!this.room || this.room.local) return null;
    this.roomChips = h("div", { class: "ru-scores", "aria-label": tx("Scores") });
    this.roomDrawChips();
    return this.roomChips;
  };
  /* His pick, 10 Nov 2026: "Tiles climbing. The tiles should correspond to the right or wrong answers given."
   * Every answer is a tile: a right one in the next of the climbing colours, a wrong one dark with a cross.
   * During a game each player has a lane along the top (you, then up to three others, leaders first). */
  const CLIMB = ["#FFD23F", "#FFB02E", "#FF8A3D", "#FF6A5A", "#EE5AA0", "#B66DF0", "#6F8CFF", "#3FC1F2"];
  const tilesOf = (path) => { let up = 0; return String(path || "").split("").map((b) => (b === "1" ? { ok: true, col: CLIMB[up++ % CLIMB.length] } : { ok: false })); };
  const tileEl = (t) => h("i", { class: "t" + (t.ok ? "" : " no"), style: t.ok ? "background:" + t.col : null });
  const LANE_TILES = 12;
  App.prototype.roomDrawChips = function () {
    const r = this.room, box = this.roomChips;
    if (!r || !box || !r.view) return;
    const [mine, , path] = this.roomNow();
    const all = r.view.players.map((p, i) => ({ p: p, i: i, score: p.me ? mine : p.score, path: p.me ? path : p.path || "" }));
    const me = all.filter((x) => x.p.me), rest = all.filter((x) => !x.p.me).sort((a, b) => b.score - a.score);
    const shown = me.concat(rest).slice(0, 4), more = all.length - shown.length;
    box.replaceChildren.apply(box, shown.map((x) => h("div", { class: "ru-chipp ru-lane" + (x.p.me ? " me" : ""), "data-state": x.p.state },
      avatar(x.p.name, x.i), h("span", { class: "n", text: x.p.me ? tx("You") : x.p.name }),
      h("span", { class: "tl", "aria-hidden": "true" }, tilesOf(x.path).slice(-LANE_TILES).map(tileEl)),
      h("b", { text: String(x.score) }))).concat(more > 0 ? [h("span", { class: "ru-lanemore", text: tx("+{n} more", { n: more }) })] : []));
  };
  App.prototype.roomTouched = function () { if (this.room && !this.room.local) this.roomDrawChips(); };

  /* His pick B, 10 Nov 2026: the people you've played with, your record against each, and whether they've played today's
   * puzzle, with Nudge to send them today's link. The list comes from the rooms you've been in (friends_today). */
  App.prototype.friendsToday = async function (fresh) {
    if (!this.cloud) return [];
    const day = E.utcDay();
    if (!fresh && this.friendsCache && this.friendsCache.day === day && Date.now() - this.friendsCache.at < 30000) return this.friendsCache.list;
    const r = await this.cloud.rpc("friends_today", { dev: this.dev(), day: day });
    const list = r.ok && Array.isArray(r.data) ? r.data : [];
    this.friendsCache = { day: day, at: Date.now(), list: list };
    if (r.ok) this.st.set("hadFriends", list.length > 0);
    return list;
  };
  const recordText = (f) => f.name + " " + f.lost + " \u00b7 " + tx("You") + " " + f.won;
  App.prototype.friendsList = function () {
    const box = h("section", { class: "ru-friendlist", "aria-label": tx("Your friends"), hidden: true });
    this.friendsToday(true).then((list) => {
      if (!list.length || !box.isConnected) return;
      const rows = list.slice(0, 12).map((f, i) => h("div", { class: "row", "data-friend": f.key },
        avatar(f.name, i), h("span", { class: "tx" }, h("b", { text: f.name }), f.won + f.lost ? h("small", { text: recordText(f) }) : null),
        f.played ? h("span", { class: "ru-played", text: tx("Played today") })
          : h("button", { class: "ru-btn ru-btn-primary ru-poke", type: "button", "data-act": "nudge", text: tx("Nudge"), onclick: (e) => this.shareText(tx("Your turn: today's puzzle"), this.linkWith({ p: "today" }), e.currentTarget, "nudge") })));
      refill(box, h("div", { class: "ru-players" }, h("h2", { class: "ru-friends-h", text: tx("Your friends") }), rows));
      box.hidden = false;
    });
    return box;
  };
  /* Round 21 (14 Nov 2026, his pick "Show it, with Join"): which friends are in a room right now. A friend waiting in a
   * room that hasn't started can be joined; one playing shows as playing. Asked again every 8 seconds while the Friends
   * page is open (supabase/migrations/20261114000000_round21_presence.sql). */
  App.prototype.friendsNow = async function () {
    if (!this.cloud) return [];
    const r = await this.cloud.rpc("friends_now", { dev: this.dev() });
    return r.ok && Array.isArray(r.data) ? r.data : [];
  };
  /* Round 21, from the research (LinkedIn's games spread on one line, "N connections played today"): on today's card, how
   * many of your friends played today, their faces, a tap to the Friends page. Only for players who have friends here, so
   * nobody else's home asks the server for it. */
  App.prototype.friendsPlayed = function () {
    if (!this.cloud || !this.st.get("hadFriends", false)) return null;
    const box = h("button", { class: "ru-tfriends", type: "button", "data-act": "friends-played", hidden: true, onclick: () => this.friends() });
    this.friendsToday().then((list) => {
      const played = list.filter((f) => f.played);
      if (!played.length || !box.isConnected) return;
      refill(box, h("span", { class: "avs" }, played.slice(0, 3).map((f, i) => avatar(f.name, i))),
        h("span", { text: played.length === 1 ? tx("{name} played today", { name: played[0].name }) : plural(played.length, "friend played today", "friends played today") }));
      box.hidden = false;
    });
    return box;
  };
  // The people you play with, under the games table: each with what they're doing now, and one thing to do about it.
  App.prototype.friendsRow = function () {
    const box = h("section", { class: "ru-fpeople", "aria-label": tx("Your friends"), hidden: true });
    const draw = (list, now) => {
      if (!box.isConnected && box.dataset.drawn) return;
      const here = new Map(now.map((x) => [x.key, x]));
      // Friends in a room come first, then those who played today, then the rest.
      const rank = (f) => (here.has(f.key) ? (here.get(f.key).state === "waiting" ? 0 : 1) : f.played ? 2 : 3);
      const people = list.slice(0, 16).sort((a, b) => rank(a) - rank(b));
      now.forEach((x) => { if (!list.some((f) => f.key === x.key)) people.unshift({ key: x.key, name: x.name, won: 0, lost: 0 }); });
      if (!people.length) { box.hidden = true; return; }
      const chips = people.map((f, i) => {
        const n = here.get(f.key), rec = f.won + f.lost ? tx("You won {a} of {b}", { a: f.won, b: f.won + f.lost }) : "";
        const act = n && n.state === "waiting" && n.code
          ? h("button", { class: "ru-fact join", type: "button", "data-act": "join-friend", text: tx("Join"), onclick: () => this.openRoom(n.code) })
          : n ? h("span", { class: "ru-fstate live", text: tx("Playing now") })
            : f.played ? h("span", { class: "ru-fstate done", text: tx("Played today") })
              : h("button", { class: "ru-fact", type: "button", "data-act": "nudge", text: tx("Nudge"), onclick: (e) => this.shareText(tx("Your turn: today's puzzle"), this.linkWith({ p: "today" }), e.currentTarget, "nudge") });
        return h("div", { class: "ru-fchip" + (n ? " here" : ""), "data-friend": f.key }, h("span", { class: "av" }, avatar(f.name, i), n ? h("i", { class: "dot", "aria-hidden": "true" }) : null),
          h("b", { text: f.name }), rec ? h("small", { text: rec }) : null, act,
          // Round 28's look: the head-to-head as a results table's score, you first.
          f.won + f.lost ? h("span", { class: "hh", "aria-hidden": "true" }, String(f.won), h("i", { text: "\u2013" }), String(f.lost)) : null);
      });
      refill(box, h("h2", { class: "ru-label", text: tx("Your friends") }), h("div", { class: "ru-frow" }, chips));
      box.hidden = false; box.dataset.drawn = "1";
    };
    const load = async () => {
      const [list, now] = await Promise.all([this.friendsToday(true), this.friendsNow()]);
      this.nowCache = now;
      draw(list, now);
      if (this.boxStickers) this.boxStickers(now);
    };
    load();
    clearInterval(this.fPoll);
    this.fPoll = setInterval(() => { if (this.el.dataset.state !== "friends" || !box.isConnected) { clearInterval(this.fPoll); return; } load(); }, 8000);
    return box;
  };
  // The stickers on the game boxes: only ever something live, and nothing when there's nothing to say.
  App.prototype.boxStickers = async function (now) {
    const stick = (key, text, fn, live) => {
      const old = this.el.querySelector('[data-box="' + key + '"] .ru-gstk');
      if (!old) return;
      const el = h(fn ? "button" : "span", Object.assign({ class: "ru-gstk" + (live ? " live" : "") + (fn ? " tap" : ""), text: text }, fn ? { type: "button", onclick: fn, "data-act": "sticker-" + key } : {}));
      if (!text) el.hidden = true;
      old.replaceWith(el);
      const w = el.closest(".ru-gbox-w"); if (w) w.classList.toggle("hot", !!(text && live));
    };
    if (now) {
      const w = now.find((x) => x.state === "waiting" && x.code), p = now.find((x) => x.state === "playing");
      if (w) stick("together", tx("Join {name}", { name: w.name }), () => this.openRoom(w.code), true);
      else if (p) stick("together", tx("{name} is playing", { name: p.name }), null, true);
      else stick("together", "");
      return;
    }
    if (!this.cloud) return;
    const quiz = (this.st.get("quizzes", [])[0] || {}).code;
    const [q, ev, mine] = await Promise.all([quiz ? this.cloud.rpc("get_quiz", { code: quiz, dev: this.dev() }) : Promise.resolve(null), this.cloud.rpc("get_events", { dev: this.dev() }),
      this.callStatus ? this.callStatus() : Promise.resolve([])]);
    if (this.el.dataset.state !== "friends") return;
    if (q && q.ok && q.data && q.data.mine && q.data.count > 0) stick("knowme", plural(q.data.count, "friend answered", "friends answered"));
    // A result you haven't opened yet, a friends' call or an event (Round 21): the sticker, and the row in Your games.
    const fresh = this.unseenResults ? this.unseenResults(mine) : [];
    fresh.forEach((x) => { const row = this.el.querySelector('.ru-partymine [data-call="' + x.code + '"]'); if (row && !row.dataset.due) { row.classList.add("hot"); const sm = row.querySelector("small"); if (sm) sm.textContent = tx("Results are in"); } });
    if (fresh.length) stick("callit", tx("Results are in"));
    else if (ev && ev.ok && Array.isArray(ev.data)) {
      const open = ev.data.filter((d) => d.open !== false && !d.settled && d.closes).sort((a, b) => Date.parse(a.closes) - Date.parse(b.closes))[0];
      if (open) {
        let when = "";
        try { when = new Date(open.closes).toLocaleDateString(document.documentElement.dataset.lang || undefined, { day: "numeric", month: "short" }); } catch (e) { when = open.closes.slice(0, 10); }
        stick("callit", tx("Closes {when}", { when: when }));
      }
    }
  };
  // The record between the two of you, on the end screen of a game for two, once you've both finished.
  App.prototype.fillRecord = function (panel, v) {
    const slot = panel.querySelector(".ru-record");
    if (!slot || v.players.length !== 2 || !allFinished(v) || !this.cloud) return;
    this.friendsToday(true).then((list) => {
      const f = list.find((x) => (x.codes || []).indexOf(v.code) >= 0);
      if (!f || !slot.isConnected || !(f.won + f.lost)) return;
      slot.textContent = recordText(f);
      slot.hidden = false;
    });
  };

  // ---- the end of a game: everyone in one list -------------------------------------------------------

  function ranked(v) {
    const done = v.players.map((p, i) => Object.assign({ i: i }, p)).sort((a, b) => (finished(b) ? 1 : 0) - (finished(a) ? 1 : 0) || (b.state === "done" ? 1 : 0) - (a.state === "done" ? 1 : 0) || b.score - a.score || a.i - b.i);
    return done;
  }
  App.prototype.resultList = function (v) {
    const list = ranked(v), top = list.filter((p) => p.state === "done").reduce((m, p) => Math.max(m, p.score), -1);
    const allIn = list.every(finished);
    let place = 0, lastScore = null, shown = 0;
    const rows = list.map((p) => {
      const isDone = p.state === "done";
      if (isDone) { shown++; if (p.score !== lastScore) { place = shown; lastScore = p.score; } }
      const status = isDone ? null : finished(p) ? tx("Left, {n} so far", { n: p.score }) : tx("Still playing, {n} so far", { n: p.score });
      return h("div", { class: "row" + (isDone && allIn && p.score === top && list.length > 1 ? " win" : ""), "data-state": p.state },
        h("span", { class: "no", text: isDone ? String(place) : "" }), avatar(p.name, p.i), h("span", { class: "n", text: p.me ? tx("You") : p.name }),
        h("span", { class: "s" }, isDone ? rich(v.mode === "tot" ? "{n} in a row" : "{n} right", { n: h("b", { text: String(p.score) }) }) : status));
    });
    return h("div", { class: "ru-players ru-results" }, rows);
  };
  /* The end: each player's answers stacked into a tower, first answer at the bottom, the tallest is the most right. */
  App.prototype.roomStacks = function (v) {
    const list = ranked(v), most = Math.max(1, ...list.map((p) => String(p.path || "").length)), unit = Math.max(3, Math.min(22, Math.floor(190 / most) - 3));
    return h("div", { class: "ru-stacks", "data-n": String(list.length), role: "img", "aria-label": list.map((p) => (p.me ? tx("You") : p.name) + " " + p.score).join(", ") },
      list.map((p) => h("div", { class: "col" + (p.me ? " me" : ""), "data-state": p.state },
        h("b", { class: "sc", text: String(p.score) }),
        h("span", { class: "tw", style: "--u:" + unit + "px" }, tilesOf(p.path).map(tileEl)),
        avatar(p.name, p.i),
        h("span", { class: "n", text: p.me ? tx("You") : p.name }),
        p.state === "done" ? null : h("small", { text: finished(p) ? tx("Left") : tx("Still playing") }))));
  };
  // The picture to share at the end: the towers, who won, and what it was.
  App.prototype.roomShare = function (v, btn, link) {
    const list = ranked(v), top = list.filter((p) => p.state === "done");
    const sub = this.roomTrivia(v.mode, v.deck) + " · " + T._.wayName(v.mode);
    this.share({ kind: "room", lanes: list.map((p) => ({ name: p.me ? tx("You") : p.name, score: p.score, path: p.path || "", tiles: tilesOf(p.path) })), world: v.mode,
      heading: this.resultTitle(v, top.length ? top[0].score : 0), name: sub, link: link, ask: tx("Can you beat us?"), askShort: tx("Can you beat us?"),
      text: this.resultTitle(v, 0) + "\n" + sub + "\n" + list.map((p) => (p.me ? tx("You") : p.name) + " " + p.score).join(", ") }, btn);
  };
  // "Box office trivia", "World Tour trivia", "Mixed trivia" (his pick, 26 Nov 2026: "trivia" back): what was played, the way the invite says it.
  App.prototype.roomTrivia = function (mode, deck) { return deck === "all" && mode !== "classic" ? tx("Mixed trivia") : tx("{game} trivia", { game: this.roomDeckName(mode, deck) }); };
  App.prototype.resultTitle = function (v, mine) {
    const list = ranked(v), allIn = list.every(finished), done = list.filter((p) => p.state === "done");
    if (!allIn || done.length < 2) return scoreWords(mine, v.mode);
    const top = done[0].score, leaders = done.filter((p) => p.score === top);
    if (leaders.length > 1) return leaders.some((p) => p.me) ? tx("A tie for first") : tx("{name} won", { name: leaders.map((p) => p.name)[0] });
    return leaders[0].me ? tx("You won") : tx("{name} won", { name: leaders[0].name });
  };
  const allFinished = (v) => v.players.every(finished);
  App.prototype.resultButtons = function (v, board) {
    const button = (cls, text, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: text, "data-act": act, onclick: fn });
    const me = v.players.find((p) => p.me);
    const again = v.next ? tx("Join the rematch") : tx("Rematch");
    const link = this.roomLink(v.code, v.mode, v.deck, me ? me.name : v.host);
    return h("div", { class: "ru-actions" },
      h("div", { class: "ru-actions-row" },
        button(" ru-btn-primary", again, "rematch", (e) => this.roomRematch(v, e.currentTarget)),
        button("", tx("Share"), "room-share", (e) => this.roomShare(v, e.currentTarget, link))),
      h("div", { class: "ru-actions-row" },
        button("", tx("Invite more"), "invite-more", (e) => this.shareText(this.inviteText(v.mode, v.deck), link, e.currentTarget, "room")),
        board ? button("", tx("See path"), "path", () => this.seePath(this.roomDim)) : null,
        button("", tx("Home"), "home", () => this.home())));
  };
  App.prototype.roomRematch = async function (v, btn) {
    if (btn) btn.disabled = true;
    const r = await this.cloud.rpc("rematch_room", { code: v.code, new_code: newCode(), seed: newSeed(), dev: this.dev() });
    if (btn) btn.disabled = false;
    if (!r.ok) { this.say(tx("Couldn't connect, try again")); return; }
    this.roomPage(r.data);
  };
  App.prototype.roomOver = function (res) {
    const r = this.room;
    if (!r) return;
    this.stopRoomPoll();
    this.note("end", "room", r.mode, res.score, { deck: r.deck !== "all" ? r.deck : null, tiles: res.tiles });
    const v = r.view;
    const me = v.players.find((p) => p.me);
    const path = bits(res.marks);
    if (me) Object.assign(me, { state: "done", score: res.score, tiles: res.tiles, path: path, idle: 0 });
    this.roomResultsPanel(v, res.score, res.board);
    if (this.gameDone) this.gameDone("room");
    this.cloud.rpc("room_update", { code: r.code, dev: this.dev(), state: "done", score: res.score, tiles: res.tiles, path: path }).then((u) => { if (u.ok && this.room === r) this.roomResultsDraw(u.data, res.score, res.board); });
    let tries = 0;
    this.roomEvery(2500, async () => {
      if (++tries > 240) { this.stopRoomPoll(); return; } // ten minutes is long enough to watch a list
      const u = await this.cloud.rpc("get_room", { code: r.code, dev: this.dev() });
      if (u.ok && this.room === r) { r.view = u.data; this.roomResultsDraw(u.data, res.score, res.board); }
    });
  };
  App.prototype.roomResultsPanel = function (v, mine, board) {
    const panel = h("section", { class: "ru-panel ru-roompanel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" });
    this.roomPanel = panel;
    this.roomResultsFill(panel, v, mine, board);
    this.overlay(panel, () => this.home(), true);
    this.roomDim = panel.parentElement;
    const first_ = panel.querySelector("button"); if (first_) first_.focus({ preventScroll: true });
    const leaders = ranked(v).filter((p) => p.state === "done");
    if (allFinished(v) && leaders[0] && leaders[0].me && leaders.length > 1) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
    this.say(this.resultTitle(v, mine));
  };
  // Round 22: History's line for this game learns who played and, once everyone has finished, who won.
  App.prototype.roomToHistory = function (v) {
    if (!v || !v.code || !this.histPatch) return;
    const others = v.players.filter((p) => !p.me).map((p) => p.name).slice(0, 5), done = v.players.filter((p) => p.state === "done");
    const fields = { w: others };
    if (allFinished(v) && done.length > 1) {
      const top = Math.max(...done.map((p) => p.score)), leaders = done.filter((p) => p.score === top);
      fields.ro = leaders.length > 1 ? (leaders.some((p) => p.me) ? "tie" : leaders[0].name) : leaders[0].me ? "me" : leaders[0].name;
    }
    this.histPatch((x) => x.rc === v.code, fields);
  };
  App.prototype.roomResultsFill = function (panel, v, mine, board) {
    this.roomToHistory(v);
    refill(panel,
      h("div", { class: "ru-end-head" }, h("div", null, h("h2", { id: "ru-end-title", text: this.resultTitle(v, mine) }), h("p", { class: "ru-end-sub", text: this.roomDeckName(v.mode, v.deck) + " · " + T._.wayName(v.mode) + " · " + LEVEL_NAMES[v.level] }))),
      v.next ? h("div", { class: "ru-x-banner ru-invited", text: tx("{name} wants a rematch", { name: v.next_host || v.host }) }) : null,
      v.players.length === 2 && !v.local && v.code ? h("p", { class: "ru-record", hidden: true }) : null,
      v.players.length <= 6 ? this.roomStacks(v) : this.resultList(v),
      this.resultButtons(v, board));
    this.fillRecord(panel, v);
  };
  App.prototype.roomResultsDraw = function (v, mine, board) {
    if (!this.roomPanel || !this.roomPanel.isConnected) return;
    const sig = JSON.stringify([v.players.map((p) => [p.name, p.state, p.score, finished(p)]), v.next]);
    if (sig === this.roomSig) return;
    this.roomSig = sig;
    const had = this.roomPanel.querySelector(":focus");
    const act = had && had.dataset ? had.dataset.act : null;
    this.roomResultsFill(this.roomPanel, v, mine, board);
    if (act && !this.pointer) { const b = this.roomPanel.querySelector('[data-act="' + act + '"]'); if (b) b.focus({ preventScroll: true }); }
  };
  // Coming back to a room already played: the same list, on a page of its own.
  App.prototype.roomResultsPage = function (v) {
    const me = v.players.find((p) => p.me);
    const body = h("div", { class: "ru-roomresults" });
    const fill = (x) => {
      this.roomToHistory(x);
      refill(body,
        h("div", { class: "ru-card ru-roomcardwrap" },
          h("h2", { class: "ru-roomtitle", text: this.resultTitle(x, me ? me.score : 0) }),
          h("p", { class: "ru-small", text: this.roomDeckName(x.mode, x.deck) + " · " + T._.wayName(x.mode) + " · " + LEVEL_NAMES[x.level] }),
          x.next ? h("div", { class: "ru-x-banner ru-invited", text: tx("{name} wants a rematch", { name: x.next_host || x.host }) }) : null,
          this.resultList(x),
          this.resultButtons(x, false)));
    };
    fill(v);
    this.page("room", null, [pageHead(tx("Play with friends"), () => this.friends()), body]);
    let tries = 0;
    this.roomEvery(3000, async () => {
      if (++tries > 200) { this.stopRoomPoll(); return; }
      const u = await this.cloud.rpc("get_room", { code: v.code, dev: this.dev() });
      if (u.ok && this.room && this.room.code === v.code && this.el.dataset.state === "room") { this.room.view = u.data; fill(u.data); }
    });
  };
  // Leaving a game early: your friends see you've gone.
  App.prototype.roomQuit = function () {
    const r = this.room;
    if (!r || r.local) return;
    const [score, tiles] = this.roomNow();
    this.cloud.rpc("room_update", { code: r.code, dev: this.dev(), state: "left", score: score, tiles: tiles });
  };

  // Your recent games with friends, to come back to.
  App.prototype.myRooms = function () {
    if (!this.cloud) return null;
    const week = Date.now() - 7 * 86400000;
    const list = this.st.get("rooms", []).filter((x) => x.at > week && (x.d === "all" || !!this.deckById(x.d)));
    if (!list.length) return null;
    return h("section", { class: "ru-myrooms", "aria-label": tx("Your games") },
      h("div", { class: "ru-card ru-rows" }, list.map((x) => h("button", { class: "ru-row", type: "button", "data-room": x.c, onclick: () => this.openRoom(x.c) },
        h("span", { class: "tx" }, h("b", { text: this.roomDeckName(x.m, x.d) }), h("small", { text: T._.wayName(x.m) })), icon(PATH.next, 18, "currentColor", 2.4)))));
  };

})(typeof globalThis !== "undefined" ? globalThis : this);
