// Rules tests: node --test test/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../src/engine.js");
const PL = require("../src/places.js");

const index = JSON.parse(fs.readFileSync("decks/index.json", "utf8"));
const decks = index.decks.map((d) => JSON.parse(fs.readFileSync("decks/" + d.file, "utf8")));
const price = decks.find((d) => d.id === "price");

const isSorted = (g) => g.line.every((e, i) => i === 0 || g.line[i - 1].card.value <= e.card.value);
const trueSlot = (g) => g.line.filter((e) => e.card.value < g.hand.value).length;

test("numbers read the way people write them", () => {
  const f = E.format;
  assert.equal(f(18, { prefix: "$" }), "$18");
  assert.equal(f(1500, { prefix: "$" }), "$1.5K");
  assert.equal(f(30000, { prefix: "$" }), "$30K");
  assert.equal(f(1e9, { prefix: "$" }), "$1B");
  assert.equal(f(2923706026, { prefix: "$", sig: 4 }), "$2.924B");
  assert.equal(f(999950, { sig: 3 }), "1M");
  assert.equal(f(-430, { suffix: " m", compactFrom: null }), "-430 m");
  assert.equal(f(132000, { suffix: " seats", compactFrom: null }), "132,000 seats");
  assert.equal(f(1, { suffix: " years", one: " year" }), "1 year");
  assert.equal(f(0.003, { kind: "mass" }), "3 g");
  assert.equal(f(420000, { kind: "mass" }), "420 tonnes");
  assert.equal(f(0.093, { kind: "distance" }), "93 m");
  assert.equal(f(384400, { kind: "distance" }), "384,400 km");
  assert.equal(f(-2568, { kind: "year" }), "2568 BC");
  assert.equal(f(601, { kind: "year" }), "AD 601");
  assert.equal(f(1885, { kind: "year" }), "1885");
  assert.equal(f(355, { kind: "duration" }), "5 min 55 sec");
  assert.equal(f(7235, { kind: "duration" }), "2 hr 1 min");
  assert.equal(f(1440, { kind: "duration", base: "minutes" }), "1 day");
  assert.equal(f(7170, { kind: "duration" }), "2 hr"); // rounded first (Round 26: it was "1 hr 60 min")
  assert.equal(f(119.6, { kind: "duration" }), "2 min");
  assert.equal(f(3599.8, { kind: "duration" }), "1 hr");
  assert.equal(f(-273, { suffix: "°C" }), "-273°C");
});

test("Round 26: every built deck is fit to play in the game (the build drops kr: a check that needs it must not refuse a deck)", () => {
  const built = JSON.parse(fs.readFileSync("dist/decks.json", "utf8")).decks;
  for (const d of built) assert.deepEqual(E.checkDeck(d), [], d.id);
  // Round 28: a retired category ("gone") is left out of the file every phone downloads, and kept in its own file (past days).
  const gone = decks.filter((d) => d.gone);
  assert.equal(built.length + gone.length, index.decks.length);
  assert.ok(!built.some((d) => d.gone), "a retired category in the big file");
  for (const d of gone) assert.deepEqual(E.checkDeck(JSON.parse(fs.readFileSync("dist/decks/" + d.id + ".json", "utf8"))), [], d.id);
});

test("Round 28: retiring a category never changes a day already played, and it never shows again", () => {
  const meta = JSON.parse(fs.readFileSync("dist/decks-meta.json", "utf8")).decks;
  const gone = meta.filter((d) => d.gone);
  assert.ok(gone.length > 0);
  for (const d of gone) {
    assert.ok(d.dailyUntil && d.dailyUntil < d.gone, d.id + ": a retired category needs its last day before it goes");
    assert.ok(!PL.showsFor(d, ["in", "eu", "us", "uk", "cricket"]), d.id + ": a retired category still shows");
  }
  // Every day from 11 Nov to the day before they went, as the live game had it (ad46629, Round 27); up to 10 Nov the test
  // below holds every day.
  const LIVE = ["population", "transfers", "cricketruns", "price", "rivers", "elevation", "worldcupgoals", "price", "films", "olympics", "population", "olympics", "inventions", "f1points", "area", "ytsubs", "population"];
  LIVE.forEach((id, i) => { const day = new Date(Date.parse("2026-11-11T00:00:00Z") + i * 86400000).toISOString().slice(0, 10); assert.equal(E.dailyDeck(meta, day).id, id, day); });
  // And from the day they go, today's puzzle never lands on one.
  for (let t = Date.parse("2026-11-28T00:00:00Z"), n = 0; n < 400; n++, t += 86400000) assert.ok(!E.dailyDeck(meta, new Date(t).toISOString().slice(0, 10)).gone);
});

test("every shipped deck is fit to play", () => {
  for (const d of decks) assert.deepEqual(E.checkDeck(d), [], d.id);
});

