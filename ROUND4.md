# Round 4 (9 Nov 2026): the same brief, from the start

He read round 3's report and said: "I need you to reanalyse my previous prompt. In no way you did it justice. I
need you to analyse my prompt and address it again from start." So this is the brief again, sentence by
sentence, what round 3 really delivered when I looked at it with fresh eyes, and what doing it justice means.
Tick a box only when it is built AND checked on the real screen.

## His words, and where round 3 fell short

| He said | What round 3 really gave him | What justice is |
|---|---|---|
| "go with the jelly fire. Polish it. Make a better animation, more realistic." | A sticker. Filmed frame by frame the idle flame barely changed; a thick dark outline; the "not yet today" flame was a washed-out peach on the main streak page. | A flame that is really alive: tongues that lick, a hot core, a wet shine that moves, blobs that pinch off. Still jelly. |
| "The animation duration can be longer." | 1.7 to 3.8 seconds. | 3.8 to 8 seconds, with real build-up and follow-through. |
| "Make all the necessary versions of the animation." | Six scenes; one milestone for everything. | Every mood, every moment, and a fire that grows with the streak (a week, a month, 100 days, a year), each milestone bigger than the last. |
| "Also the freezing part." | A blue gradient wiped up a blue copy of the sticker. | Ice that climbs and catches the flame mid-lick, frost, an ember still beating inside, cracks, shards when it comes back. |
| "Finalize in every way and for every scenario the streak feature." | Holes: the second of the three win-back games showed nothing; an app left open past midnight kept yesterday's fire; "Your streak ended" for a 1-day streak; no way to share from the streak page; freezes and milestones never shown as earned. | Every scenario listed, built, and tested. |
| "I want it simplified... it should be clear from home that it is this one game that is the main point." | A yellow card titled "Speed" (the very mistake he called out with "Water to make it"), then five stacked rows of controls, then 38 flat squares. Nothing says what the game is. | The game, said and shown at the top. One big Play. |
| "simplified yet have more utility" | Added search and a level menu: more rows, not more use. | One glance: where you left off, today's result, your best for what you're about to play, medals on what you've beaten, one tap to the last thing you played. |
| "Easy to navigate. Easy to interpret." | "Show all 6" pills; a word broken in two ("Horsepowe / r"); ghost line drawings cut by the card edge. | A short page, real drawings, nothing to decode. |
| "audit the design, ui, ux, animation, transition and text of the whole app... I need major, visible changes" | Forty-two small fixes. Same look. | A look that feels like a toy you can press; real juice when a tile lands; screens that stop looking like wireframes (Higher was two blank white boxes). |
| "polish both desktop and mobile version" | The phone page in a big window: tiny text, a floating tab bar, empty margins. | A real computer layout: menu on the left, game in the middle, your streak and today on the right. |
| "optimised for google play store(android), chrome, safari, apple store, apple app" | Good notes (docs/STORES.md) and the Android settings, but no Apple app project, no reasons in the app for Apple to accept it, and store pictures that were plain screenshots. | Everything that can be built here, built: the Apple app project, the Android project, store art at the sizes the stores ask for, the native manners stores check. |
| "Be bold, smart and highly researched." "potentially be a viral trivia app" | Research on names only. Nothing done for spreading. | Researched (two studies this round) and acted on: a result people recognise, link previews that name the challenge. |

## Plan, in order

1. **The fire:** rebuilt on the graphics chip. Every mood, every moment, every size of streak.
2. **The streak:** every scenario (the table below), its screens, its words.
3. **The home:** rebuilt. Pushed, as the base version he asked for.
4. **The audit:** the whole app again from the first screen to the last; fix what it finds, with visible change.
5. **Computer and phone polish.**
6. **The stores and browsers.**
7. **Spreading:** the share result and the link previews.
8. **Every test, push, live, checked on the live site.**

By surface: phone web, computer web and the installed app get all of it. The Android and iPhone store builds get the
project, the art and the native manners; the last step of each needs his paid developer account and, for Apple, Xcode.

## Streak scenarios

- [x] Never played: small waiting flame, 0, "Play one game a day to build a streak"
- [x] First game ever: the fire lights, "1 day streak"
- [x] A new day's first game: gathers, launches, number rolls, week fills
- [x] A second game the same day: no moment
- [x] Milestones 7, 30, 50, 100, 200, 365, 500, 1000: two launches, gold, confetti, bigger each tier, share
- [x] The fire grows at 7, 30, 100 and 365 days
- [x] A new longest streak is said so
- [x] A freeze earned (every 7 days, hold 2): seen arriving
- [x] Freezes full: no freeze, no false promise
- [x] One day missed, a freeze: ice scene, "safe", the freeze gone from its slot
- [x] Two days missed, two freezes: same, both
- [x] Two days missed, one freeze: the streak ends and the freeze stays
- [x] The day after a freeze: thaws, then counts
- [x] Streak ends, can be won back: goes out; Bring it back
- [x] Win-back games 1 and 2: progress shown after each
- [x] Win-back game 3: back, with its moment
- [x] Win-back not finished by midnight: quietly gone
- [x] Streak ends, can't be won back: goes out; a new one starts from an ember
- [x] A 1-day streak ending: no drama
- [x] Not played yet today, morning: small waiting flame
- [x] Not played yet, evening: low, nervous flame, a line on home
- [x] Played today: full flame
- [x] App left open past midnight: everything turns over
- [x] Clock put back, or a flight west: nothing breaks, nothing counted twice
- [x] Less motion, or a phone with no graphics chip access: pictures, right states, everything still resolves
- [x] Share from the streak page, any day

