# Round 19 (13 Nov 2026): today's puzzle opens the game up, friend games from research, faster

## His words (13 Nov 2026), the 17 points

1. Friend games: engaging, easy, shareable, enjoyable? If not, research similar games and take ideas.
2. A sample analytics page to send someone: players, games started, visitors and shares sent, times 5.
3. Tiles missing an essential detail ("how much milk for calories"): fix them, check all categories, only what's essential.
4. Today's puzzle opens without Classic and Rush, so people play once and leave. Rush prominent; people should consider
   other categories too.
5. Show the streak freezes in the streak section; everyone starts with 2.
6. Shorten or remove obvious text ("Play one game a day…", the 7-day freeze line, the "Lost it" line). A "?" is fine.
7. The tutorial sometimes doesn't show at the first open.
8. Classic: the top and bottom lines more prominent, "exceptionally accurate" wording; a subtle, elegant hand dragging the
   tile up until the first move.
9. The medals box: better spaced, more design, less text.
10. Remove "Counted since".
11. Today's puzzle: 4 completely different designs; the category name and "Most expensive to cheapest" better aligned
    and highlighted.
12. No date above Today's puzzle, no "Put things in order" (show, not tell).
13. The dark/light button beside the language circle.
14. Remove India-specific references like SRK (judgement allowed); keep IPL.
15. Load faster without losing quality.
16. "Hi <name> 👋" on the profile when a name is known.
17. Ask all questions in one go, then a proper plan.

