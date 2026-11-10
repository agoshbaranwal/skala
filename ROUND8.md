# Round 8 (10 Nov 2026): the invite, two players, the fire, categories, and the research

His note, what it became, and how each is held in place.

| He said | What it became | Held by |
|---|---|---|
| "Same tiles for everyone is a completely unnecessary thing to say ... Remove it from everywhere. Such sentences are obvious ... We need them to enjoy" | Gone from the game, the previews and the stand-by pictures, with the other lines that only explained how things work ("They get closer as you go", "Your hearts carry over", "Everyone ranks on this phone", "The same tiles") | `copy.test.mjs` bans the phrases in the code, the keys and the pictures; `preview.test.mjs` checks every kind of link in three languages |
| "Come and play with me" sounds like Pennywise; "the game mode and type aren't listed at all"; his pick: "Try our hand at Box Office Trivia. 'Trivia' word has to be there" | An invite now says **Let's try our hand at Box office trivia**, with **Asha invited you · Rush** under it. Challenges say **Can you beat 7?** and **Box office trivia · Classic**. The invite's text says the same | `preview.test.mjs` |
| "For 2 player game - build a view of 2 people competing for virality"; his pick C: "Tiles climbing. The tiles should correspond to the right or wrong answers given" | Every answer is a tile: right ones in the climbing colours, wrong ones dark with a cross. The invite picture is drawn per link: the category's drawing, "Box office trivia · Rush", the sender's name and "You", each with a row of empty tiles, in the mode's colour (any script: Hindi and Chinese names checked). In a room each player has a lane of tiles along the top of the game, filling as they answer. The end shows a tower per player, and Share sends a picture of the towers. Pass the phone shows the same towers. Each player's answers are kept in the room (one new column, `path`; older phones keep working) | `rooms` (the friend's two right answers reach your game as two coloured tiles; every answer is a tile at the end), `passphone`, `preview.test.mjs` (the picture is a 1200 by 630 PNG, with a name in any script) |
| The fire: no border or overlay when frozen; smooth curves, not straight lines; every frame elegant and part of a larger animation; completely smooth; no confetti or stars | `src/flame.js` rebuilt: nothing is kicked, every move eases in and out, one curved outline, the top trails the bottom, the ice is the fire itself caught mid-move. Measured: the worst jolt in a frame fell from 0.77 to 0.04 | `fire` (ten planted bugs, each caught); docs/FIRE-BRIEF.md |
| "Add pop culture categories ... the easier they are to find in the homepage ... What categories should we add or remove?"; his picks: subject tabs, "make sure that choosing other categories is easy as well"; sport first, "most followed sports must be there" | Subject tabs under Play: For you, Sport, Film and TV, Music, Games, Celebrities, World, History, Nature and science, Food and drink, Everyday things. The full list below is grouped the same way, with search. Six new sport categories with checked numbers and drawings: football transfer fees, cricket runs, Olympic medals, NBA points, tennis prize money, Formula 1 points. Nothing deleted; the five hardest to picture (melting point, water footprint, size of planets and stars, horsepower, depth) leave Today's trivia from 11 Nov and are not in For you | `subjects`, `engine.test.mjs` (no past day's puzzle changes when a category is added), `check-decks` |
| "Just assess the celebrities or related categories to see if people would know those facts. Optimise them so people can actually attempt them" | Instagram followers, Net worth, Birth years, Album sales and Spotify streams were checked card by card; obscure names that give no foothold were swapped for ones people know, with new numbers read from their pages | `check-decks` |
| Research on categories and trends, on virality, and on trivia itself ("let's first focus on the research and interpreting it") | Three reports in `reports/`, with notes in `research_notes/`. The game itself was not changed on the strength of the trivia research | the reports |

## Kept on purpose

- Today's trivia picks a category by date. A category now carries the day it was added, so adding one never changes a day
  that has been; every day up to 10 Nov 2026 comes out exactly as before.
- Up to six players get towers at the end; a bigger room keeps the ranked list.
- In a game, the lanes show you and up to three others, leaders first, with "+N more".

## Checks at ship (10 Nov 2026)

| Check | Result |
|---|---|
| `npm test` | 107 of 107, all 44 decks fit to play |
| `python3 test/final.py` (every part) | 1,151 of 1,151, then `passphone rooms subjects fire` again after the last change: 146 of 146 |
| `python3 test/final.py faults` | 62 of 62 planted bugs caught, ten of them in the fire |
| `python3 test/play.py` | 2,239 of 2,239 (the first run caught the tabs scrolling the page 4 px sideways at 320 px; fixed) |
| `test/sweep.py`, all 13 languages, six widths | nothing new beyond the known noise (screen-reader text, a number caught mid-roll); long words hyphenated on 320 px tiles as before |
| `test/fitlangs.py` | the new labels fit; the long film and book titles cut at 320 px are from before this round |
| Fire, measured | worst jolt in a frame 0.77 → 0.04; ten planted fire bugs caught |
| Translations | 12 languages: 18 lines, 399 sport tiles, 201 celebrity tiles, 96 shortened facts; each language read by a second reader (about 50 to 120 corrections each) |
| Live site | the earlier full check ALL GOOD; Round 8 on live: subject tabs, Sport tab, the invite's words, the invite picture (Latin, Hindi and Chinese names), two phones in a live room (lanes, towers, both agree who won), no errors |

## Not checked

- A real phone, and how the shared tower picture looks in a real WhatsApp chat.
- Whether the new invite and the towers bring more players: there is no data yet.