## Built (9 Nov 2026, round 4)

**The fire** (`src/flame.js`). Drawn by a small program on the graphics chip, so it is a real licking flame made of gel: three
tongues with their own clocks, licks running up each side, a hot core that lags the body, a shine that slides, blobs that
neck and pinch off, sparks, smoke, snow, shards, drips. Moods: lit, waiting (small, a blue foot), evening risk (low, gasps),
frozen (caught mid-lick, an ember beating inside, mist), gone out (a coal, a thread of smoke). It grows with the streak: under
a week, a week, a month, 100 days (gold), a year (white-gold with a violet edge). Moments: a new day 4.2 s, milestones 6.8 to
8 s (two launches, gold, confetti, a third burst from a month up), freeze 5 s, thaw 4.2 s (three heartbeats, cracks, shards),
ended 5.4 s (it tries twice, goes out), relight 3.8 s. Pictures of the same fire (`fire/*.webp`) stand in for small places, "less
motion" and phones without the chip's drawing. https://triviw.vercel.app/fire.html plays every one on demand.

**The stage.** The fire's moments stand on a dark room of their own so the light shows; the app stays light everywhere else.

**The streak.** Every scenario above. New this round: win-back game 2 shows where you stand; a one-day streak ending shows
nothing; the day turning over with the app open; the last two hours say so; Share any day it's lit; the freeze earned arrives with
frost; the moments have their own sounds.

**The home.** "Put things in order." The three ways as three pictures, each with one line, one big Play, your best under it.
Today's puzzle in one line that says what it is ("Fastest to slowest"). Categories as shelves you swipe, each card a name and
a real drawing, medal once won; a small sticky switch shows the way chosen while you scroll. Where you left off comes first.

**The look.** One colour means go (yellow). Everything you can press has a lip and presses down. 43 drawings by hand
(`src/art.js`). Tiles have weight. The end of a game makes the result the biggest thing.

**The feel.** Real sounds, on by default (a soft knock as a tile lands, chimes, a low bonk; whoosh, roar, ice, shatter for the fire).
A wrong tile makes the board flinch with a red edge. Confetti and a fanfare for a new best. What you press grows into the game.
The phone's Back button steps back through the game.

**Words.** Each category says how things compare ("19 times taller than the Parthenon") and Higher asks a real question ("Which is
faster?").

**The computer.** A real layout: menu down the left on every page, the game in the middle, your streak (live fire) and today on the
right. Higher side by side, keys 1 and 2. The end of a game in the middle of the window.

**Spreading** (two studies). Results share as coloured squares, the form people read at a glance (green right, yellow one place
off, red further); a tall picture for stories; links go through `/go`, so WhatsApp and the rest show "Can you beat 7?" with a picture
to match (`api/preview.js`, `og/`).

**The stores.** The Apple app project (`ios/`, Capacitor 8): icon, launch screen, privacy file, reminders, haptics, share sheet, progress
in the phone's own storage. Store pictures at every size asked for (`store/screens/`). Font carried with the game (works offline).
Google and Apple steps: `docs/STORES.md`.

**Checks at ship (9 Nov 2026).** final.py 368 passed; 26 of 26 planted bugs caught (19 old, 7 new for this round); play.py 2,090 passed; engine, reminders, link previews and all 38 decks green. Two independent reviews: the code (14 real bugs, all fixed) and all 80 screens (30 findings; acted on 26; kept: the fire stays realistic rather than flat as the reviewer suggested, because he asked for realistic; two tiles meeting on one side at a game's end; three end drawings; "Challenge" stays one word). The live site, phone and computer: 32 of 32 (font, no errors, no failed requests, offline copy, a game plays, the fire draws, shared links open and tidy their address, previews name the challenge). Lighthouse: computer 100/100/100/100; phone performance 83, the rest 100. The fire held 60 frames a second on this Mac's graphics chip.

**Not checked:** a real iPhone or Android phone (feel, sound, the fire on their graphics chips); the Apple project has never been compiled (no Xcode here) and the Android app has never been built (the SDK licence is his to accept).
