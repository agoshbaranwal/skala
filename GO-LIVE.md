# Going online

Triviw goes online only on his word (his rule, 8 Nov 2026). **His word came on 9 Nov 2026:** "Don't stop
until each and everything above is done, tested, pushed and made live." Everything is on free plans.

**State on 9 Nov 2026 (round 4, checked on the live site):** the game is live at **https://triviw.vercel.app**
(Vercel project `triviw` on his account), from the private repo **agoshbaranwal/triviw** (branch `main`). It runs
**without the database**: everything that works on one device works (the daily, Classic, Rush and Higher, World Tour, the streak with its
fire, challenges by link, Know me by link, Settle it on one phone by passing it round), installs as an app and opens offline. Shared
links go through `/go` (`api/preview.js`), so a preview says "Can you beat 7?". `/fire.html` plays every fire animation (not linked from the
game, not indexed).

What needs the database waits for one sign-in by him (step 1): Settle it sent to a group, signing in to keep
progress on every device, the web's evening reminder, and the anonymous counts. When it is on, Settle it's "Send to the group" and the
sign-in card appear by themselves (after a redeploy with the two values set, step 4). Inside the iPhone app the reminder is local and needs
no database.

To put a change live: commit, push `main`, then from the main folder `npx vercel@latest deploy --prod`.

This is the order, and who does each step.

**Round 6 (9 Nov 2026):** the database also carries playing with friends (`supabase/migrations/20261109000000_rooms.sql`). Without it, "With a friend" offers only Pass the phone; with it, the invite link appears by itself. Signing in stays off until he decides: it needs `window.TRIVIW_SIGNIN = true` in the build's `config.js` as well as the steps in section 2.

## 1. The database (Supabase, free plan)

- **Agosh:** sign in once. On the Mac: `npx supabase login` opens the browser; approve it.
- **Claude, after that:** create the project `triviw` (region Mumbai, `ap-south-1`), run
  `supabase/migrations/*.sql`, put a new counts key in `private.settings` (kept in
  `.env.local`, never printed), and set Auth's site address to `https://triviw.vercel.app`
  with that address as the only allowed redirect.
- The free plan pauses a project after a quiet week. `.github/workflows/keep-awake.yml` calls
  `ping` once a day once the repo has the two secrets below.

## 2. Signing in

- **Google:** a sign-in client in Google Cloud (free). Its redirect address is
  `https://<project>.supabase.co/auth/v1/callback`. Agosh clicks through Google's consent
  screen setup once (it asks for an app name, Triviw, and his email as the contact); the client
  ID and secret go into Supabase's Google provider.
- **Email links:** Supabase's own email sends only a handful an hour, so a real sender is
  needed. Without a domain of his own the free choice is his Gmail through an app password
  (about 500 emails a day, sent from his address). With a domain, a sender like Resend (free:
  3,000 a month) sends from an address on it. Until one is set, Google sign-in still works.
  **His pick (8 Nov 2026): his Gmail with an app password.** He turns on 2-step verification and makes
  one app password; it goes into Supabase's SMTP settings (smtp.gmail.com, port 465), typed by him,
  never by Claude and never printed.

## 3. The code (GitHub, private)

- **Done 9 Nov 2026:** the private repo `agoshbaranwal/triviw` holds `main`. Still to add once the database
  exists (step 1), for the keep-awake job: repo secrets `TRIVIW_SUPABASE_URL`, `TRIVIW_SUPABASE_ANON_KEY`
  (the public key; safe in a page).

## 4. The site (Vercel, free plan)

- **Done 9 Nov 2026:** project `triviw` created and deployed at `triviw.vercel.app` (Vercel was already
  signed in as agoshbaranwal); live checks passed (above).
- **Still to do once the database exists (Claude):** set the same two values as environment variables (the
  build writes them into `config.js`), redeploy, then check: Settle it between two phones, sign-in both
  ways, the counts page answers with the key.
- `vercel.json` serves only `site/`: the scripts, tests and notes stay private.

## 5. After it's online (done 9 Nov 2026)

- Done, his pick of 8 Nov: `lab/` moved to the Mac's Trash (it was never in git; it can be put back from
  there until the Trash is emptied); the `exp/` pages, their Results counter, their server
  (`tools/lab-server.py`) and test removed (in git's history, last in commit c51a60b); their local logs
  moved to the Trash as `triviw-exp-logs-2026-11-09`.
- The counts page: `https://triviw.vercel.app/counts.html#key=<the counts key>`.
