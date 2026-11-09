# Round 7 (9 Nov 2026): a new fire, time back in Rush, and the streak checked

His note, what it became, and how each is held in place.

| He said | What it became | Held by |
|---|---|---|
| "every 3 or 5 consecutive correct adds a second or something ... what's the best way to execute it" | Rush only (the one mode with a clock), Rush with friends too. His pick: **+2 seconds for every 3 right in a row**. Three dots at the end of the timer count the run; on the third, "+2 s" jumps onto the bar, the bar flashes, a two-note chime and a buzz; the bubble says "+2 s" too. A wrong tile empties the dots and still costs 3 seconds. A right tile placed as the clock hits zero can save the game. "How many in 60 seconds?" and old bests stay. How to play has one new line | `rush_run`, `rush` |
| "the streak mechanics isn't working. Or maybe I am wrong. Just do a check" | Checked every mode on the live site. One real bug: if someone's very first game was Today's trivia, the day counted but the fire never appeared (fixed: today's own result no longer counts as a day already kept). Leaving a game with X still counts for nothing: **his pick to keep it** | `streak` |
| "too less movement ... make it 2d, but playful cartoonish. Bold" then "plain and bold but with more weight to its body and darker shade and slightly bolder outline. The 2 curves on left and right make it look like a campfire thing ... a fire owned by a wizard. Very active ... a lot of movement but no face ... flubber" | `src/flame.js` rewritten: flat, drawn on an ordinary canvas, no graphics-chip code and no picture files any more. One heavy body with one point, deep crimson, a bold dark outline with the buttons' chunky bottom edge. It hops and lands with a splat, whips, stretches, curls, shimmies, sneaks, and throws blobs that fall back and are swallowed. Fingers of fire climb one side at a time, never a pair. Sparkles are four-point stars. Every state and moment was redrawn: lit, not played yet, at risk, frozen, out, gold at 100 days, a new day, milestones, freezing, thawing, going out, relighting, the small icons, the share card | `fire` |

## Kept on purpose

- The fire may squash, but never into a puddle, and it stays in its frame.
- It can leap out of the top of its card on the streak page and the computer's streak panel: those cards no longer clip it.
- `/fire.html` plays every state and moment.

## Checks at ship (9 Nov 2026)

| Check | Result |
|---|---|
| `npm test` | 103 of 103 |
| `python3 test/final.py` (every part) | 1,118 of 1,118 |
| `python3 test/final.py faults` | 57 of 57 caught. One slipped at first (a wrong tile not breaking the run): the test was too weak, so it was strengthened and caught on the re-run |
| `python3 test/play.py` | 2,234 passed. The one crash was the test tapping before a busy machine had drawn the home; it now waits, and World Tour passes 42 of 42 |
| Filmed frame by frame and looked at | idle, tap, every mood, every moment |
| Live site | 118 of 118, phone and computer, with the database on |

## Not checked

- A real phone: how the fire feels and how fast it runs on a cheap Android. Headless Chrome can't tell.
- Whether +2 seconds feels right to real players: the numbers behind it are a simulation with assumed skill levels, because there's no real play data yet.
