#!/usr/bin/env node
// Call it's helper (Round 24, 25 Nov 2026; his pick: "A helper does it all"). Runs once a day on Agosh's Mac (launchd,
// scripts/callit-helper-install.mjs), does its work and exits: nothing stays running.
//   1. Results: every event whose calls have closed and whose result day has come is looked up by Claude (headless, web
//      search and web pages only, no browser, no MCP servers). It is entered only when the named source and one more
//      agree on a final figure; a cancelled event is called off (nobody scores); anything unclear is flagged for the
//      dashboard ("Needs you") and tried again the next day.
//   2. Calls: the next two weeks each get 3 calls (his pick: 3 a week), written by Claude in English with the other 12
//      languages, the translations read again by a second pass, checked here, then saved (they open on their Monday).
//   3. A line for the dashboard: when it ran and what it did.
// Usage: node scripts/callit-helper.mjs [--dry] [--results-only] [--calls-only]
// Env: the live server from .env.local (TRIVIW_LIVE_SUPABASE_URL, TRIVIW_LIVE_SUPABASE_ANON_KEY, TRIVIW_COUNTS_KEY);
// SKALA_API / SKALA_ANON / SKALA_SECRET point it elsewhere (the tests' stand-in); SKALA_FAKE_CLAUDE=<file> answers
// every Claude call from a script instead (tests). The dashboard key is never printed.
import { readFileSync, appendFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
// Anything it doesn't know (--help included) prints how to use it and touches nothing.
if ([...args].some((a) => !["--dry", "--results-only", "--calls-only"].includes(a))) {
  console.log("node scripts/callit-helper.mjs [--dry] [--results-only] [--calls-only]   (no options: the daily run on the live server)");
  process.exit(2);
}
const DRY = args.has("--dry");
const LOG = join(homedir(), "Library", "Logs", "skala-callit-helper.log");
const LANGS = ["de", "es", "fr", "it", "nl", "pt", "ru", "tr", "ja", "ko", "zh", "id"];
const TOPICS = ["films", "football", "cricket", "tennis", "tech", "awards", "music", "games", "sport"];
const SUBAGENT_RULE = "Do NOT use claude-in-chrome or computer-use. WebFetch/WebSearch only.";

function log(line) {
  const t = new Date().toISOString().slice(0, 19).replace("T", " ");
  try { mkdirSync(dirname(LOG), { recursive: true }); appendFileSync(LOG, `${t} ${line}\n`); } catch { /* the log is a convenience */ }
  console.log(line);
}

function env() {
  const e = {};
  const f = join(REPO, ".env.local");
  if (existsSync(f)) for (const l of readFileSync(f, "utf8").split("\n")) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) e[m[1]] = m[2].trim().replace(/^"|"$/g, ""); }
  return {
    api: process.env.SKALA_API || e.TRIVIW_LIVE_SUPABASE_URL,
    anon: process.env.SKALA_ANON || e.TRIVIW_LIVE_SUPABASE_ANON_KEY,
    secret: process.env.SKALA_SECRET || e.TRIVIW_COUNTS_KEY,
  };
}
const E = env();
if (!E.api || !E.anon || !E.secret) { log("callit-helper: the server's address or the dashboard key is missing (.env.local)"); process.exit(2); }

