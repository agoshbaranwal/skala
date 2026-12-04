# Skala: the journey, as facts (for the launch posts)

Built 28 Nov 2026 from the repo at /Users/agosh/Game/rankup-viral (branch viral, HEAD 901711cb) and /Users/agosh/Game/rankup
(main, HEAD e33225eb). Every line carries its source. "ROUNDn.md:L" means file and line. Where something asked for is not in
the repo, it says so. Nothing here is rounded up. Another session was committing while this was written: counts are as of
901711cb, and the working tree had 678 uncommitted changed files (`git status --short | wc -l`).

---

## 1. Timeline

### Names
- First commit: f5043b17, 6 Nov 2026 19:06 IST, "RankUp: put things in order" (`git log --reverse`).
- RankUp -> Triviw on 8 Nov 2026: FINAL-BUILD.md:23 ("NEW NAME: **Triviw** (exact spelling). triviw.vercel.app. Replaces
  "RankUp""); commit 763d406d, 8 Nov 20:03, "Triviw: the final build, from his twelve answers".
- Triviw -> Skala on 11 Nov 2026: ROUND12.md:5 ("NEW NAME: Skala (said SKAH-lah)"); commit 04447a5c, 11 Nov 16:50.
- His reason for Skala: the game ranks things by size, not quiz trivia; Skala means "scale" in German, Indonesian, Polish
  and Swedish; Latin scala is "ladder"; Russian скала is "cliff" (ROUND12.md:6-8).
- The logo was the one drawn for another name candidate, Ordo: "use the logo proposed for Ordo while the name will be Skala"
  (ROUND12.md:9).
- README.md:3 summary: "First called RankUp, then Triviw on 8 Nov 2026, then Skala on 11 Nov 2026".
- "Lineup" was never a name of this game: no match in the repo's commit messages or ROUND files (`git log | grep -i lineup`,
  none). (Lineup is a tvbadger game.)
- The internal storage keys stay `rankup:` (ROUND12.md:13); the Supabase project is still named "triviw" because its CLI
  has no rename (ROUND13.md:36).

### Going live, the database, sign-in, Android
- Live at triviw.vercel.app: commit 6e5691f1, 9 Nov 2026 04:46, "Live at triviw.vercel.app; the experiments go, as he
  picked". ROUND3.md:46 (pushed to private repo agoshbaranwal/triviw, deployed on Vercel).
- Database on: commit b96c3a7a, 9 Nov 2026 22:44, "Round 6: the database is on" (Supabase, project triviw in Mumbai, per
  the commit body). First migration file: supabase/migrations/20261108000000_triviw.sql (added in 763d406d, 8 Nov).
- Moved to playskala.vercel.app: commit 6db82820, 11 Nov 2026 17:22; ROUND13.md:20 (skala.vercel.app belonged to someone
  else). GitHub repo renamed agoshbaranwal/skala, Vercel project skala (ROUND13.md:20).
- triviw.vercel.app still works and moves people over (ROUND16.md:5-6; GO-LIVE.md:3-6).
- Sign-in history: FINAL-BUILD.md:6a (8 Nov, optional sign-in, never a wall) -> sign-in kept off during testing
  (ROUND6.md:30) -> "Save your progress" offered on the site, 10 Nov (ROUND9.md:16) -> Google removed, email only, 11 Nov
  (ROUND15.md:14, ROUND15.md:31) -> Continue with Google only, email retired for new players, 14 Nov (ROUND21.md:65) ->
  Google sign-in still needs his setup (LAUNCH.md:78, row 4.8).
- Android: first Play Store bundle built and signed 14 Nov 2026, version 1, 13 MB (ROUND21.md:69); first tried on an
  Android 15 emulator 14 Nov (ROUND22.md:37); rebuilt 26 Nov at 15.5 MB (ROUND26.md:182); LAUNCH.md:55 (row 3.1) says
  "Done (26 Nov, Desktop/Skala Play Store/Skala-1.0.aab)". Built with Capacitor (ROUND21.md:44).
- iPhone: project exists (ios/, Capacitor 8, ROUND4.md:106) but "this Mac has never built the iPhone app" (LAUNCH.md:63).
- Commits per day (`git log --format=%ad | sort | uniq -c`): 6 Nov 1, 7 Nov 12, 8 Nov 5, 9 Nov 17, 10 Nov 8, 11 Nov 14,
  13 Nov 7, 14 Nov 11, 26 Nov 59, 27 Nov 63, 28 Nov 7. No commits 15-25 Nov.

