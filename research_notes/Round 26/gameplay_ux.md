# Round 26 research: how Skala should feel, look and grow

Notes written 26 Nov 2026 for the Round 26 upgrade (worktree `rankup-viral`). Research only: nothing here is built.
Web search and page reading only; no browser was opened. These notes build on `reports/How trivia wins casual
players.md`, `reports/What made games go viral.md` and `research_notes/Round 21/`, and repeat them only in a line.

**How to read this**
- **[read]**: I or a helper opened the page itself. **[snippet]**: only a search summary was seen; weaker.
  **[company]**: a company's own figure, unchecked. **[study]**: peer-reviewed.
- **(my knowledge)**: a product detail I know but did not re-check this session. Treat it as a lead, not a fact.
- **Interpretation** marks reasoning, mine or a source's authors'. Everything else carries a source.
- Facts about Skala come from the code on 26 Nov 2026, with file and line.
- Five research strands ran at once: answer feedback; cards and licences; modes; structure and speed; sharing. I
  re-read the papers the advice leans on most: Huber et al. 2017 and Lomas et al. 2013 (the PDFs), Kao et al. 2024,
  Andersen et al. 2011, and the seeding, distance-effect and recognition-heuristic work.
- **Limits.** Several sites refused the reader (Statista, Kahoot's help pages, nytimes.com, parts of Netflix's blog), so
  some figures are search summaries. The turn's shared web-search budget ran out at the very end: one check (how
  Capacitor's haptics play on Android) is unverified. Section 10 lists every gap.

---

## 0. The short answer

The most-felt problem is small and mechanical. In Rush the green reaches full strength about 50 ms before the whole
screen is replaced, inside the window where the brain misses an event that is quickly followed by another (about
180–450 ms). The fix is not a slower game. Show the verdict complete on the first frame, in colour **and** shape, and
leave a trace that outlasts the swap: a row of ticks and crosses under the clock.

Beyond that, the evidence points the same way on every question:
- Pictures of the thing itself make size comparisons faster and tests more pleasant; decorative pictures do nothing.
- Feedback should grow with success, not simply get louder.
- A game should end on its best moment.
- A score should be framed as "equal or better than X% of players" only when that flatters.
- In India and Europe, growth runs through WhatsApp groups, and a board for the group gives a share a job to do.

Two doors are closed. No public music service allows its previews in a game. Logos, posters and album covers stay out.

**Top 10, in order**

| # | Idea | Tier | Effort | Why, in a phrase |
|---|---|---|---|---|
| 1 | **Instant verdict in Rush.** Full colour on the first frame, a tick or cross, the right card marked, sound and the matching vibration in the same frame | 1 | S | The testers' own complaint; green now holds ~50 ms; instant means under 0.1 s; colour alone fails about 1 man in 12 |
| 2 | **A verdict that outlasts the swap.** A live row of ticks and crosses under the clock; the pair slides out as the next slides in; only the cards redraw | 1 | S–M | Attentional blink 180–450 ms; Puzzle Rush's column of results; a tap must answer within 200 ms on a cheap phone |
| 3 | **Cards you read at a glance.** A picture (emoji, flag, icon) on every card that has an obvious one, a name of 20 characters or fewer, a 2–4-word tag before the tap | 1 | M | Size comparisons ~187 ms faster from pictures; a Rush pair now carries ~16 words, about 4 s of reading |
| 4 | **Feedback that grows with success.** Pitch up a semitone per right in a row, pips and card rims warming, a small burst at 5, 10 and 15 | 1 | S | Success-tied feedback raised competence and curiosity, louder-only lowered them (n = 1,699); Candy Crush's semitones |
| 5 | **Pairs that feel knowable.** On Easy and Medium, one card in each pair is well known in the player's region; the last pair's numbers stay in view | 1 | S | Recognition guides 80–90% of such choices; learning 24 countries' populations improved estimates for 75 others |
| 6 | **End screens built on the peak-end rule.** Best moment first; "equal or better than X% of today's players" only when X ≥ 50; Challenge leads only after a good game | 1 | S | The kindest framing was shared about 3 times as often as "lower than X%" (2.0% vs 0.7%, n = 6,011) |
| 7 | **Theme weeks tied to real events** (IPL auction, Champions League final, Oscars, Diwali sweets) for today's puzzle, a home row and Call it | 2 | M | NYT's Sports Edition and World Cup Connections; theme the category, never twist the answer |
| 8 | **A card album per category** (every card you've got right, with its picture), plus **medals for Rush** | 2 | M | Endowed progress: 19% → 34% completion; goal gradient; Rush, the main mode, has no medals |
| 9 | **Group boards for WhatsApp groups.** One link per group, each member's daily result on one board under a name they type; a friends-only week in Rush | 2 | L | 94% of WhatsApp's Indian users open it daily; Wordle groups build bots for this; LinkedIn's school and company boards |
| 10 | **A closest-guess card once a week** ("How tall?" on a slider, scored by closeness) inside today's puzzle | 2 | M–L | The interactive step the Hitster tester asked for; GeoGuessr, Chronophoto, The Price Is Right; bigger targets: 34% more play |

Section 8 ranks every idea, with evidence, effort and how to keep friction out. Section 9 lists the rulings of his
that some of them touch.

---

## 1. What Skala does now (read from the code, 26 Nov 2026)

- **Rush's answer.** A tap fills in both numbers. The higher card gets `win` (mint), and a wrong pick also gets `lose`
  (coral) (`src/more.js` ~296–300).
  - The card's background changes through a **200 ms** transition (`src/more.css` 170), and the number pops in over
    **300 ms** (`src/more.css` 177).
  - The next pair comes **250 ms** after a right answer and **700 ms** after a wrong one (`src/more.js` 321, his pick A
    of 13 Nov). `xScreen` then replaces the **whole screen** with new elements (`src/more.js` 108).
  - So after a right answer the green is at full strength for about 50 ms, and the number's pop is cut off before it
    settles. That is the bug the testers reported.
- **Rush's sound and touch.** A right answer plays three notes at 0, 80 and 160 ms, ending at about 360 ms
  (`src/ui.js` 530). A wrong one plays a falling tone. Vibration is 18 ms for right and [30, 40, 30] for wrong
  (`src/more.js` 308, 312).
  - In the Android app these go to Capacitor's Haptics: an array becomes `ERROR`, and 18 ms or more becomes `SUCCESS`
    (`src/native.js` 50).
  - **Found while reading:** the +3 s bonus calls `buzz([12, 30, 18])` (`src/more.js` 307). That is an array, so in the
    app a reward plays the error vibration.
- **Rush's run.** Three dots count the run, and the third pays +3 s. The right and wrong marks are kept but shown only
  at the end.
- **Rush's dealing.** Pairs start 40% of a category's places apart and close in as the run grows: 25%, 15%, 8%, then
  next door (`src/more.js` 220).
  - Easy starts at the first step, Medium at the fourth and Hard at the eighth (221).
  - A miss resets the run, so the next pair is far apart again (196).
  - Since Round 25 the pool is the cards known in the player's region; shared games use cards known everywhere.
- **Cards.** Text only, and all 3,738 cards have a detail line (my count over `decks/*.json`).
  - Names: median 12 characters; 10% are over 20, mostly in transfers, tours and stadiums.
  - Details: median 36 characters, up to 60.
  - A Rush card shows both before the tap: a median of 8 words a card, so **about 16 words a pair**.
  - The details are often the foothold (a redwood tagged as the tallest known tree; Tokyo tagged as the city, not the
    metro area).
- **Numbers** are metric everywhere (`src/engine.js` 72–107). India gets crore for rupees.
- **The end of a game** (`src/more.js` 153–169), in order: the art, the title, the marks, the fact from the pair that
  ended the run (349), Play again, the other-mode card, then Share or Challenge, Review and Home. Confetti shows only on
  a new best.
- **Medals** go to Rank only (`src/ui.js` 1043, 1561, 3108). Rush has been the main mode since Round 23 and has bests
  but no medals.

---

## 2. Moment-to-moment feel

"Juice" is the trade word for the small bursts of colour, motion, sound and vibration that confirm an action.

### 2.1 Why the green stopped showing

- **Response time.** Under 0.1 s a response feels instant; under 1 s the train of thought is kept
  ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)) [read].
