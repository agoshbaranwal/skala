// The pictures on shared links, drawn per link because they carry a name, a score or a question; everything comes from
// the link. An invite to play together (his pick, 10 Nov 2026: "Tiles climbing"): the category's own drawing and
// "<category> puzzle · <mode>" at the top, then the person who sent it and "You", each with a row of empty tiles.
// Since Round 21 (14 Nov 2026, his words: "When I share this app on WhatsApp or anywhere else, the preview is not nice ...
// make sure that the preview looks good, is relevant, and is easily comprehensible") every other link has its own picture
// in the same sticker look as the game (white rim, the thick shadow): k=today (today's puzzle with the sender's score),
// k=beat (a score to beat), k=call (Call it: the question), k=quiz (Know me: who to guess), k=home (the plain link).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import { createRequire } from "node:module";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(HERE, f));
const json = (f) => { try { return JSON.parse(read(f)); } catch (e) { return {}; } };
const NAMES = json("names.json"), WORDS = json("i18n.json"), ART = json("art.json");
const FONTS = ["latin", "latin-ext", "cyrillic"].map((s) => ({ name: "Rubik", data: read("_fonts/rubik-800-" + s + ".ttf"), weight: 800, style: "normal" }));
const require = createRequire(import.meta.url);
let ready = null;
const drawer = () => ready || (ready = initWasm(fs.readFileSync(require.resolve("@resvg/resvg-wasm/index_bg.wasm"))));
// A name in a script Rubik doesn't have (Hindi, Chinese, Japanese...): the matching Noto font, only the letters needed.
const NOTO = { "ja-JP": "Noto Sans JP", "ko-KR": "Noto Sans KR", "zh-CN": "Noto Sans SC", "zh-TW": "Noto Sans TC", "zh-HK": "Noto Sans HK", "th-TH": "Noto Sans Thai", "bn-IN": "Noto Sans Bengali", "ar-AR": "Noto Sans Arabic", "ta-IN": "Noto Sans Tamil", "ml-IN": "Noto Sans Malayalam", "he-IL": "Noto Sans Hebrew", "te-IN": "Noto Sans Telugu", devanagari: "Noto Sans Devanagari", kannada: "Noto Sans Kannada", unknown: "Noto Sans" };
// The layout engine may offer several ("ja-JP|zh-CN|zh-TW|zh-HK" for Chinese characters): the link's own language first.
const pickCode = (code, hl) => { const all = String(code).split("|"), mine = { ja: "ja-JP", ko: "ko-KR", zh: "zh-CN" }[hl]; return all.includes(mine) ? mine : all.includes("zh-CN") ? "zh-CN" : all[0]; };
async function moreFont(code, text, hl) {
  const family = NOTO[pickCode(code, hl)] || NOTO.unknown;
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=" + family.replace(/ /g, "+") + ":wght@700&text=" + encodeURIComponent(text))).text();
    const src = /src: url\((.+?)\) format\('(opentype|truetype)'\)/.exec(css);
    if (!src) return [];
    const r = await fetch(src[1]);
    if (!r.ok || /html|css|text/.test(r.headers.get("content-type") || "")) return [];
    return [{ name: family, data: await r.arrayBuffer(), weight: 700, style: "normal" }];
  } catch (e) { return []; }
}
// The world of each mode: the same colours the whole app wears in it.
// Since 11 Nov 2026 the colour follows the difficulty, not the mode; an invite wears Medium's purple, the game's own.
const WORLD = { classic: "#4B2FD0", rush: "#4B2FD0", tot: "#4B2FD0" };
const MODE = { classic: "Rank", rush: "Rush", tot: "Rush" }; // his names, 11 Nov 2026
const fill = (s, p) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m));

const el = (style, ...children) => ({ type: "div", props: { style: Object.assign({ display: "flex" }, style), children: children.flat().filter((c) => c !== null && c !== undefined && c !== false) } });
const img = (svg, size) => ({ type: "img", props: { src: "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64"), width: size, height: size } });

