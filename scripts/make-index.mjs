// Writes decks/index.json from the deck files in decks/, in the order the home
// map shows them: by region, then by name. Run after adding or removing a deck.
import fs from "node:fs";
import path from "node:path";

const GROUPS = ["Sport", "Film and TV", "Music", "Games", "Celebrities", "World", "History", "Nature and science", "Food and drink", "Everyday things"];
const dir = path.resolve(process.argv[2] || "decks");
const decks = fs.readdirSync(dir)
  .filter((f) => f.endsWith(".json") && f !== "index.json")
  .map((f) => ({ file: f, deck: JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) }));
const rank = (g) => { const i = GROUPS.indexOf(g); return i < 0 ? GROUPS.length : i; };
// Within a subject, a deck may say where it sits ("rank", lower first: Sport leads with football); the rest by name.
decks.sort((a, b) => rank(a.deck.group) - rank(b.deck.group) || (a.deck.rank || 50) - (b.deck.rank || 50) || a.deck.name.localeCompare(b.deck.name));
const index = { decks: decks.map(({ file, deck }) => ({ id: deck.id, name: deck.name, group: deck.group, file: file })) };
fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index, null, 1) + "\n");
console.log("decks/index.json: " + index.decks.length + " decks, " + decks.reduce((n, d) => n + d.deck.cards.length, 0) + " cards");
