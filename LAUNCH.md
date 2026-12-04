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
| 1.4 | The look is refined to a designer's standard on every screen, phone and computer: spacing, alignment, type, colour, cards, buttons, motion | Done in Round 30 (4 Dec): one icon button, one section label, one selected style, one field and one page button everywhere; Rank on short computer windows, card names at 320 px, Film mode and Rush on a computer fixed (ROUND30.md JD1-JD14, before/after sheets in test/out/r30-look/): his review next |
| 1.5 | Every page has a clear structure (Home, Friends, History, You, Settings), no sentences where a label belongs | Built in Round 28: his review next |
| 1.6 | A decent photo on every tile and every category cover | 92.6% of live tiles (6,244 of 6,742), every category has a cover (27 Nov); the rest have no honest free photo |
| 1.7 | Every category is one players know and care about; weak ones cut, Food and drink rebuilt | Done in Round 28: 31 retired, 14 added, Food rebuilt; his review next |
| 1.8 | The standard trivia mode (Real or fake, redone) | Built in Round 28 as Quiz (his pick A) |
| 1.9 | Nothing broken on screen in any of the 14 languages, at any phone size, light and dark | Swept 27 Nov (14 languages x 6 widths); Round 30 (4 Dec) looked at every screen at 320, 390 and 1280 px in light and dark, English and German, and fixed what it found (German keys at 320, Russian today's card, long titles in Chinese); recheck each round |
| 1.10 | Plays smoothly on a cheap Android phone and an older iPhone | Open: never tried on a real phone |
| 1.11 | Every number checked against its source, stale ones refreshed (followers, net worth, prices, streams, population) | Done in Round 30 (28 Nov): the two categories not re-read since Round 26 refreshed (Football clubs on Instagram to Nov 2026, Population to UN mid-2025) with the date in their scope line; IPL prices in lakh and crore; one figure per animal across categories; UK cricket ratings. Monthly from now on (Part 6) |
| 1.12 | Translations read by a native speaker per language (beyond the AI second reader) | His (ask a friend per language) |
| 1.13 | Automatic checks green: main suite, phone suite, planted mistakes, unit tests, live check | Done for Round 30 (4 Dec): main 2,687/0, phone 2,404/0, unit 130/130, live check all good; planted mistakes skipped this round at his request (last full count 228/228, Round 29); rerun each round |

## Part 2. Legal and policies

| # | Item | Status |
|---|---|---|
| 2.1 | Privacy policy matches what the game does (counts, answers kept 90 days, YouTube, friend games) | Done (privacy.html re-checked 28 Nov against Round 29: three ways, favourites, the challenge inbox code); recheck after each round |
| 2.2 | Account and data deletion page | Done (delete.html) |
| 2.3 | Picture licences: only PD, CC0, CC BY, CC BY-SA from Wikimedia Commons, each credited; `python3 tools/pics.py verify` before every release | Done (4,142 re-read 26 Nov, 0 issues); grows with 1.6 |
| 2.4 | Photos of real people (actors, athletes, Indian film stars): free licences cover the photographer's copyright, not the person's own rights | Done (his pick, 4 Dec): keep them; the guardrail is in terms.html (takedown via Send feedback or email within 48 hours; a face only next to a fact, never to sell, no edits beyond cropping, no AI); no Report on each card. No real faces in the icon, store pictures, ads or share pictures. A lawyer's opinion before ads or purchases (memo: research_notes/Round 30/photos_of_people.md) |
| 2.5 | Store pictures never lead with a celebrity's face (an advert can read as an endorsement) | Done (the store tool picks a day without people) |
| 2.6 | YouTube videos: official videos only, YouTube's own player, loaded on tap, channel credited; YouTube may show its own ads | Done; the Play "Contains ads" answer is his (3.6) |
| 2.7 | The name "Skala": not someone else's trademark for games, free in both stores | Done (research, 28 Nov; research_notes/Round 30/trademark_skala.md): keep "Skala: Trivia Game" in the stores. Risk low in the US and both stores, low to medium in India (a cookware seller holds SKALA in class 9), medium in the EU (ZEAL Network's EU mark 013003181 covers online games: a lawyer's look before Skala grows in Europe). Filing in India (class 41, Rs 4,500) is his choice |
| 2.8 | Age rating 13+ (not for children: keeps the Families policy and COPPA out), content rating answers ready | Done (store/LISTING.md) |
| 2.9 | Cookie/counting consent in the UK and Europe | Done (asked first there) |
| 2.10 | Terms of use (what players may post in friend games, Call it questions, reports) | Done (terms.html, 28 Nov: 13+, what players may write, Report, removal, no warranty, contact), linked from Settings (in 14 languages) and the store listing |
| 2.11 | Terms accepted before anyone can write what others see (Google Play's user-generated content policy: "cannot be skipped"; App Review asks for the same "I agree") | Done (4 Dec): a one-time Terms of Use sheet on the first open, one Accept, in 14 languages; a new terms date asks again (src/more.js termsAsk, final.py round30_terms) |
| 2.12 | Block another player (both stores ask apps where players interact for a way to block abusive users, beside Report) | Done (4 Dec): Block beside Report in rooms, Know me, Call it and challenges; hidden both ways on the server, no joining each other's rooms; Settings › Blocked players with Unblock (final.py round30_block) |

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
| 3.10 | App Store listing, privacy answers, a support page (Apple requires one), reviewer note | Mostly ready: listing rewritten 4 Dec (store/LISTING.md), privacy answers include diagnostics and blocks; support page Done (support.html, 4 Dec) |
| 3.11 | Microsoft Store (optional, free) | Later |

## Part 4. Running it

| # | Item | Status |
|---|---|---|
| 4.1 | Web address: stay on playskala.vercel.app, or buy one (skala.game / playskala.com) before the stores, because app links and saved progress tie to it | Decide (DOMAIN.md has the steps) |
| 4.2 | Database (Supabase free plan) and the keep-awake job; plan for the paid plan if players grow (free pauses after a week idle, limits on size) | Done for now; Decide at launch |
| 4.3 | Hosting (Vercel): deploy by command (`vercel deploy --prod --archive=tgz`); upload is ~70 MB | Done |
| 4.4 | Analytics dashboard (analytics.html) and per-link codes (docs/LAUNCH-KIT.md) | Done; since 4 Dec also next-day and week-later return per link code, and the error list |
| 4.5 | Crash and error reports from real phones | Done (4 Dec) for the game's script: errors from real phones reach the analytics page (what and where, version, platform, screen; never who; private.errors, 60 days). Native crashes: Play Console and App Store Connect, once the apps are live |
| 4.6 | Backups of the database (friend games, counts) | Done (4 Dec): Supabase's free plan keeps no backups, so this Mac dumps the live database every night at 03:30 (scripts/backup-db.sh, launchd com.agosh.skala.backup) into ~/Backups/Skala, newest 30 kept; a dump was restored to a scratch database and its counts matched live |
| 4.7 | Public contact email (stores show it) | Decide (not his personal Gmail) |
| 4.8 | Continue with Google (keep progress across devices) on the website | His: the Google sign-in setup (docs/GOOGLE-SIGNIN.md) |
| 4.9 | The weekly Call it questions need the `claude` command signed in on this Mac | His: `claude login` before 7 Dec 2026 |

## Part 5. Getting it to people

The plan from research (now the Claude Doc "Skala launch pack", 4 Dec; docs/LAUNCH-KIT.md is superseded): LinkedIn is the first ring, not the engine; the spread comes from group
chats, Reddit and fan communities, daily-game directories and creators. Each gets its own link code so the dashboard
shows what worked.

| # | Item | Status |
|---|---|---|
| 5.1 | His LinkedIn post (moved; no date now) | Drafted (4 Dec): three versions with first comments, codes and posting times in the Claude Doc "Skala launch pack" (https://claude.ai/artifact/8W58vxB29kx8VL3KSNvv4w), replacing the Round 10 pack and docs/LAUNCH-KIT.md; posting is his |
| 5.2 | A short vertical video of a Rush run in Film mode | Done (4 Dec): two 1080x1920 cuts recorded headless (docs/launch/round30/, not in git), before/after pictures beside them; the build video's shot list is in the launch pack, his to record |
| 5.3 | Daily-game directories, Reddit communities, creators | Ready (4 Dec): every channel with rules, drafts and codes, a six-week calendar from 7 Dec and what to measure, in the launch pack; research in research_notes/Round 30/launch_channels.md; posting is his |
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
