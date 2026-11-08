# Going online

Triviw goes online only on his word (his rule, 8 Nov 2026). **His word came on 9 Nov 2026:** "Don't stop
until each and everything above is done, tested, pushed and made live." Everything is on free plans.

**State on 9 Nov 2026:** the code is pushed (private repo `agoshbaranwal/triviw`) and the site is live on
Vercel **without the database**: everything that works on one device works (the daily, all three ways to
play, World Tour, challenges by link, the streak, the notebook, Know me by link, Settle it on one phone by
passing it round). What needs the database waits for one sign-in by him (step 1): Settle it sent to a group,
signing in to keep progress on every device, the evening reminder, and the anonymous counts. When it is on,
Settle it's "Send to the group" and the sign-in card appear by themselves.

This is the order, and who does each step.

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

- Already signed in on the Mac as agoshbaranwal. **Claude:** create the private repo
  `agoshbaranwal/triviw` and push the main branch. Repo secrets for the keep-awake job:
  `TRIVIW_SUPABASE_URL`, `TRIVIW_SUPABASE_ANON_KEY` (the public key; safe in a page).

## 4. The site (Vercel, free plan)

- **Agosh:** sign in once: `npx vercel login`.
- **Claude:** create the project `triviw` (address `triviw.vercel.app`), set the same two
  values as environment variables (the build writes them into `config.js`), deploy, then check
  the live site: fonts load, no console errors, a shared link opens on its game, Settle it works
  between two phones, sign-in works both ways, the counts page answers with the key.
- `vercel.json` serves only `site/`: the scripts, tests and notes stay private.

## 5. After it's online

- Delete `lab/` in the main folder (not in git, so it can't be brought back), the `exp/` pages
  and the Results counter (they stay in git's history): his pick, 8 Nov 2026.
- The counts page: `https://triviw.vercel.app/counts.html#key=<the counts key>`.
