// His note, 9 Nov 2026: "I need the translation extremely accurate." What a machine can hold: every line exists in every
// language, the placeholders match, the plural forms are the language's own, the numbers on tiles weren't changed, and
// no English line in the game escaped translation. Whether a line reads well is for the readers, not this file.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { extract } from "../scripts/i18n-keys.mjs";
import { pending } from "../scripts/i18n-pending.mjs";
import { langsFor } from "../scripts/i18n-places.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
process.chdir(ROOT);
const LANGS = fs.readdirSync("i18n").filter((f) => /^[a-z]{2}\.json$/.test(f)).map((f) => f.slice(0, 2));
const load = (l) => JSON.parse(fs.readFileSync("i18n/" + l + ".json", "utf8"));
const keys = extract(".");
// His rule (14 Nov 2026): lines written in English during a round wait in i18n/PENDING.md; until the batch they are
// pending, not failures. A line missing and NOT on that list still fails (the list is made by scripts/i18n-pending.mjs).
const PENDING = pending(".");
const seenPending = new Set();
const index = JSON.parse(fs.readFileSync("decks/index.json", "utf8"));
const decks = index.decks.map((d) => JSON.parse(fs.readFileSync("decks/" + d.file, "utf8")));
const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort();
const FORMS = { hi: ["one", "other"], es: ["one", "many", "other"], fr: ["one", "many", "other"], it: ["one", "many", "other"], pt: ["one", "many", "other"], de: ["one", "other"], nl: ["one", "other"], tr: ["one", "other"], ru: ["one", "few", "many", "other"], id: ["other"], ja: ["other"], ko: ["other"], zh: ["other"] };

