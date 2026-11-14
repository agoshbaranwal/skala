// The lines written in English during a round and not yet translated (his rule, 14 Nov 2026: "during a round, write new
// or changed text in English only and keep a running list of untranslated lines in i18n/PENDING.md ... When I say
// 'release' (or the list passes ~40 lines), translate everything pending in one batch, with the second reader").
//
//   node scripts/i18n-pending.mjs          writes i18n/PENDING.md from what the game shows and what the languages lack
//   import { pending } from ...            the set the language test reads (missing lines in it are "pending", not failures)
//
// Until then every other language shows the English for those lines (src/i18n.js falls back to the key itself).
import fs from "node:fs";
import { extract } from "./i18n-keys.mjs";

export const FILE = "i18n/PENDING.md";
const langs = (root) => fs.readdirSync(root + "/i18n").filter((f) => /^[a-z]{2}\.json$/.test(f)).map((f) => f.slice(0, 2));

// Lines the game shows that one language or more doesn't have.
export function missing(root = ".") {
  const keys = extract(root), out = new Map();
  for (const l of langs(root)) {
    const ui = JSON.parse(fs.readFileSync(root + "/i18n/" + l + ".json", "utf8")).ui || {};
    for (const k of keys) if (ui[k.key] === undefined || ui[k.key] === "") {
      if (!out.has(k.key)) out.set(k.key, { key: k.key, kind: k.kind, where: (k.uses[0] || "").split(" ")[0], langs: [] });
      out.get(k.key).langs.push(l);
    }
  }
  return [...out.values()];
}

// What PENDING.md lists: one line per entry, the key written as JSON so any character survives.
export function pending(root = ".") {
  if (!fs.existsSync(root + "/" + FILE)) return new Set();
  const set = new Set();
  for (const line of fs.readFileSync(root + "/" + FILE, "utf8").split("\n")) {
    const m = line.match(/^- (".*?(?<!\\)")/);
    if (m) { try { set.add(JSON.parse(m[1])); } catch (e) { /* a hand-edited line: ignored */ } }
  }
  return set;
}

if (process.argv[1] && process.argv[1].endsWith("i18n-pending.mjs")) {
  const list = missing();
  const words = list.reduce((n, x) => n + x.key.split("|")[0].split(/\s+/).length, 0);
  const body = [
    "# Lines waiting for translation",
    "",
    "Written in English during a round. Every other language shows the English for these until the next translation",
    "batch: when he says \"release\", or once this list passes about 40 lines (his rule, 14 Nov 2026). The batch is",
    "translated and second-read like every other line (docs/translation/BRIEF.md), then this list is made again and",
    "comes out empty. Made by `node scripts/i18n-pending.mjs`; the language test treats these as pending, not failures.",
    "",
    list.length ? `**${list.length} lines, ${words} words.**` + (list.length > 40 ? " Past 40: time for the batch." : "") : "**Nothing pending.**",
    ""
  ].concat(list.map((x) => "- " + JSON.stringify(x.key) + " (" + x.where + (x.langs.length < langs(".").length ? "; missing in " + x.langs.join(", ") : "") + ")"));
  fs.writeFileSync(FILE, body.join("\n") + "\n");
  console.log(list.length + " pending lines, " + words + " words -> " + FILE);
}
