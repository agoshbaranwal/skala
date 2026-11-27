# Round 29: the new shape of Skala (Play, Friends, three ways, the climb, Card Table)

> **WHERE I STOPPED (28 Nov 2026, paused at Agosh's request to restart at high effort)**
> - Round 29 code, translations (13 languages, second-read, merged) and suite rewrites are committed (last: b84d03cb).
> - STILL RUNNING when paused: a helper running `python3 test/final.py faults` (log:
>   /private/tmp/claude-501/-Users-agosh-Game/d437f0d5-eaa3-43f0-857b-544ae76ee17b/scratchpad/t29/faults-1.log). It plants
>   mistakes into src/ temporarily. **Before anything else: check `git status src/` is clean** (if not, `git checkout src/`
>   restores the committed code) and read the log's end. The helper was also asked to re-run both suites and update
>   FAULTS (21 entries target replaced code); its test/final.py edits may be uncommitted: review `git diff test/`.
> - dist/ and credits.html show as modified: build outputs, not committed (rebuild with `node scripts/build.mjs`).
> - Also running (read-only research, writing to research_notes/Round 30/): trademark_skala.md, photos_of_people.md,
>   launch_channels.md, refresh_numbers.json/.md. Check which files exist; re-run any missing.
> - NEXT for Round 29: suites + faults green → `supabase db push --remote` (new table: 20261127000001_round29_challenges.sql)
>   → fast-forward main from viral, push → `vercel deploy --prod --archive=tgz` → `test/live.py` → ROUND29.md live record
>   → memory (rankup-game.md, MEMORY.md).
> - THEN: Round 30 (LAUNCH.md Parts 1-2) and Part 5, per Agosh's 28 Nov brief (plan already given in chat; he asked for
>   no questions while away; his reserved call: photos of real people, MCQ only; post nothing).


Started 27 Nov 2026. **This file is the truth for the round**: every decision, the build list and its status.
Release: **all at once** (his pick), fully translated, checked and deployed together.

## His brief (27 Nov, verbatim pieces)
- Part one, the structure: "A major structural update to the whole app" for three goals: (1) "very easily playable for
  the first-timers", (2) "They come back ... the next day, the third day", short sessions (lunch, a break, the toilet, a
  commute), (3) "people should share this game ... to see if their friends can get a higher score. It's as simple as
  that." Part two, polish, comes after.
- Later asks: "Make sure there is complete uniformity in the design and ui ux of the game. Across all modes, pages,
  everything." "Scan all topics and all modes for more such content issues" ("over 25000" must say "25,000 runs";
  Population must not compare cities with countries: decide per game whether it is a city or a country game). "Scan the
  whole app for design inconsistencies" (missing back/close buttons, overlapping boxes, buttons running off the screen).
  Quiz: "uniformity in screens across all questions ... some screens are empty some are not".

## Research and design records
- Report: https://claude.ai/artifact/EpKTxXtcxhe35feeU3YB8Q ; design passes: https://claude.ai/artifact/9QREXwqw85HAr2nqVLHmU6
- Rank prototype (approved "I like it. Go ahead with it."): https://claude.ai/artifact/PH4hHreFTGgEbKnKwRbyVh,
  source in `mockups/round29/rank-prototype/`.
- Notes: `research_notes/Round 29/` (road_to_first_question, coming_back, beat_my_score, rank_game_designer,
  rank_uiux_designer). Pictures: `mockups/round29/` 5-21.

