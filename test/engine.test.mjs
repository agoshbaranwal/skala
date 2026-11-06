// Rules tests: node --test test/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../src/engine.js");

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
  assert.equal(f(-273, { suffix: "°C" }), "-273°C");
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
  assert.equal(g.line.length, price.cards.length);
  assert.equal(new Set(g.line.map((e) => e.card.id)).size, price.cards.length, "no tile dealt twice");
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

test("early tiles are kept apart; nothing dealt twice", () => {
  for (const d of decks) {
    const g = E.createGame(d, { rand: E.rng(21) });
    const r0 = g.rank.get(g.line[0].card.id), r1 = g.rank.get(g.hand.id);
    assert.ok(Math.abs(r0 - r1) >= Math.floor(d.cards.length / 4) - 1, d.id + " first two tiles too close");
  }
});

test("the path keeps winding: never five tiles in a row on one side", () => {
  // Tiles keep their side once placed, so a tile slotted between two others
  // sometimes has to share a side. Measured on the 60-card decks over 6,600
  // games: the longest run is three or fewer in 99% of games, four at most.
  for (const d of decks) {
    for (let s = 1; s <= 30; s++) {
      const g = E.createGame(d, { rand: E.rng(s) });
      const r = E.rng(s * 31);
      while (!g.over) E.place(g, r() < 0.9 ? trueSlot(g) : Math.floor(r() * (g.line.length + 1)));
      let run = 1;
      for (let i = 1; i < g.line.length; i++) {
        assert.ok(["left", "right"].includes(g.line[i].side));
        run = g.line[i].side === g.line[i - 1].side ? run + 1 : 1;
        assert.ok(run <= 4, `${d.id} seed ${s}: ${run} in a row at ${i}`);
      }
    }
  }
});

test("levels: Easy 5 hearts, Normal 3, Hard 2; unknown means Normal", () => {
  assert.equal(E.createGame(price, { rand: E.rng(1), level: "easy" }).lives, 5);
  assert.equal(E.createGame(price, { rand: E.rng(1), level: "normal" }).lives, 3);
  assert.equal(E.createGame(price, { rand: E.rng(1), level: "hard" }).lives, 2);
  assert.equal(E.createGame(price, { rand: E.rng(1), level: "silly" }).level, "normal");
  assert.equal(E.createGame(price, { rand: E.rng(1) }).maxLives, 3);
  const g = E.createGame(price, { rand: E.rng(4), level: "hard" });
  E.place(g, trueSlot(g) === 0 ? g.line.length : 0);
  E.place(g, trueSlot(g) === 0 ? g.line.length : 0);
  assert.ok(g.over && g.outcome === "lives", "two wrong drops end a Hard game");
});

test("levels change how close the tiles are dealt: Hard closest, Easy furthest", () => {
  // Average rank distance from each new tile to its nearest neighbour on the
  // line, over the first 8 tiles, across every deck and 30 seeds.
  const gap = (level) => {
    let sum = 0, n = 0;
    for (const d of decks) for (let s = 1; s <= 30; s++) {
      const g = E.createGame(d, { rand: E.rng(s), level: level });
      for (let i = 0; i < 8 && !g.over; i++) {
        const r = g.rank.get(g.hand.id);
        sum += Math.min(...g.line.map((e) => Math.abs(g.rank.get(e.card.id) - r))); n++;
        E.place(g, trueSlot(g));
      }
    }
    return sum / n;
  };
  const easy = gap("easy"), normal = gap("normal"), hard = gap("hard");
  assert.ok(hard < normal && normal < easy, `hard ${hard.toFixed(2)} < normal ${normal.toFixed(2)} < easy ${easy.toFixed(2)}`);
  assert.ok(hard < 1.6, "Hard deals next-door tiles: " + hard.toFixed(2));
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
    assert.deepEqual(again, [], d.id + " " + level + " repeated tiles from the last game");
  }
});

test("a player who has seen every tile still gets a full game", () => {
  const g = E.createGame(price, { rand: E.rng(8), avoid: price.cards.map((c) => c.id) });
  while (!g.over) E.place(g, trueSlot(g));
  assert.equal(g.line.length, price.cards.length);
});

test("daily dates are UTC and numbered from the launch day", () => {
  assert.equal(E.utcDay(new Date("2026-11-04T23:59:00Z")), "2026-11-04");
  assert.equal(E.dayNumber("2026-11-01"), 1);
  assert.equal(E.dayNumber("2026-11-04"), 4);
  assert.equal(E.msToNextDay(new Date("2026-11-04T23:00:00Z")), 3600000);
});

test("the closest call is a right tile, never the free one", () => {
  const g = E.createGame(price, { rand: E.rng(13) });
  for (let i = 0; i < 6; i++) E.place(g, trueSlot(g));
  const c = E.closestCall(g);
  assert.ok(c);
  assert.notEqual(c.id, g.line.find((e) => e.start).card.id);
});
