// What each language still needs, as one small file per language for a translator to fill:
//   node scripts/i18n-todo.mjs [--cards deck-1,deck-2]   writes i18n/todo/<lang>.json
//   node scripts/i18n-todo.mjs --merge                   reads i18n/todo/<lang>.done.json into i18n/<lang>.json
// A todo lists only what is missing (or named with --cards, when the English of those tiles changed), with the
// English beside each line. The done file has the same shape with the language's words in place of the English;
// merging checks the shape and the placeholders, and never touches a line it wasn't given.
import fs from "node:fs";
import path from "node:path";
import { extract } from "./i18n-keys.mjs";
import { langsFor } from "./i18n-places.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
process.chdir(ROOT);
const LANGS = fs.readdirSync("i18n").filter((f) => /^[a-z]{2}\.json$/.test(f)).map((f) => f.slice(0, 2));
const FORMS = { hi: ["one", "other"], es: ["one", "many", "other"], fr: ["one", "many", "other"], it: ["one", "many", "other"], pt: ["one", "many", "other"], de: ["one", "other"], nl: ["one", "other"], tr: ["one", "other"], ru: ["one", "few", "many", "other"], id: ["other"], ja: ["other"], ko: ["other"], zh: ["other"] };
const index = JSON.parse(fs.readFileSync("decks/index.json", "utf8"));
const decks = index.decks.map((d) => JSON.parse(fs.readFileSync("decks/" + d.file, "utf8")));
const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
const load = (l) => JSON.parse(fs.readFileSync("i18n/" + l + ".json", "utf8"));
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const redo = new Set((arg("--cards") || "").split(",").filter(Boolean));
const heads = new Set((arg("--heads") || "").split(",").filter(Boolean));
// The English sentences a category's tiles are compared with, built the way the game builds them (src/ui.js, sayLines).
const SAY = (() => { const src = fs.readFileSync("src/ui.js", "utf8"), i = src.indexOf("const SAY = {"), j = src.indexOf("\n  };", i); return Function("return " + src.slice(i + 12, j + 4))(); })();
const english = (id) => { const s = SAY[id] || {}; return {
  q: s.q, than: (s.than || "Higher than") + " {l} ({v})",
  up: s.more ? "{t} times " + s.more + " than {x}" : s.the ? "{t} times the " + s.the + " of {x}" : "{t} times {x}",
  down: s.more ? "{X} is {t} times " + s.more : s.the ? "{X} has {t} times the " + s.the : "{X} is {t} times this",
  justUp: "Just {d}" + (s.more ? " " + s.more : " more") + " than {x}", justDown: s.the ? "{X} has {d} more" : "{X} is {d}" + (s.more ? " " + s.more : " more") }; };
fs.mkdirSync("i18n/todo", { recursive: true });

// The words a link preview needs (scripts/build.mjs, PREVIEW_WORDS) are lines too, though no screen shows them.
const PREVIEW = (() => { const src = fs.readFileSync("scripts/build.mjs", "utf8"), m = /const PREVIEW_WORDS = (\[[^\]]*\]);/.exec(src); return m ? JSON.parse(m[1]) : []; })();
const allKeys = () => { const k = extract("."), seen = new Set(k.map((x) => x.key)); PREVIEW.forEach((w) => { if (!seen.has(w)) k.push({ key: w, kind: "text", note: "link preview in a chat app" }); }); return k; };
const only = (arg("--decks") || "").split(",").filter(Boolean);
// --tag celeb: a second pass beside a first still being worked on (i18n/todo/<lang>.celeb.json, .celeb.done.json).
const tag = arg("--tag") ? "." + arg("--tag") : "";

