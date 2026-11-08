/*! Triviw — put things in order. (c) Agosh Baranwal. */
/* RankUp rules engine. No DOM: everything here runs the same in a browser and
 * in Node, so the rules are tested without a screen. The UI (ui.js) only asks
 * this file what happened and animates it.
 *
 * A game: one free tile starts on the line, then a tile arrives face-down; the
 * player chooses a space on the line for it. The line is always kept in true
 * order: a wrong tile is moved to where it belongs and costs a life. */
(function (root) {
  "use strict";

  const LIVES = 3;
  /* Difficulty is in the cards; every level has the same hearts. A card's
   * `known` says how familiar it is: 1 almost everyone, 2 many, 3 few (a deck
   * without ratings counts as all 1). `known` is the least familiar a level
   * deals, so each level adds to the one before; `mix` is the chance of drawing
   * each rating, so Medium and Hard lead with their less familiar cards.
   * `spread` is how the next tile is chosen against the line:
   * far = always well apart in value, normal = apart at first then closer,
   * close = near a tile already on the line from the first draw. */
  const LEVELS = {
    easy: { lives: 3, known: 1, mix: [[1, 1]], spread: "far" },
    normal: { lives: 3, known: 2, mix: [[2, 0.75], [1, 0.25]], spread: "normal" },
    hard: { lives: 3, known: 3, mix: [[3, 0.6], [2, 0.3], [1, 0.1]], spread: "close" }
  };

  // ---- numbers on tiles -------------------------------------------------

  // Up to `sig` significant digits, no trailing zeros: 1.50 -> "1.5".
  function trim(x, sig) {
    return String(Number(x.toPrecision(sig)));
  }

  function plain(v, sig) {
    const intDigits = Math.max(1, Math.floor(Math.log10(Math.abs(v) || 1)) + 1);
    return v.toLocaleString("en-US", { maximumSignificantDigits: Math.min(21, Math.max(sig, intDigits)) });
  }

  const STEPS = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];

  function compact(v, sig, from) {
    const a = Math.abs(v);
    if (a < from) return plain(v, sig);
    for (let i = 0; i < STEPS.length; i++) {
      const [d, s] = STEPS[i];
      if (a >= d) {
        const t = trim(v / d, sig);
        // 999.95K rounds to "1000K": say 1M instead.
        if (Math.abs(Number(t)) >= 1000 && i > 0) return trim(v / STEPS[i - 1][0], sig) + STEPS[i - 1][1];
        return t + s;
      }
    }
    return plain(v, sig);
  }

  function duration(seconds, sig) {
    const s = Math.abs(seconds);
    const sign = seconds < 0 ? "-" : "";
    if (s >= 86400) return sign + trim(s / 86400, sig) + (s / 86400 === 1 ? " day" : " days");
    if (s >= 3600) {
      const h = Math.floor(s / 3600);
      const m = Math.round((s - h * 3600) / 60);
      return sign + h + " hr" + (m ? " " + m + " min" : "");
    }
    if (s >= 60) {
      const m = Math.floor(s / 60);
      const r = Math.round(s - m * 60);
      return sign + m + " min" + (r ? " " + r + " sec" : "");
    }
    return sign + trim(s, sig) + " sec";
  }

  /* fmt: { kind: "number" | "year" | "duration" | "mass" | "distance",
   *        prefix, suffix, sig (3), compactFrom (1000; Infinity = never),
   *        base ("seconds" | "minutes", for duration), one (suffix for exactly 1) } */
  function format(v, fmt) {
    const f = fmt || {};
    const sig = f.sig || 3;
    switch (f.kind) {
      case "year":
        if (v < 0) return -v + " BC";
        if (v < 1000) return "AD " + v;
        return String(v);
      case "duration":
        return duration(f.base === "minutes" ? v * 60 : v, sig);
      case "mass":
        if (Math.abs(v) < 1) return plain(v * 1000, sig) + " g";
        if (Math.abs(v) < 1000) return plain(v, sig) + " kg";
        return compact(v / 1000, sig, f.compactFrom || 1e6) + " tonnes";
      case "distance":
        if (Math.abs(v) < 1) return plain(v * 1000, sig) + " m";
        return compact(v, sig, f.compactFrom || 1e6) + " km";
      default: {
        if (v === 1 && f.one) return (f.prefix || "") + "1" + f.one;
        const from = f.compactFrom === undefined ? 1000 : f.compactFrom === null ? Infinity : f.compactFrom;
        const body = compact(v, sig, from);
        const neg = body.startsWith("-");
        return (neg ? "-" : "") + (f.prefix || "") + (neg ? body.slice(1) : body) + (f.suffix || "");
      }
    }
  }

  // ---- randomness and the daily puzzle ----------------------------------

  // mulberry32: small, fast, and the same sequence everywhere for a seed.
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // UTC, so the puzzle changes at the same moment for everyone.
  function utcDay(date) {
    return (date || new Date()).toISOString().slice(0, 10);
  }

  function dayNumber(day, epoch) {
    return Math.round((Date.parse(day + "T00:00:00Z") - Date.parse((epoch || "2026-11-01") + "T00:00:00Z")) / 86400000) + 1;
  }

  function msToNextDay(now) {
    const n = now || new Date();
    return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1) - n.getTime();
  }

  // ---- decks -------------------------------------------------------------

  const MIN_CARDS = 20;
  const MIN_POOL = 12; // the fewest cards a level will play with
  const DUE_CHANCE = 0.35; // how often a tile you missed before comes back, while any are waiting

  /* Returns every reason a deck is not fit to play. Empty list = playable. */
  function checkDeck(deck) {
    const problems = [];
    if (!deck || typeof deck !== "object") return ["not a deck"];
    for (const k of ["id", "name"]) if (!deck[k]) problems.push("missing " + k);
    if (!Array.isArray(deck.cards)) return problems.concat("no cards");
    const ids = new Set();
    const shown = new Map();
    for (const c of deck.cards) {
      const who = c && c.label ? c.label : JSON.stringify(c);
      if (!c || !c.id) { problems.push("card without id: " + who); continue; }
      if (ids.has(c.id)) problems.push("duplicate id " + c.id);
      ids.add(c.id);
      if (!c.label) problems.push(c.id + ": no label");
      if (typeof c.value !== "number" || !isFinite(c.value)) { problems.push(c.id + ": value is not a number"); continue; }
      if (c.known !== undefined && ![1, 2, 3].includes(c.known)) problems.push(c.id + ": known must be 1, 2 or 3");
      const text = String(c.label || "") + " " + String(c.detail || "");
      const display = format(c.value, deck.format);
      // The card must not give its own answer away.
      if (text.includes(String(c.value)) || text.includes(display)) problems.push(c.id + " (" + who + "): gives its value away");
      if (shown.has(display)) problems.push(who + " and " + shown.get(display) + " both show " + display);
      else shown.set(display, who);
    }
    if (deck.cards.length < MIN_CARDS) problems.push("only " + deck.cards.length + " cards (at least " + MIN_CARDS + ")");
    return problems;
  }

  // ---- a game ------------------------------------------------------------

  function createGame(deck, opts) {
    const o = opts || {};
    const level = LEVELS[o.level] ? o.level : "normal";
    const def = LEVELS[level];
    // A deck too small to split at this level is dealt whole.
    const eligible = deck.cards.filter((c) => (c.known || 1) <= def.known);
    const cards = eligible.length >= MIN_POOL ? eligible : deck.cards;
    const sorted = cards.slice().sort((a, b) => a.value - b.value || (a.id < b.id ? -1 : 1));
    const rank = new Map(sorted.map((c, i) => [c.id, i]));
    const g = {
      deck: deck,
      rand: o.rand || Math.random,
      length: o.length || null, // placements in a daily puzzle; null = until lives run out
      sorted: sorted,
      rank: rank,
      used: new Set(),
      avoid: new Set(o.avoid || []), // ids to deal last: seen in recent games
      due: new Set(o.due || []), // ids of tiles missed before, to bring back now and then
      order: (o.order || []).slice(), // ids to deal first, in this order: a friend's challenge, a practice round
      dealt: [], // every tile dealt so far, first tile included, so a game can be replayed by a friend
      line: [], // { card, side, correct, start } in true order, lowest first
      hand: null,
      level: level,
      spread: def.spread,
      mix: def.mix,
      lives: o.lives > 0 ? Math.min(o.lives, def.lives) : def.lives, // a World Tour carries its hearts between stops
      maxLives: def.lives,
      score: 0,
      streak: 0,
      bestStreak: 0,
      placements: [], // { id, correct, dropIndex, finalIndex }
      over: false,
      outcome: null // "lives" | "complete" | "deck"
    };
    const first = deal(g);
    g.line.push({ card: first, side: "left", correct: true, start: true });
    g.hand = deal(g);
    if (!g.hand) finish(g, "deck");
    return g;
  }

  /* Picks the next tile. Exactly three random numbers per draw, whatever the
   * state, so a seeded daily puzzle deals the same tiles to everyone. The line
   * holds every tile dealt (wrong ones are moved, not removed), so it never
   * depends on the player's answers either. */
  function draw(g) {
    const b = g.rand();
    const p = g.rand();
    const m = g.rand();
    const left = g.sorted.filter((c) => !g.used.has(c.id));
    if (!left.length) return null;
    // A set order comes first. Ids this level doesn't hold are passed over.
    while (g.order.length) {
      const id = g.order.shift(), set = left.find((c) => c.id === id);
      if (set) { g.used.add(id); return set; }
    }
    // A tile missed before comes back now and then, but never as the free first tile.
    if (g.due.size && g.line.length && b < DUE_CHANCE) {
      const back = left.filter((c) => g.due.has(c.id));
      if (back.length) {
        const card = back[Math.min(back.length - 1, Math.floor(p * back.length))];
        g.used.add(card.id);
        return card;
      }
    }
    // Prefer tiles this player hasn't seen lately, so no two games feel alike;
    // once those run out, any tile will do.
    // (A tile waiting to come back isn't given away as the free first tile.)
    const fresh = left.filter((c) => !g.avoid.has(c.id) && (g.line.length || !g.due.has(c.id)));
    const unseen = fresh.length ? fresh : left;
    // Which familiarity to draw this time; if none of it is left, any will do.
    let want = g.mix[g.mix.length - 1][0];
    for (let i = 0, sum = 0; i < g.mix.length; i++) {
      sum += g.mix[i][1];
      if (m < sum) { want = g.mix[i][0]; break; }
    }
    const rated = unseen.filter((c) => (c.known || 1) === want);
    const pool = rated.length ? rated : unseen;
    const N = g.sorted.length;
    const lineRanks = g.line.map((e) => g.rank.get(e.card.id));
    const dist = (c) => lineRanks.reduce((m, r) => Math.min(m, Math.abs(g.rank.get(c.id) - r)), Infinity);
    const third = Math.min(2, Math.floor(b * 3));
    const inThird = (c) => Math.min(2, Math.floor((g.rank.get(c.id) / N) * 3)) === third;
    let cands = [];
    if (g.spread === "close" && lineRanks.length) {
      // Hard: the next tile sits right next to one already on the path (by
      // rank, so it works for any scale); widen only when none is left.
      for (let k = 1; k <= N && !cands.length; k++) cands = pool.filter((c) => dist(c) <= k);
    } else {
      // Easy: always from the tiles furthest from the path. Medium: the same for
      // its first tiles, then from the nearer half, so the numbers close in.
      // Within those, one of the low, middle or high tiles, for spread.
      const byDist = pool.slice().sort((x, y) => dist(y) - dist(x));
      const nearer = g.spread === "normal" && g.line.length >= 3;
      const part = Math.max(1, Math.ceil(byDist.length * (nearer ? 0.5 : 0.4)));
      const near = !lineRanks.length ? byDist : nearer ? byDist.slice(-part) : byDist.slice(0, part);
      const band = near.filter(inThird);
      cands = band.length ? band : near;
    }
    if (!cands.length) cands = pool;
    const card = cands[Math.min(cands.length - 1, Math.floor(p * cands.length))];
    g.used.add(card.id);
    return card;
  }

  function deal(g) {
    const card = draw(g);
    if (card) g.dealt.push(card.id);
    return card;
  }

  /* Swaps the tile in hand for another, at no cost: a star was spent on it. The
   * old tile isn't revealed, and a friend replaying this game won't get it.
   * False if there is nothing left to swap for. */
  function skip(g) {
    if (g.over || !g.hand) return false;
    const old = g.hand, next = draw(g);
    if (!next) return false;
    g.dealt = g.dealt.filter((id) => id !== old.id);
    g.dealt.push(next.id);
    g.hand = next;
    return true;
  }

  /* A hint: which side of the tile nearest the middle of the path the hand tile
   * belongs, and so which spaces it can be in. Cuts the spaces about in half. */
  function hint(g) {
    if (g.over || !g.hand || !g.line.length) return null;
    const n = g.line.length, mid = Math.floor((n - 1) / 2);
    const above = slotsFor(g, g.hand)[0] > mid;
    const spaces = [];
    for (let j = above ? mid + 1 : 0; j <= (above ? n : mid); j++) spaces.push(j);
    return { index: mid, above: above, spaces: spaces };
  }

  // Where the hand tile truly belongs: the number of tiles below it. Equal
  // values (allowed only if a deck has them) accept either side.
  function slotsFor(g, card) {
    let lo = 0;
    while (lo < g.line.length && g.line[lo].card.value < card.value) lo++;
    let hi = lo;
    while (hi < g.line.length && g.line[hi].card.value === card.value) hi++;
    return [lo, hi];
  }

  /* A new tile takes the side that makes the shorter run of same-side tiles, so
   * the path keeps winding. Tiles otherwise keep their side (so nobody loses
   * track of one); breakRun moves one across only if a run reaches four. */
  function sideFor(g, index) {
    const run = (side) => {
      let n = 1;
      for (let i = index - 1; i >= 0 && g.line[i].side === side; i--) n++;
      for (let i = index; i < g.line.length && g.line[i].side === side; i++) n++;
      return n;
    };
    const l = run("left"), r = run("right");
    if (l !== r) return l < r ? "left" : "right";
    const below = g.line[index - 1];
    return below && below.side === "left" ? "right" : "left";
  }

  function breakRun(g, at) {
    for (;;) {
      const side = g.line[at].side;
      let lo = at, hi = at;
      while (lo > 0 && g.line[lo - 1].side === side) lo--;
      while (hi < g.line.length - 1 && g.line[hi + 1].side === side) hi++;
      if (hi - lo + 1 < 4) return;
      // An inner tile, never the one just placed: both its neighbours stay put,
      // so its new side can't start another run.
      let flip = lo + Math.floor((hi - lo) / 2);
      if (flip === at) flip++;
      g.line[flip].side = side === "left" ? "right" : "left";
    }
  }

  function finish(g, outcome) {
    g.over = true;
    g.outcome = outcome;
    g.hand = null;
  }

  /* The player puts the hand tile in space `index` (0 = below everything,
   * line.length = above everything). Returns what happened. */
  function place(g, index) {
    if (g.over || !g.hand) throw new Error("game is over");
    if (!Number.isInteger(index) || index < 0 || index > g.line.length) throw new Error("no such space: " + index);
    const card = g.hand;
    const [lo, hi] = slotsFor(g, card);
    const correct = index >= lo && index <= hi;
    const finalIndex = correct ? index : lo;
    const entry = { card: card, side: sideFor(g, finalIndex), correct: correct, start: false };
    g.line.splice(finalIndex, 0, entry);
    breakRun(g, finalIndex);
    if (correct) {
      g.score++;
      g.streak++;
      g.bestStreak = Math.max(g.bestStreak, g.streak);
    } else {
      g.lives--;
      g.streak = 0;
    }
    g.placements.push({ id: card.id, correct: correct, dropIndex: index, finalIndex: finalIndex });
    g.hand = null;
    if (g.lives <= 0) finish(g, "lives");
    else if (g.length && g.placements.length >= g.length) finish(g, "complete");
    else {
      g.hand = deal(g);
      if (!g.hand) finish(g, "deck");
    }
    return { card: card, correct: correct, dropIndex: index, finalIndex: finalIndex, lives: g.lives, over: g.over, outcome: g.outcome };
  }

  /* The right placement whose neighbours were closest to it, by ratio: the one
   * worth bragging about. Null if none was right. */
  function closestCall(g) {
    let best = null;
    g.line.forEach((e, i) => {
      if (e.start || !e.correct) return;
      const v = e.card.value;
      const gaps = [g.line[i - 1], g.line[i + 1]].filter(Boolean).map((n) => {
        const a = Math.abs(v), b = Math.abs(n.card.value);
        return Math.max(a, b) === 0 ? 0 : Math.abs(v - n.card.value) / Math.max(a, b);
      });
      if (!gaps.length) return;
      const gap = Math.min.apply(null, gaps);
      if (!best || gap < best.gap) best = { card: e.card, gap: gap };
    });
    return best && best.card;
  }

  const api = {
    LIVES, LEVELS, MIN_CARDS,
    format, rng, hash, utcDay, dayNumber, msToNextDay,
    checkDeck, createGame, place, skip, hint, closestCall, slotsFor
  };
  root.RankUpEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Triviw — the screens. Needs engine.js loaded first (RankUpEngine; the engine kept
 * its first name inside, players never see it).
 *
 *   Triviw.mount(element, {      (RankUp.mount still works)
 *     decks: [deckObject, ...]   or  decksUrl: "decks/index.json",
 *     title: "Triviw",           // name on the home screen and in shared results
 *     storage: "rankup",         // keeps scores and settings apart per site
 *     theme: "light",            // first visit only; the player's choice wins after that
 *     daily: true, dailyLength: 8,
 *     page: false,               // true when the game is the whole page: its pages then
 *                                // scroll as the web page itself (a phone's address bar
 *                                // shrinks, a tap on the top of the screen goes back up)
 *     onGameOver: (result) => {} // { deck, daily, score, bestStreak, placements }
 *   })
 *
 * The path stays in true order at all times; a wrong tile is moved by the
 * engine and this file animates the move. Text from decks is only ever set with
 * textContent, never as HTML. */