async function rpc(fn, body) {
  const r = await fetch(E.api.replace(/\/+$/, "") + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: E.anon, Authorization: "Bearer " + E.anon, "Content-Type": "application/json", "User-Agent": "skala-callit-helper" }, body: JSON.stringify(body) });
  const t = await r.text();
  let d = null; try { d = t ? JSON.parse(t) : null; } catch { d = t; }
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${(d && d.message) || String(t).slice(0, 120)}`);
  return d;
}

// ---- Claude, headless: web search and web pages only ----------------------------------------------------------------
function run(cmd, argv, timeoutMs) {
  return new Promise((resolve) => {
    const child = spawn(cmd, argv, { cwd: REPO, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    const t = setTimeout(() => { child.kill("SIGTERM"); }, timeoutMs);
    child.stdout.on("data", (b) => { out += b; });
    child.stderr.on("data", (b) => { err += b; });
    child.on("error", (e) => { clearTimeout(t); resolve({ code: -1, out, err: err + e.message }); });
    child.on("close", (code) => { clearTimeout(t); resolve({ code, out, err }); });
  });
}
let fakeN = 0;
async function claude(prompt) {
  if (process.env.SKALA_FAKE_CLAUDE) {
    const answers = JSON.parse(readFileSync(process.env.SKALA_FAKE_CLAUDE, "utf8"));
    const a = answers.find((x) => prompt.includes(x.when)) || answers[fakeN % answers.length];
    fakeN++;
    return typeof a.say === "string" ? a.say : JSON.stringify(a.say);
  }
  const bin = process.env.SKALA_CLAUDE_BIN || "claude";
  const r = await run(bin, ["-p", prompt, "--output-format", "json", "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}',
    "--no-session-persistence", "--allowedTools", "WebSearch", "WebFetch", "--max-turns", "60"], 25 * 60_000);
  const raw = `${r.out}\n${r.err}`;
  if (/OAuth access token has expired|Re-authenticate|not logged in|Please run .*login|Failed to authenticate/i.test(raw)) throw new Error("Claude on the Mac needs a sign-in (claude login)");
  if (r.code === -1) throw new Error("the claude command wasn't found");
  let text = r.out.trim();
  try { const j = JSON.parse(r.out); text = String(j.result ?? text); if (j.is_error) throw new Error(text.slice(0, 200)); } catch (e) { if (e instanceof SyntaxError) { /* plain text */ } else throw e; }
  return text;
}
// The JSON object in an answer (Claude may write a line or two around it): the outermost one, the earliest that parses.
function lastJson(text) {
  const s = String(text);
  for (let i = s.indexOf("{"); i >= 0; i = s.indexOf("{", i + 1)) {
    for (let j = s.lastIndexOf("}"); j > i; j = s.lastIndexOf("}", j - 1)) {
      try { const v = JSON.parse(s.slice(i, j + 1)); if (v && typeof v === "object") return v; } catch { /* keep looking */ }
    }
  }
  return null;
}

// ---- 1. Results ---------------------------------------------------------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
function resultPrompt(e) {
  return `${SUBAGENT_RULE}
You settle a prediction in a game. Players put these options in order for the question, and the real order is now
due. Find it from the web, as of today (${today}).

Question: ${e.q}
Options: ${e.items.map((x) => JSON.stringify(x)).join(", ")}
Named source for the result: ${e.source || "(none named: use the most official source)"}
Calls closed: ${e.closes}; result expected on or after: ${e.resultOn || "(not given)"}

Rules:
- Use the named source, and check the same figures in at least one other independent, reputable source.
- "final" only when the figures are final (not estimates, not provisional, not mid-event), both sources agree on the
  order, and every option has a clear place (no ties). Then give every option, highest/first first.