test("the checker catches the things that break a deck", () => {
  const base = { id: "t", name: "T", format: {}, cards: [] };
  for (let i = 0; i < 25; i++) base.cards.push({ id: "c" + i, label: "Card " + String.fromCharCode(65 + i), value: (i + 1) * 100 });
  assert.deepEqual(E.checkDeck(base), []);
  const dupe = structuredClone(base); dupe.cards[1].id = "c0";
  assert.match(E.checkDeck(dupe).join(), /duplicate id/);
  const leak = structuredClone(base); leak.cards[2].detail = "costs 300";
  assert.match(E.checkDeck(leak).join(), /gives its value away/);
  const same = structuredClone(base); same.cards[3].value = 100;
  assert.match(E.checkDeck(same).join(), /both show/);
  const small = structuredClone(base); small.cards.length = 10;
  assert.match(E.checkDeck(small).join(), /only 10 cards/);
  const nan = structuredClone(base); nan.cards[0].value = "5";
  assert.match(E.checkDeck(nan).join(), /not a number/);
});

test("a game starts with one free tile, a tile in hand, three lives", () => {
  const g = E.createGame(price, { rand: E.rng(1) });
  assert.equal(g.line.length, 1);
  assert.ok(g.line[0].start && g.line[0].correct);
  assert.ok(g.hand);
  assert.notEqual(g.hand.id, g.line[0].card.id);
  assert.equal(g.lives, 3);
  assert.equal(g.score, 0);
});

test("the verdict matches the true order, on thousands of drops in every deck", () => {
  let drops = 0;
  for (const d of decks) {
    for (let seed = 1; seed <= 40; seed++) {
      const r = E.rng(seed * 7919);
      const g = E.createGame(d, { rand: E.rng(seed) });
      while (!g.over) {
        const truth = trueSlot(g);
        const pick = r() < 0.5 ? truth : Math.floor(r() * (g.line.length + 1));
        const before = { lives: g.lives, score: g.score, len: g.line.length };
        const res = E.place(g, pick);
        drops++;
        assert.equal(res.correct, pick === truth, `${d.id} seed ${seed}: drop ${pick}, truth ${truth}`);
        assert.equal(res.finalIndex, truth);
        assert.equal(g.line.length, before.len + 1);
        assert.ok(isSorted(g), `${d.id}: line out of order`);
        assert.equal(g.lives, before.lives - (res.correct ? 0 : 1));
        assert.equal(g.score, before.score + (res.correct ? 1 : 0));
      }
    }
  }
  assert.ok(drops > 5000, "drops: " + drops);
});

test("streaks reset on a wrong drop; best streak keeps the longest", () => {
  const g = E.createGame(price, { rand: E.rng(3) });
  E.place(g, trueSlot(g)); E.place(g, trueSlot(g));
  assert.equal(g.streak, 2);
  const wrong = trueSlot(g) === 0 ? g.line.length : 0;
  E.place(g, wrong);
  assert.equal(g.streak, 0);
  assert.equal(g.bestStreak, 2);
  E.place(g, trueSlot(g));
  assert.equal(g.streak, 1);
  assert.equal(g.bestStreak, 2);
});

test("three wrong drops end the game", () => {
  const g = E.createGame(price, { rand: E.rng(9) });
  for (let i = 0; i < 3; i++) E.place(g, trueSlot(g) === 0 ? g.line.length : 0);
  assert.ok(g.over);
  assert.equal(g.outcome, "lives");
  assert.equal(g.hand, null);
  assert.throws(() => E.place(g, 0));
});

test("a perfect game uses up the deck and says so", () => {
  const g = E.createGame(price, { rand: E.rng(11) });
  while (!g.over) E.place(g, trueSlot(g));
  assert.equal(g.outcome, "deck");
  assert.equal(g.line.length, g.sorted.length, "the whole of Medium's cards");
  assert.equal(new Set(g.line.map((e) => e.card.id)).size, g.sorted.length, "no tile dealt twice");
});

test("a daily puzzle ends after its set number of placements", () => {
  const g = E.createGame(price, { rand: E.rng(5), length: 8 });
  while (!g.over) E.place(g, trueSlot(g));
  assert.equal(g.placements.length, 8);
  assert.equal(g.outcome, "complete");
});

test("the same seed deals the same tiles, whatever the player does", () => {
  const deal = (answer) => {
    const g = E.createGame(price, { rand: E.rng(E.hash("2026-11-04:price")), length: 8 });
    const ids = [g.line[0].card.id];
    const r = E.rng(answer);
    while (!g.over && g.lives > 0) {
      ids.push(g.hand.id);
      // Different players: always right, or random.
      E.place(g, answer === 0 ? trueSlot(g) : Math.floor(r() * (g.line.length + 1)));
      if (g.lives === 0) break;
    }
    return ids;
  };
  const a = deal(0), b = deal(42), c = deal(7);
  const n = Math.min(a.length, b.length, c.length);
  assert.ok(n >= 4);
  assert.deepEqual(a.slice(0, n), b.slice(0, n));
  assert.deepEqual(a.slice(0, n), c.slice(0, n));
});

