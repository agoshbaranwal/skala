/* Skala — Card Table, Rank's board (Round 29). Load last (after modes.js).
 *
 * His pick, 27 Nov 2026, from the prototype https://claude.ai/artifact/PH4hHreFTGgEbKnKwRbyVh ("I like it. Go ahead with
 * it."), chosen over the Tower, the Reel, Top 20 and his 7 November road: the line is a column of overlapping photo cards
 * (a Solitaire column), the next card waits in your hand at the bottom, and you DRAG it in (his words: "promote drag and
 * drop", never replace it). The game designer's and the UI/UX designer's notes are in research_notes/Round 29/
 * (rank_game_designer.md, rank_uiux_designer.md); the source of the prototype is mockups/round29/rank-prototype/.
 *
 *   At rest       the column fills the table (big photos while it is short, slim bands when long, then it scrolls); the
 *                 card in hand is the only raised, tilted thing on the screen; it lifts a little after 3 quiet seconds.
 *   Dragging      the column fans open around the finger: the two cards either side of the gap open wide, the next ring
 *                 half, the rest close to slim bands so the whole line stays on screen; the card turns from its hand
 *                 face (the photo) to a column card on the way and settles mostly into the open slot (a magnet).
 *   Dropping      it snaps in and flips; its number rolls up from the card below. Right: a tick sticker. Wrong: a shake,
 *                 a cross sticker, a heart lost, and the card travels to its true place, leaving a red ghost.
 *   Not dragging  a tap on the card shows lit bars between the cards (tap one); the keys: Enter, the arrows, Enter.
 *   Cancelling    letting go back over the hand; a call or an app switch mid-drag; turning the phone.
 *
 * The rules, saving, History, the end panel, rooms and challenges are unchanged (src/ui.js place → applyMove → end).
 * Every game climbs (Round 29, "The climb definitely"): the world colour follows the stage, the next colour seeps up from
 * the bottom over the last three answers before a step (his pick "Colour seeps in"), and the stage's name stamps on as
 * it changes. climbAt() is shared with Rush and Quiz (src/more.js, src/modes.js). */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine, I = root.TriviwI18n;
  if (!T || !T._) throw new Error("Skala: load ui.js before table.js");
  const { App, h, s, icon, tx, rich, refill, buzz, wait, clamp, HEART, CROSS } = T._;

  // ---- the climb, shared by every way to play ----------------------------------------------------
  const STAGE = { get easy() { return tx("Easy"); }, get normal() { return tx("Medium"); }, get hard() { return tx("Hard"); } };
  const NEXT = { easy: "normal", normal: "hard", hard: "hard" };
  // The seep lives at the bottom of the game's own box, behind everything in it.
  App.prototype.climbHost = function (host) {
    if (!host) return;
    const el = h("div", { class: "ru-seep", "aria-hidden": "true" });
    host.prepend(el);
    host.classList.add("ru-climbs");
    this.seepEl = el;
    this.seep(0, true);
  };
  App.prototype.climbOn = function () { return (this.playLvl || this.lvl) === "climb"; };
  App.prototype.climbReset = function () {
    this.stageNow = "easy";
    if (this.climbOn()) this.el.dataset.world = "easy";
  };
  /* After `right` right answers (or a stage given outright, as today's game climbs by tiles placed): the world takes the
   * stage's colour, a new stage stamps its name, and in the last three answers before a step the next colour rises. */
  App.prototype.climbAt = function (right, o) {
    if (!this.climbOn()) return;
    o = o || {};
    const st = o.stage || E.stageOf(right), was = this.stageNow || "easy";
    if (st !== was) {
      this.stageNow = st;
      this.seep(0, true);
      this.el.dataset.world = st;
      if (!o.quiet) this.stampStage(st);
    }
    const left = o.left !== undefined ? o.left : E.toNextStage(right);
    this.seep(left > 0 && left <= 3 ? 4 - left : 0);
  };
  App.prototype.seep = function (k, instant) {
    const el = this.seepEl;
    if (!el || !el.isConnected) return;
    el.dataset.next = NEXT[this.stageNow || "easy"];
    if (instant) { el.style.transition = "none"; el.style.height = k * 12 + "%"; void el.offsetHeight; el.style.transition = ""; }
    else el.style.height = k * 12 + "%";
  };
  App.prototype.stampStage = function (st) {
    const name = STAGE[st];
    if (!name) return;
    const el = h("div", { class: "ru-stagestamp", "data-stage": st, "aria-hidden": "true", text: name });
    this.el.append(el);
    setTimeout(() => el.remove(), this.reduce ? 900 : 1250);
    buzz([20, 50, 20], "success");
    if (this.soundOn && this.soundOn()) { this.tone(392, 120, 0.05, "triangle"); this.tone(587, 200, 0.05, "triangle", null, 0.1); }
    this.say(name);
  };

  // ---- Card Table: building the screen -----------------------------------------------------------
  const BAND = 52; // a card's band: thumbnail, name, number
  const NB = 112, R2 = 64, SLOT = 96, MINREST = 60, MAXREST = 230, CAPH = 22;
  const LIFT = 56; // how far above a finger the card rides, so the thumb never hides it

  App.prototype.buildGame = function () {
    const d = this.deck;
    this.pageNow = { state: "game", tab: null };
    this.playLvl = this.lvl;
    this.climbReset();
    this.skin("classic");
    if (this.armBack) this.armBack();
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    // The header every way to play shares (src/more.js xHead): Exit, the category, help and settings.
    const head = this.xHead ? this.xHead(d.name, null, null, d.id) : h("div", { class: "ru-info" });
    this.helpNow = () => this.showHints(); // xHead set Rush's help; Rank's is its own
    this.hearts = Array.from({ length: this.g.maxLives }, () => h("span", { class: "ru-heart", "data-on": "true" },
      s("svg", { viewBox: "0 0 28 26", "aria-hidden": "true" }, s("path", { class: "gone", d: HEART }), s("path", { class: "full", d: HEART }))));
    this.heartBox = h("div", { class: "ru-hearts", role: "img" }, this.hearts);
    this.statStreak = h("b");
    this.statBest = h("b");
    this.streakEl = h("span", { class: "ru-streak" });
    this.bestEl = h("span", { class: "best" });
    this.titleEl = head.querySelector(".ru-title") || h("span");
    const strip = h("div", { class: "ru-xstrip ru-ctstrip" }, this.bestEl, this.streakEl, this.heartBox);
    if (this.gameExtras) this.gameExtras(head);
    // The column: the cards, the slot, the lit bars (tap or keys), stickers and ghosts; the two ends ride with the line.
    this.capTop = h("div", { class: "ru-ctcap top" }, h("span", { text: d.top || tx("Highest") }));
    this.capBot = h("div", { class: "ru-ctcap bot" }, h("span", { text: d.bottom || tx("Lowest") }));
    this.slotEl = h("div", { class: "ru-ctslot", hidden: true, "aria-hidden": "true" });
    this.fx = h("div", { class: "ru-ctfx", "aria-hidden": "true" });
    this.track = h("div", { class: "ru-ctinner" }, this.capTop, this.capBot, this.slotEl, this.fx);
    this.board = h("div", { class: "ru-ctcol", role: "list", "aria-label": tx("{name}, {top} at the top", { name: d.name, top: d.top || tx("Highest") }) }, this.track);
    this.wrap = h("div", { class: "ru-cttable" }, this.board);
    this.factEl = h("div", { class: "ru-ctfact", "aria-hidden": "true" });
    this.tray = h("div", { class: "ru-cthand" });
    this.game = h("div", { class: "ru-game ru-ct", "data-board": "table" }, head, strip, this.wrap, this.factEl, this.tray);
    if (this.roomStrip) { const r = this.roomStrip(); if (r) strip.after(r); }
    this.screen.replaceChildren(this.game);
    this.climbHost(this.game);
    if (this.mode === "daily") { const sp = this.dailySpec && this.dailySpec(this.daily.day); if (sp && sp.climbBy === "placed") this.climbAt(0, { stage: E.placedStage(this.g.placements.length, this.g.length), left: 99, quiet: true }); }
    else this.climbAt(this.g.score, { quiet: true });
    this.items = new Map();
    this.ctMode = "rest";
    this.ctGap = -1;
    this.wireTray();
    this.updateStatus();
    if (!this.ctResize) {
      this.ctResize = () => { if (!this.game || !this.game.isConnected || this.game.dataset.board !== "table") return; if (this.ctDrag) this.ctCancel(); this.sizeHand(); this.layoutBoard(false); };
      root.addEventListener("resize", () => { clearTimeout(this.ctRz); this.ctRz = setTimeout(() => this.ctResize(), 80); });
      document.addEventListener("visibilitychange", () => { if (document.hidden && this.ctDrag) this.ctCancel(); });
      // The window losing focus mid-drag (another app, a notification) drops the card back, never leaves it held (7 Nov rule).
      root.addEventListener("blur", () => { if (this.ctDrag) this.ctCancel(); });
    }
    this.sizeHand();
  };
  // The card in hand is about two thirds of the column's width, 3:2.
  App.prototype.sizeHand = function () {
    if (!this.game) return;
    const w = this.board.clientWidth || this.game.clientWidth || 360, most = Math.round(clamp(((this.game.clientHeight || 800) - 300) * 0.6, 84, 300));
    let hw = Math.round(clamp(w * 0.66, 196, 300)), hh = Math.round(hw * 0.6);
    // Round 30: a short window (a laptop at 1000x570) keeps the column tall enough to play; the card in hand gives way.
    if (hh > most) { hh = most; hw = Math.round(hh / 0.6); }
    this.game.classList.toggle("ct-low", hh < 140); // a low card: its label sits beside the "?", not under it
    this.game.style.setProperty("--ct-hw", hw + "px");
    this.game.style.setProperty("--ct-hh", hh + "px");
  };

  App.prototype.updateStatus = function () {
    const g = this.g;
    if (!g || !this.hearts) return;
    this.hearts.forEach((el, i) => { el.dataset.on = String(i < g.lives); });
    this.heartBox.setAttribute("aria-label", tx("{lives} left", { lives: T._.plural(g.lives, "life", "lives") }));
    if (this.mode === "daily" || this.mode === "practice") {
      const total = g.length || (this.mode === "daily" ? this.o.dailyLength : 0);
      refill(this.streakEl, rich("{a} of {b}", { a: h("b", { text: String(g.placements.length) }), b: String(total) }));
      this.bestEl.textContent = "";
    } else if (this.mode === "room" || this.mode === "tour") {
      const right = this.mode === "tour" ? this.tour.right + g.score : g.score;
      refill(this.streakEl, rich("{n} right", { n: h("b", { text: String(right) }) }));
      this.bestEl.textContent = "";
    } else {
      refill(this.streakEl, rich("{n} in a row", { n: h("b", { text: String(g.streak) }) }));
      const best = Math.max(this.bestAtStart || 0, g.bestStreak);
      refill(this.bestEl, best ? T._.bigNums(tx("best {n}", { n: best })) : "");
    }
    this.statStreak.textContent = String(g.streak);
    this.statBest.textContent = String(Math.max(this.bestAtStart || 0, g.bestStreak));
  };

  // ---- the column ---------------------------------------------------------------------------------
  // The column runs top to bottom from the most to the least; the rules keep the line lowest first. Column row c is
  // line index n - 1 - c; a gap above column row c is the rules' space n - c.
  const toSpace = (n, gapTop) => n - gapTop;
  const toGapTop = (n, j) => n - j;

  App.prototype.cardNode = function (entry) {
    const card = entry.card, deck = this.deck;
    let it = this.items.get(card.id);
    if (it) return it;
    const img = this.picsOn() && card.pic;
    const th = h("span", { class: "th" + (img ? "" : " none"), style: img ? this.picStyle(card, deck.id) : null, "aria-hidden": "true" });
    if (img) { const p = this.pic(card, deck.id, "ru-ctthimg"); if (p) th.append(p); }
    else th.textContent = initials(card.label);
    const pic = h("div", { class: "pic" + (img ? "" : " none"), style: this.picStyle(card, deck.id), "aria-hidden": "true" });
    if (img) { const p = this.pic(card, deck.id, "ru-ctpic"); if (p) pic.append(p); }
    else pic.append(h("span", { class: "ru-ctart" }, T._.art(T._.artKey(deck.id), 88)));
    const val = h("span", { class: "val" });
    const el = h("div", { class: "ru-ctcard", role: "listitem", "data-id": card.id }, h("div", { class: "band" }, th, h("span", { class: "nm", text: card.label }), val), pic);
    el.addEventListener("click", () => { if (this.ctMode === "rest" && !this.ctDrag && this.phase === "idle" && this.showDetail) this.showDetail(entry, true); });
    this.track.insertBefore(el, this.slotEl);
    it = { el: el, val: val, entry: entry };
    this.items.set(card.id, it);
    this.showValue(it, !entry.hidden);
    return it;
  };
  function initials(n) { return String(n).replace(/[^\p{L} ]/gu, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(); }
  App.prototype.showValue = function (it, shown) {
    const card = it.entry.card;
    it.val.classList.toggle("q", !shown);
    it.val.textContent = shown ? E.format(card.value, this.deck.format) : "?";
    it.el.setAttribute("aria-label", card.label + (shown ? ", " + E.format(card.value, this.deck.format) : ""));
    if (shown) T.fitText(it.val, 15);
  };

  /* Where everything goes. `animate` is accepted for the old callers; cards move by CSS transitions (top and height only),
   * so a phone draws no layout work per frame. */
  App.prototype.layoutBoard = function () {
    const g = this.g;
    if (!g || !this.board) return;
    const H = this.board.clientHeight, n = g.line.length, avail = Math.max(140, H - 2 * CAPH - 8);
    const col = g.line.slice().reverse(); // most first
    const tops = [], heights = [], bars = [];
    let y = CAPH + 4, slot = null;
    const place = (hh) => { const t = y; y += hh; return t; };
    const mode = this.ctMode, gap = this.ctGap;
    if (mode === "drag" && gap >= 0) {
      // The fisheye: around the gap wide, the next ring half, the rest slim; a short line grows to fill the table.
      const size = (i) => { const d = i < gap ? gap - 1 - i : i - gap; return d === 0 ? NB : d === 1 ? R2 : null; };
      let fixed = SLOT, m = 0;
      for (let i = 0; i < n; i++) { const z = size(i); if (z) fixed += z; else m++; }
      const other = m ? clamp((avail - fixed) / m, 18, 56) : 0, k = clamp((avail - m * other) / fixed, 0.6, 1.7);
      for (let i = 0; i <= n; i++) {
        if (i === gap) slot = [place(SLOT * k), SLOT * k];
        if (i === n) break;
        const z = size(i), hh = z ? z * k : other;
        tops.push(place(hh)); heights.push(hh);
      }
    } else if (mode === "pick") {
      // A tap or the keys: lit bars between the cards, each a full-width 44 px target.
      const BAR = 44, vis = clamp((avail - (n + 1) * BAR) / Math.max(1, n), 26, 140);
      for (let i = 0; i <= n; i++) { bars.push(place(BAR)); if (i === n) break; tops.push(place(vis)); heights.push(vis); }
    } else {
      const vis = clamp(avail / Math.max(1, n), MINREST, MAXREST);
      for (let i = 0; i < n; i++) { tops.push(place(vis)); heights.push(vis); }
      if (mode === "ready") { for (let i = 0; i <= n; i++) bars.push(i === 0 ? CAPH + 4 - 8 : i === n ? y : tops[i]); }
    }
    this.track.style.height = Math.max(y + CAPH + 6, H) + "px";
    this.capTop.style.top = (bars.length && mode === "pick" ? bars[0] : CAPH + 4) - CAPH + "px";
    this.capBot.style.top = y + 4 + "px";
    col.forEach((entry, i) => {
      const it = this.cardNode(entry), vis = heights[i], last = i === n - 1;
      it.el.style.top = tops[i] + "px";
      it.el.style.height = (last ? vis : vis + 14) + "px";
      it.el.style.zIndex = String(10 + i);
      it.el.classList.toggle("cmp", vis < 58 && vis >= 32);
      it.el.classList.toggle("sl", vis < 32 && vis >= 22);
      it.el.classList.toggle("xs", vis < 22);
      it.top = tops[i]; it.h = vis;
    });
    // Cards no longer on the line (a new game) go.
    this.items.forEach((it, id) => { if (!g.line.some((e) => e.card.id === id)) { it.el.remove(); this.items.delete(id); } });
    this.ctSlot = slot;
    if (slot) { this.slotEl.hidden = false; this.slotEl.style.top = slot[0] + 4 + "px"; this.slotEl.style.height = slot[1] - 8 + "px"; } else this.slotEl.hidden = true;
    this.track.querySelectorAll(".ru-ctseam, .ru-ctbar").forEach((b) => b.remove());
    if (mode === "ready") bars.forEach((by) => this.track.insertBefore(h("div", { class: "ru-ctseam", style: "top:" + (by - 2) + "px" }), this.fx));
    if (mode === "pick") {
      bars.forEach((by, i) => {
        const j = toSpace(n, i), b = h("button", { class: "ru-ctbar" + (i === this.ctKey ? " on" : ""), type: "button", style: "top:" + by + "px", "data-gap": String(i), "data-space": String(j),
          "aria-label": i === 0 ? tx("Above {x}", { x: col[0].card.label }) : i === n ? tx("Below {x}", { x: col[n - 1].card.label }) : tx("Between {a} and {b}", { a: col[i - 1].card.label, b: col[i].card.label }),
          onclick: (e) => { e.stopPropagation(); if (this.phase === "idle" || this.phase === "pick") this.place(j, true); } }, h("i"));
        this.track.insertBefore(b, this.fx);
      });
    }
    this.board.classList.toggle("lock", mode === "drag" || mode === "ready");
    // Round 30: while dragging the fanned line is drawn from the top, so a column scrolled at rest goes back up (else the
    // top spaces sat above the visible column); a line still too long keeps the open slot in view.
    if (mode === "drag") this.board.scrollTop = y + CAPH + 6 <= H ? 0 : slot && (slot[0] < this.board.scrollTop || slot[0] + slot[1] > this.board.scrollTop + H) ? clamp(slot[0] - (H - slot[1]) / 2, 0, y) : this.board.scrollTop;
  };
  // Keeps column row c in view (a long line scrolls at rest).
  App.prototype.ctInView = function (c) {
    const it = this.items.get(this.g.line[this.g.line.length - 1 - c] && this.g.line[this.g.line.length - 1 - c].card.id);
    if (!it) return;
    const H = this.board.clientHeight;
    if (it.top < this.board.scrollTop || it.top + it.h > this.board.scrollTop + H) this.board.scrollTop = clamp(it.top - H / 2 + it.h / 2, 0, this.board.scrollHeight);
  };

  // ---- the card in hand ---------------------------------------------------------------------------
  App.prototype.renderHand = function (arrive) {
    const card = this.g.hand;
    this.tray.replaceChildren();
    this.hand = null;
    this.layoutBoard();
    if (!card) return;
    const notes = this.st.get("notes", {}), missed = this.mode !== "practice" && notes[card.id] && !notes[card.id].ok;
    const img = this.picsOn() && card.pic;
    const hand = h("div", { class: "ru-cthandcard" + (arrive && !this.reduce ? " arrive" : "") + (img ? "" : " none"), style: this.picStyle(card, this.deck.id), tabindex: "0", role: "button", "data-id": card.id,
      "aria-label": tx("Next tile: {x}", { x: card.label }) + ", " + (card.detail ? card.detail + ", " : "") + (missed ? tx("you missed this one before") + ", " : "") + tx("drag it into the line, or press Enter, then the arrow keys and Enter") },
      img ? this.pic(card, this.deck.id, "ru-ctpic") : h("span", { class: "ru-ctart" }, T._.art(T._.artKey(this.deck.id), 96)),
      h("span", { class: "idx", text: "?" }),
      missed ? h("span", { class: "ru-tag", text: tx("Missed before") }) : null,
      h("span", { class: "lab" }, h("b", { class: "nmh", text: card.label }), card.detail ? h("small", { text: card.detail }) : null));
    this.tray.append(h("span", { class: "back b1", "aria-hidden": "true" }), h("span", { class: "back b2", "aria-hidden": "true" }), hand);
    this.hand = hand;
    T.fitName(hand.querySelector(".nmh"), 12);
    hand.addEventListener("keydown", (e) => this.handKeys(e));
    this.updateStatus();
    this.ctIdle();
    if (!this.moves.length) this.coachClassic();
  };
  // After three quiet seconds the card lifts a little, at most three times a turn.
  App.prototype.ctIdle = function () {
    clearTimeout(this.ctBob);
    if (this.reduce) return;
    let n = 0;
    const arm = () => { this.ctBob = setTimeout(() => {
      if (!this.hand || !this.hand.isConnected || this.phase !== "idle" || this.ctDrag || n >= 3) return;
      n++; this.hand.classList.remove("bob"); void this.hand.offsetWidth; this.hand.classList.add("bob"); arm();
    }, n ? 4200 : 3000); };
    arm();
  };

  // ---- dragging, tapping and keys ----------------------------------------------------------------
  App.prototype.wireTray = function () {
    const tray = this.tray;
    tray.addEventListener("pointerdown", (e) => {
      if (!this.hand || !this.hand.contains(e.target) || e.button > 0 || this.ctDrag) return;
      if (this.phase !== "idle" && this.phase !== "pick") return;
      e.preventDefault();
      this.coachOff();
      clearTimeout(this.ctBob);
      const r = this.hand.getBoundingClientRect();
      this.ctDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), started: false, touch: e.pointerType !== "mouse", gx: (e.clientX - r.left) / r.width, gy: (e.clientY - r.top) / r.height, el: null, over: false };
      try { tray.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      this.hand.classList.add("up");
      buzz(6);
    });
    tray.addEventListener("pointermove", (e) => {
      const d = this.ctDrag;
      if (!d || e.pointerId !== d.id) return;
      if (e.pointerType === "mouse" && !(e.buttons & 1)) { this.ctRelease(e); return; }
      if (!d.started) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 7) return; this.ctStart(); }
      this.ctMove(e.clientX, e.clientY);
    });
    tray.addEventListener("pointerup", (e) => this.ctRelease(e));
    tray.addEventListener("pointercancel", () => this.ctCancel());
    tray.addEventListener("lostpointercapture", (e) => { const d = this.ctDrag; if (d && e.pointerId === d.id && d.started) this.ctCancel(); });
    // A tap anywhere else leaves the bars (tap mode).
    this.game.addEventListener("pointerdown", (e) => { if (this.ctMode === "pick" && this.phase === "pick" && !this.tray.contains(e.target) && !(e.target.closest && e.target.closest(".ru-ctbar"))) this.ctPickOff(); }, true);
  };
  App.prototype.ctRelease = function (e) {
    const d = this.ctDrag;
    if (!d || (e && e.pointerId !== d.id)) return;
    if (!d.started) {
      this.ctDrag = null;
      if (this.hand) this.hand.classList.remove("up");
      if (performance.now() - d.t0 < 600) { if (this.ctMode === "pick") this.ctPickOff(); else this.ctPick(-1); }
      return;
    }
    if (!d.over || this.ctMode !== "drag" || this.ctGap < 0) { this.ctCancel(); return; }
    const gapTop = this.ctGap, el = d.el;
    this.ctDrag = null;
    this.place(toSpace(this.g.line.length, gapTop), false, el);
  };
  App.prototype.ctStart = function () {
    const d = this.ctDrag, card = this.g.hand;
    d.started = true;
    this.phase = "drag";
    if (this.ctMode === "pick") this.ctMode = "rest";
    this.dismissFact();
    const img = this.picsOn() && card.pic;
    const face = h("div", { class: "fh" + (img ? "" : " none"), style: this.picStyle(card, this.deck.id) }, img ? this.pic(card, this.deck.id, "ru-ctpic") : h("span", { class: "ru-ctart" }, T._.art(T._.artKey(this.deck.id), 96)), h("span", { class: "idx", text: "?" }));
    const th = h("span", { class: "th" + (img ? "" : " none"), style: img ? this.picStyle(card, this.deck.id) : null }, img ? this.pic(card, this.deck.id, "ru-ctthimg") : initials(card.label));
    const col = h("div", { class: "ft" }, h("div", { class: "band" }, th, h("span", { class: "nm", text: card.label }), h("span", { class: "val q", text: "?" })),
      h("div", { class: "pic" + (img ? "" : " none"), style: this.picStyle(card, this.deck.id) }, img ? this.pic(card, this.deck.id, "ru-ctpic") : null));
    const f = h("div", { class: "ru-ctfly", "aria-hidden": "true" }, face, col);
    this.game.append(f);
    d.el = f;
    this.hand.classList.add("held");
    this.ctMode = "ready";
    this.layoutBoard();
    buzz(8);
    if (this.soundOn && this.soundOn()) this.tone(520, 70, 0.03, "sine", 700);
  };
  App.prototype.ctMove = function (x, y) {
    const d = this.ctDrag;
    if (!d || !d.el) return;
    const gr = this.game.getBoundingClientRect(), tr = this.tray.getBoundingClientRect(), br = this.board.getBoundingClientRect();
    const hw = this.hand.offsetWidth, hh = this.hand.offsetHeight, lift = d.touch ? LIFT : 0;
    const t = clamp((tr.top + 10 - (y - lift)) / 110, 0, 1);
    const w = hw + (br.width - hw) * t, ht = hh + (SLOT - hh) * t;
    let left = x - d.gx * w + (br.left - (x - d.gx * w)) * t, top = y - d.gy * ht - lift * clamp(t * 2, 0, 1);
    const f = d.el;
    f.style.width = w + "px"; f.style.height = ht + "px";
    const fade = clamp((t - 0.45) / 0.4, 0, 1);
    f.querySelector(".fh").style.opacity = String(1 - fade);
    f.querySelector(".ft").style.opacity = String(fade);
    if (t < 0.35) {
      if (this.ctMode !== "ready") { this.ctMode = "ready"; this.ctGap = -1; this.layoutBoard(); }
      d.over = false;
    } else {
      d.over = true;
      const cy = top + ht / 2 - br.top + this.board.scrollTop, gTop = this.ctPickGap(cy);
      if (this.ctMode !== "drag" || gTop !== this.ctGap) {
        const was = this.ctGap; this.ctMode = "drag"; this.ctGap = gTop; this.layoutBoard();
        if (was >= 0 && was !== gTop) this.tick();
        this.focus = toSpace(this.g.line.length, gTop);
      }
      // The magnet: over the column, the card settles most of the way into the open slot.
      if (this.ctSlot) { const sTop = br.top - this.board.scrollTop + this.ctSlot[0] + (this.ctSlot[1] - ht) / 2; top = top + (sTop - top) * 0.62 * t; }
    }
    f.style.transform = "translate3d(" + (left - gr.left).toFixed(1) + "px," + (top - gr.top).toFixed(1) + "px,0) rotate(" + (-2 + 2 * t).toFixed(2) + "deg)";
  };
  // Which gap the card's centre is over, against the cards' places now, with a little stickiness so it doesn't flicker.
  App.prototype.ctPickGap = function (cy) {
    const n = this.g.line.length;
    if (!n) return 0;
    const col = this.g.line.slice().reverse(), centres = col.map((e) => { const it = this.items.get(e.card.id); return it ? it.top + it.h / 2 : 0; });
    let gTop = 0;
    while (gTop < n && cy > centres[gTop]) gTop++;
    if (this.ctMode === "drag" && this.ctGap >= 0 && gTop !== this.ctGap) {
      const b = gTop > this.ctGap ? centres[gTop - 1] : centres[gTop];
      if (Math.abs(cy - b) < 14) return this.ctGap;
    }
    return gTop;
  };
  App.prototype.ctCancel = function () {
    const d = this.ctDrag;
    this.ctDrag = null;
    if (this.hand) this.hand.classList.remove("up");
    if (d && d.el && this.hand) {
      const hr = this.hand.getBoundingClientRect(), gr = this.game.getBoundingClientRect(), f = d.el;
      f.style.transition = "transform .24s cubic-bezier(.2,.8,.2,1), width .24s, height .24s";
      f.querySelector(".fh").style.opacity = "1"; f.querySelector(".ft").style.opacity = "0";
      f.style.width = hr.width + "px"; f.style.height = hr.height + "px";
      f.style.transform = "translate3d(" + (hr.left - gr.left) + "px," + (hr.top - gr.top) + "px,0) rotate(-2deg)";
      setTimeout(() => { f.remove(); if (this.hand) this.hand.classList.remove("held"); }, this.reduce ? 0 : 250);
    } else if (this.hand) this.hand.classList.remove("held");
    this.phase = "idle";
    this.focus = null;
    this.ctMode = "rest"; this.ctGap = -1;
    this.layoutBoard();
    this.ctIdle();
  };
  // Tap mode and the keys: lit bars; `key` the bar the keys are on (-1 for none, a tap).
  App.prototype.ctPick = function (key) {
    if (!this.g || !this.g.hand) return;
    this.phase = "pick";
    this.ctMode = "pick";
    this.ctKey = key;
    if (this.hand) this.hand.classList.add("up");
    this.factEl.classList.remove("on");
    this.layoutBoard();
  };
  App.prototype.ctPickOff = function () {
    if (this.ctMode !== "pick") return;
    this.ctMode = "rest"; this.ctKey = -1; this.phase = "idle";
    if (this.hand) this.hand.classList.remove("up");
    this.layoutBoard();
    this.ctIdle();
  };
  App.prototype.handKeys = function (e) {
    if (this.phase !== "idle" && this.phase !== "pick") return;
    const n = this.g.line.length;
    if ((e.key === "Enter" || e.key === " ") && this.ctMode !== "pick") { e.preventDefault(); this.ctPick(Math.floor(n / 2)); this.say(tx("Choose a place with the arrow keys, then Enter")); return; }
    if (this.ctMode !== "pick") {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); this.ctPick(e.key === "ArrowUp" ? 0 : n); }
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); this.ctKey = Math.max(0, (this.ctKey < 0 ? 0 : this.ctKey) - 1); this.layoutBoard(); this.tick(); this.say(this.ctBarName(this.ctKey)); }
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); this.ctKey = Math.min(n, (this.ctKey < 0 ? 0 : this.ctKey) + 1); this.layoutBoard(); this.tick(); this.say(this.ctBarName(this.ctKey)); }
    else if ((e.key === "Enter" || e.key === " ") && this.ctKey >= 0) { e.preventDefault(); this.place(toSpace(n, this.ctKey), true); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); this.ctPickOff(); }
  };
  App.prototype.ctBarName = function (i) {
    const col = this.g.line.slice().reverse(), n = col.length;
    return i === 0 ? tx("Above {x}", { x: col[0].card.label }) : i === n ? tx("Below {x}", { x: col[n - 1].card.label }) : tx("Between {a} and {b}", { a: col[i - 1].card.label, b: col[i].card.label });
  };
  // The old callers: a tap on a space, putting the tile back.
  App.prototype.tapGap = function (j) { if ((this.phase === "idle" || this.phase === "pick") && this.g.hand) this.place(j, true); };
  App.prototype.putBack = function () { if (this.ctDrag) this.ctCancel(); else this.ctPickOff(); };
  // The road's machinery has nothing to do on the table.
  ["kick", "render", "stopLoop", "boardEdges", "drawScenery", "syncLine", "colourAll", "positionBadge", "nudgeGaps", "snap", "targets"].forEach((k) => { App.prototype[k] = function () {}; });
  App.prototype.finishRelayout = function () { this.layoutBoard(); };
  App.prototype.centre = function () {};
  App.prototype.setFocus = function (j) { this.focus = j; };
  App.prototype.lift = function () {};
  App.prototype.bubbleRoom = function () { return 999; };

  // ---- placing: the snap, the flip, the verdict -------------------------------------------------------
  App.prototype.place = async function (j, tapped, flyEl) {
    if (this.phase === "busy" || !this.g || this.g.over || !this.g.hand) return;
    const g = this.g, deck = this.deck, card = g.hand, n0 = g.line.length;
    const fmt = (v) => E.format(v, deck.format);
    clearTimeout(this.ctBob);
    this.phase = "busy";
    this.el.dataset.state = "busy";
    this.ctMode = "rest"; this.ctGap = -1; this.ctKey = -1;
    if (this.hand) { this.hand.classList.add("held"); this.hand.classList.remove("up"); }
    const lowerBefore = g.line[j - 1];
    // The rules first (they move a wrong tile to its true place); the board shows the drop, then the truth.
    const res = this.applyMove(j, false);
    if (res.correct) this.albumAdd(deck.id, [card.id]);
    this.rememberSeen();
    if (this.onPlaced) this.onPlaced(res);
    const entry = g.line[res.finalIndex];
    // Shown where it was dropped: the line as it would be with the card in that space, until the verdict.
    entry.hidden = true;
    const shown = g.line.slice();
    if (!res.correct) { shown.splice(res.finalIndex, 1); shown.splice(j, 0, entry); }
    const real = g.line;
    g.line = shown;
    this.layoutBoard();
    g.line = real;
    const it = this.items.get(card.id);
    this.ctInView(n0 - j);
    it.el.classList.add("landing");
    if (flyEl && !this.reduce) {
      const r = it.el.getBoundingClientRect(), gr = this.game.getBoundingClientRect();
      flyEl.style.transition = "transform .17s cubic-bezier(.2,.9,.3,1.25), width .17s, height .17s";
      flyEl.style.width = r.width + "px"; flyEl.style.height = Math.min(r.height, 140) + "px";
      flyEl.style.transform = "translate3d(" + (r.left - gr.left) + "px," + (r.top - gr.top) + "px,0) rotate(0deg)";
      await wait(175);
    }
    if (flyEl) flyEl.remove();
    it.el.classList.remove("landing");
    this.sfx("place");
    buzz(14);
    // It turns over: the number rolls up from the card below.
    it.val.classList.remove("q");
    it.val.classList.add("flip");
    if (this.reduce) it.val.textContent = fmt(card.value);
    else {
      const from = lowerBefore ? lowerBefore.card.value : card.value > 0 ? card.value * 0.2 : card.value - 10;
      await T._.roll(it.val, from === 0 ? card.value * 0.1 : from, card.value, fmt, 460);
    }
    entry.hidden = false;
    this.showValue(it, true);
    it.val.classList.remove("flip");
    const r = it.el.getBoundingClientRect(), tr = this.track.getBoundingClientRect();
    if (res.correct) {
      it.el.classList.add("ok");
      this.ctSticker(true, r, tr);
      this.sfx("right", Math.min(g.streak - 1, 12));
      buzz(18, "success");
      setTimeout(() => it.el.classList.remove("ok"), 900);
    } else {
      it.el.classList.add("bad");
      if (!this.reduce) it.el.classList.add("shake");
      this.ctSticker(false, r, tr);
      this.sfx("wrong");
      buzz([30, 40, 30], "error");
      this.ctHeart(r);
      await wait(this.reduce ? 80 : 700);
      // The ghost stays where it was put; the card travels to its true place.
      const ghost = h("div", { class: "ru-ctghost", style: "top:" + it.top + "px;height:" + Math.min(it.h, 110) + "px" });
      this.fx.append(ghost);
      setTimeout(() => ghost.remove(), 950);
      it.el.classList.remove("shake");
      this.layoutBoard();
      this.ctInView(g.line.length - 1 - res.finalIndex);
      await wait(this.reduce ? 60 : 360);
      it.el.classList.remove("bad");
    }
    this.updateStatus();
    // The climb: Rank climbs by right answers; today's game by tiles placed.
    if (this.mode === "daily" && g.climbBy === "placed") this.climbAt(0, { stage: E.placedStage(g.placements.length, g.length), left: 99 });
    else this.climbAt(g.score);
    if (res.correct && g.streak > 0 && g.streak % 5 === 0) { this.burst(it, g.streak); this.sfx("run"); }
    if (!g.over) this.showFact(entry, res.finalIndex, res.correct);
    this.say((res.correct ? tx("Correct") : tx("Wrong")) + ". " + card.label + ": " + fmt(card.value) + ". " + this.whereText(res.finalIndex));
    if (!this.reduce) await wait(res.correct ? 260 : 200);
    if (this.interrupt && this.interrupt()) return;
    if (g.over) {
      // 13 Dec 2026 (his note on answers shown too briefly): the last card stays in its true place long enough to read.
      await wait(this.reduce ? 600 : 1500);
      this.phase = "idle";
      if (this.mode === "tour") this.finishStop();
      else if (this.mode === "rush") this.rushRound();
      else this.end();
      return;
    }
    this.renderHand(!this.reduce);
    this.phase = "idle";
    this.el.dataset.state = "ready";
    if (!this.pointer && this.hand && tapped) this.hand.focus({ preventScroll: true });
  };
  // Stickers sit on the card's left, over its thumbnail, never over the number just revealed.
  App.prototype.ctSticker = function (ok, r, tr) {
    const st = h("div", { class: "ru-ctstk " + (ok ? "ok" : "bad"), "aria-hidden": "true" }, icon(ok ? T._.TICK : CROSS, 20, "currentColor", 3.4));
    st.style.left = (r.left - tr.left - 6) + "px";
    st.style.top = (r.top - tr.top + 6) + "px";
    this.fx.append(st);
    setTimeout(() => { st.classList.add("out"); setTimeout(() => st.remove(), 320); }, ok ? 900 : 1300);
  };
  // A wrong card loses a heart: one flies from the card to the hearts, which crack.
  App.prototype.ctHeart = function (r) {
    const target = this.hearts[this.g.lives];
    if (!target || this.reduce || !document.body.animate) return;
    const tr = target.getBoundingClientRect(), fly = h("div", { class: "ru-ctheartfly", "aria-hidden": "true" });
    fly.append(s("svg", { viewBox: "0 0 28 26" }, s("path", { d: HEART })));
    document.body.append(fly);
    const sx = r.left + r.width / 2 - 14, sy = r.top + 10;
    fly.animate([{ transform: "translate(" + sx + "px," + sy + "px) scale(1.3)" }, { transform: "translate(" + (sx + tr.left) / 2 + "px," + (Math.min(sy, tr.top) - 60) + "px) scale(1.1)" },
      { transform: "translate(" + tr.left + "px," + tr.top + "px) scale(.85)" }], { duration: 560, easing: "cubic-bezier(.3,.7,.4,1)" }).onfinish = () => fly.remove();
  };
  // Every 5 in a row: a badge over the card (above it, so it never covers the number).
  App.prototype.burst = function (it, n) {
    if (!it || !it.el) return;
    const b = h("span", { class: "ru-burst", text: tx("{n} in a row!", { n: n }), style: "left:50%;top:" + Math.max(0, it.top - 30) + "px" });
    this.fx.append(b);
    setTimeout(() => b.remove(), 1300);
  };

  // ---- facts live under the column, never over the cards -----------------------------------------
  App.prototype.showFact = function (entry, i, correct) {
    this.dismissFact();
    if (this.st.get("facts", true) === false) return;
    const card = entry.card, text = card.fact || "";
    const extra = this.bubbleExtra ? this.bubbleExtra(correct) : null;
    if (!text && !extra) return;
    refill(this.factEl, h("b", { text: E.format(card.value, this.deck.format) }), h("span", { text: [card.label + (text ? ": " + text : ""), extra].filter(Boolean).join(" · ") }));
    this.factEl.classList.add("on");
    clearTimeout(this.factTimer);
    this.factTimer = setTimeout(() => this.dismissFact(), correct ? 4200 : 5600);
  };
  App.prototype.dismissFact = function () {
    clearTimeout(this.factTimer);
    if (this.factEl) this.factEl.classList.remove("on");
  };

  // ---- the first game shows how, once: a hand carries a ghost of the card into the gap ---------------------------
  App.prototype.coachClassic = function () {
    if (!this.coachDue("classic") || !this.g || !this.g.hand || this.reduce) return;
    const game = this.game;
    setTimeout(() => {
      if (!this.g || !this.g.line || !this.hand || this.moves.length || game !== this.game || this.phase !== "idle" || game.querySelector(".ru-ctdemo")) return; // Round 30: left the game before the hint (an error on the home, caught by the new error reports)
      const n = this.g.line.length, gTop = Math.max(1, Math.floor(n / 2));
      const col = this.g.line.slice().reverse(), above = this.items.get(col[gTop - 1].card.id), below = this.items.get(col[Math.min(gTop, n - 1)].card.id);
      if (!above || !below) return;
      const gr = game.getBoundingClientRect(), hr = this.hand.getBoundingClientRect(), br = this.board.getBoundingClientRect();
      const ar = above.el.getBoundingClientRect(), gy = gTop >= n ? ar.bottom + 6 : (ar.top + below.el.getBoundingClientRect().top) / 2 + ar.height / 2;
      const ghost = h("div", { class: "gc", style: this.picStyle(this.g.hand, this.deck.id) }, this.pic(this.g.hand, this.deck.id, "ru-ctpic"));
      const finger = h("span", { class: "finger" });
      const box = h("div", { class: "ru-ctdemo ru-coach", "aria-hidden": "true" }, ghost, finger);
      game.append(box);
      const x0 = hr.left - gr.left, y0 = hr.top - gr.top, x1 = br.left - gr.left, y1 = gy - gr.top - 48;
      const loop = (k) => {
        if (!box.isConnected) return;
        ghost.animate([{ transform: "translate(" + x0 + "px," + y0 + "px)", width: hr.width + "px", height: hr.height + "px", opacity: 0 },
          { transform: "translate(" + x0 + "px," + (y0 - 8) + "px)", width: hr.width + "px", height: hr.height + "px", opacity: 0.85, offset: 0.18 },
          { transform: "translate(" + x1 + "px," + y1 + "px)", width: br.width + "px", height: "96px", opacity: 0.85, offset: 0.8 },
          { transform: "translate(" + x1 + "px," + y1 + "px)", width: br.width + "px", height: "96px", opacity: 0 }], { duration: 1900, easing: "ease-in-out" });
        finger.animate([{ transform: "translate(" + (x0 + hr.width / 2 - 22) + "px," + (y0 + hr.height / 2) + "px)", opacity: 0 },
          { transform: "translate(" + (x0 + hr.width / 2 - 22) + "px," + (y0 + hr.height / 2) + "px)", opacity: 1, offset: 0.18 },
          { transform: "translate(" + (x1 + br.width / 2 - 22) + "px," + (y1 + 96) + "px)", opacity: 1, offset: 0.8 },
          { transform: "translate(" + (x1 + br.width / 2 - 22) + "px," + (y1 + 96) + "px)", opacity: 0 }], { duration: 1900, easing: "ease-in-out" }).onfinish = () => { if (k > 1) setTimeout(() => loop(k - 1), 500); else box.remove(); };
      };
      loop(2);
      game.addEventListener("pointerdown", () => box.remove(), { capture: true, once: true });
    }, 700);
  };
  App.prototype.coachOff = function () { if (this.game) this.game.querySelectorAll(".ru-coach").forEach((c) => { c.dispatchEvent(new Event("ru-gone")); c.remove(); }); };

  // ---- the end: the line as you left it -------------------------------------------------------------
  App.prototype.seePath = function (dim) {
    const panel = this.el.querySelector(".ru-panel");
    const layer = panel && panel.closest(".ru-overlay");
    if (layer) layer.hidden = true;
    const back = h("button", { class: "ru-btn ru-btn-primary ru-ctback", type: "button", text: tx("Back"), onclick: () => { back.remove(); if (layer) layer.hidden = false; } });
    if (this.game) this.game.append(back);
    this.ctMode = "rest";
    this.layoutBoard();
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