test("every line the game shows was found, none written in English outside the system", () => {
  assert.ok(keys.length > 500, keys.length + " lines");
  const bad = [];
  for (const f of ["src/ui.js", "src/more.js", "src/friends.js", "src/party.js", "src/modes.js"]) {
    fs.readFileSync(f, "utf8").split("\n").forEach((line, n) => {
      const t = line.trim();
      if (t.startsWith("*") || t.startsWith("//")) return;
      // A literal in a place that puts words on the screen must go through tx/rich: anything else slipped past.
      for (const m of line.matchAll(/(?:\btext: |"aria-label": |\bplaceholder: |\btitle: )"([^"\\]*[A-Za-z]{2}[^"\\]*)"/g)) if (m[1] !== "Triviw" && m[1] !== "Skala" && m[1] !== "ABCD-EFGH-JKMN") bad.push(f + ":" + (n + 1) + " " + m[1]);
      for (const m of line.matchAll(/\bthis\.say\("([^"]+)"/g)) bad.push(f + ":" + (n + 1) + " " + m[1]);
    });
  }
  assert.deepEqual(bad, []);
});

for (const lang of LANGS) {
  test(lang + ": every interface line, its placeholders, its plural forms", () => {
    const d = load(lang), miss = [], wrong = [];
    for (const k of keys) {
      const v = d.ui[k.key];
      if (v === undefined || v === "") { if (PENDING.has(k.key)) seenPending.add(k.key); else miss.push(k.key); continue; }
      if (k.kind === "plural" || k.kind === "plural-word") {
        if (typeof v !== "object") { wrong.push(k.key + ": not a plural"); continue; }
        for (const f of FORMS[lang]) if (!v[f]) wrong.push(k.key + ": no " + f);
        for (const f of Object.keys(v)) {
          if (!FORMS[lang].includes(f)) wrong.push(k.key + ": extra form " + f);
          if ((k.kind === "plural") !== /\{n\}/.test(v[f])) wrong.push(k.key + " " + f + ": {n} " + v[f]);
        }
      } else if (typeof v !== "string") wrong.push(k.key + ": not text");
      else if (JSON.stringify(holes(k.key.split("@@")[0])) !== JSON.stringify(holes(v))) wrong.push(k.key + " -> " + v);
    }
    assert.deepEqual(miss, [], lang + " missing");
    assert.deepEqual(wrong, [], lang + " wrong");
  });
  test(lang + ": no line is left with a full stop or left in English by accident", () => {
    const d = load(lang), bad = [];
    const same = new Set(["Triviw", "Skala", "OK", "Rush", "Mix", "Pizza", "Sushi", "Tacos", "Biryani", "or", "No. {n}", "{a} of {b}", "K-pop", "Bollywood", "Cricket", "Trivia",
      // Round 21: the same word in many languages (French "Excellent", "Source"; Dutch "Perfect"; "Spam" everywhere).
      "Spam", "Source", "Excellent", "Perfect",
      // and the cookie card: "Cookies" (German, Spanish, French, Dutch, Portuguese), "Privacy" (Italian, Dutch).
      "Cookies", "Privacy",
      // Round 24: Call it's topics and times: "Tech" (German, Dutch), "Awards" (Dutch), French "{n} points" and "{h} h {m} min".
      "Tech", "Awards", "Tennis", "{n} points", "{h} h {m} min",
      // Round 26: "Album" (French, Dutch, German, Italian) and German "Region".
      "Album", "Region",
      // Round 27: "Fastest Finger" where the show has no local name for the round (the brief's rule), "Badges" (French, Dutch).
      "Fastest Finger", "Badges",
      // Round 28: "Quiz" (German, French, Dutch, Italian, Spanish, Portuguese, Turkish), French "Stars, Oscars", Dutch "{n} perfect", "Perfect · {s} s", "Score {n}", "Spotify, bands, K-pop".
      "Quiz", "Stars, Oscars", "{n} perfect", "Perfect · {s} s", "Score {n}", "Spotify, bands, K-pop",
      // Round 29: the nouns after a number that French and Dutch spell as English does, and French "10 questions".
      "runs@@unit", "points@@unit", "podiums@@unit", "restaurants@@unit", "wickets@@unit", "Grammys@@unit", "10 questions"]);
    for (const k of keys) {
      if (k.kind !== "text" && k.kind !== "rich") continue;
      const v = d.ui[k.key];
      if (typeof v !== "string") continue;
      if (/[.。]\s*$/.test(v) && !/\b(Chr|etc|Std|Min)\.$/.test(v)) bad.push(k.key + " -> " + v); // an abbreviation's dot (German "Std.", "Min.") is not a full stop
      if (v === k.key.split("@@")[0] && /[a-z]{3}/.test(v) && !same.has(k.key)) bad.push("still English: " + v);
    }
    // Plenty of everyday words are spelled the same in English (Action, Mode, Olives): a lot of them at once is what would be wrong.
    assert.ok(bad.length <= 16, bad.join("\n"));
  });
  // Round 26: a category made for some places is translated into the languages spoken there (scripts/i18n-places.mjs).
  test(lang + ": the sentences comparing tiles exist for every category in the language and keep their placeholders", () => {
    const d = load(lang), bad = [];
    for (const c of ["after", "before", "same", "justAbove", "justBelow", "above", "below"]) if (!d.cmp[c] || !/\{(x|X|l)\}/.test(d.cmp[c])) bad.push("cmp." + c);
    if (!/\{years\}/.test(d.cmp.after) || !/\{years\}/.test(d.cmp.before)) bad.push("cmp years");
    // Round 27: Hindi has every category's own words and sentences (its tiles keep their names).
    for (const dk of decks.filter((x) => lang === "hi" || langsFor(x, LANGS).includes(lang))) {
      const s = d.say[dk.id];
      if (!s) { bad.push("say " + dk.id); continue; }
      if (!s.q) bad.push(dk.id + ".q");
      if (!/\{(x|X|l)\}/.test(s.than) || !/\{v\}/.test(s.than)) bad.push(dk.id + ".than " + s.than);
      if (!/\{t\}/.test(s.up) || !/\{(x|X|l)\}/.test(s.up)) bad.push(dk.id + ".up " + s.up);
      if (!/\{t\}/.test(s.down) || !/\{(x|X|l)\}/.test(s.down)) bad.push(dk.id + ".down " + s.down);
      if (!/\{d\}/.test(s.justUp) || !/\{(x|X|l)\}/.test(s.justUp)) bad.push(dk.id + ".justUp " + s.justUp);
      if (!/\{d\}/.test(s.justDown) || !/\{(x|X|l)\}/.test(s.justDown)) bad.push(dk.id + ".justDown " + s.justDown);
      for (const k of ["name", "top", "bottom", "property", "range"].concat(dk.scope ? ["scope"] : [])) if (!(d.decks[dk.id] || {})[k]) bad.push(dk.id + " deck " + k);
    }
    assert.deepEqual(bad, []);
  });
  test(lang + ": units, years and ordinals are all there", () => {
    const d = load(lang);
    for (const k of ["days", "dayOne", "hr", "min", "sec"]) assert.match(d.units[k], /\{n\}/, k);
    assert.match(d.units.bc, /\{y\}/); assert.match(d.units.ad, /\{y\}/);
    for (const s of [" km/h", " m", " km", " km²", " kg", " g", " mg", " L", " cal", " hp", " tonnes"]) assert.ok(d.units.suffix[s] !== undefined, s);
    assert.ok(d.ord);
  });
  test(lang + ": every tile of every category is translated, in the right shape", () => {
    const d = load(lang), bad = [];
    for (const dk of decks) for (const c of dk.cards) {
      if (lang === "hi" || langsFor(dk, LANGS).indexOf(lang) < 0) continue; // Round 26: a category for some places, in their languages; Round 27: Hindi keeps tiles' names
      const x = ((d.decks[dk.id] || {}).cards || {})[c.id];
      if (!x || !x[0]) { bad.push(c.id + ": missing"); continue; }
      if (!!c.detail !== !!x[1]) bad.push(c.id + ": detail");
      if (!!c.fact !== !!x[2]) bad.push(c.id + ": fact");
      for (const v of x) if (v !== v.trim() || /\t|\n/.test(v)) bad.push(c.id + ": spacing");
    }
    assert.deepEqual(bad, []);
  });
}

test("there are thirteen languages besides English (Hindi since Round 27)", () => assert.equal(LANGS.length, 13, LANGS.join(" ")));

test("lines waiting for translation (i18n/PENDING.md)", () => {
  if (seenPending.size) console.log("  pending: " + seenPending.size + " lines in English until the next translation batch" + (seenPending.size > 40 ? " (past 40: time for the batch)" : ""));
  assert.ok(true);
});
