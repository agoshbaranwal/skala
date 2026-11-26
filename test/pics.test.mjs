// Round 26, pictures on cards: every picture shipped has its credit and a licence we may reuse commercially, every credit
// has its picture, and no category of people, films, albums, games, brands or clubs ever gets one.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const built = JSON.parse(fs.readFileSync("dist/decks.json", "utf8")).decks;
const credits = fs.existsSync("data/pics/credits.json") ? JSON.parse(fs.readFileSync("data/pics/credits.json", "utf8")) : {};
const shipped = JSON.parse(fs.readFileSync("dist/pics-credits.json", "utf8"));
const NEVER = ["followers", "ytsubs", "networth", "birthdays", "bollywoodstars", "kpopfollowers", "cricketruns", "iplruns", "iplauction", "nbapoints",
  "f1points", "tennisprize", "transfers", "albumsales", "songs", "streams", "mvviews", "kpopviews", "kpopdebut", "tours", "films", "boxoffice",
  "bollywoodyears", "bollywoodviews", "indiabox", "videogames", "gamesales", "pokemon", "books", "founded", "clubsfounded", "clubfollowers",
  "eurovision", "uclfinals", "tvuk", "tvde", "tvepisodes", "brandsde", "brandsin", "wickets", "olympics", "worldcupgoals"];

test("every picture on a card has its credit, and every credit its picture", () => {
  let n = 0;
  for (const d of built) for (const c of d.cards) {
    if (!c.pic) continue;
    n++;
    assert.ok(fs.existsSync("pics/" + d.id + "/" + c.id + ".webp"), c.id + ": no picture file");
    const cr = shipped[c.id];
    assert.ok(cr && cr.author && cr.licence && /^https:\/\//.test(cr.page), c.id + ": no credit");
  }
  for (const id of Object.keys(shipped)) assert.ok(built.some((d) => d.cards.some((c) => c.id === id && c.pic)), id + ": a credit with no picture shipped");
  assert.equal(Object.keys(shipped).length, n);
});

test("every picture's licence allows reuse in a game that may earn money", () => {
  for (const [id, cr] of Object.entries(credits)) {
    // Free licences that allow reuse in a game that may earn money: public domain, CC0, CC BY and BY-SA (any version or
    // port), CC SA, the Free Art Licence, India's Government Open Data Licence, "Attribution".
    // (Round 27: the GFDL alone is no longer enough: it asks for its full text with each use. A picture needs another free licence.)
    assert.match(cr.licence, /^(Public domain|PD|CC0|CC BY(-SA)? [0-9.]+|CC BY-SA|CC BY|CC SA [0-9.]+|FAL|GODL-India|Copyrighted free use|Attribution|No restrictions)/i, id + ": " + cr.licence);
    assert.doesNotMatch(cr.licence, /\bNC\b|\bND\b|non-?commercial|fair use|non-free/i, id + ": " + cr.licence);
  }
});

test("no picture on a category of people, films, albums, games, brands or clubs", () => {
  for (const d of built) if (NEVER.includes(d.id)) assert.ok(!d.cards.some((c) => c.pic), d.id + " has pictures");
  for (const id of Object.keys(credits)) assert.ok(!NEVER.some((x) => id.startsWith(x + "-")), id);
});

test("pictures stay small: one size, a few kilobytes each", () => {
  for (const d of built) for (const c of d.cards) if (c.pic) {
    const f = "pics/" + d.id + "/" + c.id + ".webp", size = fs.statSync(f).size;
    assert.ok(size < 30000, f + " is " + size + " bytes");
  }
});

test("a picture on the removal list never ships, and the public credits page lists every picture that does", () => {
  const hidden = fs.existsSync("data/pics/hidden.json") ? JSON.parse(fs.readFileSync("data/pics/hidden.json", "utf8")) : {};
  for (const id of Object.keys(hidden)) assert.ok(!shipped[id] && !built.some((d) => d.cards.some((c) => c.id === id && c.pic)), id + " is on the removal list but ships");
  const page = fs.readFileSync("credits.html", "utf8");
  assert.ok(page.includes("Every picture is cropped to a square and resized") && page.includes("removed or corrected"), "the page says the crop and the way to ask for a removal");
  for (const cr of Object.values(shipped)) assert.ok(page.includes(cr.page.replace(/&/g, "&amp;").replace(/"/g, "&quot;")), "credits.html lacks " + cr.page);
  assert.equal((page.match(/<li>/g) || []).length, Object.keys(shipped).length);
});
