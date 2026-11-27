# Round 29: the new shape of Skala (Play, Friends, three ways, the climb, Card Table)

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

## Build list (status: todo / doing / done)
### A. The game
- [~] A1 The climb (UI: level() = climb, today's spec from CLIMB_FROM 2026-12-05 (set at release), world colour per stage via climbAt in table.js; Rush/Quiz todo) (engine DONE: LEVELS.climb, stageOf 8/16, placedStage for today's 10 tiles, starts:2; 4 unit tests) — UI todo: deal by regional rating and spacing by progress (8 / 16 right); no level choice anywhere; colour
  world follows the climb inside a game; seep + stamp; bests and medals per category per way (old per-level bests kept
  readable in History)
- [~] A2 (src/table.js + src/table.css BUILT and smoke-tested in the game: rest, drag, tap bars, keys, reveal, wrong, stamp, end; polish owed: sticky caps on long lines, wrong-at-bottom in view) Rank → Card Table (port the prototype into the game's code, every place Rank is played: categories, today's
  game, rooms, challenges, World Tour if kept), drag kept, tap/keyboard fallback, all edge cases from the prototype
- [ ] A3 Rush: ∞ s / 60 s split chip; ∞ = three hearts (Survival's rules), default ∞; separate bests; challenges carry it
- [ ] A4 Quiz: one round, four kinds, one uniform screen frame; FF/Spot content rules (known reference, regional anchors,
  spacing by climb, ≤6 cards, units in every threshold); first-time demo per kind
- [ ] A5 Today's game: Rank, ten tiles, climbing; one tap; after-game card (score, standing, friends, Share)
- [ ] A6 Rush's clock pauses when the page hides; resume with a tap
- [ ] A7 Fewer repeats: remember seen tiles per category across ways for days
- [ ] A8 End screens adapt: near miss → Play again big; new best → a different card; Challenge beside Play again
### B. Play
- [ ] B1 Shelves home (phone and computer); today's card; the yellow box; Rush/Quiz/Rank chips with the ∞ chip
- [ ] B2 Hearts on topic and category cards everywhere; favourites storage (device + account)
- [ ] B3 Onboarding (up to 3, most common first, his note); existing players pre-hearted
- [ ] B4 Keep going + New this week rows; All topics
- [ ] B5 Topic collages
- [ ] B6 Yellow box with his photo + made-up score when no friends
- [ ] B7 Past puzzles → History
### C. Friends and sharing
- [ ] C1 Friends tab order and empty state
- [ ] C2 Challenge: sender named on the landing; result back to the sender (Supabase migration + RPC); head-to-head;
  Send it back; soft save prompt
- [ ] C3 Share picture with score + name
### D. You and History
- [ ] D1 Bests and medals per category per way; old per-level bests readable
- [ ] D2 Past puzzles section in History
### E. Sweeps he asked for
- [ ] E1 Content common sense: units in every threshold and question; no mixed kinds (cities vs countries) in one game;
  every category and way scanned (`research_notes/Round 29/content_sweep.md`)
- [ ] E2 Design consistency: one look across modes and pages; back/close everywhere; no overlaps; nothing off-screen
  (`research_notes/Round 29/design_sweep.md`)
### F. Release
- [ ] F1 13 languages + second read; F2 checks (final.py, play.py, unit tests, faults, budgets, pics verify);
  F3 Supabase push; F4 deploy; F5 live check; F6 ROUND29.md live record + memory
