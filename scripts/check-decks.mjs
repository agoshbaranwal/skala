// Checks decks with the same rules the game uses, plus RankUp's content rules:
// every card has its own wording and a source URL where its number can be checked.
//   node scripts/check-decks.mjs                  every deck listed in decks/index.json
//   node scripts/check-decks.mjs path/to/x.json   one deck file
//   add --facts to also require a fact on every card (see decks/HOW-TO-WRITE-A-DECK.md)
// Exit code 1 if anything is not fit to play.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../src/engine.js");
const MAX_FACT = 80;
const argv = process.argv.slice(2);
const NEED_FACTS = argv.includes("--facts");

function problemsIn(deck) {
  const problems = E.checkDeck(deck);
  for (const k of ["id", "name", "group", "property", "top", "bottom", "format", "cards"]) {
    if (deck[k] === undefined) problems.push("deck is missing " + k);
  }
  const cards = deck.cards || [];
  // Every card is rated, and each level has enough to play: see the design notes.
  const rated = (n) => cards.filter((c) => c.known === n).length;
  // A theme (his ruling, 10 Nov 2026) may be small: 20 tiles at least, with each level's share scaled to its size.
  const T = deck.theme === true, n = cards.length;
  const MIN_CARDS = T ? 20 : 45, MIN_EASY = T ? Math.max(8, Math.ceil(n / 3)) : 18, MIN_MEDIUM = T ? Math.ceil(n * 0.6) : 35, MIN_OBSCURE = T ? Math.max(5, Math.ceil(n / 4)) : 15;
  for (const c of cards) if (![1, 2, 3].includes(c.known)) problems.push(c.id + " (" + c.label + "): needs a rating, known: 1, 2 or 3");
  if (rated(1) < MIN_EASY) problems.push("only " + rated(1) + " well-known cards for Easy (at least " + MIN_EASY + ")");
  if (rated(1) + rated(2) < MIN_MEDIUM) problems.push("only " + (rated(1) + rated(2)) + " cards for Medium (at least " + MIN_MEDIUM + ")");
  // Round 27: a category made for one place (`only`) is rated by its own people, who know most of their own cities and
  // brands; there Hard is the closest calls (pairs nearer together), not tiles nobody knows. No minimum of obscure tiles.
  const local = Array.isArray(deck.only) && deck.only.length && !deck.only.includes("w");
  if (!local && rated(3) < MIN_OBSCURE) problems.push("only " + rated(3) + " obscure cards for Hard (at least " + MIN_OBSCURE + ")");
  if (cards.length < MIN_CARDS) problems.push("only " + cards.length + " cards; aim for 60, at least " + MIN_CARDS);
  for (const c of cards) {
    const who = c.id + " (" + c.label + ")";
    if (!c.id || !c.id.startsWith(deck.id + "-")) problems.push(who + ": id must start with '" + deck.id + "-'");
    if (!c.source || !/^https:\/\//.test(c.source)) problems.push(who + ": needs a source URL (https://...) where the number can be checked");
    if (!c.detail) problems.push(who + ": needs a detail line");
    if ((c.label || "").length > 34) problems.push(who + ": label longer than 34 characters");
    if ((c.detail || "").length > 60) problems.push(who + ": detail longer than 60 characters");
    if (/\d{3,}/.test(c.label || "") && deck.format && deck.format.kind !== "year") problems.push(who + ": label has a long number in it; it may give the answer away");
    if (NEED_FACTS && !c.fact) problems.push(who + ": needs a fact");
    if (c.fact !== undefined) {
      if (typeof c.fact !== "string" || c.fact.length > MAX_FACT) problems.push(who + ": fact longer than " + MAX_FACT + " characters");
      if (c.fact === c.detail) problems.push(who + ": fact just repeats the detail");
      if (/\s[—–]\s/.test(c.fact || "")) problems.push(who + ": fact has a dash; use a full stop or comma");
    }
    if (c.factSource !== undefined && !/^https:\/\//.test(c.factSource)) problems.push(who + ": factSource must be a https URL");
  }
  return problems;
}

function report(deck, expectId) {
  const problems = problemsIn(deck);
  if (expectId && deck.id !== expectId) problems.push("index says " + expectId + ", file says " + deck.id);
  const vals = (deck.cards || []).map((c) => c.value).filter((v) => typeof v === "number").sort((a, b) => a - b);
  const span = vals.length ? E.format(vals[0], deck.format) + " to " + E.format(vals[vals.length - 1], deck.format) : "no numbers";
  console.log((problems.length ? "FAIL " : "ok   ") + String(deck.id).padEnd(12) + " " + String((deck.cards || []).length).padStart(3) + " cards  " + span);
  for (const p of problems) console.log("       - " + p);
  return problems.length ? 1 : 0;
}

const arg = argv.find((a) => !a.startsWith("--"));
if (arg && arg.endsWith(".json") && path.basename(arg) !== "index.json") {
  process.exit(report(JSON.parse(fs.readFileSync(arg, "utf8"))));
}
const dir = path.resolve(arg || "decks");
const index = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8"));
let bad = 0;
for (const d of index.decks) bad += report(JSON.parse(fs.readFileSync(path.join(dir, d.file), "utf8")), d.id);
console.log(bad ? "\n" + bad + " deck(s) not fit to play" : "\nall " + index.decks.length + " decks fit to play");
process.exit(bad ? 1 : 0);
