# Round 18 (13 Nov 2026): what was left of Rounds 16 and 17, finished

## His words

- "I need you to go through the previous prompt again, see what is left complete all of it in one go"

The previous prompt is in ROUND16.md and ROUND17.md. What was left of it:

| Left over | Why it was left | Now |
|---|---|---|
| "check for all the numbers and data if they are accurate or not" | Players and visitors were fixed and checked; the other numbers weren't each checked | Every number on the dashboard checked against its own query on the live rows (below). One rule was wrong, fixed |
| Blind rank's opinions half (his pick B: "opinions (5 snacks) are compared with your friends'") | I judged that How well do you know me already covered opinions. That went against the mockup he picked | Built |
| The dashboard still had a "Settle it and accounts" section | Settle it left the game in Round 17 | Replaced by Friend games |
| The new screens in all 13 languages | Only German and Russian at 320 were looked at | Every new screen, 13 languages, at 320, 390 and 1280 wide, held by a test |
| My Round 17 report said two Call it test entries were live | Wrong: the live tables hold no calls and no quizzes (checked 13 Nov: 0, 0, 0, 0) | Corrected here |

## The numbers, checked one by one (live, 13 Nov 2026, last 30 days and since the start)

Each figure the dashboard shows was computed again by a separate read-only query on the live tables, leaving out the same
devices, and compared: visitors, players, games started and finished, shares, new players, players who had played
before, players who shared, played a second game, the games by kind and by day adding up to the total, the shares by
kind adding up, new players by source and by day adding up, days in India time, signed-in players. All matched.

| Found | Fix |
|---|---|
| "Came back the next day" counted a player as able to come back after 1 day, though their window runs to 2 days; "a week later" after 7 days for a window that runs to 9. A player still inside the window read as one who didn't come back | Each waits for its window to close (`supabase/migrations/20261113000000_dashboard_friend_games.sql`); the labels say "who started 2 days ago or more" and "9 days ago or more" |
| His own phone or computer counted as a player: the device that signed in the same minute his account was made | Left out (78 devices left out now). Players now 20, visitors 38 over 30 days. To undo: open the dashboard on that device, Count it again |
| No automated visitors since the last two releases: no bursts of first visits at release times | Nothing to fix; the database refuses browsers that say they are automated |

Devices, not people: a phone's browser and the same phone's installed app are two devices, as are two browsers.

## What each became

| He said | What it became | Held by |
|---|---|---|
| Blind rank, opinions | Blind rank opens on Facts; Opinions beside it lists things to rank by taste (favourite foods, holidays, weekends, superpowers, pets, drinks, and in English the Indian lists: SRK films, mangoes, street food, sweets, biryani, captains, tea-time snacks; plus Friends characters, travel, chores, ice cream, kinds of film, breakfast). Five come one at a time, placed blind. The end shows your order; Compare with friends sends it. A friend places the same five blind and sees how many are in the same place as yours, and under each one that differs what you put there; Send yours back sends theirs, and you see the comparison straight away (no playing again) | `friendgames`, faults |
| Dashboard | Friend games: Blind rank games (how many were opinions), Blind rank links sent and visits from them, quizzes made and friends per quiz, quiz answers and the average score, calls made and friends per call, friends' calls and how many calls are decided; signed-in players under it. Settle it is gone from the dashboard | `counts`, faults |
| (found) Link previews | A link from Blind rank, its opinions, How well do you know me or Call it showed the plain preview in WhatsApp. Each now names itself: "Blind rank: can you beat 3 of 5?" with who sent it and the category's picture; "Do you agree with Asha?"; "How well do you know Asha?"; "Call it: Who tops the league?" with who asks | `test/preview.test.mjs` |
| (found) Blind rank's header on a phone | At 320 wide even "Population" was cut to "Popul…"; at 390 "Einwohnerzahl" and "Popolazione" broke in two; an opinions title ("Your favourite ways to spend a weekend") was cut in six languages. On a phone the small picture beside a category's name goes and the name can take two lines; an opinions title has a line of its own under the row | `langs_party` |
| (found on the live dashboard, after release) The word "null" | Under Friend games, where the note about kept quizzes is left out on periods of 60 days or less. Fixed; the dashboard test now fails on any stray null, undefined or NaN (a planted fault: caught) | `counts`, faults |
| (found) A stale check | `test/play.py`'s list of past puzzles worked out each day's category without the rule that fan packs are never everyone's puzzle (in the game since Round 10). It showed only now that 11 and 12 Nov, when the packs arrived, are past days. The check was wrong, not the game | `play.py` phone_archive |

## Judgement calls

