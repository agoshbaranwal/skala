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

  /* fmt: { kind: "number" | "year" | "duration" | "mass" | "distance" | "crore",
   *        prefix, suffix, sig (3), compactFrom (1000; Infinity = never),
   *        base ("seconds" | "minutes", for duration), one (suffix for exactly 1) } */
  let local = null; // set by src/i18n.js when the player's language isn't English
  function setLocale(fn) { local = fn; }
  function format(v, fmt) {
    if (local) return local(v, fmt);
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
      case "crore": // Indian money in crore of rupees (10 million each), the way Indian papers write it: "₹1,852 crore";
        // outside India (api.indianMoney false) the same rupees in millions and billions: "₹18.5B" (13 Nov 2026)
        if (api.indianMoney === false) return "\u20B9" + compact(v * 1e7, sig, 1e6);
        return "\u20B9" + compact(v, sig, Infinity) + " crore";
      default: {
        if (v === 1 && f.one) return (f.prefix || "") + "1" + f.one;
        const from = f.compactFrom === undefined ? 1000 : f.compactFrom === null ? Infinity : f.compactFrom;
        let body = compact(v, sig, from);
        if (f.prefix === "$" && /^-?\d+\.\d$/.test(body)) body += "0"; // money: $11.30, never $11.3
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
  /* The day a daily puzzle belongs to: the player's own calendar day, so it changes at their midnight,
   * the same moment the streak's day does (round 3, 9 Nov 2026: with UTC, an Indian player's puzzle
   * changed at 5:30 am while the streak changed at midnight, and the screens disagreed about the
   * date). Everyone gets the same puzzle on the same date, like Wordle. (The name is from before.) */
  function utcDay(date) {
    const d = date || new Date(), p = (n) => (n < 10 ? "0" : "") + n;
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  function dayNumber(day, epoch) {
    return Math.round((Date.parse(day + "T00:00:00Z") - Date.parse((epoch || "2026-11-01") + "T00:00:00Z")) / 86400000) + 1;
  }

  function msToNextDay(now) {
    const n = now || new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() - n.getTime();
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

  // How familiar a card is where the player is (Round 25): "in", "eu", "us", or "all" for the games two people share (the
  // build's kn: four digits, in · eu · us · all); anywhere else, its worldwide rating.
  const REGION_AT = { in: 0, eu: 1, us: 2, all: 3 };
  function knownIn(c, region) {
    const i = region ? REGION_AT[region] : undefined;
    return (i !== undefined && c.kn ? +c.kn[i] : 0) || c.known || 1;
  }

  function createGame(deck, opts) {
    const o = opts || {};
    const level = LEVELS[o.level] ? o.level : "normal";
    const def = LEVELS[level];
    const region = REGION_AT[o.region] !== undefined ? o.region : null;
    // A deck too small to split at this level is dealt whole.
    const eligible = deck.cards.filter((c) => knownIn(c, region) <= def.known);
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
      region: region,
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
    const rated = unseen.filter((c) => knownIn(c, g.region) === want);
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

  /* Today's category. A deck counts only from the day it was added ("since"), and a deck taken out of
   * Today's puzzle keeps its past days ("dailyUntil"): adding or retiring a category never changes a day
   * that has already been. Before either field existed this drew from every deck sorted by id, so every
   * day up to 10 Nov 2026 comes out exactly as it did. */
  /* Event days (Round 21, from the research: puzzles that spread were posted where fans already were, on the day of their
   * event). On these dates today's puzzle is the category the day is about, for everyone. Only dates still to come are ever
   * added, so a day already played never changes. One line per date: "YYYY-MM-DD": "category id". */
  const EVENT_DAYS = {
    "2026-12-25": "boxoffice",   // Christmas: the films everyone is watching
    "2026-12-26": "cricketruns"  // the Boxing Day Test
  };
  function dailyDeck(decks, day) {
    // A fan pack's categories (IPL, Bollywood, K-pop) are for their fans, never everyone's Today's puzzle: "daily": false.
    const pool = decks.filter((d) => d.daily !== false && (!d.since || d.since <= day) && (!d.dailyUntil || day <= d.dailyUntil)).sort((a, b) => (a.id < b.id ? -1 : 1));
    const ev = EVENT_DAYS[day] && pool.find((d) => d.id === EVENT_DAYS[day]);
    return ev || pool[Math.floor(rng(hash("rankup:" + day))() * pool.length)];
  }

  const api = {
    LIVES, LEVELS, MIN_CARDS,
    format, setLocale, rng, hash, utcDay, dayNumber, dailyDeck, msToNextDay,
    checkDeck, createGame, place, skip, hint, closestCall, slotsFor, knownIn
  };
  root.RankUpEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
