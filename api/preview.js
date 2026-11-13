// A shared link that names what it's sharing: WhatsApp, iMessage, X and the rest read the page
// before anyone taps it, so the page they read says "Can you beat 7?" with a picture to match.
// Nothing is stored: everything comes from the link itself. Plain Node, no packages.
const NAMES = require("./names.json");
// Words for a link shared from the game in another language (made by the build from i18n/).
let WORDS = {};
try { WORDS = require("./i18n.json"); } catch (e) { /* English only */ }

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => (v !== null && /^\d{1,6}$/.test(v) ? +v : null);

const fill = (s, p) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m));
const MODES = { classic: "Classic", rush: "Rush", tot: "Rush" }; // his names, 11 Nov 2026 (a two-card link from before then opens Rush)
const modeOf = (m) => (MODES[m] ? m : "classic");
// His rules: a preview names what you'd play, the category and the mode ("Just Box Office does not make sense", 10 Nov
// 2026), as a puzzle, never "trivia" (11 Nov 2026: "this game isn't a trivia ... Just write Box office puzzle").
// Nothing explains how the game works.
function words(L) {
  const t = (k) => (L ? L.ui[k] || k : k);
  const deckName = (cat, mode) => (cat === "all" ? (mode === "classic" ? t("World Tour") : null) : (L && L.decks[cat]) || NAMES[cat] || null);
  const puzzle = (cat, mode) => { const d = deckName(cat || "all", mode); return d ? fill(t("{game} puzzle"), { game: d }) : t("Mixed puzzle"); };
  // "Height puzzle · Rush"; for the main way, Classic, the mode would only repeat it: "Height puzzle".
  const tag = (cat, mode) => puzzle(cat, mode) + (mode === "classic" ? "" : " · " + t(MODES[mode]));
  return { t, deckName, puzzle, tag };
}
// The picture for an invite is drawn per link (api/og.mjs): the sender's name, the category, the mode's colour.
const picFor = (origin, q, mode) => origin + "/api/og?" + new URLSearchParams(Object.fromEntries([["m", mode], ["cat", q.get("cat") || "all"], ["n", (q.get("n") || "").trim().slice(0, 20)], ["hl", q.get("hl") || ""], ["v", "1"]].filter(([, v]) => v))).toString();