### Before the numbered rounds
- 6-8 Nov: the first build, "Design round 3" (c130928b), "Round 4" (b9f9cfeb), experiments for spreading (a496b063),
  "Experiment E: make your own category" (9fb5f783), Settle it (bd257ea7), the final build (763d406d) (`git log`).
- FINAL-BUILD.md (8 Nov): his 12 answers; four games joined: This or that, Rush, Know me, Settle it (FINAL-BUILD.md:13).

### Every ROUND file (date from the file's heading; commit = the commit that added the file)
- ROUND2 (8 Nov, 38b3de4d): stars removed, the streak and its fire, Rush on the board, the fact beside the tile (ROUND2.md:1, 25-36).
- ROUND3 (9 Nov, 818d30d5): the jelly fire, the finished streak, a new home; "This or that" renamed **Higher**; first live (ROUND3.md:17-18, 46).
- ROUND4 (9 Nov, efbea2b8): the same brief again after "In no way you did it justice"; the fire rebuilt on the graphics chip, every streak scenario, a computer layout (ROUND4.md:3, 27-34).
- ROUND5 (9 Nov, b41c0dd3): every line rewritten short, 1,270 facts shortened; the mode is the colour of the whole app (ROUND5.md:7, 10).
- ROUND6 (9 Nov, b352dc1a): settings in the game, play with a friend, pass the phone, 13 languages (ROUND6.md:1, 9-11).
- ROUND7 (9 Nov, fc36a934): +2 s for 3 right in a row in Rush; a flat, heavy "flubber" fire (ROUND7.md:7, 9).
- ROUND8 (10 Nov, 2e163efa): invites that say the mode, two players as climbing tiles, subject tabs, sport, three research reports (ROUND8.md:7-13).
- ROUND9 (10 Nov, 7a5fcf2c): measuring shares, the first-visit question, today's comparison, friends list, Film mode, sign-in offered (ROUND9.md:11-18).
- ROUND10 (10 Nov, dae8bddd): modes renamed Trivia / Rush / Classic, Round 5's first colours back, Phosphor icons, 17 new categories (968 tiles) and four fan packs (ROUND10.md:60-68).
- ROUND11 (11 Nov, 1fe2d59d): no comparison lines, colour follows difficulty, a white home with four topic posters, the mode chosen after the category (ROUND11.md:18-22).
- ROUND12 (11 Nov, 04447a5c): the name Skala, the Ordo mark, only two modes (Classic and Rush), a new Rush (60 s, -5 s wrong, +2 s per 3), "trivia" dropped (ROUND12.md:5-20, 29).
- ROUND13 (11 Nov, 6db82820): playskala.vercel.app, the analytics dashboard with a viral factor (ROUND13.md:20-24).
- ROUND14 (11 Nov, 0c7eada9): a short medal case, a one-line coach instead of the "?", World Tour score removed (ROUND14.md:15-17).
- ROUND15 (11 Nov, 42ce41dd): Learned renamed History, This week, Google sign-in removed (ROUND15.md:18, 26, 31).
- ROUND16 (11 Nov, 5fb5fd29): analytics made accurate, the installed app stays an app (ROUND16.md:19-34).
- ROUND17 (11 Nov per heading; committed 13 Nov, 394c0b07): Blind rank, How well do you know me, Call it replace Settle it and Know me (ROUND17.md:17-27).
- ROUND18 (13 Nov, b39e23d0): what was left of 16 and 17; every dashboard number re-checked by a separate query (ROUND18.md:5, 17-22).
- ROUND19 (13 Nov, 1962d27f): his 17 points; today's card "D, hand of cards", pass the phone removed, Bollywood India-only, first screen 3.0 s -> 1.8 s (ROUND19.md:3-24, 27, 94).
- ROUND20 (13 Nov night, 0b11215d): Rush first, +3 s per 3 right, a shorter pause, the analytics PDF with sample numbers (ROUND20.md:14-25).
- ROUND21 (14 Nov, b272b0ec): "the last round before going wide": sticker fire, Blind rank removed, progress code rejected, Continue with Google, Android built (ROUND21.md:24, 31, 36, 65, 69).
- ROUND22 (14 Nov, 7f3226b0): History: All / Solo / With friends, one Best per record, Your bests (ROUND22.md:14-17).
- ROUND23 (14 Nov, 8cbcac98): Rush first always, Classic renamed Rank, Review after every game (ROUND23.md:5-7, 44).
- ROUND24 (25-26 Nov, 6757663f): Call it every week: timer, leaderboard, locked calls, a helper on his Mac that writes 3 calls a week (ROUND24.md:15-39).
- ROUND25 (26 Nov, 206ba65f): a tester's feedback; per 100 ml / 100 g, local items swapped, region-aware cards (ROUND25.md:3-29).
- ROUND26 (26 Nov, 01528ac3): "the biggest upgrade": content by country, 26 new regional categories (87 in all), lakh/crore, US units, Rush that feels alive, colour-blind mode, 2,013 photos, album, "trivia" back (ROUND26.md:154-197).
- ROUND27 (26 Nov, ee2f576 live): the Big Picture look, four new solo ways (Survival, Fastest Finger, Groups, Real or fake), Rush medals, badges, Hindi, 129 categories, pictures on for everyone (ROUND27.md:304-312, 343, 380, 425).
- ROUND28 (27 Nov, live 13:50 IST, main 36e15a9): the polish round after his review; Quiz replaces Real or fake, Spot replaces Groups, 31 categories retired, 14 added, 92.6% of tiles pictured (ROUND28.md:135, 161, 214, 292, 309).
- ROUND29 (27 Nov, live 28 Nov at main 094afa4b): the new shape: Play with shelves, three ways (Rush, Quiz, Rank), the climb instead of levels, Card Table, one daily game for everyone, the challenge loop (ROUND29.md:3, 37-52).
- ROUND30 (28 Nov, in progress): launch-ready Part 1 and Part 2: design sweep, stale numbers, terms, trademark, photos memo (ROUND30.md:1-17, 38-48).

