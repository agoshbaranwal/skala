# Round 20 (13 Nov 2026, night): Rush first and quicker, the analytics PDF, the dashboard checked again

## His words

- "The analytics page which exists, exists as it is. I wanted a pdf of analytics. That's it. The current analytics page
  stays true. Check again of the authenticity of its numbers. In the pdf, as a sample, show the number of devices anywhere
  between 100 and 150 and adjust other numbers accordingly. Increase the viral factor too."
- "Tell me what did you do to optimise the game performance that I asked you to do. And what are the results according to
  you? I hope you did not in any way compromise with app quality or player experience."
- "Shift rush to top and classic lower when selecting. in rush, 3 rights gives 1 more second bonus."
- "Rush has a pause after a click before next set appears. Reduce that pause."
- "How international is the game? What are the india local elements."

His picks (one round of questions, with a tap-to-feel mockup of the pause): **+3 seconds** for 3 right in a row (one more
than before); the pause **A** (0.25 s after a right answer, 0.7 s after a wrong one; it was 0.45 s and 1.1 s); **Rush
ticked** for someone who has never picked; a viral factor of **0.6** in the sample, devices = Players at 128.

## What each became

| He said | What it became | Held by |
|---|---|---|
| Rush on top | The sheet lists Rush, then Classic. Someone who has never picked starts on Rush; after that, the way they last picked | `round19`, faults |
| +1 second | 3 right in a row add 3 seconds (were 2); the rule line under a first Rush and in How to play says so in all 13 languages | `rush`, `rush_run`, faults |
| The pause | 0.25 s after a right answer, 0.7 s after a wrong one; the clock still stops while the answer shows | `round19` (measured) |
| The analytics PDF | A copy of the dashboard with sample numbers: 128 players, 251 visitors, 336 games, 112 shares, viral factor 0.60 (0.88 shares per player × 0.69 new players per share). Every number agrees with the others (checked by the script that writes them). "Sample numbers, for illustration" at the top and at the foot of every page. The live dashboard is untouched | looked at, page by page |
| Authenticity | Every number on the live dashboard recounted from the raw rows a different way: all match (40 visitors, 20 players, 51 games started, 30 finished, 4 shares, viral factor 0.05). None of the 10 automated visits made that night was counted | read-only queries on the live database |

## Found, my own mistakes, fixed

| Found | Fix |
|---|---|
| Round 19's split loading: when today's own category file didn't come (no connection on a new day, or a dropped request), today's card read tiles that weren't there and the whole game showed "Couldn't load the cards". The installed app, opened offline on a new day, would have shown that in every language | The card keeps its shape with three blank tiles until every tile is in, then draws them; Play waits and tries again. Checked offline in German a day later, and with today's file blocked; two planted faults prove the checks |
| The dashboard said a quiz's average score was "of 5"; since Round 19 quizzes score out of 10 | "of 10" |
| Calls on the ready-made events would have counted as "Friends' calls" (none yet) | Counted apart: "Event calls", by how many players |

## Speed, the answer to his question

What was done (Round 19), measured on the live site on a slow phone network (1.6 Mbit/s, 150 ms):
- The game's code and styles shrunk (same code, shorter names): the code 165 → 117 KB compressed.
- The first screen downloads the list of categories (3 KB) and today's category (5 KB) only; the other 60 categories'
  tiles (238 KB) come in behind it.
- Each language's words split: the interface first (German 197 → 17 KB), a category's tile words when it opens.
- The page no longer asks for every tile at top priority (found at release).

Results: English home 3.0 s → 1.8 s, 484 → 202 KB; German 4.1 s → 2.3 s, 679 → 233 KB; a game opens about 20 ms after
Play. The rest of the tiles arrive about 1.4 s (English) to 2 s (German) after the home. The one cost: a category other
than today's, tapped in those first 1.5 to 2 seconds on a slow connection, waits for them (a thin bar), still sooner than
the home itself used to appear. Nothing else changed: the same fonts, pictures and animations; every check ran on the
shrunk build. The offline bug above was the speed work's one real breakage, found by this round's check.

## How international it is

- 13 languages, every line second-read; no Indian language among them.
- The day turns at each player's own midnight; today's puzzle is the same category everywhere.
- 61 categories, 3,704 tiles. India appears in 314 tiles: 204 of them in the 8 cricket and Bollywood categories, 110 in
  the other 53 (about 3%: the Ganges among rivers, the Taj Mahal among landmarks, Virat Kohli among followers).
- India-only: the Bollywood pack (4 categories), and crore (elsewhere ₹ millions and billions).
- For everyone: the cricket pack (IPL auction, IPL runs, cricket grounds, international cricket runs; IPL stays by his
  ruling). Of these only International cricket runs can be today's puzzle: 8 days in the next 365 (football: 24).
- Friend games: the IPL 2027 event and a "Cricket" topic in Call it; Biryani in one food list beside pizza, sushi, tacos.
- Only he sees India time: the dashboard's days.

## Checks

| Check | Result |
|---|---|
| `npm test` (every category fits to play, the words, the build) | 108 of 108 |
| `test/play.py` (the game itself, phone and computer) | 2,196 passed, 0 failed |
| `test/move.py` (the old address moves people over) | all good |
| `test/final.py`, every part (38 of 39; `every_count` only runs when all run as one), in three groups | 2,399 passed, 3 failed; the 3 were old checks that expected Classic first or a new player on Classic (his new rule says Rush), updated and their parts run again: `ways`, `round10`, `round9` 153 / 0. `fire` 36 / 0 alone |
| This round's own checks | `round19` 128 / 0; `rush` + `counts` 65 / 0; `coach` + `rush` + `rush_run` 121 / 0 after the last test change |
| The dashboard's numbers | recounted from the raw rows a different way, read-only on the live database: every number matches |
| Today's card with no connection on a new day, in German | opens with three blank tiles, then draws them; Play works once the tiles are in |
| Planted mistakes | **His call (14 Nov): after 89 of the 113 had run, only this round's new ones among the rest.** All 7 new or changed ones had already run: 7 of 7 caught. Of the 89 run, 88 caught. The one miss, "Rush's rules stay after the first tap", was the check going blind, not the game: it looked 0.3 s after the tap, and since this round's shorter pause the next pair (drawn without the line) arrives at 0.25 s. It now reads at the tap itself; run alone, it is caught |

| **Live** (0b11215, 14 Nov just after midnight): the database change applied, the site deployed, both addresses serve it | an English phone, a German phone and a computer, fresh: today's Play opens with Rush on top and ticked; Rush starts; the rules say 3 right adds 3 seconds; the next pair 0.26 s after a right answer and 0.71 s after a wrong one (measured over 7 and 3 picks); "+3 s" flashes; the console clean. Today's card with its own file blocked: the tiles come from the full list and today's Classic starts; with every tile blocked: three "?" tiles, no error. The dashboard reads "of 10" and "Event calls", and the live count has the event calls (0 so far). My checks wrote nothing to the live database |

## Not checked

- The 24 older planted mistakes after the stopping point (friends' rooms, languages, names that fit, round 9's items, the
  dashboard's counts): not run again this round, at his word. Their checks all passed on this round's game in the groups
  above; what is unproven is only that each would still notice its own mistake.
- A real iPhone or Android phone: every check ran in Chrome with a phone's size and touch.