test("the first two tiles are kept apart on Easy and Medium, on every seed", () => {
  for (const level of ["easy", "normal"]) for (const d of decks) for (let s = 1; s <= 40; s++) {
    const g = E.createGame(d, { rand: E.rng(s), level: level });
    const r0 = g.rank.get(g.line[0].card.id), r1 = g.rank.get(g.hand.id);
    // Measured over 1,840 games: 20% of the level's cards apart at worst on Easy,
    // 18% on Medium, and 30% or more in nine games out of ten.
    // Round 26: or clearly apart in value (1.4 times or more), for amounts (a deck that gained cards between two numbers
    // can put a lion's 109 days and a deer's 198 four places apart).
    const a = g.line[0].card.value, b = g.hand.value, apart = d.format && d.format.kind !== "year" && Math.min(a, b) > 0 && Math.max(a, b) / Math.min(a, b) >= 1.4;
    assert.ok(apart || Math.abs(r0 - r1) >= Math.floor(g.sorted.length * 0.15), d.id + " first two tiles too close");
  }
});

test("the path keeps winding: never four tiles in a row on one side", () => {
  // A firm rule: when a run would reach four, one tile in it moves across.
  for (const d of decks) {
    for (let s = 1; s <= 30; s++) {
      const g = E.createGame(d, { rand: E.rng(s) });
      const r = E.rng(s * 31);
      while (!g.over) E.place(g, r() < 0.9 ? trueSlot(g) : Math.floor(r() * (g.line.length + 1)));
      let run = 1;
      for (let i = 1; i < g.line.length; i++) {
        assert.ok(["left", "right"].includes(g.line[i].side));
        run = g.line[i].side === g.line[i - 1].side ? run + 1 : 1;
        assert.ok(run <= 3, `${d.id} seed ${s}: ${run} in a row at ${i}`);
      }
    }
  }
});

test("every level has three hearts; an unknown level means Medium", () => {
  for (const level of ["easy", "normal", "hard"]) {
    const g = E.createGame(price, { rand: E.rng(1), level: level });
    assert.equal(g.lives, 3);
    assert.equal(g.maxLives, 3);
  }
  assert.equal(E.createGame(price, { rand: E.rng(1), level: "silly" }).level, "normal");
});

test("each level deals only its own cards, in every deck", () => {
  const max = { easy: 1, normal: 2, hard: 3 };
  for (const level of Object.keys(max)) for (const d of decks) for (let s = 1; s <= 10; s++) {
    const g = E.createGame(d, { rand: E.rng(s), level: level });
    while (!g.over) E.place(g, trueSlot(g));
    for (const e of g.line) assert.ok(e.card.known <= max[level], d.id + " " + level + " dealt " + e.card.label);
    assert.equal(g.line.length, d.cards.filter((c) => c.known <= max[level]).length, d.id + " " + level + " runs through its whole pool");
  }
});

// What a player meets in the first 12 tiles of a game, across every deck.
function dealt(level) {
  const out = { tiles: 0, known: [0, 0, 0, 0], gap: 0 };
  for (const d of decks) {
    const all = d.cards.slice().sort((a, b) => a.value - b.value);
    const place = new Map(all.map((c, i) => [c.id, i])); // the whole category's order, so levels compare
    for (let s = 1; s <= 30; s++) {
      const g = E.createGame(d, { rand: E.rng(s), level: level });
      for (let i = 0; i < 12 && !g.over; i++) {
        out.tiles++;
        out.known[g.hand.known]++;
        out.gap += Math.min(...g.line.map((e) => Math.abs(place.get(e.card.id) - place.get(g.hand.id))));
        E.place(g, trueSlot(g));
      }
    }
  }
  return out;
}

test("Medium and Hard lead with their less familiar cards", () => {
  const medium = dealt("normal"), hard = dealt("hard");
  assert.ok(medium.known[2] / medium.tiles > 0.6, "Medium is mostly lesser known: " + (medium.known[2] / medium.tiles).toFixed(2));
  assert.ok(medium.known[1] / medium.tiles > 0.1, "Medium keeps some famous cards to hold on to");
  assert.ok(hard.known[3] / hard.tiles > 0.5, "Hard is mostly obscure: " + (hard.known[3] / hard.tiles).toFixed(2));
  assert.ok(hard.known[1] / hard.tiles < 0.2, "Hard is rarely famous");
});

test("numbers close in level by level, by a real margin", () => {
  const gap = (level) => { const d = dealt(level); return d.gap / d.tiles; };
  const easy = gap("easy"), medium = gap("normal"), hard = gap("hard");
  const say = "easy " + easy.toFixed(2) + ", medium " + medium.toFixed(2) + ", hard " + hard.toFixed(2);
  assert.ok(easy >= medium * 1.1, "Easy clearly further apart than Medium: " + say);
  assert.ok(medium >= hard * 2, "Medium at least twice as far apart as Hard: " + say);
});

