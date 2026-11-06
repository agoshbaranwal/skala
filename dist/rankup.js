/*! RankUp — put things in order. (c) Agosh Baranwal. */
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
      line: [], // { card, side, correct, start } in true order, lowest first
      hand: null,
      level: level,
      spread: def.spread,
      mix: def.mix,
      lives: def.lives,
      maxLives: def.lives,
      score: 0,
      streak: 0,
      bestStreak: 0,
      placements: [], // { id, correct, dropIndex, finalIndex }
      over: false,
      outcome: null // "lives" | "complete" | "deck"
    };
    const first = draw(g);
    g.line.push({ card: first, side: "left", correct: true, start: true });
    g.hand = draw(g);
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
    // Prefer tiles this player hasn't seen lately, so no two games feel alike;
    // once those run out, any tile will do.
    const fresh = left.filter((c) => !g.avoid.has(c.id));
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
      g.hand = draw(g);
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
    checkDeck, createGame, place, closestCall, slotsFor
  };
  root.RankUpEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

/* RankUp — the screens. Needs engine.js loaded first (RankUpEngine).
 *
 *   RankUp.mount(element, {
 *     decks: [deckObject, ...]   or  decksUrl: "decks/index.json",
 *     title: "RankUp",           // name on the home screen and in shared results
 *     storage: "rankup",         // keeps scores and settings apart per site
 *     theme: "light",            // first visit only; the player's choice wins after that
 *     daily: true, dailyLength: 8,
 *     onGameOver: (result) => {} // { deck, daily, score, bestStreak, placements }
 *   })
 *
 * The page stays in true order at all times; a wrong tile is moved by the
 * engine and this file animates the move. Text from decks is only ever set with
 * textContent, never as HTML. */
