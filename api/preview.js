// A shared link that names what it's sharing: WhatsApp, iMessage, X and the rest read the page
// before anyone taps it, so the page they read says "Can you beat 7?" with a picture to match.
// Nothing is stored: everything comes from the link itself. Plain Node, no packages.
const NAMES = require("./names.json");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v) => (v !== null && /^\d{1,6}$/.test(v) ? +v : null);

function describe(q, origin) {
  const pic = (f) => origin + "/og/" + f;
  const beat = (n) => pic(n > 0 ? "beat-" + Math.min(n, 30) + ".jpg" : "today.jpg");
  if (q.get("p") === "today") return { title: "Today's Triviw puzzle", desc: "Eight things to put in order, the same for everyone. Can you get them all?", image: pic("today.jpg") };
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
