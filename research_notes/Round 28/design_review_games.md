# Skala game screens: design review (Round 28)

Reviewer's brief: a senior casual-games designer (Trivia Crack, NYT Games, Duolingo, Kahoot) reviewing every way to play.
Evidence: the real renders in `test/out/audit/phone/` (390 x 844 at 2x; all sizes below are CSS px, i.e. half the image
pixels) and `test/out/audit/desktop/` (1440 x 900), plus `src/modes.js`, `src/more.js` (`App.prototype.tot`),
`src/picture.css`, `src/more.css`, `src/ui.js`.

Severity: **S1** broken (wrong text on screen, a control that lies, a layout that breaks) · **S2** major (hurts the fun or
the player can't tell what happened) · **S3** moderate (clarity or consistency) · **S4** polish.

His rulings that every proposal below respects (check before building): light by default; standard words; familiar
patterns; a mockup before any build; don't explain the workings; single player first, no extra dailies; colour follows
difficulty (Round 11); the photo end screen (Big Picture, STOP 2 pick 1); Rank is always tagged New (Round 23).

---

## The yardstick: why Rush works

Rush is the only mode that plays well, and it is worth being exact about why, because every redesign below copies these
eight things:

1. **One decision per screen** (two cards, one tap).
2. **A decision takes under two seconds**, and the next one arrives in 250 ms (right) or 700 ms (wrong).
3. **The verdict is instant and unmistakable**: green ring, red ring, the numbers come up on both cards.
4. **Visible stakes the player can influence**: the 60 s bar, −5 s for a miss, +3 s for three in a row.
5. **Difficulty rises with success**: pairs get closer as the run grows.
6. **A short, fixed session** (about 75 s with bonuses).
7. **A number to beat** on screen (`best 19`) and after (medal track).
8. **The clock waits for the first tap**, so reading the first screen never costs time.

How each mode scores against it today:

| | Rush | Rank | Survival | Fastest Finger | Groups | Real or fake |
|---|---|---|---|---|---|---|
| 1 One decision per screen | Yes | Yes | Yes | No (4 taps + Lock) | No (4 taps + Check) | Yes |
| 2 Fast decisions, fast rhythm | Yes | Medium | Yes | No | No | No (a Next tap each time) |
| 3 Instant, clear verdict | Yes | Yes | Yes | Colours only; words go to screen readers | Weak: a 180 ms shake | Yes |
| 4 Stakes you can see | Clock | Hearts | Small hearts in a side row | A stopwatch that changes nothing | Four unlabelled dots | None |
| 5 Difficulty rises | Yes | Yes | Resets on every miss | No | No | No |
| 6 Short fixed session | Yes | Open | Open | 10 sets | Open | 10 tiles |
| 7 Number to beat | Yes | Yes | Only if a best exists | Only if a best exists | Hidden | Only if a best exists |
| 8 Clock waits for reading | Yes | n/a | n/a | **No: starts on screen draw** | n/a | n/a |

---

## A. Mode by mode

### A1. Rush (files 25-30, 70) — fun and clear; polish only

Plays well. The issues are visual.

| # | Issue | Files | Sev |
|---|---|---|---|
| R1 | **Units in capitals read as "million"**: "20 M", "182 M", "1,281 M" (the value style is `text-transform: uppercase`). "20 M" for the Sphinx's height reads as 20 million. The Real or fake buttons show "604 m" in lower case, so the game disagrees with itself. Same on Rank tiles ("84 M", "8,849 M"). | 26, 27, 32, 42 | S2 |
| R2 | **The first Rush a new player sees can be two photo-less cards** (Statue of Liberty, One World Trade Center: flat teal with a 30%-opacity drawing). The most famous tiles in the game have no photo, and the first impression is an empty slab. | 70 (phone), 25 (desktop, CN Tower) | S2 |
| R3 | 177 px of blank white under the cards (cards end at y 667 of 844). The cards could be taller or sit lower, in the thumb zone. | 25-27 | S3 |
| R4 | The "−5 s" flash is a small purple label perched above the pips; the three pips in the white pill at the end of the bar are never explained and read as a loading indicator. | 27, 25 | S3 |
| R5 | The last-pair line ("Statue of Unity 182 m · Great Sphinx of Giza 20 m") is 13 px grey with a 10 px tick: the right idea, too faint to register mid-run. | 26, 27 | S4 |
| R6 | First-run rules sit under the question as two lines of grey text ("A wrong one costs 5 seconds / 3 right in a row adds 3 seconds"). It works because the clock waits, but it is a text wall in a game that should show, not tell. | 70 | S4 |
| R7 | **End panel is 760 px tall with ten blocks**: photo, kicker, score, sub, 19 marks in two rows, medal track, fact, Play again, a gradient promo card with a NEW tag, three buttons. On a phone it fills the screen; the fact and the medal track compete; the promo card is louder than Play again. | 29, 34, 37, 49, 53 | S2 |
| R8 | "Your best is 19 · Best run: 3 in a row" and then "20 right for gold … Best 19 · Medium" in the track: "best" is said three times on one panel. | 29 | S3 |

### A2. Rank (files 31-34, 71) — fun and clear; layout issues

| # | Issue | Files | Sev |
|---|---|---|---|
| K1 | The start screen is mostly empty: 220 px of white between TALLEST and the first plus, and again before SHORTEST. A new player sees a lone strip floating mid-screen. | 31, 71 | S3 |
| K2 | **"You missed this one before" pill runs into the tile's name** ("…before" touches "Mount Everest"); the detail is cut to "On the Nepal-…". | 31 | S2 |
| K3 | The top bar is crowded (X, icon, name, gear, three hearts, "0 in a row") — exactly what his 10 Nov note fixed in Rush with a second strip; Rank on the phone never got the strip, so Rank and Rush have different headers. | 31-33 | S3 |
| K4 | End: "13 RIGHT" then "12 in a row, your best is 16". The big number counts right answers, the line counts a run, and "your best is 16" doesn't say best what. | 34 | S3 |
| K5 | Units in capitals (R1). | 31-33 | S2 |

### A3. Survival (files 35-37, 65) — clear, but not fun

The verdict is that Survival is Rush with the one thrilling thing removed and nothing put in its place.

| # | Issue | Files | Sev |
|---|---|---|---|
| S1 | **No tension.** Without the clock, nothing presses. The hearts (26 px) live in their own row next to a label that says "No clock": the screen announces what is missing. | 35 | S2 |
| S2 | **Difficulty resets on every miss** (`run = 0` → `apart(start + run)` goes back to 40% apart). In Survival that means every miss is followed by easy pairs: games get long and flat instead of climbing to a natural end. chess.com's Puzzle Rush Survival, the model, keeps climbing. | `more.js` 239-241, 406 | S2 |
| S3 | **The reveal is too short for a mode with no clock**: 700 ms after a miss, the same as Rush. With no time pressure, the miss is the learning moment, and it flashes past. No fact, no "it's 408 km/h". | 36; `more.js` 419 | S2 |
| S4 | **Units break across lines**: "408 / KM/H", "74.1 / KM/H" on two lines each in the half-width cards. | 36 | S2 |
| S5 | **Desktop hearts fall out of the layout**: the three hearts sit at x 18-100, outside the 1040 px column that starts at x 200; "No clock" floats at x 1030, not on the column's edge. | desktop 35, 36 | S1 |
| S6 | End at zero: "0 RIGHT" over a brown block with a faint speedometer (no photo, no name), three red crosses, and **Challenge** offered as if 0 were worth sending. No best line, no track. | 37 | S3 |
| S7 | The first-run line repeats the "No clock" label ("No clock: the third wrong answer ends it"): it explains the workings. | 65 | S4 |
| S8 | No best shown when there is none yet; once there is one, the strip shows it, but nothing tells you when you are close to it, which is the whole drama of a survival run. | 35 | S3 |

### A4. Fastest Finger (files 38-43, 66) — the owner is right: it doesn't play

| # | Issue | Files | Sev |
|---|---|---|---|
| F1 | **The clock starts when the screen is drawn**, before the photos load and before anyone can read four names (`t0 = performance.now()` right after `xScreen`). It shows 0.1, 0.6, 1.3 while the player is still reading the rule line. On the first-ever set it reads 1.3 while the coach line says "Tap them in order, then lock it in". | 38, 39, 40, 66; `modes.js` 206 | S1 |
| F2 | **The clock has no stakes.** It counts up with no limit; time only breaks ties between equal scores in your stored best. A ticking stopwatch that changes nothing is stress without a game. | `modes.js` 207, 261 | S2 |
| F3 | **"Lock it in" is a wasted tap in a speed game.** After the third tap the fourth is forced; the player still taps it, then taps a fifth time to lock. KBC's lock-in is a host's line, not a button. | 38-41 | S2 |
| F4 | **Weak tap feedback**: the only change is the empty ring filling white with a number. The strip itself doesn't change colour, lift or tint; on a busy photo the badge is the only signal. | 41 | S2 |
| F5 | **The strips are 68 px tall**, so the photos are unreadable slivers (Uluru is sky, the Arc de Triomphe a carved fragment, Kilimanjaro a white smear). The photos add noise, not recognition. | 38, 43 | S3 |
| F6 | **The reveal is too fast to learn from**: 1.1 s after a right set, 2.1 s after a wrong one, to read four numbers and see where you went wrong; then the next set's clock starts at once. | `modes.js` 254 | S2 |
| F7 | **Words go to screen readers only**: "Right, in 2.4 seconds" and "Wrong order" are `say()` (an aria-live region), never on screen. A sighted player gets colours and a pill turning green. | `modes.js` 252; `ui.js` 366 | S2 |
| F8 | The score lags: after a perfect set the strip still says "0 right" and "Set 1 of 10" until the next set is drawn. | 42 | S3 |
| F9 | All or nothing with no partial result: three of four in place counts the same as none. On Medium, ordering four hidden numbers is hard (six comparisons at once, no number on screen to anchor on, unlike Rank). | `modes.js` 232 | S2 |
| F10 | **The header is out of line**: the X sits 43 px from the edge in Fastest Finger, Groups and Real or fake, but 27 px in Rush and Survival, and the strip under it starts at 18 px. Cause: the header's alignment rule is scoped to `.ru-x-tot .ru-xinfo` (more.css 193, 221), so only Rush gets it. | 38 vs 25 | S3 |
| F11 | Photo-less strips put the category drawing under the number ("452 M" sits on the building icon). | 42 | S4 |
| F12 | 234 px of blank page under "Lock it in". | 38 | S3 |
| F13 | Ten identical sets, same rule, same spread: no rise in difficulty, no change of pace, no streak. | `modes.js` 181 | S3 |
| F14 | End line "{s} seconds for the ones you got right" is awkward. **The end panel was not captured**: both `43-fastest-end.png` files show set 9 (phone) and set 8 (desktop), so the Fastest Finger end panel is unverified. | 43 | S3 (audit gap) |

### A5. Groups (files 44-49, 67) — the owner is right twice: no feedback, and a weak puzzle

| # | Issue | Files | Sev |
|---|---|---|---|
| G1 | **The selected state is nearly invisible.** The CSS asks for a white inner ring plus a dark outer ring and a darker photo (`picture.css` 322-323), but an inset shadow paints *under* the photo (the img is absolutely positioned over it), so the white ring never shows. What's left is a 3 px near-black outline, which disappears on dark photos (The Shard, Tokyo Skytree, Mount Fuji are all selected in 46 and you can barely tell). | 45, 46; desktop 46 | S1 |
| G2 | **A wrong guess gives almost nothing**: a 180 ms shake (invisible in a still), a sound, and 420 ms later one of four unlabelled dots greys out. "Not a group" is screen-reader only. File 47 (wrong check) looks the same as 46 (before checking): the only pixels that differ are the tiles a few px mid-shake. No "one away", no count of how many were right. | 46 vs 47 | S1 |
| G3 | **Check looks tappable when it isn't**: with nothing selected it is solid black while Clear is greyed; the disabled style for primary buttons is overridden (Fastest Finger had to add its own `.ru-fflock:disabled` for the same reason). | 44, 48 | S2 |
| G4 | **The grid jumps under your finger after the first tap**: the coach line disappears on the first tap and the whole grid moves up 24 px, so the second tap can land on the wrong tile. | 44 → 45 | S1 |
| G5 | **The puzzle itself is weak** (see B3): "top four / next four" is a 16-item sort split at cut points the player can't see. The line between group 1 and group 2 is wherever the 4th and 5th tiles happen to fall (Empire State 443 m in, The Shard 310 m out). There is no "aha", only "I guessed the boundary wrong". | 48 | S2 |
| G6 | The heading "GROUPS OF FOUR" doesn't say by what; the only clue is "Height" in the header. The coach line "The top four make a group, the next four another" explains the workings and still doesn't say top by what. | 44, 67 | S3 |
| G7 | Found bands are a run-on sentence: "Angel Falls 979 m · Yosemite Falls 739 m · Tokyo / Skytree 634 m · …" breaks a name across lines. Bands should show the four tiles, not a paragraph. | 48 | S3 |
| G8 | The four dots for mistakes left are unlabelled 11 px circles; nothing says they are lives. Every other mode uses hearts for lives. | 44 | S3 |
| G9 | Tile names are 11.5 px (10.5 px under 380 px wide) on busy photos; "Sydney Opera House" on white sails and sky is hard to read. | 44 | S3 |
| G10 | The last four tiles must still be selected and checked by hand: a pointless final step. | `modes.js` 339 | S4 |
| G11 | End: "1 mistakes" (plural bug). "SOLVED" leads with **Share as the primary button and Play again demoted to a grey pill**, every time you finish, not only on a best. No coloured guess grid on the panel, though Groups' share text is built from one: the most recognisable thing about a Connections-style game is missing from its own end screen. | 49 | S2 (S1 for "1 mistakes") |
| G12 | Each tap redraws the whole screen (`xScreen` → `replaceChildren`), recreating every photo. Not visible in a still; likely a flicker on slow phones. | `modes.js` 316, 329 | S3 (unverified) |

### A6. Real or fake (files 50-53, 68) — clear, but a quiz without a quiz's pulse; and it prints "null"

| # | Issue | Files | Sev |
|---|---|---|---|
| Q1 | **"null" is printed on screen after every answer**: once for a right answer with no YouTube video, twice when there's also no "who owns this number" line. `replaceChildren(owner ? … : null, …, this.ytButton(q.c), …)` turns a `null` child into the text "null". Visible on phone and desktop. | 51, 52; desktop 51, 52, 53 (behind the panel) | S1 |
| Q2 | **The name promises one thing and the game does another**: "Real or fake" suggests true/false; the screen asks "Which is real?" among four numbers that are all real (they belong to other things). It needs an explanatory line to make sense ("Three of these belong to other things"), which explains the workings. | 50, 68 | S2 |
| Q3 | **No pulse**: no timer, no streak, no rise in difficulty, and a Next tap after every answer. Ten questions of read-tap-read-tap. | 50-52 | S2 |
| Q4 | **The big card is often photo-less** (Louvre Pyramid, Petronas Towers: a flat 16:9 gradient with a drawing in the corner); the end panel's hero picked a photo-less tile too. | desktop 50, 52 (phone), desktop 53 | S2 |
| Q5 | The Next button moves: its position depends on the fact's length and whether a "who" line exists, so the thumb hunts for it ten times. | 51 vs 52 | S3 |
| Q6 | The score lags ("0 right" after a right answer) until the next question. | 51 | S3 |
| Q7 | 269 px of blank page under the four options; "1 of 10" floats as a small grey label in its own row. | 50 | S3 |
| Q8 | End panel has no fact, no best line on a first game, no track: the "learning mode" ends without anything learned on it. | 53 | S3 |
| Q9 | Distractor choice can make famous items trivial (Mount Everest on Medium: 8,849 m among 1,345 / 2,228 / 3,776). | 68 | S4 |

### A7. Shared problems (all new modes)

| # | Issue | Sev |
|---|---|---|
| X1 | Text verdicts go to `say()` (screen readers) only, in every new mode. | S2 |
| X2 | Score in the strip updates one screen late (FF, Real). | S3 |
| X3 | Header misaligned in FF, Groups, Real (F10). | S3 |
| X4 | Four different status rows: Rush (level, best, score + clock row), Survival (level, score + hearts row with "No clock"), FF/Real (level, score + "Set 1 of 10"/"1 of 10" row + clock pill), Groups (level + unlabelled dots), Rank (hearts and run in the top bar). | S3 |
| X5 | Four different question styles: "WHICH IS TALLER?", "TALLEST FIRST", "GROUPS OF FOUR" (no property), "WHICH IS REAL?". | S3 |
| X6 | Coach lines appear under the heading and vanish, moving the layout (Groups: under the finger). | S2 |
| X7 | Every mode leaves 170-270 px of the phone's lower third empty, which is where the thumb is. | S3 |
| X8 | Photo-less tiles look unfinished, and the code doesn't prefer photo tiles for hero spots (Real's card, the end photo, a first Rush pair). | S2 |
| X9 | Units in capitals; units that wrap. | S2 |

