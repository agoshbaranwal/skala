# Round 15 (11 Nov 2026, night): History, a clearer home, a way back from Play with a friend

## His words

- "The learned section. I think it should also have game history. And it can be made better, think of ideas that we are
  missing"
- "the profile has a whole sentence with past puzzles. 1 daily puzzles played. To me this sounds wrong ... 0 perfect makes
  no sense ... 3 tiles learned 3 to practice makes no sense to me. Remove it altogether."
- "On home page, 'Put things in order' makes no sense at all. Replace it with something more obvious. Also, it is not
  obvious that Put things in order is a part of Today's puzzle."
- "Below Play I have 'play with a friend'. Once I click on this I have no option to go to play. Also, the option to
  'pass this phone around' is not too important. Add it as a smaller button beside Send invite. Also, the links of play
  with a friend and pass this phone around should be more prominent"
- "When I click on sign in via google it shows an error. Remove this option. Just entering email is fine."

## His picks (mockups: https://claude.ai/artifact/5TPaox8PpTzSY8JnMksKZE)

- Learned: **A, two tabs**, "But add to it the strip of this week stats. Change the name of Learned Tab to History."
- Ideas: **Your week** (not: play the same tiles again, challenge from History, tiles found, Past puzzles moved).
- Home: **A, "Today's puzzle" as the heading.** Friend: **A, its own button under Play.**

## What each became

| He said | What it became | Held by |
|---|---|---|
| History | The tab and its page are **History** (a clock icon). On top, **This week**: games played, how many placed right, the most played category, and **Share** (a picture of your week, or its words where a phone can't share a picture). Then two tabs: **Games**, every finished game by day (Today, Yesterday, then dates), newest first, with its category, way, difficulty, time, score and a New best or medal badge; and **To practise**, the tiles you missed with their Practise buttons. A tap on a game opens it: the score, and its tiles in their true order under the category's own ends (Tallest ... Shortest), each marked right or wrong; a Rush shows its pairs, the higher one in bold. Play again starts a new game of that category, the same way and difficulty | `history` |
| What History keeps | Classic, Rush, today's puzzle, World Tour, practice, a friend's challenge and games with friends, up to the last 120, on the device. Daily puzzles played before History arrived come in from their results | `history` |
| You | "0 daily puzzles played, 0 perfect" is a plain row: **Past puzzles · 4 played ›**. "3 tiles learned, 3 to practise" is gone | `history` |
| The home | "Put things in order" is the name's line, small, under **Skala**. The date and **Today's puzzle** head the puzzle's card (which now names the day's category, e.g. Population); **Topics** heads the posters | `ways`, `langs` |
| Play with a friend | Under Play, an outlined button of its own. Its sheet has a back arrow to Play (your choices kept). **Pass the phone** is a smaller button beside Send invite; "Or send an invite" takes you back | `history`, `passphone` |
| Google | Signing in asks for an email only | `account` |

## Judgement calls

- **"Got it"** (tiles you missed, then got right) was a third list in Learned. His pick has two tabs and he found "tiles
  learned" confusing, so it went; the tiles still leave To practise when you get them right.
- **Play again** on a game from History starts a new game of the same category; replaying the same tiles was the idea he
  didn't pick.
- **This week** runs Monday to now. "History" needed its own word in every language (the topic "History" is the school
  subject: German Geschichte vs Verlauf), and "Games" too (the video-games category).
- **The stylesheet** grew past its limit; it now ships without its developer notes (147 KB to 134 KB, 24 KB compressed),
  so no limit was raised. The notes stay in src/.

## Found while building, and fixed

- The History rows and tiles first drew white text on white: new cards have to be on the stylesheet's list of card
  surfaces.
- The week strip took the streak page's older `.ru-week` style (an almost clear background); renamed `.ru-hweek`.
- On a 320 phone in German, Russian and French: "Fußball-Ablösesumme" broke mid-word and a daily row's eight squares
  squeezed its name to one letter a line; Send invite didn't fit beside Pass the phone. Long names now get a little
  smaller, the list shows a daily's score without squares (its page has them), and both buttons wrap their words.
- My first edit to the phone suite had a syntax slip, so its first run never started; fixed and run.
- A translator caught that the week's share line would lose its number in eleven languages ("games played" there is a
  label without the number); it uses a counted word now ("23 Runden"). The second reader fixed Russian "most played" and
  the Turkish share line.

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| `python3 test/final.py history` (new) | 38 of 38 |
| `python3 test/final.py ways account passphone langs round9 history coach rooms` | 851 of 851 |
| `python3 test/play.py` | 2,200 of 2,200 |
| Planted faults for this round (tab called Learned, History keeps nothing, no way back to Play, the old heading, Google back) | 5 of 5 caught; all 86 targets checked present |
| German, Russian and French on a 320 phone: home, History, You, the sheet, the friend sheet | nothing cut, no sideways scroll (after the fixes above) |
| After those fixes: `python3 test/final.py history passphone ways` | 100 of 100 |