- "not_final" when the outcome isn't settled yet or only estimates exist.
- "void" only when the event was cancelled or can no longer be decided (say why, with sources).
- "unclear" when sources disagree, an option doesn't fit, or there is a tie.
Answer with one JSON object and nothing after it:
{"status": "final"|"not_final"|"void"|"unclear", "order": [options exactly as written above, first first],
 "figures": ["option: figure", ...], "sources": [{"name": "...", "url": "..."}], "note": "one plain sentence"}`;
}
async function results(events, did) {
  const due = events.filter((e) => !e.result && !e.void && e.closes && Date.parse(e.closes) < Date.now() && (!e.resultOn || e.resultOn <= today));
  for (const e of due) {
    let a;
    try { a = lastJson(await claude(resultPrompt(e))); } catch (err) { log(`result ${e.code}: ${err.message}`); did.errors++; if (/sign-in/.test(err.message)) throw err; continue; }
    if (!a || !a.status) { log(`result ${e.code}: no answer`); await flag(e, "The helper got no clear answer; it tries again tomorrow", did); continue; }
    const two = Array.isArray(a.sources) && a.sources.filter((s) => s && s.url).length >= 2;
    if (a.status === "final" && two && Array.isArray(a.order)) {
      const idx = a.order.map((n) => e.items.findIndex((x) => x.toLowerCase() === String(n).trim().toLowerCase()));
      if (idx.length === e.items.length && idx.every((i) => i >= 0) && new Set(idx).size === idx.length) {
        if (!DRY) await rpc("settle_event", { secret: E.secret, code: e.code, result: idx });
        log(`result ${e.code}: ${a.order.join(" > ")} (${a.sources.map((s) => s.name).join(", ")})${DRY ? " [dry]" : ""}`);
        did.settled++;
        continue;
      }
      await flag(e, "The helper's answer didn't match the options: " + String(a.note || "").slice(0, 160), did);
    } else if (a.status === "void" && two) {
      if (!DRY) await rpc("void_event", { secret: E.secret, code: e.code });
      log(`result ${e.code}: called off: ${a.note}${DRY ? " [dry]" : ""}`); did.voided++;
    } else if (a.status === "not_final" && (!e.resultOn || Date.parse(e.resultOn) > Date.now() - 5 * 864e5)) {
      log(`result ${e.code}: not final yet, tomorrow again (${a.note || ""})`); did.waiting++;
    } else {
      await flag(e, (a.status === "not_final" ? "Still not final 5 days after its result day: " : "Sources don't agree or it's unclear: ") + String(a.note || "").slice(0, 200), did);
    }
  }
}
async function flag(e, why, did) {
  if (!DRY && e.needs !== why) await rpc("flag_event", { secret: E.secret, code: e.code, why });
  log(`result ${e.code}: needs Agosh: ${why}`); did.flagged++;
}

// ---- 2. The coming weeks' calls -------------------------------------------------------------------------------------
const mondayOf = (t) => { const d = new Date(t); const day = (d.getUTCDay() + 6) % 7; return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day); };
function callsPrompt(monday, n, events) {
  const wk = new Date(monday).toISOString().slice(0, 10);
  const known = events.map((e) => `- ${e.code}: ${e.q} [${e.items.join(", ")}] closes ${String(e.closes).slice(0, 10)}`).join("\n");
  return `${SUBAGENT_RULE}
You write "Call it" predictions for a casual puzzle game played worldwide (many players in India, also the UK, Europe and
the US). Players put 3 to 5 options in order before calls close; later the real order is entered. Today is ${today}.
Write ${n} new call(s) that open on Monday ${wk} 00:00 UTC (their week).

What makes a good call (research the real calendar first; verify every fact on reputable sources):
- One of the biggest things people around the world will talk about that week or soon after: films and box office,
  football, cricket, tennis, F1 and other sport, music charts, tech companies, games, awards nights (only when a strict
  number decides the order). Mix topics; at most one India-only call (rupee or Bollywood box office: "region": "IN").
- Never politics, elections, wars, crime, religion or scandal. A big story can only appear as a neutral number (e.g.
  company value on a date).
- The result must be a STRICT order from one named, public source (league table position, box-office gross, market
  value on a date, chart position, points total). No knockouts ("who goes furthest") or award counts: ties.
- Calls close before the outcome starts to be known (before the first market opens, the auction starts, the first
  match); close between 3 and 45 days after the Monday. The result day is when the source publishes the final figure.
- Not a repeat of these existing calls:
${known || "- (none)"}
- The question in plain English, at most 70 characters, no full stop; options at most 30 characters each, exactly as
  the source writes them.
- The question also in these languages, natural and short as a news or sports app would write it: ${LANGS.join(", ")}.

Answer with one JSON object and nothing after it:
{"calls": [{"code": "6-10 lowercase letters/digits", "topic": one of ${JSON.stringify(TOPICS)}, "q": "...", "qx": {${LANGS.map((l) => `"${l}": "..."`).join(", ")}},
 "items": ["..."], "closes": "YYYY-MM-DDTHH:MM:SSZ", "resultOn": "YYYY-MM-DD", "source": "domain.com", "region": null or "IN",
 "why": "one line: why it's big and how it's decided"}]}`;
}
function reviewPrompt(calls) {
  return `${SUBAGENT_RULE}
You are the second reader of translations for a casual game's prediction questions. For each question, read the English
and the 12 translations (${LANGS.join(", ")}) as a native speaker of each language would: fix any line that reads
unnaturally, is too long for a phone (keep them short), changes the meaning, or misspells a name. Keep names of films,
teams, companies and people as the language usually writes them. Answer with one JSON object and nothing after it:
{"qx": {"<code>": {"de": "...", ...}}, "changed": ["<code>/<lang>: why", ...]}

