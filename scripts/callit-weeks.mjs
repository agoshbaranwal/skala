#!/usr/bin/env node
// Puts the calls written ahead in data/callit/weeks.json on the server (save_event, the dashboard's key): each opens on
// its Monday. Saving again is safe: a call nobody has called yet is replaced, one already called keeps its question,
// options and times (only its translations, source and result day can change).
//   node scripts/callit-weeks.mjs --dry | --live   (--live: the server in .env.local; SKALA_API/SKALA_ANON/SKALA_SECRET elsewhere)
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
// The live server only when asked by name (26 Nov 2026: a helper ran this to read its options and it went to the live
// server; nothing landed, as the live server didn't have save_event yet). Anything unknown prints how to use it.
if (argv.some((a) => !["--dry", "--live"].includes(a)) || (!argv.includes("--live") && !argv.includes("--dry") && !process.env.SKALA_API)) {
  console.log("node scripts/callit-weeks.mjs --dry     check the calls, send nothing\nnode scripts/callit-weeks.mjs --live    save them on the live server");
  process.exit(argv.length ? 2 : 0);
}
const DRY = argv.includes("--dry");
const LANGS = ["de", "es", "fr", "it", "nl", "pt", "ru", "tr", "ja", "ko", "zh", "id"];
const e = {};
const f = join(REPO, ".env.local");
if (existsSync(f)) for (const l of readFileSync(f, "utf8").split("\n")) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) e[m[1]] = m[2].trim().replace(/^"|"$/g, ""); }
const api = process.env.SKALA_API || e.TRIVIW_LIVE_SUPABASE_URL, anon = process.env.SKALA_ANON || e.TRIVIW_LIVE_SUPABASE_ANON_KEY, secret = process.env.SKALA_SECRET || e.TRIVIW_COUNTS_KEY;
if (!api || !anon || !secret) { console.error("The server's address or the dashboard key is missing (.env.local)"); process.exit(2); }

const { calls } = JSON.parse(readFileSync(join(REPO, "data", "callit", "weeks.json"), "utf8"));
let bad = 0;
for (const c of calls) {
  const miss = LANGS.filter((l) => !(c.qx && c.qx[l]));
  if (miss.length) { console.error(`${c.code}: no translation for ${miss.join(", ")}`); bad++; }
  if (c.q.length > 80 || /\.$/.test(c.q)) { console.error(`${c.code}: the question is too long or ends with a full stop`); bad++; }
}
if (bad) process.exit(1);
for (const c of calls) {
  const ev = { code: c.code, q: c.q, qx: c.qx, items: c.items, topic: c.topic, closes: c.closes, opens: c.opens, region: c.region || null, source: c.source, resultOn: c.resultOn };
  if (DRY) { console.log(`would save ${c.code}: ${c.q}`); continue; }
  const r = await fetch(api.replace(/\/+$/, "") + "/rest/v1/rpc/save_event", { method: "POST", headers: { apikey: anon, Authorization: "Bearer " + anon, "Content-Type": "application/json", "User-Agent": "skala-callit-weeks" }, body: JSON.stringify({ secret, ev }) });
  console.log(`${c.code}: ${r.ok ? "saved, opens " + c.opens.slice(0, 10) : "refused (" + r.status + ")"}`);
  if (!r.ok) bad++;
}
process.exit(bad ? 1 : 0);
