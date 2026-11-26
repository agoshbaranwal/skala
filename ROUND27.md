# Round 27 (building since 26 Nov, after STOP 2): the design and gameplay round Round 26 owed

Written 26 Nov 2026 at his ask: "Write all of it up. Detailed plan with clear instructions. Expand the scope if in
doubt. Also check if anything else was in the scope but was missed or if anything can be added."

## Read this first

- **This is a plan. Nothing in it is built until he says so.** (26 Nov: "We are just talking right now." Round 26 was
  built straight after its plan without his review; this round stops at every point marked STOP.)
- **Stop points:** STOP 1 after Stage 0's question (pictures, before 2 Dec); STOP 2 after the mockups (Stage 1), with
  every choice in one question batch; then build, then the end of the round in his order.
- **His rulings that change in this round (his picks, 26 Nov):** medals for Rush (reverses "only classic games give
  medals"); photos of famous people (his yes); music through the official YouTube video; "trivia" back everywhere
  (done 26 Nov); **every game mode upgraded and new ways to play added where they fit** (opens "only two modes"; Tier B).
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
1.4 **Mockups for every new feature** in Tiers B to D: each mode's upgrades (B1 to B30), every new way to play (N1 to
    N8) with its sheet entry, a round and its end panel, badges, the music card, a famous person's card, the comparison
    line, a theme-week row, pictures in Review and on Rank's path.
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
| A2 | **A home that knows you** | Rows in the order of the mockup: today's puzzle, "Keep going" (ranked by what you come back to), your topics, new for you (the New categories of your region), this week's theme (B14) | A returning player sees their own rows; a first-time player sees today's puzzle and topics only |
| A3 | **Pictures where they help** | On category cards, Rank's path, Review and the fact bubble; each picture's average colour shown first, then a fade; the next 2 to 3 cards' pictures loaded ahead; the credit one tap from the picture | No blank square on a slow connection (tested at 6 Mbps) |
| A4 | **Rush, finished as planned** | Build the next pair during the hold; the answered pair slides out as the next slides in; the number pops and settles within 150 ms | Tap to colour under 100 ms at 6× CPU slowdown (owed from Round 26) |
| A5 | **Rank, finished as planned** | The number counts up as the tile lands (at most 400 ms); a wrong tile shakes for about 150 ms before it hops | Filmed frame by frame (owed from Round 26) |
| A6 | **The comparison line** | "Equal or better than X% of today's players" when X is 50 or more, in Rush and Rank, today's and solo games, on end screens and shares; nothing below 50 | Shown and hidden at the right scores (owed from Round 26) |
| A7 | **A broken streak leads with the way back** | The headline is the way back ("Bring your 12-day streak back"), not "Your streak ended" | Wording and order as in the mockup |
| A8 | **Computer and tablet layouts** | Reviewed in the same pass as A1 | Checked at 768 and 1280 px |
| A9 | **Accessibility** | Screen-reader names on every new control; a reduced-motion version of every new movement | The existing contrast and motion checks cover the new screens |

### Tier B: gameplay, every way to play upgraded, and new ways to play

His words (26 Nov): **"The actual gameplay should improve in a massive way - by this I meant upgrades (if logical and
possible) to every game mode and adding game modes if possible. Research and think then add to the plan."** This opens
his 11 Nov "only two modes" rule to new ways to play. Research: `research_notes/Round 27/modes_ordering_games.md`
(ordering, higher-or-lower, estimation and timeline games) and `modes_trivia_apps.md` (mass-market trivia and puzzle
apps), on top of Round 26's `gameplay_ux.md` §4. Live counts (last 30 days, before the 1 Dec launch: 23 players, 70
games; Rank 27, today's puzzle 20, Rush 9, World Tour 2, rooms 3, Call it 3, Know me 0) are too few to steer by.

