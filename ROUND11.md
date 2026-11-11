# Round 11 (11 Nov 2026): no comparisons, a new home, the mode after the category

## His words

1. "'1 place too high' does not add value, I have eyes. I can see. Or statements like - 1.5 times the number of streams
   of the song Imagine. These things don't add value. Remove that from everywhere. Feel free to give an interesting
   useful fact."
2. "After game is over, just above play again I see a box with things like 'you missed this one' and 'you put it 1 place
   too high'. These are useless. The only useful fact is the fact there."
3. "Choosing a play style without knowing anything about the play style is difficult ... people choose a game category
   then a game type - then they choose the play style ... the current animation of the whole background changing with
   play style will transfer to the difficulty mode."
4. "The area just below play where you have common categories needs to be simplified ... Most played need to be minimal."
5. "We need to remove the first time player friction. On the home page there are too many CTAs."

## His picks (mockups: https://claude.ai/artifact/Sjb6pJ4dfj1f79oJ8ygWjw, four rounds)

- Mode after the category: **A, one sheet** (the modes with their lines, the difficulty, Play).
- Colour by difficulty: **Easy teal, Medium purple, Hard crimson** (his Round 5 colours, from the modes).
- After two rounds of "rethink it": **"Every card is a game"**, then "Clean white has a better layout and structure but
  Posters has better design and colours", then **version 1: a white page with the poster cards**.
- The four topics: **Movies, Sports, Food, Music** ("categories that everyone knows").
- Yes to both changes this makes to earlier picks: With a friend leaves the side of Play (there is no Play; it is a row
  of its own), and "What do you like?" on a first visit goes (the home asks it).

## What each became

| He said | What it became | Held by |
|---|---|---|
| No comparisons | The bubble beside a placed tile is the tile's fact and nothing else (no "Correct", no "1 place too high", no "3 times the streams of"); a tile with no fact gets no bubble; Rush keeps the seconds a tile won or cost. The tile's details lose "Above it / Below it"; Learned loses "You put it above X" (keeps "Missed 3 times") | `bubble`, `rush`, `phone_learning`, `phone_details_end` |
| ... "from everywhere" | 70 facts that were comparisons with other tiles (36 caffeine, 24 water, 13 sugar; e.g. "A can of Coca-Cola has about six times as much") rewritten as real facts, each from a page read for it (`factSource`); 3 left empty rather than weak. Translated into all 12 languages, each with a second reader | `npm test` (shape), the decks' `factSource` |
| The end box | One tile's name and its fact: the tile missed by most if it has a fact, else any tile of the game that has one; nothing when none has. Same in Rush and Classic | `phone_details_end`, `gameover` |
| Mode after category | A category opens a sheet: Trivia, Rush, Classic with their one line each, Easy/Medium/Hard, Play, Play with a friend. It remembers the last way and difficulty; a new player's first three games are on Easy | `ways`, `round9`, `round10` |
| Colour follows difficulty | `data-world` (easy, normal, hard) carries the colour; a game wears its own difficulty, today's trivia and practice wear Medium; tapping a difficulty spreads the colour from the button, the animation the modes had | `ways`, `worlds_quick`, `worlds` |
| Fewer CTAs | Home: date, "Put things in order", today's trivia (a peek at its first three tiles on the path, numbers hidden), four posters, More topics, Play with a friend. About 12 things to tap on a phone's first screen, down from 22. No mode buttons, no difficulty pill, no 14 tabs, no shelves | `ways`, `phone_home_hints` |
| "Most played" | Four topics as posters, each with a line of what's in it; More topics opens All topics: every subject and the four packs as posters, a mix of every topic, and a search over every category | `subjects`, `phone_hub` |

## Judgement calls

- **Poster colours.** The mockup's brighter orange, green, red and blue failed the game's own contrast check for the
  small white line (orange was 2.4:1). Each is now the brightest version that keeps 4.5:1; Food moved most (to a burnt
  orange).
- **Crimson's chips** are tinted deeper, not lighter, as teal's already were: the two-card game's counter on Hard fell to
  4.3:1.
- **Exit from a game** still goes home (the end panel's button says Home), not back to the topic page.
- **A ?pack= link** opens that pack's page.
- **The topic and All topics pages** count as calm for the update check, like the home: a new version can load there.

## Found while checking, and fixed

- The home's new column was named `ru-home`, the class `page()` already gives the home page itself: on a computer the
  page took the column's 640 px limit and the posters were squeezed to 75 px. Renamed `ru-homecol`.
- Long words on the posters ("Erscheinungsjahre" on a 320 phone) now get a little smaller instead of breaking; so does
  "Малоизвестные" on the sheet's Hard button.
- The posters' pictures break out of the corner by design: they sit in their own clipped layer, so the language sweep's
  "spills out of its button" check stays meaningful (it had flagged every poster).
- The phone tests found the Hard crimson too light under the two-card game's small counter (above).

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| `python3 test/final.py all` | 1,449 passed; the 18 failures were all old-home checks or the poster/column bugs above, each fixed and rerun green |
| `python3 test/play.py` | 2,193 of 2,194; the one was a check measuring the old mode buttons, rewritten and green |
| `python3 test/sweep.py`, 13 languages, 6 widths | after the fixes: en 86, es 148, pt 152, fr 143, de 163, it 141, nl 144, ru 196, tr 101, id 135, ja 132, ko 108, zh 104 (Round 10: de 235, nl 220, ru 277). What remains is the known kinds: the screen-reader line, the fire's box, the tab bar over a page that scrolls, a page still sliding in |