test("a deck without ratings, or too small to split, plays whole at every level", () => {
  const unrated = structuredClone(price);
  for (const c of unrated.cards) delete c.known;
  const small = structuredClone(price);
  small.cards.forEach((c, i) => { c.known = i < 3 ? 1 : 3; });
  for (const level of ["easy", "normal", "hard"]) {
    for (const d of [unrated, small]) {
      const g = E.createGame(d, { rand: E.rng(2), level: level });
      while (!g.over) E.place(g, trueSlot(g));
      assert.equal(g.line.length, price.cards.length, level);
    }
  }
});

test("the checker rejects a bad rating", () => {
  const bad = structuredClone(price);
  bad.cards[0].known = 4;
  assert.match(E.checkDeck(bad).join(), /known must be 1, 2 or 3/);
});

test("every level still gives the right verdict and keeps the line in order", () => {
  for (const level of Object.keys(E.LEVELS)) for (const d of decks) {
    const r = E.rng(77);
    const g = E.createGame(d, { rand: E.rng(9), level: level });
    while (!g.over) {
      const t = trueSlot(g), pick = r() < 0.7 ? t : Math.floor(r() * (g.line.length + 1));
      assert.equal(E.place(g, pick).correct, pick === t);
      assert.ok(isSorted(g));
    }
  }
});

test("tiles seen lately are dealt last, in every deck and at every level", () => {
  for (const level of Object.keys(E.LEVELS)) for (const d of decks) {
    const first = E.createGame(d, { rand: E.rng(5), level: level });
    for (let i = 0; i < 8 && !first.over; i++) E.place(first, trueSlot(first));
    const seen = Array.from(first.used);
    const next = E.createGame(d, { rand: E.rng(6), level: level, avoid: seen });
    for (let i = 0; i < 8 && !next.over; i++) E.place(next, trueSlot(next));
    const again = Array.from(next.used).filter((id) => seen.includes(id));
    // A repeat is allowed only once this level's other cards have run out.
    const room = next.sorted.length - seen.length;
    assert.ok(again.length <= Math.max(0, next.used.size - room), d.id + " " + level + " repeated " + again.length + " tiles too soon");
  }
});

test("a player who has seen every tile still gets a full game", () => {
  const g = E.createGame(price, { rand: E.rng(8), avoid: price.cards.map((c) => c.id) });
  while (!g.over) E.place(g, trueSlot(g));
  assert.equal(g.line.length, g.sorted.length);
});

test("daily dates are the player's own calendar days, numbered from the launch day", () => {
  assert.equal(E.utcDay(new Date(2026, 10, 4, 23, 59)), "2026-11-04");
  assert.equal(E.utcDay(new Date(2026, 10, 5, 0, 1)), "2026-11-05");
  assert.equal(E.dayNumber("2026-11-01"), 1);
  assert.equal(E.dayNumber("2026-11-04"), 4);
  assert.equal(E.msToNextDay(new Date(2026, 10, 4, 23, 0)), 3600000);
});

test("the closest call is a right tile, never the free one", () => {
  const g = E.createGame(price, { rand: E.rng(13) });
  for (let i = 0; i < 6; i++) E.place(g, trueSlot(g));
  const c = E.closestCall(g);
  assert.ok(c);
  assert.notEqual(c.id, g.line.find((e) => e.start).card.id);
});

test("a set order is dealt first, in that order, then the game carries on", () => {
  const ids = price.cards.slice(0, 5).map((c) => c.id);
  const g = E.createGame(price, { rand: E.rng(5), level: "hard", order: ids });
  assert.equal(g.line[0].card.id, ids[0]);
  const got = [];
  for (let i = 0; i < 4; i++) { got.push(g.hand.id); E.place(g, trueSlot(g)); }
  assert.deepEqual(got, ids.slice(1));
  assert.ok(g.hand && !ids.includes(g.hand.id));
  assert.deepEqual(g.dealt.slice(0, 5), ids);
});

test("replaying what a game dealt gives a friend the same tiles", () => {
  const a = E.createGame(price, { rand: E.rng(21), level: "normal" });
  for (let i = 0; i < 9 && !a.over; i++) E.place(a, trueSlot(a));
  const b = E.createGame(price, { rand: E.rng(99), level: "normal", order: a.dealt });
  assert.equal(b.line[0].card.id, a.dealt[0]);
  const seen = [b.line[0].card.id];
  for (let i = 0; i < a.dealt.length - 1; i++) { seen.push(b.hand.id); E.place(b, trueSlot(b)); }
  assert.deepEqual(seen, a.dealt);
});

