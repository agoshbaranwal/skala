// The link preview: a shared link names what it's sharing, and never breaks the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const handler = require("../api/preview.js");

const PAGE = '<!doctype html><html><head><title>Triviw</title><meta property="og:title" content="x"><meta property="og:description" content="x"><meta property="og:image" content="x"><meta property="og:url" content="x"><meta name="twitter:title" content="x"><meta name="twitter:description" content="x"><meta name="twitter:image" content="x"></head><body></body></html>';
async function hit(path, ok = true) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { if (!ok) throw new Error("down"); return { ok, text: async () => PAGE }; };
  const out = { headers: {}, code: 0, body: "" };
  const res = { setHeader: (k, v) => { out.headers[k] = v; }, status(c) { out.code = c; return this; }, send(b) { out.body = b; }, end() {} };
  await handler({ url: path, headers: { host: "triviw.vercel.app" } }, res);
  globalThis.fetch = realFetch;
  return out;
}
const code = (a) => Buffer.from(JSON.stringify(a)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

test("a challenge link says the score and the category", async () => {
  const r = await hit("/go?c=" + code([7, "normal", [["height", 60, "1.2.3"]]]));
  assert.equal(r.code, 200);
  assert.match(r.body, /<title>Can you beat 7\?<\/title>/);
  assert.match(r.body, /og:description" content="A friend got 7 right on Height\. Same tiles for you\."/);
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/og\/beat-7\.jpg"/);
  assert.match(r.body, /<base href="\/">/);
});
test("an invite to play together names who sent it and what it is", async () => {
  const r = await hit("/go?room=abc234&m=rush&cat=height&n=Asha");
  assert.match(r.body, /<title>Asha invited you to play<\/title>/);
  assert.match(r.body, /og:description" content="Height in Rush\. Same tiles for everyone\."/);
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/og\/room\.jpg"/);
  assert.match((await hit("/go?room=abc234&m=classic&cat=all")).body, /World Tour in Classic/);
});
test("a link shared from another language speaks that language, with a picture that has no words", async () => {
  const W = require("../api/i18n.json"), de = W.de;
  if (!de) return; // before the languages are built
  const r = await hit("/go?room=abc234&m=classic&cat=height&n=Asha&hl=de");
  assert.ok(r.body.includes(de.ui["{name} invited you to play"].replace("{name}", "Asha").replace(/&/g, "&amp;")), "title");
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/og\/neutral\.jpg"/);
  assert.match((await hit("/go?room=abc234&m=classic&cat=height&n=Asha&hl=xx")).body, /Asha invited you to play/);
});
test("today's link, Know me with a name, Settle it, Rush and Higher", async () => {
  assert.match((await hit("/go?p=today")).body, /Today's Triviw/);
  assert.match((await hit("/go?k=foods&o=01234&n=Asha")).body, /How well do you know Asha\?/);
  assert.match((await hit("/go?debate=abc")).body, /Settle it/);
  assert.match((await hit("/go?rush=123&s=31")).body, /beat 30|beat-30|Can you beat 31 in 60 seconds/);
  assert.match((await hit("/go?tot=123&s=4")).body, /Can you beat 4 in a row\?/);
});
test("a name in a link can't inject anything", async () => {
  const r = await hit("/go?k=foods&o=01234&n=" + encodeURIComponent('"><script>x</script>'));
  assert.ok(!r.body.includes("<script>x"), "escaped");
});
test("a dollar sign in a name stays a dollar sign", async () => {
  const r = await hit("/go?k=foods&o=01234&n=" + encodeURIComponent("A$'B"));
  assert.match(r.body, /How well do you know A\$&#39;B\?|How well do you know A\$'B\?/);
});
test("an unknown or broken link still opens the game, and a failure sends the player to the game", async () => {
  const a = await hit("/go?c=notreal");
  assert.equal(a.code, 200);
  assert.match(a.body, /<title>Triviw<\/title>/);
  const b = await hit("/go?p=today", false);
  assert.equal(b.code, 302);
  assert.equal(b.headers.Location, "/?p=today");
});