- **Perception speed.** The perceptual cycle is about 100 ms (range 50–200). What the eye has just seen fades with a
  half-life of about 200 ms ([Model Human Processor](https://en.wikipedia.org/wiki/Human_processor_model)) [read].
- **The attentional blink.** A second event shown from about 180 ms after a first is often missed, for about 270 ms
  (so 180–450 ms). The blink disappears if a blank follows the first event; the item that comes straight after it
  causes the blink ([Raymond, Shapiro & Arnell](https://psych.hanover.edu/classes/Cognition/Papers/raymond%20et%20al%201995%20attn%20blink.pdf))
  [study, read].
- **Seeing a flash is not the problem.** People can spot a named picture in a fast stream at 13 ms a picture, and get
  better up to 80 ms ([Potter et al. 2014](https://pubmed.ncbi.nlm.nih.gov/24374558/)) [study, snippet]. Making sense of
  it before something new arrives is the problem.

**Interpretation.** Today the green fades in over 200 ms, holds about 50 ms, and is then replaced by two new cards. New
cards are exactly the kind of following item that causes the blink. The red holds 700 ms, outside the window, which
fits testers still seeing red but not green. Lengthening the pause would undo his pick. The better fix is a verdict that
is complete on the first frame, plus a trace that doesn't depend on catching it (section 2.9).

### 2.2 What studies say about juice

| Study | What was tested | Finding |
|---|---|---|
| Andersen et al., CHI 2011 ([page](https://grail.cs.washington.edu/projects/game-abtesting/chi2011)) [study, snippet of the abstract] | A/B tests removing aesthetic touches from two online games | Music and sound effects had little or no effect on whether players kept playing. Animations made people play more. **Optional rewards made them play less** in both games; in one, the effect was three times that of the biggest aesthetic change |
| Juul & Begy 2016 ([PDF](https://www.jesperjuul.net/text/juiciness.pdf)) [study, read] | 46 students; a tile-matching game, plain vs juicy | The juicy version was rated higher (3.74 vs 3.26) but scored lower (40,340 vs 49,682); neither difference significant. The authors read it as more appeal and more mental load |
| Hicks et al., CHI PLAY 2019 ([record](https://bibtex.github.io/CHI-PLAY-2019-HicksGDA.html)) [study, snippet] | 40 and 32 players; two research games and Quake 3 | Visual effects improved appeal in every game, but competence only in some conditions |
| Kao 2020 (via [this survey](https://arxiv.org/pdf/2011.09201)) [study, read] | 3,018 players of an action RPG; no, medium, high or extreme juice | Medium and high beat both none and extreme on experience, motivation, play time and performance: an inverted U |
| **Kao et al., CHI 2024** ([Imperial](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)) [study, read] | 1,699 players, pre-registered | Feedback that depended on success raised every motive measured, competence included. **Turning the feedback up lowered them.** Curiosity was the strongest predictor of enjoyment and the only predictor of how long people chose to play |
| Singhal & Schneider, CHI 2021 ([lab page](https://uwaterloo.ca/haptic-experience-lab/projects/juicy-haptic-design-vibrotactile-embellishments-can-improve)) [study, read] | 38 players of Breakout, with and without vibration | Vibration, weak or strong, beat none on player experience |
| Lomas et al., CHI 2013 ([PDF](https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf)) [study, read] | 10,000 and 70,000 players of a number-line game | Easier settings kept people longer. Bigger targets gave 34% more estimates and 18% more time, with no loss of accuracy |

**Interpretation.** Five lessons:
1. Motion on the thing touched matters more than sound.
2. Feedback should be tied to doing well (a rising run), not simply turned up.
3. There is a ceiling: no screen shake and no full-screen flashes.
4. A side goal inside a run (collect the bonus coins) can cost play.
5. The moment before you know (curiosity) is the engine, so the reveal is worth protecting.

### 2.3 What successful games do in the first 200 ms after an answer

| Game | The verdict | Motion | The number or score | What stays on screen | Source |
|---|---|---|---|---|---|
| Duolingo | A green or red banner rises from the bottom with a chime or a low tone. A wrong answer shows the right one | A character animates after a right answer; screens mid-lesson reward a run | XP at the lesson's end | The progress bar | Animations and run screens [company, read: [blog](https://blog.duolingo.com/building-character/)]; banner and chime [snippet]; rest (my knowledge) |
| The Higher Lower Game | A tick or cross after the count | **The number counts up**; the judged card slides over to become the next reference | The count-up is the reveal, built for anticipation | The reference card with its number | Count-up [company, read: [Code](https://www.codecomputerlove.com/digital-agency-work/the-higher-lower-game-app-innovation)]; "Current/Guess" cards in a copy [read: [copy](https://playhigherlower.com/play/technology/google-searches)]; slide (my knowledge) |
| Kahoot | On the phone, a full-screen green "Correct" or red "Incorrect", with points | The host screen shows a bar chart of answers | Points added; the run is shown | Rank and points | (my knowledge); streak history [snippet] |
| Trivia Crack | The tapped answer turns green or red; after a miss, the right one lights up | A character reacts | — | The crown meter | (my knowledge) |
| GeoGuessr | The map zooms out to a line from your pin to the place | The line draws | The score counts up to 5,000 with a bar | The round total | (my knowledge); scoring [read: [Wikipedia](https://en.wikipedia.org/wiki/GeoGuessr)] |
| Chess.com puzzles, Puzzle Rush | A green tick or red cross on the square, with a sound | The move animates | Rating change after | **Puzzle Rush keeps a column of ticks and crosses; three crosses end the run** | Rules [company: [launch post](https://www.chess.com/news/view/puzzle-rush-chess-coms-new-addictive-feature)]; column (my knowledge) |
| Wordle | Tile colours appear one by one as the tiles flip | A bounce on a win; a shake for a word not in the list | — | The grid | High-contrast mode [read: [Wikipedia](https://en.wikipedia.org/wiki/Wordle)]; motion (my knowledge) |
| Connections | Four tiles jump and merge into a coloured bar with the group's name. Wrong: the tiles shake and a mistake dot goes | Jump and merge; shake | — | Solved bars, mistake dots | (my knowledge) |
| Candy Crush, Royal Match | Combo words. In Candy Crush each cascade's sound is a semitone higher | Particles; goal icons fly to the counter | The goal counter ticks down | The goal counter | Semitones [read: [Game Developer](https://www.gamedeveloper.com/audio/why-candy-crush-saga-is-so-engaging-an-audio-breakdown)]; rest (my knowledge) |
| Peggle | Pitch rises with each peg hit in one shot; the last peg gets slow motion and Ode to Joy | Zoom, rainbow | The score tallies | — | [snippet: [patent](https://patents.google.com/patent/US8128476), [Wikipedia](https://en.wikipedia.org/wiki/Peggle)] |

**Interpretation, the shared pattern.**
1. The verdict lands in the same frame as the input, by colour **and** shape **and** sound.
2. The thing touched moves (pop, bounce, shake).
3. The right answer is always shown.
4. Something persists: a row, dots, a bar, a counter.
5. Count-ups appear only where the player isn't racing a clock.
6. Big celebrations are kept for milestones (a run of 5 or 10, the end of a level), not every answer.

### 2.4 Sound and vibration

- **Android's own guidance** ([principles](https://developer.android.com/develop/ui/views/haptics/haptics-principles)) [read]:
  - There are three kinds of vibration: clear, rich and buzzy. If the choice is buzzy or nothing, choose nothing.
  - Prefer the built-in feedback constants, which degrade gracefully on weak phones. Avoid one-shot buzzes.
  - A good click lasts 10–20 ms, and the motor can ring 20–50 ms longer.
  - Vibration out of step with the picture makes the phone feel broken.
- **Android constants.** `CONFIRM` and `REJECT` have existed since Android 11 (API 30) for exactly success and failure
  ([reference](https://developer.android.com/reference/android/view/HapticFeedbackConstants)) [read]. Most phones use
  linear motors, and without braking they ring for at least 50 ms
  ([actuators](https://developer.android.com/develop/ui/views/haptics/actuators)) [read].
- **Apple.** Use the success, warning and error patterns only for those meanings, and match the strength to the
  animation. Frequent vibration tires people, so let them turn it off
  ([HIG](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)) [read].
- **Capacitor Haptics** ([docs](https://capacitorjs.com/docs/apis/haptics)) [read]:
  - `notification` takes Success, Warning or Error; `impact` takes Light, Medium or Heavy.
  - `vibrate()` defaults to 300 ms, the buzzy kind Android warns against.
  - Whether the Android side uses the platform's `CONFIRM`/`REJECT` or its own waveforms was **not checked** (the
    budget ran out).
- **On the web,** `navigator.vibrate` needs a user gesture first and does nothing in iOS Safari. About 79% of browsers
  worldwide support it ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate),
  [caniuse](https://caniuse.com/vibration)) [read].
- **Sound, and the figures conflict:**
  - In a shooter, sound improved every dimension of a game-experience questionnaire, while body measures showed nothing
    (Nacke et al. 2010, [record](https://dblp.org/rec/journals/iwc/NackeGL10.html)) [study, snippet].
  - Azur Games says over half of its hypercasual players turn sound on. Good sound in State.io added 60 s of play, +2%
    day-1 return and +0.5% day-7 ([PocketGamer.biz](https://www.pocketgamer.biz/news/79640/azur-games-breaks-down-the-benefits-of-sound-design/))
    [company, read].
  - A 2022 survey of about 2,400 people put sound-on play at about 8%
    ([TapResearch](https://blog.tapresearch.com/how-sound-preferences-impact-player-engagement)) [company, snippet; page
    now gone].

**Interpretation.** Sound is a garnish (Andersen 2011 agrees). Colour, shape and motion must carry the whole meaning.
In the app, send right to the success or confirm vibration, wrong to the error or reject vibration, and the +3 s bonus to
success (today it plays error). On the web, keep vibrations to 10–20 ms clicks.

### 2.5 Runs, combos and "on fire"

- **Pitch that climbs.** Candy Crush raises each cascade's sound by a semitone [read, above]. In Peggle, pitch rises with
  each peg in one shot [snippet].
- **Duolingo** rewards a run of right answers with screens mid-lesson [company, read].
- **Kahoot** added an answer-streak bonus (+100 points from 2 right in a row, up to +500) and dropped the points in 2020
  after teachers asked. Streaks now add nothing, and a newer option gives a small boost
  ([Kahoot help](https://support.kahoot.com/hc/en-us/articles/32200674639261),
  [thread](https://support.kahoot.com/hc/en-us/community/posts/360033686653-Disable-Answer-Streak-Bonus))
  [company, snippet].
- **Chess arenas** pay 2, then 3, then 4 points for consecutive wins, a run reward players accept
  ([Chess.com](https://support.chess.com/en/articles/8562889-what-are-arena-tournaments)) [snippet]. Skala's +3 s per 3
  right is already that kind of modest reward.
- **Android** suggests vibration that grows as an action nears its goal [read, above].
- **An intact streak.** Across 7 studies, showing an intact streak raised later engagement more than showing a broken
  one (about 66% vs 58% carrying on)
  ([Silverman & Barasch](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions))
  [study, snippet].

**Interpretation.** Show the run and let it warm the screen, but keep the score's meaning simple ("N right"). Kahoot's
reversal shows what happens when a run swings the result too much.

### 2.6 The reveal of the number

- The Higher Lower Game counts its number up on purpose, to build anticipation [company, read].
- Uncertain success, the moment before you know, drives curiosity, which best predicts enjoyment and play time (Kao 2024)
  [study, read].
- **Seeding.** People taught the populations of 24 countries estimated 75 other countries more accurately, both right
  away and four months later (Brown & Siegler 1996, [doi](https://doi.org/10.3758/BF03210766)) [snippet]. Seed facts work
  by feedback and induction, not by anchoring
  ([Seeds aren't anchors, 2001](https://kilthub.cmu.edu/articles/journal_contribution/Seeds_aren_t_anchors/6618014))
  [snippet].

**Interpretation.** The two modes need two speeds:
- Rank is self-paced, so a short count-up as the tile lands (400 ms or less) adds the suspense The Higher Lower Game uses.
- Rush is a race, so the number should pop and settle within 150 ms.

In both, the true numbers are what make the next cards feel knowable, so they should stay in view a little longer than
the verdict (section 2.9).

### 2.7 The end of a game

- **The peak-end rule.** People judge an experience by its peak and its end
  ([summary](https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule)) [read; studies peer-reviewed].
  - In Kahneman et al. 1993, most people chose to repeat a longer cold-water trial that ended slightly warmer.
  - Length barely mattered (Fredrickson & Kahneman 1993).
  - A gentler end to a colonoscopy improved patients' memory of it and their willingness to return.
  - The rule is weaker in some studies and for long experiences.
- **Duolingo.** A new animation at the streak moment raised new learners' day-7 return by 1.7%
  ([blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)) [company, read].
- **The Higher Lower Game's** Play Again page uses blunt but encouraging words and animated pictures [company, read].
- **Huber et al. 2017**, CHI, read in the PDF ([PDF](https://iis.seas.harvard.edu/papers/huber17effect.pdf)) [study, read]:
  - 75,120 people: the share rate rose with the score (odds ×1.17 a point), from under 1% to about 6% at the top.
  - In a second test (6,011 people), "your score is equal or higher than X% of people" was shared by 2.0%, "higher than
    X%" by 1.5% and "lower than X%" by 0.7%.
  - People who expected to do badly went from 0.3% to 2.9% under the kindest framing.
  - About 30% of visitors arrived from shares or referrals.
- **Meta's guide for its instant games** ([Meta](https://developers.facebook.com/documentation/games/acquire/invites))
  [company, read]: ask for an invite after a win or a high score, never after a loss. Frame it as a dare and draw the
  inviter's score on the picture. Use one sentence, and ask no more than once a day.

**Interpretation.** Skala's end panel puts the miss that ended the run (the "lesson") above Play again. The peak-end rule
and Meta's guide both argue for leading with the best moment and moving the miss's fact below.

### 2.8 Accessibility of the feedback

- **WCAG 1.4.1 (level A):** colour can't be the only cue. W3C's own example is a green or red outline that also needs a
  text, icon or pattern ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)) [read].
- **WCAG 2.3.1 (A):** no more than three flashes in any second, unless they are small or dim enough
  ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)) [read].
  **Interpretation:** each Rush pick is at most one flash (colour on, then gone). Nobody picks more than two or three
  times a second, so Rush stays inside the limit. Keep it there: no full-screen flashes, and the low-time clock should
  pulse, not flash.
- **WCAG 2.3.3 (AAA):** motion started by an interaction must be possible to turn off. Colour and opacity changes are not
  motion; slides and hops are ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html))
  [read]. `prefers-reduced-motion` follows Android's "Remove animations" setting
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)) [read]. Skala already has a
  Motion setting.
- **Colour blindness:** 8% of men and 0.5% of women
  ([Colour Blind Awareness](https://www.colourblindawareness.org/colour-blindness/)) [read]. India has only regional
  studies ([DOAJ](https://doaj.org/article/7251c725a9594c6cace0a907bd725f57)) [study, snippet]:
  - rural schools: 6.37% of boys and 2.03% of girls
  - Manipur: 8.73% of males
  - Jammu: 5.26–11.36% of boys
- **Wordle's high-contrast mode** swaps green and yellow for orange and blue [read].

### 2.9 A feedback spec for Rush (recommendation)

His 250 ms and 700 ms pauses stay. Everything below fits inside them.

| When | Today | Proposed |
|---|---|---|
| **Same frame as the tap** (≤ 16 ms) | Classes added; the background starts a 200 ms fade; the sound starts; 18 ms vibration (right) or [30, 40, 30] (wrong) | The background is full mint or coral at once (no colour transition). A white tick or cross sits in the picked card's corner. After a wrong pick the higher card turns mint too (as now). The sound starts, with the matching vibration: success or confirm for right, error or reject for wrong |
| **0–150 ms** | The numbers begin a 300 ms pop | The numbers pop and settle by 120–150 ms. The picked card dips 2–3 px and springs back: motion on the thing touched |
| **To 250 ms** (right) or **700 ms** (wrong) | The fade completes at about 200 ms, leaving ~50 ms at full colour | Hold: both numbers and the verdict fully visible |
| **At 250 or 700 ms** | The whole screen is rebuilt, and the colour vanishes in one frame | The answered pair slides up and fades over about 120 ms while the next pair (built during the hold) slides in. A tick or cross drops into the **answer row** under the clock. The two numbers stay in a slim line until the next tap |
| **Every 3rd right in a row** | "+3 s" chip; two tones; [12, 30, 18] vibration, which plays as **error** in the app | Keep the chip and tones; a **success** vibration |
| **5 or more right in a row** | Nothing extra | The sound rises a semitone per right in a row (capped at an octave; back to the start after a miss). Card rims warm from 5; a small burst at 5, 10 and 15 showing only the number |
| **Less motion on** | No pop | No slides or pops: instant colour and glyph, a 0 ms swap. The answer row still fills |
| **Sound off** | Colour only | Unchanged: colour, glyph and the row carry the whole meaning |

Rules for the spec:
- Never cover the next pair.
- The clock stays stopped during the hold (as now).
- No extra words.
- Only `transform` and `opacity` animate (section 6.6).

**For Rank:** the number counts up as the tile lands (400 ms or less) and stops on the exact value with a soft click. A
wrong tile shakes for about 150 ms before it hops to its place (the hop exists today). Rank is self-paced, so the next
tile can be picked up during the count.

---

## 3. Cards beyond text

### 3.1 Pictures: the evidence

- **Memory and speed.**
  - Pictures are remembered better than words, because they are stored both as an image and as a word. The advantage
    disappears when the pictures look alike ([summary](https://en.wikipedia.org/wiki/Picture_superiority_effect)) [read].
  - **Size comparisons from memory are faster with pictures than with words,** about 187 ms faster in a later review's
    figure. They are slower when the drawn sizes conflict with the real sizes, a Stroop-like effect (Paivio 1975,
    [record](https://typeset.io/pdf/perceptual-comparisons-through-the-mind-s-eye-4rqzogannw.pdf)) [study, snippet].
  - Sorting a thing into a category is slightly faster from a drawing than from its name (Potter & Faulconer 1975,
    [Nature](https://www.nature.com/articles/253437a0.pdf)) [study, snippet].
- **Tests with and without pictures.**
  - Lindner et al. 2018 (305 pupils, 48 items): pictures made items easier only when they showed what was needed, and
    they raised the pleasure of taking the test
    ([IPN](https://www.leibniz-ipn.de/en/research/publications/how-representational-pictures-enhance-students-performance-and-test-taking-pleasure-in-low-stakes-assessment))
    [study, read].
  - Lindner 2020 (404 students): pictures of the item itself raised scores, ease and pleasure; decorative pictures did
    nothing significant
    ([IPN](https://www.leibniz-ipn.de/en/research/publications/representational-and-decorative-pictures-in-science-and-mathematics-tests))
    [study, read].
  - A 2024 review of 62 studies points the same way
    ([Springer](https://link.springer.com/article/10.1007/s10648-024-09883-0)) [study, snippet].
- **Products.**
  - Netflix: artwork took 82% of members' attention while browsing, about 1.8 s a title
    ([Netflix](https://about.netflix.com/en/news/the-power-of-a-picture)) [company, read].
  - The ordering games that broke out had a sensory object (a photo or a song). Chronophoto drew 1,107 Hacker News
    points and TimeGuessr 252 and 328, against 2–6 for plain text sorters (Round 21, `viral_2026.md`).
  - Infinite Craft gives every item an emoji ([Wikipedia](https://en.wikipedia.org/wiki/Infinite_Craft)) [read].
  - Wikimedia's own two-card game ("Which came first?") is the nearest thing to Rush with numbers
    ([MediaWiki](https://www.mediawiki.org/wiki/Wikimedia_Apps/Team/Android/TrivaGame)) [company, read]:
    - 11.7% of the people shown it started; 71.4% of starters finished.
    - **63.6% of drop-offs came on the first card.**
    - About 25% played again.
- **No A/B test of pictures against text in a comparison game was found.** Vendors' claims only.

**Interpretation.** Two rules come out of this:
- The picture must show the thing itself (a mouse, a whale, a flag). A drawing that only decorates the category adds
  nothing.
- Every picture must be the same size. Drawn to scale, pictures give the answer away; drawn at random sizes, they fight
  it (Paivio's conflict effect).

### 3.2 How much text a card can carry in a 1–2 s decision

- **Reading speed.** Adults read silently at 238 words a minute, about 4 words a second (Brysbaert 2019, 190 studies,
  [PDF](https://gwern.net/doc/psychology/linguistics/2019-brysbaert.pdf)) [study, snippet].
- **Netflix's subtitle rule** for adults: at most 20 characters a second and 42 a line
  ([Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977)) [read].
- **Glance limits.**
  - US driver-distraction guidelines allow 2 s a glance
    ([US DOT](https://www.transportation.gov/briefing-room/us-dot-releases-guidelines-minimize-vehicle-distractions))
    [snippet].
  - Wear OS wants tasks finished within seconds, with detail one tap away
    ([Android](https://developer.android.com/design/ui/wear/guides/get-started/design-for-wearables/principles)) [read].
- **Reading level.** 14% of US and UK adults read below an 11-year-old's level
  ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/use-simple-clear-language/)) [read].
- **Hick's law:** two options is the cheapest real choice; the recall is the slow part
  ([summary](https://en.wikipedia.org/wiki/Hick%27s_law)) [read].
- **Skala today:** about 16 words a pair, roughly 4 s of reading before any thinking (section 1).

**Interpretation.** At 20 characters a second, 1.5 s buys about 30 characters for both cards, or about 15 a card. For
Rush:
- The picture says what the thing is.
- The name stays at 20 characters or fewer.
- The detail shrinks to a 2–4-word tag before the tap ("Tallest known tree", "City, not metro"). Keep the tag: it is often
  the foothold.
- The full line moves to the reveal, Review and Rank. Rank is self-paced, so it keeps the full detail.

### 3.3 What can legally go on a card

| Media | Where from, and the licence | Verdict |
|---|---|---|
| Emoji art | Microsoft Fluent Emoji, MIT ([GitHub](https://github.com/microsoft/fluentui-emoji)); Noto Emoji images, Apache 2.0 ([GitHub](https://github.com/googlefonts/noto-emoji)); Twemoji, CC BY 4.0, with a credit in About accepted ([GitHub](https://github.com/jdecked/twemoji)); OpenMoji, CC BY-SA 4.0 ([GitHub](https://github.com/hfg-gmuend/openmoji)) [read] | **Yes.** Fluent or Noto first. Edited OpenMoji stays CC BY-SA |
| Icons | Phosphor, MIT, 1,248 icons, already in the app ([GitHub](https://github.com/phosphor-icons/homepage)) [read] | **Yes** |
| Flags | Noto's flag images are public domain or exempt; the flag-icons library is MIT ([GitHub](https://github.com/lipis/flag-icons)). Commons warns some countries restrict how their flags are used ([Commons](https://commons.wikimedia.org/wiki/Template:Insignia)) [read] | **Yes**, shown plainly; never altered or used in a joke |
| Maps and outlines | Natural Earth: public domain, with versions for several dozen countries' points of view ([terms](https://www.naturalearthdata.com/about/terms-of-use/), [files](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/)) [read]. OpenStreetMap: ODbL with credit, and its tile servers aren't free for apps ([OSM](https://www.openstreetmap.org/copyright)) [read] | **Yes, from Natural Earth.** For players in India, use India's point-of-view file or avoid disputed borders. Big platforms have had trouble in India over borders (my knowledge; not checked this session) |
| Generic photos (food, animals, objects) | Unsplash and Pexels: free, commercial use allowed, no credit needed, but no logos, and no recognisable people implied to endorse ([Unsplash](https://unsplash.com/license), [Pexels](https://www.pexels.com/license/)) [read] | **Yes.** Check each photo for logos |
| Landmark photos | Commons, credited (Round 21's pattern). Freedom of panorama varies ([summary](https://en.wikipedia.org/wiki/Freedom_of_panorama), [Eiffel Tower](https://en.wikipedia.org/wiki/Eiffel_Tower), [UAE](https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/United_Arab_Emirates)) [read]:<br>• France has allowed only non-commercial copies of recent works since 2016. The Eiffel Tower is fine by day, but its night lighting is claimed as a work (to 2092), and the Louvre pyramid is protected.<br>• Belgium allows panorama photos, but the Atomium's owners ask fees.<br>• The UAE has no usable exception for buildings finished after March 1993 (the Burj Khalifa).<br>• India allows works in public places, but a court rejected that defence for an advert | **Mostly yes, with care.** Daytime only for the Eiffel Tower; no Louvre pyramid, Atomium or Burj Khalifa photo |
| People | Commons portraits, credited | **Careful.** A free photo is not consent. The Delhi High Court has protected stars' likeness against commercial misuse: Amitabh Bachchan 2022, Anil Kapoor 2023, Abhishek Bachchan 2025 ([Business Today](https://www.businesstoday.in/amp/latest/trends/story/anil-kapoors-personality-rights-hc-restrains-use-of-his-name-image-and-voice-for-commercial-gain-399051-2023-09-20)) [snippet]. Never in the icon, the store listing or the invite picture (Round 21) |
| Logos, crests, posters, album covers, game box art | Owned by brands, clubs and studios | **No** (Round 21: Google Play names team logos as a common violation) |

### 3.4 Music: every public door is shut

This answers Round 25's open question ("audio later, after reading Apple's and Deezer's preview terms"). All read:
- **Spotify.** Section III item 2 of the Developer Policy (from 15 May 2025) bars making a game with the platform, trivia
  quizzes included. Previews may only promote the music, must link back, and can't be offered on their own (V.2.2–2.4).
  New apps lost 30-second preview links on 27 Nov 2024 ([policy](https://developer.spotify.com/policy),
  [change](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api)).
- **Apple.**
  - iTunes Search API previews may only promote store content. They must sit beside a store badge, be streamed, and add
    no entertainment value beyond promotion ([terms](https://performance-partners.apple.com/search-api)).
  - App Review guideline 5.2.5 names a game soundtrack as a barred use. Guideline 4.5.2(ii) says playing a particular
    song at a particular moment needs the rights holders' permission, even through MusicKit
    ([guidelines](https://developer.apple.com/app-store/review/guidelines/)).
- **Deezer** (terms of 27 Oct 2026), III.6: no games built from its recordings. Use must be private and non-commercial,
  through its widget only ([terms](https://developers.deezer.com/termsofuse)).
- **YouTube** Developer Policies III.I, items 7–9: no separating the audio from the video, no background player
  ([policies](https://developers.google.com/youtube/terms/developer-policies)).
- **SoundCloud** (30 Mar 2024), section 10 item 12: no games from its clips, and no cutting excerpts
  ([terms](https://developers.soundcloud.com/docs/api/terms-of-use)).
- **How others manage.**
  - Hitster plays through the host's own streaming account and has a previews mode; its licence is private
    ([FAQ](https://hitstergame.com/en-us/faq-v3/)) [company, read].
  - Heardle started on SoundCloud and closed under Spotify ([Wikipedia](https://en.wikipedia.org/wiki/Heardle)) [read].
  - Creative Commons music isn't recognisable, and recognition is the point of a song card
    ([FMA](https://freemusicarchive.org/faq)) [read].

**Interpretation.** Song cards with sound need a direct licence from labels and publishers (Tier 3). Hitster's lesson can
still be used without audio. The year-placing game already exists (Hit songs by year, Films by year), and a credited
artist portrait can carry a song card.

### 3.5 Interactive formats people already know

- **Closest guess.**
  - The Price Is Right: the closest bid without going over wins, and a Showcase bid within $250 wins both
    ([Wikipedia](https://en.wikipedia.org/wiki/The_Price_Is_Right_(American_game_show))) [read].
  - GeoGuessr: up to 5,000 points a round, by distance [read].
  - Chronophoto's published table: the exact year scores 1,000; 1 year off 963; 5 off 818; 10 off 640; 20 off 200; 30 or
    more off 0 ([Chronophoto](https://www.chronophoto.app/)) [read].
  - TimeGuessr: a year slider plus a map pin, up to 5,000 each
    ([Gigazine](https://gigazine.net/gsc_news/en/20230821-timeguessr)) [read].
  - Kahoot has slider questions ([help](https://support.kahoot.com/hc/articles/115002815387)) [snippet].
  - Wits & Wagers: everyone writes a number, then everyone bets on the closest
    ([Wikipedia](https://en.wikipedia.org/wiki/Wits_%26_Wagers)) [read].
- **Number lines.** Battleship Numberline (Lomas, above): bigger targets kept people longer.
- **Swiping.** Reigns is built on left and right swipes and sold 2M copies by 2019
  ([Wikipedia](https://en.wikipedia.org/wiki/Reigns_(video_game))) [read]. **Interpretation:** at Rush's pace a swipe is
  slower and easier to fumble than a tap.
- **Reveals.**
  - Kahoot's image reveal uncovers a picture tile by tile; no figures given
    ([blog](https://kahoot.com/blog/2020/07/02/features-increase-engagement-using-images-kahoot/)) [read].
  - Near-misses on scratch cards raised arousal as much as wins (35 students,
    [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4764632)) [study, read], and raised the urge to gamble in a follow-up
    ([Springer](https://link.springer.com/article/10.1007/s10899-016-9611-0)) [study, snippet]. That is a gambling
    mechanism: leave it out.

### 3.6 What to do with cards (recommendation)

1. **Free, small art first.**
   - Emoji or icons for animals, food and drinks, vehicles, sports, planets and everyday objects.
   - Flags for countries.
   - For people, films and clubs: a monogram tile (Round 21) now, and a credited portrait or a stadium photo later.
   - No generic art on cards whose subject has no picture: decoration adds nothing (Lindner).
2. **One size, one box.** Every picture sits in the same square and is never scaled to its value.
3. **A Rush tag.** A 2–4-word tag before the tap; the full detail after the reveal, in Review and in Rank.
4. **Credits as data.** One record per image (source, author, licence, changes), on Round 21's `callit-photos.json`
   pattern. A Credits screen is built from it, and a test fails on any image without a credit.
5. **Weight.**
   - SVG emoji are a few KB each (not measured this session).
   - Photos should be WebP of 30 KB or less at card size, loaded per category in the background, with the next pairs
     preloaded.
   - Nothing large goes into the Android bundle: each 6 MB costs about 1% of installs
     ([Android](https://developer.android.com/games/optimize/game-size)) [company, read].

---

## 4. Gameplay variety that stays familiar

His rule since 11 Nov is two modes, Rush first (Round 23). So most ideas below are twists inside Rush, Rank or today's
puzzle, or a weekly event, rather than new permanent modes.

Hard evidence on whether a mode keeps players is thin everywhere. The modes strand found **no causal number** for sudden
death, closeness scoring, timelines, rematch loops, team membership or percentile displays. Event figures are mostly
revenue estimates.

| Pattern | How a known game does it | Evidence | Risk | Fit with his rules | Verdict |
|---|---|---|---|---|---|
| **Endless streak with a carried card** | The Higher Lower Game: one term shows its number; you guess whether the next is higher or lower; one miss ends it; the judged card becomes the next reference ([review](https://roonby.com/2017/11/26/the-higher-lower-game-review/), copy above) [read] | 4.8M plays in 6 months (2016); #1 free on iOS for a week; 500M+ plays claimed ([Code](https://www.codecomputerlove.com/blog/the-higher-lower-game-goes-viral), [App Store](https://apps.apple.com/us/app/id1130297669)) [company, read] | Pure sudden death frustrates. Most hits soften it: 3 strikes (Puzzle Rush), 3 lives (Wikitrivia), one extra life (HQ) [read/snippet] | Familiar. A third mode would break "two modes" | **Tier 2**, as Rush's dealing on Easy (section 4.1) |
| **Survival, 3 strikes** | Chess.com Puzzle Rush: 3 and 5 minutes, plus Survival with no clock; all end at the third miss ([help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com)) [company, snippet] | No usage figures; the launch post called it addictive [company, read] | — | Rank already has 3 hearts | Nothing new needed |
| **Closest guess** | GeoGuessr, Chronophoto, TimeGuessr, The Price Is Right, Wits & Wagers (section 3.5) | GeoGuessr: 40M accounts by 2022; ~300K watched its 2024 final live ([Euronews](https://www.euronews.com/2025/08/30/everything-you-need-to-know-about-the-geoguessr-world-championships-2025)) [read]. Bigger targets: 34% more play (Lomas) | Scoring curves players can't read: NYT Flashback players say they don't understand its scoring ([forum](https://forum.slowtwitch.com/t/new-ny-times-history-game/825421)) [snippet]. Recalling a number can feel like a test | New interaction; fits only as a format of today's puzzle | **Tier 2**, one day a week (4.2) |
| **Timelines** | Hitster; Wikitrivia (3 lives); NYT Flashback (8 events, scored out of 28) [snippet] | Hitster: best-selling game in the Netherlands in 2023 and 2024, top in Germany in Sept 2024, 2.5M+ app downloads ([People of Play](https://www.peopleofplay.com/blog/jumbo-groups-hitster-a-fast-paced-music-driven-party-game)) [read]; ~1.6M cards scanned a day ([Hitster](https://hitstergame.com/en-us/)) [company, read] | Data errors cost trust (Wikitrivia gave Puma a founding year of 0) [snippet] | **This is Rank** | Keep; add pictures |
| **Async head-to-head** | Quizduell: 6 rounds of 3 questions, friends or random players, 48 h to move ([Gamepressure](https://gamepressure.com/games/quizclash/z34276)) [snippet] | In Germany, 1M → 4M users in two months (2013–14) ([de.wikipedia](https://de.wikipedia.org/wiki/Quizduell_%28App%29)) [read]; 10M+ monthly players at its 2017 sale [snippet] | Random opponents mean strangers' names | Challenge links already exist | **Tier 2**: a running record per friend |
| **Live head-to-head** | QuizUp, HQ Trivia | QuizUp: 1B matches by March 2014, closed 2021 ([Wikipedia](https://en.wikipedia.org/wiki/QuizUp)) [read]; HQ: 2.38M playing at once, closed 2020 [snippet] | Needs a crowd online at the same moment | Rooms exist for friends | Don't build public live play |
| **Team or co-op** | Duolingo Friends Quests (pairs, weekly) ([blog](https://blog.duolingo.com/friends-quests/)) [read]; Monopoly GO partner events, up to four partners ([PocketGamer.biz](https://www.pocketgamer.biz/partner-events-are-the-latest-trend-in-monopoly-go-royal-match-and-project-makeover/)) [read]; Trivia Crack 2 teams of 50 [snippet] | During a Monopoly GO partner event, estimated revenue rose 34% and daily time and session length over 60% ([PocketGamer.biz](https://www.pocketgamer.biz/decoding-the-live-ops-strategy-of-monopoly-go/), Sensor Tower estimates) [read]; Friend Streak learners +22% lesson completion [company] | Needs friends in the app: only 57% of Duolingo users have one [company] | Group boards are the light version | **Tier 2** (group boards); **Tier 3** (teams in rooms) |
| **Tournaments and weekly events** | Chess.com Arena (streak points 2, 3, 4); Royal Match's King's Cup, and a Royal League of 20 ([help](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/108-royal-league)) [company] | 45.8% of top-100 grossing US iOS games ran events, against 15.5% outside; Pokémon GO's Halloween revenue +133%; developers say sessions a day rise during events and retention sags when events thin or repeat ([PocketGamer.biz](https://www.pocketgamer.biz/mobile-developers-on-in-game-events/)) [read] | Copy-paste events tire players and are hard for small teams [read] | Call it already renews weekly | **Tier 2** (theme weeks); **Tier 3** (a live friends' tournament) |
| **Theme weeks** | NYT Connections: a Sports Edition with The Athletic (Feb 2025), and a football Connections for the 2026 World Cup kept as a daily ([Wikipedia](https://en.wikipedia.org/wiki/The_New_York_Times_Games)) [read]; NYT holiday badges ([help](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/games-badges)) [company] | Collaboration events multiplied Identity V's revenue, while Tennis Clash × Gucci did little ([GameRefinery](https://www.gamerefinery.com/take-your-games-retention-to-the-next-level-with-collaboration-events/)) [read] | Wordle's Thanksgiving answers were judged too cute by ~85% of an informal poll ([Axios](https://www.axios.com/2022/11/29/wordle-thanksgiving-feast-happy)) [snippet] | Content only | **Tier 2** |
| **A daily with a streak and freezes** | Duolingo: two freezes gave +0.38% daily learners [company] | — | — | Exists | Keep |
| **Collections and albums** | Monopoly GO sticker albums (sets of 9; gold stickers traded only in short windows) [snippet]; the Pokédex | **Endowed progress:** 19% vs 34% finished a car-wash card when two stamps were given (Nunes & Drèze 2006, via [Coglode](https://www.coglode.com/nuggets/endowed-progress-effect)) [study, secondary]. **Goal gradient:** purchases came 20% closer together towards the reward; a 12-stamp card with 2 free was finished in 12.7 days vs 15.6 ([Kivetz et al. 2006](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf)) [study, read] | The last items drag: a 682-sticker Panini album costs ~£774 to fill alone ([Irish News](https://www.irishnews.com/magazine/science/2018/03/28/news/maths-expert-filling-panini-world-cup-sticker-album-will-cost-774-on-average-1289930/)) [snippet]; Monopoly GO players stuck on one gold sticker quit for days [snippet] | Fits if there are no gates and no prizes | **Tier 2** (4.3) |
| **Achievements and badges** | NYT badges since Oct 2025: streak, milestone, holiday [company]; Duolingo personal-record awards since Dec 2023 ([blog](https://blog.duolingo.com/achievement-badges)) [company] | Hamari 2017: more activity in the year with badges (1,579 vs 1,410 users; the years didn't overlap) ([summary](https://webpages.tuni.fi/gamification/2018/09/20/badges-increase-user-activity-a-field-experiment-on-the-effects-of-gamification/)) [study, read]. His earlier randomised trial found badges alone did nothing [snippet]. Anderson 2013: activity rises before a badge and drops after ([PDF](https://archives.iw3c2.org/www2013/proceedings/p95.pdf)) [study, read]; a 2020 re-analysis says ~20% respond ([arXiv](https://arxiv.org/abs/2002.06160v2)) [study, read] | Clutter, and a dip after each badge | Rank's medals exist | **Tier 2**: medals for Rush. **Tier 3**: a small badge set |
| **Levels and XP** | Duolingo's XP feeds its leagues (+17% learning time; earlier notes) | — | Grind; Duolingo learners farmed easy lessons ([study](https://ar5iv.labs.arxiv.org/html/2203.16175)) [read]; a second number to explain | Adds a second score | Not now |
| **Rankings without strangers' names** | LinkedIn ranks you among your connections, plus the top 50 companies and schools by their members' average ([help](https://www.linkedin.com/help/linkedin/answer/a6863543)) [company]; Lichess profile pages show the % of active players your rating beats [snippet]; Spotify Wrapped's top 1% of an artist's listeners ([The National](https://thenationalnews.com/arts-culture/music-stage/2023/11/30/im-in-the-top-1-of-spotify-wrapped-heres-how-i-made-it)) [snippet]; ghosts of your own best run ([Wikipedia](https://en.wikipedia.org/wiki/Ghost_(video_games))) [read] | Students told their rank scored higher on the final (Tran & Zeckhauser 2012, [HKS](https://www.hks.harvard.edu/publications/rank-inherent-incentive-evidence-field-experiment)) [study, read]; salespeople told their rank did worse (Barankay, cited [there](https://scholar.harvard.edu/sites/scholar.harvard.edu/files/rzeckhauser/files/rank_as_inherent_incentive.pdf)) [snippet] | Rank news can discourage people near the bottom | Call it already shows "Number 14 of 312" | **Tier 2**: a friends' week plus place numbers |
| **Bonus mechanics** | QuizUp's double final round [read]; Kahoot's double points and its dropped streak points [snippet]; HQ's one extra life [snippet]; Trivia Crack 2's power-ups [snippet] | Optional rewards cut play (Andersen); Trivia Crack 2's power-ups were called pay-to-win ([Android Police](https://www.androidpolice.com/2018/10/16/trivia-crack-2-hands-prettier-package/)) [snippet] | Rules to explain; luck over skill | Stars and hints were removed in Round 2 | No lifelines; at most a **Tier 3** golden card, tested |

### 4.1 Chain dealing (The Higher Lower Game's carried card)

The card you just judged stays, with its number, while a new challenger arrives. Each decision then has one hidden number
instead of two, and the known one "seeds" the guess (Brown & Siegler).

Use it for Easy Rush and a new player's first run. Keep both numbers hidden on Medium and Hard: uncertainty is what kept
people playing in Kao 2024. Risk: the reference card moving is one more motion to follow, so test it on a 320 px phone.

### 4.2 The closest-guess day

One day a week, today's puzzle is eight cards where you set the number on a slider that runs on a log scale. Two
familiar things are marked on the scale (a bus, the Eiffel Tower), so the scale explains itself. Each card scores by
closeness, and the share shows squares: green within 10%, yellow within 25%, white further.

Generous bands follow Lomas (bigger targets, more play). Seven-in-eight Skala days stay the same, and the format, not a
third mode, carries the novelty. Risk: recalling a number can feel like a test; check run length and next-day return on
those days.

### 4.3 The album

Each category card shows "38 of 60" with the pictures you've collected. When the album first appears it already holds
every card you have met: that is endowed progress. Once you're past about 80%, the cards you haven't met come up more
often, so an album never stalls on its last few, the Panini problem. No gates, no prizes, and nothing to manage: it fills
as a side effect of play.

---

## 5. Difficulty and fairness

### 5.1 Evidence

- **Easier keeps people** (earlier report):
  - Papoušek 2016, 37,000 learners: 89.2% vs 81.2% still playing after 10 answers at a 95% vs 50% target, at a small
    cost in return visits.
  - A rule that served easier questions after bad answers raised the median from 21 to 28 answers.
  - Easing difficulty for players at risk of leaving raised next-day return by 2.7 points (Ascarza et al.).
  - Lomas et al. 2013 (above).
- **But uncertainty is the pull.** Curiosity at uncertain success predicted play time (Kao 2024). Curiosity peaks near
  50% confidence (Kang 2009, earlier report).
- **The distance effect.** Comparing two things from memory is faster and surer the further apart they are; for animal
  sizes, time fell in line with the log of the size difference (Moyer 1973, as cited in
  [Holyoak 1977](https://reasoninglab.psych.ucla.edu/wp-content/uploads/sites/273/2021/04/Holyoak.1977.pdf)) [study,
  snippet]. Rush's "start far apart, close in" follows this. Measuring distance in places suits years. For sizes, the
  ratio between the two numbers describes difficulty better.
- **The recognition heuristic** ([summary](https://en.wikipedia.org/wiki/Recognition_heuristic)) [read; studies
  peer-reviewed]:
  - When one of two items is recognised and the other isn't, people pick the recognised one as bigger in about 80–90% of
    choices.
  - It works when fame tracks the number: validity was 0.86 for Swiss city sizes against 0.51 for distance from the
    centre.
  - Knowing less can beat knowing more (students did better on the other country's cities).
- **Seeding.** Learning 24 countries' populations improved estimates for 75 others, still true four months later (above).
- **Pictures** speed size comparisons (Paivio, above).
- **Wardle's rule:** answers you've likely heard of, so the game never feels like cheating (earlier report).
- **Region.**
  - One global skill number worked for a mostly Czech audience, but other backgrounds need a model per group (Pelánek
    2016, earlier report).
  - Trivia Crack had to fix lengths in the wrong units and sport that was mostly soccer (earlier report).

**Interpretation.** Fame tracks the number for followers, box office, population, views, sales and prize money, so a pair
with one famous item feels knowable. For weights, temperatures, caffeine or melting points it doesn't, so the picture
and the detail tag must give the foothold.

### 5.2 Recommendations

1. **One known card per pair** on Easy and Medium, from Round 25's region ratings. Hard is unchanged.
2. **Ratio checks for size categories.** For magnitude categories, check that early pairs differ by roughly 3× (Easy) or
   1.5× (Medium) in value, not only in places. Years and temperatures keep places. These thresholds are mine, to tune;
   no source gives them.
3. **Keep the last numbers in view** (section 2.9), for seeding.
4. **Quiet easing, in games nobody else sees.** If a player's last two Rush runs at a level were well below their best,
   the next one starts a step further apart.
   - Never in today's puzzle, challenges or rooms.
   - Bests stay per level.
   - Chess.com's lesson: keep the kind score and the honest skill number separate (earlier report).
5. **Units by region:** feet, miles, pounds, mph and °F for the US and Canada; metric elsewhere.
6. **Later:** rate each card per region from real play (Elo, about 100 players a card) instead of judgement.

---

## 6. Structure and UI

### 6.1 How the daily-game apps lead

- **NYT Games, March 2024:** one feed of colourful game cards replaced a crossword-first home, tabs went from five to
  three, and the Friends and Me tabs were rebuilt in 2025. It won a 2024 Apple Design Award. No figures were published
  ([TechCrunch](https://techcrunch.com/?p=2675705),
  [GamesBeat](https://gamesbeat.com/from-crossword-to-community-inside-nyt-games-two-year-transformation/)) [read].
- **Puzzmo, Feb 2025:** the calendar and progress moved into the header and game thumbnails lead. The phone's social tab
  went, because players valued boards, news and stats over playing together live
  ([blog, staging copy](https://blog-puzzmo-com-staging.vercel.app/posts/2025/02/06/redesign)) [read].
- **LinkedIn:** many ways into the games, and a "next game" after each one. 84% of players return the next day and 80% a
  week later
  ([Net Influencer](https://www.netinfluencer.com/linkedin-bets-on-games-to-build-professional-connections-daily-habits/))
  [company].
- **Duolingo:** one path; tap a circle and start
  ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design)) [company, read].
- **Netflix** (Gomez-Uribe & Hunt 2015, [paper](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf))
  [study, read]:
  - Members lose interest after 60–90 seconds and 10–20 titles.
  - The home page has about 40 themed rows, and two of every three hours streamed are found on it.
  - Continue Watching is ranked on its own, by how likely you are to resume.
- **Spotify's home:** square cards on shelves, topped by a block of each person's most-played
  ([Spotify Engineering](https://engineering.atspotify.com/2020/1/for-your-ears-only-personalizing-spotify-home-with-machine-learning))
  [company, read].

**Interpretation.** Skala's home already has today's card, the region's posters and topic cards. The evidence adds four
things:
- Pictures should lead the category cards.
- Add a "Keep going" row, ordered by what you're likely to come back to.
- Keep everything within one or two screens.
- Add one more row only when there is a live reason for it (this week's theme).

### 6.2 Choosing topics

- No clean test shows that asking about interests up front helps.
- Pinterest kept onboarding to two steps because longer flows lost people
  ([Pinterest](https://medium.com/@Pinterest_Engineering/exploring-effective-user-signals-585507d8e926)) [snippet].
- Tailoring topics by country raised activation abroad 5–10% (second-hand)
  ([Pinterest](https://medium.com/pinterest-engineering/personalizing-pinterests-new-user-experience-abroad-60f8f55177ac))
  [snippet].

Skala already infers topics from play (your most-played topics after three games) and from region (Round 25). Keep that;
don't add a picker.

### 6.3 The first 30 seconds

- **Duolingo:** moving sign-up later raised daily users 20%, and tuning the prompts added 8.2% more
  ([First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker/))
  [company, read].
- **Show the value within the first seconds** (Lenny's Newsletter's summary of Nikita Bier,
  [Lenny's](https://www.lennysnewsletter.com/p/how-to-consistently-go-viral-nikita-bier)) [read].
- **Benchmarks.**
  - GameAnalytics 2026 (16,262 games): the top quarter keeps just over 30% of players to day 1 and the top tenth 40%.
    The median at day 7 is under 4% ([summary](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game))
    [read].
  - AppsFlyer, Q3 2026, US puzzle games from paid installs: day 1 at 29.2% on Android and 34.1% on iOS
    ([AppsFlyer](https://www.appsflyer.com/?p=549948)) [snippet].
- **Install size.** In emerging markets, 10 MB less gave ~2.5% more installs. Over half of Indian Android users had no
  Wi-Fi, and ~70% checked an app's size (2017)
  ([Google Play](https://medium.com/googleplaydev/shrinking-apks-growing-installs-5d3fcba23ce2)) [company, snippet].
- **The first card is where people leave:** 63.6% of the drop-offs in Wikimedia's game (section 3.1).

**Interpretation.** A brand-new player's first Play should go straight into an Easy Rush on a category their region
knows, with no sheet in between. The once-only rules line already exists. The first pairs should be near-certain wins.

### 6.4 Progress and empty screens

- **Duolingo** ([blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)) [company, read]:
  - 6M+ people on streaks of 7 days or more.
  - The streak animation added 1.7% to day-7 return; two freezes added 0.38% to daily learners.
  - A 7-day streak goes with 3.6× course completion.
- **NYT** made Stats a main tab in 2024 and Me (stats, badges) in 2025 [read].
- **Empty states** ([NN/g](https://www.nngroup.com/articles/empty-state-interface-design/),
  [Material](https://m1.material.io/patterns/empty-states.html)) [read]:
  - Say whether the space is loading, failed or simply empty, and what goes there.
  - Link the action that fills it.
  - Show sample content where possible.

**Interpretation.** The gap is Rush: no medals and no goal per category. Medals for Rush and the album give the main
mode a "next thing" (section 8).

### 6.5 Accessibility

- **Targets and contrast.** At least 24×24 px (WCAG 2.5.8), with 44 recommended; Apple asks for 44 pt and Android 48 dp.
  Text needs 4.5:1 contrast, and controls and key graphics 3:1
  ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
  [Android](https://developer.android.com/guide/topics/ui/accessibility/apps)) [read]. Rush's cards are far above the
  size floor.
- **Time limits.**
  - WCAG 2.2.1 exempts real-time events and limits that are essential. Games aren't named, so applying it here is my
    reading ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)) [read].
  - Xbox guideline 116 exempts gameplay countdowns and sends them to difficulty
    ([Microsoft](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/116)) [read].
- **The Game Accessibility Guidelines' basic list:** adjustable speed, colour not the only cue, readable text, no
  flicker, a vibration toggle, separate volumes, nothing told by sound alone
  ([GAG](https://gameaccessibilityguidelines.com/basic/)) [read].

**Interpretation.** Rush's clock is fine, and Rank is the untimed way to play. The tick and cross (2.9) and an optional
high-contrast palette close the colour gap.

### 6.6 Speed on cheap Android phones in India

- **The Performance Inequality Gap 2026** (Alex Russell,
  [post](https://infrequently.org/2025/11/performance-inequality-gap-2026/)) [read]:
  - The budget for a 5 s load on a Galaxy A24-class phone at 9 Mbps and 100 ms: 3.7 MiB in all with 0.57 MiB of
    JavaScript for a light site, or 2.3 MiB with 1.15 MiB for a heavy one.
  - India's slowest quarter of connections runs at 6.2 Mbps down and 85 ms.
  - Budget phones are about 9× slower per core than a current iPhone.
  - Design for the slowest 5–10% of users.
- **India's phones.**
  - 2025: 152M sold, average $282; 57% cost under $200; MediaTek chips in 46%
    ([IDC](https://www.idc.com/resource-center/press-releases/india-smartphone-market-2025-2026/)) [read].
  - Q2 2026: a memory-chip shortage cut sub-$100 phones by 74% and pushed the average price to a record $315
    ([IDC](https://www.idc.com/resource-center/press-releases/india-smartphone-shipments-decline-q2-2026/)) [read].
  - **Interpretation:** people will keep older phones for longer.
- **Core Web Vitals.** A tap should get a response within 200 ms (INP; poor is over 500), and the main content should
  appear within 2.5 s (LCP), both at the 75th percentile ([web.dev](https://web.dev/articles/vitals)) [read].
- **Android vitals.** Crashes above 1.09% of daily users, or freezes (ANR) above 0.47%, can cut Play Store visibility and
  add a warning to the store page. Memory limits for games come in February 2027
  ([Android](https://developer.android.com/topic/performance/vitals)) [company, read].
- **Animation.** Only `transform` and `opacity` animate without new layout or paint. Don't interleave reading and writing
  layout; a frame has about 16 ms
  ([web.dev](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count),
  [web.dev](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing)) [read].
- **Networks and data.** India's median mobile download was 131.77 Mbps (Aug 2025), which hides the slow tail
  ([TelecomTalk](https://telecomtalk.info/india-sees-median-mobile-download-speed-jump/1000114/)) [read]. 1 GB costs
  $0.16 in India and $2.14 in Germany (2023)
  ([data](https://bestbroadbanddeals.co.uk/mobiles/worldwide-data-pricing/)) [read].

**Interpretation.** Skala's first screen (about 202 KB, 1.8 s on a slow profile, Round 20) is well inside the budget. The
risks are two:
- Rush rebuilds its whole screen for every pair.
- Pictures will add weight.

So build the next pair during the hold and swap it with a class change, and animate only `transform` and `opacity`.
Measure tap-to-colour time on a Galaxy A-class phone, or in Chrome with 4–6× CPU slowdown.

---

## 7. Social and growth

### 7.1 WhatsApp where Skala's players are

- **India.** The only user count is still "more than 500 million", a 2021 government figure. In Nov 2025, 94% of Indian
  monthly users opened WhatsApp every day (59% in the US), for 38 minutes a day (Sensor Tower, via
  [TechCrunch](https://techcrunch.com/2025/12/14/whatsapps-biggest-market-is-becoming-its-toughest-test/)) [read].
- **Europe, messaging apps of any kind, 2025**
  ([Eurostat](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_ci_ac_i?unit=PC_IND&ind_type=IND_TOTAL&time=2025&geo=IT&geo=FR&geo=DE&geo=ES&geo=NL&geo=EU27_2020))
  [read]:

  | Country | People aged 16–74 using messaging apps |
  |---|---|
  | Netherlands | 97.7% |
  | Spain | 94.8% |
  | Italy | 84.3% |
  | Germany | 82.8% |
  | France | 75.4% |
  | EU average | 82.3% |

- **France is the odd one out:** WhatsApp reaches 66.6% of internet users, below Facebook at 70.4%
  ([BDM](https://www.blogdumoderateur.com/internet-reseaux-sociaux-france-chiffres-2025/)) [read].
- **Italy:** 89.8% of internet users use WhatsApp
  ([Statista](https://statista.com/statistics/1005178/share-population-using-whatsapp-europe)) [snippet; year unclear].
- **UK groups** (OnePoll for Vodafone, 2024, [Vodafone](https://vodafone.co.uk/newscentre/?p=46214)) [company, read]:
  - 86% of people who use online groups name WhatsApp as a key platform.
  - A typical user is in about 10 groups of about 12 people.
  - Family groups are the most common (66%), then friends (55%).

### 7.2 Link previews and Status

- **Link previews** ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/))
  [company, read]:
  - The page needs title, description and URL tags, none empty, within its first 300 KB.
  - The image must be under 600 KB, at least 300 px wide, and no wider than 4:1.
  - The preview is fetched from the sender's phone while they type.
  - The title gets up to two bold lines; about 80 characters of description is enough.
- **Status.** A vertical 9:16 photo or video that disappears after 24 hours
  ([Meta](https://developers.facebook.com/documentation/ads-commerce/marketing-api/ads-in-whatsapp-status)) [read]. 1.5
  billion people a day use the Updates tab, which holds Status and Channels together
  ([WhatsApp](https://blog.whatsapp.com/helping-you-find-more-channels-and-businesses-on-whatsapp)) [company, read].
- **Interpretation:** one picture can't serve both shapes. Skala's per-link preview pictures (Round 21) and its tall
  share picture already cover both.

### 7.3 How Indian apps spread through sharing

| Product | What made people share | Numbers |
|---|---|---|
| Ludo King | Up to 6 players on one phone; private rooms for friends; voice chat from Aug 2020 ([Wikipedia](https://en.wikipedia.org/wiki/Ludo_King)) [read] | 13–15M daily users before Covid, about 51M in lockdown ([afaqs](https://www.afaqs.com/news/mktg/ludo-king-vikash-jaiswal-on-how-ludo-became-indias-no-1-lockdown-game)) [company, read] |
| Dream11 | Make a private contest, copy its code, and friends join with it ([ICC](https://www.icc-cricket.com/news/challenge-your-friends-in-private-contests-created-on-icc-dream11-world-cup-fantasy)) [snippet] | Paid contests ended under India's 2025 gaming law; free ones remain ([Outlook](https://respawn.outlookindia.com/gaming/gaming-news/dream11-reportedly-shifts-away-from-paid-contests)) [read] |
| Meesho | Resellers forward catalogues into chats ([help](https://meeshodesk.freshdesk.com/support/solutions/articles/81000388139-how-do-i-share-products-on-whatsapp-)) [snippet] | ~120M monthly users in 2022 ([Wikipedia](https://en.wikipedia.org/wiki/Meesho)) [read] |
| ShareChat | Posts forwarded to WhatsApp carried a watermark that brought installs ([YourStory](https://yourstory.com/2021/04/product-roadmap-social-media-startup-sharechat-unicorn)) [snippet] | 350M+ monthly users ([Wikipedia](https://en.wikipedia.org/wiki/ShareChat)) [read] |
| KBC Play Along | Answer live, alongside the TV contestant | 596M answers in one season ([indiantelevision](https://indiantelevision.com/iworld/sonyliv-records-596-million-interactions-for-kbc-play-along/)) [company, snippet] |

**Interpretation.** In every case the share did a job for the sender: earning money, playing with family, running a
contest. It was never only showing off. Skala's address on its share picture is ShareChat's watermark, already in place.

### 7.4 What makes people share again and again

- **Huber et al. 2017:** higher scorers share more, and "equal or better than X%" framing roughly tripled sharing
  compared with "lower than X%" (2.9).
- **Spotify Wrapped 2025:** 500M+ shares on day one (+41%) in the year it added identity features such as a listening
  age, a listener type and a group party
  ([TechCrunch](https://techcrunch.com/2025/12/04/spotify-says-wrapped-2025-is-its-biggest-yet-with-200m-users-in-its-first-day))
  [company, read].
- **NYT Connections:** the shared grid shows the order you solved in, so a solving style can be bragged about. Nearly 30
  badges followed, including Purple First and Reverse Rainbow
  ([Beebom](https://beebom.com/puzzle/connections-badges-list/)) [read].
- **BeReal's** daily lock went from over 10M daily users (Aug 2022) to about 6M (spring 2023)
  ([Wikipedia](https://en.wikipedia.org/wiki/BeReal)) [read]. A forced daily ritual alone does not hold.
- **Berger's STEPPS:** people share what makes them look good (social currency) and what something keeps bringing to
  mind (triggers) ([Wharton](https://knowledge.wharton.upenn.edu/article/contagious-jonah-berger-on-why-things-catch-on/))
  [read].
- **90-9-1:** 90% of users only watch and 1% make most of the contributions. Make sharing a side effect of using the
  product, and let people fill a template ([NN/g](https://www.nngroup.com/articles/participation-inequality/)) [read].
- **Wordle groups build their own tools:** Trackdle, a bot that keeps a group's scores
  ([Product Hunt](https://www.producthunt.com/products/trackdle)), and wordleparse, which averages an exported chat
  ([PyPI](https://pypi.org/project/wordleparse/1.1.6/)) [snippet]. Discord's Wordle posts a daily summary of the server's
  scores ([Discord](https://support-apps.discord.com/hc/en-us/articles/31598005086359-Wordle-FAQ)) [snippet].
  **Interpretation:** groups want a board, and they will build one if the game doesn't.

### 7.5 Invites that convert

- **Unity:** a typical game sends 6 invites per 1,000 daily users, and 1.3% of invites become installs. One game reached
  19% after rewriting its invite
  ([Unity](https://blog.unity.com/ja/games/how-to-get-the-most-out-of-friend-invites-in-your-app)) [snippet].
- **GetSocial:** 18% of people who click its invites install, against a 7% norm
  ([PocketGamer.biz](https://www.pocketgamer.biz/getsocials-high-converting-smart-invites)) [company, snippet].
- **Meta's guide:** dare, the score on the picture, one sentence, after a win, no more than once a day (2.7).

### 7.6 Europe

- **Quizduell, Germany:** launched 19 June 2013. It grew from about 1M users (Nov 2013) to about 4M (Jan 2014), with 18M
  downloads by Feb 2014, and became a TV play-along show in 2014. It is a duel with friends, played in turns
  ([de.wikipedia](https://de.wikipedia.org/wiki/Quizduell_%28App%29)) [read].
- **Local Wordles.** Termo (Brazil) reached 100,000 daily players in 10 days
  ([Wikipedia](https://en.wikipedia.org/wiki/Termo_%28video_game%29)) [read]. The Spanish Wordle went from 1k to 52k in
  its first days ([Xataka](https://www.xataka.com/videojuegos/habla-daniel-rodriguez-creador-wordle-espanol-asi-adapto-dos-tardes-juego-online-moda))
  [snippet].
- **France:** 84% of online gamers play with people from their daily lives, and the average gamer is 40
  ([Médiamétrie](https://www.mediametrie.fr/en/m-insights/french-gamers-hyper-connected-adults-heart-social-networks))
  [read].

### 7.7 Recommendations for sharing

1. **The kind comparison line** on end screens and shares, only when it flatters (Huber).
2. **Challenge after good games only,** with the score drawn as a dare (Meta).
3. **Group boards for WhatsApp groups.** "Start a board for your group" makes one link. Anyone who opens it and plays
   today's puzzle appears on that board under a name they type. It shows the day's order and a weekly winner. No
   strangers ever appear: only the group that opened the link.
   - Precedents: Puzzmo clubs, Discord's Wordle summary, Trackdle, LinkedIn's company and school averages.
4. **A Sunday recap card for Status:** your week, best Rush, favourite topic, and the kind comparison (Wrapped-lite).
5. **A running record against each friend** ("You 4 · Riya 3"), worded kindly when you're behind.
6. **Keep the share sheet open to every app.** France leans on Facebook, Messenger and Snapchat more than on WhatsApp.

---

## 8. Every idea, ranked

Effort: **S** = hours to a day; **M** = a few days; **L** = a week or more, server work, or content at scale.

### Tier 1: high impact, low risk, familiar

| # | Idea | Evidence | Effort | Keeping friction out |
|---|---|---|---|---|
| 1.1 | **Instant verdict in Rush**: full colour on the first frame, a tick or cross on the picked card, the right card mint, sound and vibration in the same frame, numbers settled by 150 ms; his 250 and 700 ms kept | Today ~50 ms of full green (`src/more.css` 170, `src/more.js` 321); instant means under 0.1 s; perception ~100 ms; Kao 2024; WCAG 1.4.1 | S | Adds no time and no words. With less motion: colour and glyph only |
| 1.2 | **A verdict that outlasts the swap**: a row of ticks and crosses under the clock (the share's squares); the pair slides out as the next slides in; only the cards redraw | Attentional blink 180–450 ms; Puzzle Rush's column (my knowledge); Connections' mistake dots (my knowledge) | S–M | The last ~10 results only; no words; the same squares players already know from the share |
| 1.3 | **Feedback that grows with success**: a semitone up per right in a row (an octave cap, reset after a miss), pips and rims warming from 5, a burst at 5, 10 and 15 showing only the number | Kao 2024 (success-tied up, louder down); Kao 2020's inverted U; Candy Crush; Peggle; Duolingo's run screens | S | Never on a miss; nothing to read; follows the volume setting |
| 1.4 | **The right vibration for each moment**: the +3 s bonus stops playing the error pattern in the app; right is success, wrong is error; 10–20 ms clicks on the web; nothing where only a buzz is possible | `src/more.js` 307 with `src/native.js` 50; Android and Apple guidance; Singhal & Schneider 2021 | S | Same vibration switch as now |
| 1.5 | **Verdicts that don't need colour**: tick and cross always; an optional orange and blue palette in Settings | WCAG 1.4.1; 8% of men; Indian studies 5–11% of boys; Wordle's high-contrast mode | S | Off by default (light-by-default rule); the glyphs are always there |
| 1.6 | **Cards that read at a glance in Rush**: names of 20 characters or fewer, a 2–4-word tag before the tap, the full detail after the reveal | 16 words a pair ≈ 4 s at 238 words a minute; Netflix's 20 characters a second; 14% of adults read below age 11 | M (3,738 tags to write and check) | Less reading. The tag keeps the foothold the detail gave |
| 1.7 | **A picture on every card that has an obvious one** (emoji, flags, icons), all the same size | Paivio (~187 ms faster size comparisons); Lindner (things, not decoration); Infinite Craft; Netflix artwork; picture-led ordering games (Round 21) | M | One size, so it never hints; a few KB each; a credits file and test; no decorative art |
| 1.8 | **One well-known card per pair** on Easy and Medium (Round 25's region ratings) | Recognition guides 80–90% of such choices; Wardle; Papoušek's easing rule | S | Invisible |
| 1.9 | **The last pair's numbers stay in view** as one slim line until the next tap | Seeding: 24 countries learned → better estimates for 75 others, held 4 months; The Higher Lower Game's shown number | S | Small type; nothing to read; test at 320 px and drop it if it pulls the eye |
| 1.10 | **End screen ordered by the peak-end rule**: the best moment first ("New best", "Best run 9", "2 from your best"), Play again first, the miss's fact below | Kahneman 1993; Fredrickson & Kahneman; Duolingo streak animation +1.7% day 7; Andersen (animations add play) | S | Fewer words, not more |
| 1.11 | **The kind comparison line**: "Equal or better than 72% of today's players", only when it's at least 50%; otherwise a personal line ("3 more than last time") or nothing | Huber 2017: 2.0% vs 0.7% shares; people who expected to do badly 0.3% → 2.9%; Barankay's caution | S | One line, never a ranking of friends; standard words |
| 1.12 | **Challenge after good games only**: Challenge leads after a new best or a top result, Play again leads otherwise; the invite picture draws the score as a dare | Meta's invite guide; Huber (high scorers share more) | S | Fewer prompts, not more |
| 1.13 | **Rank's reveal**: the number counts up as the tile lands (400 ms or less) and stops with a click; a shake before a wrong tile hops | The Higher Lower Game's count-up; Kao 2024 (curiosity); a shake is the known "wrong" signal (Wordle, Connections: my knowledge) | S | Self-paced: the next tile can be picked up during the count |
| 1.14 | **A first game in one tap**: a new player's first Play goes straight into an Easy Rush on a category the region knows, with the rules line that exists | Duolingo +20% daily users from delayed sign-up; value within seconds; 63.6% of drop-offs on the first card (Wikimedia) | S | Removes a step; Rush first, as he ruled |
| 1.15 | **A speed budget for the tap**: the handler only switches classes; the next pair is built during the hold; only transform and opacity animate; tap-to-colour under 100 ms and INP under 200 ms on a Galaxy A-class phone | Russell 2026; India's slow quarter at 6.2 Mbps; 57% of phones under $200; web.dev; Android vitals | S–M | Players never see it; it removes lag |

### Tier 2: high impact, more work

| # | Idea | Evidence | Effort | Keeping friction out |
|---|---|---|---|---|
| 2.1 | **Photos for things**: landmarks, buildings, animals, space and food, from Commons, Unsplash or Pexels, credited | Lindner; Netflix; picture-led ordering games; freedom of panorama (section 3.3) | L | Lazy-loaded per category; a text fallback; daytime Eiffel only; no Louvre pyramid, Atomium or post-1993 UAE buildings |
| 2.2 | **Theme weeks** tied to real events: today's puzzles, a "This week" row and Call it on one theme (IPL auction, Champions League final, Oscars, Diwali sweets) | NYT's Sports Edition and World Cup Connections; GameRefinery collaborations; Wordle's Thanksgiving backlash | M | Theme the category, never the answer; no new rules |
| 2.3 | **A card album per category**: each card you've got right is kept with its picture; "38 of 60" on category cards; unmet cards come up more often past 80% | Endowed progress 19% → 34%; goal gradient (20% faster near the end; 12.7 vs 15.6 days); Monopoly GO albums | M | Fills by itself; no gates, no prizes; the pity rule stops last-card stalls (Panini, Monopoly GO) |
| 2.4 | **Medals for Rush** per category (for example, at Medium: bronze 10, silver 15, gold 20 right) | Goal gradient; Anderson (activity rises near a threshold); Puzzle Rush personal bests | S–M | The same look as Rank's medals. **Touches his "Only classic games give medals" rule** |
| 2.5 | **A closest-guess day**: once a week today's puzzle is eight slider cards on a log scale with two familiar marks, scored by closeness, shared as squares | GeoGuessr, Chronophoto, The Price Is Right, Wits & Wagers; Lomas (bigger targets, +34%); the Hitster tester's ask | M–L | Generous bands; the marks explain the scale; one day a week. **Touches "two modes"** |
| 2.6 | **Chain dealing on Easy Rush** (The Higher Lower Game's carried card) | 500M+ plays claimed; seeding; one unknown per decision | M | Easy only, tested first. **Changes Rush's feel** |
| 2.7 | **Group boards for WhatsApp groups**: one link per group; members' daily results under the names they type; a weekly winner | 94% of Indian users open WhatsApp daily; ~10 groups each (UK); Trackdle and Discord's Wordle; LinkedIn's averages; Puzzmo clubs | L (server) | One name to type, no account; only that group; never a stranger |
| 2.8 | **A friends' week in Rush**: a Sunday-reset board of friends' best Rush runs; everyone else as a place number, as in Call it | Duolingo leagues +17% time; Tran & Zeckhauser; Barankay's caution | M | Friends by name only; show your own gain when you're in the bottom half |
| 2.9 | **A running record per friend** ("You 4 · Riya 3") on challenges and in Friends | Quizduell's duels (1M → 4M users in two months); earlier report on rivalry | M | Shown where it's already relevant; worded kindly |
| 2.10 | **A Sunday recap card for Status** (your week, best Rush, favourite topic, the kind comparison) | Wrapped: 500M+ shares (+41%) with identity features; 9:16 Status | M | Once a week, gone with one tap |
| 2.11 | **Quiet easing for a struggling player**: after two runs well below their best, the next run starts a step further apart; never in shared games | Ascarza (+2.7 points next-day return); Papoušek; Lomas; Chess.com's honest-rating lesson | S–M | Invisible; bests stay per level |
| 2.12 | **Units by region**: ft, mi, lb, mph and °F for the US and Canada | Trivia Crack's unit fixes | S–M | Changes nothing for metric regions |
| 2.13 | **Home refinements**: pictures lead category cards; "Keep going" ordered by what you'll likely resume; a row for this week's theme | NYT 2024 card feed; Netflix (60–90 s, Continue Watching, artwork); Puzzmo's thumbnails | M | Within one or two screens; mockup first (his home rulings) |
| 2.14 | **Card difficulty per region from real play** (Elo, ~100 players a card) | Pelánek 2016; Kulatay 2026 (earlier report) | M–L | Invisible |

### Tier 3: bold bets

| # | Idea | Evidence | Effort | Keeping friction out |
|---|---|---|---|---|
| 3.1 | **Music cards with sound** (Hitster-style), through a direct licence from labels and publishers | Hitster's ~1.6M cards scanned a day; Heardle's 69M visits a month at its peak; every public API bars games | L, plus legal and cost | Only with a written licence |
| 3.2 | **Teams in rooms** (two teams, Kahoot-style) | Trivia Crack 2 teams; Kahoot team mode | L | Only inside rooms; needs people present at once (QuizUp, HQ) |
| 3.3 | **A live friends' tournament** (10 minutes, Arena-style streak points) | Chess.com Arena, Lichess | L | Friends only; needs people online together |
| 3.4 | **A small set of badges** (streak milestones, a perfect today's puzzle, a full album) | NYT badges; Hamari; Anderson (a dip after each); ~20% respond | M | A few only, on You; never a pop-up mid-game |
| 3.5 | **A ghost of your best run**: a faint mark on Rush's clock bar showing your best run's pace | Racing ghosts (Mario Kart, Gran Turismo) | S–M | A single tick on the bar; off under less motion |
| 3.6 | **A golden card** (+5 s, rare) in Rush | Familiar bonus items; but optional rewards cut play (Andersen) | S | Test only; no rules line |
| 3.7 | **To-scale in Review**: for size categories, the two pictures shown at their true relative size | Paivio (picture size and real size interact); the surprise of the true number | S–M | Review only, never during play |
| 3.8 | **Map rounds** ("where is it?") | GeoGuessr; TimeGuessr | L | Off the core idea of numbers; only as a theme-week twist |

### Not recommended

- **Lifelines, hints or power-ups.** He removed stars and hints in Round 2, Trivia Crack 2's power-ups were called
  pay-to-win, and Kahoot dropped its streak points after teachers objected.
- **Scratch-off or slow-zoom reveals.** Near-misses work like gambling (the scratch-card studies).
- **Optional side goals inside a run.** Andersen 2011: optional rewards cut play in both games tested; in one, by three
  times the largest aesthetic effect.
- **Screen shake, full-screen flashes, ever-louder juice.** Kao 2020's inverted U; Kao 2024's amplification result;
  WCAG 2.3.1.
- **Count-ups in Rush.** His pace pick: the clock pauses, but the rhythm shouldn't.
- **Public leagues that show strangers' names.** His rule since Round 19.
- **Swipe to answer.** Slower and easier to fumble than a tap at Rush's pace (my reasoning; no test found).
- **Music through preview APIs.** Barred by Spotify, Apple, Deezer, YouTube and SoundCloud (section 3.4).
- **An interests quiz at first launch.** No evidence that it helps; Skala already learns topics from play and region.
- **XP and levels for now.** A second number to explain, and grind.
- **Sudden death as the default for new players.** Most hits soften it, and the first card is where people leave.

---

## 9. His rulings these touch (decide knowingly)

- **"Only two modes"** (11 Nov): the closest-guess day (2.5) is framed as a format of today's puzzle; chain dealing (2.6)
  changes Rush's Easy deal. Neither adds a mode, but both change what a mode feels like.
- **Rush's pause, 250 ms and 700 ms** (his pick A, 13 Nov): kept. The spec in 2.9 is built to fit inside it.
- **"Only classic games give medals"** (`src/ui.js` 1561): Rush medals (2.4) reverse it, now that Rush is the main mode.
- **Stars and hints removed** (Round 2): no lifelines anywhere here.
- **Never a stranger's name** (Rounds 19 and 24): every board here is friends or a group's own members; everyone else is a
  place number.
- **Pictures after launch, audio later** (Round 25): the audio terms are now read, and that door is shut without a
  licence (3.4). Pictures start with emoji (1.7).
- **Rush first everywhere** (Round 23): the one-tap first game (1.14) keeps it.
- **Today's puzzle is Medium and the same for everyone, with cards known everywhere** (Round 25): the closest-guess day
  and theme weeks must keep both.
- **No tutorial; never explain the workings; standard words:** every idea here adds no explaining line. The slider's two
  marks must make it self-explanatory, or the idea fails.
- **Light by default:** the high-contrast palette (1.5) is off until chosen.

---

## 10. Gaps and what was not checked

- **Pictures:** no A/B test of pictures against text in a comparison game was found; vendors' claims only. Emoji file
  sizes were not measured.
- **First 200 ms:** several descriptions in 2.3 are (my knowledge): Duolingo's timings, Kahoot's phone screen,
  Puzzle Rush's column, Wordle's and Connections' motion. Primary pages were blocked or don't exist.
- **Haptics:** how Capacitor's Haptics plays success and error on Android was not checked (the search budget ran out).
  If it plays its own waveforms, a few lines of native code can call the platform's `CONFIRM` and `REJECT` instead.
- **Modes and retention:** no causal numbers for sudden death, closeness scoring, timelines, rematch loops, teams,
  percentile displays or badges in games. Event figures are mostly revenue estimates.
- **Unobtained figures:**
  - effect sizes for Hicks 2019 and Kao 2020
  - the TapResearch sound-on figure (its page is gone)
  - Nunes & Drèze's numbers (from a secondary page)
  - Brown & Siegler 1996 (from an abstract in a search summary)
- **WhatsApp:**
  - India's user count dates from 2021.
  - No figure for Status alone.
  - WhatsApp's own share in Germany, Spain, the Netherlands and the UK wasn't retrieved; Eurostat's all-messaging
    figures stand in.
- **Legal:** whether a free, ad-free app counts as "commercial" under French panorama law or Indian personality rights,
  and India's rules on how maps show its borders, are questions for a lawyer.
- **My own thresholds:** the ratio thresholds (5.2), the 80% album rule (4.3) and the medal levels (2.4) are mine to
  tune. No source gives them.
- **Nothing here has been tried on Skala's players.** The first things to measure:
  - tap-to-colour time on a cheap phone
  - right answers per Rush game and games per session
  - share rate under each end-screen wording
  - next-day return, before and after
