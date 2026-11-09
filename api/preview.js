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
// The same previews in the language the link was shared from; the picture carries no words then.
function describeIn(L, q, origin) {
  const image = origin + "/og/neutral.jpg", n = (q.get("n") || "").trim().slice(0, 20), t = L.ui, s = num(q.get("s"));
  const place = (cat) => (cat === "all" ? t["World Tour"] : L.decks[cat] || "");
  if (q.get("room")) { const m = { rush: t.Rush, tot: t.Higher }[q.get("m")] || t.Classic; return { title: n ? fill(t["{name} invited you to play"], { name: n }) : "Triviw", desc: [place(q.get("cat")), m, t["Same tiles for everyone"]].filter(Boolean).join(" · "), image }; }
  if (q.get("p") === "today") return { title: t["Today's trivia"], desc: t["Eight tiles today, can you get them all?"], image };
  if (q.get("c")) {
    try {
      const [score, , stops] = JSON.parse(Buffer.from(q.get("c").replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
      if (Number.isInteger(score)) return { title: fill(t["Can you beat {n}?"], { n: score }), desc: [stops.length > 1 ? t["World Tour"] : L.decks[stops[0][0]], t["The same tiles"]].filter(Boolean).join(" · "), image };
    } catch (e) { /* the plain preview */ }
  }
  if (q.get("k")) return { title: n ? fill(t["How well do you know {name}?"], { name: n }) : t["Know me"], desc: t["See if friends can guess your favourites"], image };
  if (q.get("debate")) return { title: t["Settle it"], desc: t["Everyone ranks it, see who's the odd one out"], image };
  if (q.get("rush") && s !== null) return { title: fill(t["Can you beat {n}?"], { n: s }), desc: t.Rush + " · " + t["The same tiles"], image };
  if (q.get("tot") && s !== null) return { title: fill(t["Can you beat {n}?"], { n: s }), desc: t.Higher + " · " + t["The same tiles"], image };
  return null;
}

function describe(q, origin) {
  if (WORDS[q.get("hl")]) return describeIn(WORDS[q.get("hl")], q, origin);
  const pic = (f) => origin + "/og/" + f;
  const beat = (n) => pic(n > 0 ? "beat-" + Math.min(n, 30) + ".jpg" : "today.jpg");
  if (q.get("room")) {
    const n = (q.get("n") || "").trim().slice(0, 20), cat = q.get("cat"), mode = { rush: "Rush", tot: "Higher" }[q.get("m")] || "Classic";
    const where = cat === "all" ? (mode === "Classic" ? "World Tour" : "Mix") : NAMES[cat] || "";
    return { title: n ? n + " invited you to play" : "Play with me on Triviw", desc: (where ? where + " in " + mode + ". " : "") + "Same tiles for everyone.", image: pic("room.jpg") };
  }
  if (q.get("p") === "today") return { title: "Today's Triviw", desc: "Eight things to put in order, the same for everyone", image: pic("today.jpg") };
  if (q.get("c")) {
    try {
      const [score, , stops] = JSON.parse(Buffer.from(q.get("c").replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
      const where = stops.length > 1 ? "the World Tour" : NAMES[stops[0][0]] || "Triviw";
      if (Number.isInteger(score)) return { title: "Can you beat " + score + "?", desc: "A friend got " + score + " right on " + where + ". Same tiles for you.", image: beat(score) };
    } catch (e) { /* an old or broken link: the plain preview */ }
  }
  if (q.get("k")) {
    const n = (q.get("n") || "").trim().slice(0, 20);
    return { title: n ? "How well do you know " + n + "?" : "How well do you know me?", desc: "Put these in the order " + (n || "I") + " would. Then see your score.", image: pic("knowme.jpg") };
  }
  if (q.get("debate")) return { title: "Settle it: help the group decide", desc: "Everyone ranks the same list. See the group's order and the odd one out.", image: pic("settle.jpg") };
  const s = num(q.get("s"));
  if (q.get("rush") && s !== null) return { title: "Can you beat " + s + " in 60 seconds?", desc: "A friend placed " + s + " right in a Triviw Rush. Same tiles for you.", image: beat(s) };
  if (q.get("tot") && s !== null) return { title: "Can you beat " + s + " in a row?", desc: "A friend got " + s + " in a row in Triviw's Higher. Same pairs for you.", image: beat(s) };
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
