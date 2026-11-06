// Writes decks/RATINGS.md: every card under the level that deals it first, so
// the ratings can be read and corrected. Run after changing any rating.
import fs from "node:fs";

const index = JSON.parse(fs.readFileSync("decks/index.json", "utf8"));
const out = [
  "# How well known each card is",
  "",
  "Rated for an average adult anywhere in the world. Easy deals only the first",
  "column; Medium adds the second and leads with it; Hard deals all three and",
  "leads with the third. To change a rating, change the card's `known` in its",
  "deck file (1, 2 or 3), then run `node scripts/make-ratings-list.mjs`.",
  ""
];
const totals = [0, 0, 0];
for (const d of index.decks) {
  const deck = JSON.parse(fs.readFileSync("decks/" + d.file, "utf8"));
  const at = (n) => deck.cards.filter((c) => c.known === n).map((c) => c.label).sort((a, b) => a.localeCompare(b));
  out.push("## " + deck.name, "");
  [["Well known (Easy)", 1], ["Lesser known (Medium)", 2], ["Obscure (Hard)", 3]].forEach(([title, n]) => {
    totals[n - 1] += at(n).length;
    out.push("**" + title + ", " + at(n).length + ":** " + at(n).join(", ") + ".", "");
  });
}
out.splice(7, 0, "Totals: " + totals[0] + " well known, " + totals[1] + " lesser known, " + totals[2] + " obscure.", "");
fs.writeFileSync("decks/RATINGS.md", out.join("\n"));
console.log("decks/RATINGS.md: " + totals.join(" / "));
