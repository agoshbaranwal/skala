// Joins the engine and the screens into the one file a site loads, copies the
// stylesheet, and bundles every deck into one file. No bundler, no
// dependencies: dist/ is what gets embedded.
import fs from "node:fs";
import vm from "node:vm";
import zlib from "node:zlib";
import { createHash } from "node:crypto";
import { transformSync } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const E = require("../src/engine.js"), P = require("../src/places.js");

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + " KB (" + (zlib.gzipSync(s).length / 1024).toFixed(1) + " KB gzipped)";
const banner = "/*! Skala — put things in order. (c) Agosh Baranwal. */\n";

// Each language is one file, fetched only by players who use it: the words of the game and every tile (i18n/<code>.json).
// Since Round 21 the link pictures speak the link's language too (api/og.mjs card()), and Call it's line is his pick.
// (Plain JSON inside the brackets: scripts/i18n-todo.mjs reads this list.)
const PREVIEW_WORDS = ["{name} got {n}", "World Tour", "Rush", "Classic", "Rank", "Cricket", "Football", "Bollywood", "K-pop", "You", "{game} trivia", "Mixed trivia", "{game} trivia: who gets more right?", "Mixed trivia: who gets more right?", "{name} invited you", "Today's puzzle", "Eight tiles today, can you get them all?", "Can you beat {n}?", "How well do you know {name}?", "Know me", "See if friends can guess your favourites", "Settle it", "Everyone ranks it, see who's the odd one out", "Blind rank", "Blind rank: can you beat {n} of 5?", "Do you agree with {name}?", "How well do you know me?", "Call it", "Call it: {q}", "Lock your order before it's decided",
  "Put things in order", "Can you beat it?", "Can you beat me?", "{a} of {b}", "{n} right", "Make your prediction. Find out which friend was right", "Can you guess {name}'s {what}?",
  "favourite foods", "favourite kinds of holiday", "favourite ways to spend a weekend", "favourite superpowers", "favourite pets", "favourite drinks",
  "Pizza", "Biryani", "Sushi", "Beach", "Mountains", "City break", "Sleeping in", "A party", "Sport", "Flying", "Being invisible", "Reading minds", "Dog", "Cat", "Fish", "Coffee", "Tea", "Juice"];
const langs = fs.existsSync("i18n") ? fs.readdirSync("i18n").filter((f) => /^[a-z]{2}\.json$/.test(f)) : [];
const langFiles = Object.fromEntries(langs.map((f) => [f.slice(0, 2), JSON.stringify(JSON.parse(fs.readFileSync("i18n/" + f, "utf8")))]));
const langStamp = (text) => createHash("sha1").update(text).digest("hex").slice(0, 10);

const jsSource = banner + ["src/engine.js", "src/places.js", "src/native.js", "src/icons.js", "src/art.js", "src/i18n.js", "src/ui.js", "src/flame.js", "src/more.js", "src/friends.js", "src/party.js", "src/modes.js", "src/table.js", "src/quiz.js", "src/play.js", "src/words.js"].map((f) => fs.readFileSync(f, "utf8")).join("\n")
  .replace('"__LANG_STAMPS__"', JSON.stringify(Object.fromEntries(Object.entries(langFiles).map(([c, t]) => [c, langStamp(t)]))));
// The stylesheet ships without its notes (11 Nov 2026: they were a fifth of it); the notes stay in src/.
// Round 28: src/look.css (his pick, "A's pages, B's game pieces") loads last and is the look; the older files hold layout.
const cssSource = banner + ["src/rankup.css", "src/more.css", "src/flame.css", "src/picture.css", "src/look.css", "src/table.css", "src/play.css"].map((f) => fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n{2,}/g, "\n")).join("\n");
// Round 19 (13 Nov 2026: "Optimise the whole app to load faster"): both ship minified. The script must parse first: a
// slip there (a name declared twice) left the page blank while every unit test passed. SKALA_PLAIN=1 builds them as written.
try { new vm.Script(jsSource, { filename: "dist/rankup.js" }); } catch (e) { console.error("build refused: dist/rankup.js does not parse: " + e.message); process.exit(1); }
const plain = process.env.SKALA_PLAIN === "1";
const js = plain ? jsSource : transformSync(jsSource, { loader: "js", minify: true, target: "es2020", legalComments: "inline" }).code;
const css = plain ? cssSource : transformSync(cssSource, { loader: "css", minify: true, legalComments: "inline" }).code;

