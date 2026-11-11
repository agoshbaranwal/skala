# Round 16 (11 Nov 2026, late): accurate analytics, the installed app, the home's Play, the difficulty everywhere

## His words

- "you have changed the vercel link name. Will the triviw link also work? A lot of people have it." Yes: triviw.vercel.app
  stays on the project and every link to it opens the same thing on playskala.vercel.app (checked live).
- "polish the analytics page a bit. Also, make sure that I have the number of unique devices that played the game
  accurate. Right now I don't think it is. Then check for all the numbers and data if they are accurate or not."
- "Make the fire smaller on the streak page."
- "When I am opening my installed app, I see the web version. Why? fix it"
- "On the home page I see - 3 of 8 below population. No need to write it. I don't see a button to play the todays
  puzzle game. Just the share button is there."
- "in medal section - the see all 61 should be see all categories. And button should be of different colour."
- "once the difficulty is set to something, the whole UI/UX should change accordingly. Right now this is not consistent"
- (Settle it and Know me: his picks are in ROUND17.md.)

## What was wrong with the numbers, measured on the live rows

| Problem | Size | Fix |
|---|---|---|
| "Players" counted every device that opened the page | 97 "players"; 18 had started a game | Players = devices that started a game; Visitors shown apart |
| Automated browsers counted as people: my checks after each release, and bursts of 2 and 4 first visits in the minute of every deploy | 7 of the 18 players; 70 of the 79 one-visit devices | Left out by name (`private.excluded_devices`, 77 rows with the reason); from now on the database refuses counts from browsers that say they are automated (HeadlessChrome, Lighthouse, crawlers) |
| A share was counted at the tap, even if the share sheet was closed unsent | every closed sheet | Counted once it goes (shared, or copied) |
| Days were cut at midnight UTC (5:30 in the morning in India) | every "by day" figure | Days are India time |
| His own phone and computer counted as players | unknown | "Don't count this device" on the dashboard |

Real figures after the fix, all time: about 20 visitors and 11 players, his own devices included until he leaves them out.

## What each became

| He said | What it became | Held by |
|---|---|---|
| Analytics | The period in one sentence on top; Players, New players, Games started (and finished), Visitors, Shares sent, Viral factor (new players brought by shares, per player); the share loop now Shares → Visits → New visitors → Played → Shared on; "Since the start" as a period; the key remembered on his device (Forget it at the bottom); Your devices: counted or not, one tap | `counts` |
| The installed app | An app installed from triviw.vercel.app stays there, as an app, with its own progress: sending it to the new address made the phone show a web page in a browser bar. Links in a browser still move | `test/move.py` (case 6) |
| The fire | 190 to 124 on the streak page | |
| Today's puzzle, done | No score under the category; Play (today's tiles again, for fun: the day's result stays the first try, nothing new is counted as today's) with Share beside it | `test/play.py` daily |
| See all | "See all categories", outlined like Play with a friend, so it stands out on the white card | `coach` |
| The difficulty everywhere | Every page already wore it; the white home didn't (its tab, icons, links and today's peek were always purple) and today's puzzle was always purple. Both now wear the difficulty chosen; only the Skala mark keeps the brand's violet | `worlds_quick`, `test/play.py` worlds, faults |

## Found while building, and fixed

- A new helper took a name already used in the same file: the script didn't load at all, and the 107 unit tests still
  passed (they don't load the built script). The build now refuses a script that doesn't parse.
- The dashboard's buttons did nothing: its element helper turned click handlers into text. Fixed, and tested.

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| The new database rules on planted data (bots in one minute, a test device, a headless browser, a phone called Cubot, the owner's device on and off) | all as planted |
| `python3 test/final.py counts worlds_quick streak streak2 streak3 fire history ways coach names links` | 327 passed, 2 checks still expecting the old wording, updated: `coach names` 84 of 84 |
| Planted faults: today's puzzle ignores the difficulty, the home's tab stays purple, a closed share sheet still counts | 3 of 3 caught (88 in all, every target present) |
| `python3 test/play.py` | 2,197 of 2,198; the one expected Today's puzzle in purple at Hard, updated: `worlds` 128 of 128 |
| `python3 test/move.py` | all good, with the installed app |
