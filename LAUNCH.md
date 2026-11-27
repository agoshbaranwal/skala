# Skala: the launch document

One place for everything between today and a public launch. Written 27 Nov 2026 after his review of Round 27; it
replaces APP-TODO.md (9 Nov, out of date), and points to GO-LIVE.md (the database), docs/STORES.md (store steps in
detail), docs/LAUNCH-KIT.md (marketing) and DOMAIN.md (a web address), which stay as the detailed references.

**His direction (27 Nov 2026):** "We are still a long way from publishing ... Don't think about launch. We can launch a
year later. Focus it to make the absolutely best app." So launch has no date. It happens when every box in Part 1 is
ticked and he says so. Until then the website stays up for him and friends, and nothing is promoted.

Status words used below: **Done**, **Open** (work to do), **His** (only Agosh can do it), **Decide** (his call).

---

## Part 1. The game is the best it can be (the launch bar)

Nothing in Parts 2-5 matters until this part is true. The detailed list for each round is in its ROUND file; the open
list from his 27 Nov review is ROUND28.md.

| # | What must be true | Status |
|---|---|---|
| 1.1 | Every way to play is as fun and clear as Rush and Rank: no clock before you can read, clear feedback on every tap, a sensible length, a satisfying end | Built in Round 28 (clock waits for reading, Spot redone, Quiz, Survival lengths): his play-test next |
| 1.2 | Each new way to play shows a quick animated demo the first time, skippable | Built in Round 28: his look next |
| 1.3 | The same ways to play wherever a game starts (today's puzzle, a category, the mix, a friend's link) | Built in Round 28 (friend rooms: Rush and Rank) |
| 1.4 | The look is refined to a designer's standard on every screen, phone and computer: spacing, alignment, type, colour, cards, buttons, motion | Built in Round 28 (his pick: A's pages, B's game pieces): his review next |
| 1.5 | Every page has a clear structure (Home, Friends, History, You, Settings), no sentences where a label belongs | Built in Round 28: his review next |
| 1.6 | A decent photo on every tile and every category cover | 92.6% of live tiles (6,244 of 6,742), every category has a cover (27 Nov); the rest have no honest free photo |
| 1.7 | Every category is one players know and care about; weak ones cut, Food and drink rebuilt | Done in Round 28: 31 retired, 14 added, Food rebuilt; his review next |
| 1.8 | The standard trivia mode (Real or fake, redone) | Built in Round 28 as Quiz (his pick A) |
| 1.9 | Nothing broken on screen in any of the 14 languages, at any phone size, light and dark | Swept 27 Nov (14 languages x 6 widths, the audit in light and dark): every finding fixed or judged a measurement artefact; recheck each round |
| 1.10 | Plays smoothly on a cheap Android phone and an older iPhone | Open: never tried on a real phone |
| 1.11 | Every number checked against its source, stale ones refreshed (followers, net worth, prices, streams, population) | Open: the 7 categories added last in Round 28 were fact-checked tile by tile; the rest last in Round 26 |
| 1.12 | Translations read by a native speaker per language (beyond the AI second reader) | His (ask a friend per language) |
| 1.13 | Automatic checks green: main suite, phone suite, planted mistakes, unit tests, live check | Done for Round 27; rerun each round |

## Part 2. Legal and policies

| # | Item | Status |
|---|---|---|
| 2.1 | Privacy policy matches what the game does (counts, answers kept 90 days, YouTube, friend games) | Done (privacy.html, 26 Nov); recheck after each round |
| 2.2 | Account and data deletion page | Done (delete.html) |
| 2.3 | Picture licences: only PD, CC0, CC BY, CC BY-SA from Wikimedia Commons, each credited; `python3 tools/pics.py verify` before every release | Done (4,142 re-read 26 Nov, 0 issues); grows with 1.6 |
| 2.4 | Photos of real people (actors, athletes, Indian film stars): free licences cover the photographer's copyright, not the person's own rights. He chose to go ahead without a lawyer (26 Nov) | Decide again before launch: a lawyer's read is the safe step for a public, store-listed app |
| 2.5 | Store pictures never lead with a celebrity's face (an advert can read as an endorsement) | Done (the store tool picks a day without people) |
| 2.6 | YouTube videos: official videos only, YouTube's own player, loaded on tap, channel credited; YouTube may show its own ads | Done; the Play "Contains ads" answer is his (3.6) |
| 2.7 | The name "Skala": not someone else's trademark for games, free in both stores | Open: check the trademark registers (India, EU, US) and both stores before buying anything with the name |
| 2.8 | Age rating 13+ (not for children: keeps the Families policy and COPPA out), content rating answers ready | Done (store/LISTING.md) |
| 2.9 | Cookie/counting consent in the UK and Europe | Done (asked first there) |
| 2.10 | Terms of use (what players may post in friend games, Call it questions, reports) | Open: none today; write a short one before launch |

