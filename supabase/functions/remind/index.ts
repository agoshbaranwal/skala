// The evening reminder's hourly job (his pick, 8 Nov 2026). Called once an hour (see
// supabase/schedule.sql). Finds devices where it's their reminder hour and they haven't
// played today, sends each an empty push, and forgets devices that unsubscribed.
// Secrets: REMIND_SECRET, VAPID_PUBLIC, VAPID_PRIVATE_JWK (set at go-live, never in git).
import { vapidAuth, sendEmpty } from "./push.js";

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get("REMIND_SECRET") || "";
  if (!secret || req.headers.get("x-remind-secret") !== secret) return new Response("no", { status: 403 });
  const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_ANON_KEY")!;
  const rpc = (fn: string, body: unknown) => fetch(url + "/rest/v1/rpc/" + fn, {
    method: "POST", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const due = await (await rpc("due_reminders", { secret })).json();
  const pub = Deno.env.get("VAPID_PUBLIC")!, priv = JSON.parse(Deno.env.get("VAPID_PRIVATE_JWK")!);
  let sent = 0, gone = 0;
  for (const d of Array.isArray(due) ? due : []) {
    try {
      const r = await sendEmpty(d.endpoint, await vapidAuth(d.endpoint, "https://playskala.vercel.app", pub, priv));
      if (r.status === 404 || r.status === 410) { await rpc("gone_reminder", { secret, dev: d.dev }); gone++; }
      else if (r.ok) sent++;
    } catch (_) { /* one bad address doesn't stop the rest */ }
  }
  return Response.json({ due: Array.isArray(due) ? due.length : 0, sent, gone });
});