// One player's line: a round badge, the name, and a tile for each answer (right, wrong, or still to come).
function row(name, badge, marks, world) {
  const size = name.length > 12 ? 34 : name.length > 8 ? 42 : 52;
  return el({ alignItems: "center", gap: 24, height: 104 },
    el({ width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center", background: badge.bg, color: badge.ink, fontSize: 50 }, badge.text),
    el({ display: "block", width: 236, color: "#FFFFFF", fontSize: size, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }, name),
    el({ gap: 12 }, marks.map((m) => el({ width: 64, height: 64, borderRadius: 16, background: m === 1 ? "#FFD23F" : m === 0 ? "rgba(10,6,30,0.42)" : "rgba(255,255,255,0.2)" }))));
}

export function picture(q) {
  const L = WORDS[q.get("hl")] || null, t = (k) => (L && L.ui[k]) || k;
  const mode = MODE[q.get("m")] ? q.get("m") : "classic", cat = q.get("cat") || "all", world = WORLD[mode];
  const deck = cat === "all" ? (mode === "classic" ? t("World Tour") : null) : (L && L.decks[cat]) || NAMES[cat] || null;
  const what = deck ? fill(t("{game} puzzle"), { game: deck }) : t("Mixed puzzle");
  const art = ART[cat === "all" ? (mode === "classic" ? "tour" : "mix") : cat] || ART.mix;
  const host = (q.get("n") || "").trim().slice(0, 20) || "Skala";
  const empty = new Array(8).fill(null);
  return el({ position: "relative", width: 1200, height: 630, background: world, fontFamily: "Rubik" },
    el({ position: "absolute", left: 64, top: 56, alignItems: "center", gap: 20, height: 96, padding: "0 38px 0 14px", borderRadius: 48, background: "#FFFFFF", color: "#17122B", fontSize: 40 },
      art ? el({ width: 70, height: 70, borderRadius: 20, alignItems: "center", justifyContent: "center", background: art.bg }, img(art.svg, 54)) : null,
      el({}, what), mode === "classic" ? null : el({ color: "#8A84A0" }, "·"), mode === "classic" ? null : el({}, t(MODE[mode]))),
    el({ position: "absolute", left: 64, top: 206, flexDirection: "column", gap: 22 },
      row(host, { bg: "#FFD23F", ink: "#17122B", text: host.slice(0, 1).toUpperCase() }, empty, world),
      row(t("You"), { bg: "#FFFFFF", ink: world, text: "?" }, empty, world)),
    el({ position: "absolute", right: 64, bottom: 50, alignItems: "center", gap: 14, color: "#FFFFFF", fontSize: 38 },
      // The mark: three tiles stacked in order, the widest yellow (src/ui.js MARK).
      el({ width: 44, height: 44, borderRadius: 11, background: "#FFFFFF", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3 },
        el({ width: 17, height: 8, borderRadius: 3, background: world }), el({ width: 24, height: 8, borderRadius: 3, background: world }), el({ width: 32, height: 8, borderRadius: 3, background: "#FFD23F" })),
      el({}, "Skala")));
}


// ---- Round 21: one look for every other link -----------------------------------------------------------------------
const INK = "#17122B", YELLOW = "#FFD23F", LIP = "rgba(23,18,43,0.28)";
const GAME = { call: { bg: "#12844D", name: "Call it" }, quiz: { bg: "#D6247A", name: "Know me" } };
// The Call it events' teams as their two colours and short code (data/callit-photos.json; never a crest or a logo).
const EVENT_TEAMS = { epl2027: [["ARS", "Arsenal", "#EF0107", "#FFFFFF"], ["LIV", "Liverpool", "#C8102E", "#FFFFFF"], ["MCI", "Man City", "#6CABDD", "#1C2C5B"]],
  ipl2027: [["MI", "Mumbai", "#004BA0", "#D1AB3E"], ["CSK", "Chennai", "#FDB913", "#0B3A8A"], ["RCB", "Bengaluru", "#EC1C24", "#FFFFFF"]] };
const mark = (size, world) => el({ width: size, height: size, borderRadius: Math.round(size * 0.24), background: "#FFFFFF", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: Math.round(size * 0.07) },
  el({ width: Math.round(size * 0.38), height: Math.round(size * 0.18), borderRadius: Math.round(size * 0.07), background: world }),
  el({ width: Math.round(size * 0.54), height: Math.round(size * 0.18), borderRadius: Math.round(size * 0.07), background: world }),
  el({ width: Math.round(size * 0.72), height: Math.round(size * 0.18), borderRadius: Math.round(size * 0.07), background: YELLOW }));
const frame = (...kids) => el({ position: "relative", width: 1200, height: 630, backgroundImage: "linear-gradient(165deg, #5B41E0 0%, #4B2FD0 55%, #3B22B0 100%)", fontFamily: "Rubik", overflow: "hidden" },
  el({ position: "absolute", left: 64, top: 52, alignItems: "center", gap: 16, color: "#FFFFFF", fontSize: 44, letterSpacing: -1 }, mark(58, "#4B2FD0"), el({}, "Skala")), ...kids);
// A heading sized to its words: short ones big, a long question smaller, never past the left column.
const heading = (text, width) => { const n = String(text).length, size = n <= 14 ? 112 : n <= 22 ? 96 : n <= 34 ? 80 : n <= 52 ? 66 : 56;
  return el({ display: "block", width: width || 660, color: "#FFFFFF", fontSize: size, lineHeight: 1.02, letterSpacing: size >= 80 ? -3 : -2 }, text); };
const sub = (text) => (text ? el({ display: "block", width: 660, color: YELLOW, fontSize: 38, lineHeight: 1.2 }, text) : null);
const left = (...kids) => el({ position: "absolute", left: 64, top: 150, bottom: 56, width: 680, flexDirection: "column", justifyContent: "center", gap: 26 }, ...kids);
// A white pill: the category's drawing and its name, or a friend game's name in its own colour.
// One line, never wider than the left column (a long category name gets smaller, then an ellipsis).
const pill = (art, text, colour) => el({ alignSelf: "flex-start", maxWidth: 580, alignItems: "center", gap: 16, height: 78, padding: art ? "0 32px 0 10px" : "0 32px", borderRadius: 39, background: colour || "#FFFFFF", color: colour ? "#FFFFFF" : INK, fontSize: String(text).length > 30 ? 26 : String(text).length > 24 ? 30 : 34, boxShadow: "0 8px 0 " + LIP },
  art ? el({ width: 58, height: 58, borderRadius: 18, flexShrink: 0, alignItems: "center", justifyContent: "center", background: art.bg }, img(art.svg, 44)) : null,
  el({ display: "block", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }, text));
// The category's own drawing on a big tilted sticker, and the score on a round yellow sticker on its corner.
const artCard = (art, score) => el({ position: "absolute", right: 74, top: 124, width: 390, height: 390 },
  el({ position: "absolute", left: 0, top: 0, width: 390, height: 390, borderRadius: 72, border: "12px solid #FFFFFF", background: art.bg, alignItems: "center", justifyContent: "center", transform: "rotate(4deg)", boxShadow: "0 20px 0 " + LIP }, img(art.svg, 270)),
  score ? el({ position: "absolute", left: -46, top: -40, width: 164, height: 164, borderRadius: 82, border: "10px solid #FFFFFF", background: YELLOW, color: INK, alignItems: "center", justifyContent: "center", fontSize: score.length > 4 ? 44 : score.length > 2 ? 56 : 72, letterSpacing: -2, transform: "rotate(-8deg)", boxShadow: "0 10px 0 " + LIP }, score) : null);
// A friend game's own drawing, as on its box on the Friends page (copied from src/more.js LID), on a sticker in its colour.
const LID = {
  callit: '<g transform="translate(0 7)" fill="#07502D"><circle cx="60" cy="50" r="36"/><path d="M30 92h60l-7 16H37z"/></g>'
    + '<path d="M30 92h60l-7 16H37z" fill="#FFD23F" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/><path d="M40 86h40v8H40z" fill="#C79400"/>'
    + '<circle cx="60" cy="50" r="36" fill="#C9ECFF" stroke="#FFFFFF" stroke-width="7"/><circle cx="60" cy="50" r="28" fill="#9ED8FA"/>'
    + '<rect x="41" y="52" width="11" height="16" rx="3" fill="#4B2FD0"/><rect x="54.5" y="40" width="11" height="28" rx="3" fill="#FFD23F"/><rect x="68" y="47" width="11" height="21" rx="3" fill="#4B2FD0"/>'
    + '<path d="M39 34c4-7 11-11 19-12" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>'
};
const lidCard = (key, colour) => artCard({ bg: colour, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' + LID[key] + "</svg>" });
// Three tiles, set down a little crooked like the game's own: a badge, a name, a value or a question mark.
function tiles(list) {
  const at = [{ top: 80, right: 56, rot: 3 }, { top: 250, right: 104, rot: -3 }, { top: 420, right: 50, rot: 2 }];
  return list.slice(0, 3).map((t, i) => el({ position: "absolute", top: at[i].top, right: at[i].right, width: 380, height: 132, borderRadius: 32, padding: "0 26px 0 18px", alignItems: "center", gap: 20, background: t.bg || "#FFFFFF", color: INK, transform: "rotate(" + at[i].rot + "deg)", boxShadow: "0 12px 0 " + LIP },
    t.badge ? el({ width: 80, height: 80, borderRadius: 40, flexShrink: 0, alignItems: "center", justifyContent: "center", background: t.badge.bg, color: t.badge.ink, fontSize: t.badge.text.length > 3 ? 24 : t.badge.text.length > 2 ? 30 : 40 }, t.badge.text) : null,
    el({ flexDirection: "column", flexGrow: 1, minWidth: 0 },
      t.big ? el({ fontSize: 50, letterSpacing: -1, lineHeight: 1.05 }, t.big) : null,
      t.name ? el({ display: "block", fontSize: t.big ? 26 : t.name.length > 12 ? 26 : t.name.length > 9 ? 30 : 36, color: t.big ? "#5C5677" : INK, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }, t.name) : null),
    t.q ? el({ width: 64, height: 64, borderRadius: 18, flexShrink: 0, alignItems: "center", justifyContent: "center", background: "rgba(75,47,208,0.12)", color: "#4B2FD0", fontSize: 40 }, "?") : null));
}
export function card(q) {
  const L = WORDS[q.get("hl")] || null, t = (k) => (L && L.ui[k]) || k, k = q.get("k");
  const who = (q.get("n") || "").trim().slice(0, 20), num = (v) => (/^\d{1,4}$/.test(v || "") ? +v : null);
  if (k === "today" || k === "beat") {
    const rush = q.get("m") === "rush", cat = q.get("cat") || "", s = num(q.get("s")), of = num(q.get("of")) || 8;
    const deck = cat === "all" ? (rush ? null : t("World Tour")) : (L && L.decks[cat]) || NAMES[cat] || null;
    const art = ART[cat === "all" ? (rush ? "mix" : "tour") : cat] || ART[rush ? "rush" : "classic"] || ART.mix;
    const what = (deck ? fill(t("{game} puzzle"), { game: deck }) : t("Mixed puzzle")) + (rush ? " · " + t("Rush") : "");
    const said = s === null ? null : rush ? fill(t("{n} right"), { n: s }) : fill(t("{a} of {b}"), { a: s, b: of });
    const big = s === null ? null : rush ? String(s) : s + "/" + of;
    if (k === "today") return frame(left(cat ? pill(art, what) : null, heading(t("Today's puzzle"), 600), sub(said ? said + " · " + t("Can you beat it?") : null)), artCard(art, big));
    // Round 29: the sender's name and score, then the dare ("Riya got 16", "Can you beat it?").
    if (who && s !== null) return frame(left(pill(art, what), heading(fill(t("{name} got {n}"), { name: who, n: big }), 600), sub(t("Can you beat it?"))), artCard(art, big));
    return frame(left(pill(art, what), heading(s === null ? t("Can you beat me?") : fill(t("Can you beat {n}?"), { n: s }), 600)), artCard(art, s === null ? null : String(s)));
  }
  if (k === "call") {
    const ask = (q.get("q") || "").trim().slice(0, 80), teams = EVENT_TEAMS[q.get("ev")];
    // An event's teams: each code on a badge in its own two colours, and the name; a call friends made up: Call it's own
    // drawing (a crystal ball over a little bar chart), as on its box.
    const right = teams ? tiles(teams.map(([code, name, bg, ink]) => ({ badge: { text: code, bg: bg, ink: ink }, name: name }))) : lidCard("callit", GAME.call.bg);
    return frame(left(pill(null, t("Call it"), GAME.call.bg), heading(ask || t("Call it"), 620), sub(who ? fill(t("{name} invited you"), { name: who }) : null)), right);
  }
  if (k === "quiz") {
    const items = (QUIZ[q.get("w")] || QUIZ.food).slice(0, 3).map((x) => t(x));
    return frame(left(pill(null, t("Know me"), GAME.quiz.bg), heading(who ? fill(t("How well do you know {name}?"), { name: who }) : t("How well do you know me?"), 590)),
      tiles(items.map((x, i) => ({ badge: { text: String(i + 1), bg: GAME.quiz.bg, ink: "#FFFFFF" }, name: x, q: true }))));
  }
  // The plain link: what the game is, in one picture: two tiles already in order and the next one to place.
  return frame(left(heading(t("Put things in order"), 540), sub("A new puzzle every day")),
    tiles([{ bg: YELLOW, big: "828 m", name: "Burj Khalifa" }, { big: "330 m", name: "Eiffel Tower" }, { bg: "#E6E1FF", name: "Big Ben", q: true }]));
}
// Know me's lists, the first three of each (src/more.js LISTS), for the quiz picture.
const QUIZ = { food: ["Pizza", "Biryani", "Sushi"], trip: ["Beach", "Mountains", "City break"], weekend: ["Sleeping in", "A party", "Sport"], power: ["Flying", "Being invisible", "Reading minds"], pet: ["Dog", "Cat", "Fish"], drink: ["Coffee", "Tea", "Juice"] };

export async function render(q) {
  const svg = await satori(q.get("k") ? card(q) : picture(q), { width: 1200, height: 630, fonts: FONTS, loadAdditionalAsset: (code, text) => moreFont(code, text, q.get("hl")) });
  await drawer();
  return Buffer.from(new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng());
}

export default async function handler(req, res) {
  const url = new URL(req.url, "https://" + (req.headers.host || "skala.game"));
  try {
    const buf = await render(url.searchParams);
    res.setHeader("Content-Type", "image/png");
    // The same link always draws the same picture.
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=31536000, immutable");
    res.status(200).send(buf);
  } catch (e) {
    res.setHeader("Location", "/og/room.jpg");
    res.status(302).end();
  }
}