## His decisions (all 27 Nov)
| # | Decision | His pick |
|---|---|---|
| D1 | Play layout | Shelves (first design C): today's game, the yellow box, Rush/Quiz/Rank chips, shelves; **a card starts the game** |
| D1a | Personalised shelves | Hearts on every topic and category card; a hearted topic = a shelf of its categories; hearted categories = their own shelf; the rest under All topics; toast "X is on Play" |
| D1b | Onboarding | Once for every player (new and existing, next visit): pick **up to 3** favourite topics/categories, most common first, with his note ("change anytime by tapping the heart"); existing players pre-hearted from their most played |
| D1c | More rows | **Keep going** + **New this week** below the favourites, then All topics |
| D1d | Topic pictures | 4-photo **collages** across the topic's categories (All topics, onboarding, topic header) |
| D1e | Yellow box | **Always** shown; with no friends: his photo (portfolio headshot) and **a made-up high score** (his call after the trade-off was named) |
| D1f | Past puzzles | Moves to **History** |
| D2 | Ways to play | **Rush, Quiz, Rank** |
| D2a | Survival | Kept inside Rush: the **split chip "Rush · ∞ s ▾"**, ∞ (no clock, three hearts) is the **default**, tap to pick 60 s; remembered |
| D2b | Quiz | Four kinds of question in one round: four answers, which is bigger, put in order (was Fastest Finger), tap all that fit (was Spot). Kinds explain themselves by layout, **uniform screens**, no empty-looking screens. FF/Spot easier: compare with a known thing, regional anchors, far apart early, ≤6 cards, plain words with units |
| D2c | Rank | **Card Table** (prototype), keeping drag and drop; uniform with the rest of the game's look |
| D3 | Levels | **The climb** in every game (no level choice); colours teal → purple → crimson; full-screen change + stamp; cue: **colour seeps in** (only) |
| D4 | Today's game | **One game for everyone**: Rank, ten tiles, one tap; after: score, better than X%, friends, Share |
| D5 | Friends | Waiting for you → Today among friends (after you play, nearest few) → Your friends (record + Challenge) → More with friends row (Play together, Know me, Call it); empty: send today's game |
| D5a | Challenge loop | Challenge beside Play again (same size); share picture with score + name; landing names the sender; **result sent back to the sender** (server record, one-to-one); head-to-head "Send it back"; soft "Save your scores" after a friend's first game |
| D6 | Release | **All at once** |