${JSON.stringify(calls.map((c) => ({ code: c.code, q: c.q, qx: c.qx })), null, 1)}`;
}
function checkCall(c, monday, codes) {
  const bad = [];
  if (!/^[a-z0-9]{3,12}$/.test(c.code || "") || codes.has(c.code)) bad.push("code");
  if (!TOPICS.includes(c.topic)) bad.push("topic");
  if (!c.q || c.q.length > 80 || /\.$/.test(c.q)) bad.push("q");
  if (!Array.isArray(c.items) || c.items.length < 3 || c.items.length > 5 || new Set(c.items.map((x) => String(x).toLowerCase())).size !== c.items.length || c.items.some((x) => !x || String(x).length > 48)) bad.push("items");
  const closes = Date.parse(c.closes);
  if (!(closes > monday + 3 * 864e5 && closes < monday + 46 * 864e5)) bad.push("closes");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.resultOn || "") || c.resultOn < String(c.closes).slice(0, 10)) bad.push("resultOn");
  if (!c.source) bad.push("source");
  if (c.region != null && c.region !== "IN") bad.push("region");
  if (!c.qx || LANGS.some((l) => !c.qx[l] || String(c.qx[l]).length > 120)) bad.push("qx");
  return bad;
}
async function calls(events, did) {
  const codes = new Set(events.map((e) => e.code));
  const next = mondayOf(Date.now()) + 7 * 864e5;
  for (const monday of [next, next + 7 * 864e5]) {
    const have = events.filter((e) => e.opens && mondayOf(Date.parse(e.opens)) === monday).length;
    const n = 3 - have;
    if (n <= 0) continue;
    let made;
    try { made = lastJson(await claude(callsPrompt(monday, n, events))); } catch (err) { log(`calls: ${err.message}`); did.errors++; if (/sign-in/.test(err.message)) throw err; continue; }
    const list = (made && Array.isArray(made.calls) ? made.calls : []).slice(0, n);
    const good = list.filter((c) => { const bad = checkCall(c, monday, codes); if (bad.length) log(`calls: left out ${c && c.code} (${bad.join(", ")})`); return !bad.length; });
    if (!good.length) continue;
    try {
      const r = lastJson(await claude(reviewPrompt(good)));
      for (const c of good) for (const l of LANGS) { const v = r && r.qx && r.qx[c.code] && r.qx[c.code][l]; if (v && String(v).length <= 120) c.qx[l] = String(v); }
      if (r && Array.isArray(r.changed) && r.changed.length) log(`calls: second reader changed ${r.changed.length}: ${r.changed.slice(0, 6).join("; ")}`);
    } catch (err) { log(`calls: second reader failed (${err.message}); saved as written`); }
    for (const c of good) {
      const ev = { code: c.code, q: c.q, qx: c.qx, items: c.items, topic: c.topic, closes: c.closes, opens: new Date(monday).toISOString(), region: c.region || null, source: c.source, resultOn: c.resultOn };
      if (!DRY) await rpc("save_event", { secret: E.secret, ev });
      codes.add(c.code); events.push({ ...ev });
      log(`calls: ${c.code} for the week of ${new Date(monday).toISOString().slice(0, 10)}: ${c.q} [${c.items.join(", ")}] (${c.why || ""})${DRY ? " [dry]" : ""}`);
      did.written++;
    }
  }
}

// ---- the run ----------------------------------------------------------------------------------------------------------
const did = { settled: 0, voided: 0, flagged: 0, waiting: 0, written: 0, errors: 0 };
let stop = null;
try {
  const events = await rpc("events_admin", { secret: E.secret });
  if (!args.has("--calls-only")) await results(events, did);
  if (!args.has("--results-only")) await calls(events, did);
} catch (err) { stop = err.message; log("callit-helper stopped: " + err.message); }
const note = stop ? "Stopped: " + stop
  : [did.settled ? `${did.settled} result${did.settled > 1 ? "s" : ""} entered` : null, did.voided ? `${did.voided} called off` : null,
    did.flagged ? `${did.flagged} need you` : null, did.waiting ? `${did.waiting} not final yet` : null,
    did.written ? `${did.written} new call${did.written > 1 ? "s" : ""} written` : null, did.errors ? `${did.errors} errors (see the log)` : null].filter(Boolean).join(", ") || "Nothing due";
if (!DRY) { try { await rpc("helper_ping", { secret: E.secret, note }); } catch (err) { log("ping failed: " + err.message); } }
log("callit-helper: " + note);
process.exit(stop ? 1 : 0);