(function (root) {
  "use strict";
  const E = root.RankUpEngine;
  if (!E) throw new Error("Triviw: load engine.js before ui.js");

  const SVG = "http://www.w3.org/2000/svg";
  const HEART = "M14 23S3 16 3 9a5.5 5.5 0 0 1 11-1 5.5 5.5 0 0 1 11 1c0 7-11 14-11 14z";
  const TICK = "M5 12l5 5 9-10";
  const CROSS = "M6 6l12 12M18 6L6 18";
  const ICONS = {
    year: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    founded: "M4 21V9l8-6 8 6v12M9 21v-6h6v6",
    price: "M3 12l9-9h8v8l-9 9zM15 8h.01",
    networth: "M12 3l8 4v2H4V7zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16",
    boxoffice: "M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4",
    speed: "M13 2L4 14h7l-1 8 9-12h-7z",
    horsepower: "M4 17a8 8 0 1 1 16 0M12 17l4-5M8 17h.01M16 17h.01",
    height: "M3 20l6-10 4 6 3-4 5 8z",
    elevation: "M3 20l7-12 4 6 2-3 5 9zM10 8V3l4 2-4 2",
    weight: "M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0",
    preptime: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    duration: "M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9",
    lifespan: "M3 12h4l2-5 4 10 2-5h6",
    population: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 4a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6",
    followers: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M19 8v6M16 11h6",
    stadiums: "M3 9c0-2 4-4 9-4s9 2 9 4v6c0 2-4 4-9 4s-9-2-9-4zM3 9c0 2 4 4 9 4s9-2 9-4",
    temperature: "M10 14V4a2 2 0 1 1 4 0v10a4 4 0 1 1-4 0z",
    depth: "M2 8c3 0 3-2 5-2s2 2 5 2 3-2 5-2 2 2 5 2M2 14c3 0 3-2 5-2s2 2 5 2 3-2 5-2 2 2 5 2M12 18v4",
    distance: "M5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.5 16.5C10 14 9 10 13 9s5-1 5-3",
    area: "M4 4h16v16H4zM4 12h16M12 4v16",
    calories: "M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 3 2 3-4z",
    albumsales: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    streams: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
    gamesales: "M6 9h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8zM8 11v4M6 13h4M16 12h.01M18 14h.01",
    inventions: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.500 1 2.500h6c0-1 .2-1.700 1-2.500A6 6 0 0 0 12 3z",
    landmarks: "M12 3L8 21M12 3l4 18M9.500 12h5M6 21h12",
    books: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8",
    birthdays: "M4 21h16v-8H4zM4 16c2.700 0 2.700 2 5.300 2s2.700-2 5.400-2 2.600 2 5.300 2M8 13v-3M12 13v-3M16 13v-3M8 6v.01M12 6v.01M16 6v.01",
    films: "M4 9h16v11H4zM4 9l1-5h15v5M9 4L8 9M14 4l-1 5",
    songs: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8",
    videogames: "M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9v6M4 15h16v6H4zM8 18h.01M15 18h3",
    animalweight: "M12 13c-3 0-5 2.500-5 5 0 1.500 1.500 2 2.500 1.500s1.500-.5 2.500-.5 1.500 0 2.500.5 2.500 0 2.500-1.500c0-2.500-2-5-5-5zM6 11a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM18 11a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM10 8a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM14 8a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4z",
    pregnancy: "M12 3c-3.500 0-6 5-6 10a6 6 0 0 0 12 0c0-5-2.500-10-6-10z",
    rivers: "M7 3c0 4 4 4 4 8s-5 4-5 10M15 3c0 4 4 4 4 8s-5 4-5 10",
    space: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM17.500 9.500C20 9 22 9 22 10c0 1.500-4 4-10 6s-10 2-10 1c0-.8 1.500-2 4-3",
    melting: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z",
    caffeine: "M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1a3 3 0 0 1 0 6h-1M8 3v3M12 3v3",
    sugar: "M4 8l8-5 8 5v8l-8 5-8-5zM4 8l8 5 8-5M12 13v8",
    water: "M8 4s4 4.500 4 7.500a4 4 0 0 1-8 0C4 8.500 8 4 8 4zM17 11s3 3.300 3 5.500a3 3 0 0 1-6 0c0-2.200 3-5.500 3-5.500z",
    other: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
  };
  // The path. A tile sits P apart from the next, between P_MIN and P_MAX; short
  // paths stretch to fill the board. ROOM is how far apart two neighbours' centres
  // must be for the tile in your hand to fit between them.
  const TILE_H = 68, GAP_H = 40, P_MIN = 108, P_MAX = 146, PAD_B = 62, PAD_T = 112, FLAG_Y = 78, ROOM = 148;
  // The smallest a number on a tile may shrink to.
  const MIN_VALUE_PX = 13;
  // World Tour: how long it runs, and how many tiles at each stop.
  const TOUR_STOPS = 8, TOUR_TILES = 5;
  const VERSION = "1.0.0";
  // Small drawings for the pages around the game.
  const PATH = {
    home: "M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z",
    book: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M9 8h7M9 12h5",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
    gear: "M19.70 12.00L22.15 12.96L21.75 15.00L19.11 14.95L17.44 17.44L18.50 19.86L16.77 21.01L14.95 19.11L12.00 19.70L11.04 22.15L9.00 21.75L9.05 19.11L6.56 17.44L4.14 18.50L2.99 16.77L4.89 14.95L4.30 12.00L1.85 11.04L2.25 9.00L4.89 9.05L6.56 6.56L5.50 4.14L7.23 2.99L9.05 4.89L12.00 4.30L12.96 1.85L15.00 2.25L14.95 4.89L17.44 6.56L19.86 5.50L21.01 7.23L19.11 9.05ZM12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",
    back: "M15 5l-7 7 7 7",
    next: "M9 5l7 7-7 7",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5",
    dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01",
    route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6",
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    friends: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14a6.5 6.5 0 0 1 3 6"
  };
  const LEVEL_NAMES = { easy: "Easy", normal: "Medium", hard: "Hard" };
  const LEVEL_TEXT = {
    easy: "Well-known things. Numbers far apart.",
    normal: "Lesser-known things. Numbers get closer.",
    hard: "Obscure things. Numbers right next to each other."
  };
  // Tile colours climb with the path: this is the fallback for --ru-ramp.
  const RAMP = ["#C9BFFF", "#E6E1FF", "#FFFFFF", "#FFEBA6", "#FFD23F"];
  const DECO = {
    tree: [["path", { class: "trunk", d: "M23 42V26" }], ["circle", { class: "leaf", cx: 23, cy: 18, r: 13 }], ["circle", { class: "leaf2", cx: 13, cy: 26, r: 8 }]],
    pine: [["path", { class: "trunk", d: "M23 42V34" }], ["path", { class: "leaf", d: "M10 36l13-22 13 22z" }], ["path", { class: "leaf2", d: "M13 24l10-17 10 17z" }]],
    flower: [["path", { class: "trunk", d: "M23 42V22" }], ["circle", { class: "flower", cx: 23, cy: 16, r: 8 }], ["circle", { class: "flower-mid", cx: 23, cy: 16, r: 3 }], ["path", { class: "leaf2", d: "M23 36c6-8 11-8 13-6c-4 6-8 8-13 6z" }]]
  };

  // ---- small helpers ---------------------------------------------------

  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (let i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) kid.forEach((k) => append(el, k));
    else el.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
  }
  function s(tag, attrs) {
    const el = document.createElementNS(SVG, tag);
    for (const k in attrs || {}) el.setAttribute(k, attrs[k]);
    for (let i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  }
  function icon(d, size, stroke, width) {
    return s("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: stroke || "#1B1530", "stroke-width": width || 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, s("path", { d: d }));
  }
  // The mark (his pick C, 8 Nov 2026): a T made of two tiles, white over yellow, on violet.
  function bars() {
    return s("svg", { viewBox: "0 0 96 96", "aria-hidden": "true" },
      s("rect", { width: 96, height: 96, rx: 22, fill: "#5A3FE0" }),
      s("rect", { x: 16, y: 18, width: 64, height: 22, rx: 8, fill: "#FFFFFF" }),
      s("rect", { x: 37, y: 45, width: 22, height: 34, rx: 8, fill: "#FFD23F" }));
  }
  /* Shrinks a line of text just enough to fit its box, never below `min` px, so
   * a long number is never cut off, whatever a deck holds. */
  function fitText(el, min) {
    el.style.fontSize = "";
    if (el.scrollWidth <= el.clientWidth) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = Math.max(min, Math.floor((size * el.clientWidth / el.scrollWidth) * 10) / 10) + "px";
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function hoursLeft(ms) {
    const hrs = Math.floor(ms / 3600000);
    if (hrs >= 1) return plural(hrs, "hour", "hours");
    return plural(Math.max(1, Math.round(ms / 60000)), "minute", "minutes");
  }
  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hex(c) { const v = c.trim().replace("#", ""); return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]; }
  /* One small spring step: position, speed, target. Returns the new [position, speed].
   * The damping is solved rather than added, and long frames are cut into short steps:
   * added plainly, a stiff spring runs away on a slow phone and flings a tile off the
   * screen (seen at frames over 29 ms). */
  function spring(p, v, t, k, c, dt) {
    const steps = Math.max(1, Math.ceil(dt / 0.012)), h_ = dt / steps;
    for (let i = 0; i < steps; i++) { v = (v + k * (t - p) * h_) / (1 + c * h_); p += v * h_; }
    return [p, v];
  }
  // The name of the site a card's number comes from.
  function sourceName(url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      const named = { "en.wikipedia.org": "Wikipedia", "wikipedia.org": "Wikipedia", "wikidata.org": "Wikidata", "web.archive.org": "Internet Archive" };
      if (named[host]) return named[host];
      const p = host.split(".");
      return p.length > 2 && /^(co|com|org|ac|gov|net)$/.test(p[p.length - 2]) ? p.slice(-3).join(".") : p.slice(-2).join(".");
    } catch (e) { return ""; }
  }

  // Saved names keep their first prefix ("rankup:"), so nobody's progress is lost to the new name.
  function store(ns) {
    const key = (k) => "rankup:" + ns + ":" + k;
    const st = {
      changed: null, // called with the name of anything saved or deleted (saved progress follows it)
      get(k, d) { try { const v = localStorage.getItem(key(k)); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) { /* private mode: play on without saving */ } if (st.changed) st.changed(k); },
      del(k) { try { localStorage.removeItem(key(k)); } catch (e) { /* private mode */ } if (st.changed) st.changed(k); },
      // Every saved name starting with `prefix`, without this site's part.
      keys(prefix) {
        const head = key(prefix || ""), out = [];
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(head) === 0) out.push(k.slice(key("").length)); } } catch (e) { /* private mode */ }
        return out;
      }
    };
    return st;
  }

  // ---- the app -----------------------------------------------------------

  function App(el, opts) {
    this.el = el;
    this.o = Object.assign({ title: "Triviw", storage: "rankup", daily: true, dailyLength: 8, epoch: "2026-11-01", theme: "light", install: false, reportEmail: "" }, opts || {});
    this.st = store(this.o.storage);
    // Less motion: the player's own choice in Settings, else the site's, else the device's.
    const mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const chosen = this.st.get("motion", null);
    this.reduce = chosen ? chosen === "less" : this.o.reducedMotion !== undefined ? !!this.o.reducedMotion : !!(mq && mq.matches);
    el.classList.add("ru");
    el.dataset.theme = this.st.get("theme", this.o.theme === "dark" ? "dark" : "light");
    el.dataset.motion = this.reduce ? "reduce" : "full";
    el.dataset.state = "loading";
    if (this.o.page) el.dataset.scroll = "page";
    el.textContent = "";
    this.live = h("div", { class: "ru-sr", "aria-live": "polite" });
    this.screen = h("div", { style: "height:100%" });
    el.append(this.screen, this.live);
    el.addEventListener("keydown", (e) => { this.pointer = false; if (e.key === "Escape" && this.closeOverlay) { e.preventDefault(); this.closeOverlay(); } });
    el.addEventListener("pointerdown", () => { this.pointer = true; }, true);
    // A drag listens to the whole window, not only the tray: a release can land
    // anywhere, or never arrive at all (the browser lost the pointer, the window lost
    // focus). A tile must never stay held with no finger or button on it.
    if (root.addEventListener) {
      root.addEventListener("pointermove", (e) => { if (this.drag) this.drag.move(e); }, true);
      root.addEventListener("pointerup", (e) => { if (this.drag) this.drag.end(e, false); }, true);
      root.addEventListener("pointercancel", (e) => { if (this.drag) this.drag.end(e, true); }, true);
      root.addEventListener("blur", () => { if (this.drag) this.drag.end(null, true); });
      document.addEventListener("visibilitychange", () => { if (document.hidden && this.drag) this.drag.end(null, true); });
    }
    if (root.ResizeObserver) {
      let lastW = 0, lastH = 0;
      new ResizeObserver(() => {
        const w = el.clientWidth, hh = el.clientHeight;
        if (w === lastW && hh === lastH) return;
        lastW = w; lastH = hh;
        if (!this.track) return;
        if (this.phase !== "idle") this.relayout = true; // after the move finishes
        else this.layoutBoard(false);
      }).observe(el);
    }
    this.load();
  }

  App.prototype.say = function (text) {
    this.live.textContent = "";
    setTimeout(() => { this.live.textContent = text; }, 30);
  };

  App.prototype.load = async function () {
    try {
      let decks = this.o.decks;
      if (!decks && this.o.decksUrl) {
        // One retry per file; a deck that still fails is left out rather than
        // stopping every other deck from being played.
        // An index may hold the decks themselves (one request: the build's
        // dist/decks.json) or point at one file per deck. Files are fetched a
        // few at a time, each tried three times.
        const get = async (url) => {
          for (let i = 0; ; i++) {
            try { const r = await fetch(url); if (!r.ok) throw new Error(r.status + " " + url); return await r.json(); }
            catch (err) { if (i >= 2) throw err; await wait(300 * (i + 1) * (i + 1)); }
          }
        };
        const base = new URL(this.o.decksUrl, document.baseURI);
        const list = (await get(base)).decks || [];
        const got = new Array(list.length);
        let next = 0;
        const worker = async () => {
          while (next < list.length) {
            const i = next++, d = list[i];
            if (d.cards) { got[i] = d; continue; }
            try { got[i] = await get(new URL(d.file, base)); }
            catch (err) { console.warn("Triviw: couldn't load " + d.file, err); }
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        decks = got.filter(Boolean);
      }
      this.decks = (decks || []).filter((d) => {
        const p = E.checkDeck(d);
        if (p.length) console.warn("Triviw: skipping deck " + (d && d.id) + ": " + p.join("; "));
        return !p.length;
      });
      if (!this.decks.length) throw new Error("no playable decks");
      if (this.ready) this.ready(); // the parts added by more.js: saved progress, counts
      this.home();
      this.openChallenge();
      if (this.openLink) this.openLink(); // a link to today's puzzle, a debate, a friend's score
    } catch (err) {
      console.error("Triviw:", err);
      this.el.dataset.state = "error";
      this.screen.replaceChildren(h("div", { class: "ru-error" },
        h("p", { text: "The cards didn't load." }),
        h("button", { class: "ru-btn", type: "button", text: "Try again", onclick: () => this.load() })));
    }
  };

  // ---- sound and touch: browser-made, sound off until the player turns it on -------

  App.prototype.tone = function (freq, ms, gain, type, slide) {
    if (!this.st.get("sound", false)) return;
    try {
      this.audio = this.audio || new (root.AudioContext || root.webkitAudioContext)();
      if (this.audio.state === "suspended") this.audio.resume();
      const o = this.audio.createOscillator(), g = this.audio.createGain(), t = this.audio.currentTime;
      o.type = type || "triangle";
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + ms / 1000);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g); g.connect(this.audio.destination);
      o.start(t); o.stop(t + ms / 1000 + 0.02);
    } catch (e) { /* no sound here */ }
  };
  function buzz(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* not allowed yet */ } } }
  App.prototype.tick = function () { buzz(7); this.tone(1250, 30, 0.035, "square"); };

  // ---- home ----------------------------------------------------------------

  App.prototype.dailyDeck = function (day) {
    const eligible = this.decks.slice().sort((a, b) => (a.id < b.id ? -1 : 1));
    return eligible[Math.floor(E.rng(E.hash("rankup:" + day))() * eligible.length)];
  };

  App.prototype.daysInRow = function () {
    if (this.streak) return this.streak().n;
    const d = this.st.get("dailyDays", { n: 0, last: null });
    if (!d.last) return 0;
    const gap = Math.round((Date.parse(E.utcDay() + "T00:00:00Z") - Date.parse(d.last + "T00:00:00Z")) / 86400000);
    return gap <= 1 ? d.n : 0;
  };

  // Removes any panel, details card or rules left on top of the screen.
  App.prototype.clearLayers = function () {
    this.closeOverlay = null;
    this.el.querySelectorAll(":scope > .ru-overlay, :scope > .ru-hints").forEach((n) => n.remove());
  };

  // Leaves the board: stops its loop and anything left on top of it.
  App.prototype.leave = function () {
    this.clearLayers();
    this.stopLoop();
    this.track = null;
    this.g = null;
    delete this.el.dataset.focus;
  };

  /* A page that scrolls, with the tab bar along the bottom (Play, Learned, You)
   * or, for a page reached from one of those, a back button instead. A page
   * drawn again in place keeps its scroll. */
  App.prototype.page = function (state, tab, content) {
    const doc = this.el.dataset.scroll === "page";
    const old = this.screen.querySelector(".ru-page");
    const keep = old && old.dataset.page === state ? (doc ? root.scrollY : old.scrollTop) : 0;
    this.leave();
    this.el.dataset.state = state;
    this.el.dataset.paged = "";
    const page = h("div", { class: "ru-page ru-" + state + (tab ? " tabbed" : ""), "data-page": state }, h("div", { class: "ru-page-in" }, content));
    this.screen.replaceChildren.apply(this.screen, [page].concat(tab ? [this.tabBar(tab)] : []));
    if (doc) root.scrollTo(0, keep); else page.scrollTop = keep;
    return page;
  };

  App.prototype.tabBar = function (now) {
    const waiting = this.notesWaiting().length;
    // Keys stay on the tab that was pressed, though the page under it is new.
    const tab = (id, label, d, go, badge) => h("button", { class: "ru-tab", type: "button", "data-tab": id, "aria-current": id === now ? "page" : null,
        onclick: () => { go(); const b = this.el.querySelector('.ru-tab[data-tab="' + id + '"]'); if (b && !this.pointer) b.focus({ preventScroll: true }); },
        "aria-label": badge ? label + ", " + plural(badge, "tile", "tiles") + " to practise" : null },
      icon(d, 22, "currentColor", 2.2), h("span", { text: label }),
      badge ? h("span", { class: "ru-note-count", "aria-hidden": "true", text: badge > 99 ? "99+" : String(badge) }) : null);
    return h("nav", { class: "ru-tabs", "aria-label": "Sections" },
      tab("play", "Play", PATH.home, () => this.home()),
      tab("cats", "Categories", PATH.grid, () => this.catalog()),
      this.friends ? tab("friends", "Friends", PATH.friends, () => this.friends()) : null,
      tab("learned", "Learned", PATH.book, () => this.notebook(), waiting),
      tab("you", "You", PATH.user, () => this.you()));
  };

  // A round button for the top corner of a page.
  function roundButton(act, label, d, fn) {
    return h("button", { class: "ru-round", type: "button", "data-act": act, "aria-label": label, title: label, onclick: fn }, icon(d, 20, "currentColor", 2.3));
  }
  function pageHead(title, back) {
    return h("header", { class: "ru-top ru-subtop" }, back ? roundButton("back", "Back", PATH.back, back) : null, h("h1", { class: "ru-page-title", text: title }));
  }
  function label(text) { return h("h2", { class: "ru-label", text: text }); }


  /* Home (his pick C, 7 Nov 2026): today's puzzle named at the top, then four big
   * buttons in the lower half of the screen, where a thumb rests: Today's puzzle,
   * World Tour, Quick play, Categories. Drawings and names, no descriptions. */
  App.prototype.home = function () {
    const s = this.statsNow();
    // One pill by the gear: days in a row, else medals. The rest is on You.
    const pill = this.streakPill ? null : s.medals ? [s.medals, s.medals === 1 ? "medal" : "medals"] : null;
    this.page("home", "play", [
      h("header", { class: "ru-top" },
        h("h1", { class: "ru-brand" }, h("span", { class: "ru-brand-mark" }, bars()), this.o.title),
        h("div", { class: "ru-top-end" },
          this.streakPill ? this.streakPill() : pill ? h("span", { class: "ru-chip ru-toppill" }, h("b", { text: String(pill[0]) }), " " + pill[1]) : null,
          roundButton("settings", "Settings", PATH.gear, () => this.settings("home")))),
      this.o.daily ? this.todayHead() : null,
      this.carryCard(),
      h("div", { class: "ru-big4" }, this.o.daily ? this.todaySquare() : null, this.tourCard(), this.quickCard(), this.catsSquare())
    ]);
    if (this.afterHome) this.afterHome();
  };

  // Which of the seven region colours a category wears, on its card and its board.
  App.prototype.regionOf = function (deck) {
    const gs = this.groups(), g = gs.find((x) => x.decks.indexOf(deck) >= 0) || gs.find((x) => x.name === deck.group);
    return String(g ? g.i % 7 + 1 : 2);
  };

  // Categories: a tab of their own, with search and region buttons that stay on top.
  App.prototype.catalog = function () {
    this.page("catalog", "cats", [
      pageHead("Categories"),
      this.picker(),
      this.categories()
    ]);
  };

  // Back to the page a game was opened from: the categories, or home.
  App.prototype.goBack = function () {
    if (this.from === "catalog") this.catalog(); else this.home();
  };

  App.prototype.level = function () {
    const l = this.st.get("level", "normal");
    return E.LEVELS[l] ? l : "normal";
  };

  // Best streaks are kept per level; Medium keeps the one saved before levels existed.
  App.prototype.bestFor = function (level) {
    return this.st.get("best:" + level, level === "normal" ? this.st.get("best", 0) : 0);
  };
  // And per category at each level: these are what the medals show.
  App.prototype.deckBest = function (level, id) {
    return this.st.get("best:" + level + ":" + id, 0);
  };

  /* Difficulty, as three plain buttons above the categories it changes, with a
   * line on what the chosen one deals. Quick play and World Tour use it too. */
  App.prototype.picker = function () {
    const now = this.level(), keys = Object.keys(E.LEVELS);
    const pick = (l) => { this.st.set("level", l); this.catalog(); const b = this.el.querySelector('.ru-level[data-level="' + l + '"]'); if (b) b.focus({ preventScroll: true }); };
    return h("div", { class: "ru-picker" },
      h("div", { class: "ru-levels", role: "radiogroup", "aria-label": "Difficulty" }, keys.map((l, i) => h("button", {
        class: "ru-level", type: "button", role: "radio", "aria-checked": String(l === now), "data-level": l, text: LEVEL_NAMES[l], onclick: () => pick(l),
        onkeydown: (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(keys[(i + 1) % keys.length]); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(keys[(i + keys.length - 1) % keys.length]); }
        } }))),
      h("p", { class: "ru-level-note", text: LEVEL_TEXT[now] }));
  };

  App.prototype.quickPlay = function () {
    const list = this.decks;
    this.start(list[Math.floor(Math.random() * list.length)], false);
  };

  App.prototype.groups = function () {
    const order = (this.o.groupOrder || GROUP_ORDER).slice();
    this.decks.forEach((d) => { const g = d.group || "More"; if (order.indexOf(g) < 0) order.push(g); });
    return order.map((g, i) => ({ name: g, i: i, decks: this.decks.filter((d) => (d.group || "More") === g) })).filter((g) => g.decks.length);
  };

  /* Every category as a card in its region's colour: its name and a big drawing
   * (his ruling, 7 Nov 2026: no examples, no number) and, once played, your best
   * streak at this level on a medal. Region by region, each
   * under its name. Search and the region buttons only hide cards, so the page
   * never jumps; they stay on top while the cards scroll under them. */
  App.prototype.categories = function () {
    const level = this.level(), groups = this.groups();
    const f = this.find || (this.find = { q: "", group: "All" });
    if (f.group !== "All" && !groups.some((g) => g.name === f.group)) f.group = "All";
    const cards = [], sections = [];
    const grid = h("div", { class: "ru-regions" }, groups.map((g) => {
      const row = h("div", { class: "ru-grid" }, g.decks.map((dk) => { const b = this.catButton(dk, level, g); cards.push(b); return b; }));
      const sec = h("section", { class: "ru-region", "data-group": g.name, "aria-label": g.name }, h("h2", { class: "ru-region-name", text: g.name }), row);
      sections.push(sec);
      return sec;
    }));
    const empty = h("p", { class: "ru-empty", role: "status" });
    const regions = h("div", { class: "ru-filters", role: "group", "aria-label": "Regions" },
      ["All"].concat(groups.map((g) => g.name)).map((name) => h("button", { type: "button", "data-group": name, "aria-pressed": String(f.group === name), text: name,
        onclick: () => { f.group = name; apply(); } })));
    const apply = () => {
      const q = f.q.trim().toLowerCase();
      let shown = 0;
      cards.forEach((b) => {
        const ok = (f.group === "All" || b.dataset.group === f.group) && (!q || b.dataset.find.indexOf(q) >= 0);
        b.hidden = !ok;
        if (ok) shown++;
      });
      sections.forEach((sec) => { sec.hidden = !sec.querySelector(".ru-cat:not([hidden])"); });
      empty.textContent = shown ? "" : "No category matches “" + f.q.trim() + "”.";
      regions.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.group === f.group)));
    };
    const search = h("input", { type: "search", class: "ru-search-in", enterkeyhint: "search", autocomplete: "off", placeholder: "Search " + plural(this.decks.length, "category", "categories"), "aria-label": "Search categories",
      oninput: (e) => { f.q = e.target.value; apply(); } });
    search.value = f.q;
    apply();
    return h("div", { class: "ru-cats" },
      h("div", { class: "ru-findbar" }, h("label", { class: "ru-search" }, icon(PATH.search, 18, "currentColor", 2.4), search), regions),
      grid, empty);
  };

  App.prototype.catButton = function (dk, level, group) {
    const best = this.deckBest(level, dk.id), medal = MEDALS.find(([n]) => best >= n);
    return h("button", { class: "ru-cat", type: "button", "data-deck": dk.id, "data-group": group.name, "data-find": (dk.name + " " + (dk.property || "")).toLowerCase(),
      "aria-label": dk.name + (best ? ", best " + best + " in a row" + (medal ? ", " + medal[2].toLowerCase() + " medal" : "") : ""),
      "data-r": String(group.i % 7 + 1), onclick: () => (this.howToPlay ? this.howToPlay(dk) : this.start(dk, false)) },
      h("span", { class: "ru-cat-art", "aria-hidden": "true" }, icon(ICONS[dk.id] || ICONS.other, 58, "currentColor", 2)),
      h("span", { class: "ru-cat-name", text: dk.name }),
      best ? h("span", { class: "ru-medal", "data-m": medal ? medal[1] : "none", text: String(best) }) : null);
  };

  // Today's puzzle, named at the top of the home; once played, the result and Share.
  App.prototype.todayHead = function () {
    const day = E.utcDay(), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
    const result = this.st.get("daily:" + day, null);
    const shown = result && this.decks.find((d) => d.id === result.deck);
    const past = no > 1 ? h("button", { class: "ru-link", type: "button", "data-act": "archive", text: "Past puzzles", onclick: () => this.archive() }) : null;
    if (result) {
      return h("section", { class: "ru-daily ru-daily-done", "aria-label": "Today's puzzle" },
        h("span", { class: "k", text: "Today · " + (shown || deck).name }),
        h("div", { class: "ru-score" }, h("h2", { text: result.score + " of " + result.length }), marks(result.marks)),
        h("div", { class: "ru-mode-row" },
          h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Share", "data-act": "daily-share", onclick: (e) => this.share(this.dailyShare(no, shown || deck, result), e.currentTarget) }),
          h("span", { class: "ru-tnote", text: "Next in " + hoursLeft(E.msToNextDay()) })));
    }
    return h("section", { class: "ru-daily", "aria-label": "Today's puzzle" },
      h("span", { class: "k", text: "Today · No. " + no }),
      h("h2", { text: deck.name }),
      past ? h("div", { class: "ru-mode-row" }, past) : null);
  };

  // The day's number on a little calendar page.
  function calendar(day) {
    return h("span", { class: "ru-cal", "aria-hidden": "true" }, h("i"), h("b", { text: String(+day.slice(8, 10)) }));
  }

  App.prototype.todaySquare = function () {
    const day = E.utcDay(), deck = this.dailyDeck(day);
    const result = this.st.get("daily:" + day, null);
    if (result) {
      return h("button", { class: "ru-mode ru-sq ru-sq-today", type: "button", "data-act": "archive", onclick: () => this.archive() },
        h("span", { class: "art" }, icon(TICK, 46, "currentColor", 3)), h("span", { class: "t", text: "Past puzzles" }));
    }
    const moves = this.st.get("dailyMoves:" + day + ":" + deck.id, []);
    const going = Array.isArray(moves) && moves.length > 0;
    return h("button", { class: "ru-mode ru-sq ru-sq-today", type: "button", "data-play": "daily", "aria-label": (going ? "Continue" : "Play") + " today's puzzle: " + deck.name, onclick: () => this.start(deck, true) },
      h("span", { class: "art" }, calendar(day)), h("span", { class: "t", text: "Today" }), going ? h("span", { class: "s", text: "Continue" }) : null);
  };

  App.prototype.catsSquare = function () {
    return h("button", { class: "ru-mode ru-sq ru-sq-cats", type: "button", "data-act": "categories", onclick: () => this.catalog() },
      h("span", { class: "art", "aria-hidden": "true" }, icon(PATH.grid, 46, "currentColor", 2.4)),
      h("span", { class: "t", text: "Categories" }), h("span", { class: "s", text: String(this.decks.length) }));
  };

  App.prototype.quickCard = function () {
    return h("button", { class: "ru-mode ru-sq ru-quick", type: "button", "data-act": "quick", "aria-label": "Quick play: a random category at " + LEVEL_NAMES[this.level()], onclick: () => (this.howToPlay ? this.howToPlay(null) : this.quickPlay()) },
      h("span", { class: "art", "aria-hidden": "true" }, icon(PATH.dice, 46, "currentColor", 2.4)),
      h("span", { class: "t", text: "Quick play" }), h("span", { class: "s", text: LEVEL_NAMES[this.level()] }));
  };

  const GROUP_ORDER = ["Money", "Big and small", "Nature and science", "History and dates", "Pop culture", "World", "Food and time"];
  const MEDALS = [[15, "gold", "Gold"], [10, "silver", "Silver"], [5, "bronze", "Bronze"]];

  function marks(list) {
    return h("div", { class: "ru-marks", role: "img", "aria-label": list.filter(Boolean).length + " right, " + list.filter((x) => !x).length + " wrong" },
      list.map((ok) => h("span", { class: "ru-mark", "data-ok": String(ok) }, icon(ok ? TICK : CROSS, 14, "currentColor", 3.4))));
  }

  // ---- your numbers ---------------------------------------------------------

  // Counted as tiles are placed, so a game left midway still counts.
  App.prototype.count = function (res) {
    const s = this.st.get("stats", {}), g = this.g;
    s.tiles = (s.tiles || 0) + 1;
    if (res.correct) s.right = (s.right || 0) + 1;
    // A game counts once, at its first tile; a World Tour is one game, not eight.
    if (g.placements.length === 1 && !(this.mode === "tour" && this.tour.at > 0) && !(this.mode === "rush" && this.rushRun && this.rushRun.round > 1)) s.games = (s.games || 0) + 1;
    if (!s.since) s.since = E.utcDay();
    this.st.set("stats", s);
  };

  App.prototype.statsNow = function () {
    const s = this.st.get("stats", {}), dd = this.st.get("dailyDays", { n: 0, last: null });
    const lowest = MEDALS[MEDALS.length - 1][0];
    let medals = 0;
    Object.keys(E.LEVELS).forEach((l) => this.decks.forEach((d) => { if (this.deckBest(l, d.id) >= lowest) medals++; }));
    const dailies = this.st.keys("daily:").map((k) => this.st.get(k, null)).filter((r) => r && r.length);
    return {
      games: s.games || 0, tiles: s.tiles || 0, right: s.right || 0, since: s.since || null,
      days: this.daysInRow(), longest: this.streak ? this.streak().best : Math.max(dd.best || 0, dd.n || 0), medals: medals,
      learned: Object.keys(this.st.get("got", {})).length, dailies: dailies.length,
      perfect: dailies.filter((r) => r.score === r.length).length
    };
  };

  // You: what you have done, in numbers. Counting started with this page.
  App.prototype.you = function () {
    const s = this.statsNow(), levels = Object.keys(E.LEVELS);
    const box = (n, words, sub) => h("div", { class: "ru-statbox" }, h("b", { text: String(n) }), h("span", { text: words }), sub ? h("small", { text: sub }) : null);
    const medalCount = (l, kind) => this.decks.filter((d) => { const m = MEDALS.find(([n]) => this.deckBest(l, d.id) >= n); return m && m[1] === kind; }).length;
    const table = (head, rows) => h("table", { class: "ru-table" },
      h("thead", null, h("tr", null, head.map((x, i) => h(i ? "th" : "td", { scope: i ? "col" : null }, x)))),
      h("tbody", null, rows.map((r) => h("tr", null, r.map((x, i) => h(i ? "td" : "th", { scope: i ? null : "row" }, x))))));
    const medal = (kind, words) => h("span", { class: "ru-medal-key" }, h("span", { class: "ru-dot", "data-m": kind, "aria-hidden": "true" }), words);
    const waiting = this.notesWaiting().length;
    this.page("you", "you", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: "You" }), roundButton("settings", "Settings", PATH.gear, () => this.settings("you"))),
      h("div", { class: "ru-stats" },
        box(s.games, s.games === 1 ? "game played" : "games played"),
        box(s.tiles, s.tiles === 1 ? "tile placed" : "tiles placed"),
        box(s.tiles ? Math.round((100 * s.right) / s.tiles) + "%" : "–", "placed right"),
        box(s.days, s.days === 1 ? "day streak" : "day streak", s.longest > s.days ? "Longest: " + s.longest : null)),
      this.streakCard ? this.streakCard() : null,
      this.accountCard ? this.accountCard() : null,
      s.since ? h("p", { class: "ru-small", text: "Games and tiles counted since " + new Date(s.since + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) + "." }) : null,
      label("Best scores"),
      h("div", { class: "ru-card" }, table(["", "Best in a row", "World Tour"], levels.map((l) => [LEVEL_NAMES[l], String(this.bestFor(l)), String(this.tourBest(l))]))),
      label("Medals"),
      h("div", { class: "ru-card" },
        table(["", medal("gold", "Gold"), medal("silver", "Silver"), medal("bronze", "Bronze")], levels.map((l) => [LEVEL_NAMES[l], String(medalCount(l, "gold")), String(medalCount(l, "silver")), String(medalCount(l, "bronze"))])),
        h("p", { class: "ru-small", text: "Each category has its own medals: bronze for " + MEDALS[2][0] + " in a row, silver for " + MEDALS[1][0] + ", gold for " + MEDALS[0][0] + "." })),
      label("Daily puzzles"),
      h("div", { class: "ru-card ru-rowcard" },
        h("p", null, h("b", { text: plural(s.dailies, "puzzle", "puzzles") }), " played, ", h("b", { text: String(s.perfect) }), " perfect."),
        h("button", { class: "ru-btn", type: "button", "data-act": "archive", text: "Past puzzles", onclick: () => this.archive("you") })),
      label("Learning"),
      h("div", { class: "ru-card ru-rowcard" },
        h("p", null, h("b", { text: plural(s.learned, "tile", "tiles") }), " placed right at least once, ", h("b", { text: String(waiting) }), " to practise."),
        h("button", { class: "ru-btn", type: "button", "data-act": "to-notebook", text: "Notebook", onclick: () => this.notebook() }))
    ]);
  };

  // ---- settings -----------------------------------------------------------------

  // Where an install button comes from: the browser offers it once, early.
  let installEvent = null;
  if (root.addEventListener) root.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; });

  App.prototype.setMotion = function (less) {
    this.reduce = less;
    this.el.dataset.motion = less ? "reduce" : "full";
    this.st.set("motion", less ? "less" : "full");
  };

  App.prototype.settings = function (from) {
    const back = from === "you" ? () => this.you() : () => this.home();
    const redraw = (act) => { this.settings(from); const b = this.el.querySelector('[data-act="' + act + '"]'); if (b) b.focus({ preventScroll: true }); };
    const sw = (act, words, sub, on, flip) => h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": act, onclick: flip },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), h("span", { class: "knob", "aria-hidden": "true" }));
    const row = (act, words, sub, fn) => h("button", { class: "ru-row", type: "button", "data-act": act, onclick: fn },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), icon(PATH.next, 18, "currentColor", 2.4));
    const sound = !!this.st.get("sound", false), dark = this.el.dataset.theme === "dark", less = !!this.reduce;
    this.page("settings", null, [
      pageHead("Settings", back),
      label("Game"),
      h("div", { class: "ru-card ru-rows" },
        sw("sound", "Sound", "Clicks and chimes as you play", sound, () => { this.st.set("sound", !sound); if (!sound) this.tone(660, 90, 0.05); redraw("sound"); }),
        sw("theme", "Dark theme", null, dark, () => { const t = dark ? "light" : "dark"; this.el.dataset.theme = t; this.st.set("theme", t); this.ramp = null; redraw("theme"); }),
        sw("motion", "Less motion", "Tiles jump into place instead of gliding", less, () => { this.setMotion(!less); redraw("motion"); })),
      label("Help"),
      h("div", { class: "ru-card ru-rows" },
        row("rules", "How to play", null, () => this.showHints(true)),
        row("about", "About and sources", "Where the numbers come from", () => this.about())),
      this.o.install ? this.installCard(from) : null,
      this.accountRows ? this.accountRows(from) : null,
      label("Your progress"),
      h("div", { class: "ru-card ru-rows" },
        row("reset", "Reset progress", "Deletes your scores, medals, stats and notebook on this device", () => this.confirmReset())),
      h("p", { class: "ru-small ru-version", text: this.o.title + " " + VERSION })
    ]);
  };

  // Installing puts the game on the home screen and lets it open with no connection.
  App.prototype.installCard = function (from) {
    const standalone = (root.matchMedia && root.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (standalone || !root.isSecureContext || !("serviceWorker" in navigator)) return null;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const info = (words, sub) => h("div", { class: "ru-row" }, h("span", { class: "tx" }, h("b", { text: words }), h("small", { text: sub })));
    let body;
    if (installEvent) {
      body = h("button", { class: "ru-row", type: "button", "data-act": "install",
        onclick: async () => { const ev = installEvent; installEvent = null; try { ev.prompt(); await ev.userChoice; } catch (e) { /* closed */ } this.settings(from); } },
        h("span", { class: "tx" }, h("b", { text: "Install " + this.o.title }), h("small", { text: "Opens from your home screen, and plays with no connection" })),
        icon(PATH.next, 18, "currentColor", 2.4));
    } else if (ios) body = info("Add to your home screen", "In Safari, tap the Share button, then Add to Home Screen. It then plays with no connection.");
    else body = info("Add to your home screen", "In your browser's menu, choose Install or Add to Home screen. It then plays with no connection.");
    return [label("App"), h("div", { class: "ru-card ru-rows" }, body)];
  };

  App.prototype.about = function () {
    const tiles = this.decks.reduce((n, d) => n + d.cards.length, 0);
    const ok = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Close", "data-act": "close" });
    const card = h("section", { class: "ru-stopcard ru-about", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-about-title" },
      h("h3", { id: "ru-about-title", text: "About " + this.o.title }),
      h("p", { text: "A game about putting things in order: prices, speeds, heights, dates and more. " + plural(this.decks.length, "category", "categories") + ", " + tiles.toLocaleString("en-US") + " tiles." }),
      h("p", { text: "Every number comes from a public source, mostly Wikipedia. Tap any tile on the path to see its source. Numbers that change, like a fortune or a population, are the figure on that page when the tile was written." }),
      this.o.reportEmail ? h("p", { text: "Spotted a mistake? Open the tile and choose Report a mistake." }) : null,
      h("p", { text: this.privacyText ? this.privacyText() : "Your scores stay on this device. Nothing is sent anywhere." }),
      ok);
    const close = this.overlay(card, null, false);
    ok.addEventListener("click", () => close());
  };

  // What a reset keeps: the player's settings.
  const KEEP = ["theme", "sound", "motion", "level"];
  App.prototype.confirmReset = function () {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "reset-yes", text: "Delete my progress" });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "reset-no", text: "Cancel" });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-reset-title", "aria-describedby": "ru-reset-text" },
      h("h3", { id: "ru-reset-title", text: "Delete all your progress?" }),
      h("p", { id: "ru-reset-text", text: "Your scores, medals, stats, daily results, notebook and any game left midway, on this device. This can't be undone. Your settings stay." }),
      h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", () => {
      this.st.keys("").forEach((k) => { if (KEEP.indexOf(k) < 0) this.st.del(k); });
      close();
      this.home();
      this.say("Your progress was deleted.");
    });
    no.focus({ preventScroll: true });
  };

  // ---- past daily puzzles: every day's puzzle comes from its date ------------------

  App.prototype.archive = function (from) {
    const today = E.utcDay(), first = Date.parse(this.o.epoch + "T00:00:00Z");
    const rows = [];
    for (let t = Date.parse(today + "T00:00:00Z"); t >= first; t -= 86400000) {
      const day = new Date(t).toISOString().slice(0, 10), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
      const r = this.st.get("daily:" + day, null), moves = this.st.get("dailyMoves:" + day + ":" + deck.id, []);
      const going = !r && Array.isArray(moves) && moves.length > 0;
      const when = day === today ? "Today" : new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
      const name = ((r && this.decks.find((d) => d.id === r.deck)) || deck).name;
      const inner = [h("span", { class: "no", text: "No. " + no }), h("span", { class: "tx" }, h("b", { text: name }), h("small", { text: when }))];
      rows.push(r
        ? h("div", { class: "ru-arow done", "data-day": day }, inner, h("span", { class: "res" }, h("b", { text: r.score + " of " + r.length }), marks(r.marks)))
        : h("button", { class: "ru-arow", type: "button", "data-day": day, onclick: () => this.start(deck, true, { day: day }) }, inner, h("span", { class: "go", text: going ? "Continue" : "Play" })));
    }
    this.page("archive", null, [
      pageHead("Past puzzles", from === "you" ? () => this.you() : () => this.home()),
      h("p", { class: "ru-sub", text: "Every day has its own puzzle, the same for everyone. Play any you missed." }),
      h("div", { class: "ru-card ru-rows" }, rows)
    ]);
  };

  // ---- carry on: a game left midway picks up where it was ----------------------------

  /* One unfinished game is kept: a normal game or your own World Tour. It is the
   * tiles dealt, in order, and where each was put, so playing it back gives the
   * same game. It is saved from the first tile, and goes when the game ends. */
  App.prototype.saveCarry = function () {
    const g = this.g, tour = this.mode === "tour" ? this.tour : null;
    if (!g || g.over || !(this.mode === "classic" || (tour && !tour.given))) return;
    if (!tour && !this.moves.length) return;
    const c = { v: 1, mode: this.mode, deck: this.deck.id, level: this.lvl, order: g.dealt.slice(), moves: this.moves.slice(), lives: g.lives, score: g.score, best: this.bestAtStart };
    if (tour) {
      Object.assign(c, {
        stops: tour.stops.map((d) => d.id), at: tour.at, right: tour.right, startLives: this.stopLives, startedBest: tour.startedBest, marks: tour.marks.slice(),
        misses: tour.misses.map((m) => ({ d: m.deck.id, c: m.card.id, lo: m.lower ? m.lower.id : null, up: m.upper ? m.upper.id : null, p: m.places, low: m.low })),
        played: tour.played.map((p) => ({ d: p.deck.id, o: p.order }))
      });
    }
    this.st.set("carry", c);
  };

  App.prototype.readCarry = function () {
    const c = this.st.get("carry", null);
    if (!c || c.v !== 1 || !E.LEVELS[c.level] || !Array.isArray(c.order) || !Array.isArray(c.moves)) return null;
    const find = (id) => this.decks.find((d) => d.id === id);
    if (c.mode === "classic") { const deck = find(c.deck); return deck ? Object.assign({}, c, { deckObj: deck }) : null; }
    if (c.mode === "tour" && Array.isArray(c.stops) && c.stops.length && c.at < c.stops.length) {
      const stops = c.stops.map(find);
      return stops.every(Boolean) ? Object.assign({}, c, { stopDecks: stops }) : null;
    }
    return null;
  };

  App.prototype.carryCard = function () {
    const c = this.readCarry();
    if (!c) return null;
    const tour = c.mode === "tour";
    const words = tour ? "World Tour, stop " + (c.at + 1) + " of " + c.stops.length : c.deckObj.name;
    const sofar = tour ? plural(c.right + c.score, "tile", "tiles") + " right" : plural(c.moves.length, "tile", "tiles") + " placed";
    return h("section", { class: "ru-carry", "aria-label": "Your unfinished game" },
      h("div", { class: "tx" }, h("span", { class: "k", text: "Your game" }), h("b", { text: words }),
        h("small", { text: sofar + " · " + plural(c.lives, "heart", "hearts") + " left" })),
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "carry", text: "Continue", onclick: () => this.resume() }));
  };

  App.prototype.resume = function () {
    const c = this.readCarry();
    if (!c) { this.st.del("carry"); this.home(); return; }
    if (c.mode === "classic") { this.start(c.deckObj, false, { level: c.level, order: c.order, replay: c.moves, best: c.best }); return; }
    const find = (id) => this.decks.find((d) => d.id === id);
    const card = (d, id) => (id && d ? d.cards.find((x) => x.id === id) : null) || null;
    this.tour = {
      level: c.level, stops: c.stopDecks, at: c.at, right: c.right || 0, lives: c.startLives || E.LIVES, given: null, startedBest: c.startedBest || 0,
      marks: Array.isArray(c.marks) ? c.marks : [],
      misses: (c.misses || []).map((m) => { const d = find(m.d), k = card(d, m.c); return k ? { deck: d, card: k, lower: card(d, m.lo), upper: card(d, m.up), places: m.p, low: m.low } : null; }).filter(Boolean),
      played: (c.played || []).map((p) => ({ deck: find(p.d), order: p.o })).filter((p) => p.deck)
    };
    if (c.moves.length) this.start(c.stopDecks[c.at], false, { mode: "tour", level: c.level, length: TOUR_TILES, lives: this.tour.lives, order: c.order, replay: c.moves });
    else this.nextStop(false, c.order);
  };

  // One, two or three rising bars: how hard a level is, at a glance.
  function levelBars(level) {
    const n = Object.keys(E.LEVELS).indexOf(level) + 1;
    return h("span", { class: "ru-bars", "aria-hidden": "true" }, [1, 2, 3].map((i) => h("span", { "data-on": String(i <= n) })));
  }

  // ---- the game screen -------------------------------------------------------

  /* A game. `daily` is today's puzzle; `opts.mode` is "classic" (the default),
   * "tour" (a stop on a World Tour), "challenge" (a friend's tiles) or "practice"
   * (tiles from the notebook). Only classic games give medals. */
  App.prototype.start = function (deck, daily, opts) {
    const o = opts || {};
    this.clearLayers();
    this.stopLoop();
    // A past day's puzzle is played exactly as it was on the day.
    const today = E.utcDay(), day = daily && o.day ? o.day : today;
    this.deck = deck;
    this.mode = daily ? "daily" : o.mode || "classic";
    this.daily = daily ? { day: day, no: E.dayNumber(day, this.o.epoch), past: day !== today } : null;
    this.lvl = daily ? "normal" : this.mode === "practice" ? "hard" : o.level || this.level();
    if (this.mode === "classic") {
      this.st.set("last", { deck: deck.id, level: this.lvl });
      this.st.set("recent", [deck.id].concat(this.st.get("recent", []).filter((id) => id !== deck.id)).slice(0, 8));
    }
    // Exit goes back to the page the game was opened from.
    if (this.el.dataset.paged !== undefined) this.from = this.el.dataset.state;
    const fresh = this.mode === "classic" || this.mode === "tour";
    const resumed = !!(o.replay || o.resumed);
    if (fresh && !resumed) this.bumpPlays(deck.id);
    if (this.note && !resumed && !o.quiet) this.note("play", this.mode, deck.id);
    this.moves = [];
    this.stopLives = o.lives || 0;
    this.g = E.createGame(deck, daily
      ? { rand: E.rng(E.hash("rankup:" + day + ":" + deck.id)), length: this.o.dailyLength, level: "normal" }
      : {
        rand: o.rand || Math.random, level: this.lvl, length: o.length, lives: o.lives, order: o.order,
        avoid: o.avoid || (fresh ? this.st.get("seen:" + deck.id + ":" + this.lvl, []) : []),
        due: fresh ? this.dueFor(deck.id) : []
      });
    this.misses = [];
    this.bestAtStart = this.mode !== "classic" ? 0 : o.best !== undefined ? o.best : this.deckBest(this.lvl, deck.id);
    this.challenge = o.challenge || null;
    this.earned = 0;
    // A daily left midway picks up where it was: same seed, same moves, so it
    // can't be restarted knowing the answers.
    if (daily) {
      const moves = this.st.get("dailyMoves:" + day + ":" + deck.id, []);
      if (Array.isArray(moves)) moves.forEach((j) => { if (!this.g.over && Number.isInteger(j) && j >= 0 && j <= this.g.line.length) this.applyMove(j, true); });
    }
    // A game carried on: the same tiles, put in the same places.
    if (o.replay) o.replay.forEach((j) => { if (!this.g.over && Number.isInteger(j) && j >= 0 && j <= this.g.line.length) this.applyMove(j, true); });
    this.rememberSeen();
    this.phase = "idle";
    this.focus = null;
    delete this.el.dataset.focus;
    this.items = new Map();
    this.gaps = [];
    this.badge = null;
    this.holdEl = null;
    this.hold = null;
    this.relayout = false;
    this.wind = 1;
    this.windT = 1;
    this.trackH = 0;
    this.drawnFor = "";
    this.buildGame();
    this.layoutBoard(false);
    this.board.scrollTop = this.board.scrollHeight;
    this.renderHand(!this.reduce);
    this.el.dataset.state = "ready";
    if (this.g.over) { if (this.mode === "tour") this.finishStop(); else this.end(); }
  };

  /* Remembers which tiles of this category and level came up lately (the most
   * recent 60% of what the level deals), so the next game deals others first. The daily puzzle is the same
   * for everyone, so it neither reads nor adds to this. */
  App.prototype.rememberSeen = function () {
    if (this.daily || !this.g || this.mode === "challenge" || this.mode === "practice") return;
    const key = "seen:" + this.deck.id + ":" + this.lvl, used = this.g.used;
    const old = this.st.get(key, []).filter((id) => !used.has(id));
    const keep = Math.ceil(this.g.sorted.length * 0.6);
    this.st.set(key, old.concat(Array.from(used)).slice(-keep));
  };

  // A move, in the rules and in what is saved. Bests save as they happen, so
  // leaving a game mid-streak keeps what you earned.
  App.prototype.applyMove = function (j, quiet) {
    const g = this.g, lower = g.line[j - 1], upper = g.line[j];
    const res = E.place(g, j);
    this.moves.push(j);
    if (!res.correct) {
      this.misses.push({ card: res.card, deck: this.deck, lower: lower && lower.card, upper: upper && upper.card, places: Math.abs(res.finalIndex - j), low: res.finalIndex > j });
    }
    if (quiet) return res;
    this.noteMove(res);
    this.count(res);
    if (this.mode === "daily") {
      const key = "dailyMoves:" + this.daily.day + ":" + this.deck.id, moves = this.st.get(key, []);
      this.st.set(key, (Array.isArray(moves) ? moves : []).concat([j]));
    } else if (this.mode === "classic") {
      const deck = this.deck.id, lvl = this.lvl;
      if (g.bestStreak > this.deckBest(lvl, deck)) this.st.set("best:" + lvl + ":" + deck, g.bestStreak);
      if (g.bestStreak > this.bestFor(lvl)) this.st.set("best:" + lvl, g.bestStreak);
    } else if (this.mode === "tour" && !this.tour.given) {
      const right = this.tour.right + g.score;
      if (right > this.tourBest(this.tour.level)) this.st.set("tour:best:" + this.tour.level, right);
    }
    this.saveCarry();
    return res;
  };

  // ---- the notebook: what you missed, and what you now know ---------------------

  // How many games of a category you have started; a missed tile waits for two more.
  App.prototype.bumpPlays = function (id) { this.st.set("plays:" + id, this.st.get("plays:" + id, 0) + 1); };
  App.prototype.dueFor = function (id) {
    const notes = this.st.get("notes", {}), plays = this.st.get("plays:" + id, 0);
    return Object.keys(notes).filter((k) => notes[k].d === id && !notes[k].ok && plays >= notes[k].at + 2);
  };
  App.prototype.noteMove = function (res) {
    const id = res.card.id, notes = this.st.get("notes", {}), old = notes[id];
    if (res.correct) {
      const got = this.st.get("got", {});
      if (!got[id]) { got[id] = 1; this.st.set("got", got); }
      if (old && !old.ok) { old.ok = true; this.st.set("notes", notes); }
      return;
    }
    const miss = this.misses[this.misses.length - 1], by = miss.low ? miss.upper : miss.lower;
    notes[id] = { d: this.deck.id, m: (old ? old.m : 0) + 1, at: this.st.get("plays:" + this.deck.id, 0), ok: false,
      w: by ? "You put it " + (miss.low ? "below " : "above ") + by.label + "." : "" };
    this.st.set("notes", notes);
  };
  App.prototype.notesWaiting = function () {
    const notes = this.st.get("notes", {});
    return Object.keys(notes).filter((k) => !notes[k].ok && this.decks.some((d) => d.id === notes[k].d));
  };

  /* Things you learned: the tiles you missed, by category, each with its number
   * and its fact; and the ones you have since got right. */
  App.prototype.notebook = function (tab) {
    const which = tab || "practise";
    const notes = this.st.get("notes", {}), got = Object.keys(this.st.get("got", {})).length;
    const ids = Object.keys(notes), waiting = ids.filter((k) => !notes[k].ok), done = ids.filter((k) => notes[k].ok);
    const row = (deck, card, note) => h("button", { class: "ru-nrow" + (note.ok ? " ok" : ""), type: "button", "data-note": card.id,
        onclick: () => this.showDetail({ card: card }, deck) },
      h("span", { class: "t" }, card.label + ": ", h("b", { text: E.format(card.value, deck.format) })),
      card.fact || card.detail ? h("span", { class: "p", text: card.fact || card.detail + "." }) : null,
      h("span", { class: "w", text: note.ok ? "You got it right later." : (note.w ? note.w + " " : "") + (note.m > 1 ? "Missed " + note.m + " times." : "") }));
    const list = which === "practise" ? waiting : done;
    const byDeck = this.decks.map((d) => ({ d: d, cards: list.map((k) => d.cards.find((c) => c.id === k)).filter(Boolean) })).filter((x) => x.cards.length);
    const body = byDeck.length ? byDeck.map(({ d, cards }) => h("section", { class: "ru-ngroup", "aria-label": d.name },
      h("div", { class: "ru-nhead" }, h("h3", { text: d.name }),
        which === "practise" ? h("button", { class: "ru-btn ru-btn-primary ru-practise", type: "button", "data-practise": d.id, text: "Practise " + cards.length, onclick: () => this.practise(d, cards) }) : null),
      cards.map((c) => row(d, c, notes[c.id]))))
      : h("p", { class: "ru-nempty", text: which === "practise" ? "Nothing to practise. Tiles you miss will wait here, with what makes them interesting." : "Nothing here yet. When you get a missed tile right, it moves here." });
    this.page("notes", "learned", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: "Things you learned" })),
      h("p", { class: "ru-sub", text: plural(got, "tile", "tiles") + " placed right so far. Tiles you miss come back in later games, or practise them here." }),
      h("div", { class: "ru-ntabs", role: "tablist" },
        h("button", { type: "button", role: "tab", "aria-selected": String(which === "practise"), "data-ntab": "practise", text: "To practise (" + waiting.length + ")", onclick: () => this.notebook("practise") }),
        h("button", { type: "button", role: "tab", "aria-selected": String(which === "done"), "data-ntab": "done", text: "Got it now (" + done.length + ")", onclick: () => this.notebook("done") })),
      body
    ]);
  };

  // A short game of just these tiles, starting from one you don't have to place.
  App.prototype.practise = function (deck, cards) {
    const ids = cards.map((c) => c.id), others = deck.cards.filter((c) => ids.indexOf(c.id) < 0);
    const first = others[Math.floor(Math.random() * others.length)];
    this.start(deck, false, { mode: "practice", order: [first.id].concat(ids), length: ids.length });
  };

  // ---- World Tour: a new category every few tiles, and your hearts carry on ---------

  App.prototype.tourBest = function (level) { return this.st.get("tour:best:" + level, 0); };

  App.prototype.tourCard = function () {
    const best = this.tourBest(this.level());
    return h("button", { class: "ru-mode ru-sq ru-tour", type: "button", "data-act": "tour", onclick: () => this.startTour() },
      h("span", { class: "art", "aria-hidden": "true" }, icon(PATH.route, 46, "currentColor", 2.4)),
      h("span", { class: "t", text: "World Tour" }),
      best ? h("span", { class: "s", text: "Your best: " + best + " right" }) : null);
  };

  // Eight categories, spread across the regions, no two alike.
  App.prototype.pickStops = function () {
    const groups = {};
    this.decks.slice().sort(() => Math.random() - 0.5).forEach((d) => { (groups[d.group || "More"] = groups[d.group || "More"] || []).push(d); });
    const names = Object.keys(groups).sort(() => Math.random() - 0.5), out = [];
    for (let i = 0; out.length < Math.min(TOUR_STOPS, this.decks.length); i++) {
      const list = groups[names[i % names.length]];
      if (list.length) out.push(list.pop());
    }
    return out;
  };

  App.prototype.startTour = function (given) {
    const level = given ? given.level : this.level();
    const stops = given ? given.stops.map((x) => x.deck) : this.pickStops();
    this.tour = { level: level, stops: stops, at: 0, right: 0, lives: E.LIVES, misses: [], marks: [], played: [], given: given || null, startedBest: this.tourBest(level) };
    this.nextStop(false);
  };

  App.prototype.nextStop = function (clean, saved) {
    const t = this.tour, deck = t.stops[t.at], given = t.given && t.given.stops[t.at];
    if (clean && t.lives < E.LIVES) t.lives++;
    this.start(deck, false, { mode: "tour", level: t.level, length: TOUR_TILES, lives: t.lives, order: saved || (given ? given.order : undefined), resumed: !!saved });
    this.saveCarry();
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: t.at ? "Drive on" : "Set off", "data-act": "go" });
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-stop-title" },
      h("span", { class: "ru-chip", text: "World Tour · Stop " + (t.at + 1) + " of " + t.stops.length }),
      h("div", { class: "ru-trip", "aria-hidden": "true" }, t.stops.map((_, i) => h("i", { "data-s": i < t.at ? "done" : i === t.at ? "now" : "next" }))),
      h("h3", { id: "ru-stop-title", text: (t.at ? "Next stop: " : "First stop: ") + deck.name }),
      // The board's own sign says which end is top; the card says only what the board can't.
      t.at === 0 ? h("p", { text: "Your hearts come with you to every stop." }) : clean && this.tourHealed ? h("p", { text: "A clean stop won you a heart back." }) : null,
      go);
    const close = this.overlay(card, null, true);
    go.addEventListener("click", () => { close(); if (this.hand && !this.pointer) this.hand.focus({ preventScroll: true }); });
    go.focus({ preventScroll: true });
    this.say((t.at ? "Next stop: " : "First stop: ") + deck.name + ".");
  };

  // After the last tile of a stop: on to the next one, or the end of the tour.
  App.prototype.finishStop = function () {
    const t = this.tour, g = this.g;
    t.right += g.score;
    t.lives = g.lives;
    t.misses = t.misses.concat(this.misses);
    t.marks = t.marks.concat(g.placements.map((p) => p.correct));
    t.played.push({ deck: this.deck, order: g.dealt.slice() });
    t.at++;
    if (g.lives <= 0 || t.at >= t.stops.length) { this.end(); return; }
    const clean = g.placements.every((p) => p.correct);
    this.tourHealed = clean && t.lives < E.LIVES;
    this.nextStop(clean);
  };

  // ---- Challenge: your tiles in a link. No accounts, nothing stored anywhere else ----

  function b64(text) { return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(code) { return decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/")))); }
  const tileIndex = (deck, id) => deck.cards.findIndex((c) => c.id === id).toString(36);

  // A tile is written as its place in its deck. The deck's size is included, so a
  // link made before a deck changed is turned away rather than dealing other tiles.
  App.prototype.challengeCode = function (score, level, stops) {
    return b64(JSON.stringify([score, level, stops.map((x) => [x.deck.id, x.deck.cards.length, x.order.map((id) => tileIndex(x.deck, id)).join(".")])]));
  };
  App.prototype.readChallenge = function (code) {
    try {
      const [score, level, stops] = JSON.parse(unb64(code));
      if (!Number.isInteger(score) || !E.LEVELS[level] || !Array.isArray(stops) || !stops.length) return null;
      const out = stops.map(([id, size, list]) => {
        const deck = this.decks.find((d) => d.id === id);
        if (!deck || deck.cards.length !== size) throw new Error("an older deck");
        const order = String(list).split(".").filter(Boolean).map((x) => deck.cards[parseInt(x, 36)].id);
        return { deck: deck, order: order };
      });
      return { score: score, level: level, stops: out };
    } catch (e) { return null; }
  };

  App.prototype.openChallenge = function () {
    if (this.o.challenges === false || !root.location || !root.URLSearchParams) return;
    const code = new URLSearchParams(location.search).get("c");
    if (!code) return;
    const c = this.readChallenge(code);
    if (root.history && history.replaceState) { const u = new URL(location.href); u.searchParams.delete("c"); history.replaceState(null, "", u); }
    if (!c) { this.say("That challenge link is from an older version of the game."); return; }
    const tourLink = c.stops.length > 1;
    const yes = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Play", "data-act": "accept" });
    const no = h("button", { class: "ru-btn", type: "button", text: "Not now", "data-act": "decline" });
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-chal-title" },
      h("span", { class: "ru-chip", text: "A friend challenged you" }),
      h("h3", { id: "ru-chal-title", text: "Can you beat " + c.score + "?" }),
      h("p", { text: (tourLink ? "World Tour" : c.stops[0].deck.name) + " · " + LEVEL_NAMES[c.level] + ". The same tiles they played." }),
      yes, no);
    const close = this.overlay(card, null, true);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", () => {
      close();
      if (tourLink) this.startTour({ level: c.level, score: c.score, stops: c.stops });
      else this.start(c.stops[0].deck, false, { mode: "challenge", level: c.level, order: c.stops[0].order, challenge: c });
    });
    yes.focus({ preventScroll: true });
  };

  App.prototype.buildGame = function () {
    const d = this.deck;
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    this.hearts = Array.from({ length: this.g.maxLives }, () => h("span", { class: "ru-heart", "data-on": "true" },
      s("svg", { viewBox: "0 0 28 26", "aria-hidden": "true" }, s("path", { class: "gone", d: HEART }), s("path", { class: "full", d: HEART }))));
    this.heartBox = h("div", { class: "ru-hearts", role: "img", hidden: this.mode === "rush" }, this.hearts);
    this.streakEl = h("div", { class: "ru-streak" });
    this.statStreak = h("b");
    this.statBest = h("b");
    const info = h("div", { class: "ru-info" },
      h("div", { class: "ru-bar" },
        h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": "Exit", title: "Exit", onclick: () => this.goBack() }, icon(CROSS, 22, "currentColor", 3)),
        h("div", { class: "ru-titlebox" },
          h("h2", { class: "ru-title", text: d.name }),
          this.mode === "daily" || this.mode === "practice" ? null : h("span", { class: "ru-title-level", role: "img", "aria-label": "Difficulty: " + LEVEL_NAMES[this.lvl], title: LEVEL_NAMES[this.lvl] }, levelBars(this.lvl))),
        h("button", { class: "ru-plain ru-help", type: "button", "aria-label": "How to play", title: "How to play", text: "?", onclick: () => this.showHints() }),
        this.heartBox, this.streakEl),
      h("div", { class: "ru-sidestats" },
        h("div", { class: "ru-stat" }, h("span", { text: this.mode === "daily" || this.mode === "practice" ? "Placed" : this.mode === "tour" || this.mode === "rush" ? "Right" : "In a row" }), this.statStreak),
        this.mode === "classic" ? h("div", { class: "ru-stat" }, h("span", { text: "Best" }), this.statBest) : null));
    if (this.gameExtras) this.gameExtras(info);
    this.track = h("div", { class: "ru-track" });
    this.board = h("div", { class: "ru-board", role: "group", "aria-label": d.name + ", " + (d.top || "highest") + " at the top" },
      h("span", { class: "ru-sign up", text: d.top || "Highest" }), this.track,
      h("span", { class: "ru-sign down", text: d.bottom || "Lowest" }));
    this.wrap = h("div", { class: "ru-boardwrap" }, this.board);
    this.tray = h("div", { class: "ru-tray" });
    this.game = h("div", { class: "ru-game", "data-r": this.regionOf(d) }, info, this.wrap, this.tray);
    this.screen.replaceChildren(this.game);
    this.titleEl = info.querySelector(".ru-title");
    // The path's fixed pieces: hills and clouds, the road and its finish.
    this.scenery = s("svg", { class: "ru-scenery", "aria-hidden": "true" });
    this.roadR = s("path", { class: "r" });
    this.roadD = s("path", { class: "d" });
    this.flag = s("g", { class: "ru-flag" });
    this.road = s("svg", { class: "ru-road", "aria-hidden": "true" }, this.roadR, this.roadD, this.flag);
    this.track.append(this.scenery, this.road);
    this.wireTray();
    this.updateStatus();
  };

  App.prototype.updateStatus = function () {
    const g = this.g;
    this.hearts.forEach((el, i) => { el.dataset.on = String(i < g.lives); });
    this.heartBox.setAttribute("aria-label", plural(g.lives, "life", "lives") + " left");
    // A long name takes two smaller lines rather than losing its end.
    this.titleEl.classList.remove("two");
    if (this.titleEl.scrollWidth > this.titleEl.clientWidth) this.titleEl.classList.add("two");
    if (this.mode === "daily" || this.mode === "practice") {
      const total = this.mode === "daily" ? this.o.dailyLength : g.length;
      this.streakEl.replaceChildren(h("b", { text: g.placements.length + " of " + total }));
      this.statStreak.textContent = g.placements.length + " of " + total;
    } else if (this.mode === "rush") {
      this.streakEl.replaceChildren(h("b", { text: String(this.rushRun ? this.rushRun.right : 0) }), " right");
      this.statStreak.textContent = String(this.rushRun ? this.rushRun.right : 0);
    } else if (this.mode === "tour") {
      const right = this.tour.right + g.score;
      this.streakEl.replaceChildren(h("b", { text: String(right) }), " right");
      this.statStreak.textContent = String(right);
    } else {
      this.streakEl.replaceChildren(h("b", { text: String(g.streak) }), " in a row");
      this.statStreak.textContent = String(g.streak);
      this.statBest.textContent = String(Math.max(this.bestAtStart, g.bestStreak));
    }
  };

  // ---- the path: where everything wants to be ----------------------------------

  /* Measured from the bottom of the track, points go: space 0, tile 0, space 1,
   * tile 1, ... space n. A short path stretches to fill the board and is centred;
   * as tiles arrive it closes up, and then the board scrolls. */
  App.prototype.baseLayout = function (n) {
    const Hb = this.Hb;
    const p = n ? clamp((Hb - PAD_B - PAD_T) / n, P_MIN, P_MAX) : P_MIN;
    let H = PAD_B + n * p + PAD_T, o = 0;
    if (H < Hb) { o = (Hb - H) / 2; H = Hb; }
    const ty = [], gy = [];
    for (let i = 0; i <= n; i++) { gy.push(o + PAD_B + i * p); if (i < n) ty.push(o + PAD_B + (i + 0.5) * p); }
    return { p, H, ty, gy };
  };

  // The whole path fits on the board even with a space opened in it.
  App.prototype.zipFits = function () {
    const b = this.base, z = Math.max(0, (ROOM - b.p) / 2);
    return b.H <= this.Hb && b.gy[0] - z - 34 >= 0 && b.gy[b.gy.length - 1] + z + 34 <= this.Hb;
  };

  /* The path gathered to fit the screen, opened at space j, in board terms (0 is
   * the bottom of the board). Tiles beside the space keep their gap; further ones
   * close up, like a dock, and each still shows its number: tiles on the same side
   * stay far enough apart to read, and opposite ones can pass each other. */
  App.prototype.gather = function (j) {
    const line = this.g.line, n = line.length, Hb = this.Hb;
    const padB = 30, padT = 34, avail = Hb - padB - padT, near = 74;
    const yf = padB + 8 + (n ? j / n : 0) * (avail - 16);
    const ty = new Array(n);
    const sum = (list) => list.reduce((a, b) => a + b, 0);
    const run = (ids, room) => {
      if (ids.length <= 1) return [];
      const floors = [], want = [];
      for (let k = 0; k < ids.length - 1; k++) {
        const fl = line[ids[k]].side === line[ids[k + 1]].side ? 36 : 18;
        floors.push(fl);
        want.push(Math.max(fl, 84 - k * 20));
      }
      const total = sum(want), least = sum(floors);
      if (total <= room) return want;
      if (least >= room) return floors.map((x) => (x * Math.max(0, room)) / least);
      const k = (room - least) / (total - least);
      return want.map((w, i) => floors[i] + (w - floors[i]) * k);
    };
    const ups = [], dns = [];
    for (let i = j; i < n; i++) ups.push(i);
    for (let i = j - 1; i >= 0; i--) dns.push(i);
    const upGaps = run(ups, Hb - padT - 34 - (yf + near));
    let y = yf + near;
    ups.forEach((i, k) => { ty[i] = y; y += upGaps[k] || 0; });
    const dnGaps = run(dns, yf - near - padB - 34);
    y = yf - near;
    dns.forEach((i, k) => { ty[i] = y; y -= dnGaps[k] || 0; });
    return { ty, yf };
  };

  App.prototype.layoutBoard = function (animate) {
    if (!this.track || !this.g) return;
    const board = this.board;
    this.W = Math.max(280, board.clientWidth || 390);
    this.Hb = Math.max(320, board.clientHeight || 600);
    const W = this.W, band = W >= 360 ? 20 : 13;
    this.tileW = clamp(Math.floor((W - 24 - band * 2) / 2), 126, 172);
    if (this.board) this.board.style.setProperty("--ru-slot-w", (this.tileW + 6) + "px");
    this.off = Math.min(W * 0.25, (W - this.tileW) / 2 - 12);
    const base = this.base = this.baseLayout(this.g.line.length);
    if (base.H !== this.trackH) {
      this.track.style.height = base.H + "px";
      // Everything is placed from the bottom, so growing keeps your view by
      // moving the scroll with it.
      if (this.trackH) board.scrollTop += base.H - this.trackH;
      this.trackH = base.H;
    }
    this.drawScenery();
    this.syncLine();
    this.targets();
    if (!animate || this.reduce) this.snap();
    this.render();
    this.kick();
  };

  // Hills along the bottom, two clouds at the top, the flag at the finish.
  App.prototype.drawScenery = function () {
    const W = this.W, H = this.trackH, key = W + "x" + H;
    if (this.drawnFor === key) return;
    this.drawnFor = key;
    const g = this.scenery;
    g.setAttribute("width", W); g.setAttribute("height", H); g.setAttribute("viewBox", "0 0 " + W + " " + H);
    this.road.setAttribute("width", W); this.road.setAttribute("height", H); this.road.setAttribute("viewBox", "0 0 " + W + " " + H);
    g.replaceChildren();
    const add = (tag, attrs) => g.appendChild(s(tag, attrs));
    add("path", { class: "hill1", d: "M-20 " + (H - 30) + "C" + W * 0.15 + " " + (H - 78) + " " + W * 0.34 + " " + (H - 70) + " " + W * 0.5 + " " + (H - 44) +
      "C" + W * 0.68 + " " + (H - 80) + " " + W * 0.86 + " " + (H - 74) + " " + (W + 20) + " " + (H - 38) + "V" + (H + 4) + "H-20Z" });
    add("path", { class: "hill2", d: "M-20 " + (H - 10) + "C" + W * 0.2 + " " + (H - 44) + " " + W * 0.42 + " " + (H - 38) + " " + W * 0.6 + " " + (H - 18) +
      "C" + W * 0.76 + " " + (H - 40) + " " + W * 0.9 + " " + (H - 38) + " " + (W + 20) + " " + (H - 16) + "V" + (H + 4) + "H-20Z" });
    const cloud = (cx, cy, k) => add("path", { class: "cloud", d:
      "M" + (cx - 24 * k) + " " + (cy + 8 * k) + "a" + 10 * k + " " + 10 * k + " 0 0 1 4-18a" + 13 * k + " " + 13 * k + " 0 0 1 24-6a" + 11 * k + " " + 11 * k + " 0 0 1 20 6a" + 9 * k + " " + 9 * k + " 0 0 1 0 18z" });
    cloud(W * 0.16, 48, 1);
    cloud(W * 0.84, 66, 0.8);
    const fx = W / 2, fy = FLAG_Y, f = this.flag;
    f.replaceChildren(
      s("rect", { class: "podium", x: fx - 22, y: fy - 2, width: 44, height: 15, rx: 4 }),
      s("path", { class: "pole", d: "M" + fx + " " + (fy - 2) + "V" + (fy - 34) }),
      s("path", { class: "pennant", d: "M" + fx + " " + (fy - 34) + "h24l-6 7 6 7h-24z" }));
  };

  // Tiles keep their element across moves, so they glide; gaps are rebuilt.
  App.prototype.syncLine = function () {
    const g = this.g, line = g.line, keep = new Set();
    line.forEach((entry, i) => {
      keep.add(entry.card.id);
      let it = this.items.get(entry.card.id);
      if (!it) {
        const el = this.makeTile(entry);
        const name = ["tree", "pine", "flower"][E.hash(entry.card.id + ":scene") % 5];
        let deco = null;
        if (name) {
          deco = s("svg", { class: "ru-deco", viewBox: "0 0 46 44", width: 46, height: 44, "aria-hidden": "true" });
          DECO[name].forEach(([tag, a]) => deco.appendChild(s(tag, a)));
          this.track.insertBefore(deco, this.road.nextSibling);
        }
        this.track.append(el);
        it = { el, e: entry, deco, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, fresh: true, free: 0, jig: E.hash(entry.card.id) % 10 };
        this.items.set(entry.card.id, it);
      }
      it.e = entry;
      it.el.dataset.index = String(i);
      it.el.style.width = this.tileW + "px";
      fitText(it.el.querySelector(".v"), MIN_VALUE_PX);
    });
    for (const [id, it] of this.items) if (!keep.has(id)) { it.el.remove(); if (it.deco) it.deco.remove(); this.items.delete(id); }
    this.colourAll();
    const count = g.over ? 0 : line.length + 1;
    if (this.gaps.length !== count) {
      this.gaps.forEach((gp) => gp.el.remove());
      this.gaps = [];
      const first = this.track.querySelector(".ru-tile");
      for (let j = 0; j < count; j++) {
        const el = h("button", { class: "ru-gap", type: "button", "data-space": String(j), "aria-label": this.spaceName(j), onclick: () => this.tapGap(j) },
          h("span", { class: "dot", "aria-hidden": "true", text: "+" }));
        // Pointing at a + (or tabbing to it) lights up the two tiles it sits between.
        const show = (on) => { if (this.phase !== "idle") return; const line = this.g.line; [line[j - 1], line[j]].forEach((e) => { const it = e && this.items.get(e.card.id); if (it) it.el.classList.toggle("near", on); }); };
        el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(true); });
        el.addEventListener("pointerleave", () => show(false));
        el.addEventListener("focus", () => show(true));
        el.addEventListener("blur", () => show(false));
        this.track.insertBefore(el, first);
        this.gaps.push({ el, j });
      }
    } else this.gaps.forEach((gp) => gp.el.setAttribute("aria-label", this.spaceName(gp.j)));
  };

  // Colour means height: the path warms as it climbs. Coral is kept for wrong.
  App.prototype.colourAll = function () {
    if (!this.ramp) {
      const raw = getComputedStyle(this.el).getPropertyValue("--ru-ramp");
      const list = (raw.match(/#[0-9a-fA-F]{6}/g) || RAMP).map(hex);
      this.ramp = list.length >= 2 ? list : RAMP.map(hex);
    }
    const line = this.g.line, n = line.length, r = this.ramp;
    line.forEach((entry, i) => {
      const it = this.items.get(entry.card.id);
      if (!it) return;
      if (!entry.correct) { it.el.style.backgroundColor = ""; it.el.dataset.c = "coral"; return; }
      const t = (n > 1 ? i / (n - 1) : 0.5) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(t)), f = t - k;
      it.el.dataset.c = "ramp";
      it.el.style.backgroundColor = "rgb(" + r[k].map((c, q) => Math.round(c + (r[k + 1][q] - c) * f)).join(",") + ")";
    });
  };

  App.prototype.spaceName = function (j) {
    const line = this.g.line;
    if (!line.length) return "Place it";
    if (j === 0) return "Place below " + line[0].card.label;
    if (j === line.length) return "Place above " + line[line.length - 1].card.label;
    return "Place between " + line[j - 1].card.label + " and " + line[j].card.label;
  };

  App.prototype.makeTile = function (entry) {
    const el = h("button", { class: "ru-tile", type: "button", "data-id": entry.card.id, "data-c": entry.correct ? "ramp" : "coral" },
      h("span", { class: "v", text: E.format(entry.card.value, this.deck.format) }),
      h("span", { class: "l", text: entry.card.label }));
    el.setAttribute("aria-label", entry.card.label + ", " + E.format(entry.card.value, this.deck.format) + (entry.correct ? "" : ", placed wrong") + ". Show details");
    el.addEventListener("click", () => { if (this.phase === "idle" || this.g.over) this.showDetail(entry); });
    return el;
  };

  /* Where every tile wants to be right now, depending on what's happening:
   * at rest; with a space opened for the tile in your hand; or, on a drag when
   * the path is too long for the board, gathered so the whole path is on screen. */
  App.prototype.targets = function () {
    const g = this.g, line = g.line, n = line.length, base = this.base;
    const choosing = this.phase === "drag" || this.phase === "keys";
    const j = this.focus;
    let ty = base.ty, focusY = null, gathered = false;
    if (choosing) {
      if (this.phase === "drag" && !this.zipFits()) {
        const f = this.gather(j === null ? 0 : j);
        // from board terms to the track's: the board's bottom sits this far up it
        const bb = this.trackH - this.Hb - this.board.scrollTop;
        ty = f.ty.map((y) => y + bb);
        gathered = true;
        if (j !== null) focusY = f.yf + bb;
      } else if (j !== null) {
        // "Pick up and part" (his pick, 8 Nov 2026): the road opens a clear gap where it'll land.
        const z = this.phase === "drag" ? Math.max(44, (ROOM - base.p) / 2 + 44) : Math.max(0, (ROOM - base.p) / 2);
        ty = base.ty.map((y, i) => y + (i >= j ? z : -z));
        focusY = base.gy[j];
      }
    }
    this.gathered = gathered;
    this.slotY = this.phase === "drag" && focusY !== null ? focusY : null;
    // How far the tile may ride above or below the open slot without covering its neighbours.
    if (this.slotY !== null) {
      const up = j < n ? ty[j] - TILE_H - 4 - focusY : Infinity, down = j > 0 ? focusY - ty[j - 1] - TILE_H - 4 : Infinity;
      this.slotRoom = [Math.max(0, up), Math.max(0, down)];
    }
    this.windT = gathered ? 0 : 1;
    const cx = this.W / 2;
    line.forEach((entry, i) => {
      const it = this.items.get(entry.card.id);
      if (!it) return;
      it.tx = cx + (entry.side === "left" ? -this.off : this.off);
      it.ty = ty[i];
      if (it.fresh) { it.x = it.tx; it.y = it.ty; it.fresh = false; }
      const near = choosing && j !== null && (i === j || i === j - 1);
      it.el.classList.toggle("near", near);
      it.el.classList.toggle("far", choosing && !near);
      it.el.style.zIndex = near ? 28 : gathered ? 2 + Math.min(20, n - i) : "";
    });
    this.gaps.forEach((gp) => {
      gp.el.classList.toggle("here", choosing && gp.j === j);
    });
    this.board.toggleAttribute("data-drag", choosing);
    if (this.hold && this.phase !== "busy") {
      // Keys still move the tile onto the road; a finger or mouse keeps it in hand.
      if (focusY !== null && this.phase === "keys") { this.hold.tx = this.bx + cx; this.hold.rungY = focusY; this.hold.onRung = true; }
      else { this.hold.onRung = false; this.hold.rungY = null; }
    }
  };

  App.prototype.snap = function () {
    for (const it of this.items.values()) { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; }
    this.wind = this.windT;
    if (this.hold) {
      if (this.hold.rungY !== null && this.hold.rungY !== undefined) this.hold.ty = this.gameY(this.hold.rungY);
      this.hold.x = this.hold.tx; this.hold.y = this.hold.ty; this.hold.vx = this.hold.vy = 0; this.hold.w = this.tileW + 6; this.hold.vw = 0;
    }
  };

  // From a height on the track to a position in the game box.
  App.prototype.gameY = function (y) { return this.by + this.trackH - y - this.board.scrollTop; };

  // ---- the loop: one small spring for everything that moves ------------------------

  App.prototype.stopLoop = function () { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; };
  App.prototype.kick = function () {
    if (this.raf) return;
    let last = 0;
    const go = (now) => {
      this.raf = 0;
      if (!this.track || !this.g) return;
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      const moving = this.step(dt);
      if (moving || this.phase === "drag" || this.phase === "keys") this.raf = requestAnimationFrame(go);
    };
    this.raf = requestAnimationFrame(go);
  };

  App.prototype.step = function (dt) {
    let moving = false;
    for (const it of this.items.values()) {
      const k = it.free || 420, c = it.free ? 2 * Math.sqrt(it.free) * 0.9 : 34;
      if (this.reduce) { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; continue; }
      [it.y, it.vy] = spring(it.y, it.vy, it.ty, k, c, dt);
      [it.x, it.vx] = spring(it.x, it.vx, it.tx, k, c, dt);
      if (Math.abs(it.y - it.ty) > 0.2 || Math.abs(it.x - it.tx) > 0.2 || Math.abs(it.vy) > 2 || Math.abs(it.vx) > 2) moving = true;
      else { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; }
    }
    if (Math.abs(this.wind - this.windT) > 0.004) { this.wind += (this.windT - this.wind) * Math.min(1, dt * 12); moving = true; } else this.wind = this.windT;
    const p = this.hold;
    if (p) {
      if (p.onRung && p.rungY !== null && p.rungY !== undefined) p.ty = this.gameY(p.rungY);
      else if (this.phase === "drag" && this.slotY !== null && this.slotY !== undefined && p.fy !== undefined) {
        // Over an open slot the tile still rides the finger, held inside the gap so it never covers
        // the two tiles it's being compared with, and never leaves the board.
        const sy = this.gameY(this.slotY), room = this.slotRoom || [0, 0];
        p.ty = clamp(clamp(p.fy, sy - room[0], sy + room[1]), this.by + TILE_H / 2 + 2, this.by + this.Hb - TILE_H / 2 - 2);
      }
      const k = p.onRung ? 900 : 1400, c = p.onRung ? 52 : 70, tw = this.tileW + 6;
      if (this.reduce) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; p.w = tw; }
      else {
        [p.y, p.vy] = spring(p.y, p.vy, p.ty, k, c, dt);
        // While it is still wider than a road tile it stays wholly on screen.
        const half = (p.w || tw) * 0.53, gw = this.gameW || this.game.clientWidth; // 0.53: half of it, lifted 6%
        [p.x, p.vx] = spring(p.x, p.vx, p.w > tw ? clamp(p.tx, half + 6, gw - half - 6) : p.tx, k, c, dt);
        // Still over the tray it is the tray's tile; with a space open it is a road tile, so it
        // never covers the two tiles beside the gap.
        const wt = this.phase === "drag" && this.focus === null && !p.onRung ? p.w0 : tw;
        if (p.w !== wt) { [p.w, p.vw] = spring(p.w, p.vw, wt, 900, 56, dt); if (Math.abs(p.w - wt) < 0.5) { p.w = wt; p.vw = 0; } else moving = true; }
        if (Math.abs(p.y - p.ty) > 0.2 || Math.abs(p.x - p.tx) > 0.2) moving = true;
      }
    }
    this.render();
    return moving;
  };

  App.prototype.render = function () {
    const tw = this.tileW, W = this.W;
    for (const it of this.items.values()) {
      // Whole pixels: a tile resting on a half pixel looks soft on an ordinary monitor.
      it.el.style.transform = "translate3d(" + Math.round(it.x - tw / 2) + "px," + Math.round(-(it.y - TILE_H / 2)) + "px,0)";
      if (it.deco) {
        const cx = it.e.side === "left" ? W - 36 - it.jig : 36 + it.jig;
        it.deco.style.transform = "translate3d(" + (cx - 23) + "px," + Math.round(-(it.y - 24)) + "px,0)";
      }
    }
    const line = this.g.line, n = line.length, p = this.base.p;
    const yOf = (i) => { const it = this.items.get(line[i].card.id); return it ? it.y : 0; };
    const gapAt = (j) => (!n ? this.base.gy[0] : j === 0 ? yOf(0) - p / 2 : j === n ? yOf(n - 1) + p / 2 : (yOf(j - 1) + yOf(j)) / 2);
    this.gaps.forEach((gp) => { gp.el.style.transform = "translate3d(0," + Math.round(-(gapAt(gp.j) - GAP_H / 2)) + "px,0)"; });
    // The road: through every space and tile, then on to the flag. It straightens
    // as the path gathers, because tiles that close are too tight to wind between.
    const H = this.trackH, cx = W / 2, w = this.wind;
    const pts = [{ x: cx, y: H + 20 }];
    for (let j = 0; j <= n; j++) {
      pts.push({ x: cx, y: H - gapAt(j) });
      if (j < n) { const it = this.items.get(line[j].card.id); pts.push({ x: cx + ((it ? it.x : cx) - cx) * w, y: H - yOf(j) }); }
    }
    pts.push({ x: cx, y: FLAG_Y });
    let d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], m = ((a.y + b.y) / 2).toFixed(1);
      d += "C" + a.x.toFixed(1) + " " + m + " " + b.x.toFixed(1) + " " + m + " " + b.x.toFixed(1) + " " + b.y.toFixed(1);
    }
    this.roadR.setAttribute("d", d);
    this.roadD.setAttribute("d", d);
    const q = this.hold;
    if (q && this.holdEl) {
      const tilt = this.reduce || q.still ? 0 : clamp(q.vx * 0.012, -9, 9) + clamp(q.vy * 0.003, -2.5, 2.5);
      // In hand it's a little bigger; once it turns over it's tile-sized again.
      const lift = this.holdEl.classList.contains("open") ? 1 : 1.06, qw = q.w || tw + 6;
      if (q.drawnW !== Math.round(qw)) { q.drawnW = Math.round(qw); this.holdEl.style.width = q.drawnW + "px"; }
      this.holdEl.style.transform = "translate3d(" + Math.round(q.x - qw / 2) + "px," + Math.round(q.y - TILE_H / 2) + "px,0) rotate(" + tilt.toFixed(2) + "deg) scale(" + lift + ")";
    }
    if (this.badge) this.positionBadge();
  };

  // ---- the tile in your hand -----------------------------------------------------

  App.prototype.renderHand = function (arrive) {
    const card = this.g.hand;
    this.tray.replaceChildren();
    this.hand = null;
    if (!card) return;
    const notes = this.st.get("notes", {}), missed = this.mode !== "practice" && notes[card.id] && !notes[card.id].ok;
    const hand = h("div", { class: "ru-hand" + (arrive ? " arrive" : ""), tabindex: "0", role: "button", "data-id": card.id,
      "aria-label": "Next tile: " + card.label + ". " + (card.detail ? card.detail + ". " : "") + (missed ? "You missed this one before. " : "") + "Drag it onto the path, or use the arrow keys and Enter." },
      missed ? h("span", { class: "ru-tag", text: "You missed this one before" }) : null,
      h("div", { class: "ru-hand-text" }, h("div", { class: "ru-hand-name", text: card.label }), card.detail ? h("div", { class: "ru-hand-detail", text: card.detail }) : null),
      h("span", { class: "ru-q", text: "?" }));
    this.tray.append(h("div", { class: "ru-tray-title", text: "Next tile" }), h("div", { class: "ru-tray-row" }, hand));
    this.hand = hand;
    hand.addEventListener("keydown", (e) => this.handKeys(e));
    this.updateStatus();
  };


  /* After a tile lands: how it compares with the tile beside it, worked out from
   * the numbers, and its fact if it has one. It goes when you pick up the next tile. */
  App.prototype.compareText = function (i) {
    const line = this.g.line, e = line[i], ref = line[i - 1] || line[i + 1], fmt = this.deck.format || {};
    if (!ref) return "";
    const a = e.card.value, b = ref.card.value, name = ref.card.label;
    if (fmt.kind === "year") {
      const d = Math.abs(a - b);
      return d ? plural(d, "year", "years") + (a > b ? " after " : " before ") + name : "The same year as " + name;
    }
    if (a > 0 && b > 0 && !/°/.test(fmt.suffix || "")) {
      const r = Math.max(a, b) / Math.min(a, b);
      if (r < 1.05) return (a >= b ? "Just above " : "Just below ") + name;
      const t = r >= 100 ? Math.round(r).toLocaleString("en-US") : r >= 10 ? String(Math.round(r)) : r.toFixed(1);
      return a >= b ? t + "× " + name : name + " is " + t + "× this";
    }
    return E.format(Math.abs(a - b), fmt) + (a > b ? " above " : " below ") + name;
  };
  /* The fact sits in a white bubble beside the tile you just placed (his pick, 8 Nov
   * 2026): your eyes are already there. Right or wrong, how it compares, and its fact
   * when there's room for it between the neighbours. It goes when you pick up the next
   * tile, or after a while. Taps pass through it. */
  App.prototype.showFact = function (entry, i, correct, moved) {
    this.dismissFact();
    const cmp = this.compareText(i), card = entry.card;
    const extra = this.bubbleExtra ? this.bubbleExtra(correct) : null; // Rush: what a wrong tile cost, where you're looking
    const chip = (correct ? "Right" : (moved > 0 ? "Higher, " : "Lower, ") + plural(Math.abs(moved), "place", "places")) + (extra ? " · " + extra : "");
    const words = (correct ? "Right. " : "Wrong. ") + [cmp, card.fact].filter(Boolean).join(". ");
    // Rush is against the clock: no long reading there.
    const fact = card.fact && this.mode !== "rush" ? h("span", { class: "fa", text: card.fact }) : null;
    const el = h("div", { class: "ru-bubble", "data-for": card.id, "data-ok": String(!!correct), role: "status", "aria-label": words },
      h("span", { class: "chip", text: chip }), cmp ? h("b", { text: cmp }) : null, fact);
    this.badge = el;
    this.track.append(el);
    this.positionBadge();
    // Too tall for the room beside the tile: the fact goes (it's in the tile's details).
    if (fact && el.offsetHeight > this.bubbleRoom()) { fact.remove(); this.positionBadge(); }
    clearTimeout(this.factTimer);
    this.factTimer = setTimeout(() => this.dismissFact(), card.fact ? 11000 : 7000);
  };
  App.prototype.dismissFact = function () {
    clearTimeout(this.factTimer);
    if (this.badge) { const b = this.badge; this.badge = null; b.classList.add("out"); setTimeout(() => b.remove(), this.reduce ? 0 : 180); }
  };
  // How tall a bubble may be: the gap between the nearest tiles on its side of the road.
  App.prototype.bubbleRoom = function () {
    const b = this.badge, it = b && this.items.get(b.dataset.for);
    if (!it) return 120;
    const left = it.tx < this.W / 2;
    let up = Infinity, down = Infinity;
    this.items.forEach((o) => {
      if (o === it || (o.tx < this.W / 2) === left) return;
      const d = o.ty - it.ty;
      if (d > 0) up = Math.min(up, d - TILE_H / 2); else down = Math.min(down, -d - TILE_H / 2);
    });
    return Math.max(56, 2 * Math.min(up, down, 110) - 10);
  };

  // Lifts a tile-sized copy out of the tray; the card stays behind, faded, so its
  // words can still be read, and it's where you bring the tile back to.
  App.prototype.lift = function (phase, touch) {
    if (this.onLift) this.onLift();
    const gr = this.game.getBoundingClientRect(), br = this.board.getBoundingClientRect(), hr = this.hand.getBoundingClientRect();
    this.bx = br.left - gr.left;
    this.by = br.top - gr.top;
    this.gameW = this.game.clientWidth;
    this.hand.classList.remove("arrive");
    this.hand.classList.add("lifted");
    this.dismissFact();
    const el = h("div", { class: "ru-hold", "aria-hidden": "true" }, h("span", { class: "v", text: "?" }), h("span", { class: "l", text: this.g.hand.label }));
    // A finger picks up the very tile it touched, as wide as it was; it becomes a road tile the
    // moment a space opens for it. (A mouse gets the road tile at once: there's no finger to hide.)
    const w0 = phase === "drag" && touch && !this.reduce ? Math.max(this.tileW + 6, Math.min(hr.width, this.game.clientWidth - 12)) : this.tileW + 6;
    el.style.width = w0 + "px";
    this.game.append(el);
    this.holdEl = el;
    const x = hr.left - gr.left + hr.width / 2, y = hr.top - gr.top + hr.height / 2;
    this.hold = { x, y, vx: 0, vy: 0, tx: x, ty: y, onRung: false, rungY: null, w: w0, vw: 0, w0: w0 };
    if (phase === "drag") { buzz(8); this.tone(520, 70, 0.03, "sine", 700); }
    this.phase = phase;
    this.focus = null;
    this.el.dataset.focus = "";
    this.targets();
    this.render();
    this.kick();
  };

  App.prototype.setFocus = function (j, announce) {
    if (j === this.focus) return;
    this.focus = j;
    this.el.dataset.focus = j === null ? "" : String(j);
    if (j !== null) this.tick();
    this.targets();
    if (announce && j !== null) {
      this.say(this.spaceName(j).replace(/^Place/, "Space"));
      this.centre(this.base.gy[j], true);
    }
    this.kick();
  };

  // Brings a height on the track to the middle of the board.
  App.prototype.centre = function (y, smooth) {
    const top = Math.max(0, this.trackH - y - this.Hb / 2);
    this.board.scrollTo({ top: top, behavior: smooth && !this.reduce ? "smooth" : "auto" });
  };

  /* Dragging ("pick up and part", his pick 8 Nov 2026). The tile you touch lifts as it
   * is and rides just above your finger; once it's over the road, the road opens a gap at
   * the space it will take and the tile becomes a road tile. On a phone the space reaches a little ahead of the
   * finger (REACH), so the whole road is within a thumb's reach. A finger back on the
   * tray puts it back; a tap on the tile (no pull) makes the + spaces bounce once. */
  App.prototype.wireTray = function () {
    let press = null;
    const LIFT = 62; // how far above a finger the tile rides, so the finger doesn't hide it
    const REACH = 0.55; // how much further than the finger a touch drag reaches (see pointRung)
    const pointRung = (p) => {
      const tr = this.tray.getBoundingClientRect(), br = this.board.getBoundingClientRect(), n = this.g.line.length;
      // A finger reaches a little further than it travels: the further above the tray it goes, the
      // further ahead the space it picks, so the top of a long road is in a thumb's reach and the
      // bottom space is still right where the finger leaves the tray. (The tile itself still rides
      // the finger, held inside the open gap.)
      const cy = p.cy - (p.touch ? LIFT + Math.max(0, tr.top - p.cy) * REACH : 0);
      // The tile hangs on the pointer: it is on the path once its edge is over the
      // board, and back with the tray while it is wholly on the tray's side. A finger
      // back over the tray means "not this time", wherever the tile above it is.
      if (tr.left >= br.right - 1 ? p.cx - (this.tileW + 6) / 2 > br.right : cy - 34 > br.bottom || (p.touch && p.cy > tr.top + 6)) return null;
      const yb = clamp(br.bottom - cy, 0, this.Hb);
      // Gathered: the road's height maps onto the spaces. For a finger, the bottom space starts
      // where the finger leaves the tray (lower than that, the tile can't go).
      if (!this.zipFits()) {
        const y0 = p.touch && tr.top >= br.bottom - 1 ? clamp(br.bottom - tr.top + LIFT - 6, 38, this.Hb / 3) : 38;
        return clamp((yb - y0) / Math.max(1, this.Hb - 42 - y0), 0, 1) * n;
      }
      return clamp((yb - this.base.gy[0]) / this.base.p, 0, n);
    };
    const follow = (p) => {
      const q = this.hold;
      if (!q) return;
      q.tx = clamp(p.cx - this.game.getBoundingClientRect().left, this.tileW / 2 + 6, this.game.clientWidth - this.tileW / 2 - 6);
      q.ty = q.fy = p.y - (p.touch ? LIFT : 0);
      q.onRung = false;
      q.rungY = null;
    };
    const end = (e, cancelled) => {
      if (!press || (e && e.pointerId !== press.id)) return;
      const was = press;
      press = null;
      if (this.phase !== "drag" || !this.tray.isConnected) return;
      const j = this.focus;
      if (cancelled || j === null) {
        this.putBack();
        // A tap on the tile, not a pull: the spaces you can tap answer with one small bounce.
        if (!cancelled && !was.moved && performance.now() - was.t0 < 400) this.nudgeGaps();
      } else this.place(j);
    };
    const move = (e) => {
      if (!press || e.pointerId !== press.id) return;
      // The button is up but the release never reached the page: that was the drop.
      if (e.pointerType === "mouse" && !(e.buttons & 1)) { end(e, false); return; }
      press.cx = e.clientX; press.cy = e.clientY; press.y = e.clientY - press.top;
      if (Math.abs(press.cx - press.sx) + Math.abs(press.cy - press.sy) > 10) press.moved = true;
      const t = pointRung(press);
      follow(press);
      if (t === null) { this.setFocus(null); this.kick(); return; }
      const cur = this.focus;
      const next = cur === null || Math.abs(t - cur) > 0.62 ? Math.round(t) : cur;
      this.setFocus(clamp(next, 0, this.g.line.length));
      this.kick();
    };
    this.drag = { move, end };
    this.tray.addEventListener("pointerdown", (e) => {
      // A mouse can't press twice without letting go: an old press we never heard end goes first.
      if (press && (e.pointerId === press.id || e.pointerType === "mouse")) end(null, true);
      if (this.phase !== "idle" || !this.hand || e.button > 0) return;
      // In a wide layout the tray is a whole column: only the tile itself lifts.
      if (this.el.clientWidth >= 900 && !this.hand.contains(e.target)) return;
      e.preventDefault();
      const gr = this.game.getBoundingClientRect();
      press = { id: e.pointerId, cx: e.clientX, cy: e.clientY, sx: e.clientX, sy: e.clientY, y: e.clientY - gr.top, touch: e.pointerType !== "mouse", top: gr.top, t0: performance.now(), moved: false };
      try { this.tray.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      this.lift("drag", press.touch);
      follow(press);
    });
  };

  App.prototype.handKeys = function (e) {
    if (this.phase !== "idle" && this.phase !== "keys") return;
    const n = this.g.line.length;
    const up = e.key === "ArrowUp" || e.key === "ArrowRight", down = e.key === "ArrowDown" || e.key === "ArrowLeft";
    if (up || down) {
      e.preventDefault();
      if (this.phase === "idle") this.lift("keys");
      const cur = this.focus;
      this.setFocus(cur === null ? (up ? n : 0) : clamp(cur + (up ? 1 : -1), 0, n), true);
    } else if ((e.key === "Enter" || e.key === " ") && this.phase === "keys" && this.focus !== null) { e.preventDefault(); this.place(this.focus); }
    else if (e.key === "Escape" && this.phase === "keys") { e.preventDefault(); e.stopPropagation(); this.putBack(); }
  };

  App.prototype.putBack = function () {
    const hr = this.hand.getBoundingClientRect(), gr = this.game.getBoundingClientRect();
    if (this.hold) { this.hold.tx = hr.left - gr.left + hr.width / 2; this.hold.ty = hr.top - gr.top + hr.height / 2; this.hold.onRung = false; this.hold.rungY = null; }
    this.focus = null;
    this.el.dataset.focus = "";
    this.phase = "busy";
    this.targets();
    this.kick();
    setTimeout(() => {
      if (this.holdEl) { this.holdEl.remove(); this.holdEl = null; this.hold = null; }
      if (this.hand) this.hand.classList.remove("lifted");
      this.phase = "idle";
      this.finishRelayout();
    }, this.reduce ? 0 : 180);
    if (this.reduce) { this.snap(); this.render(); }
  };
  App.prototype.nudgeGaps = function () {
    if (this.reduce || !this.gaps) return;
    this.gaps.forEach((gp, k) => {
      const dot = gp.el.querySelector(".dot");
      if (dot && dot.animate) dot.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }],
        { duration: 360, delay: 200 + k * 35, easing: "cubic-bezier(.3,1.6,.6,1)" });
    });
  };
  App.prototype.finishRelayout = function () { if (this.relayout) { this.relayout = false; this.layoutBoard(false); } };

  App.prototype.tapGap = function (j) {
    if (this.phase !== "idle" || !this.g.hand) return;
    this.lift("keys");
    this.setFocus(j);
    this.place(j, true);
  };

  // ---- placing a tile: the reveal ---------------------------------------------------

  function roll(el, from, to, fmt, ms) {
    return new Promise((res) => {
      const t0 = performance.now(), geo = from > 0 && to > 0;
      let finished = false;
      const end = () => { if (!finished) { finished = true; el.textContent = fmt(to); res(); } };
      setTimeout(end, ms + 80); // a hidden page draws no frames; the game must not wait for them
      const go = (now) => {
        if (finished) return;
        const t = clamp((now - t0) / ms, 0, 1), ease = 1 - Math.pow(1 - t, 3);
        if (t >= 1) { end(); return; }
        el.textContent = fmt(geo ? from * Math.pow(to / from, ease) : from + (to - from) * ease);
        requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    });
  }

  App.prototype.place = async function (j, tapped) {
    if (this.phase === "busy" || !this.g || this.g.over || !this.g.hand) return;
    const g = this.g, deck = this.deck, card = g.hand;
    const fmt = (v) => E.format(v, deck.format);
    const lower = g.line[j - 1];
    const holdEl = this.holdEl, hold = this.hold;
    // Rush moves quicker: the clock is running.
    const sp = this.mode === "rush" ? 0.5 : 1;
    if (this.mode === "rush") g.lives = g.maxLives;
    // A tap sends the tile flying there first; a drag already has it in place.
    this.phase = "busy";
    this.el.dataset.state = "busy";
    if (hold) { hold.tx = this.bx + this.W / 2; if (hold.rungY === null || hold.rungY === undefined) hold.rungY = this.base.gy[j]; hold.onRung = true; hold.still = true; }
    this.kick();
    if (!this.reduce) await wait((tapped ? 170 : 70) * sp);
    this.tone(170, 90, 0.09, "sine");
    buzz(14);
    // It turns over: the number rolls up.
    const res = this.applyMove(j, false);
    this.rememberSeen();
    if (this.onPlaced) this.onPlaced(res);
    const v = holdEl.querySelector(".v");
    holdEl.classList.add("open");
    v.textContent = fmt(card.value);
    fitText(v, MIN_VALUE_PX);
    if (this.reduce) { /* no rolling */ }
    else {
      const from = lower ? lower.card.value : card.value > 0 ? card.value * 0.3 : card.value - 10;
      await roll(v, from === 0 ? card.value * 0.1 : from, card.value, fmt, 420 * sp);
    }
    holdEl.dataset.verdict = res.correct ? "right" : "wrong";
    if (res.correct) { this.tone(660, 90, 0.05); setTimeout(() => this.tone(990, 150, 0.05), 80); buzz(18); }
    else { this.tone(240, 240, 0.07, "triangle", 150); buzz([30, 40, 30]); }
    await wait(this.reduce ? 60 : (res.correct ? 200 : 380) * sp);

    // The real tile takes over from the one in your hand, exactly where it is.
    const hx = hold.x - this.bx, hy = hold.y;
    holdEl.remove();
    this.holdEl = null;
    this.hold = null;
    this.focus = null;
    this.el.dataset.focus = "";
    this.layoutBoard(true);
    const entry = g.line[res.finalIndex], it = this.items.get(entry.card.id);
    it.x = hx; it.y = this.trackH - this.board.scrollTop - (hy - this.by); it.vx = it.vy = 0;
    const finalX = it.tx, finalY = it.ty;
    it.el.style.zIndex = 27;
    if (res.correct) { it.el.classList.add("right"); setTimeout(() => it.el.classList.remove("right"), 950); }
    if (this.reduce) { it.x = finalX; it.y = finalY; }
    else if (!res.correct) {
      // A wrong tile climbs the path to where it belongs, one space at a time.
      const hops = Math.abs(res.finalIndex - j);
      it.free = 620;
      for (let k = 1; k < hops; k++) {
        it.tx = this.W / 2;
        it.ty = this.base.gy[res.finalIndex > j ? j + k : j - k];
        this.kick();
        await wait(Math.min(150, 700 / hops) * sp);
      }
      it.tx = finalX; it.ty = finalY;
    }
    it.free = 0;
    this.kick();
    this.render();
    const lost = this.hearts[g.lives];
    if (!res.correct && lost) { lost.dataset.lost = ""; setTimeout(() => delete lost.dataset.lost, 450); }
    this.updateStatus();
    if (res.correct && g.streak > 0 && g.streak % 5 === 0) this.burst(it, g.streak);
    if (!g.over) this.showFact(entry, res.finalIndex, res.correct, res.finalIndex - j);
    this.say((res.correct ? "Right. " : "Wrong. ") + entry.card.label + ": " + fmt(entry.card.value) + ". " + this.whereText(res.finalIndex));
    this.centre(finalY, true);
    if (!this.reduce) await wait((res.correct ? 170 : 240) * sp);
    it.el.style.zIndex = "";
    if (this.relayout) { this.relayout = false; this.layoutBoard(false); }
    // Rush's time ran out while this tile was landing.
    if (this.interrupt && this.interrupt()) return;

    // Next tile, or the end.
    if (g.over) {
      await wait(this.reduce ? 100 : 400 * sp);
      this.layoutBoard(false);
      this.phase = "idle";
      if (this.mode === "tour") this.finishStop();
      else if (this.mode === "rush") this.rushRound();
      else this.end();
      return;
    }
    this.renderHand(!this.reduce);
    this.phase = "idle";
    this.el.dataset.state = "ready";
    // Keys carry straight on to the next tile; a finger or mouse needs no focus ring.
    if (!this.pointer && this.hand) this.hand.focus({ preventScroll: true });
  };

  /* Every 5 in a row: confetti from the tile and a "5 in a row!" badge. */
  App.prototype.burst = function (it, n) {
    const left = it.tx, bottom = it.ty;
    // The badge floats above the tile, so it never covers the number just revealed.
    const badge = h("span", { class: "ru-burst", text: n + " in a row!", style: "left:" + left + "px;bottom:" + (bottom + TILE_H / 2 + 6) + "px" });
    this.track.append(badge);
    this.streakEl.classList.add("hot");
    setTimeout(() => { badge.remove(); this.streakEl && this.streakEl.classList.remove("hot"); }, 1700);
    this.say(n + " in a row!");
    this.tone(880, 120, 0.05); setTimeout(() => this.tone(1320, 200, 0.05), 110);
    if (this.reduce) return;
    const colors = ["coral", "mint", "violet", "sun", "paper"];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.3, dist = 60 + (i % 4) * 18;
      const bit = h("span", { class: "ru-bit", "data-c": colors[i % colors.length], style: "left:" + left + "px;bottom:" + bottom + "px" });
      this.track.append(bit);
      const anim = bit.animate([
        { transform: "translate(-50%,50%) rotate(0deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + Math.cos(a) * dist + "px), calc(50% + " + -Math.sin(a) * dist + "px)) rotate(" + (180 + i * 40) + "deg)", opacity: 0 }],
        { duration: 800 + (i % 3) * 120, easing: "cubic-bezier(.2,.7,.3,1)" });
      anim.onfinish = () => bit.remove();
    }
  };

  App.prototype.whereText = function (i) {
    const line = this.g.line;
    const below = line[i - 1], above = line[i + 1];
    if (below && above) return "It goes between " + below.card.label + " and " + above.card.label + ".";
    if (below) return "It's the highest so far.";
    return "It's the lowest so far.";
  };

  App.prototype.positionBadge = function () {
    const b = this.badge, it = b && this.items.get(b.dataset.for);
    if (!it) return;
    // On the other side of the road from the tile, pointing at it.
    const tileLeft = it.tx < this.W / 2, w = Math.max(110, Math.floor(this.W / 2 - 26));
    if (b.dataset.side !== (tileLeft ? "right" : "left")) { b.dataset.side = tileLeft ? "right" : "left"; b.style.width = w + "px"; }
    const hh = b.offsetHeight || 60;
    const x = tileLeft ? this.W / 2 + 18 : this.W / 2 - 18 - w;
    const mid = clamp(it.y, hh / 2 + 4, Math.max(hh / 2 + 4, this.trackH - hh / 2 - 4));
    b.style.transform = "translate3d(" + x.toFixed(1) + "px," + (-(mid - hh / 2)).toFixed(1) + "px,0)";
  };

  // ---- the end ---------------------------------------------------------------

  App.prototype.end = function () {
    const g = this.g, deck = this.deck, mode = this.mode, tour = mode === "tour" ? this.tour : null;
    this.el.dataset.state = "over";
    // Nothing is left to place: the tray empties, so no faded tile stays under "Next tile".
    if (this.tray) this.tray.replaceChildren();
    const score = tour ? tour.right : g.score;
    const list = tour ? tour.marks : g.placements.map((p) => p.correct);
    const misses = tour ? tour.misses : this.misses;
    const given = tour ? tour.given : this.challenge;
    // Medals are for classic games: a friend's tiles or a practice round earn none.
    const prev = this.bestAtStart;
    const best = mode === "classic" ? Math.max(prev, g.bestStreak) : g.bestStreak;
    const newBest = mode === "classic" && g.bestStreak > prev && g.bestStreak > 0;
    const medalNow = MEDALS.find(([n]) => best >= n), medalBefore = MEDALS.find(([n]) => prev >= n);
    const newMedal = mode === "classic" && medalNow && (!medalBefore || medalNow[0] > medalBefore[0]) ? medalNow[2] : null;
    let result = null;
    if (mode === "daily") {
      result = { score: g.score, length: this.o.dailyLength, marks: list, deck: deck.id };
      this.st.set("daily:" + this.daily.day, result);
      this.st.del("dailyMoves:" + this.daily.day + ":" + deck.id);
      // Days in a row count puzzles played on their own day.
      const d = this.st.get("dailyDays", { n: 0, last: null });
      if (!this.daily.past && d.last !== this.daily.day) {
        const gap = d.last ? Math.round((Date.parse(this.daily.day + "T00:00:00Z") - Date.parse(d.last + "T00:00:00Z")) / 86400000) : 99;
        const n = gap === 1 ? d.n + 1 : 1;
        this.st.set("dailyDays", { n: n, last: this.daily.day, best: Math.max(d.best || 0, d.n || 0, n) });
      }
    }
    // The game is finished, so there is nothing left to carry on.
    if (mode === "classic" || (tour && !given)) this.st.del("carry");
    if (typeof this.o.onGameOver === "function") {
      try { this.o.onGameOver({ deck: deck.id, mode: mode, daily: mode === "daily", score: score, bestStreak: g.bestStreak, placements: g.placements.slice(), outcome: g.outcome }); }
      catch (err) { console.error(err); }
    }
    const perfect = mode === "daily" && g.score === this.o.dailyLength;
    const finished = tour && g.lives > 0 && tour.at >= tour.stops.length;
    const tourBest = tour && !given && score > tour.startedBest && score > 0;
    const won = given && score > given.score;
    const title = mode === "daily" ? g.score + " of " + this.o.dailyLength : mode === "practice" ? g.score + " of " + g.length : score + " right";
    const words = [];
    if (given) words.push(won ? "You beat your friend's " + given.score + "!" : score === given.score ? "You tied with your friend on " + score + "." : "Your friend got " + given.score + ".");
    if (tour) words.push(finished ? "You finished the tour!" : "You reached stop " + tour.at + " of " + tour.stops.length + ".");
    if (tourBest && tour.startedBest) words.push("New best (was " + tour.startedBest + ").");
    if (mode === "practice") words.push(g.score === g.length ? "You got them all. They move to Got it now." : "The others stay in your notebook.");
    if (perfect) words.push("Perfect! Every tile in the right place.");
    else if (g.outcome === "deck" && !tour) words.push("You placed every tile.");
    if (newBest) words.push("New best: " + g.bestStreak + " in a row" + (prev ? " (was " + prev + ")." : "."));
    else if (mode === "classic" && g.bestStreak) words.push("Most in a row: " + g.bestStreak + ". Your best: " + best + ".");
    else if (mode === "daily" && !perfect && g.bestStreak > 1) words.push("Most in a row: " + g.bestStreak + ".");
    if (newMedal) words.push("You earned the " + newMedal.toLowerCase() + " medal.");
    const art = newBest || perfect || finished || won || tourBest ? "trophy" : score >= 5 ? "medal" : "flag";
    // The tile missed by the most: the surprise is the reason to play.
    const miss = misses.slice().sort((a, b) => b.places - a.places)[0];
    let lesson = null;
    if (miss) {
      const fmt = (v) => E.format(v, miss.deck.format), by = miss.low ? miss.upper : miss.lower;
      const tail = (by ? "You put it " + (miss.low ? "below " : "above ") + by.label + " (" + fmt(by.value) + "), " : "You were ") +
        plural(miss.places, "place", "places") + " too " + (miss.low ? "low." : "high.");
      lesson = h("div", { class: "ru-got" },
        h("span", { class: "lb", text: "The one that got you" }),
        h("span", { class: "nm" }, miss.card.label + ": ", h("b", { text: fmt(miss.card.value) })),
        h("p", { text: (miss.card.fact || (miss.card.detail ? miss.card.detail + "." : "")) + " " + tail }));
    } else {
      const close = E.closestCall(g);
      if (close) lesson = h("div", { class: "ru-got ok" }, h("span", { class: "lb", text: "Your closest call" }), h("span", { class: "nm" }, close.label + ": ", h("b", { text: E.format(close.value, deck.format) })));
    }
    // What the buttons do depends on what you just played.
    const button = (cls, text, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: text, "data-act": act, onclick: fn });
    const shareBtn = (cls, text) => { const data = this.shareFor(score, list); return button(cls, text, "share", (e) => this.share(data, e.currentTarget)); };
    const main = mode === "daily" ? shareBtn(" ru-btn-primary", "Share")
      : mode === "practice" ? button(" ru-btn-primary", "Back to notebook", "notebook-back", () => this.notebook())
      : given ? shareBtn(" ru-btn-primary", "Challenge back")
      : tour ? button(" ru-btn-primary", "Play again", "again", () => this.startTour())
      : button(" ru-btn-primary", "Play again", "again", () => this.start(deck, false));
    const panel = h("section", { class: "ru-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      h("div", { class: "ru-end-head" },
        h("div", { class: "ru-end-art", "data-art": art }, endArt(art)),
        h("div", null,
          h("h2", { id: "ru-end-title", text: title }),
          words.length ? h("p", { class: "ru-end-sub", text: words.join(" ") }) : null)),
      list.length ? marks(list) : null,
      lesson,
      h("div", { class: "ru-actions" }, main,
        h("div", { class: "ru-actions-row" },
          mode === "classic" || (tour && !given) ? shareBtn("", "Challenge") : null,
          mode === "daily" && this.daily.past ? button("", "Past puzzles", "archive", () => this.archive()) : null,
          button("", "See path", "path", () => this.seePath(dim)),
          button("", "Home", "home", () => this.home()))),
      mode === "daily" && !this.daily.past ? h("div", { class: "ru-next" }, h("span", { text: "Next daily puzzle" }), h("b", { text: "in " + hoursLeft(E.msToNextDay()) })) : null,
      this.endExtras ? this.endExtras(mode) : null);
    if (this.note) this.note("end", mode, null, score);
    this.overlay(panel, () => this.home(), true);
    const dim = panel.parentElement;
    if (this.gameDone) this.gameDone(mode);
    this.say(title + ".");
  };

  // The panel steps aside so you can look at what you built, tile details and all.
  App.prototype.seePath = function (dim) {
    dim.hidden = true;
    this.tray.replaceChildren(h("button", { class: "ru-btn ru-btn-primary ru-back", type: "button", text: "Back to results", "data-act": "back",
      onclick: () => { dim.hidden = false; this.tray.replaceChildren(); const first = dim.querySelector("button"); if (first) first.focus({ preventScroll: true }); } }));
    const b = this.tray.querySelector("button");
    if (b) b.focus({ preventScroll: true });
  };

  /* The drawing beside the score: a trophy for a new best streak or a perfect
   * puzzle, a medal for 5 or more, a flag otherwise. */
  function endArt(kind) {
    const g = s("svg", { viewBox: "0 0 64 72", "aria-hidden": "true" });
    const add = (tag, a) => g.appendChild(s(tag, a));
    const cx = 32;
    if (kind === "trophy") {
      add("rect", { class: "base", x: cx - 19, y: 58, width: 38, height: 11, rx: 3 });
      add("rect", { class: "paper", x: cx - 9, y: 46, width: 18, height: 13, rx: 2 });
      add("path", { class: "line", d: "M" + (cx - 17) + " 12h-9a9 9 0 0 0 10 16M" + (cx + 17) + " 12h9a9 9 0 0 1-10 16" });
      add("path", { class: "paper", d: "M" + (cx - 17) + " 5h34v18a17 17 0 0 1-34 0z" });
      add("path", { class: "coral", d: star(cx, 21, 9) });
    } else if (kind === "medal") {
      add("path", { class: "violet", d: "M" + (cx - 14) + " 3h12l8 22H" + (cx - 6) + "zM" + (cx + 14) + " 3H" + (cx + 2) + "l-8 22h12z" });
      add("circle", { class: "sun", cx: cx, cy: 46, r: 22 });
      add("circle", { class: "paper", cx: cx, cy: 46, r: 13 });
      add("path", { class: "coral", d: star(cx, 46, 7) });
    } else {
      add("path", { class: "line", d: "M" + (cx - 12) + " 66V6" });
      add("path", { class: "coral", d: "M" + (cx - 12) + " 7h34l-8 10 8 10h-34z" });
      add("rect", { class: "base", x: cx - 24, y: 60, width: 24, height: 9, rx: 3 });
    }
    return g;
  }
  function star(cx, cy, r) {
    const q = r * 0.32;
    return "M" + cx + " " + (cy - r) + "L" + (cx + q) + " " + (cy - q) + "L" + (cx + r) + " " + cy + "L" + (cx + q) + " " + (cy + q) +
      "L" + cx + " " + (cy + r) + "L" + (cx - q) + " " + (cy + q) + "L" + (cx - r) + " " + cy + "L" + (cx - q) + " " + (cy - q) + "Z";
  }

  // ---- sharing: a picture of your path, your score and a way in -------------------

  App.prototype.shareLink = function () {
    if (this.o.shareUrl !== undefined) return this.o.shareUrl || "";
    return /^https?:$/.test(location.protocol) ? location.origin + location.pathname : "";
  };
  const tickRow = (list) => list.map((x) => (x ? "✓" : "✗")).join("");
  // A link to today's puzzle opens straight into it (his pick, 8 Nov 2026).
  App.prototype.dailyShare = function (no, deck, r) {
    const base = this.shareLink();
    return { kind: "daily", link: base ? base + "?p=today" : "", heading: this.o.title + " No. " + no, name: deck.name, score: r.score + " of " + r.length, marks: r.marks,
      text: this.o.title + " No. " + no + " · " + deck.name + "\n" + tickRow(r.marks) + "  " + r.score + "/" + r.length };
  };
  // What a finished game shares. Anything but a daily carries its own tiles, so the
  // link gives a friend the same game.
  App.prototype.shareFor = function (score, list) {
    const tour = this.mode === "tour" ? this.tour : null, g = this.g, deck = this.deck;
    if (this.mode === "daily") return this.dailyShare(this.daily.no, deck, { score: g.score, length: this.o.dailyLength, marks: list });
    const name = tour ? "World Tour" : deck.name;
    const stops = tour ? tour.played : [{ deck: deck, order: g.dealt.slice() }];
    const base = this.shareLink();
    let link = "";
    if (base) { const u = new URL(base, location.href); u.searchParams.set("c", this.challengeCode(score, this.lvl, stops)); link = u.href; }
    return { heading: this.o.title, name: name, score: score + " right", marks: list, link: link, ask: "Same tiles for you. Can you beat me?",
      text: this.o.title + " · " + name + "\n" + score + " right\n" + tickRow(list) };
  };

  // The share picture, drawn in the game's own look. Also makes the link preview.
  function drawShare(canvas, data) {
    const W = canvas.width = 1200, H = canvas.height = 630, x = canvas.getContext("2d");
    const ink = "#1B1530", font = (w, px) => w + " " + px + 'px Rubik, system-ui, sans-serif';
    const box = (l, t, w, hh, r, fill, line) => {
      x.beginPath();
      x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
      x.fillStyle = fill; x.fill();
      if (line) { x.lineWidth = line; x.strokeStyle = ink; x.stroke(); }
    };
    x.fillStyle = "#FFD23F"; x.fillRect(0, 0, W, H);
    x.lineWidth = 20; x.strokeStyle = ink; x.strokeRect(10, 10, W - 20, H - 20);
    x.fillStyle = ink; x.textBaseline = "alphabetic";
    // The mark (his pick C): a white tile over a yellow tile on violet, before the name.
    const u = 70 / 96, mx = 68, my = 66;
    box(mx, my, 96 * u, 96 * u, 22 * u, "#5A3FE0");
    box(mx + 16 * u, my + 18 * u, 64 * u, 22 * u, 8 * u, "#FFFFFF");
    box(mx + 37 * u, my + 45 * u, 22 * u, 34 * u, 8 * u, "#FFD23F");
    x.fillStyle = ink;
    x.font = font(800, 62); x.fillText(data.heading, 158, 122, 560);
    x.font = font(700, 44); x.fillText(data.name, 68, 396, 620);
    x.font = font(800, 150); x.fillText(data.score, 62, 530, 650);
    // the path: a road up the right, a tile either side for each answer
    const m = data.marks.slice(0, 12), cx = 930, rows = Math.max(1, m.length), top = 62, room = H - 124, step = Math.min(76, room / rows);
    x.lineCap = "round"; x.lineWidth = 16; x.strokeStyle = ink; x.beginPath(); x.moveTo(cx, 26); x.lineTo(cx, H - 26); x.stroke();
    x.setLineDash([10, 13]); x.lineWidth = 3; x.strokeStyle = "#FFFFFF"; x.beginPath(); x.moveTo(cx, 26); x.lineTo(cx, H - 26); x.stroke(); x.setLineDash([]);
    m.forEach((ok, i) => {
      const yy = top + room - (i + 1) * step + (step - Math.min(54, step - 10)) / 2, hh = Math.min(54, step - 10);
      box(i % 2 ? cx + 20 : cx - 20 - 170, yy + 5, 170, hh, 13, ink);
      box(i % 2 ? cx + 14 : cx - 14 - 170, yy, 170, hh, 13, ok ? "#FFFFFF" : "#FF7A6B", 5);
    });
  }

  App.prototype.share = async function (data, btn) {
    if (this.note) this.note("share", null, data.kind || this.mode);
    const old = btn.textContent, link = data.link !== undefined ? data.link : this.shareLink();
    const text = data.text + (link ? "\n" + (data.ask || "Can you beat me?") + " " + link : "");
    const copied = async () => { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; setTimeout(() => { btn.textContent = old; }, 2000); };
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) {
        let files = null;
        try {
          if (document.fonts && document.fonts.load) await document.fonts.load('800 62px Rubik');
          const canvas = document.createElement("canvas");
          drawShare(canvas, data);
          const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
          const file = blob && new File([blob], "triviw.png", { type: "image/png" });
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) files = [file];
        } catch (err) { /* share the words alone */ }
        await navigator.share(files ? { text: text, files: files } : { text: text });
      } else await copied();
    } catch (err) {
      // Closing the share sheet is fine; a sheet that can't open still shouldn't leave the button dead.
      if (err && err.name === "AbortError") return;
      try { await copied(); } catch (e) { btn.textContent = "Couldn't share"; setTimeout(() => { btn.textContent = old; }, 2000); }
    }
  };

  // ---- overlays: details and the rules -----------------------------------------------

  App.prototype.overlay = function (content, onClose, stay) {
    this.closeOverlay && this.closeOverlay();
    const prev = document.activeElement;
    const dim = h("div", { class: "ru-overlay", onclick: (e) => { if (e.target === dim && !stay) close(); } }, content);
    const close = () => {
      dim.remove();
      this.closeOverlay = null;
      if (onClose) onClose();
      else if (prev && prev.focus) prev.focus({ preventScroll: true });
    };
    this.el.append(dim);
    this.closeOverlay = stay ? null : close;
    const first = content.querySelector("button, a");
    if (first) first.focus({ preventScroll: true });
    return close;
  };

  App.prototype.showDetail = function (entry, inDeck) {
    const deck = inDeck || this.deck, card = entry.card, line = this.g ? this.g.line : [], i = line.indexOf(entry);
    const f = Object.assign({}, deck.format);
    f.compactFrom = Math.max(f.compactFrom === null ? Infinity : f.compactFrom || 1000, 1e6);
    f.sig = Math.max(f.sig || 3, 4);
    const say = (e) => e.card.label + " (" + E.format(e.card.value, deck.format) + ")";
    const above = i >= 0 ? line[i + 1] : null, below = i >= 0 ? line[i - 1] : null, src = card.source ? sourceName(card.source) : "";
    let close;
    const panel = h("section", { class: "ru-detail", role: "dialog", "aria-modal": "true", "aria-label": card.label },
      h("button", { class: "ru-plain ru-detail-x", type: "button", "aria-label": "Close", onclick: () => close() }, icon(CROSS, 20, "currentColor", 3)),
      h("h3", { text: card.label }),
      h("div", { class: "big", text: E.format(card.value, f) }),
      h("div", { class: "prop", text: deck.property || deck.name }),
      card.detail ? h("p", { text: card.detail.replace(/\.?$/, ".") }) : null,
      card.fact ? h("p", { class: "ru-detail-fact", text: card.fact }) : null,
      above || below ? h("div", { class: "ru-where" },
        above ? h("div", null, h("span", { text: "Above it: " }), h("b", { text: say(above) })) : null,
        below ? h("div", null, h("span", { text: "Below it: " }), h("b", { text: say(below) })) : null) : null,
      h("div", { class: "ru-detail-foot" },
        src ? h("a", { href: card.source, target: "_blank", rel: "noopener noreferrer" }, "Source: " + src, icon("M7 17L17 7M9 7h8v8", 16, "currentColor", 2.6)) : null,
        this.o.reportEmail ? h("button", { class: "ru-link", type: "button", "data-act": "report", text: "Report a mistake", onclick: () => this.report(card, deck, panel, () => close()) }) : null));
    close = this.overlay(panel, null, false);
  };

  /* Report a mistake: what is wrong, a note, then the player's own email app
   * opens with the report written. Nothing is sent from here. */
  App.prototype.report = function (card, deck, panel, close) {
    const kinds = ["The number", "The name or description", "The fact", "The source link", "Something else"];
    let kind = "";
    const send = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send-report", text: "Write the email", disabled: true });
    const picks = kinds.map((k) => h("button", { class: "ru-pick", type: "button", role: "radio", "aria-checked": "false", text: k,
      onclick: (e) => { kind = k; picks.forEach((b) => b.setAttribute("aria-checked", String(b === e.currentTarget))); send.disabled = false; } }));
    const note = h("textarea", { class: "ru-textarea", rows: "3", maxlength: "600", "aria-label": "What should it say? (optional)", placeholder: "What should it say? A link helps. (optional)" });
    const after = h("p", { class: "ru-small", role: "status" });
    const text = () => [
      "Tile: " + card.label + " (" + card.id + ")",
      "Category: " + deck.name + " (" + deck.id + ")",
      "Shown as: " + E.format(card.value, deck.format) + " (" + card.value + ")",
      card.source ? "Source: " + card.source : "",
      "What's wrong: " + kind,
      note.value.trim() ? "Note: " + note.value.trim() : ""
    ].filter(Boolean).join("\n") + "\n\n" + this.o.title + " " + VERSION;
    send.addEventListener("click", () => {
      const href = "mailto:" + this.o.reportEmail + "?subject=" + encodeURIComponent(this.o.title + " mistake: " + card.label) + "&body=" + encodeURIComponent(text());
      const a = h("a", { href: href, style: "display:none" });
      this.el.append(a); a.click(); a.remove();
      after.replaceChildren("Your email app should open with the report written; send it from there. If nothing opened, copy the report and email it to " + this.o.reportEmail + ". ",
        h("button", { class: "ru-link", type: "button", "data-act": "copy-report", text: "Copy the report",
          onclick: async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text()); b.textContent = "Copied"; } catch (err) { b.textContent = "Couldn't copy"; } } }));
    });
    panel.replaceChildren(
      h("button", { class: "ru-plain ru-detail-x", type: "button", "aria-label": "Close", onclick: close }, icon(CROSS, 20, "currentColor", 3)),
      h("h3", { text: "Report a mistake" }),
      h("p", { class: "prop", text: card.label + ", " + E.format(card.value, deck.format) }),
      h("div", { class: "ru-picks", role: "radiogroup", "aria-label": "What's wrong?" }, picks),
      note, send, after);
    picks[0].focus({ preventScroll: true });
  };

  App.prototype.showHints = function (general) {
    if (!this.track && !general) return;
    this.closeOverlay && this.closeOverlay();
    const top = this.track ? this.deck.top || "Highest" : "Highest", wide = this.el.clientWidth >= 900;
    const step = (n, strong, rest) => h("li", null, h("span", { class: "ru-num", text: String(n) }), h("span", null, h("b", { text: strong }), rest));
    const got = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Got it", onclick: () => close() });
    const card = h("div", { class: "ru-hints-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-hints-title" },
      h("h2", { id: "ru-hints-title", text: "How to play" }),
      h("ol", null,
        step(1, wide ? "Drag the tile" : "Pull the tile up.", wide ? " to the space where it belongs, or click a +." : " It sticks to the nearest space. Let go to place it, or tap a +."),
        step(2, top + " goes at the top.", " A wrong tile costs a heart and moves to where it belongs."),
        step(3, "Tap any tile on the path", " to read about it.")),
      wide ? h("p", { class: "ru-keys", text: "Keys: arrows to choose a space, Enter to place it." }) : null,
      got);
    const close = this.overlay(card, null, false);
    got.focus({ preventScroll: true });
  };

  // ---- public ------------------------------------------------------------------

  root.RankUp = root.Triviw = {
    version: VERSION,
    // For src/more.js (the extra ways to play, Friends, saved progress): the app and its helpers.
    _: { App: App, h: h, s: s, icon: icon, plural: plural, label: label, pageHead: pageHead, roundButton: roundButton, marks: marks, bars: bars,
      PATH: PATH, TICK: TICK, CROSS: CROSS, LEVEL_NAMES: LEVEL_NAMES, LEVEL_TEXT: LEVEL_TEXT, buzz: buzz, wait: wait, clamp: clamp, hoursLeft: hoursLeft, levelBars: levelBars, endArt: endArt, MEDALS: MEDALS, hoursLeftFn: hoursLeft },
    fitText: fitText,
    spring: spring,
    icons: ICONS,
    drawShare: drawShare,
    sourceName: sourceName,
    MIN_VALUE_PX: MIN_VALUE_PX,
    mount(el, opts) {
      if (!el) throw new Error("Triviw.mount: no element");
      const app = new App(el, opts);
      return { home: () => app.home(), play: (id, daily) => { const d = app.decks.find((x) => x.id === id); if (d) app.start(d, !!daily); } };
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Triviw — the streak fire (8 Nov 2026). Load after ui.js, before more.js.
 *
 * His brief: no face; character comes from movement, many small motions, extremely
 * polished, in the range of the best streak fires (docs/FIRE-BRIEF.md). Every layer runs
 * on its own clock (durations that never line up), and small gestures come at random,
 * so it never visibly loops. Transform and opacity only.
 *
 *   const f = Triviw.Flame.create({ size: 160, state: "lit" });   // lit, dozing, frozen, broken
 *   el.append(f.el);
 *   f.set("dozing");        // posture, colour and tempo change smoothly
 *   await f.extend();       // the day's celebration: crouch, launch, settle, sparks
 *   await f.milestone();    // bigger: longer crouch, a colour wipe, a double burst
 *   await f.freeze();       // ice grows from the base and the flame slows to a stop
 *   await f.thaw();         // the ice cracks and falls away, the flame relights
 *   f.destroy();            // stops its timers
 *   Triviw.Flame.icon(state, size)   // a light copy for small places: CSS only, no timers
 */
(function (root) {
  "use strict";
  const T = root.Triviw;
  if (!T) throw new Error("Triviw: load ui.js before flame.js");
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  const SHAPES = {
    outer: "M100 222C54 222 34 192 36 160C38 130 56 112 66 90C70 106 78 114 86 118C82 94 90 66 108 42C112 66 128 82 140 100C152 116 166 134 164 166C162 198 142 222 100 222Z",
    mid: "M100 216C66 216 52 194 54 170C56 148 70 136 76 120C80 132 86 138 92 140C90 122 96 100 110 82C114 100 126 112 134 126C142 138 150 152 148 174C146 198 130 216 100 216Z",
    inner: "M100 211C76 211 66 196 68 178C70 162 80 154 85 142C89 152 94 156 99 157C99 143 104 128 113 116C118 132 127 142 131 154C135 165 137 176 135 188C133 202 121 211 100 211Z",
    core: "M100 206C86 206 80 197 81 186C82 177 88 171 91 164C94 170 97 172 100 172C101 164 104 156 109 150C112 160 117 166 119 173C121 180 121 187 119 194C117 201 110 206 100 206Z",
    tl: "M60 124C47 105 47 84 56 64C60 84 70 97 86 106Z",
    tr: "M144 118C157 101 161 80 154 58C148 78 136 91 120 99Z",
    tt: "M97 80C90 56 95 30 112 8C112 31 121 50 131 72Z",
    shine: "M58 170C57 152 64 139 71 129"
  };
  const PALETTES = {
    lit: ["#FF4D2E", "#FF8A1F", "#FFA21F", "#FFD23F", "#FFF4B8", "#FFB547"],
    dozing: ["#C3BBD3", "#D3CCE0", "#DAD4E5", "#E7E3EF", "#F5F3F9", "#D9D3E4"],
    frozen: ["#3D8BFF", "#5FB6FF", "#8FD2FF", "#B9E4FF", "#E6F6FF", "#7CCBFF"],
    broken: ["#8E879F", "#A7A0B6", "#B9B3C6", "#CFCADA", "#E3E0EA", "#B8B2C6"]
  };
  const EMBER_COLORS = ["#FFB627", "#FF7A1F", "#FFE066"];

  function el(tag, attrs, kids) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    (kids || []).forEach((c) => c && n.appendChild(c));
    return n;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  // Effects scale and turn about their own centre, not the picture's corner.
  function own(n) { n.style.transformBox = "fill-box"; n.style.transformOrigin = "center"; return n; }
  const reduced = () => root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function build(k, lite) {
    const g = (cls, kids, extra) => el("g", Object.assign({ class: cls }, extra || {}), kids);
    const path = (d, cls, fill) => el("path", { d: d, class: cls || "", fill: fill });
    const defs = el("defs", null, [
      el("linearGradient", { id: "fo" + k, x1: "0", y1: "0", x2: "0", y2: "1" }, [el("stop", { offset: "0", class: "s1" }), el("stop", { offset: "1", class: "s2" })]),
      el("radialGradient", { id: "fg" + k, cx: "50%", cy: "72%", r: "55%" }, [el("stop", { offset: "0", class: "g1" }), el("stop", { offset: "1", class: "g2" })]),
      el("clipPath", { id: "fc" + k }, [el("rect", { class: "fl-cliprect", x: "0", y: "0", width: "200", height: "240" })]),
      el("clipPath", { id: "fb" + k }, [path(SHAPES.outer)])
    ]);
    const outerFill = "url(#fo" + k + ")";
    const body = g("fl-body", [
      g("fl-t fl-tl", [path(SHAPES.tl, "", outerFill)]),
      g("fl-t fl-tr", [path(SHAPES.tr, "", outerFill)]),
      g("fl-t fl-tt", [path(SHAPES.tt, "", outerFill)]),
      g("fl-outer", [path(SHAPES.outer, "", outerFill)]),
      g("fl-mid", [path(SHAPES.mid, "p-mid")]),
      g("fl-inner", [path(SHAPES.inner, "p-inner")]),
      g("fl-core", [path(SHAPES.core, "p-core")]),
      el("path", { d: SHAPES.shine, class: "fl-shine", fill: "none", stroke: "#FFFFFF", "stroke-width": "6", "stroke-linecap": "round" })
    ]);
    // The ice: a pale copy of the body, grown from the base by a rising clip, with crystals and a glint.
    const ice = g("fl-ice", [
      g("", [
        path(SHAPES.outer, "", "#BFE6FF"),
        path(SHAPES.mid, "", "#D8F0FF"),
        el("path", { d: "M62 140l20-20M58 162l10-10M140 132l-14 14M128 196l12-12M80 200l-8-8", stroke: "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", fill: "none", opacity: ".8" }),
        g("", [el("rect", { class: "fl-glint", x: "-90", y: "0", width: "56", height: "240", fill: "#FFFFFF", opacity: ".6" })], { "clip-path": "url(#fb" + k + ")" })
      ], { "clip-path": "url(#fc" + k + ")" })
    ]);
    const svg = el("svg", { viewBox: "0 0 200 240", class: "fl-svg", "aria-hidden": "true", focusable: "false" }, [
      defs,
      g("fl-scene", [
        el("ellipse", { class: "fl-glow", cx: "100", cy: "172", rx: "100", ry: "74", fill: "url(#fg" + k + ")" }),
        el("ellipse", { class: "fl-shadow", cx: "100", cy: "226", rx: "48", ry: "7", fill: "#17122B" }),
        g("fl-gesture", [g("fl-root", [g("fl-breath", [g("fl-wobble", [body])])])]),
        ice,
        lite ? null : g("fl-heat", [
          el("path", { class: "fl-h fl-h1", d: "M104 36c-5-6 5-10 0-16s5-10 0-16", fill: "none", "stroke-width": "2.4", "stroke-linecap": "round" }),
          el("path", { class: "fl-h fl-h2", d: "M118 48c-4-5 4-8 0-13s4-8 0-13", fill: "none", "stroke-width": "2", "stroke-linecap": "round" })]),
        g("fl-fx")
      ])
    ]);
    return svg;
  }

  function create(o) {
    o = o || {};
    const k = "f" + (++uid), size = o.size || 120, lite = !!o.lite;
    const wrap = document.createElement("span");
    wrap.className = "ru-flame" + (lite ? " lite" : "");
    wrap.style.width = size + "px";
    wrap.style.height = Math.round(size * 1.2) + "px";
    const svg = build(k, lite);
    wrap.appendChild(svg);
    const q = (s) => svg.querySelector(s);
    const fx = q(".fl-fx"), gesture = q(".fl-gesture"), scene = q(".fl-scene"), tt = q(".fl-tt"), clip = q(".fl-cliprect");
    let state = null, timers = [], alive = true, busy = false;
    const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter((x) => x !== t); if (alive) fn(); }, ms); timers.push(t); return t; };
    const anim = (node, frames, opts) => (node && node.animate && !reduced() ? node.animate(frames, opts) : null);
    const done = (a) => (a ? a.finished.catch(() => {}) : Promise.resolve());

    function paint(name) {
      const p = PALETTES[name] || PALETTES.lit;
      wrap.style.setProperty("--fl-o1", p[0]); wrap.style.setProperty("--fl-o2", p[1]);
      wrap.style.setProperty("--fl-m", p[2]); wrap.style.setProperty("--fl-i", p[3]);
      wrap.style.setProperty("--fl-c", p[4]); wrap.style.setProperty("--fl-g", p[5]);
    }

    // ---- small things that happen now and then -----------------------------------------
    function ember(big) {
      if (!fx.isConnected) return;
      const r = big ? rnd(2.6, 3.6) : [1.4, 2, 2.6][Math.floor(Math.random() * 3)];
      const x = rnd(70, 130), y = rnd(70, 120);
      const c = own(el("circle", { cx: String(x), cy: String(y), r: String(r), fill: EMBER_COLORS[Math.floor(Math.random() * 3)] }));
      fx.appendChild(c);
      const dx = rnd(-10, 10), h = rnd(26, 46), dur = rnd(1200, 2200);
      const a = anim(c, [
        { transform: "translate(0,0) scale(1)", opacity: 0 },
        { transform: "translate(" + (dx * 0.4) + "px," + (-h * 0.3) + "px) scale(1)", opacity: 1, offset: 0.15 },
        { transform: "translate(" + (-dx * 0.5) + "px," + (-h * 0.65) + "px) scale(.7)", opacity: 0.9, offset: 0.6 },
        { transform: "translate(" + dx + "px," + (-h) + "px) scale(.2)", opacity: 0 }], { duration: dur, easing: "cubic-bezier(.2,.6,.4,1)" });
      if (a) a.onfinish = () => c.remove(); else c.remove();
    }
    // A small tip pinches off the top and rises away.
    function pinch() {
      if (!fx.isConnected) return;
      const d = own(el("path", { d: "M112 22c-3-7 0-13 4-18c0 6 3 10 2 15c-1 3-4 5-6 3z", fill: "var(--fl-o2)" }));
      fx.appendChild(d);
      const a = anim(d, [{ transform: "translate(0,0) scale(1)", opacity: 0.95 }, { transform: "translate(" + rnd(-3, 4) + "px,-16px) scale(.3)", opacity: 0 }], { duration: 640, easing: "ease-out" });
      if (a) a.onfinish = () => d.remove(); else d.remove();
    }
    // A gesture now and then: a stretch with a crouch first, a double flick, or a lean.
    function gestureOnce() {
      if (busy) return;
      const pick = Math.random();
      if (pick < 0.4) {
        anim(gesture, [{ transform: "scale(1,1)" }, { transform: "scale(1.06,.9)", offset: 0.22 }, { transform: "scale(.95,1.12)", offset: 0.5 }, { transform: "scale(1.02,.98)", offset: 0.78 }, { transform: "scale(1,1)" }], { duration: 760, easing: "ease-in-out" });
      } else if (pick < 0.7) {
        anim(tt, [{ transform: "scale(1,1)" }, { transform: "scale(.9,1.32) rotate(5deg)", offset: 0.25 }, { transform: "scale(1,.9)", offset: 0.5 }, { transform: "scale(.92,1.28) rotate(-4deg)", offset: 0.75 }, { transform: "scale(1,1)" }], { duration: 620, easing: "ease-in-out", composite: "add" });
        ember(true);
      } else {
        const side = Math.random() < 0.5 ? -1 : 1;
        anim(gesture, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + (side * 6) + "deg) scale(1.02,.98)", offset: 0.45 }, { transform: "rotate(" + (-side * 1.5) + "deg)", offset: 0.8 }, { transform: "rotate(0deg)" }], { duration: 1100, easing: "ease-in-out" });
      }
    }
    // At risk (late and not played): the flame dips now and then.
    function dip() {
      anim(q(".fl-wobble"), [{ opacity: 1, transform: "scale(1,1)" }, { opacity: 0.68, transform: "scale(.97,.9)", offset: 0.4 }, { opacity: 1, transform: "scale(1,1)" }], { duration: 260, easing: "ease-in-out" });
    }
    function loop() {
      timers.forEach(clearTimeout); timers = [];
      if (lite || reduced()) return;
      const s = state;
      if (s === "lit") {
        (function e() { ember(); later(e, rnd(600, 1800)); })();
        (function p() { later(() => { pinch(); p(); }, rnd(4000, 9000)); })();
        (function gst() { later(() => { gestureOnce(); gst(); }, rnd(6000, 12000)); })();
      } else if (s === "frozen") {
        (function tw() { later(() => { twinkle(); tw(); }, rnd(1200, 2600)); })();
      } else if (s === "dozing" || s === "risk") {
        (function e() { later(() => { ember(); e(); }, rnd(3500, 7000)); })();
        if (s === "risk") (function d() { later(() => { dip(); d(); }, rnd(1800, 4200)); })();
      }
    }

    function set(name) {
      if (name === state) return api;
      state = name;
      wrap.dataset.state = name;
      paint(name === "risk" ? "dozing" : name);
      if (name === "frozen") { clip.setAttribute("y", "0"); if (!deco.firstChild) [[28, 92, 10, 0], [174, 70, 12, 0], [180, 168, 8, 0], [20, 176, 9, 0], [100, -2, 8, 0]].forEach((f) => flake(f[0], f[1], f[2], f[3])); }
      else { clip.setAttribute("y", "240"); clearDeco(); }
      loop();
      return api;
    }

    function burst(n, spread, colors) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2), dist = spread * rnd(0.7, 1.15);
        const s = own(el("circle", { cx: "100", cy: "140", r: String(rnd(2.4, 4.6)), fill: (colors || EMBER_COLORS)[i % (colors || EMBER_COLORS).length] }));
        fx.appendChild(s);
        const x = Math.cos(a) * dist, y = Math.sin(a) * dist * 0.9 - 20;
        const an = anim(s, [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + x + "px," + y + "px) scale(.4)", opacity: 0 }], { duration: rnd(480, 640), delay: i * 15, easing: "cubic-bezier(.15,.7,.3,1)", fill: "backwards" });
        if (an) an.onfinish = () => s.remove(); else s.remove();
      }
      const ring = own(el("circle", { cx: "100", cy: "140", r: "60", fill: "none", stroke: (colors || EMBER_COLORS)[0], "stroke-width": "4" }));
      fx.appendChild(ring);
      const ra = anim(ring, [{ transform: "scale(.6)", opacity: 0.9 }, { transform: "scale(1.6)", opacity: 0 }], { duration: 560, easing: "ease-out" });
      if (ra) ra.onfinish = () => ring.remove(); else ring.remove();
    }

    // The day's celebration: crouch, launch with overshoot, settle, sparks, the camera breathes.
    async function extend(big) {
      if (state !== "lit") set("lit");
      if (reduced()) return;
      busy = true;
      const crouch = big ? 400 : 180;
      await done(anim(gesture, [{ transform: "scale(1,1)" }, { transform: "scale(1.12,.82)" }], { duration: crouch, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" }));
      anim(scene, [{ transform: "scale(1)" }, { transform: "scale(1.06)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 900, easing: "ease-out" });
      burst(big ? 14 : 12, big ? 88 : 72);
      if (big) later(() => burst(12, 110, ["#FFD23F", "#FFFFFF", "#FF8A1F"]), 220);
      for (let i = 0; i < 5; i++) later(() => ember(true), i * 70);
      await done(anim(gesture, [{ transform: "scale(1.12,.82)" }, { transform: "scale(1.35,1.35)" }], { duration: 260, easing: "cubic-bezier(.2,1.6,.4,1)", fill: "forwards" }));
      await done(anim(gesture, [{ transform: "scale(1.35,1.35)" }, { transform: "scale(.94,.94)", offset: 0.35 }, { transform: "scale(1.04,1.04)", offset: 0.7 }, { transform: "scale(1,1)" }], { duration: 620, easing: "ease-out" }));
      gesture.getAnimations && gesture.getAnimations().forEach((a) => a.cancel());
      busy = false;
    }
    async function milestone() {
      if (reduced()) { set("lit"); return; }
      // A bright wipe climbs the body first.
      const wipe = el("rect", { x: "0", y: "240", width: "200", height: "240", fill: "#FFF4B8", opacity: ".55" });
      const holder = el("g", { "clip-path": "url(#fb" + k + ")" }, [wipe]);
      q(".fl-body").appendChild(holder);
      anim(wipe, [{ transform: "translateY(0)" }, { transform: "translateY(-260px)" }], { duration: 700, easing: "ease-in-out", fill: "forwards" });
      later(() => holder.remove(), 760);
      await extend(true);
    }
    // Snowflakes that spin in around the ice and stay while it's frozen; twinkles on the ice.
    function flake(x, y, r, delay) {
      const arms = [0, 60, 120].map((a) => el("path", { transform: "rotate(" + a + ")", d: "M0 -" + r + "V" + r + "M-" + (r * 0.36) + " -" + (r * 0.7) + "L0 -" + (r * 0.4) + "L" + (r * 0.36) + " -" + (r * 0.7) + "M-" + (r * 0.36) + " " + (r * 0.7) + "L0 " + (r * 0.4) + "L" + (r * 0.36) + " " + (r * 0.7) }));
      const inner = own(el("g", { stroke: "#7CC8FF", "stroke-width": "2.4", "stroke-linecap": "round", fill: "none" }, arms));
      const g = el("g", { class: "fl-flake", transform: "translate(" + x + " " + y + ")" }, [inner]);
      deco.appendChild(g);
      anim(inner, [{ transform: "scale(0) rotate(-90deg)", opacity: 0 }, { transform: "scale(1.2) rotate(20deg)", opacity: 1, offset: 0.7 }, { transform: "scale(1) rotate(0deg)", opacity: 1 }], { duration: 520, delay: delay, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "backwards" });
      anim(inner, [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: rnd(14000, 22000), delay: delay + 520, iterations: Infinity, composite: "add" });
    }
    function twinkle() {
      if (state !== "frozen" || !deco.isConnected) return;
      const x = rnd(62, 138), y = rnd(110, 200), r = rnd(3, 5.5);
      const d4 = "M" + x + " " + (y - r * 2) + "Q" + (x + r * 0.3) + " " + (y - r * 0.3) + " " + (x + r * 2) + " " + y + "Q" + (x + r * 0.3) + " " + (y + r * 0.3) + " " + x + " " + (y + r * 2) + "Q" + (x - r * 0.3) + " " + (y + r * 0.3) + " " + (x - r * 2) + " " + y + "Q" + (x - r * 0.3) + " " + (y - r * 0.3) + " " + x + " " + (y - r * 2) + "Z";
      const t = own(el("path", { d: d4, fill: "#FFFFFF" }));
      deco.appendChild(t);
      const a = anim(t, [{ transform: "scale(0) rotate(0deg)", opacity: 0 }, { transform: "scale(1.15) rotate(45deg)", opacity: 1, offset: 0.45 }, { transform: "scale(0) rotate(90deg)", opacity: 0 }], { duration: 900, easing: "ease-in-out" });
      if (a) a.onfinish = () => t.remove(); else t.remove();
    }
    const deco = el("g", { class: "fl-deco" });
    scene.appendChild(deco);
    function clearDeco() { while (deco.firstChild) deco.firstChild.remove(); }

    // Ice grows from the base; the flame slows, then stops; a glint passes every few seconds.
    async function freeze() {
      set("lit");
      busy = true;
      if (reduced()) { set("frozen"); busy = false; return; }
      wrap.classList.add("cooling");
      clip.setAttribute("y", "240");
      wrap.dataset.state = "frozen";
      paint("frozen");
      await done(anim(clip, [{ transform: "translateY(0)" }, { transform: "translateY(-240px)" }], { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }));
      clip.setAttribute("y", "0");
      clip.getAnimations && clip.getAnimations().forEach((a) => a.cancel());
      anim(gesture, [{ transform: "translateX(0)" }, { transform: "translateX(-2.5px)", offset: 0.2 }, { transform: "translateX(2.5px)", offset: 0.4 }, { transform: "translateX(-1.5px)", offset: 0.6 }, { transform: "translateX(1px)", offset: 0.8 }, { transform: "translateX(0)" }], { duration: 420 });
      burst(10, 70, ["#BFE6FF", "#FFFFFF", "#7CCBFF"]);
      [[28, 92, 10, 0], [174, 70, 12, 90], [180, 168, 8, 180], [20, 176, 9, 260], [100, -2, 8, 340]].forEach((f) => flake(f[0], f[1], f[2], f[3]));
      wrap.classList.remove("cooling");
      state = "frozen";
      loop();
      busy = false;
    }
    async function thaw() {
      busy = true;
      if (!reduced()) {
        anim(gesture, [{ transform: "rotate(0)" }, { transform: "rotate(-3deg)", offset: 0.25 }, { transform: "rotate(3deg)", offset: 0.5 }, { transform: "rotate(-2deg)", offset: 0.75 }, { transform: "rotate(0)" }], { duration: 360 });
        burst(8, 80, ["#BFE6FF", "#FFFFFF", "#8FD2FF"]);
        [...deco.querySelectorAll(".fl-flake > g")].forEach((f, i) => anim(f, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2) rotate(120deg)" }], { duration: 380, delay: i * 30, fill: "forwards", composite: "add" }));
        await done(anim(clip, [{ transform: "translateY(0)" }, { transform: "translateY(240px)" }], { duration: 420, easing: "ease-in", fill: "forwards" }));
        clip.getAnimations && clip.getAnimations().forEach((a) => a.cancel());
      }
      state = null;
      set("lit");
      busy = false;
      await extend();
    }
    // A broken streak: a few failing flickers, a curl of smoke, a grey ember left.
    async function breakDown() {
      busy = true;
      if (!reduced()) {
        await done(anim(q(".fl-wobble"), [{ opacity: 1, transform: "scale(1)" }, { opacity: 0.6, transform: "scale(.9,.8)", offset: 0.25 }, { opacity: 0.85, transform: "scale(.95,.92)", offset: 0.45 }, { opacity: 0.35, transform: "scale(.8,.6)", offset: 0.75 }, { opacity: 1, transform: "scale(.55,.45)" }], { duration: 1200, easing: "ease-in", fill: "forwards" }));
        const smoke = el("path", { d: "M100 150c-10-14 10-22 0-36s10-22 0-36", fill: "none", stroke: "#8E879F", "stroke-width": "5", "stroke-linecap": "round", opacity: ".5" });
        fx.appendChild(smoke);
        const sa = anim(smoke, [{ transform: "translateY(0)", opacity: 0.55 }, { transform: "translateY(-40px)", opacity: 0 }], { duration: 1500, easing: "ease-out" });
        if (sa) sa.onfinish = () => smoke.remove(); else smoke.remove();
      }
      set("broken");
      busy = false;
    }
    function tap() {
      if (busy || reduced()) return;
      anim(gesture, [{ transform: "scale(1,1)" }, { transform: "scale(1.08,.9)", offset: 0.18 }, { transform: "scale(.94,1.12)", offset: 0.45 }, { transform: "scale(1.02,.98)", offset: 0.75 }, { transform: "scale(1,1)" }], { duration: 480, easing: "ease-out" });
      if (state === "lit") for (let i = 0; i < 3; i++) later(() => ember(true), i * 60);
    }
    function destroy() { alive = false; timers.forEach(clearTimeout); timers = []; }

    const api = { el: wrap, set: set, extend: () => extend(false), milestone: milestone, freeze: freeze, thaw: thaw, breakDown: breakDown, tap: tap, destroy: destroy, get state() { return state; } };
    // Timers stop by themselves once the flame leaves the page.
    if (root.MutationObserver) {
      const watch = () => { if (!wrap.isConnected && alive && wrap.dataset.seen) destroy(); else if (wrap.isConnected) wrap.dataset.seen = "1"; };
      later(function check() { watch(); if (alive) later(check, 2000); }, 2000);
    }
    set(o.state || "lit");
    return api;
  }

  T.Flame = { create: create, icon: (state, size) => create({ state: state, size: size, lite: true }) };
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Triviw — the rest of the game (his final decisions, 8 Nov 2026). Load after ui.js.
 *
 *   How to play: from Quick play or any category, Classic, Rush or This or that.
 *   Rush: 60 seconds to place as many as you can; a wrong one costs 3 seconds.
 *   This or that: two at a time, tap the higher; one wrong and it's over.
 *   Friends (a tab): Settle it (everyone ranks the same list) and Know me (friends
 *     guess your order). He said both get repurposed later; for now they are as tried.
 *   Links: today's puzzle opens straight into it; a friend's Rush, This or that,
 *     Know me or debate opens on it.
 *   The server (Supabase, or the Mac's stand-in tools/dev-cloud.mjs, same calls):
 *     Settle it's debates, saved progress for players who choose to sign in (never a
 *     wall), and anonymous counts. The game plays without it; only Settle it,
 *     signing in and the counts need it.
 * Text from players and decks is only ever set with textContent. */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._) throw new Error("Triviw: load ui.js before more.js");
  const { App, h, icon, plural, label, pageHead, PATH, LEVEL_NAMES, LEVEL_TEXT, buzz } = T._;

  const ICON = {
    classic: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6",
    rush: "M12 8v4.5l3 1.8M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM10 2h4",
    tot: "M3 6h7v12H3zM14 6h7v12h-7z",
    settle: "M4 6h10M4 12h16M4 18h7M17 15l3 3-3 3",
    knowme: "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6"
  };
  const RUSH_TIME = 60, RUSH_PENALTY = 3, RUSH_PER = 5;
  const KNOWN_MAX = { easy: 1, normal: 2, hard: 3 };

  // ---- small helpers -------------------------------------------------------------

  const ord = (k) => k + (k % 100 >= 11 && k % 100 <= 13 ? "th" : k % 10 === 1 ? "st" : k % 10 === 2 ? "nd" : k % 10 === 3 ? "rd" : "th");
  const names = (list) => list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
  const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
  function shuffle(list, rand) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const tickRow = (list) => list.map((x) => (x ? "✓" : "✗")).join("");
  function squares(list) {
    return h("div", { class: "ru-sq-row", role: "img", "aria-label": list.filter(Boolean).length + " right, " + list.filter((x) => !x).length + " wrong" },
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
  App.prototype.shareText = async function (text, link, btn, kind) {
    this.note("share", null, kind || this.mode);
    const all = text + (link ? "\n" + link : ""), old = btn ? btn.textContent : "";
    const show = (words) => { if (!btn) return; btn.textContent = words; setTimeout(() => { btn.textContent = old; }, 2000); };
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) { await navigator.share({ text: all }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    show((await copyText(all)) ? "Copied" : "Couldn't copy");
  };

  App.prototype.linkWith = function (params) {
    const base = this.shareLink();
    if (!base) return "";
    const u = new URL(base);
    for (const k in params) if (params[k] !== null && params[k] !== undefined && params[k] !== "") u.searchParams.set(k, params[k]);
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
  App.prototype.leave = function () { this.stopX(); if (this.rushRun && !this.rushRun.ended) this.rushRun.ended = true; baseLeave.call(this); };
  App.prototype.start = function (deck, daily, opts) {
    if (!(opts && opts.mode === "rush")) { this.stopX(); this.rushRun = null; }
    return baseStart.apply(this, arguments);
  };
  // `again`: the same screen drawn anew (its clock keeps running).
  App.prototype.xScreen = function (state, kids, again) {
    if (this.el.dataset.paged !== undefined) this.from = this.el.dataset.state;
    if (again) this.clearLayers(); else this.leave();
    this.el.dataset.state = state;
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    const box = h("div", { class: "ru-x ru-x-" + state }, kids);
    this.screen.replaceChildren(box);
    return box;
  };
  // Classic's game header: Exit, the name and level, and what's counting on the right.
  App.prototype.xHead = function (title, lvl, right) {
    return h("div", { class: "ru-info ru-xinfo" }, h("div", { class: "ru-bar" },
      h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": "Exit", title: "Exit", onclick: () => this.goBack() }, icon(T._.CROSS, 22, "currentColor", 3)),
      h("div", { class: "ru-titlebox" }, h("h2", { class: "ru-title", text: title }),
        lvl ? h("span", { class: "ru-title-level", role: "img", "aria-label": "Difficulty: " + LEVEL_NAMES[lvl], title: LEVEL_NAMES[lvl] }, T._.levelBars(lvl)) : null),
      right || null));
  };
  // Classic's end panel: a drawing, the score, a line, the marks, Play again, Challenge, Home.
  App.prototype.endPanel = function (o) {
    const button = (cls, words, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: words, "data-act": act, onclick: fn });
    const panel = h("section", { class: "ru-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      h("div", { class: "ru-end-head" },
        h("div", { class: "ru-end-art", "data-art": o.art }, T._.endArt(o.art)),
        h("div", null, h("h2", { id: "ru-end-title", text: o.title }), o.sub ? h("p", { class: "ru-end-sub", text: o.sub }) : null)),
      o.marks && o.marks.length ? T._.marks(o.marks.slice(0, 40)) : null,
      h("div", { class: "ru-actions" },
        button(" ru-btn-primary", "Play again", "again", o.again),
        h("div", { class: "ru-actions-row" }, o.share ? button("", o.share[0], "send", o.share[1]) : null, button("", "Home", "home", () => this.home()))),
      this.endExtras ? this.endExtras(o.mode) : null);
    this.overlay(panel, () => this.goBack(), true);
    return panel;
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

  // ---- how to play: Classic, Rush or This or that ------------------------------------

  App.prototype.howToPlay = function (deck) {
    const lvl = this.level(), was = this.st.get("how", "classic");
    const go = (how) => {
      close();
      this.st.set("how", how);
      if (how === "rush") this.rush({ deck: deck });
      else if (how === "tot") this.tot({ deck: deck });
      else if (deck) this.start(deck, false);
      else this.quickPlay();
    };
    const opt = (how, name, sub) => h("button", { class: "ru-how", type: "button", "data-how": how, onclick: () => go(how) },
      h("span", { class: "art", "aria-hidden": "true" }, icon(ICON[how], 26, "currentColor", 2.3)),
      h("span", { class: "tx" }, h("b", { text: name }), h("small", { text: sub })));
    const card = h("section", { class: "ru-stopcard ru-howcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-how-title" },
      h("span", { class: "ru-how-k", text: deck ? LEVEL_NAMES[lvl] : "Quick play · " + LEVEL_NAMES[lvl] }),
      h("h3", { id: "ru-how-title", text: deck ? deck.name : "Any category" }),
      h("div", { class: "ru-hows" },
        opt("classic", "Classic", "Three hearts. Build the path as far as you can."),
        opt("rush", "Rush", RUSH_TIME + " seconds. Place as many as you can."),
        opt("tot", "This or that", "Two at a time. Tap the higher one.")),
      h("button", { class: "ru-btn", type: "button", "data-act": "how-close", text: "Cancel", onclick: () => close() }));
    const close = this.overlay(card, null, false);
    // It starts on the way you played last (a focus ring shows only for keys).
    const b = card.querySelector('[data-how="' + was + '"]');
    if (b) b.focus({ preventScroll: true });
  };

  // A friend's score, when the link carried one.
  function beatLine(score, given, what) {
    if (given === null || given === undefined) return null;
    return score > given ? "You beat your friend's " + given + "!" : score === given ? "A tie with your friend on " + given + "." : "Your friend got " + given + ".";
  }

  // ---- Rush: the Classic board against a clock --------------------------------------

  /* 60 seconds from your first touch; a wrong tile costs 3. Rounds of 5 tiles on the same
   * road as Classic (his rule: similar games look the same), a new category each round in
   * Quick play. The timer is a thick bar that drains, in tenths of a second (his pick B);
   * under 10 seconds it turns red and pulses, under 5 it ticks. A seed gives a friend the
   * same tiles. */
  App.prototype.rush = function (o) {
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level();
    const seed = o.seed || newSeed(), scope = deck0 ? deck0.id : "all", rand = E.rng(seed);
    this.stopX();
    this.rushRun = {
      seed: seed, rand: rand, deck0: deck0, order: deck0 ? null : shuffle(this.decks, rand), k: 0, lvl: lvl, scope: scope,
      given: o.beat === undefined ? null : o.beat, right: 0, tiles: 0, marks: [], left: RUSH_TIME * 1000, started: 0,
      used: [], round: 0, over: false, ended: false, best0: this.st.get("rush:best:" + lvl + ":" + scope, 0)
    };
    this.rushRound();
  };
  App.prototype.rushRound = function () {
    const r = this.rushRun;
    if (!r || r.ended) return;
    if (r.over) { this.rushEnd(); return; }
    r.round++;
    const deck = r.deck0 || r.order[r.k++ % r.order.length];
    this.start(deck, false, { mode: "rush", level: r.lvl, length: RUSH_PER, rand: r.rand, avoid: r.deck0 ? r.used.slice() : [], quiet: true });
  };
  App.prototype.gameExtras = function (info) {
    if (this.mode !== "rush" || !this.rushRun) return;
    const left = this.rushLeft();
    this.rushEl = h("div", { class: "ru-rushbar", role: "timer", "aria-label": "Time left", "data-low": String(left < 10000) },
      h("i", { style: "width:" + (100 * left / (RUSH_TIME * 1000)).toFixed(2) + "%" }), h("span", { class: "t", text: (Math.floor(left / 100) / 10).toFixed(1) }));
    info.append(this.rushEl);
  };
  App.prototype.rushLeft = function () {
    const r = this.rushRun;
    return r.started ? Math.max(0, r.left - (performance.now() - r.started)) : r.left;
  };
  App.prototype.rushDraw = function () {
    const r = this.rushRun, el = this.rushEl;
    if (!r || !el || !el.isConnected) return;
    const ms = this.rushLeft(), sec = Math.ceil(ms / 1000);
    // By name: a "−3 s" chip can be the bar's last child for a moment.
    el.querySelector("i").style.width = (100 * ms / (RUSH_TIME * 1000)).toFixed(2) + "%";
    el.querySelector(".t").textContent = (Math.floor(ms / 100) / 10).toFixed(1);
    el.dataset.low = String(ms < 10000);
    // The last five seconds tick (the sound only when the player has sound on).
    if (r.started && ms > 0 && sec <= 5 && sec !== r.lastTick) { r.lastTick = sec; this.tone(1500, 35, 0.04, "square"); buzz(8); }
  };
  App.prototype.onLift = function () {
    const r = this.mode === "rush" && this.rushRun;
    if (!r || r.started) return;
    r.started = performance.now();
    this.note("play", "rush", r.scope);
    clearInterval(this.xTimer);
    this.xTimer = setInterval(() => this.rushTick(), 50);
  };
  App.prototype.rushTick = function () {
    const r = this.rushRun;
    if (!r || r.ended || this.mode !== "rush") { clearInterval(this.xTimer); this.xTimer = 0; return; }
    this.rushDraw();
    if (this.rushLeft() <= 0 && !r.over) {
      r.over = true;
      if (this.phase === "idle" && this.el.dataset.state === "ready") this.rushEnd();
    }
  };
  App.prototype.onPlaced = function (res) {
    const r = this.mode === "rush" && this.rushRun;
    if (!r) return;
    r.tiles++;
    r.marks.push(res.correct);
    r.used.push(res.card.id);
    if (res.correct) r.right++;
    else {
      r.left -= RUSH_PENALTY * 1000;
      if (this.rushEl) {
        const m = h("span", { class: "ru-minus", text: "−" + RUSH_PENALTY + " s", "aria-hidden": "true" });
        this.rushEl.append(m);
        setTimeout(() => m.remove(), 900);
      }
      this.rushDraw();
    }
  };
  App.prototype.bubbleExtra = function (ok) { return this.mode === "rush" && !ok ? "−" + RUSH_PENALTY + " s" : null; };
  App.prototype.interrupt = function () {
    const r = this.mode === "rush" && this.rushRun;
    if (r && r.over) { this.rushEnd(); return true; }
    return false;
  };
  App.prototype.rushEnd = function () {
    const r = this.rushRun;
    if (!r || r.ended) return;
    r.ended = true;
    clearInterval(this.xTimer); this.xTimer = 0;
    if (this.rushEl) { this.rushEl.querySelector("i").style.width = "0%"; this.rushEl.querySelector(".t").textContent = "0.0"; }
    this.el.dataset.state = "over";
    this.phase = "busy";
    if (this.tray) this.tray.replaceChildren();
    this.dismissFact();
    const newBest = r.right > r.best0;
    if (newBest) this.st.set("rush:best:" + r.lvl + ":" + r.scope, r.right);
    this.note("end", "rush", r.scope, r.right);
    if (this.gameDone) this.gameDone("rush");
    const words = beatLine(r.right, r.given) || (newBest && r.best0 ? "New best (was " + r.best0 + ")." : "Your best: " + Math.max(r.best0, r.right) + ".");
    const where = r.deck0 ? r.deck0.name : "Quick play";
    const text = this.o.title + " · Rush · " + where + "\n" + r.right + " right in " + RUSH_TIME + " seconds\n" + tickRow(r.marks.slice(0, 30));
    const link = this.linkWith({ rush: r.seed, s: r.right, cat: r.scope, lvl: r.lvl });
    const art = newBest || (r.given !== null && r.right > r.given) ? "trophy" : r.right >= 5 ? "medal" : "flag";
    this.endPanel({ title: r.right + " right", sub: "In " + RUSH_TIME + " seconds. " + words, marks: r.marks, art: art,
      again: () => this.rush({ deck: r.deck0, level: r.lvl }),
      share: [r.given !== null ? "Challenge back" : "Challenge", (e) => this.shareText(text + "\nSame tiles for you. Can you beat me?", link, e.currentTarget, "rush")], mode: "rush" });
    this.say(r.right + " right in " + RUSH_TIME + " seconds. " + words);
  };

  // ---- This or that -----------------------------------------------------------------------

  /* Two things; tap the one that's higher. One wrong and the run ends. Pairs start far
   * apart in their category and get closer as you go; how far apart is counted in
   * places, not by how big the numbers are, so years and temperatures work too. */
  App.prototype.tot = function (o) {
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level();
    const seed = o.seed || newSeed(), scope = deck0 ? deck0.id : "all", given = o.beat === undefined ? null : o.beat;
    const rand = E.rng(seed), best0 = this.st.get("tot:best:" + lvl + ":" + scope, 0);
    const pools = new Map();
    const poolOf = (d) => {
      if (pools.has(d.id)) return pools.get(d.id);
      let p = d.cards.filter((c) => (c.known || 1) <= KNOWN_MAX[lvl]);
      if (p.length < 8) p = d.cards.slice();
      p = p.slice().sort((a, b) => a.value - b.value);
      pools.set(d.id, p);
      return p;
    };
    // How far apart, as a share of the category's places: 40%, then 25%, 15%, 8%, next door.
    const apart = (n) => [0.4, 0.4, 0.4, 0.25, 0.25, 0.25, 0.25, 0.15, 0.15, 0.15, 0.15, 0.15, 0.08][n] || 0.03;
    const start = lvl === "easy" ? 0 : lvl === "normal" ? 3 : 7;
    let streak = 0, busy = false, firstDone = false, drawn = false;
    const marks = [], run = {}, seen = new Set();
    const pair = () => {
      for (let tries = 0; tries < 60; tries++) {
        const deck = deck0 || this.decks[Math.floor(rand() * this.decks.length)];
        const p = poolOf(deck), want = Math.max(1, Math.round(apart(start + streak) * p.length));
        const i = Math.floor(rand() * p.length);
        const lo = Math.max(0, i - want * 2), hi = Math.min(p.length - 1, i + want * 2);
        const near = [];
        for (let j = lo; j <= hi; j++) { const d = Math.abs(j - i); if (d >= want && d <= want * 2 && !seen.has(p[j].id) && !seen.has(p[i].id)) near.push(j); }
        if (!near.length && tries < 50) continue;
        const j = near.length ? near[Math.floor(rand() * near.length)] : (i === 0 ? 1 : i - 1);
        const a = p[i], b = p[j];
        seen.add(a.id); seen.add(b.id);
        return rand() < 0.5 ? { deck: deck, a: a, b: b } : { deck: deck, a: b, b: a };
      }
      seen.clear();
      return pair();
    };
    const show = () => {
      if (this.xRun !== run) return;
      const { deck, a, b } = pair();
      const fmt = (c) => E.format(c.value, deck.format);
      const card = (c, other) => h("button", { class: "ru-x-pick", type: "button", "data-card": c.id, onclick: (e) => choose(c, other, e.currentTarget) },
        h("b", { text: c.label }), c.detail ? h("small", { text: c.detail }) : null, h("span", { class: "val", "data-v": fmt(c) }));
      const A = card(a, b), B = card(b, a);
      // Classic's own header (his rule: similar games look the same); the two cards are the difference.
      const box = this.xScreen("tot", [
        this.xHead(deck0 ? deck0.name : deck.name, lvl, h("div", { class: "ru-streak" }, h("b", { text: String(streak) }), " in a row")),
        given !== null && !streak ? h("div", { class: "ru-x-banner", text: "Your friend got " + given + " in a row" }) : null,
        h("div", { class: "ru-x-q" }, deck0 ? null : h("span", { class: "ru-chip", text: deck.name }), h("h1", { text: (deck.top || "Higher") + "?" })),
        h("div", { class: "ru-x-pair" }, A, h("span", { class: "ru-x-or", text: "or" }), B)
      ], drawn);
      box.dataset.r = this.regionOf(deck);
      drawn = true;
      this.xRun = run;
      function choose(c, other, el) { pickOne(c, other, el, A, B); }
    };
    const pickOne = (c, other, el, A, B) => {
      if (busy || this.xRun !== run) return;
      busy = true;
      if (!firstDone) { firstDone = true; this.note("play", "tot", scope); }
      const ok = c.value > other.value;
      [A, B].forEach((x) => { const v = x.querySelector(".val"); v.textContent = v.dataset.v; x.disabled = true; });
      (ok ? el : el === A ? B : A).classList.add("win");
      if (!ok) el.classList.add("lose");
      marks.push(ok);
      this.countTile(ok, marks.length === 1);
      if (ok) this.tick(); else buzz(30);
      this.say(ok ? "Right." : "Wrong. " + other.label + " is higher.");
      this.xWait = setTimeout(() => { busy = false; if (this.xRun !== run) return; if (ok) { streak++; show(); } else end(); }, ok ? 650 : 1200);
    };
    // Classic's own end panel over the last pair.
    const end = () => {
      this.stopX();
      const newBest = streak > best0;
      if (newBest) this.st.set("tot:best:" + lvl + ":" + scope, streak);
      this.note("end", "tot", scope, streak);
      if (this.gameDone) this.gameDone("tot");
      const words = beatLine(streak, given) || (newBest && best0 ? "New best (was " + best0 + ")." : "Your best: " + Math.max(best0, streak) + ".");
      const where = deck0 ? deck0.name : "Quick play";
      const text = this.o.title + " · This or that · " + where + "\n" + streak + " in a row";
      const link = this.linkWith({ tot: seed, s: streak, cat: scope, lvl: lvl });
      this.el.dataset.state = "tot-end";
      this.endPanel({ title: streak + " in a row", sub: words, marks: marks, art: newBest || (given !== null && streak > given) ? "trophy" : streak >= 5 ? "medal" : "flag",
        again: () => this.tot({ deck: deck0, level: lvl }),
        share: [given !== null ? "Challenge back" : "Challenge", (e) => this.shareText(text + "\nSame pairs for you. Can you beat me?", link, e.currentTarget, "tot")], mode: "tot" });
      this.say(streak + " in a row. " + words);
    };
    this.stopX();
    this.xRun = run;
    show();
  };

  // ---- the streak: days you played (his picks, 8 Nov 2026) ----------------------------------

  /* Any finished game keeps it (one a day is enough). A freeze arrives every 7 days, up to 2
   * waiting, and covers a missed day by itself. Days are the player's own calendar days.
   * "Streak" is days and the fire; tiles right one after another are "in a row". */
  const MILESTONES = [7, 30, 50, 100, 200, 365, 500, 1000], FREEZE_EVERY = 7, FREEZE_MAX = 2;
  const pad2 = (n) => (n < 10 ? "0" : "") + n;
  const localDay = (d) => { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); };
  const dayNo = (x) => Math.round(Date.UTC(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10)) / 86400000);
  const dayOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);

  App.prototype.streak = function () {
    let s = this.st.get("streak", null), changed = false;
    if (!s || typeof s !== "object" || typeof s.n !== "number") {
      // The first time: the daily puzzle's days in a row carry over.
      s = { n: 0, last: null, best: 0, freezes: 0, played: [], frozen: [] };
      const dd = this.st.get("dailyDays", null);
      if (dd && dd.last && dd.n && dayNo(localDay()) - dayNo(dd.last) <= 1) { s.n = dd.n; s.last = dd.last; s.played = [dd.last]; }
      if (dd) { s.best = Math.max(dd.best || 0, dd.n || 0); changed = true; } // nothing to keep yet otherwise
    }
    // Days missed since the last game: freezes cover them, or the streak ends.
    const today = dayNo(localDay());
    if (s.n > 0 && s.last && dayNo(s.last) < today - 1) {
      const missed = today - 1 - dayNo(s.last);
      if ((s.freezes || 0) >= missed) {
        for (let k = 1; k <= missed; k++) s.frozen = (s.frozen || []).concat([dayOf(dayNo(s.last) + k)]);
        s.freezes -= missed;
        s.last = dayOf(today - 1);
        s.notice = { kind: "frozen", days: missed, n: s.n };
      } else {
        s.notice = { kind: "lost", n: s.n };
        s.n = 0;
      }
      s.frozen = (s.frozen || []).slice(-200);
      changed = true;
    }
    if (changed) this.st.set("streak", s);
    return s;
  };
  App.prototype.playedToday = function () { return this.streak().last === localDay(); };

  // A game finished: the day's first one keeps the streak, and gets its moment.
  App.prototype.gameDone = function () {
    const s = this.streak(), today = localDay();
    if (s.last === today) return null;
    const from = s.n;
    s.n += 1;
    s.last = today;
    s.best = Math.max(s.best || 0, s.n);
    s.played = (s.played || []).concat([today]).slice(-400);
    let freeze = false;
    if (s.n % FREEZE_EVERY === 0 && (s.freezes || 0) < FREEZE_MAX) { s.freezes = (s.freezes || 0) + 1; freeze = true; }
    this.st.set("streak", s);
    if (this.cloud && this.st.get("reminder", false)) this.cloud.rpc("reminder_played", { dev: this.dev(), day: today });
    const m = { from: from, to: s.n, freeze: freeze, milestone: MILESTONES.indexOf(s.n) >= 0 || (s.n > 1000 && s.n % 365 === 0) };
    this.note("streak", null, m.milestone ? "milestone" : null, s.n);
    clearTimeout(this.momentWait);
    this.momentWait = setTimeout(() => this.streakMoment(m), this.reduce ? 200 : 700);
    return m;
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
  // The last seven days, today at the right: played, frozen, or not.
  App.prototype.weekRow = function (fresh) {
    const s = this.streak(), today = dayNo(localDay()), played = new Set(s.played || []), frozen = new Set(s.frozen || []);
    const names = ["S", "M", "T", "W", "T", "F", "S"];
    return h("div", { class: "ru-week", role: "img", "aria-label": "The last seven days" }, [6, 5, 4, 3, 2, 1, 0].map((back) => {
      const day = dayOf(today - back), kind = played.has(day) ? "played" : frozen.has(day) ? "frozen" : "none";
      return h("span", { class: "d", "data-kind": kind, "data-today": String(back === 0), "data-fresh": String(fresh && back === 0) },
        h("i", { "aria-hidden": "true" }), h("small", { text: names[new Date(Date.UTC(1970, 0, 1 + today - back)).getUTCDay()] }));
    }));
  };

  App.prototype.streakMoment = function (m) {
    if (this.el.querySelector(".ru-moment")) return;
    const big = m.milestone;
    const flame = T.Flame.create({ size: big ? 190 : 170, state: "lit" });
    const num = odometer(m.from, m.to);
    const close = () => { layer.classList.add("out"); setTimeout(() => { flame.destroy(); layer.remove(); }, this.reduce ? 0 : 220); const b = this.el.querySelector(".ru-panel .ru-btn-primary"); if (b && !this.pointer) b.focus({ preventScroll: true }); };
    const share = big ? h("button", { class: "ru-btn", type: "button", "data-act": "share-streak", text: "Share", onclick: (e) => { e.stopPropagation(); this.shareStreak(m.to, e.currentTarget); } }) : null;
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: "Continue", onclick: (e) => { e.stopPropagation(); close(); } });
    const layer = h("div", { class: "ru-moment" + (big ? " big" : ""), role: "dialog", "aria-modal": "true", "aria-label": m.to + " day streak", onclick: () => close() },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl" }, flame.el),
        h("div", { class: "n" }, num),
        h("p", { class: "w", text: big ? m.to + " day streak!" : "day streak" }),
        this.weekRow(true),
        m.freeze ? h("p", { class: "fz" }, h("span", { class: "ice", "aria-hidden": "true" }), "You earned a streak freeze") : null,
        h("div", { class: "b" }, go, share)));
    this.el.append(layer);
    this.say((big ? "Milestone! " : "") + m.to + " day streak." + (m.freeze ? " You earned a streak freeze." : ""));
    if (!this.reduce) {
      (big ? flame.milestone() : flame.extend());
      setTimeout(() => num.classList.add("go"), big ? 520 : 300);
      setTimeout(() => layer.querySelector(".ru-week").classList.add("go"), big ? 900 : 700);
    } else { num.classList.add("go"); layer.querySelector(".ru-week").classList.add("go"); }
    if (!this.pointer) go.focus({ preventScroll: true });
  };

  // A milestone's share card: the fire and the number.
  App.prototype.shareStreak = async function (n, btn) {
    const text = n + " day streak on " + this.o.title + ".";
    const link = this.shareLink();
    try {
      if (navigator.share && navigator.canShare) {
        if (document.fonts && document.fonts.load) await document.fonts.load("800 120px Rubik");
        const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
        const x = c.getContext("2d");
        const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, "#FFF4E6"); g.addColorStop(1, "#FFD9A8");
        x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
        x.save(); x.translate(290, 160); x.scale(2.5, 2.5);
        const grad = x.createLinearGradient(0, 0, 0, 240); grad.addColorStop(0, "#FF4D2E"); grad.addColorStop(1, "#FF8A1F");
        [["tl", grad], ["tr", grad], ["tt", grad], ["outer", grad], ["mid", "#FFA21F"], ["inner", "#FFD23F"], ["core", "#FFF4B8"]].forEach(([k, f]) => { x.fillStyle = f; x.fill(new Path2D(FLAME_SHAPES[k])); });
        x.restore();
        x.fillStyle = "#17122B"; x.textAlign = "center";
        x.font = "800 190px Rubik, system-ui, sans-serif"; x.fillText(String(n), 540, 1000);
        x.font = "800 64px Rubik, system-ui, sans-serif"; x.fillText("day streak", 540, 1090);
        x.fillStyle = "#5C5677"; x.font = "700 40px Rubik, system-ui, sans-serif"; x.fillText(this.o.title, 540, 1270);
        const blob = await new Promise((res) => c.toBlob(res, "image/png"));
        const file = blob && new File([blob], "streak.png", { type: "image/png" });
        if (file && navigator.canShare({ files: [file] })) { this.note("share", null, "streak"); await navigator.share({ files: [file], text: text + (link ? "\n" + link : "") }); return; }
      }
    } catch (e) { if (e && e.name === "AbortError") return; }
    this.shareText(text, link, btn, "streak");
  };
  const FLAME_SHAPES = {
    outer: "M100 222C54 222 34 192 36 160C38 130 56 112 66 90C70 106 78 114 86 118C82 94 90 66 108 42C112 66 128 82 140 100C152 116 166 134 164 166C162 198 142 222 100 222Z",
    mid: "M100 216C66 216 52 194 54 170C56 148 70 136 76 120C80 132 86 138 92 140C90 122 96 100 110 82C114 100 126 112 134 126C142 138 150 152 148 174C146 198 130 216 100 216Z",
    inner: "M100 211C76 211 66 196 68 178C70 162 80 154 85 142C89 152 94 156 99 157C99 143 104 128 113 116C118 132 127 142 131 154C135 165 137 176 135 188C133 202 121 211 100 211Z",
    core: "M100 206C86 206 80 197 81 186C82 177 88 171 91 164C94 170 97 172 100 172C101 164 104 156 109 150C112 160 117 166 119 173C121 180 121 187 119 194C117 201 110 206 100 206Z",
    tl: "M60 124C47 105 47 84 56 64C60 84 70 97 86 106Z", tr: "M144 118C157 101 161 80 154 58C148 78 136 91 120 99Z", tt: "M97 80C90 56 95 30 112 8C112 31 121 50 131 72Z"
  };

  // The home's pill: the fire and your days. Grey and dozing until today's first game.
  App.prototype.flameState = function () {
    const s = this.streak();
    if (s.notice && s.notice.kind === "frozen") return "frozen";
    if (s.last === localDay()) return "lit";
    if (s.n === 0) return "dozing";
    return new Date().getHours() >= 18 ? "risk" : "dozing";
  };
  App.prototype.streakPill = function () {
    const s = this.streak(), state = this.flameState();
    const f = T.Flame.icon(state, 22);
    return h("button", { class: "ru-chip ru-toppill ru-streakpill", type: "button", "data-act": "streak", "data-state": state,
      "aria-label": s.n + " day streak" + (state === "lit" ? "" : ", not played today"), onclick: () => { this.you(); const c = this.el.querySelector(".ru-streakcard"); if (c) c.scrollIntoView({ block: "start" }); } },
      f.el, h("b", { text: String(s.n) }));
  };

  // On coming back after missed days: a freeze saved it, or it ended. Shown once.
  App.prototype.afterHome = function () {
    const s = this.streak(), n = s.notice;
    if (!n || this.el.querySelector(".ru-moment")) return;
    delete s.notice;
    this.st.set("streak", s);
    const frozen = n.kind === "frozen";
    const flame = T.Flame.create({ size: 160, state: "lit" });
    const close = () => { layer.classList.add("out"); setTimeout(() => { flame.destroy(); layer.remove(); if (this.el.dataset.state === "home") this.home(); }, this.reduce ? 0 : 220); };
    const layer = h("div", { class: "ru-moment " + (frozen ? "frozen" : "lost"), role: "dialog", "aria-modal": "true", onclick: () => close() },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl" }, flame.el),
        h("p", { class: "w", text: frozen ? "Your streak is safe" : "Your streak ended" }),
        h("p", { class: "sub", text: frozen ? "A freeze covered " + plural(n.days, "missed day", "missed days") + ". " + plural(n.n, "day", "days") + " and counting."
          : "It was " + plural(n.n, "day", "days") + ". One game starts a new one." }),
        frozen ? this.weekRow(false) : null,
        h("div", { class: "b" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: frozen ? "Continue" : "Play", onclick: (e) => { e.stopPropagation(); close(); } }))));
    this.el.append(layer);
    this.say(frozen ? "A streak freeze saved your streak." : "Your streak ended.");
    setTimeout(() => (frozen ? flame.freeze() : flame.breakDown()), this.reduce ? 0 : 450);
  };

  // You: the streak, the freezes waiting, and a calendar of the month.
  App.prototype.streakCard = function () {
    const s = this.streak(), state = this.flameState();
    const f = T.Flame.icon(state === "risk" ? "dozing" : state, 44);
    const card = h("section", { class: "ru-card ru-streakcard", "aria-label": "Your streak" },
      h("div", { class: "top" }, f.el, h("div", null, h("b", { class: "big", text: String(s.n) }), h("span", { text: "day streak" })),
        h("div", { class: "fr", "aria-label": plural(s.freezes || 0, "freeze", "freezes") + " waiting" },
          [0, 1].map((i) => h("span", { class: "ice", "data-on": String(i < (s.freezes || 0)), "aria-hidden": "true" })), h("small", { text: (s.freezes || 0) + " of " + FREEZE_MAX + " freezes" }))),
      h("p", { class: "ru-small", text: (state === "lit" ? "Played today. " : "Play any game today to keep it. ") + "Longest: " + plural(Math.max(s.best || 0, s.n), "day", "days") + ". A freeze comes every " + FREEZE_EVERY + " days." }),
      this.calendar(this.calMonth || localDay().slice(0, 7)),
      this.reminderRow(() => { const c = this.el.querySelector(".ru-streakcard"); if (c) c.replaceWith(this.streakCard()); }));
    return card;
  };
  App.prototype.calendar = function (ym) {
    const s = this.streak(), played = new Set(s.played || []), frozen = new Set(s.frozen || []), today = localDay();
    const y = +ym.slice(0, 4), mo = +ym.slice(5, 7), first = new Date(y, mo - 1, 1), days = new Date(y, mo, 0).getDate();
    const lead = (first.getDay() + 6) % 7;
    const shift = (k) => { const d = new Date(y, mo - 1 + k, 1); this.calMonth = d.getFullYear() + "-" + pad2(d.getMonth() + 1); const old = this.el.querySelector(".ru-cal2"); if (old) old.replaceWith(this.calendar(this.calMonth)); };
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(h("span", { class: "c pad" }));
    for (let d = 1; d <= days; d++) {
      const day = ym + "-" + pad2(d), kind = played.has(day) ? "played" : frozen.has(day) ? "frozen" : "none";
      cells.push(h("span", { class: "c", "data-kind": kind, "data-today": String(day === today), "aria-label": d + (kind === "played" ? ", played" : kind === "frozen" ? ", saved by a freeze" : "") }, String(d)));
    }
    const name = first.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    return h("div", { class: "ru-cal2" },
      h("div", { class: "hd" }, h("button", { class: "ru-plain", type: "button", "aria-label": "Previous month", onclick: () => shift(-1) }, icon(PATH.back, 18, "currentColor", 2.4)),
        h("b", { text: name }), h("button", { class: "ru-plain", type: "button", "aria-label": "Next month", onclick: () => shift(1) }, icon(PATH.next, 18, "currentColor", 2.4))),
      h("div", { class: "wk", "aria-hidden": "true" }, ["M", "T", "W", "T", "F", "S", "S"].map((x) => h("span", { text: x }))),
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
  App.prototype.reminderRow = function (redraw) {
    if (!this.cloud || !this.cloud.vapid) return null;
    if (!canPush()) {
      if (!isIOS() || installed()) return null;
      return h("div", { class: "ru-row", "data-act": "reminder-info" }, h("span", { class: "tx" }, h("b", { text: "Evening reminder" }), h("small", { text: "Add Triviw to your home screen, then turn it on here." })));
    }
    const on = !!this.st.get("reminder", false) && Notification.permission === "granted";
    return h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": "reminder",
      onclick: async (e) => { const b = e.currentTarget; b.disabled = true; if (on) await this.reminderOff(); else await this.reminderOn(); b.disabled = false; redraw(); } },
      h("span", { class: "tx" }, h("b", { text: "Evening reminder" }), h("small", { text: "Around 8 pm, if you haven't played that day" })), h("span", { class: "knob", "aria-hidden": "true" }));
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
      if (perm !== "granted") { this.say("Notifications are off for Triviw. Turn them on in your phone's settings."); return false; }
      const ok = await this.reminderSave(true);
      if (ok) { this.st.set("reminder", true); this.say("Evening reminder on."); }
      return ok;
    } catch (e) { return false; }
  };
  App.prototype.reminderOff = async function () {
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* already gone */ }
    if (this.cloud) this.cloud.rpc("stop_reminder", { dev: this.dev() });
    this.st.set("reminder", false);
    this.say("Evening reminder off.");
  };

  // ---- Friends ----------------------------------------------------------------------------

  App.prototype.friends = function () {
    const card = (act, cls, name, sub, fn) => h("button", { class: "ru-fcard " + cls, type: "button", "data-act": act, onclick: fn },
      h("span", { class: "art", "aria-hidden": "true" }, icon(ICON[act], 30, "currentColor", 2.3)),
      h("span", { class: "tx" }, h("b", { text: name }), h("small", { text: sub })));
    const mine = this.myDebates();
    this.page("friends", "friends", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: "Friends" })),
      h("div", { class: "ru-fcards" },
        card("settle", "c-settle", "Settle it", "Everyone ranks the same list. See the group's order and the odd one out.", () => this.settle()),
        card("knowme", "c-knowme", "Know me", "Put things in your own order. Friends guess it.", () => this.knowMe())),
      mine
    ]);
  };
  const back = (app) => () => app.friends();
  App.prototype.myName = function () { return this.st.get("fname", ""); };
  App.prototype.nameBox = function (placeholder, label_) {
    const el = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: placeholder || "Your first name", "aria-label": label_ || "Your first name, shown to the group", autocomplete: "given-name", autocapitalize: "words" });
    el.value = this.myName();
    return el;
  };

  /* Tap the items in order: the first tap is number 1, the last fills itself in; tap a
   * numbered one to take it back. done(order) gets the items' numbers, number 1 first
   * (null while not all are numbered). `shown` is the order they appear in. */
  function ranker(items, done, shown, autoLast) {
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
        h("span", { class: "no", text: k >= 0 ? String(k + 1) : "" }), h("span", { class: "nm", text: items[i] }));
    }));
    draw();
    return box;
  }

  // ---- Know me: friends guess your order (everything travels in the link) ---------------

  const LISTS = [
    { id: "food", name: "Foods", what: "favourite foods", items: ["Pizza", "Biryani", "Sushi", "Ice cream", "Tacos"] },
    { id: "trip", name: "Holidays", what: "favourite kinds of holiday", items: ["Beach", "Mountains", "City break", "Road trip", "Staying home"] },
    { id: "weekend", name: "Weekends", what: "favourite ways to spend a weekend", items: ["Sleeping in", "A party", "Sport", "Films and series", "Seeing family"] },
    { id: "power", name: "Superpowers", what: "favourite superpowers", items: ["Flying", "Being invisible", "Reading minds", "Teleporting", "Time travel"] },
    { id: "pet", name: "Pets", what: "favourite pets", items: ["Dog", "Cat", "Fish", "Rabbit", "Parrot"] },
    { id: "drink", name: "Drinks", what: "favourite drinks", items: ["Coffee", "Tea", "Juice", "Fizzy drinks", "Water"] }
  ];
  const findList = (id) => LISTS.find((l) => l.id === id);

  App.prototype.knowMe = function (listId) {
    const list = findList(listId) || LISTS[0];
    const name = this.nameBox("Your first name (optional)", "Your first name, shown to your friends");
    const err = h("p", { class: "ru-err", role: "status" });
    this.page("knowme", "friends", [
      pageHead("Know me", back(this)),
      h("h2", { class: "ru-x-h", text: "How well do your friends know you?" }),
      h("p", { class: "ru-sub", text: "Put these in your order, favourite first." }),
      h("div", { class: "ru-filters ru-lists", role: "group", "aria-label": "Lists" }, LISTS.map((l) => h("button", { type: "button", "aria-pressed": String(l.id === list.id), text: l.name, "data-list": l.id, onclick: () => this.knowMe(l.id) }))),
      name,
      ranker(list.items, (order) => { if (order) { this.st.set("fname", name.value.trim().slice(0, 20) || this.myName()); this.knowMeReady(list, order, name.value.trim().slice(0, 20)); } }, null, false),
      err
    ]);
  };
  App.prototype.knowMeReady = function (list, order, name) {
    this.note("play", "knowme", list.id);
    const link = this.linkWith(Object.assign({ k: list.id, o: order.join("") }, name ? { n: name } : {}));
    const text = "How well do you know me? Put my " + list.what + " in my order.";
    this.page("knowme-ready", "friends", [
      pageHead("Know me", back(this)),
      h("h2", { class: "ru-x-h", text: "Your " + list.what }),
      h("div", { class: "ru-items" }, order.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: list.items[i] })))),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: "Send to friends", onclick: (e) => this.shareText(text, link, e.currentTarget, "knowme") }),
        h("button", { class: "ru-btn", type: "button", "data-act": "change", text: "Change it", onclick: () => this.knowMe(list.id) }))
    ]);
  };
  App.prototype.knowMeGuess = function (list, truth, name) {
    const who = name || "your friend";
    this.page("knowme-guess", "friends", [
      pageHead("Know me", back(this)),
      h("div", { class: "ru-x-banner", text: "How well do you know " + who + "?" }),
      h("h2", { class: "ru-x-h", text: "Put " + (name ? name + "'s" : "their") + " " + list.what + " in order, favourite first." }),
      ranker(list.items, (order) => { if (order) this.knowMeReveal(list, truth, order, name); }, null, false)
    ]);
  };
  App.prototype.knowMeReveal = function (list, truth, order, name) {
    const right = order.filter((x, k) => x === truth[k]).length, who = name || "your friend";
    this.note("end", "knowme", list.id, right);
    this.gameDone("knowme");
    const text = "I got " + right + " of " + truth.length + " on " + (name ? name + "'s" : "your") + " " + list.what + ".";
    this.page("knowme-reveal", "friends", [
      pageHead("Know me", back(this)),
      h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: right + " of " + truth.length }),
        h("p", { class: "ru-sub", text: right >= 4 ? "You know " + who + " well." : right >= 2 ? "Not bad." : "Time to get to know " + who + " better." })),
      squares(order.map((x, k) => x === truth[k])),
      h("p", { class: "ru-small", text: (name ? name + "'s" : "Their") + " order:" }),
      h("div", { class: "ru-items" }, truth.map((i, k) => h("div", { class: "ru-item " + (order[k] === i ? "ok" : "miss") }, h("span", { class: "no", text: String(k + 1) }),
        h("span", { class: "nm" }, list.items[i], order[k] === i ? null : h("small", { text: "You said " + list.items[order[k]] }))))),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "make", text: "Make your own", onclick: () => this.knowMe(list.id) }),
        h("button", { class: "ru-btn", type: "button", "data-act": "send-back", text: "Send your score back", onclick: (e) => this.shareText(text, "", e.currentTarget, "knowme-score") }))
    ]);
  };

  // ---- Settle it: a debate the group ranks together -----------------------------------------

  const MIN = 3, MAX = 6;
  const READY = [
    { q: "Best SRK film", items: ["Dilwale Dulhania Le Jayenge", "Kuch Kuch Hota Hai", "Swades", "Chak De! India", "Kal Ho Naa Ho"] },
    { q: "Best mango", items: ["Alphonso", "Dasheri", "Langra", "Kesar", "Chausa"] },
    { q: "Best street food", items: ["Pani puri", "Vada pav", "Momos", "Chole bhature", "Pav bhaji"] },
    { q: "Best Indian sweet", items: ["Gulab jamun", "Rasgulla", "Jalebi", "Kaju katli", "Rasmalai"] },
    { q: "Best biryani", items: ["Hyderabadi", "Lucknowi", "Kolkata", "Malabar", "Ambur"] },
    { q: "Best India captain", items: ["MS Dhoni", "Virat Kohli", "Sourav Ganguly", "Rohit Sharma", "Kapil Dev"] },
    { q: "Best tea-time snack", items: ["Samosa", "Pakora", "Biscuits", "Mathri", "Bread pakora"] },
    { q: "Best Friends character", items: ["Rachel", "Monica", "Phoebe", "Joey", "Chandler", "Ross"] },
    { q: "Best season", items: ["Summer", "Monsoon", "Winter", "Spring", "Autumn"] },
    { q: "Best way to travel", items: ["Train", "Flight", "Road trip", "Bus", "Bike"] },
    { q: "Best pizza topping", items: ["Paneer", "Mushroom", "Pepperoni", "Olives", "Pineapple"] },
    { q: "Worst chore", items: ["Washing dishes", "Laundry", "Ironing", "Cleaning the bathroom", "Making the bed"] }
  ];
  const IDEAS = ["Where shall we eat tonight?", "Which film tonight?", "Where should we go on the trip?", "Best biryani place in town"];
  const OFFLINE = "Couldn't reach the game's server. Check your connection and try again.";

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
  const agree = (d, t) => "Everyone " + (t.all.but === null ? "" : "but " + (d.ranks[t.all.but].me ? "you" : d.ranks[t.all.but].name) + " ") + "put " + d.items[t.all.item] + " first";

  // The server keeps debates. {error} when it says no ("taken", "gone", "bad"), "offline" when it can't be reached.
  App.prototype.debateCall = async function (fn, args) {
    if (!this.cloud) return { error: "offline" };
    const r = await this.cloud.rpc(fn, args);
    return r.ok ? r.data : { error: r.error || "offline" };
  };
  const getDebate = (app, code) => app.debateCall("get_debate", { code: code, dev: app.dev() });
  App.prototype.debateLink = function (code) { return this.linkWith({ debate: code }); };

  App.prototype.myDebates = function () {
    const mine = this.st.get("debates", []);
    if (!mine.length || !this.cloud) return null;
    const box = h("section", { class: "ru-mine", "aria-label": "Your debates" }, label("Your debates"));
    const rows = h("div", { class: "ru-card ru-rows" });
    box.append(rows);
    mine.slice(-4).reverse().forEach(async (code) => {
      const row = h("button", { class: "ru-row", type: "button", "data-debate": code, onclick: () => this.openDebate(code) },
        h("span", { class: "tx" }, h("b", { text: "…" }), h("small", { text: "" })), icon(PATH.next, 18, "currentColor", 2.4));
      rows.append(row);
      const d = await getDebate(this, code);
      if (!d || d.error) { row.remove(); if (!rows.childElementCount) box.remove(); return; }
      row.querySelector("b").textContent = d.q;
      row.querySelector("small").textContent = plural(d.count, "person", "people") + " ranked";
    });
    return box;
  };

  App.prototype.settle = function (note) {
    const pick = (d, k) => h("button", { class: "ru-deb", type: "button", "data-c": String(k % 6), "data-q": d.q, text: d.q,
      onclick: () => this.settleRankFirst({ q: d.q, items: d.items.slice(), own: false }) });
    this.page("settle", "friends", [
      pageHead("Settle it", back(this)),
      note ? h("div", { class: "ru-x-banner", text: note }) : null,
      h("h2", { class: "ru-x-h", text: "Settle a debate" }),
      h("p", { class: "ru-sub", text: "Everyone ranks the same list." }),
      h("button", { class: "ru-btn ru-btn-primary ru-write", type: "button", "data-act": "write", onclick: () => this.settleWrite() }, h("span", { class: "plus", "aria-hidden": "true", text: "+" }), "Write your own"),
      this.myDebates(),
      label("Or pick one"),
      h("div", { class: "ru-debs" }, READY.map(pick))
    ]);
  };

  App.prototype.settleWrite = function (draft) {
    let d = draft || this.st.get("draft", null);
    if (!d || typeof d.q !== "string" || !Array.isArray(d.items)) d = { q: "", items: [] };
    d = { q: d.q, items: d.items.filter((x) => typeof x === "string").slice(0, MAX), own: true };
    const save = () => this.st.set("draft", { q: d.q, items: d.items });
    const err = h("p", { class: "ru-err", role: "status" });
    const q = h("input", { class: "ru-in", type: "text", maxlength: "80", placeholder: "What's the debate?", "aria-label": "The debate", enterkeyhint: "next",
      oninput: () => { d.q = q.value; save(); err.textContent = ""; },
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); add.focus(); } } });
    q.value = d.q;
    const chips = h("div", { class: "ru-chips" });
    // No length limit on the box: a pasted list ("a, b, c") is split, and each one is cut to 30.
    const add = h("input", { class: "ru-in", type: "text", maxlength: "300", placeholder: "Type one", "aria-label": "Type one thing to rank", enterkeyhint: "done", autocapitalize: "sentences",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); take(add.value); } },
      oninput: () => { if (/[,\n]/.test(add.value)) take(add.value); } });
    const addBtn = h("button", { class: "ru-btn", type: "button", text: "Add", "data-act": "add", onclick: () => { take(add.value); add.focus(); } });
    const again = h("div", { class: "ru-swipe", role: "group", "aria-label": "Used before" });
    const againWrap = h("div", null, h("p", { class: "ru-small", text: "Used before, tap to add:" }), again);
    const drawItems = () => {
      chips.replaceChildren.apply(chips, d.items.map((x, k) => h("button", { class: "ru-chip ru-chip-dark", type: "button", "aria-label": "Remove " + x, onclick: () => { d.items.splice(k, 1); save(); drawItems(); } }, x, h("span", { class: "x", "aria-hidden": "true", text: "×" }))));
      const full = d.items.length >= MAX;
      add.disabled = addBtn.disabled = full;
      add.placeholder = full ? "That's " + MAX + ", the most" : d.items.length ? "Add another" : "Type one";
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
      err.textContent = left.length ? MAX + " is the most, so " + left.join(", ") + (left.length === 1 ? " was" : " were") + " left out." : dup ? "“" + dup + "” is already there." : "";
    };
    drawItems();
    this.page("settle-write", "friends", [
      pageHead("Your own debate", () => this.settle()),
      label("The debate"), q,
      h("div", { class: "ru-swipe", role: "group", "aria-label": "Ideas" }, IDEAS.map((x) => h("button", { class: "ru-chip", type: "button", text: x,
        onclick: () => { d.q = q.value = x; save(); err.textContent = ""; add.focus(); } }))),
      label("What to rank, " + MIN + " to " + MAX),
      chips,
      h("div", { class: "ru-addrow" }, add, addBtn),
      againWrap,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: "Next: your order", onclick: () => {
        if (add.value.trim()) take(add.value);
        const problem = !d.q.trim() ? "Write the debate first, or tap one of the ideas." : d.items.length < MIN ? "Add " + (MIN - d.items.length) + " more to rank." : "";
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
      pageHead("Settle it", () => (d.own ? this.settleWrite(d) : this.settle())),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, null, true),
      d.own ? null : h("button", { class: "ru-link", type: "button", "data-act": "change-list", text: "Change the list", onclick: () => this.settleWrite({ q: d.q, items: d.items.slice() }) }),
      label("Your name, so the group knows who's who"), name,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: "Done", onclick: async (e) => {
        const n = name.value.trim().slice(0, 20);
        if (!picked) { err.textContent = "Tap all " + d.items.length + " in your order first."; return; }
        if (!n) { err.textContent = "Add your name, so the group knows who's who."; name.focus(); return; }
        this.st.set("fname", n);
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("create_debate", { q: d.q, items: d.items, dev: this.dev(), name: n, ord: picked, own: d.own });
        btn.disabled = false;
        if (!got || got.error) { err.textContent = got && got.error === "bad" ? "Something in the list isn't allowed. Check it and try again." : OFFLINE; return; }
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
      pageHead(plural(d.count, "person", "people") + " ranked", again ? () => this.settleResult(code, d) : () => this.settle()),
      again ? null : h("div", { class: "ru-x-banner", text: d.n + " started this debate." + (d.count > 1 ? " " + d.count + " have ranked." : "") + " Rank it to see the group's order." }),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, mix, true),
      label("Your name, so the group knows who's who"), name,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: again ? "Save my order" : "Done: see the group's order", onclick: async (e) => {
        const n = name.value.trim().slice(0, 20);
        if (!picked) { err.textContent = "Tap all " + d.items.length + " in your order first."; return; }
        if (!n) { err.textContent = "Add your name, so the group knows who's who."; name.focus(); return; }
        this.st.set("fname", n);
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("rank_debate", { code: code, dev: this.dev(), name: n, ord: picked, at_table: false });
        btn.disabled = false;
        if (got && got.error === "taken") { err.textContent = "Someone called " + n + " has ranked already. Add a letter, like " + n + " S."; return; }
        if (got && got.error === "gone") { this.settle("That debate has closed. Debates last 30 days."); return; }
        if (!got || got.error) { err.textContent = OFFLINE; return; }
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
      const who = (d.ranks || []).filter((r) => !r.me).map((r) => r.name).concat(me ? ["you"] : []);
      if (d.count < 2) {
        this.page("settle-result", "friends", [
          pageHead("1 person ranked", () => this.settle()),
          h("h2", { class: "ru-x-h", text: d.q }),
          h("div", { class: "ru-x-banner", text: "Only you so far. Send it to the group: the result shows as soon as someone else ranks." }),
          h("div", { class: "ru-x-buttons" },
            h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: "Send to the group", onclick: (e) => this.settleSend(code, d, "debate", e.currentTarget) }),
            h("button", { class: "ru-btn", type: "button", "data-act": "table", text: "Pass the phone", onclick: () => this.settleTable(code, d) })),
          me ? label("Your order") : null,
          me ? h("div", { class: "ru-order" }, me.order.map((it, k) => h("div", { class: "ru-gr" }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[it] })))) : null,
          h("button", { class: "ru-link", type: "button", "data-act": "new", text: "Start a new debate", onclick: () => this.settle() })
        ]);
        return;
      }
      const t = tally(d.items, d.ranks), calls = [];
      if (t.odd) {
        const r = d.ranks[t.odd.who];
        calls.push(h("div", { class: "ru-call odd", "data-call": "odd" }, h("b", { text: "Odd one out" }), h("span", { text: r.me ? "You" : r.name }),
          h("small", { text: (r.me ? "You put " : "Put ") + d.items[t.odd.item] + " " + ord(t.odd.put + 1) + ". The group says " + ord(t.odd.group + 1) + "." })));
      }
      if (t.twin) {
        const r = d.ranks[t.twin.who];
        calls.push(t.twin.of > 2
          ? h("div", { class: "ru-call twin", "data-call": "twin" }, h("b", { text: "Your twin" }), h("span", { text: r.name }), h("small", { text: t.twin.score + "% the same order as you" }))
          : h("div", { class: "ru-call twin", "data-call": "twin" }, h("b", { text: "You and " + r.name }), h("span", { text: t.twin.score + "% the same order" })));
      }
      if (t.all) calls.push(h("div", { class: "ru-call all", "data-call": "all" }, h("b", { text: t.all.but === null ? "Everyone agrees" : "All but one agree" }), h("span", { text: agree(d, t) })));
      else if (t.split) calls.push(h("div", { class: "ru-call split", "data-call": "split" }, h("b", { text: "Split the group" }), h("span", { text: d.items[t.split.item] }),
        h("small", { text: "Ranked anywhere from " + ord(t.split.hi + 1) + " to " + ord(t.split.lo + 1) + "." })));
      const mypos = me ? (() => { const p = []; me.order.forEach((it, k) => { p[it] = k; }); return p; })() : null;
      const all = h("details", { class: "ru-allorders" }, h("summary", { text: "Everyone's order" }),
        d.ranks.map((r) => h("div", { class: "each" }, h("b", { text: (r.me ? "You" : r.name) + ": " }), h("span", { text: r.order.map((it, k) => (k + 1) + " " + d.items[it]).join(" · ") }))));
      all.open = open;
      all.addEventListener("toggle", () => { open = all.open; });
      this.page("settle-result", "friends", [
        pageHead(plural(d.count, "person", "people") + " ranked", () => this.settle()),
        h("h2", { class: "ru-x-h", text: d.q }),
        h("p", { class: "ru-sub", text: names(who) + " ranked it." }),
        h("div", { class: "ru-calls" }, calls),
        label("The group's order"),
        h("div", { class: "ru-order" }, t.group.map((it, k) => h("div", { class: "ru-gr", "data-item": d.items[it] }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[it] }),
          mypos ? h("span", { class: "you" + (mypos[it] === k ? " same" : ""), text: "You: " + ord(mypos[it] + 1) }) : null))),
        h("div", { class: "ru-x-buttons" },
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: "Send to the group", onclick: (e) => this.settleSend(code, d, "result", e.currentTarget) }),
          h("button", { class: "ru-btn", type: "button", "data-act": "table", text: "Pass the phone", onclick: () => this.settleTable(code, d) })),
        all,
        h("div", { class: "ru-x-buttons" },
          h("button", { class: "ru-btn", type: "button", "data-act": "final", text: "Share the final order", onclick: (e) => this.settleSend(code, d, "final", e.currentTarget) }),
          me ? h("button", { class: "ru-link", type: "button", "data-act": "change", text: "Change my order", onclick: () => this.settleRankIt(code, d, true) }) : null,
          h("button", { class: "ru-link", type: "button", "data-act": "new", text: "Start a new debate", onclick: () => this.settle() }))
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
    const link = this.debateLink(code), me = this.myName() || "me";
    let words;
    if (what === "debate") words = "Settle it: " + d.q + "\nI've ranked it. Your turn, then we see the group's order.";
    else {
      const t = tally(d.items, d.ranks);
      const agreed = t.all ? agree(d, t).replace(/^Everyone but you /, "Everyone but " + me + " ") : "";
      if (what === "result") {
        words = "Settle it: " + d.q + "\n" + d.count + " of us have ranked." + (t.odd ? " Odd one out so far: " + (d.ranks[t.odd.who].me ? me : d.ranks[t.odd.who].name) + "." : "") +
          (agreed ? " " + agreed + "." : "") + "\nYour turn: rank it and see where you stand.";
      } else {
        words = "Settle it: " + d.q + "\nThe group's order (" + d.count + " ranked):\n" + t.group.map((it, k) => (k + 1) + " " + d.items[it]).join("\n") +
          (t.odd ? "\nOdd one out: " + (d.ranks[t.odd.who].me ? me : d.ranks[t.odd.who].name) : "") + (agreed ? "\n" + agreed : "");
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
        if (file && navigator.canShare({ files: [file] })) { this.note("share", null, "settle-final"); await navigator.share({ files: [file], text: words + "\n" + link }); return; }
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
    x.fillStyle = "#5A3FE0"; x.font = "800 40px Rubik, system-ui, sans-serif"; x.fillText("Settle it", 80, 120);
    x.fillStyle = "#17122B"; fit(d.q, 76, 800, W - 160); x.fillText(d.q, 80, 215);
    x.fillStyle = "#5C5677"; x.font = "600 36px Rubik, system-ui, sans-serif"; x.fillText("The group's order · " + d.count + " ranked", 80, 285);
    const rowH = Math.min(130, Math.floor(720 / t.group.length));
    t.group.forEach((it, k) => {
      const top = 330 + k * rowH, mid = top + (rowH - 20) / 2;
      box(80, top, W - 160, rowH - 20, 28, "#FFFFFF");
      box(110, mid - 34, 68, 68, 34, k === 0 ? "#FFD23F" : "#EEEBF6");
      x.fillStyle = "#17122B"; x.font = "800 36px Rubik, system-ui, sans-serif"; x.textAlign = "center"; x.fillText(String(k + 1), 144, mid + 13);
      x.textAlign = "left"; fit(d.items[it], 46, 700, W - 340); x.fillText(d.items[it], 205, mid + 16);
    });
    const line = t.odd ? "Odd one out: " + d.ranks[t.odd.who].name : t.all ? agree(d, t) : null;
    if (line) { fit(line, 44, 800, W - 240); const w = Math.min(x.measureText(line).width + 80, W - 160); box(80, 1100, w, 96, 48, t.odd ? "#FFDAD5" : "#C8F3DD"); x.fillStyle = "#17122B"; x.fillText(line, 120, 1162); }
    x.fillStyle = "#5C5677"; x.font = "700 34px Rubik, system-ui, sans-serif"; x.fillText(title, 80, 1290);
    return c;
  }

  // One phone round the table: each person ranks; the result at the end.
  App.prototype.settleTable = function (code, d, done) {
    done = done || [];
    const err = h("p", { class: "ru-err", role: "status" });
    const name = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: "Their first name", "aria-label": "Who's next", autocapitalize: "words",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } } });
    const go = () => {
      const n = name.value.trim().slice(0, 20);
      if (!n) { err.textContent = "Type the next person's name."; return; }
      if ((d.names || []).concat(done).some((x) => x.toLowerCase() === n.toLowerCase())) { err.textContent = n + " has ranked already."; return; }
      this.settleTurn(code, d, done, n);
    };
    this.page("settle-table", "friends", [
      pageHead("Pass the phone", () => this.settleResult(code, d)),
      h("h2", { class: "ru-x-h", text: "Who's next?" }),
      h("p", { class: "ru-sub", text: "Each person ranks on this phone. The result shows when you're all done." }),
      h("div", { class: "ru-addrow" }, name, h("button", { class: "ru-btn", type: "button", "data-act": "start-turn", text: "Start", onclick: go })),
      err,
      done.length ? h("p", { class: "ru-small", text: "Ranked on this phone: " + names(done) + "." }) : null,
      h("button", { class: "ru-btn", type: "button", "data-act": "table-done", text: "Everyone's done: show the result", onclick: async () => { const now = await getDebate(this, code); this.settleResult(code, now && !now.error ? now : d); } })
    ]);
    name.focus({ preventScroll: true });
  };
  App.prototype.settleTurn = function (code, d, done, player) {
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const mix = shuffle(d.items.map((_, i) => i), E.rng(E.hash("settle:" + code + ":" + player.toLowerCase())));
    this.page("settle-turn", "friends", [
      pageHead(player + "'s turn", () => this.settleTable(code, d, done)),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, mix, true),
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: "Done", onclick: async (e) => {
        if (!picked) { err.textContent = "Tap all " + d.items.length + " in your order first."; return; }
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("rank_debate", { code: code, dev: this.dev(), name: player, ord: picked, at_table: true });
        btn.disabled = false;
        if (got && got.error === "taken") { err.textContent = "Someone called " + player + " has ranked already."; return; }
        if (!got || got.error) { err.textContent = OFFLINE; return; }
        this.note("play", "settle-table", null, d.items.length);
        d = got; done.push(player);
        this.page("settle-thanks", "friends", [
          pageHead("Pass the phone", null),
          h("div", { class: "ru-x-center ru-thanks" }, h("span", { class: "tick", "aria-hidden": "true" }, icon(T._.TICK, 40, "currentColor", 3)),
            h("h2", { class: "ru-x-h", text: "Thanks, " + player }), h("p", { class: "ru-sub", text: "Pass the phone to the next person." })),
          h("div", { class: "ru-x-buttons" },
            h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next-person", text: "Next person", onclick: () => this.settleTable(code, d, done) }),
            h("button", { class: "ru-btn", type: "button", "data-act": "table-done", text: "Everyone's done: show the result", onclick: () => this.settleResult(code, d) }))
        ]);
      } })
    ]);
  };

  App.prototype.openDebate = async function (code) {
    if (!/^[a-z0-9]{5}$/.test(code)) { this.settle(); return; }
    this.page("settle-open", "friends", [pageHead("Settle it", () => this.settle()), h("p", { class: "ru-sub", text: "Loading the debate…" })]);
    const d = await getDebate(this, code);
    if (this.el.dataset.state !== "settle-open") return;
    if (!d || d.error) {
      this.page("settle-open", "friends", [pageHead("Settle it", () => this.settle()),
        h("h2", { class: "ru-x-h", text: "This debate isn't here" }),
        h("p", { class: "ru-sub", text: d && d.error === "gone" ? "It may have closed: debates last 30 days. Or the link was cut short." : OFFLINE }),
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "new", text: "Start a debate", onclick: () => this.settle() })]);
      return;
    }
    if (d.ranked) this.settleResult(code, d); else this.settleRankIt(code, d);
  };

  // ---- links that open on something ---------------------------------------------------------

  const LINK_KEYS = ["p", "debate", "k", "o", "n", "rush", "tot", "s", "cat", "lvl"];
  App.prototype.linkKind = function (q) {
    return q.get("p") === "today" ? "daily" : q.get("debate") ? "debate" : q.get("k") ? "knowme" : q.get("rush") ? "rush" : q.get("tot") ? "tot" : q.get("c") ? "challenge" : null;
  };
  App.prototype.openLink = function () {
    if (!root.location || !root.URLSearchParams) return;
    const q = new URLSearchParams(location.search);
    if (!LINK_KEYS.some((k) => q.has(k))) return;
    if (root.history && history.replaceState) { const u = new URL(location.href); LINK_KEYS.forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u); }
    const deckOf = (id) => (id && id !== "all" ? this.decks.find((d) => d.id === id) || null : null);
    const num = (k) => { const v = q.get(k); return v !== null && /^\d{1,10}$/.test(v) ? +v : undefined; };
    const lvl = E.LEVELS[q.get("lvl")] ? q.get("lvl") : undefined;
    if (q.get("p") === "today") {
      const day = E.utcDay(), deck = this.dailyDeck(day);
      if (!this.st.get("daily:" + day, null)) this.start(deck, true);
      return;
    }
    if (q.get("debate")) { this.openDebate(q.get("debate")); return; }
    if (q.get("k")) {
      const list = findList(q.get("k")), o = q.get("o") || "";
      const truth = list && new RegExp("^[0-" + (list.items.length - 1) + "]{" + list.items.length + "}$").test(o) && new Set(o).size === list.items.length ? o.split("").map(Number) : null;
      if (list && truth) this.knowMeGuess(list, truth, (q.get("n") || "").trim().slice(0, 20));
      else this.knowMe();
      return;
    }
    if (q.get("rush") && num("rush")) { this.rush({ seed: num("rush"), beat: num("s"), deck: deckOf(q.get("cat")), level: lvl }); return; }
    if (q.get("tot") && num("tot")) { this.tot({ seed: num("tot"), beat: num("s"), deck: deckOf(q.get("cat")), level: lvl }); }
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
      return { ok: false, error: /taken/.test(msg) ? "taken" : /gone/.test(msg) ? "gone" : /signed out|JWT/.test(msg) ? "signed out" : /^no$/.test(msg) ? "no" : "bad" };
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
  const DEVICE_ONLY = ["session", "dev", "theme", "sound", "motion", "level", "carry", "how", "draft", "savePrompted", "syncedAt", "reminder"];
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
    if (!this.cloud) return;
    const came = this.cloud.takeTokens();
    if (came === "in") { this.note("signin"); this.after = () => { this.you(); this.say("Signed in. Your progress is saved."); }; }
    if (came === "failed") this.after = () => { this.you(); this.say("That sign-in link didn't work. It may have run out: ask for a new one."); };
    // Anything saved while signed in goes to the server a few seconds later, or as the page closes.
    this.st.changed = (k) => {
      if (this.quiet || !synced(k) || !this.cloud.session()) return;
      clearTimeout(this.pushWait);
      this.pushWait = setTimeout(() => this.pushProgress(), 4000);
    };
    document.addEventListener("visibilitychange", () => { if (document.hidden && this.pushWait) this.pushProgress(); });
    if (this.cloud.session()) this.pullProgress().then((changed) => { if (changed && this.el.dataset.state === "home") this.home(); if (changed && this.el.dataset.state === "you") this.you(); });
    this.note("open", null, this.via);
    if (this.st.get("reminder", false) && canPush() && Notification.permission === "granted") this.reminderSave(false).catch(() => {});
    if (this.after) { const go = this.after; this.after = null; setTimeout(go, 0); }
  };

  // One anonymous count: what happened, never who. Nothing at all without the server.
  App.prototype.note = function (kind, mode, what, n) {
    if (!this.cloud) return;
    this.cloud.rpc("count_event", { kind: kind, dev: this.dev(), mode: mode || null, what: what || null, n: typeof n === "number" ? n : null });
  };

  App.prototype.privacyText = function () {
    return this.cloud
      ? "Your scores stay on this device unless you sign in to save them. The game counts plays and shares without any names, to see what people enjoy."
      : "Your scores stay on this device. Nothing is sent anywhere.";
  };

  // ---- signing in (optional, never a wall) ----------------------------------------------------

  App.prototype.signInBox = function (onSent) {
    const err = h("p", { class: "ru-err", role: "status" });
    const email = h("input", { class: "ru-in", type: "email", inputmode: "email", autocomplete: "email", placeholder: "you@example.com", "aria-label": "Your email", enterkeyhint: "send",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); send.click(); } } });
    const send = h("button", { class: "ru-btn", type: "button", "data-act": "email-send", text: "Email me a link", onclick: async () => {
      const v = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err.textContent = "Type your email address first."; email.focus(); return; }
      send.disabled = true;
      const r = await this.cloud.emailLink(v);
      send.disabled = false;
      if (r === "sent") { box.replaceChildren(h("p", { class: "ru-ok", role: "status", text: "Check your email. We sent a sign-in link to " + v + "." })); if (onSent) onSent(); return; }
      err.textContent = r === "busy" ? "Too many emails just now. Try again in a minute." : r === "offline" ? OFFLINE : "Couldn't send the email. Check the address and try again.";
    } });
    const box = h("div", { class: "ru-signin" },
      h("button", { class: "ru-btn ru-btn-primary ru-google", type: "button", "data-act": "google", text: "Continue with Google", onclick: () => this.cloud.google() }),
      h("p", { class: "ru-or", text: "or" }),
      h("div", { class: "ru-addrow" }, email, send),
      err);
    return box;
  };

  App.prototype.accountCard = function () {
    if (!this.cloud) return null;
    const s = this.cloud.session();
    if (s) {
      return h("section", { class: "ru-card ru-account in", "aria-label": "Your account" },
        h("p", null, "Signed in as ", h("b", { text: s.email || "you" }), ". Your progress is saved on every device you sign in on."),
        h("button", { class: "ru-btn", type: "button", "data-act": "signout", text: "Sign out", onclick: async () => { await this.cloud.signOut(); this.you(); this.say("Signed out. Your progress stays on this device."); } }));
    }
    return h("section", { class: "ru-card ru-account", "aria-labelledby": "ru-save-title" },
      h("h2", { id: "ru-save-title", class: "ru-account-h", text: "Save your progress" }),
      h("p", { class: "ru-small", text: "Keep your streaks, medals and notebook on every device. Optional: the game plays the same without it." }),
      this.signInBox());
  };

  App.prototype.accountRows = function (from) {
    const rem = this.reminderRow(() => this.settings(from));
    const out = rem ? [label("Reminders"), h("div", { class: "ru-card ru-rows" }, rem)] : [];
    if (!this.cloud || !this.cloud.session()) return out.length ? out : null;
    const row = (act, words, sub, fn, danger) => h("button", { class: "ru-row" + (danger ? " ru-row-danger" : ""), type: "button", "data-act": act, onclick: fn },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), icon(PATH.next, 18, "currentColor", 2.4));
    return out.concat([label("Account"), h("div", { class: "ru-card ru-rows" },
      row("signout", "Sign out", this.cloud.session().email || null, async () => { await this.cloud.signOut(); this.settings(from); this.say("Signed out."); }),
      row("delete-account", "Delete my account", "Deletes what's saved on the server. This device keeps its progress.", () => this.confirmDeleteAccount(from), true))]);
  };

  App.prototype.confirmDeleteAccount = function (from) {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "delete-yes", text: "Delete my account" });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "delete-no", text: "Cancel" });
    const err = h("p", { class: "ru-err", role: "status" });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-del-title", "aria-describedby": "ru-del-text" },
      h("h3", { id: "ru-del-title", text: "Delete your account?" }),
      h("p", { id: "ru-del-text", text: "Your account and the progress saved with it are deleted from the server. This can't be undone. What's on this device stays." }),
      err, h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", async () => {
      yes.disabled = true;
      const r = await this.cloud.rpc("delete_my_account", {}, true);
      yes.disabled = false;
      if (!r.ok && r.error !== "signed out") { err.textContent = OFFLINE; return; }
      this.st.del("session");
      close();
      this.settings(from);
      this.say("Your account was deleted.");
    });
    no.focus({ preventScroll: true });
  };

  // After the first daily puzzle, once: the moment a streak is worth keeping.
  App.prototype.endExtras = function (mode) {
    if (mode !== "daily" || !this.cloud || this.cloud.session() || this.st.get("savePrompted", false)) return null;
    this.st.set("savePrompted", true);
    return h("div", { class: "ru-savenote" },
      h("span", { text: "Keep your streak on every device." }),
      h("button", { class: "ru-link", type: "button", "data-act": "save-progress", text: "Save your progress", onclick: () => {
        const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-si-title" },
          h("h3", { id: "ru-si-title", text: "Save your progress" }),
          h("p", { text: "Sign in to keep your streaks, medals and notebook on every device. You can keep playing without it." }),
          this.signInBox(),
          h("button", { class: "ru-btn", type: "button", "data-act": "not-now", text: "Not now", onclick: () => closeIt() }));
        const closeIt = this.overlay(card, null, false);
      } }));
  };

  T.tally = tally;
  T.merge = merge;
  T.drawDebateCard = drawCard;
})(typeof globalThis !== "undefined" ? globalThis : this);