## Part 3. The app stores

| # | Item | Status |
|---|---|---|
| 3.1 | Android app built and signed (Capacitor, versionCode 1) | Done (26 Nov, Desktop/Skala Play Store/Skala-1.0.aab); rebuild at launch |
| 3.2 | **Back up the Android upload key** (`android/skala-upload.jks` + `android/keystore.properties`) somewhere safe: every update must be signed with it, and it can't be recovered | His |
| 3.3 | Google Play Console account ($25 once, ID check) | His |
| 3.4 | Closed test: 12 testers keep it installed for 14 days in a row before production can be requested (new personal accounts) | His (start ~3 weeks before the planned launch) |
| 3.5 | Play listing, data safety, content rating, target audience, store pictures | Ready (store/LISTING.md, store/screens/, Desktop folder); remake pictures at launch |
| 3.6 | Play's "Contains ads" question (YouTube may show its own ads before a video) | Decide |
| 3.7 | App links: after Play gives the signing key, `node scripts/assetlinks.mjs <SHA-256s>` so Skala links open the app | Open (needs 3.3) |
| 3.8 | Apple Developer Program ($99 a year, ID check) | His |
| 3.9 | Xcode on a Mac, the first iPhone build, then TestFlight testers | Open (needs 3.8; this Mac has never built the iPhone app) |
| 3.10 | App Store listing, privacy answers, a support page (Apple requires one), reviewer note | Mostly ready (store/LISTING.md); support page Open |
| 3.11 | Microsoft Store (optional, free) | Later |

## Part 4. Running it

| # | Item | Status |
|---|---|---|
| 4.1 | Web address: stay on playskala.vercel.app, or buy one (skala.game / playskala.com) before the stores, because app links and saved progress tie to it | Decide (DOMAIN.md has the steps) |
| 4.2 | Database (Supabase free plan) and the keep-awake job; plan for the paid plan if players grow (free pauses after a week idle, limits on size) | Done for now; Decide at launch |
| 4.3 | Hosting (Vercel): deploy by command (`vercel deploy --prod --archive=tgz`); upload is ~70 MB | Done |
| 4.4 | Analytics dashboard (analytics.html) and per-link codes (docs/LAUNCH-KIT.md) | Done |
| 4.5 | Crash and error reports from real phones | Open: none today |
| 4.6 | Backups of the database (friend games, counts) | Open: rely on Supabase's own; check what the free plan keeps |
| 4.7 | Public contact email (stores show it) | Decide (not his personal Gmail) |
| 4.8 | Continue with Google (keep progress across devices) on the website | His: the Google sign-in setup (docs/GOOGLE-SIGNIN.md) |
| 4.9 | The weekly Call it questions need the `claude` command signed in on this Mac | His: `claude login` before 7 Dec 2026 |

## Part 5. Getting it to people

The plan from research (docs/LAUNCH-KIT.md): LinkedIn is the first ring, not the engine; the spread comes from group
chats, Reddit and fan communities, daily-game directories and creators. Each gets its own link code so the dashboard
shows what worked.

| # | Item | Status |
|---|---|---|
| 5.1 | His LinkedIn post (moved; no date now) | His, after Part 1 |
| 5.2 | A short vertical video of a Rush run in Film mode | His, at launch |
| 5.3 | Daily-game directories, Reddit communities, creators | Open: list ready in docs/LAUNCH-KIT.md |
| 5.4 | Store buttons on the website, shared links pointing at the stores | Open (after 3.x) |

## Part 6. After launch (every month)

- Refresh stale numbers (followers, net worth, prices, streams, population) and re-check pictures (`tools/pics.py verify`).
- New Call it questions every week (automatic, needs 4.9).
- Read store reviews and reports; fix what players hit.
- Each app update: raise the version, rebuild, upload to the same track; the website updates at once.
- Renew Apple's membership yearly or the iPhone app comes down.

## Launch day checklist (when he says go)

1. Every row in Part 1 ticked, and he has played every mode on his own phone.
2. Full checks green; live check on the live site; pictures verified.
3. Store pictures remade from the final build; listing text read once more.
4. Android: rebuilt bundle uploaded to production (after the 14-day test); iPhone: submitted for review.
5. The domain decision made before 3.x (links and progress depend on it).
6. Post, then answer every comment for the first hour.