**Rules every mode idea here follows:**
- A format people already know, named after the game it comes from (his "familiar patterns" rule); the mockup shows it.
- The same screens and pieces as Rush and Rank (his "one UI across similar modes"): cards, the path, the clock bar, the
  end panel, Review.
- No lifelines, hints, power-ups or skip tokens (his Round 2 ruling: Hitster's tokens are left out); no strangers' names
  (friends by name, everyone else a place); no XP or levels; today's puzzle the same for everyone.
- Every new way to play is chosen by him at STOP 2 from a mockup; nothing below is decided.

#### B-0. The crowd: one piece of data behind four upgrades

| # | Item | Instructions |
|---|---|---|
| B0 | **Count each answer** | Each answered pair or placed tile sends one count: the card(s), right or wrong, region, level, mode, with the random code. Only inside the existing counting consent (UK and Europe ask first); added to the privacy page (what, why, how long). It powers B1 (crowd bars), B9 (the tile that fooled most players), B20 (difficulty that adapts) and B21 (fair dealing). Start collecting at once: about 100 answers a card are needed |

#### B-1. Rush (the main way to play since Round 23)

| # | Upgrade | From | Instructions |
|---|---|---|---|
| B1 | **How many picked each card** | Kahoot, HQ, NYT's Connections Bot | In Review, a thin bar under each pair: "71% picked the Eiffel Tower". Needs B0 |
| B2 | **Medals for Rush** (his pick) | Rank's medals | Bronze, silver and gold per category and level, from real Rush scores (start: Medium 10 / 15 / 20) |
| B3 | **Winner stays on Easy** (his pick) | The Higher Lower Game | The card you pick stays with its number; the next card challenges it; Easy only, never in shared games |
| B4 | **Race your best run** (his pick) | Ghosts in racing games | A tick on the clock bar shows where your best run stood at this second |
| B5 | **Race a friend's run** | Kahoot's ghost mode | In a friend's challenge, their score moves along your clock bar as you play (the same tick as B4) |
| B6 | **Survival** | chess.com Puzzle Rush (3 min, 5 min, Survival) | A choice on the sheet: "60 seconds" or "Survival": no clock, the third wrong answer ends it. Best per category, medals too |
| B7 | **Three cards on Hard** | The Price Is Right's "Most Expensive" | Hard Rush shows three cards: pick the highest |
| B8 | **Owed from Round 26** | | The answered pair slides out as the next slides in; the number settles within 150 ms; tap to colour under 100 ms on a budget phone (A4) |

#### B-2. Rank

| # | Upgrade | From | Instructions |
|---|---|---|---|
| B9 | **The tile that fooled most players** | Connections Bot, WordleBot | In Review: "Most players put Tokyo Skytree too low". Needs B0 |
| B10 | **Same tiles, another number** | Cardline (the same animal cards by size, weight or lifespan) | After a Rank game on animals, planets or cities, "Round two: the same tiles, now by speed": one more short game with the tiles you've just placed |
| B11 | **Hear it after you place it** | Hitster | In song categories, the song's official video (C7) after a tile lands |
| B12 | **Owed from Round 26** | | The number counts up as the tile lands; a wrong tile shakes before it hops (A5) |

#### B-3. Today's puzzle

| # | Upgrade | From | Instructions |
|---|---|---|---|
| B13 | **You against today** | WordleBot, Connections Bot | After playing: your score against today's average, the comparison line (A6), and today's toughest tile (B9) |
| B14 | **Theme days and weeks** | NYT's Connections Sports Edition, holiday puzzles | A calendar of events per region (IPL auction, Champions League final, Oscars, Diwali, Eurovision, the World Cup...) sets the day's category, a "This week" row on Home and that week's Call it. A regional event never makes a regional category everyone's puzzle |
| B15 | **A daily World Tour** | GeoGuessr's daily challenge | Five stops in five categories, the same for everyone, one score to share. A second daily, so it needs his yes |

#### B-4. World Tour, practice and the album

| # | Upgrade | From | Instructions |
|---|---|---|---|
| B16 | **The next stop spins in** | Trivia Crack's wheel | Before each stop, a short spin lands on the next category (skipped with reduced motion) |
| B17 | **Missed tiles come back on a schedule** | Duolingo (practice retention +9.5%) | "To practise" brings a missed tile back 1, 3 and 7 days later until you've got it right twice |
| B18 | **Unmet cards in every mode** | Round 26's album | Past 80% of an album, the cards you haven't met come up more often in Rush too (today only in Rank) |
| B19 | **Play your earlier game again** | Kahoot | From History, replay a game's exact tiles against your old score |

#### B-5. Difficulty and fairness (all modes)

| # | Upgrade | From | Instructions |
|---|---|---|---|
| B20 | **Difficulty that adapts** (his pick) | Pelánek's Elo for adaptive practice | Once a card has about 100 answers (B0), rate its difficulty per region; deal Easy, Medium and Hard from those ratings; after two runs well below your best, the next starts a step easier. Never in shared games or today's puzzle |
| B21 | **Fair spacing for size categories** | Moyer's distance effect | On Easy the first pairs are about 3× apart, on Medium about 1.5×, by ratio, not by places |

#### B-6. Playing with friends

| # | Upgrade | From | Instructions |
|---|---|---|---|
| B22 | **Last one standing** (rooms) | GeoGuessr Battle Royale, HQ Trivia | Everyone gets the same pair at the same time, three hearts each; the last one standing wins. Players who are out keep answering and can still finish second (Trivia Murder Party) |
| B23 | **Hitster rules** (rooms) | Hitster (8 to 10 million copies; the Netherlands' best-selling game in 2023 and 2024) | Each player builds their own line; a wrong tile vanishes; first to 10 wins; you may "steal" a tile a friend misplaced by placing it right in your line |
| B24 | **A duel with two bars** (two players) | GeoGuessr Duels, chess.com Puzzle Battle | Each player has a bar; each wrong answer, or being slower on the same pair, takes some off; first bar to empty loses |
| B25 | **Game night** (rooms) | The Price Is Right's rotating games | One room, five short rounds in different formats (Rush, Rank, Fastest Finger, Last one standing...) on the same tiles, one total |
| B26 | **Record per friend** (his pick) | Quizduell | "You 4 · Riya 3" on Friends and on every challenge result (D1) |
| B27 | **See where you split** | GeoGuessr's challenge results | A challenge's results show both players' answers tile by tile, the ones you disagreed on first |
| B28 | **Know me: make yours** | Friendship quizzes | After answering a friend's Know me, "Make yours" builds your own and sends it back to them |
| B29 | **Call it: brackets** | ESPN's Tournament Challenge (26.6M brackets in 2026) | Call a knockout in advance (Champions League knockouts, the IPL playoffs, Wimbledon); points per round |
| B30 | **Call it: more points for a brave call** | Immaculate Grid's rarity score | A right call that few friends made scores more |

#### B-7. New ways to play (each needs his yes at STOP 2)

Ranked by fit. Each is a format a lot of people already know; none needs strangers.

| # | New way to play | From | How it plays in Skala | Solo or friends | Fit |
|---|---|---|---|---|---|
| N1 | **Fastest Finger** | KBC's and Millionaire's "Fastest Finger First"; Kahoot's ordering questions (12 billion+ players); The Price Is Right's "Easy as 1-2-3" | Four tiles at once: drag them into order as fast as you can. Exact order scores; time breaks ties. A run is ten sets; also a round in rooms and in Game night (B25) | Both | **Best fit**: the best-known ordering format there is, and in India the most famous quiz format of all. The name is settled at the mockup: "Fastest Finger First" belongs to the Millionaire format, so a plain name may be safer |
| N2 | **Friend match** | Quizduell (1M to 4M users in two months), Trivia Crack | A match with one friend over a few days: you take turns, three short rounds each in categories you alternate choosing; a notification when it's your turn; the record per friend (B26) keeps the score | Friends, async | **Strong**: the challenge link grown into a match; no one has to be online at the same time |
| N3 | **Survival** | chess.com Puzzle Rush | Rush without the clock; the third wrong answer ends it (B6) | Solo | **Strong**, and small: lives inside Rush's sheet |
| N4 | **Last one standing** | GeoGuessr Battle Royale | B22, as a room format | Friends, live | **Good** when friends are online |
| N5 | **Party screen** | Kahoot, Jackbox (about 200M players by 2020), GeoGuessr Party | The room's board on a TV or computer; everyone answers on their own phone; made for family evenings and classrooms | Friends, live | **Good**, the largest build |
| N6 | **Real or fake** | Jackbox's Fibbage | Friends see a tile and type a fake number; everyone then spots the real one among them; points for spotting it and for fooling friends | Friends, live | **Good fun**, more to explain |
| N7 | **Groups** | NYT Connections (3.3 billion plays in 2024) | Sixteen tiles: sort them into four groups, smallest to largest | Solo | **Possible**: the grid is familiar, sorting by size within it is new |
| N8 | **A sports daily** | NYT's sports editions | A second daily puzzle for sport fans | Solo | **Possible**: close to his "never a fan pack as today's puzzle" rule |

**Left out, with reasons:** the closest-guess slider (he passed on it, 26 Nov; the research ranks it the strongest new
format, so ask once more only if he wants); teams and public tournaments (he passed); random opponents (strangers);
Hitster's skip and buy tokens (lifelines); co-op modes (close to teams).

**How each new way to play is built (instructions):** its own sheet entry next to Rush and Rank with one line in his
standard words; the same card and path components; a share card and a link preview (`api/preview.js`); a `round27_modes`
check part with planted mistakes; counts per mode (E4); every line through the translation batch; rooms reuse
`src/friends.js` (live) and the server's room functions; Friend match needs new tables and functions (turns, a 72-hour
limit) and a notification on your turn; Party screen needs a TV page (`/tv`) that shows the room and a join code.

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
| E4 | **Counts that can judge this round** | Plays by region and country, single answers per card (B0), share rate per end-screen wording, pictures and album use, Rush medals, theme weeks; on the analytics page |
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
4. **Gameplay (his note of 26 Nov):** every mode upgraded and new ways to play where they fit (Tier B); which new ways to
   play (N1 to N8) get built is his pick at STOP 2, from mockups.
5. **The old tiles stay:** the six alcohol tiles in Year founded, "Shree Hanuman Chalisa" and the Lotus Temple (his
   "Keep all of them").

## 9b. His picks at STOP 2 (26 Nov, two question batches; the canvas https://claude.ai/artifact/9E2P2HiJA5Xg5k8hdH54m4)

1. **Look: C · Big Picture.** Photos lead: full-bleed photos, poster numbers (Anton) over Inter, black pills on white,
   Rush's two cards side by side, the end screen on the winning card's photo. Light by default stays (the page is white;
   the photo end screen is a photo, not a dark theme).
2. **New ways to play: my call, single player only.** His words: "I don't need any new matches with other
   people/friends. We need to bring users that play as a single player first. Once the game has a lot of people active
   then we will work on more friend and social modes ... implement as many as you think is best - we need to focus on
   bringing users who play this game regularly". Built: N1 Fastest Finger (his name pick), N3 Survival, N7 Groups (as a
   way to play, not a daily), and N6 made solo ("spot the real number": the game makes the fakes). Parked until many
   players are active: N2 Friend match, N4 Last one standing, N5 Party screen, B5, B22 to B25, B27 to B30.