if (!process.argv.includes("--merge")) {
  const keys = allKeys();
  for (const lang of LANGS) {
    const d = load(lang), out = { lang: lang, pluralForms: FORMS[lang], ui: {}, decks: {}, say: {} };
    for (const k of keys) if (d.ui[k.key] === undefined || d.ui[k.key] === "") out.ui[k.key] = { en: k.key.split("@@")[0], kind: k.kind, where: k.note || k.file || "" };
    for (const deck of decks) {
      if (only.length && !only.includes(deck.id)) continue;
      if (lang !== "hi" && langsFor(deck, LANGS).indexOf(lang) < 0) continue; // Round 26: a category for some places, in their languages (Hindi: every category's own words)
      const have = d.decks[deck.id], cards = {};
      // A tile missing, named for redoing, or given a fact since it was translated (Round 26: facts added to old tiles).
      // Round 27: Hindi has the game's own words and each category's name, sentences and scope; tiles keep their names (E5).
      if (lang !== "hi") for (const c of deck.cards) if (!have || !have.cards || !have.cards[c.id] || redo.has(c.id) || (c.fact && !have.cards[c.id][2])) cards[c.id] = { label: c.label, detail: c.detail || "", fact: c.fact || "", as: c.as || c.label };
      // A category's own words: when it's new, or named with --heads (its English changed: Round 26's F1 podiums); its scope
      // line when it has none yet or is named with --heads.
      const head = !have || heads.has(deck.id), scope = deck.scope && (head || !have.scope);
      if (head || scope || Object.keys(cards).length) out.decks[deck.id] = Object.assign(head ? { name: deck.name, top: deck.top, bottom: deck.bottom, property: deck.property, range: deck.top + " to " + deck.bottom.toLowerCase() } : {}, scope ? { scope: deck.scope } : {}, { cards: cards });
      if (!d.say[deck.id]) out.say[deck.id] = english(deck.id);
    }
    const n = Object.keys(out.ui).length + Object.values(out.decks).reduce((s, x) => s + Object.keys(x.cards).length, 0) + Object.keys(out.say).length;
    if (tag) out.ui = {};
    fs.writeFileSync("i18n/todo/" + lang + tag + ".json", JSON.stringify(out, null, 1) + "\n");
    console.log(lang + ": " + Object.keys(out.ui).length + " lines, " + Object.keys(out.decks).length + " categories, " + Object.keys(out.say).length + " sets of sentences (" + n + " in all)");
  }
} else {
  const keys = new Map(allKeys().map((k) => [k.key, k]));
  for (const lang of LANGS) {
    const f = "i18n/todo/" + lang + tag + ".done.json";
    if (!fs.existsSync(f)) { console.log(lang + ": no done file"); continue; }
    const done = JSON.parse(fs.readFileSync(f, "utf8")), d = load(lang), bad = [];
    for (const [k, v] of Object.entries(done.ui || {})) {
      const key = keys.get(k);
      if (!key) { bad.push("not a line: " + k); continue; }
      if (key.kind === "plural" || key.kind === "plural-word") {
        if (typeof v !== "object" || FORMS[lang].some((x) => !v[x])) { bad.push("plural forms: " + k); continue; }
      } else if (typeof v !== "string" || !v.trim() || holes(v) !== holes(k.split("@@")[0])) { bad.push("placeholders: " + k + " -> " + JSON.stringify(v)); continue; }
      d.ui[k] = v;
    }
    for (const [id, x] of Object.entries(done.decks || {})) {
      const deck = decks.find((e) => e.id === id);
      if (!deck) { bad.push("no category " + id); continue; }
      const have = d.decks[id] || (d.decks[id] = { cards: {} });
      ["name", "top", "bottom", "property", "range", "scope"].forEach((k) => { if (x[k]) have[k] = x[k]; });
      have.cards = have.cards || {};
      for (const [cid, v] of Object.entries(x.cards || {})) {
        const card = deck.cards.find((c) => c.id === cid);
        if (!card) { bad.push("no tile " + cid); continue; }
        if (!Array.isArray(v) || v.length < 1 || v.length > 4 || !v[0] || !!card.detail !== !!v[1] || !!card.fact !== !!v[2] || v.some((x) => typeof x !== "string" || x !== x.trim())) { bad.push("tile shape " + cid + " " + JSON.stringify(v)); continue; }
        have.cards[cid] = v.length === 4 && !v[3] ? v.slice(0, 3) : v;
      }
    }
    // Tiles taken out of a category leave its translations too.
    for (const deck of decks) { const have = d.decks[deck.id]; if (have && have.cards) for (const cid of Object.keys(have.cards)) if (!deck.cards.some((c) => c.id === cid)) delete have.cards[cid]; }
    for (const [id, v] of Object.entries(done.say || {})) {
      const need = ["q", "than", "up", "down", "justUp", "justDown"];
      if (!v || need.some((k) => typeof v[k] !== "string" || !v[k])) { bad.push("sentences " + id); continue; }
      // English names the other tile bare ("{l}"); other languages need its in-sentence form ("{x}"), as their existing sentences do.
      d.say[id] = Object.fromEntries(need.map((k) => [k, k === "than" ? v[k].replace("{l}", "{x}") : v[k]]));
    }
    fs.writeFileSync("i18n/" + lang + ".json", JSON.stringify(d));
    console.log(lang + ": merged" + (bad.length ? ", " + bad.length + " refused:\n  " + bad.slice(0, 20).join("\n  ") : ""));
  }
}