- Opinions aren't scored and don't go into History (History is the record of scored games).
- Lists whose things change with the language (seasons, pizza toppings) are left out of Opinions, because a link carries the
  things' numbers; a friend in another language would see different things.
- The quiz and call links now carry the maker's first name (and the call's question) so the preview can say it. The friend sees both anyway when the link opens.

## Checks

| Check | Result |
|---|---|
| Live audit, every dashboard number against its own query | all match, 30 days and since the start |
| `npm test` | 108 of 108 (a new preview test: the friend games' links) |
| `python3 test/final.py friendgames counts` | 76 of 76 (the opinions flow on two phones; the dashboard's friend games against the database; a planted player inside their window) |
| `python3 test/final.py langs_party` (new) | first run 692 passed, 10 failed (the header, above); after the fix every language passes: 270 of 270 (de it nl id fr) and 486 of 486 (en es pt it ru tr ja ko zh) |
| `python3 test/final.py langs langs_wide names_fit` | 622 of 622 |
| `python3 test/final.py friendgames counts history coach tabs ways links worlds_quick names settle settle_alone knowme rooms passphone account` | 481 of 481 |
| Planted faults (friendgames and counts parts; all 93 targets present) | 8 of 8 caught, 3 of them new: opinions compared with your own order, a friend's link replaying instead of comparing, the dashboard showing Settle it |
| `python3 test/play.py` | 2,199 of 2,200; the one was the stale check above, fixed: `phone_archive` 17 of 17 |
| Translations | 15 lines in 12 languages; the second reader changed lines in 9 (natural idiom, the game's own words, Russian sentences that keep a name in its plain form, polite Japanese) |

## Then he asked: "You sure everything from the prompt is addressed properly? And there is no loss in work due to my interruption about finishing work?"

Checked against the transcript and the live site, not from memory.

| What was checked | Found |
|---|---|
| The work in progress when he said "quickly wrap up and push what is done" (11 Nov) | A German and Russian check of the new screens at 320. Its findings: the Blind rank header was cut (fixed in this round); the chips row on How well do you know me is the usual sideways row; the rest were the streak fire mid-animation. Nothing was lost; nothing else was in progress |
| The live check right after that release printed "a missing quiz code: 500" | The server answers "gone" with a server-error code; the game reads the word, so a dead link says "This quiz has ended" (checked on the game) |
| Every item of his Round 16 message | Each held by a test that passed today: the old address (`move.py`), the installed app (`move.py` case 6), the fire, today's puzzle Play (`play.py`), See all categories (`coach`), the difficulty (`worlds_quick`, `play.py` worlds) |
| The difficulty on the new screens (Friends, Blind rank and its opinions, quiz, Call it) at Easy, Medium and Hard | Every screen wears the colour chosen |
| The friend games against the mockups he picked | Two parts were missing, now built (below) |

| From his picked mockup | What was missing | Now | Held by |
|---|---|---|---|
| D, Call it: "Locks when the season starts" | No closing time: friends could still lock a call after the event, until the maker entered the result | The maker can set when calls close (optional). The call says "Calls close 15 Nov, 18:00"; after it, the server takes no calls, a friend who never called sees it closed, and the maker still enters the result once | `friendgames`, `langs_party`, faults |
| B, Blind rank's result: your five, each "right" or "really 4th" | The end showed the true order with ticks, so you couldn't see where you had put each one | Your five in your order, each "Right" or "Really number 4", with its number | `friendgames`, faults |
| (found) Call it: decided while a friend was picking | The friend's lock said "Couldn't connect, try again" | "It's already decided" | `friendgames` |

Migration: `supabase/migrations/20261113000001_call_lock.sql`.

### Checks for this pass

| Check | Result |
|---|---|
| `npm test` | 108 of 108 |
| `python3 test/final.py langs_party` | 780 of 780 (13 languages, 320, 390 and 1280 wide, now with the closing time and a closed call). Found first: in German, Dutch and Russian at 320 the result's tag squeezed long country names until they broke ("Argentinien"); the tag moved under the name |
| `python3 test/final.py friendgames counts history coach names` | 211 of 211 |
| Planted faults (friendgames, counts) | 11 of 11 caught, 2 new: the result shows the true order again; a call takes calls after its closing time |
| `python3 test/play.py` | 2,200 of 2,200 |
| `python3 test/move.py` | all good (the installed app, the old address, old analytics links) |
| Translations | 7 lines in 12 languages; the second reader changed 15 (labels no longer end on a bare "until", shorter tags) |

A lesson on the checks themselves: three runs of the language test failed with a missing Friends card. The cause was the
planted-fault run alongside it: it plants each fault in the built game file that the other run was reading, and one
fault renames that card. Never run the fault run beside another suite. The language test now also waits for each page
and button, and says what was on screen if one never comes.
