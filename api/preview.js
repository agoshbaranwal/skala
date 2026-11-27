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
const MODES = { classic: "Rank", rush: "Rush", tot: "Rush" }; // his names, 11 Nov 2026 (a two-card link from before then opens Rush)
const modeOf = (m) => (MODES[m] ? m : "classic");
// His rules: a preview names what you'd play, the category and the mode ("Just Box Office does not make sense", 10 Nov
// 2026), as a puzzle, never "trivia" (11 Nov 2026: "this game isn't a trivia ... Just write Box office puzzle").
// Nothing explains how the game works.
function words(L) {
  const t = (k) => (L ? L.ui[k] || k : k);
  const deckName = (cat, mode) => (cat === "all" ? (mode === "classic" ? t("World Tour") : null) : (L && L.decks[cat]) || NAMES[cat] || null);
  const puzzle = (cat, mode) => { const d = deckName(cat || "all", mode); return d ? fill(t("{game} trivia"), { game: d }) : t("Mixed trivia"); };
  // "Height puzzle · Rush"; for the main way, Classic, the mode would only repeat it: "Height puzzle".
  const tag = (cat, mode) => puzzle(cat, mode) + (mode === "classic" ? "" : " · " + t(MODES[mode]));
  return { t, deckName, puzzle, tag };
}
// The picture for a link is drawn per link (api/og.mjs): the sender's name, the category, the score, the question.
// Only the words the picture needs go in its address, so the same picture is drawn once and then served from the cache.
const ogPic = (origin, p) => origin + "/api/og?" + new URLSearchParams(Object.entries(p).filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();
const picFor = (origin, q, mode) => ogPic(origin, { m: mode, cat: q.get("cat") || "all", n: (q.get("n") || "").trim().slice(0, 20), hl: q.get("hl") || "", v: "1" });
// Call it's ready-made events (src/party.js EVENT_Q): their pictures show the teams.
const EVENTS = ["epl2027", "ipl2027", "films2026"];
// Know me's lists (src/more.js LISTS): what each is, for "Can you guess Asha's favourite foods?".
const LIST_WHAT = { food: "favourite foods", trip: "favourite kinds of holiday", weekend: "favourite ways to spend a weekend", power: "favourite superpowers", pet: "favourite pets", drink: "favourite drinks" };

/* Round 21 (14 Nov 2026), his words: "When I share this app on WhatsApp or anywhere else, the preview is not nice. Can you
 * make sure that the preview looks good, is relevant, and is easily comprehensible?" Every link now names the thing it
 * shares in its title and has a picture drawn for it: today's puzzle with its category and the sender's score, a score
 * to beat with its category, a call with its question, a quiz with whose favourites to guess. */
function describe(q, origin) {
  const L = WORDS[q.get("hl")] || null, w = words(L), t = w.t, hl = L ? q.get("hl") : "";
  const who = (q.get("n") || "").trim().slice(0, 20), fn = (q.get("fn") || "").replace(/[\u0000-\u001F<>]/g, "").trim().slice(0, 20) || null; // fn: a challenge's sender (Round 29)
  if (q.get("room")) {
    const mode = modeOf(q.get("m")), cat = q.get("cat") || "all", d = w.deckName(cat, mode);
    return { title: d ? fill(t("{game} trivia: who gets more right?"), { game: d }) : t("Mixed trivia: who gets more right?"), desc: (who ? fill(t("{name} invited you"), { name: who }) + " · " : "") + t(MODES[mode]), image: picFor(origin, q, mode) };
  }
  if (q.get("p") === "today") {
    // "Box office puzzle" / "Today's puzzle · 7 of 8 · Can you beat it?"; a link from before Round 21 has no category.
    const cat = NAMES[q.get("cat")] ? q.get("cat") : null, rush = q.get("m") === "rush", s = num(q.get("s")), of = num(q.get("of")) || 8;
    if (!cat) return { title: t("Today's puzzle"), desc: t("Eight tiles today, can you get them all?"), image: ogPic(origin, { k: "today", hl: hl }) };
    const said = s === null ? null : rush ? fill(t("{n} right"), { n: s }) : fill(t("{a} of {b}"), { a: s, b: of });
    return { title: w.tag(cat, rush ? "rush" : "classic"), desc: [t("Today's puzzle"), said, said ? t("Can you beat it?") : null].filter(Boolean).join(" · "),
      image: ogPic(origin, { k: "today", cat: cat, s: s, of: of === 8 ? null : of, m: rush ? "rush" : null, hl: hl }) };
  }
  if (q.get("c")) {
    try {
      const [score, , stops] = JSON.parse(Buffer.from(q.get("c").replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
      const cat = stops.length > 1 ? "all" : stops[0][0];
      if (Number.isInteger(score)) return { title: fn ? fill(t("{name} got {n}"), { name: fn, n: score }) + " · " + t("Can you beat it?") : fill(t("Can you beat {n}?"), { n: score }), desc: w.tag(cat, "classic"), image: ogPic(origin, { k: "beat", cat: cat, s: score, n: fn, hl: hl }) };
    } catch (e) { /* an old or broken link: the plain preview */ }
  }
  // The friend games (Round 17; previews since Round 18): a quiz, a call. Blind rank and its opinions half were removed
  // on 14 Nov 2026: an old link gets the plain preview (it opens the Friends page).
  if (q.get("quiz") || q.get("k")) {
    const list = LIST_WHAT[q.get("w") || q.get("k")] ? q.get("w") || q.get("k") : null;
    return { title: who ? fill(t("How well do you know {name}?"), { name: who }) : t("How well do you know me?"),
      desc: who && list ? fill(t("Can you guess {name}'s {what}?"), { name: who, what: t(LIST_WHAT[list]) }) : t("See if friends can guess your favourites"),
      image: ogPic(origin, { k: "quiz", w: list, n: who, hl: hl }) };
  }
  if (q.get("call")) {
    const cq = (q.get("q") || "").trim().slice(0, 80), ev = EVENTS.includes(q.get("call")) ? q.get("call") : null;
    return { title: cq ? fill(t("Call it: {q}"), { q: cq }) : t("Call it"), desc: (who ? fill(t("{name} invited you"), { name: who }) + " · " : "") + t("Make your prediction. Find out which friend was right"),
      image: ogPic(origin, { k: "call", ev: ev, q: cq, n: who, hl: hl }) };
  }
  if (q.get("debate")) return { title: t("Settle it"), desc: t("Everyone ranks it, see who's the odd one out"), image: origin + "/og/settle.jpg" };
  // A fan pack's link (Round 10): "Cricket puzzle", with the pack's first category's picture.
  const PACK = { cricket: ["Cricket", "cricketruns"], football: ["Football", "transfers"], bollywood: ["Bollywood", "indiabox"], kpop: ["K-pop", "kpopviews"] };
  if (PACK[q.get("pack")]) { const [name, cat] = PACK[q.get("pack")]; return { title: fill(t("{game} trivia"), { game: t(name) }), desc: t("Today's puzzle"), image: picFor(origin, new URLSearchParams({ cat: cat }), "classic") }; }
  const s = num(q.get("s"));
  // Round 29 (his D5a: "share picture with score + name"): the sender's first name travels in the link (fn).
  const beatTitle = (n) => (fn ? fill(t("{name} got {n}"), { name: fn, n: n }) + " · " + t("Can you beat it?") : fill(t("Can you beat {n}?"), { n: n }));
  if (q.get("rush") && s !== null) { const cat = q.get("cat") || "all"; return { title: beatTitle(s), desc: w.tag(q.get("cat"), "rush"), image: ogPic(origin, { k: "beat", cat: cat, s: s, m: "rush", n: fn, hl: hl }) }; }
  if (q.get("real") && s !== null) { const cat = q.get("cat") || "all"; return { title: beatTitle(s), desc: w.tag(q.get("cat"), "classic"), image: ogPic(origin, { k: "beat", cat: cat, s: s, of: 10, n: fn, hl: hl }) }; }
  if (q.get("tot") && s !== null) return { title: t("Rush"), desc: w.tag(q.get("cat"), "rush"), image: ogPic(origin, { k: "beat", cat: q.get("cat") || "all", m: "rush", hl: hl }) }; // an old two-card score isn't one to beat in Rush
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
      set("property", "og:title", d.title); set("property", "og:description", d.desc); set("property", "og:image", d.image); set("property", "og:image:alt", d.title); set("property", "og:url", origin + req.url);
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
