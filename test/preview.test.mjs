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
  assert.match(r.body, /og:description" content="Height trivia"/);
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?k=beat&amp;cat=height&amp;s=7"/);
  assert.match(r.body, /<base href="\/">/);
});
// His words, 11 Nov 2026: "this game isn't a trivia ... Just write Box office puzzle"; reversed 26 Nov 2026 (his pick "Trivia everywhere").
test("an invite to play together says what you'd play, who sent it and the mode, with a picture of the two of you", async () => {
  const r = await hit("/go?room=abc234&m=rush&cat=height&n=Asha");
  assert.match(r.body, /<title>Height trivia: who gets more right\?<\/title>/);
  assert.match(r.body, /og:description" content="Asha invited you · Rush"/);
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?m=rush&amp;cat=height&amp;n=Asha&amp;v=1"/);
  assert.match((await hit("/go?room=abc234&m=classic&cat=all")).body, /<title>World Tour trivia: who gets more right\?<\/title>[\s\S]*og:description" content="Rank"/);
  assert.match((await hit("/go?room=abc234&m=tot&cat=all&n=Asha")).body, /<title>Mixed trivia: who gets more right\?<\/title>[\s\S]*Asha invited you · Rush/);
});
test("a link shared from another language speaks that language, with a picture that has no words", async () => {
  const W = require("../api/i18n.json"), de = W.de;
  if (!de) return; // before the languages are built
  const r = await hit("/go?room=abc234&m=classic&cat=height&n=Asha&hl=de");
  const esc = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  assert.ok(r.body.includes(esc(de.ui["{game} trivia: who gets more right?"].replace("{game}", de.decks.height))), "title");
  assert.ok(r.body.includes(esc(de.ui["{name} invited you"].replace("{name}", "Asha"))), "who");
  assert.match(r.body, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?[^"]*hl=de/);
  assert.match((await hit("/go?room=abc234&m=classic&cat=height&n=Asha&hl=xx")).body, /Asha invited you · Rank/);
});
// Round 21, his words: "When I share this app on WhatsApp ... the preview is not nice ... make sure that the preview looks
// good, is relevant, and is easily comprehensible": today's link names the category and the sender's score.
test("today's link names the category and the score, with the category's picture", async () => {
  const r = (await hit("/go?p=today&cat=boxoffice&s=7")).body;
  assert.match(r, /<title>Worldwide box office trivia<\/title>/);
  assert.match(r, /og:description" content="Today&#39;s puzzle · 7 of 8 · Can you beat it\?"|og:description" content="Today's puzzle · 7 of 8 · Can you beat it\?"/);
  assert.match(r, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?k=today&amp;cat=boxoffice&amp;s=7"/);
  assert.match((await hit("/go?p=today&cat=height&s=14&m=rush")).body, /<title>Height trivia · Rush<\/title>[\s\S]*14 right · Can you beat it\?/);
  assert.match((await hit("/go?p=today&cat=nothing&s=7")).body, /<title>Today&#39;s puzzle<\/title>|<title>Today's puzzle<\/title>/);
});
test("today's link, Know me with a name, Settle it, Rush, and an old two-card link", async () => {
  assert.match((await hit("/go?p=today")).body, /Today's puzzle/);
  assert.match((await hit("/go?k=foods&o=01234&n=Asha")).body, /How well do you know Asha\?/);
  assert.match((await hit("/go?debate=abc")).body, /Settle it/);
  assert.match((await hit("/go?rush=123&s=31&cat=boxoffice")).body, /Can you beat 31\?[\s\S]*Worldwide box office trivia · Rush/);
  // Before 11 Nov 2026 the two cards had no clock: that score isn't one to beat in Rush.
  assert.match((await hit("/go?tot=123&s=4&cat=all")).body, /<title>Rush<\/title>[\s\S]*Mixed trivia · Rush/);
});
// Round 18: the friend games' links named nothing in a chat (Blind rank, its opinions half, a quiz, a call).
test("a quiz and a call each say what they are, with who sent it; an old Blind rank link gets the plain preview", async () => {
  // Blind rank was removed on 14 Nov 2026 (his word): its old links open the Friends page, so their preview is Skala's own.
  assert.match((await hit("/go?blind=123&cat=height&lvl=normal&s=3&n=Asha")).body, /<title>Skala<\/title>/);
  assert.doesNotMatch((await hit("/go?taste=food&d=77&o=01234&n=Asha")).body, /Blind rank/);
  assert.match((await hit("/go?quiz=abcd23&n=Asha")).body, /<title>How well do you know Asha\?<\/title>/);
  // Round 21: whose favourites, which list, in the words of the one who gets the link.
  const qz = (await hit("/go?quiz=abcd23&n=Asha&w=food")).body;
  assert.match(qz, /og:description" content="Can you guess Asha&#39;s favourite foods\?"|og:description" content="Can you guess Asha's favourite foods\?"/);
  assert.match(qz, /og:image" content="[^"]*\/api\/og\?k=quiz&amp;w=food&amp;n=Asha"/);
  assert.match((await hit("/go?quiz=abcd23")).body, /<title>How well do you know me\?<\/title>/);
  const c = (await hit("/go?call=abcd23&q=" + encodeURIComponent("Who tops the league?") + "&n=Asha")).body;
  // His line for Call it (Round 21), and a picture with the question on it.
  assert.match(c, /<title>Call it: Who tops the league\?<\/title>[\s\S]*og:description" content="Asha invited you · Make your prediction. Find out which friend was right"/);
  assert.match(c, /og:image" content="https:\/\/triviw\.vercel\.app\/api\/og\?k=call&amp;q=Who\+tops\+the\+league%3F&amp;n=Asha"/);
  // A ready-made event: its teams on the picture.
  assert.match((await hit("/go?call=epl2027&q=" + encodeURIComponent("Premier League 2026–27: who finishes highest?") + "&n=Asha")).body, /og:image" content="[^"]*k=call&amp;ev=epl2027&amp;q=Premier/);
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
  for (const q of ["m=rush&cat=boxoffice&n=Asha", "m=classic&cat=all&n=%E0%A4%85%E0%A4%A8%E0%A4%BF%E0%A4%B2", "m=tot&cat=nothing",
    "k=home", "k=today&cat=boxoffice&s=7", "k=today", "k=beat&cat=height&s=3&m=rush", "k=call&q=Who%20wins%3F&n=Asha", "k=call&ev=ipl2027&q=IPL", "k=quiz&w=pet&n=Asha&hl=de", "k=quiz"]) {
    const b = await render(new URLSearchParams(q));
    assert.equal(b.subarray(1, 4).toString(), "PNG", q);
    assert.equal(b.readUInt32BE(16), 1200, q); assert.equal(b.readUInt32BE(20), 630, q);
    assert.ok(b.length > 15000, q + " has something in it (" + b.length + " bytes)");
  }
});
