/* Skala — the friend games (Round 17, his picks of 11 Nov 2026 from https://claude.ai/artifact/SvfdSY8HA5NWvMyu8HNQGU,
 * in place of Settle it and Know me): How well do you know me and Call it. Load after friends.js. (Blind rank, the
 * third, was removed on 14 Nov 2026.)
 *  - How well do you know me: you put a list in your order; friends rank it from your link; under the link stays a
 *    board of who knows you best (supabase/migrations/20261111000003_friend_games.sql).
 *  - Call it: a question about something still to happen and its options; friends lock their order; the maker enters
 *    the real order once it's decided, and everyone is scored: 3 points for the exact place, 1 for one place off. */
(function (root) {
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._ || !T._.ranker) throw new Error("Skala: load more.js before party.js");
  const { App, h, icon, PATH, CROSS, TICK, LEVEL_NAMES, pageHead, tx, rich, win, plural, ranker, findList, LISTS, squares, tickRow } = T._;
  const HEART = "M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z";
  const keep = (st, key, item, most) => st.set(key, [item].concat(st.get(key, []).filter((x) => x.code !== item.code)).slice(0, most || 12));
  const offline = () => tx("Couldn't connect, try again");

  // Blind rank (Round 17-19) was removed on 14 Nov 2026, his word: "Remove this game mode: blind rank." Its old links open
  // the Friends page with a short note (openLink below); past games stay in History.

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
      // Round 22: your own quiz goes in History, with friends.
      if (this.histPatch) this.histPatch((x) => x.m === "myquiz" && x.qc === r.data.code, { m: "myquiz", qc: r.data.code, li: list.id, f: 1 }, true);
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
    const link = this.linkWith({ quiz: d.code, n: d.maker, w: list.id }), text = tx("How well do you know me? Rank my {what}", { what: list.what });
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
          : h("button", { class: "ru-btn", type: "button", "data-act": "quiz-own", text: tx("Make your own"), onclick: () => this.quizMake(d.list) })),
      this.safety("quiz", d.code, [{ key: d.makerKey, name: d.maker }].concat(d.board || []).filter((x) => !x.me && !d.mine || (d.mine && !x.me && x.key !== d.makerKey)), () => this.friends())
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
      // Round 22: a friend's quiz you answered goes in History: whose, which list, how close (answering again updates it).
      if (this.histPatch) this.histPatch((x) => x.m === "quiz" && x.qc === d.code, { m: "quiz", qc: d.code, nm: d.maker, li: d.list, s: closeness(r.data.mineOrd || [], r.data.ord || []), of: r.data.most || (r.data.ord || []).length * 2, f: 1 }, true);
      if (this.gameDone) this.gameDone("quiz");
      this.quizShow(r.data);
    } });
    this.page("quiz-answer", "friends", [
      pageHead(tx("How well do you know me?"), () => this.friends()),
      h("div", { class: "ru-x-banner", text: tx("How well do you know {name}?", { name: d.maker }) }),
      h("h2", { class: "ru-x-h", text: tx("Rank {name}'s {what}", { name: d.maker, what: list.what }) }),
      ranker(list.items, (order) => { picked = order; done.disabled = !order; }, null, true),
      name, err, done,
      this.safety("quiz", d.code, [{ key: d.makerKey, name: d.maker }].concat(d.board || []).filter((x) => !x.me && !d.mine || (d.mine && !x.me && x.key !== d.makerKey)), () => this.friends())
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
  const TOPIC = { football: () => tx("Football"), cricket: () => tx("Cricket"), films: () => tx("Films"), tennis: () => tx("Tennis"),
    tech: () => tx("Tech"), awards: () => tx("Awards"), music: () => tx("Music"), games: () => tx("Games"), sport: () => tx("Sport") };
  /* Pictures on Call it (Round 21, his pick A, 14 Nov 2026: "real life most relevant images ... free-licence photos").
   * Every club and team: a free-licence photo of its home ground, its two colours and its short code; every film: a free
   * photo of its lead actor. Never a crest, a logo or a poster (Google Play names team logos as a common violation).
   * The photos and their credits ship with the game (data/callit-photos.json, img/callit/). A call friends make
   * themselves gets a tile with its first letters in a colour of its own: a picture found on the web could be anything. */
  let photos = null;
  App.prototype.callPhotos = function () {
    if (photos) return photos;
    photos = fetch("data/callit-photos.json").then((r) => r.json()).then((d) => {
      const map = new Map();
      (d.photos || []).forEach((x) => [x.name].concat(x.aka || []).forEach((n) => map.set(n.toLowerCase(), x)));
      return { list: d.photos || [], map: map };
    }).catch(() => { photos = null; return { list: [], map: new Map() }; });
    return photos;
  };
  const MONO = ["#FF7A6B", "#3DDC97", "#FFB020", "#5B8CFF", "#E8338B", "#17A562", "#8B5CF6", "#0EA5B7"];
  const initials = (t) => { const w = String(t).trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || "?").slice(0, 2)).toUpperCase(); };
  const hue = (t) => { let n = 0; for (const c of String(t)) n = (n * 31 + c.charCodeAt(0)) >>> 0; return MONO[n % MONO.length]; };
  // The picture beside one option: the photo with the team's colours, or the letters tile.
  const callPic = (P, name) => {
    const x = P && P.map.get(String(name).trim().toLowerCase());
    if (!x) return h("span", { class: "ru-cpic mono", style: "--a:" + hue(name), "aria-hidden": "true", text: initials(name) });
    const im = h("img", { src: x.img, alt: "", loading: "lazy", decoding: "async" });
    return h("span", { class: "ru-cpic", "aria-hidden": "true", style: x.colours ? "--a:" + x.colours[0] + ";--b:" + x.colours[1] : null }, im, x.colours ? h("i", { class: "band" }) : null);
  };
  // One line under any list with photos: where they come from, and the page that names every photographer.
  const photoLine = (app) => h("button", { class: "ru-link ru-photocred", type: "button", "data-act": "photo-credits", text: tx("Photos: Wikimedia Commons · Credits"), onclick: () => app.photoCredits() });
  App.prototype.photoCredits = async function () {
    const back = this.el.dataset.state, P = await this.callPhotos();
    this.page("credits", "friends", [
      pageHead(tx("Photo credits"), () => (back === "callit" || back === "call-home" ? this.callHome() : this.friends())),
      h("p", { class: "ru-sub", text: tx("Every photo is from Wikimedia Commons, used under the licence shown, cropped and resized") }),
      h("ol", { class: "ru-credits" }, P.list.map((x) => h("li", null,
        h("img", { src: x.img, alt: "", loading: "lazy" }),
        h("span", { class: "tx" }, h("b", { text: x.what ? x.name + " · " + x.what : x.name }),
          h("small", { text: x.author + " · " + x.licence }),
          h("a", { href: x.source, target: "_blank", rel: "noopener", text: tx("Source") })))))
    ]);
  };
  // A line only the link preview shows (api/preview.js), listed here so it is translated with the rest:
  const PREVIEW_ONLY = ["Can you guess {name}'s {what}?"]; // i18n-keys
  void PREVIEW_ONLY;
  T._.eventQ = (code) => (EVENT_Q[code] ? EVENT_Q[code]() : null); // for History (Round 22)
  // Round 24: a weekly event brings its question in every language from the server (qx), so a new week needs no new app.
  const lang = () => (root.TriviwI18n && root.TriviwI18n.lang) || "en";
  const qOf = (d) => (d.kind === "event" ? (d.qx && d.qx[lang()]) || (EVENT_Q[d.code] ? EVENT_Q[d.code]() : d.q) : d.q);

  // ---- Round 24 (25 Nov 2026), his words: "call it should show a timer. And it should renew weekly. And make a
  // leaderboard of people who called it right and how many. Make it such that once people make the call, they cant change
  // it." The time left, as a card says it and live on the call's page; the week; the lock-in step; the leaderboard.
  const msLeft = (d) => (d.closes ? Date.parse(d.closes) - Date.now() : Infinity);
  const leftShort = (ms) => (ms >= 864e5 ? plural(Math.floor(ms / 864e5), "day left", "days left")
    : ms >= 36e5 ? tx("{n} h left", { n: Math.floor(ms / 36e5) }) : tx("{n} min left", { n: Math.max(1, Math.ceil(ms / 6e4)) }));
  const clock = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  // A date in the player's language: a result day ("2026-12-07") is a calendar day, read in UTC so it never slips a day.
  const dateOf = (iso, time) => {
    try { return new Date(iso).toLocaleString(lang() === "en" ? "en-GB" : lang(), time ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", timeZone: "UTC" }); }
    catch (e) { return String(iso).slice(0, 10); }
  };
  // Week 1 is the week of Monday 30 Nov 2026, the first of the weekly calls.
  const weekNo = () => Math.floor((Date.now() - Date.UTC(2026, 10, 30)) / 6048e5) + 1;
  const timerChip = (d) => {
    if (d.void) return h("span", { class: "ru-ctime off", text: tx("Called off") });
    if (d.settled) return h("span", { class: "ru-ctime done", text: tx("Decided") });
    const ms = msLeft(d);
    if (d.open && ms !== Infinity) return h("span", { class: "ru-ctime" + (ms < 864e5 ? " soon" : ""), text: leftShort(ms) });
    if (!d.open && d.closes) return h("span", { class: "ru-ctime shut", text: d.resultOn ? tx("Result on {date}", { date: dateOf(d.resultOn) }) : tx("Calls have closed") });
    return null;
  };
  // On the call's page: the time left, counting down; in the last hour, every second.
  const liveTimer = (d) => {
    if (!d.open || !d.closes) return lockNote(d);
    const big = h("b"), box = h("div", { class: "ru-ctimer", role: "timer" }, h("span", { text: tx("Calls close in") }), big,
      h("small", { text: tx("Closes {when}", { when: dateOf(d.closes, true) }) }));
    const tick = () => {
      if (box.dataset.on && !box.isConnected) return;
      box.dataset.on = "1";
      const ms = msLeft(d);
      if (ms <= 0) { big.textContent = tx("Calls have closed"); box.classList.add("shut"); return; }
      box.classList.toggle("soon", ms < 864e5);
      big.textContent = ms >= 864e5 ? plural(Math.floor(ms / 864e5), "day", "days") + " " + tx("{n} h", { n: Math.floor((ms % 864e5) / 36e5) })
        : ms >= 36e5 ? tx("{h} h {m} min", { h: Math.floor(ms / 36e5), m: Math.floor((ms % 36e5) / 6e4) }) : clock(ms);
      setTimeout(tick, ms < 36e5 ? 1000 : 20000);
    };
    tick();
    return box;
  };
  // "Lock it in": one step between a call and its being final, with the order to check (Superbru's two-step lock, the
  // pattern prediction players know). Nothing is sent until "Lock it in".
  App.prototype.lockAsk = function (names, yes) {
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "lock-yes", text: tx("Lock it in") });
    const back = h("button", { class: "ru-link ru-sheetalt", type: "button", "data-act": "lock-no", text: tx("Go back") });
    const panel = h("section", { class: "ru-sheet ru-lockask", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-lock-title" },
      h("div", { class: "grab", "aria-hidden": "true" }),
      h("h2", { id: "ru-lock-title", text: tx("Lock in your call?") }),
      h("ol", { class: "ru-lockorder" }, names.map((n) => h("li", { text: n }))),
      h("p", { class: "ru-fp-sub", text: tx("You can't change it after this") }),
      go, back);
    const close = this.overlay(panel, null, false);
    back.addEventListener("click", () => close());
    go.addEventListener("click", () => { close(); yes(); });
    go.focus({ preventScroll: true });
  };
  App.prototype.callHome = async function () {
    const events = h("div", { class: "ru-events", "aria-busy": "true" });
    const boardSub = h("small", { text: tx("See who called it right") });
    const wk = weekNo();
    this.page("call-home", "friends", [
      pageHead(tx("Call it"), () => this.friends()),
      h("p", { class: "ru-sub ru-callweek", text: wk > 0 ? tx("Week {n} · new calls every Monday", { n: wk }) : tx("New calls every Monday") }),
      h("button", { class: "ru-callboard", type: "button", "data-act": "call-board", onclick: () => this.callBoard("week") },
        h("span", { class: "tx" }, h("b", { text: tx("Leaderboard") }), boardSub), icon(PATH.next, 18, "currentColor", 2.6)),
      events,
      h("button", { class: "ru-btn ru-btn-friend", type: "button", "data-act": "call-own", text: tx("Make your own call"), onclick: () => this.callMake() })
    ]);
    const Pp = this.callPhotos();
    const [r, b] = this.cloud ? await Promise.all([this.cloud.rpc("get_events", { dev: this.dev(), region: this.inIndia && this.inIndia() ? "IN" : "" }),
      this.cloud.rpc("call_board", { dev: this.dev(), scope: "all" })]) : [{ ok: false }, { ok: false }];
    const P = this.photosNow = await Pp;
    events.removeAttribute("aria-busy");
    const me = b.ok && b.data && b.data.me;
    if (me) boardSub.textContent = tx("You: {n} right", { n: me.right }) + " · " + tx("Number {r} of {n} players", { r: me.rank, n: b.data.of });
    if (!r.ok || !Array.isArray(r.data)) { events.replaceChildren(); return; }
    const past = (d) => d.settled || d.void;
    const status = (d) => {
      if (d.void) return tx("Nobody scores");
      if (d.settled) {
        const mine = (d.table || []).find((t) => t.me);
        return mine ? (d.calledRight ? tx("You called it right") : tx("Not this time")) + " · +" + mine.points : tx("How it ended");
      }
      if (d.myOrd) return tx("Locked");
      return d.open ? tx("Lock my call") : tx("Calls have closed");
    };
    const card = (d) => h("button", { class: "ru-event" + (past(d) ? " done past" : "") + (d.myOrd && !past(d) ? " locked" : ""), type: "button", "data-call": d.code, onclick: () => this.callShow(d) },
      h("span", { class: "top" }, d.topic && TOPIC[d.topic] ? h("span", { class: "chip", "data-topic": d.topic, text: TOPIC[d.topic]() }) : null, timerChip(d)),
      h("b", { text: qOf(d) }),
      !past(d) && Array.isArray(d.items) && d.items.length ? h("span", { class: "pics", "aria-hidden": "true" }, d.items.slice(0, 6).map((n) => callPic(P, n))) : null,
      h("span", { class: "go" + (d.settled && d.calledRight ? " ok" : "") }, status(d), icon(PATH.next, 16, "currentColor", 2.6)));
    const now = r.data.filter((d) => !past(d)), done = r.data.filter(past).slice(0, 8);
    T._.refill(events, ...now.map(card), done.length ? h("h2", { class: "ru-label ru-pastcalls", text: tx("Past calls") }) : null, ...done.map(card));
  };
  // The leaderboard (his pick A, 25 Nov 2026): your place among everyone, your friends by name; never a stranger's name.
  App.prototype.callBoard = async function (scope) {
    const body = h("div", { class: "ru-board", "aria-busy": "true" });
    const tab = (k, label) => h("button", { type: "button", role: "radio", "aria-checked": String(k === scope), "data-scope": k, onclick: () => (k === scope ? null : this.callBoard(k)) }, label);
    this.page("call-board", "friends", [
      pageHead(tx("Leaderboard"), () => this.callHome()),
      h("div", { class: "ru-seg ru-boardseg", role: "radiogroup", "aria-label": tx("Leaderboard") }, tab("week", tx("This week")), tab("all", tx("All time"))),
      body
    ]);
    const r = this.cloud ? await this.cloud.rpc("call_board", { dev: this.dev(), scope: scope }) : { ok: false };
    body.removeAttribute("aria-busy");
    if (!r.ok || !r.data) { body.replaceChildren(h("p", { class: "ru-sub", text: offline() })); return; }
    const x = r.data, me = x.me;
    const top = me ? Math.max(1, Math.ceil((100 * me.rank) / Math.max(1, x.of))) : null;
    T._.refill(body,
      me ? h("div", { class: "ru-boardme" }, h("span", { text: tx("Your place among everyone") }), h("b", { text: tx("Number {r} of {n} players", { r: me.rank, n: x.of }) }),
        h("small", { text: [tx("{n} right@@calls", { n: me.right }), tx("{n} points", { n: me.points }), x.of >= 20 && top <= 50 ? tx("Top {p}%", { p: top }) : null].filter(Boolean).join(" · ") }))
        : h("div", { class: "ru-boardme empty" }, h("b", { text: scope === "week" ? tx("No results for you yet this week") : tx("No results for you yet") })),
      h("h2", { class: "ru-label", text: tx("Your friends") }),
      x.friends.filter((f) => !f.me).length
        ? h("ol", { class: "ru-board-list" }, x.friends.map((f, i) => h("li", { class: f.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }),
          h("b", { text: f.me ? tx("You") : f.name }), h("span", { class: "sc", text: tx("{n} right@@calls", { n: f.right }) }))))
        : h("p", { class: "ru-small ru-boardnone", text: x.friendCount ? tx("Your friends haven't been scored yet") : tx("Play with a friend to see them here") })
    );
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
  App.prototype.callMyOrder = async function (x) {
    const P = this.photosNow = this.photosNow || await this.callPhotos();
    const name = this.nameBox(), err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const make = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-make", text: tx("Lock my call"), disabled: true, onclick: () => {
      const n = name.value.trim().slice(0, 20);
      if (!picked) return;
      if (!n) { err.textContent = tx("Type your first name"); name.focus(); return; }
      this.lockAsk(picked.map((i) => x.items[i]), () => send(n));
    } });
    const send = async (n) => {
      this.st.set("fname", n);
      make.disabled = true;
      const r = this.cloud ? await this.cloud.rpc("create_call", { q: x.q, items: x.items, dev: this.dev(), name: n, ord: picked, closes: x.closes ? new Date(x.closes).toISOString() : null }) : { ok: false };
      make.disabled = false;
      if (!r.ok) { err.textContent = offline(); return; }
      keep(this.st, "calls", { code: r.data.code, q: r.data.q, mine: true, closes: r.data.closes || null });
      if (this.histPatch) this.histPatch((y) => y.m === "call" && y.cc === r.data.code, { m: "call", cc: r.data.code, q: r.data.q, f: 1 }, true); // Round 22
      this.note("play", "call", null);
      this.callShow(r.data);
    };
    this.page("call-make", "friends", [
      pageHead(tx("Call it"), () => this.callMake({ q: x.q, items: x.items.concat(Array(Math.max(0, 4 - x.items.length)).fill("")), closes: x.closes })),
      h("h2", { class: "ru-x-h", text: x.q }),
      h("p", { class: "ru-sub", text: tx("Your call: tap them in the order you think it ends") }),
      ranker(x.items, (order) => { picked = order; make.disabled = !order; }, null, true, (i) => callPic(P, x.items[i])),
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
    // A ready-made event closes at a date, not a time of day (its midnight is 05:30 in India): the date alone (Round 21).
    const opts = d.kind === "event" ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" };
    try { when = new Date(d.closes).toLocaleString(document.documentElement.dataset.lang || undefined, opts); } catch (e) { when = String(d.closes).slice(0, 16).replace("T", " "); }
    return h("p", { class: "ru-small ru-calllocknote", text: d.open === false ? tx("Calls closed {when}", { when: when }) : tx("Calls close {when}", { when: when }) });
  };
  const crowd = (d, P) => (d.kind === "event" && Array.isArray(d.crowd) && d.crowd.length ? h("section", { class: "ru-crowd" }, h("h2", { class: "ru-x-h", text: tx("The crowd's call") }),
    h("div", { class: "ru-items" }, d.crowd.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), callPic(P, d.items[i]), h("span", { class: "nm", text: d.items[i] }))))) : null);
  const everyone = (d, P) => d.kind === "event" ? crowd(d, P) : (Array.isArray(d.calls) && d.calls.length ? h("section", { class: "ru-allcalls" }, h("h2", { class: "ru-x-h", text: tx("Everyone's calls") }),
    h("ol", { class: "ru-board-list" }, d.calls.map((c) => h("li", { class: c.me ? "me" : null }, h("b", { text: c.me ? tx("You") : c.name }),
      h("span", { class: "sc ord", text: (c.ord || []).map((i, k) => (k + 1) + " " + d.items[i]).join(" · ") }))))) : null);
  // Points for one call against the result, row by row (the server's private.call_points): 3 for the exact place, 1 for one
  // place off. Shown on each row of your call once it's decided, so the scoring needs no words.
  const rowPoints = (ord, result) => ord.map((item, k) => { const t = result.indexOf(item); return t === k ? 3 : Math.abs(t - k) === 1 ? 1 : 0; });
  // A call friends or the crowd have made, as the coloured squares people already know how to read (exact, one off, out).
  const callSquares = (pts) => pts.map((p) => (p === 3 ? "\u{1F7E9}" : p === 1 ? "\u{1F7E8}" : "\u{1F7E5}")).join("");
  const seen = (st, code) => { const s = st.get("callSeen", []); if (s.indexOf(code) < 0) st.set("callSeen", [code].concat(s).slice(0, 60)); };
  App.prototype.callShow = async function (d) {
    const P = this.photosNow = this.photosNow || await this.callPhotos();
    // The link carries the question and who sent it, so its preview names both (an event's question in the sender's
    // language); the line under it is his pick for Call it (Round 21).
    const ev = d.kind === "event", link = this.linkWith({ call: d.code, q: qOf(d), n: ev ? this.st.get("fname", "") : d.maker }), text = tx("Call it: {q}", { q: qOf(d) }) + "\n" + tx("Make your prediction. Find out which friend was right");
    const items = d.items, order = (o) => h("div", { class: "ru-items" }, o.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), callPic(P, items[i]), h("span", { class: "nm", text: items[i] }))));
    // Once it's decided: your call, each row with the points it won (+3 in place, +1 one off), green, yellow or plain.
    const pts = d.settled && d.myOrd && d.result ? rowPoints(d.myOrd, d.result) : null, total = pts ? pts.reduce((a, b) => a + b, 0) : 0;
    const scored = pts ? h("div", { class: "ru-items ru-callscored" }, d.myOrd.map((i, k) => h("div", { class: "ru-item " + (pts[k] === 3 ? "ok" : pts[k] === 1 ? "near" : "miss"), "data-rank": String(k + 1), "data-pts": String(pts[k]) },
      h("span", { class: "no", text: String(k + 1) }), callPic(P, items[i]), h("span", { class: "nm", text: items[i] }), h("span", { class: "pts", text: "+" + pts[k] })))) : null;
    // The results message (Round 21): your points with the squares, then who called it best (a friends' call) or your place
    // among everyone (an event): the line that brings the group back.
    const best = !ev && d.table && d.table.length > 1 ? d.table[0] : null;
    const result = [tx("Call it: {q}", { q: qOf(d) }), pts ? tx("{a} of {b} points", { a: total, b: d.most }) + " " + callSquares(pts) : null,
      best ? tx("{name} called it best", { name: best.name }) : ev && d.rank && d.count ? tx("Number {r} of {n} players", { r: d.rank, n: d.count }) : null].filter(Boolean).join("\n");
    const send = h("button", { class: "ru-btn" + (d.settled ? "" : " ru-btn-primary"), type: "button", "data-act": "call-send", text: d.settled ? tx("Send the results") : tx("Send to friends"), onclick: (e) => this.shareText(d.settled ? result : text, link, e.currentTarget, "call") });
    if (d.settled) seen(this.st, d.code);
    if (pts && this.histPatch) this.histPatch((y) => y.m === "call" && y.cc === d.code, { pts: total, most: d.most }); // Round 22: History shows the points
    let body;
    if (d.void) {
      body = [h("div", { class: "ru-callres off" }, h("span", { class: "k", text: tx("Called off") }), h("small", { text: tx("Nobody scores") })),
        d.myOrd ? h("p", { class: "ru-sub", text: tx("Your call") }) : null, d.myOrd ? order(d.myOrd) : null];
    } else if (d.settled) {
      const mine = (d.table || []).find((t) => t.me);
      body = [
        // Round 24: an event opens on its verdict (called right or not, the points, how many of everyone called it right and
        // your place), then how it ended, its source and your call row by row.
        ev && mine ? h("div", { class: "ru-callres" + (d.calledRight ? " ok" : "") }, h("span", { class: "k", text: d.calledRight ? tx("You called it right") : tx("Not this time") }),
          h("div", { class: "ru-x-big", text: tx("{a} of {b} points", { a: mine.points, b: d.most }) }),
          h("small", { text: [d.rightPct != null ? tx("{p}% of players called it right", { p: d.rightPct }) : null, d.rank ? tx("Number {r} of {n} players", { r: d.rank, n: d.count }) : null].filter(Boolean).join(" · ") })) : null,
        h("p", { class: "ru-sub", text: tx("How it ended") }), order(d.result),
        d.source ? h("p", { class: "ru-small ru-callsrc", text: tx("Source: {source}", { source: d.source + (d.resultOn ? ", " + dateOf(d.resultOn) : "") }) }) : null,
        scored ? h("p", { class: "ru-sub", text: tx("Your call") }) : null, scored,
        // A friends' call: the whole table.
        ev ? null
          : [h("h2", { class: "ru-x-h", text: tx("Who called it best") }),
            h("ol", { class: "ru-board-list" }, (d.table || []).map((t, i) => h("li", { class: t.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }), h("b", { text: t.me ? tx("You") : t.name }), h("span", { class: "sc", text: tx("{a} of {b} points", { a: t.points, b: d.most }) }))))],
        ev ? crowd(d, P) : null,
        h("div", { class: "ru-x-buttons" }, send, h("button", { class: "ru-btn", type: "button", "data-act": "call-new", text: tx("Make a new call"), onclick: () => this.callMake() })),
        // A slip when entering the result can be put right for a day (the server holds the 24 hours).
        d.fixable ? h("button", { class: "ru-link", type: "button", "data-act": "call-fix", text: tx("Fix the result"), onclick: () => this.callResult(d) }) : null];
    } else if (d.myOrd) {
      // Round 24: a call is final once it's made (his rule): it says so, with when the result comes.
      body = [
        h("p", { class: "ru-sub ru-lockedline" }, icon(PATH.lock, 15, "currentColor", 2.6), h("span", { text: tx("Your call") + " · " + tx("Locked") + (d.resultOn ? " · " + tx("Result on {date}", { date: dateOf(d.resultOn) }) : "") })),
        order(d.myOrd),
        everyone(d, P),
        ev ? null : h("p", { class: "ru-small", text: tx("Called by {names}", { names: d.names.map((x) => x.me ? tx("you") : x.name).join(", ") }) }),
        ev && d.count >= 5 ? h("p", { class: "ru-small", "data-act": "call-count", text: plural(d.count, "player has called it", "players have called it") }) : null,
        h("div", { class: "ru-x-buttons" }, send,
          d.mine ? h("button", { class: "ru-btn", type: "button", "data-act": "call-result", text: tx("Enter the result"), onclick: () => this.callResult(d) }) : null)];
    } else if (d.open === false) {
      // Calls have closed and this friend never called it: who did, and their own call next time.
      body = [
        everyone(d, P) || (ev ? null : h("p", { class: "ru-small", text: tx("Called by {names}", { names: d.names.map((x) => x.name).join(", ") }) })),
        h("div", { class: "ru-x-buttons" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-new", text: tx("Make a new call"), onclick: () => this.callMake() }))];
    } else return this.callPick(d);
    this.page("callit", "friends", [pageHead(tx("Call it"), () => (d.kind === "event" ? this.callHome() : this.friends())), h("h2", { class: "ru-x-h ru-callq", text: qOf(d) }), d.settled || d.void ? null : liveTimer(d), body,
      d.items.some((n) => P.map.has(String(n).toLowerCase())) ? photoLine(this) : null,
      d.kind === "event" ? null : this.safety("call", d.mine ? null : d.code, (d.mine ? [] : [{ key: d.makerKey, name: d.maker }]).concat(d.names || [], d.calls || [], d.table || []).filter((x) => x && !x.me), () => this.friends())]);
  };
  App.prototype.callPick = async function (d) {
    const P = this.photosNow = this.photosNow || await this.callPhotos();
    const name = this.nameBox(), err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const lock = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-lock", text: tx("Lock my call"), disabled: true, onclick: () => {
      const n = name.value.trim().slice(0, 20);
      if (!picked) return;
      if (!n) { err.textContent = tx("Type your first name"); name.focus(); return; }
      this.lockAsk(picked.map((i) => d.items[i]), () => send(n));
    } });
    const send = async (n) => {
      this.st.set("fname", n);
      lock.disabled = true;
      const r = await this.cloud.rpc("pick_call", { code: d.code, dev: this.dev(), name: n, ord: picked });
      lock.disabled = false;
      if (!r.ok && r.error === "taken") { this.openCall(d.code); return; } // already called from this phone: show that call
      if (!r.ok) { err.textContent = r.error === "closed" ? tx("It's already decided") : r.error === "locked" ? tx("Calls have closed") : offline(); return; }
      keep(this.st, "calls", Object.assign({}, (this.st.get("calls", []).find((x) => x.code === d.code) || {}), { code: d.code, q: d.q }));
      if (this.histPatch) this.histPatch((y) => y.m === "call" && y.cc === d.code, { m: "call", cc: d.code, q: qOf(d), ev: d.kind === "event" ? 1 : undefined, f: 1 }, true); // Round 22
      this.note("play", "call", null);
      this.callShow(r.data);
    };
    this.page("callit", "friends", [
      pageHead(tx("Call it"), () => (d.kind === "event" ? this.callHome() : this.friends())),
      d.kind === "event" ? null : h("div", { class: "ru-x-banner", text: tx("{name} asks", { name: d.maker }) }),
      h("h2", { class: "ru-x-h ru-callq", text: qOf(d) }),
      liveTimer(d),
      h("p", { class: "ru-sub", text: tx("Your call: tap them in the order you think it ends") }),
      ranker(d.items, (order) => { picked = order; lock.disabled = !order; }, null, true, (i) => callPic(P, d.items[i])),
      name, err, lock,
      d.items.some((n) => P.map.has(String(n).toLowerCase())) ? photoLine(this) : null,
      d.kind === "event" ? null : this.safety("call", d.code, [{ key: d.makerKey, name: d.maker }].concat(d.names || []).filter((x) => x && !x.me), () => this.friends())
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
      if (!r.ok) { err.textContent = r.error === "closed" ? tx("It's already decided") : offline(); return; }
      if (!d.settled) this.note("end", "call", null, d.items.length);
      this.st.set("calls", this.st.get("calls", []).map((x) => (x.code === d.code ? Object.assign({}, x, { settled: true }) : x)));
      this.callShow(r.data);
    } });
    this.page("callit", "friends", [
      pageHead(tx("Enter the result"), () => this.callShow(d)),
      h("h2", { class: "ru-x-h ru-callq", text: qOf(d) }),
      h("p", { class: "ru-sub", text: tx("Tap them in the order it ended: everyone is scored") }),
      ranker(d.items, (order) => { picked = order; save.disabled = !order; }, null, true, (i) => callPic(this.photosNow, d.items[i])),
      err, save
    ]);
  };

  // ---- the Friends tab's lists, the links -----------------------------------------------------------------------------

  // Whether your calls are decided (Round 21): one request for all the calls this phone kept, for the Friends page's sticker
  // and Your games. A result you haven't opened yet is "Results are in" until you look.
  App.prototype.callStatus = async function () {
    const calls = this.st.get("calls", []);
    if (!this.cloud || !calls.length) return [];
    const r = await this.cloud.rpc("my_calls", { codes: calls.map((x) => x.code), dev: this.dev() });
    return r.ok && Array.isArray(r.data) ? r.data : [];
  };
  App.prototype.unseenResults = function (stat) { const s = this.st.get("callSeen", []); return stat.filter((x) => x.settled && s.indexOf(x.code) < 0); };

  App.prototype.partyMine = function () {
    const quizzes = this.st.get("quizzes", []), calls = this.st.get("calls", []);
    const rows = [], now = Date.now();
    const row = (data, title, sub, fn, hot) => h("button", Object.assign({ class: "ru-row" + (hot ? " hot" : ""), type: "button", onclick: fn }, data),
      h("span", { class: "tx" }, h("b", { text: title }), sub === null ? null : h("small", { text: sub })), icon(PATH.next, 18, "currentColor", 2.4));
    // Round 28 (his note on History: "full sentences ... Why?"): a call is named by its event, the part before the colon
    // ("Premier League 2026-27"), else just "Call it"; never the whole question as a title.
    const callName = (q) => { q = q || ""; const at = q.indexOf(":"); return at > 2 && at < 40 ? q.slice(0, at).trim() : tx("Call it"); };
    // Your own call whose closing time has passed: time to enter the result (research: the maker had no reminder).
    calls.filter((x) => x.mine && !x.settled && x.closes && Date.parse(x.closes) <= now)
      .forEach((x) => rows.push(row({ "data-call": x.code, "data-due": "true" }, callName(x.q), tx("Enter the result"), () => this.openCall(x.code), true)));
    quizzes.forEach((x) => { const l = findList(x.list); if (l) rows.push(row({ "data-quiz": x.code }, tx("Your {what}", { what: l.what }), tx("Know me"), () => this.openQuiz(x.code))); });
    calls.filter((x) => !(x.mine && !x.settled && x.closes && Date.parse(x.closes) <= now))
      .forEach((x) => { const t = callName(EVENT_Q[x.code] ? EVENT_Q[x.code]() : x.q); rows.push(row({ "data-call": x.code }, t, t === tx("Call it") ? "" : tx("Call it"), () => this.openCall(x.code))); });  // the line stays: "Results are in" lands there
    return rows.length ? h("section", { class: "ru-card ru-rows ru-partymine", "aria-label": tx("Your games") }, rows.slice(0, 12)) : null;
  };
  const baseKind = App.prototype.linkKind;
  App.prototype.linkKind = function (q) { return q.get("blind") ? "blind" : q.get("taste") ? "taste" : q.get("quiz") ? "quiz" : q.get("call") ? "call" : baseKind.call(this, q); };
  const baseOpen = App.prototype.openLink;
  App.prototype.openLink = function () {
    if (!root.location || !root.URLSearchParams) return baseOpen.call(this);
    const q = new URLSearchParams(location.search), seed = +(q.get("blind") || 0), quiz = q.get("quiz"), call = q.get("call"), taste = q.get("taste");
    if (!seed && !quiz && !call && !taste) return baseOpen.call(this);
    if (root.history && history.replaceState) { const u = new URL(location.href); ["blind", "taste", "d", "o", "q", "quiz", "call", "cat", "lvl", "s", "n", "r", "hl", "w"].forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u); }
    if (quiz && /^[a-z0-9]{4,12}$/.test(quiz)) { this.openQuiz(quiz); return; }
    if (call && /^[a-z0-9]{4,12}$/.test(call)) { this.openCall(call); return; }
    // An old Blind rank link (the game was removed on 14 Nov 2026): the Friends page and one plain line, never an error.
    if (seed || taste) { this.friends(); this.say(tx("This game is no longer available")); }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
