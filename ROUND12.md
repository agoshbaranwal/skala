# Round 12 (11 Nov 2026): Skala

## His words

- "NEW NAME: Skala (said SKAH-lah). It replaces Triviw everywhere players see it. Keep the line 'Put things in order'
  under the name." Why (his): the game is about ranking things by size, not quiz trivia, and every plain ordering name
  already belongs to another game. Skala means "scale" in German, Indonesian, Polish and Swedish; Latin scala is
  "ladder"; Russian скала is "cliff", which he knows and is fine with.
- "use the logo proposed for Ordo while the name will be Skala" (the names page: three stacked tiles, each wider than
  the one above, the widest yellow).
- "triviw.vercel.app must keep working and send people to the new address, with a one-tap move of their streak and
  records." Domains free on 11 Nov: skala.game, playskala.com. He buys one.
- "change the app id (com.agoshbaranwal.triviw) and the app name ... before the first upload. The internal 'rankup:'
  storage keys can stay."
- "Only two modes. Classic and Rush. Rush is not a timed classic. Rather this third mode with timer will be rush."
- Rush's clock: "do some research and thinking, this is a different game I leave it upto you to decide. Think about the
  gameplay experience and how to make it most enjoyable and shareable and replayable".
- "we don't mention trivia anywhere because this game isn't a trivia ... Just write Box office puzzle or something
  similar ... 'Can you put something in order' firstly does not make sense ... do a complete sweep of the app to see what
  content you can improve." (This ends the Round 8 rule that invites always say "trivia".)

## What each became

| He said | What it became | Held by |
|---|---|---|
| The name | Skala on every screen, the page title, link previews, the loading screen, the installed name, notifications, the share pictures, the privacy, counts and reset pages, the store files. The name and the address on pictures come from one place (`brand` in ui.js) | `names`, `test/preview.test.mjs` |
| The Ordo mark | One definition (`MARK` in ui.js: [x, y, w, h, r] on a 96 square), drawn by the header, the move card and both share pictures; the same numbers in tools/make-assets.py (every icon and the 21 splash screens), index.html (loading screen, favicon), tools/og.html and api/og.mjs | `names` (three tiles, each wider, the widest yellow), the icons' pixels |
| Two modes | Classic = the path, three mistakes and you're out. Rush = two cards against a clock. The timed path and the untimed two cards are gone. A way saved as "tot" is Rush | `ways`, `round10`, `rush` |
| Rush's clock (my decision) | 60 seconds from the first tap; a wrong pick costs 5 seconds and the run goes on; every 3 right in a row gives 2 back; the clock stops while the answer shows; pairs start far apart and get closer as a run grows, a miss starts them far apart again; the same link gives a friend the same pairs. Why 5, not today's 3: in a simulation of 60 seconds, someone tapping at random every 0.7 s scored 14.9 at a 3-second cost and a casual thinker (2.5 s a pick, 70% right) 13.6, so guessing paid; at 5 seconds guessing scores 10.1, casual 11.3, a good player (2 s, 85%) 22.1 | `rush`, `rush_run`, faults |
| Old links | A Rush link from before (the path against a clock) counted right answers in 60 seconds too, so its score stays one to beat; an old two-card link (a run, no clock) opens Rush with no score to beat. Old rooms made for the two cards play Rush | `rush`, `test/preview.test.mjs` |
| Bests | Rush's bests start fresh (`rush2:best`): the old Rush was a different game. You shows Classic, World Tour and Rush | `rush` |
| No "trivia" | Today's puzzle, Past puzzles, "{game} puzzle", "Mixed puzzle"; the invite is "Box office puzzle: who gets more right?" (no "Can you put ... in order"); Know me says "Rank my favourite foods" | `names` (no reachable page says trivia), previews |
| The move | When the build knows the new address (SKALA_HOME in .env.local), triviw.vercel.app shows one card, "Triviw is now Skala", and one tap carries the streak, bests, medals, notebook and settings in the link itself (after a #, never sent to a server); the new address takes them in and tidies its address. A device with nothing to carry goes straight there with its link intact. A device that played on both keeps the longer streak and the better of each best. Not now keeps the old address working for that visit | `test/move.py` |
| App ids | com.agoshbaranwal.skala, name Skala (iOS project, Info.plist, Capacitor, the Android TWA manifest). The Android TWA's host stays triviw.vercel.app until the new address is live | |

## The copy sweep

All 642 lines read. What changed: every "trivia" (12 lines), the two lines naming Triviw, the three Know me lines that
said "Put ... in order" ("Rank ..."), the invite. The rest already followed his rules (plain words, nothing that
explains how the game works). 23 lines are new or reworded; translated into 12 languages with a second reader.

## Found while building, and fixed

- The new mark's helper passed a list where the drawing function wanted separate children: the header would have thrown
  on every page. Found by the move test before anything shipped.
- Two new lines ended with a full stop and glued two sentences together, which the copy tests forbid; reworded.
- Russian "Головоломка дня" (Today's puzzle) broke across two lines on a 320 phone: Today's heading now gets a little
  smaller to fit, like the posters. Names and the sheet's difficulty labels are fitted at once as well as on the next
  frame, so a busy phone never shows a broken word for a moment (the language sweep, run under heavy load, saw some).
- The gear check for "facts off" needed a tile that has a fact: on Hard, Height deals obscure tiles that have none, so it
  now checks on Medium caffeine.

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| `python3 test/final.py all` | 1,377 passed, 3 failed; all three fixed above and rerun green |
| `python3 test/play.py` | 2,198 of 2,198 |
| `python3 test/move.py` | the move, all cases (with a streak, Not now, nothing to carry, played on both) |
| `python3 test/sweep.py`, 13 languages, 6 widths | en 76, es 118, pt 103, fr 110, de 149, it 126, nl 141, ru 165, tr 95, id 81, ja 102, ko 87, zh 88 (all below Round 11) |
| `python3 test/final.py faults` | 76 of 76 planted faults caught (five re-aimed at the new sheet and the new Rush, one dropped: the gear no longer offers a difficulty) |
| `python3 test/update.py` | all good (a new version loads only on a calm screen; the topic pages count as calm) |
| `python3 test/fitlangs.py` | 13 languages, 7 widths: no tile name, tray name or number cut |
