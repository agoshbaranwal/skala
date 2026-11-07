// Joins the engine and the screens into the one file a site loads, copies the
// stylesheet, and bundles every deck into one file. No bundler, no
// dependencies: dist/ is what gets embedded.
import fs from "node:fs";
import zlib from "node:zlib";

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + " KB (" + (zlib.gzipSync(s).length / 1024).toFixed(1) + " KB gzipped)";
const banner = "/*! RankUp — put things in order. (c) Agosh Baranwal. */\n";

const js = banner + fs.readFileSync("src/engine.js", "utf8") + "\n" + fs.readFileSync("src/ui.js", "utf8");
const css = banner + fs.readFileSync("src/rankup.css", "utf8");

// Every deck in one file, so a page needs one request instead of one per deck.
const index = JSON.parse(fs.readFileSync("decks/index.json", "utf8"));
const decks = JSON.stringify({ decks: index.decks.map((d) => JSON.parse(fs.readFileSync("decks/" + d.file, "utf8"))) });

// A guard: on 4 Nov 2026 a bad text replacement inflated the stylesheet to
// 35 MB and the build shipped it. Refuse anything far past the real sizes, before writing.
for (const [name, text, max] of [["rankup.js", js, 150 * 1024], ["rankup.css", css, 80 * 1024], ["decks.json", decks, 2 * 1024 * 1024]]) {
  if (Buffer.byteLength(text) > max) { console.error("build refused: dist/" + name + " is " + (Buffer.byteLength(text) / 1024).toFixed(0) + " KB, over " + max / 1024 + " KB"); process.exit(1); }
}
// And the stylesheet's braces must balance: one stray "}" silently drops the
// rule after it (it happened once while editing).
{
  let depth = 0;
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    depth += ch === "{" ? 1 : ch === "}" ? -1 : 0;
    if (depth < 0) { console.error("build refused: a stray } in src/rankup.css"); process.exit(1); }
  }
  if (depth) { console.error("build refused: " + depth + " unclosed { in src/rankup.css"); process.exit(1); }
}
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/rankup.js", js);
fs.writeFileSync("dist/rankup.css", css);
fs.writeFileSync("dist/decks.json", decks + "\n");
// Stamp the addresses in index.html with each file's content, so a browser that kept
// an old copy fetches the new one (a phone played a two-rounds-old game on 7 Nov 2026).
import("node:crypto").then(({ createHash }) => {
  const stamp = (text) => createHash("sha1").update(text).digest("hex").slice(0, 10);
  const page = fs.readFileSync("index.html", "utf8")
    .replace(/dist\/rankup\.css(\?v=\w+)?/, "dist/rankup.css?v=" + stamp(css))
    .replace(/dist\/rankup\.js(\?v=\w+)?/, "dist/rankup.js?v=" + stamp(js))
    .replace(/dist\/decks\.json(\?v=\w+)?/, "dist/decks.json?v=" + stamp(decks));
  fs.writeFileSync("index.html", page);
});
console.log("dist/rankup.js  " + kb(js));
console.log("dist/rankup.css " + kb(css));
console.log("dist/decks.json " + kb(decks) + ", " + index.decks.length + " decks");
