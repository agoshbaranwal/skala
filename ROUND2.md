# Round 2 (8 Nov 2026, after he played the final build)

His feedback and answers. Tick a box only when built AND checked. The home page is LAST: he said
"Let's work on everything else, then talk about this" (none of the 6 home mockups was right).

## His rules (binding, see memory engrossed-not-learning)
- Players come back to FEEL like they're learning; enjoyment first; zero friction everywhere.
- Similar games share one UI except the crucial difference (Rush's timer).
- No tutorial text/animation a normal person doesn't need; any hint left goes away with one tap.
- Any word, phrase or character that pulls a player out of the game, or costs attention, gets fixed.

## Answers
- Classic: the fact appears in a WHITE bubble beside the tile you just placed (pick C + bubble A) and fades
  as the next tile comes; the top fact card goes. Same everywhere the board is used.
- "Make sure the tile is easier to get a hold of." Drag: build "pick up and part" (tile lifts and tilts under
  the finger 1:1, the road opens a gap where it'll land, soft thud + buzz). The + stays exactly as it is.
- Rush: on the Classic board; timer B, a thick bar that drains with the number inside, tenths of a second;
  red + pulse under 10 s; ticks under 5 s if sound is on. Rush felt un-rushed: the timer must be prominent.
- This or that keeps its two cards but takes Classic's header and end screen.
- Streak (Duolingo-like): any one finished game keeps it; a freeze free every 7 days, hold up to 2;
  "Streak" = days (fire), "In a row" = tiles; milestone celebrations (7, 30, 100, 365) with a share card;
  a streak calendar in You (frozen days in ice); an evening reminder notification (installed app).
- Fire: NO face. "Character" = many more animations and movement, extremely polished. Range like Duolingo's
  fire animations (don't copy). "Creating the fire is a humongous task, don't rush it." Freeze likewise.
- Stars: REMOVED (no Skip/Hint, no counter, no earning).
- Hints: any left must be dismissable with one tap.

## Work
- [x] R1 Stars removed everywhere (UI, rules text, stats, reset text, tests)
- [x] R2 Fact bubble on the placed tile (white, right/wrong), top fact card gone, all board modes
- [x] R3 Pick up and part drag + an easier-to-grab tile; the + unchanged
- [x] R4 Rush on the Classic board with the draining bar timer (tenths, red/pulse < 10 s, ticks < 5 s)
- [x] R5 This or that with Classic's header and end screen
- [x] R6 Streak engine (days, any game, freezes every 7 / hold 2, milestones), "In a row" renames
- [x] R7 Streak UI: home pill, the daily moment after the first game, milestone celebration + share, calendar in You
- [x] R8 Fire (no face) and freeze animations, polished, after research
- [x] R9 Evening reminder (web push, installed app; server job; free)
- [x] R10 Hints and tutorial text audit; text audit (category names, labels) for anything that breaks focus
- [ ] R11 Tests, planted faults, real-browser pass; commit; main
- [ ] R12 The home page, together: NEXT SESSION. His answers: a first-time player picks something they like within
      five seconds; a returning player sees where they left off; work by live prototypes he taps on his phone.

## Built (9 Nov 2026)

- Category names made plain (14): Water to produce, How long it lasts, Time to make, Size of planets and stars,
  Length and distance, Landmarks/Books/Films/Hit songs/Video games/Inventions by year, Birth years, River length,
  Height above sea. Instruction lines cut (Settle it, Know me, Friends, How to play's level line).
- Bugs the checks found on the way: the Rush timer wrote into the "−3 s" chip for a second; a tile carried back
  to the tray was placed on space 0; a CSS `scale` on the held tile also scaled its position (36 px low) — use the
  transform; save_reminder's `on conflict (dev)` clashed with its parameter; the stand-in couldn't relay lists.
- Not testable here: real web push delivery (needs https and a push service), iPhone install flow.