function describe(q, origin) {
  const L = WORDS[q.get("hl")] || null, w = words(L), t = w.t, pic = (f) => origin + "/og/" + f;
  const beat = (n) => (L ? pic("neutral.jpg") : pic(n > 0 ? "beat-" + Math.min(n, 30) + ".jpg" : "today.jpg"));
  if (q.get("room")) {
    const n = (q.get("n") || "").trim().slice(0, 20), mode = modeOf(q.get("m")), cat = q.get("cat") || "all", d = w.deckName(cat, mode);
    return { title: d ? fill(t("{game} puzzle: who gets more right?"), { game: d }) : t("Mixed puzzle: who gets more right?"), desc: (n ? fill(t("{name} invited you"), { name: n }) + " · " : "") + t(MODES[mode]), image: picFor(origin, q, mode) };
  }
  if (q.get("p") === "today") return { title: t("Today's puzzle"), desc: t("Eight tiles today, can you get them all?"), image: L ? pic("neutral.jpg") : pic("today.jpg") };
  if (q.get("c")) {
    try {
      const [score, , stops] = JSON.parse(Buffer.from(q.get("c").replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
      if (Number.isInteger(score)) return { title: fill(t("Can you beat {n}?"), { n: score }), desc: w.tag(stops.length > 1 ? "all" : stops[0][0], "classic"), image: beat(score) };
    } catch (e) { /* an old or broken link: the plain preview */ }
  }
  // The friend games (Round 17; previews since Round 18): Blind rank with a score to beat, its opinions half, a quiz, a call.
  const who = (q.get("n") || "").trim().slice(0, 20);
  if (q.get("blind")) {
    const s = num(q.get("s"));
    return { title: s !== null && s <= 5 ? fill(t("Blind rank: can you beat {n} of 5?"), { n: s }) : t("Blind rank"), desc: (who ? fill(t("{name} invited you"), { name: who }) + " · " : "") + w.puzzle(q.get("cat"), "classic"), image: picFor(origin, q, "classic") };
  }
  if (q.get("taste")) return { title: who ? fill(t("Do you agree with {name}?"), { name: who }) : t("Blind rank"), desc: t("Blind rank"), image: L ? pic("neutral.jpg") : pic("knowme.jpg") };
  if (q.get("quiz")) return { title: who ? fill(t("How well do you know {name}?"), { name: who }) : t("How well do you know me?"), desc: t("See if friends can guess your favourites"), image: L ? pic("neutral.jpg") : pic("knowme.jpg") };
  if (q.get("call")) {
    const cq = (q.get("q") || "").trim().slice(0, 80);
    return { title: cq ? fill(t("Call it: {q}"), { q: cq }) : t("Call it"), desc: (who ? fill(t("{name} invited you"), { name: who }) + " · " : "") + t("Lock your order before it's decided"), image: L ? pic("neutral.jpg") : pic("settle.jpg") };
  }
  if (q.get("k")) {
    const n = (q.get("n") || "").trim().slice(0, 20);
    return { title: n ? fill(t("How well do you know {name}?"), { name: n }) : t("Know me"), desc: t("See if friends can guess your favourites"), image: L ? pic("neutral.jpg") : pic("knowme.jpg") };
  }
  if (q.get("debate")) return { title: t("Settle it"), desc: t("Everyone ranks it, see who's the odd one out"), image: L ? pic("neutral.jpg") : pic("settle.jpg") };
  // A fan pack's link (Round 10): "Cricket puzzle", with the pack's first category's picture.
  const PACK = { cricket: ["Cricket", "cricketruns"], football: ["Football", "transfers"], bollywood: ["Bollywood", "indiabox"], kpop: ["K-pop", "kpopviews"] };
  if (PACK[q.get("pack")]) { const [name, cat] = PACK[q.get("pack")]; return { title: fill(t("{game} puzzle"), { game: t(name) }), desc: t("Today's puzzle"), image: picFor(origin, new URLSearchParams({ cat: cat }), "classic") }; }
  const s = num(q.get("s"));
  if (q.get("rush") && s !== null) return { title: fill(t("Can you beat {n}?"), { n: s }), desc: w.tag(q.get("cat"), "rush"), image: beat(s) };
  if (q.get("tot") && s !== null) return { title: t("Rush"), desc: w.tag(q.get("cat"), "rush"), image: pic("neutral.jpg") }; // an old two-card score isn't one to beat in Rush
  return null;
}

module.exports = async (req, res) => {
  const host = req.headers["x-forwarded-host"] || req.headers.host, origin = "https://" + host;
  const url = new URL(req.url, origin);
  try {
    const r = await fetch(origin + "/index.html");
    if (!r.ok) throw new Error("page " + r.status);
    let page = await r.text();
    const d = describe(url.searchParams, origin);
    if (d) {
      // Replacer functions: a "$" in a name must stay a "$".
      const set = (attr, name, value) => { const tag = '<meta ' + attr + '="' + name + '" content="' + esc(value) + '">'; page = page.replace(new RegExp('<meta ' + attr + '="' + name + '"[^>]*>'), () => tag); };
      page = page.replace(/<title>[^<]*<\/title>/, () => "<title>" + esc(d.title) + "</title>");
      set("property", "og:title", d.title); set("property", "og:description", d.desc); set("property", "og:image", d.image); set("property", "og:url", origin + req.url);
      set("name", "twitter:title", d.title); set("name", "twitter:description", d.desc); set("name", "twitter:image", d.image);
    }
    page = page.replace("<head>", '<head>\n<base href="/">');
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.status(200).send(page);
  } catch (e) {
    res.setHeader("Location", "/" + url.search);
    res.status(302).end();
  }
};