test("a missed tile comes back within a game or two, and never as the free first tile", () => {
  const due = price.cards.find((c) => c.known === 1).id;
  let back = 0, first = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = E.createGame(price, { rand: E.rng(seed), level: "easy", due: [due] });
    if (g.line[0].card.id === due) first++;
    for (let i = 0; i < 10 && !g.over; i++) { if (g.hand.id === due) { back++; break; } E.place(g, trueSlot(g)); }
  }
  assert.equal(first, 0);
  assert.ok(back > 180, "came back in " + back + " of 200 games");
  // A tile the level doesn't deal stays away.
  const obscure = price.cards.find((c) => c.known === 3).id;
  const h = E.createGame(price, { rand: E.rng(3), level: "easy", due: [obscure] });
  for (let i = 0; i < 12 && !h.over; i++) { assert.notEqual(h.hand.id, obscure); E.place(h, trueSlot(h)); }
});

test("the daily is not changed by any of this: the same seed deals the same tiles", () => {
  const deal = (extra) => { const g = E.createGame(price, Object.assign({ rand: E.rng(77), length: 8, level: "normal" }, extra)); const out = [g.line[0].card.id]; while (!g.over) { out.push(g.hand.id); E.place(g, trueSlot(g)); } return out; };
  assert.deepEqual(deal({}), deal({ avoid: [] }));
  assert.equal(deal({}).length, 9);
});

test("a skip swaps the tile at no cost and leaves it out of a replay", () => {
  const g = E.createGame(price, { rand: E.rng(8), level: "normal" });
  for (let i = 0; i < 3; i++) E.place(g, trueSlot(g));
  const old = g.hand.id, lives = g.lives, streak = g.streak, n = g.line.length;
  assert.equal(E.skip(g), true);
  assert.notEqual(g.hand.id, old);
  assert.equal(g.lives, lives);
  assert.equal(g.streak, streak);
  assert.equal(g.line.length, n);
  assert.ok(!g.dealt.includes(old));
  assert.ok(g.dealt.includes(g.hand.id));
  // Nothing left to swap for: the tile stays.
  const small = E.createGame(price, { rand: E.rng(9), level: "hard", order: price.cards.map((c) => c.id) });
  while (small.sorted.length - small.used.size > 0) small.used.add(small.sorted.find((c) => !small.used.has(c.id)).id);
  const kept = small.hand.id;
  assert.equal(E.skip(small), false);
  assert.equal(small.hand.id, kept);
});

test("a hint is always true and rules out about half the spaces", () => {
  for (let seed = 1; seed <= 120; seed++) {
    const g = E.createGame(price, { rand: E.rng(seed), level: "hard" });
    for (let i = 0; i < 12 && !g.over; i++) {
      const hint = E.hint(g), truth = trueSlot(g), n = g.line.length;
      assert.ok(hint.spaces.includes(truth), "the true space is never ruled out");
      if (n >= 3) assert.ok(hint.spaces.length <= Math.ceil((n + 1) / 2) + 1, "spaces " + hint.spaces.length + " of " + (n + 1));
      assert.equal(g.line[hint.index].card.value < g.hand.value, hint.above);
      E.place(g, truth);
    }
  }
});

test("a game can start with fewer hearts, and never more than the level gives", () => {
  assert.equal(E.createGame(price, { rand: E.rng(1), lives: 1 }).lives, 1);
  assert.equal(E.createGame(price, { rand: E.rng(1), lives: 9 }).lives, 3);
  assert.equal(E.createGame(price, { rand: E.rng(1) }).lives, 3);
  const g = E.createGame(price, { rand: E.rng(2), lives: 1, length: 5 });
  const wrong = g.line[0].card.value < g.hand.value ? 0 : 1;
  assert.equal(E.place(g, wrong).over, true);
  assert.equal(g.outcome, "lives");
});

// Adding a category must never change a day that has been (decks carry "since"; retired ones "dailyUntil").
test("today's category: past days never change, new decks count from their day, retired ones stop", () => {
  const OLD = ["albumsales", "animalweight", "area", "birthdays", "books", "boxoffice", "caffeine", "calories", "depth", "distance", "duration", "elevation", "films", "followers", "founded", "gamesales", "height", "horsepower", "inventions", "landmarks", "lifespan", "melting", "networth", "population", "pregnancy", "preptime", "price", "rivers", "songs", "space", "speed", "stadiums", "streams", "sugar", "temperature", "videogames", "water", "weight"];
  const old = (day) => { const e = OLD.slice().sort(); return e[Math.floor(E.rng(E.hash("rankup:" + day))() * e.length)]; };
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  for (let t = Date.parse("2026-06-01T00:00:00Z"); t <= Date.parse("2026-11-10T00:00:00Z"); t += 86400000) assert.equal(E.dailyDeck(decks, day(t)).id, old(day(t)), day(t));
  const hard = ["melting", "water", "space", "horsepower", "depth"], seen = new Set();
  for (let t = Date.parse("2026-11-11T00:00:00Z"); t <= Date.parse("2028-12-31T00:00:00Z"); t += 86400000) { const id = E.dailyDeck(decks, day(t)).id; assert.ok(!hard.includes(id), day(t) + " " + id); seen.add(id); }
  decks.filter((d) => d.since).forEach((d) => assert.ok(d.since >= "2026-11-11", d.id + " was added after the first daily days, so its since must be later"));
  // Retired from today's puzzle (dailyUntil: the hard ones on 10 Nov, Round 26's categories for some places on 2 Dec).
  const daily = decks.filter((d) => d.daily !== false && !d.dailyUntil);
  assert.ok(seen.size >= daily.length - 2, "over two years nearly every other deck has its day (" + seen.size + " of " + daily.length + ")");
  decks.filter((d) => d.daily === false).forEach((d) => assert.ok(!seen.has(d.id), d.id + " is a fan pack's category: never everyone's Today's trivia"));
  const fake = decks.concat([{ id: "aaa", since: "2030-01-01", cards: [] }]);
  assert.equal(E.dailyDeck(fake, "2029-05-05").id, E.dailyDeck(decks, "2029-05-05").id, "a deck added later changes nothing before its day");
});