---

## 2. Numbers today

- Commits: 204 on viral (`git rev-list --count HEAD` at 901711cb); 202 on main (e33225eb). Every one of the 204 commit bodies
  carries "Co-Authored-By: Claude" (`git log --format=%b | grep -c "Co-Authored-By: Claude"` = 204); author on all 204 is
  Agosh Baranwal (`git log --format=%an | sort | uniq -c`).
- Rounds: 29 ROUND files (ROUND2.md to ROUND30.md; `ls ROUND*.md`). There is no ROUND1.md; FINAL-BUILD.md precedes Round 2.
- From first commit to Round 29 live: 6 Nov to 28 Nov 2026 (22 days), commits on 11 of those days (git log dates above).
- Categories: 144 in dist/decks-meta.json; 31 retired (`gone`), 113 live (python count; same at HEAD via `git show HEAD:dist/decks-meta.json`).
- Live categories by topic: World 27, Everyday things 22, Sport 19, History 17, Nature and science 7, Food and drink 7,
  Celebrities 5, Music 5, Film and TV 4 (count of `group` in dist/decks-meta.json, non-gone).
- Tiles: 6,742 in live categories; 8,842 including retired (sum of `count` in dist/decks-meta.json).
- Tiles with a photo: 6,244 of 6,742 live tiles = 92.61% (card ids in dist/pics-credits.json matched against every live
  deck in dist/decks/; agrees with ROUND28.md:292 and LAUNCH.md:27). dist/pics-credits.json holds 6,562 credits in all; pics/ holds 6,570 files, 96 MB (`find pics -type f | wc -l`, `du -sh pics`).
- Languages: 14 = English + 13 translations (i18n/de, es, fr, hi, id, it, ja, ko, nl, pt, ru, tr, zh .json). Hindi is the
  newest, added 26 Nov (i18n/hi.json first in d102d917; ROUND27.md:380-381).
- Interface lines: 961 entries in i18n/keys.json (`len()`); it was 647 lines per language in Round 6 (ROUND6.md:20) and 642
  read in Round 12's copy sweep (ROUND12.md:38).
- Unit tests: 130 (`node --test` on the six files in package.json "test"): on the 28 Nov working tree 129 pass, 1 fails
  ("Round 25: a region deals the tiles it knows", test/engine.test.mjs:466, "cricket is better known in India"). Round 30's
  UK cricket ratings (ROUND30.md:34-36) are the likely cause; not verified. ROUND29.md:9 records 130/130 at Round 29's release.
- Main suite at Round 29 release: 2,673 pass / 14 fail; phone suite 2,481 / 4; planted mistakes 228/228; unit tests 130/130
  (ROUND29.md:7-9). Every failure was one of the owed items moved to Round 30 (ROUND29.md:7-8).
- Last clean full run: Round 28, main suite 2,799/0, phone suite 2,212/0, unit tests 126/126, planted mistakes 220
  (ROUND28.md:314-315).
