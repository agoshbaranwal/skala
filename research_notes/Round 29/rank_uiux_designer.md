# Round 29: the Rank screen, notes from an interaction designer

Written 27 Nov 2026. Scope: the Rank play screen on a phone (portrait, one hand, 320 to 430 px wide), plus a note for
computers. I looked at:
- Today's screens: `rankup-viral/test/out/audit/phone/30` to `33`.
- Rush, for comparison: `24`, `25`.
- The rejected mockups: `mockups/round29/9-rank-direction.png` and `2-rank-drag-templates.png`.
- The drag code in `src/ui.js`: `syncLine`, `targets`, `lift`, `wireTray`, `tapGap`, `nudgeGaps`.

I did no web lookups. The references to apps, WCAG and research below come from my own knowledge. Sizes are CSS px on a
390×844 phone. The top 47 px is the status bar and the bottom 34 px is the home-indicator strip.

---

## 0. The short answer

**Why it fails.** All four designs (today's, A, B and C) treat Rank as "reorder a list". That is how a to-do app
works, not how a game works.

The heart of every turn is one decision: is this new thing bigger than the tile above the gap, and smaller than the
tile below it? That decision gets the fewest pixels on the screen.

The tile in your hand also looks like one of the rows already in the line, so nothing says "pick me up". The direction
is given in words ("TALLEST", "SHORTEST") and never in the shape of the line.

**What would fix it.**
- Make the piece in your hand look like a game piece.
- Make the line look like a printed table.
- Give the two neighbours of the gap a big, Rush-sized moment while you drag.
- Size everything from the number of tiles, so the screen is never empty at the start and never cramped at the end.

**Top two:**
1. **Card Table**: Solitaire's column plus Marvel Snap's hand.
2. **The Reel**: the line rolls past one lit window, like a picker wheel.

**Runner-up:** Photo Bars. It is the cheapest to build and gives the clearest direction, but it is the closest to what he
rejected.

---

## 1. Diagnosis

### 1.1 Today's Rank (30–33)

**Measurements from the audit shots (CSS px):**
- Game bar: 0–70.
- TALLEST pill: 80–120.
- With one tile: `+` at 334–364, Sagrada strip at 393–465, `+` at 490–520.
- SHORTEST pill: 686–725.
- Hairline rule: 733.
- Hand strip: 746–840.

**Empty space.** With one tile, about 380 of the board's 610 px is blank paper (62%). With three tiles it is still about
35%. Turns 1 to 5 are the turns every newcomer sees first, and they are mostly empty paper.

**Where the eye goes:**
1. The hand strip, because it is the heaviest dark block on the screen.
2. The strip(s) in the line.
3. Six look-alike outlined objects: X, gear, TALLEST, SHORTEST and the two `+`.
4. "0 in a row", in small grey text.

The stake of the game (the streak) is the faintest thing on the screen. Rush puts it in Anton inside a framed scoreboard.

**Affordance (what tells you to drag).**
- The hand is a full-width dark strip, docked under a hairline at the bottom edge. It has a title, a one-line
  description and an icon at the right. That is exactly the shape of a music app's mini-player (Spotify, YouTube Music)
  or of a bottom sheet's header. Both of those mean "tap to open" or "swipe up to expand", not "pick me up and put me
  somewhere".
- The hand has no lift, no tilt, no card shape and no edge that is free to grab.
- The `+` circles are the crispest "button" shapes on the board. There are n+1 of them at rest, in the line, so the
  screen's strongest call to action is "tap".
- The code makes this worse. Tapping the hand makes every `+` bounce (`nudgeGaps`), so the one moment a player reaches
  for the tile, the game teaches them to tap instead.
- The coach line is a sentence: "Pull the tile up and let go where it belongs, or tap a +". That conflicts with his
  rule of no explanatory sentences.

**Same material for both states.** The placed strips and the hand strip share the same shape, outline, lip and dark
scrim. Nothing separates "on the table" from "in your hand".

**Drag feel.**
- The tile rides 62 px above the finger (LIFT), which is good.
- But the gap that opens sits "a little ahead of the finger" (REACH 0.55, which grows with distance from the tray). The
  gap is not under the finger and not exactly under the tile.
- On a long line, the whole line squeezes evenly to fit ("gather"). Far tiles get as much room as the two you are
  deciding between.
- Each of these is reasonable on its own. Together they make the drop point feel slippery, and people read a slippery
  drop point as "drag doesn't work here".

**Photos.**
- Strips are 362×65, a 5.6:1 band, under a dark scrim. Merlion becomes a smear of lights.
- Rush's cards are about 175×445 portrait. That is about 3.3× the photo area, with no scrim over the subject.
- Rank shows the same photos as a texture rather than as a picture.

**Direction.**
- It is carried only by the two pills. They are pinned to the board's edges (the same y in every shot), not to the
  ends of the line, so with one tile they sit more than 200 px away from it.
- The pills are drawn like buttons, so they read as sort toggles.
- The line itself carries no direction. Every strip is the same width and the same dark tone, because Round 27's photo
  strips replaced the warm colour ramp. Every number is the same size.

**After a drop**, three things happen at once in three places:
- A sticker on the tile.
- A fact bubble under it.
- A new card dealt at the bottom.

There are also collisions:
- The fact bubble covers the next `+` (31, 32).
- "Missed before" covers the word "Matterhorn" (31).

**A wrong answer leaves no trace.** The tile jumps to its true place, and the spot you chose vanishes, so you can't see
how far off you were. The lost heart is a small dotted outline in the top-left corner, far from where your eye is.

**Labels.** The hand shows "Half-lion, half-fish statue spouting water in Singapore". That is a sentence on a game
piece, and it competes with the name.

**System gestures.** The hand strip ends 4 px above the bottom of the viewport. In the installed app (and in iOS Safari,
with its bottom toolbar) that is the home-gesture and toolbar zone, so a drag starting there can turn into a system
swipe. Check `env(safe-area-inset-bottom)` on a real phone; the audit viewport has no insets.

**The end screen (33) is the best Rank screen.** It has a huge Anton "13", a row of ticks, the medal bar and a single
black button. The play screen should borrow its confidence.

### 1.2 Rejected A: lift and drop, with an arrow

- It is today's list, packed tighter. Six strips of about 55 px, all dark navy, photos still used as wallpaper. That is
  why he said "the line is not enough": nothing changed in kind.
- Direction is added as three weak decorations instead of one strong signal:
  - a thin arrow up the left edge;
  - 11 px captions ("8,849 m and up");
  - a faded SHORTEST watermark.
  The watermark sits in the empty bottom half, which shows that the layout doesn't fill the screen.
- The lifted Big Ben is tilted and wider than the column. It covers Taj Mahal's name and number, which is the very
  neighbour you are comparing against at the moment you decide.
- The six-dot grip and the dashed outline belong to to-do lists, Trello and admin tables. They say "rearrange", not
  "play".
- The "?" became an empty ring. It reads as a radio button or a loading spinner, not a hidden number.
- The hand's home is a dashed empty box, which is the "upload a file here" / empty-state pattern.

### 1.3 Rejected B: a hand of cards in a row

- **Horizontal is the wrong axis.** Height lives on the vertical axis in everyone's head, and left-to-right meaning
  "more" is only a chart convention.
- About four cards of roughly 86×124 fit across, so at 15 to 20 tiles the row scrolls sideways. The thing you are
  building is never seen whole.
- Photos became stamps, and the numbers are tiny corner tags.
- The middle 50% of the screen is blank.
- The hand is two purple card backs. You can't see what you are placing: no photo, no name. That breaks "a photo on
  every tile" and hides the information you need to decide. The purple is also the most saturated thing on the screen,
  so the eye goes to the least useful object.
- The drag runs from the bottom edge to a thin row near the top. That is the longest path for one thumb, and it ends
  in the hardest place to be precise.
- The held card covers two neighbours.

### 1.4 What all four share

1. **They design the result (the line), not the decision** (this card against its two neighbours).
2. **The piece in hand and the pieces on the table are made of the same stuff.** Nothing invites a pick-up.
3. **Direction is written, not built into the geometry.**
4. **Fixed spacing.** Density is wrong at both ends: empty for 1 to 5 tiles, cramped or scrolling for 15 to 20.

A useful reframe: Rank's gesture is already the most practised drag on phones. "Hand at the bottom, drag up into the
board" is how Clash Royale, Marvel Snap and Hearthstone are played. **The gesture isn't the problem; the pieces and
the board are.** When you lift a card in Snap, it grows, valid places light up and nothing else on the screen asks to
be tapped.

---

## Shared frame for all five concepts (so it isn't repeated)

**Top bar, 47–111 (64 px), the same as Rush:**
- X (44×44).
- The category chip and name.
- On the right, the streak in Anton (36 px) with a 12 px "in a row" label.
- Three chunky heart pips that crack when a life is lost.
- The difficulty colour (teal → purple → crimson) tints this bar and the hand piece's frame. The paper stays white, so
  photos and black Anton keep their contrast.

**End caps** are printed in newspaper small caps on a labelled hairline (A's pages), not drawn as pills:
`TALLEST ————` at the top and `SHORTEST ————` at the bottom. They belong to the line and move with it.

**Nothing grabbable below y 800.** No `+` at rest.

---

## 2. Five concepts

### Concept 1: Card Table (Solitaire column + Marvel Snap hand)

**1. Pitch.** The line is a cascade of overlapping photo cards, like a Solitaire column. You hold the next card face up;
drag it into the column and the cards part for it.

**2. Layout (390×844).**
- **Top cap, 111–129.**
- **The table, 129–611 (482 px).** Cards are 358 wide.
  - Each card has a 48 px band of paper on top: a 40×40 photo thumbnail with a 2 px outline, the name in 16 px bold,
    and the number in black Anton at 32 px, right-aligned. The full photo sits below the band.
  - Visible height per card = clamp(48, 482/n, 240):
    - 1 or 2 cards: fully open, 240 each (big photos, no empty paper);
    - 3 cards: 160;
    - 4 cards: 120;
    - 6 cards: 80;
    - 10 or more: 48 (bands only), scrolling at rest with the newest card in view.
- **Bottom cap, 611–629.**
- **The hand, 645–800.**
  - One card, 260×156 (3:2), centred.
  - A full photo, the name on a white label at the bottom (Rush's label), and a white corner index in the top-left
    holding a 40 px Anton "?", like a playing card's rank.
  - 3 px outline, 6 px lip, a −2° tilt.
  - Behind it, the edges of two more cards (offset 5 px) show that more are coming.
- During a drag the tray is empty, so the table may use 129–790.

**3. Drag.**
- **Before touch.**
  - It is the only tilted, raised object on the screen. The placed cards lie flat, as print.
  - After 3 s without a touch, it gives a small lift-and-settle (rises 4 px, its shadow grows, it settles), at most
    three times per turn.
  - On a computer: `cursor: grab`, and hover raises it.
  - The existing once-only hand demo stays.
- **On touch (0 ms):**
  - The card straightens, scales to 1.06, its shadow grows to 16 px, with a haptic tick.
  - The whole table breathes open by 4 px between every band, the way a deck fans when you lift a card in Snap. That
    says "there are places to put this".
  - Lift is immediate, with no long-press, because the hand is outside the scrolling area.
- **During the drag.**
  - The card rides 56 px above the finger.
  - When it crosses into the table, it morphs from the portrait hand card into a 358×96 table card with its photo
    showing.
  - The cascade opens only at the gap: the card above opens to 96 (photo plus Anton at 36 px), the card below opens to
    96, and a 96 px slot shows a soft shadow of the card where it will land.
  - Other cards compress by distance (fisheye: near things big, far things small): the next ring at 48, then 18 px
    slivers that show the colour-ramp edge only.
  - At 18 tiles: 100 + 2×96 + 2×48 + 14×18 = 640 px, which fits in 129–790. The whole line is on screen; no
    auto-scroll.
  - The finger maps to the gap 1:1 near the slot, with hysteresis (keep the existing 0.62), a sound tick and a haptic
    tick per gap.
  - If the top gap is a reach for the thumb, the fanned table can slide its top down to about y 190 during the drag,
    instead of using the REACH overshoot.
- **Drop.**
  - The card snaps in with a spring (4% overshoot), then flips on its Y axis in 240 ms. The "?" turns over, and the
    number counts up from the lower neighbour's value.
  - **Right:** a ✓ sticker slaps on, with a "thock" sound and a success haptic.
  - **Wrong:**
    - an ✗ sticker and a 2-cycle shake;
    - a heart pip pops out of the card and flies to the hearts, so cause and effect are linked;
    - then the card visibly travels through the column to its true gap;
    - a dashed ghost stays where you put it for 800 ms.
  - Letting go over the tray puts the card back.
- **Single-pointer alternative (WCAG 2.5.7).**
  - Tap the card without moving it: it lifts and the table fans open, with an insertion bar at every gap. Each bar is
    a full-width target at least 44 px tall: a thin lit line with a notch. Tap a bar to place the card; tap the card
    again to put it down.
  - Keyboard: arrows and Enter, as now.
  - Nothing extra appears at rest.

**4. Direction.**
- The top cap, plus a Solitaire column that runs downward (Klondike runs King at the top to Ace at the bottom).
- The Anton numbers form a right-aligned column whose digit count shrinks going down (8,849 / 330 / 182 / 96). The
  ragged left edge of the figures reads as a staircase.
- A colour-ramp stripe on each card's left edge, warm at the top to cool at the bottom, like the edges of a fanned deck.

**5. 15–20 tiles.**
- At rest: 48 px bands that scroll, with the newest card kept in view.
- During a drag: the fisheye fits the whole line in 129–790.

**6. The line at a glance.** It reads as a newspaper results column: thumbnail, name, big black Anton number. This is A's
page made of B's pieces. The same column becomes the share image at the end.

**7. References.**
- Microsoft Solitaire / Klondike: cascades of overlapping cards, drag a card onto a column, tap-to-move as the
  alternative. Solitaire is often said to have shipped with Windows partly to teach drag and drop.
- Apple Wallet: overlapping passes with only their top band showing, which fan open.
- Marvel Snap, Hearthstone and Clash Royale: the hand at the bottom, drag up, targets light up when you lift a card.
- Timeline and Hitster: you flip the card to see its value.

**8. Risks.**
- Overlap hides most photos at rest. The thumbnails cover "a photo on every tile", and the big photos appear where the
  decision is.
- The morph from portrait hand card to table card must be smooth (about 120 ms), or it looks like the card was
  swapped.
- The fisheye can feel jumpy if gaps change too eagerly; it needs hysteresis and at least 40 px per gap near the finger.
- If styled literally (green felt, card suits), it looks old. Keep it flat, chunky and on paper.

### Concept 2: Photo Bars (the line becomes a bar chart)

**1. Pitch.** Today's photo strips become bars, each as long as its number. Drop the new one in and watch its bar shoot
out to its true length.

**2. Layout.**
- **Top rule, 111–129:** `HEIGHT · METRES` on the left, the TALLEST cap on the right.
- **A 3 px black spine on x = 16** is the common baseline that every bar starts from.
- **Rows, 129–630.**
  - Row height = clamp(40, 501/n, 112).
  - Bar width = 112 + 246 × s(value), so 112 to 358 px.
  - s(value) uses a fixed scale per deck: linear if the deck's max/min is under 20, log otherwise. A fixed scale means
    bars never rescale mid-game and give nothing away.
  - The photo fills the bar, with the name in 15 px bold white on a scrim that sits only behind the text.
  - The number is in Anton at 28–44 px (scaled with row height) at the bar's end. It is black on paper just outside
    the bar, or white with an outline inside the bar when the bar is wider than 300.
- **Hand, 650–800.**
  - A raised piece, 250×110: the photo, the name label, and a right end drawn open (hatched) with a white tab holding
    a 44 px Anton "?". The open end says "length unknown".
  - Lip and tilt.

**3. Drag.**
- **Before touch.**
  - The only hatched, open-ended, tilted object on the screen. The bars are flat print.
  - The same idle lift as Concept 1.
- **During the drag.**
  - Rows part, iOS-list style.
  - The slot shows a "range ghost": a hatched zone from the lower neighbour's bar length to the upper neighbour's. It
    says "your bar has to end in here", with no words.
  - The two neighbours grow to 96 px rows with bigger photos; the rest compress by distance (fisheye) so the whole
    chart stays on screen.
  - A tick per gap.
- **Drop.**
  - The bar's open end grows or shrinks to its true length in 500 ms while the number counts up.
  - **Right:** the end lands inside the ghost, and a ✓ sticker appears.
  - **Wrong:** the bar sticks out past its upper neighbour or falls short of its lower one, so the staircase visibly
    breaks. Then an ✗ sticker, the heart flies off, the row slides to its true place and the staircase heals.
  - A wrong placement explains itself from arm's length.
- **Single-pointer alternative:** the same tap-card, tap-insertion-bar pattern as Concept 1.

**4. Direction.** Bar length plus longest at the top. Bar ends on a common baseline are read about as accurately as
position on a scale, and much better than area or colour (Cleveland and McGill's ranking). The silhouette is a staircase
that narrows downward. It works for every "more" deck.

**5. 15–20 tiles.** Bars compress gracefully; bar-chart-race videos show 10 to 20 bars at about 25 px each. Rows are 40
px at rest with scrolling, and the fisheye fits all of them during a drag.

**6. The line at a glance.** It is a chart: you see the shape, then the photos, then the numbers. A coral misfit bar is
visible instantly.

**7. References.**
- iPhone Screen Time's "Most used" list (icon, bar, number) and Android Digital Wellbeing.
- YouTube bar-chart-race videos, a large and well-known genre.
- Spotify Wrapped top lists.
- Indian TV election results graphics (candidate photo, bar, big number), seen by everyone in India.

**8. Risks.**
- It lives closest to what he rejected ("a vertical line of photo bars"). It must be shown in motion (the bar growing,
  the staircase breaking); a still will look like A again.
- Log scales are honest but unfamiliar. Never show axis ticks; the bars only have to read as "longer = more".
- Birth-year decks: a bar measured from a truncated baseline is meaningless. Use position only there, or bars for
  "years ago".
- Thin rows shrink the photos.
- Can tip into dashboard look ("data-viz cosplay"). Keep the bars as chunky pieces, never thin lines on graph paper.

### Concept 3: The Reel (the line rolls past one lit window)

**1. Pitch.** There is exactly one place to drop: a lit window in the middle of the screen. Drag your card into it,
keep moving up or down, and the line rolls past it tick by tick until you let go.

**2. Layout.**
- **Top cap, 111–129:** `TALLEST ▲`, printed on the frame.
- **Reel viewport, 129–640.**
  - **The window, 400–530 (130 tall).** Framed by two 3 px black rails with notches at both ends, like a picker's
    selection band or a slot machine's payline. Lit paper inside.
  - **Directly above it, the next taller tile:** 290–394, 358×104, photo, Anton at 40 px.
  - **Then 46 px, then 36 px, then 16 px slivers up to 129.**
  - **Directly below the window, the next shorter tile:** 536–620, 358×84. Then slivers down to 640.
  - **A 6 px minimap rail at x 380–386:** colour ticks for every tile, plus a black marker showing where the window
    is. It only shows position; it doesn't respond to touch.
- **Bottom cap, 640–656:** `SHORTEST ▼`.
- **Hand, 668–800:** a card, 260×124, with lip, tilt and a "?" corner index.
- The reel opens each turn centred on the middle gap. For four tiles or fewer, everything is visible at full size and
  only the window marks the gap.

**3. Drag.**
- **Before touch:** the window glows softly (it is the one drop target), and the hand card does the idle lift.
- **Into the window.**
  - Drag up about 150 px. The window catches the card when it is within 40 px (a magnet), and the rails thicken.
- **Rolling.**
  - With the card caught, finger movement beyond ±20 px rolls the line: one detent per 44 px of finger travel.
  - The tiles flow down past the card when you push up, so the card "climbs" through the line.
  - Each detent gives a tick sound and a selection haptic. The card rides ±20 px inside the window, then
    rubber-bands.
  - There is no momentum, so the reel only moves while the finger moves.
  - The two tiles flanking the window are always big, so every detent is a fresh Rush-sized comparison.
- **Drop.**
  - Letting go inside the window places the card in the window's gap: the flip and count-up, then the sticker.
  - On a wrong answer, the reel rolls (visibly, at speed) to the true gap and the card rides along. The ghost stays
    in the window for 800 ms.
  - Dragging back down into the tray cancels.
- **Single-pointer alternative.** Tap the card and it jumps into the window. Tap the big tile above or below to roll
  one step. Tap the card to place it. Keyboard arrows and Enter.

**4. Direction.**
- The printed caps on the frame.
- The numbers rise up the reel like an odometer.
- Pushing up makes the card climb.
- The tile above is always bigger, the tile below always smaller. The geometry teaches it within two ticks.

**5. 15–20 tiles.** Native: the length doesn't matter. The minimap gives whole-line context, and there is no
auto-scroll logic to tune.

**6. The line at a glance.** Between turns and at the end, the reel relaxes into a flat column: thumbnail, name, big
Anton number.

**7. References.**
- iOS alarm and date pickers, and Android number pickers: a selection band with detents and ticks.
- Slot-machine reels and odometers.
- The cab-app pickup pin (Uber, Ola, Rapido): the pin stays still while the map moves. Here it is the reverse: you
  move the card and the line moves.
- Tinder: one big centred card.

**8. Risks.**
- You see less of the whole line while choosing; the minimap only partly makes up for this.
- Relative motion is less literal than "put it there". Test whether people try to drag the card past the window. If
  they do, the rubber band must clearly push back.
- A picker wheel can feel like a settings control. Keep the tiles as big photo pieces, not as text rows.
- Under reduced motion, the reel becomes a stepped list with no rolling.

### Concept 4: Spotlight (the whole line on a rail, the decision on a stage)

**1. Pitch.** The whole line lives on a slim rail down the right edge. The rest of the screen is a big stage that shows
the two things you are between, Rush-sized, as you slide along the rail.

**2. Layout.**
- **Rail at x 318–374 (56 wide), y 129–790.**
  - Every placed tile is a photo chip, 56 × min(96, 661/n) px (33 px at 20 tiles), with a colour-ramp edge.
  - When n ≤ 10, each chip shows its number in Anton at 16 px.
  - Caps above and below the rail.
- **Stage at x 16–306 (290 wide).**
  - **At rest:**
    - Top (111–420): the last placed card as a newspaper photo with a caption: photo 290×230, Anton at 56 px, the fact
      as one 15 px line. That is the fact's permanent home, so it never covers a gap.
    - Bottom (440–800): the hand card, Rush-sized, 290×330, with the "?" index.
  - **During a drag:** three stacked cards, each 290×110:
    - the upper neighbour (photo, name, Anton at 40 px);
    - your card ("?");
    - the lower neighbour.

**3. Drag.**
- **Before touch:** the hand card is the Rush-sized raised piece; the rail is flat print.
- **During the drag.**
  - As soon as the card moves, it shrinks to a 56 px photo puck under the finger.
  - Once the finger passes x 200, the puck locks onto the rail horizontally (a magnet), and its height follows the
    finger 1:1. The chips part around it.
  - The stage shows the zoomed comparison. You don't need to see under your thumb: the stage is the magnifier, like
    the iOS text-cursor loupe.
  - A tick per gap.
- **Drop.** Let go on the rail. The puck seats itself, and on the stage your card flips and counts up between the two
  big neighbours, then gets its sticker. Letting go off the rail puts it back.
- **Single-pointer alternative.** Tap the card; the rail widens to 120 px with insertion bars at least 44 px tall; tap
  one.

**4. Direction.**
- The rail's caps and the colour ramp.
- On the stage, the card above is always the taller one.

**5. 15–20 tiles.** The best of the five: the whole line is always visible with no scrolling (661 px of rail / 20
tiles = 33 px each).

**6. The line at a glance.** As a minimap only. The satisfying "look at my line" moment moves to the end screen.

**7. References.**
- YouTube's seek-bar preview: a thumb on a thin bar, a big frame preview above it.
- The iOS Contacts A–Z index.
- Google Photos' fast-scroll handle with its date bubble.
- The iOS text-cursor loupe.

**8. Risks.**
- What you touch (a puck) is not what you look at (the stage). Attention is split; YouTube proves it can work, but
  for seeking, not for placing.
- The top of the right edge is the hardest one-thumb reach. Left-handed players need a mirrored layout (a setting).
- The line itself is visually small, which weakens the sense of building something.

### Concept 5: The Scale (a measuring ruler with true positions)

The game is called Skala.

**1. Pitch.** The board is a ruler. Every placed thing hangs at its true mark. Slide the new one up to where you think
it sits and let go; it drops to its real mark.

**2. Layout.**
- **Axis rule, 111–129:** `HEIGHT · METRES`.
- **The ruler.** A chunky black spine at x 183–207, from y 140 to 640, with a fixed per-deck scale (log for wide-range
  decks). Ticks at round values, labelled in 14 px Anton ("10", "100", "1,000").
- **Placed tiles.** Cards of 160×56 (a 48 px photo, a 13 px name, Anton at 24 px), hanging alternately left and right
  of the spine, each with a 2 px leader line to its exact mark. Cards slide off their mark when crowded; the leader
  line keeps the truth.
- **Hand, 650–800:** a card, 220×124.

**3. Drag.**
- **During the drag:** a 3 px "level line" in the category colour runs from the card to the spine. The spine shows
  your guess in Anton ("≈ 200 m"). The neighbouring cards above and below that level light up. This is the same order
  decision as the other concepts, with an estimate added.
- **Drop.** The card takes its place in order, then its leader line swings to its true mark while the number counts
  up. Right or wrong is still decided by order (does it fall between the two neighbours?).
  - Optional: a "bullseye" sticker within 10% (scope creep; ask him first).
- **Single-pointer alternative:** tap the card, then tap the ruler at a height.

**4. Direction.** A ruler, with numbers literally rising up the page. This is the most unmistakable direction of the
five.

**5. 15–20 tiles.** Two sides give 10 cards per side; crowding at similar values needs label placement (the hardest
part to build).

**6. The line at a glance.** As a chart with real gaps. You see that Everest towers over everything, which no ordered
list shows.

**7. References.**
- The doorframe height chart.
- A thermometer.
- Google Maps and Strava elevation profiles.
- Wavelength's dial, The Price Is Right's "closest wins", GeoGuessr's distance reveal.

**8. Risks.**
- It adds estimation to the task (more load, and a change to the mode he knows).
- Clumping when values are close (Tokyo 37M and Delhi 33M).
- The visual noise of leader lines.
- The scale reveals the deck's range.
- It needs a per-deck scale design (years, prices).

### Also considered, and dropped

- **Photo Wall**, the iOS home-screen grid where icons jiggle and reflow, with 3 to 4 columns of big squares. It has
  the biggest photos and a well-known reorder, but reading order doesn't mean "taller". "Between" is ambiguous at a
  row break, and right-to-left languages flip it.
- **Podium plus league table** (the IPL points table, Duolingo leagues). It has great drama when a new tile takes #1,
  but it is a numbered list, template C again.
- **Any horizontal row:** he rejected B, and long lines scroll sideways.
- **Tetris-style** (the card enters at the top): it moves the drop zone to the hardest reach.
- **Tap-only:** he wants drag kept.

---

## 3. Top two

**1. Card Table.**
- It fixes his actual complaint ("not intuitive to drag and drop") at the root. The piece in hand becomes a card you
  hold, the table opens when you lift it, and nothing else asks to be tapped. That is the most practised drag grammar
  on phones (Solitaire, Snap, Clash Royale).
- It keeps the vertical line, so direction stays natural.
- It meets every standing rule:
  - a photo on every tile (thumbnails, plus big photos where the decision is);
  - A's printed table with B's pieces;
  - labels, not sentences;
  - light paper.
- The whole line stays visible during a drag.
- It is a short step from today's code: `lift`, "pick up and part", gather → fisheye, the existing hysteresis, the
  tap/keyboard paths.

**2. The Reel.**
- The boldest change that is still familiar (iOS pickers).
- Every tick is a Rush-sized comparison, and he likes Rush.
- One drop target makes "where do I drop?" impossible to miss.
- Everything happens in the thumb zone.
- Length stops mattering.
- It is a real alternative on the "absolute versus relative" axis: in Card Table you move the card to the line; in the
  Reel the line comes to the card. Test both.

**Runner-up: Photo Bars.**
- The cheapest from today's strips, with the clearest direction and self-explaining wrong answers.
- Show it only as a moving prototype, because as a still it reads as the line he rejected.
- If he likes its reveal, port the grow-to-length bar and the broken staircase onto Card Table's bands.

**How to show him:** clickable prototypes with real photos, filmed as GIFs (a still can't show any of this). Show each
at 3 tiles and at 18 tiles. Quick test with five people and no demo:
- time to the first drag;
- the share who tap instead of drag;
- misdrops (dropped one gap off);
- whether they can say which way is "more" after one turn.

---

## 4. Five fixes that improve any concept

1. **Two materials.** The placed line is print: flat, on paper, black Anton numbers as layout. The piece in hand is the
   only object with a lip, a tilt, a shadow and an index corner. Never draw the hand as a full-width strip docked under
   a rule (the mini-player look).
2. **One verb on screen: drag.**
   - Remove the `+` gaps at rest, and stop them bouncing when the card is tapped.
   - The single-pointer alternative appears only when the card is tapped: insertion bars at least 44 px tall (WCAG
     2.5.7 dragging alternative; also clears 2.5.8's 24 px minimum target).
   - Keyboard as now.
   - Retire the coach sentence; the existing silent hand demo is enough.
3. **Density follows the count; focus follows the finger.**
   - Tiles fill the board at any n: one big card at n = 1, bands at n ≥ 10.
   - During a drag, the gap's two neighbours are at least 96 px with photo and Anton, and the far line compresses so
     everything stays visible (no blind auto-scroll).
   - Keep finger-to-gap mapping 1:1 near the slot; apply any reach help only to long travel. Use hysteresis and a tick
     per gap.
   - Lift instantly on touch (the hand is outside the scroller).
   - Keep the grab area above y 800 and the bottom safe-area inset; `touch-action: none` on the hand.
4. **Direction is geometry, attached to the line.**
   - End caps printed as labelled hairlines that move with the line's ends (not pinned to the board, not drawn as
     buttons).
   - Plus one encoding that needs no reading: the colour-ramp edge, bar length, or the descending Anton column.
   - "Up = more" in the motion too: numbers count upward, and the card climbs.
   - Same orientation in every category (more at the top).
5. **Every outcome reads at the tile, one thing at a time.**
   - Right: a count-up and a sticker on the tile.
   - Wrong: a ghost where you put it, the heart flying from the tile to the hearts, and the tile visibly travelling
     to its true place.
   - The fact never covers a gap (it rides the placed card's open photo, or a fixed caption spot).
   - The next card is dealt only after the reveal settles (about 700 ms).
   - Fix the "Missed before" sticker covering the name.
   - Hand label: name plus at most a 2 to 4 word tag ("Statue · Singapore"), never a sentence.

**Computers:**
- The hand sits to the right of the line at mid-height.
- Hover raises it; `cursor: grab` / `grabbing`.
- The fisheye and the reveal are unchanged.
- Arrows and Enter as today.