3. **No extra dailies** (World Tour daily, sports daily, Groups daily: all no). His words: "what will bring back people is
   genuinely engaging and thrilling gameplay. The fact that the user learns something. If it is genuinely relevant for the
   players. If the games are fun." Every piece of this round is judged by that.
4. **Photos on category cards: yes** (reverses his 7 Nov "a category card is its name and a drawing"; the drawing stays
   where a category has no photo). **Record per friend: yes** (B26/D1; on friend games that already exist).
5. **Indian film stars' photos: go ahead now** (his call; he takes the personality-rights risk, no lawyer's read).
6. **Go live:** he moves his LinkedIn post until Round 27 is live, so pictures switch on with Round 27's release rather
   than on 2 Dec.

## 10. Order and size

| Stage | What | Rough size |
|---|---|---|
| 0 | Picture licences | Half a day, before 2 Dec |
| 1 | Research and mockups | About a day, then STOP 2 |
| 2 | Tiers A to E | The largest round yet: A and B first, then C, D and E |
| 3 | End of the round | About a day (translations, mistakes, simulations, release) |

## 11. Build log (newest last; the truth for what is done)

- **26 Nov, groundwork (a850fd1):** six regions (au, br, latam, jp, kr, id) and their currencies in the engine.
- **Big Picture stages 1 and 2 (8bde3cf and the commit after):** `src/picture.css` (loaded last) sets the tokens and
  restyles; Inter + Anton + Noto Sans Devanagari (Hindi only, never pre-cached); Rush's photo cards side by side (3:4),
  the number in Anton, ring + tick/cross, the answered pair sliding out (A4); Rank as a ladder of photo strips (one
  column, `this.bigPicture`), the fact under its strip, a shake before a wrong tile hops (A5; the count-up already
  existed); today's puzzle a dark hero with its three tiles as photos; category cards with a cover photo (build: `cv`,
  the region's best-known thing with a photo); end panels open on the best photo with the score as a poster; flat cards;
  white page at every difficulty (difficulty = bars + word). `tools/look.py` photographs chosen screens with pictures on.
