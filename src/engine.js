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
    hard: { lives: 3, known: 3, mix: [[3, 0.6], [2, 0.3], [1, 0.1]], spread: "close" },
    /* The climb (Round 29, his pick 27 Nov 2026: "The climb definitely"): no level to choose. Every game deals from the
     * whole category and climbs: Easy's rule until 8 right, Medium's until 16, then Hard's. `climb` marks it; its mix and
     * spread are read from the stage at each draw (stageOf), so a game gets harder exactly as the player gets it right. */
    climb: { lives: 3, known: 3, mix: [[1, 1]], spread: "far", climb: true }
  };
  const CLIMB = [["easy", 0], ["normal", 8], ["hard", 16]];
  // The stage of the climb after this many right answers.
  function stageOf(right) { let st = "easy"; for (let i = 0; i < CLIMB.length; i++) if (right >= CLIMB[i][1]) st = CLIMB[i][0]; return st; }
  // A game of a set length (today's) climbs by tiles placed: the first 40% Easy, to 70% Medium, the rest Hard.
  function placedStage(placed, length) { const f = placed / Math.max(1, length); return f < 0.4 ? "easy" : f < 0.7 ? "normal" : "hard"; }
  // How many right answers until the next stage (Infinity on the last).
  function toNextStage(right) { for (let i = 0; i < CLIMB.length; i++) if (CLIMB[i][1] > right) return CLIMB[i][1] - right; return Infinity; }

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
    // Rounded first, then split (Round 26: 7,170 s showed as "1 hr 60 min").
    if (s >= 3600 - 30) {
      const tm = Math.round(s / 60), h = Math.floor(tm / 60), m = tm % 60;
      return sign + h + " hr" + (m ? " " + m + " min" : "");
    }
    if (s >= 60 - 0.5) {
      const ts = Math.round(s), m = Math.floor(ts / 60), r = ts % 60;
      return sign + m + " min" + (r ? " " + r + " sec" : "");
    }
    return sign + trim(s, sig) + " sec";
  }

  /* fmt: { kind: "number" | "year" | "duration" | "mass" | "distance" | "crore" | "inr",
   *        prefix, suffix, currency ("USD" | "EUR" | "GBP" | "INR"), sig (3), compactFrom (1000; Infinity = never),
   *        base ("seconds" | "minutes", for duration), one (suffix for exactly 1) } */
  let local = null; // set by src/i18n.js when the player's language isn't English
  function setLocale(fn) { local = fn; }
  // Round 27: each country's own currency, written the way its shops do (a category in it shows only there).
  const SIGN = { USD: "$", EUR: "\u20AC", GBP: "\u00A3", INR: "\u20B9", CAD: "$", AUD: "$", MXN: "$", ARS: "$", BRL: "R$", JPY: "\u00A5", KRW: "\u20A9", IDR: "Rp", CHF: "CHF " };
  /* Rupees the way Indian price lists and papers write them (Round 26 research): full rupees below a lakh, then lakh,
   * crore and lakh crore. Outside India (api.indianMoney false), the same rupees in millions and billions. */
  function inr(v, sig) {
    if (api.indianMoney === false) return "\u20B9" + compact(v, sig, 1e6);
    const a = Math.abs(v), n = (x) => Number(x.toPrecision(sig)).toLocaleString("en-IN", { maximumFractionDigits: 2 });
    if (a < 1e5) return "\u20B9" + Math.round(v).toLocaleString("en-IN");
    if (a < 1e7) return "\u20B9" + n(v / 1e5) + " lakh";
    if (a < 1e12) return "\u20B9" + n(v / 1e7) + " crore";
    return "\u20B9" + n(v / 1e12) + " lakh crore";
  }
  /* The US sees feet, miles, pounds, mph and \u00B0F; the UK miles for distances and mph (Round 26: "Any amount should be
   * comparable"). Only what is shown changes: one value is stored, and a fixed factor never changes an order. */
  function imperial(v, f, units) {
    const s = f.suffix, k = f.kind, us = units === "us";
    if (k === "distance") {
      if (us && Math.abs(v) < 1.609344) return { v: v * 3280.84, f: { suffix: " ft", sig: f.sig, compactFrom: null } };
      if (!us && Math.abs(v) < 1) return null;
      return { v: v * 0.621371, f: { suffix: " mi", sig: f.sig, compactFrom: f.compactFrom || 1e6 } };
    }
    if (s === " km/h") return { v: v * 0.621371, f: Object.assign({}, f, { suffix: " mph" }) };
    if (!us) return null;
    if (k === "mass") {
      const lb = v * 2.20462;
      if (Math.abs(lb) < 1) return { v: lb * 16, f: { suffix: " oz", sig: f.sig, compactFrom: null } };
      if (Math.abs(lb) < 10000) return { v: lb, f: { suffix: " lb", sig: f.sig, compactFrom: null } };
      return { v: lb / 2000, f: { suffix: " tons", sig: f.sig, compactFrom: f.compactFrom || 1e6 } };
    }
    if (s === " m") return { v: v * 3.28084, f: Object.assign({}, f, { suffix: " ft" }) };
    if (s === " km\u00B2") return { v: v * 0.386102, f: Object.assign({}, f, { suffix: " sq mi" }) };
    if (s === "\u00B0C" || s === " \u00B0C") return { v: v * 1.8 + 32, f: Object.assign({}, f, { suffix: "\u00B0F" }) };
    return null;
  }
  function format(v, fmt) {
    if (api.units && fmt && fmt.kind !== "year") { const c = imperial(v, fmt, api.units); if (c) { v = c.v; fmt = c.f; } }
    if (local) return local(v, fmt);
    return base(v, fmt);
  }
  // The English, metric way: what the checks and the deal compare, so every phone deals a shared game alike.
  function base(v, fmt) {
    const f = fmt || {};
    const sig = f.sig || 3;
    switch (f.kind) {
      case "year":
        v = Math.round(v); // a count-up passes through fractions; a year is always whole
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
      case "inr":
        return inr(v, sig);
      case "crore": // Indian money in crore of rupees (10 million each), the way Indian papers write it: "₹1,852 crore";
        // outside India (api.indianMoney false) the same rupees in millions and billions: "₹18.5B" (13 Nov 2026)
        if (api.indianMoney === false) return "\u20B9" + compact(v * 1e7, sig, 1e6);
        return "\u20B9" + compact(v, sig, Infinity) + " crore";
      default: {
        // An Indian category's counts the way Indian papers write them (Round 26 research): 1,965 · 4.5 lakh · 1.84 crore.
        if (f.indian && api.indianMoney !== false && !f.currency) {
          const a = Math.abs(v), n = (x) => Number(x.toPrecision(sig)).toLocaleString("en-IN", { maximumFractionDigits: 2 });
          return a < 1e5 ? Math.round(v).toLocaleString("en-IN") + (f.suffix || "") : a < 1e7 ? n(v / 1e5) + " lakh" + (f.suffix || "") : n(v / 1e7) + " crore" + (f.suffix || "");
        }
        const pre = f.currency ? SIGN[f.currency] || "" : f.prefix || "";
        if (v === 1 && f.one) return pre + "1" + f.one;
        const from = f.compactFrom === undefined ? 1000 : f.compactFrom === null ? Infinity : f.compactFrom;
        let body = compact(v, sig, from);
        if ((f.currency || f.prefix === "$") && /^-?\d+\.\d$/.test(body)) body += "0"; // money: $11.30, never $11.3
        const neg = body.startsWith("-");
        return (neg ? "-" : "") + pre + (neg ? body.slice(1) : body) + (f.suffix || "");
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
      const display = base(c.value, deck.format);
      // The card must not give its own answer away.
      if (text.includes(String(c.value)) || text.includes(display)) problems.push(c.id + " (" + who + "): gives its value away");
      // Two tiles may show the same number only when they belong to different regions (Round 26: Malgudi Days and The
      // Little Prince are both 1943); a game never deals two tiles that show the same number (tooClose).
      // A built deck (kn, no kr) was checked from its source by the build; the game never deals the two together.
      const twin = shown.get(display), built = c.kn || (twin && twin.c.kn);
      if (twin && !built && !(homeOf(c) && homeOf(twin.c) && homeOf(c) !== homeOf(twin.c))) problems.push(who + " and " + twin.who + " both show " + display);
      else if (!twin) shown.set(display, { who: who, c: c });
    }
    if (deck.cards.length < MIN_CARDS) problems.push("only " + deck.cards.length + " cards (at least " + MIN_CARDS + ")");
    return problems;
  }

  // Where a card is best known (Round 26): the regions that rate it 1 (or, without a rating, nowhere in particular).
  // (Round 27: a card may also be rated for the new regions and for single countries, e.g. jp or de; those count too.)
  const rated = (c) => Object.keys(c.kr).filter((k) => [1, 2, 3].includes(c.kr[k]));
  function homeOf(c) {
    if (!c.kr) return "";
    const ks = rated(c), lo = Math.min(...ks.map((k) => c.kr[k]));
    return ks.filter((r) => c.kr[r] === lo).sort().join(",");
  }
  /* A tile a region hardly knows and another knows well isn't dealt there (Round 26, his words: "If someone opens in
   * India, they should see more Indian content and no content specific to Europe"). The build ships it as 9 in kn. */
  function notHere(c, r) {
    if (!c.kr || c.kr[r] !== 3) return false;
    return rated(c).some((o) => o !== r && c.kr[o] === 1);
  }

  // ---- a game ------------------------------------------------------------

  // How familiar a card is where the player is (Round 25): "in", "eu", "us", or "all" for the games two people share (the
  // build's kn: four digits, in · eu · us · all); anywhere else, its worldwide rating.
  // Round 27: the new regions' digits come after "all", so the first four keep their places.
  const REGION_AT = { in: 0, eu: 1, us: 2, all: 3, au: 4, br: 5, latam: 6, jp: 7, kr: 8, id: 9 };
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
    const dealable = deck.cards.filter((c) => knownIn(c, region) < 9); // 9: another region's own tile
    const cards = eligible.length >= MIN_POOL ? eligible : dealable.length >= MIN_POOL ? dealable : deck.cards;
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
      // No two tiles in one game show the same number or sit closer than the deck's gap (1% unless it says): a coin flip
      // isn't a question. Off only for the days of today's puzzle dealt before it existed (their tiles never change).
      gap: o.gap === false ? 0 : deck.gap || 0.01,
      spread: def.spread,
      mix: def.mix,
      climb: !!def.climb,
      // Today's game climbs by tiles placed, not by answers, so everyone is dealt the same ten tiles (one game for all).
      climbBy: def.climb && o.climbBy === "placed" && o.length ? "placed" : "right",
      stage: def.climb ? "easy" : level,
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
    // Card Table (Round 29) opens on two placed tiles, a gap to fill from the first second. The second is dealt far from
    // the first (Easy's rule), and the line stays in true order.
    if (o.starts === 2 && first) {
      const second = deal(g);
      if (second) {
        const at = second.value < first.value ? 0 : 1;
        g.line.splice(at, 0, { card: second, side: at === 0 ? "right" : "left", correct: true, start: true });
      }
    }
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
    const all = g.sorted.filter((c) => !g.used.has(c.id));
    if (!all.length) return null;
    // A set order comes first. Ids this level doesn't hold are passed over.
    while (g.order.length) {
      const id = g.order.shift(), set = all.find((c) => c.id === id);
      if (set) { g.used.add(id); return set; }
    }
    const left = all;
    // Within whatever is chosen from, a tile too close to one already dealt goes only when nothing else is left.
    const fair = (list) => { if (!g.gap) return list; const ok = list.filter((c) => !tooClose(g, c)); return ok.length ? ok : list; };
    // A tile missed before comes back now and then, but never as the free first tile.
    if (g.due.size && g.line.length && b < DUE_CHANCE) {
      const back = fair(left.filter((c) => g.due.has(c.id)));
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
    const unseen = fair(fresh.length ? fresh : left);
    // The climb reads its rule from the stage it has reached; a fixed level keeps its own.
    if (g.climb) g.stage = g.climbBy === "placed" ? placedStage(g.placements.length, g.length) : stageOf(g.score);
    const rule = g.climb ? LEVELS[g.stage] : g, mix = rule.mix, spread = rule.spread;
    // Which familiarity to draw this time; if none of it is left, any will do.
    let want = mix[mix.length - 1][0];
    for (let i = 0, sum = 0; i < mix.length; i++) {
      sum += mix[i][1];
      if (m < sum) { want = mix[i][0]; break; }
    }
    const rated = unseen.filter((c) => knownIn(c, g.region) === want);
    const pool = rated.length ? rated : unseen;
    const N = g.sorted.length;
    const lineRanks = g.line.map((e) => g.rank.get(e.card.id));
    const dist = (c) => lineRanks.reduce((m, r) => Math.min(m, Math.abs(g.rank.get(c.id) - r)), Infinity);
    const third = Math.min(2, Math.floor(b * 3));
    const inThird = (c) => Math.min(2, Math.floor((g.rank.get(c.id) / N) * 3)) === third;
    let cands = [];
    if (spread === "close" && lineRanks.length) {
      // Hard: the next tile sits right next to one already on the path (by
      // rank, so it works for any scale); widen only when none is left.
      for (let k = 1; k <= N && !cands.length; k++) cands = pool.filter((c) => dist(c) <= k);
    } else {
      // Easy: always from the tiles furthest from the path. Medium: the same for
      // its first tiles, then from the nearer half, so the numbers close in.
      // Within those, one of the low, middle or high tiles, for spread.
      const byDist = pool.slice().sort((x, y) => dist(y) - dist(x));
      const nearer = spread === "normal" && g.line.length >= 3;
      const part = Math.max(1, Math.ceil(byDist.length * (nearer ? 0.5 : 0.4)));
      const near = !lineRanks.length ? byDist : nearer ? byDist.slice(-part) : byDist.slice(0, part);
      const band = near.filter(inThird);
      cands = band.length ? band : near;
    }
    if (!cands.length) cands = pool;
    // 13 Dec 2026 (his note: easy cards even on Medium and Hard): a tile whose nearest neighbour on the line is far off in
    // number (over 3.5 times on Medium, 1.8 on Hard; years 30 and 12 apart) gives way to a closer one when there is one.
    // Not in a game of set length (today's): its tiles stay the same for everyone.
    if (!g.length && lineRanks.length && (spread === "close" || (spread === "normal" && g.line.length >= 3))) {
      const lim = spread === "close" ? NEAR.hard : NEAR.normal;
      let closer = cands.filter((c) => nearLine(g, c, lim));
      // A less familiar tile before a far-off one, but never past the least familiar the level deals (Medium: no obscure tile).
      const cap = Math.max.apply(null, mix.map((x) => x[0]));
      if (!closer.length) closer = unseen.filter((c) => { const k = knownIn(c, g.region); return k >= want && k <= cap && nearLine(g, c, lim); });
      if (closer.length) cands = closer;
    }
    const card = cands[Math.min(cands.length - 1, Math.floor(p * cands.length))];
    g.used.add(card.id);
    return card;
  }

  const NEAR = { normal: { r: 3.5, y: 30 }, hard: { r: 1.8, y: 12 } };
  function nearLine(g, c, lim) {
    const fmt = g.deck.format || {};
    let best = Infinity;
    for (const e of g.line) {
      const v = e.card.value;
      if (fmt.kind === "year") best = Math.min(best, Math.abs(v - c.value) / lim.y);
      else if (!/°/.test(fmt.suffix || "") && v > 0 && c.value > 0) best = Math.min(best, Math.max(v, c.value) / Math.min(v, c.value) / lim.r);
      else return true;
    }
    return best <= 1;
  }
  // Would this tile sit too close to one already in the game? The same number shown, or (for amounts, not years) closer
  // than the deck's gap.
  function closeTo(deck, a, b, gap) {
    const fmt = deck.format, g = gap === undefined ? deck.gap || 0.01 : gap;
    if (base(a.value, fmt) === base(b.value, fmt)) return true;
    return !(fmt && fmt.kind === "year") && Math.abs(a.value - b.value) < g * Math.max(Math.abs(a.value), Math.abs(b.value));
  }
  // The line is kept in true order, and a shown number rises with the value, so only a tile's two neighbours on the line
  // (and the tile in hand) can be too close. Each tile's shown number is worked out once per game.
  function tooClose(g, c) {
    const line = g.line;
    let lo = 0, hi = line.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (line[m].card.value < c.value) lo = m + 1; else hi = m; }
    const near = (x) => x !== c && nearIn(g, x, c);
    return (lo > 0 && near(line[lo - 1].card)) || (lo < line.length && near(line[lo].card)) || (!!g.hand && near(g.hand));
  }
  function nearIn(g, a, b) {
    const fmt = g.deck.format, shown = g.shown || (g.shown = new Map());
    const sa = shown.get(a) || (shown.set(a, base(a.value, fmt)), shown.get(a)), sb = shown.get(b) || (shown.set(b, base(b.value, fmt)), shown.get(b));
    if (sa === sb) return true;
    return !(fmt && fmt.kind === "year") && Math.abs(a.value - b.value) < g.gap * Math.max(Math.abs(a.value), Math.abs(b.value));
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
    "2026-12-25": "oscarsfirst"  // Christmas: film stars (Round 28: film categories without legal photos were cut)
    // Boxing Day was the cricket Test until Round 26: cricket now shows only where it's played, and today's puzzle is for everyone
  };
  function dailyDeck(decks, day) {
    // A fan pack's categories (IPL, Bollywood, K-pop) are for their fans, never everyone's Today's puzzle: "daily": false.
    const pool = decks.filter((d) => d.daily !== false && (!d.since || d.since <= day) && (!d.dailyUntil || day <= d.dailyUntil)).sort((a, b) => (a.id < b.id ? -1 : 1));
    const ev = EVENT_DAYS[day] && pool.find((d) => d.id === EVENT_DAYS[day]);
    return ev || pool[Math.floor(rng(hash("rankup:" + day))() * pool.length)];
  }

  const api = {
    LIVES, LEVELS, MIN_CARDS, CLIMB, stageOf, toNextStage, placedStage,
    format, base, setLocale, rng, hash, utcDay, dayNumber, dailyDeck, msToNextDay,
    checkDeck, createGame, place, skip, hint, closestCall, slotsFor, knownIn, notHere, homeOf, closeTo
  };
  root.RankUpEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