- Planted mistakes over time (caught/planted): R3 19/19 (ROUND3.md:70), R4 26/26 (ROUND4.md:110), R6 53/53 (ROUND6.md:63),
  R7 57/57 (ROUND7.md:23), R8 62/62 (ROUND8.md:28), R9 72/72 (ROUND9.md:54), R10 77/77 (ROUND10.md:120), R19 107/107 after
  103 on the first run (ROUND19.md:91), R21 130 of 131 on the first run (ROUND21.md:114), R23 153/153 (ROUND23.md:76),
  R24 167/167 (ROUND24.md:75), R26 194/194 (ROUND26.md:178), R27 217/217 (ROUND27.md:421), R28 206 of 220 on the first run
  then all (ROUND28.md:297), R29 228/228 (ROUND29.md:9).
- Main suite (test/final.py) growth: 342 passed in Round 3 (ROUND3.md:70) -> 1,096 in Round 6 (ROUND6.md:62) -> 2,738 in
  Round 26 (ROUND26.md:176) -> 2,799 in Round 28 (ROUND28.md:314).
- Code: 14,000 lines in src/ across 24 files (`wc -l` on src/*; ui.js 3,493, more.js 2,145, more.css 900, flame.js 808).
  Test code: 8,111 lines in test/*.py and test/*.mjs (final.py 4,840, play.py 1,732).
- Database migrations: 20 files in supabase/migrations (`ls | wc -l`).
- Research notes: 150 files in research_notes/ (`find -type f`): 60 Markdown notes, 87 per-category logs in Round 26/logs,
  2 text lists, 1 JSON. Plus 3 reports in reports/ (How trivia wins casual players, Triviw categories and trends, What
  made games go viral). Topics by folder:
  - How trivia wins casual players: adaptive_and_first_session, design_techniques, local_and_live_trivia, who_plays_and_why.
  - Triviw categories and trends: category_discovery, culture_trends_2021_2026, rankable_category_catalogue, trivia_category_demand.
  - What made games go viral: daily_puzzles, indie_growth_playbook, social_and_versus, web_toys_and_identity_quizzes.
  - Round 21: analytics_privacy, freeze_and_fire, friends_page_and_modes, launch_and_play_store, real_images, viral_2026.
  - Round 26: comparability_audit_a and _b, europe_content, india_content, gameplay_ux, pictures_audio, 87 category logs.
  - Round 27: design_directions, gaps, modes_ordering_games, modes_trivia_apps, music_products, music_services.
  - Round 28: categories_review, character_brief, design_review_games, design_review_pages, food_topup, modes_research,
    my_findings, new_deck_starsbox, new_decks_food, new_decks_people, pictures_plan, prices_A to F, prices_topup, select_mode.
  - Round 29: beat_my_score, coming_back, content_sweep, design_sweep, rank_game_designer, rank_uiux_designer, road_to_first_question.
  - Round 30: launch_channels, photos_of_people, refresh_numbers (.md + .json), trademark_skala; and root: launch_channels,
    photos_of_people, refresh_numbers, trademark_skala (copies at research_notes/ root).
- Mockups in the repo: 41 files in mockups/ (32 outside the Rank prototype's source): 11 loose files (GIF/PNG/HTML) plus
  mockups/round29 with 21 pictures (1-favourites-and-play.png to 21-rank-wrong-drop.gif) and rank-prototype/ (`find mockups`).
- Mockup and decision canvases published as artifacts, linked in ROUND files: 11 distinct links (`grep -o claude.ai/artifact`):
  R11, R15, R17, R19 (two: choices and a sample analytics page), R21, R27, R28, R29 (three: report, design passes, Rank prototype).

---

## 3. Decisions he made, and reversed

- "Trivia" in, out, in again:
  - 10 Nov: "'Trivia' word has to be there" (his pick for the invite) (ROUND8.md:8).
  - 11 Nov: "we don't mention trivia anywhere because this game isn't a trivia ... Just write Box office puzzle" (ROUND12.md:18-20).
  - 26 Nov: "Trivia" is back everywhere, store title "Skala: Trivia Game", reversing his 11 Nov ruling (ROUND26.md:194-197).
- Mode names: "This or that" -> **Higher** (ROUND3.md:18); then "Higher name is not suitable ... So Higher becomes classic.
  Classic becomes Trivia." (ROUND10.md:27-28); then "Only two modes. Classic and Rush" (ROUND12.md:15); then "Rename Classic
  to Rank" (ROUND23.md:7).
- Levels: "Levels are now in the cards: well known, lesser known, obscure" (commit d538d8af, 7 Nov); colour follows
  difficulty, Easy teal, Medium purple, Hard crimson (ROUND11.md:19); replaced by **the climb** in every game, no level choice
  (ROUND29.md:48, D3); the ruling it changed: "10-11 Nov levels chosen per game" (ROUND29.md:55-56).
- The road board -> Card Table: "Rank: Card Table (prototype), keeping drag and drop" (ROUND29.md:47); "the replaced road
  board's code deleted from ui.js" (ROUND29.md:65); he approved the prototype with "I like it. Go ahead with it."
  (ROUND29.md:29).
- Home: four topic posters on a white page, "version 1: a white page with the poster cards" (ROUND11.md:20-21) -> shelves,
  "a card starts the game" (ROUND29.md:37, D1); the ruling it changed: "11 Nov topic-poster home" (ROUND29.md:55).
- Ways to play: four solo ways added 26 Nov, Survival, Fastest Finger, Groups, Real or fake (ROUND27.md:307-311); Real or
  fake -> Quiz and Groups -> Spot on 27 Nov (ROUND28.md:135, 161); 27 Nov all folded: Survival inside Rush as "Rush · ∞ s",
  Fastest Finger and Spot as question kinds inside Quiz (ROUND29.md:44-46); ruling changed: "Round 27-28 Survival / Fastest
  Finger / Spot as separate ways" (ROUND29.md:57).
- His review of those modes: "I don't see much playability in any of the game modes other than Rush and Rank." (ROUND28.md:6-7).
- The progress code rejected on sight: "we never discussed on a qr code or progress code. why is it being built ... I told
  you to do what works in real life, with what users are most used to. I have never seen these." Taken out the same day,
  never committed or live (ROUND21.md:65).
- Pictures: "After launch, pictures first" (ROUND25.md:20); set to switch on by themselves on 2 Dec, the day after the
  LinkedIn post (ROUND26.md:119-120); then on with Round 27's release because he moved his post (ROUND27.md:319-320; commit
  92a61d27, 26 Nov 20:50).
- Photos on category cards: yes, reversing his 7 Nov "a category card is its name and a drawing" (ROUND27.md:316).
- Indian film stars' photos: "go ahead now", his call, no lawyer's read (ROUND27.md:318); now a memo and an open decision
  (ROUND30.md:23, 42; LAUNCH.md:43).
- Blind rank: picked 13 Nov (ROUND17.md:17); "Remove this game mode: blind rank." 14 Nov (ROUND21.md:36).
- Settle it and Know me: in the final build "let's keep it for now" (FINAL-BUILD.md:14); removed 13 Nov: "I don't see a real
  life usage" (ROUND17.md:5, 27).
- Pass the phone: added 9 Nov (ROUND6.md:10); removed: "no one passes the phone around… Remove this option ... from
  everywhere" (ROUND19.md:32; built ROUND19.md:48).
- Stars: "REMOVED (no Skip/Hint, no counter, no earning)" (ROUND2.md:25).
- Mode colours: "The new background colours for modes are horrible. Previous ones were way better." (ROUND10.md:25-26).
- Rush's bonus: +2 s per 3 right (ROUND7.md:7) -> +3 s (ROUND20.md:14, 23).
- Rush first: 13 Nov Rush on top (ROUND20.md:22); 14 Nov "Rush is our primary game mode ... Rush needs to be made the primary
  game mode and Classic needs to be highlighted as 'new' always" (ROUND23.md:5-7), retiring his Round 21 pick G (ROUND23.md:31).
- Medals for Rush: reverses "only classic games give medals" (ROUND27.md:12).
- Google sign-in: "When I click on sign in via google it shows an error. Remove this option." (ROUND15.md:14) -> Continue
  with Google only (ROUND21.md:65).
- One-tap first game: decided against 26 Nov because it skipped the sheet he picked in Round 19 (ROUND26.md:220-221); changed
  27 Nov: today's game is one tap from Play (ROUND29.md:49, 55, 75).
- No new friend modes and no extra dailies: "I don't need any new matches with other people/friends. We need to bring users
  that play as a single player first." (ROUND27.md:307-309); "what will bring back people is genuinely engaging and
  thrilling gameplay" (ROUND27.md:313-315).
- Film, TV and song categories cut where the thing can't legally be shown (ROUND28.md:141).
- The fire: "go with the jelly fire" (ROUND3.md:3); "flubber" (ROUND7.md:9); "The flame in the current version jumps"
  (ROUND10.md:10); "C, Sticker" (ROUND21.md:31).
- Launch: "Don't think about launch. We can launch a year later. Focus it to make the absolutely best app." (ROUND28.md:16-17;
  LAUNCH.md:7-9).
- The yellow box on Play: with no friends, his photo and "a made-up high score" ("Agosh got 17"), his call after the
  trade-off was named (ROUND29.md:42, 89-90).

---

## 4. Failures and surprises worth a post

Bugs the checks or readers found:
- A translation reader caught "25 回回": a language's own comparison phrase now gets the plain number (ROUND29.md:115-116).
- Rooms sent the level "climb", which the server refused (it only takes easy/normal/hard); rooms deal Medium now
  (ROUND29.md:123-124).
- Round 29's rewrite of the end-to-end suites found 14 app bugs (ROUND29.md:119).
- Style prune of 331 dead rules, 32 screens pixel-identical (ROUND29.md:125). In Round 28 a prune had taken live styles (Call
  it's photos, row padding), found by a computed-style diff on 40 screens (ROUND28.md:266-270).
- The full picture lookup moved 135 shipped tiles off their good picture; all but 4 restored (ROUND28.md:295-296).
- Cutting 31 categories outright changed every past day's puzzle; the engine test caught it, so they were retired, not
  deleted (ROUND28.md:214-216).
- Fact-checkers read 399 new tiles, 13 errors fixed, e.g. Mbappé was the second teenager to *score* in a World Cup final,
  not to win one (ROUND28.md:284-286).
- Wikipedia gave the wrong picture: the myth for a moon (Oberon, Charon), a flag for a river, a thermometer for "Celsius",
  the same fridge for two cards (ROUND26.md:207).
- A time of 1 h 59 min 30 s showed as "1 hr 60 min" (ROUND26.md:206).
- Berlin got Narendra Modi Stadium, Wrigley Field and Bristol Motor Speedway on Easy (ROUND26.md:26).
- The anthem card said Jana Gana Mana was first sung "at her school"; its own source says the 1911 Congress (ROUND26.md:210).
- Japanese wrote cricket's "not out" as baseball's "no outs" (ROUND26.md:211); Indonesian called chole bhature "green
  beans" (ROUND26.md:213).
- A translator's doubt fixed the English: Iguazu is about 275 waterfalls, the Foz do Iguaçu page's 257 is a typo (ROUND27.md:385-386).
- Deploying ~4,000 picture files aborted twice; one archive went through (ROUND27.md:427).
- German second readers caught Gandhi called "Führer"; others: "Male" (bad) for the Maldives' capital, a Korean slur for the
  mute swan (ROUND6.md:19).
- An English fact was wrong (Ajay Devgn has won Best Actor three times, not twice), found by the Indonesian and Japanese
  second readers (ROUND10.md:103-104).
- The loading screen's tiles shared an animation name with the end panel, so the end panel flew off the screen spinning
  (ROUND10.md:97-98).
- A count with no number was stored as 100000 (ROUND9.md:54; commit b96c3a7a body).
- His Android kept the old version (Classic, Rush, Higher) even through reset.html until he cleared the cache
  (ROUND10.md:140-150).
- The 107 unit tests still passed while the script didn't load at all (ROUND16.md:42-43).
- The Bollywood checks passed only because the Mac is on India time; every test browser is now pinned to India time, one
  part runs as London (ROUND19.md:65).
- Three planted mistakes on the server went unnoticed because the tests only looked at the screen (ROUND19.md:67).
- Ready-made Call it events' questions were white on white, live since Round 19 (ROUND21.md:77); anyone could enter an
  event's result (ROUND21.md:84).
- Running the planted-fault suite beside another suite broke it: "Never run the fault run beside another suite" (ROUND18.md:96-98).
- A World Tour room between India and Europe went to different stops (ROUND25.md:35).
- The weekly Call it helper was refused because `claude` on the Mac was signed out ("OAuth session expired") (ROUND24.md:42-44).
- The Vatican reads 501 (its own count says 882) because Population now uses the UN's mid-2025 basis for every country (ROUND30.md:27-28).
- "9 of 8" and "the duplicate Delhi photo": not found in the repo (ROUND files, research notes, commit messages searched).
- Utsav's blocked fonts is another project (memory verify-on-the-live-site), not Skala.

Second-reader correction counts (translations):
- Round 6: 5,273 corrections across tiles (ROUND6.md:19); 2,319 tiles per language (ROUND6.md:18).
- Round 8: about 50 to 120 corrections per language (ROUND8.md:33).
- Round 10: 3,887 corrections to the 968 new tiles in 12 languages (Russian 585, Italian 509) (ROUND10.md:105-107).
- Round 25: 109 fixes on 182 cards and 3 lines, 63 on 35 Price facts (ROUND25.md:56).
- Round 24: 14 + 14 lines (ROUND24.md:63-64). Round 23: 7 lines in 6 languages (ROUND23.md:62).
- Round 26: 449 lines changed by the second readers (ROUND26.md:168, 213).
- Round 27: 320 fixes summed from ROUND27.md:378-392 (zh 7, id 42, ru 29, ja 7, tr 6, it 36, de 19, nl 30, ko 21, pt 42, hi 21, es 37, fr 20, top-up 3).
- Round 28: 215 + 2 lines on the seven new categories (ROUND28.md:288).
- Round 29: 34 corrections (ROUND29.md:112-114).

Speed:
- First screen on a slow phone network: English 3.0 s -> 1.8 s, 484 -> 202 KB; German 4.1 s -> 2.3 s (ROUND19.md:94).

Most-played categories: not in the repo (analytics live in the database; no export in the repo).

---

## 5. How he worked with Claude

- Every commit carries a Claude co-author line (204 of 204, see section 2).
- Questions as multiple choice with mockups: memory questions-as-mcq-with-mockups.md (stated 26 Sep 2026). In Skala: "His
  picks (mockups: ... four rounds)" (ROUND11.md:16); mockups with evidence for friend games (ROUND17.md:11); "Ask all
  questions in one go, then a proper plan" (ROUND19.md:24); "one batch of questions" (ROUND22.md:10; ROUND23.md:19; ROUND24.md:11).
- Plain words and short copy: "a lot of content that does not seem natural and feels ai. Especially due to all the full
  stops" (ROUND5.md:7); every line rewritten, 1,270 facts shortened (ROUND5.md:7). Memory tell-him-the-plan-in-plain-words.md.
- Don't explain how the game works: "Same tiles for everyone is a completely unnecessary thing to say" (ROUND8.md:7; memory
  dont-explain-the-workings.md). "'1 place too high' does not add value, I have eyes." (ROUND11.md:5).
- Judge by looking: "In no way you did it justice" after a report with every box ticked (ROUND4.md:3; memory judge-by-looking.md);
  "Every automated check had passed. Looking at the live screens found what they couldn't see" (ROUND6.md:41).
- Planted mistakes: bugs planted on purpose, one at a time, to prove each check would catch it (ROUND6.md:63); his "middle
  way": only touched parts during a round, the full set on "release" (ROUND21.md:20-21; memory faults-and-translations-middle-way.md).
- A second reader for every translation, a different one from the translator (ROUND6.md:19-20; ROUND22.md:41-42; ROUND29.md:112-113).
  Still open: a native speaker per language (LAUNCH.md:33).
- Research agents per round, then his pick: Round 8's three reports (ROUND8.md:13); Round 17 research on games people really
  play (ROUND17.md:11-17); Round 21's six notes (ROUND21.md:47-49); Round 26's six studies (ROUND26.md:18-21); Round 28's five
  independent reports incl. two designer reviews (ROUND28.md:23-27); Round 29's five notes (ROUND29.md:30-31).
- How research fed decisions (examples):
  - Round 17: research found the strongest proof for daily puzzles with a share grid and for predicting an order (ESPN's
    bracket game, 26.6M entries); he picked Blind rank, Know me, Call it (ROUND17.md:11-17).
  - Round 26: the region audit found India knows 4 of Album sales' 20 Easy tiles; Album sales and Concert tours are not shown
    in India (ROUND26.md:23-24, 225-226).
  - Round 21: viral_2026.md found no case of a LinkedIn post alone making a game spread; LinkedIn is "the first ring, not the
    engine" (docs/LAUNCH-KIT.md:3-5).
  - Round 30: trademark research led to "Skala stays", no rename, no filing (ROUND30.md:24-25).
- Mockup -> choice examples: today's card "Option D, hand of cards, is absolutely the best option" (ROUND19.md:27); Rank
  prototype approved "I like it. Go ahead with it." (ROUND29.md:29); Big Picture look picked from three directions
  (ROUND27.md:304); Friends boxes "B, one wide, two tall" (ROUND23.md:24); fire "C, Sticker" (ROUND21.md:31).
- Autonomy: "Don't ask any questions ... Take judgement calls ... You have full autonomy." (ROUND3.md:12); "I am going away from
  my system, dont ask any questions" (ROUND13.md:14); Round 30's brief "without asking me any questions, take judgement
  calls" (ROUND30.md:5). Judgement calls are written down for him (e.g. ROUND30.md:20-36).
- Plan first, then stop: "This is a plan. Nothing in it is built until he says so." (ROUND27.md:8-9).
- A real tester: Christian, ESADE MBA, in Europe, 20 Nov 2026: "It reminds me on popular card game called hitster"; "the
  content is not regionalised" (ROUND25.md:3-11) -> Rounds 25-26.

---

## 6. Analytics, and what is out of date in the launch docs

What is in the repo:
- analytics.html is the dashboard page; it reads the live database with a key; no numbers are stored in it (analytics.html
  header; GO-LIVE.md:6-7). counts.html only redirects to it (counts.html comment).
- No exported analytics numbers are in the repo. The only real figures are those written in ROUND files:
  - 11 Nov: the dashboard counted 97 "players"; 18 had started a game; 7 of the 18 were automated checks; after the fix
    "about 20 visitors and 11 players, his own devices included" (ROUND16.md:21-27).
  - 11 Nov: the live viral factor was 0.02, then labelled "Not spreading yet" (ROUND13.md:50-51).
  - 13 Nov: players 20, visitors 38 over 30 days (ROUND18.md:27).
  - 13 Nov night, recounted from raw rows: 40 visitors, 20 players, 51 games started, 30 finished, 4 shares, viral factor
    0.05 (ROUND20.md:26).
- Not real numbers (samples he asked for, marked as samples): the ×5 sample page (players 100, games started 255, visitors
  190, shares 20; ROUND19.md:52) and the PDF sample (128 players, 251 visitors, 336 games, 112 shares, viral factor 0.60;
  ROUND20.md:25). Never use these as results.
- No player numbers after 13 Nov are in the repo.

docs/LAUNCH-KIT.md, out of date:
- Its heading says Round 21, 14 Nov 2026 (docs/LAUNCH-KIT.md:1); the game has since changed shape (Rounds 26-29).
- "Today's is Price. I got 6/8." (LAUNCH-KIT "Your own story"): from 28 Nov today's game is Rank, ten tiles, "9 of 10"
  (src/ui.js:650 CLIMB_FROM = "2026-11-28"; ROUND29.md:75-76). The dollar Price deck shows only in some places
  (decks-meta `only` ["us","w"]), and place-only categories never become today's puzzle (ROUND26.md:204).
- "Christmas Day's puzzle is the box office and Boxing Day's is cricket": Christmas is now "oscarsfirst" (First Oscar win),
  Boxing Day has the normal draw (src/engine.js:558-560; ROUND26.md:209; ROUND28.md:200). Box office is retired (gone
  2026-11-28 in dist/decks-meta.json).
- "it was 4 shares from 20 players on 13 Nov": a 13 Nov figure (ROUND20.md:26); nothing newer in the repo.
- Film mode: still exists for Rush (src/ui.js:3365), but "Film mode on a computer" is an owed item (ROUND30.md:9-10).
- It predates the fuller channel research: research_notes/Round 30/launch_channels.md (28 Nov, 563 lines).

LAUNCH.md Part 5 (and rows it depends on), out of date:
- 5.1 LinkedIn post "moved; no date now" (LAUNCH.md:89): consistent with LAUNCH.md:7-9; the 1 Dec date in ROUND24.md:9 and
  the 2 Dec picture switch (ROUND26.md:119) are both superseded.
- 5.2 Film-mode video (LAUNCH.md:90): Film mode on a computer still owed (ROUND30.md:9-10).
- 5.3 "list ready in docs/LAUNCH-KIT.md" (LAUNCH.md:91): the newer list is research_notes/Round 30/launch_channels.md.
- Elsewhere in LAUNCH.md: 1.1-1.3 describe Round 28's separate ways (Fastest Finger, Spot, Survival), which Round 29 folded
  into Rush and Quiz (LAUNCH.md:22-24; ROUND29.md:44-46); 1.13 says checks "Done for Round 27" (LAUNCH.md:34) while Round 29
  shipped with 14 + 4 known failures (ROUND29.md:7); 2.7 trademark "Open" (LAUNCH.md:46) is researched (ROUND30.md:24-25,
  39); 2.10 terms "none today" (LAUNCH.md:49) is written, terms.html exists, only the Settings link is open (ROUND30.md:40, 43);
  2.3 counts 4,142 pictures (LAUNCH.md:42), there are now 6,562 credits (dist/pics-credits.json); 1.11 stale numbers "Open"
  (LAUNCH.md:32): clubs and population refreshed in Round 30 (ROUND30.md:44).