// Every deck in one file, so a page needs one request instead of one per deck.
const index = JSON.parse(fs.readFileSync("decks/index.json", "utf8"));
const allDecks = index.decks.map((d) => JSON.parse(fs.readFileSync("decks/" + d.file, "utf8")));
// Round 25 (26 Nov 2026), a tester in Europe: "the content is not regionalised ... it expects the player to be knowledgeable
// eg about every product or every sport in the whole world". Every card has kr {in, eu, us}: how familiar it is to a typical
// adult in India, Europe and the US/Canada. Each region keeps the deck's own number of Easy, Medium and Hard cards, filled
// with the cards that region knows best (so a deck made for one country's fans still deals a full game anywhere); "all"
// ranks by the region that knows a card least, for the games two people share (today's puzzle, rooms, challenges).
// Shipped as kn, four digits: in · eu · us · all. A deck's fam says, per region, how many of its cards are well known
// there (in hundredths), for ordering a topic's categories.
// Round 26 (his words: "If someone opens in India, they should see more Indian content and no content specific to
// Europe"): a card one region knows well and another hardly knows (rated 1 there, 3 here) isn't dealt here, shipped as 9.
// The others keep the deck's share of Easy, Medium and Hard cards. A deck made for some places (only) ranks its shared
// games by those places' ratings; any other deck's shared games deal another region's own cards only on Hard.
const REGIONS = ["in", "eu", "us"];
// Round 27: more regions, their digits after "all" (kn: in · eu · us · all · au · br · latam · jp · kr · id). A card nobody
// rated for one of them counts with its worldwide rating there.
const MORE = ["au", "br", "latam", "jp", "kr", "id"];
const PLACE_REGION = (code) => (REGIONS.includes(code) || MORE.includes(code) ? code : code === "cricket" || code === "w" ? null : P.regionOf(code) === "w" ? null : P.regionOf(code));
for (const d of allDecks) {
  if (!d.cards.some((c) => c.kr)) continue;
  const kOf = (c) => c.known || 1;
  const n = d.cards.length, n1 = d.cards.filter((c) => kOf(c) === 1).length, n2 = d.cards.filter((c) => kOf(c) === 2).length;
  const tiers = (score, keep) => {
    const live = d.cards.filter(keep), share = live.length / n, m1 = Math.round(n1 * share), m2 = Math.round(n2 * share);
    const order = live.map((c, i) => ({ c: c, i: i, s: score(c) })).sort((a, b) => a.s - b.s || kOf(a.c) - kOf(b.c) || a.i - b.i);
    const t = new Map(); order.forEach((x, j) => t.set(x.c, j < m1 ? 1 : j < m1 + m2 ? 2 : 3)); return t;
  };
  const rk = (c, r) => (c.kr && [1, 2, 3].includes(c.kr[r]) ? c.kr[r] : kOf(c));
  const per = REGIONS.map((r) => tiers((c) => (c.kr ? c.kr[r] : kOf(c)), (c) => !E.notHere(c, r)));
  const more = MORE.map((r) => tiers((c) => rk(c, r), (c) => !E.notHere(c, r)));
  const homes = [...new Set((d.only || []).map(PLACE_REGION).filter(Boolean))];
  const all = homes.length
    ? tiers((c) => (c.kr ? Math.min(...homes.map((r) => rk(c, r))) : kOf(c)), () => true)
    : tiers((c) => (c.kr ? (REGIONS.some((r) => E.notHere(c, r)) ? 4 : Math.max(c.kr.in, c.kr.eu, c.kr.us)) : kOf(c)), () => true);
  d.fam = Object.fromEntries(REGIONS.concat(MORE).map((r) => [r, Math.round((100 * d.cards.filter((c) => rk(c, r) === 1).length) / n)]));
  d.cards.forEach((c) => {
    c.kn = per.map((t) => t.get(c) || 9).join("") + (REGIONS.some((r) => E.notHere(c, r)) && !homes.length ? 3 : all.get(c)) + more.map((t) => t.get(c) || 9).join("");
    delete c.kr; delete c.calc;
  });
}
// Round 26: a card with a credited picture (tools/pics.py, data/pics/credits.json) says so (pic); the credits go out as a file
// of their own, fetched only by the Picture credits page. A picture without a credit is never shipped.
fs.mkdirSync("dist", { recursive: true }); // Round 27: Vercel builds from no dist/ at all (it stays out of the upload)
const picCredits = fs.existsSync("data/pics/credits.json") ? JSON.parse(fs.readFileSync("data/pics/credits.json", "utf8")) : {};
// Round 27: a picture someone asked us to remove goes on data/pics/hidden.json ({"card-id": "why, when"}) and ships no more.
const picHidden = fs.existsSync("data/pics/hidden.json") ? JSON.parse(fs.readFileSync("data/pics/hidden.json", "utf8")) : {};
// Round 27: each picture's average colour (tools/pics.py), shown behind it while it loads: card.pic = "#rrggbb".
const picColours = fs.existsSync("data/pics/colours.json") ? JSON.parse(fs.readFileSync("data/pics/colours.json", "utf8")) : {};
const picFiles = [];
for (const d of allDecks) for (const c of d.cards) {
  const f = "pics/" + d.id + "/" + c.id + ".webp";
  if (picCredits[c.id] && !picHidden[c.id] && fs.existsSync(f)) { c.pic = picColours[c.id] || 1; picFiles.push(f); }
}
// Round 28: a category's own cover (tools/pics.py deckcover, data/pics/deckcovers.json), for one whose tiles can't show what it
// is about (Big Mac prices: its tiles are countries). It is the cover everywhere and is credited as "<category>-cover".
const deckCovers = fs.existsSync("data/pics/deckcovers.json") ? JSON.parse(fs.readFileSync("data/pics/deckcovers.json", "utf8")) : {};
for (const d of allDecks) {
  const id = d.id + "-cover", f = "pics/" + d.id + "/" + id + ".webp";
  if (deckCovers[d.id] && !picHidden[id] && fs.existsSync(f)) { picCredits[id] = deckCovers[d.id]; picFiles.push(f); d.ownCover = id; }
}
// Round 27, Big Picture: each category's cover photo (his yes to photos on category cards, 26 Nov 2026), for the world (cv.w)
// and for each region where its own best-known thing differs. A category with no photo keeps its drawing.
// Round 28 (27 Nov 2026), the cover rule. Round 27 took the best-known tile with any picture, ties broken by a hash, so
// Sugar showed a tray of speckled eggs, Population a flag cropped into a red and white band, Water footprint a drawing of
// corn. Now the cover is the photo of the category's most recognisable tile among those that make a good cover:
// tools/pics.py covers judges every shipped picture into data/pics/covers.json "score" (a photograph, not a flag, a chart,
// a map or a drawing; no text in the square; the subject filling it, near the middle; sharp, from a big original; Commons
// Quality and Featured pictures higher; 0 = it can't be a cover). Best known first: for the world the tile known everywhere
// (kn's "all" digit, else known), for a region its own digit, and a region gets its own cover only when that one is better
// known there than the world's. A tie goes to the better photo, then the lower id: the same pick every day. After the eye
// check, "pick" (category -> tile) names the cover by hand, for every region. A category none of whose photos can be a cover keeps
// its drawing.
{
  const coverData = fs.existsSync("data/pics/covers.json") ? JSON.parse(fs.readFileSync("data/pics/covers.json", "utf8")) : {};
  const score = coverData.score || {}, hand = coverData.pick || {};
  const KN = REGIONS.concat(["all"], MORE); // the digits of kn, in order
  for (const d of allDecks) {
    const pool = d.cards.filter((c) => c.pic && (!coverData.score || score[c.id] > 0)); // no covers.json yet: any photo
    if (d.ownCover) { d.cv = { w: d.ownCover }; delete d.ownCover; continue; }
    const byHand = d.cards.find((c) => c.pic && c.id === hand[d.id]);
    if (!pool.length && !byHand) continue;
    const tier = (c, r) => { const t = c.kn ? +c.kn[KN.indexOf(r)] : NaN; return [1, 2, 3].includes(t) ? t : r === "all" ? c.known || 3 : 9; };
    const best = (r) => pool.slice().sort((a, b) => tier(a, r) - tier(b, r) || (a.known || 3) - (b.known || 3) || score[b.id] - score[a.id] || (a.id < b.id ? -1 : 1))[0];
    const w = byHand || best("all"), cv = { w: w.id };
    if (pool.length && !byHand && d.cards.some((c) => c.kn)) for (const r of REGIONS.concat(MORE)) { const c = best(r); if (c.id !== w.id && tier(c, r) < tier(w, r)) cv[r] = c.id; }
    d.cv = cv;
  }
}
const picShipped = Object.fromEntries(Object.entries(picCredits).filter(([id]) => picFiles.some((f) => f.endsWith("/" + id + ".webp"))));
fs.writeFileSync("dist/pics-credits.json", JSON.stringify(picShipped));
// Round 27: the credits as a web page of their own (playskala.vercel.app/credits.html), for the stores and anyone outside the
// game: every picture's author, licence and page, the crop said once, and where to ask for a removal.
{
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const coverRow = (d) => picShipped[d.id + "-cover"] ? [{ id: d.id + "-cover", label: d.name }] : [];
  const sections = allDecks.map((d) => [d, coverRow(d).concat(d.cards.filter((c) => picShipped[c.id]))]).filter(([, cs]) => cs.length).map(([d, cs]) =>
    "  <h2>" + esc(d.name) + "</h2>\n  <ul>\n" + cs.map((c) => { const x = picShipped[c.id];
      return "    <li><b>" + esc(c.label) + "</b>: <a href=\"" + esc(x.page) + "\">" + esc(x.author) + "</a>, " + (x.licenceUrl ? "<a href=\"" + esc(x.licenceUrl) + "\">" + esc(x.licence) + "</a>" : esc(x.licence)) + "</li>"; }).join("\n") + "\n  </ul>").join("\n");
  fs.writeFileSync("credits.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Picture credits · Skala</title>
<meta name="description" content="The photos on Skala's cards: who took each one, and its licence.">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="canonical" href="https://playskala.vercel.app/credits.html">
<style>
  body { margin: 0; background: #F5F4F9; color: #17122B; font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: 36px max(20px, env(safe-area-inset-left, 0px)) 64px; }
  h1 { font-size: 32px; line-height: 1.15; margin: 0 0 6px; letter-spacing: -0.5px; }
  h2 { font-size: 19px; margin: 32px 0 8px; }
  p, li { color: #3B3554; }
  ul { margin: 0; padding-left: 20px; }
  li { margin: 0 0 4px; overflow-wrap: anywhere; }
  a { color: #4A30C9; }
  b { color: #17122B; }
  .note { background: #FFFFFF; border: 1px solid #E4E0F2; border-radius: 16px; padding: 14px 18px; margin: 20px 0 8px; }
  .foot { margin-top: 40px; padding-top: 18px; border-top: 1px solid #E4E0F2; color: #5C5677; }
</style>
</head>
<body>
<main>
  <h1>Picture credits</h1>
  <p>The photos on Skala's cards come from Wikimedia Commons, under free licences. ${Object.keys(picShipped).length.toLocaleString("en")} photos, each listed below with its author and licence.</p>
  <div class="note">
    <p>Every picture is cropped to a square and resized.</p>
    <p>To ask for a picture to be removed or corrected, write to <a href="mailto:agoshbaranwal@gmail.com">agoshbaranwal@gmail.com</a>.</p>
  </div>
${sections}
  <p class="foot"><a href="/privacy.html">Privacy Policy</a> · <a href="/">Back to the game</a></p>
</main>
</body>
</html>
`);
}
// Round 28: a retired category ("gone") keeps its line in the list, so every past day keeps its category, and its own file,
// so that day's puzzle (or a History game, or a friend's link) still opens; its tiles stay out of the file every phone downloads.
const goneIds = new Set(allDecks.filter((d) => d.gone).map((d) => d.id));
const decks = JSON.stringify({ decks: allDecks.filter((d) => !goneIds.has(d.id)) });
// The first screen needs the categories' names and today's tiles, not 3,700 tiles (Round 19): a list without tiles, and one
// file per category; the full file comes in behind it.
const deckMeta = JSON.stringify({ decks: allDecks.map((d) => { const m = Object.assign({}, d); delete m.cards; m.count = d.cards.length; m.known1 = d.cards.filter((c) => c.known === 1).length; return m; }) });
// The picture on a shared link draws each category's own drawing in its own colours (api/og.mjs).
{
  const box = {}; vm.runInNewContext(fs.readFileSync("src/icons.js", "utf8") + "\n" + fs.readFileSync("src/art.js", "utf8"), box);
  const A = box.TriviwArt, ink = (c) => { const m = /rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/.exec(c); return m ? '"#' + [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, "0")).join("") + '" ' : '"' + c + '" '; };
  const op = (c, kind) => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return m ? " " + kind + '-opacity="' + m[1] + '"' : ""; };
  const out = {};
  for (const id of Object.keys(A.paths)) {
    const k = A.skins[id] || ["#3B22B0", "#FFFFFF", "#FFD23F", "dots"], am = k[1], aa = k[2], ad = k[4] || "rgba(23, 18, 43, 0.2)", ai = k[5] || "#17122B";
    const fill = (c) => "fill=" + ink(c) + op(c, "fill"), line = (c, w, dash) => 'fill="none" stroke=' + ink(c) + op(c, "stroke") + ' stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : "");
    const C = { m: fill(am), d: fill(ad), a: fill(aa), i: fill(ai), ms: line(am, 4), ms2: line(am, 5.5), ms3: line("rgba(255, 255, 255, 0.26)", 2), ms4: line(ad, 6), ds: line(ad, 3.5), ds2: line(ai, 3), as: line(aa, 3.5), as2: line(aa, 4.5), is: line(ai, 3.5), is2: line(ai, 5), id: line(ai, 3, "1 7"), dd: line(am, 4, "1 9") };
    out[id] = { bg: k[0], svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + A.paths[id].replace(/class="([a-z0-9]+)"/g, (m, c) => C[c] || m) + "</svg>" };
  }
  fs.writeFileSync("api/art.json", JSON.stringify(out) + "\n");
}
// The link-preview function names the category from this (api/preview.js).
// And the words a link preview needs in each language.
fs.writeFileSync("api/i18n.json", JSON.stringify(Object.fromEntries(langs.map((f) => {
  const d = JSON.parse(langFiles[f.slice(0, 2)]);
  return [f.slice(0, 2), { ui: Object.fromEntries(PREVIEW_WORDS.map((k) => [k, d.ui[k] || k])), decks: Object.fromEntries(Object.entries(d.decks).map(([id, x]) => [id, x.name])) }];
}))) + "\n");
fs.writeFileSync("api/names.json", JSON.stringify(Object.fromEntries(allDecks.map((d) => [d.id, d.name])), null, 0) + "\n");

// A guard: on 4 Nov 2026 a bad text replacement inflated the stylesheet to
// 35 MB and the build shipped it. Refuse anything far past the real sizes, before writing.
// What a phone downloads is the gzipped size: that is the budget that matters (raw has a loose cap).
// A planted mistake (test/final.py faults) may add a few bytes to a file at its limit: 2 KB of slack for that build only.
const slack = process.env.FAULT_BUILD ? 2048 : 0;
for (const [name, text, max0, maxGz0] of [["rankup.js", js, 570 * 1024, 175 * 1024], // 13 Dec 2026: 175 for the first-open tour of the three ways (his ask) and the closer Medium and Hard pairs (about 2.5 KB). Round 30 after (4 Dec): 172 for what both stores require, the Terms accepted once and Block (about 1.5 KB). Round 29 kept it by deleting the replaced road, home and Quiz. Was: 520 KB since Round 10 (the category icons); 570/170 since Round 17: three friend games (src/party.js)
   ["rankup.css", css, 230 * 1024, 44 * 1024] /* 13 Dec 2026: 230 raw for the full-colour ways and the first-open tour (gzipped stays under 44) */ /* Round 29: Card Table, the Quiz frame and the shelves home; 331 dead rules pruned (a screenshot diff of 32 screens proved it) */ /* Round 28: Quiz, fair Fastest Finger, Survival, Friends; the look round prunes Round 27 overrides */ /* Round 27: Big Picture sits on top of the old look (src/picture.css); prune the dead rules (worlds, scenery) to come back down */ /* minified since Round 19; raw 140 -> 150 KB in Round 24 (Call it every week); 160/32 in Round 26 (regions, the album, pictures, Rush's answer row) */,
   ["decks.json", decks, 3.2 * 1024 * 1024, 640 * 1024] /* 2 MB/400 KB until Round 26's 26 categories for where you are; 2.5 MB until Round 27's 42 for six more regions (E1 loads only your places' categories) */]) {
  const max = max0 + slack, maxGz = maxGz0 + slack;
  if (Buffer.byteLength(text) > max) { console.error("build refused: dist/" + name + " is " + (Buffer.byteLength(text) / 1024).toFixed(0) + " KB, over " + max / 1024 + " KB"); process.exit(1); }
  const gz = zlib.gzipSync(text).length;
  if (gz > maxGz) { console.error("build refused: dist/" + name + " is " + (gz / 1024).toFixed(0) + " KB gzipped, over " + maxGz / 1024 + " KB"); process.exit(1); }
}
// And the stylesheet's braces must balance: one stray "}" silently drops the
// rule after it (it happened once while editing).
{
  let depth = 0;
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    depth += ch === "{" ? 1 : ch === "}" ? -1 : 0;
    if (depth < 0) { console.error("build refused: a stray } in src/rankup.css or src/more.css"); process.exit(1); }
  }
  if (depth) { console.error("build refused: " + depth + " unclosed { in src/rankup.css or src/more.css"); process.exit(1); }
}
// Where the game's server is (Supabase): from Vercel's settings when it builds there, else
// from .env.local on the Mac. The key is the project's public one: in a web page it can only
// call the functions in supabase/migrations. No server: the game plays, minus Settle it,
// signing in and the counts.
const envFile = (() => { try { return Object.fromEntries(fs.readFileSync(".env.local", "utf8").split("\n").map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")])); } catch (e) { return {}; } })();
const cloudUrl = process.env.TRIVIW_SUPABASE_URL || envFile.TRIVIW_SUPABASE_URL || "";
const cloudKey = process.env.TRIVIW_SUPABASE_ANON_KEY || envFile.TRIVIW_SUPABASE_ANON_KEY || "";
const vapid = process.env.TRIVIW_VAPID_PUBLIC || envFile.TRIVIW_VAPID_PUBLIC || "";
const config = "window.TRIVIW_CLOUD = " + (cloudUrl && cloudKey ? JSON.stringify(Object.assign({ url: cloudUrl, key: cloudKey }, vapid ? { vapid: vapid } : {})) : "null") + ";\n";
// Skala's own address (11 Nov 2026): once set, triviw.vercel.app hands people over to it with their progress (src/more.js,
// moveOut). SKALA_MOVE_FROM (comma-separated hosts) is only for testing the handover on this Mac.
const skalaHome = process.env.SKALA_HOME || envFile.SKALA_HOME || "";
const moveFrom = process.env.SKALA_MOVE_FROM || envFile.SKALA_MOVE_FROM || "";
const configAll = config + (skalaHome ? "window.SKALA_HOME = " + JSON.stringify(skalaHome) + ";\n" : "") + (moveFrom ? "window.SKALA_MOVE_FROM = " + JSON.stringify(moveFrom.split(",").map((s) => s.trim()).filter(Boolean)) + ";\n" : "");
fs.writeFileSync("config.js", configAll);
fs.mkdirSync("dist", { recursive: true });
// And the minified script must parse too.
try { new vm.Script(js, { filename: "dist/rankup.js" }); } catch (e) { console.error("build refused: the minified dist/rankup.js does not parse: " + e.message); process.exit(1); }
fs.writeFileSync("dist/rankup.js", js);
fs.writeFileSync("dist/rankup.css", css);
fs.writeFileSync("dist/decks.json", decks + "\n");
fs.rmSync("dist/lang", { recursive: true, force: true });
fs.mkdirSync("dist/lang", { recursive: true });
// A language: its words first (the screens' lines, the sentences, the categories' names), the tiles behind (Round 19).
fs.writeFileSync("dist/decks-meta.json", deckMeta + "\n");
fs.rmSync("dist/decks", { recursive: true, force: true });
fs.mkdirSync("dist/decks", { recursive: true });
for (const d of allDecks) fs.writeFileSync("dist/decks/" + d.id + ".json", JSON.stringify(d));
for (const [c, t] of Object.entries(langFiles)) {
  const d = JSON.parse(t), core = Object.assign({}, d, { decks: {} }), cards = { decks: {} };
  fs.mkdirSync("dist/lang/" + c, { recursive: true });
  for (const [id, x] of Object.entries(d.decks || {})) {
    const head = Object.assign({}, x); delete head.cards;
    core.decks[id] = head; if (!goneIds.has(id)) cards.decks[id] = { cards: x.cards || {} };
    fs.writeFileSync("dist/lang/" + c + "/" + id + ".json", JSON.stringify({ cards: x.cards || {} }));
  }
  fs.writeFileSync("dist/lang/" + c + ".json", JSON.stringify(core));
  fs.writeFileSync("dist/lang/" + c + ".cards.json", JSON.stringify(cards));
}
// Stamp the addresses in index.html with each file's content, so a browser that kept
// an old copy fetches the new one (a phone played a two-rounds-old game on 7 Nov 2026).
const stamp = (text) => createHash("sha1").update(text).digest("hex").slice(0, 10);
const assets = { css: "dist/rankup.css?v=" + stamp(css), js: "dist/rankup.js?v=" + stamp(js), decks: "dist/decks.json?v=" + stamp(decks), meta: "dist/decks-meta.json?v=" + stamp(deckMeta) };
const page0 = fs.readFileSync("index.html", "utf8")
  .replace(/dist\/rankup\.css(\?v=\w+)?/g, assets.css)
  .replace(/dist\/rankup\.js(\?v=\w+)?/g, assets.js)
  .replace(/dist\/decks\.json(\?v=\w+)?/g, assets.decks)
  .replace(/dist\/decks-meta\.json(\?v=\w+)?/g, assets.meta)
  .replace(/<meta name="triviw-version" content="\w*">/, '<meta name="triviw-version" content="">');
// The version of everything a player gets (the page, the game, its styles, categories and settings), written into the page,
// so an open page can ask the site whether a newer one is out (11 Nov 2026: an Android kept an old version), and used as
// the offline copy's name.
const version = stamp(page0 + css + js + decks + configAll + fs.readFileSync("manifest.webmanifest", "utf8")); // a changed manifest is a new version too (11 Nov 2026)
const page = page0.replace('<meta name="triviw-version" content="">', '<meta name="triviw-version" content="' + version + '">');
if (!page.includes(version)) { console.error("build refused: index.html has no <meta name=\"triviw-version\"> to fill"); process.exit(1); }
fs.writeFileSync("index.html", page);

// The offline copy: this version's files, saved when the game is first opened.
const icons = ["icons/icon-192.png", "icons/icon-512.png", "icons/apple-180.png", "icons/favicon-32.png"].concat(fs.existsSync("fire") ? fs.readdirSync("fire").filter((f) => f.endsWith(".webp")).map((f) => "fire/" + f) : [], fs.existsSync("fonts") ? fs.readdirSync("fonts").filter((f) => f.endsWith(".woff2") && !/devanagari/.test(f)).map((f) => "fonts/" + f) : [] /* Hindi's letters load only on a page that uses them */);
const files = ["./", "config.js", assets.css, assets.js, assets.meta, assets.decks, "manifest.webmanifest"].concat(icons);
const sw = fs.readFileSync("src/sw.js", "utf8")
  .replace("__VERSION__", version)
  .replace("__FILES__", JSON.stringify(files));
fs.writeFileSync("sw.js", sw);

// site/ holds only what players get, so the scripts, tests and notes stay private.
fs.rmSync("site", { recursive: true, force: true });
const extra = ["robots.txt", "sitemap.xml", "privacy.html", "terms.html", "support.html", "delete.html", "credits.html", "fire.html", "reset.html"]
  .concat(fs.readdirSync("icons").filter((f) => f.endsWith(".png")).map((f) => "icons/" + f))
  .concat(fs.existsSync("splash") ? fs.readdirSync("splash").filter((f) => f.endsWith(".png")).map((f) => "splash/" + f) : [])
  .concat(fs.existsSync("og") ? fs.readdirSync("og").filter((f) => f.endsWith(".jpg")).map((f) => "og/" + f) : [])
  .concat(fs.existsSync("shots") ? fs.readdirSync("shots").filter((f) => f.endsWith(".png")).map((f) => "shots/" + f) : [])
  .concat(fs.existsSync(".well-known") ? fs.readdirSync(".well-known").map((f) => ".well-known/" + f) : [])
  // Call it's photos (Round 21): free-licence pictures and the file that credits each one.
  .concat(fs.existsSync("img/callit") ? fs.readdirSync("img/callit").filter((f) => f.endsWith(".webp")).map((f) => "img/callit/" + f) : [])
  .concat(fs.existsSync("data/callit-photos.json") ? ["data/callit-photos.json"] : [])
  // Round 29: the yellow box's stand-in friend (his pick: his own photo and a made-up score until a player has friends).
  .concat(fs.existsSync("img/agosh.jpg") ? ["img/agosh.jpg"] : [])
  // Round 26: the cards' pictures and their credits (the app leaves the pictures out of its download: scripts/app-build.mjs).
  .concat(picFiles, ["dist/pics-credits.json"]);
for (const f of new Set(["index.html", "config.js", "analytics.html", "counts.html", "sw.js", "manifest.webmanifest", "og.png", "dist/rankup.js", "dist/rankup.css", "dist/decks.json", "dist/decks-meta.json"].concat(allDecks.map((d) => "dist/decks/" + d.id + ".json"),
  Object.keys(langFiles).flatMap((c) => ["dist/lang/" + c + ".cards.json"].concat(fs.readdirSync("dist/lang/" + c).map((f) => "dist/lang/" + c + "/" + f))), Object.keys(langFiles).map((c) => "dist/lang/" + c + ".json"), icons, extra))) {
  fs.mkdirSync("site/" + f.split("/").slice(0, -1).join("/"), { recursive: true });
  fs.copyFileSync(f, "site/" + f);
}
console.log("dist/rankup.js  " + kb(js));
console.log("dist/rankup.css " + kb(css));
console.log("dist/decks.json " + kb(decks) + ", " + (index.decks.length - goneIds.size) + " decks (and " + goneIds.size + " retired, each in its own file for past days)");
