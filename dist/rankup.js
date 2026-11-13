/*! Skala — put things in order. (c) Agosh Baranwal. */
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
      case "crore": // Indian money in crore of rupees (10 million each), the way Indian papers write it: "₹1,852 crore"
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

  /* Today's category. A deck counts only from the day it was added ("since"), and a deck taken out of
   * Today's puzzle keeps its past days ("dailyUntil"): adding or retiring a category never changes a day
   * that has already been. Before either field existed this drew from every deck sorted by id, so every
   * day up to 10 Nov 2026 comes out exactly as it did. */
  function dailyDeck(decks, day) {
    // A fan pack's categories (IPL, Bollywood, K-pop) are for their fans, never everyone's Today's puzzle: "daily": false.
    const pool = decks.filter((d) => d.daily !== false && (!d.since || d.since <= day) && (!d.dailyUntil || day <= d.dailyUntil)).sort((a, b) => (a.id < b.id ? -1 : 1));
    return pool[Math.floor(rng(hash("rankup:" + day))() * pool.length)];
  }

  const api = {
    LIVES, LEVELS, MIN_CARDS,
    format, setLocale, rng, hash, utcDay, dayNumber, dailyDeck, msToNextDay,
    checkDeck, createGame, place, skip, hint, closestCall, slotsFor
  };
  root.RankUpEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Skala — when the game runs inside its iPhone/iPad app. Load before ui.js. On the web this file
 * does nothing. Inside the app it gives the game what a web page can't have for sure:
 *   - progress kept in the phone's own storage (iOS may clear a web view's storage when space is short)
 *   - a real tap in the hand (iPhones have no web vibration)
 *   - the phone's share sheet, with the picture
 *   - the evening reminder, set on the phone itself: no server, no account */
(function (root) {
  "use strict";
  const C = root.Capacitor;
  const on = !!C && ((C.isNativePlatform && C.isNativePlatform()) || (C.getPlatform && C.getPlatform() !== "web") || (C.platform && C.platform !== "web"));
  // The app's plugins, whichever way this version of its bridge offers them; nothing is bundled here.
  const plug = (name) => {
    if (C.Plugins && C.Plugins[name]) return C.Plugins[name];
    if (C.registerPlugin) return C.registerPlugin(name);
    if (C.nativePromise) return new Proxy({}, { get: (_, m) => (opts) => C.nativePromise(name, String(m), opts || {}) });
    return null;
  };
  const P = {};
  if (on) ["Preferences", "Haptics", "Share", "Filesystem", "LocalNotifications", "SplashScreen", "StatusBar"].forEach((k) => { P[k] = plug(k); });
  const N = {
    on: on,
    platform: on && C.getPlatform ? C.getPlatform() : "web",
    // Everything the game wrote, kept in the phone's storage too; put back if the web view lost it.
    restore: async function (prefix) {
      if (!on || !P.Preferences) return;
      try {
        const keys = (await P.Preferences.keys()).keys.filter((k) => k.indexOf(prefix) === 0);
        for (const k of keys) { if (localStorage.getItem(k) === null) { const v = await P.Preferences.get({ key: k }); if (v.value !== null) localStorage.setItem(k, v.value); } }
      } catch (e) { /* play on with what the web view has */ }
    },
    save: function (key, value) { if (on && P.Preferences) P.Preferences.set({ key: key, value: value }).catch(() => {}); },
    drop: function (key) { if (on && P.Preferences) P.Preferences.remove({ key: key }).catch(() => {}); },
    buzz: function (pattern) {
      if (!on || !P.Haptics) return false;
      const kind = Array.isArray(pattern) ? "ERROR" : pattern >= 18 ? "SUCCESS" : null;
      if (kind) P.Haptics.notification({ type: kind }).catch(() => {});
      else P.Haptics.impact({ style: pattern >= 12 ? "MEDIUM" : "LIGHT" }).catch(() => {});
      return true;
    },
    // Share a picture (a data: address) and words through the phone's own sheet.
    share: async function (text, url, dataUrl, name) {
      if (!on || !P.Share) return false;
      let files;
      if (dataUrl && P.Filesystem) {
        const f = await P.Filesystem.writeFile({ path: name || "skala.png", data: dataUrl.split(",")[1], directory: "CACHE" });
        files = [f.uri];
      }
      await P.Share.share(Object.assign({ text: text }, url ? { url: url } : {}, files ? { files: files } : {}));
      return true;
    },
    // The evening reminder: one notification at 8 pm, today if it's still ahead and not played, else tomorrow.
    canRemind: on && !!P.LocalNotifications,
    remindAsk: async function () {
      if (!N.canRemind) return false;
      try { const r = await P.LocalNotifications.requestPermissions(); return r.display === "granted"; } catch (e) { return false; }
    },
    remindSet: async function (playedToday, body) {
      if (!N.canRemind) return;
      try {
        await P.LocalNotifications.cancel({ notifications: [{ id: 2026 }] });
        const at = new Date(); at.setHours(20, 0, 0, 0);
        if (playedToday || at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
        await P.LocalNotifications.schedule({ notifications: [{ id: 2026, title: "Skala", body: body, schedule: { at: at, allowWhileIdle: true } }] });
      } catch (e) { /* the reminder is a nicety */ }
    },
    remindOff: async function () { if (N.canRemind) { try { await P.LocalNotifications.cancel({ notifications: [{ id: 2026 }] }); } catch (e) { /* gone */ } } },
    ready: function () {
      if (!on) return;
      try { if (P.SplashScreen) P.SplashScreen.hide(); } catch (e) { /* no splash */ }
      N.bar(true);
    },
    // "LIGHT" means dark text, for a light page.
    bar: function (dark) { if (!on || !P.StatusBar) return; try { const r = P.StatusBar.setStyle({ style: dark ? "DARK" : "LIGHT" }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* no bar */ } }
  };
  root.TriviwNative = N;
})(typeof window !== "undefined" ? window : globalThis);

/* Skala — the category pictures. Generated by tools/make-icons.py from Phosphor Icons (fill weight, MIT licence,
 * https://phosphoricons.com; see LICENSES.md). Do not edit by hand: change the map in the tool and run it again. */
(function (root) {
  "use strict";
  root.TriviwIcons = {
    transfers: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M128,24A104,104,0,1,0,232,128,104.1,104.1,0,0,0,128,24Zm8,39.4,24.8-17.1a88.4,88.4,0,0,1,36.2,27l-8,26.9c-.2,0-.41.1-.61.2l-22.8,7.4a7.6,7.6,0,0,0-1,.4L136,88.6c0-.2,0-.41,0-.62V64C136,63.8,136,63.6,136,63.4ZM95.2,46.3,120,63.4c0,.2,0,.41,0,.62V88c0,.21,0,.42,0,.62L91.4,108.3a7.6,7.6,0,0,0-1-.4l-22.8-7.4c-.2-.07-.41-.12-.61-.17l-8-26.9A88.4,88.4,0,0,1,95.2,46.3Zm-13,129.1H53.9a87.4,87.4,0,0,1-13.8-43.1l22-16.9a5.8,5.8,0,0,0,.58.2l22.8,7.4a7.8,7.8,0,0,0,.93.2l10.8,31.4c-.15.2-.3.4-.44.5L82.7,174.7A7.8,7.8,0,0,0,82.2,175.4ZM150.7,213a88.2,88.2,0,0,1-45.4,0L95.2,184.6c.13-.16.3-.31.4-.48l14.1-19.4a7.7,7.7,0,0,0,.46-.7h35.6a7.7,7.7,0,0,0,.46.7l14.1,19.4c.12.2.26.3.39.5Zm23.1-37.6a7.8,7.8,0,0,0-.46-.71L159.2,155.3c-.14-.19-.29-.37-.44-.55l10.8-31.4a7.8,7.8,0,0,0,.93-.22l22.8-7.4a5.8,5.8,0,0,0,.58-.22l22,16.9a87.4,87.4,0,0,1-13.8,43.1Z\"/></g>",
    cricketruns: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M243.3,81.4,190.6,28.7a16,16,0,0,0-22.6,0L60.7,136a16,16,0,0,0,0,22.6l20.7,20.7-47,47a8,8,0,0,0,11.3,11.3l47-47,20.7,20.7a16,16,0,0,0,22.6,0L243.3,104a16,16,0,0,0,0-22.6ZM124.7,200,104,179.3l29.7-29.6a8,8,0,0,0-11.3-11.3L92.7,168,72,147.3,107.3,112H160v52.7ZM32,60A28,28,0,1,1,60,88,28,28,0,0,1,32,60Z\"/></g>",
    olympics: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M216,96A88,88,0,1,0,72,163.8V240a8,8,0,0,0,11.6,7.2L128,225l44.4,22.2A8.1,8.1,0,0,0,176,248a8,8,0,0,0,8-8V163.8A87.8,87.8,0,0,0,216,96ZM56,96a72,72,0,1,1,72,72A72.1,72.1,0,0,1,56,96Zm16,0a56,56,0,1,1,56,56A56.1,56.1,0,0,1,72,96Z\"/></g>",
    nbapoints: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M63.6,46.4a103.5,103.5,0,0,1,52-21.6,4,4,0,0,1,4.5,4V120H95.7A103.8,103.8,0,0,0,63.4,52.4,4,4,0,0,1,63.6,46.4ZM46,64.1a103.5,103.5,0,0,0-21.3,51.5,4,4,0,0,0,4,4.5H79.6A87.9,87.9,0,0,0,51.9,63.6,4,4,0,0,0,46,64.1ZM192.4,46.4a103.5,103.5,0,0,0-52-21.6,4,4,0,0,0-4.5,4V120h24.3a103.8,103.8,0,0,1,32.3-67.6A4,4,0,0,0,192.4,46.4Zm38.9,69.1A103.5,103.5,0,0,0,210,64.1a4,4,0,0,0-5.9-.48A87.9,87.9,0,0,0,176.4,120h50.9A4,4,0,0,0,231.3,115.5ZM24.7,140.5A103.5,103.5,0,0,0,46,191.9a4,4,0,0,0,5.9.48A87.9,87.9,0,0,0,79.6,136H28.7A4,4,0,0,0,24.7,140.5ZM210,191.9a103.5,103.5,0,0,0,21.3-51.5,4,4,0,0,0-4-4.5H176.4a87.9,87.9,0,0,0,27.7,56.4A4,4,0,0,0,210,191.9ZM63.6,209.6a103.5,103.5,0,0,0,52,21.6,4,4,0,0,0,4.5-4V136H95.7a103.8,103.8,0,0,1-32.3,67.6A4,4,0,0,0,63.6,209.6ZM160.3,136H136v91.3a4,4,0,0,0,4.5,4,103.5,103.5,0,0,0,52-21.6,4,4,0,0,0,.22-6A103.8,103.8,0,0,1,160.3,136Z\"/></g>",
    tennisprize: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M24.8,115.4a103.9,103.9,0,0,1,90.6-90.7,4,4,0,0,1,4.5,3.8,87.8,87.8,0,0,1-91.3,91.3A4,4,0,0,1,24.8,115.4Zm202.5,20.7c-1.1,0-2.2-.07-3.4-.07a87.8,87.8,0,0,0-87.9,91.4,4,4,0,0,0,4.5,3.8,103.9,103.9,0,0,0,90.6-90.7A4,4,0,0,0,227.3,136.1Zm-76.9,14.3A103.3,103.3,0,0,1,224,120c1,0,2.1,0,3.1,0a4,4,0,0,0,4.1-4.4,103.9,103.9,0,0,0-90.9-90.9,4,4,0,0,0-4.4,4.1,103.7,103.7,0,0,1-30.4,76.7A103.3,103.3,0,0,1,32,136c-1,0-2.1,0-3.1,0a4,4,0,0,0-4.1,4.4,103.9,103.9,0,0,0,90.9,90.9,4,4,0,0,0,4.4-4.1A103.7,103.7,0,0,1,150.5,150.5Z\"/></g>",
    f1points: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M227.3,48.8A8,8,0,0,0,218.8,50c-28,24.2-51.7,12.5-79.2-1.1C111.1,34.8,78.8,18.8,42.8,50h0A8,8,0,0,0,40,56V224a8,8,0,0,0,16,0V179.8c26.8-21.2,49.9-9.8,76.5,3.4,16.4,8.1,34.1,16.9,53,16.9,13.9,0,28.5-4.8,43.8-18a8,8,0,0,0,2.8-6V56A8,8,0,0,0,227.3,48.8ZM56,160.4V109.9c16.9-11.3,32.6-11.6,48-7.3v51.7C88.9,150.5,72.9,150.7,56,160.4ZM104,50.9c9.2,2.8,18.6,7.5,28.4,12.3,11.3,5.6,23.1,11.4,35.5,14.6v51.7c15.3,4.2,31.1,3.9,48-7.3v50.1c-16.9,13.3-32.3,13.7-48,8.9V129.5c-21.6-6-42.4-21-64-26.9Z\"/></g>",
    stadiums: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M230.4,219.2A8,8,0,0,1,224,232H32a8,8,0,0,1-6.4-12.8A67.9,67.9,0,0,1,53,197.5a40,40,0,1,1,53.9,0,67.4,67.4,0,0,1,21,14.3,67.4,67.4,0,0,1,21-14.3,40,40,0,1,1,53.9,0A67.8,67.8,0,0,1,230.4,219.2ZM27.2,126.4a8,8,0,0,0,11.2-1.6,52,52,0,0,1,83.2,0,8,8,0,0,0,12.8,0,52,52,0,0,1,83.2,0,8,8,0,0,0,12.8-9.6A67.8,67.8,0,0,0,203,93.5a40,40,0,1,0-53.9,0,67.4,67.4,0,0,0-21,14.3,67.4,67.4,0,0,0-21-14.3,40,40,0,1,0-53.9,0A67.9,67.9,0,0,0,25.6,115.2,8,8,0,0,0,27.2,126.4Z\"/></g>",
    worldcupgoals: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.6A80.1,80.1,0,0,0,120,191.6V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.6c31.9-3.2,58.4-25.6,68.1-55.6H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8ZM232,96a24,24,0,0,1-24,24h-.5a81.8,81.8,0,0,0,.5-8.9V80h24Z\"/></g>",
    clubfollowers: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M247.6,61.2,195.8,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.8,1L8.4,61.2A15.8,15.8,0,0,0,1.8,82.5l19.3,36.8A16.4,16.4,0,0,0,35.7,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.3a16.4,16.4,0,0,0,14.6-8.7l19.3-36.8A15.8,15.8,0,0,0,247.6,61.2ZM35.7,112a.62.6,0,0,1-.41-.13L16.1,75.3,56,53.5V112Zm185.1-.14a.55.5,0,0,1-.41.1H200V53.5l39.9,21.8Z\"/></g>",
    clubsfounded: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M208,40H48A16,16,0,0,0,32,56v56c0,52.7,25.5,84.7,46.9,102.2,23.1,18.9,46,25.3,47,25.5a8,8,0,0,0,4.2,0c1-.26,23.9-6.7,47-25.5C198.5,196.7,224,164.7,224,112V56A16,16,0,0,0,208,40Zm-37,87.4-30.3,12.1L158.4,163.2a8,8,0,1,1-12.8,9.6L128,149.3,110.4,172.8a8,8,0,1,1-12.8-9.6l17.7-23.6L85,127.4A8,8,0,1,1,91,112.6l29,11.6V96a8,8,0,0,1,16,0v28.2l29-11.6A8,8,0,1,1,171,127.4Z\"/></g>",
    cricketgrounds: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M248,104a8,8,0,0,1-5.4,7.6L64,173.7V216a8,8,0,0,1-16,0V40a8,8,0,0,1,10.6-7.6l184,64A8,8,0,0,1,248,104Z\"/></g>",
    iplruns: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M213.8,125.5l-112,120a8,8,0,0,1-13.7-7l14.7-73.3L45.2,143.5a8,8,0,0,1-3-13l112-120a8,8,0,0,1,13.7,7L153.2,90.9l57.6,21.6a8,8,0,0,1,3,12.9Z\"/></g>",
    iplauction: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M52.7,99.3a16,16,0,0,1,0-22.6l64-64a16,16,0,0,1,22.6,22.6l-64,64a16,16,0,0,1-22.6,0Zm190.6,17.4a16,16,0,0,0-22.6,0l-64,64a16,16,0,0,0,0,22.6h0a16,16,0,0,0,22.6,0l64-64A16,16,0,0,0,243.3,116.7Zm-35.1-15.8L155.1,47.8a4,4,0,0,0-5.7,0L87.8,109.5a4,4,0,0,0,0,5.7L103,130.3,28.7,204.7a16,16,0,0,0,22.6,22.6L125.7,153l15.2,15.2a4,4,0,0,0,5.7,0l61.7-61.7A4,4,0,0,0,208.2,100.9Z\"/></g>",
    boxoffice: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M229.5,74.2a8,8,0,0,0-7.1-2A44,44,0,0,0,168,41.7a44,44,0,0,0-80,0,44,44,0,0,0-54.4,30.5,8,8,0,0,0-9.4,9.7L54.8,211.7A16,16,0,0,0,70.3,224H185.7a16,16,0,0,0,15.6-12.3L231.8,81.8A8,8,0,0,0,229.5,74.2ZM70.3,208,42.9,91.4l37.9,10.8L94.9,208ZM122.1,73.8,87.6,87.6,49,76.5a28,28,0,0,1,40.1-17.3,8,8,0,0,0,11.6-5.3,28,28,0,0,1,54.7,0,8,8,0,0,0,11.6,5.3A28,28,0,0,1,207,76.5l-38.6,11-34.5-13.8A16,16,0,0,0,122.1,73.8ZM185.7,208H161.1l14.1-105.8,37.9-10.8Z\"/></g>",
    films: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M216,104H102.1L210,75.5a8,8,0,0,0,5.7-9.8l-8.2-30a15.9,15.9,0,0,0-19.4-11.1L35.8,64.7a15.8,15.8,0,0,0-9.7,7.4,15.5,15.5,0,0,0-1.6,12L32,111.6c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104ZM192.2,40l6,22.1L164.6,71,136.4,54.7ZM77.5,70.3l28.1,16.2-59.6,15.7-6-22.1Z\"/></g>",
    bollywoodyears: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M232,216H183.4A104,104,0,1,0,128,232H232a8,8,0,0,0,0-16ZM80,148a20,20,0,1,1,20-20A20,20,0,0,1,80,148Zm48,48a20,20,0,1,1,20-20A20,20,0,0,1,128,196Zm0-96a20,20,0,1,1,20-20A20,20,0,0,1,128,100Zm28,28a20,20,0,1,1,20,20A20,20,0,0,1,156,128Z\"/></g>",
    indiabox: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M232,104a8,8,0,0,0,8-8V64a16,16,0,0,0-16-16H32A16,16,0,0,0,16,64V96a8,8,0,0,0,8,8,24,24,0,0,1,0,48,8,8,0,0,0-8,8v32a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V160a8,8,0,0,0-8-8,24,24,0,0,1,0-48ZM32,167.2a40,40,0,0,0,0-78.4V64H88V192H32Z\"/></g>",
    albumsales: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M128,24A104,104,0,1,0,232,128,104.1,104.1,0,0,0,128,24ZM72,128a8,8,0,0,1-16,0,72.1,72.1,0,0,1,72-72,8,8,0,0,1,0,16A56.1,56.1,0,0,0,72,128Zm32,0a24,24,0,1,1,24,24A24,24,0,0,1,104,128Zm24,72a8,8,0,0,1,0-16,56.1,56.1,0,0,0,56-56,8,8,0,0,1,16,0A72.1,72.1,0,0,1,128,200Z\"/></g>",
    songs: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M115.1,46.4a4,4,0,0,0-6.1.54A71.5,71.5,0,0,0,96,88a73.3,73.3,0,0,0,.63,9.4L27.1,192.2A15.9,15.9,0,0,0,28.7,213L43,227.3a15.9,15.9,0,0,0,20.8,1.6l94.8-69.5A73.3,73.3,0,0,0,168,160a71.5,71.5,0,0,0,41.1-12.9,4,4,0,0,0,.54-6.1Zm2.6,103.3-16,16a8,8,0,1,1-11.3-11.3l16-16a8,8,0,0,1,11.3,11.3Zm109.4-20.6a4,4,0,0,1-6.1.54L126.4,35a4,4,0,0,1,.54-6.1A71.9,71.9,0,0,1,227.1,129.1Z\"/></g>",
    streams: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M232,128v56a24,24,0,0,1-24,24H192a24,24,0,0,1-24-24V144a24,24,0,0,1,24-24h23.6a87.7,87.7,0,0,0-87-80H128a88,88,0,0,0-87.6,80H64a24,24,0,0,1,24,24v40a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V128A104.1,104.1,0,0,1,201.9,54.7,103.4,103.4,0,0,1,232,128Z\"/></g>",
    bollywoodviews: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M212.9,17.7a7.9,7.9,0,0,0-6.9-1.5l-128,32A8,8,0,0,0,72,56V166.1A36,36,0,1,0,88,196V102.2l112-28V134.1A36,36,0,1,0,216,164V24A8,8,0,0,0,212.9,17.7Z\"/></g>",
    kpopviews: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M168,224a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224ZM232,64V176a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V64A24,24,0,0,1,48,40H208A24,24,0,0,1,232,64Zm-68,56a8,8,0,0,0-3.4-6.5l-40-28A8,8,0,0,0,108,92v56a8,8,0,0,0,12.6,6.5l40-28A8,8,0,0,0,164,120Z\"/></g>",
    mvviews: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M128,24A104,104,0,1,0,232,128,104.1,104.1,0,0,0,128,24Zm40.5,110.6-52,36A8,8,0,0,1,104,164V92a8,8,0,0,1,12.6-6.6l52,36a8,8,0,0,1,0,13.2Z\"/></g>",
    kpopdebut: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M208,144a15.8,15.8,0,0,1-10.4,14.9L146,178l-19,51.6a15.9,15.9,0,0,1-29.9,0L78,178l-51.6-19a15.9,15.9,0,0,1,0-29.9L78,110l19-51.6a15.9,15.9,0,0,1,29.9,0L146,110l51.6,19A15.8,15.8,0,0,1,208,144ZM152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Zm88,32h-8V72a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0V96h8a8,8,0,0,0,0-16Z\"/></g>",
    tours: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M249.7,46.3l-40-40a8,8,0,0,0-11.3,11.3L200.7,20,140.5,80.2C117.7,68.3,92.2,69.3,76.8,84.7a42.3,42.3,0,0,0-9.4,14.4A8.2,8.2,0,0,1,59.8,104c-14.6.49-27.3,5.7-36.6,15.1C11.1,131.2,6,148.6,8.7,168.1,11.4,186.7,21.1,205.2,36,220s33.3,24.6,52,27.2A71.1,71.1,0,0,0,98.1,248c15.3,0,28.8-5.2,38.8-15.2,9.4-9.4,14.6-22.1,15.1-36.6a8.2,8.2,0,0,1,4.9-7.5,42.2,42.2,0,0,0,14.4-9.4c15.4-15.5,16.4-41,4.6-63.8L236,55.3l2.3,2.4a8,8,0,0,0,11.3-11.3Zm-156,159.3a8,8,0,0,1-11.3,0l-32-32a8,8,0,0,1,11.3-11.3l32,32A8,8,0,0,1,93.7,205.7Zm42.1-45.9a28,28,0,1,1,0-39.6A28,28,0,0,1,135.8,159.8Zm31.1-58a86.9,86.9,0,0,0-6-6.7,85.2,85.2,0,0,0-6.7-6L176,67.3,188.7,80ZM200,68.7,187.3,56,212,31.3,224.7,44Z\"/></g>",
    gamesales: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M247.4,173.8a.68.7,0,0,0,0-.14L231.1,89.4c0-.06,0-.12,0-.18A60.1,60.1,0,0,0,172,40H83.9a59.9,59.9,0,0,0-59,49.5L8.6,173.6a.68.7,0,0,0,0,.14,36,36,0,0,0,60.9,31.7l.35-.37L109.5,160h37l39.7,45.1c.11.1.23.2.35.4A36.1,36.1,0,0,0,212,216a36,36,0,0,0,35.4-42.2ZM104,112H96v8a8,8,0,0,1-16,0v-8H72a8,8,0,0,1,0-16h8V88a8,8,0,0,1,16,0v8h8a8,8,0,0,1,0,16Zm40-8a8,8,0,0,1,8-8h24a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm84.4,87.5a19.8,19.8,0,0,1-12.9,8.2A20.1,20.1,0,0,1,198,194.3L167.8,160H172a60,60,0,0,0,51-28.4l8.7,45A19.8,19.8,0,0,1,228.4,191.5Z\"/></g>",
    videogames: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M224,160v48a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V160a16,16,0,0,1,16-16h72V95.2a40,40,0,1,1,16,0V144h72A16,16,0,0,1,224,160Zm-64-40a8,8,0,0,0,8,8h32a8,8,0,0,0,0-16H168A8,8,0,0,0,160,120Z\"/></g>",
    pokemon: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M216,32H152a8,8,0,0,0-6.3,3.1l-64,83.2L72,108.7a16,16,0,0,0-22.6,0l-8.7,8.7a16,16,0,0,0,0,22.6l22,22-32,32a16,16,0,0,0,0,22.6l8.7,8.7a16,16,0,0,0,22.6,0l32-32,22,22a16,16,0,0,0,22.6,0l8.7-8.7a16,16,0,0,0,0-22.6l-9.6-9.6,83.2-64A8,8,0,0,0,224,104V40A8,8,0,0,0,216,32Zm-8,68.1-81.7,62.9L115.3,152l50.3-50.3a8,8,0,0,0-11.3-11.3L104,140.7,93.1,129.7,155.9,48H208Z\"/></g>",
    birthdays: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M208,88H136V79a32.1,32.1,0,0,0,24-31c0-28-26.4-45.9-27.6-46.7a8,8,0,0,0-8.9,0C122.4,2.1,96,20,96,48a32.1,32.1,0,0,0,24,31v9H48a24,24,0,0,0-24,24v23.3a40.8,40.8,0,0,0,8,24.2V200a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V159.6a40.8,40.8,0,0,0,8-24.2V112A24,24,0,0,0,208,88ZM112,48c0-13.6,10-24.5,16-29.8,6,5.3,16,16.2,16,29.8a16,16,0,0,1-32,0Zm104,87.3c0,13.2-10.5,24.3-23.3,24.7A24,24,0,0,1,168,136a8,8,0,0,0-16,0,24,24,0,0,1-48,0,8,8,0,0,0-16,0,24,24,0,0,1-24.7,24C50.5,159.6,40,148.6,40,135.3V112a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Z\"/></g>",
    followers: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M240,102c0,70-103.8,126.7-108.2,129a8,8,0,0,1-7.6,0C119.8,228.7,16,172,16,102A62.1,62.1,0,0,1,78,40c20.6,0,38.7,8.9,50,23.9C139.3,48.9,157.3,40,178,40A62.1,62.1,0,0,1,240,102Z\"/></g>",
    networth: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M240,128a15.8,15.8,0,0,1-4.7,11.3l-96,96.1a16,16,0,0,1-22.6,0h0l-96-96.1a16,16,0,0,1,0-22.6l96-96.1a16,16,0,0,1,22.6,0l96,96.1A15.8,15.8,0,0,1,240,128Z\"/></g>",
    bollywoodstars: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M234.3,114.8l-45,38.8L203,211.8a16.4,16.4,0,0,1-24.5,17.8L128,198.5,77.5,229.6A16.4,16.4,0,0,1,53,211.8l13.8-58.1-45-38.8A16.5,16.5,0,0,1,31.1,86l59-4.8,22.8-55.1a16.4,16.4,0,0,1,30.3,0l22.8,55.1,59,4.8a16.5,16.5,0,0,1,9.4,28.9Z\"/></g>",
    kpopfollowers: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M240,98a57.6,57.6,0,0,1-17,41L133.7,229.6a8,8,0,0,1-11.4,0L33,139a58,58,0,0,1,82-82.1L128,69l13.1-12.2A58,58,0,0,1,240,98Z\"/></g>",
    ytsubs: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M224,71.1a8,8,0,0,1-10.8-3.4,94.1,94.1,0,0,0-33.5-36.9,8,8,0,1,1,8.5-13.5,111.5,111.5,0,0,1,39.1,43.1A8,8,0,0,1,224,71.1ZM35.7,72a8,8,0,0,0,7.1-4.3A94.1,94.1,0,0,1,76.3,30.8a8,8,0,1,0-8.5-13.5A111.5,111.5,0,0,0,28.6,60.3,8,8,0,0,0,35.7,72Zm186.1,103.9A16,16,0,0,1,208,200H167.2a40,40,0,0,1-78.4,0H48a16,16,0,0,1-13.8-24.1C43.2,160.4,48,138.3,48,112a80,80,0,0,1,160,0C208,138.3,212.8,160.4,221.8,175.9ZM150.6,200H105.4a24,24,0,0,0,45.2,0Z\"/></g>",
    area: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M228.9,49.7a8,8,0,0,0-6.9-1.4L160.9,63.5,99.6,32.8a8,8,0,0,0-5.5-.6l-64,16A8,8,0,0,0,24,56V200a8,8,0,0,0,9.9,7.8l61.1-15.3,61.4,30.7A8.2,8.2,0,0,0,160,224a8,8,0,0,0,1.9-.24l64-16A8,8,0,0,0,232,200V56A8,8,0,0,0,228.9,49.7ZM96,176a8,8,0,0,0-1.9.24L40,189.8V62.2L95.1,48.5l.93.5Zm120,17.8-55.1,13.8-.93-.46V80a8,8,0,0,0,1.9-.23L216,66.2Z\"/></g>",
    height: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M239.7,208H224V96a16,16,0,0,0-16-16H164a4,4,0,0,0-4,4V208H144V32.4a16.4,16.4,0,0,0-6.2-13,16,16,0,0,0-18.7-.69L39.1,72A16,16,0,0,0,32,85.3V208H16.3A8.2,8.2,0,0,0,8,215.5,8,8,0,0,0,16,224H240a8,8,0,0,0,8-8.5A8.2,8.2,0,0,0,239.7,208ZM76,184a8,8,0,0,1-8.5,8A8.2,8.2,0,0,1,60,183.7V168.3A8.2,8.2,0,0,1,67.5,160,8,8,0,0,1,76,168Zm0-56a8,8,0,0,1-8.5,8A8.2,8.2,0,0,1,60,127.7V112.3A8.2,8.2,0,0,1,67.5,104,8,8,0,0,1,76,112Zm40,56a8,8,0,0,1-8.5,8,8.2,8.2,0,0,1-7.5-8.3V168.3a8.2,8.2,0,0,1,7.5-8.3,8,8,0,0,1,8.5,8Zm0-56a8,8,0,0,1-8.5,8,8.2,8.2,0,0,1-7.5-8.3V112.3a8.2,8.2,0,0,1,7.5-8.3,8,8,0,0,1,8.5,8Z\"/></g>",
    elevation: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M254.9,195.9l-54.6-92.1A15.9,15.9,0,0,0,186.6,96h0a15.8,15.8,0,0,0-13.8,7.8l-15.6,26.4a4,4,0,0,0,0,4.1l26.8,45.5a8.1,8.1,0,0,1-1.9,10.6,8,8,0,0,1-11.8-2.3L101.8,71.9a16,16,0,0,0-27.6,0L1.1,195.9a8,8,0,0,0,1,9.5A8.2,8.2,0,0,0,8.2,208H247.8a8.3,8.3,0,0,0,6.1-2.5A8,8,0,0,0,254.9,195.9ZM64.4,120,88,80l23.6,40ZM140,52a24,24,0,1,1,24,24A24,24,0,0,1,140,52Z\"/></g>",
    population: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M64.1,147.8a4,4,0,0,1-4,4.2H16a8,8,0,0,1-7.8-6.2,8.3,8.3,0,0,1,1.6-6.9A67.8,67.8,0,0,1,37,117.5a40,40,0,1,1,66.5-35.8,3.9,3.9,0,0,1-2.3,4.2A64.1,64.1,0,0,0,64,144C64,145.3,64,146.5,64.1,147.8Zm182-8.9A67.8,67.8,0,0,0,219,117.5a40,40,0,1,0-66.5-35.8,3.9,3.9,0,0,0,2.3,4.2A64.1,64.1,0,0,1,192,144c0,1.3,0,2.5-.12,3.8a4,4,0,0,0,4,4.2H240a8,8,0,0,0,7.8-6.2A8.3,8.3,0,0,0,246.2,138.9Zm-89,43.2a48,48,0,1,0-58.4,0A72.1,72.1,0,0,0,65.1,212,8,8,0,0,0,72,224H184a8,8,0,0,0,6.9-12A72.2,72.2,0,0,0,157.2,182.1Z\"/></g>",
    rivers: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM197.2,176.9c-13.1,11.2-24.9,15.1-35.6,15.1-14.3,0-26.6-6.9-37.5-13-18.4-10.3-33-18.4-54.9.31a8,8,0,1,1-10.4-12.2c30.4-26,54.1-12.8,73.1-2.1,18.4,10.3,33,18.4,54.9-.31a8,8,0,0,1,10.4,12.2Zm0-44c-13.1,11.2-24.9,15.1-35.6,15.1-14.3,0-26.6-6.9-37.5-13-18.4-10.3-33-18.4-54.9.31a8,8,0,0,1-10.4-12.2c30.4-26,54.1-12.8,73.1-2.1,18.4,10.3,33,18.4,54.9-.31a8,8,0,1,1,10.4,12.2Zm0-44c-13.1,11.2-24.9,15.1-35.6,15.1-14.3,0-26.6-6.9-37.5-13-18.4-10.3-33-18.4-54.9.31A8,8,0,0,1,58.8,79.1c30.4-26,54.1-12.8,73.1-2.1,18.4,10.3,33,18.4,54.9-.31a8,8,0,1,1,10.4,12.2Z\"/></g>",
    books: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M231.7,194.6,198.5,36.8a16,16,0,0,0-19-12.4L132.7,34.4a16.1,16.1,0,0,0-12.3,19l33.2,157.8A16,16,0,0,0,169.2,224a16.2,16.2,0,0,0,3.4-.36l46.8-10.1A16.1,16.1,0,0,0,231.7,194.6ZM136,50.1c0-.06,0-.09,0-.09l46.8-10,3.3,15.9L139.3,66Zm10,47.4-3.4-15.9,46.8-10.1,3.3,15.9Zm70,100.4-46.8,10-3.3-15.9L212.7,182,216,197.8C216,197.9,216,197.9,216,197.9ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm48,160H56V192h48v16Z\"/></g>",
    inventions: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.5,87.5,0,0,1-33.6,69.2A16.2,16.2,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.2-12.7A87.6,87.6,0,0,1,40,104.5C39.7,56.8,78.3,17.1,125.9,16A88,88,0,0,1,216,104Zm-32.1-9.3a57.6,57.6,0,0,0-46.6-46.5,8,8,0,0,0-2.7,15.8c16.6,2.8,30.6,16.9,33.4,33.5A8,8,0,0,0,176,104a9,9,0,0,0,1.4-.11A8,8,0,0,0,183.9,94.7Z\"/></g>",
    landmarks: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M216,216H200V115.3L211.3,104A15.9,15.9,0,0,0,216,92.7V48a16,16,0,0,0-16-16H180a8,8,0,0,0-8,8V64H148V40a8,8,0,0,0-8-8H116a8,8,0,0,0-8,8V64H84V40a8,8,0,0,0-8-8H56A16,16,0,0,0,40,48V92.7A15.9,15.9,0,0,0,44.7,104L56,115.3V216H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM112,168a16,16,0,0,1,32,0v48H112Z\"/></g>",
    founded: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M232,56V176a8,8,0,0,1-2.8,6c-15.3,13.2-29.9,18-43.8,18-18.9,0-36.6-8.7-53-16.9C105.9,170,82.8,158.6,56,179.8V224a8,8,0,0,1-16,0V56a8,8,0,0,1,2.8-6h0c36-31.2,68.3-15.2,96.8-1.1C167,62.5,190.8,74.2,218.8,50A8,8,0,0,1,232,56Z\"/></g>",
    animalweight: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M240,108a28,28,0,1,1-28-28A28,28,0,0,1,240,108ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm72,0a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm23.1,60.9a35.3,35.3,0,0,1-16.9-21.1,44,44,0,0,0-84.5,0A35.2,35.2,0,0,1,69,148.8,40,40,0,0,0,88,224a39.5,39.5,0,0,0,15.5-3.1,64.1,64.1,0,0,1,48.9,0,40,40,0,0,0,34.7-72Z\"/></g>",
    depth: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M224,144c0,38.1-27.7,45.7-49.9,51.7C149.8,202.4,136,207.3,136,232a8,8,0,0,1-16,0c0-24.7-13.8-29.6-38.1-36.3C59.7,189.7,32,182.1,32,144a8,8,0,0,1,16,0c0,24.7,13.8,29.6,38.1,36.3,11.4,3.1,24.1,6.6,33.9,14.3V128H88a8,8,0,0,1,0-16h32V82.8a28,28,0,1,1,16,0V112h32a8,8,0,0,1,0,16H136v66.6c9.8-7.7,22.5-11.2,33.9-14.3C194.2,173.6,208,168.7,208,144a8,8,0,0,1,16,0Z\"/></g>",
    lifespan: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M200,75.6V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.1,16.1,0,0,0,6.4,12.8L114.7,128,62.4,167.2A16.1,16.1,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.4a16,16,0,0,0-6.4-12.8L141.3,128l52.4-39.6A16.1,16.1,0,0,0,200,75.6Z\"/></g>",
    melting: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M221.7,199.8,160,96.9V40h8a8,8,0,0,0,0-16H88a8,8,0,0,0,0,16h8V96.9L34.3,199.8A16,16,0,0,0,48,224H208a16,16,0,0,0,13.7-24.2Zm-90.1-42.9c-15.9-8.1-31.1-12.3-45.2-12.8l24.5-40.8A7.9,7.9,0,0,0,112,99.1V40h32V99.1a7.9,7.9,0,0,0,1.1,4.1L183.4,167C171.4,169.3,154.3,168.3,131.6,156.9Z\"/></g>",
    pregnancy: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M134.2,24.1a4,4,0,0,0-3.6,1.8C120.3,41.5,120,55.8,120,56a8,8,0,0,0,9.7,7.8A8.2,8.2,0,0,0,136,55.7,8,8,0,0,1,144.8,48a8.1,8.1,0,0,1,7.2,8.2,24,24,0,0,1-48-.27c0-.63.1-10.8,5.4-24a4,4,0,0,0-4.6-5.4A104.2,104.2,0,0,0,24.1,131.7C26,186.7,71.2,231,126.3,231.9a104,104,0,0,0,7.8-207.8ZM80,127.9a12,12,0,1,1,12,12A12,12,0,0,1,80,127.9Zm80.3,54.8a61,61,0,0,1-64.5,0,8,8,0,0,1,8.5-13.5,45,45,0,0,0,47.5,0,8,8,0,0,1,8.5,13.5ZM164,139.9a12,12,0,1,1,12-12A12,12,0,0,1,164,139.9Z\"/></g>",
    space: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M245.1,60.7c-7.7-13.2-27.9-16.2-58.5-8.7A96,96,0,0,0,32.8,140.3C5.1,169,5.5,186,10.9,195.3,16,204.2,26.6,208,40.6,208a124.1,124.1,0,0,0,28.8-4,96,96,0,0,0,153.8-88.2c12.5-13,20.8-25.4,23.7-35.9C248.8,72.5,248.2,66.1,245.1,60.7Zm-13.7,15c-6.1,22.8-48.6,57.3-87.5,79.6-67.8,39-113.6,41.5-119.2,32-1.5-2.5-.65-7.2,2.2-13a80.1,80.1,0,0,1,10.3-15.1,95.5,95.5,0,0,0,6.2,14.2,4,4,0,0,0,4,2.1,122.1,122.1,0,0,0,16.9-3.3c21.2-5.5,46.6-16.5,71.5-30.8s47-30.7,62.5-46.1A122.7,122.7,0,0,0,209.7,82.5a4,4,0,0,0,.17-4.5,96.3,96.3,0,0,0-9.1-12.5c14.2-2.4,27.4-2.2,30.5,3.2C232.2,70.3,232.2,72.6,231.4,75.7Z\"/></g>",
    speed: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M221.9,90.9a4,4,0,0,0-6.2-.62l-75.4,75.4A8,8,0,0,1,129,154.3l92.7-92.7a8,8,0,0,0-11.3-11.3L197,63.7A112,112,0,0,0,22.3,189.2,16.1,16.1,0,0,0,37.5,200H218.5a16,16,0,0,0,15.1-10.7,112.3,112.3,0,0,0-11.8-98.4ZM57.4,166.4a8,8,0,0,1-6.2,9.4,7.9,7.9,0,0,1-1.6.2,8,8,0,0,1-7.8-6.4A88.1,88.1,0,0,1,143.6,65.4a8,8,0,0,1-2.8,15.8,72.1,72.1,0,0,0-83.3,85.3Z\"/></g>",
    temperature: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M212,56a28,28,0,1,0,28,28A28,28,0,0,0,212,56Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,212,96Zm-60,50.1V40a32,32,0,0,0-64,0V146.1a56,56,0,1,0,64,0ZM136,104H104V40a16,16,0,0,1,32,0Z\"/></g>",
    caffeine: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M208,80H32a8,8,0,0,0-8,8v48a96.3,96.3,0,0,0,32.5,72H32a8,8,0,0,0,0,16H208a8,8,0,0,0,0-16H183.5a96.6,96.6,0,0,0,27-40.1A40,40,0,0,0,248,128v-8A40,40,0,0,0,208,80Zm24,48a24,24,0,0,1-17.2,23,95.8,95.8,0,0,0,1.2-15V97.4A24,24,0,0,1,232,120ZM112,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Zm32,0V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0ZM80,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Z\"/></g>",
    calories: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M35.6,98.1a16,16,0,0,1-3.2-13.4C39.8,49.5,80,24,128,24s88.2,25.5,95.7,60.6A16,16,0,0,1,207.9,104H48.1A16,16,0,0,1,35.6,98.1Zm193.7,54.4-41.1,15L151,152.6a8,8,0,0,0-5.9,0l-37,14.8L71,152.6a8,8,0,0,0-5.7-.09l-44,16a8,8,0,0,0,5.5,15L40,178.7V184a40,40,0,0,0,40,40h96a40,40,0,0,0,40-40v-9.7l18.7-6.8a8,8,0,1,0-5.5-15ZM24,136H232a8,8,0,0,0,0-16H24a8,8,0,0,0,0,16Z\"/></g>",
    sugar: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M224,120a40,40,0,0,1-40-40,8,8,0,0,0-8-8,40,40,0,0,1-40-40,8,8,0,0,0-8-8A104,104,0,1,0,232,128,8,8,0,0,0,224,120ZM75.5,99.5a12,12,0,1,1,0,17A12,12,0,0,1,75.5,99.5Zm25,73a12,12,0,1,1,0-17A12,12,0,0,1,100.5,172.5Zm23-40a12,12,0,1,1,17,0A12,12,0,0,1,123.5,132.5Zm41,48a12,12,0,1,1,0-17A12,12,0,0,1,164.5,180.5Z\"/></g>",
    preptime: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M88,48V16a8,8,0,0,1,16,0V48a8,8,0,0,1-16,0Zm40,8a8,8,0,0,0,8-8V16a8,8,0,0,0-16,0V48A8,8,0,0,0,128,56Zm32,0a8,8,0,0,0,8-8V16a8,8,0,0,0-16,0V48A8,8,0,0,0,160,56Zm94.4,35.2a8,8,0,0,0-11.2-1.6L224,104V80a8,8,0,0,0-8-8H40a8,8,0,0,0-8,8v24L12.8,89.6a8,8,0,0,0-9.6,12.8L32,124v60a32,32,0,0,0,32,32H192a32,32,0,0,0,32-32V124l28.8-21.6A8,8,0,0,0,254.4,91.2Z\"/></g>",
    water: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M174,47.8a254.2,254.2,0,0,0-41.5-38.3,8,8,0,0,0-9.2,0A254.2,254.2,0,0,0,82,47.8C54.5,79.3,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.5,79.3,174,47.8Zm9.8,105.6a57.6,57.6,0,0,1-46.6,46.5A8.8,8.8,0,0,1,136,200a8,8,0,0,1-1.3-15.9c16.6-2.8,30.6-16.9,33.4-33.5a8,8,0,0,1,15.8,2.7Z\"/></g>",
    horsepower: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M256,120v48a16,16,0,0,1-16,16H227.3L192,219.3A15.9,15.9,0,0,1,180.7,224H103.3A15.9,15.9,0,0,1,92,219.3L52.7,180A15.9,15.9,0,0,1,48,168.7V148H24v24a8,8,0,0,1-16,0V108a8,8,0,0,1,16,0v24H48V80A16,16,0,0,1,64,64h60V40H100a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16H140V64h40.7A15.9,15.9,0,0,1,192,68.7L227.3,104H240A16,16,0,0,1,256,120Z\"/></g>",
    duration: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M128,40a96,96,0,1,0,96,96A96.1,96.1,0,0,0,128,40Zm45.7,61.7-40,40a8,8,0,0,1-11.3-11.3l40-40a8,8,0,0,1,11.3,11.3ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"/></g>",
    distance: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M235.3,96,96,235.3a16,16,0,0,1-22.6,0L20.7,182.6a16,16,0,0,1,0-22.6l29.2-29.2a4,4,0,0,1,5.7,0l34.8,34.8a8,8,0,0,0,11.7-.43,8.2,8.2,0,0,0-.6-11.1L66.8,119.5a4,4,0,0,1,0-5.7l15-15a4,4,0,0,1,5.7,0l34.8,34.8a8,8,0,0,0,11.7-.43,8.2,8.2,0,0,0-.6-11.1L98.8,87.5a4,4,0,0,1,0-5.7l15-15a4,4,0,0,1,5.7,0l34.8,34.8a8,8,0,0,0,11.7-.43,8.2,8.2,0,0,0-.61-11.1L130.8,55.5a4,4,0,0,1,0-5.7L160,20.7a16,16,0,0,1,22.6,0l52.7,52.7A16,16,0,0,1,235.3,96Z\"/></g>",
    price: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M243.3,136,144,36.7A15.9,15.9,0,0,0,132.7,32H40a8,8,0,0,0-8,8v92.7A15.9,15.9,0,0,0,36.7,144L136,243.3a16,16,0,0,0,22.6,0l84.7-84.7a16,16,0,0,0,0-22.6ZM84,96A12,12,0,1,1,96,84,12,12,0,0,1,84,96Z\"/></g>",
    weight: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M239.4,133l-32-80A8,8,0,0,0,200,48a8.3,8.3,0,0,0-1.7.21L136,62V40a8,8,0,0,0-16,0V65.6L54.3,80.2A8,8,0,0,0,48.6,85l-32,80a7.9,7.9,0,0,0-.57,3c0,23.3,24.5,32,40,32s40-8.7,40-32a7.9,7.9,0,0,0-.57-3L66.9,93.8,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.4L187,67.1,160.6,133a7.9,7.9,0,0,0-.57,3c0,23.3,24.5,32,40,32s40-8.7,40-32A7.9,7.9,0,0,0,239.4,133Zm-160,35H32.6L56,109.5Zm97.2-32L200,77.5,223.4,136Z\"/></g>",
    mix: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M237.7,178.3a8,8,0,0,1,0,11.3l-24,24A8,8,0,0,1,200,208V192a72.2,72.2,0,0,1-57.6-30.1l-41.7-58.4A56.1,56.1,0,0,0,55.1,80H32a8,8,0,0,1,0-16H55.1a72.1,72.1,0,0,1,58.6,30.1l41.7,58.4A56.1,56.1,0,0,0,200,176V160a8,8,0,0,1,13.7-5.7ZM143,107a8,8,0,0,0,11.2-1.9l1.2-1.7A56.1,56.1,0,0,1,200,80V96a8,8,0,0,0,13.7,5.7l24-24a8,8,0,0,0,0-11.3l-24-24A8,8,0,0,0,200,48V64a72.2,72.2,0,0,0-57.6,30.1l-1.2,1.7A8,8,0,0,0,143,107Zm-30,42a8,8,0,0,0-11.2,1.9l-1.2,1.7A56.1,56.1,0,0,1,55.1,176H32a8,8,0,0,0,0,16H55.1a72.1,72.1,0,0,0,58.6-30.1l1.2-1.7A8,8,0,0,0,113,149Z\"/></g>",
    tour: "<g class=\"m\" transform=\"scale(.25)\"><path d=\"M128,24A104,104,0,1,0,232,128,104.1,104.1,0,0,0,128,24ZM62.3,186.5l2.5-1.6A16,16,0,0,0,72,171.5l.21-36.2L93.2,104a3.6,3.6,0,0,0,.32.2l19.7,12.9a15.9,15.9,0,0,0,11.3,2.8L156,115.6a16,16,0,0,0,10-5.4l22.2-25.8A16,16,0,0,0,192,74V67.7A87.9,87.9,0,0,1,211.8,155l-16.1-14.8a16,16,0,0,0-16.9-3l-30.5,12.7a16.1,16.1,0,0,0-9.7,12.4l-2.4,16.2a16,16,0,0,0,11.8,17.8L169.4,202l2.4,2.4A87.9,87.9,0,0,1,62.3,186.5Z\"/></g>"
  };
})(typeof window !== "undefined" ? window : globalThis);

/* Skala — the drawings: one bold picture per category and per way to play (his ruling: a category
 * card is a name and one big drawing). Drawn by hand for this game, 64 x 64, in four inks the card
 * sets: m main, d shade, a accent, i ink; with s on the end for a line instead of a fill. */
(function (root) {
  "use strict";
  // Each category's icon (Phosphor, src/icons.js) sits in the middle of the 64 grid at 62% of it: smaller than the
  // old full-size drawings (his note, 10 Nov 2026: "The current icons for categories are a bit too big").
  const ICONS = root.TriviwIcons || {};
  const A = {
    // The ways to play and the friends' games keep their own drawings; every category is an icon (src/icons.js).
    settle: '<rect class="a" x="22" y="10" width="20" height="50" rx="4"/><rect class="m" x="2" y="26" width="20" height="34" rx="4"/><rect class="m" x="42" y="36" width="20" height="24" rx="4"/><circle class="i" cx="32" cy="22" r="4"/><circle class="i" cx="12" cy="37" r="3.400"/><circle class="i" cx="52" cy="46" r="3.400"/>',
    knowme: '<path class="m" d="M32 57S6 42 6 22C6 12 14 6 22 6c5 0 8 3 10 7 2-4 5-7 10-7 8 0 16 6 16 16 0 20-26 35-26 35z"/><path class="is2" d="M24 23c0-5 4-8 8-8s8 3 8 7c0 7-8 7-8 13"/><circle class="i" cx="32" cy="43" r="3"/>',
    classic: '<path class="ms4" d="M12 60V48c0-10 40-4 40-14s-40-4-40-14V8"/><rect class="a" x="28" y="26" width="30" height="15" rx="5"/><rect class="m" x="2" y="10" width="30" height="15" rx="5"/><rect class="m" x="6" y="42" width="30" height="15" rx="5"/>',
    rush: '<rect class="m" x="28" y="3" width="11" height="7" rx="2.500"/><circle class="m" cx="35" cy="36" r="24"/><path class="a" d="M35 18a18 18 0 1 1-12.700 5.300L35 36z"/><circle class="i" cx="35" cy="36" r="3.200"/><path class="ms" d="M3 24h9M1 36h7M3 48h9"/>',
    higher: '<rect class="m" x="4" y="28" width="26" height="32" rx="7"/><rect class="a" x="34" y="14" width="26" height="46" rx="7"/><path class="is2" d="M47 48V27M39 34l8-8 8 8"/>'
  };
  function art(id, size) {
    const span = document.createElement("span");
    span.className = "ru-art";
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = '<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '">' + (A[id] || A.mix) + "</svg>";
    return span;
  }
  /* Each category's own colours (his note, 9 Nov 2026: "the categories should also have some personality and should
   * not mix with each other"): the window behind the drawing, the drawing's main ink, its accent, and a pattern.
   * [window, main, accent, pattern, shade?, ink?]. Chosen against the subject: gold and green for money, deep navy
   * for the sea, a sky for what's tall. Used everywhere a category appears. */
  const SK = {
    // Sport (10 Nov 2026): the medal, the ball and arrow of a transfer, bat and ball, the basketball, racket and ball, the chequered flag.
    olympics: ["#0B6FD6", "#FFD23F", "#FFFFFF", "rays"],
    transfers: ["#3A1C71", "#FFFFFF", "#FFD23F", "stripes"],
    cricketruns: ["#00796B", "#FFE0A3", "#E53935", "grid"],
    nbapoints: ["#1D2B5E", "#FF8A2B", "#FFFFFF", "checks"],
    tennisprize: ["#C8562B", "#FFFFFF", "#DFFF4F", "grid"],
    f1points: ["#D50000", "#FFFFFF", "#17122B", "stripes"],
    boxoffice: ["#1F2A44", "#FFF8EC", "#E53935", "rays"],
    networth: ["#0E9F6E", "#FFF4D6", "#F5B301", "dots"],
    price: ["#EC2E8C", "#FFFFFF", "#FFD23F", "stripes"],
    area: ["#E3C187", "#FFFDF2", "#D32F2F", "grid"],
    depth: ["#0B3C73", "#FFD23F", "#7FD1FF", "waves"],
    distance: ["#B5CC2E", "#FFFFFF", "#D32F2F", "dots"],
    elevation: ["#5B7FDB", "#FFFFFF", "#FFD23F", "zig"],
    height: ["#35B2EC", "#FFFFFF", "#FFD23F", "grid"],
    weight: ["#455A64", "#ECEFF1", "#FFB300", "stripes"],
    animalweight: ["#F2A65A", "#6B4A2F", "#FFD9A8", "dots"],
    horsepower: ["#8E1B2F", "#FFD23F", "#FFFFFF", "checks"],
    lifespan: ["#5DAE3B", "#F1FFE3", "#FFD23F", "bubbles"],
    melting: ["#37B6C9", "#F06292", "#FFE0A8", "waves"],
    pregnancy: ["#F0A1BC", "#FFFFFF", "#D81B60", "dots"],
    rivers: ["#16735F", "#8FE0FF", "#FFD23F", "zig"],
    space: ["#1A1147", "#FFB74D", "#7FD1FF", "stars"],
    speed: ["#FF6D00", "#FFFFFF", "#FFE082", "stripes"],
    temperature: ["#E53935", "#FFFFFF", "#FFD23F", "rays"],
    books: ["#6D4C41", "#FFF8E1", "#FFB300", "stripes"],
    birthdays: ["#26AFC0", "#FFFFFF", "#FFD23F", "dots"],
    films: ["#F5B700", "#17122B", "#FFFFFF", "checks"],
    songs: ["#D81B60", "#FFFFFF", "#FFD23F", "bubbles"],
    inventions: ["#283593", "#FFF59D", "#FF8F00", "rays"],
    landmarks: ["#C9552B", "#FFF3E0", "#FFD23F", "zig"],
    videogames: ["#7B1FA2", "#FFFFFF", "#F44336", "grid"],
    albumsales: ["#FFAB91", "#17122B", "#FFD23F", "dots"],
    gamesales: ["#1E88E5", "#FFFFFF", "#FFD23F", "checks"],
    followers: ["#B5179E", "#FFFFFF", "#FFC2DD", "bubbles"],
    streams: ["#00A84A", "#FFFFFF", "#1A1147", "stripes"],
    population: ["#00897B", "#FFFFFF", "#FFD23F", "dots"],
    stadiums: ["#2E7D32", "#FFFFFF", "#FFD23F", "stripes"],
    founded: ["#FFA000", "#FFFFFF", "#C62828", "grid"],
    caffeine: ["#4E342E", "#FFF8E1", "#A1887F", "bubbles"],
    calories: ["#E2513A", "#FFF3D6", "#FFC46B", "dots"],
    duration: ["#5E35B1", "#FFFFFF", "#FFCA28", "stripes"],
    preptime: ["#AFB42B", "#FFFFFF", "#E53935", "checks"],
    sugar: ["#CDA8F0", "#D7A86E", "#FF4081", "bubbles"],
    water: ["#29B6F6", "#FFFFFF", "#0277BD", "waves"],
    // Round 9, Stage 2: the four fan packs and the new worldwide categories, each its own colour.
    worldcupgoals: ["#8A1538", "#FFD23F", "#FFFFFF", "dots"],
    clubfollowers: ["#1565C0", "#FFFFFF", "#FFD23F", "dots"],
    clubsfounded: ["#5D4037", "#FFD23F", "#FFFFFF", "dots"],
    cricketgrounds: ["#33691E", "#FFFFFF", "#FFD23F", "dots"],
    iplruns: ["#F57C00", "#FFFFFF", "#17122B", "dots"],
    iplauction: ["#4A148C", "#FFD23F", "#FFFFFF", "dots"],
    bollywoodstars: ["#C2185B", "#FFD23F", "#FFFFFF", "dots"],
    bollywoodviews: ["#E65100", "#FFFFFF", "#FFD23F", "dots"],
    bollywoodyears: ["#6A1B9A", "#FFFFFF", "#FFD23F", "dots"],
    indiabox: ["#B71C1C", "#FFE0A3", "#FFFFFF", "dots"],
    kpopdebut: ["#EC407A", "#FFFFFF", "#FFD23F", "dots"],
    kpopfollowers: ["#7C4DFF", "#FFFFFF", "#FFD23F", "dots"],
    kpopviews: ["#00838F", "#FFFFFF", "#FFD23F", "dots"],
    mvviews: ["#263238", "#FF5252", "#FFFFFF", "dots"],
    pokemon: ["#F9A825", "#17122B", "#FFFFFF", "dots"],
    tours: ["#3949AB", "#FFD23F", "#FFFFFF", "dots"],
    ytsubs: ["#D32F2F", "#FFFFFF", "#FFD23F", "dots"]
  };
  Object.keys(ICONS).forEach((k) => { A[k] = ICONS[k].replace('transform="scale(.25)"', 'transform="translate(12.16 12.16) scale(.155)"'); });
  function skin(id) {
    const k = SK[id] || ["#3B22B0", "#FFFFFF", "#FFD23F", "dots"];
    return { p: k[3], css: "--cc:" + k[0] + ";--am:" + k[1] + ";--aa:" + k[2] + (k[4] ? ";--ad:" + k[4] : "") + (k[5] ? ";--ai:" + k[5] : "") };
  }
  root.TriviwArt = { art: art, has: (id) => !!A[id], skin: skin, skins: SK, paths: A };
})(typeof window !== "undefined" ? window : globalThis);

/* Skala — languages (his note, 9 Nov 2026). English lives in the code, as the text itself; every other language is a
 * file, dist/lang/<code>.json, fetched once when that language is the player's. The game opens in the phone's language
 * when there's a file for it, else in English; a choice made in the game wins after that.
 *
 *   t("Play {game} with me", { game: name })     a line, the English text being its own key
 *   tn(3, "tile", "tiles")                       "3 tiles", in each language's own plural forms
 *   rich("{a} tiles, {b} perfect", { a: node })  a line with pieces of the page inside it, returned as a list
 *
 * Numbers go through the language too (1,2 Mio. in German, 120万 in Japanese): see format() below. */
(function (root) {
  "use strict";
  const LANGS = [
    { code: "en", name: "English", flag: "gb" },
    { code: "es", name: "Español", flag: "es" },
    { code: "pt", name: "Português", sub: "Brasil", flag: "br" },
    { code: "fr", name: "Français", flag: "fr" },
    { code: "de", name: "Deutsch", flag: "de" },
    { code: "it", name: "Italiano", flag: "it" },
    { code: "nl", name: "Nederlands", flag: "nl" },
    { code: "ru", name: "Русский", flag: "ru" },
    { code: "tr", name: "Türkçe", flag: "tr" },
    { code: "id", name: "Bahasa Indonesia", flag: "id" },
    { code: "ja", name: "日本語", flag: "jp" },
    { code: "ko", name: "한국어", flag: "kr" },
    { code: "zh", name: "简体中文", flag: "cn" }
  ];
  const STAMPS = {"de":"64888d6c2f","es":"d4242a95b2","fr":"befc322a68","id":"ab4055ef20","it":"cf6564be1e","ja":"141924dc63","ko":"53bcabb30e","nl":"d82b58270b","pt":"5403cd0e03","ru":"b43ecfe11e","tr":"b61578138e","zh":"cc3af2462e"};
  const fill = (s, p) => (p ? String(s).replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m)) : String(s));
  // Russian typography: a one-letter word never ends a line, and "12-дневную" never breaks at its hyphen.
  const polish = (s) => (I.lang === "ru" ? String(s).replace(/(^|[\s(])([вкоусиаВКОУСИА])\s/g, "$1$2\u00A0").replace(/(\d)-(?=[а-яё])/g, "$1\u2011") : s);
  const I = {
    LANGS: LANGS,
    lang: "en",
    data: null,
    t(key, p) {
      const v = I.data && I.data.ui ? I.data.ui[key] : null;
      const out = fill(typeof v === "string" && v ? v : key.split("@@")[0], p); // "Medium@@volume": the part after @@ only tells the words apart
      return polish(I.lang === "de" ? out.replace(/\b1-Tage-Serie/g, "1-Tages-Serie") : out); // a compound can't change with its number any other way
    },
    // A count with its noun. English writes "1 tile" / "3 tiles"; other languages have their own forms in their file.
    tn(n, one, many) {
      const v = I.data && I.data.ui ? I.data.ui[one + "|" + many] : null;
      if (!v || typeof v !== "object") return n + " " + (n === 1 ? one : many);
      const form = I.rules ? I.rules.select(n) : "other";
      return fill(v[form] || v.other, { n: n });
    },
    // The same, without the number: for a count drawn separately.
    tnw(n, one, many) {
      const v = I.data && I.data.ui ? I.data.ui[one + "|" + many] : null;
      if (!v || typeof v !== "object") return n === 1 ? one : many;
      return v[I.rules ? I.rules.select(n) : "other"] || v.other;
    },
    capital(s) { return s ? s.charAt(0).toLocaleUpperCase(I.lang === "en" ? "en" : I.lang) + s.slice(1) : s; },
    // A line with parts of the page inside it: the words around them can come in any order.
    rich(key, parts) {
      const out = [];
      const text = I.t(key);
      let at = 0;
      text.replace(/\{(\w+)\}/g, (m, k, i) => { if (k in parts) { if (i > at) out.push(text.slice(at, i)); out.push(parts[k]); at = i + m.length; } return m; });
      if (at < text.length) out.push(text.slice(at));
      return out;
    },
    list(items) {
      if (items.length < 2) return items.join("");
      if (I.lang === "en" || !root.Intl || !Intl.ListFormat) return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
      return new Intl.ListFormat(I.lang, { style: "long", type: "conjunction" }).format(items);
    },
    // 1st, 2nd, 3rd; each language's own way, from its file.
    ord(k) {
      if (I.lang === "en") return k + (k % 100 >= 11 && k % 100 <= 13 ? "th" : k % 10 === 1 ? "st" : k % 10 === 2 ? "nd" : k % 10 === 3 ? "rd" : "th");
      const o = I.data.ord;
      return fill(typeof o === "string" ? o : o[String(k)] || o.other, { n: k });
    },
    // A number with one decimal, the language's way: 50,3 in French, 50.3 in English.
    dec1(x) { return x.toLocaleString(I.lang === "en" ? "en-US" : I.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); },
    pct(n) { return I.lang === "en" ? n + "%" : new Intl.NumberFormat(I.lang, { style: "percent", maximumFractionDigits: 0 }).format(n / 100); },
    // French puts a space before a colon: "Louvre : 22 m".
    colon(s) { return I.lang === "fr" ? s + "\u00A0: " : I.lang === "zh" || I.lang === "ja" ? s + "：" : s + ": "; },
    date(d, opts) { return d.toLocaleDateString(I.lang === "en" ? "en-GB" : I.lang, opts); },
    num(n) { return Number(n).toLocaleString(I.lang === "en" ? "en-US" : I.lang); },
    // Monday-to-Sunday letters are the same seven everywhere the week is drawn: the language's own.
    weekday(utcDay) { return new Intl.DateTimeFormat(I.lang === "en" ? "en-GB" : I.lang, { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + utcDay))); },
    // Which day a week starts on where this language is read: Sunday in Brazil, Japan and Korea.
    weekStart() { return I.lang === "pt" || I.lang === "ja" || I.lang === "ko" ? 0 : 1; },
    device() {
      const list = (root.navigator && (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) || [];
      for (const l of list) {
        const code = String(l || "").toLowerCase().split("-")[0];
        if (code === "en") return "en";
        if (LANGS.some((x) => x.code === code)) return code;
      }
      return "en";
    },
    // English in India shows India's flag, in the US the US's; everywhere else the UK's.
    flagOf(code) {
      if (code !== "en") return LANGS.find((x) => x.code === code).flag;
      const l = String((root.navigator && navigator.language) || "").toLowerCase();
      return /-in$/.test(l) ? "in" : /-us$/.test(l) ? "us" : "gb";
    },
    async init(st, base) {
      const saved = st.get("lang", null);
      const code = saved && LANGS.some((x) => x.code === saved) ? saved : I.device();
      if (code !== "en") {
        try {
          const v = STAMPS && typeof STAMPS === "object" ? STAMPS[code] : "";
          const r = await fetch(new URL("dist/lang/" + code + ".json" + (v ? "?v=" + v : ""), base));
          if (!r.ok) throw new Error(String(r.status));
          I.data = await r.json();
          I.lang = code;
          I.rules = new Intl.PluralRules(code);
          if (root.RankUpEngine) root.RankUpEngine.setLocale(I.format);
        } catch (e) { console.warn("Skala: this language didn't load, using English", e); I.data = null; I.lang = "en"; }
      }
      if (root.document) {
        document.documentElement.lang = I.lang === "zh" ? "zh-Hans" : I.lang === "pt" ? "pt-BR" : I.lang;
        document.documentElement.dataset.lang = I.lang;
        if (I.lang !== "en") document.title = "Skala: " + I.t("Put things in order");
      }
    },
    // The player's language laid over the decks: names, lines, facts. Ids never change, so links work across languages.
    applyDecks(decks) {
      if (!I.data || !I.data.decks) return;
      decks.forEach((d) => {
        const o = I.data.decks[d.id];
        if (!o) return;
        ["name", "top", "bottom", "property", "range"].forEach((k) => { if (o[k]) d[k] = o[k]; });
        const c = o.cards || {};
        d.cards.forEach((card) => {
          const x = c[card.id];
          if (!x) return;
          card.label = polish(x[0] || card.label);
          card.detail = polish(x[1] !== undefined ? x[1] : card.detail);
          if (x[2]) card.fact = polish(x[2]);
          card.as = x[3] || x[0] || card.label;
        });
      });
    },
    // How a tile compares with its neighbour: the language's own sentences for this category.
    say(deckId) { return (I.data && I.data.say && I.data.say[deckId]) || null; },
    cmp(key, p) {
      const line = I.data.cmp[key];
      return I.join(line, p);
    },
    /* Puts a name into a sentence the way the language joins words: "de el Everest" is "del Everest", "de le mont" is
     * "du mont", "di il Monte" is "del Monte". */
    join(line, p) {
      let s = fill(line, p);
      const L = I.lang;
      if (L === "es") s = s.replace(/\bde el /g, "del ").replace(/\ba el /g, "al ").replace(/\bDe el /g, "Del ").replace(/\bA el /g, "Al ");
      else if (L === "fr") s = s.replace(/\bde le /g, "du ").replace(/\bde les /g, "des ").replace(/\bà le /g, "au ").replace(/\bà les /g, "aux ").replace(/\bde (du|des|de la|de l') ?/g, (m, a) => a + (a.endsWith("'") ? "" : " ")).replace(/\bque ([aeiouàáâäéèêëíîïóôöúùûüAEIOUÀÁÂÄÉÈÊËÍÎÏÓÔÖÚÙÛÜ])/g, "qu'$1").replace(/\bde ([aeiouàáâäéèêëíîïóôöúùûüAEIOUÀÁÂÄÉÈÊËÍÎÏÓÔÖÚÙÛÜ])/g, "d'$1"); // accented capitals too: qu'Ángel, d'Ölürüm Sana
      else if (L === "it") s = s.replace(/\bdi il /g, "del ").replace(/\bdi lo /g, "dello ").replace(/\bdi la /g, "della ").replace(/\bdi l'/g, "dell'").replace(/\bdi i /g, "dei ").replace(/\bdi gli /g, "degli ").replace(/\bdi le /g, "delle ").replace(/\ba il /g, "al ").replace(/\ba lo /g, "allo ").replace(/\ba la /g, "alla ").replace(/\ba l'/g, "all'").replace(/\ba i /g, "ai ").replace(/\ba gli /g, "agli ").replace(/\ba le /g, "alle ");
      else if (L === "pt") s = s.replace(/\bde o /g, "do ").replace(/\bde a /g, "da ").replace(/\bde os /g, "dos ").replace(/\bde as /g, "das ").replace(/\ba o /g, "ao ").replace(/\ba a /g, "à ").replace(/\bque o /g, "que o ");
      return s;
    }
  };

  // ---- numbers on tiles, in the player's language --------------------------------------------------

  function plain(v, sig) {
    const intDigits = Math.max(1, Math.floor(Math.log10(Math.abs(v) || 1)) + 1);
    return v.toLocaleString(I.lang, { maximumSignificantDigits: Math.min(21, Math.max(sig, intDigits)) });
  }
  // Thousands are written out (15 000), as people write them; "k" is English. China, Japan and Korea count in 万 from 10,000.
  const fullBelow = () => (I.lang === "ja" || I.lang === "ko" || I.lang === "zh" ? 1e4 : 1e6);
  function compact(v, sig, from) {
    if (Math.abs(v) < Math.max(from, fullBelow())) return plain(v, sig);
    return new Intl.NumberFormat(I.lang, { notation: "compact", compactDisplay: "short", maximumSignificantDigits: sig }).format(v);
  }
  // A deck's money sign, and the currency it means: dollars, and since Round 8 euros (football transfer fees).
  const CURRENCY = { "$": "USD", "€": "EUR", "£": "GBP" };
  function money(v, sig, from, cur) {
    // Japan, Korea and China write dollars after the number: 50億ドル, 1.5만 달러, 1760万美元. Other currencies keep their sign.
    const words = (cur || "USD") === "USD" ? I.data.units.money : null;
    if (words) {
      const body = Math.abs(v) >= Math.max(from, fullBelow()) ? new Intl.NumberFormat(I.lang, { notation: "compact", compactDisplay: "short", maximumSignificantDigits: sig }).format(v)
        : Number.isInteger(v) || Math.abs(v) >= 1000 ? plain(v, sig) : v.toLocaleString(I.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return fill(words, { n: body });
    }
    const base = { style: "currency", currency: cur || "USD", currencyDisplay: I.lang === "pt" && (cur || "USD") === "USD" ? "symbol" : "narrowSymbol" };
    if (Math.abs(v) >= Math.max(from, fullBelow())) return new Intl.NumberFormat(I.lang, Object.assign(base, { notation: "compact", compactDisplay: "short", maximumSignificantDigits: sig })).format(v);
    if (Math.abs(v) >= 1000) return new Intl.NumberFormat(I.lang, Object.assign(base, { maximumSignificantDigits: sig })).format(v);
    if (Number.isInteger(v)) return new Intl.NumberFormat(I.lang, Object.assign(base, { maximumFractionDigits: 0 })).format(v);
    return new Intl.NumberFormat(I.lang, Object.assign(base, { minimumFractionDigits: 2, maximumFractionDigits: 2 })).format(v);
  }
  const trimNum = (x, sig) => Number(x.toPrecision(sig)).toLocaleString(I.lang);
  function duration(seconds, sig) {
    const u = I.data.units, s = Math.abs(seconds), sign = seconds < 0 ? "-" : "";
    if (s >= 86400) return sign + fill(s / 86400 === 1 ? u.dayOne : u.days, { n: trimNum(s / 86400, sig) });
    if (s >= 3600) {
      const h = Math.floor(s / 3600), m = Math.round((s - h * 3600) / 60);
      return sign + fill(u.hr, { n: h }) + (m ? " " + fill(u.min, { n: m }) : "");
    }
    if (s >= 60) {
      const m = Math.floor(s / 60), r = Math.round(s - m * 60);
      return sign + fill(u.min, { n: m }) + (r ? " " + fill(u.sec, { n: r }) : "");
    }
    return sign + fill(u.sec, { n: trimNum(s, sig) });
  }
  function format(v, fmt) {
    const f = fmt || {}, sig = f.sig || 3, u = I.data.units;
    switch (f.kind) {
      case "year":
        if (v < 0) return fill(u.bc, { y: -v });
        if (v < 1000) return fill(u.ad, { y: v });
        return String(v);
      case "duration":
        return duration(f.base === "minutes" ? v * 60 : v, sig);
      case "mass":
        if (Math.abs(v) < 1) return plain(v * 1000, sig) + (u.suffix[" g"] || " g");
        if (Math.abs(v) < 1000) return plain(v, sig) + (u.suffix[" kg"] || " kg");
        return compact(v / 1000, sig, f.compactFrom || 1e6) + (u.suffix[" tonnes"] || " t");
      case "distance":
        if (Math.abs(v) < 1) return plain(v * 1000, sig) + (u.suffix[" m"] || " m");
        return compact(v, sig, f.compactFrom || 1e6) + (u.suffix[" km"] || " km");
      case "crore": // outside English a crore means nothing: the same rupees, written the language's own way
        return money(v * 1e7, sig, 1e6, "INR");
      default: {
        const from = f.compactFrom === undefined ? 1000 : f.compactFrom === null ? Infinity : f.compactFrom;
        if (CURRENCY[f.prefix]) return money(v, sig, from, CURRENCY[f.prefix]);
        if (f.suffix === " years") return I.tn(v, "year", "years");
        if (f.suffix === " days") return I.tn(v, "day", "days");
        const body = compact(v, sig, from);
        return body + (f.suffix ? (u.suffix[f.suffix] !== undefined ? u.suffix[f.suffix] : f.suffix) : "");
      }
    }
  }
  // Numbers and their units stay together on a line.
  I.format = (v, f) => format(v, f).replace(/ /g, "\u00A0");
  root.TriviwI18n = I;
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Skala (once Triviw) — the screens. Needs engine.js loaded first (RankUpEngine; the engine kept
 * its first name inside, players never see it).
 *
 *   Triviw.mount(element, {      (RankUp.mount still works)
 *     decks: [deckObject, ...]   or  decksUrl: "decks/index.json",
 *     title: "Skala",            // name on the home screen and in shared results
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
  if (!E) throw new Error("Skala: load engine.js before ui.js");
  const art = root.TriviwArt.art;
  const I = root.TriviwI18n, tx = I.t, tn = I.tn, tnw = I.tnw, rich = I.rich;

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
  const MIN_LABEL_PX = 10, MIN_HAND_PX = 13;
  // World Tour: how long it runs, and how many tiles at each stop.
  const TOUR_STOPS = 8, TOUR_TILES = 5;
  const VERSION = "1.2.0";
  // Small drawings for the pages around the game.
  const PATH = {
    home: "M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z",
    book: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M9 8h7M9 12h5",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
    gear: "M19.70 12.00L22.15 12.96L21.75 15.00L19.11 14.95L17.44 17.44L18.50 19.86L16.77 21.01L14.95 19.11L12.00 19.70L11.04 22.15L9.00 21.75L9.05 19.11L6.56 17.44L4.14 18.50L2.99 16.77L4.89 14.95L4.30 12.00L1.85 11.04L2.25 9.00L4.89 9.05L6.56 6.56L5.50 4.14L7.23 2.99L9.05 4.89L12.00 4.30L12.96 1.85L15.00 2.25L14.95 4.89L17.44 6.56L19.86 5.50L21.01 7.23L19.11 9.05ZM12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",
    back: "M15 5l-7 7 7 7",
    history: "M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8M12 7.5V12l3 2",
    phone: "M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM10.5 18.5h3",
    next: "M9 5l7 7-7 7",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5",
    dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01",
    route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6",
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    share: "M12 3.5v11M8 7.5l4-4 4 4M5.5 11.5v7.5a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-7.5", // the share button iPhones show
    friends: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14a6.5 6.5 0 0 1 3 6"
  };
  const MEDAL_ICON = "M8 3h8l-2.5 5h-3zM12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z";
  const LEVEL_NAMES = { get easy() { return tx("Easy"); }, get normal() { return tx("Medium"); }, get hard() { return tx("Hard"); } };
  const LEVEL_TEXT = { get easy() { return tx("Well known"); }, get normal() { return tx("Lesser known"); }, get hard() { return tx("Obscure"); } };
  // Tile colours climb with the path: this is the fallback for --ru-ramp.
  const RAMP = ["#BFB2FF", "#DDD6FF", "#F7F5FF", "#FFF6DE", "#FFEBB3"];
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
  // Empties an element and fills it again; anything left out (null, false) is simply skipped.
  function refill(el) { el.textContent = ""; for (let i = 1; i < arguments.length; i++) append(el, arguments[i]); return el; }
  function s(tag, attrs) {
    const el = document.createElementNS(SVG, tag);
    for (const k in attrs || {}) el.setAttribute(k, attrs[k]);
    for (let i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  }
  function icon(d, size, stroke, width) {
    return s("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: stroke || "#1B1530", "stroke-width": width || 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, s("path", { d: d }));
  }
  /* The mark (his pick, 11 Nov 2026, with the name Skala): three tiles stacked in order, each wider than the one above,
   * the widest yellow. [x, y, width, height, radius, ink] on a 96 square with corners of 22: "tp" takes the world's
   * colour (white on violet where the square is violet), "st" is always yellow. The icons, the loading screen and the
   * share pictures draw the same numbers (tools/make-assets.py, index.html). */
  const MARK = [[30, 16, 36, 17, 7, "tp"], [22, 39, 52, 17, 7, "tp"], [14, 62, 68, 17, 7, "st"]];
  function bars() {
    return s.apply(null, ["svg", { class: "ru-logo", viewBox: "0 0 96 96", "aria-hidden": "true" }, s("rect", { class: "bg", width: 96, height: 96, rx: 22 })]
      .concat(MARK.map(([x, y, w, hh, r, k]) => s("rect", { class: k, x: x, y: y, width: w, height: hh, rx: r }))));
  }
  // The name and the address on the share pictures: the game's own (set at mount), never written out twice.
  const brand = { name: "Skala", site: () => location.host };
  function drawMark(box, mx, my, u, bg, ink) {
    box(mx, my, 96 * u, 96 * u, 22 * u, bg);
    MARK.forEach(([x, y, w, hh, r, k]) => box(mx + x * u, my + y * u, w * u, hh * u, r * u, k === "st" ? "#FFD23F" : ink));
  }
  // A category's window: its own colours and pattern, its drawing. The same card everywhere it appears.
  function win(id, size) {
    const k = root.TriviwArt.has(id) ? id : "mix", sk = root.TriviwArt.skin(k);
    return h("span", { class: "ru-win", "data-p": sk.p, style: sk.css }, art(k, size));
  }
  /* Shrinks a line of text just enough to fit its box, never below `min` px, so
   * a long number is never cut off, whatever a deck holds. */
  function fitText(el, min) {
    el.style.fontSize = "";
    if (el.scrollWidth <= el.clientWidth) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    let px = Math.max(min, Math.floor((size * el.clientWidth / el.scrollWidth) * 10) / 10);
    el.style.fontSize = px + "px";
    while (px > min && el.scrollWidth > el.clientWidth) { px = Math.max(min, px - 0.5); el.style.fontSize = px + "px"; }
  }
  /* A name that needs more room than its box has: a little smaller, so the whole name shows and no long
   * word runs under the "?". Names that fit are left exactly as they were. */
  function fitName(el, min) {
    el.style.fontSize = "";
    el.style.overflowWrap = "normal"; // measured as whole words: a word that doesn't fit counts as too big, not as two pieces
    const over = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth;
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (size > min && over()) { size = Math.max(min, size - 0.5); el.style.fontSize = size + "px"; }
    el.style.overflowWrap = over() ? "" : "normal"; // only a name too long even at the smallest size may be split
  }
  function plural(n, one, many) { return tn(n, one, many); }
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
      if (named[host]) return named[host] === "Wikipedia" ? ({ fr: "Wikipédia", ru: "Википедия", ja: "ウィキペディア", ko: "위키백과", zh: "维基百科" }[I.lang] || "Wikipedia") : named[host];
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
      set(k, v) { try { const j = JSON.stringify(v); localStorage.setItem(key(k), j); if (root.TriviwNative && root.TriviwNative.on) root.TriviwNative.save(key(k), j); } catch (e) { /* private mode: play on without saving */ } if (st.changed) st.changed(k); },
      del(k) { try { localStorage.removeItem(key(k)); if (root.TriviwNative && root.TriviwNative.on) root.TriviwNative.drop(key(k)); } catch (e) { /* private mode */ } if (st.changed) st.changed(k); },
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

  // The first screen: saved progress and counts (more.js), the home, then whatever the link asked for.
  function begin() {
    if (this.ready) this.ready();
    this.home();
    this.openChallenge();
    if (this.openLink) this.openLink(); // a link to today's puzzle, a debate, a friend's score
  }

  function App(el, opts) {
    this.el = el;
    this.o = Object.assign({ title: "Skala", storage: "rankup", daily: true, dailyLength: 8, epoch: "2026-11-01", theme: "light", install: false, reportEmail: "" }, opts || {});
    this.st = store(this.o.storage);
    if (this.moveIn) this.moveIn(); // progress carried over from the old address, before anything reads it
    // The old address, once the new one is known: straight to the new one with this device's progress (more.js, moveOut).
    // The page's own loading mark stays on screen meanwhile.
    if (this.moveOut && this.moveOut()) return;
    brand.name = this.o.title;
    brand.site = () => (this.siteName ? this.siteName() : location.host);
    vibrateOn = this.st.get("vibrate", true) !== false;
    // Less motion: the player's own choice in Settings, else the site's, else the device's.
    const mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const chosen = this.st.get("motion", null);
    this.reduce = chosen ? chosen === "less" : this.o.reducedMotion !== undefined ? !!this.o.reducedMotion : !!(mq && mq.matches);
    el.classList.add("ru");
    el.dataset.theme = this.st.get("theme", this.o.theme === "dark" ? "dark" : "light");
    el.dataset.motion = this.reduce ? "reduce" : "full";
    el.dataset.state = "loading";
    this.skin(this.way());
    if (this.o.page) el.dataset.scroll = "page";
    const boot = el.querySelector(".ru-boot"); // the page's own loading mark stays until the first screen
    el.textContent = "";
    this.live = h("div", { class: "ru-sr", "aria-live": "polite" });
    this.screen = h("div", { style: "height:100%" });
    if (boot) this.screen.append(boot);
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
        if (el.dataset.state === "home" && (w >= WIDE) !== !!this.homeWide) { this.home(); return; }
        if (!this.track) return;
        if (this.phase !== "idle") this.relayout = true; // after the move finishes
        else this.layoutBoard(false);
      }).observe(el);
    }
    this.wireBack();
    this.load();
  }

  /* The back button (Android's, a browser's, a swipe): it steps back through the game instead of
   * leaving it. A pop-up closes; a game or an inner page goes home; only at home does it leave. */
  App.prototype.begin = begin;
  App.prototype.wireBack = function () {
    if (!root.history || !history.pushState || !root.addEventListener) return;
    try { history.replaceState({ ru: "root" }, ""); } catch (e) { return; }
    this.armBack = () => { try { if (!history.state || history.state.ru !== "app") history.pushState({ ru: "app" }, ""); } catch (e) { /* no history here */ } };
    // Back home by the game's own buttons: that extra step comes off, so one Back press leaves.
    this.disarmBack = () => { try { if (history.state && history.state.ru === "app") { this.skipPop = true; history.back(); } } catch (e) { /* no history here */ } };
    root.addEventListener("popstate", () => {
      if (this.skipPop) { this.skipPop = false; if (this.el.dataset.state !== "home") this.armBack(); return; }
      if (this.drag) this.drag.end(null, true);
      const moment = this.el.querySelector(".ru-moment");
      if (moment) { moment.click(); this.armBack(); return; }
      if (this.closeOverlay) { this.closeOverlay(); this.armBack(); return; }
      const st = this.el.dataset.state;
      if (st === "home") return;
      if (st === "medals") { this.you(); this.armBack(); return; } // every medal: back to You, where it opened
      if (st === "histgame") { this.notebook("games"); this.armBack(); return; } // a game from History: back to History
      if (["learned", "notes", "friends", "you"].indexOf(st) < 0 && this.goBack && this.el.dataset.paged === undefined) { this.goBack(); return; }
      this.home();
    });
  };

  App.prototype.say = function (text) {
    this.live.textContent = "";
    setTimeout(() => { this.live.textContent = text; }, 30);
  };

  App.prototype.load = async function () {
    try {
      await I.init(this.st, document.baseURI);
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
            catch (err) { console.warn("Skala: couldn't load " + d.file, err); }
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        decks = got.filter(Boolean);
      }
      this.decks = (decks || []).filter((d) => {
        const p = E.checkDeck(d);
        if (p.length) console.warn("Skala: skipping deck " + (d && d.id) + ": " + p.join("; "));
        return !p.length;
      });
      if (!this.decks.length) throw new Error("no playable decks");
      I.applyDecks(this.decks);
      this.begin();
    } catch (err) {
      console.error("Skala:", err);
      this.el.dataset.state = "error";
      this.screen.replaceChildren(h("div", { class: "ru-error" },
        h("p", { text: tx("The cards didn't load") }),
        h("button", { class: "ru-btn", type: "button", text: tx("Try again"), onclick: () => this.load() })));
    }
  };

  // ---- sound and touch: browser-made, sound off until the player turns it on -------

  /* Sound is Off, Low, Medium or High (his note, 9 Nov 2026: "turn down or off volume"). Medium is how loud the
   * game always was; everything goes through one volume, so a new level needs nothing changed elsewhere. A player
   * who turned the old switch off keeps silence. */
  const VOLUMES = [0, 0.4, 1, 1.6];
  App.prototype.volume = function () {
    let v = this.st.get("volume", null);
    if (v === null) v = this.st.get("sound", true) ? 2 : 0;
    return VOLUMES[v] === undefined ? 2 : v;
  };
  App.prototype.setVolume = function (v) { this.st.set("volume", v); if (this.speakerNode) this.speakerNode.gain.value = VOLUMES[v]; };
  App.prototype.soundOn = function () { return this.volume() > 0; };
  App.prototype.speaker = function (a) {
    if (!this.speakerNode) { this.speakerNode = a.createGain(); this.speakerNode.connect(a.destination); }
    this.speakerNode.gain.value = VOLUMES[this.volume()];
    return this.speakerNode;
  };
  App.prototype.ac = function () {
    this.audio = this.audio || new (root.AudioContext || root.webkitAudioContext)();
    if (this.audio.state === "suspended") this.audio.resume();
    return this.audio;
  };
  // Sounds still to come when a screen closes: called off, and anything already playing stopped.
  App.prototype.later = function (fn, ms) { const t = setTimeout(fn, ms); (this.laters = this.laters || []).push(t); return t; };
  App.prototype.hush = function () {
    (this.laters || []).forEach(clearTimeout); this.laters = [];
    (this.playing || []).forEach((n) => { try { n.stop(); } catch (e) { /* already done */ } }); this.playing = [];
  };
  App.prototype.keep = function (node, dur) { const list = this.playing = (this.playing || []).filter((x) => x.ends > Date.now()); node.ends = Date.now() + dur; list.push(node); };
  App.prototype.tone = function (freq, ms, gain, type, slide, at) {
    if (!this.soundOn()) return;
    try {
      const a = this.ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (at || 0);
      o.type = type || "triangle";
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + ms / 1000);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g); g.connect(this.speaker(a));
      o.start(t); o.stop(t + ms / 1000 + 0.02);
      this.keep(o, (at || 0) * 1000 + ms + 40);
    } catch (e) { /* no sound here */ }
  };
  // A burst of filtered noise: a whoosh of fire, a crackle of ice, a tile set down on wood.
  App.prototype.noise = function (ms, gain, type, f0, f1, at) {
    if (!this.soundOn()) return;
    try {
      const a = this.ac();
      if (!this.noiseBuf) { const n = a.sampleRate, b = a.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = b; }
      const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + (at || 0), dur = ms / 1000;
      s.buffer = this.noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f0, t);
      if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.03, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl); fl.connect(g); g.connect(this.speaker(a));
      s.start(t); s.stop(t + dur + 0.02);
      this.keep(s, (at || 0) * 1000 + ms + 40);
    } catch (e) { /* no sound here */ }
  };
  // The game's few sounds, each made here: nothing to download.
  App.prototype.sfx = function (name) {
    const note = (f, at, ms, g, type) => this.tone(f, ms || 180, g || 0.07, type || "triangle", null, at);
    if (name === "place") { this.noise(70, 0.16, "lowpass", 900, 240); this.tone(150, 80, 0.12, "sine", 90); }
    else if (name === "right") { note(660, 0, 150, 0.075); note(990, 0.08, 220, 0.075); note(1320, 0.16, 200, 0.03, "sine"); }
    else if (name === "wrong") { this.tone(260, 260, 0.1, "triangle", 130); this.tone(196, 300, 0.05, "sawtooth", 98, 0.02); }
    else if (name === "run") { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.075, 200, 0.07)); }
    else if (name === "best") { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.09, 260, 0.08)); note(1568, 0.5, 420, 0.06, "sine"); }
    else if (name === "over") { [392, 330, 262].forEach((f, i) => note(f, i * 0.14, 300, 0.07)); }
    else if (name === "tick") { this.tone(1250, 30, 0.03, "square"); }
    else if (name === "hurry") { this.tone(880, 60, 0.05, "square"); }
    else if (name === "whoosh") { this.noise(620, 0.22, "bandpass", 300, 2400); this.tone(90, 420, 0.1, "sine", 200); }
    else if (name === "roar") { this.noise(1400, 0.3, "bandpass", 180, 2800); this.noise(1000, 0.16, "highpass", 2000, 6000, 0.3); this.tone(70, 900, 0.14, "sine", 180); }
    else if (name === "freeze") { for (let i = 0; i < 16; i++) this.noise(30, 0.05 + Math.random() * 0.05, "highpass", 3000 + Math.random() * 4000, null, 0.9 + i * 0.15 + Math.random() * 0.08); this.tone(1800, 500, 0.03, "sine", 2800, 3.4); this.tone(2640, 700, 0.03, "sine", null, 3.45); }
    else if (name === "shatter") { for (let i = 0; i < 12; i++) this.noise(90, 0.1, "highpass", 2500 + Math.random() * 5000, null, i * 0.025); this.noise(900, 0.2, "bandpass", 300, 2200, 0.05); }
    else if (name === "fizzle") { this.noise(1600, 0.16, "highpass", 3600, 900); this.tone(180, 1200, 0.07, "sine", 70); }
  };
  let vibrateOn = true;
  function canVibrate() { return !!((root.TriviwNative && root.TriviwNative.on) || (navigator.vibrate && root.matchMedia && root.matchMedia("(pointer: coarse)").matches)); }
  function buzz(p) { if (!vibrateOn) return; if (root.TriviwNative && root.TriviwNative.buzz(Array.isArray(p) ? p : p)) return; if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* not allowed yet */ } } }
  App.prototype.tick = function () { buzz(7); this.sfx("tick"); };

  // ---- home ----------------------------------------------------------------

  App.prototype.dailyDeck = function (day) { return E.dailyDeck(this.decks, day); };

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
    const keep = old && old.dataset.page === state ? (doc ? root.scrollY : old.scrollTop)
      : state === "home" && this.homeY && this.pageNow && !this.pageNow.tab && this.pageNow.state !== "home" ? this.homeY : 0; // back from a game: where you were
    this.leave();
    this.playLvl = null;
    this.el.dataset.state = state;
    this.skin(this.way());
    this.el.dataset.paged = "";
    if (tab) this.lastTab = tab;
    if (state !== "home" && this.armBack) this.armBack();
    else if (state === "home" && this.disarmBack) this.disarmBack();
    const bar = tab || ((this.el.clientWidth || 0) >= 900 ? this.lastTab || "play" : null);
    const page = h("div", { class: "ru-page ru-" + state + (bar ? " tabbed" : ""), "data-page": state }, h("div", { class: "ru-page-in" }, content));
    // How it arrives: a tab fades in; a page opened from another slides in from the right, and
    // going back slides in from the left; the same page drawn again (a setting changed) just is.
    const was = this.pageNow || null;
    page.dataset.enter = !was || was.state === state ? "none" : tab ? (was.tab ? "tab" : "pop") : "push";
    this.pageNow = { state: state, tab: tab || null };
    this.screen.replaceChildren.apply(this.screen, [page].concat(bar ? [this.tabBar(bar)] : []));
    if (doc) root.scrollTo(0, keep); else page.scrollTop = keep;
    return page;
  };

  App.prototype.tabBar = function (now) {
    const waiting = this.notesWaiting().length;
    // Keys stay on the tab that was pressed, though the page under it is new.
    const tab = (id, label, d, go, badge) => h("button", { class: "ru-tab", type: "button", "data-tab": id, "aria-current": id === now ? "page" : null,
        onclick: () => { go(); const b = this.el.querySelector('.ru-tab[data-tab="' + id + '"]'); if (b && !this.pointer) b.focus({ preventScroll: true }); },
        "aria-label": badge ? tx("{tab}, {tiles} to practise", { tab: label, tiles: plural(badge, "tile", "tiles") }) : null },
      icon(d, 22, "currentColor", 2.2), h("span", { text: label }),
      badge ? h("span", { class: "ru-note-count", "aria-hidden": "true", text: badge > 99 ? "99+" : String(badge) }) : null);
    return h("nav", { class: "ru-tabs", "aria-label": tx("Sections") },
      h("div", { class: "ru-railbrand", "aria-hidden": "true" }, h("span", { class: "mk" }, bars()), this.o.title),
      tab("play", tx("Play@@tab"), PATH.home, () => this.home()),
      tab("learned", tx("History@@tab"), PATH.history, () => this.notebook(), waiting),
      this.friends ? tab("friends", tx("Friends"), PATH.friends, () => this.friends()) : null,
      tab("you", tx("You@@tab"), PATH.user, () => this.you()));
  };

  // A round button for the top corner of a page.
  function roundButton(act, label, d, fn) {
    return h("button", { class: "ru-round", type: "button", "data-act": act, "aria-label": label, title: label, onclick: fn }, icon(d, 20, "currentColor", 2.3));
  }
  function pageHead(title, back) {
    return h("header", { class: "ru-top ru-subtop" }, back ? roundButton("back", tx("Back"), PATH.back, back) : null, h("h1", { class: "ru-page-title", text: title }));
  }
  function label(text) { return h("h2", { class: "ru-label", text: text }); }


  /* Home (his picks, 11 Nov 2026). "Every card is a game": one kind of button, so a newcomer has nothing to compare. The
   * date, what the game is, today's puzzle with a peek at its first tiles, four topics everyone knows as posters, then
   * more topics and playing with a friend. A white page with the posters' colours (his pick: Clean white's layout with
   * the Posters' colours). A topic opens its categories; a category opens a sheet for how to play and how hard. */
  // Each colour is the brightest that keeps white text readable (4.5:1, test/play.py measures it).
  const TOPICS = {
    "Film and TV": { icon: "boxoffice", c: "#E42132", lip: "#A8141F", get name() { return tx("Movies"); }, get line() { return tx("Box office, release years"); } },
    Sport: { icon: "transfers", c: "#128557", lip: "#0B5E3D", get name() { return tx("Sports"); }, get line() { return tx("Transfers, goals, runs"); } },
    "Food and drink": { icon: "calories", c: "#BB5900", lip: "#853F00", get name() { return tx("Food"); }, get line() { return tx("Calories, sugar, caffeine"); } },
    Music: { icon: "streams", c: "#196DF4", lip: "#0F4FB8", get name() { return tx("Music"); }, get line() { return tx("Streams, views, sales"); } },
    Games: { icon: "gamesales", c: "#7C3AED", lip: "#5B21B6" },
    Celebrities: { icon: "bollywoodstars", c: "#DD2273", lip: "#A3165A" },
    World: { icon: "area", c: "#0D8090", lip: "#095C68" },
    History: { icon: "landmarks", c: "#A0662B", lip: "#7A4C1E" },
    "Nature and science": { icon: "animalweight", c: "#4F56D6", lip: "#383FB0" },
    "Everyday things": { icon: "price", c: "#475569", lip: "#334155" },
    "pack:cricket": { icon: "cricketruns", c: "#15803D", lip: "#0F5F2D" },
    "pack:football": { icon: "worldcupgoals", c: "#1D4ED8", lip: "#1739A6" },
    "pack:bollywood": { icon: "bollywoodyears", c: "#DB2576", lip: "#A51C59" },
    "pack:kpop": { icon: "kpopdebut", c: "#9333EA", lip: "#6E22B3" }
  };
  const HOME_TOPICS = ["Film and TV", "Sport", "Food and drink", "Music"];
  const WIDE = 1120;
  App.prototype.home = function () {
    this.homeWide = (this.el.clientWidth || 400) >= WIDE;
    const topics = this.topicList(), four = HOME_TOPICS.map((k) => topics.find((t) => t.key === k)).filter(Boolean);
    const row = (act, d, text, go) => h("button", { class: "ru-hrow", type: "button", "data-act": act, onclick: go },
      icon(d, 22, "currentColor", 2.3), h("span", { text: text }), icon(PATH.next, 16, "currentColor", 2.6));
    this.page("home", "play", [
      h("div", { class: "ru-homecol" },
        h("header", { class: "ru-top ru-hometop" },
          h("h1", { class: "ru-brand" }, h("span", { class: "ru-brand-mark" }, bars()), h("span", { class: "ru-brand-tx" }, h("span", { class: "nm", text: this.o.title }), h("small", { class: "tag", text: tx("Put things in order") }))),
          h("div", { class: "ru-top-end" }, h("button", { class: "ru-lang", type: "button", "data-act": "language", "aria-label": tx("Language"), title: tx("Language"), onclick: () => this.langSheet() }, flag(I.flagOf(I.lang), 28)), this.streakPill ? this.streakPill() : null)),
        // His pick A, 11 Nov 2026: "Put things in order" as the page's heading read as if it belonged to nothing. It is the
        // name's line now (above), "Today's puzzle" heads its card, and the posters have their own heading.
        this.carryCard(),
        this.streakStrip ? this.streakStrip() : null,
        this.o.daily ? h("p", { class: "ru-home-date", text: dateLine() }) : null,
        this.o.daily ? h("h2", { class: "ru-home-title", text: tx("Today's puzzle") }) : null,
        this.o.daily ? this.todayCard() : null,
        h("h2", { class: "ru-home-sec", text: tx("Topics") }),
        h("div", { class: "ru-posters", role: "list", "aria-label": tx("Topics") }, four.map((t) => this.poster(t, true))),
        h("div", { class: "ru-hlist" },
          row("topics", PATH.grid, tx("More topics"), () => this.topics()),
          this.together ? row("together", PATH.friends, tx("Play with a friend"), () => this.together()) : null))
    ]);
    this.fitPosters();
    if (this.afterHome) this.afterHome();
    if (this.askDownloadNow()) setTimeout(() => { if (this.el.dataset.state === "home" && !this.el.querySelector(".ru-overlay")) this.downloadAsk(); }, 900);
  };
  // A long word ("Erscheinungsjahre") gets a little smaller rather than broken in two, in every language; again once the fonts are in.
  App.prototype.fitPosters = function () {
    const run = () => {
      this.el.querySelectorAll(".ru-poster").forEach((p) => { const n = p.querySelector(".nm"), l = p.querySelector(".ln"); if (n) fitName(n, 15); if (l) fitName(l, 10); });
      this.el.querySelectorAll(".ru-today h2").forEach((n) => fitName(n, 15)); // "Головоломка дня" on a 320 phone
    };
    run(); // at once (a busy phone's next frame can be late), then again as the page settles and once the fonts are in
    requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };
  // "Tuesday 11 November", in the player's language.
  function dateLine() {
    try { return new Intl.DateTimeFormat(I.lang === "en" ? "en-GB" : I.lang, { weekday: "long", day: "numeric", month: "long" }).format(new Date()); } catch (e) { return ""; }
  }

  // Every topic: the subjects, then the four fan packs. The four on the home keep their short names everywhere.
  App.prototype.topicList = function () {
    const groups = this.groups().map((g) => ({ key: g.name, name: HOME_TOPICS.indexOf(g.name) >= 0 ? TOPICS[g.name].name : tx(g.name), decks: g.decks }));
    const packs = this.packs().map((p) => ({ key: "pack:" + p.id, name: tx(p.name), decks: p.decks }));
    const first = HOME_TOPICS.map((k) => groups.find((g) => g.key === k)).filter(Boolean);
    return first.concat(groups.filter((g) => first.indexOf(g) < 0), packs);
  };
  // A topic's poster: its colour, its picture breaking out of the corner, its name; on the home, a line of what's in it.
  App.prototype.poster = function (t, home) {
    const look = TOPICS[t.key] || { icon: t.decks[0] && t.decks[0].id, c: "#4B2FD0", lip: "#2A1788" };
    const pic = s("svg", { class: "pic", viewBox: "0 0 64 64", fill: "currentColor", "aria-hidden": "true" });
    pic.innerHTML = (root.TriviwIcons || {})[look.icon] || "";
    return h("button", { class: "ru-poster", type: "button", role: "listitem", "data-topic": t.key, style: "--c:" + look.c + ";--lip:" + look.lip, onclick: () => this.topic(t.key) },
      h("span", { class: "art", "aria-hidden": "true" }, pic), h("b", { class: "nm", text: t.name }), home && look.line ? h("span", { class: "ln", text: look.line }) : h("span", { class: "ln", text: plural(t.decks.length, "category", "categories") }));
  };

  // A topic's page: its categories, as the category cards. A category opens the sheet.
  App.prototype.topic = function (key) {
    const t = this.topicList().find((x) => x.key === key);
    if (!t) { this.home(); return; }
    this.topicNow = key;
    const level = this.level(), groups = this.groups();
    const groupOf = (dk) => groups.find((x) => x.decks.indexOf(dk) >= 0) || groups[0];
    this.page("topic", null, [
      pageHead(t.name, () => this.home()),
      h("div", { class: "ru-tgrid", "data-topic": key }, t.decks.map((dk) => this.catButton(dk, level, groupOf(dk))))
    ]);
    this.fitCatNames();
  };
  // Every topic, a mix of all of them, and a search over every category.
  App.prototype.topics = function () {
    this.topicNow = null;
    const f = this.find || (this.find = { q: "", open: false });
    const grid = this.categoryGrid(this.way(), this.level());
    const posters = h("div", { class: "ru-posters all" }, this.topicList().map((t) => this.poster(t, false)));
    const mix = h("button", { class: "ru-hrow ru-mixrow", type: "button", "data-act": "mix", onclick: () => this.playSheet(null) },
      icon(PATH.dice, 22, "currentColor", 2.3), h("span", { text: tx("Mix of every topic") }), icon(PATH.next, 16, "currentColor", 2.6));
    const show = (q) => { f.q = q; grid.filter(q); grid.el.hidden = !q.trim(); posters.hidden = mix.hidden = !!q.trim(); };
    const search = h("input", { type: "search", class: "ru-search-in", enterkeyhint: "search", autocomplete: "off", placeholder: tx("Search {cats}", { cats: plural(this.decks.length, "category", "categories") }), "aria-label": tx("Search categories"),
      oninput: (e) => show(e.target.value) });
    search.value = f.q;
    this.page("topics", null, [
      pageHead(tx("All topics"), () => this.home()),
      h("label", { class: "ru-search" }, icon(PATH.search, 18, "currentColor", 2.4), search),
      mix, posters, grid.el
    ]);
    show(f.q || "");
    this.fitCatNames();
    this.fitPosters();
  };
  // Where a page reached from the home goes back to.
  App.prototype.catalog = function () { this.topics(); };

  /* The sheet (his pick A, 11 Nov 2026: category first, then how to play): the three ways, each with its one line, the
   * difficulty, and Play. Trivia and the level you last played are already chosen; a new player's first games are on
   * Easy. The difficulty is the colour of everything now (his ruling: the colour that followed the mode follows the
   * difficulty): choosing one spreads its colour from the button you pressed. `dk` null: a mix of every category. */
  App.prototype.playSheet = function (dk, from) {
    let way = this.way(), lvl = this.level(), close;
    const head = h("div", { class: "hd" },
      dk ? win(dk.id, 44) : h("span", { class: "ru-win" }, art("mix", 44)),
      h("div", { class: "t" }, h("h3", { id: "ru-ps-title", text: dk ? dk.name : tx("Mix of every topic") }), dk && dk.top && dk.bottom ? h("span", { class: "sub", text: rangeOf(dk) }) : null),
      h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3)));
    const ways = h("div", { class: "ru-psways", role: "radiogroup", "aria-label": tx("How to play") });
    const lvls = h("div", { class: "ru-pslvls", role: "radiogroup", "aria-label": tx("Difficulty") });
    const drawWays = () => ways.replaceChildren.apply(ways, Object.keys(WAYS).map((k) => h("button", { class: "ru-psway", type: "button", role: "radio", "aria-checked": String(k === way), "data-way": k,
      onclick: () => { way = k; drawWays(); this.tick(); } }, h("span", { class: "pic" }, art(WAYS[k].art, 30)), h("span", { class: "tx" }, h("b", { text: WAYS[k].name }), h("small", { text: WAYS[k].line })))));
    const drawLvls = () => {
      lvls.replaceChildren.apply(lvls, Object.keys(E.LEVELS).map((l) => h("button", { class: "ru-pslvl", type: "button", role: "radio", "aria-checked": String(l === lvl), "data-level": l,
      onclick: (e) => { if (l === lvl) return; lvl = l; this.st.set("level", l); drawLvls(); this.recolour(e.currentTarget); this.say(tx("Difficulty: {level}", { level: LEVEL_NAMES[l] })); } },
      h("b", { text: LEVEL_NAMES[l] }), h("small", { text: LEVEL_TEXT[l] }))));
      if (lvls.isConnected) lvls.querySelectorAll("b, small").forEach((n) => fitName(n, 9.5)); // redrawn after a tap: fitted again
    };
    drawWays(); drawLvls();
    const go = (e) => {
      this.st.set("way", way);
      close();
      if (dk) this.playCategory(dk, e && e.currentTarget); else this.playMix();
    };
    const panel = h("section", { class: "ru-sheet ru-psheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-ps-title" },
      h("div", { class: "grab", "aria-hidden": "true" }), head,
      h("p", { class: "ru-pslabel", text: tx("How to play") }), ways,
      h("p", { class: "ru-pslabel", text: tx("Difficulty") }), lvls,
      h("button", { class: "ru-btn ru-btn-primary ru-psplay", type: "button", "data-act": "play", text: tx("Play"), onclick: go }),
      this.together ? h("button", { class: "ru-btn ru-btn-friend", type: "button", "data-act": "together", onclick: () => { close(); this.together({ mode: way, deck: dk ? dk.id : null, back: () => this.playSheet(dk, from) }); } }, icon(PATH.friends, 20, "currentColor", 2.3), h("span", { text: tx("Play with a friend") })) : null);
    close = this.overlay(panel, null, false);
    // A long word ("Малоизвестные" on a 320 phone) gets a little smaller, never cut.
    const fitLevels = () => panel.querySelectorAll(".ru-pslvl b, .ru-pslvl small").forEach((n) => fitName(n, 9.5));
    fitLevels(); requestAnimationFrame(fitLevels);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLevels);
    const play = panel.querySelector(".ru-psplay");
    if (play) play.focus({ preventScroll: true });
  };
  // The world takes the new difficulty's colour, spreading from the button pressed (the way it once did for the mode).
  App.prototype.recolour = function (from) {
    const go = () => this.skin(this.el.dataset.mode || this.way());
    buzz(7);
    const l = this.level();
    this.tone(l === "hard" ? 660 : l === "easy" ? 520 : 392, 150, 0.05, "sine", l === "hard" ? 990 : l === "easy" ? 780 : 523);
    if (!document.startViewTransition || this.reduce) { go(); return; }
    const box = from ? from.getBoundingClientRect() : null, x = box ? box.left + box.width / 2 : root.innerWidth / 2, y = box ? box.top + box.height / 2 : 120;
    const doc = document.documentElement, end = () => doc.classList.remove("ru-wipe");
    doc.classList.add("ru-wipe");
    const vt = document.startViewTransition(go);
    vt.ready.then(() => {
      const r = Math.hypot(Math.max(x, root.innerWidth - x), Math.max(y, root.innerHeight - y));
      doc.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] }, { duration: 460, easing: "cubic-bezier(.3,.6,.2,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
    vt.finished.then(end, end);
  };

  // A category's name that needs more room than its (smaller since Round 10) card: a little smaller, never cut, in any language.
  // Run again once the fonts are in (a name measured in the stand-in font can grow when the real one arrives); a name too long
  // even at the smallest size gets a taller name strip on its card, the window a little shorter, rather than a cut.
  App.prototype.fitCatNames = function () {
    const over = (n) => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1;
    const run = () => this.el.querySelectorAll(".ru-cat-name").forEach((n) => {
      const card = n.closest(".ru-cat");
      if (card) card.classList.remove("tall");
      n.style.fontSize = "";
      if (!over(n)) return;
      fitName(n, 10.5);
      if (over(n) && card) { card.classList.add("tall"); fitName(n, 10.5); }
    });
    requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };
  // Back to the page a game was opened from.
  App.prototype.goBack = function () {
    if (this.from === "streakpage" && this.streakPage) this.streakPage(); else this.home();
  };

  /* Round 9 (his yes to the research): a brand-new player's first 3 games are on Easy, then Medium, unless they choose
   * a difficulty themselves. "starter" marks a device that had never played when this arrived; nobody else changes. */
  App.prototype.isStarter = function () { return !!this.st.get("starter", false) && (this.st.get("stats", {}).games || 0) < 3; };
  App.prototype.level = function () {
    const l = this.st.get("level", null);
    if (E.LEVELS[l]) return l;
    return this.isStarter() ? "easy" : "normal";
  };

  // Best streaks are kept per level; Medium keeps the one saved before levels existed.
  App.prototype.bestFor = function (level) {
    return this.st.get("best:" + level, level === "normal" ? this.st.get("best", 0) : 0);
  };
  // And per category at each level: these are what the medals show.
  App.prototype.deckBest = function (level, id) {
    return this.st.get("best:" + level + ":" + id, 0);
  };

  App.prototype.quickPlay = function () {
    const list = this.decks;
    this.start(list[Math.floor(Math.random() * list.length)], false);
  };

  /* His note, 10 Nov 2026: "The most common or easy to rank categories most accessible rest down". Within every subject the
   * categories most people can place without knowing a number come first; the rest follow by how many tiles are well known. */
  const EASY = ["boxoffice", "height", "calories", "speed", "population", "followers", "transfers", "price", "gamesales", "streams",
    "mvviews", "ytsubs", "worldcupgoals", "cricketruns", "area", "weight", "birthdays", "films", "songs", "distance", "animalweight",
    "temperature", "space", "olympics", "nbapoints", "tours", "albumsales", "networth", "elevation", "rivers", "duration"];
  const easeOf = (d) => { const i = EASY.indexOf(d.id); if (i >= 0) return i; const n = (d.cards || []).length || 1; return 100 + Math.round(100 * (1 - (d.cards || []).filter((c) => c.known === 1).length / n)); };
  const byEase = (list) => list.slice().sort((a, b) => easeOf(a) - easeOf(b));
  App.prototype.groups = function () {
    const order = (this.o.groupOrder || GROUP_ORDER).slice();
    this.decks.forEach((d) => { const g = d.group || "More"; if (order.indexOf(g) < 0) order.push(g); });
    return order.map((g, i) => ({ name: g, i: i, decks: byEase(this.decks.filter((d) => (d.group || "More") === g)) })).filter((g) => g.decks.length);
  };
  /* The fan packs (his picks, 10 Nov 2026: "Cricket, Bollywood, Football, K-pop"): each its own tab next to Sport, and a
   * link (?pack=cricket) that opens on it, to share where those fans gather. */
  const PACK_NAMES = { cricket: "Cricket", football: "Football", bollywood: "Bollywood", kpop: "K-pop" }; // i18n-keys
  App.prototype.packs = function () {
    return Object.keys(PACK_NAMES).map((id) => [id, PACK_NAMES[id]]).map(([id, name]) => ({ id: id, name: name, decks: byEase(this.decks.filter((d) => (d.packs || []).indexOf(id) >= 0)) })).filter((p) => p.decks.length);
  };

  // ---- the one game, three ways to play -----------------------------------------------------

  /* Two ways to play (his words, 11 Nov 2026: "Only two modes. Classic and Rush. Rush is not a timed classic. Rather this
   * third mode with timer will be rush"): "classic" is the path, three mistakes and you're out; "rush" is the two cards
   * against a clock (its screen keeps the inside name "tot"). The timed path and the untimed two cards are gone; a way
   * saved before then ("tot") is Rush now. */
  const WAYS = {
    classic: { art: "classic", get name() { return tx("Classic"); }, get line() { return tx("Three mistakes and you're out"); } },
    rush: { art: "rush", get name() { return tx("Rush"); }, get line() { return tx("How many in 60 seconds?"); } }
  };
  const wayName = (w) => (WAYS[w === "tot" ? "rush" : w] || WAYS.classic).name;
  App.prototype.way = function () { const w = this.st.get("way", "classic"); return w === "tot" ? "rush" : WAYS[w] ? w : "classic"; };
  /* The whole app wears the world of the difficulty (his ruling, 11 Nov 2026: the colour that followed the mode follows the
   * difficulty now): Easy teal, Medium purple, Hard crimson, the three colours he picked in Round 10. A game wears its own
   * difficulty (today's puzzle is Medium); a page wears the one chosen. The home is white. `w` is still the mode: some
   * screens differ by mode, never in colour. */
  App.prototype.skin = function (w) {
    const el = this.el;
    el.dataset.mode = w;
    el.dataset.world = this.playLvl || this.level();
    this.ramp = null;
    if (!this.o.page) return; // set inside someone else's page, the game colours only itself
    const cs = getComputedStyle(el), c = (el.dataset.state === "home" ? cs.getPropertyValue("--ru-home-bg") : cs.getPropertyValue("--ru-page")).trim();
    if (!c) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", c);
    document.documentElement.style.background = c; // what shows past the page's edge, and under a bounce
    if (document.body) document.body.style.background = c;
  };
  // What you press grows into the game. Only where the browser can do it smoothly; never in the way.
  App.prototype.zoom = function (from, go) {
    if (this.el.dataset.state === "home") this.homeY = root.scrollY;
    if (!document.startViewTransition || this.reduce || !from || document.hidden) { go(); return; }
    from.style.viewTransitionName = "ru-zoom";
    const vt = document.startViewTransition(() => {
      from.style.viewTransitionName = "";
      go();
      const g = this.el.querySelector(".ru-game, .ru-x");
      if (g) g.style.viewTransitionName = "ru-zoom";
    });
    const clear = () => { const g = this.el.querySelector(".ru-game, .ru-x"); if (g) g.style.viewTransitionName = ""; };
    vt.finished.then(clear, clear);
  };
  // A category, the way chosen on the home.
  App.prototype.playCategory = function (dk, from) {
    this.st.set("recent", [dk.id].concat(this.st.get("recent", []).filter((id) => id !== dk.id)).slice(0, 8));
    const w = this.way();
    this.zoom(from, () => {
      if (w === "rush" && this.tot) this.tot({ deck: dk });
      else this.start(dk, false);
    });
  };
  // Every category at once: in Classic that is the World Tour, in Rush a new category each pair.
  App.prototype.playMix = function () {
    if (this.el.dataset.state === "home") this.homeY = root.scrollY;
    if (this.way() === "rush" && this.tot) this.tot({}); else this.startTour();
  };
  // Rush's bests start again on 11 Nov 2026 ("rush2"): the old Rush was the path against a clock, a different game.
  App.prototype.bestIn = function (w, level, scope) {
    if (w === "rush") return this.st.get("rush2:best:" + level + ":" + scope, 0);
    return scope === "all" ? this.tourBest(level) : this.deckBest(level, scope);
  };


  /* What a search can find a category by: its name and what it measures, its subject, words people type for it ("football",
   * "movies"), and the names on its tiles, so "Messi" or "Marvel" finds the categories they're in. */
  const WORDS = { Sport: "sport sports", "Film and TV": "film films movie movies cinema tv television bollywood", Music: "music song songs singer album",
    Games: "game games video gaming", Celebrities: "celebrity celebrities famous people star stars", World: "world country countries city cities place places",
    History: "history old dates year years", "Nature and science": "nature science animal animals space planet", "Food and drink": "food drink drinks eat",
    "Everyday things": "everyday things money price" };
  const DECK_WORDS = { transfers: "football soccer transfer", cricketruns: "cricket ipl", olympics: "olympic olympics medal gold", nbapoints: "basketball nba",
    tennisprize: "tennis", f1points: "formula one f1 racing cars", stadiums: "football soccer stadium", boxoffice: "marvel hollywood box office", followers: "instagram",
    streams: "spotify", gamesales: "playstation nintendo xbox", population: "people",
    iplruns: "cricket ipl t20", iplauction: "cricket ipl auction t20", cricketgrounds: "cricket stadium ground", worldcupgoals: "football soccer world cup fifa",
    clubfollowers: "football soccer club instagram", clubsfounded: "football soccer club", bollywoodstars: "bollywood hindi india indian instagram",
    bollywoodviews: "bollywood hindi india indian youtube song", bollywoodyears: "bollywood hindi india indian film movie", indiabox: "bollywood india indian box office",
    kpopviews: "kpop k-pop korea korean youtube", kpopfollowers: "kpop k-pop korea korean instagram", kpopdebut: "kpop k-pop korea korean band",
    mvviews: "youtube music video", ytsubs: "youtube youtuber", tours: "concert tour music", pokemon: "pokemon nintendo game" };
  App.prototype.findWords = function (dk, group) {
    return [dk.name, dk.property || "", tx(group.name), WORDS[group.name] || "", DECK_WORDS[dk.id] || "", (dk.cards || []).map((c) => c.label).join(" ")].join(" ").toLowerCase();
  };

  App.prototype.categoryGrid = function (w, level) {
    const groups = this.groups();
    const cards = [], sections = [];
    const regions = groups.map((g) => {
      const row = h("div", { class: "ru-shelf" }, g.decks.map((dk) => { const b = this.catButton(dk, level, g, w); cards.push(b); return b; }));
      const sec = h("section", { class: "ru-region", "data-group": g.name, "aria-label": tx(g.name) }, h("div", { class: "ru-region-head" }, h("h3", { class: "ru-region-name", text: tx(g.name) })), row);
      sections.push(sec);
      return sec;
    });
    const empty = h("p", { class: "ru-empty", role: "status" });
    const el = h("div", { class: "ru-regions" }, regions, empty);
    const filter = (q) => {
      q = (q || "").trim().toLowerCase();
      let shown = 0;
      el.classList.toggle("searching", !!q);
      cards.forEach((b) => { const ok = !q || b.dataset.find.indexOf(q) >= 0; b.hidden = !ok; if (ok) shown++; });
      sections.forEach((sec) => { sec.hidden = !sec.querySelector(".ru-cat:not([hidden])"); });
      empty.textContent = shown ? "" : tx("No category matches “{q}”", { q: q });
    };
    return { el: el, filter: filter };
  };

  // A category's card: its own colours and a big drawing in a window, its name below; once won, a medal.
  // No examples, no number (his ruling, 7 Nov 2026).
  App.prototype.catButton = function (dk, level, group, w, quick) {
    w = w || this.way();
    const best = this.bestIn(w, level, dk.id), medal = w === "classic" ? MEDALS.find(([n]) => best >= n) : null;
    return h("button", { class: "ru-cat", type: "button", "data-deck": dk.id, "data-group": group.name, "data-find": this.findWords(dk, group),
      "aria-label": dk.name + (dk.top && dk.bottom ? ": " + rangeOf(dk) : "") + (best ? ", " + (w === "rush" ? tx("best {n} right in Rush", { n: best }) : tx("best {n} in a row", { n: best })) + (medal ? ", " + medalName(medal[1]) : "") : ""),
      "data-quick": quick ? "true" : null, onclick: (e) => this.playSheet(dk, e.currentTarget) },
      win(dk.id, 64),
      h("span", { class: "ru-cat-name", "data-long": dk.name.length > (I.lang === "en" ? 17 : 13) ? "true" : null, text: dk.name }),
      medal ? h("span", { class: "ru-medal", "data-m": medal[1], text: String(best) }) : null);
  };

  /* Today's puzzle (his pick, 11 Nov 2026): a peek at the puzzle itself, its first three tiles waiting on the path with
   * their numbers hidden, then its name, what it orders, and Play. Once played: the numbers, your score, Share. */
  App.prototype.todayCard = function () {
    const day = E.utcDay(), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
    const result = this.st.get("daily:" + day, null), shown = result && this.decks.find((d) => d.id === result.deck);
    const moves = this.st.get("dailyMoves:" + day + ":" + deck.id, []), going = !result && Array.isArray(moves) && moves.length > 0;
    const peek = h("div", { class: "ru-tpeek", "aria-hidden": "true" }, this.dailyPeek(day, deck).map((c, i) => h("span", { class: "tl", "data-i": String(i) },
      h("i", { text: result ? E.format(c.value, deck.format) : "?" }), h("b", { text: c.label }))));
    // His note, 11 Nov 2026: "3 of 8 below Population. No need to write it. I don't see a button to play the todays puzzle
    // game. Just the share button is there." Done, the card says what the puzzle is and offers it again, Share beside.
    const sub = going ? tx("{a} of {b} placed", { a: moves.length, b: this.o.dailyLength }) : deck.top && deck.bottom ? rangeOf(deck) : deck.name;
    const btn = result
      ? h("div", { class: "ru-todaybtns" },
          h("button", { class: "ru-btn ru-todayshare", type: "button", "data-act": "daily-share", "aria-label": tx("Share"), title: tx("Share"), onclick: (e) => this.share(this.dailyShare(no, shown || deck, result), e.currentTarget) }, icon(PATH.share, 20, "currentColor", 2.4)),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-play": "daily-again", text: tx("Play"), "aria-label": tx("Play today's puzzle again"), onclick: () => this.start(deck, true, { again: true }) }))
      : h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-play": "daily", text: going ? tx("Continue") : tx("Play"), "aria-label": going ? tx("Continue today's puzzle: {deck}", { deck: deck.name }) : tx("Play today's puzzle: {deck}", { deck: deck.name }), onclick: (e) => this.zoom(e.currentTarget.closest(".ru-today"), () => this.start(deck, true)) });
    return h("section", { class: "ru-today" + (result ? " done" : ""), "aria-label": tx("Today's puzzle") }, peek,
      h("div", { class: "low" }, h("div", { class: "tx" }, h("h3", { text: (shown || deck).name }), h("span", { class: "sub", text: sub })), h("div", { class: "act" }, btn)));
  };
  // The first three tiles of a day's puzzle, dealt exactly as the game deals them.
  App.prototype.dailyPeek = function (day, deck) {
    try {
      const g = E.createGame(deck, { rand: E.rng(E.hash("rankup:" + day + ":" + deck.id)), length: this.o.dailyLength, level: "normal" });
      const out = [g.line[0].card];
      if (g.hand) { out.push(g.hand); E.place(g, g.line.filter((e) => e.card.value < g.hand.value).length); if (g.hand) out.push(g.hand); }
      return out;
    } catch (e) { return []; }
  };

  // The day's number on a little calendar page.
  function calendar(day) {
    return h("span", { class: "ru-cal", "aria-hidden": "true" }, h("i"), h("b", { text: String(+day.slice(8, 10)) }));
  }

  /* How each category talks: the question Higher asks, and how one tile compares with another
   * ("19 times taller than the Temple of Heaven", or "5 times the calories of a banana"). */
  const SAY = {
    olympics: { q: "Which won more medals?", than: "More medals than", the: "medals" }, transfers: { q: "Which cost more?", than: "Cost more than", the: "fee" },
    cricketruns: { q: "Who scored more runs?", than: "More runs than", the: "runs" }, nbapoints: { q: "Who scored more points?", than: "More points than", the: "points" },
    tennisprize: { q: "Who earned more?", than: "Earned more than", the: "prize money" }, f1points: { q: "Who scored more points?", than: "More points than", the: "points" },
    boxoffice: { q: "Which made more?", than: "Earned more than", the: "box office" }, networth: { q: "Who is richer?", than: "Richer than", more: "richer" }, price: { q: "Which costs more?", than: "Pricier than", more: "pricier" },
    area: { q: "Which is larger?", than: "Larger than", more: "larger" }, depth: { q: "Which is deeper?", than: "Deeper than", more: "deeper" }, distance: { q: "Which is farther?", than: "Farther than", more: "farther" },
    elevation: { q: "Which is higher up?", than: "Higher than", more: "higher" }, height: { q: "Which is taller?", than: "Taller than", more: "taller" }, weight: { q: "Which is heavier?", than: "Heavier than", more: "heavier" },
    animalweight: { q: "Which is heavier?", than: "Heavier than", more: "heavier" }, horsepower: { q: "Which is more powerful?", than: "More powerful than", more: "more powerful" }, lifespan: { q: "Which lives longer?", than: "Lives longer than", more: "longer-lived" },
    melting: { q: "Which melts at a higher heat?", than: "Melts hotter than" }, pregnancy: { q: "Which carries its young longer?", than: "Carries longer than", more: "longer" }, rivers: { q: "Which is longer?", than: "Longer than", more: "longer" },
    space: { q: "Which is bigger?", than: "Bigger than", more: "bigger" }, speed: { q: "Which is faster?", than: "Faster than", more: "faster" }, temperature: { q: "Which is hotter?", than: "Hotter than" },
    books: { q: "Which is newer?", than: "Newer than" }, birthdays: { q: "Who is younger?", than: "Younger than" }, films: { q: "Which is newer?", than: "Newer than" }, songs: { q: "Which is newer?", than: "Newer than" }, inventions: { q: "Which is newer?", than: "Newer than" },
    landmarks: { q: "Which is newer?", than: "Newer than" }, videogames: { q: "Which is newer?", than: "Newer than" }, founded: { q: "Which is newer?", than: "Newer than" },
    albumsales: { q: "Which sold more?", than: "Sold more than", the: "sales" }, gamesales: { q: "Which sold more?", than: "Sold more than", the: "sales" }, followers: { q: "Who has more followers?", than: "More followers than", the: "followers" },
    streams: { q: "Which has more streams?", than: "More streams than", the: "streams" }, population: { q: "Which has more people?", than: "More people than", the: "people" }, stadiums: { q: "Which is bigger?", than: "Bigger than", more: "bigger" },
    caffeine: { q: "Which has more caffeine?", than: "More caffeine than", the: "caffeine" }, calories: { q: "Which has more calories?", than: "More calories than", the: "calories" }, duration: { q: "Which lasts longer?", than: "Lasts longer than", more: "longer" },
    preptime: { q: "Which takes longer?", than: "Takes longer than", more: "longer" }, sugar: { q: "Which has more sugar?", than: "More sugar than", the: "sugar" }, water: { q: "Which uses more water?", than: "Uses more water than", the: "water" },
    // Round 9, Stage 2: the fan packs and the new worldwide categories.
    worldcupgoals: { q: "Which scored more goals?", than: "More goals than", the: "goals" }, clubfollowers: { q: "Which has more followers?", than: "More followers than", the: "followers" },
    clubsfounded: { q: "Which is newer?", than: "Newer than" }, cricketgrounds: { q: "Which is bigger?", than: "Bigger than", more: "bigger" },
    iplruns: { q: "Who scored more runs?", than: "More runs than", the: "runs" }, iplauction: { q: "Who cost more?", than: "Cost more than", the: "price" },
    bollywoodstars: { q: "Who has more followers?", than: "More followers than", the: "followers" }, bollywoodviews: { q: "Which has more views?", than: "More views than", the: "views" },
    bollywoodyears: { q: "Which is newer?", than: "Newer than" }, indiabox: { q: "Which made more?", than: "Earned more than", the: "box office" },
    kpopviews: { q: "Which has more views?", than: "More views than", the: "views" }, kpopfollowers: { q: "Who has more followers?", than: "More followers than", the: "followers" },
    kpopdebut: { q: "Who debuted later?", than: "Debuted later than" }, mvviews: { q: "Which has more views?", than: "More views than", the: "views" },
    tours: { q: "Which tour made more?", than: "Earned more than", the: "gross" }, ytsubs: { q: "Which has more subscribers?", than: "More subscribers than", the: "subscribers" },
    pokemon: { q: "Which is stronger?", than: "Stronger than", more: "stronger" }
  };
  // By subject, people-first (his pick, 10 Nov 2026: subject tabs under Play, the full list below grouped the same way).
  const GROUP_ORDER = ["Sport", "Film and TV", "Music", "Games", "Celebrities", "World", "History", "Nature and science", "Food and drink", "Everyday things"]; // i18n-keys
  const MEDALS = [[15, "gold"], [10, "silver"], [5, "bronze"]];
  const medalName = (m) => (m === "gold" ? tx("gold medal") : m === "silver" ? tx("silver medal") : tx("bronze medal"));
  // "Tallest to shortest": a language's own words for the whole range when its file has them.
  function rangeOf(d) { return d.range || d.top + " to " + d.bottom.toLowerCase(); }

  function marks(list) {
    return h("div", { class: "ru-marks", role: "img", "aria-label": tx("{a} right, {b} wrong", { a: list.filter(Boolean).length, b: list.filter((x) => !x).length }) },
      list.map((ok) => h("span", { class: "ru-mark", "data-ok": String(ok) }, icon(ok ? TICK : CROSS, 14, "currentColor", 3.4))));
  }

  // ---- your numbers ---------------------------------------------------------

  // Counted as tiles are placed, so a game left midway still counts.
  App.prototype.count = function (res) {
    const s = this.st.get("stats", {}), g = this.g;
    s.tiles = (s.tiles || 0) + 1;
    if (res.correct) s.right = (s.right || 0) + 1;
    // A game counts once, at its first tile; a World Tour is one game, not eight.
    if (g.placements.length === 1 && !(this.mode === "tour" && this.tour.at > 0)) s.games = (s.games || 0) + 1;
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
  /* You (round 3): the streak first; three numbers; your bests at a level; then the medal case, the daily puzzles and
   * the notebook. His note, 11 Nov 2026: "make sure that the medals section is short" and "There is a 'world tour' score
   * section. it should be removed as there are only 2 sections - rush and classic". So the bests are Classic and Rush,
   * and the case shows six categories at most, the best you've done first; See all opens every category on a page of
   * its own (a tap on one plays it in Classic). */
  const CASE_SHORT = 6;
  App.prototype.medalOf = function (lv, id) { const b = this.deckBest(lv, id), m = MEDALS.find(([n]) => b >= n); return { best: b, m: m ? m[1] : null }; };
  App.prototype.caseItem = function (lv, d) {
    const x = this.medalOf(lv, d.id);
    return h("button", { class: "ru-case-item", type: "button", "data-m": x.m || "none", "data-deck": d.id,
      "aria-label": d.name + ", " + (x.best ? tx("best {n} in a row", { n: x.best }) : tx("not played yet")) + (x.m ? ", " + medalName(x.m) : ""),
      onclick: () => { this.st.set("way", "classic"); this.playCategory(d); } },
      win(d.id, 44),
      h("span", { class: "nm", text: d.name }),
      x.m ? h("span", { class: "md", "aria-hidden": "true" }, icon(MEDAL_ICON, 15, "currentColor", 2.4), x.best ? h("i", { text: String(x.best) }) : null) : (x.best ? h("span", { class: "md plain", "aria-hidden": "true" }, h("i", { text: String(x.best) })) : null));
  };
  App.prototype.levelSwitch = function (lv, redraw) {
    return h("div", { class: "ru-minilevels", role: "radiogroup", "aria-label": tx("Difficulty for bests and medals") }, Object.keys(E.LEVELS).map((l) => h("button", {
      type: "button", role: "radio", "aria-checked": String(l === lv), "data-level": l, text: LEVEL_NAMES[l], onclick: () => { this.youLevel = l; redraw(); } })));
  };
  // Every category with its medal at a level: what's left to win, in plain sight.
  App.prototype.medals = function () {
    const lv = E.LEVELS[this.youLevel] ? this.youLevel : this.level(), items = [];
    this.groups().forEach((g) => g.decks.forEach((d) => items.push(this.caseItem(lv, d))));
    this.page("medals", "you", [
      pageHead(tx("Medals at {level}", { level: LEVEL_NAMES[lv] }), () => this.you()),
      h("div", { class: "ru-yhead" }, this.levelSwitch(lv, () => this.medals())),
      h("section", { class: "ru-card ru-medalcase" }, h("div", { class: "ru-case" }, items),
        h("p", { class: "ru-small", text: tx("Bronze at {a} in a row, silver at {b}, gold at {c}", { a: MEDALS[2][0], b: MEDALS[1][0], c: MEDALS[0][0] }) }))]);
  };
  App.prototype.you = function () {
    const s = this.statsNow(), lv = E.LEVELS[this.youLevel] ? this.youLevel : this.level();
    const won = { gold: 0, silver: 0, bronze: 0 }, rank = { gold: 3, silver: 2, bronze: 1 };
    const played = this.decks.map((d) => ({ d: d, x: this.medalOf(lv, d.id) })).filter((o) => o.x.best > 0);
    played.forEach((o) => { if (o.x.m) won[o.x.m]++; });
    played.sort((a, b) => (rank[b.x.m] || 0) - (rank[a.x.m] || 0) || b.x.best - a.x.best);
    const bestOf = (prefix) => Math.max(0, ...this.st.keys(prefix + lv + ":").map((k) => +this.st.get(k, 0) || 0));
    const stat = (n, words) => h("div", { class: "ru-ystat" }, h("b", { text: String(n) }), h("span", { text: words }));
    const best = (name, v, sub) => h("div", { class: "row" }, h("span", { class: "nm" }, h("b", { text: name }), sub ? h("small", { text: sub }) : null), h("b", { class: "v", text: v ? String(v) : "–" }));
    const items = played.slice(0, CASE_SHORT).map((o) => this.caseItem(lv, o.d));
    const pct = s.tiles ? I.pct(Math.round((100 * s.right) / s.tiles)) : "–";
    this.page("you", "you", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: tx("You@@tab") }), roundButton("settings", tx("Settings"), PATH.gear, () => this.settings("you"))),
      this.streakCard ? this.streakCard() : null,
      h("div", { class: "ru-ystats" }, stat(s.games, tnw(s.games, "game played", "games played")), stat(s.tiles, tnw(s.tiles, "tile placed", "tiles placed")), stat(pct, tx("placed right"))),
      h("div", { class: "ru-yhead" }, h("h2", { text: tx("Bests and medals") }), this.levelSwitch(lv, () => this.you())),
      h("section", { class: "ru-card ru-bests", "aria-label": tx("Your bests at {level}", { level: LEVEL_NAMES[lv] }) },
        best(tx("Classic"), this.bestFor(lv), tx("in a row")), best(tx("Rush"), bestOf("rush2:best:"), tx("in 60 seconds"))),
      h("section", { class: "ru-card ru-medalcase", "aria-label": tx("Medals at {level}", { level: LEVEL_NAMES[lv] }) },
        h("div", { class: "hd" },
          h("p", null, rich("{count} categories with a medal", { count: h("b", { text: tx("{a} of {b}", { a: won.gold + won.silver + won.bronze, b: this.decks.length }) }) })),
          h("div", { class: "keys", "aria-hidden": "true" }, ["gold", "silver", "bronze"].map((k) => h("span", { class: "k", "data-m": k }, h("i"), String(won[k]))))),
        items.length ? h("div", { class: "ru-case" }, items) : null,
        h("p", { class: "ru-small", text: tx("Bronze at {a} in a row, silver at {b}, gold at {c}", { a: MEDALS[2][0], b: MEDALS[1][0], c: MEDALS[0][0] }) }),
        h("button", { class: "ru-btn ru-btn-friend ru-seeall", type: "button", "data-act": "medals", text: tx("See all categories"), onclick: () => this.medals() })),
      // His note, 11 Nov 2026: "0 daily puzzles played, 0 perfect" read as a sentence that meant nothing; "3 tiles learned, 3 to
      // practise" went. Past puzzles is a plain row: its name, how many you've played, an arrow.
      h("button", { class: "ru-card ru-navrow", type: "button", "data-act": "archive", onclick: () => this.archive("you") },
        icon(PATH.history, 22, "currentColor", 2.3), h("b", { text: tx("Past puzzles") }), h("span", { class: "n", text: tx("{n} played", { n: s.dailies }) }), icon(PATH.next, 18, "currentColor", 2.6)),
      // Signing in is optional: it comes after the player's own progress, not before it.
      this.accountCard ? this.accountCard() : null,
      s.since ? h("p", { class: "ru-small ru-since", text: tx("Counted since {date}", { date: I.date(new Date(s.since + "T12:00:00Z"), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) }) }) : null
    ]);
  };

  // ---- settings -----------------------------------------------------------------

  // Where an install button comes from: the browser offers it once, early.
  let installEvent = null;
  if (root.addEventListener) root.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; });
  if (root.addEventListener) root.addEventListener("appinstalled", () => { installEvent = null; try { localStorage.setItem("rankup:rankup:installNudge", JSON.stringify("done")); } catch (e) { /* no storage */ } });

  App.prototype.setTheme = function (dark) {
    this.el.dataset.theme = dark ? "dark" : "light";
    this.st.set("theme", dark ? "dark" : "light");
    this.skin(this.el.dataset.mode || this.way());
    if (this.track && this.g) this.colourAll(); // a game underneath: its tiles take the new colours
  };
  App.prototype.setVibrate = function (on) { vibrateOn = on; this.st.set("vibrate", on); if (on) buzz(14); };
  // Their own email app opens with a message started. Nothing is sent from here.
  App.prototype.sendFeedback = function () {
    const a = h("a", { href: "mailto:" + this.o.reportEmail + "?subject=" + encodeURIComponent(this.o.title + " feedback") + "&body=" + encodeURIComponent("\n\n" + this.o.title + " " + VERSION), style: "display:none" });
    this.el.append(a); a.click(); a.remove();
  };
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
    const dark = this.el.dataset.theme === "dark", less = !!this.reduce, facts = this.st.get("facts", true) !== false;
    this.page("settings", null, [
      pageHead(tx("Settings"), back),
      this.o.install ? this.installCard(from) : null,
      label(tx("Game")),
      h("div", { class: "ru-card ru-setcard" }, this.soundControl(() => redraw("sound"))),
      h("div", { class: "ru-card ru-rows" },
        canVibrate() ? sw("vibrate", tx("Vibration"), null, vibrateOn, () => { this.setVibrate(!vibrateOn); redraw("vibrate"); }) : null,
        sw("facts", tx("Show the fact after each tile"), null, facts, () => { this.st.set("facts", !facts); redraw("facts"); }),
        sw("theme", tx("Dark theme"), null, dark, () => { this.setTheme(!dark); redraw("theme"); }),
        sw("motion", tx("Less motion"), tx("Tiles jump into place instead of gliding"), less, () => { this.setMotion(!less); redraw("motion"); })),
      this.langSheet ? h("div", { class: "ru-card ru-rows" }, this.langRow()) : null,
      label(tx("Help")),
      h("div", { class: "ru-card ru-rows" },
        row("rules", tx("How to play"), null, () => this.showHints(true)),
        row("about", tx("About and sources"), tx("Where the numbers come from"), () => this.about()),
        this.o.reportEmail ? row("feedback", tx("Send feedback"), null, () => this.sendFeedback()) : null,
        h("a", { class: "ru-row", href: (this.o.home || root.SKALA_HOME || "https://playskala.vercel.app/").replace(/\/?$/, "/") + "privacy.html", target: "_blank", rel: "noopener", "data-act": "privacy" }, h("span", { class: "tx" }, h("b", { text: tx("Privacy policy") })), icon(PATH.next, 18, "currentColor", 2.4))),
      this.accountRows ? this.accountRows(from) : null,
      label(tx("Your progress")),
      h("div", { class: "ru-card ru-rows" },
        row("reset", tx("Reset progress"), tx("Deletes your scores, medals, stats and notebook on this device"), () => this.confirmReset())),
      h("p", { class: "ru-small ru-version", text: this.o.title + " " + VERSION })
    ]);
  };

  /* How this browser can put the game on a home screen: "prompt" (Chrome, Edge, Android: one tap), "ios" (Safari's Share,
   * then Add to Home Screen), "menu" (the browser's own menu), "inapp" (LinkedIn's, Facebook's or Instagram's own browser,
   * which can't: open it in a real browser first), "no" (installed already, the iPhone app, or a browser that can't). */
  App.prototype.installHow = function () {
    const ua = navigator.userAgent || "";
    const standalone = (root.matchMedia && root.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (!this.o.install || standalone || (root.TriviwNative && root.TriviwNative.on) || !root.isSecureContext || !("serviceWorker" in navigator)) return "no";
    if (/LinkedInApp|FBAN|FBAV|Instagram|Line\/|MicroMessenger|Snapchat/i.test(ua)) return "inapp";
    if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
    if (installEvent) return "prompt";
    if (/Firefox/.test(ua) && !/Android/.test(ua)) return "no";
    return "menu";
  };
  /* His note, 10 Nov 2026: "once anyone opens the website for the first time, ask them if they want to download. Keep the
   * dialogue box consistent with the branding ... if they say they don't want to download, just tell them that they can do it
   * later via settings". Asked once, on the first calm home screen: never before a first game (a shared link goes straight
   * into it), never in a browser that can't install. */
  App.prototype.askDownloadNow = function () {
    if (this.st.get("dlAsked", null) || this.st.get("installNudge", "") === "done") return false;
    const how = this.installHow();
    if (how === "no" || how === "inapp") return false;
    const seen = this.st.get("seen", null), d = new Date();
    const today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    return (this.st.get("stats", {}).games || 0) >= 1 || (!!seen && seen !== today); // a first game played, or a later day's visit
  };
  App.prototype.downloadAsk = function () {
    const how = this.installHow();
    this.st.set("dlAsked", "shown");
    let close;
    const settle = () => { if (this.st.get("dlAsked", null) === "shown") { this.st.set("dlAsked", "later"); this.toast(tx("You can download it any time in Settings")); } };
    const later = () => close();
    const steps = (words) => h("div", { class: "ru-dlsteps" },
      h("span", { class: "ic", "aria-hidden": "true" }, icon(PATH.share, 22, "currentColor", 2.4)), h("p", { text: words }),
      h("button", { class: "ru-btn", type: "button", "data-act": "dl-ok", text: tx("Got it"), onclick: () => { this.st.set("dlAsked", "steps"); close(); } }));
    const body = h("div", { class: "ru-dlbody" });
    const go = async () => {
      if (how === "prompt" && installEvent) {
        const ev = installEvent; installEvent = null;
        try { ev.prompt(); const r = await ev.userChoice; if (r && r.outcome === "accepted") { this.st.set("dlAsked", "done"); this.st.set("installNudge", "done"); close(); return; } } catch (e) { /* closed */ }
        close();
      } else refill(body, steps(how === "ios" ? tx("In Safari, tap Share, then Add to Home Screen") : tx("In your browser's menu, choose Install")));
    };
    refill(body,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "dl-yes", text: tx("Download"), onclick: go }),
      h("button", { class: "ru-link ru-sheetalt", type: "button", "data-act": "dl-no", text: tx("Not now"), onclick: later }));
    const panel = h("section", { class: "ru-sheet ru-dlask", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-dl-title" },
      h("div", { class: "grab", "aria-hidden": "true" }),
      h("span", { class: "ru-dlicon", "aria-hidden": "true" }, bars()),
      h("h2", { id: "ru-dl-title", text: tx("Get the {title} app", { title: this.o.title }) }),
      h("p", { class: "ru-fp-sub", text: tx("Play in one tap, even offline") }),
      body);
    close = this.overlay(panel, settle, false);
  };
  // A short line at the bottom of the screen that goes by itself.
  App.prototype.toast = function (text, ms) {
    const old = this.el.querySelector(".ru-toast"); if (old) old.remove();
    const t = h("div", { class: "ru-toast", role: "status", text: text }), stay = ms || 3200;
    this.el.append(t);
    setTimeout(() => t.classList.add("out"), stay);
    setTimeout(() => t.remove(), stay + 400);
  };

  // Settings: downloading the app, first on the page (his note: "Put the option to download in settings").
  App.prototype.installCard = function (from) {
    const how = this.installHow();
    if (how === "no") return null;
    const info = (words, sub) => h("div", { class: "ru-row ru-dlrow" }, h("span", { class: "ru-dlmark", "aria-hidden": "true" }, bars()), h("span", { class: "tx" }, h("b", { text: words }), h("small", { text: sub })));
    let body;
    if (how === "prompt") {
      body = h("button", { class: "ru-row ru-dlrow", type: "button", "data-act": "install",
        onclick: async () => { const ev = installEvent; installEvent = null; try { ev.prompt(); const r = await ev.userChoice; if (r && r.outcome === "accepted") this.st.set("installNudge", "done"); } catch (e) { /* closed */ } this.settings(from); } },
        h("span", { class: "ru-dlmark", "aria-hidden": "true" }, bars()),
        h("span", { class: "tx" }, h("b", { text: tx("Download the app") }), h("small", { text: tx("Play in one tap, even offline") })),
        h("span", { class: "ru-btn ru-btn-primary ru-dlgo", text: tx("Download") }));
    } else if (how === "ios") body = info(tx("Download the app"), tx("In Safari, tap Share, then Add to Home Screen"));
    else if (how === "inapp") body = info(tx("Download the app"), tx("Open this page in your browser to download the app"));
    else body = info(tx("Download the app"), tx("In your browser's menu, choose Install"));
    return [label(tx("App")), h("div", { class: "ru-card ru-rows ru-dlcard" }, body)];
  };

  App.prototype.about = function () {
    const tiles = this.decks.reduce((n, d) => n + d.cards.length, 0);
    const ok = h("button", { class: "ru-btn", type: "button", text: tx("Close"), "data-act": "close" });
    const card = h("section", { class: "ru-stopcard ru-about", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-about-title" },
      h("h3", { id: "ru-about-title", text: tx("About {title}", { title: this.o.title }) }),
      h("p", { text: tx("{cats}, {n} tiles", { cats: plural(this.decks.length, "category", "categories"), n: I.num(tiles) }) }),
      h("p", { text: tx("Every number comes from a public source, mostly Wikipedia") }),
      this.o.reportEmail ? h("p", { text: tx("Spotted a mistake? Open the tile and report it") }) : null,
      (this.privacyText ? this.privacyText() : [tx("Your scores stay on this device")]).map((t) => h("p", { text: t })),
      ok);
    const close = this.overlay(card, null, false);
    ok.addEventListener("click", () => close());
  };

  // What a reset keeps: the player's settings.
  const KEEP = ["theme", "sound", "volume", "vibrate", "facts", "lang", "motion", "level"];
  App.prototype.confirmReset = function () {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "reset-yes", text: tx("Delete my progress") });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "reset-no", text: tx("Cancel") });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-reset-title", "aria-describedby": "ru-reset-text" },
      h("h3", { id: "ru-reset-title", text: tx("Delete all your progress?") }),
      h("p", { id: "ru-reset-text", text: tx("Your scores, medals and stats will be deleted, and you can't undo it") }),
      h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", () => {
      this.st.keys("").forEach((k) => { if (KEEP.indexOf(k) < 0) this.st.del(k); });
      close();
      this.home();
      this.say(tx("Your progress was deleted"));
    });
    no.focus({ preventScroll: true });
  };

  // ---- past daily puzzles: every day's puzzle comes from its date ------------------

  App.prototype.archive = function (from) {
    const today = E.utcDay(), first = Date.parse(this.o.epoch + "T00:00:00Z");
    const rows = [];
    for (let t = Date.parse(today + "T00:00:00Z") - 86400000; t >= first; t -= 86400000) {
      const day = new Date(t).toISOString().slice(0, 10), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
      const r = this.st.get("daily:" + day, null), moves = this.st.get("dailyMoves:" + day + ":" + deck.id, []);
      const going = !r && Array.isArray(moves) && moves.length > 0;
      const when = day === today ? tx("Today") : I.date(new Date(day + "T12:00:00Z"), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
      const name = ((r && this.decks.find((d) => d.id === r.deck)) || deck).name;
      const inner = [h("span", { class: "no", text: tx("No. {n}", { n: no }) }), h("span", { class: "tx" }, h("b", { text: name }), h("small", { text: when }))];
      rows.push(r
        ? h("div", { class: "ru-arow done", "data-day": day }, inner, h("span", { class: "res" }, h("b", { text: tx("{a} of {b}", { a: r.score, b: r.length }) }), marks(r.marks)))
        : h("button", { class: "ru-arow", type: "button", "data-day": day, onclick: () => this.start(deck, true, { day: day }) }, inner, h("span", { class: "go", text: going ? tx("Continue") : tx("Play") })));
    }
    this.page("archive", null, [
      pageHead(tx("Past puzzles"), from === "you" ? () => this.you() : () => this.home()),
      h("div", { class: "ru-card ru-rows" }, rows)
    ]);
  };

  // ---- carry on: a game left midway picks up where it was ----------------------------

  /* One unfinished game is kept: a normal game or your own World Tour. It is the
   * tiles dealt, in order, and where each was put, so playing it back gives the
   * same game. It is saved from the first tile, and goes when the game ends. */
  App.prototype.saveCarry = function () {
    const g = this.g, tour = this.mode === "tour" ? this.tour : null;
    if (!g || g.over || this.room || !(this.mode === "classic" || (tour && !tour.given))) return;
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
    const words = tour ? tx("World Tour, stop {a} of {b}", { a: c.at + 1, b: c.stops.length }) : c.deckObj.name;
    const sofar = tour ? tx("{tiles} right", { tiles: plural(c.right + c.score, "tile", "tiles") }) : tx("{tiles} placed", { tiles: plural(c.moves.length, "tile", "tiles") });
    return h("section", { class: "ru-carry", "aria-label": tx("Your unfinished game") },
      h("div", { class: "tx" }, h("span", { class: "k", text: tx("Your game") }), h("b", { text: words }),
        h("small", { text: sofar + " · " + tx("{hearts} left", { hearts: plural(c.lives, "heart", "hearts") }) })),
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "carry", text: tx("Continue"), onclick: () => this.resume() }));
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
    this.daily = daily ? { day: day, no: E.dayNumber(day, this.o.epoch), past: day !== today, again: !!o.again } : null;
    this.lvl = daily ? "normal" : this.mode === "practice" ? "hard" : o.level || this.level();
    if (this.mode === "classic") {
      this.st.set("last", { deck: deck.id, level: this.lvl });
      this.st.set("recent", [deck.id].concat(this.st.get("recent", []).filter((id) => id !== deck.id)).slice(0, 8));
    }
    // Exit goes back to the page the game was opened from.
    if (this.el.dataset.paged !== undefined) this.from = this.el.dataset.state;
    const fresh = (this.mode === "classic" || this.mode === "tour") && !o.room;
    const resumed = !!(o.replay || o.resumed);
    if (fresh && !resumed) this.bumpPlays(deck.id);
    if (this.note && !resumed && !o.quiet) this.note("play", this.daily && this.daily.again ? "replay" : this.mode, deck.id);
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
    if (this.daily || !this.g || this.mode === "challenge" || this.mode === "practice" || this.mode === "room") return;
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
    this.coachOff();
    if (this.coachDue("classic")) this.coachSeen("classic");
    if (!res.correct && this.coachDue("heart") && g.lives > 0) {
      this.coachSeen("heart");
      setTimeout(() => this.coachLine(tx("{wrong} costs a heart", { wrong: tx("A wrong tile") }), false, 2600), 900);
    }
    this.noteMove(res);
    this.count(res);
    if (this.mode === "daily" && !this.daily.again) {
      const key = "dailyMoves:" + this.daily.day + ":" + this.deck.id, moves = this.st.get(key, []);
      this.st.set(key, (Array.isArray(moves) ? moves : []).concat([j]));
    } else if (this.mode === "classic") {
      const deck = this.deck.id, lvl = this.lvl;
      if (g.bestStreak > this.deckBest(lvl, deck)) this.st.set("best:" + lvl + ":" + deck, g.bestStreak);
      if (g.bestStreak > this.bestFor(lvl)) this.st.set("best:" + lvl, g.bestStreak);
    } else if (this.mode === "tour" && !this.tour.given && !this.room) {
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
    notes[id] = { d: this.deck.id, m: (old ? old.m : 0) + 1, at: this.st.get("plays:" + this.deck.id, 0), ok: false };
    this.st.set("notes", notes);
  };
  App.prototype.notesWaiting = function () {
    const notes = this.st.get("notes", {});
    return Object.keys(notes).filter((k) => !notes[k].ok && this.decks.some((d) => d.id === notes[k].d));
  };

  /* Things you learned: the tiles you missed, by category, each with its number
   * and its fact; and the ones you have since got right. */
  /* History (his pick A, 11 Nov 2026: "I like A - two tabs best. But add to it the strip of this week stats. Change the
   * name of Learned Tab to History", and "Your week"). This week's numbers on top with a picture to share; then Games,
   * every game by day, newest first (a tap shows its tiles), and To practise, the tiles you missed. */
  const HIST_MAX = 120;
  App.prototype.histAdd = function (x) {
    try { this.st.set("history", [Object.assign({ t: Date.now() }, x)].concat(this.history()).slice(0, HIST_MAX)); } catch (e) { /* nothing to keep it in */ }
  };
  App.prototype.history = function () {
    let list = this.st.get("history", null);
    if (!Array.isArray(list)) {
      // The first time: today's puzzles already played come in from their results.
      list = this.st.keys("daily:").map((k) => {
        const r = this.st.get(k, null), day = k.slice(6);
        return r && r.length && /^\d{4}-\d{2}-\d{2}$/.test(day) ? { t: new Date(day + "T12:00:00").getTime(), m: "daily", d: r.deck, l: "normal", s: r.score, n: r.length, r: r.score, of: r.length, mk: r.marks, day: day } : null;
      }).filter(Boolean).sort((a, b) => b.t - a.t);
      this.st.set("history", list);
    }
    return list;
  };
  // A tile anywhere in the game, by its id ("height-3"), with its category.
  App.prototype.cardById = function (id) {
    if (!this.cardMap) { this.cardMap = new Map(); this.decks.forEach((d) => d.cards.forEach((c) => this.cardMap.set(c.id, { c: c, d: d }))); }
    return this.cardMap.get(id) || null;
  };
  // This week, Monday to now, on this device.
  App.prototype.weekNow = function () {
    const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).getTime();
    const games = this.history().filter((x) => x.t >= mon), by = {};
    const tiles = games.reduce((a, x) => a + (x.n || 0), 0), right = games.reduce((a, x) => a + (x.r || 0), 0);
    games.forEach((x) => { if (x.d && x.d !== "all") by[x.d] = (by[x.d] || 0) + 1; });
    const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0];
    return { games: games.length, pct: tiles ? Math.round((100 * right) / tiles) : null, top: top ? this.decks.find((d) => d.id === top) || null : null };
  };
  const pad2h = (n) => (n < 10 ? "0" : "") + n;
  const dayOfT = (t) => { const d = new Date(t); return d.getFullYear() + "-" + pad2h(d.getMonth() + 1) + "-" + pad2h(d.getDate()); };
  const timeOf = (t) => { try { return new Date(t).toLocaleTimeString(I.lang === "en" ? "en-GB" : I.lang, { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
  App.prototype.histName = function (x) {
    const dk = this.decks.find((d) => d.id === x.d);
    if (x.m === "tour") return tx("World Tour");
    return dk ? dk.name : x.d === "all" ? tx("Mix") : x.d || "";
  };
  App.prototype.histSub = function (x) {
    const parts = [];
    if (x.m === "daily") parts.push(x.day ? tx("No. {n}", { n: E.dayNumber(x.day, this.o.epoch) }) : tx("Today's puzzle"));
    else if (x.m === "practice") parts.push(tx("Practice@@mode"));
    else if (x.m === "blind") { parts.push(tx("Blind rank")); if (LEVEL_NAMES[x.l]) parts.push(LEVEL_NAMES[x.l]); }
    else { parts.push(x.m === "rush" ? tx("Rush") : tx("Classic")); if (LEVEL_NAMES[x.l]) parts.push(LEVEL_NAMES[x.l]); }
    if (x.f) parts.push(tx("With friends@@history"));
    parts.push(timeOf(x.t));
    return parts.join(" · ");
  };
  App.prototype.histMarks = function (x) {
    return x.mk ? x.mk : x.tl ? x.tl.filter((p) => p[1] !== 2).map((p) => !!p[1]) : x.pr ? x.pr.map((p) => !!p[2]) : [];
  };
  App.prototype.histResult = function (x) {
    return x.m === "daily" || x.m === "practice" || x.m === "blind" ? tx("{a} of {b}", { a: x.s, b: x.of || x.n }) : tx("{n} right", { n: x.s });
  };
  App.prototype.histRow = function (x, i) {
    const dk = this.decks.find((d) => d.id === x.d);
    return h("button", { class: "ru-hgame", type: "button", "data-hist": String(i), "data-mode": x.m, onclick: () => this.histGame(x) },
      win(dk ? dk.id : x.m === "tour" ? "tour" : "mix", 38),
      h("span", { class: "tx" }, h("b", { text: this.histName(x) }), h("small", { text: this.histSub(x) })),
      h("span", { class: "res" }, h("b", { text: this.histResult(x) }),
        x.b ? h("span", { class: "ru-hbadge", text: tx("New best") }) : x.md ? h("span", { class: "ru-hbadge md", "data-m": x.md, text: medalName(x.md) }) : null));
  };
  // A long name ("Fußball-Ablösesumme" on a 320 phone) gets a little smaller rather than broken; again as the page settles.
  App.prototype.fitHistory = function () {
    const run = () => this.el.querySelectorAll(".ru-hgame .tx b, .ru-htile .tx small, .ru-hpair .one b, .ru-hweek .st.top b").forEach((n) => fitName(n, 11.5));
    run(); requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };
  App.prototype.notebook = function (tab) {
    const which = tab === "practise" ? "practise" : "games";
    const notes = this.st.get("notes", {}), waiting = Object.keys(notes).filter((k) => !notes[k].ok);
    const w = this.weekNow(), list = this.history();
    const stat = (v, words, cls) => h("div", { class: "st" + (cls ? " " + cls : "") }, h("b", { text: String(v) }), h("span", { text: words }));
    const week = h("section", { class: "ru-card ru-hweek", "aria-label": tx("This week") },
      h("div", { class: "hd" }, h("h2", { text: tx("This week") }),
        w.games ? h("button", { class: "ru-btn ru-weekshare", type: "button", "data-act": "week-share", onclick: (e) => this.shareWeek(w, e.currentTarget) }, icon(PATH.share || PATH.next, 16, "currentColor", 2.4), h("span", { text: tx("Share") })) : null),
      h("div", { class: "sts" }, stat(w.games, tnw(w.games, "game played", "games played")), stat(w.pct === null ? "–" : I.pct(w.pct), tx("placed right")), stat(w.top ? w.top.name : "–", tx("most played"), "top")));
    let body;
    if (which === "games") {
      if (!list.length) body = h("section", { class: "ru-card ru-nfirst" }, h("span", { class: "art", "aria-hidden": "true" }, art("books", 76)), h("h2", { text: tx("Nothing here yet") }),
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "notes-play", text: tx("Play a game"), onclick: () => (this.playNow ? this.playNow() : this.home()) }));
      else {
        const today = dayOfT(Date.now()), yest = dayOfT(Date.now() - 86400000), groups = [];
        list.forEach((x, i) => { const k = dayOfT(x.t); let g = groups[groups.length - 1]; if (!g || g.k !== k) groups.push(g = { k: k, rows: [] }); g.rows.push(this.histRow(x, i)); });
        body = groups.map((g) => h("section", { class: "ru-hday", "aria-label": g.k },
          h("h3", { text: g.k === today ? tx("Today") : g.k === yest ? tx("Yesterday") : I.date(new Date(g.k + "T12:00:00Z"), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) }), g.rows));
      }
    } else {
      const row = (deck, card, note) => h("button", { class: "ru-nrow", type: "button", "data-note": card.id, onclick: () => this.showDetail({ card: card }, deck) },
        h("span", { class: "t" }, I.colon(card.label), h("b", { text: E.format(card.value, deck.format) })),
        card.fact || card.detail ? h("span", { class: "p", text: card.fact || card.detail }) : null,
        note.m > 1 ? h("span", { class: "w", text: tx("Missed {n} times", { n: note.m }) }) : null);
      const byDeck = this.decks.map((d) => ({ d: d, cards: waiting.map((k) => d.cards.find((c) => c.id === k)).filter(Boolean) })).filter((x) => x.cards.length);
      body = byDeck.length ? byDeck.map(({ d, cards }) => h("section", { class: "ru-ngroup", "aria-label": d.name },
          h("div", { class: "ru-nhead" }, h("h3", { text: d.name }),
            h("button", { class: "ru-btn ru-btn-primary ru-practise", type: "button", "data-practise": d.id, text: tx("Practise {n}", { n: cards.length }), onclick: () => this.practise(d, cards) })),
          cards.map((c) => row(d, c, notes[c.id]))))
        : h("p", { class: "ru-nempty", text: tx("Nothing to practise") });
    }
    this.page("notes", "learned", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: tx("History@@tab") })),
      week,
      h("div", { class: "ru-ntabs", role: "tablist" },
        h("button", { type: "button", role: "tab", "aria-selected": String(which === "games"), "data-ntab": "games", text: tx("Games@@history"), onclick: () => this.notebook("games") }),
        h("button", { type: "button", role: "tab", "aria-selected": String(which === "practise"), "data-ntab": "practise", text: tx("To practise ({n})", { n: waiting.length }), onclick: () => this.notebook("practise") })),
      body
    ]);
    this.fitHistory();
  };
  // One game from History: how it went, and its tiles in their true order (a Rush, its pairs).
  App.prototype.histGame = function (x) {
    const dk = this.decks.find((d) => d.id === x.d), fmt = (o) => E.format(o.c.value, o.d.format);
    const mark = (ok) => h("span", { class: "mk" + (ok ? " ok" : " no"), role: "img", "aria-label": ok ? tx("Right") : tx("Wrong") }, icon(ok ? TICK : CROSS, 16, "currentColor", 3));
    let tiles = null;
    if (x.tl) {
      const items = x.tl.map((p) => Object.assign({ f: p[1] }, this.cardById(p[0]))).filter((o) => o.c).sort((a, b) => b.c.value - a.c.value);
      tiles = h("section", { class: "ru-hpath" },
        dk && dk.top ? h("span", { class: "ru-hsign", text: dk.top }) : null,
        items.map((o) => h("div", { class: "ru-htile" + (o.f === 2 ? " given" : ""), "data-id": o.c.id }, h("span", { class: "tx" }, h("b", { text: fmt(o) }), h("small", { text: o.c.label })), o.f === 2 ? null : mark(o.f === 1))),
        dk && dk.bottom ? h("span", { class: "ru-hsign", text: dk.bottom }) : null);
    } else if (x.pr) {
      tiles = h("section", { class: "ru-hpairs" }, x.pr.map((p) => {
        const a = this.cardById(p[0]), b = this.cardById(p[1]);
        if (!a || !b) return null;
        const hi = a.c.value >= b.c.value ? a : b;
        return h("div", { class: "ru-hpair" },
          h("span", { class: "tx" }, [a, b].map((o) => h("span", { class: "one" + (o === hi ? " hi" : "") }, h("b", { text: o.c.label }), h("small", { text: fmt(o) })))),
          mark(!!p[2]));
      }));
    }
    const again = x.m === "classic" && (dk || x.d === "all") ? () => { this.st.set("way", "classic"); if (LEVEL_NAMES[x.l]) this.st.set("level", x.l); if (dk) this.playCategory(dk); else this.playMix(); }
      : x.m === "rush" ? () => { if (LEVEL_NAMES[x.l]) this.st.set("level", x.l); this.tot({ deck: dk || null, level: x.l }); } : null;
    this.page("histgame", "learned", [
      pageHead(this.histName(x), () => this.notebook("games")),
      h("section", { class: "ru-card ru-hsum" },
        h("div", { class: "a" }, h("b", { text: this.histResult(x) }), h("small", { text: this.histSub(x) })),
        x.b ? h("span", { class: "ru-hbadge", text: tx("New best") }) : x.md ? h("span", { class: "ru-hbadge md", "data-m": x.md, text: medalName(x.md) }) : null),
      x.mk || (!x.tl && !x.pr) ? h("div", { class: "ru-hmarks" }, marks(this.histMarks(x))) : null,
      tiles,
      again ? h("button", { class: "ru-btn ru-btn-primary ru-hagain", type: "button", "data-act": "hist-again", text: tx("Play again"), onclick: again }) : null
    ]);
    this.fitHistory();
  };

  // A short game of just these tiles, starting from one you don't have to place.
  App.prototype.practise = function (deck, cards) {
    const ids = cards.map((c) => c.id), others = deck.cards.filter((c) => ids.indexOf(c.id) < 0);
    const first = others[Math.floor(Math.random() * others.length)];
    this.start(deck, false, { mode: "practice", order: [first.id].concat(ids), length: ids.length });
  };

  // ---- World Tour: a new category every few tiles, and your hearts carry on ---------

  App.prototype.tourBest = function (level) { return this.st.get("tour:best:" + level, 0); };

  // Eight categories, spread across the regions, no two alike.
  App.prototype.pickStops = function (rand) {
    const groups = {}, r = rand || Math.random;
    this.decks.slice().sort((a, b) => (rand ? (a.id < b.id ? -1 : 1) : 0)).map((d) => [r(), d]).sort((a, b) => a[0] - b[0]).forEach(([, d]) => { (groups[d.group || "More"] = groups[d.group || "More"] || []).push(d); });
    const names = Object.keys(groups).sort().map((n) => [r(), n]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), out = [];
    for (let i = 0; out.length < Math.min(TOUR_STOPS, this.decks.length); i++) {
      const list = groups[names[i % names.length]];
      if (list.length) out.push(list.pop());
    }
    return out;
  };

  App.prototype.startTour = function (given) {
    const level = given ? given.level : this.level();
    const friends = given && given.room ? given : null;
    if (!friends && this.dropRoom) this.dropRoom();
    const stops = friends ? this.pickStops(E.rng(given.seed)) : given ? given.stops.map((x) => x.deck) : this.pickStops();
    this.tour = { level: level, stops: stops, at: 0, right: 0, lives: E.LIVES, misses: [], marks: [], played: [], given: friends ? null : given || null, startedBest: this.tourBest(level), seed: friends ? given.seed : null };
    this.nextStop(false);
  };

  App.prototype.nextStop = function (clean, saved) {
    const t = this.tour, deck = t.stops[t.at], given = t.given && t.given.stops[t.at];
    if (clean && t.lives < E.LIVES) t.lives++;
    this.start(deck, false, { mode: "tour", level: t.level, length: TOUR_TILES, lives: t.lives, order: saved || (given ? given.order : undefined), resumed: !!saved, rand: t.seed ? E.rng(t.seed + t.at + 1) : undefined, avoid: t.seed ? [] : undefined, quiet: !!t.seed, room: !!t.seed });
    this.saveCarry();
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: t.at ? tx("Next stop") : tx("Start"), "data-act": "go" });
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-stop-title" },
      h("span", { class: "ru-chip", text: tx("World Tour") }),
      h("div", { class: "ru-trip", "aria-hidden": "true" }, t.stops.map((_, i) => h("i", { "data-s": i < t.at ? "done" : i === t.at ? "now" : "next" }))),
      h("h3", { id: "ru-stop-title", text: t.at ? tx("Next stop: {deck}", { deck: deck.name }) : tx("First stop: {deck}", { deck: deck.name }) }),
      // The board's own sign says which end is top; the card says only what the board can't.
      t.at > 0 && clean && this.tourHealed ? h("p", { text: tx("Clean stop, one heart back") }) : null,
      go);
    const close = this.overlay(card, null, true);
    go.addEventListener("click", () => { close(); if (this.hand && !this.pointer) this.hand.focus({ preventScroll: true }); });
    go.focus({ preventScroll: true });
    this.say(t.at ? tx("Next stop: {deck}", { deck: deck.name }) : tx("First stop: {deck}", { deck: deck.name }));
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
    if (!c) { this.say(tx("That link is from an older version of the game")); return; }
    const tourLink = c.stops.length > 1;
    const yes = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: tx("Play"), "data-act": "accept" });
    const no = h("button", { class: "ru-btn", type: "button", text: tx("Not now"), "data-act": "decline" });
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-chal-title" },
      h("span", { class: "ru-chip", text: tx("A friend challenged you") }),
      h("h3", { id: "ru-chal-title", text: tx("Can you beat {n}?", { n: c.score }) }),
      h("p", { text: (tourLink ? tx("World Tour") : c.stops[0].deck.name) + " · " + LEVEL_NAMES[c.level] }),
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
    this.pageNow = { state: "game", tab: null }; // the page after a game slides in, as from a page opened
    // A game wears its difficulty's world; today's puzzle and practice wear Medium's.
    // Today's puzzle and practice have tiles of their own, but wear the difficulty you chose, like every other screen
    // (his note, 11 Nov 2026: "the whole UI/UX should change accordingly").
    this.playLvl = this.mode === "daily" || this.mode === "practice" ? this.level() : this.lvl;
    this.skin("classic");
    if (this.armBack) this.armBack();
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    this.hearts = Array.from({ length: this.g.maxLives }, () => h("span", { class: "ru-heart", "data-on": "true" },
      s("svg", { viewBox: "0 0 28 26", "aria-hidden": "true" }, s("path", { class: "gone", d: HEART }), s("path", { class: "full", d: HEART }))));
    this.heartBox = h("div", { class: "ru-hearts", role: "img" }, this.hearts);
    this.streakEl = h("div", { class: "ru-streak" });
    this.statStreak = h("b");
    this.statBest = h("b");
    const info = h("div", { class: "ru-info" },
      h("div", { class: "ru-bar" },
        h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": tx("Exit"), title: tx("Exit"), onclick: () => { if (this.roomQuit) this.roomQuit(); this.goBack(); } }, icon(CROSS, 22, "currentColor", 3)),
        h("div", { class: "ru-titlebox" },
          h("span", { class: "ru-gameart", "aria-hidden": "true" }, win(d.id, 62)),
          h("h2", { class: "ru-title", text: d.name }),
          this.mode === "daily" || this.mode === "practice" ? null : h("span", { class: "ru-title-level", role: "img", "aria-label": tx("Difficulty: {level}", { level: LEVEL_NAMES[this.lvl] }), title: LEVEL_NAMES[this.lvl] }, levelBars(this.lvl), h("span", { text: LEVEL_NAMES[this.lvl] }))),
        this.helpButtons(() => this.showHints()),
        this.heartBox, this.streakEl),
      h("div", { class: "ru-sidestats" },
        h("div", { class: "ru-stat" }, h("span", { text: this.mode === "daily" || this.mode === "practice" ? tx("Placed") : this.mode === "tour" || this.mode === "room" ? tx("Right") : tx("In a row") }), this.statStreak),
        this.mode === "classic" ? h("div", { class: "ru-stat" }, h("span", { text: tx("Best") }), this.statBest) : null));
    if (this.gameExtras) this.gameExtras(info);
    this.track = h("div", { class: "ru-track" });
    /* The two ends of the scale sit on the panel, not in the scrolling path (round 3): a tile
     * passing under one used to leave "st water" peeking out. The path fades under them. */
    this.board = h("div", { class: "ru-board", role: "group", "aria-label": tx("{name}, {top} at the top", { name: d.name, top: d.top || tx("Highest") }), "data-top": "true", "data-end": "true", onscroll: () => this.boardEdges() }, this.track);
    this.wrap = h("div", { class: "ru-boardwrap" }, this.board,
      h("span", { class: "ru-sign up", text: d.top || tx("Highest") }),
      h("span", { class: "ru-sign down", text: d.bottom || tx("Lowest") }));
    // On a computer Rush's clock goes across the top of the path, where the eyes are.
    if (this.el.clientWidth >= 900) { const rb = info.querySelector(".ru-rushbar"); if (rb) this.wrap.prepend(rb); }
    this.tray = h("div", { class: "ru-tray" });
    this.game = h("div", { class: "ru-game" }, info, this.wrap, this.tray);
    this.screen.replaceChildren(this.game);
    this.titleEl = info.querySelector(".ru-title");
    // The path's fixed pieces: hills and clouds, the road and its finish.
    this.scenery = s("svg", { class: "ru-scenery", "aria-hidden": "true" });
    if (this.roomStrip) { const strip = this.roomStrip(); if (strip) { const rb = info.querySelector(".ru-rushbar"); if (rb) rb.after(strip); else info.append(strip); } }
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
    this.heartBox.setAttribute("aria-label", tx("{lives} left", { lives: plural(g.lives, "life", "lives") }));
    // A long name takes two smaller lines rather than losing its end.
    this.titleEl.classList.remove("two");
    this.titleEl.style.fontSize = "";
    if (this.titleEl.scrollWidth > this.titleEl.clientWidth) {
      if (I.lang !== "en") fitText(this.titleEl, 12.5);
      if (this.titleEl.scrollWidth > this.titleEl.clientWidth) { this.titleEl.style.fontSize = ""; this.titleEl.classList.add("two"); }
    }
    if (this.mode === "daily" || this.mode === "practice") {
      const total = this.mode === "daily" ? this.o.dailyLength : g.length;
      this.streakEl.replaceChildren(h("b", { text: tx("{a} of {b}", { a: g.placements.length, b: total }) }));
      this.statStreak.textContent = tx("{a} of {b}", { a: g.placements.length, b: total });
    } else if (this.mode === "room") {
      refill(this.streakEl, rich("{n} right", { n: h("b", { text: String(g.score) }) }));
      this.statStreak.textContent = String(g.score);
    } else if (this.mode === "tour") {
      const right = this.tour.right + g.score;
      refill(this.streakEl, rich("{n} right", { n: h("b", { text: String(right) }) }));
      this.statStreak.textContent = String(right);
    } else {
      refill(this.streakEl, rich("{n} in a row", { n: h("b", { text: String(g.streak) }) }));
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

  // Which ends of the path are scrolled out of view: the path fades there, under the signs.
  App.prototype.boardEdges = function () {
    const b = this.board;
    if (!b) return;
    // The ends of the road have room above and below their last tiles: fade only when a tile is really out of view.
    const top = String(b.scrollTop < 70), end = String(b.scrollTop + b.clientHeight > b.scrollHeight - 70);
    if (b.dataset.top !== top) b.dataset.top = top;
    if (b.dataset.end !== end) b.dataset.end = end;
  };
  App.prototype.layoutBoard = function (animate) {
    if (!this.track || !this.g) return;
    const board = this.board;
    this.W = Math.max(280, board.clientWidth || 390);
    this.Hb = Math.max(320, board.clientHeight || 600);
    const W = this.W, band = W >= 360 ? 20 : 13;
    // A computer's wider board gets wider tiles (and bigger words, in the CSS).
    this.tileW = clamp(Math.floor((W - 24 - band * 2) / 2), 126, W >= 600 ? 216 : 172);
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
    this.boardEdges();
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
      if (entry.card.label.length > 15) fitName(it.el.querySelector(".l"), MIN_LABEL_PX);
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
    if (!line.length) return tx("Place it");
    if (j === 0) return tx("Place below {x}", { x: line[0].card.label });
    if (j === line.length) return tx("Place above {x}", { x: line[line.length - 1].card.label });
    return tx("Place between {a} and {b}", { a: line[j - 1].card.label, b: line[j].card.label });
  };

  App.prototype.makeTile = function (entry) {
    const el = h("button", { class: "ru-tile", type: "button", "data-id": entry.card.id, "data-c": entry.correct ? "ramp" : "coral" },
      h("span", { class: "v", text: E.format(entry.card.value, this.deck.format) }),
      h("span", { class: "l", text: entry.card.label }));
    el.setAttribute("aria-label", entry.card.label + ", " + E.format(entry.card.value, this.deck.format) + (entry.correct ? "" : ", " + tx("placed wrong")) + ". " + tx("Show details"));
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

  // ---- the first game teaches itself ---------------------------------------------

  /* His note, 11 Nov 2026: "instead of question mark in game, make it a short and easy to follow tutorial that does not
   * hinder the gameplay experience and does not make the user lose focus or run away". So nothing to read first and
   * nothing to close: on a first Classic game a finger pulls the tile up while one line says how, until the first move;
   * the first wrong tile says it cost a heart; Rush's rules sit under its question until the first tap (its clock waits
   * for that tap). Each shows once. Playing is the way out; the rules stay in the gear. */
  App.prototype.coachDue = function (k) { return this.st.get("coach:" + k, false) !== true; };
  App.prototype.coachSeen = function (k) { this.st.set("coach:" + k, true); };
  // Someone who played before this arrived already knows Classic; Rush is new for everyone who hasn't played it.
  App.prototype.coachInit = function () {
    if (this.st.get("coach:init", false)) return;
    if ((this.st.get("stats", {}).games || 0) > 0) { this.coachSeen("classic"); this.coachSeen("heart"); }
    if (this.st.keys("rush2:best:").length) this.coachSeen("rush");
    this.st.set("coach:init", true);
  };
  App.prototype.coachOff = function () { const c = this.game && this.game.querySelector(".ru-coach"); if (c) { c.classList.add("out"); setTimeout(() => c.remove(), 260); } };
  // A line where the eyes already are: just above the tile in your hand.
  App.prototype.coachLine = function (words, finger, ms) {
    if (!this.game || !this.tray) return null;
    this.game.querySelectorAll(".ru-coach").forEach((n) => n.remove());
    const g = this.game.getBoundingClientRect(), t = this.tray.getBoundingClientRect(), hd = this.hand ? this.hand.getBoundingClientRect() : t;
    // On a phone the tile waits at the bottom: the line sits above it. On a computer it waits at the top, beside the
    // path: the line goes under it.
    const below = t.top - g.top < 160;
    const at = below ? "left:" + Math.round(hd.left - g.left + hd.width / 2) + "px;top:" + Math.round(hd.bottom - g.top + 14) + "px;max-width:" + Math.round(Math.max(220, hd.width)) + "px"
      : "left:" + Math.round(t.left - g.left + t.width / 2) + "px;top:" + Math.round(t.top - g.top) + "px";
    const box = h("div", { class: "ru-coach", "aria-hidden": "true" }, h("p", { class: "say" + (below ? " below" : ""), style: at }, words),
      finger ? h("span", { class: "finger", style: "left:" + Math.round(t.left - g.left + t.width / 2) + "px;top:" + Math.round(t.top - g.top + t.height / 2) + "px" }) : null);
    this.game.append(box);
    if (ms) setTimeout(() => { if (box.isConnected) { box.classList.add("out"); setTimeout(() => box.remove(), 260); } }, ms);
    return box;
  };
  App.prototype.coachClassic = function () {
    this.coachInit();
    if (!this.coachDue("classic") || !this.g || !this.g.hand) return;
    const wide = this.el.clientWidth >= 900, strong = (x) => h("b", { text: x });
    const words = wide ? rich("{drag} to where it belongs, or click a +", { drag: strong(tx("Drag the tile")) }) : rich("{pull} and let go where it belongs, or tap a +", { pull: strong(tx("Pull the tile up")) });
    // After the board has its size, so the line knows where the tile is.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!this.g || !this.g.hand || this.moves.length || this.el.dataset.state !== "ready") return;
      const box = this.coachLine(words, !wide && !this.reduce);
      // A touch anywhere on the game takes it away (the move itself marks it learned).
      if (box) this.game.addEventListener("pointerdown", () => this.coachOff(), { once: true, capture: true });
    }));
  };

  // ---- the tile in your hand -----------------------------------------------------

  App.prototype.renderHand = function (arrive) {
    const card = this.g.hand;
    this.tray.replaceChildren();
    this.hand = null;
    if (!card) return;
    const notes = this.st.get("notes", {}), missed = this.mode !== "practice" && notes[card.id] && !notes[card.id].ok;
    const hand = h("div", { class: "ru-hand" + (arrive ? " arrive" : ""), tabindex: "0", role: "button", "data-id": card.id,
      "aria-label": tx("Next tile: {x}", { x: card.label }) + ", " + (card.detail ? card.detail + ", " : "") + (missed ? tx("you missed this one before") + ", " : "") + tx("drag it onto the path, or use the arrow keys and Enter") },
      missed ? h("span", { class: "ru-tag", text: tx("You missed this one before") }) : null,
      h("div", { class: "ru-hand-text" }, h("div", { class: "ru-hand-name", text: card.label }), card.detail ? h("div", { class: "ru-hand-detail", text: card.detail }) : null),
      h("span", { class: "ru-q", text: "?" }));
    this.tray.append(h("div", { class: "ru-tray-title", text: tx("Next tile") }), h("div", { class: "ru-tray-row" }, hand));
    this.hand = hand;
    const nm = hand.querySelector(".ru-hand-name");
    if (nm) { fitName(nm, MIN_HAND_PX); if (I.lang !== "en" && nm.getBoundingClientRect().height > parseFloat(getComputedStyle(nm).fontSize) * 1.5) nm.parentElement.dataset.two = ""; }
    hand.addEventListener("keydown", (e) => this.handKeys(e));
    this.updateStatus();
    if (!this.moves.length) this.coachClassic(); // a first game's first tile: show how (once)
  };


  /* After a tile lands: how it compares with the tile beside it, worked out from
   * the numbers, and its fact if it has one. It goes when you pick up the next tile. */
  // How Classic asks about a category ("Which is taller?"). English has it in SAY; another language in its file.
  function sayLines(id) {
    const own = I.say(id);
    return { q: own ? own.q : (SAY[id] || {}).q };
  }
  /* The fact sits in a white bubble beside the tile you just placed (his pick, 8 Nov
   * 2026): your eyes are already there. It goes when you pick up the next tile, or
   * after a while. Taps pass through it. */
  App.prototype.showFact = function (entry, i, correct) {
    this.dismissFact();
    if (this.st.get("facts", true) === false) { this.say(correct ? tx("Correct") : tx("Wrong")); return; } // his setting: tiles only
    const card = entry.card;
    // Only what the board doesn't already show (11 Nov 2026, his words: "I have eyes"): the tile's fact, and in Rush
    // the seconds a tile just won or cost. No "too high", no "3 times the streams of".
    const extra = this.bubbleExtra ? this.bubbleExtra(correct) : null;
    // Rush is against the clock: no long reading there.
    const text = card.fact || "";
    if (!text && !extra) return;
    const fact = text ? h("span", { class: "fa", text: text }) : null;
    const el = h("div", { class: "ru-bubble", "data-for": card.id, "data-ok": String(!!correct), role: "status", "aria-label": [extra, text].filter(Boolean).join(". ") },
      extra ? h("span", { class: "chip", text: extra }) : null, fact);
    this.badge = el;
    this.track.append(el);
    this.positionBadge();
    // Too tall for the room beside the tile: the fact goes (it's in the tile's details).
    if (fact && el.offsetHeight > this.bubbleRoom()) {
      if (!extra) { el.remove(); this.badge = null; return; }
      fact.remove(); this.positionBadge();
    }
    clearTimeout(this.factTimer);
    this.factTimer = setTimeout(() => this.dismissFact(), text ? 11000 : 5000);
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
    if (this.g.hand.label.length > 15) fitName(el.querySelector(".l"), MIN_LABEL_PX);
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
      this.say(this.spaceName(j));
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
      if (this.afterPutBack) this.afterPutBack();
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
    const sp = 1;
    // A tap sends the tile flying there first; a drag already has it in place.
    this.phase = "busy";
    this.el.dataset.state = "busy";
    if (hold) { hold.tx = this.bx + this.W / 2; if (hold.rungY === null || hold.rungY === undefined) hold.rungY = this.base.gy[j]; hold.onRung = true; hold.still = true; }
    this.kick();
    if (!this.reduce) await wait((tapped ? 170 : 70) * sp);
    this.sfx("place");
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
    if (res.correct) { this.sfx("right"); buzz(18); }
    else { this.sfx("wrong"); buzz([30, 40, 30]); this.game.dataset.hit = ""; setTimeout(() => { if (this.game) delete this.game.dataset.hit; }, 420); }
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
    if (res.correct && g.streak > 0 && g.streak % 5 === 0) { this.burst(it, g.streak); this.sfx("run"); }
    if (!g.over) this.showFact(entry, res.finalIndex, res.correct);
    this.say((res.correct ? tx("Correct") : tx("Wrong")) + ". " + entry.card.label + ": " + fmt(entry.card.value) + ". " + this.whereText(res.finalIndex));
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
    const badge = h("span", { class: "ru-burst", text: tx("{n} in a row!", { n: n }), style: "left:" + left + "px;bottom:" + (bottom + TILE_H / 2 + 6) + "px" });
    this.track.append(badge);
    this.streakEl.classList.add("hot");
    setTimeout(() => { badge.remove(); this.streakEl && this.streakEl.classList.remove("hot"); }, 1700);
    this.say(tx("{n} in a row!", { n: n }));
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

  // A new best, a perfect day, a won challenge: the whole screen says so.
  App.prototype.celebrate = function () {
    if (this.reduce || !this.el.animate) return;
    const layer = h("div", { class: "ru-confetti", "aria-hidden": "true" }), W = this.el.clientWidth || 390, H = this.el.clientHeight || 800;
    const cols = ["#FF5A5F", "#FFD23F", "#FFFFFF", "#3DDC97", "#FF8FC0", "#39A7FF"];
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * W, drift = (Math.random() - 0.5) * 120, size = 7 + Math.random() * 7;
      const b = h("i", { style: "left:" + x + "px;width:" + size + "px;height:" + size * 0.55 + "px;background:" + cols[i % cols.length] });
      layer.append(b);
      b.animate([{ transform: "translate(0," + (-30 - Math.random() * 120) + "px) rotate(0deg)", opacity: 1 }, { offset: 0.85, opacity: 1 }, { transform: "translate(" + drift + "px," + (H + 40) + "px) rotate(" + (360 + Math.random() * 720) + "deg)", opacity: 0 }], { duration: 1500 + Math.random() * 1300, delay: Math.random() * 280, easing: "cubic-bezier(.25,.6,.4,1)", fill: "both" });
    }
    this.el.append(layer);
    setTimeout(() => layer.remove(), 3200);
  };

  App.prototype.whereText = function (i) {
    const line = this.g.line;
    const below = line[i - 1], above = line[i + 1];
    if (below && above) return tx("It goes between {a} and {b}", { a: below.card.label, b: above.card.label });
    if (below) return tx("It's the highest so far");
    return tx("It's the lowest so far");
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
    if (this.room && this.roomOver) { this.roomOver({ score: tour ? tour.right : g.score, tiles: tour ? tour.marks.length : g.placements.length, marks: tour ? tour.marks.slice() : g.placements.map((p) => p.correct), board: true }); return; }
    const score = tour ? tour.right : g.score;
    const list = tour ? tour.marks : g.placements.map((p) => p.correct);
    const misses = tour ? tour.misses : this.misses;
    const given = tour ? tour.given : this.challenge;
    // Medals are for classic games: a friend's tiles or a practice round earn none.
    const prev = this.bestAtStart;
    const best = mode === "classic" ? Math.max(prev, g.bestStreak) : g.bestStreak;
    const newBest = mode === "classic" && g.bestStreak > prev && g.bestStreak > 0;
    const medalNow = MEDALS.find(([n]) => best >= n), medalBefore = MEDALS.find(([n]) => prev >= n);
    const newMedal = mode === "classic" && medalNow && (!medalBefore || medalNow[0] > medalBefore[0]) ? medalNow[1] : null;
    if (g && deck) {
      const placed = tour ? null : g.placements;
      this.histAdd({ m: mode === "challenge" || mode === "room" ? "classic" : mode, d: tour ? "all" : deck.id, l: tour ? tour.level : this.lvl, s: score,
        n: tour ? tour.marks.length : placed.length, r: tour ? tour.marks.filter(Boolean).length : placed.filter((p) => p.correct).length,
        of: mode === "daily" ? this.o.dailyLength : mode === "practice" ? g.length : undefined, day: mode === "daily" ? this.daily.day : undefined,
        b: newBest || (tour && !tour.given && score > tour.startedBest && score > 0) ? 1 : 0, md: newMedal || undefined, f: this.room || mode === "room" ? 1 : 0,
        mk: tour ? tour.marks.slice() : mode === "daily" ? list.slice() : undefined, tl: tour ? undefined : g.line.map((e) => [e.card.id, e.start ? 2 : e.correct ? 1 : 0]) });
    }
    let result = null;
    const again = mode === "daily" && this.daily.again;
    if (mode === "daily" && !again) {
      result = { score: g.score, length: this.o.dailyLength, marks: list, deck: deck.id, offs: g.placements.map((p) => Math.abs(p.finalIndex - p.dropIndex)) };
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
    const title = mode === "daily" ? tx("{a} of {b}", { a: g.score, b: this.o.dailyLength }) : mode === "practice" ? tx("{a} of {b}", { a: g.score, b: g.length }) : tx("{n} right", { n: score });
    const words = [];
    if (given) words.push(won ? tx("You beat your friend's {n}!", { n: given.score }) : score === given.score ? tx("You tied with your friend on {n}", { n: score }) : tx("Your friend got {n}", { n: given.score }));
    if (tour) words.push(finished ? tx("You finished the tour!") : tx("You reached stop {a} of {b}", { a: tour.at, b: tour.stops.length }));
    if (tourBest && tour.startedBest) words.push(tx("New best, up from {n}", { n: tour.startedBest }));
    if (mode === "practice") words.push(g.score === g.length ? tx("You got them all") : tx("The rest stay in To practise"));
    if (perfect) words.push(tx("Perfect! Every tile in place"));
    else if (g.outcome === "deck" && !tour) words.push(tx("You placed every tile"));
    if (newBest) words.push(prev ? tx("New best, up from {n}", { n: prev }) : tx("New best"));
    else if (mode === "classic" && g.bestStreak) words.push(tx("{n} in a row, your best is {best}", { n: g.bestStreak, best: best }));
    else if (mode === "daily" && !perfect && g.bestStreak > 1) words.push(tx("Best run: {n} in a row", { n: g.bestStreak }));
    if (newMedal) words.push(newMedal === "gold" ? tx("You earned gold") : newMedal === "silver" ? tx("You earned silver") : tx("You earned bronze"));
    const art = newBest || perfect || finished || won || tourBest ? "trophy" : score >= 5 ? "medal" : "flag";
    if (newBest || perfect || finished || won || tourBest) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
    // One tile's fact, the one you missed by most when it has one (11 Nov 2026: the fact is the only useful part).
    const lesson = this.factLesson(misses.slice().sort((a, b) => b.places - a.places).map((m) => m.card).concat(E.closestCall(g) || [], g.line.map((e) => e.card)));
    // What the buttons do depends on what you just played.
    const button = (cls, text, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: text, "data-act": act, onclick: fn });
    // Today's result is built again at the tap: how it compares with everyone else's arrives a moment after the end.
    const shareBtn = (cls, text) => { const data = this.shareFor(score, list); return button(cls, text, "share", (e) => this.share(mode === "daily" ? this.shareFor(score, list) : data, e.currentTarget)); };
    const main = again ? button(" ru-btn-primary", tx("Play again"), "again", () => this.start(deck, true, { day: this.daily.day, again: true }))
      : mode === "daily" ? shareBtn(" ru-btn-primary", tx("Share"))
      : mode === "practice" ? button(" ru-btn-primary", tx("Back to History"), "notebook-back", () => this.notebook("practise"))
      : given ? shareBtn(" ru-btn-primary", tx("Challenge back"))
      : tour ? button(" ru-btn-primary", tx("Play again"), "again", () => this.startTour())
      : button(" ru-btn-primary", tx("Play again"), "again", () => this.start(deck, false));
    const panel = h("section", { class: "ru-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      h("div", { class: "ru-end-head" },
        h("div", { class: "ru-end-art", "data-art": art }, endArt(art)),
        h("div", null,
          h("h2", { id: "ru-end-title", text: title }),
          words.length ? h("p", { class: "ru-end-sub", text: words.join(" · ") }) : null)),
      list.length ? marks(list) : null,
      // When the next one comes, as a quiet line under the squares (round 3: it read as a button).
      mode === "daily" && !this.daily.past ? h("p", { class: "ru-next" }, rich("Next one {when}", { when: h("b", { text: tx("in {time}", { time: hoursLeft(E.msToNextDay()) }) }) })) : null,
      mode === "classic" ? this.medalTrack(deck, best) : null,
      lesson,
      h("div", { class: "ru-actions" }, main,
        h("div", { class: "ru-actions-row" },
          mode === "classic" || (tour && !given) ? shareBtn("", tx("Challenge")) : null,
          mode === "daily" && this.daily.past ? button("", tx("Past puzzles"), "archive", () => this.archive()) : null,
          button("", tx("See path"), "path", () => this.seePath(dim)),
          button("", tx("Home"), "home", () => this.home()))),
      this.endExtras ? this.endExtras(mode) : null);
    // Which category the game ended in and how many tiles were placed; today's puzzle also says which day it was.
    if (this.note) this.note("end", again ? "replay" : mode, mode === "daily" && !this.daily.past && !again ? this.daily.day : null, mode === "daily" ? g.score : score,
      { deck: tour ? (tour.stops[Math.max(0, tour.at - 1)] || deck).id : deck.id, tiles: tour ? tour.marks.length : g.placements.length });
    this.overlay(panel, () => this.home(), true);
    const dim = panel.parentElement;
    if (this.gameDone) this.gameDone(mode);
    this.say(title);
    if (mode === "daily" && !this.daily.past && !again && this.cloud) this.dailyStanding(panel, g.score);
  };

  // The first of these tiles that has a fact, as a small box on the end panel: its name, then the fact. Nothing when none has one.
  App.prototype.factLesson = function (cards) {
    const card = cards.find((c) => c && c.fact);
    return card ? h("div", { class: "ru-got" }, h("span", { class: "nm", text: card.label }), h("p", { text: card.fact })) : null;
  };

  /* After a Classic game: this category's medals as a track, your best on it, and how many more in
   * a row win the next one. It turns "game over" into the next thing to aim for. */
  App.prototype.medalTrack = function (deck, best) {
    const steps = MEDALS.slice().reverse(), top = steps[steps.length - 1][0], next = steps.find(([n]) => best < n);
    const pct = Math.min(100, Math.round((100 * best) / top));
    const nextWords = next ? (next[1] === "gold" ? tx("{n} in a row for gold", { n: next[0] }) : next[1] === "silver" ? tx("{n} in a row for silver", { n: next[0] }) : tx("{n} in a row for bronze", { n: next[0] })) : tx("Gold on {deck}", { deck: deck.name });
    return h("div", { class: "ru-mtrack", role: "img", "aria-label": nextWords },
      h("div", { class: "hd" }, h("b", { text: nextWords }),
        h("span", { text: tx("Best {n}", { n: best }) + " · " + LEVEL_NAMES[this.lvl] })),
      h("div", { class: "bar" }, h("i", { style: "width:" + pct + "%" }),
        steps.map(([n, kind]) => h("span", { class: "stop", "data-m": kind, "data-won": String(best >= n), style: "left:" + Math.round((100 * n) / top) + "%" }, h("em", { text: String(n) })))));
  };

  // The panel steps aside so you can look at what you built, tile details and all.
  App.prototype.seePath = function (dim) {
    dim.hidden = true;
    this.tray.replaceChildren(h("button", { class: "ru-btn ru-back", type: "button", text: tx("Back to results"), "data-act": "back",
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
      add("rect", { class: "sun", x: cx - 6, y: 36, width: 12, height: 23, rx: 1 });
      add("path", { class: "line", d: "M" + (cx - 17) + " 12h-9a9 9 0 0 0 10 16M" + (cx + 17) + " 12h9a9 9 0 0 1-10 16" });
      add("path", { class: "sun", d: "M" + (cx - 17) + " 5h34v18a17 17 0 0 1-34 0z" });
      add("path", { class: "paper", d: star(cx, 21, 9) });
    } else if (kind === "medal") {
      add("path", { class: "violet", d: "M" + (cx - 14) + " 3h12l8 22H" + (cx - 6) + "zM" + (cx + 14) + " 3H" + (cx + 2) + "l-8 22h12z" });
      add("circle", { class: "sun", cx: cx, cy: 46, r: 22 });
      add("circle", { class: "paper", cx: cx, cy: 46, r: 13 });
      add("path", { class: "violet", d: star(cx, 46, 7) });
    } else {
      add("path", { class: "line", d: "M" + (cx - 12) + " 66V6" });
      add("path", { class: "violet", d: "M" + (cx - 12) + " 7h34l-8 10 8 10h-34z" });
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
  // The result as coloured squares, the form people already know how to read: nothing about the answers.
  // Green right; yellow one place off; red further. (The only emoji in the game: they're for pasting.)
  const squares = (marks, offs) => marks.map((ok, i) => (ok ? "\u{1F7E9}" : offs && offs[i] === 1 ? "\u{1F7E8}" : "\u{1F7E5}")).join("");
  const tickRow = (list) => squares(list);
  // A link to today's puzzle opens straight into it (his pick, 8 Nov 2026).
  /* His pick B, 10 Nov 2026: how today went against everyone else who played it. "Top 30% today" and "Better than 72% of
   * today's players"; on a bad day, the comfort that many found it hard too. Only with at least 5 other players. */
  App.prototype.dailyStanding = async function (panel, score) {
    const day = this.daily.day, r = await this.cloud.rpc("daily_standing", { day: day, score: score, dev: this.dev() });
    if (!r.ok || !r.data || !panel.isConnected) return;
    const d = r.data, n = d.players;
    if (!n || n < 5) return;
    const better = Math.round((100 * d.below) / n), above = n - d.atOrBelow, band = [1, 5, 10, 20, 30, 40, 50].find((b) => b >= Math.ceil((100 * (above + 1)) / (n + 1)));
    const company = Math.round((100 * d.atOrBelow) / n);
    let box = null, label = null, line = null;
    if (better >= 40) {
      label = band ? tx("Top {n}% today", { n: band }) : null;
      line = tx("Better than {n}% of today's players", { n: better });
      box = h("div", { class: "ru-stand" }, label ? h("span", { class: "ru-standchip", text: label }) : null,
        h("p", { class: "ru-standline" }, rich("Better than {n}% of today's players", { n: h("b", { text: String(better) }) })));
    } else if (company >= 30) {
      line = tx("A hard one: {n}% of today's players got {score} or fewer", { n: company, score: score });
      box = h("div", { class: "ru-stand hard" }, h("p", { class: "ru-standline" }, rich("A hard one: {n}% of today's players got {score} or fewer", { n: h("b", { text: String(company) }), score: String(score) })));
    }
    if (!box) return;
    this.standing = { day: day, no: this.daily.no, label: label, line: line };
    this.st.set("standing", this.standing); // so Share on the home screen carries it later today too
    const after = panel.querySelector(".ru-marks") || panel.querySelector(".ru-end-head");
    if (after) after.after(box);
  };
  App.prototype.dailyShare = function (no, deck, r) {
    const saved = this.standing || this.st.get("standing", null), stand = saved && saved.no === no ? saved : null;
    const base = this.shareLink(), what = deck.top && deck.bottom ? rangeOf(deck) : deck.name, heading = this.o.title + " " + tx("No. {n}", { n: no });
    return { kind: "daily", link: base ? base + "?p=today" + (I.lang !== "en" ? "&hl=" + I.lang : "") : "", heading: heading, name: what, big: r.score + "/" + r.length, score: tx("{a} of {b}", { a: r.score, b: r.length }), marks: r.marks, offs: r.offs || null,
      ask: tx("Can you beat it?"), standing: stand ? stand.label || stand.line : null,
      text: heading + ": " + what + "\n" + r.score + "/" + r.length + " " + squares(r.marks, r.offs) + (stand ? "\n" + (stand.label || stand.line) : "") };
  };
  // What a finished game shares. Anything but a daily carries its own tiles, so the
  // link gives a friend the same game.
  App.prototype.shareFor = function (score, list) {
    const tour = this.mode === "tour" ? this.tour : null, g = this.g, deck = this.deck;
    if (this.mode === "daily") return this.dailyShare(this.daily.no, deck, { score: g.score, length: this.o.dailyLength, marks: list, offs: g.placements.map((p) => Math.abs(p.finalIndex - p.dropIndex)) });
    const name = tour ? tx("World Tour") : deck.name;
    const stops = tour ? tour.played : [{ deck: deck, order: g.dealt.slice() }];
    const base = this.shareLink();
    let link = "";
    if (base) { const u = new URL(base, location.href); u.searchParams.set("c", this.challengeCode(score, this.lvl, stops)); if (I.lang !== "en") u.searchParams.set("hl", I.lang); link = u.href; }
    return { heading: this.o.title, name: name, big: String(score), score: tx("{n} right", { n: score }), marks: list, link: link, ask: tx("Can you beat me?"), askShort: tx("Can you beat me?"),
      text: this.o.title + ": " + name + "\n" + tx("{n} right", { n: score }) + " " + tickRow(list) };
  };

  // A game with friends, shared: every player's tower of answers side by side, in the colours of the mode played.
  const WORLD_INK = { classic: "#4B2FD0", rush: "#C81E4B", tot: "#0B7A8A" };
  function drawLanes(canvas, data) {
    const W = canvas.width = 1080, H = canvas.height = 1920, x = canvas.getContext("2d");
    const font = (w, px) => w + " " + px + 'px Rubik, system-ui, sans-serif';
    const box = (l, t, w, hh, r, fill) => { r = Math.min(r, w / 2, hh / 2); x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
    const world = WORLD_INK[data.world] || WORLD_INK.classic;
    x.fillStyle = world; x.fillRect(0, 0, W, H);
    const u = 96 / 96, mx = 362, my = 120;
    drawMark(box, mx, my, u, "#FFFFFF", world);
    x.fillStyle = "#FFFFFF"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = font(800, 84); x.fillText(brand.name, mx + 122, my + 80);
    x.textAlign = "center"; x.font = font(800, 108); x.fillText(data.heading, W / 2, 390, W - 120);
    x.globalAlpha = 0.86; x.font = font(700, 50); x.fillText(data.name, W / 2, 470, W - 120); x.globalAlpha = 1;
    const lanes = data.lanes.slice(0, 6), n = lanes.length, gap = n > 4 ? 26 : 44, cw = Math.min(220, (W - 160 - gap * (n - 1)) / n), most = Math.max(1, ...lanes.map((l) => l.tiles.length));
    const room = 760, step = Math.min(78, room / most), tile = Math.max(6, step - Math.min(10, step * 0.16)), left = (W - (n * cw + (n - 1) * gap)) / 2;
    // The towers sit in the middle of the space between the title and the question, however tall they are.
    const base = 1500 - (940 - (most * step + 110)) / 2;
    lanes.forEach((l, i) => {
      const cx = left + i * (cw + gap);
      l.tiles.forEach((t, k) => {
        const top = base - (k + 1) * step + (step - tile);
        box(cx, top, cw, tile, Math.min(18, tile * 0.3), t.ok ? t.col : "rgba(10, 6, 30, 0.42)");
        if (!t.ok && tile >= 22) { x.strokeStyle = "rgba(255, 255, 255, 0.7)"; x.lineWidth = Math.max(3, tile * 0.09); x.lineCap = "round"; const m = cx + cw / 2, c = top + tile / 2, r = tile * 0.2; x.beginPath(); x.moveTo(m - r, c - r); x.lineTo(m + r, c + r); x.moveTo(m + r, c - r); x.lineTo(m - r, c + r); x.stroke(); }
      });
      x.fillStyle = "#FFFFFF"; x.font = font(800, n > 4 ? 64 : 84); x.fillText(String(l.score), cx + cw / 2, base - l.tiles.length * step - 26);
      x.font = font(800, n > 4 ? 36 : 46); x.fillText(l.name, cx + cw / 2, base + 70, cw + gap - 8);
    });
    x.font = font(800, 84); x.fillText(data.askShort || data.ask, W / 2, 1700, W - 120);
    x.fillStyle = "#FFD23F"; x.font = font(800, 60); x.fillText(brand.site(), W / 2, 1800);
  }

  // The share picture, tall enough for a story, drawn in the game's own look.
  function drawShare(canvas, data) {
    if (data.lanes) { drawLanes(canvas, data); return; }
    const W = canvas.width = 1080, H = canvas.height = 1920, x = canvas.getContext("2d");
    const font = (w, px) => w + " " + px + 'px Rubik, system-ui, sans-serif';
    const box = (l, t, w, hh, r, fill) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5B41E0"); g.addColorStop(0.55, "#4B2FD0"); g.addColorStop(1, "#3B22B0");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = 0.07; x.translate(880, 180); x.rotate(-0.25); box(-220, -70, 440, 150, 42, "#FFFFFF"); x.restore();
    x.save(); x.globalAlpha = 0.12; x.translate(150, 1760); x.rotate(-0.25); box(-210, -70, 420, 150, 42, "#FFD23F"); x.restore();
    // The mark and the name.
    const u = 112 / 96, mx = 330, my = 150;
    drawMark(box, mx, my, u, "#FFFFFF", "#4B2FD0");
    x.fillStyle = "#FFFFFF"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = font(800, 96); x.fillText(brand.name, mx + 136, my + 92);
    // The card: lip, then face.
    const cx = 80, cy = 380, cw = 920, ch = 1040;
    box(cx, cy + 18, cw, ch, 72, "#2A1788"); box(cx, cy, cw, ch, 72, "#FFFFFF");
    x.textAlign = "center"; x.fillStyle = "#5C5677"; x.font = font(700, 52); x.fillText(data.heading.replace(new RegExp("^" + brand.name + " ?"), "") || tx("My score"), W / 2, cy + 112);
    x.fillStyle = "#17122B"; x.font = font(800, 76);
    const words = String(data.name).split(" "), lines = []; let line = "";
    words.forEach((w) => { const t = line ? line + " " + w : w; if (x.measureText(t).width > cw - 120) { lines.push(line); line = w; } else line = t; });
    lines.push(line);
    lines.slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, cy + 214 + i * 88));
    x.font = font(800, 300); x.fillText(data.big || data.score, W / 2, cy + 660, cw - 100);
    // The squares.
    const m = (data.marks || []).slice(0, 24), size = m.length > 12 ? 62 : m.length > 8 ? 76 : 88, gap = 16, per = Math.min(m.length, 8), rows = Math.ceil(m.length / 8), top = cy + 760 + (rows > 1 ? 0 : 40);
    m.forEach((ok, i) => {
      const r = Math.floor(i / 8), inRow = r < rows - 1 ? 8 : m.length - 8 * (rows - 1), rowW = inRow * size + (inRow - 1) * gap, left = (W - rowW) / 2;
      const col = ok ? "#3DDC97" : data.offs && data.offs[i] === 1 ? "#FFD23F" : "#FF7A6B";
      box(left + (i % 8) * (size + gap), top + r * (size + gap), size, size, 18, col);
    });
    void per;
    // How today went beside everyone else: a label as the same yellow pill as the end screen; a sentence on up to two lines.
    if (data.standing) {
      const said = String(data.standing); x.textAlign = "center"; x.font = font(800, 50);
      if (x.measureText(said).width <= cw - 200) {
        const pw = x.measureText(said).width + 84; box((W - pw) / 2, cy + 924, pw, 88, 44, "#FFF1C2");
        x.fillStyle = "#7A5500"; x.fillText(said, W / 2, cy + 986);
      } else {
        x.font = font(700, 42); x.fillStyle = "#5C5677";
        const sep = /\s/.test(said) ? " " : "", ws = sep ? said.split(" ") : Array.from(said), out = []; let ln = ""; // Japanese and Chinese break anywhere
        ws.forEach((w) => { const t = ln ? ln + sep + w : w; if (x.measureText(t).width > cw - 120 && ln) { out.push(ln); ln = w; } else ln = t; });
        out.push(ln);
        out.slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, cy + 962 + i * 52, cw - 80));
      }
    }
    x.textAlign = "center"; x.fillStyle = "#FFFFFF"; x.font = font(800, 84); x.fillText(data.askShort || data.ask || tx("Can you beat me?"), W / 2, 1590);
    x.fillStyle = "#FFD23F"; x.font = font(800, 60); x.fillText(brand.site(), W / 2, 1690);
  }

  App.prototype.share = async function (data, btn) {
    const [link, ref] = this.tagLink(data.link !== undefined ? data.link : this.shareLink());
    // Counted once it goes: shared, or copied; a share sheet closed unsent counts nothing (11 Nov 2026).
    const went = () => { if (this.note) this.note("share", null, data.kind || this.mode, null, { ref: ref }); };
    const old = btn.textContent;
    const text = data.text + (link ? "\n" + (data.ask || tx("Can you beat me?")) + " " + link : "");
    const copied = async () => { await navigator.clipboard.writeText(text); went(); btn.textContent = tx("Copied"); setTimeout(() => { btn.textContent = old; }, 2000); };
    if (root.TriviwNative && root.TriviwNative.on) {
      try {
        let dataUrl = null;
        try { if (document.fonts && document.fonts.load) await document.fonts.load("800 62px Rubik"); const cv = document.createElement("canvas"); drawShare(cv, data); dataUrl = cv.toDataURL("image/png"); } catch (e) { /* words alone */ }
        await root.TriviwNative.share(data.text + (data.ask ? "\n" + data.ask : ""), link, dataUrl);
        went();
        return;
      } catch (e) { if (e && /cancel/i.test(e.message || "")) return; }
    }
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) {
        let files = null;
        try {
          if (document.fonts && document.fonts.load) await document.fonts.load('800 62px Rubik');
          const canvas = document.createElement("canvas");
          drawShare(canvas, data);
          const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
          const file = blob && new File([blob], "skala.png", { type: "image/png" });
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) files = [file];
        } catch (err) { /* share the words alone */ }
        await navigator.share(files ? { text: text, files: files } : { text: text });
        went();
      } else await copied();
    } catch (err) {
      // Closing the share sheet is fine; a sheet that can't open still shouldn't leave the button dead.
      if (err && err.name === "AbortError") return;
      try { await copied(); } catch (e) { btn.textContent = tx("Couldn't share"); setTimeout(() => { btn.textContent = old; }, 2000); }
    }
  };

  // ---- choosing a language: a flag at the top, the names only after a tap (his note, 9 Nov 2026) ----

  const FLAGS = {
    gb: '<rect width="28" height="28" fill="#012169"/><path d="M0 0l28 28M28 0L0 28" stroke="#fff" stroke-width="6"/><path d="M0 0l28 28M28 0L0 28" stroke="#C8102E" stroke-width="2"/><path d="M14 0v28M0 14h28" stroke="#fff" stroke-width="9"/><path d="M14 0v28M0 14h28" stroke="#C8102E" stroke-width="5"/>',
    us: '<rect width="28" height="28" fill="#fff"/><path d="M0 2.200h28M0 6.500h28M0 10.800h28M0 15.100h28M0 19.400h28M0 23.700h28M0 28h28" stroke="#B22234" stroke-width="2.200"/><rect width="14" height="15" fill="#3C3B6E"/><g fill="#fff"><circle cx="3.500" cy="3.500" r="1"/><circle cx="7" cy="3.500" r="1"/><circle cx="10.500" cy="3.500" r="1"/><circle cx="3.500" cy="7.500" r="1"/><circle cx="7" cy="7.500" r="1"/><circle cx="10.500" cy="7.500" r="1"/><circle cx="3.500" cy="11.500" r="1"/><circle cx="7" cy="11.500" r="1"/><circle cx="10.500" cy="11.500" r="1"/></g>',
    in: '<rect width="28" height="9.400" fill="#FF9933"/><rect y="9.400" width="28" height="9.300" fill="#fff"/><rect y="18.700" width="28" height="9.300" fill="#138808"/><circle cx="14" cy="14" r="3.700" fill="none" stroke="#000080" stroke-width="1"/><circle cx="14" cy="14" r="1" fill="#000080"/>',
    es: '<rect width="28" height="28" fill="#AA151B"/><rect y="7" width="28" height="14" fill="#F1BF00"/>',
    br: '<rect width="28" height="28" fill="#009C3B"/><path d="M14 4L26 14 14 24 2 14z" fill="#FFDF00"/><circle cx="14" cy="14" r="5.500" fill="#002776"/>',
    fr: '<rect width="28" height="28" fill="#fff"/><rect width="9.400" height="28" fill="#002395"/><rect x="18.600" width="9.400" height="28" fill="#ED2939"/>',
    de: '<rect width="28" height="9.400" fill="#000"/><rect y="9.400" width="28" height="9.300" fill="#DD0000"/><rect y="18.700" width="28" height="9.300" fill="#FFCE00"/>',
    it: '<rect width="28" height="28" fill="#fff"/><rect width="9.400" height="28" fill="#009246"/><rect x="18.600" width="9.400" height="28" fill="#CE2B37"/>',
    nl: '<rect width="28" height="9.400" fill="#AE1C28"/><rect y="9.400" width="28" height="9.300" fill="#fff"/><rect y="18.700" width="28" height="9.300" fill="#21468B"/>',
    ru: '<rect width="28" height="9.400" fill="#fff"/><rect y="9.400" width="28" height="9.300" fill="#0039A6"/><rect y="18.700" width="28" height="9.300" fill="#D52B1E"/>',
    tr: '<rect width="28" height="28" fill="#E30A17"/><circle cx="11.500" cy="14" r="6.500" fill="#fff"/><circle cx="13.200" cy="14" r="5.200" fill="#E30A17"/><path d="M21.500 14l-5.200 1.700 3.200-4.400v5.400l-3.200-4.400z" fill="#fff"/>',
    id: '<rect width="28" height="14" fill="#E70011"/><rect y="14" width="28" height="14" fill="#fff"/>',
    jp: '<rect width="28" height="28" fill="#fff"/><circle cx="14" cy="14" r="7.500" fill="#BC002D"/>',
    kr: '<rect width="28" height="28" fill="#fff"/><path d="M8.800 14a5.200 5.200 0 0 1 10.400 0z" fill="#CD2E3A"/><path d="M19.200 14a5.200 5.200 0 0 1-10.400 0z" fill="#0047A0"/><path d="M8.800 14a2.600 2.600 0 0 0 5.200 0 2.600 2.600 0 0 1 5.200 0" fill="#CD2E3A"/><path d="M5 6.500l-1.800 2.400M7 8l-1.800 2.400M9 9.500L7.200 11.900M23 6.500l1.800 2.400M21 8l1.800 2.400M19 9.500l1.800 2.400M5 21.500l-1.800-2.400M7 20l-1.800-2.400M9 18.500l-1.800-2.400M23 21.500l1.800-2.400M21 20l1.800-2.400M19 18.500l1.800-2.400" stroke="#000" stroke-width="1.100" stroke-linecap="round"/>',
    cn: '<rect width="28" height="28" fill="#DE2910"/><path d="M9 6l1.500 4.600h4.800l-3.900 2.900 1.500 4.600L9 15.200l-3.900 2.900 1.500-4.600-3.900-2.900h4.800z" fill="#FFDE00"/><g fill="#FFDE00"><circle cx="17" cy="5.500" r="1.100"/><circle cx="20" cy="8.500" r="1.100"/><circle cx="20" cy="12.500" r="1.100"/><circle cx="17" cy="15.500" r="1.100"/></g>'
  };
  function flag(code, size) {
    const el = h("span", { class: "ru-flag", "aria-hidden": "true", style: "width:" + size + "px;height:" + size + "px" });
    el.innerHTML = '<svg viewBox="0 0 28 28" width="' + size + '" height="' + size + '" aria-hidden="true">' + (FLAGS[code] || FLAGS.gb) + "</svg>";
    return el;
  }
  App.prototype.langSheet = function () {
    let close;
    const pick = (code) => {
      if (code === I.lang) { close(); return; }
      this.st.set("lang", code);
      location.reload(); // every word on the page and every tile changes: the simplest way is the sure way
    };
    const panel = h("section", { class: "ru-sheet", role: "dialog", "aria-modal": "true", "aria-label": tx("Language") },
      h("div", { class: "grab", "aria-hidden": "true" }),
      h("div", { class: "hd" }, h("h3", { text: tx("Language") }), h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3))),
      h("div", { class: "ru-langs", role: "radiogroup", "aria-label": tx("Language") }, I.LANGS.map((l) => h("button", { class: "ru-langrow", type: "button", role: "radio", lang: l.code, "data-lang": l.code, "aria-checked": String(l.code === I.lang), onclick: () => pick(l.code) },
        flag(I.flagOf(l.code), 26), h("span", { class: "nm", text: l.name }), l.sub ? h("small", { text: l.sub }) : null, l.code === I.lang ? icon(TICK, 20, "currentColor", 3.2) : null))));
    close = this.overlay(panel, null, false);
  };
  App.prototype.langRow = function () {
    const now = I.LANGS.find((l) => l.code === I.lang);
    return h("button", { class: "ru-row ru-langset", type: "button", "data-act": "language-row", onclick: () => this.langSheet() },
      h("span", { class: "tx" }, h("b", { text: tx("Language") })), h("span", { class: "now" }, flag(I.flagOf(I.lang), 22), h("span", { text: now.name })), icon(PATH.next, 18, "currentColor", 2.4));
  };

  // ---- settings inside a game: the gear beside the question mark (his note, 9 Nov 2026) ------------

  const SPEAKER_OFF = "M4 9.5v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5";
  /* The gear, wherever a game has a header. His note, 11 Nov 2026: "instead of question mark in game, make it a short and
   * easy to follow tutorial" (coach, below), so the question mark went; this game's rules are a row in the gear. */
  App.prototype.helpButtons = function (help) {
    this.helpNow = help;
    return [
      h("button", { class: "ru-plain ru-help ru-gear", type: "button", "data-act": "gear", "aria-label": tx("Settings"), title: tx("Settings"), onclick: () => this.gameSettings() }, icon(PATH.gear, 19, "currentColor", 2.1))
    ];
  };
  // One choice out of a few, side by side: sound, difficulty, a game's mode.
  function segment(name, options, value, pick) {
    const box = h("div", { class: "ru-seg", role: "radiogroup", "aria-label": name, onkeydown: (e) => {
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const all = Array.from(box.children), at = all.indexOf(document.activeElement);
      const next = all[(at + step + all.length) % all.length];
      if (next) next.click();
    } }, options.map(([v, words, pic]) => h("button", { type: "button", role: "radio", "aria-checked": String(v === value), "data-v": String(v), onclick: () => pick(v) }, pic ? pic() : null, h("span", { text: words }))));
    return box;
  }
  function setting(title, sub, control) {
    return h("div", { class: "ru-setsec" }, h("div", { class: "ru-setlb" }, h("span", { text: title }), sub ? h("small", { text: sub }) : null), control);
  }
  App.prototype.soundControl = function (redraw) {
    return setting(tx("Sound"), null, segment(tx("Sound"), [[0, tx("Off@@volume"), () => icon(SPEAKER_OFF, 17, "currentColor", 2.4)], [1, tx("Low@@volume")], [2, tx("Medium@@volume")], [3, tx("High@@volume")]], this.volume(), (v) => { this.setVolume(v); if (v) this.sfx("right"); redraw(); }));
  };
  /* What can be changed about the game in front of you. Difficulty only where the game is yours to change: not Rush
   * (his note), not a game with friends, today's puzzle or practice. Changing it needs a new game, so with tiles
   * already placed it asks first. */
  App.prototype.levelCtl = function () {
    if (this.room) return null;
    if (this.el.dataset.state === "tot") return this.xCtl || null;
    const g = this.g, m = this.mode;
    if (!g || g.over) return null;
    const fresh = (l) => { this.st.set("level", l); this.st.del("carry"); };
    if (m === "classic") return { level: this.lvl, placed: () => g.placements.length, again: (l) => { fresh(l); this.start(this.deck, false, { level: l }); } };
    if (m === "tour" && !this.tour.given) return { level: this.tour.level, placed: () => this.tour.marks.length + g.placements.length, again: (l) => { fresh(l); this.startTour(); } };
    return null;
  };
  App.prototype.gameSettings = function () {
    const ctl = this.levelCtl();
    let close, pending = null;
    const panel = h("section", { class: "ru-sheet", role: "dialog", "aria-modal": "true", "aria-label": tx("Settings") });
    const sw = (act, words, on, flip) => h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": act, onclick: flip },
      h("span", { class: "tx" }, h("b", { text: words })), h("span", { class: "knob", "aria-hidden": "true" }));
    const draw = (focus) => {
      const dark = this.el.dataset.theme === "dark", less = !!this.reduce, facts = this.st.get("facts", true) !== false;
      const level = pending || (ctl && ctl.level);
      refill(panel,
        h("div", { class: "grab", "aria-hidden": "true" }),
        h("div", { class: "hd" }, h("h3", { text: tx("Settings") }), h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3))),
        ctl ? setting(tx("Difficulty"), LEVEL_TEXT[level], [
          segment(tx("Difficulty"), Object.keys(E.LEVELS).map((l) => [l, LEVEL_NAMES[l]]), level, (l) => {
            if (l === ctl.level) { pending = null; draw("level"); return; }
            if (!ctl.placed()) { close(); ctl.again(l); return; }
            pending = l; draw("level");
          }),
          pending ? h("div", { class: "ru-setwarn" }, h("span", { text: pending === "easy" ? tx("Easy starts a new game") : pending === "hard" ? tx("Hard starts a new game") : tx("Medium starts a new game") }), h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "start-over", text: tx("Start over"), onclick: () => { const l = pending; close(); ctl.again(l); } })) : null
        ]) : null,
        this.soundControl(() => draw("sound")),
        h("div", { class: "ru-rows" },
          this.helpNow ? h("button", { class: "ru-row", type: "button", "data-act": "rules", onclick: () => { close(); this.helpNow(); } }, h("span", { class: "tx" }, h("b", { text: tx("How to play") })), icon(PATH.next, 18, "currentColor", 2.4)) : null,
          canVibrate() ? sw("vibrate", tx("Vibration"), vibrateOn, () => { this.setVibrate(!vibrateOn); draw("vibrate"); }) : null,
          sw("facts", tx("Show the fact after each tile"), facts, () => { this.st.set("facts", !facts); if (facts) this.dismissFact(); draw("facts"); }),
          sw("motion", tx("Less motion"), less, () => { this.setMotion(!less); draw("motion"); }),
          this.el.dataset.state === "tot" ? sw("film", tx("Film mode"), this.st.get("film", false) === true, () => { this.setFilm(this.st.get("film", false) !== true); draw("film"); }) : null,
          sw("theme", tx("Dark theme"), dark, () => { this.setTheme(!dark); draw("theme"); }),
          this.langSheet ? this.langRow() : null,
          this.o.reportEmail ? h("button", { class: "ru-row", type: "button", "data-act": "feedback", onclick: () => this.sendFeedback() }, h("span", { class: "tx" }, h("b", { text: tx("Send feedback") })), icon(PATH.next, 18, "currentColor", 2.4)) : null));
      if (focus && !this.pointer) { const b = panel.querySelector('[data-act="' + focus + '"]') || panel.querySelector('[role="radio"][aria-checked="true"]'); if (b) b.focus({ preventScroll: true }); }
    };
    draw();
    close = this.overlay(panel, null, false);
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
    const deck = inDeck || this.deck, card = entry.card;
    const f = Object.assign({}, deck.format);
    f.compactFrom = Math.max(f.compactFrom === null ? Infinity : f.compactFrom || 1000, 1e6);
    f.sig = Math.max(f.sig || 3, 4);
    const src = card.source ? sourceName(card.source) : "";
    let close;
    const panel = h("section", { class: "ru-detail", role: "dialog", "aria-modal": "true", "aria-label": card.label },
      h("button", { class: "ru-plain ru-detail-x", type: "button", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3)),
      h("h3", { text: card.label }),
      h("div", { class: "big", text: E.format(card.value, f) }),
      h("div", { class: "prop", text: deck.property || deck.name }),
      card.detail ? h("p", { text: card.detail.replace(/\.$/, "") }) : null,
      card.fact ? h("p", { class: "ru-detail-fact", text: card.fact }) : null,
      h("div", { class: "ru-detail-foot" },
        src ? h("a", { href: card.source, target: "_blank", rel: "noopener noreferrer" }, tx("Source: {site}", { site: src }), icon("M7 17L17 7M9 7h8v8", 16, "currentColor", 2.6)) : null,
        this.o.reportEmail ? h("button", { class: "ru-link", type: "button", "data-act": "report", text: tx("Report a mistake"), onclick: () => this.report(card, deck, panel, () => close()) }) : null));
    close = this.overlay(panel, null, false);
  };

  /* Report a mistake: what is wrong, a note, then the player's own email app
   * opens with the report written. Nothing is sent from here. */
  App.prototype.report = function (card, deck, panel, close) {
    const kinds = [tx("The number"), tx("The name or description"), tx("The fact"), tx("The translation"), tx("The source link"), tx("Something else")];
    let kind = "";
    const send = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send-report", text: tx("Email the report"), disabled: true });
    const picks = kinds.map((k) => h("button", { class: "ru-pick", type: "button", role: "radio", "aria-checked": "false", text: k,
      onclick: (e) => { kind = k; picks.forEach((b) => b.setAttribute("aria-checked", String(b === e.currentTarget))); send.disabled = false; } }));
    const note = h("textarea", { class: "ru-textarea", rows: "3", maxlength: "600", "aria-label": tx("What should it say? (optional)"), placeholder: tx("What should it say? (optional)") });
    const after = h("p", { class: "ru-small", role: "status" });
    const text = () => [
      "Tile: " + card.label + " (" + card.id + ")",
      "Category: " + deck.name + " (" + deck.id + ")",
      "Shown as: " + E.format(card.value, deck.format) + " (" + card.value + ")",
      card.source ? "Source: " + card.source : "",
      "What's wrong: " + kind + (I.lang === "en" ? "" : " (" + I.lang + ")"),
      note.value.trim() ? "Note: " + note.value.trim() : ""
    ].filter(Boolean).join("\n") + "\n\n" + this.o.title + " " + VERSION;
    send.addEventListener("click", () => {
      const href = "mailto:" + this.o.reportEmail + "?subject=" + encodeURIComponent(this.o.title + " mistake: " + card.label) + "&body=" + encodeURIComponent(text());
      const a = h("a", { href: href, style: "display:none" });
      this.el.append(a); a.click(); a.remove();
      after.replaceChildren(tx("Nothing opened? Email it to {email}", { email: this.o.reportEmail }) + " ",
        h("button", { class: "ru-link", type: "button", "data-act": "copy-report", text: tx("Copy the report"),
          onclick: async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text()); b.textContent = tx("Copied"); } catch (err) { b.textContent = tx("Couldn't copy"); } } }));
    });
    panel.replaceChildren(
      h("button", { class: "ru-plain ru-detail-x", type: "button", "aria-label": tx("Close"), onclick: close }, icon(CROSS, 20, "currentColor", 3)),
      h("h3", { text: tx("Report a mistake") }),
      h("p", { class: "prop", text: card.label + ", " + E.format(card.value, deck.format) }),
      h("div", { class: "ru-picks", role: "radiogroup", "aria-label": tx("What's wrong?") }, picks),
      note, send, after);
    picks[0].focus({ preventScroll: true });
  };

  App.prototype.showHints = function (general) {
    if (!this.track && !general) return;
    this.closeOverlay && this.closeOverlay();
    const top = this.track ? this.deck.top || tx("Highest") : tx("Highest"), wide = this.el.clientWidth >= 900;
    const step = (n, words) => h("li", null, h("span", { class: "ru-num", text: String(n) }), h("span", null, words));
    const strong = (x) => h("b", { text: x });
    const got = h("button", { class: "ru-btn", type: "button", text: tx("Got it"), onclick: () => close() });
    const card = h("div", { class: "ru-hints-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-hints-title" },
      h("h2", { id: "ru-hints-title", text: tx("How to play") }),
      h("ol", null,
        step(1, wide ? rich("{drag} to where it belongs, or click a +", { drag: strong(tx("Drag the tile")) }) : rich("{pull} and let go where it belongs, or tap a +", { pull: strong(tx("Pull the tile up")) })),
        step(2, rich("{top} goes at the top", { top: strong(top) })),
        step(3, rich("{wrong} costs a heart", { wrong: strong(tx("A wrong tile")) })),
        step(4, wide ? rich("{tap} on the path to read about it", { tap: strong(tx("Click a tile")) }) : rich("{tap} on the path to read about it", { tap: strong(tx("Tap a tile")) }))),
      wide ? h("p", { class: "ru-keys", text: tx("Keys: arrows to choose a space, Enter to place it") }) : null,
      got);
    const close = this.overlay(card, null, false);
    got.focus({ preventScroll: true });
  };

  // ---- public ------------------------------------------------------------------

  root.RankUp = root.Triviw = {
    version: VERSION,
    // For src/more.js (the extra ways to play, Friends, saved progress): the app and its helpers.
    _: { refill: refill, WAYS: WAYS, wayName: wayName, tx: tx, tn: tn, tnw: tnw, rich: rich, sayLines: sayLines, rangeOf: rangeOf, segment: segment, setting: setting, SAY: SAY, App: App, h: h, s: s, icon: icon, plural: plural, label: label, pageHead: pageHead, roundButton: roundButton, marks: marks, bars: bars, drawMark: drawMark,
      PATH: PATH, TICK: TICK, CROSS: CROSS, LEVEL_NAMES: LEVEL_NAMES, LEVEL_TEXT: LEVEL_TEXT, buzz: buzz, wait: wait, clamp: clamp, hoursLeft: hoursLeft, levelBars: levelBars, endArt: endArt, MEDALS: MEDALS, hoursLeftFn: hoursLeft, win: win },
    fitText: fitText,
    fitName: fitName,
    MIN_LABEL_PX: MIN_LABEL_PX,
    MIN_HAND_PX: MIN_HAND_PX,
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

/* Skala — the streak fire, drawn flat on an ordinary canvas.
 *
 * His brief, 9-10 Nov 2026: a fire owned by a wizard, heavy, deep colours, a bold outline, no face, very active, with the
 * character Flubber had ("no face but a lot of activity and character to it"). Then, on the first go at that: "the outline
 * is made of too much straight lines ... smooth curves ... the shape should always be elegant in each frame ... a lot of
 * frames make the fire look like a doodle ... I need the frames to instantly show that the fire is a part of a larger
 * animation ... completely smooth ... clunky". No confetti or stars: only what adds to the character of a real fire.
 * Frozen means the fire itself is frozen: no box round it, no overlay.
 *
 * Why the first go was clunky (measured): it moved by kicking velocities, so 28% of frames were a visible jerk. Here nothing
 * is ever kicked. Every move is a curve that starts and ends at rest, the moves are added together, and the whole pose is a
 * plain function of time. Why it looked like a doodle: tongues were separate shapes stuck on. Here there is one outline,
 * drawn as one flowing curve; a lick is a wave that travels up that curve and the colours inside follow it a moment later.
 *
 *   const f = Triviw.Flame.create({ size: 200, state: "lit", tier: 2 });
 *   host.append(f.el);
 *   f.set("risk");           // lit, dozing, risk, frozen, broken
 *   await f.extend();        // +1 day: it gathers, surges up and dances (never a jump)     4.2 s
 *   await f.milestone(tier); // a milestone: two surges, a gold wash, a fountain of sparks 6.4-8 s
 *   await f.freeze();        // the cold spreads from its heart and stops it mid-move      5.0 s
 *   await f.thaw();          // the ember beats, a few cracks open, it bursts out          4.2 s
 *   await f.breakDown();     // it falters, tries twice, goes out; smoke; a grey coal      5.4 s
 *   await f.relight();       // a spark on the coal, hiccups, a new flame                  3.8 s
 *   f.tap();                 // it reaches up at your finger
 *   f.destroy();
 *   Triviw.Flame.icon(state, size, tier)          // a still drawing for small places
 *   await Triviw.Flame.paint(ctx, cx, baseY, h, state, tier)  // on a canvas (the share card)
 *   Triviw.Flame.tierOf(days)                     // 0-4: the fire grows with the streak
 *
 * Moments resolve on a timer too, so a page that draws no frames never waits on them. */
(function (root) {
  "use strict";
  const T = root.Triviw;
  if (!T) throw new Error("Skala: load ui.js before flame.js");

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (a, b, t) => clamp((t - a) / (b - a), 0, 1);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const coin = () => (Math.random() < 0.5 ? -1 : 1);
  const TAU = Math.PI * 2;
  const towards = (x, t, rate, dt) => x + (t - x) * (1 - Math.exp(-rate * dt));
  const soft = (x, limit) => limit * Math.tanh(x / limit);
  const sp = (x) => ({ x: x, v: 0, t: x });
  // Moves toward a target with a little give. Only targets ever change, never speeds, so nothing can jerk.
  function spring(s, k, c, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) { s.v = (s.v - h * k * (s.x - s.t)) / (1 + h * c); s.x += s.v * h; }
  }
  // The shapes every move is made of: each starts and ends perfectly still.
  const bump = (t) => { const s = Math.sin(Math.PI * clamp(t, 0, 1)); return s * s * s; };
  const swing = (t) => Math.sin(TAU * clamp(t, 0, 1)) * bump(t);

  // ---- colours: deep and bold; every state is a mix of these ------------------------------
  const COL = {
    hot:  { line: [43, 11, 51], out: [193, 18, 47], mid: [232, 67, 26], inn: [255, 138, 18], cor: [255, 197, 46] },
    gold: { line: [74, 27, 10], out: [214, 104, 10], mid: [250, 156, 20], inn: [255, 203, 52], cor: [255, 234, 146] },
    dim:  { line: [38, 14, 40], out: [120, 40, 46], mid: [164, 76, 36], inn: [206, 130, 52], cor: [230, 184, 98] },
    ice:  { line: [14, 40, 92], out: [58, 124, 206], mid: [112, 180, 238], inn: [176, 222, 250], cor: [232, 247, 255] },
    ash:  { line: [21, 16, 31], out: [62, 54, 76], mid: [62, 54, 76], inn: [70, 62, 84], cor: [78, 70, 92] }
  };
  const KEYS = Object.keys(COL.hot);
  const rgb = (c) => "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
  function palette(p, frozen) {
    const o = {};
    KEYS.forEach((k) => {
      let c = COL.hot[k].slice();
      [["dim", p.dim], ["gold", p.gold], ["ash", p.ash]].forEach(([n, a]) => { if (a > 0) c = c.map((v, i) => lerp(v, COL[n][k][i], clamp(a, 0, 1))); });
      if (p.glow > 0 && k !== "line") c = c.map((v) => lerp(v, 255, clamp(p.glow, 0, 0.3)));
      if (frozen) c = COL.ice[k].slice();
      o[k] = rgb(c);
    });
    return o;
  }

  // ---- what each mood aims for --------------------------------------------------------------
  const MOOD = {
    lit:    { h: 1,    w: 1,    energy: 1,    tempo: 1,    frost: 0, ash: 0, ember: 0,    dim: 0 },
    dozing: { h: 0.74, w: 0.86, energy: 0.4,  tempo: 0.6,  frost: 0, ash: 0, ember: 0,    dim: 0.68 },
    risk:   { h: 0.76, w: 0.92, energy: 1.1,  tempo: 1.5,  frost: 0, ash: 0, ember: 0,    dim: 0.14 },
    frozen: { h: 1,    w: 1,    energy: 0.9,  tempo: 0,    frost: 1, ash: 0, ember: 0.08, dim: 0 },
    broken: { h: 0.3,  w: 0.62, energy: 0.08, tempo: 0.5,  frost: 0, ash: 1, ember: 0.34, dim: 0 }
  };
  // The fire grows with the streak (a week, a month, a hundred days, a year).
  const TIER = [
    { h: 0.92, w: 0.96, gold: 0,    embers: 0.7 },
    { h: 1,    w: 1,    gold: 0,    embers: 1 },
    { h: 1.08, w: 1.04, gold: 0.18, embers: 1.5 },
    { h: 1.14, w: 1.07, gold: 0.82, embers: 2 },
    { h: 1.2,  w: 1.1,  gold: 1,    embers: 2.8 }
  ];
  const tierOf = (n) => (n >= 365 ? 4 : n >= 100 ? 3 : n >= 30 ? 2 : n >= 7 ? 1 : 0);

  // ---- the moves: what it can do. Each adds to the pose as a curve in time. ----------------
  const MOVE = {
    rise: (u, g, o) => { const b = bump(u) * g.a; o.h += b; o.w -= b * 0.42; o.wave += b * 0.5; },
    dive: (u, g, o) => { const b = -swing(u) * g.a; o.h += b; o.w -= b * 0.5; },              // down, then up
    sway: (u, g, o) => { o.lean += swing(u) * g.a * g.dir; o.wave += bump(u) * 0.35; },
    bend: (u, g, o) => { const b = bump(u) * g.a * g.dir; o.lean += b; o.curl -= b * 0.55; },
    curl: (u, g, o) => { o.curl += bump(u) * g.a * g.dir; },
    swirl: (u, g, o) => { o.wave += bump(u) * g.a; o.h += bump(u) * 0.06; },
    shimmy: (u, g, o) => { o.lean += bump(u) * g.a * Math.sin(u * g.d * TAU * 2.8); o.wave += bump(u) * 0.3; },
    // His note, 10 Nov 2026: "I don't want it to jump. It can do any other kind of movement but no jumps." What was a hop is
    // a surge: it gathers low, stretches tall from where it stands and settles back. Its foot never leaves the ground.
    hop: (u, g, o) => {
      const crouch = bump(seg(0, 0.36, u)), land = bump(seg(0.64, 1, u));
      const fly = bump(seg(0.12, 0.52, u)) + bump(seg(0.48, 0.88, u));
      o.x += g.dir * g.s * bump(u);
      o.h += -0.16 * crouch - 0.12 * land + (0.16 + 0.22 * Math.min(g.a, 1.25)) * fly;
      o.w += 0.1 * crouch + 0.1 * land - 0.09 * fly;
      o.wave += 0.5 * land + 0.35 * fly; // what the leap's flight gave in liveliness, now in the body: it ripples as it stretches
      o.lean += swing(seg(0.15, 0.95, u)) * g.dir * 0.22;
    }
  };

  // ---- the shape: one body that comes to one point ----------------------------------------
  const CAP = 0.5, LEN = 2, W0 = 0.86, EDGE = 56, TRAIL = 0.13;
  // Heavy low down, then a long concave taper: where the elegance is.
  const prof = (v) => Math.pow(1 - v, 1.35) * (1 + 1.1 * v + 1.4 * v * v);
  // The foot leads and the tip follows a moment behind, so every frame shows where it has just been.
  function spine(P, v) {
    const q = v * v;
    return lerp(P.x, P.tx, q) + lerp(P.lean, P.tl, v) * q + lerp(P.curl, P.tc, v) * q * q
      + P.a1 * Math.pow(v, 1.6) * Math.sin(TAU * (0.75 * v - 0.85 * P.T) + P.s1)
      + P.a2 * Math.pow(v, 2.4) * Math.sin(TAU * (1.45 * v - 1.4 * P.T) + P.s2);
  }
  // A lick: a wave that swells on one edge, climbs, and thins out.
  function lick(P, side, v) {
    let e = 0;
    for (const l of P.licks) {
      if (l.side !== side) continue;
      const u = (P.T - l.t0) / l.d;
      if (u <= 0 || u >= 1) continue;
      const c = l.c0 + l.rise * ease(u), d = (v - c) / l.w;
      e += l.a * bump(u) * Math.exp(-d * d);
    }
    return e * P.lickK;
  }
  const smoothEnd = (v) => ease(seg(0.08, 0.3, v)) * (1 - ease(seg(0.8, 0.98, v)));
  function outline(P, scale, lift, ph) {
    const cap = CAP * scale, w0 = W0 * P.W * scale, L = LEN * P.H * scale, y0 = P.y + lift, pts = [], A = P.rip, baseX = P.x * lerp(scale, 1, 0.55);
    const edge = (side, v) => {
      const env = Math.sin(Math.PI * Math.min(v, 0.999)), sv = v * (0.55 + 0.45 * scale);
      const r = A * env * scale * (Math.sin(TAU * (1.05 * v - 0.9 * P.T) + ph + side * 1.3) * 0.75 + Math.sin(TAU * (1.9 * v - 1.35 * P.T) + ph * 1.7 + side * 2.1) * 0.25);
      const e = lick(P, side, sv) * scale * smoothEnd(v), ang = 0.72;
      return [spine(P, sv) * lerp(scale, 1, 0.55) + side * (prof(v) * w0 + r + e * Math.sin(ang)), y0 + cap + v * L + e * Math.cos(ang) * 0.9];
    };
    const arc = 10;
    for (let i = 0; i <= arc; i++) { const a = -Math.PI / 2 + (i / arc) * (Math.PI / 2); pts.push([baseX + Math.cos(a) * w0, y0 + cap + Math.sin(a) * cap]); }
    for (let i = 1; i <= EDGE; i++) pts.push(edge(1, i / EDGE));
    const tip = pts.length - 1;
    for (let i = EDGE - 1; i >= 0; i--) pts.push(edge(-1, i / EDGE));
    for (let i = arc - 1; i >= 0; i--) { const a = -Math.PI / 2 + (i / arc) * (Math.PI / 2); pts.push([baseX - Math.cos(a) * w0, y0 + cap + Math.sin(a) * cap]); }
    return { pts: pts, tip: tip };
  }
  // One flowing curve through every point, with a true point only at the tip.
  function pathOf(M, o) {
    const p = new Path2D(), q = o.pts, X = M.X, Y = M.Y, n = q.length;
    p.moveTo(X((q[n - 1][0] + q[0][0]) / 2), Y((q[n - 1][1] + q[0][1]) / 2));
    for (let i = 0; i < n; i++) {
      const a = q[i], b = q[(i + 1) % n];
      if (i === o.tip) { p.lineTo(X(a[0]), Y(a[1])); p.lineTo(X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2)); continue; }
      p.quadraticCurveTo(X(a[0]), Y(a[1]), X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2));
    }
    p.closePath();
    return p;
  }
  // The little flame that breaks off the tip: a teardrop stretched along its way.
  function wispPath(M, d, k) {
    const p = new Path2D(), v = Math.hypot(d.vx, d.vy), ang = Math.atan2(d.vx, d.vy), r = d.r * k * d.scale * M.U, x0 = M.X(d.x), y0 = M.Y(d.y), ca = Math.cos(ang), sa = Math.sin(ang), nose = 2 + clamp(v * 0.5, 0, 1.2);
    const P = (u, w) => [x0 + u * ca + w * sa, y0 + u * sa - w * ca], B = (a, b, c) => p.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]), tip = P(0, nose * r);
    p.moveTo(tip[0], tip[1]);
    B(P(-r * 0.3, nose * r * 0.55), P(-r * 1.05, r * 0.5), P(-r, -r * 0.1));
    B(P(-r * 0.95, -r * 0.8), P(-r * 0.45, -r * 1.05), P(0, -r * 1.05));
    B(P(r * 0.45, -r * 1.05), P(r * 0.95, -r * 0.8), P(r, -r * 0.1));
    B(P(r * 1.05, r * 0.5), P(r * 0.3, nose * r * 0.55), tip);
    p.closePath();
    return p;
  }

  // The fire at one moment. `f` is a snapshot; nothing here changes anything.
  const LAYERS = [{ c: "mid", s: 0.76, lift: 0.07, ph: 1.4, lag: 0 }, { c: "inn", s: 0.53, lift: 0.1, ph: 2.9, lag: 1 }, { c: "cor", s: 0.29, lift: 0.13, ph: 4.2, lag: 2 }];
  function drawFire(x, f, cx, gy, U, o) {
    o = o || {};
    const M = { X: (u) => cx + u * U, Y: (v) => gy - v * U, U: U }, lw = o.icon ? Math.max(1.2, U * 0.16) : U * 0.095;
    const hot = f.pal, ice = f.ice, frost = f.frost;
    // His note, 10 Nov 2026: it freezes "from the inside out rather than down to up". The cold starts at the fire's heart
    // and spreads out to its skin: inside the ring it's ice, outside it the fire.
    const heart = { X: M.X(spine(f.P, 0.32)), Y: M.Y(f.P.y + CAP + 0.32 * LEN * f.P.H) }, reach = U * (CAP + LEN * f.P.H) * 0.92;
    const paint = (k) => {
      if (frost <= 0.001) return hot[k];
      if (frost >= 0.999) return ice[k];
      const g = x.createRadialGradient(heart.X, heart.Y, 0, heart.X, heart.Y, reach), a = clamp(frost - 0.06, 0, 1), b = clamp(frost + 0.06, 0, 1);
      g.addColorStop(0, ice[k]); g.addColorStop(a, ice[k]); g.addColorStop(b, hot[k]); g.addColorStop(1, hot[k]);
      return g;
    };
    if (!o.icon) {
      const sh = clamp(1 - f.P.y * 0.3, 0.3, 1);
      x.fillStyle = "rgba(10,4,30," + 0.34 * sh + ")"; x.beginPath(); x.ellipse(cx + f.P.x * U, gy + U * 0.1, U * 1.02 * f.P.W * sh, U * 0.13 * sh, 0, 0, TAU); x.fill();
    }
    if (frost > 0.98 && !o.icon && f.cold !== undefined) drawCold(x, f, M);
    const body = pathOf(M, outline(f.P, 1, 0, 0));
    const wisps = (f.wisps || []).map((d) => wispPath(M, d, 1));
    x.lineJoin = "round"; x.lineCap = "round"; x.strokeStyle = paint("line"); x.lineWidth = lw * 2;
    if (!o.icon) { x.save(); x.translate(0, U * 0.05); x.stroke(body); x.restore(); }
    x.stroke(body);
    wisps.forEach((p, i) => { x.lineWidth = lw * 1.3 * clamp(f.wisps[i].scale * 1.5, 0, 1); x.stroke(p); });
    x.fillStyle = paint("out"); x.fill(body);
    x.fillStyle = paint("inn"); wisps.forEach((p) => x.fill(p));
    if (f.ash < 0.92) LAYERS.forEach((l, j) => {
      x.fillStyle = paint(l.c);
      x.fill(pathOf(M, outline(f.lag[j], l.s, l.lift, l.ph)));
    });
    if (f.ember > 0.02) { // a warm heart, seen through ash or ice
      x.save(); x.globalAlpha = clamp(f.ember * 1.4, 0, 1);
      const P = Object.assign({}, f.P, { licks: [], rip: 0, H: Math.max(f.P.H, 0.34) * 0.72, W: f.P.W * 0.9 });
      x.fillStyle = "#FF6A24"; x.fill(pathOf(M, outline(P, 0.58, 0.06, 0)));
      x.fillStyle = "#FFC24A"; x.fill(pathOf(M, outline(P, 0.3, 0.1, 0)));
      x.restore();
    }
    if (frost > 0.02 && !o.icon) drawFrost(x, f, M, body);
  }
  /* His note, 10 Nov 2026: "Once it freezes there should be some slight animation of cold air ... Minimal, should look good and
   * polished." Cold air sinks: a few faint strands slide off the foot of the ice and spread along the ground, fading as they go.
   * All of it is behind the fire and below its middle, never over it (his older rule: no overlay on the frozen fire). */
  function drawCold(x, f, M) {
    const P = f.P, U = M.U, t = f.cold, base = W0 * P.W;
    x.save();
    // Soft puffs of cold fog roll off the foot of the ice on both sides, spread along the ground and fade: no lines, no edges.
    for (let i = 0; i < 10; i++) {
      const u = ((t / 4.8) + i / 10) % 1, side = i % 2 ? 1 : -1, k = Math.pow(bump(u), 0.8), lane = (i >> 1) % 3;
      if (k < 0.02) continue;
      const fx = P.x + side * (base * 0.35 + (0.25 + 1.0 * u) * (0.75 + 0.2 * lane)), fy = 0.05 + 0.1 * Math.sin(Math.PI * u) * (0.7 + 0.3 * lane);
      const r = U * (0.3 + 0.38 * u), cxp = M.X(fx), cyp = M.Y(fy);
      const g = x.createRadialGradient(cxp, cyp, 0, cxp, cyp, r * 2.2);
      g.addColorStop(0, "rgba(206,234,255," + 0.15 * k + ")"); g.addColorStop(0.55, "rgba(206,234,255," + 0.06 * k + ")"); g.addColorStop(1, "rgba(206,234,255,0)");
      x.fillStyle = g; x.beginPath(); x.ellipse(cxp, cyp, r * 2.2, r * 0.75, 0, 0, TAU); x.fill();
    }
    const breathe = 0.5 + 0.5 * Math.sin(t * 1.6), cxp = M.X(P.x), cyp = M.Y(0.04), rr = U * base * (1.25 + 0.08 * breathe);
    const g = x.createRadialGradient(cxp, cyp, 0, cxp, cyp, rr);
    g.addColorStop(0, "rgba(226,243,255," + (0.12 + 0.05 * breathe) + ")"); g.addColorStop(1, "rgba(226,243,255,0)");
    x.fillStyle = g; x.beginPath(); x.ellipse(cxp, cyp, rr, rr * 0.3, 0, 0, TAU); x.fill(); // the cold pooling under it
    x.restore();
  }
  // What makes it read as frozen solid: light running along the flow, cracks when it thaws. All of it inside the fire's own shape.
  function drawFrost(x, f, M, body) {
    const P = f.P, U = M.U;
    x.save();
    x.clip(body);
    const line = (from, to, off, w, a) => {
      x.beginPath();
      for (let i = 0; i <= 18; i++) {
        const v = lerp(from, to, i / 18), px = spine(P, v) + off * prof(v) * W0 * P.W, py = P.y + CAP + v * LEN * P.H;
        if (i) x.lineTo(M.X(px), M.Y(py)); else x.moveTo(M.X(px), M.Y(py));
      }
      x.lineWidth = w * U; x.strokeStyle = "rgba(255,255,255," + a * clamp(f.frost * 2 - 1, 0, 1) + ")"; x.lineCap = "round"; x.stroke();
    };
    line(0.1, 0.62, -0.62, 0.075, 0.75);
    line(0.3, 0.8, -0.3, 0.04, 0.55);
    line(0.14, 0.42, 0.56, 0.05, 0.4);
    if (f.sheen > -8) { // light sliding up the ice
      const k = clamp(f.sheen, 0, 1); line(clamp(k - 0.13, 0, 1), clamp(k + 0.13, 0, 1), -0.05, 0.11, 0.5 * bump(k));
    }
    // His note, 10 Nov 2026: the cracks "should appear uneven ... Only a few cracks here and there rather than coming from the
    // centre". Each heartbeat opens one or two more, each its own jagged line in its own place, growing out from where it starts.
    if (f.crack > 0.01 && f.cracks) {
      x.lineJoin = "round"; x.lineCap = "round";
      const at = (v, off) => [M.X(spine(P, v) + off * prof(v) * W0 * P.W), M.Y(P.y + CAP + v * LEN * P.H)];
      f.cracks.forEach((c) => {
        const grow = clamp((f.crack - c.from) / 0.22, 0, 1);
        if (grow <= 0) return;
        const pts = c.pts.map(([v, off]) => at(v, off)), n = (pts.length - 1) * grow;
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i <= Math.ceil(n); i++) { const k = Math.min(1, n - (i - 1)), a = pts[i - 1], b = pts[i]; x.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); }
        // A crack in ice: a dark line with light catching its edge, so it shows on the pale heart and the deep blue alike.
        x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = Math.max(2, U * (c.w + 0.03)); x.stroke();
        x.strokeStyle = "rgba(18,52,104,.9)"; x.lineWidth = Math.max(1.1, U * c.w); x.stroke();
      });
    }
    x.restore();
  }

  // Cracks for one thaw: four or five jagged lines in different parts of the ice, of different lengths, a few with a branch.
  // Points are [height up the fire 0-1, side -1 to 1]; "from" is how far into the thaw each one opens.
  function makeCracks() {
    const n = 4 + (Math.random() < 0.5 ? 1 : 0), out = [];
    const spots = [[0.18, -0.45], [0.3, 0.42], [0.5, -0.2], [0.62, 0.3], [0.4, 0.05], [0.72, -0.15]].sort(() => Math.random() - 0.5).slice(0, n);
    spots.forEach(([v0, o0], i) => {
      const pts = [[v0, o0]], steps = 2 + Math.floor(Math.random() * 3);
      let v = v0, o = o0, dir = rnd(0, TAU);
      for (let k = 0; k < steps; k++) {
        dir += rnd(-0.9, 0.9); const len = rnd(0.05, 0.13);
        v = clamp(v + Math.sin(dir) * len, 0.06, 0.86); o = clamp(o + Math.cos(dir) * len * 2.2, -0.82, 0.82); pts.push([v, o]);
      }
      out.push({ pts: pts, w: rnd(0.04, 0.06), from: [0.04, 0.36, 0.38, 0.7, 0.72, 0.9][i] || 0.9 });
      if (Math.random() < 0.35) { const [bv, bo] = pts[1]; out.push({ branch: true, pts: [[bv, bo], [clamp(bv + rnd(-0.08, 0.08), 0.06, 0.86), clamp(bo + rnd(-0.25, 0.25), -0.82, 0.82)]], w: 0.034, from: Math.min(0.95, out[out.length - 1].from + 0.12) }); }
    });
    return out;
  }

  // One clock for every live flame on the page.
  const LIVE = new Set();
  let raf = 0, last = 0;
  function loop(now) {
    raf = 0;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    LIVE.forEach((f) => {
      if (!f.el.isConnected) { if (f.seenOnPage) f.destroy(); return; }
      f.seenOnPage = true;
      if (dt > 0 && !f.manual) { try { f.step(dt); if (f.onScreen !== false) f.render(); } catch (e) { if (!f.failed) { f.failed = true; console.error(e); } } }
    });
    if (LIVE.size) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && LIVE.size) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  // ---- the flame --------------------------------------------------------------------------
  function Flame(opts) {
    opts = opts || {};
    const size = opts.size || 160;
    this.size = size;
    this.U = size / 2.6;
    this.state = MOOD[opts.state] ? opts.state : "lit";
    this.tier = clamp(opts.tier | 0, 0, 4);
    this.manual = !!opts.manual;
    this.dpr = Math.min(opts.dpr || root.devicePixelRatio || 1, 2);
    this.el = document.createElement("span");
    this.el.className = "ru-flame ru-fire";
    this.el.dataset.state = this.state;
    this.el.style.width = Math.round(size * 0.84) + "px";
    this.el.style.height = Math.round(size) + "px";
    this.el.setAttribute("aria-hidden", "true");
    const cv = document.createElement("canvas");
    cv.className = "ru-fire-cv";
    this.S = Math.round(size * 2.3);
    this.ground = this.S * 0.8;
    cv.style.width = this.S + "px"; cv.style.height = this.S + "px";
    cv.style.left = "calc(50% - " + this.S / 2 + "px)";
    cv.style.bottom = -Math.round(this.S * 0.2) + "px";
    this.cv = cv;
    this.x = cv.getContext("2d");
    this.el.appendChild(cv);

    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit";
    this.t = Math.random() * 40;
    this.s1 = rnd(0, TAU); this.s2 = rnd(0, TAU);
    this.H = sp(m.h * (lit ? tr.h : 1));
    this.W = sp(m.w * (lit ? tr.w : 1));
    this.lean = sp(this.state === "frozen" ? rnd(0.18, 0.34) * coin() : 0);
    this.moves = []; this.licks = []; this.wisps = []; this.parts = [];
    this.p = { energy: m.energy, tempo: m.tempo, frost: m.frost, ash: m.ash, ember: m.ember, dim: m.dim, gold: lit ? tr.gold : 0, glow: 0, sheen: -9, crack: 0, shiver: 0 };
    this.scene = null;
    this.ov = {};
    this.nextMove = rnd(0.2, 0.6); this.nextLick = rnd(0.05, 0.3); this.nextWisp = 0.3; this.nextSheen = rnd(1.2, 2.6);
    this.acc = { ember: 0, smoke: 0, vapor: 0, s: 0 };
    this.still = !!opts.still || !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try { this.render(); } catch (e) { /* the next frame tries again */ }
    if (this.still) return;
    if (!this.manual) {
      LIVE.add(this); wake();
      if (root.IntersectionObserver) {
        this.io = new IntersectionObserver((e) => { this.onScreen = e[e.length - 1].isIntersecting; });
        this.io.observe(this.el);
      }
    }
    // It shies away from a pointer that comes close.
    this.onMove = (e) => {
      const r = this.el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 1), dy = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 1);
      this.lean.t = -clamp(dx, -1, 1) * clamp(1.5 - Math.hypot(dx, dy), 0, 1) * 0.42;
    };
    if (root.matchMedia && root.matchMedia("(pointer: fine)").matches) root.addEventListener("pointermove", this.onMove, { passive: true });
  }

  Flame.prototype.set = function (state, tier) {
    if (!MOOD[state]) return;
    this.state = state;
    if (tier !== undefined) this.tier = clamp(tier | 0, 0, 4);
    this.el.dataset.state = state;
    if (this.still) {
      const m = MOOD[state], tr = TIER[this.tier], lit = state === "lit", p = this.p;
      this.H.x = this.H.t = m.h * (lit ? tr.h : 1); this.W.x = this.W.t = m.w * (lit ? tr.w : 1);
      p.frost = m.frost; p.ash = m.ash; p.ember = m.ember; p.dim = m.dim; p.gold = lit ? tr.gold : 0;
      try { this.render(); } catch (e) { /* nothing to show */ }
    }
  };

  // A scene: a timeline, resolved by the clock or, if no frames come, by a timer.
  Flame.prototype.play = function (kind, dur, to) {
    if (this.scene && this.scene.resolve) this.scene.resolve();
    this.scene = null;
    return new Promise((resolve) => {
      if (this.still || this.dead) { this.set(to); setTimeout(resolve, this.dead ? 0 : 450); return; }
      let done = false;
      const finish = () => { if (done) return; done = true; if (this.scene && this.scene.kind === kind) { this.scene = null; this.set(to); } resolve(); };
      this.scene = { kind: kind, t: 0, dur: dur, fired: {}, to: to, resolve: finish };
      setTimeout(finish, dur * 1000 + 200);
      wake();
    });
  };
  Flame.prototype.once = function (name, at) {
    const s = this.scene;
    if (!s || s.fired[name] || s.t < at) return false;
    s.fired[name] = true;
    return true;
  };
  Flame.prototype.every = function (name, gap, dt) {
    const f = this.scene.fired;
    f[name] = (f[name] || 0) + dt;
    if (f[name] < gap) return false;
    f[name] = 0;
    return true;
  };
  Flame.prototype.extend = function () { this.set("lit"); return this.play("extend", 4.2, "lit"); };
  Flame.prototype.milestone = function (tier) {
    if (tier !== undefined) this.tierNext = clamp(tier | 0, 0, 4);
    this.set("lit");
    return this.play("milestone", 6.4 + (this.tierNext || 0) * 0.4, "lit");
  };
  Flame.prototype.freeze = function () { return this.play("freeze", 5, "frozen"); };
  Flame.prototype.thaw = function () { this.cracks = makeCracks(); return this.play("thaw", 4.2, "lit"); };
  Flame.prototype.breakDown = function () { return this.play("break", 5.4, "broken"); };
  Flame.prototype.relight = function () { return this.play("relight", 3.8, "lit"); };
  Flame.prototype.tap = function () {
    if (this.still || this.dead) return;
    wake();
    if (this.state === "frozen") { this.p.ember = Math.min(0.6, this.p.ember + 0.3); this.p.sheen = 0; return; }
    if (this.state === "broken") { this.p.ember = Math.min(1, this.p.ember + 0.5); this.burst("spark", 5, { y: 0.4 }); return; }
    // It leaps at your finger.
    this.add("hop", { a: rnd(0.8, 1.05), d: 0.95, dir: coin(), s: rnd(0.1, 0.3) });
    this.add("swirl", { a: 0.7, d: 1.1 });
    this.addLick({ a: 0.75, side: coin() });
    this.after(0.25, () => this.burst("spark", 9));
    this.p.glow = 0.18;
  };
  // A streak freeze earned: a breath of cold round the fire.
  Flame.prototype.kiss = function () { if (!this.still && !this.dead) this.burst("vapor", 14); };
  Flame.prototype.destroy = function () {
    this.dead = true;
    LIVE.delete(this);
    if (this.io) this.io.disconnect();
    if (this.onMove) root.removeEventListener("pointermove", this.onMove);
    if (this.scene && this.scene.resolve) this.scene.resolve();
  };

  // ---- what it does -------------------------------------------------------------------------
  Flame.prototype.add = function (k, o) { this.moves.push(Object.assign({ k: k, t0: this.t, d: 1, a: 1, dir: 1, s: 0 }, o)); };
  Flame.prototype.after = function (sec, fn) { (this.q = this.q || []).push({ at: sec, fn: fn }); };
  Flame.prototype.addLick = function (o) {
    o = o || {};
    if (this.licks.filter((l) => this.t < l.t0 + l.d).length >= 2) return;
    // One side at a time: a pair standing left and right looks like a campfire.
    const live = this.licks.find((l) => this.t < l.t0 + l.d), lean = this.lean.x;
    const side = o.side || (live ? live.side : (this.lastSide ? -this.lastSide : (lean ? Math.sign(lean) : coin())));
    this.lastSide = side;
    this.licks.push({ side: live ? live.side : side, t0: this.t, d: o.d || rnd(0.75, 1.15), c0: rnd(0.34, 0.5), rise: rnd(0.28, 0.4), w: rnd(0.16, 0.22), a: o.a || rnd(0.2, 0.36) });
  };
  Flame.prototype.spawn = function (o) { if (this.parts.length < 150) this.parts.push(Object.assign({ age: 0, life: 1, x: 0, y: 0, vx: 0, vy: 0, g: 0, r: 0.03, drag: 0, rot: 0, spin: 0 }, o)); };
  Flame.prototype.burst = function (kind, n, a) {
    a = a || {};
    const P = this.P || {}, H = (P.H || this.H.x) * LEN + CAP, base = P.x || 0, y0 = P.y || 0;
    for (let i = 0; i < n; i++) {
      if (kind === "spark") { // a hot fleck thrown off, drawn as a short streak along its way
        const ang = rnd(-0.6, 0.6), v = rnd(1.8, a.speed || 4);
        this.spawn({ k: "spark", col: Math.random() < 0.5 ? "#FFC52E" : "#FF9A1F", x: base + rnd(-0.5, 0.5), y: y0 + (a.y !== undefined ? a.y : H * rnd(0.45, 0.95)), vx: Math.sin(ang) * v, vy: Math.cos(ang) * v, g: -3.2, drag: 0.9, r: rnd(0.02, 0.038), life: rnd(0.45, 0.95) });
      } else if (kind === "ember") { // drifts up on the heat, swaying
        this.spawn({ k: "ember", col: Math.random() < 0.55 ? "#FF8A12" : "#FFC52E", x: base + rnd(-0.6, 0.6), y: y0 + H * rnd(0.25, 0.8), vx: rnd(-0.2, 0.2), vy: rnd(0.85, 1.5), r: rnd(0.022, 0.044), life: rnd(0.8, 1.6), wob: rnd(0, 6) });
      } else if (kind === "gather") { // embers drawn in before a leap
        const ang = rnd(0, TAU), R = rnd(1.1, 1.8);
        this.spawn({ k: "gather", col: Math.random() < 0.5 ? "#FF9A1F" : "#FFC52E", x0: Math.cos(ang) * R, y0: 0.9 + Math.sin(ang) * R, r: rnd(0.025, 0.045), life: rnd(0.3, 0.5) });
      } else if (kind === "vapor") { // cold breath, sinking and spreading
        this.spawn({ k: "vapor", x: rnd(-1, 1), y: rnd(0.1, H * 0.7), vx: rnd(-0.16, 0.16), vy: rnd(-0.22, -0.04), r: rnd(0.16, 0.3), grow: 0.22, life: rnd(1.4, 2.4) });
      } else if (kind === "shard") {
        const ang = rnd(0, TAU), v = rnd(2, 4.6), s = rnd(0.1, 0.24), pts = [[s * rnd(1.4, 2.2), 0], [-s * rnd(0.2, 0.6), s * rnd(0.34, 0.6)], [-s * rnd(0.7, 1.2), -s * rnd(0.1, 0.4)]];
        this.spawn({ k: "shard", x: rnd(-0.8, 0.8), y: rnd(0.1, H), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.8 + 1.1, g: -7, drag: 0.15, life: rnd(0.8, 1.4), rot: rnd(0, 6), spin: rnd(-9, 9), pts: pts });
      } else if (kind === "drip") {
        this.spawn({ k: "drip", x: rnd(-0.7, 0.7), y: rnd(0.3, H * 0.9), vx: rnd(-0.15, 0.15), vy: rnd(-0.3, 0.2), g: -7.5, r: rnd(0.035, 0.065), life: rnd(0.45, 0.9) });
      }
    }
  };
  Flame.prototype.puff = function (big) { this.spawn({ k: "smoke", x: rnd(-0.05, 0.05), y: this.H.x * LEN + CAP, vx: rnd(-0.08, 0.08), vy: rnd(0.7, 1.05), r: big ? rnd(0.14, 0.22) : rnd(0.09, 0.15), grow: 0.2, life: rnd(1.5, 2.5) }); };

  // A piece of its character: chosen at random, never the same twice running.
  const REPERTOIRE = [["hop", 4], ["dive", 3], ["sway", 4], ["bend", 3], ["curl", 3], ["swirl", 3], ["shimmy", 1]];
  Flame.prototype.gesture = function (nervous) {
    const moves = REPERTOIRE.filter((m) => m[0] !== this.lastMove && (!nervous || m[0] !== "hop"));
    let r = Math.random() * moves.reduce((s, m) => s + m[1], 0), k = "sway";
    for (const m of moves) { r -= m[1]; if (r <= 0) { k = m[0]; break; } }
    this.lastMove = k;
    const d = coin();
    if (k === "hop") this.add("hop", { a: rnd(0.45, 0.95), d: rnd(0.85, 1.15), dir: d, s: rnd(0.08, 0.3) });
    else if (k === "dive") this.add("dive", { a: rnd(0.3, 0.46), d: rnd(0.8, 1.15) });
    else if (k === "sway") this.add("sway", { a: rnd(0.3, 0.55), d: rnd(0.9, 1.3), dir: d });
    else if (k === "bend") this.add("bend", { a: rnd(0.26, 0.46), d: rnd(0.9, 1.3), dir: d });
    else if (k === "curl") this.add("curl", { a: rnd(0.4, 0.75), d: rnd(0.9, 1.3), dir: d });
    else if (k === "swirl") this.add("swirl", { a: rnd(0.6, 1), d: rnd(1, 1.4) });
    else this.add("shimmy", { a: rnd(0.12, 0.22), d: 0.8 });
  };

  // ---- each frame -----------------------------------------------------------------------------
  Flame.prototype.step = function (dt) {
    const p = this.p, ov = (this.ov = {});
    if (this.q) this.q = this.q.filter((j) => { j.at -= dt; if (j.at <= 0) { j.fn(); return false; } return true; });
    if (this.scene) this.runScene(dt);
    const m = MOOD[this.state], tr = TIER[this.tier], lit = this.state === "lit"; // read after the scene: its last frame may change the mood
    const a = (k, base) => (ov[k] !== undefined ? ov[k] : base);
    const inFire = !this.scene ? lit : ov.lit !== undefined ? ov.lit : false;
    p.frost = ov.frost !== undefined ? ov.frost : towards(p.frost, m.frost, 4, dt);
    p.ash = ov.ash !== undefined ? ov.ash : towards(p.ash, m.ash, 3, dt);
    p.dim = ov.dim !== undefined ? ov.dim : towards(p.dim, inFire ? 0 : m.dim, 6, dt);
    p.gold = ov.gold !== undefined ? ov.gold : towards(p.gold, inFire ? tr.gold : 0, 2.2, dt);
    p.ember = ov.ember !== undefined ? ov.ember : towards(p.ember, m.ember, 5, dt);
    if (p.tempo > 0.02) p.energy = towards(p.energy, a("energy", m.energy), 4, dt); // ice holds exactly the shape it caught
    p.tempo = towards(p.tempo, a("tempo", m.tempo), ov.tempoRate || 4, dt);
    if (p.tempo < 0.004 && a("tempo", m.tempo) === 0) p.tempo = 0;
    p.glow = Math.max(0, p.glow - dt * 0.9);
    p.crack = ov.crack !== undefined ? ov.crack : towards(p.crack, 0, 6, dt);
    p.shiver = towards(p.shiver, ov.shiver || 0, 8, dt);
    this.cold = (this.cold || 0) + dt;
    this.t += dt * p.tempo;
    this.H.t = a("h", m.h * (inFire ? tr.h : 1));
    this.W.t = a("w", m.w * (inFire ? tr.w : 1));
    if (p.tempo > 0.02) { spring(this.H, 90, 11, dt); spring(this.W, 80, 11, dt); spring(this.lean, 26, 9, dt); } // ice stops everything
    // Finished moves and licks fall away.
    this.moves = this.moves.filter((g) => this.t < g.t0 + g.d + 0.4);
    this.licks = this.licks.filter((l) => this.t < l.t0 + l.d + 0.4);
    this.P = this.pose(this.t);
    // The little flames that have broken away.
    this.wisps = this.wisps.filter((d) => { d.age += dt; const u = d.age / d.life; d.scale = bump(Math.pow(Math.min(1, u), 0.6)); d.vx *= 1 - dt * 0.9; d.vx += Math.sin(d.age * 7 + d.wob) * dt * 0.9; d.vy += dt * 0.5; d.x += d.vx * dt; d.y += d.vy * dt; return u < 1; });
    if (!this.scene) this.idle(dt);
    else if (ov.lively) this.idle(dt, true);
    this.parts.forEach((q) => {
      q.age += dt;
      q.vy += q.g * dt; if (q.drag) { const r = 1 - q.drag * dt; q.vx *= r; q.vy *= r; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.spin * dt;
      if (q.k === "ember") q.x += Math.sin(q.age * 5 + q.wob) * 0.42 * dt;
      if (q.k === "smoke" || q.k === "vapor") { q.r += (q.grow || 0) * dt; if (q.k === "smoke") q.x += Math.sin(q.y * 3.2 + this.t * 1.6) * 0.3 * dt; }
    });
    this.parts = this.parts.filter((q) => q.age < q.life);
  };
  // Where everything is at time t: a plain sum of smooth curves.
  Flame.prototype.sum = function (t) {
    const o = { h: 0, w: 0, lean: 0, curl: 0, y: 0, x: 0, wave: 0 };
    for (const g of this.moves) { const u = (t - g.t0) / g.d; if (u > 0 && u < 1) MOVE[g.k](u, g, o); }
    return o;
  };
  Flame.prototype.pose = function (t) {
    const o = this.sum(t), b = this.sum(t - TRAIL), p = this.p, E = p.energy;
    const H = this.H.x * (1 + (o.h < 0 ? soft(o.h, 0.26) : soft(o.h, 0.42))), W = this.W.x * (1 + soft(o.w, 0.2)), wave = 1 + soft(o.wave, 1.1);
    const sh = p.shiver > 0.002 ? Math.sin(performance.now() * 0.05) * p.shiver * 0.012 : 0;
    const k = Math.min(1, E + 0.3), lean = (q) => soft(this.lean.x + q.lean, 0.72) * k, curl = (q, at) => soft(q.curl + Math.sin(at * 1.05 + this.s1) * 0.32 * E, 0.8);
    return {
      T: t, y: 0, x: soft(o.x, 0.42) + sh, tx: soft(b.x, 0.42) + sh, H: H, W: W * Math.sqrt(clamp(this.H.x / Math.max(H, 0.1), 0.7, 1.12)),
      lean: lean(o), tl: lean(b), curl: curl(o, t), tc: curl(b, t - TRAIL),
      a1: 0.15 * E * wave * Math.min(H, 1.2), a2: 0.085 * E * wave * Math.min(H, 1.2), s1: this.s1, s2: this.s2,
      rip: 0.022 + 0.03 * E * wave, licks: this.licks, lickK: clamp(E, 0, 1.2) * Math.min(1, H * 1.1)
    };
  };
  // A plain picture of the moment, for drawing and for working things out.
  Flame.prototype.snap = function () {
    const P = this.P || this.pose(this.t), p = this.p, tempo = Math.max(p.tempo, 0.05);
    const lag = LAYERS.map((l, j) => this.pose(this.t - (0.05 + j * 0.05) * Math.min(1.4, tempo)));
    lag.forEach((q) => { const dx = P.x - q.x; q.x += dx; q.tx += dx; q.y = P.y; });
    return { P: P, lag: lag, wisps: this.wisps, ash: p.ash, ember: p.ember, frost: p.frost, sheen: p.sheen, crack: p.crack, cracks: this.cracks, cold: this.cold };
  };
  Flame.prototype.tipPoint = function () { const q = outline(this.P || this.pose(this.t), 1, 0, 0); return q.pts[q.tip].slice(); };
  Flame.prototype.outlinePoints = function () { return outline(this.P || this.pose(this.t), 1, 0, 0); };

  Flame.prototype.idle = function (dt, inScene) {
    const st = inScene ? "lit" : this.state, p = this.p, tr = TIER[this.tier];
    this.nextMove -= dt; this.nextLick -= dt; this.nextWisp -= dt; this.nextSheen -= dt;
    if (st === "lit" || st === "risk") {
      const nervous = st === "risk";
      if (this.nextLick <= 0) { this.addLick(nervous ? { a: rnd(0.2, 0.36) } : undefined); this.nextLick = rnd(0.38, 0.85); }
      if (this.nextMove <= 0) { this.gesture(nervous); this.nextMove = nervous ? rnd(0.35, 0.7) : rnd(0.38, 0.8); }
      this.acc.ember += dt * 3 * tr.embers * (nervous ? 0.5 : 1);
      while (this.acc.ember > 1) { this.acc.ember -= 1; this.burst("ember", 1); }
      if (this.nextWisp <= 0) { // a little flame breaks off the tip
        const tip = this.tipPoint();
        this.wisps.push({ x: tip[0], y: tip[1] - 0.02, vx: this.P.lean * 0.5 + rnd(-0.16, 0.16), vy: rnd(1.4, 2), r: rnd(0.05, 0.085), scale: 0, age: 0, life: rnd(0.6, 0.95), wob: rnd(0, 6) });
        this.nextWisp = rnd(0.5, 1.2);
      }
    } else if (st === "dozing") {
      // Heavy and half asleep: slow breaths, and now and then a stir.
      if (this.nextMove <= 0) { this.add(Math.random() < 0.6 ? "sway" : "bend", { a: rnd(0.14, 0.24), d: rnd(1.8, 2.6), dir: coin() }); this.nextMove = rnd(1.4, 2.6); }
      if (this.nextLick <= 0) { this.addLick({ a: rnd(0.14, 0.22), d: rnd(1.5, 2.1) }); this.nextLick = rnd(1.6, 3); }
    } else if (st === "frozen") {
      if (this.nextSheen <= 0) { p.sheen = 0; this.nextSheen = rnd(2.8, 5.2); }
      p.ember = 0.06 + Math.pow(Math.max(0, Math.sin(performance.now() / 570)), 22) * 0.2;
    } else if (st === "broken") {
      this.acc.smoke += dt * 2.2;
      while (this.acc.smoke > 1) { this.acc.smoke -= 1; if (Math.sin(this.t * 1.6) > -0.2) this.puff(); }
      p.ember = 0.26 + Math.sin(this.t * 3) * 0.1;
      if (this.nextMove <= 0) { this.add("rise", { a: 0.4, d: 0.9 }); this.burst("spark", 2, { y: 0.4, speed: 2 }); this.nextMove = rnd(1.4, 3.2); } // it still tries
    }
    if (p.sheen > -8) { p.sheen += dt * 0.7; if (p.sheen > 1.2) p.sheen = -9; }
  };

  Flame.prototype.runScene = function (dt) {
    const s = this.scene, ov = this.ov, p = this.p;
    s.t += dt;
    const t = s.t;
    if (this.once("__end", s.dur)) { const r = s.resolve; r(); return; }
    const k = s.kind, tr = TIER[this.tier];
    const leap = (a, d, dir, sp2) => this.add("hop", { a: a, d: d, dir: dir || 0, s: sp2 || 0 });
    if (k === "extend") {
      if (t < 0.5) { ov.h = lerp(0.72, 0.52, ease(t / 0.5)); ov.w = 1.14; ov.energy = 0.3; ov.dim = lerp(0.72, 0.2, t / 0.5); ov.lit = false; ov.shiver = 0.5 + t * 1.2; if (this.every("s", 0.02, dt)) this.burst("gather", 1); }
      else ov.lit = true;
      if (this.once("launch", 0.46)) { leap(1.25, 1.15); this.add("swirl", { a: 1, d: 1.3 }); }
      if (this.once("sparks", 0.72)) { p.glow = 0.26; this.burst("spark", 11, { speed: 4.8 }); this.burst("ember", 12); }
      if (t >= 0.5 && t < 1.3) { ov.h = 1.28; ov.w = 0.92; ov.energy = 1.3; ov.tempo = 1.3; }
      if (this.once("d1", 1.7)) leap(0.72, 0.95, -1, 0.34);
      if (this.once("d2", 2.4)) leap(0.82, 0.95, 1, 0.38);
      if (this.once("d3", 3.05)) this.add("curl", { a: 0.8, d: 1.1, dir: coin() });
      if (t >= 1.3) { ov.lively = true; ov.energy = 1.15; ov.tempo = 1.15; }
    } else if (k === "milestone") {
      const lv = this.tierNext || 0, end = s.dur;
      ov.lit = true;
      if (t < 0.7) { ov.h = lerp(0.96, 0.54, ease(t / 0.7)); ov.w = 1.14; ov.energy = 0.3; ov.shiver = 0.4 + t * 0.6; if (this.every("s", 0.012, dt)) this.burst("gather", 2); }
      if (this.once("l1", 0.62)) { leap(1.15, 1.1); this.add("swirl", { a: 1, d: 1.2 }); }
      if (this.once("f1", 0.9)) { p.glow = 0.26; this.burst("spark", 12, { speed: 4.8 }); }
      if (t >= 0.7 && t < 1.25) { ov.h = 1.28; ov.w = 0.92; ov.energy = 1.3; ov.tempo = 1.35; ov.gold = 0.5; }
      if (t >= 1.25 && t < 1.85) { ov.h = lerp(1.15, 0.56, ease(seg(1.25, 1.85, t))); ov.w = 1.12; ov.gold = lerp(0.5, 0.75, seg(1.25, 1.85, t)); ov.energy = 0.5; ov.shiver = 0.5; if (t > 1.5 && this.every("s", 0.012, dt)) this.burst("gather", 2); }
      if (this.once("l2", 1.78)) { leap(1.2, 1.25); this.add("swirl", { a: 1.2, d: 1.5 }); }
      if (this.once("f2", 2.08)) { p.glow = 0.3; this.burst("spark", 20 + lv * 3, { speed: 5.6 }); this.burst("ember", 26); }
      if (t >= 1.85 && t < 2.6) { ov.h = 1.3; ov.w = 0.94; ov.energy = 1.4; ov.gold = 1; ov.tempo = 1.4; }
      if (t >= 2.6 && t < end - 1.2) { ov.h = 1.28 + Math.sin(t * 4.2) * 0.04; ov.w = 1.02; ov.gold = 1; ov.tempo = 1.25; ov.energy = 1.3; ov.lively = true; if (this.every("c", 0.16, dt)) this.burst("spark", 1, { speed: 4.6 }); }
      if (this.once("l3", 3.6) && lv >= 2) { leap(0.9, 1, coin(), 0.3); this.burst("ember", 18); }
      if (t >= end - 1.2) { const q = seg(end - 1.2, end, t); ov.gold = lerp(1, TIER[lv].gold, q); ov.h = lerp(1.28, TIER[lv].h, ease(q)); ov.lively = true; ov.energy = 1.05; }
      if (t >= end - 0.05 && this.tierNext !== undefined) this.tier = this.tierNext;
    } else if (k === "freeze") {
      if (t < 0.9) { ov.lit = true; ov.energy = 1.25; ov.tempo = lerp(1, 1.5, t / 0.9); ov.lively = true; ov.frost = 0; ov.ember = 0; ov.shiver = seg(0.15, 0.9, t) * 1.1; }
      else {
        // Frost climbs from the feet; the higher it gets the slower the fire goes, until it stops mid-move.
        const q = seg(0.9, 3.4, t);
        ov.frost = Math.pow(q, 0.82); ov.tempo = 1.1 * (1 - ease(seg(0.3, 0.98, q))); ov.tempoRate = 30; ov.energy = 1.05; ov.h = 1.08; ov.w = 1; ov.ember = 0.1; ov.lit = true; ov.shiver = (1 - q) * 0.6;
      }
      if (this.once("last", 1.3)) { this.add("sway", { a: 0.55, d: 1.7, dir: coin() }); this.add("rise", { a: 0.2, d: 1.8 }); this.addLick({ a: 0.7, d: 1.8 }); } // caught in the middle of one last move
      if (this.once("set", 3.4)) p.sheen = 0;
      if (t >= 3.4) { ov.frost = 1; ov.tempo = 0; ov.tempoRate = 30; ov.energy = 1.05; ov.ember = 0.08 + Math.pow(Math.max(0, Math.sin((t - 3.9) * 3)), 8) * 0.34; }
      if (p.sheen > -8) { p.sheen += dt * 0.7; if (p.sheen > 1.2) p.sheen = -9; }
    } else if (k === "thaw") {
      if (t < 1.5) {
        // Three heartbeats from inside; each one spreads the cracks.
        const beats = [0.28, 0.76, 1.22]; let e = 0.14;
        beats.forEach((b, i) => { const x = t - b; if (x >= 0) e = Math.max(e, (0.42 + i * 0.26) * Math.exp(-x * 5)); });
        ov.ember = Math.min(1, Math.max(e, 0.16 + 0.14 * beats.filter((b) => t > b).length)); ov.frost = 1; ov.tempo = 0; ov.tempoRate = 40; ov.energy = 0.9; ov.crack = beats.reduce((c, b) => c + ease(seg(b, b + 0.2, t)), 0) / 3; // each beat opens its cracks, growing
        ov.shiver = t > 0.9 ? 0.6 : 0;
      }
      if (this.once("shatter", 1.5)) { p.glow = 0.3; this.burst("shard", 20); this.burst("spark", 6, { speed: 4.4 }); this.burst("drip", 10); leap(1.1, 1.1); this.add("swirl", { a: 1, d: 1.3 }); }
      if (t >= 1.5) {
        const q = seg(1.5, 4.2, t);
        ov.lit = true; ov.frost = 1 - ease(seg(1.5, 1.75, t)); ov.ember = 0; ov.tempo = lerp(1.4, 1, q); ov.tempoRate = 16; ov.energy = 1.2; ov.lively = t > 2;
        ov.h = t < 1.9 ? 1.26 : lerp(1.15, tr.h, ease(q));
        if (this.once("shake", 2.5)) this.add("shimmy", { a: 0.26, d: 0.9 }); // shakes itself dry
        if (t < 3 && this.every("d", 0.12, dt)) this.burst("drip", 2);
      }
    } else if (k === "break") {
      const tryAt = (a, b, from, to) => lerp(from, to, ease(seg(a, b, t)));
      ov.tempo = t < 3.4 ? 1.2 : 0.5;
      if (t < 0.6) { ov.h = tryAt(0, 0.6, 1, 0.52); ov.w = 0.96; ov.energy = 0.9; ov.lit = true; ov.dim = 0.2; }
      else if (t < 1.1) { ov.h = tryAt(0.6, 1.1, 0.52, 0.92); ov.w = 0.9; ov.energy = 1; ov.dim = 0.25; }
      else if (t < 1.8) { ov.h = tryAt(1.1, 1.8, 0.92, 0.38); ov.w = 0.82; ov.ash = seg(1.2, 1.8, t) * 0.3; ov.dim = 0.45; ov.energy = 0.6; }
      else if (t < 2.3) { ov.h = tryAt(1.8, 2.3, 0.38, 0.62); ov.w = 0.76; ov.ash = 0.3; ov.dim = 0.55; ov.energy = 0.65; }
      else if (t < 3.4) { ov.h = tryAt(2.3, 3.4, 0.62, 0.26); ov.w = 0.68; ov.ash = lerp(0.3, 1, seg(2.3, 3.4, t)); ov.ember = 0.8; ov.energy = 0.3; }
      else { ov.h = 0.3; ov.w = 0.62; ov.ash = 1; ov.ember = lerp(0.9, 0.3, seg(3.4, 5.4, t)); ov.energy = 0.08; }
      if (this.once("t1", 0.62)) this.burst("spark", 7, { speed: 2.6 });
      if (this.once("t2", 1.82)) this.burst("spark", 5, { speed: 2.2 });
      if (this.once("out", 3.4)) this.puff(true);
      if (t > 3.4 && this.every("p", 0.24, dt)) this.puff(t < 4.2);
    } else if (k === "relight") {
      if (t < 0.9) { ov.h = 0.3; ov.w = 0.62; ov.ash = 1; ov.tempo = 0.5; ov.energy = 0.1; ov.ember = 0.3 + 0.7 * ease(t / 0.9) * (0.7 + 0.3 * Math.sin(t * 22)); }
      if (this.once("catch", 0.9)) this.burst("spark", 10, { y: 0.4, speed: 3 });
      if (t >= 0.9 && t < 1.5) { const q = seg(0.9, 1.5, t); ov.ash = lerp(0.9, 0.1, q); ov.h = lerp(0.3, 0.56, q); ov.w = 0.76; ov.ember = lerp(0.9, 0, q); ov.tempo = 1.25; ov.energy = 0.7; ov.dim = 0.3; }
      if (t >= 1.5 && t < 2.3) { ov.ash = 0; ov.lit = true; const q = seg(1.5, 2.3, t); ov.h = 0.56 + q * 0.34; ov.tempo = 1.25; ov.w = lerp(0.8, 0.98, q); ov.ember = 0; ov.energy = 1; }
      if (this.once("hop1", 1.6)) leap(0.6, 0.9, 1, 0.22);
      if (this.once("up", 2.18)) { leap(1.15, 1.1); this.add("swirl", { a: 1, d: 1.2 }); }
      if (this.once("sp", 2.4)) { p.glow = 0.24; this.burst("spark", 10, { speed: 4.6 }); this.burst("ember", 10); }
      if (t >= 2.3) { const q = seg(2.3, 3.8, t); ov.lit = true; ov.ash = 0; ov.ember = 0; ov.h = lerp(1.24, tr.h, ease(q)); ov.w = lerp(0.94, tr.w, ease(q)); ov.tempo = lerp(1.25, 1, q); ov.energy = 1.1; ov.lively = true; }
    }
  };

  // Draws the frame.
  Flame.prototype.render = function () {
    if (this.dead) return;
    const cv = this.cv, full = Math.round(this.S * this.dpr);
    if (cv.width !== full) { cv.width = full; cv.height = full; }
    const x = this.x, f = this.snap(), cx = this.S / 2;
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.S, this.S);
    f.pal = palette(this.p); f.ice = palette(this.p, true);
    if (this.parts.length) this.drawParts(x, cx, true);
    drawFire(x, f, cx, this.ground, this.U);
    if (this.parts.length) this.drawParts(x, cx, false);
  };
  Flame.prototype.drawParts = function (x, cx, behind) {
    const U = this.U, gy = this.ground, X = (u) => cx + u * U, Y = (v) => gy - v * U;
    this.parts.forEach((q) => {
      if ((q.k === "vapor") !== behind) return;
      const k = q.age / q.life, f = 1 - k;
      if (q.k === "spark") { const r = q.r * U * (0.5 + f * 0.5), v = Math.hypot(q.vx, q.vy) || 1, len = clamp(v * 0.05, 0.03, 0.2) * U, dx = (q.vx / v) * len, dy = -(q.vy / v) * len; x.globalAlpha = Math.min(1, f * 2.4); x.strokeStyle = q.col; x.lineWidth = r * 1.5; x.lineCap = "round"; x.beginPath(); x.moveTo(X(q.x), Y(q.y)); x.lineTo(X(q.x) - dx, Y(q.y) - dy); x.stroke(); }
      else if (q.k === "ember") { x.globalAlpha = Math.min(1, f * 2.2) * Math.min(1, k * 8); x.fillStyle = q.col; x.beginPath(); x.arc(X(q.x), Y(q.y), q.r * U * (0.5 + f * 0.5), 0, TAU); x.fill(); }
      else if (q.k === "gather") { const c = 1 - Math.pow(1 - k, 3); x.globalAlpha = Math.min(1, k * 4) * (1 - k * k); x.fillStyle = q.col; x.beginPath(); x.arc(X(lerp(q.x0, 0, c)), Y(lerp(q.y0, 0.7, c)), q.r * U, 0, TAU); x.fill(); }
      else if (q.k === "smoke") { const r = q.r * U; x.globalAlpha = Math.min(1, f * 1.5) * Math.min(1, k * 5) * 0.75; x.fillStyle = "#CFC9E2"; x.beginPath(); x.arc(X(q.x), Y(q.y), r, 0, TAU); x.arc(X(q.x) + r * 0.78, Y(q.y) + r * 0.22, r * 0.7, 0, TAU); x.arc(X(q.x) - r * 0.78, Y(q.y) + r * 0.26, r * 0.66, 0, TAU); x.fill(); }
      else if (q.k === "vapor") { const r = q.r * U; x.globalAlpha = bump(k) * 0.3; x.fillStyle = "#D4ECFF"; x.beginPath(); x.ellipse(X(q.x), Y(q.y), r * 1.4, r * 0.62, 0, 0, TAU); x.fill(); }
      else if (q.k === "shard") { x.save(); x.globalAlpha = Math.min(1, f * 3); x.translate(X(q.x), Y(q.y)); x.rotate(q.rot); x.beginPath(); q.pts.forEach((pt, i) => { if (i) x.lineTo(pt[0] * U, pt[1] * U); else x.moveTo(pt[0] * U, pt[1] * U); }); x.closePath(); x.fillStyle = "#CFEBFF"; x.fill(); x.lineWidth = Math.max(1, U * 0.03); x.strokeStyle = "#5FA8E8"; x.stroke(); x.restore(); }
      else if (q.k === "drip") { x.globalAlpha = Math.min(1, f * 3); x.fillStyle = "#7CC4F4"; const r = q.r * U; x.beginPath(); x.ellipse(X(q.x), Y(q.y), r * 0.8, r * 1.3, 0, 0, TAU); x.fill(); }
    });
    x.globalAlpha = 1;
  };

  // ---- pictures for small places, and for the share card --------------------------------------
  function restPose(state, tier) {
    const st = MOOD[state] ? state : "lit", m = MOOD[st], tr = TIER[tier || 0], lit = st === "lit", E = lit ? 1 : 0.4;
    const P = { T: 12.4, y: 0, x: 0, tx: 0, tl: lit ? 0.12 : 0.04, tc: lit ? 0.22 : 0.08, H: m.h * (lit ? tr.h : 1), W: m.w * (lit ? tr.w : 1), lean: lit ? 0.12 : 0.04, curl: lit ? 0.22 : 0.08, a1: 0.11 * E, a2: 0.05 * E, s1: 1.1, s2: 2.6, rip: 0.02, licks: [], lickK: 0 };
    const p = { dim: m.dim, gold: lit ? tr.gold : 0, ash: m.ash, glow: 0 };
    return { P: P, lag: LAYERS.map(() => P), wisps: [], ash: m.ash, ember: m.ember, frost: m.frost, sheen: -9, crack: 0, pal: palette(p), ice: palette(p, true) };
  }
  function icon(state, size, tier) {
    const box = document.createElement("span"), w = Math.round(size * 0.84), hh = Math.round(size);
    box.className = "ru-flame ru-flame-ico";
    box.dataset.state = state;
    box.style.width = w + "px";
    box.style.height = hh + "px";
    box.setAttribute("aria-hidden", "true");
    const c = document.createElement("canvas"), dpr = Math.min(root.devicePixelRatio || 1, 2);
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(hh * dpr); c.style.width = w + "px"; c.style.height = hh + "px"; c.style.display = "block";
    const x = c.getContext("2d");
    if (x) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const f = restPose(state, tier), U = hh / (Math.max(f.P.H, 1) * LEN + CAP + 0.36);
      drawFire(x, f, w / 2, hh - U * 0.2, U, { icon: true });
    }
    box.appendChild(c);
    return { el: box, set: () => {}, tap: () => {}, destroy: () => {} };
  }
  async function paint(ctx, cx, baseY, h, state, tier) {
    const f = restPose(state || "lit", tier || 0);
    ctx.save();
    drawFire(ctx, f, cx, baseY, h / 2.6);
    ctx.restore();
    return true;
  }

  T.Flame = {
    create: (o) => new Flame(o),
    icon: icon,
    paint: paint,
    tierOf: tierOf,
    available: () => true,
    // When the number should roll and the week should fill, per moment (ms from the start).
    BEATS: { extend: [600, 1050], first: [600, 1050], milestone: [1950, 2450], thaw: [1700, 2300], relight: [2350, 2750], freeze: [3400, 3400] }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* Skala — the rest of the game (his final decisions, 8 Nov 2026). Load after ui.js.
 *
 *   Three ways to play the one game (the home picks one; a category tap starts it at once):
 *   Classic (in ui.js), Rush: 60 seconds to place as many as you can, a wrong one costs 3
 *   seconds; Higher (his "this or that", renamed 9 Nov 2026): two at a time, tap the higher
 *   one, one wrong and it's over.
 *   Friends (a tab): Settle it (everyone ranks the same list) and Know me (friends
 *     guess your order). He said both get repurposed later; for now they are as tried.
 *   Links: today's puzzle opens straight into it; a friend's Rush, Higher,
 *     Know me or debate opens on it.
 *   The server (Supabase, or the Mac's stand-in tools/dev-cloud.mjs, same calls):
 *     Settle it's debates, saved progress for players who choose to sign in (never a
 *     wall), and anonymous counts. The game plays without it; only Settle it,
 *     signing in and the counts need it.
 * Text from players and decks is only ever set with textContent. */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._) throw new Error("Skala: load ui.js before more.js");
  const { App, h, icon, plural, label, pageHead, PATH, LEVEL_NAMES, LEVEL_TEXT, buzz, tx, tnw, rich, refill } = T._;
  const I = root.TriviwI18n;

  const ICON = {
    classic: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6",
    rush: "M12 8v4.5l3 1.8M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM10 2h4",
    tot: "M3 6h7v12H3zM14 6h7v12h-7z",
    settle: "M4 6h10M4 12h16M4 18h7M17 15l3 3-3 3",
    knowme: "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6"
  };
  const RUSH_TIME = 60, RUSH_PENALTY = 5, RUSH_RUN = 3, RUSH_BONUS = 2;
  const KNOWN_MAX = { easy: 1, normal: 2, hard: 3 };

  // ---- small helpers -------------------------------------------------------------

  const ord = (k) => I.ord(k);
  const names = (list) => I.list(list);
  const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
  function shuffle(list, rand) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const tickRow = (list) => list.map((x) => (x ? "\u{1F7E9}" : "\u{1F7E5}")).join("");
  function squares(list) {
    return h("div", { class: "ru-sq-row", role: "img", "aria-label": tx("{a} right, {b} wrong", { a: list.filter(Boolean).length, b: list.filter((x) => !x).length }) },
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
  App.prototype.shareText = async function (text, link0, btn, kind) {
    const [link, ref] = this.tagLink(link0);
    // Counted once it goes: shared, or copied. A share sheet closed unsent counts nothing (his analytics, 11 Nov 2026).
    const went = () => this.note("share", null, kind || this.mode, null, { ref: ref });
    const all = text + (link ? "\n" + link : ""), old = btn ? btn.textContent : "";
    const show = (words) => { if (!btn) return; btn.textContent = words; setTimeout(() => { btn.textContent = old; }, 2000); };
    if (root.TriviwNative && root.TriviwNative.on) { try { await root.TriviwNative.share(text, link); went(); return; } catch (e) { if (e && /cancel/i.test(e.message || "")) return; } }
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) { await navigator.share({ text: all }); went(); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const copied = await copyText(all);
    if (copied) went();
    show(copied ? tx("Copied") : tx("Couldn't copy"));
  };

  App.prototype.linkWith = function (params) {
    const base = this.shareLink();
    if (!base) return "";
    const u = new URL(base);
    for (const k in params) if (params[k] !== null && params[k] !== undefined && params[k] !== "") u.searchParams.set(k, params[k]);
    if (I.lang !== "en") u.searchParams.set("hl", I.lang); // so the link's preview speaks the sender's language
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
  App.prototype.leave = function () { this.stopX(); baseLeave.call(this); };
  App.prototype.start = function (deck, daily, opts) {
    this.stopX();
    if (!(opts && (opts.room || opts.mode === "tour")) && this.dropRoom) this.dropRoom();
    return baseStart.apply(this, arguments);
  };
  // `again`: the same screen drawn anew (its clock keeps running).
  App.prototype.xScreen = function (state, kids, again) {
    if (this.el.dataset.paged !== undefined) this.from = this.el.dataset.state;
    this.pageNow = { state: state, tab: null };
    if (this.armBack) this.armBack();
    if (again) this.clearLayers(); else this.leave();
    this.skin("tot");
    this.el.dataset.state = state;
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    const box = h("div", { class: "ru-x ru-x-" + state }, kids);
    this.screen.replaceChildren(box);
    return box;
  };
  // Classic's game header: Exit, the name and level, and what's counting on the right.
  /* His pick A, 10 Nov 2026: Higher made easy to film. A clean upright screen: the score big at the top, the two cards,
   * the web address at the bottom, the buttons faint. Turned on and off in Higher's settings. */
  // The address people type to find the game, as it reads on a screen: "playskala.vercel.app" (Skala's own address since
  // 11 Nov 2026). No https://, and no /go (the live site's shared links pass through it).
  const SITE = "https://playskala.vercel.app/";
  const siteName = (link) => {
    try { const u = new URL(link || root.SKALA_HOME || SITE); return u.host + u.pathname.replace(/\/(go|index\.html)?$/, ""); }
    catch (e) { return new URL(SITE).host; }
  };
  T.siteName = siteName;
  App.prototype.siteName = function () { return siteName(this.shareLink()); };
  App.prototype.setFilm = function (on) { this.st.set("film", !!on); this.el.dataset.film = String(!!on); };
  App.prototype.xHead = function (title, lvl, right, deckId) {
    return h("div", { class: "ru-info ru-xinfo" }, h("div", { class: "ru-bar" },
      h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": tx("Exit"), title: tx("Exit"), onclick: () => { if (this.roomQuit) this.roomQuit(); this.goBack(); } }, icon(T._.CROSS, 22, "currentColor", 3)),
      h("div", { class: "ru-titlebox" }, deckId ? h("span", { class: "ru-gameart", "aria-hidden": "true" }, T._.win(deckId, 62)) : null, h("h2", { class: "ru-title", text: title }),
        null),
      this.helpButtons(() => this.higherHelp())));
  };
  /* His note, 10 Nov 2026: "the top line is too crowded ... shift some elements from the top line to a second strip just
   * below the top". The top keeps Exit, the category and the buttons; the strip under it has the difficulty, your best
   * and the count. */
  App.prototype.xStrip = function (lvl, best, right) {
    return h("div", { class: "ru-xstrip" },
      lvl ? h("span", { class: "lvl", role: "img", "aria-label": tx("Difficulty: {level}", { level: LEVEL_NAMES[lvl] }) }, T._.levelBars(lvl), h("span", { text: LEVEL_NAMES[lvl] })) : null,
      best ? h("span", { class: "best", text: tx("best {n}", { n: best }) }) : null,
      right || null);
  };
  App.prototype.higherHelp = function () {
    const wide = this.el.clientWidth >= 900;
    const step = (n, words) => h("li", null, h("span", { class: "ru-num", text: String(n) }), h("span", { text: words }));
    const got = h("button", { class: "ru-btn", type: "button", text: tx("Got it"), onclick: () => close() });
    const card = h("div", { class: "ru-hints-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-hints-title" },
      h("h2", { id: "ru-hints-title", text: tx("How to play") }),
      h("ol", null, step(1, wide ? tx("Click the higher one") : tx("Tap the higher one")), step(2, tx("A wrong one costs 5 seconds")), step(3, tx("3 right in a row adds 2 seconds"))),
      wide ? h("p", { class: "ru-keys", text: tx("Keys: 1 or 2, or the arrows") }) : null,
      got);
    const close = this.overlay(card, null, false);
    got.focus({ preventScroll: true });
  };
  // Classic's end panel: a drawing, the score, a line, the marks, Play again, Challenge, Home.
  App.prototype.endPanel = function (o) {
    const button = (cls, words, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: words, "data-act": act, onclick: fn });
    const panel = h("section", { class: "ru-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      h("div", { class: "ru-end-head" },
        h("div", { class: "ru-end-art", "data-art": o.art }, T._.endArt(o.art)),
        h("div", null, h("h2", { id: "ru-end-title", text: o.title }), o.sub ? h("p", { class: "ru-end-sub", text: o.sub }) : null)),
      o.marks && o.marks.length ? T._.marks(o.marks.slice(0, 40)) : null,
      o.lesson || null,
      h("div", { class: "ru-actions" },
        button(" ru-btn-primary", tx("Play again"), "again", o.again),
        h("div", { class: "ru-actions-row" }, o.share ? button("", o.share[0], "send", o.share[1]) : null, button("", tx("Home"), "home", () => this.home()))),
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

  // A friend's score, when the link carried one.
  function beatLine(score, given, what) {
    if (given === null || given === undefined) return null;
    return score > given ? tx("You beat your friend's {n}!", { n: given }) : score === given ? tx("A tie with your friend on {n}", { n: given }) : tx("Your friend got {n}", { n: given });
  }

  // A tile placed in a friends' room: the others see it.
  App.prototype.onPlaced = function () { if (this.roomTouched) this.roomTouched(); };

  // ---- Rush (his words, 11 Nov 2026: "Only two modes. Classic and Rush ... this third mode with timer will be rush") ----

  /* Two things: tap the higher one, as many as you can in 60 seconds. The clock starts at your first tap and stops while
   * an answer shows, so seeing it never costs time. A wrong pick costs 5 seconds (at 3, tapping fast at random scored as
   * well as thinking, in a simulation of both); every 3 right in a row gives 2 back. Pairs start far apart in their
   * category and get closer as the run grows; a miss starts them far apart again. How far apart is counted in places,
   * not by how big the numbers are, so years and temperatures work too. A seed gives a friend the same pairs. */
  App.prototype.tot = function (o) {
    if (this.coachInit) this.coachInit();
    o = o || {};
    const deck0 = o.deck || null, lvl = E.LEVELS[o.level] ? o.level : this.level();
    this.playLvl = lvl; // its screens wear this difficulty's colour
    if (!o.room && this.dropRoom) this.dropRoom();
    const seed = o.seed || newSeed(), scope = deck0 ? deck0.id : "all", given = o.beat === undefined || o.beat === null ? null : o.beat;
    const rand = E.rng(seed), best0 = this.st.get("rush2:best:" + lvl + ":" + scope, 0);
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
    let right = 0, run = 0, busy = false, firstDone = false, drawn = false, lastMiss = null, done = false;
    let left = RUSH_TIME * 1000, since = 0, lastTick = 0, bar = null;
    const marks = [], pairs = [], token = {}, seen = new Set();
    const timeLeft = () => Math.max(0, left - (since ? performance.now() - since : 0));
    const pair = () => {
      for (let tries = 0; tries < 60; tries++) {
        const deck = deck0 || this.decks[Math.floor(rand() * this.decks.length)];
        const p = poolOf(deck), want = Math.max(1, Math.round(apart(start + run) * p.length));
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
    // The clock: a thick bar that drains in tenths (his pick B, 9 Nov 2026), red under 10 seconds, ticking under 5; three
    // dots count the run, the third pays out.
    const clock = () => h("div", { class: "ru-rushbar", role: "timer", "aria-label": tx("Time left"), "data-low": String(timeLeft() < 10000) },
      h("i", { style: "width:" + Math.min(100, 100 * timeLeft() / (RUSH_TIME * 1000)).toFixed(2) + "%" }), h("span", { class: "t", text: I.dec1(Math.floor(timeLeft() / 100) / 10) }),
      h("span", { class: "pips", "aria-hidden": "true" }, Array.from({ length: RUSH_RUN }, (_, i) => h("b", { "data-on": String(i < run % RUSH_RUN) }))));
    const draw = () => {
      if (!bar || !bar.isConnected) return;
      const ms = timeLeft(), sec = Math.ceil(ms / 1000);
      bar.querySelector("i").style.width = Math.min(100, 100 * ms / (RUSH_TIME * 1000)).toFixed(2) + "%";
      bar.querySelector(".t").textContent = I.dec1(Math.floor(ms / 100) / 10);
      bar.dataset.low = String(ms < 10000);
      bar.querySelectorAll(".pips b").forEach((b, i) => { b.dataset.on = String(i < run % RUSH_RUN); });
      if (since && ms > 0 && sec <= 5 && sec !== lastTick) { lastTick = sec; this.sfx("hurry"); buzz(8); }
    };
    const flash = (cls, words) => { if (!bar) return; const m = h("span", { class: cls, text: words, "aria-hidden": "true" }); bar.append(m); setTimeout(() => m.remove(), 900); };
    const show = () => {
      if (this.xRun !== token) return;
      const { deck, a, b } = pair();
      const fmt = (c) => E.format(c.value, deck.format);
      const card = (c, other) => h("button", { class: "ru-x-pick", type: "button", "data-card": c.id, onclick: (e) => pickOne(c, other, e.currentTarget, A, B) },
        h("b", { text: c.label }), c.detail ? h("small", { text: c.detail }) : null, h("span", { class: "val", "data-v": fmt(c) }));
      const A = card(a, b), B = card(b, a);
      bar = clock();
      // Classic's header and strip (his rule: similar games look the same); the clock and the two cards are the difference.
      this.xScreen("tot", [
        this.xHead(deck0 ? deck0.name : deck.name, lvl, null, deck.id),
        this.xStrip(lvl, best0, h("div", { class: "ru-streak" }, rich("{n} right", { n: h("b", { text: String(right) }) }))),
        bar,
        // Film mode only (hidden otherwise): the score big at the top and the address at the bottom of the screen.
        h("div", { class: "ru-filmscore", "aria-hidden": "true" }, rich("{n} right", { n: h("b", { text: String(right) }) })),
        o.room && this.roomStrip ? this.roomStrip() : null,
        given !== null && !marks.length ? h("div", { class: "ru-x-banner", text: tx("Your friend got {n}", { n: given }) }) : null,
        h("div", { class: "ru-x-q" }, h("h1", { text: T._.sayLines(deck.id).q || (deck.top || tx("Higher")) + "?" }),
          // A first Rush: its rules, under the question, until the first tap (the clock waits for it). Once.
          !firstDone && this.coachDue("rush") ? h("p", { class: "ru-x-rules", "aria-live": "polite" }, h("span", { text: tx("A wrong one costs 5 seconds") }), h("span", { text: tx("3 right in a row adds 2 seconds") })) : null),
        h("div", { class: "ru-x-pair" }, A, h("span", { class: "ru-x-or", text: tx("or") }), B),
        h("p", { class: "ru-filmurl", "aria-hidden": "true", text: this.siteName() })
      ], drawn);
      if (!this.xKeys) { this.xKeys = (e) => { if (this.el.dataset.state !== "tot" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const first = e.key === "1" || e.key === "ArrowLeft" || e.key === "ArrowUp", second = e.key === "2" || e.key === "ArrowRight" || e.key === "ArrowDown"; if (!first && !second) return; const picks = this.el.querySelectorAll(".ru-x-pick"); if (picks.length === 2 && !picks[0].disabled) { e.preventDefault(); picks[first ? 0 : 1].click(); } }; document.addEventListener("keydown", this.xKeys); }
      this.xDeck = deck;
      drawn = true;
      this.xRun = token;
      if (firstDone) since = performance.now(); // the clock runs again
    };
    const pickOne = (c, other, el, A, B) => {
      if (busy || done || this.xRun !== token) return;
      busy = true;
      if (!firstDone) {
        firstDone = true; this.note("play", "rush", scope);
        if (this.coachDue("rush")) { this.coachSeen("rush"); const r = this.el.querySelector(".ru-x-rules"); if (r) r.classList.add("out"); }
        clearInterval(this.xTimer); this.xTimer = setInterval(() => { if (this.xRun !== token) return; draw(); if (since && timeLeft() <= 0 && !busy) end(); }, 50);
      } else { left -= performance.now() - since; }
      since = 0; // stopped while the answer shows
      const ok = c.value > other.value;
      pairs.push([c.id, other.id, ok ? 1 : 0]); // for History: what was picked, against what
      [A, B].forEach((x) => { const v = x.querySelector(".val"); v.textContent = v.dataset.v; x.disabled = true; x.classList.add("shown"); });
      (ok ? el : el === A ? B : A).classList.add("win");
      if (!ok) el.classList.add("lose");
      marks.push(ok);
      if (ok) {
        right++; run++;
        if (run % RUSH_RUN === 0) {
          left += RUSH_BONUS * 1000; flash("ru-plus", tx("+{n} s", { n: RUSH_BONUS }));
          if (this.soundOn && this.soundOn()) { this.tone(880, 90, 0.05, "triangle"); this.tone(1318, 150, 0.05, "triangle", null, 0.08); }
          buzz([12, 30, 18]); this.say(tx("+{n} s", { n: RUSH_BONUS }));
        } else { this.sfx("right"); buzz(18); }
      } else {
        run = 0; left -= RUSH_PENALTY * 1000; flash("ru-minus", tx("−{n} s", { n: RUSH_PENALTY }));
        lastMiss = { deck: this.xDeck, picked: c, higher: other };
        this.sfx("wrong"); buzz([30, 40, 30]);
      }
      draw();
      const strong = this.el.querySelector(".ru-xstrip .ru-streak b"), film = this.el.querySelector(".ru-filmscore b");
      if (strong) strong.textContent = String(right);
      if (film) film.textContent = String(right);
      if (o.room) { o.room.live = right; o.room.liveTiles = marks.length; o.room.liveMarks = marks; if (this.roomTouched) this.roomTouched(); }
      this.countTile(ok, marks.length === 1);
      this.say(ok ? tx("Right") : tx("Wrong, {x} is higher", { x: other.label }));
      this.xWait = setTimeout(() => { busy = false; if (this.xRun !== token) return; if (left <= 0) end(); else show(); }, ok ? 450 : 1100);
    };
    const end = () => {
      if (done) return;
      done = true;
      left = 0; since = 0; draw();
      this.stopX();
      this.el.dataset.state = "tot-end";
      if (this.histAdd) this.histAdd({ m: "rush", d: scope || "all", l: lvl, s: right, n: marks.length, r: right, b: !o.room && right > best0 ? 1 : 0, f: o.room ? 1 : 0, pr: pairs.slice(0, 80) });
      if (o.room && this.roomOver) { this.roomOver({ score: right, tiles: marks.length, marks: marks.slice(), board: false }); return; }
      const newBest = right > best0;
      if (newBest) this.st.set("rush2:best:" + lvl + ":" + scope, right);
      this.note("end", "rush", scope, right, { deck: scope && scope !== "all" ? scope : null, tiles: marks.length });
      if (newBest || (given !== null && right > given)) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
      if (this.gameDone) this.gameDone("rush");
      const words = beatLine(right, given) || (newBest && best0 ? tx("New best, up from {n}", { n: best0 }) : Math.max(best0, right) ? tx("Your best is {n}", { n: Math.max(best0, right) }) : "");
      const where = deck0 ? deck0.name : tx("Mix");
      const inTime = tx("{n} right in {s} seconds", { n: right, s: RUSH_TIME });
      const text = this.o.title + " · " + tx("Rush") + " · " + where + "\n" + inTime + "\n" + tickRow(marks.slice(0, 30));
      const link = this.linkWith({ rush: seed, s: right, cat: scope, lvl: lvl });
      // The pair that ended a run: a fact about one of them, when either has one (both numbers are on the cards above it).
      const lesson = lastMiss ? this.factLesson([lastMiss.higher, lastMiss.picked]) : null;
      this.endPanel({ title: tx("{n} right", { n: right }), sub: tx("In {s} seconds", { s: RUSH_TIME }) + (words ? " · " + words : ""), marks: marks, lesson: lesson,
        art: newBest || (given !== null && right > given) ? "trophy" : right >= 10 ? "medal" : "flag",
        again: () => this.tot({ deck: deck0, level: lvl }),
        share: [given !== null ? tx("Challenge back") : tx("Challenge"), (e) => this.shareText(text + "\n" + tx("Can you beat me?"), link, e.currentTarget, "rush")], mode: "rush" });
      this.say(inTime + (words ? ", " + words : ""));
    };
    this.stopX();
    this.xRun = token;
    this.xCtl = given === null && !o.room ? { level: lvl, placed: () => marks.length, again: (l) => { this.st.set("level", l); this.tot({ deck: deck0, level: l }); } } : null;
    show();
  };

  // ---- the move to Skala's own address -------------------------------------------------------

  /* His words, 11 Nov 2026: "triviw.vercel.app must keep working and send people to the new address ... (progress is saved
   * per address)". And later the same day: no one cares about the streak line yet; show "Triviw is now Skala" only to
   * people who played before, else nothing. So the old address asks nothing: it packs what this device saved after a #
   * (never sent to any server) and goes straight to the same link on the new address, which unpacks it, tidies the
   * address, and tells only someone who had played that the game has a new name. Off until the build knows the new
   * address (SKALA_HOME, written into config.js); the old addresses are in MOVE_FROM. */
  const MOVE_FROM = ["triviw.vercel.app"];
  const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
  // What a person would miss: streak, records, medals, notebook, settings, and the device's own random code (so the counts
  // see one device, not a new player). Not the long lists of tiles already seen.
  const carried = (k) => !/^(seen:|dailyMoves:|recent$)/.test(k);
  const played = (st) => { const s = st.get("stats", {}), k = st.get("streak", null); return (s.games || 0) > 0 || !!(k && (k.n || k.best)); };
  // An app installed from the old address belongs to that address: sent elsewhere, the phone shows the new one as a web
  // page in a browser bar (his note, 11 Nov 2026). So an installed app stays where it is, with its own progress.
  const asApp = () => { try { return !!((root.matchMedia && (root.matchMedia("(display-mode: standalone)").matches || root.matchMedia("(display-mode: minimal-ui)").matches)) || (root.navigator && root.navigator.standalone)); } catch (e) { return false; } };
  T.moveTarget = function () {
    const home = root.SKALA_HOME, from = root.SKALA_MOVE_FROM || MOVE_FROM;
    if (!home || !root.location || from.indexOf(location.hostname) < 0 || asApp()) return null;
    try { const to = new URL(home); return to.host === location.host ? null : to; } catch (e) { return null; }
  };
  App.prototype.moveOut = function () {
    const to = T.moveTarget();
    if (!to) return false;
    const data = {};
    this.st.keys("").forEach((k) => { if (carried(k)) data[k] = this.st.get(k, null); });
    const packed = Object.keys(data).length ? b64(JSON.stringify({ v: 1, d: data })) : "";
    location.replace(to.origin + "/" + location.search + (packed ? "#move=" + packed : ""));
    return true;
  };
  App.prototype.moveIn = function () {
    const m = /[#&]move=([A-Za-z0-9_-]+)/.exec(root.location ? location.hash : "");
    if (!m) return;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* the address stays as it was */ }
    let p;
    try { p = JSON.parse(unb64(m[1])); } catch (e) { return; }
    if (!p || p.v !== 1 || !p.d || typeof p.d !== "object") return;
    const fresh = !played(this.st), num = (v) => (typeof v === "number" ? v : 0);
    Object.keys(p.d).forEach((k) => {
      if (!carried(k)) return;
      const v = p.d[k], mine = this.st.get(k, null);
      if (fresh || mine === null) { this.st.set(k, v); return; }
      // Played here already: the better of the two, never less than either.
      if (/(^|:)best(:|$)|^best/.test(k) && typeof v === "number") this.st.set(k, Math.max(num(mine), v));
      else if (k === "streak" && v && (v.n || 0) > (mine.n || 0)) this.st.set(k, Object.assign({}, v, { best: Math.max(v.best || 0, mine.best || 0) }));
    });
    // Only someone who had played hears about the new name; a visitor who never played just carries on.
    const had = { get: (k, d) => (p.d[k] === undefined || p.d[k] === null ? d : p.d[k]) };
    this.moved = played(had) ? "played" : "visited";
  };

  // ---- the streak: days you played (his picks, 8 Nov 2026; finished 9 Nov) --------------------

  /* Any finished game keeps it (one a day is enough). A freeze arrives every 7 days, up to 2
   * waiting, and covers a missed day by itself. If a streak ends after a short miss, finishing
   * 3 games on the day you come back brings it back (Duolingo's "earn back": free, never sold).
   * Days are the player's own calendar days; a clock that runs backwards breaks nothing.
   * "Streak" is days and the fire; tiles right one after another are "in a row". */
  const MILESTONES = [7, 30, 50, 100, 200, 365, 500, 1000], FREEZE_EVERY = 7, FREEZE_MAX = 2, REPAIR_GAMES = 3;
  const pad2 = (n) => (n < 10 ? "0" : "") + n;
  const localDay = (d) => { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); };
  const dayNo = (x) => Math.round(Date.UTC(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10)) / 86400000);
  const dayOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
  const isMilestone = (n) => MILESTONES.indexOf(n) >= 0 || (n > 1000 && n % 365 === 0);
  const nextMilestone = (n) => MILESTONES.find((m) => m > n) || (Math.floor(n / 365) + 1) * 365;

  App.prototype.streak = function () {
    let s = this.st.get("streak", null), changed = false;
    if (!s || typeof s !== "object" || typeof s.n !== "number") {
      // The first time: the daily puzzle's days in a row carry over.
      s = { n: 0, last: null, best: 0, freezes: 0, played: [], frozen: [] };
      const dd = this.st.get("dailyDays", null);
      if (dd) { // nothing to keep yet otherwise
        // A puzzle finished a moment ago is the game being counted now, not a day already kept: it earns its fire.
        const gap = dd.last ? dayNo(localDay()) - dayNo(dd.last) : 99, doneNow = gap === 0;
        const n = (dd.n || 0) - (doneNow ? 1 : 0), last = doneNow ? dayOf(dayNo(dd.last) - 1) : dd.last;
        if (dd.last && n > 0 && gap <= 1) { s.n = n; s.last = last; s.played = [last]; }
        s.best = Math.max(doneNow && (dd.best || 0) <= (dd.n || 0) ? 0 : dd.best || 0, n);
        changed = true;
      }
    }
    const today = dayNo(localDay());
    // A chance to bring an ended streak back lasts until the end of the day it was offered.
    if (s.repair && s.repair.day !== localDay()) { delete s.repair; changed = true; }
    // Days missed since the last game: freezes cover them, or the streak ends.
    if (s.n > 0 && s.last && dayNo(s.last) < today - 1) {
      const missed = today - 1 - dayNo(s.last);
      if ((s.freezes || 0) >= missed) {
        for (let k = 1; k <= missed; k++) s.frozen = (s.frozen || []).concat([dayOf(dayNo(s.last) + k)]);
        s.freezes -= missed;
        s.last = dayOf(today - 1);
        s.notice = { kind: "frozen", days: missed, n: s.n, left: s.freezes };
      } else {
        if (s.n >= 2) s.notice = { kind: "lost", n: s.n, best: Math.max(s.best || 0, s.n) };
        // A short miss can be won back today; a long one can't.
        if (missed <= 2 && s.n >= 3) s.repair = { n: s.n, from: s.last, day: localDay(), games: 0 };
        s.n = 0;
      }
      s.frozen = (s.frozen || []).slice(-200);
      changed = true;
    }
    if (changed) this.st.set("streak", s);
    return s;
  };
  App.prototype.playedToday = function () { const s = this.streak(); return !!s.last && dayNo(s.last) >= dayNo(localDay()); };

  // A game finished: the day's first one keeps the streak, and gets its moment.
  App.prototype.gameDone = function () {
    const s = this.streak(), today = localDay();
    let m = null;
    if (s.repair && s.repair.day === today) {
      s.repair.games += 1;
      if (s.repair.games >= REPAIR_GAMES) {
        // Brought back: the missed days count as saved, and today counts too.
        const old = s.repair.n, gapFrom = dayNo(s.repair.from);
        for (let k = gapFrom + 1; k < dayNo(today); k++) s.frozen = (s.frozen || []).concat([dayOf(k)]);
        const from = s.n;
        s.n = old + 1; s.last = today; s.best = Math.max(s.best || 0, s.n);
        if ((s.played || []).indexOf(today) < 0) s.played = (s.played || []).concat([today]).slice(-400);
        delete s.repair;
        this.st.set("streak", s);
        m = { from: from, to: s.n, kind: "repaired", freeze: false, milestone: false, best: false };
      } else this.st.set("streak", s);
    }
    if (!m) {
      if (s.last && dayNo(s.last) >= dayNo(today)) {
        // Already counted today (or the clock went back): nothing to celebrate, unless a win-back is under way.
        this.syncStreak(s);
        if (s.repair && s.repair.games > 0) { clearTimeout(this.momentWait); this.momentWait = setTimeout(() => this.repairMoment(s.repair.games, s.repair.n), this.reduce ? 200 : 700); }
        return null;
      }
      const from = s.n, yesterday = dayOf(dayNo(today) - 1), prevBest = s.best || 0;
      const kind = from === 0 ? (prevBest > 0 ? "restart" : "first") : (s.frozen || []).indexOf(yesterday) >= 0 ? "thawed" : "extend";
      s.n += 1;
      s.last = today;
      s.best = Math.max(prevBest, s.n);
      s.played = (s.played || []).concat([today]).slice(-400);
      let freeze = false;
      if (s.n % FREEZE_EVERY === 0 && (s.freezes || 0) < FREEZE_MAX) { s.freezes = (s.freezes || 0) + 1; freeze = true; }
      this.st.set("streak", s);
      m = { from: from, to: s.n, kind: kind, freeze: freeze, milestone: isMilestone(s.n), best: s.n > prevBest && prevBest >= 3, repair: s.repair ? REPAIR_GAMES - s.repair.games : 0, oldN: s.repair ? s.repair.n : 0, prevBest: prevBest };
    }
    if (this.cloud && this.st.get("reminder", false)) this.cloud.rpc("reminder_played", { dev: this.dev(), day: today });
    this.note("streak", null, m.milestone ? "milestone" : m.kind === "repaired" ? "repaired" : null, m.to);
    this.syncStreak(s);
    if (this.nativeRemind) this.nativeRemind();
    clearTimeout(this.momentWait);
    this.momentWait = setTimeout(() => this.streakMoment(m), this.reduce ? 200 : 700);
    return m;
  };
  // The offline script reads this to word the evening reminder ("your 12-day streak").
  App.prototype.syncStreak = function (s) {
    try { if (root.caches) caches.open("triviw-meta").then((c) => c.put("/__streak", new Response(JSON.stringify({ n: s.n, last: s.last, best: s.best || 0, words: { streak: [tx("Your {n}-day streak is waiting", { n: "%n" }), tx("One game makes it {n}", { n: "%m" }), tx("A quick game keeps your {n}-day streak going", { n: "%n" })], start: [tx("Today's puzzle is waiting"), tx("One quick game today?"), tx("Eight tiles today, can you get them all?")] } }), { headers: { "Content-Type": "application/json" } }))).catch(() => {}); } catch (e) { /* no cache here */ }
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
  /* The last seven days, today at the right (his note, 10 Nov 2026: the row "does not look good or polished"; the pattern
   * apps like Duolingo use): the day's letter above a round mark, a tick for a day played, a snowflake for a day a freeze
   * kept, an empty ring for a day missed, and days kept one after another sitting in one soft band. */
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v17M4.6 7.75l14.8 8.5M4.6 16.25l14.8-8.5M9.6 4.8 12 7.2l2.4-2.4M9.6 19.2 12 16.8l2.4 2.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const weekMark = (kind) => { const i = h("i", { "aria-hidden": "true" }); if (kind !== "none") i.innerHTML = kind === "frozen" ? FLAKE : TICK; return i; };
  App.prototype.weekRow = function (fresh) {
    const s = this.streak(), today = dayNo(localDay()), played = new Set(s.played || []), frozen = new Set(s.frozen || []);
    const kindOf = (back) => { const day = dayOf(today - back); return played.has(day) && !(fresh && back === 0) ? "played" : frozen.has(day) ? "frozen" : "none"; };
    return h("div", { class: "ru-week", role: "img", "aria-label": tx("The last seven days") }, [6, 5, 4, 3, 2, 1, 0].map((back) => {
      const kind = fresh && back === 0 ? "played" : kindOf(back);
      const prev = back < 6 ? (fresh && back + 1 === 0 ? "played" : kindOf(back + 1)) : "none", next = back > 0 ? (fresh && back - 1 === 0 ? "played" : kindOf(back - 1)) : "none";
      return h("span", { class: "d", "data-kind": kind, "data-today": String(back === 0), "data-fresh": String(!!fresh && back === 0),
        "data-joinl": String(kind !== "none" && prev !== "none"), "data-joinr": String(kind !== "none" && next !== "none") },
        h("small", { text: I.weekday(new Date(Date.UTC(1970, 0, 1 + today - back)).getUTCDay()) }), weekMark(kind));
    }));
  };

  // What the moment says under the number.
  function momentWords(m, n) {
    if (m.kind === "repaired") return tx("Your streak is back");
    if (m.kind === "first") return tx("7 days makes it a habit");
    if (m.kind === "restart") return m.repair ? tx("Finish {games} today to bring back your {n}-day streak", { games: plural(m.repair, "more game", "more games"), n: m.oldN }) : tx("New streak, your best is {days}", { days: plural(m.prevBest, "day", "days") });
    if (m.milestone) return n === 7 ? tx("A whole week") : n === 30 ? tx("A whole month") : n === 365 ? tx("A whole year") : n === 100 ? tx("100 days, very few get here") : tx("{days} in a row", { days: plural(n, "day", "days") });
    if (m.best) return tx("Your longest streak yet");
    if (m.kind === "thawed") return tx("Your freeze kept it going");
    return tx("Come back tomorrow to make it {n}", { n: n + 1 });
  }

  App.prototype.streakMoment = function (m) {
    if (!m || this.el.querySelector(".ru-moment")) return;
    const big = m.milestone;
    const tier = T.Flame.tierOf(m.to), was = T.Flame.tierOf(Math.max(0, m.to - 1));
    // It starts as yesterday left it: asleep, frozen by a freeze, a grey ember, or (won back) lit.
    const start = m.kind === "restart" ? "broken" : m.kind === "thawed" ? "frozen" : m.kind === "repaired" ? "lit" : "dozing";
    const flame = T.Flame.create({ size: big ? 250 : 230, state: start, tier: was, still: this.reduce });
    const num = odometer(m.from, m.to);
    const close = () => {
      this.hush();
      layer.classList.add("out");
      setTimeout(() => { flame.destroy(); layer.remove(); }, this.reduce ? 0 : 240);
      const b = this.el.querySelector(".ru-panel .ru-btn-primary"); if (b && !this.pointer) b.focus({ preventScroll: true });
    };
    const share = big || m.kind === "repaired" ? h("button", { class: "ru-btn", type: "button", "data-act": "share-streak", text: tx("Share"), onclick: (e) => { e.stopPropagation(); this.shareStreak(m.to, e.currentTarget); } }) : null;
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: tx("Continue"), onclick: (e) => { e.stopPropagation(); close(); } });
    const headline = big ? tx("{n} day streak!", { n: m.to }) : m.best ? tx("Longest streak yet") : tnw(m.to, "day streak", "day streak");
    const layer = h("div", { class: "ru-moment" + (big ? " big" : "") + (m.kind === "repaired" ? " back" : "") + (m.kind === "thawed" ? " thawed" : ""), role: "dialog", "aria-modal": "true", "aria-label": tx("{n} day streak", { n: m.to }), onclick: () => close() },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl", onclick: (e) => { e.stopPropagation(); flame.tap(); } }, flame.el),
        h("div", { class: "n" }, num),
        h("p", { class: "w", text: headline }),
        h("p", { class: "sub", text: momentWords(m, m.to) }),
        this.weekRow(true),
        m.freeze ? h("p", { class: "fz" }, h("span", { class: "ice", "aria-hidden": "true" }), tx("You earned a streak freeze")) : null,
        h("div", { class: "b" }, go, share)));
    this.el.append(layer);
    this.say(tx("{n} day streak", { n: m.to }) + ", " + momentWords(m, m.to) + (m.freeze ? ", " + tx("You earned a streak freeze") : ""));
    const roll = (at) => setTimeout(() => num.classList.add("go"), at), fill = (at) => setTimeout(() => { const w = layer.querySelector(".ru-week"); if (w) w.classList.add("go"); }, at);
    const beats = T.Flame.BEATS;
    if (this.reduce) { flame.set("lit", tier); num.classList.add("go"); fill(0); }
    else if (m.kind === "thawed") { flame.thaw(); this.later(() => this.sfx("shatter"), 1500); roll(beats.thaw[0]); fill(beats.thaw[1]); }
    else if (m.kind === "restart") { flame.relight(); this.later(() => this.sfx("whoosh"), 2300); roll(beats.relight[0]); fill(beats.relight[1]); }
    else if (big || m.kind === "repaired") { flame.milestone(tier); this.later(() => this.sfx("whoosh"), 700); this.later(() => this.sfx("roar"), 1850); roll(beats.milestone[0]); fill(beats.milestone[1]); }
    else { flame.set("lit", tier); flame.extend(); this.later(() => this.sfx("whoosh"), 500); roll(beats.extend[0]); fill(beats.extend[1]); }
    if (m.freeze && !this.reduce) this.later(() => { flame.kiss(); this.tone(1760, 180, 0.04, "sine"); this.tone(2640, 260, 0.03, "sine", null, 0.09); }, big ? 4200 : 2300);
    if (!this.pointer) go.focus({ preventScroll: true });
  };

  // Games 1 and 2 of the three that bring a streak back: the ember glows brighter each time.
  App.prototype.repairMoment = function (done, old) {
    if (this.el.querySelector(".ru-moment")) return;
    const flame = T.Flame.create({ size: 170, state: "broken", still: this.reduce });
    const left = REPAIR_GAMES - done;
    const close = () => { layer.classList.add("out"); setTimeout(() => { flame.destroy(); layer.remove(); }, this.reduce ? 0 : 240); };
    const layer = h("div", { class: "ru-moment lost", role: "dialog", "aria-modal": "true", "aria-label": tx("{a} of {b}", { a: done, b: REPAIR_GAMES }), onclick: () => close() },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl small", onclick: (e) => { e.stopPropagation(); flame.tap(); } }, flame.el),
        h("p", { class: "w", text: tx("{a} of {b}", { a: done, b: REPAIR_GAMES }) }),
        h("p", { class: "sub", text: tx("{games} back your {n}-day streak", { games: plural(left, "more game brings", "more games bring"), n: old }) }),
        h("div", { class: "ru-repair big", "aria-hidden": "true" }, Array.from({ length: REPAIR_GAMES }, (_, i) => h("i", { "data-on": String(i < done) }))),
        h("div", { class: "b" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: tx("Keep going"), onclick: (e) => { e.stopPropagation(); close(); } }))));
    this.el.append(layer);
    this.say(tx("{a} of {b}", { a: done, b: REPAIR_GAMES }) + ", " + tx("{games} back your {n}-day streak", { games: plural(left, "more game brings", "more games bring"), n: old }));
    setTimeout(() => flame.tap(), 300);
  };

  // A share card: the fire, the number, the name.
  App.prototype.shareStreak = async function (n, btn) {
    const text = tx("{n} day streak on {title}", { n: n, title: this.o.title });
    const link = this.shareLink();
    try {
      const inApp = root.TriviwNative && root.TriviwNative.on;
      if (inApp || (navigator.share && navigator.canShare)) {
        if (document.fonts && document.fonts.load) await document.fonts.load("800 120px Rubik");
        const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
        const x = c.getContext("2d");
        const g = x.createRadialGradient(540, 820, 60, 540, 900, 1250); g.addColorStop(0, "#7A2E1C"); g.addColorStop(0.5, "#3A1630"); g.addColorStop(1, "#170B24");
        x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
        const box = (l, t, w, hh, r, fill) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
        const u = 112 / 96, mx = 330, my = 150;
        T._.drawMark(box, mx, my, u, "#4B2FD0", "#FFFFFF"); // the Ordo mark, as everywhere
        x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.font = "800 96px Rubik, system-ui, sans-serif"; x.fillText(this.o.title, mx + 136, my + 92);
        await T.Flame.paint(x, 540, 1130, 760, "lit", T.Flame.tierOf(n));
        x.fillStyle = "#FFFFFF"; x.textAlign = "center";
        x.font = "800 260px Rubik, system-ui, sans-serif"; x.fillText(String(n), 540, 1420);
        x.font = "800 88px Rubik, system-ui, sans-serif"; x.fillText(tnw(n, "day streak", "day streak"), 540, 1540);
        x.fillStyle = "#FFD23F"; x.font = "800 60px Rubik, system-ui, sans-serif"; x.fillText(this.siteName(), 540, 1740);
        if (inApp) { await root.TriviwNative.share(text, link, c.toDataURL("image/png"), "streak.png"); this.note("share", null, "streak"); return; }
        const blob = await new Promise((res) => c.toBlob(res, "image/png"));
        const file = blob && new File([blob], "streak.png", { type: "image/png" });
        if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: text + (link ? "\n" + link : "") }); this.note("share", null, "streak"); return; }
      }
    } catch (e) { if (e && (e.name === "AbortError" || /cancel/i.test(e.message || ""))) return; }
    this.shareText(text, link, btn, "streak");
  };

  /* Your week, as a picture (his pick, 11 Nov 2026: "Your week"): the three numbers from History on the game's violet,
   * the mark and the address. Where a picture can't be shared, the words go instead. */
  App.prototype.shareWeek = async function (w, btn) {
    const pct = w.pct === null ? "–" : I.pct(w.pct);
    const text = tx("My week on {name}: {games}, {pct} placed right", { name: this.o.title, games: plural(w.games, "game", "games"), pct: pct });
    const link = this.shareLink();
    try {
      const inApp = root.TriviwNative && root.TriviwNative.on;
      if (inApp || (navigator.share && navigator.canShare)) {
        if (document.fonts && document.fonts.load) await document.fonts.load("800 120px Rubik");
        const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
        const x = c.getContext("2d");
        const bg = x.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, "#5B41E0"); bg.addColorStop(1, "#3B22B0");
        x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
        const box = (l, t, ww, hh, r, fill) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + ww, t, l + ww, t + hh, r); x.arcTo(l + ww, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + ww, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
        const u = 96 / 96;
        T._.drawMark(box, 90, 90, u, "#FFFFFF", "#4B2FD0");
        x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.font = "800 64px Rubik, system-ui, sans-serif"; x.fillText(this.o.title, 210, 160);
        x.font = "900 120px Rubik, system-ui, sans-serif"; x.fillText(tx("My week"), 90, 380);
        const fit = (t, size, max) => { let f = size; do { x.font = "900 " + f + "px Rubik, system-ui, sans-serif"; f -= 4; } while (x.measureText(t).width > max && f > 40); };
        [[String(w.games), tnw(w.games, "game played", "games played")], [pct, tx("placed right")], [w.top ? w.top.name : "–", tx("most played")]].forEach(([v, words], i) => {
          const top = 470 + i * 260;
          box(90, top, 900, 220, 44, "#FFFFFF");
          x.fillStyle = "#17122B"; x.textAlign = "left"; fit(v, 104, 820); x.fillText(v, 140, top + 122);
          x.fillStyle = "#5C5677"; x.font = "700 44px Rubik, system-ui, sans-serif"; x.fillText(words, 140, top + 182);
        });
        x.fillStyle = "#FFD23F"; x.textAlign = "center"; x.font = "800 52px Rubik, system-ui, sans-serif"; x.fillText(this.siteName(), 540, 1300);
        if (inApp) { await root.TriviwNative.share(text, link, c.toDataURL("image/png"), "week.png"); this.note("share", null, "week"); return; }
        const blob = await new Promise((res) => c.toBlob(res, "image/png"));
        const file = blob && new File([blob], "week.png", { type: "image/png" });
        if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: text + (link ? "\n" + link : "") }); this.note("share", null, "week"); return; }
      }
    } catch (e) { if (e && (e.name === "AbortError" || /cancel/i.test(e.message || ""))) return; }
    this.shareText(text, link, btn, "week");
  };

  // How the fire looks now: lit once today's game is done; dozing before; at risk in the
  // evening; frozen the day a freeze is used; a grey ember after a streak ends.
  App.prototype.flameState = function () {
    const s = this.streak();
    if (this.playedToday()) return "lit";
    if (s.notice && s.notice.kind === "frozen") return "frozen";
    if (s.n === 0) return s.best > 0 ? "broken" : "dozing";
    if ((s.frozen || []).indexOf(dayOf(dayNo(localDay()) - 1)) >= 0) return "frozen";
    return new Date().getHours() >= 18 ? "risk" : "dozing";
  };
  // One line on where the streak stands, for the streak page and the home.
  App.prototype.streakLine = function () {
    const s = this.streak(), st = this.flameState();
    if (s.repair) return tx("Finish {games} today to bring back your {n}-day streak", { games: plural(REPAIR_GAMES - s.repair.games, "more game", "more games"), n: s.repair.n });
    if (st === "lit") return tx("Done for today");
    if (s.n === 0) return s.best > 0 ? tx("One game starts a new streak") : tx("Play a game a day to build a streak");
    if (st === "frozen") return tx("A freeze saved your streak");
    if (st === "risk") {
      const left = 24 - new Date().getHours();
      return left <= 2 ? (left === 1 ? tx("Less than an hour left to keep your {n}-day streak", { n: s.n }) : tx("Less than 2 hours left to keep your {n}-day streak", { n: s.n })) : tx("Play today to keep your {n}-day streak", { n: s.n });
    }
    return tx("Play today to make it {n}", { n: s.n + 1 });
  };
  App.prototype.streakPill = function () {
    const s = this.streak(), state = this.flameState();
    return h("button", { class: "ru-chip ru-toppill ru-streakpill", type: "button", "data-act": "streak", "data-state": state,
      "aria-label": tx("{n}-day streak", { n: s.n }) + ", " + this.streakLine(), onclick: () => this.streakPage(this.el.dataset.state) },
      T.Flame.icon(state, 24, T.Flame.tierOf(s.n)).el, h("b", { text: String(s.n) }));
  };

  // On the home, only when the streak needs something today: one line that opens the streak page.
  App.prototype.streakStrip = function () {
    const s = this.streak(), st = this.flameState();
    if (!(s.repair || st === "risk" || (st === "frozen" && s.n > 0))) return null;
    return h("button", { class: "ru-sstrip", type: "button", "data-act": "streak-strip", "data-state": s.repair ? "repair" : st, onclick: () => this.streakPage("home") },
      T.Flame.icon(s.repair ? "broken" : st, 28).el, h("span", { class: "tx", text: this.streakLine() }), icon(PATH.next, 16, "currentColor", 2.6));
  };

  // A computer's home: the streak, with the live fire, in the column on the right.
  App.prototype.streakPanel = function () {
    const s = this.streak(), st = this.flameState();
    if (this.panelFlame) this.panelFlame.destroy();
    const flame = this.panelFlame = T.Flame.create({ size: 118, state: st, tier: T.Flame.tierOf(s.n), still: this.reduce });
    return h("button", { class: "ru-spanel", type: "button", "data-act": "streak-panel", "data-state": st, onclick: () => this.streakPage("home") },
      h("span", { class: "top" }, h("span", { class: "fl" }, flame.el), h("span", { class: "n" }, h("b", { text: String(s.n) }), h("span", { text: tnw(s.n, "day streak", "day streak") }))),
      h("span", { class: "line", text: this.streakLine() }),
      this.weekRow(false));
  };

  // Coming back after missed days: a freeze saved it, or it ended. Shown once.
  App.prototype.afterHome = function () {
    const s = this.streak(), n = s.notice;
    if (!n || this.el.querySelector(".ru-moment")) return;
    delete s.notice;
    this.st.set("streak", s);
    const frozen = n.kind === "frozen", repair = !frozen && s.repair;
    const flame = T.Flame.create({ size: 220, state: "lit", tier: T.Flame.tierOf(n.n), still: this.reduce });
    const close = (play) => {
      this.hush();
      layer.classList.add("out");
      setTimeout(() => { flame.destroy(); layer.remove(); if (play) this.playNow(); else if (this.el.dataset.state === "home") this.home(); }, this.reduce ? 0 : 240);
    };
    const sub = frozen
      ? (n.days === 1 ? tx("A freeze covered the day you missed") : tx("Freezes covered the {n} days you missed", { n: n.days }))
      : n.best > n.n ? tx("It was {days}, your best is {n}", { days: plural(n.n, "day", "days"), n: n.best }) : tx("It was {days}", { days: plural(n.n, "day", "days") });
    const layer = h("div", { class: "ru-moment " + (frozen ? "frozen" : "lost"), role: "dialog", "aria-modal": "true", "aria-label": frozen ? tx("Your streak is safe") : tx("Your streak ended"), onclick: () => close(false) },
      h("div", { class: "ru-moment-in" },
        h("div", { class: "fl", onclick: (e) => { e.stopPropagation(); flame.tap(); } }, flame.el),
        h("p", { class: "w", text: frozen ? tx("Your {n}-day streak is safe", { n: n.n }) : tx("Your streak ended") }),
        h("p", { class: "sub", text: sub }),
        repair ? h("p", { class: "sub", text: tx("Finish {n} games today to bring it back", { n: REPAIR_GAMES }) }) : null,
        frozen ? h("p", { class: "sub", text: n.left ? tx("{freezes} left", { freezes: plural(n.left, "freeze", "freezes") }) : tx("No freezes left") }) : null,
        frozen ? this.weekRow(false) : null,
        h("div", { class: "b" },
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "moment-continue", text: frozen ? tx("Continue") : repair ? tx("Bring it back") : tx("Play"), onclick: (e) => { e.stopPropagation(); close(!frozen); } }),
          frozen ? null : h("button", { class: "ru-btn", type: "button", "data-act": "moment-later", text: tx("Not now"), onclick: (e) => { e.stopPropagation(); close(false); } }))));
    this.el.append(layer);
    this.say(frozen ? tx("A freeze saved your streak") : tx("Your streak ended") + ", " + sub);
    setTimeout(() => { if (frozen) { flame.freeze(); this.sfx("freeze"); } else { flame.breakDown(); this.sfx("fizzle"); } }, this.reduce ? 0 : 500);
  };
  // "Play" from a streak screen: today's puzzle if it's waiting, else a quick game.
  App.prototype.playNow = function () {
    const day = E.utcDay();
    if (this.o.daily && !this.st.get("daily:" + day, null)) { this.start(this.dailyDeck(day), true); return; }
    if (this.playMix) this.playMix(); else this.quickPlay();
  };

  // The streak page: the fire, the week, freezes, the next milestone, the month, reminders.
  App.prototype.streakPage = function (from) {
    this.streakFrom = from;
    const s = this.streak(), state = this.flameState(), back = from === "you" ? () => this.you() : () => this.home();
    if (this.streakFlame) { this.streakFlame.destroy(); this.streakFlame = null; }
    // His note, 11 Nov 2026: "Make the fire smaller on the streak page" (190 to 124).
    const flame = T.Flame.create({ size: 124, state: state, tier: T.Flame.tierOf(s.n), still: this.reduce });
    this.streakFlame = flame;
    const nextM = nextMilestone(s.n), prevM = MILESTONES.filter((x) => x <= s.n).pop() || 0;
    const toGo = nextM - s.n, pct = Math.round((100 * (s.n - prevM)) / Math.max(1, nextM - prevM));
    const fz = s.freezes || 0, fzNext = FREEZE_EVERY - (s.n % FREEZE_EVERY);
    const slots = h("span", { class: "slots", "aria-hidden": "true" }, [0, 1].map((i) => h("span", { class: "ice", "data-on": String(i < fz) })));
    const stat = (big, small) => h("div", { class: "ru-sstat" }, h("b", { text: big }), h("span", { text: small }));
    const redraw = () => { const y = this.el.querySelector(".ru-streakpage"); if (y) this.streakPage(from); };
    this.page("streakpage", null, [
      pageHead(tx("Streak"), back),
      h("section", { class: "ru-card ru-streakhero", "data-state": state },
        h("div", { class: "fl", role: "button", tabindex: "0", "aria-label": tx("The fire"), onclick: () => flame.tap(), onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flame.tap(); } } }, flame.el),
        h("div", { class: "num" }, h("b", { text: String(s.n) }), h("span", { text: tnw(s.n, "day streak", "day streak") })),
        h("p", { class: "line", text: this.streakLine() }),
        state !== "lit" ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "streak-play", text: s.repair ? tx("Bring it back") : tx("Play now"), onclick: () => this.playNow() }) : null,
        s.n > 0 && state === "lit" ? h("button", { class: "ru-btn", type: "button", "data-act": "streak-share", text: tx("Share my streak"), onclick: (e) => this.shareStreak(s.n, e.currentTarget) }) : null,
        s.repair ? h("div", { class: "ru-repair", role: "img", "aria-label": tx("{a} of {b}", { a: s.repair.games, b: REPAIR_GAMES }) }, Array.from({ length: REPAIR_GAMES }, (_, i) => h("i", { "data-on": String(i < s.repair.games) }))) : null,
        this.weekRow(false)),
      h("div", { class: "ru-sstats" },
        stat(plural(Math.max(s.best || 0, s.n), "day", "days"), tx("Longest streak")),
        h("div", { class: "ru-sstat" }, slots, h("span", { text: tx("{a} of {b} freezes", { a: fz, b: FREEZE_MAX }) }))),
      h("section", { class: "ru-card ru-streakinfo" },
        h("div", { class: "ru-mile" },
          h("div", { class: "hd" }, h("b", { text: tx("Next milestone: {days}", { days: plural(nextM, "day", "days") }) }), h("span", { text: tx("{n} to go", { n: toGo }) })),
          h("div", { class: "bar", role: "img", "aria-label": tx("{n}% of the way", { n: pct }) }, h("i", { style: "width:" + pct + "%" }))),
        h("p", { class: "ru-small", text: fz >= FREEZE_MAX ? tx("Freezes full") : tx("Next freeze in {days}", { days: plural(fzNext, "day", "days") }) })),
      h("section", { class: "ru-card ru-streakcal" }, this.calendar(this.calMonth || localDay().slice(0, 7))),
      this.reminderRow ? this.reminderRow(redraw) : null,
      h("section", { class: "ru-howstreak" },
        h("p", { text: tx("Play one game a day to keep it going") }),
        h("p", { text: tx("Every 7 days you earn a freeze for a day you miss") }),
        h("p", { text: tx("Lost it? Win 3 games the day you're back to get it back") }))
    ]);
  };
  // You: one row that leads to the streak page.
  App.prototype.streakCard = function () {
    const s = this.streak(), state = this.flameState();
    return h("button", { class: "ru-card ru-streakrow", type: "button", "data-act": "to-streak", onclick: () => this.streakPage("you") },
      T.Flame.icon(state, 40).el,
      h("span", { class: "tx" }, h("b", { text: tx("{n}-day streak", { n: s.n }) }), h("small", { text: this.streakLine() })),
      icon(PATH.next, 18, "currentColor", 2.4));
  };
  App.prototype.calendar = function (ym) {
    const s = this.streak(), played = new Set(s.played || []), frozen = new Set(s.frozen || []), today = localDay();
    const y = +ym.slice(0, 4), mo = +ym.slice(5, 7), first = new Date(y, mo - 1, 1), days = new Date(y, mo, 0).getDate();
    const lead = (first.getDay() - I.weekStart() + 7) % 7;
    const shift = (k) => { const d = new Date(y, mo - 1 + k, 1); this.calMonth = d.getFullYear() + "-" + pad2(d.getMonth() + 1); const old = this.el.querySelector(".ru-cal2"); if (old) old.replaceWith(this.calendar(this.calMonth)); };
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(h("span", { class: "c pad" }));
    for (let d = 1; d <= days; d++) {
      const day = ym + "-" + pad2(d), kind = played.has(day) ? "played" : frozen.has(day) ? "frozen" : "none";
      cells.push(h("span", { class: "c", "data-kind": kind, "data-today": String(day === today), "aria-label": d + (kind === "played" ? ", " + tx("played") : kind === "frozen" ? ", " + tx("saved by a freeze") : "") }, String(d)));
    }
    const name = I.date(first, { month: "long", year: "numeric" });
    const atStart = ym <= ((s.played || [])[0] || today).slice(0, 7), atEnd = ym >= today.slice(0, 7);
    return h("div", { class: "ru-cal2" },
      h("div", { class: "hd" },
        h("button", { class: "ru-plain", type: "button", "aria-label": tx("Previous month"), disabled: atStart, onclick: () => shift(-1) }, icon(PATH.back, 18, "currentColor", 2.4)),
        h("b", { text: name }),
        h("button", { class: "ru-plain", type: "button", "aria-label": tx("Next month"), disabled: atEnd, onclick: () => shift(1) }, icon(PATH.next, 18, "currentColor", 2.4))),
      h("div", { class: "wk", "aria-hidden": "true" }, [0, 1, 2, 3, 4, 5, 6].map((x) => h("span", { text: I.weekday((x + I.weekStart()) % 7) }))),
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
  const Native = root.TriviwNative;
  App.prototype.nativeRemind = function () {
    if (!Native || !Native.canRemind || !this.st.get("reminder", false)) return;
    const s = this.streak();
    Native.remindSet(this.playedToday(), s.n > 0 ? tx("Your {n}-day streak is waiting", { n: s.n }) : tx("Today's puzzle is waiting"));
  };
  App.prototype.reminderRow = function (redraw) {
    if (Native && Native.canRemind) {
      const on = !!this.st.get("reminder", false);
      return h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": "reminder",
        onclick: async (e) => { const b = e.currentTarget; b.disabled = true; if (on) { this.st.set("reminder", false); await Native.remindOff(); } else if (await Native.remindAsk()) { this.st.set("reminder", true); this.nativeRemind(); } else this.say(tx("Turn on notifications for Skala in your phone's settings")); b.disabled = false; redraw(); } },
        h("span", { class: "tx" }, h("b", { text: tx("Evening reminder") }), h("small", { text: tx("Around 8 pm, if you haven't played that day") })), h("span", { class: "knob", "aria-hidden": "true" }));
    }
    if (!this.cloud || !this.cloud.vapid) return null;
    if (!canPush()) {
      if (!isIOS() || installed()) return null;
      return h("div", { class: "ru-row", "data-act": "reminder-info" }, h("span", { class: "tx" }, h("b", { text: tx("Evening reminder") }), h("small", { text: tx("Add Skala to your home screen first") })));
    }
    const on = !!this.st.get("reminder", false) && Notification.permission === "granted";
    return h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": "reminder",
      onclick: async (e) => { const b = e.currentTarget; b.disabled = true; if (on) await this.reminderOff(); else await this.reminderOn(); b.disabled = false; redraw(); } },
      h("span", { class: "tx" }, h("b", { text: tx("Evening reminder") }), h("small", { text: tx("Around 8 pm, if you haven't played that day") })), h("span", { class: "knob", "aria-hidden": "true" }));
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
      if (perm !== "granted") { this.say(tx("Turn on notifications for Skala in your phone's settings")); return false; }
      const ok = await this.reminderSave(true);
      if (ok) { this.st.set("reminder", true); this.say(tx("Evening reminder on")); }
      return ok;
    } catch (e) { return false; }
  };
  App.prototype.reminderOff = async function () {
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* already gone */ }
    if (this.cloud) this.cloud.rpc("stop_reminder", { dev: this.dev() });
    this.st.set("reminder", false);
    this.say(tx("Evening reminder off"));
  };

  // ---- Friends ----------------------------------------------------------------------------

  App.prototype.friends = function () {
    const card = (act, cls, name, sub, how, fn) => h("button", { class: "ru-fcard " + cls, type: "button", "data-act": act, onclick: fn },
      h("span", { class: "art", "aria-hidden": "true" }, root.TriviwArt.art({ blind: "higher", quiz: "knowme", call: "settle" }[act] || act, 96)),
      h("span", { class: "tx" }, h("b", { text: name }), h("small", { text: sub }), how ? h("em", { text: how }) : null),
      h("span", { class: "go", "aria-hidden": "true" }, tx("Start"), icon(PATH.next, 16, "currentColor", 2.8)));
    this.page("friends", "friends", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: tx("Friends") })),
      // Not the main game: two party games for a group, so the page says so before anything else.
      h("button", { class: "ru-fcard c-together", type: "button", "data-act": "together", onclick: () => this.together() },
        h("span", { class: "art", "aria-hidden": "true" }, icon(PATH.friends, 84, "currentColor", 1.9)),
        h("span", { class: "tx" }, h("b", { text: tx("Play together") }), h("small", { text: [tx("Classic"), tx("Rush")].join(", ") })),
        h("span", { class: "go", "aria-hidden": "true" }, tx("Start"), icon(PATH.next, 16, "currentColor", 2.8))),
      this.myRooms ? this.myRooms() : null,
      this.friendsList ? this.friendsList() : null,
      // His picks, 11 Nov 2026 (Round 17): Blind rank, How well do you know me, Call it, in place of Settle it and Know me,
      // whose old links still open.
      h("div", { class: "ru-fcards" },
        card("blind", "c-blind", tx("Blind rank"), tx("Five come one at a time, no going back"), null, () => this.blind()),
        this.cloud ? card("quiz", "c-knowme", tx("How well do you know me?"), tx("Friends guess your order, see who knows you best"), null, () => this.quizMake()) : null,
        this.cloud ? card("call", "c-settle", tx("Call it"), tx("Predict how something ends, score when it's decided"), null, () => this.callMake()) : null),
      this.partyMine ? this.partyMine() : null
    ]);
    // A long name ("Blind rangschikken" beside the drawing on a computer) gets a little smaller rather than broken.
    const fit = () => this.el.querySelectorAll(".ru-fcard .tx b").forEach((n) => T.fitName(n, 15));
    fit(); requestAnimationFrame(fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(fit));
  };
  const back = (app) => () => app.friends();
  App.prototype.myName = function () { return this.st.get("fname", ""); };
  App.prototype.nameBox = function (placeholder, label_) {
    const el = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: placeholder || tx("Your first name"), "aria-label": label_ || tx("Your first name"), autocomplete: "given-name", autocapitalize: "words" });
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
    { id: "food", get name() { return tx("Foods"); }, get what() { return tx("favourite foods"); }, get items() { return [tx("Pizza"), tx("Biryani"), tx("Sushi"), tx("Ice cream"), tx("Tacos")]; } },
    { id: "trip", get name() { return tx("Holidays"); }, get what() { return tx("favourite kinds of holiday"); }, get items() { return [tx("Beach"), tx("Mountains"), tx("City break"), tx("Road trip"), tx("Staying home")]; } },
    { id: "weekend", get name() { return tx("Weekends"); }, get what() { return tx("favourite ways to spend a weekend"); }, get items() { return [tx("Sleeping in"), tx("A party"), tx("Sport"), tx("Films and series"), tx("Seeing family")]; } },
    { id: "power", get name() { return tx("Superpowers"); }, get what() { return tx("favourite superpowers"); }, get items() { return [tx("Flying"), tx("Being invisible"), tx("Reading minds"), tx("Teleporting"), tx("Time travel")]; } },
    { id: "pet", get name() { return tx("Pets"); }, get what() { return tx("favourite pets"); }, get items() { return [tx("Dog"), tx("Cat"), tx("Fish"), tx("Rabbit"), tx("Parrot")]; } },
    { id: "drink", get name() { return tx("Drinks"); }, get what() { return tx("favourite drinks"); }, get items() { return [tx("Coffee"), tx("Tea"), tx("Juice"), tx("Fizzy drinks"), tx("Water")]; } }
  ];
  const findList = (id) => LISTS.find((l) => l.id === id);
  Object.assign(T._, { ranker: ranker, LISTS: LISTS, findList: findList, squares: squares, tickRow: tickRow }); // for src/party.js

  /* Know me (round 3: a visible next step): tap them in your order (the last one fills itself in),
   * your name after the list, then Next, lit once all are ranked, so you can look your order over. */
  App.prototype.knowMe = function (listId) {
    const list = findList(listId) || LISTS[0];
    const name = this.nameBox(tx("Your first name (optional)"), tx("Your first name"));
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const hint = h("p", { class: "ru-small ru-kmhint", role: "status" });
    const next = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "knowme-next", text: tx("Done"), disabled: true, onclick: () => {
      if (!picked) { err.textContent = tx("Pick all {n} first", { n: list.items.length }); return; }
      const n = name.value.trim().slice(0, 20);
      this.st.set("fname", n || this.myName());
      this.knowMeReady(list, picked, n);
    } });
    this.page("knowme", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("h2", { class: "ru-x-h", text: tx("How well do your friends know you?") }),
      h("p", { class: "ru-sub", text: tx("Pick them in your order, favourite first") }),
      h("div", { class: "ru-filters ru-lists", role: "group", "aria-label": tx("Lists") }, LISTS.map((l) => h("button", { type: "button", "aria-pressed": String(l.id === list.id), text: l.name, "data-list": l.id, onclick: () => this.knowMe(l.id) }))),
      ranker(list.items, (order) => { picked = order; next.disabled = !order; err.textContent = ""; hint.textContent = order ? tx("Pick one again to change it") : ""; }, null, true),
      hint,
      name,
      err,
      next
    ]);
  };
  App.prototype.knowMeReady = function (list, order, name) {
    this.note("play", "knowme", list.id);
    const link = this.linkWith(Object.assign({ k: list.id, o: order.join("") }, name ? { n: name } : {}));
    const text = tx("How well do you know me? Rank my {what}", { what: list.what });
    this.page("knowme-ready", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("h2", { class: "ru-x-h", text: tx("Your {what}", { what: list.what }) }),
      h("div", { class: "ru-items" }, order.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: list.items[i] })))),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: tx("Send to friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "knowme") }),
        h("button", { class: "ru-btn", type: "button", "data-act": "change", text: tx("Change it"), onclick: () => this.knowMe(list.id) }))
    ]);
  };
  App.prototype.knowMeGuess = function (list, truth, name) {
    let picked = null;
    const allOf = () => tx("Pick all {n} in their order", { n: list.items.length });
    const hint = h("p", { class: "ru-small ru-kmhint", role: "status", text: allOf() });
    const done = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: tx("Done: see my score"), disabled: true,
      onclick: () => { if (picked) this.knowMeReveal(list, truth, picked, name); } });
    this.page("knowme-guess", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("div", { class: "ru-x-banner", text: name ? tx("How well do you know {name}?", { name: name }) : tx("How well do you know your friend?") }),
      h("h2", { class: "ru-x-h", text: name ? tx("Rank {name}'s {what}", { name: name, what: list.what }) : tx("Rank their {what}", { what: list.what }) }),
      ranker(list.items, (order) => { picked = order; done.disabled = !order; hint.textContent = order ? tx("Pick one again to change it") : allOf(); }, null, true),
      hint,
      done
    ]);
  };
  App.prototype.knowMeReveal = function (list, truth, order, name) {
    const right = order.filter((x, k) => x === truth[k]).length;
    this.note("end", "knowme", list.id, right);
    this.gameDone("knowme");
    const text = name ? tx("I got {a} of {b} on {name}'s {what}", { a: right, b: truth.length, name: name, what: list.what }) : tx("I got {a} of {b} on your {what}", { a: right, b: truth.length, what: list.what });
    this.page("knowme-reveal", "friends", [
      pageHead(tx("Know me"), back(this)),
      h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: right, b: truth.length }) }),
        h("p", { class: "ru-sub", text: right >= 4 ? (name ? tx("You know {name} well", { name: name }) : tx("You know your friend well")) : right >= 2 ? tx("Not bad") : name ? tx("Time to get to know {name} better", { name: name }) : tx("Time to get to know your friend better") })),
      squares(order.map((x, k) => x === truth[k])),
      h("p", { class: "ru-small", text: name ? tx("{name}'s order:", { name: name }) : tx("Their order:") }),
      h("div", { class: "ru-items" }, truth.map((i, k) => h("div", { class: "ru-item " + (order[k] === i ? "ok" : "miss") }, h("span", { class: "no", text: String(k + 1) }),
        h("span", { class: "nm" }, list.items[i], order[k] === i ? null : h("small", { text: tx("You said {x}", { x: list.items[order[k]] }) }))))),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "make", text: tx("Make your own"), onclick: () => this.knowMe(list.id) }),
        h("button", { class: "ru-btn", type: "button", "data-act": "send-back", text: tx("Send your score back"), onclick: (e) => this.shareText(text, "", e.currentTarget, "knowme-score") }))
    ]);
  };

  // ---- Settle it: a debate the group ranks together -----------------------------------------

  const MIN = 3, MAX = 6;
  const READY = [
    { id: "srk", india: true, q: "Best SRK film", items: ["Dilwale Dulhania Le Jayenge", "Kuch Kuch Hota Hai", "Swades", "Chak De! India", "Kal Ho Naa Ho"] },
    { id: "mango", india: true, q: "Best mango", items: ["Alphonso", "Dasheri", "Langra", "Kesar", "Chausa"] },
    { id: "street", india: true, q: "Best street food", items: ["Pani puri", "Vada pav", "Momos", "Chole bhature", "Pav bhaji"] },
    { id: "sweet", india: true, q: "Best Indian sweet", items: ["Gulab jamun", "Rasgulla", "Jalebi", "Kaju katli", "Rasmalai"] },
    { id: "biryani", india: true, q: "Best biryani", items: ["Hyderabadi", "Lucknowi", "Kolkata", "Malabar", "Ambur"] },
    { id: "captain", india: true, q: "Best India captain", items: ["MS Dhoni", "Virat Kohli", "Sourav Ganguly", "Rohit Sharma", "Kapil Dev"] },
    { id: "teatime", india: true, q: "Best tea-time snack", items: ["Samosa", "Pakora", "Biscuits", "Mathri", "Bread pakora"] },
    { id: "friends", get q() { return tx("Best Friends character"); }, items: ["Rachel", "Monica", "Phoebe", "Joey", "Chandler", "Ross"] },
    { id: "season", get q() { return tx("Best season"); }, get items() { return [tx("Summer")].concat(I.lang === "en" ? ["Monsoon"] : [], [tx("Winter"), tx("Spring"), tx("Autumn")]); } },
    { id: "travel", get q() { return tx("Best way to travel"); }, get items() { return [tx("Train"), tx("Flight"), tx("Road trip"), tx("Bus"), tx("Bike")]; } },
    { id: "pizza", get q() { return tx("Best pizza topping"); }, get items() { return [I.lang === "en" ? "Paneer" : tx("Extra cheese"), tx("Mushroom"), tx("Pepperoni"), tx("Olives"), tx("Pineapple")]; } },
    { id: "chore", get q() { return tx("Worst chore"); }, get items() { return [tx("Washing dishes"), tx("Laundry"), tx("Ironing"), tx("Cleaning the bathroom"), tx("Making the bed")]; } },
    { id: "icecream", get q() { return tx("Best ice cream flavour"); }, get items() { return [tx("Chocolate"), tx("Vanilla"), tx("Strawberry"), tx("Pistachio"), tx("Mint")]; } },
    { id: "day", get q() { return tx("Best day of the week"); }, get items() { return [tx("Friday"), tx("Saturday"), tx("Sunday"), tx("Monday")]; } },
    { id: "film", get q() { return tx("Best kind of film"); }, get items() { return [tx("Comedy"), tx("Action"), tx("Horror"), tx("Romance"), tx("Thriller")]; } },
    { id: "breakfast", get q() { return tx("Best breakfast"); }, get items() { return [tx("Eggs"), tx("Pancakes"), tx("Cereal"), tx("Toast"), tx("Fruit")]; } }
  ];
  const readyLists = () => READY.filter((r) => !r.india || I.lang === "en");
  /* Blind rank's opinions half (Round 18, his pick B: "opinions (5 snacks) are compared with your friends'"): the lists
   * people rank by taste. A link carries a list's id and item numbers, so only lists whose items are the same in every
   * language (seasons and pizza toppings change with it), with five things or more. all: the Indian lists in any language,
   * for a link from someone playing in English. */
  const tastes = (all) => LISTS.map((l) => ({ id: l.id, get title() { return tx("Your {what}", { what: l.what }); }, get items() { return l.items; } }))
    .concat(READY.filter((r) => r.id !== "season" && r.id !== "pizza" && (all || !r.india || I.lang === "en")).map((r) => ({ id: r.id, get title() { return r.q; }, get items() { return r.items; } })))
    .filter((t) => t.items.length >= 5);
  T._.tastes = tastes; // for src/party.js
  const ideas = () => [tx("Where shall we eat tonight?"), tx("Which film tonight?"), tx("Where should we go on the trip?"), I.lang === "en" ? "Best biryani place in town" : tx("Best pizza place in town")];
  const offline = () => tx("Couldn't connect, try again");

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
  const agree = (d, t, me) => {
    const item = d.items[t.all.item];
    if (t.all.but === null) return tx("Everyone put {item} first", { item: item });
    const who = d.ranks[t.all.but];
    return who.me && !me ? tx("Everyone but you put {item} first", { item: item }) : tx("Everyone but {name} put {item} first", { name: who.me ? me : who.name, item: item });
  };

  /* With no server (the site before Supabase is set up), debates live on this phone, made and
   * answered exactly as supabase/migrations does it (the same checks, names rule, 30 days, and the
   * same view of a debate), so Pass the phone plays in full. Sending it to the group needs the
   * server, so that button only shows when there is one. */
  function localDebates(app) {
    const L = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i: easy to read out
    const clean = (v, most) => String(v === null || v === undefined ? "" : v).trim().slice(0, most);
    const isOrder = (o, n) => Array.isArray(o) && o.length === n && o.every((x) => Number.isInteger(x) && x >= 0 && x < n) && new Set(o).size === n;
    const load = () => {
      const o = app.st.get("localDebates", {}), now = Date.now();
      let gone = false;
      for (const k in o) if (!o[k] || now - o[k].at > 30 * 86400000) { delete o[k]; gone = true; }
      if (gone) app.st.set("localDebates", o);
      return o;
    };
    const view = (d, dev) => {
      const ranked = !!dev && d.ranks.some((r) => r.dev === dev);
      const v = { code: d.code, q: d.q, items: d.items.slice(), n: d.maker, mine: !!dev && d.maker_dev === dev, count: d.ranks.length, names: d.ranks.map((r) => r.name), ranked: ranked };
      if (ranked) v.ranks = d.ranks.map((r) => ({ name: r.name, order: r.ord.slice(), table: r.at_table, me: r.dev === dev && !r.at_table }));
      return v;
    };
    return {
      create_debate(a) {
        const items = (Array.isArray(a.items) ? a.items : []).map((x) => clean(x, 30)), q = clean(a.q, 80), name = clean(a.name, 20), dev = clean(a.dev, 20);
        if (!q || !dev || !name || items.length < 3 || items.length > 6 || items.some((x) => !x) || new Set(items.map((x) => x.toLowerCase())).size !== items.length || !isOrder(a.ord, items.length)) return { error: "bad" };
        const o = load();
        let code;
        do { code = Array.from({ length: 5 }, () => L[Math.floor(Math.random() * L.length)]).join(""); } while (o[code]);
        o[code] = { code: code, q: q, items: items, maker: name, maker_dev: dev, own: !!a.own, at: Date.now(), ranks: [{ dev: dev, name: name, ord: a.ord.slice(), at_table: false }] };
        app.st.set("localDebates", o);
        return view(o[code], dev);
      },
      get_debate(a) { const d = load()[clean(a.code, 10)]; return d ? view(d, clean(a.dev, 20)) : { error: "gone" }; },
      rank_debate(a) {
        const o = load(), d = o[clean(a.code, 10)], dev = clean(a.dev, 20), name = clean(a.name, 20), table = !!a.at_table;
        if (!d) return { error: "gone" };
        if (!dev || !name || !isOrder(a.ord, d.items.length)) return { error: "bad" };
        // Someone else already goes by this name; the same phone (or the same name at its table) is the same person.
        if (d.ranks.some((r) => r.name.toLowerCase() === name.toLowerCase() && !(r.dev === dev && r.at_table === table))) return { error: "taken" };
        const old = d.ranks.find((r) => r.dev === dev && (table ? r.at_table && r.name.toLowerCase() === name.toLowerCase() : !r.at_table));
        if (old) { old.name = name; old.ord = a.ord.slice(); } else d.ranks.push({ dev: dev, name: name, ord: a.ord.slice(), at_table: table });
        if (!table && d.maker_dev === dev) d.maker = name;
        app.st.set("localDebates", o);
        return view(d, dev);
      }
    };
  }
  // The server keeps debates. {error} when it says no ("taken", "gone", "bad"), "offline" when it can't be reached.
  App.prototype.debateCall = async function (fn, args) {
    if (!this.cloud) { const here = localDebates(this); return here[fn] ? here[fn](args) : { error: "offline" }; }
    const r = await this.cloud.rpc(fn, args);
    return r.ok ? r.data : { error: r.error || "offline" };
  };
  const getDebate = (app, code) => app.debateCall("get_debate", { code: code, dev: app.dev() });
  App.prototype.debateLink = function (code) { return this.linkWith({ debate: code }); };

  App.prototype.myDebates = function () {
    const mine = this.st.get("debates", []);
    if (!mine.length) return null;
    const box = h("section", { class: "ru-mine", "aria-label": tx("Your debates") }, label(tx("Your debates")));
    const rows = h("div", { class: "ru-card ru-rows" });
    box.append(rows);
    mine.slice(-4).reverse().forEach(async (code) => {
      const row = h("button", { class: "ru-row", type: "button", "data-debate": code, onclick: () => this.openDebate(code) },
        h("span", { class: "tx" }, h("b", { text: "…" }), h("small", { text: "" })), icon(PATH.next, 18, "currentColor", 2.4));
      rows.append(row);
      const d = await getDebate(this, code);
      if (!d || d.error) { row.remove(); if (!rows.childElementCount) box.remove(); return; }
      row.querySelector("b").textContent = d.q;
      row.querySelector("small").textContent = tx("{people} ranked", { people: plural(d.count, "person", "people") });
    });
    return box;
  };

  App.prototype.settle = function (note) {
    const pick = (d, k) => h("button", { class: "ru-deb", type: "button", "data-c": String(k % 6), "data-q": d.q, text: d.q,
      onclick: () => this.settleRankFirst({ q: d.q, items: d.items.slice(), own: false }) });
    this.page("settle", "friends", [
      pageHead(tx("Settle it"), back(this)),
      note ? h("div", { class: "ru-x-banner", text: note }) : null,
      // One heading (round 3): the Friends card has just said what this is.
      h("button", { class: "ru-btn ru-write", type: "button", "data-act": "write", onclick: () => this.settleWrite() }, h("span", { class: "plus", "aria-hidden": "true", text: "+" }), tx("Write your own")),
      this.myDebates(),
      label(tx("Or pick one")),
      h("div", { class: "ru-debs" }, readyLists().map(pick))
    ]);
  };

  App.prototype.settleWrite = function (draft) {
    let d = draft || this.st.get("draft", null);
    if (!d || typeof d.q !== "string" || !Array.isArray(d.items)) d = { q: "", items: [] };
    d = { q: d.q, items: d.items.filter((x) => typeof x === "string").slice(0, MAX), own: true };
    const save = () => this.st.set("draft", { q: d.q, items: d.items });
    const err = h("p", { class: "ru-err", role: "status" });
    const q = h("input", { class: "ru-in", type: "text", maxlength: "80", placeholder: tx("What's the debate?"), "aria-label": tx("The debate"), enterkeyhint: "next",
      oninput: () => { d.q = q.value; save(); err.textContent = ""; },
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); add.focus(); } } });
    q.value = d.q;
    const chips = h("div", { class: "ru-chips" });
    // No length limit on the box: a pasted list ("a, b, c") is split, and each one is cut to 30.
    const add = h("input", { class: "ru-in", type: "text", maxlength: "300", placeholder: tx("Type one"), "aria-label": tx("Type one thing to rank"), enterkeyhint: "done", autocapitalize: "sentences",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); take(add.value); } },
      oninput: () => { if (/[,\n]/.test(add.value)) take(add.value); } });
    const addBtn = h("button", { class: "ru-btn", type: "button", text: tx("Add"), "data-act": "add", onclick: () => { take(add.value); add.focus(); } });
    const again = h("div", { class: "ru-swipe", role: "group", "aria-label": tx("Used before") });
    const againWrap = h("div", null, h("p", { class: "ru-small", text: tx("Used before") }), again);
    const drawItems = () => {
      chips.replaceChildren.apply(chips, d.items.map((x, k) => h("button", { class: "ru-chip ru-chip-dark", type: "button", "aria-label": tx("Remove {x}", { x: x }), onclick: () => { d.items.splice(k, 1); save(); drawItems(); } }, x, h("span", { class: "x", "aria-hidden": "true", text: "×" }))));
      const full = d.items.length >= MAX;
      add.disabled = addBtn.disabled = full;
      add.placeholder = full ? tx("That's {n}, the most", { n: MAX }) : d.items.length ? tx("Add another") : tx("Type one");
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
      err.textContent = left.length ? tx("{n} is the most, so these were left out: {list}", { n: MAX, list: left.join(", ") }) : dup ? tx("“{x}” is already there", { x: dup }) : "";
    };
    drawItems();
    this.page("settle-write", "friends", [
      pageHead(tx("Your own debate"), () => this.settle()),
      label(tx("The debate")), q,
      h("div", { class: "ru-swipe", role: "group", "aria-label": tx("Ideas") }, ideas().map((x) => h("button", { class: "ru-chip", type: "button", text: x,
        onclick: () => { d.q = q.value = x; save(); err.textContent = ""; add.focus(); } }))),
      label(tx("What to rank, {a} to {b}", { a: MIN, b: MAX })),
      chips,
      h("div", { class: "ru-addrow" }, add, addBtn),
      againWrap,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next", text: tx("Next: your order"), onclick: () => {
        if (add.value.trim()) take(add.value);
        const problem = !d.q.trim() ? tx("Write the debate first") : d.items.length < MIN ? tx("Add {n} more to rank", { n: MIN - d.items.length }) : "";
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
      pageHead(tx("Settle it"), () => (d.own ? this.settleWrite(d) : this.settle())),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, null, true),
      d.own ? null : h("button", { class: "ru-link", type: "button", "data-act": "change-list", text: tx("Change the list"), onclick: () => this.settleWrite({ q: d.q, items: d.items.slice() }) }),
      label(tx("Your first name")), name,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: tx("Done"), onclick: async (e) => {
        const n = name.value.trim().slice(0, 20);
        if (!picked) { err.textContent = tx("Pick all {n} first", { n: d.items.length }); return; }
        if (!n) { err.textContent = tx("Add your name first"); name.focus(); return; }
        this.st.set("fname", n);
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("create_debate", { q: d.q, items: d.items, dev: this.dev(), name: n, ord: picked, own: d.own });
        btn.disabled = false;
        if (!got || got.error) { err.textContent = got && got.error === "bad" ? tx("Something in the list isn't allowed") : offline(); return; }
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
      pageHead(tx("{people} ranked", { people: plural(d.count, "person", "people") }), again ? () => this.settleResult(code, d) : () => this.settle()),
      again ? null : h("div", { class: "ru-x-banner", text: d.count > 1 ? tx("{name} started this, {n} have ranked", { name: d.n, n: d.count }) : tx("{name} started this", { name: d.n }) }),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, mix, true),
      label(tx("Your first name")), name,
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: again ? tx("Save my order") : tx("Done: see the group's order"), onclick: async (e) => {
        const n = name.value.trim().slice(0, 20);
        if (!picked) { err.textContent = tx("Pick all {n} first", { n: d.items.length }); return; }
        if (!n) { err.textContent = tx("Add your name first"); name.focus(); return; }
        this.st.set("fname", n);
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("rank_debate", { code: code, dev: this.dev(), name: n, ord: picked, at_table: false });
        btn.disabled = false;
        if (got && got.error === "taken") { err.textContent = tx("{name} has ranked already, try {name} S", { name: n }); return; }
        if (got && got.error === "gone") { this.settle(tx("That debate has closed")); return; }
        if (!got || got.error) { err.textContent = offline(); return; }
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
      const who = (d.ranks || []).filter((r) => !r.me).map((r) => r.name).concat(me ? [tx("you")] : []);
      if (d.count < 2) {
        this.page("settle-result", "friends", [
          pageHead(tx("{people} ranked", { people: plural(1, "person", "people") }), () => this.settle()),
          h("h2", { class: "ru-x-h", text: d.q }),
          h("div", { class: "ru-x-banner", text: this.cloud ? tx("Only you so far, send it to the group") : tx("Only you so far, pass the phone") }),
          h("div", { class: "ru-x-buttons" },
            this.cloud ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: tx("Send to the group"), onclick: (e) => this.settleSend(code, d, "debate", e.currentTarget) }) : null,
            h("button", { class: "ru-btn" + (this.cloud ? "" : " ru-btn-primary"), type: "button", "data-act": "table", text: tx("Pass the phone"), onclick: () => this.settleTable(code, d) })),
          me ? label(tx("Your order")) : null,
          me ? h("div", { class: "ru-order" }, me.order.map((it, k) => h("div", { class: "ru-gr" }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[it] })))) : null,
          h("button", { class: "ru-link", type: "button", "data-act": "new", text: tx("Start a new debate"), onclick: () => this.settle() })
        ]);
        return;
      }
      const t = tally(d.items, d.ranks), calls = [];
      if (t.odd) {
        const r = d.ranks[t.odd.who];
        calls.push(h("div", { class: "ru-call odd", "data-call": "odd" }, h("b", { text: tx("Odd one out") }), h("span", { text: r.me ? tx("You") : r.name }),
          h("small", { text: r.me ? tx("You put {item} {a}, the group says {b}", { item: d.items[t.odd.item], a: ord(t.odd.put + 1), b: ord(t.odd.group + 1) }) : tx("Put {item} {a}, the group says {b}", { item: d.items[t.odd.item], a: ord(t.odd.put + 1), b: ord(t.odd.group + 1) }) })));
      }
      if (t.twin) {
        const r = d.ranks[t.twin.who];
        calls.push(t.twin.of > 2
          ? h("div", { class: "ru-call twin", "data-call": "twin" }, h("b", { text: tx("Your twin") }), h("span", { text: r.name }), h("small", { text: tx("{n}% the same order as you", { n: t.twin.score }) }))
          : h("div", { class: "ru-call twin", "data-call": "twin" }, h("b", { text: tx("You and {name}", { name: r.name }) }), h("span", { text: tx("{n}% the same order", { n: t.twin.score }) })));
      }
      if (t.all) calls.push(h("div", { class: "ru-call all", "data-call": "all" }, h("b", { text: t.all.but === null ? tx("Everyone agrees") : tx("All but one agree") }), h("span", { text: agree(d, t) })));
      else if (t.split) calls.push(h("div", { class: "ru-call split", "data-call": "split" }, h("b", { text: tx("Split the group") }), h("span", { text: d.items[t.split.item] }),
        h("small", { text: tx("Ranked anywhere from {a} to {b}", { a: ord(t.split.hi + 1), b: ord(t.split.lo + 1) }) })));
      const mypos = me ? (() => { const p = []; me.order.forEach((it, k) => { p[it] = k; }); return p; })() : null;
      const all = h("details", { class: "ru-allorders" }, h("summary", { text: tx("Everyone's order") }),
        d.ranks.map((r) => h("div", { class: "each" }, h("b", { text: I.colon(r.me ? tx("You") : r.name) }), h("span", { text: r.order.map((it, k) => (k + 1) + " " + d.items[it]).join(" · ") }))));
      all.open = open;
      all.addEventListener("toggle", () => { open = all.open; });
      this.page("settle-result", "friends", [
        pageHead(tx("{people} ranked", { people: plural(d.count, "person", "people") }), () => this.settle()),
        h("h2", { class: "ru-x-h", text: d.q }),
        h("p", { class: "ru-sub", text: tx("{names} ranked it", { names: names(who) }) }),
        h("div", { class: "ru-calls" }, calls),
        label(tx("The group's order")),
        h("div", { class: "ru-order" }, t.group.map((it, k) => h("div", { class: "ru-gr", "data-item": d.items[it] }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: d.items[it] }),
          mypos ? h("span", { class: "you" + (mypos[it] === k ? " same" : ""), text: tx("You: {place}", { place: ord(mypos[it] + 1) }) }) : null))),
        h("div", { class: "ru-x-buttons" },
          this.cloud ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send", text: tx("Send to the group"), onclick: (e) => this.settleSend(code, d, "result", e.currentTarget) }) : null,
          h("button", { class: "ru-btn" + (this.cloud ? "" : " ru-btn-primary"), type: "button", "data-act": "table", text: tx("Pass the phone"), onclick: () => this.settleTable(code, d) })),
        all,
        h("div", { class: "ru-x-buttons" },
          h("button", { class: "ru-btn", type: "button", "data-act": "final", text: tx("Share the final order"), onclick: (e) => this.settleSend(code, d, "final", e.currentTarget) }),
          me ? h("button", { class: "ru-link", type: "button", "data-act": "change", text: tx("Change my order"), onclick: () => this.settleRankIt(code, d, true) }) : null,
          h("button", { class: "ru-link", type: "button", "data-act": "new", text: tx("Start a new debate"), onclick: () => this.settle() }))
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
    // A debate kept only on this phone (no server) can't be opened elsewhere: share the words alone.
    const link = this.cloud ? this.debateLink(code) : "", me = this.myName() || tx("me");
    let words;
    const head = tx("Settle it") + ": " + d.q;
    if (what === "debate") words = head + "\n" + tx("I've ranked it, your turn");
    else {
      const t = tally(d.items, d.ranks);
      const agreed = t.all ? agree(d, t, me) : "";
      const oddName = t.odd ? (d.ranks[t.odd.who].me ? me : d.ranks[t.odd.who].name) : "";
      if (what === "result") {
        words = head + "\n" + tx("{n} of us have ranked", { n: d.count }) + (t.odd ? "\n" + tx("Odd one out so far: {name}", { name: oddName }) : "") +
          (agreed ? "\n" + agreed : "") + "\n" + tx("Your turn");
      } else {
        words = head + "\n" + tx("The group's order ({n} ranked):", { n: d.count }) + "\n" + t.group.map((it, k) => (k + 1) + " " + d.items[it]).join("\n") +
          (t.odd ? "\n" + tx("Odd one out: {name}", { name: oddName }) : "") + (agreed ? "\n" + agreed : "");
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
        if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: words + "\n" + link }); this.note("share", null, "settle-final"); return; }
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
    x.fillStyle = "#4B2FD0"; x.font = "800 40px Rubik, system-ui, sans-serif"; x.fillText(tx("Settle it"), 80, 120);
    x.fillStyle = "#17122B"; fit(d.q, 76, 800, W - 160); x.fillText(d.q, 80, 215);
    x.fillStyle = "#5C5677"; x.font = "600 36px Rubik, system-ui, sans-serif"; x.fillText(tx("The group's order") + " · " + tx("{n} ranked", { n: d.count }), 80, 285);
    const rowH = Math.min(130, Math.floor(720 / t.group.length));
    t.group.forEach((it, k) => {
      const top = 330 + k * rowH, mid = top + (rowH - 20) / 2;
      box(80, top, W - 160, rowH - 20, 28, "#FFFFFF");
      box(110, mid - 34, 68, 68, 34, k === 0 ? "#FFD23F" : "#EEEBF6");
      x.fillStyle = "#17122B"; x.font = "800 36px Rubik, system-ui, sans-serif"; x.textAlign = "center"; x.fillText(String(k + 1), 144, mid + 13);
      x.textAlign = "left"; fit(d.items[it], 46, 700, W - 340); x.fillText(d.items[it], 205, mid + 16);
    });
    const line = t.odd ? tx("Odd one out: {name}", { name: d.ranks[t.odd.who].name }) : t.all ? agree(d, t) : null;
    if (line) { fit(line, 44, 800, W - 240); const w = Math.min(x.measureText(line).width + 80, W - 160); box(80, 1100, w, 96, 48, t.odd ? "#FFDAD5" : "#C8F3DD"); x.fillStyle = "#17122B"; x.fillText(line, 120, 1162); }
    x.fillStyle = "#5C5677"; x.font = "700 34px Rubik, system-ui, sans-serif"; x.fillText(title, 80, 1290);
    return c;
  }

  // One phone round the table: each person ranks; the result at the end.
  App.prototype.settleTable = function (code, d, done) {
    done = done || [];
    const err = h("p", { class: "ru-err", role: "status" });
    const name = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: tx("Their first name"), "aria-label": tx("Who's next"), autocapitalize: "words",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } } });
    const go = () => {
      const n = name.value.trim().slice(0, 20);
      if (!n) { err.textContent = tx("Type the next person's name"); return; }
      if ((d.names || []).concat(done).some((x) => x.toLowerCase() === n.toLowerCase())) { err.textContent = tx("{name} has ranked already", { name: n }); return; }
      this.settleTurn(code, d, done, n);
    };
    this.page("settle-table", "friends", [
      pageHead(tx("Pass the phone"), () => this.settleResult(code, d)),
      h("h2", { class: "ru-x-h", text: tx("Who's next?") }),
      h("div", { class: "ru-addrow" }, name, h("button", { class: "ru-btn", type: "button", "data-act": "start-turn", text: tx("Start"), onclick: go })),
      err,
      done.length ? h("p", { class: "ru-small", text: tx("Ranked on this phone: {names}", { names: names(done) }) }) : null,
      h("button", { class: "ru-btn", type: "button", "data-act": "table-done", text: tx("Everyone's done: show the result"), onclick: async () => { const now = await getDebate(this, code); this.settleResult(code, now && !now.error ? now : d); } })
    ]);
    name.focus({ preventScroll: true });
  };
  App.prototype.settleTurn = function (code, d, done, player) {
    const err = h("p", { class: "ru-err", role: "status" });
    let picked = null;
    const mix = shuffle(d.items.map((_, i) => i), E.rng(E.hash("settle:" + code + ":" + player.toLowerCase())));
    this.page("settle-turn", "friends", [
      pageHead(tx("{name}'s turn", { name: player }), () => this.settleTable(code, d, done)),
      h("h2", { class: "ru-x-h", text: d.q }),
      ranker(d.items, (o) => { picked = o; err.textContent = ""; }, mix, true),
      err,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "done", text: tx("Done"), onclick: async (e) => {
        if (!picked) { err.textContent = tx("Pick all {n} first", { n: d.items.length }); return; }
        const btn = e.currentTarget; btn.disabled = true;
        const got = await this.debateCall("rank_debate", { code: code, dev: this.dev(), name: player, ord: picked, at_table: true });
        btn.disabled = false;
        if (got && got.error === "taken") { err.textContent = tx("{name} has ranked already", { name: player }); return; }
        if (!got || got.error) { err.textContent = offline(); return; }
        this.note("play", "settle-table", null, d.items.length);
        d = got; done.push(player);
        this.page("settle-thanks", "friends", [
          pageHead(tx("Pass the phone"), null),
          h("div", { class: "ru-x-center ru-thanks" }, h("span", { class: "tick", "aria-hidden": "true" }, icon(T._.TICK, 40, "currentColor", 3)),
            h("h2", { class: "ru-x-h", text: tx("Thanks, {name}", { name: player }) }), h("p", { class: "ru-sub", text: tx("Pass the phone on") })),
          h("div", { class: "ru-x-buttons" },
            h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "next-person", text: tx("Next person"), onclick: () => this.settleTable(code, d, done) }),
            h("button", { class: "ru-btn", type: "button", "data-act": "table-done", text: tx("Everyone's done: show the result"), onclick: () => this.settleResult(code, d) }))
        ]);
      } })
    ]);
  };

  App.prototype.openDebate = async function (code) {
    if (!/^[a-z0-9]{5}$/.test(code)) { this.settle(); return; }
    this.page("settle-open", "friends", [pageHead(tx("Settle it"), () => this.settle()), h("p", { class: "ru-sub", text: tx("Loading the debate…") })]);
    const d = await getDebate(this, code);
    if (this.el.dataset.state !== "settle-open") return;
    if (!d || d.error) {
      this.page("settle-open", "friends", [pageHead(tx("Settle it"), () => this.settle()),
        h("h2", { class: "ru-x-h", text: tx("This debate isn't here") }),
        h("p", { class: "ru-sub", text: d && d.error === "gone" ? tx("It may have closed or the link was cut short") : offline() }),
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "new", text: tx("Start a debate"), onclick: () => this.settle() })]);
      return;
    }
    if (d.ranked) this.settleResult(code, d); else this.settleRankIt(code, d);
  };

  // ---- links that open on something ---------------------------------------------------------

  const LINK_KEYS = ["p", "debate", "k", "o", "n", "rush", "tot", "s", "cat", "lvl", "go", "from", "room", "m", "hl", "r", "pack"];
  App.prototype.linkKind = function (q) {
    return q.get("p") === "today" ? "daily" : q.get("room") ? "room" : q.get("debate") ? "debate" : q.get("k") ? "knowme" : q.get("rush") ? "rush" : q.get("tot") ? "tot" : q.get("c") ? "challenge" : q.get("pack") ? "pack" : null;
  };
  App.prototype.openLink = function () {
    if (!root.location || !root.URLSearchParams) return;
    const q = new URLSearchParams(location.search);
    if (!LINK_KEYS.some((k) => q.has(k))) return;
    if (root.history && history.replaceState) { const u = new URL(location.href); LINK_KEYS.forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u); }
    const deckOf = (id) => (id && id !== "all" ? this.decks.find((d) => d.id === id) || null : null);
    const num = (k) => { const v = q.get(k); return v !== null && /^\d{1,10}$/.test(v) ? +v : undefined; };
    const lvl = E.LEVELS[q.get("lvl")] ? q.get("lvl") : undefined;
    // The installed app's shortcuts (manifest.webmanifest) and its start address.
    const go = q.get("go");
    if (go === "streak") { this.streakPage("home"); return; }
    if (go === "learned") { this.notebook(); return; }
    if (go === "friends" && this.friends) { this.friends(); return; }
    // Settle it and Know me left the Friends tab on 11 Nov 2026 (Round 17); their links still open, and so do these.
    if (go === "settle") { this.settle(); return; }
    if (go === "knowme") { this.knowMe(); return; }
    // A fan pack's link (?pack=cricket): that pack's page, its categories.
    const pack = q.get("pack");
    if (pack && this.packs && this.packs().some((x) => x.id === pack)) { this.topic("pack:" + pack); return; }
    if (q.get("p") === "today") {
      const day = E.utcDay(), deck = this.dailyDeck(day);
      if (!this.st.get("daily:" + day, null)) this.start(deck, true);
      return;
    }
    if (q.get("room") && this.openRoom) { this.openRoom(q.get("room")); return; }
    if (q.get("debate")) { this.openDebate(q.get("debate")); return; }
    if (q.get("k")) {
      const list = findList(q.get("k")), o = q.get("o") || "";
      const truth = list && new RegExp("^[0-" + (list.items.length - 1) + "]{" + list.items.length + "}$").test(o) && new Set(o).size === list.items.length ? o.split("").map(Number) : null;
      if (list && truth) this.knowMeGuess(list, truth, (q.get("n") || "").trim().slice(0, 20));
      else this.knowMe();
      return;
    }
    // Rush links: right answers in 60 seconds, the same pairs from the same seed. A link from before 11 Nov 2026's Rush
    // (the board against a clock) counted the same thing, so its score stays one to beat; the old untimed two-card
    // game's (tot=) counted a run, so it opens Rush with no score to beat.
    if (q.get("rush") && num("rush")) { this.tot({ seed: num("rush"), beat: num("s"), deck: deckOf(q.get("cat")), level: lvl }); return; }
    if (q.get("tot") && num("tot")) { this.tot({ seed: num("tot"), deck: deckOf(q.get("cat")), level: lvl }); }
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
      return { ok: false, error: /taken/.test(msg) ? "taken" : /gone/.test(msg) ? "gone" : /full/.test(msg) ? "full" : /^closed$/.test(msg) ? "closed" : /^locked$/.test(msg) ? "locked" : /signed out|JWT/.test(msg) ? "signed out" : /^no$/.test(msg) ? "no" : "bad" };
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
  const DEVICE_ONLY = ["session", "dev", "theme", "sound", "volume", "vibrate", "facts", "lang", "motion", "level", "way", "openRegions", "localDebates", "carry", "how", "draft", "savePrompted", "syncedAt", "reminder"];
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
    { const r = root.URLSearchParams && root.location ? new URLSearchParams(location.search).get("r") : null; this.viaRef = r && /^[a-z0-9]{4,12}$/.test(r) ? r : null; }
    // The day turns over with the game open: the fire, today's puzzle and the week turn over with it.
    this.dayNow = localDay();
    const turnover = () => {
      const d = localDay();
      if (d === this.dayNow) return;
      this.dayNow = d;
      const st = this.el.dataset.state;
      if (st === "home") this.home();
      else if (st === "streakpage") this.streakPage(this.streakFrom);
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) turnover(); });
    root.addEventListener("focus", turnover);
    setInterval(turnover, 30000);
    if (root.TriviwNative && root.TriviwNative.on) { root.TriviwNative.ready(); root.TriviwNative.bar(true); this.nativeRemind(); }
    // Arrived from the old address (moveIn): counted, and someone who had played there is told the new name, once.
    if (this.moved) { this.note("move", null, this.moved); if (this.moved === "played") setTimeout(() => this.toast(tx("Triviw is now Skala"), 5000), 700); this.moved = null; }
    if (!this.cloud) return;
    const came = this.cloud.takeTokens();
    if (came === "in") { this.note("signin"); this.after = () => { this.you(); this.say(tx("Signed in, your progress is saved")); }; }
    if (came === "failed") this.after = () => { this.you(); this.say(tx("That sign-in link didn't work, ask for a new one")); };
    // Anything saved while signed in goes to the server a few seconds later, or as the page closes.
    this.st.changed = (k) => {
      if (this.quiet || !synced(k) || !this.cloud.session()) return;
      clearTimeout(this.pushWait);
      this.pushWait = setTimeout(() => this.pushProgress(), 4000);
    };
    document.addEventListener("visibilitychange", () => { if (document.hidden && this.pushWait) this.pushProgress(); });
    if (this.cloud.session()) this.pullProgress().then((changed) => { if (changed && this.el.dataset.state === "home") this.home(); if (changed && this.el.dataset.state === "you") this.you(); });
    // A first visit says so (n = 1), and a visit from a shared link says which share (ref).
    const first = !this.st.get("seen", null);
    if (first) this.st.set("seen", localDay());
    // A device that had never played when Round 9 arrived: its first games start easier (see isStarter in ui.js).
    if (first && !this.st.get("hintsSeen", false) && !(this.st.get("stats", {}).games || 0) && !this.st.get("recent", []).length) this.st.set("starter", true);
    this.el.dataset.film = String(this.st.get("film", false) === true);
    this.note("open", null, this.via, first ? 1 : null, { ref: this.viaRef });
    if (this.st.get("reminder", false) && canPush() && Notification.permission === "granted") this.reminderSave(false).catch(() => {});
    if (this.after) { const go = this.after; this.after = null; setTimeout(go, 0); }
  };

  // One anonymous count: what happened, never who. Nothing at all without the server.
  App.prototype.note = function (kind, mode, what, n, more) {
    if (!this.cloud) return;
    const m = more || {};
    this.cloud.rpc("count_event", { kind: kind, dev: this.dev(), mode: mode || null, what: what || null, n: typeof n === "number" ? n : null,
      ref: m.ref || null, deck: m.deck || null, tiles: typeof m.tiles === "number" ? m.tiles : null });
  };
  /* Round 9: each link that leaves the game carries a short random code (r), so a visit can be traced to the share that
   * brought it and the counts can say which kinds of share bring new players. No name, no device: just the share. */
  App.prototype.tagLink = function (link) {
    if (!link) return [link, null];
    try {
      const u = new URL(link), a = new Uint32Array(6);
      if (root.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 4294967295); });
      const ref = Array.from(a, (x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
      u.searchParams.set("r", ref);
      return [u.href, ref];
    } catch (e) { return [link, null]; }
  };

  App.prototype.privacyText = function () {
    return this.cloud
      ? [this.signInOn() ? tx("Your scores stay on this device unless you sign in") : tx("Your scores stay on this device"), tx("Plays and shares are counted with no names"), tx("Friends you've played with can see if you played today's puzzle"), tx("In a game with friends, your first name and score are shared with them and deleted after 7 days")]
      : [tx("Your scores stay on this device")];
  };

  // ---- signing in (optional, never a wall) ----------------------------------------------------

  App.prototype.signInBox = function (onSent) {
    const err = h("p", { class: "ru-err", role: "status" });
    const email = h("input", { class: "ru-in", type: "email", inputmode: "email", autocomplete: "email", placeholder: tx("you@example.com"), "aria-label": tx("Your email"), enterkeyhint: "send",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); send.click(); } } });
    const send = h("button", { class: "ru-btn", type: "button", "data-act": "email-send", text: tx("Email me a link"), onclick: async () => {
      const v = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err.textContent = tx("Type your email first"); email.focus(); return; }
      send.disabled = true;
      const r = await this.cloud.emailLink(v);
      send.disabled = false;
      if (r === "sent") { box.replaceChildren(h("p", { class: "ru-ok", role: "status", text: tx("Check your email, we sent a link to {email}", { email: v }) })); if (onSent) onSent(); return; }
      err.textContent = r === "busy" ? tx("Too many emails, try again in a minute") : r === "offline" ? offline() : tx("Couldn't send the email, check the address");
    } });
    // His note, 11 Nov 2026: "When I click on sign in via google it shows an error. Remove this option. Just entering email
    // is fine." (Google's sign-in was never set up on the live server.)
    const box = h("div", { class: "ru-signin" },
      h("div", { class: "ru-addrow" }, email, send),
      err);
    return box;
  };

  // The database is on for rooms and counts; signing in is its own switch, off until he decides (see BLUEPRINT).
  App.prototype.signInOn = function () { return !!(this.cloud && (this.o.signIn || root.TRIVIW_SIGNIN) && !(root.TriviwNative && root.TriviwNative.on)); };
  App.prototype.accountCard = function () {
    // Inside the phone app an email link has no way back in yet: progress stays on the phone there.
    if (!this.signInOn()) return null;
    const s = this.cloud.session();
    if (s) {
      return h("section", { class: "ru-card ru-account in", "aria-label": tx("Your account") },
        h("p", null, rich("Signed in as {who}", { who: h("b", { text: s.email || tx("you") }) })),
        h("button", { class: "ru-btn", type: "button", "data-act": "signout", text: tx("Sign out"), onclick: async () => { await this.cloud.signOut(); this.you(); this.say(tx("Signed out, your progress stays on this device")); } }));
    }
    return h("section", { class: "ru-card ru-account", "aria-labelledby": "ru-save-title" },
      h("h2", { id: "ru-save-title", class: "ru-account-h", text: tx("Save your progress") }),
      h("p", { class: "ru-small", text: tx("Optional: keep your streak and medals on every device") }),
      this.signInBox());
  };

  App.prototype.accountRows = function (from) {
    const rem = this.reminderRow(() => this.settings(from));
    const out = rem ? [label(tx("Reminders")), h("div", { class: "ru-card ru-rows" }, rem)] : [];
    if (!this.cloud || !this.cloud.session()) return out.length ? out : null;
    const row = (act, words, sub, fn, danger) => h("button", { class: "ru-row" + (danger ? " ru-row-danger" : ""), type: "button", "data-act": act, onclick: fn },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), icon(PATH.next, 18, "currentColor", 2.4));
    return out.concat([label(tx("Account")), h("div", { class: "ru-card ru-rows" },
      row("signout", tx("Sign out"), this.cloud.session().email || null, async () => { await this.cloud.signOut(); this.settings(from); this.say(tx("Signed out")); }),
      row("delete-account", tx("Delete my account"), tx("This device keeps its progress"), () => this.confirmDeleteAccount(from), true))]);
  };

  App.prototype.confirmDeleteAccount = function (from) {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "delete-yes", text: tx("Delete my account") });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "delete-no", text: tx("Cancel") });
    const err = h("p", { class: "ru-err", role: "status" });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-del-title", "aria-describedby": "ru-del-text" },
      h("h3", { id: "ru-del-title", text: tx("Delete your account?") }),
      h("p", { id: "ru-del-text", text: tx("Your account and saved progress will be deleted, and you can't undo it") }),
      err, h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", async () => {
      yes.disabled = true;
      const r = await this.cloud.rpc("delete_my_account", {}, true);
      yes.disabled = false;
      if (!r.ok && r.error !== "signed out") { err.textContent = offline(); return; }
      this.st.del("session");
      close();
      this.settings(from);
      this.say(tx("Your account was deleted"));
    });
    no.focus({ preventScroll: true });
  };

  // After the first daily puzzle, once: the moment a streak is worth keeping.
  App.prototype.endExtras = function (mode) {
    if (mode !== "daily" || !this.signInOn() || this.cloud.session() || this.st.get("savePrompted", false)) return null;
    this.st.set("savePrompted", true);
    return h("div", { class: "ru-savenote" },
      h("span", { text: tx("Keep your streak on every device") }),
      h("button", { class: "ru-link", type: "button", "data-act": "save-progress", text: tx("Save your progress"), onclick: () => {
        const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-si-title" },
          h("h3", { id: "ru-si-title", text: tx("Save your progress") }),
          h("p", { text: tx("Keep your streak and medals on every device") }),
          this.signInBox(),
          h("button", { class: "ru-btn", type: "button", "data-act": "not-now", text: tx("Not now"), onclick: () => closeIt() }));
        const closeIt = this.overlay(card, null, false);
      } }));
  };

  T.tally = tally;
  T.merge = merge;
  T.drawDebateCard = drawCard;
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Skala — playing the game with friends (his note, 9 Nov 2026: "the existing game modes ... play them with a friend.
 * They could send an invite link for the game and play"). Load after more.js.
 *
 *   A room is one game: a mode, a category, a difficulty and a seed. The seed deals the same tiles to everyone, so
 *   friends can play at the same moment and watch each other's scores, or later and land on the same results list.
 *   The server (supabase/migrations/20261109000000_rooms.sql) keeps first names and scores for 7 days, nothing else.
 *   Pass the phone is the same game on one phone with no server at all.
 * Names typed by players are only ever set with textContent. */
(function (root) {
  "use strict";
  const T = root.Triviw, E = root.RankUpEngine;
  if (!T || !T._) throw new Error("Skala: load more.js before friends.js");
  const { App, h, icon, PATH, CROSS, TICK, LEVEL_NAMES, WAYS, segment, setting, win, pageHead, refill, tx, rich } = T._;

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
    const d = this.decks.find((x) => x.id === deck);
    return d ? d.name : deck;
  };
  const deckArt = (mode, deck) => win(deck === "all" ? (mode === "classic" ? "tour" : "mix") : deck, 52);
  App.prototype.roomLine = function (mode, level) { return [T._.wayName(mode), LEVEL_NAMES[level]].join(" · "); };
  App.prototype.gameCardEl = function (v) {
    return h("div", { class: "ru-gamecard" }, deckArt(v.mode, v.deck), h("div", { class: "tx" }, h("b", { text: this.roomDeckName(v.mode, v.deck) }), h("small", { text: this.roomLine(v.mode, v.level) })));
  };
  App.prototype.roomLink = function (code, mode, deck, name) { return this.linkWith({ room: code, m: mode, cat: deck, n: name }); };
  App.prototype.inviteText = function (mode, deck) { return deck === "all" && mode !== "classic" ? tx("Mixed puzzle: who gets more right?") : tx("{game} puzzle: who gets more right?", { game: this.roomDeckName(mode, deck) }); };
  const shareCopies = () => !((root.TriviwNative && root.TriviwNative.on) || (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches));

  // ---- starting one: the sheet behind "With a friend" ------------------------------------------------

  App.prototype.pickDeckFor = function () {
    const recent = this.st.get("recent", []).map((id) => this.decks.find((d) => d.id === id)).filter(Boolean);
    return (recent[0] || this.decks[Math.floor(Math.random() * this.decks.length)]).id;
  };
  // `o`: what the category sheet had chosen (a mode, a category), else the last ones played.
  App.prototype.together = function (o) {
    o = o || {};
    const c = { mode: o.mode || this.way(), deck: o.deck || this.pickDeckFor(), level: this.level(), pass: !this.cloud, picking: false, name: this.myName(), names: [this.myName(), ""], err: "" };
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
    const startPass = () => {
      const names = [];
      c.names.forEach((x) => { const n = x.trim().slice(0, 20); if (n && !names.some((y) => y.toLowerCase() === n.toLowerCase())) names.push(n); });
      if (names.length < 2) { c.err = tx("Add at least two names"); draw(); return; }
      this.st.set("fname", names[0]);
      close();
      this.passStart(c.mode, c.deck, c.level, names);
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
      const passBoxes = c.names.map((n, i) => {
        const b = h("input", { class: "ru-in", type: "text", maxlength: "20", placeholder: tx("Player {n}", { n: i + 1 }), "aria-label": tx("Player {n}", { n: i + 1 }), autocapitalize: "words", oninput: (e) => { c.names[i] = e.target.value; } });
        b.value = n;
        return b;
      });
      refill(panel,
        h("div", { class: "grab", "aria-hidden": "true" }),
        head(tx("Play with friends"), o.back ? () => { close(); o.back(); } : null),
        setting(tx("Mode"), null, segment(tx("Mode"), Object.keys(WAYS).map((k) => [k, WAYS[k].name]), c.mode, (m) => { c.mode = m; draw("seg"); })),
        setting(tx("Category"), null, h("button", { class: "ru-pickrow on", type: "button", "data-act": "pick", onclick: () => { c.picking = true; draw(); } }, deckArt(c.mode, c.deck), h("span", { class: "nm", text: this.roomDeckName(c.mode, c.deck) }), h("span", { class: "ch", text: tx("Change") }))),
        setting(tx("Difficulty"), null, segment(tx("Difficulty"), Object.keys(E.LEVELS).map((l) => [l, LEVEL_NAMES[l]]), c.level, (l) => { c.level = l; draw("seg"); })),
        c.pass
          ? setting(tx("Players"), null, [h("div", { class: "ru-passnames" }, passBoxes),
              c.names.length < MOST ? h("button", { class: "ru-link", type: "button", "data-act": "add-player", text: tx("Add a player"), onclick: () => { c.names.push(""); draw("add"); const all = panel.querySelectorAll(".ru-passnames input"); all[all.length - 1].focus(); } }) : null])
          : setting(tx("Your first name"), null, nameBox),
        c.err ? h("p", { class: "ru-err", role: "status", text: c.err }) : null,
        // His note, 11 Nov 2026: passing the phone matters less than sending an invite, so it is a smaller button beside it.
        c.pass
          ? h("button", { class: "ru-btn ru-btn-primary ru-sheetgo", type: "button", "data-act": "pass-start", text: tx("Start"), onclick: startPass })
          : h("div", { class: "ru-sheetgos" },
              h("button", { class: "ru-btn ru-btn-primary ru-sheetgo", type: "button", "data-act": "send-invite", text: tx("Send invite"), onclick: send }),
              h("button", { class: "ru-btn ru-btn-friend ru-passbtn", type: "button", "data-act": "switch", onclick: () => { c.pass = true; c.err = ""; draw(); } }, icon(PATH.phone, 18, "currentColor", 2.3), h("span", { text: tx("Pass the phone") }))),
        this.cloud && c.pass ? h("button", { class: "ru-link ru-sheetalt", type: "button", "data-act": "switch", text: tx("Or send an invite"), onclick: () => { c.pass = false; c.err = ""; draw(); } }) : null);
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
    if (state !== "room" && state !== "passturn") this.dropRoom();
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
        h("div", { class: "ru-roomend" }, actions))
    ]);
    const before = JSON.stringify(v);
    let last = before;
    this.roomEvery(1300, async () => {
      const r = await this.cloud.rpc("get_room", { code: v.code, dev: this.dev() });
      if (this.el.dataset.state !== "room" || !this.room || this.room.code !== v.code || !r.ok) return;
      this.room.view = r.data;
      const now = JSON.stringify(r.data.players.map((p) => [p.name, p.state, p.score])) + r.data.started + r.data.joined;
      if (now === last) return;
      last = now;
      const fresh = this.waitingList(r.data);
      if (this.roomList && this.roomList.isConnected) { this.roomList.replaceWith(fresh); this.roomList = fresh; }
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
  App.prototype.roomDeckKnown = function (v) { return v.deck === "all" || this.decks.some((d) => d.id === v.deck); };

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
    const deck = r.deck === "all" ? null : this.decks.find((d) => d.id === r.deck);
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
  // "Box office puzzle", "World Tour puzzle", "Mixed puzzle": what was played, the way the invite says it.
  App.prototype.roomTrivia = function (mode, deck) { return deck === "all" && mode !== "classic" ? tx("Mixed puzzle") : tx("{game} puzzle", { game: this.roomDeckName(mode, deck) }); };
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
    if (r.local) { this.passDone(res); return; }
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
  App.prototype.roomResultsFill = function (panel, v, mine, board) {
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
    const list = this.st.get("rooms", []).filter((x) => x.at > week && (x.d === "all" || this.decks.some((d) => d.id === x.d)));
    if (!list.length) return null;
    return h("section", { class: "ru-myrooms", "aria-label": tx("Your games") },
      h("h2", { class: "ru-label", text: tx("Your games") }),
      h("div", { class: "ru-card ru-rows" }, list.map((x) => h("button", { class: "ru-row", type: "button", "data-room": x.c, onclick: () => this.openRoom(x.c) },
        h("span", { class: "tx" }, h("b", { text: this.roomDeckName(x.m, x.d) }), h("small", { text: T._.wayName(x.m) })), icon(PATH.next, 18, "currentColor", 2.4)))));
  };

  // ---- pass the phone: the same game on one phone, no internet needed --------------------------------

  App.prototype.passStart = function (mode, deck, level, names) {
    this.note("play", "pass", mode);
    this.room = { local: true, mode: mode, deck: deck, level: level, seed: newSeed(), at: 0, players: names.map((n) => ({ name: n, score: null, tiles: 0 })) };
    this.passTurn();
  };
  App.prototype.passTurn = function () {
    const r = this.room, p = r.players[r.at], prev = r.players[r.at - 1];
    const status = (x, i) => (x.score !== null ? scoreWords(x.score, r.mode) : i === r.at ? tx("Next") : tx("Waiting"));
    this.page("passturn", null, [
      h("div", { class: "ru-roomwrap ru-passwrap" },
        h("header", { class: "ru-top ru-subtop" },
          h("button", { class: "ru-round", type: "button", "data-act": "pass-quit", "aria-label": tx("Exit"), onclick: () => this.home() }, icon(CROSS, 20, "currentColor", 3)),
          h("h1", { class: "ru-page-title", text: tx("Pass the phone") })),
        h("div", { class: "ru-turn" },
          avatar(p.name, r.at, "big"),
          h("h2", { text: tx("{name}'s turn", { name: p.name }) }),
          prev ? h("p", { text: tx("{name} got {score}", { name: prev.name, score: scoreWords(prev.score, r.mode) }) }) : null),
        h("div", { class: "ru-players" }, r.players.map((x, i) => h("div", { class: "row" }, avatar(x.name, i), h("span", { class: "n", text: x.name }), h("span", { class: "s", text: status(x, i) })))),
        h("div", { class: "ru-roomend" }, h("button", { class: "ru-btn ru-btn-primary ru-roomgo", type: "button", "data-act": "turn-start", text: tx("Start"), onclick: () => this.playRoom(r) })))
    ]);
  };
  App.prototype.passDone = function (res) {
    const r = this.room;
    r.players[r.at].score = res.score;
    r.players[r.at].tiles = res.tiles;
    r.players[r.at].path = bits(res.marks);
    r.at++;
    if (r.at < r.players.length) { this.passTurn(); return; }
    const v = { mode: r.mode, deck: r.deck, level: r.level, players: r.players.map((p) => ({ name: p.name, state: "done", score: p.score, tiles: p.tiles, path: p.path || "", idle: 0, me: false })) };
    const list = ranked(v), top = list[0].score, leaders = list.filter((p) => p.score === top);
    const title = leaders.length > 1 ? tx("A tie for first") : tx("{name} won", { name: leaders[0].name });
    this.celebrate(); this.sfx("best");
    const again = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "rematch", text: tx("Rematch"), onclick: () => { r.seed = newSeed(); r.at = 0; r.players.forEach((p) => { p.score = null; p.tiles = 0; p.path = ""; }); this.clearLayers(); this.passTurn(); } });
    const panel = h("section", { class: "ru-panel ru-roompanel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      h("div", { class: "ru-end-head" }, h("div", null, h("h2", { id: "ru-end-title", text: title }), h("p", { class: "ru-end-sub", text: this.roomDeckName(r.mode, r.deck) + " · " + T._.wayName(r.mode) + " · " + LEVEL_NAMES[r.level] }))),
      v.players.length <= 6 ? this.roomStacks(v) : this.resultList(v),
      h("div", { class: "ru-actions" }, h("div", { class: "ru-actions-row" }, again, h("button", { class: "ru-btn", type: "button", "data-act": "room-share", text: tx("Share"), onclick: (e) => this.roomShare(v, e.currentTarget, "") })), h("button", { class: "ru-btn", type: "button", "data-act": "home", text: tx("Home"), onclick: () => this.home() })));
    this.overlay(panel, () => this.home(), true);
    again.focus({ preventScroll: true });
    this.say(title);
    if (this.gameDone) this.gameDone("room"); // the phone's streak: its moment waits until everyone has played
  };

})(typeof globalThis !== "undefined" ? globalThis : this);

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
      h("p", { class: "ru-sub", text: tx("Five come one at a time, no going back") }),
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
      if (at < BLIND) draw(); else this.blindEnd(o, deck, lvl, seed, slots);
    };
    draw();
  };
  App.prototype.blindEnd = function (o, deck, lvl, seed, slots) {
    const truth = slots.slice().sort((a, b) => b.value - a.value), ok = slots.map((c, i) => c === truth[i]), right = ok.filter(Boolean).length;
    this.note("end", "blind", deck.id, right, { deck: deck.id, tiles: BLIND });
    if (this.histAdd) this.histAdd({ m: "blind", d: deck.id, l: lvl, s: right, n: BLIND, r: right, of: BLIND, tl: truth.map((c) => [c.id, slots.indexOf(c) === truth.indexOf(c) ? 1 : 0]) });
    if (this.gameDone) this.gameDone("blind");
    const name = this.myName(), link = this.linkWith(Object.assign({ blind: seed, cat: deck.id, lvl: lvl, s: right }, name ? { n: name } : {}));
    const text = tx("Blind rank, {name}: {a} of 5", { name: deck.name, a: right }) + "\n" + tickRow(ok) + "\n" + tx("Can you beat me?");
    const vs = o.beat !== undefined ? (right > o.beat ? tx("You beat {name}'s {n}", { name: o.by || tx("your friend"), n: o.beat }) : right === o.beat ? tx("You tied with {name} on {n}", { name: o.by || tx("your friend"), n: o.beat }) : tx("{name} got {n}", { name: o.by || tx("Your friend"), n: o.beat })) : null;
    this.page("blind-end", null, [
      pageHead(tx("Blind rank"), () => this.friends()),
      h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: right, b: BLIND }) }), h("p", { class: "ru-sub", text: vs || tx("in the right place") })),
      squares(ok),
      // Your five in the order you put them (mockup B): each one right, or where it really goes.
      h("section", { class: "ru-hpath ru-blindmine" },
        deck.top ? h("span", { class: "ru-hsign", text: deck.top }) : null,
        slots.map((c, i) => h("div", { class: "ru-htile", "data-id": c.id, "data-slot": String(i) }, h("span", { class: "no", text: String(i + 1) }),
          h("span", { class: "tx" }, h("b", { text: c.label }),
            h("span", { class: "ru-reallyline" }, h("small", { text: E.format(c.value, deck.format) }),
              h("span", { class: "ru-really" + (ok[i] ? " ok" : ""), text: ok[i] ? tx("Right@@one in the right place") : tx("Really number {n}", { n: truth.indexOf(c) + 1 }) }))))),
        deck.bottom ? h("span", { class: "ru-hsign", text: deck.bottom }) : null),
      h("div", { class: "ru-x-buttons" },
        h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "blind-share", text: o.beat !== undefined ? tx("Challenge back") : tx("Challenge friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "blind") }),
        h("button", { class: "ru-btn", type: "button", "data-act": "blind-again", text: tx("Play again"), onclick: () => this.blindPlay({ deck: deck, lvl: lvl }) }))
    ]);
    this.fitHistory && this.fitHistory();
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
    const row = (x, k) => h("div", { class: "ru-item" + (same ? (same[k] ? " ok" : " miss") : ""), "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }),
      h("span", { class: "nm" }, list.items[x], same && !same[k] ? h("small", { text: by ? tx("{name} put {x}", { name: by, x: list.items[theirs[k]] }) : tx("Your friend put {x}", { x: list.items[theirs[k]] }) }) : null));
    this.page("blind-end", null, [
      pageHead(tx("Blind rank"), () => this.friends()),
      theirs ? h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: agree, b: BLIND }) }),
        h("p", { class: "ru-sub", text: by ? tx("in the same place as {name}", { name: by }) : tx("in the same place as your friend") })) : null,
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
  App.prototype.quizBoard = function (d) {
    const list = findList(d.list), of = list ? list.items.length : 5;
    if (!d.board || !d.board.length) return h("p", { class: "ru-nempty", text: tx("No one yet: send it to your friends") });
    return h("ol", { class: "ru-board-list", "aria-label": tx("Who knows {name} best", { name: d.maker }) },
      d.board.map((b, i) => h("li", { class: b.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }), h("b", { text: b.me ? tx("You") : b.name }), h("span", { class: "sc", text: tx("{a} of {b}", { a: b.score, b: of }) }))));
  };
  App.prototype.quizShow = function (d) {
    const list = findList(d.list);
    if (!list) { this.friends(); return; }
    const link = this.linkWith({ quiz: d.code, n: d.maker }), text = tx("How well do you know me? Rank my {what}", { what: list.what });
    const me = d.mine, mineOrd = d.mineOrd || null, ord = d.ord || [];
    const right = mineOrd ? mineOrd.filter((x, k) => x === ord[k]).length : 0;
    this.page("quiz", "friends", [
      pageHead(tx("How well do you know me?"), () => this.friends()),
      me ? null : h("div", { class: "ru-x-center" }, h("div", { class: "ru-x-big", text: tx("{a} of {b}", { a: right, b: ord.length }) }), h("p", { class: "ru-sub", text: right >= 4 ? tx("You know {name} well", { name: d.maker }) : right >= 2 ? tx("Not bad") : tx("Time to get to know {name} better", { name: d.maker }) })),
      me ? null : squares(mineOrd.map((x, k) => x === ord[k])),
      h("h2", { class: "ru-x-h", text: me ? tx("Your {what}", { what: list.what }) : tx("{name}'s order:", { name: d.maker }) }),
      h("div", { class: "ru-items" }, ord.map((i, k) => h("div", { class: "ru-item" + (me ? "" : mineOrd[k] === i ? " ok" : " miss"), "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: list.items[i] })))),
      h("h2", { class: "ru-x-h", text: tx("Who knows {name} best", { name: me ? tx("you") : d.maker }) }),
      this.quizBoard(d),
      h("div", { class: "ru-x-buttons" },
        me ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "quiz-send", text: tx("Send to friends"), onclick: (e) => this.shareText(text, link, e.currentTarget, "quiz") })
          : h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "quiz-own", text: tx("Make your own"), onclick: () => this.quizMake(d.list) }),
        me ? h("button", { class: "ru-btn", type: "button", "data-act": "quiz-new", text: tx("Make another"), onclick: () => this.quizMake(d.list) }) : null)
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
      this.note("end", "quiz", d.list, (r.data.mineOrd || []).filter((x, k) => x === r.data.ord[k]).length);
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
      h("p", { class: "ru-sub", text: tx("Ask about something still to happen, and list the options") }),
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
      keep(this.st, "calls", { code: r.data.code, q: r.data.q });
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
  const lockNote = (d) => {
    if (!d.closes || d.settled) return null;
    let when = "";
    try { when = new Date(d.closes).toLocaleString(document.documentElement.dataset.lang || undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { when = String(d.closes).slice(0, 16).replace("T", " "); }
    return h("p", { class: "ru-small ru-calllocknote", text: d.open === false ? tx("Calls closed {when}", { when: when }) : tx("Calls close {when}", { when: when }) });
  };
  App.prototype.callShow = function (d) {
    const link = this.linkWith({ call: d.code, q: d.q, n: d.maker }), text = tx("Call it: {q}", { q: d.q }) + "\n" + tx("Lock your order before it's decided");
    const items = d.items, order = (o) => h("div", { class: "ru-items" }, o.map((i, k) => h("div", { class: "ru-item", "data-rank": String(k + 1) }, h("span", { class: "no", text: String(k + 1) }), h("span", { class: "nm", text: items[i] }))));
    const send = h("button", { class: "ru-btn" + (d.settled ? "" : " ru-btn-primary"), type: "button", "data-act": "call-send", text: d.settled ? tx("Send the results") : tx("Send to friends"), onclick: (e) => this.shareText(d.settled ? text.split("\n")[0] : text, link, e.currentTarget, "call") });
    let body;
    if (d.settled) {
      const mine = (d.table || []).find((t) => t.me);
      body = [
        h("p", { class: "ru-sub", text: tx("How it ended") }), order(d.result),
        h("h2", { class: "ru-x-h", text: tx("Who called it best") }),
        h("ol", { class: "ru-board-list" }, (d.table || []).map((t, i) => h("li", { class: t.me ? "me" : null }, h("span", { class: "n", text: String(i + 1) }), h("b", { text: t.me ? tx("You") : t.name }), h("span", { class: "sc", text: tx("{a} of {b} points", { a: t.points, b: d.most }) })))),
        mine ? null : null,
        h("div", { class: "ru-x-buttons" }, send, h("button", { class: "ru-btn", type: "button", "data-act": "call-new", text: tx("Make a new call"), onclick: () => this.callMake() }))];
    } else if (d.myOrd) {
      body = [
        h("p", { class: "ru-sub", text: tx("Your call") }), order(d.myOrd),
        h("p", { class: "ru-small", text: tx("Called by {names}", { names: d.names.map((x) => x.me ? tx("you") : x.name).join(", ") }) }),
        h("div", { class: "ru-x-buttons" }, send,
          d.mine ? h("button", { class: "ru-btn", type: "button", "data-act": "call-result", text: tx("Enter the result"), onclick: () => this.callResult(d) })
            : d.open === false ? null : h("button", { class: "ru-btn", type: "button", "data-act": "call-change", text: tx("Change my call"), onclick: () => this.callPick(d) }))];
    } else if (d.open === false) {
      // Calls have closed and this friend never called it: who did, and their own call next time.
      body = [
        h("p", { class: "ru-small", text: tx("Called by {names}", { names: d.names.map((x) => x.name).join(", ") }) }),
        h("div", { class: "ru-x-buttons" }, h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "call-new", text: tx("Make a new call"), onclick: () => this.callMake() }))];
    } else return this.callPick(d);
    this.page("callit", "friends", [pageHead(tx("Call it"), () => this.friends()), h("h2", { class: "ru-x-h ru-callq", text: d.q }), lockNote(d), body]);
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
      pageHead(tx("Call it"), () => this.friends()),
      h("div", { class: "ru-x-banner", text: tx("{name} asks", { name: d.maker }) }),
      h("h2", { class: "ru-x-h ru-callq", text: d.q }),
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
      this.callShow(r.data);
    } });
    this.page("callit", "friends", [
      pageHead(tx("Enter the result"), () => this.callShow(d)),
      h("h2", { class: "ru-x-h ru-callq", text: d.q }),
      h("p", { class: "ru-sub", text: tx("Tap them in the order it ended: everyone is scored, and it can't be changed") }),
      ranker(d.items, (order) => { picked = order; save.disabled = !order; }, null, true),
      err, save
    ]);
  };

  // ---- the Friends tab's lists, the links -----------------------------------------------------------------------------

  App.prototype.partyMine = function () {
    const quizzes = this.st.get("quizzes", []), calls = this.st.get("calls", []);
    const rows = [];
    quizzes.forEach((x) => { const l = findList(x.list); if (l) rows.push(h("button", { class: "ru-row", type: "button", "data-quiz": x.code, onclick: () => this.openQuiz(x.code) }, h("span", { class: "tx" }, h("b", { text: tx("Your {what}", { what: l.what }) }), h("small", { text: tx("How well do you know me?") })), icon(PATH.next, 18, "currentColor", 2.4))); });
    calls.forEach((x) => rows.push(h("button", { class: "ru-row", type: "button", "data-call": x.code, onclick: () => this.openCall(x.code) }, h("span", { class: "tx" }, h("b", { text: x.q }), h("small", { text: tx("Call it") })), icon(PATH.next, 18, "currentColor", 2.4))));
    return rows.length ? h("section", { class: "ru-card ru-rows ru-partymine", "aria-label": tx("Your games") }, h("h2", { text: tx("Your games") }), rows) : null;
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
