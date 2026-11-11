# Round 14 (11 Nov 2026, night): a short medal case, a game that teaches itself, two bests

## His words

- "in profile, make sure that the medals section is short. Do the best way you can."
- "instead of question mark in game, make it a short and easy to follow tutorial that does not hinder the gameplay
  experience and does not make the user lose focus or run away"
- "There is a 'world tour' score section. it should be removed as there are only 2 sections - rush and classic"
- "dont ask any questions. you have full autonomy, take judgement calls where necessary"

## What each became

| He said | What it became | Held by |
|---|---|---|
| Medals short | You shows the medal count (how many of 61, and gold, silver, bronze), then six categories at most, the best you've done first (gold, then silver, then bronze, then the highest best without a medal), the line saying what each medal needs, and **See all 61**. That opens every category on a page of its own, **Medals at Medium**, with the Easy/Medium/Hard switch; Back returns to You. Someone who hasn't played yet sees the count, the line and See all, no empty tiles. You went from 3,638 px tall on a phone to about 1,360 | `coach`, `test/play.py` |
| A tutorial instead of the ? | The ? is gone from every game. A first Classic game shows one line just above the tile in your hand ("**Pull the tile up** and let go where it belongs, or tap a +"; on a computer "**Drag the tile** to where it belongs, or click a +"), and a finger that pulls the tile up. Nothing to close: any touch takes it away, the first move marks it learned. The first wrong tile says "A wrong tile costs a heart" for two seconds. A first Rush shows its two rules under the question ("A wrong one costs 5 seconds", "3 right in a row adds 2 seconds") until the first tap; Rush's clock waits for that tap, so reading costs nothing. Each shows once. **How to play** is the first row in the game's gear | `coach`, `gear`, `rush`, faults |
| No World Tour score | You's bests are Classic and Rush. The World Tour itself stays: it is a Classic run through every category (All topics, A mix of every topic) | `coach`, `test/play.py` |

## Judgement calls

- **Which question mark.** The game's header had a ? (How to play) beside the gear; the tile in your hand also shows a ?,
  which hides its number. He meant the first: the tile's ? is the game itself.
- **Players from before** already know Classic: anyone with games played when this arrived skips the Classic line and the
  heart line. Rush is new to everyone who hasn't played it, so its rules show once for them too.
- **His older rule** (ROUND2, 8 Nov 2026: "No tutorial text/animation a normal person doesn't need; any hint left goes
  away with one tap") still holds: one line, once, and any touch takes it away. The tests that said "the first game has
  no tutorial" now say what's true: no box to read or close, no question mark, one line that never takes a touch.
- **Every word of the tutorial was already in all 13 languages** (from the old How to play), so it needed no new
  translation. One new line, "See all {n}", in 12 languages, with a second reader (Russian changed to
  "Посмотреть все {n}").
- **The store listing** folds World Tour into Classic ("One category, or all of them in one run").
- **CSS budget**: the new styles pushed the stylesheet over its 30 KB limit; ten unused style classes (old stat boxes,
  tables, tools, nudges) came out instead of raising it.

## Found while checking, and fixed

- On a computer the next tile waits at the top right, not at the bottom: the line sat off the top of the screen. It now
  goes above the tile on a phone and under it on a computer.
- On a 320-wide phone in German and Russian, Rush's two rules covered the top of the first card by 25 to 43 px. They now
  take their own room (and keep it while they fade, so nothing moves under the finger).
- The new check for You's bests read "Classicin a row" (the name and its small line run together in the page's text); it
  now reads the names alone.

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| `python3 test/final.py coach` (new) | 63 of 63 |
| `python3 test/final.py gear rush round9 streak ways tabs` | 254 of 254 |
| `python3 test/play.py` | 2,192 of 2,193; the one was my new check's reading (above), fixed and `phone_tour` 42 of 42 |
| After the two layout fixes: `python3 test/final.py coach rush gear` | 162 of 162 |
| Looked at: a computer, a 320-wide phone in German and Russian, a 390 phone in English | the line in view and clear of the path's +s and the end's name; Rush's rules above the cards; You with no sideways scroll |
| Planted faults for the new part (case lists everything, World Tour back, no tutorial, the line takes touches, Rush's rules stay) | 5 of 5 caught |
