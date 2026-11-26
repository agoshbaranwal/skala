// His note, 9 Nov 2026: "I see a lot of content that does not seem natural and feels ai. Especially due to
// all the full stops and the unreasonably long wordings." So: nothing a player reads ends in a full stop or
// holds two sentences, and every fact on a tile stays short. Checked on the source, so a rare error line counts too.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

// Every string literal on a line, ignoring comments.
function strings(source) {
  const out = [];
  const code = source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  code.split("\n").forEach((line, n) => {
    let i = 0;
    while (i < line.length) {
      const c = line[i];
      if (c === "/" && line[i + 1] === "/") break;
      if (c === '"' || c === "'" || c === "`") {
        let j = i + 1, s = "";
        while (j < line.length && line[j] !== c) { if (line[j] === "\\") { s += line[j + 1]; j += 2; } else { s += line[j]; j++; } }
        out.push({ text: s, line: n + 1 });
        i = j + 1;
      } else if (c === "/" && /[(,=:[!&|?{};\n]\s*$/.test(line.slice(0, i))) { // a regular expression
        let j = i + 1;
        while (j < line.length && line[j] !== "/") j += line[j] === "\\" ? 2 : 1;
        i = j + 1;
      } else i++;
    }
  });
  return out;
}
const words = (s) => /[a-z]{2,} [a-z]/i.test(s);
// Sent to other people's apps or read aloud to the screen reader only, or the privacy notice: full sentences are right there.
const FILES = ["src/ui.js", "src/more.js", "src/friends.js", "src/party.js", "src/modes.js", "src/sw.js"];

test("no line the game shows ends in a full stop", () => {
  const bad = [];
  for (const f of FILES) for (const { text, line } of strings(read(f))) {
    if (words(text) && /[a-z0-9)”'"]\.\s*$/i.test(text) && !/^\s*(\.|#|\[)/.test(text)) bad.push(f + ":" + line + " " + text);
  }
  assert.deepEqual(bad, []);
});

// His own picks (14 Nov 2026, Round 21) are two short sentences on purpose: the house rule bends to his words.
const HIS_TWO_SENTENCES = new Set(["Play live with friends. Highest score wins", "Make your prediction. Find out which friend was right"]);
test("no line the game shows is two sentences glued together", () => {
  const bad = [];
  for (const f of FILES) for (const { text, line } of strings(read(f))) {
    if (words(text) && /[a-z]\. [A-Z]/.test(text) && !/\b(e\.g|i\.e|Vs|No)\. /.test(text) && !HIS_TWO_SENTENCES.has(text)) bad.push(f + ":" + line + " " + text);
  }
  assert.deepEqual(bad, []);
});

test("every fact on a tile is short and has no full stop at the end", () => {
  const index = JSON.parse(read("decks/index.json"));
  const bad = [];
  for (const d of index.decks) {
    const deck = JSON.parse(read("decks/" + d.file));
    for (const c of deck.cards) {
      if (c.fact && (/\.$/.test(c.fact) || c.fact.length > 80)) bad.push(deck.id + "/" + c.id + " fact: " + c.fact);
      if (c.detail && /\.$/.test(c.detail)) bad.push(deck.id + "/" + c.id + " detail: " + c.detail);
    }
  }
  assert.deepEqual(bad, []);
});

// His note, 10 Nov 2026, on "Same tiles for everyone": "Such sentences are obvious, stating it just ruins the flow ...
// A user going to play shouldn't care about the working." And "Come and play with me" sounded like Pennywise.
test("no line tells players how the game works, and no invite says come and play with me", () => {
  const bad = [], RX = /same tiles|same pairs|same for everyone|same eight|same list|come and play with me/i;
  for (const f of FILES.concat(["api/preview.js", "api/og.mjs"])) strings(read(f)).forEach((s) => { if (RX.test(s.text)) bad.push(f + ":" + s.line + " " + s.text); });
  Object.keys(JSON.parse(read("i18n/keys.json"))).forEach((k) => { if (RX.test(k)) bad.push("i18n key: " + k); });
  assert.deepEqual(bad, []);
});