His answers (mockups: https://claude.ai/artifact/JC194Su94Bx5qNnP9VvHzD):
- Today: "Option D, hand of cards, is absolutely the best option, but you need to make it shorter so that the topics are
  easily visible… They are also prompted to play a few topics that they like."
- Home: "Once someone clicks on Play, they should be able to choose the difficulty and the mode for today's puzzle."
- Medals: "A option which is a shelf works the best, but … remove the shelf … I like the idea of 'See all categories' and
  just a single line of categories shown as icons."
- Call it: "no one passes the phone around… Remove this option of passing the phone around from everywhere… ranking the
  group is not at all a common game… ready-made events is a good option, and calling it with results is also a good option."

## What each became

| He said | What it became | Held by |
|---|---|---|
| 4, 11 Today's puzzle | Card D, shorter: three fanned tiles, the name, the two ends with an arrow, Play. Play opens the sheet every category uses: Classic or Rush, Easy / Medium / Hard. The first game finished in today's category is today's result, whatever the mode and level; the share line names them ("· Rush · Hard"); Past puzzles shows a Rush day as "7 right". Medium Classic is exactly the old puzzle, so past days never change | `play.py` today box, `round19`, faults |
| 4 Other categories | After today's puzzle, Keep going: the other mode in the same category (big), and two categories from two different topics. The home's four posters become your most-played topics after 3 games | `round19`, faults |
| 5, 6 Freezes | Everyone starts with 2; players from before were topped up to 2, once. The count sits beside Longest streak, with a "?" holding two rules; the snowflake chip is on You's streak row. "Play one game a day…" is gone | `round19`, `streak*`, faults |
| 7 The tutorial | The hint used to vanish at any touch, even a scroll, and never come back that game. Now a touch pauses it; only the first real move ends it, once per device. Checked from every way in: a category, Rush first, today's puzzle, a friend's challenge, Play together, a computer, the installed app | `coach`, `round19` |
| 8 Ends + hand | The two ends are bigger, with an arrow chip. 27 of the 61 categories' names, ends or notes reworded to say exactly what is counted (16 of them their two ends) (e.g. "Most followers", "Highest fee", "Latest debut", "NBA career points"). A hand carries a faint copy of the tile to the nearest +, no words | `coach`, faults |
| 3 Missing details | Audit of all 61 categories (3,704 tiles). 38 tiles got the detail they need ("A 240 ml glass", "no rice or naan", "One 80 g piece", "sales in South Korea only", river systems named as systems), 2 lifespan values corrected. Seven categories got a short note under their two ends on the play sheet: "Summer and Winter Games together", "Regular season only", "All formats: Test, ODI and T20", "Waiting time included", "Every tournament so far", "Forbes estimates, 2025 and 2026", "At the deepest point" | `check-decks`, `round19` |
| 9 Medals | Three flat medals with your counts, one row of five category icons (medal categories first), "See all categories"; the rule behind a "?" | `coach`, faults |
| 10, 12, 13, 16 | "Counted since", the date and "Put things in order" gone. The light/dark switch beside the flag (light stays the default). "Hi Agosh 👋": a name typed in a friend game, else the sign-in email's first part | `round9`, `round19` |
| 14 India | Removed: the seven Indian opinion lists (SRK films, mangoes, street food, sweets, biryani, captains, tea-time snacks), "Monsoon", "Paneer", the biryani idea. Six new lists for everyone (excuses for being late, annoying habits, 2 am snacks, what to save in a fire, ways to wake up, holiday disasters). IPL stays. The Bollywood pack shows only to phones in India (time zone or an -IN language); crore reads as ₹ millions/billions elsewhere. Today's puzzle is the same category everywhere (checked for 400 days) | `round19`, faults |
| 17 Pass the phone | Gone from Play with friends, the Settle it pages, the words and the tests | `passphone` (a gone-check) |
| 1 Friend games | From the research (scratchpad friend-games-research.md): **Blind rank** has a board under each link (everyone who played the same five, best first; a device's first play counts), names the tile that "had nowhere to go", and lists your Blind ranks in Your games. **Opinions** opens on the biggest disagreement ("Ice cream: you put it number 1, Agosh put it number 5"). **How well do you know me** scores closeness out of 10 (2 exact, 1 one off), warm lines ("Basically Agosh's twin"), and the friend's first button is "Tell Agosh my score". **Call it**: three ready-made events (Premier League 2026–27, IPL 2027, the biggest film by 31 Jan 2027) above "Make your own call"; friends' own calls show everyone's calls once they close, and the maker gets "Enter the result" first in Your games once the closing time passes | `friendgames`, `round19`, faults |
| 1 Events, privately | An event is called by every player, strangers to each other, so it never shows a name or anyone else's call: your call; after calls close, the crowd's order (each option by its average place); after the result, your points and "Number 3 of 120 players". The result is entered once, on the dashboard (Call it events box, needs the key) | `round19`, faults |
| 15 Speed | The game script and styles minified (165 → 117 KB gzipped). The first screen loads the categories' list without tiles (2.6 KB) and today's category alone; every other tile comes in behind. Each language's words split: the interface first (German 197 → 17 KB), a category's tile words when needed. Today's puzzle starts without waiting for the rest; another category waits (a thin bar) and retries after a dropped connection | `round19`, live timing below |
| 2 Sample page | A copy of the dashboard, every count ×5 (players 100, games started 255, visitors 190, shares 20), rates unchanged, marked "Sample numbers, for illustration", no live data: https://claude.ai/artifact/1pE77VQUC9gd1snURcAzSs (private until he shares it) | looked at |

## Found in the recheck (after the login interruptions), my own mistakes, fixed

| Found | Fix |
|---|---|
| The seven category notes were written into the field the game uses for "Most medals to fewest medals": they replaced that line on the play sheet and in today's share text | A field of their own (`scope`), shown as a second line; translated in every language; a planted fault proves the check |
| Ready-made events listed every stranger's name and call ("Called by …", Everyone's calls, the full table) | The server never sends names or others' calls for an event; the crowd's order and your place instead |
| One dropped download of the tiles made every later tap say "Couldn't connect" for good | The next tap tries again; taps while waiting open only the last thing, once |
| Today's puzzle waited for every category's tiles, though its own came first | It starts at once |
| "Gulfstream G650" failed the deck check (a long number in a label can give answers away) | The model went into the detail |
| Your topics: a tie put Music before Movies | Ties keep the usual order |
| The opinions line read "you put it 1, Agosh put it 5" | "number 1", like "Really number 3" elsewhere |
| The Bollywood checks passed only because this Mac is on India time | Every test browser is pinned to India time; one part runs as London |
| The page still asked for every tile (1 MB, 236 KB compressed) first thing, at top priority, so the first screen shared the connection with tiles it doesn't need | The page asks first for the categories' list only (2.6 KB). On the same slow network, locally: home 5.6 s → 3.5 s in English, 6.2 s → 3.7 s in German |
| Three planted mistakes on the server went unnoticed: an event sending strangers' names, an event sending everyone's table, a second Blind rank try replacing the first. The tests only looked at the screen (which hides them anyway), and the second try could score the same as the first | The tests now ask the server itself: no names, no one else's call, a table of one row. The second try scores differently on purpose. A fourth planted mistake (everyone's calls shown for an event) is caught too |
| The check that nothing is cut off in each language looked for the old Today box's title, which no longer exists, so it checked nothing there | It looks at the new card's name |
| A planted mistake from 9 Nov ("today's box cuts a word in two") guarded a rule for the old box; in the new card it changes nothing (measured in all 12 languages at 320 and 360 wide) | The rule and that planted mistake are retired |