### A8. On "simple and basic without refinement"

The idea (photos, poster numbers, black pills on white) is right. What makes it feel unfinished is specific and fixable:

- **No depth**: photo tiles sit flat on white with no hairline or shadow, so a pale photo (Yosemite, Sagrada Família) bleeds
  into the page.
- **Scrims vary per mode** (Rush's bottom gradient, FF's left-to-right gradient, Groups' bottom shade at different
  strengths), so names are crisp on one screen and muddy on the next.
- **Selection and verdict have no motion vocabulary**: nothing lifts, nothing springs, numbers appear instead of
  counting up; the one nice motion (Rush's pair sliding out) is not used elsewhere.
- **Type has no rules**: Anton is used for questions, numbers, band titles and units alike, all in capitals; labels range
  from 10.5 to 15 px; the status row is 13-14 px on phone and 13 px on a 1440 px desktop.
- **Placeholders show through**: photo-less tiles, "null", "1 mistakes", a disabled button that looks enabled.

Section C turns each of these into a rule.

---

## B. Redesigns

Each redesign must be shown to him as a mockup before any build (his rule).

### B1. Fastest Finger: "the KBC round, made fair"

**The loop.** Ten sets. Each set: a short reading beat, then four taps, then the reveal.

**Timing.**
1. The set opens with the question alone ("TALLEST FIRST", 0.4 s), then the four tiles deal in, 80 ms apart.
2. **Reading time**: the set's timer is full and does not move until the player's first tap **or** 2.5 s after the last
   tile lands, whichever comes first. A visible cue: the timer bar breathes (a slow pulse) while it waits. This answers his
   complaint directly, and keeps speed meaningful (you can't plan for ten seconds, then tap four in one).
3. Then a **10-second limit** drains (bar under the question). At 0 the set counts as missed and reveals.
4. The **fourth tap locks**. No Lock button. Tapping a numbered tile un-numbers it (renumbering the rest), so a slip can be
   fixed before the fourth tap.

**Feedback on each tap** (tiles never move while you are tapping; moving targets cause mis-taps):
- The tile lifts 2 px, a 3 px ring in the difficulty accent draws round it, the photo tints 25% toward the accent, and a
  40 px badge with the order number pops at the left (scale 0 → 1.15 → 1, 180 ms). A rising tone per tap (exists) and an
  8 ms haptic (exists).
- Ordinals under the badge for the first set only ("1st", "2nd"…), then just numbers.

**Feedback on the result.**
- The tiles slide into the true order (the existing FLIP, slowed to 380 ms with a 60 ms stagger), and each number counts
  up from 0 to its value in 400 ms.
- Each tile in the right place gets a green ring and check; each in the wrong place a red ring and, small under its badge,
  "you: 3rd".
- A verdict pill replaces the question for 1.5 s, on screen (not only for screen readers): "Perfect · 3.2 s" (green) or
  "2 of 4 in place" (neutral grey; it is information, not a punishment).
- The progress segment for this set fills green (perfect) or red.
- **Pacing**: a perfect set moves on by itself after 1.6 s (tap to skip). A missed set waits for **Next**, docked at the
  bottom in the same place every time, so the player can read four numbers and learn.

**Scoring.** Headline = perfect sets ("7 of 10"). Sub line = total time of the perfect sets, as "in 31.4 s", the
tie-breaker, and the number friends race. Partial sets show "2 of 4 in place" but don't score (KBC's all-or-nothing stays,
which is what makes a perfect set feel good).

**Difficulty and pace.** Sets 1-3: far apart (each tile at least twice the next on size categories); 4-7: the current
Medium spread; 8-10: closer. The tenth set is labelled "Last set" in the verdict slot before it deals.

**Length.** About 10 × (1 s deal + 2-4 s answer + 1.6-3 s reveal) ≈ 60-90 s. Right for a round.

**Screen (phone, 390 × 844).** The shared frame from C, then:
- Meter row: ten segments (each 32 × 6 px, 4 px apart), filled green/red as sets finish.
- Question slot: "TALLEST FIRST", Anton, one line; the set's 4 px timer bar sits directly under it, full width.
- Stage: four tiles stacked, each **(stage height − 30) / 4, clamped 88-132 px** tall (about 128 px on this phone), full
  width (358 px), 10 px apart, anchored to the bottom of the stage so the lowest tile is in the thumb zone. Each tile:
  full-bleed photo with a bottom-left scrim, name 20 px/800 white bottom-left, the order badge as a 40 px circle at left
  centre, and the hidden number shown as a "?" in Anton 28 px at the right (so the eye knows where the number will land).
- No button on screen during a set. Next (52 px, docked 16 px above the bottom) only after a missed set.

### B2. Survival: "how far can you climb?"

Keep the identity (no clock, three hearts; chess.com's Puzzle Rush Survival), but replace the clock's tension with a
climb.

**The loop.** Rush's pairs, one tap each, until the third miss.

**What changes.**
1. **Difficulty follows total right, never resets.** Every 5 right, the pairs step closer (today's `apart()` table, indexed
   by `right` instead of `run`). A miss costs a heart, not progress. Games end naturally as the calls get closer.
2. **The best is the drama.** The status row shows "best 23". When you are within 3 of it, the question slot says, for one
   pair, "3 to beat your best" (then "2", "1"); passing it fires the existing burst with "New best" and the best number turns
   gold for the rest of the run.
3. **Hearts are the clock.** The meter row (where Rush's bar is) holds three 28 px hearts. A miss cracks a heart (it splits,
   falls 20 px, fades, 450 ms) with a low thud and a double haptic. **On the last heart** the hearts row turns red and pulses
   gently: the "one more and you're out" moment that makes survival games tense.
4. **A heart back at 15 right in a row** (max three). A standard "extra life" that gives hope late in a run. Optional; test
   it in the mockup.

**Pacing.** Right: both numbers count up (300 ms), 600 ms hold, auto-advance. Wrong: the screen **holds** (no clock, so
nothing is lost): both numbers, the cracked heart, and one line under the cards ("Cheetah: 104 km/h. Black streaks on
their faces look like tear tracks", or just the numbers when there's no fact). Tap anywhere to go on. This is where
Survival teaches.

**Scoring.** "{n} right" as today; sub line: "Best 23" or "New best, up from 19". Medals on a track like Rush's (bronze 10,
silver 20, gold 30 on Medium; set by simulation).

**Length.** Self-limiting through the climb: aim for 25-40 pairs for an average player, about 90-120 s.

**Screen.** Identical to Rush (C), with the meter row holding the hearts instead of the bar. Remove "No clock" everywhere.
Desktop: the hearts go in the left rail like Rank's (E), which also fixes S5.

### B3. Groups: question the rule, then fix the feel

**Is "top four / next four" a good puzzle? No.** Connections works because each group shares a hidden *link* that clicks
when found, and red herrings make you doubt it. Quartiles by a number have no link to discover: the player must sort sixteen
hidden numbers in their head and guess two invisible cut points. The only feedback it can give is "not a group", so a near
miss and a wild guess feel the same, and the last group is free. It is Rank made harder and less fair.

**Better rule: the bands are printed.** Keep the grid people know (sixteen tiles, pick four, submit), but show the four
groups from the start, with round-number limits:

- **Over 1,000 m · 300 to 1,000 m · 100 to 300 m · Under 100 m**

Each band holds exactly four tiles. Now every tile is a judgement the player can actually make ("is Big Ben over 100 m?"),
and **"exactly four per band" is the puzzle**: if you're sure of three in the top band, the fourth must be the one you
doubted. That deduction is what Connections' "one away" gives its players, and here it is built in. The four bands also
teach the scale of the category, which is the learning his brief asks for.

How the bands are dealt: choose three cut points from round numbers (1, 2, 2.5, 5 × 10ⁿ; decades for years) so that each
band has at least four tiles with none within about 10% of a cut point (no coin flips), then take four from each. Easy: cut
points an order of magnitude apart, tiles far from them. Hard: narrower bands, tiles nearer the edges (still outside 10%).
Categories that can't make clean bands don't offer Groups.

**The loop.** Select up to four tiles → **tap the band they belong to** (that is the submit; no Check button). Right: the
four tiles fly into the band. Wrong: feedback that says how close. Three hearts (the same lives as Rank and Survival).
When three bands are done, the last four fly into the last band by themselves.

**Feedback on each tap** (fixes G1):
- Selected tile: lifts 3 px and scales to 1.03, a 3 px ring in the difficulty accent **drawn on an overlay element above
  the photo** (not an inset shadow), the photo tinted 30% toward the accent, and a 22 px check badge top-right. Unselected
  tiles stay as they are (don't dim the grid; it hides the photos you still need).
- A counter in the question slot: "2 of 4 picked". When four are picked, the four bands gain a soft pulse and an arrow
  glyph, inviting the tap.
- Tapping a selected tile again deselects it. A fifth tap does nothing but a small shake of that tile.

**Feedback on the result.**
- Right: the four tiles fly to the band's slots (FLIP, 320 ms, 50 ms stagger), each landing shows its number counting up;
  the band locks with a check and its colour fills; a rising chime that climbs per band (exists: `sfx("right", found*2)`).
- Wrong: the chosen band shakes, the four tiles shake, a heart cracks, and the band shows, on screen, for 2 s: **"2 of 4
  belong here"** (or "3 of 4: one away" in the familiar Connections words). Selection stays so the player can swap one.
- Out of hearts: the remaining tiles fly into their bands one band at a time (250 ms apart) so the player sees the answer,
  then the end panel.

**Scoring.** "Solved" or "{n} of 4 bands"; sub line "1 mistake" / "No mistakes" (fix the plural). Best = fewest mistakes.
The end panel shows **the guess grid** (rows of coloured squares, one row per submission), exactly the share text's grid.

**Length.** 4-7 submissions, 60-120 s.

**Screen (phone).**
- Shared frame (C); meter row = three hearts.
- Question slot: "SORT BY HEIGHT" (names the property).
- Stage, top to bottom: four bands, each 44 px tall (6 px apart), full width, in the four group colours already in
  `picture.css` (black, purple, amber, blue), label left in 15 px/800 ("Over 1,000 m"), four empty 32 px slots on the
  right. A solved band grows to 72 px: four 56 px photo thumbs, each with its number in Anton 15 px beneath.
- Then the 4 × 4 grid: tiles (358 − 18) / 4 = 85 px square, 6 px gaps; name 13 px/800 (up from 11.5) on a stronger bottom
  scrim (0 → 70% black over the lower half). **The grid is anchored to the bottom of the stage**, so when tiles leave, rows
  close from the top and nothing moves under the thumb.
- Shuffle as a small icon button at the right end of the question slot; no Clear (tap selected tiles to clear).
- No coach line in the layout (the demo in D does that job).

**If he doesn't like printed bands** (it is a new twist on a familiar grid, so it must be seen as a mockup first), the
fallback is to drop Groups rather than ship quartiles: the effort is better spent on the Quiz.

### B4. Real or fake becomes **Quiz**: the standard trivia round

His words: "That in true sense can be made into the most standard trivia mode. So redo it." So: the format of Trivia Crack,
QuizUp and KBC, built from Skala's tiles.

**Name.** "Quiz" (the plain word; "trivia" is back in the store title, and "Quiz" sits next to Rush, Rank, Survival without
explaining anything). His pick.

**The loop.** Ten questions, one answer each, a timer per question, a fact after each.

**Question types**, mixed in every game (all generated from tile data; no writing needed):
1. **How big?** "How tall is the Burj Khalifa?" → four numbers (today's game, with distractors that are other tiles'
   real numbers: keep that, it's what makes the wrong answers teach: "604 m is the Canton Tower").
2. **Which one?** "Which of these is the tallest?" → four named photo tiles.
3. **Reverse.** "Which one is 330 m tall?" → four named photo tiles.

Order within a game: start with type 1 and 2 (easy, far apart), mix all three from question 4, the last two closer.

**Timing.**
1. The question line and the photo appear first, alone, for 0.8 s (Kahoot's read beat; long enough for a short line, short
   enough to keep pace).
2. The four answers fade up together; **only then** the 15 s timer starts draining (a 4 px bar under the question,
   turning amber at 5 s with a soft tick at 3, 2, 1).
3. Time out = wrong, the right answer is shown.

**Feedback on the tap: the KBC lock.** The tapped answer turns **amber** and holds for 500 ms (the "lock kiya jaye" beat,
familiar to every Indian player and cheap suspense), then:
- Right: green fill, white check, chime, light haptic, the streak flame grows (from 3 in a row).
- Wrong: red fill and shake on yours, the right one turns green at the same moment, low tone, double haptic.

**After the answer: an answer sheet** (Duolingo's pattern). It slides up from the bottom (220 ms) over the lower part of the
screen: a green band "Right" or a red band "It's 828 m"; one line on the wrong pick ("604 m is the Canton Tower"); the
tile's fact (two lines max); the video button when there is one; and **Next**, full width, always in the same spot at the
bottom. After a right answer with no fact, the sheet moves on by itself after 1.5 s.

**Scoring.** "{n} of 10" (headline), sub "Best 9" / "New best". A best-streak line on the end ("Best run: 6"). Optional, for
the mockup: one **50:50** per game (KBC's lifeline; a small pill at the right of the status row; tapping it greys two wrong
answers). It is the most familiar trivia lifeline in India and gives a stuck player something to do.

**Length.** Ten questions × about 9 s ≈ 90 s.

**Screen (phone).**
- Shared frame; meter row = ten progress segments.
- Photo card: 358 × 200 (16:9), name 22 px/800 on it bottom-left; on the reveal, the number comes up under the name in
  Anton 40 px (exists). Photo-less tiles never go here (C9).
- Question slot under the photo: Anton 28 px, one or two lines, e.g. "HOW TALL IS IT?" (the name is on the photo, so the
  line stays short); the timer bar under it.
- Answers in the thumb zone, docked to the bottom: numbers as a 2 × 2 grid (each 175 × 72 px, Anton 28 px, lower-case
  units); names as four stacked full-width rows (358 × 60 px) with a 44 px photo thumb at the left.
- The answer sheet covers the answers area only (about 260 px), so the photo and its revealed number stay visible above.

### B5. Rush and Rank (small)

Rush: units (R1), photo-preferred first pairs (R2), fill the screen (R3), a visible "+3 s" and "−5 s" in the bar itself
rather than above it, the compact end panel (C). Rank: the strip like Rush's (K3), no pill over the name (K2), start with
the ladder's two known tiles nearer the middle so the first screen isn't empty (K1), clarify the end line ("13 right · best
run 12 · your best 16 right").

---

## C. One game frame for every mode

### C1. Layout (phone, 390 × 844; desktop in E)

Side margin **16 px** everywhere; every row's content aligns to those edges (tap areas may extend into the margin).

| Row | Height | Contents | Rules |
|---|---|---|---|
| **Top bar** | 52 | X (44 × 44 hit, 20 px icon, icon's left edge at 16) · category icon 28 px + category name 18 px/800 · gear (icon's right edge at 374) | Same in every mode. One CSS rule, not scoped to `.ru-x-tot` (fixes F10). |
| **Status row** | 32 | Left: level bars + "Medium" 13 px/700 grey. Right: score in Anton 22 px + "right" 13 px/600, then "· best 19" 13 px/600 grey. | Same slots in every mode. Score updates **at the reveal** with a 1.0 → 1.25 → 1.0 bump (180 ms). Best shown whenever one exists; when there is none, nothing (no "best 0"). |
| **Meter row** | 28 | The thing that ends the game: Rush = time bar (with "+3 s" / "−5 s" flashing inside it); Survival, Rank, Groups = three hearts (28 px) left-aligned; FF, Quiz = ten progress segments. | One meter per mode, always this row. Hearts always mean lives. |
| **Question slot** | 44 (+4 timer) | Anton 30 px, uppercase, centred, one line (Quiz may take two). Always names the property ("WHICH IS TALLER?", "TALLEST FIRST", "SORT BY HEIGHT", "HOW TALL IS IT?"). Per-item timer (FF, Quiz): 4 px bar directly beneath. | Verdict pills ("Perfect · 3.2 s", "2 of 4 belong here", "3 to beat your best") appear **in this slot** for 1.2-2 s. **Never a second line of instructions**: that's the demo's job (D). The slot never changes height, so nothing below jumps. |
| **Stage** | the rest (about 600) | The mode's cards, anchored to the bottom (thumb zone), sized to fill. | No mode leaves more than 24 px blank under its last control. |
| **Docked action** | 52, 16 above the bottom | Only when a mode needs one (FF's Next after a miss, Quiz's Next inside the answer sheet). | Same position in every mode. |

### C2. Feedback system (shared)

| Moment | Visual | Sound / haptic |
|---|---|---|
| Press | scale 0.97, 90 ms, spring back | none |
| Selected (FF, Groups) | lift 2-3 px, ring 3 px in the difficulty accent **on an overlay above the photo**, photo tint 25-30%, badge (order number or check) | rising tone (exists), 8 ms |
| Right | green ring + check badge pop (0 → 1.15 → 1, 220 ms); number counts up (400 ms) in green | chime, 18 ms |
| Wrong | red ring + cross badge + 3-cycle shake (240 ms); the right answer turns green at the same moment | low tone, double buzz |
| Verdict words | on screen, in the question slot, **and** in `say()` for screen readers | — |
| Life lost | heart cracks and falls (450 ms) | thud, double buzz |
| Last life | hearts row red, gentle pulse until the next answer | — |

### C3. Type, numbers, tiles

- **Anton** for questions, scores and revealed numbers only. **Inter** for names, labels and buttons. Three label sizes in
  game screens: 13 (labels), 15-18 (names, verdicts), and the Anton sizes above. Nothing under 13 px on any screen.
- **Units in lower case at 60% of the number's size, never in capitals**: "182 m", "408 km/h", "1.2 bn". The number and
  unit never wrap apart (`nowrap`; shrink the number to fit, as `fitName` already does for names). Fixes R1, S4.
- **Tiles**: corner radius 20 (cards), 16 (strips), 14 (grid tiles); a 1 px inner hairline (white 12%) and a soft shadow
  (0 6 16 rgba(0,0,0,0.12)) so pale photos don't bleed into the page; **one scrim** for every photo tile: black 0 → 65% over
  the lower 55%.
- **Photo-less tiles** (C9): never in hero spots. Dealing prefers photo tiles for Quiz's card, Rush's first three pairs,
  and the end panel's photo. Where one must appear, a designed fallback: the category colour, a subtle diagonal pattern,
  and the name set large (Inter 800, 26-32 px) as the tile's picture, instead of a 30%-opacity icon in a corner.

### C4. The end panel

Today: 760 px, ten blocks. Proposed: a bottom sheet of about **500 px**, six blocks, keeping his photo end screen:

1. **Photo band, 160 px**, the star tile's photo (photo tiles only). Kicker top-left ("RUSH · HEIGHT", 12 px/800 caps).
   **The score sits on the photo**, bottom-left, Anton 56 px white with a soft shadow ("7 RIGHT"), and the one sub line
   under it, 15 px/600 white ("3 from your best"). This removes the separate title block.
2. **One goal strip, 64 px**, by mode: the medal track (Rush, Rank, Survival, FF), the guess grid (Groups), the ten-segment
   result (Quiz). The full row of 19 ticks moves to Review and the share text, where it already lives.
3. **The fact**, two lines max, tile name in bold ("Kilimanjaro · Its name may mean mountain of greatness").
4. **Play again**, primary, full width, 52 px. Always primary, except after a new best or beating a friend, where Challenge
   leads (the existing Round 26 rule). Groups stops making Share primary on every solve.
5. **Challenge · Review · Home**, one row of three, 44 px. At zero right, Challenge hides.
6. **The other mode, as a slim 48 px row** ("Try Rank on Height  ›", with the New tag kept, his Round 23 ruling), shown only
   when the player hasn't played that mode in this category; not a gradient card louder than Play again. Ask him before
   changing its frequency.

Fix with it: "1 mistakes" → "1 mistake"; Survival's 0 score shows the fact and Play again, not a big "0 RIGHT" on an empty
block; Real's/Quiz's panel gets its fact.

---

## D. First-time demos (one per new mode)

**Shared mechanics.**
- Shown **once per mode per device**, the first time the mode opens, **before** anything is timed. Replay from the gear's
  "How to play".
- A sheet over the dimmed game screen: a **mini replica of the real game** (the same components at about 80% scale) playing
  a fixed demo set from Height, known everywhere: Mount Everest 8,849 m, Eiffel Tower 330 m, Big Ben 96 m, Taj Mahal 73 m
  (and for Groups, 8 tiles in 2 bands to keep it legible). Real numbers, so even the demo teaches; never the player's actual
  first set, so nothing is spoiled.
- A **ghost hand** does the moves: the hand already used in Rank's first-game hint (`HAND` in `ui.js`), so the game has one
  hint language.
- **At most three captions of 2-4 words**, each appearing with its step, in Inter 17 px/700 above the replica. Action words
  only, never how the game works inside.
- One button, **Play** (primary). It is also the skip: tapping it at any moment starts the game. The demo loops twice,
  then rests on its last frame.
- Reduced motion: the three key frames side by side, no animation.

**Fastest Finger, 6 s.**
| t | What moves | Caption |
|---|---|---|
| 0.0 | Four strips deal in (Taj, Everest, Big Ben, Eiffel), timer bar full and breathing | "Tallest first" |
| 0.8 | Hand taps Everest: badge "1" pops, ring draws | |
| 1.4 / 2.0 / 2.6 | Eiffel "2", Big Ben "3", Taj "4" | |
| 2.7 | Timer stops; strips reorder (already in order, so they settle), numbers count up 8,849 / 330 / 96 / 73 m, all rings green, pill "Perfect · 2.6 s" | "Fast and right" |
| 4.5 | First progress segment fills green | |
| 6.0 | Loop | |

**Groups, 8 s** (printed bands).
| t | What moves | Caption |
|---|---|---|
| 0.0 | Two bands ("Over 300 m", "Under 300 m") and eight tiles in a 4 × 2 grid | "Pick four" |
| 0.8-2.6 | Hand taps four tiles one by one; each lifts with an accent ring and a check; "4 of 4 picked" | |
| 3.2 | Bands pulse; hand taps "Over 300 m" | "Tap their band" |
| 3.6 | The four tiles fly into the band, numbers count up, band locks with a check | |
| 5.0 | The other four fly into the second band by themselves | |
| 6.0 | The three hearts pulse once (no words) | |
| 8.0 | Loop | |

**Survival, 5 s.**
| t | What moves | Caption |
|---|---|---|
| 0.0 | Two cards (Eiffel, Big Ben), three hearts | "Tap the taller" |
| 0.7 | Hand taps Eiffel: green ring, numbers come up | |
| 1.6 | New pair (Taj, Big Ben); hand taps Taj: red ring, Big Ben green, a heart cracks and falls | "Three misses, out" |
| 3.4 | "best 23" in the status row glows | "Beat your best" |
| 5.0 | Loop | |

**Quiz, 6 s.**
| t | What moves | Caption |
|---|---|---|
| 0.0 | Photo of the Eiffel Tower, "HOW TALL IS IT?" | |
| 0.8 | Four answers fade up (96 / 330 / 828 / 73 m); the timer bar starts draining | "Pick the answer" |
| 2.0 | Hand taps 330 m: amber for 0.5 s, then green with a check | |
| 2.8 | The answer sheet slides up: "Right" and one fact line | "Learn something" |
| 4.5 | Hand taps Next; the first progress segment fills green | |
| 6.0 | Loop | |

(Rush and Rank keep their current hints; they can move onto the same sheet later for one look.)

---

## E. The computer layout

**Today.**
- Rush/Survival: the header and timer span 1040 px, but the cards are a 700 px pair in the middle, so the frame and the
  game don't line up; the last-pair line sits off-centre (centred at x 536 instead of 720, desktop 26); Survival's hearts
  escape to the far left (x 18-100) and "No clock" floats at x 1030 (desktop 35, 36). Status text is 13 px on a 1440 px
  screen.
- Fastest Finger, Groups, Real or fake: a 540 px phone column centred on the page with 450 px of nothing on each side;
  FF strips are 68 px tall; Groups' tile names are 11-12 px.
- Rank alone has a real desktop layout (desktop 31): a left rail (category, level, hearts, in a row, best), the board in
  the centre, the next tile on the right. It is the right model.

**Proposal: Rank's three columns for every mode.** Max width 1180 px, centred, 24 px gutters:

| Column | Width | Contents |
|---|---|---|
| Left rail | 260 | X and gear (40 px buttons, top), category art 72 px, category name 28 px/800, mode + level, **score in Anton 64 px**, best, the meter (hearts / ten segments / Rush's time as a vertical or short bar). |
| Stage | 620 | Question slot (Anton 40 px) and the mode's cards, centred vertically in the 900 px height. |
| Right rail | 260 | What just happened, so the verdict outlasts the swap: Rush/Survival = the last five pairs with both numbers (replaces the slim trail line); FF = sets so far with times; Groups = solved bands with thumbs; Quiz = the last answer's fact; Rank = next tile (as now). |

Sizes in the stage: Rush cards 290 × 440; FF strips 600 × 100 with readable photos; Groups tiles 140 px square with 15 px
names; Quiz photo 600 × 300, answers 2 × 2 at 290 × 76.

**Keyboard on every mode** (Rush has it; extend it): 1-4 for answers (small key chips on the tiles, desktop only), Enter
for Next, Space to submit in Groups (or 1-4 for bands after picking tiles), Esc to exit. One line in the rail: "Keys: 1-4,
Enter".

**End panel on desktop**: two columns in one 760 × 420 card: the photo on the left (360 px, with the score on it) and the
rest on the right, instead of a tall phone card in the middle of a wide screen.

---

## F. The 15 highest-impact changes, ranked

| # | Change | Why first | Size |
|---|---|---|---|
| 1 | **Remove the "null" text** in Real or fake (filter `null` children before `replaceChildren`). | On screen after every answer, phone and desktop. | Minutes |
| 2 | **Fastest Finger timing**: clock starts at the first tap or 2.5 s after the tiles land; a 10 s limit per set; the 4th tap locks (no Lock button). | His first complaint, verbatim. | Small |
| 3 | **Groups selection and verdict**: selection ring on an overlay above the photo + tint + check + lift; "2 of 4 picked"; on-screen "2 of 4 belong here"; no grid jump after the first tap; Check's disabled look. | His second complaint; the selected state is currently near-invisible. | Small |
| 4 | **Verdicts on screen in every mode** (not only `say()`), and the score updating at the reveal. | Players can't see what happened in FF, Groups, Real. | Small |
| 5 | **Real or fake → Quiz**: read beat, 15 s timer, mixed question types, amber lock, answer sheet with fact and docked Next. | His explicit ask; becomes the standard, most approachable mode. | Medium |
| 6 | **Groups → printed bands** with round-number limits and "exactly four per band", tap the band to submit, three hearts, last band auto-fills, guess grid on the end panel. Mockup first; drop Groups if he doesn't like it. | Quartiles are not a fair puzzle; this is the fix with a real deduction in it. | Medium |
| 7 | **First-time demo sheets** for FF, Groups, Survival, Quiz (D), shown before the clock, one Play button. | His explicit ask; replaces every coach line that explains the workings. | Medium |
| 8 | **One game frame** (C1): header rule for all modes, top bar / status row / meter row / question slot, hearts for every life, no instruction lines in the layout. | Ends the four-different-screens feel. | Medium |
| 9 | **Units in lower case and never wrapping** ("182 m", "408 km/h"). | "20 M" reads as 20 million on every Rush and Rank card. | Minutes |
| 10 | **Survival climb**: difficulty by total right (never resets), "3 to beat your best", hearts in the meter row with a last-heart state, a holding reveal with a fact on a miss; remove "No clock"; fix the desktop hearts. | Turns the flattest mode into a tense one. | Small |
| 11 | **Compact end panel** (C4): score on the photo, one goal strip, fact, Play again always primary (except a best), one row of three, slim conditional promo; "1 mistake"; Groups' grid; Survival at 0. | Every game ends here; today it's 760 px of competing blocks. | Small |
| 12 | **Fastest Finger feel**: tall tiles (about 128 px) with readable photos, strong tap feedback, "2 of 4 in place", a slower reveal with Next after a miss, difficulty rising over the ten sets. | Makes the KBC round worth replaying. | Small |
| 13 | **Photo-less tiles**: never in hero spots (Quiz card, end photo, first Rush pairs); a designed typographic fallback elsewhere. And a photo pass for the famous ones (Petronas, CN Tower, Statue of Liberty, One World Trade Center, Louvre Pyramid, Empire State). | The first Rush a new player sees can be two blank slabs. | Small (+ licences) |
| 14 | **Desktop: Rank's three columns for every mode**, larger type, keyboard everywhere, right rail for "what just happened". | Four of six modes are a phone column on a 1440 px screen; Survival's layout is broken there. | Medium |
| 15 | **Refinement pass** (C3): one scrim, hairline + shadow on photo tiles, count-up numbers, spring selection, 13 px minimum type, and fill the phone's lower third (cards anchored to the thumb zone). | His "simple and basic" verdict, turned into rules. | Small |

---

## What was not checked

- The Fastest Finger **end panel** was never captured (both `43-fastest-end.png` show a set in play).
- Groups' wrong-check screenshot (47) was taken before the 420 ms redraw, so the state after a wrong guess (dot lost,
  selection kept) is inferred from the code.
- Motion, sound and haptics were read from the code, not seen or heard; the Groups full-redraw flicker (G12) is a risk, not
  an observation.
- Dark mode was not reviewed (light is the default by his rule).
- No timings were measured on a real phone; the 2.5 s reading time, 10 s set limit and 15 s question timer are starting
  values to tune in a playtest.
