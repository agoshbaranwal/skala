# Round 28: Groups, redone as a select-all game and renamed

Researched 26 Nov 2026, building on modes_research §3 and design_review_games §B3/§C. It respects his rulings: no
hints, lifelines or screen shake, purple for selected, a photo on everything, and a demo instead of rule lines.

## The short version

**Spot**: nine photos and one line ("Which are taller than **200 m**?"). Tap every tile that fits, then Check; the count
stays hidden. Five rounds, no timer, lives, hints or shuffle; +1 for a right pick, −1 for a wrong one, out of 20. It
launches with number lines only (68 categories can run it today).

## 1. Similar games

| Game | Submit | Partial credit, wrong picks | Timer · lives · hints |
|---|---|---|---|
| CAPTCHA "Select all images with…" (reCAPTCHA v2, 3×3 or 4×4: [arXiv](https://arxiv.org/html/2409.08831v1), [Prosopo](https://prosopo.io/blog/why-am-i-clicking-traffic-lights/)) | Verify | None: a fail deals a new grid | None · none · none |
| Kahoot multi-select ([blog](https://kahoot.com/blog/2020/04/27/deeper-learning-accuracy-multi-select-kahoot-answers/)) | Submit after you "select all answers" | Points per right answer; one wrong pick zeroes the question | Host's clock, speed points · none · none |
| NYT Connections (modes_research §3.1) | Submit exactly four | "One away", no points; costs one of four mistakes | None · four mistakes · Shuffle |
| Duolingo select-the-image, tap-the-pairs ([fan wiki](https://duolingo.fandom.com/wiki/Exercise)) | Check, then Continue | None; shown red, with the answer | None (the timed spin-off, Match Madness: 1:45 a level, [Duoplanet](https://newsletter.duoplanet.com/posts/when-duolingo-makes-you-sweat-2)) |
| Sporcle Picture Click ([type](https://www.sporcle.com/type/pictureclick)), Minefield ([category](https://www.sporcle.com/games/subcategory/minefield)) | Each click counts | "You got 14/20"; in Minefield, "Wrong answers will end the quiz" | A clock with Give Up · one in Minefield · none |
| Tenable ([Wikipedia](https://en.wikipedia.org/wiki/Tenable)) | One answer at a time | 5 of 10 qualifies; the first mistake is forgiven, the second ends the round | None · one · team help |
| Pointless ([Wikipedia](https://en.wikipedia.org/wiki/Pointless)) | Spoken | A wrong answer scores the maximum, 100; one round mixes six options, "two pointless and two incorrect" | — |
| Jeopardy! ([Wikipedia](https://en.wikipedia.org/wiki/Jeopardy!)) | Buzz | Win or lose the clue's value | The category title frames each clue; values rise with difficulty |
| School "select all that apply" ([UBC](https://teachingsupport.forestry.ubc.ca/files/2020/10/Tips-for-Multiple-Answers-Questions-Grading.pdf), [Respondus](https://kb.uwm.edu/67883)) | Submit | "Right Less Wrong", or all or nothing; with no penalty, selecting everything earns full marks | — |

**What Spot borrows:**
1. **From CAPTCHA:** the frame. A 3×3 grid, a plural question, an unknown count, tap to toggle, one button, no clock.
2. **From phone galleries:** the check circle ("a check mark and scrim", kept "compact":
   [Material](https://m1.material.io/patterns/selection.html)). People already know it means "pick several".
3. **From school tests:** Right Less Wrong scoring, so tapping everything can't win. Kahoot's zero is too harsh.
4. **From Duolingo:** Check, then the result, then Continue, all from one spot.
5. **From Tenable and Family Feud** ([Wikipedia](https://en.wikipedia.org/wiki/Family_Feud): three strikes): the board
   turns over tile by tile, and the misses it shows teach.
6. **From Pointless:** traps. Once per-card answer counts exist (B0), Hard deals the tiles people most often misjudge.
7. **From Jeopardy:** the line works as the category title, and the rounds climb in difficulty.

**Not borrowed:** shuffle (a tile's position hides nothing here), a fixed count, game-ending mistakes, clocks, hints.

## 2. The design

**The screen** is the shared frame (§C1) and nothing more: top bar, status row (level, score, best), meter row (five
round segments), question slot (the line, a fixed 72 px), the 3×3 grid in the thumb zone, and a docked Check button that
becomes Next. No counter, timer, hearts, hint, shuffle, Clear button or rule line.

**The line.** "Which are taller than **200 m**?" The number is in Anton, the unit in lower case. "Which are" is plural,
so it says "more than one" without a rule. Each category has an over template and an under template ("Which have over
{n} followers?", "Which opened before {n}?"), so the word order can follow each language.

**Nine tiles, and the count stays hidden.** This is the key decision. With "Pick 4" on screen, players just take the four
tallest, which is Rank again.
- **How many are right:** the five rounds hold 2, 3, 4, 5 and 6 right tiles in shuffled order, so every game is out of 20.
- **Why nine:** 3×3 gives 114 × 142 px tiles on a 390 px phone. 4×4 gives 85 px tiles, which review G9 found unreadable.
  Six tiles are too easy to guess.

**Five rounds, 60 to 90 s.** There is no timer (it would turn nine calls into guessing, and Rush is already the clock
mode), no lives (the penalty does their job), no hints (his Round 26 no) and no descriptions (photo and name only). The
pace comes from short rounds, a quick reveal, rounds that get harder, and a best to beat.

**Scoring.** A right pick scores +1 and a wrong pick −1, and no round goes below 0. A miss only loses its point.
"14 of 20"; a round with nothing missed or wrong shows "Perfect". The best is kept per category and level, with ties
going to more perfect rounds.

**Touch.** Each tile shows a faint empty circle at its top right. A tap:
- gives the shared press;
- shrinks the photo to 92% of its cell;
- draws a purple ring on an overlay above the photo (fixes G1);
- fills the circle purple with a white check that pops;
- plays a light buzz and a tick that rises in pitch with each pick.

A second tap undoes it. The layout never moves (G4), and Check stays grey until the first pick.

**The reveal** (about 1.2 s). Numbers count up on every tile in reading order (60 ms apart, 400 ms each):
- **Right picks:** a green ring and a popping check, with a rising chime.
- **Wrong picks:** a red ring, a cross, and a small shake of that tile only (A8).
- **Misses:** a green ring with an empty check.
- **Correctly left alone:** dimmed by 35%.

The verdict then takes the place of the line's words, and the number stays: "Perfect", or "3 of 4 · 1 wrong" in grey.

**Pacing.** After a perfect round, the next one starts after 1.4 s (a tap starts it sooner). Otherwise the board holds,
and Check becomes **Next** in the same spot. Each new round shows its line, then deals its tiles 40 ms apart.

**End screen** (§C4):
1. The photo of the tile that surprised you most (your wrong pick or miss farthest from its line), with "14 of 20" and
   "2 perfect · best 16" on it.
2. Five mini 3×3 grids, which are also the share.
3. One fact.
4. Play again, then Challenge · Review · Home.

**Dealing.**
- **Round-number lines:** 1, 2, 3 or 5 × 10ⁿ in the category's unit and currency (200 m, 100 million followers, ₹1 lakh,
  10,000 runs). For years: centuries, half-centuries, and decades after 1900. For temperatures: 0 °C and 100 °C.
- **Nothing near the line:** never a tile within 10% of it. For numbers that drift (followers, net worth) the gap is 25%,
  and for years it is 5 years. A tile that close is a coin flip, and the next data update could flip it.
- **Difficulty is the distance from the line.** Round 1 deals one step easier, and round 5 at the level's closest. No line
  repeats, and over and under alternate.

  | Level | Amounts | Years | Tiles |
  |---|---|---|---|
  | Easy | 2× or more | 50 years | `known` 1 |
  | Medium | 1.4× | 20 years | `known` 1-2 |
  | Hard | 1.15× | 6 years | any |

- **Repeats:** a tile may return once, never in the next round, and against a new line. Big Ben (96 m) is a yes for
  "taller than 30 m" in round 1 and a no for "taller than 200 m" in round 4. With repeats, 68 of the 96 categories left
  after the cuts have the 27 or more photo tiles Spot needs.

## 3. Question kinds

**Available now, from `value` alone:**
- **Over or under a round number:** "Which have over 100 million followers?" Works in every size, count and money
  category (Height, Followers, Stadiums, Population, cricket, Cities and more).
- **Before or after a year:** "Which opened before 1900?" Works in Landmarks, Year founded, Inventions and Birth years.
- **Below a point:** "Which are below 0 °C?" Works in Temperature.

**Needing one new field each:**

| Kind | Example | Field | Categories | Risk |
|---|---|---|---|---|
| Country | "Which are in India?", "…in Asia?" | `cc`, country code(s); continents from a lookup | Places (Height, Landmarks, Founded, Area, Rivers, grounds) and people (Followers, Net worth, sport, Birth years) | Rivers and borders need several codes; people get the country they represent, and unclear cases (Rosé, born in New Zealand) are left out |
| Group | "Which are in Blackpink?", "…in the Premier League?" | `of`, dated | K-pop on Instagram (4 Blackpink tiles, 4 BTS), football clubs | Stable groups only (not IPL or F1 teams) |
| Kind | "Which are mountains?" | `kind` | Height, Animal weight, Speed, Space | Often visible in the photo, so Easy only |

Most of these tiles already name a place or nationality in their detail line (Height 50 of 77, Followers 64 of 80), so a
script can draft `cc` and a person then checks each tile.

**Recommendation: launch with number lines only.** They need no new data, every reveal teaches nine real numbers, and the
gap keeps each round fair. A wrong tag marks a right answer wrong, the worst moment in a quiz. After launch:
1. **Add `cc`** for one country round per game ("Which are in India?" fits his biggest audience).
2. **Then add `of`.** The Blackpink example is a small job: one field on 40 tiles, plus photos for the 11 K-pop tiles that
   lack one.

In these rounds, the reveal shows the country or group instead of the number.

## 4. Name

| Name | For and against |
|---|---|
| **Spot** | The everyday word for finding things in pictures ("spot the difference"); four letters, beside Rush and Rank |
| Hunt | Treasure hunt; lively, but odd in Animal weight |
| Catch | Playful (Hindi पकड़ो), but suggests falling tiles, and is a cricket word |
| Sweep | "Clean sweep" fits a perfect round; translates as a broom |
| Snap | The card game; promises speed, sounds like Snapchat |
| Radar | "On the radar"; a little technical |
| Eagle Eye | Vivid, but two words, long once translated |
| Shortlist | Indian English, but sounds like an office |
| Pick | Only names the tap; "pick 'em" is betting slang |
| Cut | "Make the cut" fits number lines, not Blackpink |

**Recommended: Spot.** It names the feeling, not the rule, and it fits the country and group rounds to come. It stays
short in translation: de *Finden*, es *Encuentra*, id *Temukan*, ja 見つけて, ko 찾기. Hindi keeps स्पॉट, as it keeps Rush,
or uses पहचानो. Avoid "Spot it", the US name of the card game Dobble.

## 5. First-time demo (5 s)

This follows ROUND28 B7: the ghost hand plays a small board on a sheet, and Play skips it. Over 200 m are Everest, Burj
Khalifa, Skytree and Eiffel; under are Big Ben, the Taj Mahal, Pisa, the Colosseum and Liberty.

| t | What moves | Caption |
|---|---|---|
| 0.0 | The line, nine tiles, empty circles | "Tap all that fit" |
| 0.6 / 1.1 / 1.6 | The hand taps Everest, Burj Khalifa, Eiffel; each shrinks and fills purple | |
| 2.2 | The hand taps Check | "Then check" |
| 2.4–3.4 | The numbers count up; three go green, Skytree (634 m) gets a miss ring, the rest dim | |
| 3.6 | "3 of 4"; the first segment fills grey | "Find them all" |
| 5.0 | The demo loops; Play stays on screen | |

The deliberate miss shows, without words, that the count is open.

## Not confirmed, or to check with him

- **Sources:** reCAPTCHA's button wording has no official source, and Kahoot's pages disagree on partial credit.
- **Starting values:** the 2-to-6 spread, the gaps, the ratios and the 1.4 s wait all need a playtest.
- **Rulings to confirm:** count-ups in a reveal (his Round 26 no was about Rush; ROUND28 A8 uses them), and purple for
  "selected" instead of the difficulty colour.