// Round 25: tiles by region. The build turns each card's kr {in, eu, us} into kn (in · eu · us · all digits); each region
// keeps the deck's own counts of Easy, Medium and Hard, filled with what that region knows best.
test("Round 25: a region deals the tiles it knows; shared games deal the same tiles anywhere", () => {
  const built = JSON.parse(fs.readFileSync("dist/decks.json", "utf8")).decks;
  const card = { id: "x", known: 2, kn: "1332" };
  assert.equal(E.knownIn(card, "in"), 1); assert.equal(E.knownIn(card, "eu"), 3); assert.equal(E.knownIn(card, "all"), 2);
  assert.equal(E.knownIn(card, null), 2); assert.equal(E.knownIn({ id: "y", known: 3 }, "eu"), 3); assert.equal(E.knownIn({ id: "z" }, "us"), 1);
  for (const d of built) {
    if (!d.cards.some((c) => c.kn)) continue;
    for (const [i, r] of ["in", "eu", "us", "all"].entries()) {
      // Round 27: a category made for some places is only dealt there (a US-only category is never dealt in India).
      const PL = require("../src/places.js");
      if (r !== "all" && d.only && !d.only.some((p) => p === r || PL.regionOf(p) === r)) continue;
      // Every region has the deck's share of Easy and Medium tiles among the tiles it is dealt (Round 26: another region's
      // own tiles, 9, aren't dealt there); shared games are dealt every tile, never a 9.
      const live = d.cards.filter((c) => c.kn[i] !== "9").length, n = d.cards.length;
      if (r === "all") assert.equal(live, n, d.id + ": a shared game can deal every tile");
      for (const k of [1, 2]) {
        const want = Math.round(d.cards.filter((c) => (c.known || 1) === k).length * live / n), got = d.cards.filter((c) => +c.kn[i] === k).length;
        if (r === "all") assert.ok(got <= want, d.id + " all " + k); else assert.equal(got, want, d.id + " " + r + " " + k);
      }
      const g = E.createGame(d, { level: "easy", region: r, rand: E.rng(7) });
      assert.ok([g.line[0].card].concat(g.hand ? [g.hand] : []).every((c) => +c.kn[i] === 1 || d.cards.filter((x) => +x.kn[i] === 1).length < 8), d.id + " " + r);
    }
    // The same seed deals the same tiles in a shared game, whoever plays it.
    const a = E.createGame(d, { level: "normal", region: "all", rand: E.rng(42) }), b = E.createGame(d, { level: "normal", region: "all", rand: E.rng(42) });
    assert.deepEqual([a.line[0].card.id, a.hand && a.hand.id], [b.line[0].card.id, b.hand && b.hand.id], d.id);
  }
  // A deck made for India's fans: India's Easy tiles are cricket's best known there; Europe still gets a full Easy deck.
  const cr = built.find((d) => d.id === "cricketruns");
  assert.ok(cr.fam.in > cr.fam.eu, "cricket is better known in India");
});

