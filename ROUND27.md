# Round 27 (plan, not started): the design and gameplay round Round 26 owed

Written 26 Nov 2026 at his ask: "Write all of it up. Detailed plan with clear instructions. Expand the scope if in
doubt. Also check if anything else was in the scope but was missed or if anything can be added."

## Read this first

- **This is a plan. Nothing in it is built until he says so.** (26 Nov: "We are just talking right now." Round 26 was
  built straight after its plan without his review; this round stops at every point marked STOP.)
- **Stop points:** STOP 1 after Stage 0's question (pictures, before 2 Dec); STOP 2 after the mockups (Stage 1), with
  every choice in one question batch; then build, then the end of the round in his order.
- **His rulings that change in this round (his picks, 26 Nov):** medals for Rush (reverses "only classic games give
  medals"); photos of famous people (his yes); music through the official YouTube video; "trivia" back everywhere
  (done 26 Nov).
- **His rulings that stay and bind every design here:** light by default (dark only when chosen); familiar patterns, never
  a mechanism people haven't seen; no tutorial text, a once-only coach; don't explain how the game works; standard words;
  Rush first, two ways to play (Rush and Rank), Rank always New; today's puzzle the same for everyone, never a fan pack;
  strangers never named (friends by name, everyone else a place); no lifelines or hints; no XP or levels; Bollywood and
  IPL for India; a category card is its name and a drawing (plus the small New tag).
- **Sources for this plan:** `research_notes/Round 27/gaps.md` (about 70 research recommendations not built, each
  checked against the code), `research_notes/Round 27/music_services.md` and `music_products.md` (music clips),
  `research_notes/Round 26/` (the six studies), and a tour of today's screens (`tools/tour.py`).

## 1. Where Round 26 fell short (why this round exists)

| He asked | What Round 26 did | Left |
|---|---|---|
| "A massive upgrade ... structural design, UI/UX" | Small new screens only (Region, album, credits, colour-blind mode, New tag) | The whole look and layout: unchanged since Rounds 19 to 23 (today's tour) |
| "The actual gameplay should improve in a massive way" | Rush feel (answer row, rising tone, bursts) | No new way to play; Rush medals and the rest were parked in Tier 3 |
| Regional content | India and Europe | The US got nothing new; Brazil, Latin America, Japan, Korea, Indonesia, Turkey, Russia, the Middle East and Africa got nothing |
| (its own plan) | Three Tier 1 pieces are not in the code | Rank's count-up and shake; Rush's answered pair sliding out; the "equal or better than X%" line |
| Pictures | 2,013 photos, switched off until 2 Dec | 30 credited GFDL only, no "cropped" in the credits, no way to ask for a removal |

## 2. How every item in this plan is built (the instructions for each)

1. **Mockup first** (an artifact with the real screen, light theme, at phone size), labelled options, his pick in the batch.
2. **Build** on the `viral` worktree; keep every `data-act` and class the checks use; English words only during the round,
   listed in `i18n/PENDING.md` (his "middle way").
3. **A check** in `test/final.py` (a part per stage: `round27_*`) that states the property first (what the player must
   see), plus a **planted mistake** for it in `FAULTS`.
4. **Look at it**: a screenshot at 390, 320 and 1280 px, light and dark; animations filmed frame by frame.
5. **Surfaces**: every item covers the website on a phone, the website on a computer, the Android app and the iPhone
   app, unless the item says otherwise (the item then says why).
6. **Privacy**: anything new the server keeps is added to `privacy.html` before release, with what, why and how long.

## 3. Stage 0: before 2 Dec (pictures switch on by themselves that day)

Why now: `PICS_FROM = "2026-12-02"` (`src/ui.js`) shows pictures to everyone in six days, and the research said "the
credits must be complete from the first release that shows pictures" (pictures_audio §6.5).

0.1 **GFDL-only pictures (30).** For each, open its Commons page: if it also carries a CC licence, credit that; if not,
    add it to `data/pics/rejected.json` and drop it (`tools/pics.py credits`). Add a test in `test/pics.test.mjs`: no
    credit is GFDL only.
0.2 **"Cropped".** Every picture is cropped to a square and resized: say so once at the top of Picture credits ("All
    pictures are cropped and resized") and in each credit line ("… · CC BY-SA 4.0 · cropped").
0.3 **A way to ask for removal.** A line on Picture credits ("To ask for a picture to be removed or corrected, write to
    …"), and a `data/pics/hidden.json` list the build leaves out, so a removal ships in one deploy.
0.4 **A public credits page** (`/credits.html`, made by the build from `dist/pics-credits.json`), linked from the
    privacy page and the store listing.
0.5 **A licence re-check** before every release: `tools/pics.py verify` re-reads each picture's licence on Commons and
    fails on any change.
0.6 Checks: `round26_pics` gains "cropped" and the removal line; planted mistakes for both; the new lines translated
    (translator and second reader) because they ship before the round's batch.

STOP 1: his answer (26 Nov): **fix before 2 Dec.**

**Stage 0 done (26 Nov):** the 30 GFDL-only pictures were checked on Commons (none carries a usable CC licence alongside;
the neon tube's second licence is non-commercial, no changes) and dropped (`data/pics/rejected.json`): 1,983 pictures
ship. Picture credits says "Every picture is cropped to a square and resized" and where to ask for a removal (12
languages, second-read: 18 of 24 lines changed); `data/pics/hidden.json` takes removals; `credits.html` on the website
lists every picture (linked from the privacy page and the store text); `tools/pics.py verify` re-read all 1,983
licences on Commons (no changes). Found while looking: the removal line's email was invisible (the page itself is
`.ru-credits`, so the list's violet link colour won); fixed, and the contrast check now covers it.

## 4. Stage 1: research and mockups (no code; ends at STOP 2)

1.1 **Design audit.** `tools/tour.py` photographs ten screens as a returning player sees them; extend it to 320 and
    1280 px, dark, a first-time player, and every end panel. For each screen, list what's wrong (crowding, empty space,
    what the eye goes to first, what's missing for a returning player). Today's tour already shows: the home says
    nothing about you beyond the streak; Rush's cards are mostly empty white without pictures; History is empty for
    a player with 64 games (its week starts empty); nothing on the home shows what's new for you.
1.2 **Benchmark** of ten casual games (NYT Games, Duolingo, Wordle, Trivia Crack, Kahoot, Sporcle, The Higher Lower Game,
    GeoGuessr, Puzzmo, Hitster): how each does its home, game screen, right/wrong moment, end screen, progress and
    friends. Patterns only, never their look.
1.3 **Three design directions** as clickable mockups, each covering Home, All topics, the category sheet, Rush, Rank,
    the end panel, History, Friends and You, each saying what changes and which ruling it keeps. Light by default.
1.4 **Mockups for every new feature** in Tiers B to D: Rush medals, winner stays, race your best run, badges, record per
    friend, the music card, a famous person's card, the comparison line, a theme-week row, pictures in Review and on
    Rank's path.
1.5 **Country research** for the audiences he picks (as Round 26 did for India and Europe): for each country the
    categories people there know, 60 tiles each with a source, local currency and units, names in their language.
1.6 **Where players come from:** Vercel Analytics' country list (he can read it in the Vercel dashboard or send a
    screenshot) to order the countries.

STOP 2: one question batch with every pick (direction, features, countries), each shown as a mockup.

## 5. Stage 2: build (after his picks)

### Tier A: design and structure (the part Round 26 missed)

| # | Item | Instructions | Done when |
|---|---|---|---|
| A1 | **The new look across every screen** (his picked direction) | Put colours, type sizes, spacing, corners and motion in one set of CSS variables first (`src/rankup.css`, `src/more.css`); then redo the screens one at a time (home, topics, sheet, Rush, Rank, end panels, History, Friends, You, Settings, friend games); before/after pictures for each | Every screen matches the mockup at 390, 320 and 1280 px; contrast and light/dark checks pass |
| A2 | **A home that knows you** | Rows in the order of the mockup: today's puzzle, "Keep going" (ranked by what you come back to), your topics, new for you (the New categories of your region), this week's theme (B6) | A returning player sees their own rows; a first-time player sees today's puzzle and topics only |
| A3 | **Pictures where they help** | On category cards, Rank's path, Review and the fact bubble; each picture's average colour shown first, then a fade; the next 2 to 3 cards' pictures loaded ahead; the credit one tap from the picture | No blank square on a slow connection (tested at 6 Mbps) |
| A4 | **Rush, finished as planned** | Build the next pair during the hold; the answered pair slides out as the next slides in; the number pops and settles within 150 ms | Tap to colour under 100 ms at 6× CPU slowdown (owed from Round 26) |
| A5 | **Rank, finished as planned** | The number counts up as the tile lands (at most 400 ms); a wrong tile shakes for about 150 ms before it hops | Filmed frame by frame (owed from Round 26) |
| A6 | **The comparison line** | "Equal or better than X% of today's players" when X is 50 or more, in Rush and Rank, today's and solo games, on end screens and shares; nothing below 50 | Shown and hidden at the right scores (owed from Round 26) |
| A7 | **A broken streak leads with the way back** | The headline is the way back ("Bring your 12-day streak back"), not "Your streak ended" | Wording and order as in the mockup |
| A8 | **Computer and tablet layouts** | Reviewed in the same pass as A1 | Checked at 768 and 1280 px |
| A9 | **Accessibility** | Screen-reader names on every new control; a reduced-motion version of every new movement | The existing contrast and motion checks cover the new screens |

### Tier B: gameplay (his picks, plus two research items)

| # | Item | Instructions | Notes |
|---|---|---|---|
| B1 | **Medals for Rush** | Bronze, silver and gold per category and level, on the sheet, the medals page and You; thresholds from real Rush scores (the counts' finished Rush games), starting at Medium 10 / 15 / 20 | His pick reverses "only classic games give medals" |
| B2 | **Winner stays on Easy Rush** | The card you pick stays; the next card challenges it; Easy only | Shared games (rooms, links, today's) keep today's rules so everyone plays the same |
| B3 | **Difficulty that adapts** | (1) Count single answers: card, right or wrong, region, level, with the random code, inside the existing counting consent; add it to the privacy page. (2) Once a card has about 100 answers, rate its difficulty per region (Elo). (3) Deal Easy, Medium and Hard from those ratings. (4) Quiet easing: after two runs well below your best, the next starts a step easier. | Never in shared games or today's puzzle; ratings replace guesses card by card as data comes in |
| B4 | **Race your best run** | A tick on Rush's clock bar shows where your best run stood at this second; the best run's timeline is kept on the device and in saved progress | |
| B5 | **Fair spacing for size categories** | On Easy the first pairs are about 3× apart, on Medium about 1.5× (by ratio, not by places) | Research item; tune from counts |
| B6 | **Theme weeks tied to events** | A calendar file (IPL auction, Champions League final, Oscars, Diwali, Eurovision, the World Cup...) per region: today's puzzle category on the day, a "This week" row on Home, and that week's Call it | The research's top-10 #7; in no Round 26 tier. A regional event never makes a regional category everyone's today's puzzle |
| B7 | **Themes inside a category** | A `themes` field picks part of a deck (Bundesliga grounds, Premier League grounds, Islands of Britain and Ireland, Marvel films), shown as rows inside the category | Research item |

### Tier C: content

| # | Item | Instructions |
|---|---|---|
| C1 | **The countries he picks** | For each: its own categories (cities, prices in its currency, brands, TV, its sport), local tiles in the categories everyone has, ratings per country (extend `kr` beyond in, eu and us), its currency and number grouping (yen, won, real, rupiah, lira, peso, Australian and Canadian dollars) |
| C2 | **Europe's gaps** | Price categories for France, Italy, the Netherlands, Austria, Switzerland and Belgium (today they have none); brands by year for France, Italy, Spain, the UK and the Netherlands; Mountains of Europe; ratings per European country (de, gb, fr, es, it, nl) on top of eu; UK-rated cricket tiles |
| C3 | **India's gaps** | Indian airports (ready to build); ISRO missions and states as themes; more India-known tiles in Stadiums (9), Tennis (8), Net worth (8), Transfers (5), Video games (5); packaged Indian foods in Calories and Sugar; rename the "Bollywood" decks that hold South Indian stars |
| C4 | **A fact for every card** | About 290 cards still have none (How long it lasts 43, Horsepower 42, Distance 41, Year founded 41, Weight 40, Box office 38, Game sales 24...); each fact sourced, at most 80 characters |
| C5 | **Pictures, wave 1** | Clubs by their home ground, buildings for Year founded, old books, people who died before 1956, things in How long it lasts and the Price decks; flags for country cards; free icons (Noto or Fluent emoji) for things with no photo; a `wiki` field on about 650 cards with no article link |
| C6 | **Photos of famous people** (his yes) | Free-licence portraits of adults only, as identification (never suggesting they endorse Skala), credited and removable on request; sport and world stars first; Indian film stars after a lawyer's read on Indian personality rights |
| C7 | **Music through YouTube** (his pick) | Each music card gets the official video's ID; "Play the video" after you answer; the privacy-enhanced YouTube player loads only on a tap, visible, at least 200×200 px, nothing drawn over it; the privacy page names YouTube; check the store's "No ads" line and Google Play's ad declaration (YouTube may show its own ads); fix YouTube's iPhone playback error in the app |
| C8 | **Dated numbers refresh themselves** | A helper on his Mac (like Call it's) checks the dates due: German stamp and UK bus fare 1 Jan 2027, F1 podiums in early December, car and phone prices twice a year, cricket and NBA totals yearly, followers and views yearly, India's 2027 census |
| C9 | **Small fixes** | "Stadium capacity" holds about 30 theatres and halls: rename it "Venue capacity" or move them out; tidy `decks/NOTES.md`; decide on `decks/tourism.json` (outside the game) |

### Tier D: friends and progress (his picks)

| # | Item | Instructions |
|---|---|---|
| D1 | **Record per friend** | "You 4 · Riya 3" on the Friends page and on challenge results; counted as each game ends and kept on the device and in saved progress (rooms are deleted after 7 days) |
| D2 | **Badges** | A small set: streaks of 7, 30 and 100 days, a perfect today's puzzle, a full album, a first gold, a first Rush gold, playing with five friends; on You; no XP or levels |
| D3 | **Names and labels on results** | The player's first name on today's share and Rush shares; a light-hearted card for a bad score (research: labels spread) |

### Tier E: speed, devices, counts, languages

| # | Item | Instructions |
|---|---|---|
| E1 | **The script split** (owed since Round 19) | Friend games and the other screens load after the home; the first screen under 150 KB |
| E2 | **Real devices** | Run the iPhone app in the iOS Simulator (never run so far) and the site in Safari; Rush taps timed on a budget Android phone or at 6× CPU slowdown |
| E3 | **Vibration on the web** | Short 10 to 20 ms clicks; check that Android plays its own confirm and reject |
| E4 | **Counts that can judge this round** | Plays by region and country, single answers per card (B3), share rate per end-screen wording, pictures and album use, Rush medals, theme weeks; on the analytics page |
| E5 | **Hindi** (if he says yes) | The game's words in Hindi (the tiles keep their names), translator and second reader |
| E6 | **Pictures offline in the app** | A starter set of pictures inside the app; the rest kept after first use |

## 6. His items (only he can do these)

- `claude login` before 7 Dec, or the weekly Call it questions stop.
- Switch on Continue with Google (`docs/GOOGLE-SIGNIN.md`, about 10 minutes), ideally before the LinkedIn post on 1 Dec, so
  new players' progress survives a new phone.
- Upload the app to Google Play (the Desktop folder has the bundle, pictures and text); an Apple Developer account for the
  App Store.
- Watch five to ten friends play their first games and note where they stall (both earlier research reports put this
  before building more).
- A lawyer's read before Indian film stars' photos (and before any Indian flag).
- Vercel's free plan is for non-commercial use: move to Pro once Skala earns money.

## 7. End of the round (his order, as in Round 26)

1. **Translations:** every new line in 12 languages (and Hindi if picked), a translator then a different second reader
   (`tools/translate/chunks.py`, `check.py`, `merge.py`).
2. **Planted mistakes:** one for every new check; the full run in two halves side by side in copies of the project;
   every one caught.
3. **Simulations:** every check part in one run, the phone suite, the language sweeps.
4. **Look at every new screen** (`tools/tour.py` plus each feature) at 390, 320 and 1280 px, light and dark.
5. **Release:** site, Android bundle (Desktop), iPhone project; live checks (`test/live.py`, extended to the new
   screens); store pictures and text refreshed.
6. **Report:** what I did, found, left, and what I need from him.

## 8. Not doing

- **His Tier 3 "no" (26 Nov):** closest-guess day, boards for WhatsApp groups, friends' week in Rush, Sunday recap card,
  teams, live tournaments, short tags on Rush cards, one-tap first game.
- **Research "no" (Round 26):** lifelines or hints, scratch reveals, side goals in a run, screen shake and flashes,
  count-ups in Rush, swipe to answer, music through preview services, an interests quiz, XP and levels, sudden death for
  new players, strangers' names, progress codes.

## 9. His decisions (26 Nov, after reading this plan)

1. **Pictures before 2 Dec: fix first** (Stage 0 goes ahead now).
2. **Design: a new look**, in his words: "show me multiple options first. For each option, I want you to research
   carefully. Craft the best option based on what the game is today and what can it be. Take inspiration and also
   create your own based on research." So Stage 1.3 becomes: at least three directions, each with its own research
   (what it borrows, from which games, and what is new), plus my recommended one crafted from all of them, as clickable
   mockups of every main screen; he picks at STOP 2.
3. **Audiences: all of them.** Europe (more), Australia, the US and Canada, Brazil and Latin America, Japan, Korea and
   Indonesia, and Hindi for India (the game's words). C1 covers each; Stage 1.5 researches each; the order follows where
   players come from (1.6).
4. **The old tiles stay:** the six alcohol tiles in Year founded, "Shree Hanuman Chalisa" and the Lotus Temple (his
   "Keep all of them").

## 10. Order and size

| Stage | What | Rough size |
|---|---|---|
| 0 | Picture licences | Half a day, before 2 Dec |
| 1 | Research and mockups | About a day, then STOP 2 |
| 2 | Tiers A to E | The largest round yet: A and B first, then C, D and E |
| 3 | End of the round | About a day (translations, mistakes, simulations, release) |
