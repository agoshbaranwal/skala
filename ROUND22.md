# Round 22 (14 Nov 2026, night): History

## His words

- "Now, we need to work on this History section. What can we do about it? I have 3 suggestions. In history you should
  also show games played with friends. And an option to only show those games or just single player games. Another is that
  I see new best on a lot of cards. It should only be on one card. Also, Practice area isn't well managed, Group the tiles
  under one game. In general also, for the whole history section see what you can do with the ui ux and design"

## His picks (mockups drawn in the chat, then one batch of questions)

| Question | His answer |
|---|---|
| How to switch between all games, solo games and games with friends | **All / Solo / With friends chips** under the Games tab |
| Where "Best" goes | **One per record**: only on the game that holds the current record for its category, way and difficulty |
| How to group the tiles to practise | **3b: one card per game** you missed them in |
| Anything else | **Your bests**: a sideways row of small cards under This week |

## What each became

| He asked | What it became | Held by |
|---|---|---|
| Games with friends in History | Every game with friends is a line: Play together (its way, "with Asha, Ravi", and once everyone has finished "You won", "Kabir won" or "A tie for first", the score under it), a friend's Know me you answered ("Asha's favourite foods", 8 of 10), your own Know me ("Your favourite pets"), and every call you made or locked (its question; its points once decided, "Results are in" until you open it). Each opens what it was: the game, the quiz, the call. Know me and Call it wear their Friends-page drawings. Changing a call or answering a quiz again updates its line instead of adding one | `round22`, faults |
| An option to show only those, or only solo | Three chips, **All**, **Solo**, **With friends**, above the list; the choice is remembered; With friends with nothing in it says "No games with friends yet" and offers Play with a friend | `round22`, faults |
| "New best on a lot of cards. It should only be on one card" | **Best** only on the game that holds each record now (its category, way and difficulty): the newest of the games that set one. When you beat it, the badge moves. The game's own page agrees | `round22`, faults |
| "Group the tiles under one game" (3b) | To practise is one card per game you missed tiles in, newest first: the category, when and which game ("Today · Classic · 10:42", "Today · No. 14"), the tiles by name only (the answers stay for the game), one **Practise N** button; a tap on a tile shows its fact. Tiles missed before History kept the game come last, one card per category, "Earlier" | `round22`, `play.py`, faults |
| "The whole History section: UI, UX and design" (and his extra pick) | **Your bests** under This week: one card per record, most recently played first (7 in a row · Height · Classic · Medium, 14 right · Price · Rush), a tap plays it again. Long friend results wrap on small phones; the list rows, chips and cards in the game's look, light and dark | `round22`, `contrast`, `langs` |

## Found and fixed

| Found | Fix |
|---|---|
| A Classic game played with friends never reached History at all (the end of a game with friends returned before History was written; only Rush with friends was kept). Very likely what he noticed | Recorded with the room's code; the end screen then adds who played and who won |
| "New best" was stamped on every game that set a record at the time it was played, so it piled up | Best is worked out from the list: only the record holder |
| The tiles to practise showed their answers (value) on every row | Names only, as on the board; the fact on a tap |

| The Android app, tried on an Android 15 emulator for the first time | It was built with no server in it (a build on this Mac leaves the server out for the tests): no Know me, no Call it, no counts. `npm run android` / `ios` now build with the live server (`scripts/app-build.mjs`). Also there: the tab bar sat under Android's navigation bar: before Chrome 129 (Android's WebView 124 on that phone) a size container held anything fixed to the screen, so the game now checks for that quirk and, on a phone-width screen, drops the container; and every safe-area inset reads Capacitor's value too |

## Translations

7 lines (All, Solo, "with {names}", "{name}'s {what}", "No games with friends yet", Your bests, Earlier) in 12 languages,
a translator then a different second reader (who changed the Spanish quiz title). The "{name}'s {what}" line is written in
each language so that no name or list can break it (no possessive ending on a name). `i18n/PENDING.md`: 0.

## Checks

| Check | Result |
|---|---|
| `round22` (new) + `history` | 80 / 0 |
| `rooms` + `friendgames` + `round21` + `room_rules` | 203 / 0 |
| `langs` + `langs_wide` | 613 / 0 |
| `names_fit` + `contrast` + `tabs` + `coach` + `links` + `counts` | 151 / 0 |
| `play.py` | 2,198 / 0 |
| `npm test` | 110 / 0 |
| Planted mistakes (his middle way: the parts this round touched, `round22`, `history`, `rooms`, `contrast`) | 17 of 17 caught; all 144 faults plant |
| Looked at | phone light and dark, German at 320 (no sideways scroll; a long "Du hast gewonnen" wraps), computer |