test("Round 26: another region's own tiles aren't dealt; two tiles in one game are never a coin flip", () => {
  const built = JSON.parse(fs.readFileSync("dist/decks.json", "utf8")).decks;
  // A card rated 1 in one region and 3 in another isn't dealt in the second (his words: "no content specific to Europe").
  assert.equal(E.notHere({ kr: { in: 3, eu: 1, us: 2 } }, "in"), true);
  assert.equal(E.notHere({ kr: { in: 3, eu: 2, us: 2 } }, "in"), false);
  assert.equal(E.notHere({ kr: { in: 2, eu: 1, us: 1 } }, "in"), false);
  for (const d of built) {
    if (!d.cards.some((c) => c.kn && c.kn.includes("9"))) continue;
    for (const [i, r] of ["in", "eu", "us"].entries()) {
      if (d.cards.filter((c) => c.kn[i] !== "9").length < 12) continue; // too few to leave any out: dealt whole
      for (const level of ["easy", "normal", "hard"]) {
        const g = E.createGame(d, { level: level, region: r, rand: E.rng(3) });
        while (!g.over) E.place(g, g.line.filter((e) => e.card.value < g.hand.value).length);
        for (const e of g.line) assert.notEqual(e.card.kn[i], "9", d.id + " " + r + " " + level + " dealt " + e.card.label);
      }
    }
  }
  // No two tiles in one game show the same number or sit within the deck's gap (1% unless it says), while others are left.
  const deck = { id: "t", name: "T", format: { sig: 3 }, cards: [] };
  for (let k = 0; k < 40; k++) deck.cards.push({ id: "t-" + k, label: "T" + k, value: 1000 + k * 37, known: 1 });
  deck.cards.push({ id: "t-near", label: "Near", value: 1001, known: 1 }, { id: "t-same", label: "Same", value: 1000.4, known: 1 });
  for (let seed = 1; seed <= 60; seed++) {
    const g = E.createGame(deck, { rand: E.rng(seed), level: "easy", length: 10 });
    while (!g.over) E.place(g, g.line.filter((e) => e.card.value < g.hand.value).length);
    const ids = g.line.map((e) => e.card.id);
    assert.ok([ids.includes("t-0"), ids.includes("t-near"), ids.includes("t-same")].filter(Boolean).length <= 1, "seed " + seed + ": " + ids.join(" "));
  }
  assert.equal(E.closeTo({ format: { kind: "year" } }, { value: 1943 }, { value: 1944 }), false); // a year apart is a question
  assert.equal(E.closeTo({ format: { kind: "year" } }, { value: 1943 }, { value: 1943 }), true);
  assert.equal(E.closeTo({ format: { sig: 3 }, gap: 0.05 }, { value: 6650 }, { value: 6400 }), true); // within a deck's 5%
  // Two tiles may share a year only when they belong to different regions.
  const twins = { id: "y", name: "Y", format: { kind: "year" }, cards: [] };
  for (let k = 0; k < 20; k++) twins.cards.push({ id: "y-" + k, label: "Y" + k, value: 1900 + k, known: 1 });
  twins.cards.push({ id: "y-in", label: "Malgudi Days", value: 1943, known: 3, kr: { in: 1, eu: 3, us: 3 } }, { id: "y-eu", label: "The Little Prince", value: 1943, known: 1, kr: { in: 2, eu: 1, us: 1 } });
  assert.deepEqual(E.checkDeck(twins), []);
  twins.cards[21].kr = { in: 1, eu: 2, us: 3 };
  assert.match(E.checkDeck(twins).join(), /both show 1943/);
  // Rupees as Indian price lists write them; outside India, millions and billions.
  assert.equal(E.format(39999, { kind: "inr" }), "\u20B939,999");
  assert.equal(E.format(499000, { kind: "inr" }), "\u20B94.99 lakh");
  assert.equal(E.format(6.15e9, { kind: "inr" }), "\u20B9615 crore");
  assert.equal(E.format(1.7843e11, { kind: "inr" }), "\u20B917,800 crore");
  assert.equal(E.format(1.98e12, { kind: "inr" }), "\u20B91.98 lakh crore");
  assert.equal(E.format(1449, { currency: "EUR", sig: 4, compactFrom: null }), "\u20AC1,449");
  assert.equal(E.format(11.3, { currency: "USD" }), "$11.30");
  assert.equal(E.format(18394912, { sig: 3, indian: true }), "1.84 crore"); // an Indian category's counts, in India
  assert.equal(E.format(450000, { sig: 3, indian: true }), "4.5 lakh");
  // Units by country: shown differently, stored once, never re-ordered.
  E.units = "us";
  assert.equal(E.format(8849, { suffix: " m", compactFrom: null }), "29,032 ft");
  assert.match(E.format(6650, { kind: "distance", sig: 3 }), /^4,1\d\d mi$/);
  assert.equal(E.format(0.05, { kind: "distance", sig: 3 }), "164 ft");
  assert.equal(E.format(70, { kind: "mass", sig: 3 }), "154 lb");
  assert.equal(E.format(100, { suffix: "\u00B0C", sig: 3 }), "212\u00B0F");
  assert.equal(E.format(1990, { kind: "year" }), "1990");
  assert.equal(E.base(8849, { suffix: " m", compactFrom: null }), "8,849 m"); // what the deal compares stays metric
  E.units = "uk";
  assert.equal(E.format(112, { suffix: " km/h", sig: 3 }), "69.6 mph");
  assert.equal(E.format(8849, { suffix: " m", compactFrom: null }), "8,849 m");
  E.units = null;
});