## Judgement calls

- Bollywood stays for players in India rather than going for everyone (his "judgement calls allowed"). One line in
  `src/ui.js` (`INDIA_ONLY`) to change.
- An event's result is entered from the dashboard. New events are added by me in a migration (there's no page for it yet).
  Results due: films 31 Jan 2027 (calls close 18 Dec), Premier League end of season (calls close 1 Jan 2027), IPL league
  stage (calls close 20 Mar 2027).
- Ready-made events never show strangers' names; your friends see each other only through what they share.

## Checks

| Check | Result |
|---|---|
| `npm test` (every category fits to play, the words, the build) | 108 of 108 |
| `test/play.py` (the game itself, phone and computer) | 2,194 passed, 0 failed |
| `test/move.py` (the old address moves people over) | all good |
| `test/final.py`, every part | 2,466 passed, 19 failed; the 19 were fixed and their parts run again: Call it with the events reset after `round19` (`round19` + `friendgames` + `fire` 219 / 0), a friend's name and two long buttons at 320 wide (`langs_party` 819 / 0). The fire's timing checks failed only under a parallel run's load and pass alone |
| `round19` (this round's own checks), after the last fixes | 123 / 0 |
| `langs` and `langs_wide` + `names_fit` after the last style change | 517 / 0 and 105 / 0 |
| `coach`, `links`, `history` with the new first request | 115 / 0 |
| Planted mistakes, run alone | 103 of 107 caught on the first run; the 4 misses were the tests' gaps (above), fixed: 107 of 107 |
| Speed, locally on a slow phone network (1.6 Mbit/s, 150 ms), files not compressed | home 3.5 s in English, 3.7 s in German; a game opens 14 to 38 ms after Play |
| **Live** (1962d27, 13 Nov night): the database change applied, the site deployed, both addresses serve it | a phone and a computer, English and German: today's card D, the Classic / Rush sheet with three levels, Rush starts, an event with no names, Rubik loaded, the console clean, no failed file |
| **Live speed**, same slow phone network, fresh phone, 3 runs each | English: home **3.0 s → 1.8 s**, **484 → 202 KB**. German: **4.1 s → 2.3 s**, **679 → 233 KB**. A game opens about 20 ms after Play |

**Short of my own target:** the plan aimed at under 150 KB for the first screen in English; it is 202 KB. The game's script
is 120 KB of it (the whole game in one file; the fonts 35 KB, the styles 29 KB). Under 150 needs the script split, so the
friend games and the other screens load after the home. Not done this round.

## Not checked

- A real iPhone or Android phone: every check ran in Chrome with a phone's size and touch. The iPhone project is synced
  (`npx cap sync ios`), not built.
- The events' results: none is due yet (films close 18 Dec, Premier League 1 Jan, IPL 20 Mar).
