# Round 29: Rank, five game concepts (game-designer consult)

Written 27 Nov 2026 for Skala's Rank mode. I looked at today's Rank (phone shots 30-33), Rush (24-25), the two rejected
redesigns (`mockups/round29/9-rank-direction.png`, `2-rank-drag-templates.png`) and today's drag code (`src/ui.js`
`wireTray`, `coachClassic`). No browser was opened.

**Evidence labels.** Two facts were checked by web search today: Wikitrivia starts you with three lives (hearts) and its
iOS app places cards by dragging them into the timeline ([Wikipedia](https://en.wikipedia.org/wiki/Wikitrivia),
[App Store](https://apps.apple.com/us/app/-/id1610932678)); Cardline Animals has you play a card from your hand into a line by
size, weight or lifespan ([Asmodee rules PDF](https://shop.asmodee.ca/img/product/description/EN-CARDLINE-ANIMALS-RULES.pdf)).
Every other game reference below is from my own knowledge of those games and was **not re-checked today**. All design
proposals are my judgement, untested with players.

**Words used below, one line each.** *Affordance*: a look that tells you what you can do with a thing before you touch it.
*Juice*: the extra motion, sound and vibration that make an action feel good. *Dock*: the tray at the bottom where the next
tile waits. *Detent*: a tiny click (sound or vibration) as you pass each possible spot, like a picker wheel. *Fisheye*:
things near your finger grow and things far away shrink. *Odometer roll*: digits spinning up and stopping, like a car's
milometer. *Anchor*: a tile placed for free at the start.

**His rulings these notes obey.** Keep drag and drop and make it obvious; familiar patterns from mainstream apps and
games; no tutorial text (one silent hand demo is fine); light theme; a photo on every tile; it must feel like a real,
thrilling game; "A's pages, B's game pieces" (newspaper pages with Anton numbers as layout; chunky, outlined, pressable
pieces, sticker verdicts, confetti only on a new best).

---

## 0. Why today's Rank does not invite a drag (what the screenshots show)

The drag itself is good engineering (the tile lifts 62 px above the finger, the road parts, the finger "reaches" further
than it travels, a hand demo exists). The problem is what the screen says before the first touch:

1. **The "+" circles teach tapping.** Two big "+" buttons sit above and below the first tile. A "+" means "tap to add" in
   every app. A player who taps one succeeds, so they never learn to drag. A tap on the tile even makes the "+" spaces
   bounce (`wireTray` comment), so the game itself points at the tap. This is the single biggest reason drag feels hidden.
2. **The next tile looks like a banner, not a game piece.** It sits under a hard black rule, full width, flat, with a line
   of description text, like a notification or an ad. It has the same shape as the placed tiles, so nothing says "this one
   is loose and yours to move".
3. **The first screen is a void.** One tile floats in the middle of ~900 px of white, with TALLEST and SHORTEST far away
   at the edges. There is no "table", no sense of a board you are building on.
4. **Direction is only words.** Two pills (TALLEST, SHORTEST). Nothing in the shape of the line says which end is bigger,
   so a player has to read to know.
5. **The fact bubble covers the board** (32: it sits over the next "+"; 31: over the gap). Learning interrupts the board.
6. **No physical feedback while dragging** that a player would notice in a still: no socket, no neighbours leaning away.
7. **The reveal is quiet.** A green or red outline and a corner badge. Compare Rush (25), where the right card glows,
   huge numbers appear on both photos and the next pair slides in: Rush feels like a game, Rank feels like a form.
8. **The placed line does not read at a glance.** All tiles are the same size and shape; order is only legible by reading
   each number.

Every concept below fixes all eight, each in its own way. Section C lists fixes that help any concept.

---

## 1. THE TOWER — "Bigger goes lower. Build it straight."

**Pitch.** Every tile is a block; you slot each new block into a tower where bigger blocks sit lower. A wrong block sticks
out, the tower wobbles, and three wobbles bring it down.

**Metaphor and why it fits any category.** A stacking toy, a pile of boxes, a stack of plates: everyone on earth knows the
big one goes at the bottom. Width is a neutral stand-in for "more" of anything (height, price, followers, runs, calories,
age), so it never needs the category's own picture. For birth years the deck's "more" word decides ("older" = wider, as
Rush already asks "Which is older?"). Each block's **width is its value** on the deck's scale (log scale when the biggest
is more than ~20 times the smallest, as for heights, populations, followers, prices; plain scale for years and ratings;
widths held between 50% and 100% of the board so the top block is still a usable photo strip). A correct tower is
therefore always a pyramid; a wrong block always makes a ledge or overhang. **The error is physical before it is
announced.**

**Phone layout (375 x 740 visible; at 320 px everything scales by 0.85).**
- 0-52 px: top bar like Rush's (close, category, settings).
- 52-84: meter row: three hearts on the left, "4 in a row" on the right (the Round 28 meter-row standard).
- 84-100: hairline rule labelled with the category icon **small** and the word for the small end ("SHORTEST").
- 100-600: the tower, centred, standing on a thick black **ground rule** at ~600 labelled with the category icon **big**
  and "TALLEST". Blocks are photo strips with B's chunky outline and lip: name on the left (white on the photo, as today),
  value in Anton on the right. Block height 44 px with up to 11 blocks, shrinking to 26 px at 20 blocks (20 x 26 = 520).
- 610-720: the dock, a lit panel (B's answer panels) in the thumb zone. The new block rests on it slightly tilted (2-3 deg),
  full photo, name, a "?" sticker where the number will be. No rule line between dock and ground, just the panel.

**The drag.**
- Grab: the block in the dock. It already looks different from the tower: tilted, a deeper drop shadow, and it bobs every
  few seconds when idle (a 4 px rise and settle). Placed blocks sit flat on their lips. Loose versus fixed is visible.
- Moving: the block rides above the finger (today's 62 px lift). Only its **height** matters (today's `pointRung` logic
  already maps finger height to a gap), so the player can never drop it "nowhere". While over the tower, the block is
  drawn at the width halfway between its two would-be neighbours, with **dashed side edges** (width unknown).
- Landing spot: the tower **parts** at the seam nearest the block: everything above it lifts (like pushing a block back
  into a Jenga tower), and the two neighbours tip a few degrees away. A detent tick (sound plus light vibration) as it
  passes each seam.
- Before the first touch: the idle bob, the tilt, the dock panel's glow, and a game that **starts with two anchors**
  (a wide base and a narrow top), so the open space between them is visibly "a gap to fill". The once-only hand demo pushes
  a ghost block into that gap. No "+" anywhere.
- Release anywhere above the dock drops into the open seam; release on the dock puts it back, no penalty.

**Direction without reading.** The silhouette. A pyramid is wide at the bottom; nobody needs a label to see that the
widest block is the biggest. The small icon at the top and big icon at the ground repeat it (the volume-slider pattern:
small speaker, big speaker). Note this **flips today's order** (biggest was at the top); the shape makes that safe.

**The drop (juice).**
1. The block slides in (120 ms), the tower settles on it with a squash (blocks above compress 4% and spring back).
2. The "?" odometer-rolls to the value (300-400 ms, ticks while rolling) while the dashed edges **spring out or in to the
   true width**. This is the suspense beat: you watch the edges move toward the neighbours'.
3. **Right:** edges stop inside the line of the pyramid, a solid "thock" (wood/stone), a short rising chime whose pitch
   steps up one note per right in a row (the Peggle/Candy Crush cascade), a sticker tick slapped on at a slight angle,
   light double-tap vibration. The in-a-row number pops.
4. **Wrong:** the block overhangs its neighbour (exaggerate it to at least 12 px even if the real difference is tiny),
   the tower **leans and creaks** (2 deg per life lost, staying leaned), a heart cracks off, heavy vibration. After a
   400 ms hold so the player sees the flaw, the block is pulled out sideways and pushed into its true seam with the value
   showing; a faint outline stays at the wrong seam for 600 ms.
5. **Game over (third wrong):** the tower topples and the blocks tumble off screen, then the end screen. Dramatic, and it
   turns the last mistake into a show rather than a dead stop.
6. New best: confetti from the top of the tower as the block that beats it locks in.

**15-20 tiles.** The whole tower always fits without scrolling (blocks compress from 44 to 26 px). While dragging, a
**fisheye**: the four blocks nearest the open seam expand to 40 px so their photos and numbers are readable; the rest stay
thin. At 26 px a block still shows its photo as a texture, its name in 11 px and its number in Anton 16 px.

**Borrows from.** Jenga (the tension of a leaning tower, pushing a block in), Stack by Ketchapp and Tower Bloxx (a tower
that grows, a satisfying lock-in thud), children's ring stackers (big at the bottom), Tetris (the settle), Wikitrivia's
three hearts. People already know: big goes under small; a leaning tower means trouble; a fall means game over.

**Risks and fixes.**
- "Tallest at the bottom" may feel odd on Height decks for players used to today's Rank. Fix: the two anchors and the
  silhouette make it obvious in the first second; watch for upside-down first drops in testing.
- Top blocks are narrower (50% of the board = ~170 px at 375, ~145 px at 320): long names truncate. Fix: name in 2 lines
  at 11 px on narrow blocks; full name in the dock and on long-press.
- Near-equal values give near-equal widths, so a correct tower can look like a straight column on hard levels. That is
  honest (they are close); the Anton numbers carry the order.
- Toppling must not feel cruel. Keep it short (under 900 ms) and skippable with a tap.
- Reduced motion: no lean, no topple; a simple fade and colour.

---

## 2. TOP 20 — "Rearrange it like your home screen."

**Pitch.** The run is a numbered chart of photo squares, #1 to #20, printed on the page in giant Anton numerals. The new
tile jiggles in the dock like an app in edit mode; you drag it into the grid and the others slide over to make room.

**Metaphor and why it fits any category.** A "Top 20" chart: Netflix's Top 10 row with its huge numerals, music charts,
cricket rankings. "#1" means "the most" in every culture and every category, so the board itself says the direction. The
grid is the only layout that fits 20 tiles with big photos on a phone without scrolling.

**Phone layout (375 x 740).**
- 0-84: top bar and meter row, as in concept 1.
- 84-100: hairline rule labelled "TALLEST" with the big category icon, sitting above the #1 slot (top left).
- 100-570: the grid. Slot numerals are printed on the page in Anton (A's "numbers as layout"), poking out behind each
  tile's top-left corner the way Netflix's numerals sit behind posters. The grid **gets denser as the run grows**, the way
  a photo gallery changes density when you pinch:
  - 2-4 tiles: 2 columns, 164 px squares (near Rush-sized photos);
  - 5-9 tiles: 3 columns, 106 px;
  - 10-20 tiles: 4 columns, 78 px (at 320 px wide: 64 px).
  Each tile: photo, value in Anton on the photo's lower edge (white with dark outline, as today), name on a white label
  under the square in 11-12 px, one line, like an app icon label.
- 590-720: the dock, a lit panel like a phone's app dock. The new tile is a 96 px square, tilted, **jiggling** (the iOS
  edit-mode wiggle), with a "?" sticker. After each drop the fact for that tile shows here for ~1.5 s before the next tile
  deals in, so facts never cover the board.

**The drag.**
- Grab: the jiggling tile. To every phone user a wiggling icon means "you can move me". Placed tiles are still.
- Moving: the tile lifts (scale 1.08, bigger shadow, tilts with the drag's speed like a Trello card) and rides above the
  finger. Over the grid, the nearest gap **in reading order** opens: every tile from that slot onward slides one slot
  forward, wrapping from the end of a row to the start of the next, exactly the home-screen reflow. The opened slot shows a
  dashed socket with its numeral ("4"). Detent tick on each change.
- Release anywhere over the grid drops into the socket; release on the dock cancels.
- Before the first touch: the jiggle, the two anchors (#1 big, #2 small, far apart), and the hand demo dragging a ghost
  into the slot between them. No "+" anywhere.

**Direction without reading.** The numerals ("1" is the most), the big icon at the #1 corner, the two anchors' values.
Add one more cue: tile frames get **heavier toward #1** (outline 4 px at #1 down to 2 px at the last), so the top-left of
the grid looks weightier. This is the concept's weakest point (see risks).

**The drop (juice).**
1. The tile drops into the socket with a squish (0.94 then 1.0) and the dock's panel dims.
2. Odometer roll of the value (300-400 ms).
3. **Right:** a green ring pulse round the square, sticker tick, rising chime (pitch climbs with the streak), light
   vibration. The numerals of the slots after it flash once in sequence, left to right, like a chart updating.
4. **Wrong:** the iOS wrong-passcode **shake** (three quick side-to-side moves, known to every iPhone user), heart cracks,
   heavy vibration; then the tile flies across the grid to its true slot while the tiles between slide back (the reflow
   in reverse). The flight length shows how far off it was. A ghost outline stays at the wrong slot for 600 ms.
5. New best: confetti from the #1 corner.

**15-20 tiles.** Fits without scrolling (4 columns x 5 rows x ~100 px with label = ~500 px). The density steps are
animated, so the board visibly "fills up" as the run grows, which is itself a sense of progress. Beyond 20 (rare), go to 5
columns or let the grid scroll with auto-scroll at the top and bottom edge while dragging (the home screen's own trick).

**Borrows from.** iOS and Android home-screen rearranging (jiggle, lift, reflow; the most-used drag on any phone),
Netflix Top 10 numerals, Duolingo's word bank (tiles that flow like words in a sentence), Google Photos' density steps,
the iOS passcode shake. People already know: jiggling means movable; the others slide over to make room; #1 is the top.

**Risks and fixes.**
- **Reading order is a weaker direction cue than shape.** Players may not instantly see that slot 8 (end of row 2) is
  "bigger" than slot 9 (start of row 3). Fix: numerals, the heavier frames toward #1, anchors, and values always shown.
  Test this first.
- The gap at a row break is ambiguous (end of one row or start of the next is the same insertion). Fix: show the socket
  wherever the finger is; both positions mean the same slot.
- 78 px squares (64 px at 320 wide) cut names. Fix: name under the square like app labels, full name on long-press and in
  the dock; the photo carries recognition.
- Many tiles sliding at once can look busy. Fix: only tiles after the gap move; 180 ms ease-out with a 15 ms stagger.
- Could read as an app launcher rather than a game. Fix: B's chunky outlined squares with lips, stickers, the colour
  climb, the jiggle; it must look like game pieces on newsprint, not icons.

---

## 3. THE HAND — "Hold your cards in order, like Rummy."

**Pitch.** Each new tile is a card dealt face-up on the table; you pull it down into the hand of cards you are holding,
which you keep sorted from small to big, left to right, with each card's number in its corner like a playing card.

**Metaphor and why it fits any category.** Sorting your hand is what every card player does without being told, and in
India the 13-card Indian Rummy hand (RummyCircle, Junglee Rummy, Teen Patti apps) is one of the most played phone games.
A playing card's corner index is exactly "the number of this thing", which suits any category. This is the physical
version of Timeline, Hitster and Cardline, games built on placing a card into a line by year or size.

**How this differs from the rejected "hand of cards" (B).** B put a small row of placed cards at the top, a big empty
middle, and a face-down deck at the bottom. Here the **placed cards are the hand**, held big in the thumb zone; the
**new card is face-up and large** on the table above, photo first like a Rush card; and you pull it toward yourself,
the natural "take a card" gesture.

**Phone layout (375 x 740).**
- 0-84: top bar and meter row.
- 84-420: the table. The new card is dealt from a small pile at the left and flips face up in the middle: 200 x 266 px
  (3:4 portrait, like Rush), photo, name label, and a playing-card corner index showing "?" in Anton. Slightly rotated.
- 420-436: hairline rule with the small category icon at the left end and the big one at the right end.
- 440-700: the hand: placed cards, 96 x 128 px, fanned in a shallow arc that **rises toward the right** (the "more" end
  sits higher), overlapping. Each card's top-left corner index shows its value in Anton, stacked over two lines when long
  ("8,849" over "m").

**The drag.**
- Grab: the card on the table. A dealt card on a table is the most "pick me up" object in games; it also breathes gently.
- Moving: as the card comes down over the hand, the hand **spreads under the finger** (Balatro, Hearthstone): the cards
  near the finger lift and fan out to show their full faces so you can compare photos; a gap opens and follows the finger
  left and right. Detent tick per gap.
- Release over the hand drops it in; release on the table puts it back.
- Before the first touch: the deal animation each turn, two cards already in hand (anchors), the hand demo pulling a ghost
  card between them.

**Direction without reading.** Card players sort low to high, left to right; the corner numbers climb; the arc rises to
the right; small icon left, big icon right. Weaker than a shape (you still have to see two numbers).

**The drop (juice).** The card snaps into the hand with a card "snap" sound; the corner "?" flips to the number. Right:
the whole hand does a quick ripple (each card bumps in turn, Balatro's satisfying jiggle), rising chime. Wrong: the card
pops up out of the hand, shakes, and slides along the fan to its true place; heart cracks. Next card deals in immediately
(the deal sound is part of the rhythm).

**15-20 tiles.** The weak spot. At 20 cards in a 343 px hand, each card shows a 13 px strip: too thin for its number.
Options: (a) the fan spreads under the finger only while dragging (numbers readable where you are working, not
elsewhere); (b) the hand scrolls sideways with momentum past 12 cards; (c) group the hand into fives with small gaps, like
Rummy sets. None makes the whole order readable at a glance at 20.

**Borrows from.** Indian Rummy and Teen Patti apps (sorting a hand by dragging), Balatro (dragging cards to reorder a hand
is core to its loop), Hearthstone and Marvel Snap (hand spreads under the finger), Timeline, Hitster, Cardline,
Wikitrivia's app. People already know: you sort your hand; cards are dragged; the corner shows the number.

**Risks and fixes.**
- He rejected a card-hand idea once; it may read as "B again". Fix: show it only if the big face-up table card and the
  hand-in-the-thumb-zone make it look clearly different; otherwise drop it.
- 15-20 cards do not fit legibly (above).
- Half the screen is one card's photo: lovely early, but the line itself gets less space as the run grows.

---

## 4. THE CLIMB — "Slot each photo into the road up the board."

**Pitch.** The run is a chain of round photo tokens on a winding road printed up the page like a Snakes and Ladders
board. You drop the new token onto the road; the chain parts to let it in, Zuma-style. Wrong tokens pop out and roll along
the road to where they belong.

**Metaphor and why it fits any category.** A board-game track that climbs: Snakes and Ladders (Saanp Seedi), Ludo, the
Candy Crush level map. Up the road means more, for any number. The road also doubles as the **progress track**: the
chain's head climbs past the Bronze (5), Silver (10) and Gold (15) marks painted on the road, so the board you build and
the medal you are chasing are the same picture.

**Phone layout (375 x 740).**
- 0-84: top bar and meter row.
- 84-600: the board. A thick, black-edged road snakes up in five lanes (left to right, then right to left, as on a Snakes
  and Ladders board), with painted chevrons pointing up the road. A small category icon on a start pad at the bottom left;
  a flag with the big icon at the top. Medal marks painted on the road at the 5th, 10th and 15th positions. Tokens are round
  photo coins with B's outline and lip, **growing along the road** from 56 px to 68 px, each with a small value plate under
  it in Anton. The chain packs from the start pad upward, so empty road above it shows how far there is to climb.
- 610-720: the start pad in the thumb zone: the new token at 88 px, bobbing, with a "?" plate and its name.

**The drag.**
- Grab: the bobbing token on the start pad.
- Moving: the token rides above the finger; the finger's spot is projected onto the road, and the chain **parts along the
  road** at the nearest gap (tokens on either side slide back and forward along the curve). The gap glows as a socket on
  the road. Detent tick per gap.
- Release anywhere over the board drops it into the socket; release on the pad cancels.
- Before the first touch: the road (a road is made to have things on it), the bobbing token, two anchors on the road, the
  hand demo.

**Direction without reading.** The road climbs, the chevrons point up, tokens grow toward the top, start pad small icon,
finish flag big icon. Strong.

**The drop (juice).** The token rolls into the socket and the chain closes with a "clack" (Zuma's chain sound). Plate
odometer-rolls to the value. Right: a bump ripples along the whole chain with a run of rising notes, and the chain head
inches up the road. Wrong: the token hops off the road, spins, and **rolls along the road** to its true spot, the chain
parting there to take it; the length of the roll is the size of the miss. Passing a medal mark: the mark lights and rings.

**15-20 tiles.** Fits with no scrolling: five lanes of ~300 px = ~1,500 px of road; 20 tokens at 72 px spacing = 1,440 px.

**Borrows from.** Snakes and Ladders and Ludo King (boards everyone in India grew up on), Candy Crush's map (the road
climbs as you progress), Zuma and Luxor (a ball pushed into a chain; the chain parting and closing is one of casual
gaming's most satisfying motions). People already know: a road goes somewhere; up the board is further; a chain makes
room.

**Risks and fixes.**
- A snaking road is harder to read in order than a straight line, and lanes that sit above each other are not neighbours
  in order. Fix: a thick continuous road, chevrons, and a light-to-dark ink gradient along the road.
- Round crops cut tall landmarks and full-body photos badly; 56-68 px is small. Fix: show names only on the newest token
  and on long-press; the photo crop rules need care per deck.
- The most work to build: a curved path, positions along it, and gap-finding along a curve.
- Two metaphors at once (board game plus chain) may feel like "novel for its own sake". Keep only the road look and the
  chain's parting motion; no shooting, no matching.

---

## 5. BAR RACE — "Drop it in and watch its bar race to its number."

**Pitch.** The run is a live bar chart, longest bar at the top. The new tile arrives with an empty bar; you drag it into
the chart; on release the bar grows while its number counts up, and if it grows past its neighbour, it overtakes it, the
way bars swap places in a bar chart race.

**Metaphor and why it fits any category.** A sorted bar chart is the world's standard picture of "these things by a
number". Indian TV shows it on every election counting day and every cricket match (Manhattan charts); YouTube bar chart
race videos ("Most popular websites 1996-2019") are watched by millions. Bar length works for any unit.

**Phone layout (375 x 740).**
- 0-84: top bar and meter row.
- 84-100: hairline rule with the big icon and "TALLEST" at the left (the top of the chart is the most).
- 100-600: the chart. Each row: a 40 px photo square at the left (B's outline), then a bar from x = 64 whose length is
  the value on the deck's scale (log or plain, as in concept 1), the name inside the bar, and the value in Anton at the
  bar's tip. Rows 48 px tall up to 10 rows, compressing to 26 px at 20.
- 610-720: the dock. The new tile is a row-shaped piece: a big 72 px photo, its name, and an **empty dashed bar** with "?"
  at its tip, shimmering, "a bar waiting to be filled".

**The drag.**
- Grab: the dock piece. Vertical movement only matters; the rows part to open a gap (today's road behaviour). The two
  neighbour bars light up at their tips so the comparison is "is mine longer than this one and shorter than that one?"
- Detent tick per gap; release anywhere over the chart drops it; release on the dock cancels.
- Before the first touch: the dashed empty bar (it obviously belongs among the full bars), two anchors forming a wedge,
  the hand demo.

**Direction without reading.** The longest bar is on top and the chart is a wedge. Nobody needs a label.

**The drop (juice), this concept's whole point.** The bar **grows** from zero over ~600 ms (fast start, slowing as it
nears its length) while the number counts up at its tip. The player watches it approach the neighbour's tip: will it stop
in time? That is the fairground high striker (the hammer game) and The Higher Lower Game's count-up in one beat. Right:
it stops between its neighbours, "clunk", the bar flashes, sticker, rising chime. Wrong: it **keeps growing past** the
bar above and the rows **swap with the overtaking slide** of a bar chart race (or it stops short and drops below the bar
under it), heart cracks. A new biggest-ever value makes the whole chart **rescale** (every bar shrinks to make room), a
"broke the chart" moment.

**15-20 tiles.** Rows compress to fit (20 x 26 px = 520 px); while dragging, the four rows nearest the gap expand to 44 px
(fisheye). At 26 px the photo is a 24 px thumb; the bar and the number still read.

**Borrows from.** Bar chart race videos (Flourish's template), election counting-day bars on Indian news channels,
cricket Manhattans, Spotify Wrapped's top lists, the fairground high striker, The Higher Lower Game's count-up.

**Risks and fixes.**
- **It is still a vertical line.** He said "the line is not enough"; he may see this as a restyled list. That is the main
  reason it is not in my top 2 on its own. Its reveal should be borrowed (see Top 2).
- Photos are small (40 px, 24 px when full). Fix: the dock shows the new tile's photo big; on the reveal the photo flashes
  large for a moment.
- On a log scale, close values give near-equal bars. Honest, but the numbers must carry those rows.
- Years: "a longer bar for a later year" reads oddly. Fix: per deck, bar length follows the deck's "more" word (older =
  longer).

---

## Considered and dropped

- **Number line / measuring tape (true positions on a scale).** Dropping a tile near one neighbour and then watching it
  slide a long way to its true value looks like a miss even when the order was right. It wants closeness scoring, which
  changes the mode's rules.
- **Skyline drop (move along the top, release, it falls; Suika Game, Connect Four).** The best one-axis control in casual
  games, but 20 buildings side by side do not fit a portrait phone. Its control idea is already in concepts 1 and 5 (only
  one direction matters, release anywhere drops into the open gap).
- **Higher or lower swipes (binary steps).** Turns Rank into Rush and removes drag and drop.
- **Tier list (TierMaker rows).** Groups things into bands, not an order; that is the Groups mode.
- **KBC money ladder.** It is today's vertical line with prize labels.

---

## Top 2

### 1st: THE TOWER
- **It is a game, not a list.** Tension builds visibly (the lean stays), the third mistake is a collapse, and every right
  block makes the structure more yours. This answers "thrilling" and "feel like a real game" more directly than any other.
- **Direction is the shape.** The pyramid says "bigger goes lower" with no words, from the first screen (two anchors).
- **A mistake is visible as physics before it is announced** (an overhang), which teaches the rule without text: the
  player feels why it was wrong.
- **Drag is hard to get wrong:** one direction matters, release anywhere drops into the open seam, the piece in the dock
  is visibly loose.
- **Fits 20 blocks without scrolling** and keeps a photo on every block.
- **Cheapest of the strong ideas to build:** today's vertical road, finger-height-to-gap mapping, lift and parting all
  carry over. New work: value widths, the dock styling, the lean, the topple, the reveal.
- **Fits the look:** chunky outlined blocks with lips are B's pieces; the ground rule and labelled hairline are A's page.

### 2nd: TOP 20
- **The most familiar drag on any phone.** Every smartphone user has dragged a jiggling app between others and watched
  them slide over. That directly answers his first complaint ("not intuitive to drag and drop").
- **The whole run in view with the biggest photos** (164 px early, 78 px at 20), and the grid fills up as you play.
- **The best fit for "A's pages":** giant Anton slot numerals printed on the page as the layout itself.
- Weaker than the Tower on direction (reading order) and on the drama of the reveal, so it needs the cues in section C.

**If he wants one design that does both:** the Tower's board with **Bar Race's reveal** (the block's edges grow out to its
true width while the number counts up, so the "will it stop in time?" beat happens on every drop). That is already how
concept 1 is written; it is the strongest single combination in these notes.

**How to choose fast:** a clickable phone prototype of the Tower and Top 20 (no data changes needed), then five people
who have never played, no instructions. Measure: seconds to first drag (target under 5 s without the hand demo), how many
try to tap instead, how many place the first tile at the wrong end, and whether they say "again" after game over.

---

## C. Improvements for ANY concept

**Make the drag obvious before the first touch**
1. **Remove the "+" buttons.** They teach tapping. Keep tap-and-keyboard placement only as an accessibility path (arrow
   keys plus Enter, as today), not as visible buttons. A tap on the piece should make it **hop toward the board and
   back** ("I go over there"), never highlight tap targets.
2. **Loose versus fixed.** The piece in the dock is tilted 2-3 deg, has a deeper shadow, and idles (bob or jiggle) after
   ~2 s untouched; placed pieces sit flat on their lips and never move by themselves.
3. **Short, thumb-zone travel.** The dock sits in the bottom 20% of the screen, joined to the board (no hard rule
   between them), and the nearest landing spot is within one thumb movement.
4. **Instant lift on touch:** scale up ~6-8%, shadow grows, tilt follows drag speed, a light tick vibration. Keep riding
   above the finger so the thumb never hides the photo.
5. **The board answers the drag:** it opens a real gap the size of the piece, neighbours lean away, a detent tick per gap.
   Release anywhere over the board drops into the open gap; release over the dock cancels without penalty.
6. **Start with two anchors**, one obviously big and one obviously small, both famous. The first screen then shows a
   board with a gap to fill instead of one tile in a white void, and it shows direction before any reading.
7. **Keep the silent hand demo** (`coachClassic`), now aimed at the gap between the anchors.

**Make direction unmistakable**
8. **Size encodes "more"** (width, length, token size, frame weight), so the line's shape shows the order.
9. **Small icon at the small end, big icon at the big end** (the volume and brightness slider pattern), next to the one
   word already used (TALLEST, SHORTEST). Single words are labels, not tutorial text.

**Make the line read at a glance**
10. **Numbers in the same place on every tile**, in Anton, lower-case units ("182 m", Round 28's R1), never wrapping.
11. **Ink darkens toward the "more" end** (frame or plate colour from light to dark along the line).
12. **The newest tile is marked** for one turn; tiles you got wrong keep a small red corner tick so the line also tells
    the story of your run.

**Make the reveal a moment**
13. **Odometer roll** of the number, 300-450 ms with ticks, stopping with a click. Never longer: Rank is self-paced and
    players will be doing this 20 times.
14. **Streak pitch:** the "right" chime steps up a note for each right in a row (Peggle, Candy Crush), resetting on a
    miss. Cheap, and it makes a run feel like it is building.
15. **Wrong is slow enough to learn from:** a known "no" motion (shake), a 300-400 ms hold so the player sees where it
    went, then the move to its true spot with a ghost outline left behind.
16. **Haptics in three weights:** light tick (gap change), medium (lock), heavy double (wrong). The phone apps can do all
    three; the web gets Android vibration only.
17. **Facts out of the way:** show the fact in the dock between turns (1.5 s, or tap the tile for it), never over the
    board.

**Make the climb felt**
18. **Level steps are beats:** when the colour moves (teal to purple to crimson), give it a short sweep across the board
    and a sound, like Tetris's level-up. Today the colour change is not visible in the screenshots at all.
19. **The thing you built is the trophy.** End screen and share card show your finished tower, chart or board as the hero
    picture (your run, not a stock photo of the last tile), the way Wordle's grid is the share.

**Desktop and accessibility.** Same drag with the mouse; arrow keys move the open gap, Enter drops. Reduced-motion: no
lean, topple, reflow or roll; fades and colour only.