test("Round 26: where a player is, by country", async () => {
  const P = require("../src/places.js");
  assert.equal(P.countryOf("Europe/Berlin"), "de");
  assert.equal(P.countryOf("Asia/Calcutta"), "in"); // the old name browsers still report
  assert.equal(P.countryOf("Asia/Kolkata"), "in");
  assert.equal(P.countryOf("Africa/Ceuta"), "es");
  assert.equal(P.countryOf("Europe/Kiev"), "ua");
  assert.equal(P.countryOf("America/Toronto"), "ca");
  assert.equal(P.countryOf("UTC"), null);
  for (const z of Intl.supportedValuesOf("timeZone")) assert.ok(P.countryOf(z), "no country for " + z);
  assert.deepEqual(P.placesOf("gb"), ["eu", "gb", "cricket"]);
  assert.deepEqual(P.placesOf("de"), ["eu", "de"]);
  assert.deepEqual(P.placesOf("ca"), ["us", "ca"]);
  assert.deepEqual(P.placesOf("au"), ["au", "w", "cricket"]); // Round 27: Australia and NZ a region of their own
  assert.deepEqual(P.placesOf("nz"), ["au", "w", "nz", "cricket"]);
  assert.deepEqual(P.placesOf("jp"), ["jp", "w"]);
  assert.deepEqual(P.placesOf("mx"), ["latam", "w", "mx"]);
  assert.deepEqual(P.placesOf("br"), ["br", "w"]);
  assert.deepEqual(P.placesOf("za"), ["w", "za", "cricket"]);
  assert.deepEqual(P.placesOf(null), ["w"]);
  assert.equal(P.showsFor({ only: ["in"] }, P.placesOf("de")), false);
  assert.equal(P.showsFor({ only: ["cricket"] }, P.placesOf("gb")), true);
  assert.equal(P.showsFor({ only: ["de", "at", "ch"] }, P.placesOf("at")), true);
  assert.equal(P.showsFor({}, P.placesOf("jp")), true);
  // Every category made for some places names places a phone can be in.
  const codes = new Set(["in", "eu", "us", "w", "cricket", "au", "br", "latam", "jp", "kr", "id"].concat(P.countries())); // Round 27: the six new regions
  for (const d of decks) for (const p of d.only || []) assert.ok(codes.has(p), d.id + ": unknown place " + p);
  // Today's category is never one made for some places (it's the same for everyone).
  for (const d of decks) if (d.only) assert.ok(d.daily === false || (d.dailyUntil && d.dailyUntil < "2026-12-03"), d.id + " can't be today's puzzle for everyone");
});

// ---- Round 29: the climb (his pick, 27 Nov 2026) and Card Table's two starting tiles ----------------------------------
test("the climb's stages: Easy until 8 right, Medium until 16, then Hard", () => {
  assert.equal(E.stageOf(0), "easy"); assert.equal(E.stageOf(7), "easy");
  assert.equal(E.stageOf(8), "normal"); assert.equal(E.stageOf(15), "normal");
  assert.equal(E.stageOf(16), "hard"); assert.equal(E.stageOf(40), "hard");
  assert.equal(E.toNextStage(5), 3); assert.equal(E.toNextStage(8), 8); assert.equal(E.toNextStage(20), Infinity);
});

test("a climbing game opens on two tiles in true order, and a seed deals the same game twice", () => {
  const height = decks.find((d) => d.id === "height");
  const a = E.createGame(height, { level: "climb", starts: 2, rand: E.rng(42), region: "in" });
  const b = E.createGame(height, { level: "climb", starts: 2, rand: E.rng(42), region: "in" });
  assert.equal(a.line.length, 2); assert.ok(isSorted(a)); assert.ok(a.line.every((e) => e.start));
  assert.deepEqual(a.dealt, b.dealt);
  assert.ok(a.hand);
});

test("the climb deals well known tiles first and harder ones once the player is right often", () => {
  const height = decks.find((d) => d.id === "height");
  let early = [], late = [];
  for (let seed = 1; seed <= 40; seed++) {
    const g = E.createGame(height, { level: "climb", starts: 2, rand: E.rng(seed), region: "in" });
    while (!g.over && g.score < 22) {
      const before = g.score, k = E.knownIn(g.hand, "in");
      (before < 8 ? early : before >= 16 ? late : []).push(k);
      E.place(g, trueSlot(g));
    }
  }
  const avg = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  assert.ok(early.length > 100 && late.length > 50, "enough draws");
  assert.ok(avg(early) < 1.3, "early tiles are well known, got " + avg(early).toFixed(2));
  assert.ok(avg(late) > 1.8, "late tiles are harder, got " + avg(late).toFixed(2));
});

test("today's game climbs by tiles placed, so a wrong answer never changes the tiles dealt", () => {
  const height = decks.find((d) => d.id === "height");
  const opts = () => ({ level: "climb", starts: 2, length: 10, climbBy: "placed", rand: E.rng(777), region: "all" });
  const good = E.createGame(height, opts()), bad = E.createGame(height, opts());
  while (!good.over) E.place(good, trueSlot(good));
  let k = 0; while (!bad.over) { E.place(bad, k++ % 3 === 0 ? 0 : trueSlot(bad)); }
  assert.deepEqual(good.dealt.slice(0, bad.dealt.length), bad.dealt);
  assert.equal(E.placedStage(0, 10), "easy"); assert.equal(E.placedStage(4, 10), "normal"); assert.equal(E.placedStage(7, 10), "hard");
});
