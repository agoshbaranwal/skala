# Character brief: making A (Clean) and B (Tactile) feel full (Round 28)

27 Nov 2026, for the next mockup pass. Research: WebSearch/WebFetch only. **(seen)** = from how a product looks, not
from a cited page.

**Why the mockups feel empty:** no scale contrast (Home tops out at 40 px); no time (static frames, with no entrance,
reveal or beat); no signature (no dateline, stamp, motion or sound that only Skala has).

**Rulings kept:** light by default; purple = selected/on/progress; gold = medals only; Anton for numbers plus one hero
name; no mascot but the flame; no comparisons in words; no lines explaining the workings; strangers never named.
tvbadger's literal showmanship (drapes, bulbs, tickets) was "horrible" to him, so the show here is light, timing and
sound, never props. **B's gold OR coin and "?" chips break gold = medals:** make them white.

---

## 1. A "Clean": 14 devices

| # | Device | Source | Skala use |
|---|---|---|---|
| A1 | Numbers as architecture: one huge numeral that bleeds off the edge | Swiss posters ([ITS](https://en.wikipedia.org/wiki/International_Typographic_Style)); Wrapped stat screens ([It's Nice That](https://itsnicethat.com/features/spotify-wrapped-2024-graphic-design-041224)) | "27" (No. 27) at Anton 160, clipped |
| A2 | Score bug: score and clock in one protected box that can grow briefly | Sky Sports 1992, readable "from the back of a bar" ([Score bug](https://en.wikipedia.org/wiki/Score_bug)); temporary expansion ([SVG](https://www.sportsvideo.org/2026/06/09/designing-the-modern-scorebug-how-broadcast-graphics-teams-are-rethinking-the-most-important-element-on-screen/)) | Rush/Rank status row |
| A3 | Condensed bold tabular numerals | Apple Sports scores use the width and weight axes ([Lickability](https://lickability.com/blog/apple-sports/)) | Anton + `tabular-nums` on every number that changes |
| A4 | Dateline + issue number | Mastheads; NYT Games greets you by time of day ([TechCrunch](https://techcrunch.com/?p=2675705)) | "THURSDAY 27 NOV · NO. 27" |
| A5 | Labelled rules: a 1 px rule with a caps label on it | Editorial magazines, Monocle (seen) | Replaces bare section headings |
| A6 | Colour as identity | NYT Games "used a lot of color" ([TechCrunch](https://techcrunch.com/?p=2675705)); Apple Sports takes team colours ([Fast Company](https://www.fastcompany.com/91033272/apple-sports-app)); The Athletic: warm greys plus a team colour ([Gretel](https://gretelny.com/the-athletic)) | Topics own colour; **modes own a shape glyph**, so it stays at 8 colours |
| A7 | Duotone → full colour | Collins' 2015 Spotify duotones ([Collins](https://wearecollins.com/case-studies/spotify)) | Hidden tiles in ink + topic colour; the reveal floods colour |
| A8 | Stamps: flat ink rings with a word | Spelling Bee rank names (seen) | NEW BEST · PERFECT · GOLD |
| A9 | Data as decoration | Apple built Activity "around a visual" ([Engadget](https://www.engadget.com/2015-03-10-apple-watch-activity-design.html)) | Medal ticks, run strip, week squares. Proportion bars only with his OK (no-comparisons ruling) |
| A10 | Lower-third | Broadcast name straps (seen) | Name + fact slide over the photo at the reveal |
| A11 | One motion signature | Wordle's staggered flips, about 500 ms with 300 ms stagger in clones ([clone](https://git.linux.ucla.edu/jshiffer/wordle-xdc/commit/1261b0f9059564800ae93cbe73f5f0ac63f72137)) | **Odometer roll** for every number |
| A12 | One sound signature | Millionaire's music rises a semitone per question ([Wikipedia](https://en.wikipedia.org/wiki/Who_Wants_to_Be_a_Millionaire%3F_(British_game_show))) | The chime climbs through a run |
| A13 | Small decimals | Finance apps (Revolut, seen) | Clock "42" with ".1" at 60% |
| A14 | Restraint | Linear's hairlines and single accent ([Linear](https://linear.app/blog/how-we-redesigned-the-linear-ui)), not its dark glow; Things 3 spends its delight on completion ([MacStories](https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/)) | Motion goes on verdicts, not idle screens |

## 2. B "Tactile": 14 devices

| # | Device | Source | Skala use |
|---|---|---|---|
| B1 | The press | [Josh Comeau](https://www.joshwcomeau.com/animation/3d-button/): rest −4 px, active −2; press **34 ms**; release **250 ms cubic-bezier(.3,.7,.4,1.5)**; settle **600 ms cubic-bezier(.3,.7,.4,1)**. Animate transform, not box-shadow. Duolingo-style 3-4 px darker lip (community reconstructions) | Every button, card and tile |
| B2 | Three tones per colour: face, lip −25% lightness, highlight +20% | Isometric three-tone surfaces; Monument Valley's restricted palettes ([Killscreen](https://killscreen.com/monument-valley-elegance), [Creative Bloq](https://www.creativebloq.com/computer-arts/making-monument-valley-71412213)) | A generated trio per topic colour |
| B3 | Inner highlight `inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.12)` | Tasteful gloss (seen) | Buttons and coins only |
| B4 | Outlined numerals: white Anton, 3 px ink stroke (`paint-order: stroke`), `0 3px 0` ink drop | Supercell UI (seen) | Numbers revealed on photos |
| B5 | Lit panels: idle → locked → verdict | Millionaire's lights focus on the contestant, with effects at higher amounts ([Wikipedia](https://en.wikipedia.org/wiki/Who_Wants_to_Be_a_Millionaire%3F_(British_game_show))); KBC's lock ([KBC](https://en.wikipedia.org/wiki/Kaun_Banega_Crorepati)) | Quiz: a 150 ms **purple** lock state, never an extra tap |
| B6 | Word stickers: 3 px white border, −6°, `0 2px 0 rgba(0,0,0,.15)` | Duolingo found number balloons "not quite celebratory enough" and used a transformation instead ([Duolingo](https://blog.duolingo.com/streak-milestone-design-animation)) | NEW BEST, medals; the **flame transforms** at 7/30/100/365 days |
| B7 | Squash and stretch | "Juice it or lose it" ([GDC Vault](https://gdcvault.com/play/1016487/)) | Score bump, card landing, the clock taking +3 s |
| B8 | Juice only on success | Juicier felt better but played worse ([Juul & Begy](https://adk.elsevierpure.com/en/publications/good-feedback-for-bad-players-a-preliminary-study-of-juicy-interf)); amplified juice lowered felt competence, while juice tied to success raised enjoyment ([Kao 2024](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)) | Confetti only for a new best, a medal upgrade or a perfect game |
| B9 | Semitone cascade | Candy Crush: each row "a semi-tone higher" ([Game Developer](https://www.gamedeveloper.com/audio/why-candy-crush-saga-is-so-engaging-an-audio-breakdown)) | The right-answer chime |
| B10 | Wedge token | Trivial Pursuit's pie ([Wikipedia](https://en.wikipedia.org/wiki/Trivial_Pursuit)) | Medal progress as a bronze/silver/gold coin |
| B11 | Dot-matrix readout | Nothing's Ndot ([Fonts In Use](https://www.fontsinuse.com/typefaces/233367/ndot)); licence unclear, so don't ship it | Rush's last 10 s: Anton under a 4 px dot mask (no third font) |
| B12 | Graphics that react to sound | The OP-1's screen "wiggles" with the audio ([Sonic State](https://sonicstate.com/news/2011/08/18/sonic-lab-teenage-engineering-op-1-review/)) | The clock bar wobbles on each tick |
| B13 | Dimensional icons, few | Airbnb's 2025 3D icons ([It's Nice That](https://www.itsnicethat.com/articles/airbnb-app-redesign-140525)), part of a wider "texture era" ([One Thing](https://onethingnewsletter.substack.com/p/airbnbs-relaunch-and-the-texture)) | Six mode icons only; used everywhere they turn into decoration |
| B14 | Warm paper | Headspace's warm, rounded system ([It's Nice That](https://itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424)) | Page #F6F5F1. Grain at 3% only as a shown option (tvbadger: he dropped grain) |

## 3. Making it a show (both directions)

- **Light, not props:** at the decisive beat (the last Rank tile, a Survival record, the end score), the other UI
  drops to 40% and a 24% black vignette comes in (300 ms in, 400 ms out). It is a moment, not a theme: Millionaire's
  lights finding the contestant.
- **Beats:** the "?" holds 250 ms → the roll takes 400 ms → the verdict 220 ms, overlapping Rush's 250/700 ms rhythm
  without adding time.
- **Countdown (last 10 s):** #E5484D, a 1 Hz tick, the digits grow from 28 to 36 px, and they pulse 1 → 1.08 in the
  last 3 s.
- **The ladder always shows:** medal ticks at 5/10/15 in the bug (Millionaire's money tree).
- **Host voice = 1-3 standard words:** "Right", "Three in a row", "Last life", "New best", "Time". The snarky host of
  You Don't Know Jack ([Wikipedia](https://en.wikipedia.org/wiki/You_Don%27t_Know_Jack_(franchise))) is what not to do.
- **Podium order:** friend results reveal the lowest score first (Kahoot, seen;
  [tips](https://support.kahoot.com/hc/articles/360039900153)).
- **Home as an invitation:** today's cards are dealt in once a day like a title sequence (Arc: "as a movie opens",
  [Inverse](https://www.inverse.com/input/design/the-browser-company-arc-design-interview)). After play: his result
  and "Next puzzle in 6 h 12 m" (HQ's countdown, [Big Human](https://www.bighuman.com/work/hq-trivia)).

## 4. Recipes for five screens

Tokens: ink #111114 · grey #5F5F66 · line #E7E7EA · fill #F4F4F5 · purple #5B3DF5 (lip #3F27C9) · right #12B76A
(lip #0B7A4B) · wrong #E5484D (lip #B4232A) · streak #FF7A1A · gold #FFC83D (medals). Colour-blind mode uses
#2F7FD1/#E07B00, and every verdict also has a check or cross. Reduced motion: fades only, no confetti.

### Home
**A**
- Dateline "THURSDAY 27 NOV", Inter 700 12/16 caps #5F5F66. Streak bug on the right: a black 32 px pill, flame and
  Anton 20 white.
- Hero: black, 24 radius. "27" in Anton 160/140, white at 10%, clipped top-right behind the cards. Kicker "TODAY · NO.
  27". Three 128 px cards in **duotone** (multiply over the topic colour). "HEIGHT" in Anton 48.
- A labelled rule "TOPICS" (1 px ink, 12 px caps). Tiles show the count in Anton 32.
- Motion: the cards rise 8 px with a fade (240 ms, stagger 60 ms). Once a day the "?" chips flip (500 ms, stagger
  120 ms).

**B**
- Page #F6F5F1. The hero has a `0 6px 0 #000` lip. The cards are fanned at −5°/0/+5°, overlap 12 px, and have a
  2 px white border and a `0 6px 0 rgba(0,0,0,.35)` lip.
- Daily deal-in: translateY 120 → 0 and rotate ±12° → ±5° on a spring (0.5 s, bounce 0.25,
  [WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/)), stagger 90 ms, with a card-slap sound on each.
- Play: white with a 4 px #BDBDC6 lip. Tiles: the B2 trio, 4 px lip, 20 radius.

### Rush
**A**
- The 32 px status row becomes the bug: black, 8 radius, `[photo 24 | 7 | best 19 | ● ● ○]`, Anton 22 white and
  Inter 600 13 #A1A1AA. On +3 s it widens by 56 px for 1.2 s and returns (200 ms).
- Meter: a 4 px ink hairline. The time is "42" in Anton 28 with ".1" at 60%.
- Cards: a 1 px inner hairline (white 12%); "?" in Anton 44.
- Chime at C5, one semitone up per consecutive right answer (cap +12). It resets on a miss and respects mute.

**B**
- HUD: a white card, 18 radius, `0 3px 0 #E2E0DA` lip. The 12 px track has `inset 0 2px 0 rgba(0,0,0,.06)`; the
  purple fill has `inset 0 -3px 0 #3F27C9`.
- Cards: 22 radius, `0 6px 0 #2A2A30` lip; a tap drops them 6 px in 34 ms, then the B1 spring.
- The OR coin: white, 46 px, `0 4px 0 #D9D7D0`; it spins 360° (400 ms) at each reveal.
- The +3 s chip arcs into the clock (320 ms) and the clock squashes (scaleY 0.9 → 1.05 → 1, 220 ms).
- Last 10 s: the dot mask (B11) and a ±1.5° wobble per tick (B12).

### The reveal (right answer)
**A**
- Press: scale 0.97 for 90 ms. Then both numbers roll (400 ms, 40 ms per digit) in Anton 56 white on the photos.
- The winner gets a 3 px #12B76A ring and a 28 px check (0 → 1.15 → 1, 220 ms). The other photo goes to `grayscale(.6)`
  (200 ms).
- Lower-third: a 40 px white strip rises from the card bottom (180 ms) with the name 15/600 and the fact 13/500.
- A new best mid-run: the stamp (a 72 px 2 px ink ring, −8°) drops from scale 1.3 to 1 in 180 ms, with no bounce.

**B**
- The card rises 4 px and its lip turns #0B7A4B. A 32 px check sticker pops 0 → 1.2 → 1 (260 ms) with a 12-particle
  burst (500 ms).
- The score squashes: (1.1, 0.9) → (0.95, 1.05) → 1, 220 ms.
- Wrong: the lip turns #B4232A with a 3-cycle shake (240 ms), and "−5 s" falls from the clock (+24 px, fading,
  450 ms).

### End result
**A** (keeps C4's 500 px sheet)
- The 160 px photo band starts in duotone and floods to colour as "7" rolls in, Anton 88/80 white, with "RIGHT" in
  Inter 700 15 caps.
- Goal strip: 15 ticks fill at 30 ms each with a rising tick; the medal stamp lands at the end.
- A labelled rule "THE FACT". The share card is a poster: the number at Anton 240 plus the dateline.

**B**
- The sheet springs up (0.5 s, bounce 0.25) and the score sits on a raised plaque.
- The medal drops into the wedge coin with a clack (300 ms, 8 px overshoot). Confetti only on an upgrade or a new best:
  40 pieces, 1,200 ms.
- Play again: ink with a 4 px #000 lip. Challenge, Review and Home: #F4F4F5 with a 3 px #DAD9D4 lip.

### Friends
**A**
- "Your turn" as a match card: the two initials at 48 px on either side, "14" in Anton 48 between them, "TO BEAT" in
  12 px caps.
- Rows like a results table: "3–2" in Anton 24 tabular, right-aligned; an 8 px #12B76A dot = played today.
- Call it: the kicker "CALL IT · CLOSES 18 DEC" and a countdown in Anton 20.

**B**
- Raised friend cards; 44 px avatar coins with a 3 px lip, one of the 8 colours each.
- Nudge wiggles (±4°, 3 cycles, 300 ms) with a soft "boop". Head-to-head as chunky 8 px pips.

---

**Not checked:** no product was opened in a browser, so the "seen" details are a designer's memory. The Duolingo
lips come from community reconstructions and Wordle's timings from clones. The proportion bars (A9) and the vignette
(§3) need his ruling first.