(function (root) {
  "use strict";
  const E = root.RankUpEngine;
  if (!E) throw new Error("RankUp: load engine.js before ui.js");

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
    other: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
  };
  const CAT_COLORS = [null, "mint", "coral", null, null, "sun"];
  const TILE_COLORS = ["mint", "sun", "violet", "paper"];
  // The path: points are STEP apart (tile to gap); the path stretches up to
  // STEP_MAX so a short line fills the board, and never squeezes below
  // STEP_MIN, which keeps a 40 px gap bar clear of the tiles either side.
  const STEP_MIN = 62, STEP_MAX = 118, PAD_B = 86, PAD_T = 100, TILE_H = 68, GAP_H = 44;
  // On a touch screen the dragged tile floats this far above the finger, so
  // the finger never hides it; the gap is chosen by the tile, not the finger.
  const TOUCH_LIFT = 72;
  // The smallest a number on a tile or the words in a gap may shrink to.
  const MIN_VALUE_PX = 13, MIN_GAP_PX = 11.5;
  const LEVEL_NAMES = { easy: "Easy", normal: "Medium", hard: "Hard" };
  const LEVEL_TEXT = {
    easy: "Well-known things. Numbers far apart.",
    normal: "Lesser-known things. Numbers get closer.",
    hard: "Obscure things. Numbers right next to each other."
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
  function bars() {
    const g = s("svg", { viewBox: "0 0 74 74", fill: "none", stroke: "#1B1530", "stroke-width": 3, "stroke-linejoin": "round", "aria-hidden": "true" });
    [[6, 40, 28, "#FFFFFF"], [28, 24, 44, "#3DDC97"], [50, 8, 60, "#FF7A6B"]].forEach(([x, y, hh, f]) => g.appendChild(s("rect", { x: x, y: y, width: 18, height: hh, rx: 4, fill: f })));
    return g;
  }
  /* Shrinks a line of text just enough to fit its box, never below `min` px, so
   * a long number is never cut off, whatever a deck holds. */
  function fitText(el, min) {
    el.style.fontSize = "";
    if (el.scrollWidth <= el.clientWidth) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = Math.max(min, Math.floor((size * el.clientWidth / el.scrollWidth) * 10) / 10) + "px";
  }
  // Says a shared unit once: "Between 331,000 and 657,000 tonnes".
  function betweenText(lo, hi) {
    const cut = lo.lastIndexOf(" ");
    return "Between " + (cut > 0 && hi.endsWith(lo.slice(cut)) ? lo.slice(0, cut) : lo) + " and " + hi;
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function hoursLeft(ms) {
    const hrs = Math.floor(ms / 3600000);
    if (hrs >= 1) return hrs + " h";
    return Math.max(1, Math.round(ms / 60000)) + " min";
  }
  function colorFor(id) { return TILE_COLORS[E.hash(id) % TILE_COLORS.length]; }
  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function done(anim) { return anim && anim.finished ? anim.finished.catch(() => {}) : Promise.resolve(); }

  function store(ns) {
    const key = (k) => "rankup:" + ns + ":" + k;
    return {
      get(k, d) { try { const v = localStorage.getItem(key(k)); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) { /* private mode: play on without saving */ } }
    };
  }

  // ---- the app -----------------------------------------------------------

  function App(el, opts) {
    this.el = el;
    this.o = Object.assign({ title: "RankUp", storage: "rankup", daily: true, dailyLength: 8, epoch: "2026-11-01", theme: "light" }, opts || {});
    this.st = store(this.o.storage);
    const mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    this.reduce = this.o.reducedMotion !== undefined ? !!this.o.reducedMotion : !!(mq && mq.matches);
    el.classList.add("ru");
    el.dataset.theme = this.st.get("theme", this.o.theme === "dark" ? "dark" : "light");
    el.dataset.motion = this.reduce ? "reduce" : "full";
    el.dataset.state = "loading";
    el.textContent = "";
    this.live = h("div", { class: "ru-sr", "aria-live": "polite" });
    this.screen = h("div", { style: "height:100%" });
    el.append(this.screen, this.live);
    el.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.closeOverlay) { e.preventDefault(); this.closeOverlay(); } });
    if (root.ResizeObserver) {
      let last = 0;
      new ResizeObserver(() => {
        const w = el.clientWidth;
        if (w === last) return;
        last = w;
        // The home map lays out differently at desktop width.
        if (!this.track && el.dataset.state === "home" && (w >= 900) !== this.homeWide) { this.home(); return; }
        if (!this.track) return;
        if (this.busy) this.relayout = true; // after the move finishes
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
            catch (err) { console.warn("RankUp: couldn't load " + d.file, err); }
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        decks = got.filter(Boolean);
      }
      this.decks = (decks || []).filter((d) => {
        const p = E.checkDeck(d);
        if (p.length) console.warn("RankUp: skipping deck " + (d && d.id) + ": " + p.join("; "));
        return !p.length;
      });
      if (!this.decks.length) throw new Error("no playable decks");
      this.home();
    } catch (err) {
      console.error("RankUp:", err);
      this.el.dataset.state = "error";
      this.screen.replaceChildren(h("div", { class: "ru-error" },
        h("p", { text: "The cards didn't load." }),
        h("button", { class: "ru-btn", type: "button", text: "Try again", onclick: () => this.load() })));
    }
  };

  // ---- home ----------------------------------------------------------------

  App.prototype.dailyDeck = function (day) {
    const eligible = this.decks.slice().sort((a, b) => (a.id < b.id ? -1 : 1));
    return eligible[Math.floor(E.rng(E.hash("rankup:" + day))() * eligible.length)];
  };

  App.prototype.daysInRow = function () {
    const d = this.st.get("dailyDays", { n: 0, last: null });
    if (!d.last) return 0;
    const gap = Math.round((Date.parse(E.utcDay() + "T00:00:00Z") - Date.parse(d.last + "T00:00:00Z")) / 86400000);
    return gap <= 1 ? d.n : 0;
  };

  App.prototype.themeSwitch = function () {
    const set = (t) => {
      this.el.dataset.theme = t;
      this.st.set("theme", t);
      light.setAttribute("aria-pressed", String(t === "light"));
      dark.setAttribute("aria-pressed", String(t === "dark"));
    };
    const t = this.el.dataset.theme;
    const light = h("button", { type: "button", "aria-pressed": String(t === "light"), text: "Light", onclick: () => set("light") });
    const dark = h("button", { type: "button", "aria-pressed": String(t === "dark"), text: "Dark", onclick: () => set("dark") });
    return h("div", { class: "ru-switch", role: "group", "aria-label": "Colour theme" }, light, dark);
  };

  // Removes any panel, details card or hints left on top of the screen.
  App.prototype.clearLayers = function () {
    this.closeOverlay = null;
    this.el.querySelectorAll(":scope > .ru-overlay, :scope > .ru-hints").forEach((n) => n.remove());
    delete this.el.dataset.hints;
  };

  /* Home: a board-game map. Today's puzzle sits at the top with Quick play;
   * below it the road winds through every category, grouped into regions,
   * each stop showing your medal at the current difficulty. */
  App.prototype.home = function () {
    this.clearLayers();
    this.track = null;
    this.g = null;
    const el = this.el;
    el.dataset.state = "home";
    delete el.dataset.hints;
    this.homeWide = el.clientWidth >= 900;
    const top = h("header", { class: "ru-top" },
      h("h1", { class: "ru-brand" }, h("span", { class: "ru-brand-mark" }, bars()), this.o.title),
      h("div", { class: "ru-top-right" }, this.levelButton(), this.themeButton()));
    const quick = h("button", { class: "ru-btn ru-quick", type: "button", "data-act": "quick", onclick: () => this.quickPlay() },
      icon("M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01", 22, "currentColor", 2.6),
      h("span", null, h("b", { text: "Quick play" }), h("small", { text: "A random category at " + LEVEL_NAMES[this.level()] })));
    this.screen.replaceChildren(h("div", { class: "ru-home" },
      h("div", { class: "ru-home-in" }, top,
        h("div", { class: "ru-main" },
          h("div", { class: "ru-side" }, this.o.daily ? this.dailyCard() : null, quick),
          this.mapView()))));
  };

  App.prototype.level = function () {
    const l = this.st.get("level", "normal");
    return E.LEVELS[l] ? l : "normal";
  };

  // Best streaks are kept per level; Normal keeps the one saved before levels existed.
  App.prototype.bestFor = function (level) {
    return this.st.get("best:" + level, level === "normal" ? this.st.get("best", 0) : 0);
  };
  // And per category at each level: these are what the medals show.
  App.prototype.deckBest = function (level, id) {
    return this.st.get("best:" + level + ":" + id, 0);
  };

  App.prototype.themeButton = function () {
    const dark = this.el.dataset.theme === "dark";
    return h("button", { class: "ru-btn ru-btn-icon", type: "button", "data-act": "theme", "aria-pressed": String(dark),
      "aria-label": dark ? "Light theme" : "Dark theme", title: dark ? "Light theme" : "Dark theme",
      onclick: () => { const t = dark ? "light" : "dark"; this.el.dataset.theme = t; this.st.set("theme", t); this.home(); const b = this.el.querySelector("[data-act=theme]"); if (b) b.focus({ preventScroll: true }); } },
      icon(dark ? "M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"
        : "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z", 20, "currentColor", 2.4));
  };

  // Difficulty: a small button at the top that opens a menu of the three levels.
  App.prototype.levelButton = function () {
    const now = this.level();
    return h("button", { class: "ru-btn ru-level-btn", type: "button", "data-act": "level", "data-level": now, "aria-haspopup": "true", "aria-expanded": "false",
      "aria-label": "Difficulty: " + LEVEL_NAMES[now], onclick: (e) => this.levelMenu(e.currentTarget) },
      levelBars(now), h("span", { text: LEVEL_NAMES[now] }), icon("M6 9l6 6 6-6", 12, "currentColor", 3.5));
  };

  // One, two or three rising bars: how hard a level is, at a glance.
  function levelBars(level) {
    const n = Object.keys(E.LEVELS).indexOf(level) + 1;
    return h("span", { class: "ru-bars", "aria-hidden": "true" }, [1, 2, 3].map((i) => h("span", { "data-on": String(i <= n) })));
  }

  App.prototype.levelMenu = function (btn) {
    const old = this.el.querySelector(".ru-level-menu");
    if (old) { old.remove(); btn.setAttribute("aria-expanded", "false"); return; }
    const now = this.level();
    const close = () => { menu.remove(); document.removeEventListener("pointerdown", outside, true); btn.setAttribute("aria-expanded", "false"); };
    const outside = (e) => { if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); };
    const pick = (l) => { this.st.set("level", l); close(); this.home(); const b = this.el.querySelector("[data-act=level]"); if (b) b.focus({ preventScroll: true }); };
    const keys = Object.keys(E.LEVELS);
    const menu = h("div", { class: "ru-level-menu", role: "radiogroup", "aria-label": "Difficulty",
      onkeydown: (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); btn.focus(); } } },
      h("div", { class: "ru-levels" }, keys.map((l, i) => h("button", {
        class: "ru-level", type: "button", role: "radio", "aria-checked": String(l === now), "data-level": l, onclick: () => pick(l),
        onkeydown: (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); menu.querySelectorAll(".ru-level")[(i + 1) % keys.length].focus(); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); menu.querySelectorAll(".ru-level")[(i + keys.length - 1) % keys.length].focus(); }
        }
      },
        levelBars(l),
        h("span", { class: "ru-level-name", text: LEVEL_NAMES[l] }),
        h("span", { class: "ru-level-text", text: LEVEL_TEXT[l] })))),
      this.o.daily ? h("p", { class: "ru-levels-note", text: "The daily puzzle is always Normal, so everyone plays the same game." }) : null);
    btn.closest(".ru-top-right").append(menu);
    btn.setAttribute("aria-expanded", "true");
    setTimeout(() => document.addEventListener("pointerdown", outside, true), 0);
    const cur = menu.querySelector('[aria-checked="true"]');
    if (cur) cur.focus({ preventScroll: true });
  };

  App.prototype.quickPlay = function () {
    const list = this.decks;
    this.start(list[Math.floor(Math.random() * list.length)], false);
  };

  App.prototype.dailyCard = function () {
    const day = E.utcDay();
    const deck = this.dailyDeck(day);
    const no = E.dayNumber(day, this.o.epoch);
    const result = this.st.get("daily:" + day, null);
    const days = this.daysInRow();
    // The last seven days, ending today: played, missed, or today still to play.
    const letters = ["S", "M", "T", "W", "T", "F", "S"];
    const week = h("div", { class: "ru-week", role: "img" });
    let played = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000), key = E.utcDay(d);
      const did = !!this.st.get("daily:" + key, null);
      if (did) played++;
      week.appendChild(h("span", { class: "ru-day", "data-did": String(did), "data-today": String(i === 0) },
        did ? icon(TICK, 12, "#1B1530", 4) : h("span", { text: letters[d.getUTCDay()] })));
    }
    week.setAttribute("aria-label", "Daily puzzles this week: " + played + " of 7");
    const streak = days ? h("div", { class: "ru-days" }, h("b", { text: String(days) }), h("span", { text: days === 1 ? "day in a row" : "days in a row" })) : null;
    if (result) {
      return h("section", { class: "ru-daily", "aria-label": "Daily puzzle" },
        h("div", { class: "ru-daily-art" }, dailyArt()),
        h("span", { class: "ru-chip", text: "Daily puzzle · No. " + no }),
        h("h2", { text: result.score + " of " + result.length }),
        h("p", { text: "Today's " + deck.name + " puzzle is done. A new one in " + hoursLeft(E.msToNextDay()) + "." }),
        marks(result.marks),
        h("div", { class: "ru-daily-row" },
          h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Share result", onclick: (e) => this.share(this.dailyText(no, deck, result), e.currentTarget) }),
          streak),
        week);
    }
    return h("section", { class: "ru-daily", "aria-label": "Daily puzzle" },
      h("div", { class: "ru-daily-art" }, dailyArt()),
      h("span", { class: "ru-chip", text: "Daily puzzle · No. " + no }),
      h("h2", { text: deck.name }),
      h("p", { text: plural(this.o.dailyLength, "tile", "tiles") + ". Same for everyone today." }),
      h("div", { class: "ru-daily-row" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Play", "data-play": "daily", onclick: () => this.start(deck, true) }),
        streak),
      week);
  };

  // A small drawing for the daily card: three tiles climbing a road.
  function dailyArt() {
    const g = s("svg", { viewBox: "0 0 120 100", fill: "none", "aria-hidden": "true" });
    const add = (tag, a) => g.appendChild(s(tag, a));
    add("path", { d: "M14 100C14 74 60 80 60 56C60 32 104 38 104 10", stroke: "#1B1530", "stroke-width": 11, "stroke-linecap": "round" });
    add("path", { d: "M14 100C14 74 60 80 60 56C60 32 104 38 104 10", stroke: "#FFFFFF", "stroke-width": 2, "stroke-dasharray": "5 6", "stroke-linecap": "round" });
    [[2, 70, "#FFFFFF"], [40, 44, "#3DDC97"], [78, 14, "#FF7A6B"]].forEach(([x, y, f]) =>
      add("rect", { x: x, y: y, width: 40, height: 22, rx: 7, fill: f, stroke: "#1B1530", "stroke-width": 3 }));
    add("path", { d: "M104 10V-2", stroke: "#1B1530", "stroke-width": 3 });
    return g;
  }

  const GROUP_ORDER = ["Money", "Big and small", "Nature and science", "Pop culture", "World", "Food and time"];
  const MEDALS = [[15, "gold", "Gold"], [10, "silver", "Silver"], [5, "bronze", "Bronze"]];
  const STOP_COLORS = ["paper", "mint", "coral", "sun", "lilac"];

  /* The map: regions in order, each a banner on the road and its stops. Stops
   * zigzag across the width; the road joins them; scenery fills the other side. */
  App.prototype.mapView = function () {
    const level = this.level();
    const last = this.st.get("last", null);
    const order = (this.o.groupOrder || GROUP_ORDER).slice();
    this.decks.forEach((d) => { const g = d.group || "More"; if (order.indexOf(g) < 0) order.push(g); });
    const groups = order.map((g) => ({ name: g, decks: this.decks.filter((d) => (d.group || "More") === g) })).filter((g) => g.decks.length);
    const wide = this.homeWide;
    const xs = wide ? [22, 50, 78, 50] : [27, 73];
    const STOP = 112, BANNER = 64;
    const items = [];
    let y = 40, k = 0;
    const pts = [{ x: 50, y: 0 }];
    groups.forEach((g) => {
      items.push({ banner: g.name, y: y });
      pts.push({ x: 50, y: y + 16 });
      y += BANNER;
      g.decks.forEach((d) => {
        const x = xs[k % xs.length];
        items.push({ deck: d, x: x, y: y, i: k });
        pts.push({ x: x, y: y + 34 });
        y += STOP; k++;
      });
    });
    const H = y + 70;
    pts.push({ x: 50, y: H });
    let d = "M" + pts[0].x + " " + pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], m = (p.y + q.y) / 2;
      d += " C" + p.x + " " + m + " " + q.x + " " + m + " " + q.x + " " + q.y;
    }
    const map = h("section", { class: "ru-map", "aria-label": "Categories", style: "height:" + H + "px" });
    map.appendChild(s("svg", { class: "ru-map-road", viewBox: "0 0 100 " + H, preserveAspectRatio: "none", width: "100%", height: H, "aria-hidden": "true" },
      s("path", { class: "r", d: d, "vector-effect": "non-scaling-stroke" }), s("path", { class: "d", d: d, "vector-effect": "non-scaling-stroke" })));
    map.appendChild(s("svg", { class: "ru-map-hills", viewBox: "0 0 100 70", preserveAspectRatio: "none", "aria-hidden": "true" },
      s("path", { class: "hill1", d: "M-5 30C15 2 30 6 50 24C68 0 86 4 105 26V75H-5z", "vector-effect": "non-scaling-stroke" }),
      s("path", { class: "hill2", d: "M-5 52C20 30 38 34 58 50C74 34 90 36 105 50V75H-5z", "vector-effect": "non-scaling-stroke" })));
    // Scenery beside each stop, on the side away from it.
    items.forEach((it) => {
      if (!it.deck) return;
      const kind = E.hash(it.deck.id + ":map") % 6;
      if (kind > 3) return;
      const sx = it.x < 50 ? 88 - (E.hash(it.deck.id) % 8) : 10 + (E.hash(it.deck.id) % 8);
      map.appendChild(h("span", { class: "ru-map-deco", "aria-hidden": "true", style: "left:" + sx + "%;top:" + (it.y + 6) + "px" }, decoArt(kind)));
    });
    [[14, 2, 1], [86, 0, 0.8]].forEach(([x, top, k2]) => map.appendChild(h("span", { class: "ru-map-deco", "aria-hidden": "true", style: "left:" + x + "%;top:" + top + "px;transform:translateX(-50%) scale(" + k2 + ")" }, decoArt(9))));
    items.forEach((it) => {
      if (it.banner) {
        map.appendChild(h("h2", { class: "ru-region", style: "top:" + it.y + "px", text: it.banner }));
        return;
      }
      const dk = it.deck, best = this.deckBest(level, dk.id);
      const medal = MEDALS.find(([n]) => best >= n);
      const isLast = last && last.deck === dk.id;
      const color = STOP_COLORS[it.i % STOP_COLORS.length];
      map.appendChild(h("button", { class: "ru-stop", type: "button", "data-deck": dk.id, style: "left:" + it.x + "%;top:" + it.y + "px",
        "aria-label": dk.name + (best ? ", best streak " + best + (medal ? ", " + medal[2].toLowerCase() + " medal" : "") : "") + (isLast ? ", last played" : ""),
        onclick: () => this.start(dk, false) },
        isLast ? h("span", { class: "ru-pin", text: "Last played" }) : null,
        h("span", { class: "ru-token", "data-c": color }, icon(ICONS[dk.id] || ICONS.other, 30, "#1B1530", 2.2),
          medal ? h("span", { class: "ru-medal", "data-m": medal[1], text: String(best) }) : null),
        h("span", { class: "ru-stop-name", text: dk.name }),
        best && !medal ? h("span", { class: "ru-stop-best", text: "Best " + best }) : null));
    });
    return h("div", { class: "ru-map-wrap" }, map);
  };

  // Small drawings for the map: tree, bush, pine, flower, cloud.
  function decoArt(kind) {
    const g = s("svg", { viewBox: "0 0 60 50", width: 60, height: 50, class: "ru-deco" });
    const add = (tag, a) => g.appendChild(s(tag, a));
    if (kind === 0) { add("path", { class: "trunk", d: "M30 48v-18" }); add("circle", { class: "leaf", cx: 30, cy: 22, r: 15 }); add("circle", { class: "leaf2", cx: 19, cy: 30, r: 9 }); }
    else if (kind === 1) { add("circle", { class: "bush", cx: 22, cy: 36, r: 12 }); add("circle", { class: "bush2", cx: 39, cy: 39, r: 9 }); }
    else if (kind === 2) { add("path", { class: "trunk", d: "M30 48v-10" }); add("path", { class: "leaf", d: "M16 40l14-26 14 26z" }); add("path", { class: "leaf2", d: "M19 28l11-20 11 20z" }); }
    else if (kind === 3) { add("path", { class: "trunk", d: "M30 48v-22" }); add("circle", { class: "flower", cx: 30, cy: 20, r: 8 }); add("circle", { class: "flower-mid", cx: 30, cy: 20, r: 3 }); add("path", { class: "leaf2", d: "M30 38c6-8 12-8 14-6c-4 6-9 8-14 6z" }); }
    else { add("path", { class: "cloud", d: "M10 34a10 10 0 0 1 4-18a13 13 0 0 1 24-6a11 11 0 0 1 20 6a9 9 0 0 1 0 18z" }); }
    return g;
  }

  function short(label) {
    const t = String(label).replace(/\s*\(.*?\)\s*/g, " ").trim();
    return t.length > 18 ? t.slice(0, 17).trim() + "…" : t;
  }

  function marks(list) {
    return h("div", { class: "ru-marks", role: "img", "aria-label": list.filter(Boolean).length + " right, " + list.filter((x) => !x).length + " wrong" },
      list.map((ok) => h("span", { class: "ru-mark", "data-ok": String(ok) }, icon(ok ? TICK : CROSS, 14, "#1B1530", 3.4))));
  }

  // ---- the game screen -------------------------------------------------------

  App.prototype.start = function (deck, daily) {
    this.clearLayers();
    const day = E.utcDay();
    this.deck = deck;
    this.daily = daily ? { day: day, no: E.dayNumber(day, this.o.epoch) } : null;
    this.lvl = daily ? "normal" : this.level();
    if (!daily) this.st.set("last", { deck: deck.id, level: this.lvl });
    this.g = E.createGame(deck, daily
      ? { rand: E.rng(E.hash("rankup:" + day + ":" + deck.id)), length: this.o.dailyLength, level: "normal" }
      : { rand: Math.random, level: this.lvl, avoid: this.st.get("seen:" + deck.id + ":" + this.lvl, []) });
    this.rememberSeen();
    this.busy = false;
    this.target = null;
    this.tiles = new Map();
    this.lastMove = null;
    this.buildGame();
    this.layoutBoard(false);
    this.scrollTo(null, false);
    this.renderHand(true);
    this.el.dataset.state = "ready";
    if (!this.st.get("hintsSeen", false)) this.showHints();
  };

  /* Remembers which tiles of this category and level came up lately (the most
   * recent 60% of what the level deals), so the next game deals others first. The daily puzzle is the same
   * for everyone, so it neither reads nor adds to this. */
  App.prototype.rememberSeen = function () {
    if (this.daily || !this.g) return;
    const key = "seen:" + this.deck.id + ":" + this.lvl, used = this.g.used;
    const seen = this.st.get(key, []).filter((id) => !used.has(id)).concat(Array.from(used));
    this.st.set(key, seen.slice(-Math.floor(this.g.sorted.length * 0.6)));
  };

  App.prototype.buildGame = function () {
    const d = this.deck;
    this.hearts = Array.from({ length: this.g.maxLives }, () => h("span", { class: "ru-heart", "data-on": "true" },
      s("svg", { viewBox: "0 0 28 26", "aria-hidden": "true" }, s("path", { class: "gone", d: HEART }), s("path", { class: "full", d: HEART }))));
    this.heartBox = h("div", { class: "ru-hearts", role: "img" }, this.hearts);
    this.streakEl = h("span", { class: "ru-chip ru-streak" });
    this.statStreak = h("b");
    this.statBest = h("b", { text: String(this.daily ? this.bestFor("normal") : this.deckBest(this.lvl, d.id)) });
    const info = h("div", { class: "ru-info" },
      h("div", { class: "ru-bar" }, this.heartBox, this.streakEl,
        h("div", { class: "ru-bar-right" },
          h("button", { class: "ru-btn ru-btn-icon", type: "button", "aria-label": "Show hints", text: "?", style: "background:var(--ru-sun);color:#1B1530", onclick: () => this.showHints() }),
          h("button", { class: "ru-btn", type: "button", text: "Exit", onclick: () => this.home() }))),
      h("div", { class: "ru-titlerow" },
        this.daily ? h("span", { class: "ru-chip", text: "Daily puzzle · No. " + this.daily.no })
          : this.lvl !== "normal" ? h("span", { class: "ru-chip", text: LEVEL_NAMES[this.lvl] }) : null,
        h("h2", { text: d.name }),
        h("span", { text: (d.top || "Highest") + " at the top" })),
      h("div", { class: "ru-sidestats" },
        h("div", { class: "ru-stat" }, h("span", { text: "Streak" }), this.statStreak),
        h("div", { class: "ru-stat" }, h("span", { text: "Best" }), this.statBest)));

    this.track = h("div", { class: "ru-track" });
    this.board = h("div", { class: "ru-board", role: "group", "aria-label": d.name + ", " + (d.top || "highest") + " at the top" }, this.track);
    this.tray = h("div", { class: "ru-tray" });
    this.game = h("div", { class: "ru-game" }, info, this.board, this.tray);
    this.screen.replaceChildren(this.game);
    this.updateStatus();
  };

  App.prototype.updateStatus = function () {
    const g = this.g;
    this.hearts.forEach((el, i) => { el.dataset.on = String(i < g.lives); });
    this.heartBox.setAttribute("aria-label", plural(g.lives, "life", "lives") + " left");
    this.streakEl.textContent = "Streak " + g.streak;
    this.statStreak.textContent = String(g.streak);
  };

  /* Where everything sits on the path, measured from the bottom of the track.
   * Points from the bottom: gap 0, tile 0, gap 1, tile 1, ... gap n. A short
   * line is stretched to fill the board and centred; as tiles arrive the
   * points close up, down to STEP_MIN, and then the board scrolls. */
  App.prototype.geometry = function (line) {
    const W = Math.max(280, this.board.clientWidth || 390);
    const Hb = Math.max(320, this.board.clientHeight || 600);
    const tileW = Math.max(134, Math.min(160, Math.floor((W - 76) / 2)));
    const off = Math.min(W * 0.25, (W - tileW) / 2 - 10);
    const n = line.length;
    const step = n ? Math.max(STEP_MIN, Math.min(STEP_MAX, (Hb - PAD_B - PAD_T) / (2 * n))) : STEP_MIN;
    let H = PAD_B + PAD_T + 2 * n * step, padB = PAD_B;
    if (H < Hb) { padB += (Hb - H) / 2; H = Hb; }
    const pts = [];
    for (let k = 0; k <= 2 * n; k++) {
      const tile = k % 2 === 1 ? line[(k - 1) / 2] : null;
      pts.push({ x: tile ? W / 2 + (tile.side === "left" ? -off : off) : W / 2, b: padB + k * step });
    }
    return { W: W, H: H, tileW: tileW, step: step, padB: padB, pts: pts, tile: (i) => pts[2 * i + 1], space: (j) => pts[2 * j] };
  };

  App.prototype.tilePos = function (geo, p) {
    return { left: p.x - geo.tileW / 2, bottom: p.b - TILE_H / 2 };
  };

  App.prototype.layoutBoard = function (animate) {
    if (!this.track || !this.g) return;
    const g = this.g, geo = this.geometry(g.line);
    this.geo = geo;
    this.track.style.height = geo.H + "px";
    this.track.querySelectorAll(".ru-road,.ru-scenery,.ru-gap,.ru-sign,.ru-slot").forEach((n) => n.remove());

    // The road: through every point, then on to the flag at the top.
    const y = (b) => geo.H - b;
    const top = geo.H - 46;
    const all = [{ x: geo.W / 2, b: 0 }].concat(geo.pts, [{ x: geo.W / 2, b: top }]);
    let d = "M" + all[0].x + " " + y(all[0].b);
    for (let i = 1; i < all.length; i++) {
      const p = all[i - 1], q = all[i], m = (y(p.b) + y(q.b)) / 2;
      d += " C" + p.x + " " + m + " " + q.x + " " + m + " " + q.x + " " + y(q.b);
    }
    const fx = geo.W / 2, fy = y(top);
    const road = s("svg", { class: "ru-road", width: geo.W, height: geo.H, viewBox: "0 0 " + geo.W + " " + geo.H, "aria-hidden": "true" },
      s("path", { class: "r", d: d }), s("path", { class: "d", d: d }),
      // the finish: a podium with a pennant on a pole, and two sparkles
      s("rect", { class: "podium", x: fx - 22, y: fy - 2, width: 44, height: 16, rx: 4 }),
      s("path", { class: "pole", d: "M" + fx + " " + (fy - 2) + "V" + (fy - 40) }),
      s("path", { class: "pennant", d: "M" + fx + " " + (fy - 40) + "h26l-7 8 7 8h-26z" }),
      s("path", { class: "spark", d: star(fx - 40, fy - 30, 8) }),
      s("path", { class: "spark2", d: star(fx + 46, fy - 6, 5) }));
    this.track.prepend(road);
    this.track.prepend(this.scenery(geo));
    // Signposts: the top and bottom of this deck's scale.
    this.track.append(
      h("span", { class: "ru-sign", style: "left:" + (fx + 34) + "px;top:" + (fy - 44) + "px", text: this.deck.top || "Highest" }),
      h("span", { class: "ru-sign ru-sign-post", style: "right:14px;bottom:12px", text: this.deck.bottom || "Lowest" }));

    // Tiles: reuse each tile's element so moves can glide.
    const keep = new Set();
    g.line.forEach((entry, i) => {
      keep.add(entry.card.id);
      let el = this.tiles.get(entry.card.id);
      if (!el) { el = this.makeTile(entry); this.tiles.set(entry.card.id, el); this.track.append(el); }
      el.style.transition = animate ? "" : "none";
      const p = this.tilePos(geo, geo.tile(i));
      el.style.width = geo.tileW + "px";
      el.style.left = p.left + "px";
      el.style.bottom = p.bottom + "px";
      el.style.transform = "";
      el.dataset.index = String(i);
      fitText(el.querySelector(".v"), MIN_VALUE_PX);
      if (!animate) { void el.offsetWidth; el.style.transition = ""; }
    });
    for (const [id, el] of this.tiles) if (!keep.has(id)) { el.remove(); this.tiles.delete(id); }
    if (this.badge) this.positionBadge();

    // The gaps: a wide bar between every pair of tiles and one at each end,
    // saying what is either side, so one tap anywhere on it places the tile.
    if (!g.over) for (let j = 0; j <= g.line.length; j++) {
      const p = geo.space(j);
      this.track.append(h("button", {
        class: "ru-gap", type: "button", "data-space": String(j),
        style: "bottom:" + (p.b - GAP_H / 2) + "px",
        "aria-label": this.spaceName(j),
        onclick: () => this.place(j, null)
      }, h("span", { class: "pill" }, h("span", { class: "plus", "aria-hidden": "true", text: "+" }), h("span", { class: "t", text: this.gapText(j) }))));
      fitText(this.track.lastChild.querySelector(".t"), MIN_GAP_PX);
    }
    if (this.target !== null) this.showTarget(this.target);
  };

  function star(cx, cy, r) {
    const q = r * 0.32;
    return "M" + cx + " " + (cy - r) + "L" + (cx + q) + " " + (cy - q) + "L" + (cx + r) + " " + cy + "L" + (cx + q) + " " + (cy + q) +
      "L" + cx + " " + (cy + r) + "L" + (cx - q) + " " + (cy + q) + "L" + (cx - r) + " " + cy + "L" + (cx - q) + " " + (cy - q) + "Z";
  }

  /* The scenery: hills along the bottom, clouds at the top, and a tree, bush,
   * pine or flower beside most tiles, on the side away from the tile, so
   * nothing ever sits on a tile or a gap. Chosen from the tile's id, so a tile
   * keeps the same neighbour for the whole game. */
  App.prototype.scenery = function (geo) {
    const W = geo.W, H = geo.H, y = (b) => H - b;
    const g = s("svg", { class: "ru-scenery", width: W, height: H, viewBox: "0 0 " + W + " " + H, "aria-hidden": "true" });
    const add = (tag, attrs) => g.appendChild(s(tag, attrs));
    add("path", { class: "hill1", d: "M-20 " + (H - 30) + "C" + W * 0.15 + " " + (H - 78) + " " + W * 0.34 + " " + (H - 70) + " " + W * 0.5 + " " + (H - 44) +
      "C" + W * 0.68 + " " + (H - 80) + " " + W * 0.86 + " " + (H - 74) + " " + (W + 20) + " " + (H - 38) + "V" + (H + 4) + "H-20Z" });
    add("path", { class: "hill2", d: "M-20 " + (H - 10) + "C" + W * 0.2 + " " + (H - 44) + " " + W * 0.42 + " " + (H - 38) + " " + W * 0.6 + " " + (H - 18) +
      "C" + W * 0.76 + " " + (H - 40) + " " + W * 0.9 + " " + (H - 38) + " " + (W + 20) + " " + (H - 16) + "V" + (H + 4) + "H-20Z" });
    const cloud = (cx, cy, k) => add("path", { class: "cloud", d:
      "M" + (cx - 24 * k) + " " + (cy + 8 * k) + "a" + 10 * k + " " + 10 * k + " 0 0 1 4-18a" + 13 * k + " " + 13 * k + " 0 0 1 24-6a" + 11 * k + " " + 11 * k + " 0 0 1 20 6a" + 9 * k + " " + 9 * k + " 0 0 1 0 18z" });
    cloud(W * 0.16, 42, 1);
    cloud(W * 0.84, 62, 0.8);
    this.g.line.forEach((e, i) => {
      const kind = E.hash(e.card.id + ":scene") % 7;
      if (kind > 4) return;
      const p = geo.tile(i), cy = y(p.b), jig = E.hash(e.card.id) % 18;
      const cx = e.side === "left" ? W - 30 - jig : 30 + jig;
      if (kind === 0) { add("path", { class: "trunk", d: "M" + cx + " " + (cy + 20) + "v-18" }); add("circle", { class: "leaf", cx: cx, cy: cy - 6, r: 15 }); add("circle", { class: "leaf2", cx: cx - 11, cy: cy + 2, r: 9 }); }
      else if (kind === 1) { add("circle", { class: "bush", cx: cx - 8, cy: cy + 6, r: 12 }); add("circle", { class: "bush2", cx: cx + 9, cy: cy + 9, r: 9 }); }
      else if (kind === 2) { add("path", { class: "trunk", d: "M" + cx + " " + (cy + 20) + "v-12" }); add("path", { class: "leaf", d: "M" + (cx - 14) + " " + (cy + 10) + "l14-26 14 26z" }); add("path", { class: "leaf2", d: "M" + (cx - 11) + " " + (cy - 2) + "l11-20 11 20z" }); }
      else if (kind === 3) { add("path", { class: "trunk", d: "M" + cx + " " + (cy + 20) + "v-20" }); add("circle", { class: "flower", cx: cx, cy: cy - 6, r: 8 }); add("circle", { class: "flower-mid", cx: cx, cy: cy - 6, r: 3 }); add("path", { class: "leaf2", d: "M" + cx + " " + (cy + 10) + "c6-8 12-8 14-6c-4 6-9 8-14 6z" }); }
      else { add("path", { class: "rock", d: "M" + (cx - 16) + " " + (cy + 18) + "l6-14 10-6 12 8 4 12z" }); }
    });
    // The signpost's pole at the bottom right.
    add("path", { class: "trunk", d: "M" + (W - 50) + " " + (H - 4) + "v-26" });
    return g;
  };

  App.prototype.spaceName = function (j) {
    const line = this.g.line;
    if (!line.length) return "Place it";
    if (j === 0) return "Place below " + line[0].card.label;
    if (j === line.length) return "Place above " + line[line.length - 1].card.label;
    return "Place between " + line[j - 1].card.label + " and " + line[j].card.label;
  };

  // What a gap says: the numbers either side, as they read on the tiles.
  App.prototype.gapText = function (j) {
    const line = this.g.line, f = (e) => E.format(e.card.value, this.deck.format);
    if (!line.length) return "Place here";
    if (j === 0) return "Below " + f(line[0]);
    if (j === line.length) return "Above " + f(line[line.length - 1]);
    return betweenText(f(line[j - 1]), f(line[j]));
  };

  App.prototype.makeTile = function (entry) {
    const el = h("button", { class: "ru-tile", type: "button", "data-id": entry.card.id, "data-c": entry.correct ? colorFor(entry.card.id) : "coral" },
      h("span", { class: "v", text: E.format(entry.card.value, this.deck.format) }),
      h("span", { class: "l", text: entry.card.label }),
      h("span", { class: "ru-pic", "aria-hidden": "true" }, icon(ICONS[this.deck.id] || ICONS.other, 13, "#1B1530", 2.8)));
    el.setAttribute("aria-label", entry.card.label + ", " + E.format(entry.card.value, this.deck.format) + (entry.correct ? "" : ", placed wrong") + ". Show details");
    el.addEventListener("click", () => { if (!this.busy && !this.dragging) this.showDetail(entry); });
    return el;
  };

  // The hand: the face-down tile waiting at the bottom.
  App.prototype.renderHand = function (arrive) {
    const card = this.g.hand;
    this.tray.replaceChildren();
    this.hand = null;
    if (!card) return;
    this.chip = h("span", { class: "ru-hand-chip", "aria-hidden": "true" });
    const hand = h("div", { class: "ru-hand" + (arrive ? " arrive" : ""), tabindex: "0", role: "button", "data-id": card.id,
      "aria-label": "Next tile: " + card.label + ". " + (card.detail ? card.detail + ". " : "") + "Drag it onto the path, or use the arrow keys and Enter." },
      this.chip,
      h("div", null, h("div", { class: "ru-hand-name", text: card.label }), card.detail ? h("div", { class: "ru-hand-detail", text: card.detail }) : null,
        h("div", { class: "ru-hand-prop" }, h("span", { text: this.deck.property || this.deck.name }), h("span", { class: "ru-q", text: "?" }))),
      h("span", { class: "ru-q", text: "?" }));
    this.tray.append(
      h("div", { class: "ru-putback", "aria-hidden": "true", text: "Drop here to put it back" }),
      h("div", { class: "ru-tray-title", text: "Next tile" }),
      hand,
      h("div", { class: "ru-tray-hint" },
        h("span", { class: "t", text: "Drag it onto the path, or tap a gap" }),
        h("span", { class: "k", text: "Drag it onto the path, or click a gap." }),
        h("span", { class: "k", text: "Let go anywhere: it drops into the open gap." }),
        h("span", { class: "k", text: "Keys: arrows to choose a gap, Enter to drop." })));
    this.hand = hand;
    this.wireHand(hand);
  };

  /* Dragging, made forgiving:
   *  - the tile floats above a finger (TOUCH_LIFT), and the gap is chosen by
   *    where the tile is, so what you see is where it lands;
   *  - the nearest gap opens wide with a ghost of the tile, and the tile says
   *    "Between X and Y";
   *  - let go anywhere and it drops into the open gap; only letting go over
   *    the tray puts it back. */
  App.prototype.wireHand = function (hand) {
    let start = null, raf = 0, last = null, inside = false, edgeSince = 0, lift = 0;
    // The path scrolls when the tile rests near its top or bottom edge, but
    // only once it has been over the path itself and has stayed at the edge
    // for a moment; every drag on a phone crosses the bottom edge on its way up.
    const EDGE = 56, DWELL = 220;
    const scroll = (now) => {
      if (!this.dragging || !last) return;
      const r = this.board.getBoundingClientRect();
      const ty = last.y - lift;
      if (ty > r.top + EDGE && ty < r.bottom - EDGE) { inside = true; edgeSince = 0; }
      const up = ty < r.top + EDGE, down = ty > r.bottom - EDGE && ty < r.bottom + 40;
      if (inside && (up || down)) {
        if (!edgeSince) edgeSince = now;
        if (now - edgeSince > DWELL) {
          const depth = up ? r.top + EDGE - ty : ty - (r.bottom - EDGE);
          this.board.scrollTop += (up ? -1 : 1) * Math.min(14, 4 + depth / 6);
        }
      } else edgeSince = 0;
      this.setTarget(this.dropTarget(last.x, last.y, lift), true);
      raf = requestAnimationFrame(scroll);
    };
    hand.addEventListener("pointerdown", (e) => {
      if (this.busy || e.button > 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      lift = e.pointerType === "touch" || e.pointerType === "pen" ? TOUCH_LIFT : 0;
      inside = false; edgeSince = 0; last = null;
      try { hand.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
    });
    hand.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!this.dragging && Math.hypot(dx, dy) < 6) return;
      if (!this.dragging) {
        this.dragging = true;
        hand.classList.remove("arrive", "back");
        hand.classList.add("dragging");
        this.tray.classList.add("dragging");
        raf = requestAnimationFrame(scroll);
      }
      last = { x: e.clientX, y: e.clientY };
      hand.style.transform = "translate(" + dx + "px," + (dy - lift * Math.min(1, Math.abs(dy) / 60)) + "px) rotate(-2deg) scale(1.06)";
      this.setTarget(this.dropTarget(e.clientX, e.clientY, lift), true);
    });
    const end = (e, cancel) => {
      if (!start || (e && e.pointerId !== start.id)) return;
      start = null;
      cancelAnimationFrame(raf);
      if (!this.dragging) return;
      const t = cancel ? null : this.target;
      setTimeout(() => { this.dragging = false; }, 0);
      hand.classList.remove("dragging");
      this.tray.classList.remove("dragging");
      if (t !== null) this.place(t, hand);
      else {
        this.setTarget(null);
        hand.classList.add("back");
        hand.style.transform = "";
      }
    };
    hand.addEventListener("pointerup", (e) => end(e, false));
    hand.addEventListener("pointercancel", (e) => end(e, true));
    hand.addEventListener("keydown", (e) => {
      if (this.busy) return;
      const n = this.g.line.length;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); this.setTarget(this.target === null ? n : Math.min(n, this.target + 1), false, true); }
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); this.setTarget(this.target === null ? 0 : Math.max(0, this.target - 1), false, true); }
      else if ((e.key === "Enter" || e.key === " ") && this.target !== null) { e.preventDefault(); this.place(this.target, null); }
      else if (e.key === "Escape" && this.target !== null) { e.preventDefault(); this.setTarget(null); }
    });
  };

  /* Where a dragged tile would land. Null only while the finger is over the
   * tray (that puts it back); anywhere else it is the gap nearest the tile,
   * clamped to the path, so letting go off to the side still places it. */
  App.prototype.dropTarget = function (x, y, lift) {
    const tr = this.tray.getBoundingClientRect();
    if (x >= tr.left && x <= tr.right && y >= tr.top && y <= tr.bottom) return null;
    return this.spaceAt(y - lift);
  };

  App.prototype.spaceAt = function (y) {
    const r = this.board.getBoundingClientRect();
    const tr = this.track.getBoundingClientRect();
    const b = tr.bottom - Math.min(Math.max(y, r.top), r.bottom);
    const j = Math.round((b - this.geo.padB) / (2 * this.geo.step));
    return Math.max(0, Math.min(this.g.line.length, j));
  };

  App.prototype.setTarget = function (j, drag, announce) {
    if (j === this.target) return;
    this.target = j;
    this.showTarget(j);
    if (drag && j !== null && navigator.vibrate) { try { navigator.vibrate(8); } catch (err) { /* not allowed */ } }
    if (announce && j !== null) {
      this.say(this.spaceName(j).replace(/^Place/, "Gap"));
      this.scrollTo(this.geo.space(j).b, true);
    }
  };

  // While choosing, the chosen gap opens wide: the tiles either side ease
  // apart and a ghost of the tile shows exactly where it will land. The tile
  // being dragged says where that is.
  App.prototype.showTarget = function (j) {
    const geo = this.geo;
    this.track.querySelectorAll(".ru-slot").forEach((n) => n.remove());
    this.g.line.forEach((entry, i) => {
      const el = this.tiles.get(entry.card.id);
      if (el) el.style.transform = j === null ? "" : i >= j ? "translateY(-18px)" : "translateY(18px)";
    });
    this.track.querySelectorAll(".ru-gap").forEach((sp) => {
      const near = j !== null && Math.abs(Number(sp.dataset.space) - j) <= 0;
      sp.style.visibility = near ? "hidden" : "";
      sp.style.transform = j === null ? "" : Number(sp.dataset.space) > j ? "translateY(-18px)" : Number(sp.dataset.space) < j ? "translateY(18px)" : "";
    });
    if (this.chip) {
      this.chip.textContent = j === null ? "" : this.gapText(j);
      this.chip.style.visibility = j === null ? "hidden" : "visible";
    }
    if (j === null) return;
    const p = geo.space(j), w = geo.tileW + 16;
    this.track.append(h("div", { class: "ru-slot", "aria-hidden": "true",
      style: "width:" + w + "px;left:" + (p.x - w / 2) + "px;bottom:" + (p.b - 33) + "px" }));
  };

  App.prototype.scrollTo = function (b, smooth) {
    const board = this.board;
    if (!board) return;
    const trackTop = this.track.offsetTop;
    const target = b === null ? board.scrollHeight : trackTop + this.geo.H - b - board.clientHeight / 2;
    board.scrollTo({ top: Math.max(0, target), behavior: smooth && !this.reduce ? "smooth" : "auto" });
  };

  // ---- placing a tile ----------------------------------------------------------

  App.prototype.place = async function (j, fromEl) {
    if (this.busy || !this.g || this.g.over || !this.g.hand) return;
    this.busy = true;
    this.el.dataset.state = "busy";
    const g = this.g, deck = this.deck;
    const oldGeo = this.geo;
    const handRect = (fromEl || this.hand).getBoundingClientRect();
    const res = E.place(g, j);
    this.rememberSeen();
    const entry = g.line[res.finalIndex];
    this.target = null;
    this.track.querySelectorAll(".ru-slot,.ru-gap").forEach((n) => n.remove());
    if (this.badge) { this.badge.remove(); this.badge = null; }
    this.g.line.forEach((e) => { const el = this.tiles.get(e.card.id); if (el) el.style.transform = ""; });

    // 1. The tile lands in the chosen space, face down.
    const el = this.makeTile(entry);
    el.dataset.c = "sun";
    el.querySelector(".v").textContent = "?";
    const drop = this.tilePos(oldGeo, oldGeo.space(j));
    el.style.width = oldGeo.tileW + "px";
    el.style.left = drop.left + "px";
    el.style.bottom = drop.bottom + "px";
    el.style.transition = "none";
    this.track.append(el);
    this.tiles.set(entry.card.id, el);
    if (this.hand) this.hand.style.visibility = "hidden";
    if (!this.reduce) {
      const r = el.getBoundingClientRect();
      await done(el.animate([
        { transform: "translate(" + (handRect.left - r.left) + "px," + (handRect.top - r.top) + "px) rotate(-4deg)" },
        { transform: "none" }], { duration: fromEl ? 150 : 240, easing: "cubic-bezier(.3,.7,.4,1)" }));
      el.classList.add("squash");
      await wait(180);
      el.classList.remove("squash");
    }

    // 2. The reveal: the ? turns into the number.
    el.querySelector(".v").textContent = E.format(entry.card.value, deck.format);
    fitText(el.querySelector(".v"), MIN_VALUE_PX);
    el.classList.add("flip");
    el.dataset.c = res.correct ? colorFor(entry.card.id) : "coral";
    await wait(this.reduce ? 150 : 320);
    el.classList.remove("flip");

    // 3. Everything moves to its true place; a wrong tile hops there along the path.
    const geo = this.geometry(g.line);
    const final = this.tilePos(geo, geo.tile(res.finalIndex));
    // One hop per tile it passes: through the + spaces of the new line.
    const waypoints = [];
    if (!res.correct) {
      if (res.finalIndex > j) for (let k = j + 1; k < res.finalIndex; k++) waypoints.push(this.tilePos(geo, geo.space(k)));
      else for (let k = j - 1; k > res.finalIndex; k--) waypoints.push(this.tilePos(geo, geo.space(k)));
    }
    this.layoutBoard(true);
    el.style.transition = "none";
    el.style.left = final.left + "px";
    el.style.bottom = final.bottom + "px";
    void el.offsetWidth;
    if (this.reduce) {
      el.classList.add("appear");
    } else {
      const from = [drop].concat(waypoints, [final]);
      const hops = from.length - 1;
      const per = Math.min(260, 1200 / Math.max(1, hops));
      const at = (p, lift) => "translate(" + (p.left - final.left) + "px," + (final.bottom - p.bottom - lift) + "px) scale(" + (lift ? 1.08 : 1) + ")";
      const frames = [];
      for (let i = 0; i < from.length; i++) {
        frames.push({ transform: at(from[i], 0), offset: i / hops });
        if (i < hops) {
          const mid = { left: (from[i].left + from[i + 1].left) / 2, bottom: (from[i].bottom + from[i + 1].bottom) / 2 };
          frames.push({ transform: at(mid, res.correct ? 6 : 22), offset: (i + 0.5) / hops });
        }
      }
      await done(el.animate(frames, { duration: res.correct ? 220 : per * hops, easing: "ease-in-out" }));
      el.classList.add(res.correct ? "pulse" : "squash");
      setTimeout(() => el.classList.remove("pulse", "squash"), 540);
    }
    el.style.transition = "";

    // 4. Hearts, streak, the words.
    if (!res.correct) {
      const lost = this.hearts[g.lives];
      if (lost) { lost.dataset.lost = ""; setTimeout(() => delete lost.dataset.lost, 450); }
      const moved = Math.abs(res.finalIndex - j);
      this.badge = h("span", { class: "ru-badge", "data-for": entry.card.id, text: "Wrong · moved " + (res.finalIndex > j ? "up " : "down ") + moved });
      this.track.append(this.badge);
      this.positionBadge();
    }
    this.updateStatus();
    if (res.correct && g.streak > 0 && g.streak % 5 === 0) this.burst(el, g.streak);
    this.lastMove = res;
    const where = this.whereText(res.finalIndex);
    this.say((res.correct ? "Right. " : "Wrong. ") + entry.card.label + ": " + E.format(entry.card.value, deck.format) + ". " + where);
    this.scrollTo(geo.tile(res.finalIndex).b, true);

    // 5. Next tile, or the end.
    if (this.relayout) { this.relayout = false; this.layoutBoard(false); }
    if (g.over) {
      await wait(this.reduce ? 100 : 500);
      this.layoutBoard(false);
      this.busy = false;
      this.end();
      return;
    }
    this.renderHand(!this.reduce);
    this.busy = false;
    this.el.dataset.state = "ready";
    if (fromEl === null && document.activeElement === this.el.ownerDocument.body) this.hand.focus({ preventScroll: true });
  };

  /* Every 5 in a row: confetti from the tile and a "5 in a row!" badge. */
  App.prototype.burst = function (tile, n) {
    const left = parseFloat(tile.style.left) + tile.offsetWidth / 2, bottom = parseFloat(tile.style.bottom) + TILE_H / 2;
    // The badge sits on the tile itself, centred on the path, above everything.
    const badge = h("span", { class: "ru-burst", text: n + " in a row!", style: "left:" + this.geo.W / 2 + "px;bottom:" + (bottom - 16) + "px" });
    this.track.append(badge);
    this.streakEl.classList.add("hot");
    setTimeout(() => { badge.remove(); this.streakEl && this.streakEl.classList.remove("hot"); }, 1700);
    this.say(n + " in a row!");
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
    const id = this.badge.dataset.for, el = this.tiles.get(id);
    if (!el) return;
    const left = parseFloat(el.style.left), bottom = parseFloat(el.style.bottom);
    this.badge.style.left = Math.max(4, left + 6) + "px";
    this.badge.style.bottom = bottom + TILE_H - 4 + "px";
  };

  // ---- the end ---------------------------------------------------------------

  App.prototype.end = function () {
    const g = this.g, deck = this.deck;
    this.el.dataset.state = "over";
    // Best streaks: per category at this level (the medals on the map), and
    // overall at this level.
    const prev = this.daily ? 0 : this.deckBest(this.lvl, deck.id);
    const best = Math.max(prev, g.bestStreak);
    if (!this.daily) {
      this.st.set("best:" + this.lvl + ":" + deck.id, best);
      this.st.set("best:" + this.lvl, Math.max(this.bestFor(this.lvl), g.bestStreak));
    }
    const newBest = !this.daily && g.bestStreak > prev && g.bestStreak > 0;
    const medalNow = MEDALS.find(([n]) => best >= n), medalBefore = MEDALS.find(([n]) => prev >= n);
    const newMedal = !this.daily && medalNow && (!medalBefore || medalNow[0] > medalBefore[0]) ? medalNow[2] : null;
    const list = g.placements.map((p) => p.correct);
    let result = null;
    if (this.daily) {
      result = { score: g.score, length: this.o.dailyLength, marks: list, deck: deck.id };
      this.st.set("daily:" + this.daily.day, result);
      const d = this.st.get("dailyDays", { n: 0, last: null });
      if (d.last !== this.daily.day) {
        const gap = d.last ? Math.round((Date.parse(this.daily.day + "T00:00:00Z") - Date.parse(d.last + "T00:00:00Z")) / 86400000) : 99;
        this.st.set("dailyDays", { n: gap === 1 ? d.n + 1 : 1, last: this.daily.day });
      }
    }
    if (typeof this.o.onGameOver === "function") {
      try { this.o.onGameOver({ deck: deck.id, daily: !!this.daily, score: g.score, bestStreak: g.bestStreak, placements: g.placements.slice(), outcome: g.outcome }); }
      catch (err) { console.error(err); }
    }
    const perfect = this.daily && g.score === this.o.dailyLength;
    const title = newBest ? "New best streak!" : perfect ? "Perfect puzzle!" : g.outcome === "deck" ? "You placed every tile"
      : this.daily && g.outcome === "complete" ? "Puzzle done" : "Game over";
    const sub = (newBest ? (prev ? g.bestStreak + " right in a row beats your " + prev + " on " + deck.name + "." : "Your first streak on " + deck.name + ": " + g.bestStreak + " in a row.")
      : perfect ? "Every tile in the right place." : "") + (newMedal ? " You earned the " + newMedal.toLowerCase() + " medal." : "");
    const art = newBest || perfect ? "trophy" : g.score >= 5 ? "medal" : "flag";
    const close = E.closestCall(g);
    const fmt = (v) => E.format(v, deck.format);
    const text = this.daily ? this.dailyText(this.daily.no, deck, result) : this.o.title + " · " + deck.name + "\nScore " + g.score + " · best streak " + g.bestStreak + "\n" + list.map((x) => (x ? "✓" : "✗")).join("");
    const panel = h("section", { class: "ru-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      h("div", { class: "ru-end-art", "data-art": art }, endArt(art)),
      h("div", { class: "ru-end-head" },
        h("span", { class: "ru-chip", text: deck.name + (this.lvl !== "normal" ? " · " + LEVEL_NAMES[this.lvl] : "") }),
        h("h2", { id: "ru-end-title", text: title }), sub ? h("p", { class: "ru-end-sub", text: sub.trim() }) : null),
      h("div", { class: "ru-scores" },
        h("div", { class: "ru-score" }, h("span", { text: "Score" }), h("b", { text: this.daily ? g.score + "/" + this.o.dailyLength : String(g.score) })),
        h("div", { class: "ru-score" }, h("span", { text: "Best streak" }), h("b", { text: String(this.daily ? g.bestStreak : best) }))),
      list.length ? h("div", null, h("div", { class: "ru-panel-note", style: "margin-bottom:8px", text: "Your game" }), marks(list)) : null,
      close ? h("div", { class: "ru-panel-note" }, "Closest call you got right: ", h("b", { text: close.label + ", " + fmt(close.value) })) : null,
      h("div", { class: "ru-actions" },
        this.daily ? null : h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Play again", "data-act": "again", onclick: () => this.start(deck, false) }),
        h("div", { class: "ru-actions-row" },
          h("button", { class: "ru-btn", type: "button", text: "Share result", onclick: (e) => this.share(text, e.currentTarget) }),
          h("button", { class: "ru-btn", type: "button", text: this.daily ? "More games" : "Home", "data-act": "home", onclick: () => this.home() }))),
      this.daily ? h("div", { class: "ru-next" }, h("span", { text: "Next daily puzzle" }), h("b", { text: "in " + hoursLeft(E.msToNextDay()) })) : null);
    this.overlay(panel, () => this.home(), true);
    this.say(title + ". Score " + g.score + ".");
  };

  /* The drawing at the top of the end panel: a trophy for a new best streak
   * or a perfect puzzle, a medal for 5 or more, a flag otherwise. */
  function endArt(kind) {
    const g = s("svg", { viewBox: "0 0 352 150", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" });
    const add = (tag, a) => g.appendChild(s(tag, a));
    add("path", { class: "ground", d: "M0 124C60 100 120 116 176 108C240 98 300 116 352 106V150H0z" });
    const cx = 176;
    if (kind === "trophy") {
      add("rect", { class: "base", x: cx - 30, y: 116, width: 60, height: 16, rx: 4 });
      add("rect", { class: "paper", x: cx - 16, y: 100, width: 32, height: 18, rx: 3 });
      add("path", { class: "paper", d: "M" + (cx - 26) + " 20h52v30a26 26 0 0 1-52 0z" });
      add("path", { class: "line", d: "M" + (cx - 26) + " 28h-14a14 14 0 0 0 16 24M" + (cx + 26) + " 28h14a14 14 0 0 1-16 24M" + cx + " 76v24" });
      add("path", { class: "coral", d: star(cx, 44, 12) });
    } else if (kind === "medal") {
      add("path", { class: "violet", d: "M" + (cx - 26) + " 10h18l14 34h-18zM" + (cx + 26) + " 10h-18l-14 34h18z" });
      add("circle", { class: "sun", cx: cx, cy: 74, r: 30 });
      add("circle", { class: "paper", cx: cx, cy: 74, r: 18 });
      add("path", { class: "coral", d: star(cx, 74, 10) });
    } else {
      add("path", { class: "line", d: "M" + (cx - 20) + " 128V22" });
      add("path", { class: "coral", d: "M" + (cx - 20) + " 24h56l-12 16 12 16h-56z" });
      add("rect", { class: "base", x: cx - 40, y: 120, width: 40, height: 12, rx: 4 });
    }
    // confetti
    [[70, 34, -25, "coral"], [278, 30, 30, "mint"], [96, 86, 15, "violet"], [262, 88, -40, "paper"], [44, 104, 50, "mint"], [304, 104, -10, "coral"]]
      .forEach(([x, y, r, c]) => add("rect", { class: c + " bit", x: x, y: y, width: 12, height: 6, rx: 1, transform: "rotate(" + r + " " + (x + 6) + " " + (y + 3) + ")" }));
    add("path", { class: "paper bit", d: star(228, 24, 7) });
    add("path", { class: "paper bit", d: star(124, 54, 5) });
    return g;
  }

  App.prototype.dailyText = function (no, deck, r) {
    return this.o.title + " No. " + no + " · " + deck.name + "\n" + r.marks.map((x) => (x ? "✓" : "✗")).join("") + "  " + r.score + "/" + r.length;
  };

  App.prototype.share = async function (text, btn) {
    const old = btn.textContent;
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) await navigator.share({ text: text });
      else { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; setTimeout(() => { btn.textContent = old; }, 2000); }
    } catch (err) { /* the player closed the share sheet */ }
  };

  // ---- overlays: details and hints --------------------------------------------------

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

  App.prototype.showDetail = function (entry) {
    const deck = this.deck, card = entry.card;
    const f = Object.assign({}, deck.format);
    f.compactFrom = Math.max(f.compactFrom === null ? Infinity : f.compactFrom || 1000, 1e6);
    f.sig = Math.max(f.sig || 3, 4);
    const verdict = entry.start ? "The starting tile" : entry.correct ? "Right, first time" : "Wrong, it was moved";
    let close;
    const panel = h("section", { class: "ru-detail", role: "dialog", "aria-modal": "true", "aria-label": card.label, "data-c": entry.correct ? colorFor(card.id) : "coral" },
      h("div", { style: "display:flex;justify-content:space-between;align-items:flex-start;gap:10px" },
        h("span", { class: "ru-chip", text: deck.name }),
        h("button", { class: "ru-btn ru-btn-icon", type: "button", "aria-label": "Close", onclick: () => close() }, icon(CROSS, 18, "#1B1530", 3))),
      h("h3", { text: card.label }),
      h("div", { class: "prop", text: deck.property || deck.name }),
      h("div", { class: "big", text: E.format(card.value, f) }),
      card.detail ? h("p", { text: card.detail.replace(/\.?$/, ".") }) : null,
      h("div", { class: "ru-verdict" }, h("span", { text: "You placed it" }), h("b", { text: verdict })),
      card.source ? h("a", { href: card.source, target: "_blank", rel: "noopener noreferrer" }, "Read more on Wikipedia", icon("M7 17L17 7M9 7h8v8", 16, "currentColor", 2.6)) : null);
    close = this.overlay(panel, null, false);
  };

  App.prototype.showHints = function () {
    if (!this.track) return;
    this.closeOverlay && this.closeOverlay();
    const el = this.el;
    el.dataset.hints = "";
    const top = this.deck.top || "Highest";
    let box;
    const close = () => {
      box.remove();
      delete el.dataset.hints;
      this.closeOverlay = null;
      this.st.set("hintsSeen", true);
      if (this.hand) this.hand.focus({ preventScroll: true });
    };
    const got = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: "Got it", onclick: close });
    const wide = el.clientWidth >= 900;
    const step = (n, strong, rest) => h("li", null, h("span", { class: "ru-num", text: String(n) }), h("span", null, h("b", { text: strong }), rest));
    // One card at the top, clear of the tray and the path, on any screen size.
    box = h("div", { class: "ru-hints", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-hints-title" },
      h("div", { class: "ru-hints-dim" }),
      h("div", { class: "ru-hints-card" },
        h("h2", { id: "ru-hints-title", text: "How to play" }),
        h("ol", null,
          step(1, "Drag the yellow tile", (wide ? " onto the path." : " up onto the path.") + " The gap it will land in opens up; let go anywhere."),
          step(2, wide ? "Or click a gap" : "Or tap a gap", " to drop it there."),
          step(3, top + " goes at the top.", " A wrong tile costs a heart and hops to where it belongs.")),
        got));
    el.append(box);
    this.closeOverlay = close;
    got.focus({ preventScroll: true });
  };

  // ---- public ------------------------------------------------------------------

  root.RankUp = {
    version: "0.1.0",
    fitText: fitText,
    betweenText: betweenText,
    MIN_VALUE_PX: MIN_VALUE_PX,
    MIN_GAP_PX: MIN_GAP_PX,
    mount(el, opts) {
      if (!el) throw new Error("RankUp.mount: no element");
      const app = new App(el, opts);
      return { home: () => app.home(), play: (id, daily) => { const d = app.decks.find((x) => x.id === id); if (d) app.start(d, !!daily); } };
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
