/* Skala — the friend games (Round 17, his picks of 11 Nov 2026 from https://claude.ai/artifact/SvfdSY8HA5NWvMyu8HNQGU,
 * in place of Settle it and Know me): Blind rank, How well do you know me, Call it. Load after friends.js.
 *  - Blind rank: five tiles of a category come one at a time; each goes into a slot from 1 to 5 before the next shows,
 *    and can't be moved. Scored against the real numbers. The link deals a friend the same five, with your score.
 *    Its opinions half (Round 18): five things from a list (foods, snacks, films) placed by taste; the link carries your
 *    order, and a friend who places the same five sees how many are in the same place as yours.
 *  - How well do you know me: you put a list in your order; friends rank it from your link; under the link stays a
 *    board of who knows you best (supabase/migrations/20261111000003_friend_games.sql).
 *  - Call it: a question about something still to happen and its options; friends lock their order; the maker enters
 *    the real order once it's decided, and everyone is scored: 3 points for the exact place, 1 for one place off. */
(function (root) {
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._ || !T._.ranker) throw new Error("Skala: load more.js before party.js");
  const { App, h, icon, PATH, CROSS, TICK, LEVEL_NAMES, pageHead, tx, rich, win, plural, ranker, findList, LISTS, squares, tickRow } = T._;
  const art = (id, size) => root.TriviwArt.art(id, size);
  const BLIND = 5;
  const HEART = "M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z";
  const newSeed = () => 1 + Math.floor(Math.random() * 2147483000);
  const keep = (st, key, item, most) => st.set(key, [item].concat(st.get(key, []).filter((x) => x.code !== item.code)).slice(0, most || 12));
  const offline = () => tx("Couldn't connect, try again");

  // ---- Blind rank ----------------------------------------------------------------------------------------------------

  // Five tiles of a category, dealt the way the game deals them (distinct numbers, fit for the level), from a seed.
  App.prototype.blindDeal = function (deck, seed, lvl) {
    const g = E.createGame(deck, { rand: E.rng(seed), length: BLIND, level: lvl || "normal" });
    const out = [g.line[0].card];
    while (g.hand && out.length < BLIND) { const c = g.hand; out.push(c); E.place(g, g.line.filter((e) => e.card.value < c.value).length); }
    return out.slice(0, BLIND);
  };
  // Pick a category, every one of them, by topic.
  App.prototype.blind = function (kind) {
    const topics = this.topicList ? this.topicList() : [], taste = kind === "taste";
    const nameOf = (g) => { const t = topics.find((x) => x.key === g); return t ? t.name : g; };
    const row = (d) => h("button", { class: "ru-pickrow", type: "button", "data-deck": d.id, onclick: () => this.blindPlay({ deck: d }) }, win(d.id, 40), h("span", { class: "nm", text: d.name }));
    const tasteRow = (t) => h("button", { class: "ru-pickrow ru-tasterow", type: "button", "data-taste": t.id, onclick: () => this.tastePlay({ list: t }) },
      h("span", { class: "ru-tastemark", "aria-hidden": "true" }, icon(HEART, 22, "currentColor", 2.4)),
      h("span", { class: "nm" }, t.title, h("small", { text: t.items.slice(0, 3).join(", ") + "…" })));
    const kindBtn = (k, label) => h("button", { type: "button", "aria-pressed": String((k === "taste") === taste), "data-kind": k, text: label, onclick: () => this.blind(k) });
    this.page("blind", "friends", [
      pageHead(tx("Blind rank"), () => this.friends()),
      h("div", { class: "ru-filters ru-blindkind", role: "group", "aria-label": tx("Blind rank") }, kindBtn("facts", tx("Facts")), kindBtn("taste", tx("Opinions"))),
      taste ? h("section", { class: "ru-blindgroup", "aria-label": tx("Opinions") }, h("div", { class: "ru-picklist" }, T._.tastes().map(tasteRow)))
        : this.groups().map((g) => h("section", { class: "ru-blindgroup", "aria-label": nameOf(g.name) }, h("h3", { text: nameOf(g.name) }), h("div", { class: "ru-picklist" }, g.decks.map(row))))
    ]);
  };
  // The screen both halves play on: what's in hand, and the five slots (a placed one is no longer a button).
  App.prototype.blindScreen = function (x) {
    this.page("blind-play", null, [
      // A category's name sits in the row; an opinions list's (a whole phrase in some languages) gets a line of its own.
      h("div", { class: "ru-x-head ru-blindhead" + (x.art ? "" : " own") },
        h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": tx("Exit"), title: tx("Exit"), onclick: () => this.friends() }, icon(CROSS, 22, "currentColor", 3)),
        x.art || null, x.art ? h("h2", { class: "ru-title", text: x.title }) : h("span", { class: "ru-blindgap" }), h("span", { class: "ru-blindcount", text: tx("{a} of {b}", { a: x.at + 1, b: BLIND }) })),
      x.art ? null : h("h2", { class: "ru-x-h ru-blindtitle", text: x.title }),
      x.banner ? h("div", { class: "ru-x-banner", text: x.banner }) : null,
      h("div", { class: "ru-blindnow", "aria-live": "polite" }, h("small", { text: tx("Where does this go?") }), h("b", { text: x.label }), x.detail ? h("span", { text: x.detail }) : null),
      h("div", { class: "ru-blindslots", role: "group", "aria-label": tx("Slots") },
        x.top ? h("span", { class: "ru-hsign", text: x.top }) : null,
        x.slots.map((s, i) => s !== null ? h("div", { class: "ru-blindslot full", "data-slot": String(i) }, h("span", { class: "n", text: String(i + 1) }), h("span", { class: "nm", text: s }))
          : h("button", { class: "ru-blindslot", type: "button", "data-slot": String(i), "aria-label": tx("Put it at number {n}", { n: i + 1 }), onclick: () => x.place(i) }, h("span", { class: "n", text: String(i + 1) }), h("span", { class: "nm", text: tx("Put it here") }))),
        x.bottom ? h("span", { class: "ru-hsign", text: x.bottom }) : null)
    ]);
  };
  // o: { deck, seed?, lvl?, beat?, by? } (beat and by: a friend's score and name, from their link).
  App.prototype.blindPlay = function (o) {
    if (this.cardsAll === false) { this.whenCards(() => this.blindPlay(o)); return; }
    const deck = o.deck, lvl = o.lvl || this.level(), seed = o.seed || newSeed();
    const five = this.blindDeal(deck, seed, lvl), slots = Array(BLIND).fill(null);
    let at = 0;
    this.note("play", "blind", deck.id);
    const draw = () => {
      const c = five[at];
      this.blindScreen({ art: win(deck.id, 40), title: deck.name, at: at, label: c.label, detail: c.detail, top: deck.top, bottom: deck.bottom, place: place,
        banner: o.beat !== undefined ? (o.by ? tx("{name} got {n} of 5, your turn", { name: o.by, n: o.beat }) : tx("Your friend got {n} of 5, your turn", { n: o.beat })) : null,
        slots: slots.map((s) => (s ? s.label : null)) });
    };
    const place = (i) => {
      if (slots[i]) return;
      slots[i] = five[at]; at++;
      this.tick && this.tick();
      if (at < BLIND) draw(); else this.blindEnd(o, deck, lvl, seed, slots, five);
    };
    draw();
  };
  App.prototype.blindEnd = function (o, deck, lvl, seed, slots, dealt) {
    const truth = slots.slice().sort((a, b) => b.value - a.value), ok = slots.map((c, i) => c === truth[i]), right = ok.filter(Boolean).length;
    // The moment it hurt (research, 13 Nov 2026: name the agony): a tile whose true place was already taken when it came.
    const agony = (dealt || []).find((c, k) => { const t = truth.indexOf(c); return dealt.slice(0, k).some((x) => slots.indexOf(x) === t); });
    // Everyone who played these five, best first (Round 19): saved once per device, shown here and from Your games.
    const key = seed + ":" + deck.id + ":" + lvl, board = h("section", { class: "ru-blindboard", "aria-label": tx("This five, played by") });
    keep(this.st, "blinds", { code: key, deck: deck.id, seed: seed, lvl: lvl }, 12);
    if (this.cloud) this.cloud.rpc("play_blind", { key: key, dev: this.dev(), name: this.myName() || "", score: right }).then((r) => { if (r.ok) this.drawBlindBoard(board, r.data); });
    this.note("end", "blind", deck.id, right, { deck: deck.id, tiles: BLIND });
    if (this.histAdd) this.histAdd({ m: "blind", d: deck.id, l: lvl, s: right, n: BLIND, r: right, of: BLIND, tl: truth.map((c) => [c.id, slots.indexOf(c) === truth.indexOf(c) ? 1 : 0]) });
    if (this.gameDone) this.gameDone("blind");
    const name = this.myName(), link = this.linkWith(Object.assign({ blind: seed, cat: deck.id, lvl: lvl, s: right }, name ? { n: name } : {}));
    const text = tx("Blind rank, {name}: {a} of 5", { name: deck.name, a: right }) + "\n" + tickRow(ok) + "\n" + tx("Can you beat me?");
    const vs = o.beat !== undefined ? (right > o.beat ? tx("You beat {name}'s {n}", { name: o.by || tx("your friend"), n: o.beat }) : right === o.beat ? tx("You tied with {name} on {n}", { name: o.by || tx("your friend"), n: o.beat }) : tx("{name} got {n}", { name: o.by || tx("Your friend"), n: o.beat })) : null;
    this.page("blind-end", null, [
      pageHead(tx("Blind rank"), () => this.friends()),
      h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: right, b: BLIND }) }), h("p", { class: "ru-sub", text: vs || tx("in the right place") }),
        agony ? h("p", { class: "ru-agony", text: tx("{x} had nowhere to go", { x: agony.label }) }) : null),
      squares(ok),
      // Your five in the order you put them (mockup B): each one right, or where it really goes.
      h("section", { class: "ru-hpath ru-blindmine" },
        deck.top ? h("span", { class: "ru-hsign", text: deck.top }) : null,
        slots.map((c, i) => h("div", { class: "ru-htile", "data-id": c.id, "data-slot": String(i) }, h("span", { class: "no", text: String(i + 1) }),
          h("span", { class: "tx" }, h("b", { text: c.label }),
            h("span", { class: "ru-reallyline" }, h("small", { text: E.format(c.value, deck.format) }),
              h("span", { class: "ru-really" + (ok[i] ? " ok" : ""), text: ok[i] ? tx("Right@@one in the right place") : tx("Really number {n}", { n: truth.indexOf(c) + 1 }) }))))),
        deck.bottom ? h("span", { class: "ru-hsign", text: deck.bottom }) : null),
      board,
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "blind-share", text: o.beat !== undefined ? tx("Challenge back") : tx("Challenge friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "blind") }),
        h("button", { class: "ru-btn", type: "button", "data-act": "blind-again", text: tx("Play again"), onclick: () => this.blindPlay({ deck: deck, lvl: lvl }) }))
    ]);
    this.fitHistory && this.fitHistory();
  };

  // The board under a Blind rank link: everyone who played those five, best first; you as You.
  App.prototype.drawBlindBoard = function (box, list) {
    if (!box || !Array.isArray(list) || list.length < 1) return;
    box.replaceChildren(h("h2", { class: "ru-x-h", text: tx("This five, played by") }),
      h("ol", { class: "ru-board-list" }, list.map((b, i) => h("li", { class: b.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }),
        h("b", { text: b.me ? tx("You") : b.name || tx("A friend") }), h("span", { class: "sc", text: tx("{a} of {b}", { a: b.score, b: BLIND }) })))));
  };
  // A Blind rank challenge from Your games: its board, then play it again or send it on.
  App.prototype.openBlindBoard = async function (x) {
    const deck = this.decks.find((d) => d.id === x.deck);
    if (!deck) { this.friends(); return; }
    const board = h("section", { class: "ru-blindboard" });
    const name = this.myName(), link = this.linkWith(Object.assign({ blind: x.seed, cat: deck.id, lvl: x.lvl }, name ? { n: name } : {}));
    this.page("blind-board", "friends", [pageHead(tx("Blind rank"), () => this.friends()), h("h2", { class: "ru-x-h", text: deck.name }), board,
      h("div", { class: "ru-x-buttons" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "blind-share", text: tx("Send to the group"),
        onclick: (e) => this.shareText(tx("Blind rank, {name}", { name: deck.name }) + "\n" + tx("Can you beat me?"), link, e.currentTarget, "blind") }))]);
    const r = this.cloud ? await this.cloud.rpc("get_blind", { key: x.code, dev: this.dev() }) : { ok: false };
    if (r.ok) this.drawBlindBoard(board, r.data);
  };

  // ---- Blind rank, opinions --------------------------------------------------------------------------------------------

  // Five of a list's things, in the order they come, from a seed (a link deals a friend the same five, the same way).
  const tasteDeal = (list, seed) => {
    const r = E.rng(seed), idx = list.items.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return idx.slice(0, BLIND);
  };
  const tasteKey = (list, seed) => list.id + ":" + seed;
  // o: { list, seed?, theirs?, by? } (theirs and by: a friend's order and name, from their link).
  App.prototype.tastePlay = function (o) {
    const list = o.list, seed = o.seed || newSeed(), five = tasteDeal(list, seed), slots = Array(BLIND).fill(null);
    let at = 0;
    this.note("play", "taste", list.id);
    const place = (i) => {
      if (slots[i] !== null) return;
      slots[i] = five[at]; at++;
      this.tick && this.tick();
      if (at < BLIND) draw(); else this.tasteEnd(o, list, seed, slots, true);
    };
    const draw = () => this.blindScreen({ title: list.title, at: at, label: list.items[five[at]], place: place,
      banner: o.theirs ? (o.by ? tx("Do you agree with {name}?", { name: o.by }) : tx("Do you agree with your friend?")) : null,
      slots: slots.map((s) => (s === null ? null : list.items[s])) });
    draw();
  };
  // mine: the item numbers in your order. fresh: just played (saved and counted); otherwise opened again from a link.
  App.prototype.tasteEnd = function (o, list, seed, mine, fresh) {
    if (fresh) {
      this.st.set("tastes", [{ k: tasteKey(list, seed), o: mine }].concat(this.st.get("tastes", []).filter((x) => x.k !== tasteKey(list, seed))).slice(0, 30));
      if (this.gameDone) this.gameDone("taste");
    }
    const name = this.myName(), link = this.linkWith(Object.assign({ taste: list.id, d: seed, o: mine.join("") }, name ? { n: name } : {}));
    const theirs = o.theirs, by = o.by, same = theirs ? mine.map((x, k) => x === theirs[k]) : null, agree = same ? same.filter(Boolean).length : 0;
    if (fresh) this.note("end", "taste", list.id, theirs ? agree : null);
    const text = tx("Blind rank: {name}", { name: list.title }) + "\n" + (theirs ? tickRow(same) + "\n" + tx("We agree on {a} of 5", { a: agree }) : tx("Do you agree with me?"));
    const gap = theirs ? mine.map((x) => ({ x: x, a: mine.indexOf(x) + 1, b: theirs.indexOf(x) + 1 })).sort((p, q) => Math.abs(q.a - q.b) - Math.abs(p.a - p.b))[0] : null;
    const split = gap && gap.a !== gap.b ? h("p", { class: "ru-agony", text: tx("{x}: you put it number {a}, {name} put it number {b}", { x: list.items[gap.x], a: gap.a, b: gap.b, name: by || tx("your friend") }) }) : null;
    const row = (x, k) => h("div", { class: "ru-item" + (same ? (same[k] ? " ok" : " miss") : ""), "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }),
      h("span", { class: "nm" }, list.items[x], same && !same[k] ? h("small", { text: by ? tx("{name} put {x}", { name: by, x: list.items[theirs[k]] }) : tx("Your friend put {x}", { x: list.items[theirs[k]] }) }) : null));
    this.page("blind-end", null, [
      pageHead(tx("Blind rank"), () => this.friends()),
      theirs ? h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: agree, b: BLIND }) }),
        h("p", { class: "ru-sub", text: by ? tx("in the same place as {name}", { name: by }) : tx("in the same place as your friend") }), split) : null,
      theirs ? squares(same) : null,
      h("h2", { class: "ru-x-h", text: list.title }),
      h("div", { class: "ru-items ru-tasteorder" }, mine.map(row)),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "taste-share", text: theirs ? tx("Send yours back") : tx("Compare with friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "taste") }),
        theirs ? h("button", { class: "ru-btn", type: "button", "data-act": "taste-more", text: tx("Play another"), onclick: () => this.blind("taste") })
          : h("button", { class: "ru-btn", type: "button", "data-act": "taste-again", text: tx("Play again"), onclick: () => this.tastePlay({ list: list }) }))
    ]);
  };
  // A friend's opinions link: play the same five blind, or, if you already have, see how you compare straight away.
  App.prototype.openTaste = function (q) {
    const list = T._.tastes(true).find((t) => t.id === q.get("taste")), seed = +(q.get("d") || 0);
    if (!list || !(seed > 0)) { this.friends(); return; }
    const deal = tasteDeal(list, seed), o = (q.get("o") || "").split("").map(Number), by = (q.get("n") || "").trim().slice(0, 20) || undefined;
    const theirs = o.length === BLIND && o.slice().sort().join() === deal.slice().sort().join() ? o : null;
    const had = this.st.get("tastes", []).find((x) => x.k === tasteKey(list, seed)), mine = had && had.o;
    if (mine && theirs && mine.join("") !== theirs.join("")) this.tasteEnd({ theirs: theirs, by: by }, list, seed, mine, false);
    else if (mine) this.tasteEnd({}, list, seed, mine, false);
    else this.tastePlay({ list: list, seed: seed, theirs: theirs, by: by });
  };

  // ---- How well do you know me ---------------------------------------------------------------------------------------

  App.prototype.quizMake = function (listId) {
    const list = findList(listId) || LISTS[0];
    const name = this.nameBox();
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const make = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "quiz-make", text: tx("Make my quiz"), disabled: true, onclick: async () => {
      const n = name.value.trim().slice(0, 20);
      if (!picked) { err.textContent = tx("Pick all {n} first", { n: list.items.length }); return; }
      if (!n) { err.textContent = tx("Type your first name"); name.focus(); return; }
      this.st.set("fname", n);
      make.disabled = true;
      const r = this.cloud ? await this.cloud.rpc("create_quiz", { list: list.id, ord: picked, dev: this.dev(), name: n }) : { ok: false };
      make.disabled = false;
      if (!r.ok) { err.textContent = offline(); return; }
      keep(this.st, "quizzes", { code: r.data.code, list: list.id });
      this.note("play", "quiz", list.id);
      this.quizShow(r.data);
    } });
    this.page("quiz-make", "friends", [
      pageHead(tx("How well do you know me?"), () => this.friends()),
      h("p", { class: "ru-sub", text: tx("Put them in your order, favourite first") }),
      h("div", { class: "ru-filters ru-lists", role: "group", "aria-label": tx("Lists") }, LISTS.map((l) => h("button", { type: "button", "aria-pressed": String(l.id === list.id), text: l.name, "data-list": l.id, onclick: () => this.quizMake(l.id) }))),
      ranker(list.items, (order) => { picked = order; make.disabled = !order; err.textContent = ""; }, null, true),
      name, err, make
    ]);
  };
  // A quiz: what the maker sees, or someone who has ranked it (the board of who knows them best), or a first visit.
  App.prototype.openQuiz = async function (code) {
    const r = this.cloud ? await this.cloud.rpc("get_quiz", { code: code, dev: this.dev() }) : { ok: false, error: "offline" };
    if (!r.ok) { this.friends(); this.say(r.error === "gone" ? tx("This quiz has ended") : offline()); return; }
    if (r.data.mine || r.data.answered) this.quizShow(r.data); else this.quizAnswer(r.data);
  };
  // Closeness (Round 19, from the research): 2 for an item in the exact place, 1 for one place off; out of 2 per item.
  const closeness = (mine, ord) => mine.reduce((s0, x, k) => { const t = ord.indexOf(x); return s0 + (t === k ? 2 : Math.abs(t - k) === 1 ? 1 : 0); }, 0);
  App.prototype.quizBoard = function (d) {
    const list = findList(d.list), of = d.most || (list ? list.items.length * 2 : 10);
    if (!d.board || !d.board.length) return h("p", { class: "ru-nempty", text: tx("No one yet: send it to your friends") });
    return h("ol", { class: "ru-board-list", "aria-label": tx("Who knows {name} best", { name: d.maker }) },
      d.board.map((b, i) => h("li", { class: b.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }), h("b", { text: b.me ? tx("You") : b.name }), h("span", { class: "sc", text: tx("{a} of {b}", { a: b.score, b: of }) }))));
  };
  App.prototype.quizShow = function (d) {
    const list = findList(d.list);
    if (!list) { this.friends(); return; }
    const link = this.linkWith({ quiz: d.code, n: d.maker }), text = tx("How well do you know me? Rank my {what}", { what: list.what });
    const me = d.mine, mineOrd = d.mineOrd || null, ord = d.ord || [];
    const most = d.most || ord.length * 2, right = mineOrd ? closeness(mineOrd, ord) : 0;
    const warm = right >= most ? tx("You know {name} perfectly", { name: d.maker }) : right >= most * 0.8 ? tx("Basically {name}'s twin", { name: d.maker })
      : right >= most * 0.5 ? tx("You know {name} well", { name: d.maker }) : right >= most * 0.3 ? tx("Not bad") : tx("Time to get to know {name} better", { name: d.maker });
    const told = tx("I got {a} of {b} on {name}'s {what}", { a: right, b: most, name: d.maker, what: list.what });
    this.page("quiz", "friends", [
      pageHead(tx("How well do you know me?"), () => this.friends()),
      me ? null : h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: right, b: most }) }), h("p", { class: "ru-sub", text: warm })),
      me ? null : squares(mineOrd.map((x, k) => x === ord[k])),
      h("h2", { class: "ru-x-h", text: me ? tx("Your {what}", { what: list.what }) : tx("{name}'s order:", { name: d.maker }) }),
      h("div", { class: "ru-items" }, ord.map((i, k) => h("div", { class: "ru-item" + (me ? "" : mineOrd[k] === i ? " ok" : Math.abs(mineOrd.indexOf(i) - k) === 1 ? " near" : " miss"), "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: list.items[i] })))),
      h("h2", { class: "ru-x-h", text: tx("Who knows {name} best", { name: me ? tx("you") : d.maker }) }),
      this.quizBoard(d),
      h("div", { class: "ru-x-buttons" },
        // The friend's first button tells the maker (research: nothing else tells them someone answered).
        me ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "quiz-send", text: tx("Send to friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "quiz") })
          : h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "quiz-tell", text: tx("Tell {name} my score", { name: d.maker }), onclick: (e) => this.shareText(told, link, e.currentTarget, "quiz-score") }),
        me ? h("button", { class: "ru-btn", type: "button", "data-act": "quiz-new", text: tx("Make another"), onclick: () => this.quizMake(d.list) })
          : h("button", { class: "ru-btn", type: "button", "data-act": "quiz-own", text: tx("Make your own"), onclick: () => this.quizMake(d.list) }))
    ]);
  };
  App.prototype.quizAnswer = function (d) {
    const list = findList(d.list);
    if (!list) { this.friends(); return; }
    const name = this.nameBox(), err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const done = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "quiz-done", text: tx("Done: see my score"), disabled: true, onclick: async () => {
      const n = name.value.trim().slice(0, 20);
      if (!picked) return;
      if (!n) { err.textContent = tx("Type your first name"); name.focus(); return; }
      this.st.set("fname", n);
      done.disabled = true;
      const r = await this.cloud.rpc("answer_quiz", { code: d.code, dev: this.dev(), name: n, ord: picked });
      done.disabled = false;
      if (!r.ok) { err.textContent = offline(); return; }
      this.note("end", "quiz", d.list, closeness(r.data.mineOrd || [], r.data.ord || []));
      if (this.gameDone) this.gameDone("quiz");
      this.quizShow(r.data);
    } });
    this.page("quiz-answer", "friends", [
      pageHead(tx("How well do you know me?"), () => this.friends()),
      h("div", { class: "ru-x-banner", text: tx("How well do you know {name}?", { name: d.maker }) }),
      h("h2", { class: "ru-x-h", text: tx("Rank {name}'s {what}", { name: d.maker, what: list.what }) }),
      ranker(list.items, (order) => { picked = order; done.disabled = !order; }, null, true),
      name, err, done
    ]);
  };

  // ---- Call it -------------------------------------------------------------------------------------------------------

  const CALL_MIN = 3, CALL_MAX = 6;
  // The ready-made events' questions, in the player's language (the server keeps the English line).
  const EVENT_Q = {
    epl2027: () => tx("Premier League 2026–27: who finishes highest?"),
    ipl2027: () => tx("IPL 2027: who finishes highest in the league?"),
    films2026: () => tx("Which makes the most worldwide by 31 January 2027?")
  };
  const TOPIC = { football: () => tx("Football"), cricket: () => tx("Cricket"), films: () => tx("Films") };
  const qOf = (d) => (d.kind === "event" && EVENT_Q[d.code] ? EVENT_Q[d.code]() : d.q);
  App.prototype.callHome = async function () {
    const events = h("div", { class: "ru-events", "aria-busy": "true" });
    this.page("call-home", "friends", [
      pageHead(tx("Call it"), () => this.friends()),
      events,
      h("button", { class: "ru-btn ru-btn-friend", type: "button", "data-act": "call-own", text: tx("Make your own call"), onclick: () => this.callMake() })
    ]);
    const r = this.cloud ? await this.cloud.rpc("get_events", { dev: this.dev() }) : { ok: false };
    events.removeAttribute("aria-busy");
    if (!r.ok || !Array.isArray(r.data)) { events.replaceChildren(); return; }
    events.replaceChildren(...r.data.map((d) => h("button", { class: "ru-event" + (d.settled ? " done" : ""), type: "button", "data-call": d.code, onclick: () => this.callShow(d) },
      h("span", { class: "top" }, d.topic && TOPIC[d.topic] ? h("span", { class: "chip", "data-topic": d.topic, text: TOPIC[d.topic]() }) : null, lockNote(d, true)),
      h("b", { text: qOf(d) }),
      h("span", { class: "go" }, d.settled ? tx("How it ended") : d.myOrd ? tx("Your call") : d.open === false ? tx("Calls have closed") : tx("Lock my call"), icon(PATH.next, 16, "currentColor", 2.6)))));
  };
  App.prototype.callMake = function (draft) {
    const d = draft || { q: "", items: ["", "", "", ""], closes: "" };
    const err = h("p", { class: "ru-err", role: "status" });
    const q = h("input", { class: "ru-in", type: "text", maxlength: "80", placeholder: tx("Who will top the league this season?"), "aria-label": tx("Your question") });
    q.value = d.q;
    const boxes = d.items.map((v, i) => { const b = h("input", { class: "ru-in", type: "text", maxlength: "30", placeholder: tx("Option {n}", { n: i + 1 }), "aria-label": tx("Option {n}", { n: i + 1 }) }); b.value = v; return b; });
    const closes = h("input", { class: "ru-in", type: "datetime-local", "aria-label": tx("Calls close (optional)"), "data-act": "call-closes" });
    closes.value = d.closes || "";
    const read = () => ({ q: q.value.trim(), items: boxes.map((b) => b.value.trim()), closes: closes.value });
    const next = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-next", text: tx("Next: your call"), onclick: () => {
      const x = read(), items = x.items.filter(Boolean);
      if (!x.q) { err.textContent = tx("Write your question"); q.focus(); return; }
      if (items.length < CALL_MIN) { err.textContent = tx("Add at least {n} options", { n: CALL_MIN }); return; }
      if (new Set(items.map((s) => s.toLowerCase())).size !== items.length) { err.textContent = tx("Each option only once"); return; }
      if (x.closes && !(new Date(x.closes).getTime() > Date.now())) { err.textContent = tx("Pick a time still to come"); closes.focus(); return; }
      this.callMyOrder({ q: x.q, items: items, closes: x.closes });
    } });
    this.page("call-make", "friends", [
      pageHead(tx("Call it"), () => this.friends()),
      q,
      h("div", { class: "ru-callopts" }, boxes),
      boxes.length < CALL_MAX ? h("button", { class: "ru-link", type: "button", "data-act": "call-add", text: tx("Add an option"), onclick: () => { const x = read(); x.items.push(""); this.callMake(x); } }) : null,
      h("label", { class: "ru-calllock" }, h("span", { text: tx("Calls close (optional)") }), closes),
      err, next
    ]);
  };
  App.prototype.callMyOrder = function (x) {
    const name = this.nameBox(), err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const make = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-make", text: tx("Lock my call"), disabled: true, onclick: async () => {
      const n = name.value.trim().slice(0, 20);
      if (!picked) return;
      if (!n) { err.textContent = tx("Type your first name"); name.focus(); return; }
      this.st.set("fname", n);
      make.disabled = true;
      const r = this.cloud ? await this.cloud.rpc("create_call", { q: x.q, items: x.items, dev: this.dev(), name: n, ord: picked, closes: x.closes ? new Date(x.closes).toISOString() : null }) : { ok: false };
      make.disabled = false;
      if (!r.ok) { err.textContent = offline(); return; }
      keep(this.st, "calls", { code: r.data.code, q: r.data.q, mine: true, closes: r.data.closes || null });
      this.note("play", "call", null);
      this.callShow(r.data);
    } });
    this.page("call-make", "friends", [
      pageHead(tx("Call it"), () => this.callMake({ q: x.q, items: x.items.concat(Array(Math.max(0, 4 - x.items.length)).fill("")), closes: x.closes })),
      h("h2", { class: "ru-x-h", text: x.q }),
      h("p", { class: "ru-sub", text: tx("Your call: tap them in the order you think it ends") }),
      ranker(x.items, (order) => { picked = order; make.disabled = !order; }, null, true),
      name, err, make
    ]);
  };
  App.prototype.openCall = async function (code) {
    const r = this.cloud ? await this.cloud.rpc("get_call", { code: code, dev: this.dev() }) : { ok: false, error: "offline" };
    if (!r.ok) { this.friends(); this.say(r.error === "gone" ? tx("This call has ended") : offline()); return; }
    this.callShow(r.data);
  };
  // "Calls close 15 Nov, 18:00" in the player's language, or "Calls closed ..." once past.
  const lockNote = (d, short) => {
    if (short && d.settled) return h("span", { class: "ru-calllocknote", text: tx("Decided") });
    if (!d.closes || d.settled) return null;
    let when = "";
    try { when = new Date(d.closes).toLocaleString(document.documentElement.dataset.lang || undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { when = String(d.closes).slice(0, 16).replace("T", " "); }
    return h("p", { class: "ru-small ru-calllocknote", text: d.open === false ? tx("Calls closed {when}", { when: when }) : tx("Calls close {when}", { when: when }) });
  };
  const crowd = (d) => (d.kind === "event" && Array.isArray(d.crowd) && d.crowd.length ? h("section", { class: "ru-crowd" }, h("h2", { class: "ru-x-h", text: tx("The crowd's call") }),
    h("div", { class: "ru-items" }, d.crowd.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[i] }))))) : null);
  const everyone = (d) => d.kind === "event" ? crowd(d) : (Array.isArray(d.calls) && d.calls.length ? h("section", { class: "ru-allcalls" }, h("h2", { class: "ru-x-h", text: tx("Everyone's calls") }),
    h("ol", { class: "ru-board-list" }, d.calls.map((c) => h("li", { class: c.me ? "me" : null }, h("b", { text: c.me ? tx("You") : c.name }),
      h("span", { class: "sc ord", text: (c.ord || []).map((i, k) => (k + 1) + " " + d.items[i]).join(" · ") }))))) : null);
  App.prototype.callShow = function (d) {
    const ev = d.kind === "event", link = this.linkWith(ev ? { call: d.code } : { call: d.code, q: d.q, n: d.maker }), text = tx("Call it: {q}", { q: qOf(d) }) + "\n" + tx("Lock your order before it's decided");
    const items = d.items, order = (o) => h("div", { class: "ru-items" }, o.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: items[i] }))));
    const send = h("button", { class: "ru-btn" + (d.settled ? "" : " ru-btn-primary"), type: "button", "data-act": "call-send", text: d.settled ? tx("Send the results") : tx("Send to friends"), onclick: (e) => this.shareText(d.settled ? text.split("\n")[0] : text, link, e.currentTarget, "call") });
    let body;
    if (d.settled) {
      const mine = (d.table || []).find((t) => t.me);
      body = [
        h("p", { class: "ru-sub", text: tx("How it ended") }), order(d.result),
        // An event: your points and your place among everyone who called it; a friends' call: the whole table.
        ev ? (mine ? h("div", { class: "ru-x-center ru-callmine" }, h("div", { class: "ru-x-big", text: tx("{a} of {b} points", { a: mine.points, b: d.most }) }),
          d.rank ? h("p", { class: "ru-sub", text: tx("Number {r} of {n} players", { r: d.rank, n: d.count }) }) : null) : null)
          : [h("h2", { class: "ru-x-h", text: tx("Who called it best") }),
            h("ol", { class: "ru-board-list" }, (d.table || []).map((t, i) => h("li", { class: t.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }), h("b", { text: t.me ? tx("You") : t.name }), h("span", { class: "sc", text: tx("{a} of {b} points", { a: t.points, b: d.most }) }))))],
        ev ? crowd(d) : null,
        h("div", { class: "ru-x-buttons" }, send, h("button", { class: "ru-btn", type: "button", "data-act": "call-new", text: tx("Make a new call"), onclick: () => this.callMake() }))];
    } else if (d.myOrd) {
      body = [
        h("p", { class: "ru-sub", text: tx("Your call") }), order(d.myOrd),
        everyone(d),
        ev ? null : h("p", { class: "ru-small", text: tx("Called by {names}", { names: d.names.map((x) => x.me ? tx("you") : x.name).join(", ") }) }),
        h("div", { class: "ru-x-buttons" }, send,
          d.mine ? h("button", { class: "ru-btn", type: "button", "data-act": "call-result", text: tx("Enter the result"), onclick: () => this.callResult(d) })
            : d.open === false ? null : h("button", { class: "ru-btn", type: "button", "data-act": "call-change", text: tx("Change my call"), onclick: () => this.callPick(d) }))];
    } else if (d.open === false) {
      // Calls have closed and this friend never called it: who did, and their own call next time.
      body = [
        everyone(d) || (ev ? null : h("p", { class: "ru-small", text: tx("Called by {names}", { names: d.names.map((x) => x.name).join(", ") }) })),
        h("div", { class: "ru-x-buttons" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-new", text: tx("Make a new call"), onclick: () => this.callMake() }))];
    } else return this.callPick(d);
    this.page("callit", "friends", [pageHead(tx("Call it"), () => (d.kind === "event" ? this.callHome() : this.friends())), h("h2", { class: "ru-x-h ru-callq", text: qOf(d) }), lockNote(d), body]);
  };
  App.prototype.callPick = function (d) {
    const name = this.nameBox(), err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const lock = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-lock", text: tx("Lock my call"), disabled: true, onclick: async () => {
      const n = name.value.trim().slice(0, 20);
      if (!picked) return;
      if (!n) { err.textContent = tx("Type your first name"); name.focus(); return; }
      this.st.set("fname", n);
      lock.disabled = true;
      const r = await this.cloud.rpc("pick_call", { code: d.code, dev: this.dev(), name: n, ord: picked });
      lock.disabled = false;
      if (!r.ok) { err.textContent = r.error === "closed" ? tx("It's already decided") : r.error === "locked" ? tx("Calls have closed") : offline(); return; }
      keep(this.st, "calls", { code: d.code, q: d.q });
      this.note("play", "call", null);
      this.callShow(r.data);
    } });
    this.page("callit", "friends", [
      pageHead(tx("Call it"), () => (d.kind === "event" ? this.callHome() : this.friends())),
      d.kind === "event" ? null : h("div", { class: "ru-x-banner", text: tx("{name} asks", { name: d.maker }) }),
      h("h2", { class: "ru-x-h ru-callq", text: qOf(d) }),
      lockNote(d),
      h("p", { class: "ru-sub", text: tx("Your call: tap them in the order you think it ends") }),
      ranker(d.items, (order) => { picked = order; lock.disabled = !order; }, null, true),
      name, err, lock
    ]);
  };
  App.prototype.callResult = function (d) {
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const save = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-settle", text: tx("This is how it ended"), disabled: true, onclick: async () => {
      if (!picked) return;
      save.disabled = true;
      const r = await this.cloud.rpc("settle_call", { code: d.code, dev: this.dev(), result: picked });
      save.disabled = false;
      if (!r.ok) { err.textContent = offline(); return; }
      this.note("end", "call", null, d.items.length);
      this.st.set("calls", this.st.get("calls", []).map((x) => (x.code === d.code ? Object.assign({}, x, { settled: true }) : x)));
      this.callShow(r.data);
    } });
    this.page("callit", "friends", [
      pageHead(tx("Enter the result"), () => this.callShow(d)),
      h("h2", { class: "ru-x-h ru-callq", text: qOf(d) }),
      h("p", { class: "ru-sub", text: tx("Tap them in the order it ended: everyone is scored, and it can't be changed") }),
      ranker(d.items, (order) => { picked = order; save.disabled = !order; }, null, true),
      err, save
    ]);
  };

  // ---- the Friends tab's lists, the links -----------------------------------------------------------------------------

  App.prototype.partyMine = function () {
    const quizzes = this.st.get("quizzes", []), calls = this.st.get("calls", []), blinds = this.cloud ? this.st.get("blinds", []) : [];
    const rows = [], now = Date.now();
    const row = (data, title, sub, fn, hot) => h("button", Object.assign({ class: "ru-row" + (hot ? " hot" : ""), type: "button", onclick: fn }, data),
      h("span", { class: "tx" }, h("b", { text: title }), h("small", { text: sub })), icon(PATH.next, 18, "currentColor", 2.4));
    // Your own call whose closing time has passed: time to enter the result (research: the maker had no reminder).
    calls.filter((x) => x.mine && !x.settled && x.closes && Date.parse(x.closes) <= now)
      .forEach((x) => rows.push(row({ "data-call": x.code, "data-due": "true" }, x.q, tx("Enter the result"), () => this.openCall(x.code), true)));
    quizzes.forEach((x) => { const l = findList(x.list); if (l) rows.push(row({ "data-quiz": x.code }, tx("Your {what}", { what: l.what }), tx("How well do you know me?"), () => this.openQuiz(x.code))); });
    calls.filter((x) => !(x.mine && !x.settled && x.closes && Date.parse(x.closes) <= now))
      .forEach((x) => rows.push(row({ "data-call": x.code }, EVENT_Q[x.code] ? EVENT_Q[x.code]() : x.q, tx("Call it"), () => this.openCall(x.code))));
    blinds.forEach((x) => { const d = this.decks.find((e) => e.id === x.deck); if (d) rows.push(row({ "data-blind": x.code }, d.name, tx("Blind rank"), () => this.openBlindBoard(x))); });
    return rows.length ? h("section", { class: "ru-card ru-rows ru-partymine", "aria-label": tx("Your games") }, h("h2", { text: tx("Your games") }), rows.slice(0, 12)) : null;
  };
  const baseKind = App.prototype.linkKind;
  App.prototype.linkKind = function (q) { return q.get("blind") ? "blind" : q.get("taste") ? "taste" : q.get("quiz") ? "quiz" : q.get("call") ? "call" : baseKind.call(this, q); };
  const baseOpen = App.prototype.openLink;
  App.prototype.openLink = function () {
    if (!root.location || !root.URLSearchParams) return baseOpen.call(this);
    const q = new URLSearchParams(location.search), seed = +(q.get("blind") || 0), quiz = q.get("quiz"), call = q.get("call"), taste = q.get("taste");
    if (!seed && !quiz && !call && !taste) return baseOpen.call(this);
    if (root.history && history.replaceState) { const u = new URL(location.href); ["blind", "taste", "d", "o", "q", "quiz", "call", "cat", "lvl", "s", "n", "r", "hl"].forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u); }
    if (taste) { this.openTaste(q); return; }
    if (quiz && /^[a-z0-9]{4,12}$/.test(quiz)) { this.openQuiz(quiz); return; }
    if (call && /^[a-z0-9]{4,12}$/.test(call)) { this.openCall(call); return; }
    const deck = this.decks.find((d) => d.id === q.get("cat"));
    if (seed && deck) {
      const s = q.get("s"), lvl = E.LEVELS[q.get("lvl")] ? q.get("lvl") : "normal";
      this.blindPlay({ deck: deck, seed: seed, lvl: lvl, beat: s !== null && /^\d$/.test(s) ? +s : undefined, by: (q.get("n") || "").trim().slice(0, 20) || undefined });
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
