// The link preview: a shared link names what it's sharing, and never breaks the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const handler = require("../api/preview.js");

const PAGE = '<!doctype html><html><head><title>Skala</title><meta property="og:title" content="x"><meta property="og:description" content="x"><meta property="og:image" content="x"><meta property="og:url" content="x"><meta name="twitter:title" content="x"><meta name="twitter:description" content="x"><meta name="twitter:image" content="x"></head><body></body></html>';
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
  assert.match(r.body, /og:description" content="Height puzzle"/);
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/og\/beat-7\.jpg"/);
  assert.match(r.body, /<base href="\/">/);
});
// His words, 11 Nov 2026: "this game isn't a trivia ... Just write Box office puzzle or something similar".
test("an invite to play together says what you'd play, who sent it and the mode, with a picture of the two of you", async () => {
  const r = await hit("/go?room=abc234&m=rush&cat=height&n=Asha");
  assert.match(r.body, /<title>Height puzzle: who gets more right\?<\/title>/);
  assert.match(r.body, /og:description" content="Asha invited you · Rush"/);
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?m=rush&amp;cat=height&amp;n=Asha&amp;v=1"/);
  assert.match((await hit("/go?room=abc234&m=classic&cat=all")).body, /<title>World Tour puzzle: who gets more right\?<\/title>[\s\S]*og:description" content="Classic"/);
  assert.match((await hit("/go?room=abc234&m=tot&cat=all&n=Asha")).body, /<title>Mixed puzzle: who gets more right\?<\/title>[\s\S]*Asha invited you · Rush/);
});
test("a link shared from another language speaks that language, with a picture that has no words", async () => {
  const W = require("../api/i18n.json"), de = W.de;
  if (!de) return; // before the languages are built
  const r = await hit("/go?room=abc234&m=classic&cat=height&n=Asha&hl=de");
  const esc = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  assert.ok(r.body.includes(esc(de.ui["{game} puzzle: who gets more right?"].replace("{game}", de.decks.height))), "title");
  assert.ok(r.body.includes(esc(de.ui["{name} invited you"].replace("{name}", "Asha"))), "who");
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?[^"]*hl=de/);
  assert.match((await hit("/go?room=abc234&m=classic&cat=height&n=Asha&hl=xx")).body, /Asha invited you · Classic/);
});
test("today's link, Know me with a name, Settle it, Rush, and an old two-card link", async () => {
  assert.match((await hit("/go?p=today")).body, /Today's puzzle/);
  assert.match((await hit("/go?k=foods&o=01234&n=Asha")).body, /How well do you know Asha\?/);
  assert.match((await hit("/go?debate=abc")).body, /Settle it/);
  assert.match((await hit("/go?rush=123&s=31&cat=boxoffice")).body, /Can you beat 31\?[\s\S]*Worldwide box office puzzle · Rush/);
  // Before 11 Nov 2026 the two cards had no clock: that score isn't one to beat in Rush.
  assert.match((await hit("/go?tot=123&s=4&cat=all")).body, /<title>Rush<\/title>[\s\S]*Mixed puzzle · Rush/);
});
// Round 18: the friend games' links named nothing in a chat (Blind rank, its opinions half, a quiz, a call).
test("Blind rank, its opinions, a quiz and a call each say what they are, with who sent it", async () => {
  const b = (await hit("/go?blind=123&cat=height&lvl=normal&s=3&n=Asha")).body;
  assert.match(b, /<title>Blind rank: can you beat 3 of 5\?<\/title>/);
  assert.match(b, /og:description" content="Asha invited you · Height puzzle"/);
  assert.match(b, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?m=classic&amp;cat=height&amp;n=Asha/);
  assert.match((await hit("/go?blind=123&cat=height&s=99")).body, /<title>Blind rank<\/title>/);
  assert.match((await hit("/go?taste=food&d=77&o=01234&n=Asha")).body, /<title>Do you agree with Asha\?<\/title>[\s\S]*og:description" content="Blind rank"/);
  assert.match((await hit("/go?quiz=abcd23&n=Asha")).body, /<title>How well do you know Asha\?<\/title>/);
  assert.match((await hit("/go?quiz=abcd23")).body, /<title>How well do you know me\?<\/title>/);
  const c = (await hit("/go?call=abcd23&q=" + encodeURIComponent("Who tops the league?") + "&n=Asha")).body;
  assert.match(c, /<title>Call it: Who tops the league\?<\/title>[\s\S]*og:description" content="Asha invited you · Lock your order before it&#39;s decided"|<title>Call it: Who tops the league\?<\/title>[\s\S]*Asha invited you · Lock your order before it's decided/);
  assert.match((await hit("/go?call=abcd23&q=" + encodeURIComponent('"><script>x</script>'))).body, /Call it: &quot;&gt;&lt;script&gt;/);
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
  assert.match(a.body, /<title>Skala<\/title>/);
  const b = await hit("/go?p=today", false);
  assert.equal(b.code, 302);
  assert.equal(b.headers.Location, "/?p=today");
});

// His note, 10 Nov 2026: "Same tiles for everyone is a completely unnecessary thing to say ... Remove it from everywhere."
test("no preview explains how the game works", async () => {
  const links = ["/go?room=a&m=rush&cat=height&n=Asha", "/go?p=today", "/go?c=" + code([7, "normal", [["height", 60, "1.2.3"]]]), "/go?k=foods&o=0&n=Asha", "/go?debate=a", "/go?rush=1&s=3&cat=height", "/go?tot=1&s=3&cat=all", "/go?blind=1&cat=height&s=2&n=Asha", "/go?taste=food&d=1&o=01234&n=Asha", "/go?quiz=abcd&n=Asha", "/go?call=abcd&q=Who&n=Asha"];
  for (const l of links) for (const hl of ["", "&hl=de", "&hl=hi"]) assert.doesNotMatch((await hit(l + hl)).body, /same tiles|same pairs|same for everyone|same list|come and play/i, l + hl);
});
test("the picture on an invite is drawn: a 1200 by 630 PNG, with a name in any script", async () => {
  const { render } = await import("../api/og.mjs");
  for (const q of ["m=rush&cat=boxoffice&n=Asha", "m=classic&cat=all&n=%E0%A4%85%E0%A4%A8%E0%A4%BF%E0%A4%B2", "m=tot&cat=nothing"]) {
    const b = await render(new URLSearchParams(q));
    assert.equal(b.subarray(1, 4).toString(), "PNG", q);
    assert.equal(b.readUInt32BE(16), 1200, q); assert.equal(b.readUInt32BE(20), 630, q);
    assert.ok(b.length > 15000, q + " has something in it (" + b.length + " bytes)");
  }
});
