// The picture on an invite to play together (his pick, 10 Nov 2026: "Tiles climbing"): the category's own
// drawing and "<category> puzzle · <mode>" at the top, then the person who sent it and "You", each with a row
// of empty tiles waiting to fill. Drawn per link because it carries a name; everything comes from the link.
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
const MODE = { classic: "Classic", rush: "Rush", tot: "Rush" }; // his names, 11 Nov 2026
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

export async function render(q) {
  const svg = await satori(picture(q), { width: 1200, height: 630, fonts: FONTS, loadAdditionalAsset: (code, text) => moreFont(code, text, q.get("hl")) });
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
