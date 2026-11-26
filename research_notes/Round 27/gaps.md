# Skala: what the research recommended that is not built (as of 26 Nov 2026, commit 1661748)

Sources read in full: `research_notes/Round 26/` (gameplay_ux, pictures_audio, india_content, europe_content,
comparability_audit_a, comparability_audit_b) and `reports/` (How trivia wins casual players, Triviw categories and
trends, What made games go viral). What is built was read from ROUND19.md to ROUND26.md and then **checked in the code
and the deck files**, not taken from the round notes alone. Wherever the round notes and the code disagree, this file
says so.

Short names for sources: **GUX** = gameplay_ux.md, **PIC** = pictures_audio.md, **IND** = india_content.md,
**EUR** = europe_content.md, **AUD-A / AUD-B** = the two comparability audits, **CAS** = How trivia wins casual
players, **CAT** = Triviw categories and trends, **VIR** = What made games go viral.

Status words: **NOT BUILT**, **PARTLY BUILT** (what is missing is named), **REJECTED** (where). Items listed in ROUND26's
"Tier 3: needs him, or a later round" are **NOT BUILT (deferred)**. They were put off, not refused, and several of them need his ruling.

## Three things the round notes say are built that the code does not have

1. **The kind comparison line** (R26 Tier 1 #11: "Equal or better than 72%… when it's 50% or more"). The code still has Round 9's
   line, "Better than X% of today's players", shown from 40% and only for today's puzzle played as Rank on Medium
   (`src/ui.js` 3322, 3396–3417; the share's `usual` check at 3422). There is no line at all for Rush, the main mode, or for solo games.
2. **Rank's count-up as a tile lands, and a shake before a wrong tile hops** (R26 Tier 1 #10). Neither is in the code. The table "What
   each piece became" leaves #10 out without saying so. The only shake is Round 4's whole-board flinch
   (`src/rankup.css` 220–222).
3. **"The answered pair slides out as the next slides in"** (R26 #9). Only the slide-in exists (`.ru-x-pair.come`,
   `src/more.css` 1074). `xScreen` still rebuilds the whole Rush screen for every pair (`src/more.js` 99–109,
   `replaceChildren`).

---

## (A) UI/UX and visual design

- **A1. Rank: the number counts up as the tile lands (≤ 400 ms, stops with a click)**
  Source: GUX §2.6, §2.9 "For Rank", §8 #1.13. **NOT BUILT** (planned as R26 #10, no code).
  Why it matters: The Higher Lower Game counts up on purpose to build anticipation. In Kao 2024 (n = 1,699), curiosity at uncertain success was the best predictor of
  enjoyment and the only predictor of how long people chose to play.
- **A2. Rank: the wrong tile shakes for about 150 ms before it hops**
  Source: GUX §2.9. **PARTLY BUILT**: the whole board flinches (Round 4). The tile itself doesn't shake before its hop.
  Why it matters: a shake is the familiar "wrong" signal (Wordle, Connections), and it moves the thing that was touched.
- **A3. Rush redraws only the cards: build the next pair during the hold, slide the answered pair out as the next slides in**
  Source: GUX §2.9 (row "At 250 or 700 ms"), §6.6, §8 #1.2 and #1.15. **PARTLY BUILT**: the slide-in (170 ms), the
  row of ticks and the last pair's numbers are built. The whole screen is still rebuilt for every pair, and the answered pair doesn't slide out.
  Why it matters: the attentional blink covers 180–450 ms. A tap must answer within 200 ms (INP) on a budget phone about 9× slower
  per core than an iPhone, and 57% of Indian phones cost under $200 (IDC 2025).
- **A4. Rush numbers pop and settle by 120–150 ms; the picked card dips 2–3 px and springs back**
  Source: GUX §2.9 (row "0–150 ms"). **PARTLY BUILT**: the number's pop is still 300 ms (`ru-val-in`, `src/more.css` ~181).
  The dip happens only through `:active`.
  Why it matters: Rush is a race. The research says to "pop and settle within 150 ms" and keep slow count-ups for Rank.
- **A5. Cards you can read at a glance in Rush: names of 20 characters or fewer, a 2–4-word tag before the tap, the full detail after the reveal**
  Source: GUX §3.2, §3.6 #3, §8 #1.6 (its top 10, #3). **NOT BUILT (deferred, R26 Tier 3 "2–4-word tags")**.
  Today 746 of 5,753 labels run over 20 characters, a card has a median of 8 words (about 16 a pair), and no card has a `tag` field.
  Why it matters: 16 words take about 4 s at 238 words a minute, against a 1–2 s decision. Netflix's rule is at most 20 characters a second, and 14% of
  adults read below an 11-year-old's level.
- **A6. Small free art for cards with no photo: flags for countries; Noto or Fluent emoji and icons for things; monogram tiles**
  Source: GUX §3.6 #1, §8 #1.7; PIC §1.3, §2.7, §2.8. **NOT BUILT**: All-time Olympic medals (71 cards), Men's World Cup
  goals (42) and tourism (64) have no pictures, and no card falls back to an icon.
  Why it matters: pictures speed size comparisons by about 187 ms (Paivio). Lindner found that pictures of the item itself
  raise scores and pleasure. Flags cover 236 cards at 100% for about 0.3 MB.
- **A7. Finish PIC's "wave 1" of photos: clubs shown by their home ground (114 of 118 clubs have a photo), building photos for
  Year founded (about 28), old books (46), Birth years for people who died before 1956 (19), and the things in How long it lasts and the Price decks**
  Source: PIC §1.1, §1.3. **PARTLY BUILT**: 2,013 pictures on 36 decks (35% of 5,753 cards). These decks have none:
  clubsfounded, clubfollowers, founded, books, birthdays, duration, price, pricesde, priceses, pricesgb and pricein. The `DECKS` list in
  `tools/pics.py` leaves them out.
  Why it matters: PIC measured about 1,790 cards (48%) as usable at low risk. Round 21's stadium pattern for clubs is already proven in Call it.
- **A8. Pictures where they help most: Review, the fact sheet, the tiles on Rank's path, and category cards ("pictures lead the category cards")**
  Source: PIC §3.1; GUX §6.1, §8 #2.13. **PARTLY BUILT**: pictures show only on Rush cards, on Rank's tile in hand and in the
  album (`this.pic(` in `src/more.js` 286, `src/ui.js` 1147 and 2807).
  Why it matters: Netflix artwork takes 82% of attention while browsing, about 1.8 s a title, and Puzzmo leads with thumbnails.
- **A9. A picture's credit one tap from the picture ("Photo: author · licence · cropped")**
  Source: PIC §2.5. **NOT BUILT**: credits exist only under Settings → Picture credits, and nothing says "cropped" (see F4).
  Why it matters: the licence asks for a credit "reasonable to the medium", and Round 21's Call it set the one-tap pattern.
- **A10. A slow picture never leaves a blank square: show each picture's average colour first and fade the picture in; preload the next 2–3 cards' pictures**
  Source: PIC §3.6. **NOT BUILT**: the box is a flat grey (`.ru-pic`) and there is no preload code.
  Why it matters: India's slowest quarter of connections runs at 6.2 Mbps. Pictures go live for everyone on 2 Dec.
- **A11. Pictures offline in the app, and the starter decks' pictures inside the app (PIC's option C, 3–5 MB)**
  Source: PIC §3.4–3.5. **PARTLY BUILT**: the web keeps pictures in their own cache (`skala-pics`, `src/sw.js` 30). The app
  loads them from playskala.vercel.app with no Filesystem or `caches` store, so it has none offline, and no deck's pictures are inside the app.
  Why it matters: over half of Indian Android users had no Wi-Fi (Google, 2017), and the app is meant to play offline.
- **A12. Home refinements: a "Keep going" row ordered by what you're likely to come back to, and a "This week" row only when there is a live theme**
  Source: GUX §6.1, §8 #2.13 (he asked for a mockup first). **NOT BUILT** (Continue for an unfinished game exists; nothing ranks the row).
  Why it matters: Netflix members lose interest after 60–90 s and 10–20 titles, and Continue Watching is ranked on its own.
- **A13. A "Most played today" shelf once there is enough play**
  Source: CAT "The big Play button…". **NOT BUILT**. Why it matters: it follows Sporcle's popular-today shelf, and the per-category counts it needs already exist.
- **A14. The album: "38 of 60" with your pictures on the category cards; unmet cards dealt more often past 80% in every mode**
  Source: GUX §4.3, §8 #2.3. **PARTLY BUILT**: the count shows on the category's sheet, not on its card, and the past-80% boost
  works only in Rank (`albumUnmet` is used only at `src/ui.js` 1723; Rush's `pair()` ignores it).
  Why it matters: endowed progress raised completion from 19% to 34% (Nunes & Drèze), and the goal gradient speeds people up near the end.
- **A15. To scale in Review: for size categories, the two pictures shown at their true relative size**
  Source: GUX §8 #3.7. **NOT BUILT** (not in any R26 tier). Why it matters: it shows the surprise of the real number (Paivio).
- **A16. A Sunday recap card for WhatsApp Status, 9:16: your week, best Rush, favourite topic, the kind comparison**
  Source: GUX §7.7 #4, §8 #2.10. **PARTLY BUILT**: History's "My week" picture (1080×1350: games played, % placed right, most played)
  has no best Rush and no comparison, isn't 9:16, and nothing prompts it on Sundays. **Deferred (Tier 3)**.
  Why it matters: Wrapped 2025 drew 500M+ shares on day one (+41%) in the year it added identity features, and 1.5B people a day use the Updates tab.
- **A17. Rename "Stadium capacity" to "Venue capacity", or move the theatres out**
  Source: AUD-B "stadiums". **NOT BUILT**: the deck has about 30 theatres, opera houses, halls and tennis courts and sits in the
  football pack. Why it matters: the name doesn't describe a third of its cards.
- **A18. Rename the "Bollywood" decks (for example "Indian film stars on Instagram")**
  Source: AUD-A "bollywoodstars", "bollywoodviews". **PARTLY BUILT**: the films deck's scope says "Indian films, mostly in Hindi". The
  stars deck still includes Allu Arjun, Prabhas, Yash, Suriya and Nani under "Bollywood".
  Why it matters: it mislabels the South Indian stars for South Indian players.
- **A19. Call Speed's property "Speed", not "Top speed"**
  Source: AUD-B "speed". **PARTLY BUILT**: the scope now reads "The fastest each one goes"; the property is unchanged. Minor.

## (B) Gameplay and modes

- **B1. Theme weeks tied to real events (IPL auction, Champions League final, Oscars, Diwali sweets): today's puzzles, a "This week" row and Call it on one theme**
  Source: GUX §0 (its top 10, #7), §4 table, §8 #2.2; CAT ("a short limited-time row around events"). **NOT BUILT, and in
  no R26 tier**: the only event day is 25 Dec (`EVENT_DAYS`, `src/engine.js` 528).
  Why it matters: NYT ran a Sports Edition and a World Cup Connections. 45.8% of the top-100 grossing US iOS games run events, against 15.5%
  outside it. Pokémon GO's Halloween raised revenue 133%. Kahoot's top quizzes in Oct–Dec 2017 were all seasonal.
- **B2. Themes inside a category: Bundesliga, Premier League, LaLiga, Serie A, Ligue 1 and Eredivisie grounds; Islands of Britain and Ireland, Spain's and Italy's islands;
  Marvel-only box office; fast-food calories**
  Source: EUR §1 #1, §2 (the country picks); CAT ("themes inside a deck"). **NOT BUILT**: `theme: true` in a deck file only
  lowers its minimum number of cards (`scripts/check-decks.mjs` 26). Nothing selects part of a deck.
  Why it matters: QuizUp found "very specific topics" drive engagement. "Marvel Cinematic Universe: Oldest to Newest" has 7.3M Sporcle plays, and
  Football grounds of Europe is the closest thing Germany or the UK has to their own league.
- **B3. Ratio checks for size categories: early pairs about 3× apart on Easy and 1.5× on Medium, not only by places**
  Source: GUX §5.2 #2. **PARTLY BUILT**: Rush still measures distance in places (`apart()`, `src/more.js` 225). R26's
  `gap` only stops coin flips. Why it matters: the distance effect, where time falls with the log of the size difference
  (Moyer 1973). The thresholds are the research's own guess, to tune.
- **B4. Quiet easing for a struggling player: after two runs well below your best, the next starts a step further apart, never in shared games**
  Source: GUX §5.2 #4, §8 #2.11; CAS ("easier questions after bad answers"). **NOT BUILT (deferred, Tier 3)**.
  Why it matters: Ascarza: +2.7 points of next-day return; Papoušek: the middle player's answers rose from 21 to 28.
- **B5. Chain dealing on Easy Rush (The Higher Lower Game's carried card)**
  Source: GUX §4.1, §8 #2.6. **NOT BUILT (deferred, Tier 3; changes how Rush feels)**.
  Why it matters: Higher Lower claims 500M+ plays. Seeding (Brown & Siegler): one known number makes the next guess knowable.
- **B6. A closest-guess day: once a week today's puzzle is eight slider cards on a log scale, scored by closeness**
  Source: GUX §0 (top 10, #10), §4.2, §8 #2.5; CAS ("Does being close count?"). **NOT BUILT (deferred, Tier 3; touches his "two modes")**.
  Why it matters: it is the Hitster tester's own ask. Bigger targets brought 34% more play (Lomas), and GeoGuessr had 40M accounts by 2022.
- **B7. Medals for Rush per category (for example on Medium: bronze 10, silver 15, gold 20 right)**
  Source: GUX §0 (top 10, #8), §6.4, §8 #2.4. **NOT BUILT (deferred, Tier 3; it would reverse "only classic games give medals")**.
  Why it matters: Rush has been the main mode since Round 23 and has no per-category goal. Goal gradient: purchases came 20% closer together near a reward.
- **B8. Each card's difficulty per region learned from real play (Elo, about 100 players a card)**
  Source: GUX §5.2 #6, §8 #2.14; CAS (Pelánek 2016). **NOT BUILT (deferred, Tier 3)**, and the data isn't being collected:
  `count_event` stores mode, category and tile count, not single answers (`src/more.js` 1819).
  Why it matters: every rating today is judgement, and Pelánek found people from different backgrounds need their own model.
- **B9. A "foothold" rating: can a player reason about this number, apart from whether they've heard of the thing?**
  Source: CAS ("What makes a good first card?", the conclusion). **NOT BUILT**.
  Why it matters: hearing of a thing and having a feel for its number are separate. Weight and Price give a foothold; Melting point and
  Water footprint don't. CAS calls this the real cause of "couldn't crack it / boring".
- **B10. A ghost of your best run (a tick on Rush's clock bar)**. Source: GUX §8 #3.5. **NOT BUILT (Tier 3)**. Why it matters: racing ghosts.
- **B11. A golden card (+5 s, rare), as a test only**. Source: GUX §8 #3.6. **NOT BUILT** (in no R26 tier). Why it matters: low;
  Andersen found optional rewards cut play.
- **B12. Teams in rooms; a 10-minute live tournament for friends (Arena)**. Source: GUX §8 #3.2–3.3. **NOT BUILT (Tier 3)**.
  Why it matters: Monopoly GO partner events lifted daily time over 60%, but these need friends online at the same time.
- **B13. Map rounds ("where is it?")**. Source: GUX §8 #3.8. **NOT BUILT (Tier 3)**. Only as a theme-week twist.
- **B14. Music: cards with sound under a paid licence; meanwhile a credited performer photo on song cards**
  Source: GUX §3.4, §8 #3.1; PIC §1.3, §5. **NOT BUILT** (sound needs a licence; the photo is "wave 2", living people, which needs his yes).
  Why it matters: Hitster scans about 1.6M cards a day, and Heardle peaked at 69M visits a month. Every free preview service bars games.
- **B15. Something a player who knows nothing can lean on: the crowd ("62% picked this"), a bot to practise against**
  Source: CAS (the six decisions). **NOT BUILT**; the research leaves it open. Why it matters: Power of 10 and Wits & Wagers
  use the crowd; Matiks uses bots.

## (C) Content and categories

- **C1. India: categories the research ranked that weren't built**
  Source: IND §1 (#10–#16). **NOT BUILT**:
  - Indian airports by passengers (#10, verdict "Build", fit 5): AAI FY 2025–26, 8,052 to 7.87 crore
  - ISRO missions by year (#12, a theme of 20+)
  - States and union territories by area or 2011 population (#13, a theme; leave out J&K and Ladakh)
  - Rain in a year (#14, IMD 1991–2020, "later")
  - Indian rivers by length (#15, "later, after fixing disputes")
  - Indian languages by speakers (#16, "later, with care")

  (Built: car and bike prices, cities, How tall: India, brands, Price in India, landmarks, TV episodes, hill stations, trains,
  wickets, plus Tamil, Telugu, Marathi, Bengali and Kannada TV shows.)
- **C2. India: tiles still missing in the categories everyone has**
  Source: IND §3 table. **PARTLY BUILT**: many were added. Still under 12 tiles India knows well (`kr.in = 1`) in decks shown in India:
  Stadium capacity 9, Tennis prize money 8, Net worth 8, Depth 10, Transfers 5, Video games 5, Football clubs on Instagram 3 and Clubs by
  year founded 3. The suggested items still missing:
  - Calories: packaged Indian foods per 100 g (Haldiram's bhujia, Kurkure, Maggi, Amul butter); only Parle-G is there, still from a UK shop's page
  - Sugar: Frooti, Rasna, Bournvita
  - Temperature: Phalodi 51 °C, a Dras winter night
  - How long it lasts: more Bollywood film lengths and train journeys (only Lagaan and the Vande Bharat)

  Why it matters: below 12 known tiles, Easy deals Medium and Hard tiles (`poolOf`, `src/more.js` 216). That is the tester's complaint, softened, not removed.
- **C3. Europe: categories and structure not built**
  Source: EUR §1 (#15–#18), §2, §3 design note 2, §6. **NOT BUILT**:
  - Mountains of Europe (#15; the Alps and Tour de France climbs for DE, FR and IT), Museums (#16), Tunnels (#17), F1 circuits (#18, a theme)
  - The league-ground themes and island themes (B2)
  - **Prices for France, Italy, the Netherlands, Austria, Switzerland and Belgium.** Today these countries get **no Price category at all**:
    `price` shows for `us, w`, `pricesde` only for `de`, `priceses` for `es`, `pricesgb` for `gb`
  - The brands-by-year template for France, Italy, Spain, the UK and the Netherlands (only Germany and India have one)
  - **Familiarity by country** (de, uk, fr, es, it, nl on top of eu): `kr` has only in, eu and us (`src/engine.js` 234–255)
  - UK-rated cricket tiles (Lord's, Root, Cook, Stokes). The UK sees the cricket categories, but only 2 cricket-runs tiles and 10 wicket
    tiles are rated well known in Europe

  Why it matters: his rule was "If someone opens in Germany, German-related content… or Europe in general". Without country ratings, Bundesliga grounds count as
  "known everywhere in Europe" on Easy for a Spaniard.
- **C4. Europe: tiles still thin in decks shown in Europe**
  Source: EUR §3. **PARTLY BUILT**: tiles Europe knows well (`kr.eu = 1`): Stadium capacity 7 (3 before), F1 podiums 8,
  Game sales 4, Video games 11. Missing suggestions include Calories (pretzel, currywurst, stroopwafel, speculoos, Black
  Forest gateau), Temperature (a Finnish sauna) and Video games (Moorhuhn, The Settlers).
  Why it matters: this is the same fallback to the whole deck that brought Wrigley Field to Berlin.
- **C5. Decks from the categories report never built: most expensive paintings, anime episode counts, film runtimes,
  Steam peak players, restaurant chain locations, game consoles sold**
  Source: CAT "Add sport first" (the table's #10 and the six unopened ideas). **NOT BUILT**. Why it matters: lower;
  CAT advised "about ten good additions, not fifty", and the sport hole it named is filled.
- **C6. Content decisions still open with him**
  - 6 alcohol tiles in Year founded (Guinness, Corona, Stella Artois, Moët & Chandon, Weihenstephan Brewery, St. Peter
    Stiftskeller) against his "avoid alcohol" line. Source: EUR §3 ("founded" row), §6 #4. **NOT RESOLVED**.
  - "Shree Hanuman Chalisa" in Music videos and the Lotus Temple in Landmarks, against the religion rule. Source: IND decisions #4, §3.
    **NOT RESOLVED**.
- **C7. A refresh schedule that runs by itself**
  Source: IND §1.1, §1.2, §1.5, §1.11; EUR §1 #6; AUD-A (f1points, cricketruns); AUD-B (nbapoints, tennisprize). **PARTLY BUILT**:
  `decks/NOTES.md` 167–169 lists what to refresh. Nothing runs it (Call it has a launchd helper; the decks have none).
  Dates due:
  - Deutsche Post's stamp €0.95 → €1.15 and the UK bus fare cap, both 1 Jan 2027
  - F1 podiums after the season's last race in early December
  - Car and phone prices twice a year
  - Active cricket and NBA totals yearly
  - India's 2027 census (provisional results late 2027)

  Why it matters: dated prices go wrong on a known day.
- **C8. Bring decks/NOTES.md up to date for Calories and Caffeine**. Source: AUD-A ("calories", "caffeine"). **NOT BUILT**:
  line 88 still describes a "whole watermelon and whole cheese pizza"; line 135 still says "Caffeine Informer". Minor.
- **C9. `decks/tourism.json` sits outside `decks/index.json`** (64 cards, no region ratings). Source: PIC "Scope". **Not resolved**. Minor.

## (D) Social, sharing and virality

- **D1. The kind comparison line as specified: "Equal or better than X% of today's players" only when X ≥ 50, on end screens
  and shares, Rush included**
  Source: GUX §2.7, §7.4, §7.7 #1, §8 #1.11 (top 10, #6); VIR ("a line saying what share of today's players you beat").
  **PARTLY BUILT** (see the top of this file): Round 9's "Better than X%" from 40%, on today's puzzle in Rank at Medium only.
  Why it matters: Huber 2017 (n = 6,011): "equal or higher" was shared by 2.0%, "higher" by 1.5% and "lower" by 0.7%. People who expected to do
  badly went from 0.3% to 2.9%. Higher scorers share more (odds ×1.17 a point).
- **D2. Boards for WhatsApp groups: one link per group, members' daily results under names they type, a weekly winner, never a stranger**
  Source: GUX §0 (top 10, #9), §7.4, §7.7 #3, §8 #2.7; VIR ("one real group playing every day"). **NOT BUILT (deferred, Tier 3; needs server work)**.
  Why it matters: 94% of Indian WhatsApp users open it daily, a typical UK user is in about 10 groups of about 12, and Wordle groups built
  Trackdle and Discord bots to keep exactly this score.
- **D3. A friends' week in Rush (a board of friends' best runs that resets on Sunday; everyone else as a place number)**
  Source: GUX §8 #2.8. **NOT BUILT (Tier 3)**. Why it matters: Duolingo's leagues raised time spent 17%.
- **D4. A running record against each friend ("You 4 · Riya 3") on challenges and in Friends**
  Source: GUX §7.7 #5, §8 #2.9; VIR ("turn rematches into a running record"). **PARTLY BUILT**: Round 21's friend chips show
  a record from rooms ("You won 1 of 2"). Challenge links, the asynchronous duels, keep no record. **Tier 3**.
  Why it matters: Quizduell grew from 1M to 4M users in two months on friends' duels.
- **D5. A small set of badges (streak milestones, a perfect today's puzzle, a full album)**. Source: GUX §8 #3.4. **NOT BUILT (Tier 3)**.
  Why it matters: NYT and Duolingo both use badges, but there is a dip after each one and only about 20% of people respond.
- **D6. A game other people can perform on video: a built-in clip export; pitch many small creators**
  Source: VIR (the table's "Make Higher performable"). **PARTLY BUILT**: Film mode exists (Round 10). There is no clip export, and pitching
  creators is his to do. Why it matters: The Higher Lower Game went global through PewDiePie, and GeoGuessr had 220M TikTok views by March 2021.
- **D7. Labels on the result: a funny card for a bad score, and the player's name on the card**
  Source: VIR ("a named band, the player's name, and a separate funny card for a bad score"). **PARTLY BUILT**: "Perfect",
  "Excellent" and "Top N% today" for good scores. The comfort line for a bad day exists only on today's Rank. Today's share text and Rush shares carry no player name (`dailyShare`, `src/ui.js` ~3418).
  Why it matters: the Innocence Test, Immaculate Grid's rarity score and blunt verdict quizzes spread because of the label.
- **D8. Launch in order: friends, one group that already competes, LinkedIn, rough clips, small creators; watch next-day and day-7 return among 20–50
  friends first**
  Source: VIR (the table and "on sequence"). **PARTLY BUILT**: share links carry codes (Round 9) and the LinkedIn post is set for 1 Dec.
  Starting with one group and judging by return rate rather than reach are his to do. Why it matters: plan on each player bringing in 0.1–0.3 new
  ones. At 0.3, 500 first players settle at about 710.

## (E) Retention and progression

(B1 theme weeks, B4 quiet easing, B7 Rush medals, A14 the album, A16 the Sunday recap and D5 badges also belong here.)

- **E1. Progress that survives a new phone or a new address: Continue with Google switched on before the push**
  Source: VIR ("turn on sign-in and carry streaks over"). **PARTLY BUILT**: Round 21 built Google sign-in. It shows only once he switches
  it on at the server (`docs/GOOGLE-SIGNIN.md`, his 10-minute setup). I didn't confirm whether he has done it.
  Why it matters: Wordle's move to the Times brought reports of lost streaks.
- **E2. When a streak breaks, lead with the way back**
  Source: VIR (on the streak study). **PARTLY BUILT**: the screen's headline is still "Your streak ended", with "Bring it back"
  as the button (`src/more.js` 800–806). Why it matters: Silverman & Barasch found that showing an intact streak kept about 66% of people going, against 58% for a broken one.

## (F) Performance, accessibility and technical

- **F1. Picture licence hygiene before pictures go live on 2 Dec**
  Source: PIC §2.3, §2.4, §2.5, §4.4 #6, §6.5. **NOT BUILT**:
  - 30 pictures in `data/pics/credits.json` are credited as **GFDL only** (29 "GFDL 1.2", 1 "GFDL"). PIC: check each file page for a CC licence
    alongside, or reject it, because GFDL alone needs the full licence text with each use.
    R26's "Decisions" allowed GFDL, which reverses that advice.
  - The square crops are credited without "cropped". PIC treats a crop as an adaptation under BY-SA.
  - 825 credits are CC 3.0 or older, which have no automatic 30-day cure. PIC: "the credits must be complete from the first release that shows pictures".
  - There is no `/credits` web page for the store listing.
  - There is no takedown route: no `hidden` flag and no email on the Credits page.
  - `tools/pics.py` has no pass that re-reads every licence before a release (it has find, fetch, sheets, credits).

  Why it matters: `PICS_FROM = "2026-12-02"` (`src/ui.js` 1092) turns pictures on for everyone in 6 days.
- **F2. Measure tap-to-colour (under 100 ms) and INP (under 200 ms) for Rush on a Galaxy A-class phone or at 4–6× CPU slowdown**
  Source: GUX §6.6, §8 #1.15, §10. **NOT BUILT**: `test/play.py` 455 slows the CPU 8× only to check Rank's drag motion. Nothing times a Rush tap.
  Why it matters: the testers' missing green was a timing bug. Crashes above 1.09% or freezes above 0.47% can cut Play Store visibility.
- **F3. A real budget Android phone (3–4 GB, Android Go if possible) and a real iPhone or Safari**
  Source: PIC §3.6, §7; GUX §6.6. **NOT DONE**: every round from 19 to 26 lists "a real iPhone or Android phone" under "Not checked".
- **F4. The right vibration on the web and on Android**
  Source: GUX §2.4, §8 #1.4. **PARTLY BUILT**: the app now sends success and error (`src/native.js` 49–52). The web still plays
  [30, 40, 30] and [12, 30, 18] patterns where the research says 10–20 ms clicks. Whether Capacitor plays Android's `CONFIRM` and `REJECT` is unchecked (GUX §10).
- **F5. A one-time `wiki` field on the ~650 cards with no article link (their labels hit 31 disambiguation pages and 43 misses)**
  Source: PIC §2.1. **NOT BUILT**. Why it matters: A7 can't reach the remaining decks without it.
- **F6. Counts that can judge this round's bets**
  Source: GUX §10; CAS ("What will count as 'it worked'?"); CAT (per-category counts). **PARTLY BUILT**: the dashboard has
  games and average score per category, next-day "Came back", and a viral factor from share codes. Missing:
  - plays split by region or country (regional content is R26's heart)
  - single answers per card (needed for B8)
  - share rate under each end-screen wording
  - picture use before and after 2 Dec
  - album use

## (G) Anything else

- **G1. Watch real first games before building more**
  Source: CAS's conclusion ("until a handful of first games have been watched and counted by category…"); VIR's conclusion.
  **NOT DONE**: no session notes from watching players in the repo. Only written tester feedback (Christian, 20 Nov).
- **G2. A lawyer's read before photos of living people or flags of India**
  Source: PIC §7; GUX §10. **NOT DONE**. It covers Indian personality rights (Kriti Sanon, Nov 2026), the Emblems Act on the Indian flag, and French
  freedom of panorama for a free app.
- **G3. Vercel Hobby is for personal or non-commercial use. Move to Pro once Skala earns money.** Source: PIC §3.4. Noted for him; nothing to build.
- **G4. A licensed music-clip vendor (for example Feed.fm Clips), if a music mode is ever wanted.** Source: PIC §5. Not explored.

---

## REJECTED (brief)

- **A first game in one tap** (GUX §6.3, §8 #1.14): R26 "Decisions" (it would skip his Round 19 sheet). Note: a brand-new player's
  first 3 games are already on Easy (Round 9, `src/ui.js` 920–927).
- **Lifelines, hints, power-ups** (GUX "Not recommended"; CAS): his Round 2 ruling; R26 "Not doing".
- **Scratch or slow-zoom reveals; optional side goals inside a run; screen shake and full-screen flashes; count-ups in Rush;
  swipe to answer; music through preview APIs; an interests quiz at first launch; XP and levels; sudden death as the default for new
  players**: R26 "Not doing" (the research advised against them too).
- **Public leagues showing strangers' names**: his rule since Round 19, confirmed in Round 24 (friends by name, everyone else as a place).
- **A progress code or QR to move progress**: his Round 21 rejection ("I have never seen these").
- **A short domain before the push** (VIR): deferred by him; `DOMAIN.md` says only if the LinkedIn post goes viral.
- **Pass the phone** (VIR praised it as Ludo King's pattern): removed in Round 19 at his word. **Blind rank**: removed in Round 21.
- **Rejected inside the research itself**: a UK cities deck; one "Cities of Europe" deck; train top speeds; Eurovision points;
  league titles and Ballon d'Or; club valuations; unicorn valuations; IPL team values; two-wheeler sales; app downloads;
  calories of home-cooked Indian dishes (INDB); Bollywood film lengths as a deck (a few tiles only); festivals (religion); state
  rankings by literacy or income; all-time football goals; IMDb and MyAnimeList scores.
- **Medals for Rush, living-people photos, music with sound, the closest-guess day, chain dealing**: not rejected. They are deferred and
  need his ruling (B5–B7, B14).
