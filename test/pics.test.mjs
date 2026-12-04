// Round 26, pictures on cards: every picture shipped has its credit and a licence we may reuse commercially, every credit
// has its picture, and no category of films, albums, songs, games, books or shows ever gets one (their pictures are posters
// and covers). Round 27 (his yes, 26 Nov 2026): famous people get photos too (adults only, checked in tools/pics.py), clubs
// their home ground, companies a building or a product; pictures are 320 px, each with its average colour.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Round 28: a retired category is in its own file only (its pictures still show on its past days).
const built = JSON.parse(fs.readFileSync("dist/decks.json", "utf8")).decks.concat(JSON.parse(fs.readFileSync("dist/decks-meta.json", "utf8")).decks
  .filter((d) => d.gone).map((d) => JSON.parse(fs.readFileSync("dist/decks/" + d.id + ".json", "utf8"))));
const credits = fs.existsSync("data/pics/credits.json") ? JSON.parse(fs.readFileSync("data/pics/credits.json", "utf8")) : {};
const shipped = JSON.parse(fs.readFileSync("dist/pics-credits.json", "utf8"));
const NEVER = ["albumsales", "songs", "streams", "mvviews", "kpopviews", "tours", "films", "boxoffice", "bollywoodyears", "bollywoodviews",
  "indiabox", "videogames", "gamesales", "pokemon", "books", "eurovision", "uclfinals", "tvuk", "tvde", "tvepisodes", 
  "tvus", "kdramas", "novelas", "telenovelas", "anime"]; // Round 27's shows: their pictures would be posters and stills (Round 28: groups, players and countries now show the thing itself)
const colours = fs.existsSync("data/pics/colours.json") ? JSON.parse(fs.readFileSync("data/pics/colours.json", "utf8")) : {};
// A WebP's width and height from its header (lossy VP8, lossless VP8L or extended VP8X).
const webpSize = (f) => {
  const b = fs.readFileSync(f), kind = b.toString("ascii", 12, 16);
  assert.ok(b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP", f + " is not a WebP");
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1]; }
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  throw new Error(f + ": unknown WebP kind " + kind);
};

test("every picture on a card has its credit, and every credit its picture", () => {
  let n = 0;
  for (const d of built) for (const c of d.cards) {
    if (!c.pic) continue;
    n++;
    assert.ok(fs.existsSync("pics/" + d.id + "/" + c.id + ".webp"), c.id + ": no picture file");
    const cr = shipped[c.id];
    assert.ok(cr && cr.author && cr.licence && /^https:\/\//.test(cr.page), c.id + ": no credit");
  }
  // Round 28: a category's own cover ("<category>-cover") is the category's cover, not a card's picture.
  let own = 0;
  for (const d of built) if (shipped[d.id + "-cover"]) {
    own++;
    assert.ok(fs.existsSync("pics/" + d.id + "/" + d.id + "-cover.webp") && d.cv && d.cv.w === d.id + "-cover", d.id + ": its own cover is shipped and used");
    const cr = shipped[d.id + "-cover"];
    assert.ok(cr.author && cr.licence && /^https:\/\//.test(cr.page), d.id + "-cover: no credit");
  }
  for (const id of Object.keys(shipped)) assert.ok(built.some((d) => d.cards.some((c) => c.id === id && c.pic) || id === d.id + "-cover"), id + ": a credit with no picture shipped");
  assert.equal(Object.keys(shipped).length, n + own);
});

test("every picture's licence allows reuse in a game that may earn money", () => {
  const own = fs.existsSync("data/pics/deckcovers.json") ? JSON.parse(fs.readFileSync("data/pics/deckcovers.json", "utf8")) : {};
  for (const [id, cr] of Object.entries(credits).concat(Object.entries(own).map(([d, x]) => [d + "-cover", x]))) {
    // Free licences that allow reuse in a game that may earn money: public domain, CC0, CC BY and BY-SA (any version or
    // port), CC SA, the Free Art Licence, India's Government Open Data Licence, the UK Open Government Licence (his yes,
    // 4 Dec 2026), "Attribution".
    // (Round 27: the GFDL alone is no longer enough: it asks for its full text with each use. A picture needs another free licence.)
    assert.match(cr.licence, /^(Public domain|PD|CC0|CC BY(-SA)? [0-9.]+|CC BY-SA|CC BY|CC SA [0-9.]+|FAL|GODL-India|OGL( v?[123](\.0)?)?\b|Open Government Licence|Copyrighted free use|Attribution|No restrictions)/i, id + ": " + cr.licence);
    assert.doesNotMatch(cr.licence, /\bNC\b|\bND\b|non-?commercial|fair use|non-free/i, id + ": " + cr.licence);
  }
});

test("no picture on a category of films, albums, songs, games, books or shows", () => {
  for (const d of built) if (NEVER.includes(d.id)) assert.ok(!d.cards.some((c) => c.pic), d.id + " has pictures");
  for (const id of Object.keys(credits)) assert.ok(!NEVER.some((x) => id.startsWith(x + "-")), id);
});

test("pictures stay small: one size, a few kilobytes each", () => {
  for (const d of built) for (const c of d.cards) if (c.pic) {
    const f = "pics/" + d.id + "/" + c.id + ".webp", size = fs.statSync(f).size;
    assert.ok(size < 30000, f + " is " + size + " bytes");
  }
});

test("Round 27: every picture shipped is a square of at most 320 px, with its average colour", () => {
  let n = 0;
  for (const d of built) for (const c of d.cards) if (c.pic) {
    const f = "pics/" + d.id + "/" + c.id + ".webp", [w, h] = webpSize(f);
    assert.ok(w === h && w <= 320 && w >= 100, f + " is " + w + " x " + h);
    assert.match(colours[c.id] || "", /^#[0-9a-f]{6}$/, c.id + ": no average colour in data/pics/colours.json");
    n++;
  }
  assert.ok(n > 1000, "pictures shipped: " + n);
});

test("a picture on the removal list never ships, and the public credits page lists every picture that does", () => {
  const hidden = fs.existsSync("data/pics/hidden.json") ? JSON.parse(fs.readFileSync("data/pics/hidden.json", "utf8")) : {};
  for (const id of Object.keys(hidden)) assert.ok(!shipped[id] && !built.some((d) => d.cards.some((c) => c.id === id && c.pic)), id + " is on the removal list but ships");
  const page = fs.readFileSync("credits.html", "utf8");
  assert.ok(page.includes("Every picture is cropped to a square and resized") && page.includes("removed or corrected"), "the page says the crop and the way to ask for a removal");
  for (const cr of Object.values(shipped)) assert.ok(page.includes(cr.page.replace(/&/g, "&amp;").replace(/"/g, "&quot;")), "credits.html lacks " + cr.page);
  assert.equal((page.match(/<li>/g) || []).length, Object.keys(shipped).length);
});