## Rulings this round changes (each named to him before he chose)
26 Nov "no one-tap first game" (Round 19 pop-up for today's Play); 11 Nov topic-poster home; 10–11 Nov levels chosen per
game (colours now move within a game); 26 Nov Rush medals per level; 27 Nov "same ways everywhere" (today's game is Rank
only); Round 28 Friends order; Round 27–28 Survival / Fastest Finger / Spot as separate ways. Kept: Rush first (the way
chips start on Rush), no new play-together modes, no extra dailies.

## Build list (status: [x] done and checked on a phone emulation · [~] partly · [ ] todo)
### A. The game
- [x] A1 The climb in every way: engine (LEVELS.climb, stageOf 8/16, placedStage, starts:2; 4 unit tests); Rank (Card
  Table), Rush and Quiz wear the stage's colour (teal, purple, crimson) with the seep and the stamp; no level choice
  anywhere (You, Medals, Your bests: no switch; older levels' records stay readable in Your bests).
- [x] A2 Rank = Card Table (src/table.js, src/table.css): rest, drag, tap bars, keys, reveal, wrong, stamp, end; every place
  Rank is played; the replaced road board's code deleted from ui.js.
- [x] A3 Rush: the split chip "Rush | ∞ s ▾" on Play, topic pages and All topics (∞ default, 60 s on a tap, remembered);
  ∞ = three hearts (Survival's rules) under the score; its own bests; challenge links carry it. A miss opens the Quiz's
  answer sheet.
- [x] A4 Quiz (src/quiz.js): ten questions, six kinds (four numbers, which one, top, which is bigger, put in order, pick N)
  in one fixed frame (header, score, ten steps, question block, time bar, one answer area every kind fills, one answer
  sheet that pushes the area up: nothing covered, nothing off screen); "pick N" carries the count so the last tap answers
  (no Check key to fall off the screen); fair by design (known reference with its number, far apart early). No per-kind
  demos: the layout tells the kind (D2b).
- [x] A5 Today's game: Rank, ten tiles, climbing, one tap from Play; from CLIMB_FROM = 2026-11-28 (a day already being
  played keeps its deal); its end: "9 of 10", marks, fact, Share; score, Share and friends on Play's card after.
- [x] A6 Rush's clock pauses when the page hides; a Paused card, Go on.
- [x] A7 One recently-seen memory per category for Rank, Rush and Quiz.
- [x] A8 Every end: Play again and Challenge side by side, the same size (Challenge leads after a new best or a beaten
  friend), Review and Home under them, pinned to the panel's bottom.
### B. Play
- [x] B1 Shelves home (src/play.js, src/play.css), phone and computer.
- [x] B2 Hearts on every topic and category card and on a topic's page; toast "X is on Play"; saved in "favs" (follows a
  signed-in player like the rest of their progress).
- [x] B3 First pick (welcome): up to 3, topics as collages then categories most common first, his note, Skip; existing
  players pre-hearted from their most played.
- [x] B4 Keep going + New this week, then All topics (collages) and Mix of every topic.
- [x] B5 Topic collages (four photos across the topic's categories).
- [x] B6 The yellow box: a friend's result waiting, else his photo (img/agosh.jpg) and a made-up score in a category the
  player likes, in the chosen way; Beat it plays it with "Agosh got 17" over the game.
- [x] B7 Past puzzles in History.
### C. Friends and sharing
- [x] C1 Friends: Waiting for you, Your turn, Your friends, More with friends; empty state "Send today's game".
- [x] C2 Challenge loop: every challenge link carries the sender's inbox (a random code) and first name; the landing names
  them; the result goes back (supabase/migrations/20261127000001_round29_challenges.sql: post_challenge, my_challenges);
  Beat it replays the same game; Send it back; soft "Save your scores" after a friend's game. Checked with a stand-in
  server; the real table goes live with F3.
- [x] C3 A challenge link's preview picture and title name the sender and the score ("Riya got 16 · Can you beat it?"),
  for Rush, Quiz (new) and Rank links (api/preview.js, api/og.mjs).
### D. You and History
- [x] D1 Bests per way (Rush ∞, Rush 60 s, Quiz, Rank) and per category in Your bests; older levels readable.
- [x] D2 Past puzzles in History.
### E. Sweeps he asked for
- [~] E1 Content (research_notes/Round 29/content_sweep.md), done: units on numbers (40 categories), real Quiz questions
  (114), one kind per game (Population countries or cities; Venues sport or stage; Distance without heights), never
  together (part and whole), Tourism's question, ends that said only "Most", 26 details that gave the answer away, 3
  category names. Owed: the X duplicates (one thing, two numbers), cricket ratings for the UK, IPL auction in lakh.
- [~] E2 Design (research_notes/Round 29/design_sweep.md), done: the Quiz frame, one game header position, Rush's
  scoreboard, end actions pinned, demo sheets close, dark outlines, Your bests under You. Owed: the icon-button and
  section-label unification across every page.
### F. Release
- [x] F1 13 languages: 125 new lines, 26 new details and 3 category names translated by four translators and read again by
  four other readers (34 corrections: Italian and Portuguese gendered questions, "diameter" kept for Sizes in space in
  Japanese/Korean/Chinese, Dutch "het krill", Indonesian "milik", Hindi river questions...), merged; 0 lines pending.
  Code fixes the readers found: a language's own comparison phrase gets the plain number (no "25 回回"), no space before a
  counter in Japanese/Chinese/Korean, "∞ s" in each language's own seconds word. Turkish spells Burç Halife everywhere.
- [~] F2 Checks: unit tests 130/130. End-to-end suites rewritten for the new structure (retired checks name their
  decision; a round29 part of 58 checks incl. the challenge loop between two devices on the stand-in server). The rewrite
  found 14 app bugs; fixed: replays opening on one tile instead of two, the basis line shown nowhere (now under the
  category name in every game), the album unreachable (now on the end panel), lone "·" in the share line and medal track,
  Rank offered after Rush ∞ (was Rush again), practise's free tile, contrast on Easy's teal (#0C8478) and the New badge,
  Friends' boxes past a computer's screen, 320 px sideways scroll, the yellow box cut in 11 languages, a card left held
  when the window lost focus, rooms sending "climb" (the server only takes easy/normal/hard: rooms deal Medium now, no
  choice), Rush first each visit (his 14 Nov ruling). Owed: very short computer windows (1000×570) for Rank, card names
  at 320 px next to wide numbers, film mode on a computer. Style prune: 331 dead rules, 32 screens pixel-identical;
  script 169.2/170 KB, styles 213.8 KB (41.2/44 KB gzipped).
- [ ] F3 Supabase push; F4 deploy; F5 live check; F6 this file's live record + memory
