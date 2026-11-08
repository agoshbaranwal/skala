# The final build (8 Nov 2026)

Agosh's answers to the 12 final decisions, and the work they set. This file is the checklist; tick a box
only when the piece is built AND checked. He said: "Build it all now. Complete everything you can without
my help. For whatever needs my input, only ask for it at the end."

## His answers

1. Home: the NEW home (four big buttons, Categories tab, coloured boards) goes into the final game.
2. New games: ALL FOUR join: This or that, Rush, Know me, Settle it. His note: "Know me and Settle it
   need to be repurposed, have new branding and new positioning and then a few tweaks, but let's keep it
   for now." So they go in as they are; their repurposing is a later round (not now).
3. Placement: A, a FRIENDS TAB. The home stays exactly as approved. Tabs: Play, Categories, Friends,
   Learned, You. Friends holds Settle it and Know me (and your debates). Rush and This or that are a
   choice when starting Quick play or a category: "How to play? Classic / Rush / This or that".
4. A shared link to today's puzzle opens STRAIGHT INTO the puzzle (home one tap away).
5. Settle it online: SUPABASE free plan; debates (and the names typed) DELETED AFTER 30 DAYS.
6a. Accounts: "Just do what is best. I don't care about the setup. I need it to be easy to use and
   functional for the user. I also need it to be free." My call: OPTIONAL sign-in, never a wall.
   Play first; "Save your progress" with Google or an email link, offered once after the first daily and
   always in You; progress follows you across devices; Sign out; Delete my account in Settings.
6b. Counting: ANONYMOUS counts only (games played, links sent, links opened; no names); a private page.
7. NEW NAME: **Triviw** (exact spelling). triviw.vercel.app. Replaces "RankUp" everywhere players see it,
   the private repo name (agoshbaranwal/triviw) and the address. triview.* is someone else's.
7b. NEW LOGO: option **C, a T made of tiles**: a white tile (the bar) over a yellow tile (the stem) on a
   violet (#5A3FE0) rounded square; wordmark = the T in a violet tile, then "riviw".
8. Names kept: World Tour, This or that, Rush, and the tab is "Friends".
9. Card numbers ship as they are; fix what players report.
10. (Not asked, my call given his note on 2) Settle it's 12 ready debates stay as they are until its
    repurposing round.
11. Clean-up AFTER the game is online: delete lab/ (main, gitignored: unrecoverable), exp/ pages, Results. **Done 9 Nov 2026** (lab/ to the Trash; see GO-LIVE.md step 5).
12. Build it all now; he plays it on his phone before anything goes online, on his word. Anything that
    needs him waits for ONE list at the end of the session.

## Small calls (mine, told to him on the review page)

- Fix: at game over on a computer the faded last card stays in "Next tile".
- Version 1.0.0. Past puzzles keep counting from No. 1 on 1 Nov 2026.
- Link preview picture and share link point at https://triviw.vercel.app.
- About and sources says what is counted.
- Folders stay named rankup / rankup-viral on the Mac (launch.json etc.); everything players see says Triviw.
- Saved progress keeps its internal key ("rankup:"), so nobody's progress is lost to the new name; players never see it.

## Work, in order

- [x] W1 Rename to Triviw + logo C (header mark, icons, favicon, og.png, manifest, share text, About,
      storage migration, `Triviw` global with `RankUp` kept as an alias, version 1.0.0)
- [x] W2 How to play sheet: Classic / Rush / This or that from Quick play and every category
- [x] W3 Rush inside the game (60 s, wrong -3 s, best per category, send to a friend)
- [x] W4 This or that inside the game (two tiles, tap the higher, one wrong ends, best, send)
- [x] W5 Friends tab (5 tabs): Settle it and Know me inside the game, Your debates
- [x] W6 Daily share link opens straight into today's puzzle
- [x] W7 Cloud: supabase/migrations SQL (debates, ranks, events, progress; RPC only, RLS on, 30-day
      delete), a local stand-in (tools/dev-cloud.mjs: PostgREST rpc + Auth subset over local Postgres)
- [x] W8 Accounts UI + progress sync (merge rules), Sign out, Delete my account
- [x] W9 Anonymous counting + private counts page
- [x] W10 Keep-awake GitHub Action (free Supabase pauses after a quiet week)
- [x] W11 The game-over Next tile fix
- [x] W12 Tests for all of it, planted faults, a real-browser pass at phone size
- [x] W13 Move into main; servers restarted; BLUEPRINT, README, memory; commits as Agosh
- [x] W14 Review page updated; ONE end-of-session list of what needs him

## Results (8 Nov 2026)

test/final.py 233 passed, 0 failed; `faults` 8 of 8 caught; test/play.py 2,111 passed (one old check made
date-proof: three random daily moves could all be wrong); test/exp_make.py 110 passed; npm test clean.
Moved into main (fast-forward to 763d406). The full version for his phone: launch.json `triviw-full`
(tools/dev-cloud/server.py --fresh, from main) at http://<Mac>:5194, mailbox at :5195/dev/mailbox.
triviw.com and triviw.io were unregistered on 8 Nov 2026 (whois).

## His answers at the end (8 Nov 2026)

- Email sender: HIS GMAIL WITH AN APP PASSWORD (free, ~500 a day; players see his Gmail as the sender).
- Setup timing: AFTER HE PLAYS AND SAYS GO. He plays on the Mac's stand-in first; then his sign-ins and one
  go-live pass (GO-LIVE.md).

## What needs him (collect here, ask only at the end)

- Play the finished build on his phone; then his word to go online.
- Supabase: sign in once so the project can be made (no CLI on the Mac yet: `npx supabase login`).
- Google sign-in: create the OAuth client in Google Cloud (a few clicks) or let me through gcloud.
- Email links: a sender for Supabase's email. No domain of his own, so: his Gmail with an app password (free, ~500 a day), or buy a domain and use Resend. Until then Google sign-in works and email links don't (Supabase's own email sends only a few an hour).
- Vercel: sign in once (`npx vercel login`); GitHub is already signed in as agoshbaranwal.