- **Content merge:** 42 new categories (Australia 3, Brazil 4, Latin America 2 + Mexico 2, Japan 3 of 4 (cities wait
  for facts), Korea 4, Indonesia 4, US 3, Canada 2, Europe's prices 6 + brands 5 + mountains, India: airports, ISRO,
  states) = 129; 26 cards added and 638 changed by patches (a fact on every card; official YouTube ids on 367 music
  cards). Decisions: a category shown in one place deals by that place's own rating (`known` = it), and its Hard is the
  closest calls (no minimum of obscure tiles; scripts/check-decks.mjs); prices show shelf prices (sig 4, compact from
  1M); Bend It Like Beckham dropped (its page gives $76.6M and $92.2M, four films between); Lag Jaa Gale's video dropped
  (not the counted video). Budgets: rankup.css 190 KB, decks.json 3.2 MB (E1 to load only your places' categories).
- **Pictures:** a helper (own worktree) is remaking every picture at 320 px with its average colour
  (`data/pics/colours.json`, used as `card.pic`) and adding famous people (his yes, Indian film stars included) and
  things (clubs' grounds, buildings, prices' objects).
- **Ways to play (79d30a0 and after), all alone (his rule):** `src/modes.js` adds Survival (Rush with three hearts, in
  more.js `tot` with `surv`), Fastest Finger (four strips, tap in order, lock it in, ten sets, a clock), Groups (sixteen
  photo tiles, four bands, four mistakes, a Connections-style share grid) and Real or fake (one tile, four numbers that
  are other tiles' real numbers, a fact and what the wrong one was). Links: `ff=`, `grp=`, `real=`, `surv=1`. The sheet
  shows six ways (Rush across the top, five in two columns); today's puzzle offers Rush and Rank only. History, Review,
  "other mode" and New tags (two weeks from 28 Nov) know the new ways.
- **Rush upgrades:** medals (Easy 12/18/24, Medium 10/15/20, Hard 8/12/16) on category cards and a track on the end
  panel; winner stays on Easy (alone); race your best run (a pill: seconds ahead or behind your best at the same count,
  the best run's splits kept as `rush2:ghost:`); first five pairs at least 3x apart on Easy, 1.5x on Medium (size
  categories); after two runs under half your best, the next starts easier (B20, personal part).
- **B0 + A6 + B1/B9:** migration `20261127000000_round27_answers.sql` (tables `answers`, `results`; `count_game`,
  `game_standing`, `card_stats`; 90 days; consent as play counts). The end panel adds "Equal or better than X% of
  today's players" (5+ players, 50%+ only); Review shows "N% of players get this right" once a tile has 20 answers.
  The privacy page lists it. Needs the migration run on Supabase at release (`supabase db push`).
- **Learning:** missed tiles come back after 1, 3 and 7 days and leave To practise after two rights (Rank, Rush, Real or
  fake); Rush deals due tiles and, past 80% of the album, unmet ones.
- **Badges (D2)** on You: 7/30/100-day streaks, a perfect puzzle, a full album, first gold (Rank, Rush), 10/10 Fastest
  Finger, Groups with no mistakes, five friends. **Names on results (D3)** in Rush and the new modes' shares.
- **Music (C7):** "Play the video" (official video, youtube-nocookie, loaded on tap, channel credited) on tile details,
  Review and Real or fake; privacy page names YouTube; "No ads of our own" (privacy page, store text).
- **Renamed** (the translation batch must translate the new names): bollywoodyears "Indian films by year", stadiums
  "Venue capacity". A7: a broken streak that can come back leads with "Bring your N-day streak back".
- **Not built, with reasons:** B7 (three cards on Hard: side by side is too narrow on a phone), B10 (needs tiles measured
  two ways), B14 (no dependable 2027 event dates; a wrong date is worse than none), B16 (World Tour has 2 games a month),
  B19 (low value next to the rest), E1 (loading only your places' categories: a loading change too risky this round;
  decks.json is 600 KB zipped), E2/E6 (no iPhone build here; pictures stay on the website). D1 already exists for rooms
  (Friends and the two-player end); challenge links carry no name, so no record per friend there.
- **Translations (r27):** every language translated and second-read by a different reader (docs/translation/BRIEF-R27.md,
  BRIEF-R27-SECOND-READ.md): Chinese 7 fixes, Indonesian 42, Russian 29, Japanese 7, Turkish 6, Italian 36, German 19, Dutch
  30, Korean 21, Portuguese 42, Hindi 21 (Spanish and French last). **Hindi is new** (E5): the whole interface, every
  category's own words and sentences, ordinals said its way; tiles keep their English names (the to-do skips them for
  "hi"). Fastest Finger in each language: the local name of the Millionaire round where one exists (German
  "Auswahlrunde", Japanese 早押し並べ替え), else a plain local name (Chinese 拼手速, Russian «Кто быстрее», Korean 스피드 줄
  세우기) or "Fastest Finger". Found by translators and fixed in English: brandsnl holds Belgian brands ("Brands from the
  Netherlands and Belgium"); Iguazu is about 275 waterfalls (the Foz do Iguaçu page's 257 is a typo).
- **Fairness kept for challenge links:** Rush's practice picks draw their own numbers and start after the third pair;
  winner stays and the easier start travel in the link (`ws=1`, `ez=1`), so a friend gets the same start.
- **Colours:** no two categories share a window colour in any region (checked for 20 places); every new category has
  its sibling's drawing. **Pictures:** 2,987 merged; a second helper (worktree rankup-pics2, branch pics2) is adding the
  new categories' pictures.
- **Translations finished:** Spanish (37 fixes on second read), French (20); a top-up (r27b) gave the new categories a
  question in every language, Cities of Japan in Japanese and Hindi's last names (second read: 3 fixes). Nothing pending;
  125 of 125 unit tests. Three Japanese city facts corrected in English after a translator's doubt (Hakodate opened with
  Shimoda in 1854; Hasegawa is in Yaizu; the sheep holds its alphorn).
- **Pictures for the new categories (pics2):** 1,155 more (38 of 43 categories; TV shows never: posters and stills aren't
  free), 366 turned down by eye: 4,142 pictures, covers on 102 of 130 categories. Not taken: 21 Korean photos under the
  Korean government's open licence (Type 1, attribution): the picture rule lists PD, CC0, CC BY and CC BY-SA only.
- **Found by the checks and fixed:** white words on light category colours (2.4:1) now on a darkened colour (4.5:1+);
  on a long drag the ladder squeezes to slim one-line strips 30 apart (every number in view); on a computer the held
  strip's real edge decides "over the path"; a friend's challenge deals the same first pair (practice picks have their
  own numbers; winner stays and the easier start travel in the link). Checks rewritten for his new rulings (white pages,
  six ways, the verdict as a ring, two rights to leave To practise, a fact on every tile).
- **Deploy size:** the upload would be ~120 MB (pictures 57); `.vercelignore` now leaves out dist/ (the build makes it
  afresh: proved by building from nothing, the same game code) and i18n/todo/: ~70 MB.
- **Simulations (every screen in all 14 languages at 7 widths, test/sweep.py; every tile name and number in every
  language at 7 widths, test/fitlangs.py), and what they found, fixed:** the friend room offered all six ways (now Rush and
  Rank only, his rule; a check holds it to two, and a planted mistake proves the check); tile numbers' tops cut by a tight
  line height; German names hyphenated on Rush cards (a long word now gets smaller, never broken); the streak number's last
  digit clipped and each digit's shadow drawn as a dark box (the digits clip only above and below now, one shadow for the
  whole number); 24 long English names cut in the tray on a 320 phone since Big Picture's bigger type (English now takes
  two lines there, as every other language does; the suite's small-phone exemption is gone). Read as noise, with the
  reason: the tab bar over scrolled content, cards caught mid-slide (all-topics at 320 settles at 308 of 320), the fire's
  drawing wider than its tap box. fitlangs.py now plays Height (Price isn't shown everywhere) and measures Hindi too.
- **Pictures on with the release (his STOP 2 pick 6):** `PICS_FROM` is now 26 Nov, so everyone gets pictures from this
  release (he moved his post). round26_pics reads the date from the code; its planted mistake is now "pictures never come
  on by themselves" (caught). The final full runs are made with pictures on, as players will see it.
- **Final checks (pictures on, as players will see it):** main suite 2,754 of 2,755 (the one, round10, measured a drawn
  card's icon on a category that now shows a photo: it measures a category without a cover now, 36 of 36 alone); phone
  suite 2,200 of 2,209: three were the practice checks reading the last game's hand under load (they wait for the new deal
  now) and six were rules written for the drawings (Rush cards alike, white frames), which now run with Pictures off; both
  parts rerun clean. Planted mistakes: 217 of 217 over the round, and round10's three again after its change. Unit tests
  125 of 125. Pictures: `tools/pics.py verify` re-read all 4,142 on Commons, nothing to look at. Store pictures remade
  (with pictures on, never a celebrity's face: the tool shows a day whose puzzle isn't about people); Desktop store
  text updated (six ways, "No ads of our own", the Play ads question noted for him). Android bundle rebuilt and signed.
- **LIVE (26 Nov, evening):** main at ee2f576 (fast-forward from viral, pushed; GitHub tests green); the database migration
  applied with `npx supabase db push --remote` (its functions answer); deployed with `vercel deploy --prod --archive=tgz`
  (the plain upload of ~4,000 picture files aborted twice; one archive went through) on playskala.vercel.app and
  triviw.vercel.app; `test/live.py` all good (its Rush check moved to the ring verdict); pictures on for everyone. Android
  bundle on the Desktop (signed, this build); the iPhone project synced. Store pictures and text on the Desktop.
