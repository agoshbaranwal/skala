// Finds every line of text the game can show: tx("..."), rich("..."), tn(n, "one", "many") and the like.
// Used to brief translators and, in test/i18n.test.mjs, to prove nothing was missed.
import fs from "node:fs";

const FILES = ["src/ui.js", "src/more.js", "src/friends.js", "src/party.js", "src/modes.js", "src/i18n.js", "src/table.js", "src/quiz.js", "src/play.js", "src/words.js"]; // Round 29: the last four
const STR = '"((?:[^"\\\\]|\\\\.)*)"';
const un = (s) => JSON.parse('"' + s + '"');

export function extract(root = ".") {
  const keys = new Map();
  const add = (key, kind, file, no, line, at) => {
    if (!keys.has(key)) keys.set(key, { key, kind, uses: [] });
    const k = keys.get(key);
    if (k.uses.length < 2) k.uses.push(file.replace("src/", "") + ":" + no + " " + line.slice(Math.max(0, at - 70), at + key.length + 50).trim());
  };
  for (const file of FILES) {
    const lines = fs.readFileSync(root + "/" + file, "utf8").split("\n");
    lines.forEach((line, i) => {
      const t = line.trim();
      if (t.startsWith("*") || t.startsWith("//") || t.startsWith("/*")) return;
      let m;
      const one = new RegExp("\\b(?:tx|I\\.t)\\(\\s*" + STR, "g");
      while ((m = one.exec(line))) add(un(m[1]), "text", file, i + 1, line, m.index);
      const rich = new RegExp("\\brich\\(\\s*" + STR, "g");
      while ((m = rich.exec(line))) add(un(m[1]), "rich", file, i + 1, line, m.index);
      const pl = new RegExp("\\b(tn|tnw|plural|I\\.tn)\\((?:[^\"]|\"(?:[^\"\\\\]|\\\\.)*\"(?=\\s*\\+))*?,\\s*" + STR + ",\\s*" + STR + "\\s*\\)", "g");
      while ((m = pl.exec(line))) if (!/function/.test(line.slice(Math.max(0, m.index - 12), m.index))) add(un(m[2]) + "|" + un(m[3]), m[1] === "tnw" ? "plural-word" : "plural", file, i + 1, line, m.index);
      if (line.includes("// i18n-keys")) { const all = new RegExp(STR, "g"); while ((m = all.exec(line))) add(un(m[1]), "text", file, i + 1, line, m.index); }
    });
  }
  return [...keys.values()].sort((a, b) => a.key.localeCompare(b.key));
}

if (process.argv[1] && process.argv[1].endsWith("i18n-keys.mjs")) {
  const k = extract();
  fs.writeFileSync("i18n/keys.json", JSON.stringify(k, null, 1) + "\n");
  const words = k.reduce((n, x) => n + x.key.split(/\s+/).length, 0);
  console.log(k.length + " lines, " + words + " words; plural " + k.filter((x) => x.kind !== "text" && x.kind !== "rich").length);
}
