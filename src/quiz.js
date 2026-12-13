/* Skala — Quiz, one round of ten with four kinds of question (Round 29). Load after modes.js.
 *
 * His picks, 27 Nov 2026: "Rush, Quiz and Rank yes"; Fastest Finger and Spot live on as questions inside Quiz ("I like the
 * idea of Fastest Finger and Spot in Quiz ... make sure that this integration of multiple game modes in one should be smooth
 * and also convenient and easily understandable by the player - not by explicit mentioning but by design and format"),
 * and "I need it to be uniform ... some screens are empty some are not". So one frame for every question:
 *   the header and score strip (as every way to play), ten progress steps, the question in big letters in a block of
 *   fixed height, the reading beat then a time bar, ONE answer area of fixed size that every kind fills, and the answer
 *   sheet with Next in the same place.
 * The kinds and the layout each fills the area with (nothing on screen names the kind; the layout does):
 *   number  the tile's photo above, four numbers in a 2 x 2 grid           ("Height?")
 *   which   a number; four tiles in a list of four rows                    ("Which one: 330 m?")
 *   top     four tiles in a list; which is at the top                      ("Tallest?")
 *   pair    two big photo cards side by side, Rush's own                   ("Which is taller?")
 *   order   four tiles in a list, empty circles fill 1-4 as you tap        ("Tallest first")   (was Fastest Finger)
 *   fit     a known thing pictured with its number above a 2 x 2 grid of   ("Pick 2: taller than") (was Spot)
 *           tiles with ticks; the count is in the question, so the last tap answers (no Check key)
 * Fair by design (his note: Fastest Finger and Spot "are hard ... not just the difficulty but the questions asked and the
 * cards shown. The regionality concept should be more effectively executed"): order and fit compare things the player's
 * region knows well first, far apart early and closer only as the round climbs; fit compares with a THING (its photo and
 * its number with the unit), never a bare number; never more than four tiles.
 * The round climbs: questions 1-4 Easy, 5-7 Medium, 8-10 Hard (as today's game climbs by tiles placed).
 * Internally the way keeps its key "real" (links, History and counts stay valid). */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine, I = root.TriviwI18n;
  if (!T || !T._) throw new Error("Skala: load ui.js before quiz.js");
  const { App, h, tx, rich, buzz, art, WAYS, SAY } = T._;

  // Round 29: three ways to play. Survival is Rush with no clock (src/more.js); Fastest Finger and Spot are Quiz questions.
  // Their old code stays for links people already shared.
  ["survival", "fastest", "groups"].forEach((k) => { if (WAYS[k]) WAYS[k].hidden = true; });
  WAYS.real.line && Object.defineProperty(WAYS.real, "line", { get() { return tx("10 questions"); }, configurable: true });

  const QUIZ_N = 10, READ_MS = 800, LOCK_MS = 500;
  const TIME = { number: 15000, which: 15000, top: 15000, pair: 12000, order: 20000, fit: 20000 };
  // The round's shape: the familiar kind first, the unusual ones never first and never back to back.
  const PLAN = ["number", "pair", "top", "number", "order", "which", "number", "fit", "pair", "number"];
  const KNOWN_MAX = { easy: 1, normal: 2, hard: 3 };
  const SPAN = { easy: 1, normal: 0.6, hard: 0.32 };
  const shuffle = (list, rand) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sizeLike = (d) => d && d.format && d.format.kind !== "year" && !/°/.test(d.format.suffix || "") && d.cards.every((c) => c.value > 0);
  const say = (d) => (I.say && I.say(d.id)) || SAY[d.id] || {};
  // A number as the player reads it, with its unit when the category's format leaves it bare ("25,000 runs", not "25,000").
  const shown = (d, v) => {
    const f = E.format(v, d.format);
    if (/\p{L}|[%°$€£₹¥₩]/u.test(f)) return f;
    const noun = (T._.unitOf && T._.unitOf(d.id)) || say(d).the || (d.format && d.format.unit) || ""; // Round 29 (E1): "25,000 runs"
    return noun ? f + (/^(ja|zh|ko)$/.test(I.lang) ? "" : " ") + noun : f; // a counter follows the number directly in Japanese, Chinese, Korean
  };
  // "Taller than Burj Khalifa (828 m)": a language's own phrase carries {x} and {v}; English's is the words before them.
  // A language's own phrase carries its unit beside {v} ("{v}回"), so it gets the plain number there, as every other
  // comparison line does; the English words get the number with its unit noun ("18,575 runs").
  const thanLine = (d, r) => { const t = say(d).than || ((d.top || tx("Higher")) + " " + tx("than"));
    return /\{x\}/.test(t) ? t.replace("{x}", r.label).replace("{v}", E.format(r.value, d.format)) : t + " " + r.label + " (" + shown(d, r.value) + ")"; };
  const firstWords = (d) => tx("{x} first", { x: d.top || tx("Highest") });

  // Four tiles of one category, no two a coin flip, from a window of the pool as wide as the stage allows.
  // ok (13 Dec 2026): Medium and Hard also ask that the four sit close in number (T._.band), for the first 35 tries.
  function apart4(d, pool, rand, seen, span, ok) {
    const fmt = (c) => E.format(c.value, d.format);
    for (let tries = 0; tries < 50; tries++) {
      const free = pool.filter((c) => !seen.has(c.id));
      if (free.length < 4) return null;
      const w = Math.max(8, Math.round(free.length * span)), at = Math.floor(rand() * Math.max(1, free.length - w + 1));
      const win = shuffle(free.slice(at, at + w), rand), out = [];
      for (const c of win) { if (out.length >= 4) break; if (out.every((o) => fmt(o) !== fmt(c) && !E.closeTo(d, o, c) && o.value !== c.value && (!T._.apart || T._.apart(o, c)))) out.push(c); }
      if (out.length === 4 && (!ok || tries >= 35 || ok(out))) return out;
    }
    return null;
  }

  App.prototype.realGame = function (o) {
    if (this.needCards(o && o.deck)) { this.whenCards(() => this.realGame(o), o && o.deck); return; }
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level(), scope = deck0 ? deck0.id : "all";
    const seed = o.seed || Math.floor(Math.random() * 2147483646) + 1, rand = E.rng(seed), region = o.seed ? (o.rg && o.rg !== "w" ? o.rg : null) : this.region();
    this.playLvl = lvl;
    if (this.climbReset) this.climbReset();
    const given = o.beat === undefined || o.beat === null ? null : o.beat;
    const bestKey = "real:best:" + lvl + ":" + scope, best0 = this.st.get(bestKey, 0), token = {}, seen = new Set(), marks = [], asked = [], answers = [];
    let k = 0, busy = false, run = 0, bestRun = 0, clock = 0, t0 = 0, qnow = null, picks = [];
    this.stopX(); this.xRun = token;
    this.note("play", "real", scope);
    const stageAt = (n) => (lvl === "climb" ? E.placedStage(n, QUIZ_N) : lvl);
    const kindSel = new Map();
    const kindOk = (d) => {
      if (!T._.hasKinds || !T._.hasKinds(d)) return null;
      if (!kindSel.has(d.id)) kindSel.set(d.id, new Set(this.kindCards(d, E.rng(((seed ^ E.hash(d.id)) >>> 0) || 1), region).map((c) => c.id)));
      return kindSel.get(d.id);
    };
    const poolOf = (d, st) => {
      const ks = kindOk(d), cards = ks ? d.cards.filter((c) => ks.has(c.id)) : d.cards;
      let p = cards.filter((c) => E.knownIn(c, region) <= KNOWN_MAX[st]);
      if (p.length < 24 && KNOWN_MAX[st] === 1) p = cards.filter((c) => E.knownIn(c, region) <= 2); // Round 30 after (his note: three ways in Sugar showed the same cards): an easy pool under 24 cards (Sugar in India: 14) takes the next tier too, so the cards and the fewer-repeats memory have room
      if (p.length < 12) p = cards.filter((c) => E.knownIn(c, region) < 9);
      if (p.length < 12) p = cards.slice();
      if (!o.seed) p = this.freshOf(d.id, p); // Round 29 (A7): what came up lately in any way, last
      return p.slice().sort((a, b) => a.value - b.value);
    };
    const reachOf = (st) => (st === "easy" ? 0.45 : st === "normal" ? 0.25 : 0.12);
    const ask = (n) => {
      const st = stageAt(n), kind0 = PLAN[n] || "number";
      for (let t = 0; t < 16; t++) {
        const kind = t < 10 ? kind0 : "number"; // a category that can't make this kind falls back to the familiar one
        const d = this.modeDeck(deck0, rand), pool = poolOf(d, st), fmt = (x) => E.format(x.value, d.format);
        if (kind === "number") {
          const ks = kindOk(d), all = (ks ? d.cards.filter((c) => ks.has(c.id)) : d.cards).slice().sort((a, b) => a.value - b.value), free = pool.filter((c) => !seen.has(c.id));
          if (!free.length) continue;
          const withPic = free.filter((c) => c.pic), from = withPic.length ? withPic : free;
          const c = from[Math.floor(rand() * from.length)], i = all.indexOf(c);
          const reach = Math.max(3, Math.round(all.length * reachOf(st)));
          let near = shuffle(all.filter((x, j) => x !== c && Math.abs(j - i) <= reach && fmt(x) !== fmt(c) && !E.closeTo(d, x, c)), rand), fakes = [];
          // 13 Dec 2026: on Medium and Hard the wrong numbers sit close to the right one (T._.band), when three such are there.
          if (st !== "easy") { const close = near.filter((x) => T._.band(d, x, c, st, all)); if (close.length >= 3) near = close.concat(near.filter((x) => close.indexOf(x) < 0)); }
          for (const x of near) { if (fakes.length >= 3) break; if (fakes.every((f) => fmt(f) !== fmt(x))) fakes.push(x); }
          if (fakes.length < 3) continue;
          seen.add(c.id);
          return { kind: kind, deck: d, st: st, c: c, opts: [c].concat(fakes).sort((a, b) => a.value - b.value) };
        }
        if (kind === "pair") {
          let a = null, b = null;
          if (st === "easy") {
            const two = apart4(d, pool, rand, seen, SPAN[st]);
            if (!two) continue;
            [a, b] = shuffle(two, rand).slice(0, 2);
            if (sizeLike(d) && Math.max(a.value, b.value) / Math.min(a.value, b.value) < 2.5) continue;
          } else {
            // 13 Dec 2026: Medium and Hard pairs close in number (T._.band), wherever the two sit in the list.
            const free = shuffle(pool.filter((c) => !seen.has(c.id)), rand);
            for (const x of free.slice(0, 24)) {
              const ys = free.filter((y) => y !== x && fmt(y) !== fmt(x) && !E.closeTo(d, x, y) && T._.band(d, x, y, st, pool) && (!T._.apart || T._.apart(x, y)));
              if (ys.length) { a = x; b = ys[Math.floor(rand() * ys.length)]; break; }
            }
            if (!a) continue;
          }
          seen.add(a.id); seen.add(b.id);
          return { kind: kind, deck: d, st: st, c: a.value > b.value ? a : b, opts: [a, b] };
        }
        if (kind === "fit") {
          // A thing the region knows well, its number shown; four tiles clearly either side of it on Easy, closer later.
          const refs = shuffle(pool.filter((c) => !seen.has(c.id) && E.knownIn(c, region) === 1 && c.pic), rand);
          const need = st === "easy" ? 2 : st === "normal" ? 1.4 : 1.12, rankNeed = st === "easy" ? 0.2 : st === "normal" ? 0.1 : 0.04;
          let made = null;
          for (const r of refs.slice(0, 8)) {
            const ri = pool.indexOf(r);
            const far = (x) => (sizeLike(d) ? Math.max(x.value, r.value) / Math.min(x.value, r.value) >= need : Math.abs(pool.indexOf(x) - ri) >= Math.max(2, Math.round(pool.length * rankNeed)));
            const ok = (x) => !seen.has(x.id) && x !== r && far(x) && (!T._.apart || T._.apart(x, r));
            let up = shuffle(pool.filter((x) => x.value > r.value && ok(x)), rand), down = shuffle(pool.filter((x) => x.value < r.value && ok(x)), rand);
            const nUp = 1 + Math.floor(rand() * 3);
            // 13 Dec 2026: on Medium and Hard the four sit near the thing they're measured against, when enough do.
            if (st !== "easy") { const nearR = (x) => T._.band(d, x, r, st, pool, true), u2 = up.filter(nearR), d2 = down.filter(nearR); if (u2.length >= nUp && d2.length >= 4 - nUp) { up = u2; down = d2; } }
            if (up.length < nUp || down.length < 4 - nUp) continue;
            const four = up.slice(0, nUp).concat(down.slice(0, 4 - nUp));
            if (four.some((x, i) => four.some((y, j) => i < j && E.closeTo(d, x, y)))) continue;
            made = { r: r, four: shuffle(four, rand) };
            break;
          }
          if (!made) continue;
          seen.add(made.r.id); made.four.forEach((x) => seen.add(x.id));
          return { kind: kind, deck: d, st: st, c: made.r, ref: made.r, opts: made.four };
        }
        const near4 = (f) => { const o = f.slice().sort((a, b) => a.value - b.value); return o.every((c, j) => j === 0 || T._.band(d, o[j - 1], c, st, pool, true)); };
        const four = apart4(d, pool, rand, seen, n >= QUIZ_N - 2 ? SPAN.hard : SPAN[st], st === "easy" ? null : near4);
        if (!four) continue;
        four.forEach((c) => seen.add(c.id));
        const c = kind === "top" || kind === "order" ? four.slice().sort((a, b) => b.value - a.value)[0] : four[Math.floor(rand() * 4)];
        return { kind: kind, deck: d, st: st, c: c, opts: shuffle(four, rand) };
      }
      return null;
    };
    const stopClock = () => { clearInterval(clock); clock = 0; };
    const segs = () => h("div", { class: "ru-qzsegs", "aria-hidden": "true" }, Array.from({ length: QUIZ_N }, (_, j) => h("i", { "data-s": j < marks.length ? (marks[j] ? "ok" : "no") : j === k ? "now" : "" })));
    const photo = (x, d, cls) => this.pic(x, d.id, cls) || h("span", { class: "ru-mart", "aria-hidden": "true" }, art(T._.artKey(d.id), 64));
    const show = () => {
      if (this.xRun !== token) return;
      const q = ask(k);
      if (!q) { end(); return; }
      qnow = q; busy = true; picks = [];
      const d = q.deck, fmt = (x) => E.format(x.value, d.format), right = marks.filter(Boolean).length;
      const question = q.kind === "number" ? (T._.numQ ? T._.numQ(d) : (d.property || tx("Number")) + "?") : q.kind === "top" ? (d.top || tx("Highest")) + "?" : q.kind === "which" ? tx("Which one: {v}?", { v: shown(d, q.c.value) })
        : q.kind === "pair" ? T._.sayLines(d.id).q || (d.top || tx("Higher")) + "?" : q.kind === "order" ? firstWords(d) : tx("Pick {n}", { n: q.opts.filter((c) => c.value > q.ref.value).length });
      let area;
      if (q.kind === "number") {
        area = h("div", { class: "ru-qzarea lay-hero" },
          h("div", { class: "ru-qzhero", style: this.picStyle(q.c, d.id) }, photo(q.c, d, "ru-qzpic"), h("span", { class: "ru-mshade", "aria-hidden": "true" }), h("b", { class: "nm", text: q.c.label }), h("span", { class: "val", "data-v": fmt(q.c) })),
          h("div", { class: "ru-qzopts grid", role: "group", "aria-label": question }, q.opts.map((x, j) => h("button", { class: "ru-qzopt num", type: "button", "data-opt": String(j), "data-right": x === q.c ? "1" : null, onclick: (e) => pick(x, e.currentTarget) },
            h("span", { class: "v", text: fmt(x) }), h("small", { class: "who", text: x === q.c ? "" : x.label })))));
      } else if (q.kind === "pair") {
        area = h("div", { class: "ru-qzarea lay-pair", role: "group", "aria-label": question }, q.opts.map((x, j) => h("button", { class: "ru-qzopt card", type: "button", "data-opt": String(j), "data-card": x.id, "data-right": x === q.c ? "1" : null, style: this.picStyle(x, d.id), onclick: (e) => pick(x, e.currentTarget) },
          photo(x, d, "ru-qzpic"), h("span", { class: "plate" }, h("b", { text: x.label })), h("span", { class: "v", "data-v": fmt(x) }))));
      } else if (q.kind === "fit") {
        area = h("div", { class: "ru-qzarea lay-fit" },
          h("div", { class: "ru-qzref" }, h("span", { class: "th", style: this.picStyle(q.ref, d.id) }, photo(q.ref, d, "ru-qzth")), h("b", { text: thanLine(d, q.ref) })),
          h("div", { class: "ru-qzopts grid tiles", role: "group", "aria-label": question }, q.opts.map((x, j) => h("button", { class: "ru-qzopt tile", type: "button", "aria-pressed": "false", "data-opt": String(j), "data-card": x.id, "data-right": x.value > q.ref.value ? "1" : null, style: this.picStyle(x, d.id), onclick: (e) => toggle(x, e.currentTarget) },
            photo(x, d, "ru-qzpic"), h("span", { class: "plate" }, h("b", { text: x.label })), h("span", { class: "tick", "aria-hidden": "true" }), h("span", { class: "v", "data-v": fmt(x) })))));
      } else {
        // A list of four rows: top, which, order. Order shows an empty circle on every row, filled 1-4 as you tap.
        area = h("div", { class: "ru-qzarea lay-list" + (q.kind === "order" ? " order" : ""), role: "group", "aria-label": question }, q.opts.map((x, j) => h("button", { class: "ru-qzopt row", type: "button", "data-opt": String(j), "data-card": x.id, "data-right": x === q.c ? "1" : null, onclick: (e) => (q.kind === "order" ? tapOrder(x, e.currentTarget) : pick(x, e.currentTarget)) },
          q.kind === "order" ? h("span", { class: "ring", "aria-hidden": "true" }) : null,
          h("span", { class: "th", style: this.picStyle(x, d.id) }, photo(x, d, "ru-qzth")), h("span", { class: "nm", text: x.label }), h("span", { class: "v", "data-v": fmt(x) }))));
      }
      this.xScreen("real", [
        this.xHead(deck0 ? deck0.name : d.name, lvl, null, d.id),
        this.xStrip(lvl, best0, h("div", { class: "ru-streak" }, rich("{n} right", { n: h("b", { text: String(right) }) }))),
        segs(),
        given !== null && k === 0 && !o.madeUp ? h("div", { class: "ru-x-banner ru-qzbanner", text: o.beatName ? tx("{name} got {n}", { name: o.beatName, n: given }) : tx("Your friend got {n}", { n: given }) }) : null,
        h("div", { class: "ru-x-q ru-qzq", "data-kind": q.kind }, h("h1", { text: question })),
        h("div", { class: "ru-qztime", "aria-hidden": "true" }, h("i")),
        area,
        h("div", { class: "ru-qzsheet", "aria-live": "polite" })
      ]);
      const box = this.el.querySelector(".ru-x-real");
      if (box) box.dataset.kind = q.kind;
      if (box && this.climbHost) { this.climbHost(box); this.climbAt(0, { stage: q.st, left: k < 4 ? 4 - k : k < 7 ? 7 - k : 99, quiet: k === 0 }); }
      box && box.querySelectorAll(".ru-qzopt .nm, .ru-qzopt.card .plate b, .ru-qzopt.tile .plate b").forEach((b) => T.fitName(b, 11));
      // The four numbers share one size, the size the longest fits at ("53,483 km²" never runs past its button).
      if (box && T.fitAlike) T.fitAlike(box.querySelectorAll(".ru-qzopt.num .v"), 15);
      this.xRun = token;
      // The reading beat, then the answers open and the time bar runs (the clock never starts before the player can read).
      this.xWait = setTimeout(() => {
        if (this.xRun !== token) return;
        const a = this.el.querySelector(".ru-qzarea"); if (a) a.classList.add("in");
        busy = false; t0 = performance.now();
        const bar = this.el.querySelector(".ru-qztime i"), ms = TIME[q.kind] || 15000;
        stopClock();
        clock = setInterval(() => {
          if (this.xRun !== token) { stopClock(); return; }
          const left = Math.max(0, 1 - (performance.now() - t0) / ms);
          if (bar) { bar.style.width = (left * 100).toFixed(1) + "%"; bar.parentElement.dataset.low = left < 0.34 ? "1" : ""; }
          if (left <= 0) { stopClock(); if (!busy) pick(null, null, true); }
        }, 100);
      }, this.reduce ? 0 : READ_MS);
    };
    // Put in order: each tap fills the next circle; the fourth tap answers. Tap a filled row to take it back.
    const tapOrder = (x, el) => {
      if (busy || this.xRun !== token) return;
      const at = picks.indexOf(x);
      if (at >= 0) { picks = picks.slice(0, at); }
      else picks.push(x);
      this.el.querySelectorAll(".ru-qzarea.order .ru-qzopt").forEach((b) => { const c = qnow.opts[+b.dataset.opt], i = picks.indexOf(c); b.querySelector(".ring").textContent = i >= 0 ? String(i + 1) : ""; b.classList.toggle("on", i >= 0); });
      this.tick();
      if (picks.length === 4) pick(null, null, true);
    };
    // Tap all that fit: tiles tick on and off; the tap that makes the count in the question answers.
    const toggle = (x, el) => {
      if (busy || this.xRun !== token) return;
      const at = picks.indexOf(x);
      if (at >= 0) picks.splice(at, 1); else picks.push(x);
      el.setAttribute("aria-pressed", String(at < 0));
      el.classList.toggle("on", at < 0);
      this.tick();
      if (picks.length === qnow.opts.filter((c) => c.value > qnow.ref.value).length) pick(null, null, true);
    };
    const pick = (x, el, multi) => {
      if (busy || this.xRun !== token) return;
      busy = true; stopClock();
      const q = qnow, d = q.deck, ms = performance.now() - t0;
      let ok;
      if (q.kind === "order") { const want = q.opts.slice().sort((a, b) => b.value - a.value); ok = picks.length === 4 && picks.every((c, i) => c === want[i] || c.value === want[i].value); }
      else if (q.kind === "fit") { const want = q.opts.filter((c) => c.value > q.ref.value); ok = picks.length === want.length && want.every((c) => picks.includes(c)); }
      else ok = x === q.c;
      if (el) el.classList.add("lock");
      this.tone(520, 70, 0.03, "sine");
      this.xWait = setTimeout(() => {
        if (this.xRun !== token) return;
        marks.push(ok); asked.push([q.c.id, ok ? 1 : 0, 0]); answers.push([q.c.id, ok || !x ? "" : x.id, ok]);
        run = ok ? run + 1 : 0; bestRun = Math.max(bestRun, run);
        if (ok) this.albumAdd(d.id, q.kind === "pair" || q.kind === "order" || q.kind === "fit" ? q.opts.map((c) => c.id) : [q.c.id]);
        if (!o.seed) { if (ok) this.noteRight(q.c.id); else this.noteMiss(q.c.id, d.id); }
        const fmt = (y) => E.format(y.value, d.format);
        // Every kind reveals the same way: the numbers come up on every tile, the right ones green, a wrong pick red.
        const want = q.kind === "order" ? q.opts.slice().sort((a, b) => b.value - a.value) : null;
        this.el.querySelectorAll(".ru-qzopt").forEach((b) => {
          b.disabled = true; b.classList.add("shown");
          const c = q.opts[+b.dataset.opt], v = b.querySelector(".v");
          if (v && v.dataset.v) v.textContent = v.dataset.v;
          if (q.kind === "order") { const i = want.indexOf(c); b.classList.add(picks[i] === c ? "win" : "lose"); b.querySelector(".ring").textContent = String(i + 1); }
          else if (q.kind === "fit") { const yes = c.value > q.ref.value, on = picks.includes(c); b.classList.add(yes === on ? "win" : "lose"); }
          else if (b.dataset.right) b.classList.add("win");
        });
        if (el) { el.classList.remove("lock"); if (!ok) el.classList.add("lose"); }
        // Round 30 after (his words): an order question then shows the right order: the cards glide into it, the explanation stays.
        if (q.kind === "order") setTimeout(() => {
          const area = this.el.querySelector(".ru-qzarea.order"); if (!area || this.xRun !== token) return;
          const rows = [...area.querySelectorAll(".ru-qzopt")], top = new Map(rows.map((r) => [r, r.getBoundingClientRect().top]));
          want.forEach((c) => { const r = rows.find((b) => q.opts[+b.dataset.opt] === c); if (r) area.appendChild(r); });
          if (this.reduce) return;
          rows.forEach((r) => { const dy = top.get(r) - r.getBoundingClientRect().top; if (!dy) return;
            r.style.transition = "none"; r.style.transform = "translateY(" + dy + "px)"; void r.offsetWidth;
            r.style.transition = "transform 0.45s cubic-bezier(.2,.8,.2,1)"; r.style.transform = ""; });
        }, 500);
        const hero = this.el.querySelector(".ru-qzhero .val"); if (hero) { hero.textContent = hero.dataset.v; hero.parentElement.classList.add("shown");
          // Round 30: the name never runs under the number (320 px: "Virender Sehwag" under 17,253): it gets what the number leaves, on two lines if it must.
          const nm = hero.parentElement.querySelector(".nm"); if (nm) { const room = hero.parentElement.clientWidth - hero.offsetWidth - 34; if (room > 60 && nm.offsetWidth > room) { nm.style.maxWidth = room + "px"; nm.classList.add("wrap"); } } }
        const sc = this.el.querySelector(".ru-xstrip .ru-streak b"); if (sc) { sc.textContent = String(marks.filter(Boolean).length); sc.classList.remove("bump"); void sc.offsetWidth; sc.classList.add("bump"); }
        const sg = this.el.querySelectorAll(".ru-qzsegs i")[k]; if (sg) sg.dataset.s = ok ? "ok" : "no";
        const sheet = this.el.querySelector(".ru-qzsheet");
        const timeUp = !ok && !x && !multi;
        const head = ok ? tx("Right") : timeUp ? tx("Time's up") : q.kind === "number" ? tx("It's {x}", { x: fmt(q.c) }) : q.kind === "order" || q.kind === "fit" ? tx("Not quite") : tx("It's {x}", { x: q.c.label });
        const owner = !ok && x && q.kind === "number" ? tx("{n} is {x}", { n: fmt(x), x: x.label }) : !ok && x && (q.kind === "top" || q.kind === "which" || q.kind === "pair") ? tx("{x} is {n}", { x: x.label, n: fmt(x) }) : "";
        if (sheet) T._.refill(sheet, h("div", { class: "in" },
          h("p", { class: "hd " + (ok ? "ok" : "no") }, h("span", { class: "mk", "aria-hidden": "true" }), h("b", { text: head }), ok && ms < 4000 ? h("small", { text: tx("{s} s", { s: I.dec1 ? I.dec1(Math.round(ms / 100) / 10) : (ms / 1000).toFixed(1) }) }) : null),
          owner ? h("p", { class: "who", text: owner }) : null,
          q.c.fact ? h("p", { class: "fa", text: (q.kind === "number" ? "" : q.c.label + " · ") + q.c.fact }) : null,
          this.ytButton ? this.ytButton(q.c) : null,
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: k + 1 >= QUIZ_N ? tx("See how you did") : tx("Next"), onclick: () => next() })));
        if (sheet) sheet.classList.add("open");
        const bx = this.el.querySelector(".ru-x-real"); if (bx) bx.classList.add("answered");
        if (ok) { this.sfx("right", Math.min(run, 10)); buzz(18, "success"); } else { this.sfx("wrong"); buzz([30, 40, 30], "error"); }
        if (ok && run >= 3 && this.sticker) this.sticker(tx("{n} in a row", { n: run }), "run");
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
      if (this.dailyFinish) this.dailyFinish(o, "real", right, QUIZ_N, marks, deck0 ? deck0.id : null, lvl);
      if (o.by && this.sendBack) this.sendBack(o.by, "real", right, { deck: scope, seed: seed, rg: region || "w", beat: given });
      if (!o.seed && this.seenAdd) { const by = {}; seen.forEach((id) => { const f = this.findCard(id); if (f) (by[f.d.id] = by[f.d.id] || []).push(id); }); Object.keys(by).forEach((id) => this.seenAdd(id, by[id], (this.deckById(id) || { cards: [] }).cards.length)); }
      if (this.histAdd) this.histAdd({ m: "real", d: scope, l: lvl, s: right, n: marks.length, of: QUIZ_N, r: right, b: better && best0 ? 1 : 0, tl: asked.slice(0, 40) });
      this.note("end", "real", scope, right, { deck: deck0 ? deck0.id : null, tiles: marks.length });
      if (better && best0) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("real");
      if (deck0 && this.markTried) this.markTried(deck0.id, "real");
      const where = deck0 ? deck0.name : tx("Mix");
      const sq = marks.map((m) => (m ? "🟩" : "🟥")).join("");
      const text = this.o.title + " · " + tx("Quiz") + " · " + where + "\n" + (this.myName && this.myName() ? this.myName() + ": " : "") + tx("{a} of {b}", { a: right, b: QUIZ_N }) + "\n" + sq;
      const link = this.linkWith({ real: seed, s: right, cat: scope, lvl: lvl, rg: region || "w" });
      const first = asked.map((a) => this.findCard(a[0])).filter(Boolean);
      const star = first.find((f, i) => asked[i][1] && f.c.pic) || first.find((f) => f.c.pic) || first[0];
      const near = !better && best0 > right && best0 - right <= 3;
      const sub = [given !== null && T._.beatLine ? T._.beatLine(right, given, o.beatName, o.madeUp) : better && best0 ? tx("New best, up from {n}", { n: best0 }) : near ? tx("{n} from your best", { n: best0 - right }) : best0 ? tx("Your best is {n}", { n: Math.max(best0, right) }) : "", bestRun >= 3 ? tx("Best run {n}", { n: bestRun }) : ""].filter(Boolean).join(" · ");
      const missedC = asked.filter((a) => !a[1]).map((a) => (this.findCard(a[0]) || {}).c).filter(Boolean);
      this.endPanel({ title: tx("{a} of {b}", { a: right, b: QUIZ_N }), sub: sub, best: !!(better && best0), lesson: this.factLesson ? this.factLesson(missedC.concat(first.map((f) => f.c))) : null,
        marks: marks, lead: (better && best0) || (given !== null && right > given) ? "share" : null, art: right >= 8 ? "medal" : "flag",
        photo: { card: star ? star.c : null, deck: star ? star.d.id : null, kicker: [tx("Quiz"), where] },
        again: () => this.realGame({ deck: deck0, level: lvl }),
        album: deck0 && !o.seed ? deck0 : null, challenge: given !== null && !o.madeUp, share: [given !== null && !o.madeUp ? tx("Send it back") : tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "real")],
        mode: "real", other: deck0, level: lvl, review: () => this.review(this.history()[0], "end") });
      if (!o.seed && this.countGame) this.countGame("real", scope, lvl, right, answers, this.el.querySelector(".ru-panel"));
    };
    show();
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
