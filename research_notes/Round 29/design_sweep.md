# Round 29, E2: design sweep (uniformity across ways and pages)

27 Nov 2026. Read-only audit of the live Round 28 build from the captures in `test/out/audit/{phone,phone-more,desktop,desktop-more}`
(phone 390x844 at 2x, computer 1440x900), the code in `src/`, and the approved Card Table prototype
(`mockups/round29/rank-prototype/src.html`, `20-rank-right-drop.gif`, mockups 16 and 19) plus the first port (`src/table.css`).

**Priority.** HIGH = a screen that survives Round 29 (History, You, Settings, Friends and its extras, end screens, review,
album, medals, sheets, link landings, Quiz, Rush incl. Rush ∞ (= today's Survival HUD), dark mode, other languages).
HIGH(Q) = a Fastest Finger / Spot / Quiz defect that the new Quiz frame must not carry over. MED = a pattern that carries
into the new structure. LOW = a screen being replaced (Rank road, poster home, topic pages, levels).

**Capture gaps (not app defects, recapture before sign-off):** `phone-more/01-history-game-review`, `02-review-row-open`
show Friends; `07-past-puzzles` and `08-medal-rules` (phone) show You. The same on desktop-more 01, 02, 07. So the Review
opened from History, Past puzzles and the medal rules sheet are not audited. Two frames are mid-animation
(`25-rush-right`, `41-fastest-locked`); treated as a motion finding only (D27).

---------------------------------------------------------------------------------------------------------------------------

## 1. Design-system inventory (what the screens use today)

### 1.1 Top of the screen

| Screen family | Left | Title | Right | Measured | Code |
|---|---|---|---|---|---|
| Tab pages: History, Friends, You | nothing | Inter 28/32 800 | Friends: add-person 40 grey circle; You: gear 40 grey circle; History: none | title at x16 y18; dateline 30 tall under it (2 px ink top rule, 1 px bottom, week squares 12) | `.ru-top`, `.ru-page-title`, `.ru-folio` look.css:21-31; `.ru-iconbtn` picture.css:444 |
| Play home | SKALA mark 28 + wordmark Anton 26 | — | flag 32 + streak pill 32 (black) | dateline under | look.css:41-48 |
| Sub-pages: All topics, topic, Streak, Settings, Review, Album, Medals, Your bests, Call it, Know me, Room | back = 40 grey circle | Inter 28/32 800 | nothing | back at x16 y18; no dateline | `pageHead()` ui.js:728, `.ru-round` look.css:113 |
| Sheets: Language, category, today, Play with friends, game Settings | (category: 56 thumb) | Inter 24/28 800 left | close X 38 grey circle | grabber 44x5 | `.ru-sheet .x` more.css:203, `.ru-psheet .hd` look.css:240-243 |
| First-time demo sheets | — | **Anton 30 caps, centred** | **no close** | grabber only | modes.js:199-205, `.ru-dtitle` picture.css:552 |
| Games (Rush, Survival, Fastest, Spot, Quiz, challenge links) | X key 40, r14, 2.5 ink outline, 3 px lip | thumb 34 r10 outlined + name 18/800 | gear key 40 | **Rush family: top 8, X at x8, gear 12 from right. Quiz family: top 18, X at x24, gear 28 from right.** Content edge is 16. | `xHead()` more.js:124; look.css:265-271; more.css:144, 169; rankup.css:383 |
| Rank road | X key + blue icon tile + name; hearts and "0 in a row" on line 2; no HUD card | 18/800 | gear | desktop: X and gear stacked in a side rail, title under | look.css:561-567 |
| Card Table prototype / port | X key 40 **r12** on the climb colour | thumb 32 white-bordered, name 17/800 white | prototype: sound key; port: gear | hearts, best and run in a text strip `.ru-ctstrip` (no HUD card) | src.html:26-40; table.css:16-40 |
| End panel | none | photo kicker pill ("RUSH · HEIGHT", 28 tall, outlined) | none (Home is a button) | sheet r28 over a blurred game | `endPanel` more.js:150-182; Rank's own: ui.js:3505-3525 |
| Streak moment | none | — | — | Continue white key at the bottom | flame.css, look.css:549-552 |

### 1.2 Buttons (heights measured on the phone captures)

| Kind | Look | Height | Where | Code |
|---|---|---|---|---|
| Page primary (A) | ink pill, flat, r999 | **52** | category sheet Play (21), Review Play again (29), Today Play (white, 52) | picture.css:64-65, look.css:82, 250 |
| — | ink pill, flat | **54** | Call it "Next: your call" (p-more 10), Know me "Make my quiz" (11) | base `.ru-btn` |
| — | ink pill, flat | **58** | Play with friends "Send invite" (61) | `.ru-sheetgo` more.css:224 |
| — | ink pill, flat | **62** | Room "Start" (p-more 12) | friends.js room page |
| Game primary (B) | ink key r18, 5 px black lip, 18/800 | **56 + 5** | Next, Check, end Play again, demo Play, Survival Next | look.css:340 |
| Game secondary (B) | white key r16, 2.5 outline, 3 px lip | 46 + 3 | end Challenge / Review / Home | look.css:382 |
| Moment key | white key r18, grey lip | 56 + 5 | streak moment Continue | look.css:552 |
| Page secondary (A) | grey pill, flat | 48 | Play with a friend, Make your own call, Invite more friends, See all categories, cookie Reject/Accept | `.ru-btn` |
| Small pills | ink 40 / grey 40 | 40 | Past puzzles "Play" (desktop), "Practise N", History "Share" | look.css:99 |
| Fake key | ink rectangle r14, 3 lip | ~40 | demo "Check" (69) | look.css:498 |
| Text links | violet caps 12/700 "SEE ALL"; violet 15/700 "Change", "Lock my call ›", "Nudge"; underlined ink "Add an option", "Report", "Privacy" | — | — | `.ru-seeall-link` look.css:36 |
| Icon buttons (same job, 6 versions) | grey circle 40 `.ru-round`; 40 `.ru-iconbtn` #F4F4F5; 38 `.ru-sheet .x`; 40 `.ru-detail-x`; game key 40 r14; climb key 40 r12 | | | look.css:113; picture.css:444; more.css:203; rankup.css:586; look.css:265; table.css:16 |

**Selected state, five ways:** (a) violet segmented, white text (sheet difficulty, Sound, friend Mode) `.ru-seg`, `.ru-pslvls`;
(b) grey track with a white thumb (History Games/To practise full width; You and Medals Easy/Medium/Hard hugging) `.ru-ntabs`,
`.ru-minilevels`; (c) ink-filled chips (History All/Solo/With friends, Review All/Missed) `.ru-hfilter`; (d) **white chip on
a white page** (Know me lists) `.ru-filters` rankup.css:243; (e) option cards with a violet ring and tint (sheet ways)
`.ru-psway`. Toggles violet.

### 1.3 Type
- Words: page title 28/32 800; sheet title 24/28 800; game name 18/800 (22 desktop); rows 16-17/600-700; meta 13/500 #5F5F66;
  overline 12/16 700 caps +0.08em.
- Game questions: Anton caps in three sizes (Rush/Survival ≈40 px caps "WHICH IS TALLER?", Fastest ≈32 `clamp(26,8cqw,36)`
  picture.css:264, Quiz ≈30 `clamp(24,7.6cqw,32)` picture.css:367) and **Spot in Inter 800 sentence case 19-24 with a
  rotated number sticker** look.css:454-455.
- Question grammar varies: "WHICH IS TALLER?", "TALLEST FIRST", "HEIGHT?", "TALLEST?", "Which are over 50 m?".
- Numbers in Anton nearly everywhere (HUD 34, end 80, You stats 36, bests 28, History 24, week 30, head-to-head 26,
  streak 88, topic 40/64). **Exceptions:** Review summary "9 right" and Right/Missed/Best run (Inter, 29-rush-review);
  "Album 30 of 77" (Inter); Rank's "Placed 0 of 8" (desktop). Your bests values are Anton only by accident (D9).
- Section labels, four styles: overline + hairline to the edge (Home TOPICS, Friends, Settings, sheet MODE) `.ru-label`,
  `.ru-pslabel`; overline with the rule **under** it (History TODAY/YESTERDAY) look.css:128; overline with **no** rule
  (BADGES in its card, THIS WEEK, YOUR BESTS); **sentence-case 16/700** ("Mode", "Category", "Difficulty", "Sound") in the
  friends sheet and game Settings sheet (`setting()` friends.js:93-96).

### 1.4 Surfaces and pieces
- A (pages): white page; hairline rows 1 px #E7E7EA; ink rules; surface card r16 with a 1 px inset hairline (Streak stats,
  medal box, badges, album cards, practise cards, medals wrapper); ink hero r24 (Today, Streak, Call it leaderboard);
  colour tiles r16 (topics, Friends games); photo tiles r12 (categories); grey wells #F1F1F3 (end panel marks, fact,
  other-way row).
- B (games): HUD card r20 2.5 + 4 lip; Rush cards r20 3 + 6; plates r14 2.5 + 3; Quiz hero r22 3 + 6; answers r18 2.5 + 4;
  FF strips r20 3 + 5; Spot tiles r18 2.5 + 5; end photo r22 3 + 5; plaque r22 3 + 6; medal track r18 2.5 + 3.
  Prototype cards r14 2.5, no lip; hand r16 3 + 6. **Radii in use: 9, 10, 12, 14, 16, 18, 20, 22, 24, 28, 999.**
- Inputs, three styles: grey filled flat (friends sheet name); white with a soft drop shadow (Call it, Know me);
  native date-time field unstyled ("dd/mm/yyyy, --:-- --").
- HUD, three versions in Round 29: Rush/Quiz HUD card (`.ru-xstrip` + meter); old Rank inline; Card Table text strip
  `.ru-ctstrip`.

### 1.5 Verdicts (the same job, six vehicles)
Rush: tick/cross coin on the card + card ring, "−5 s"/"+3 s" stickers on the clock, "3 in a row" sticker. Fastest:
"Perfect · 1.0 s" pill sticker under the title. Spot: red "1 of 4 · 2 wrong" sticker under the question. Quiz: green/red
verdict bar + a plain fact paragraph. Survival: an outlined miss card with Next. Rank: corner badge + a fact bubble.

### 1.6 Colour
Purple #5B3DF5 is meant for selected/on/progress (ROUND28 A4) but is also link text (SEE ALL, Change, Lock my call, Nudge),
the eyebrow "TODAY'S PUZZLE" and the review "You" chip. Greens: #12B76A, #0F9A55, #0B7A4B, #12A150. Reds: #E5484D,
#D63339, #CF2F35, #B4232A. One-off yellow banner #FFD23F ("Your friend got 14"). Call it tags (Films red, Football green,
Cricket teal) do not match the topic colours (Football is blue on its tile).

### 1.7 Icons, five families
Line icons 2-2.6 px (tabs, back, chevrons, gear, X); duotone filled mode icons (only in the category sheet); white
category glyphs on colour (topic tiles, category art, medal tiles); 3D-ish illustrations (Friends tiles, streak flame,
freeze); circular flag images. ROUND28 A6 asks for one interface set.

### 1.8 Spacing
Phone edge 16 (games' header 8 or 24, D18; Your bests ~55, D9). Desktop: 240 sidebar + 48, page column 1040; game column
760 (Rush, Quiz, FF, Spot), Rank three columns, Card Table 560; end panel 520.

### 1.9 Same job, done differently (the list to collapse)
1. Way out: back circle (pages), 38 X circle (sheets), 40 X key r14 (games), r12 (climb), nothing (demo sheet; end panel relies on Home).
2. Primary action: 52 / 54 / 58 / 62 flat, 56+5 key.
3. Selected state: five styles (1.2).
4. Section label: four styles (1.3).
5. Score words: "0 right" (Rush, Quiz), "0 perfect" (FF), "Score 0" (Spot), "Ergebnis: 0" (German Spot), "0 in a row" (Rank).
6. Verdicts: six vehicles (1.5).
7. Question type: Anton caps in three sizes vs Inter with a sticker.
8. End screens: plaque-on-photo + other way at the bottom (Rush, Quiz, FF, Spot) vs centred number + other way above the actions (Rank).
9. Result phrase per way across screens: Spot "4 of 20" (end), "of 20" (You), "4 of 4 groups" (History).
10. Friend's score banner on a challenge landing: Rush yes, Fastest no.
11. Tab bar on sub-pages: shown on Medals, Your bests, Call it, Know me, Review-from-History; hidden on All topics, topic, Streak, Settings, Album, Past puzzles, Review-from-end, Room.
12. Inputs: three styles. 13. Links: violet vs underlined ink. 14. Grey icon buttons: four classes.
15. Topic tile sub-line: Home "STARS, OSCARS" vs All topics "CATEGORIES".
16. HUD: card vs inline vs strip.

---------------------------------------------------------------------------------------------------------------------------

## 2. Defects, screen by screen

`p/` = phone, `pm/` = phone-more, `d/` = desktop, `dm/` = desktop-more.

### 2.1 Off-screen, overlapping, cut-off (what he named)

| # | Image | Problem | Likely code | Pri |
|---|---|---|---|---|
| D1 | p/44-48, pm/21-de-groups | Spot's Check/Next key runs off the bottom: its top is at y796, 48 of 61 px visible; in German only ~20 px ("Prüf…"). | `.ru-spgrid { flex: 1 0 auto; min-height: min(62vh, 470px) }` picture.css:476 cannot shrink; `.ru-ffnext` 64 + 12 picture.css:426; `.ru-x` padding more.css:12 | HIGH(Q) |
| D2 | p/44-48, pm/21 | Spot tile names clipped mid-word with no ellipsis: "Kangchenjung", "Michelangelo'", "Kangchendzör", "Kilimandschar" (the CSS comment says "never cut"). 113 px tiles are too narrow for 14 px names. | `.ru-sptile .nm` look.css:570 + `fitName` | HIGH(Q) |
| D3 | pm/21-de-groups | German Spot question wraps; the number sticker drops to line 2, its top edge hits the descender of "liegen", "m?" dangles after it. | `.ru-spq h1 .ru-n { font-size: 1.9em; rotate: -4deg; inline-block }` look.css:455 | HIGH(Q) |
| D4 | p/41, 42; d/41 | Fastest's "Perfect · 1.0 s" sticker text is clipped at the bottom: the box is 26 tall including a 3 px border, the line-height is 26. | `.ru-ffverdict { height: 26px; line-height: 26px }` picture.css:407 + border look.css:425 | HIGH(Q) |
| D5 | p/33-rank-end | End panel taller than the screen: Challenge / Review / Home cut by the bottom edge; the panel scrolls inside with no hint. | Rank's own builder ui.js:3505-3525; `.ru-panel { max-height: calc(100% - 24px); overflow-y: auto }` rankup.css:548 | HIGH (Card Table end) |
| D6 | p/29-rush-review, d/29 | The sticky "Play again" floats over the list with no backdrop: rows show above and below it (a "You" pill peeks over it). | `.ru-rvbar { position: sticky }` more.css:931 | HIGH |
| D7 | pm/05-medals | Three-line category names ("Football clubs by year founded") overlap the bottom of their colour tile and touch the card edge. | medals page ui.js:1491, `.ru-case-item` look.css:532 | HIGH |
| D8 | d/34, 35, 36 | **Survival's HUD breaks on a computer:** the hearts half sits ~160 px left of the top half, outside the column. Rush ∞ (D2a, the new default) inherits this HUD. | `.ru .ru-survbar { margin: 2px 0 4px }` picture.css:232 kills the auto side margins every `.ru-x > *` gets (more.css:171; look.css:526's list lacks `.ru-survbar`) | HIGH |
| D9 | pm/06-bests, dm/06 | **Your bests is centred in a narrow column:** back at x≈47, rows indented ~55 px (computer: header at x700 while every page is at x326). Page state "bests" gives the page the class `.ru-bests`, which collides with You's card rule `.ru-bests { display: grid }`; `.ru-page-in { margin: 0 auto }` then shrink-wraps. | rankup.css:272 + `"ru-" + state` in `page()` ui.js:697 | HIGH |
| D10 | p/26, d/26 | "−5 s" sticker sits on the end of the clock track and the run pegs. | `.ru-minus { right: 72px; top: -8px }` look.css:297-298 | MED |
| D11 | p/31, 32; d/31, 32 | Rank's fact bubble covers the next drop slot (+); "Missed before" tag covers the tray card's name (31). | `.ru-bubble` more.css:95-107; tray in ui.js | LOW (lesson for Card Table: a fact never covers a drop target) |
| D12 | pm/15-today-link, p/73 | Rank's coach token covers the tray card's words. | ui.js coach | LOW |
| D13 | p/25, d/25, p/41 | A still frame mid-swap shows the outgoing pair over the incoming one (two plates' words on top of each other; a ghost card past the right edge); FF strips overlap while re-sorting. 180-220 ms, film it. | `.ru-x-pair.going { position: absolute; z-index: 5 }` picture.css:98 | LOW |
| D14 | pm/23-europe-first-visit | The cookie card floats over the topic tiles with no separation (tile edges show above it). | cookie banner, ui.js | MED |
| D15 | p/27 | The flame is cut by the top edge. | `.ru-moment` flame.css | LOW |

### 2.2 Missing or inconsistent way out

| # | Image | Problem | Likely code | Pri |
|---|---|---|---|---|
| D16 | p/67-69, d/67-69 | **First-time demo sheets have no X**, and backdrop tap and Escape do nothing (`overlay(panel, null, true)`): the only way out is Play. | modes.js:199-205; `overlay(…, stay)` ui.js:3958 | HIGH (demos carry into the Quiz kinds) |
| D17 | p/24-73 | Game header off the content edge and different per way: Rush family X at x8/top 8, gear 12 from the right; Quiz family X at x24/top 18, gear 28 from the right; the HUD under both is at 16. The header jumps 10 px between ways. | `.ru-x-tot { padding-top: 4px }` more.css:144; `.ru-x-tot .ru-xinfo { margin: 0 -4px 0 -8px }` more.css:169; `.ru-info { padding: 4px 12px 2px 8px }` rankup.css:383 | HIGH |
| D18 | all | Six implementations of the round icon button (1.2), two radii for the game key (r14 look.css:265, r12 table.css:16), 38 vs 40. | as listed | HIGH |
| D19 | pm/06-bests | Your bests is opened from You, but the tab bar marks History and Back goes to History. | `this.page("bests", "learned", [pageHead(…, () => this.notebook("games"))])` ui.js:2175 | HIGH |
| D20 | many | Tab bar shown on some sub-pages, hidden on others (1.9 #11); on a computer Settings marks You, on a phone it hides the bar. | 2nd argument of `this.page()` (ui.js:853, 872, 1251, 1594, 1764, 2323; more.js:953) | HIGH |
| D21 | p/28, 33, 43, 49, 55 | End panels have no X: Home is the exit, but it sits in a row of three equal keys. Acceptable if the rule says so (rule 4). | more.js:175 | MED |

### 2.3 One job, two looks (inside one way or across ways)

| # | Image | Problem | Likely code | Pri |
|---|---|---|---|---|
| D22 | p/33 vs 28, 43, 49, 55 | Two end layouts: Rank = big centred number, no plaque, "Rush · Height" row above Challenge/Review/Home; the rest = plaque on the photo, other-way row last. | ui.js:3505 vs more.js:150 `endPanel` | HIGH |
| D23 | p/29 | Review summary in Inter ("9 right", Right/Missed/Best run) while every other result is Anton; Play again is a flat 52 pill while the end panel's is the 56 key. | `.ru-rvhead` ui.js:2284; more.css:931-933 | HIGH |
| D24 | p/61 vs 21 | Two sheet grammars: friends sheet labels in sentence case 16/700 with no rule, segmented without sub-labels, Send invite 58; category sheet uses overline + rule, Play 52. Game Settings sheet (pm/24) has no section labels and puts How to play first (Settings page: last, under HELP). | `setting()` friends.js:93-96; `.ru-sheetgo` more.css:224; ui.js:3931 | HIGH |
| D25 | pm/11-knowme-make | The selected list chip ("Foods") is white on the white page while unselected chips are grey: it reads as unselected. History's chips use ink. | `.ru-filters button[aria-pressed="true"] { background: #FFFFFF }` rankup.css:243 | HIGH |
| D26 | p/56 vs 62, pm/05 | The same grey segmented control is full width in History and hugging in You and Medals; difficulty and Sound use the violet one. | `.ru-ntabs`, `.ru-minilevels` look.css:115-117 vs `.ru-seg` look.css:200-202 | MED |
| D27 | p/24-55 | Score words differ per way (1.9 #5); German Spot adds a colon. | modes.js:259, 433, 591; more.js:352 | HIGH(Q) |
| D28 | p/41, 47, 48, 53, 54, 25 | Four verdict vehicles in what becomes one Quiz (1.5). | look.css:317-320 (Rush), 424-428 (FF); picture.css:407 | HIGH(Q) |
| D29 | p/44 vs 37, 50 | Spot's question is Inter sentence case with a sticker; the others Anton caps in three sizes. | look.css:454; picture.css:264, 367 | HIGH(Q) |
| D30 | p/50-52, 70 vs 53, 54 | Quiz question screens leave the bottom 200 px blank, the reveal screens fill to the edge; the "HEIGHT?" kind puts the question at y430, the "TALLEST?" kind at y205: the question jumps 225 px between kinds. | `.ru-qzhero { height: clamp(150px, 24vh, 220px) }` picture.css:360; `.ru-qzopts.grid/.list` :373-374 | HIGH(Q) → §3 |
| D31 | p/37-40 | Fastest: a 50 px blank band between the title and the timer (the reserved verdict line); the full black timer reads as a heavy rule; strips stop 70 px short of the bottom. | `.ru-ffverdict` picture.css:407; `.ru-fflist` :412 | HIGH(Q) → §3 |
| D32 | p/36, d/36 | Survival's miss card shrinks the photo cards mid-game (455 → 360 tall) and is a third answer-sheet design. | `.ru-survmiss` look.css:336 | MED (Rush ∞) |
| D33 | p/56, 57 | History shows Spot as "4 of 4 groups"; its end says "4 of 20"; You says "of 20". | `if (x.m === "groups") return tx("{a} of {b} groups", …)` ui.js:2104; ui.js:1546 | HIGH |
| D34 | pm/13 vs 14 | Rush's challenge landing shows "Your friend got 14" (a flat yellow r16 banner, a one-off component); Fastest's landing has no friend score at all. | challenge landing, more.js / modes.js | HIGH |
| D35 | p/24-26, 34-36, 72; pm/13 | Rush card descriptions truncated on almost every card ("Half-lion, half-fish…", "Red sandstone tow…", "Fastest land anima…"); Quiz answers too ("Chenab Rail Brid…"). | `.ru-x-plate small { -webkit-line-clamp: 1 }` look.css:315; `.ru-qzopt.num .who { white-space: nowrap; text-overflow: ellipsis }` look.css:471 | HIGH |
| D36 | p/69 | The Spot demo shows a fake black "Check" key right above the real black Play: two black buttons, one dead; "Elizabeth Tower (Big Ben)" wraps to three lines over its photo. | modes.js:195 `.ck`; look.css:498 | MED(Q) |
| D37 | p/67-69 | Demo sheet title is Anton centred; every other sheet is Inter 24 left with an X. | `.ru-dtitle` picture.css:552 | HIGH |
| D38 | p/53 | Quiz fact as a bare paragraph under a B verdict bar; the end panel puts the fact in a grey well; Survival in an outlined card. | `.ru-qzsheet .fa` look.css:490 | MED(Q) |
| D39 | p/21-23 | The category sheet is the only place with duotone filled mode icons and an "Album" progress row; the "NEW" pill sits on the tile border. | `.ru-psway` picture.css:578-580 | LOW (shelves + 3 ways) |

### 2.4 Pages: empty, wrapping, alignment

| # | Image | Problem | Likely code | Pri |
|---|---|---|---|---|
| D40 | pm/06-bests | Three rows and 80 % blank (with D9's indent). | ui.js:2173-2185 | HIGH |
| D41 | pm/12-room-waiting, dm/12 | 330 px of blank between "Waiting for friends" and Start (computer: 200 px); Start is 62 tall; "Report" floats under. | room page friends.js:176/221 | HIGH |
| D42 | pm/11 | Page title "How well do you know me?" wraps to two lines at 28 px; the back circle drops to its middle. | party.js:42 `pageHead(tx("How well do you know me?"))` | HIGH |
| D43 | pm/10-callit-make | Inputs are white with drop shadows (a third field style); the native date-time field is unstyled; "Add an option" is an underlined link while other links are violet. | call-make party.js:313; `.ru-in` | HIGH |
| D44 | pm/09-callit-home | Violet text links; topic tags in colours that differ from the topic tiles. | party.js:237; `.ru-event` look.css:538 | MED |
| D45 | pm/04-album-lower, dm/03-04 | Album cards with no photo (Hyperion, Louvre Pyramid) show an empty white body; ROUND28 A7 asks for a designed fallback. | `.ru-albumcard` look.css:529; ui.js:1251 | HIGH |
| D46 | d/56-58 | History's This week column wraps "57% placed / right"; Share squeezes it. | `grid-template-columns: minmax(0,1fr) 320px` picture.css:603; `.ru-hweek` look.css:122-126 | HIGH |
| D47 | p/62, pm/07 | You's bests table: one "–" per row in a column of Anton numbers; for a new player the table is mostly dashes. (With three ways the rows change anyway.) | ui.js:1546 | MED |
| D48 | p/58 | "To practise" names are grey pills (they open the detail) in the same shape as filter chips and tags: three meanings, one look. | `.ru-ptile` look.css:545, more.css:891 | MED |
| D49 | p/56 vs 57 | History's day label: TODAY with no rule above the list on first screen, a rule under it after scroll; YESTERDAY rule under; every other label has the rule beside it. | `.ru-hday h3` look.css:128 | HIGH |
| D50 | p/01, 71; pm/16 | "K-" / "POP" splits across lines on the Music tile in English despite the U+2011 swap. | ui.js:838 | LOW |
| D51 | p/06 vs 01; p/08-20 | Topic tiles say "CATEGORIES" on All topics, examples on Home; topic band repeats "4 CATEGORIES" without the name; topics with 1-5 categories leave 50-75 % blank (Bollywood 1, K-pop 2); desktop topic pages fill a third of the column. | ui.js:838, 855 | LOW (collages + shelves) |
| D52 | p/30, 73; pm/15 | Rank's first screen: 200 px blank between TALLEST and the first slot. | Rank board | LOW |
| D53 | d/01-03 | Home on a computer: content ends at y≈400 of 900; nothing below. | picture.css:592-596 | LOW (shelves) |

### 2.5 Dark mode and German

| # | Image | Problem | Likely code | Pri |
|---|---|---|---|---|
| D54 | pm/17-dark-rush, dm/17 | **Every B piece loses its edge in dark:** outline and lip are #000 on a #111 page, so X/gear keys, the HUD card, card frames and the run pegs read as flat dark blobs; the "chunky outline" look disappears. | `.ru[data-theme="dark"] { --k-line: #000000; --k-lip: #000000 }` look.css:15 | HIGH |
| D55 | pm/18-dark-friends | "Played today" #0B7A4B on #111 ≈ 3.3:1 (fails 4.5:1 at 13 px); the "Play together" tile #34343B barely separates from the page; check violet links/SEE ALL on dark. | `.ru-fstate.done` look.css:159; `.g-together` look.css:147-148 | HIGH |
| D56 | pm/19-de-home | "EINWOHNERZAHL" fills the hero edge to edge (a longer word would overflow); topic lines half untranslated ("STARS, OSCARS", "RUNS"). | `.ru-tcard h3` look.css:75; i18n | MED (content sweep for the words) |
| D57 | pm/20-de-sheet | "Weniger bekannt" touches the violet pill's edges. | `.ru-pslvl` | LOW (levels go) |
| D58 | pm/21 | D1 + D2 + D3 together: the German Spot screen is the worst screen in the app. | — | HIGH(Q) |

---------------------------------------------------------------------------------------------------------------------------

## 3. The Quiz frame: one screen for all four kinds

**Goal (his words):** "uniformity in screens across all questions of quiz even though the questions are different" and
"some screens are empty some are not". **Principle:** every kind uses the same zones at the same y; the stage between the
question and the bottom is always filled edge to edge by the kind's pieces; the reveal uses one answer sheet of one height
for every kind. Two states only: **asking** and **answered**. The kind is told by the layout of the stage, never by
instruction text.

### 3.1 Zones on a 390 x 844 phone (CSS px; add `env(safe-area-inset-top/bottom)` to the first and last numbers)

Content width 358 (x16 to x374).

| Zone | Asking: y | Answered: y | Contents |
|---|---|---|---|
| Header | 8-56 (48) | same | X key 40x40 (r12, 2.5 ink outline, 3 px lip) at x16; thumb 32 r9 at x64; name Inter 17/22 800, one line, ellipsis before the gear; settings key 40 at x334 (right edge 374). Same in Rush and Card Table. |
| HUD card | 64-128 (60 card + 4 lip) | same | White card, r20, 2.5 outline, 4 lip. Row A (36): score "N right" (Anton 34 + Inter 14/700 grey label after it) left, "best N" pill 28 right. Row B (12): ten progress segments (each ≈29 wide, gap 4, r5, 2 px outline; now = purple 3 px outline, right green, wrong red). |
| Question | 140-212 (72) | same | Anton caps, centred, 30/34, two lines max; auto-fit 30 → 22 px; one line sits vertically centred in the 72. One grammar (rule 10 below). |
| Timer | 220-232 (12) | stays, shows the time used, then fades to 40 % | Track r999, 2 px outline, ink fill, red under 3 s. For "put in order" it breathes until the first tap. |
| Stage | **244-828 (584)** | **244-640 (396)** | The kind's pieces, filling the whole box (3.2). Bottom margin 16. |
| Answer sheet | — | **652-828 (176)** | Verdict bar 52 (r18, 2.5 outline, 4 lip; green RIGHT / red IT'S ⟨ANSWER⟩ / amber 2 OF 4 IN PLACE; Anton 24 caps; time chip right) + 10 + fact Inter 15/20, two lines max (40) + 13 + Next key 56 + 5 lip. Slides up 240 ms while the stage eases from 584 to 396 on one variable (`--stage-h`). |

Nothing else on the screen: no instruction line, no separate verdict sticker under the title, no reserved empty band.

### 3.2 How each kind fills the same stage (358 wide)

| Kind | Asking (358 x 584) | Answered (358 x 396) |
|---|---|---|
| **Four answers, numbers** ("HOW TALL IS BEN NEVIS?") | Photo 358 x 376 (r22, 3 outline, 6 lip, white name plate bottom-left 16/20 800) · 12 · answers 2x2, each **173 x 92** (r18, 2.5 outline, 4 lip; letter coin 26 left; number Anton 34; a hidden second line reserved for the "who") | Photo 358 x 212 with the value (Anton 56, ink stroke) bottom-right · 12 · answers 173 x 80 showing number + who (13/16, two lines max, never an ellipsis) |
| **Four answers, things** ("WHICH IS TALLEST?") | Four photo strips **358 x 137**, gap 12 (r18, 2.5 outline, 5 lip; letter coin 26 at x12; white name plate 17/22 800) | Strips 358 x 90, value Anton 32 right, tick/cross coin on the chosen and the right one |
| **Which is bigger** (two) | Recommended: two stacked landscape cards **358 x 286** (gap 12), "or" coin 48 on the seam; plate bottom-left (the Higher Lower Game's phone layout, a familiar pattern) | 358 x 192 each, value Anton 56 |
| **Put in order** (four) | Four strips 358 x 137 like "things"; a tap numbers the strip (purple coin 40); the 4th tap locks (no button) | Strips 358 x 90 re-sorted into the true order, value right, tick/cross per strip |
| **Tap all that fit** (≤6) | 2 columns x 3 rows, tiles **173 x 186** (r18, 2.5 outline, 5 lip; check circle 28 top-right; name 15/18 800 white with ink stroke, two lines in 157 px; "Kangchenjunga" fits); 4 tiles → 2x2 at 173 x 286 | Tiles 173 x 124, value Anton 26 above the name |

**Two choices to put to him (mockups first; both change a ruling or a mechanism):**
1. *Which is bigger:* side-by-side cards (his "two cards head to head" note, Rush today) at 173 x 584 are 0.30 wide-to-tall:
   photos crop badly. Stacked (above) fills the stage at a good photo shape. If he keeps side by side: cards 173 x 460
   centred, and the spare 124 px goes to a three-line question block; Rush should then match whichever he picks.
2. *Tap all that fit:* a Check key before answering would need the dock in this kind only (stage 244-755, 511 tall: the one
   kind whose stage differs by 73 px). Recommended instead: the count in the question ("WHICH 2 ARE OVER 50 M?"), the
   2nd tap locks, exactly like "put in order"'s 4th tap: no kind then has a button before answering.

### 3.3 Content limits that keep the frame (for the E1 content sweep)
Question ≤ 28 characters (two Anton lines at 30); every threshold and value with its unit; names on plates ≤ 24 characters
(else a short name field); fact ≤ 90 characters (two lines at 15 px in 358); answer numbers ≤ 8 characters ("3,776 m");
≤ 6 tiles. German runs ~30 % longer: test every kind in German at 390 and 320.

### 3.4 Other screens
- Short phones (height ≤ 740, e.g. 375 x 667): HUD one row 48 (score left, segments right), question one line (Anton 26,
  block 40). Stage 192-651 asking, 192-479 answered (sheet 160, fact one line). Strips become slim bands (thumb 40 + name +
  value, the prototype's compressed card).
- 320 wide: 2x2 answers keep 140 wide; numbers fit down to 24 (look.css:554-558 already does this for `.ru-qzopt.num`).
- Computer (≥ 900): one 560 column centred (the Card Table's width, table.css:37); zones identical; stage height =
  min(584, window − 292); "which is bigger" side by side (landscape screen), "tap all" 3 x 2.
- The climb (D3): the frame stands on the stage colour (teal → purple → crimson, `.ru-climbs` table.css:5); header words
  white, keys white with ink outline, HUD and pieces white and printed, timer track white. Same in Rush and Card Table.
- Dark: the same frame with light outlines (rule 17).

### 3.5 Rush and Card Table on the same skeleton
Rush: header and HUD identical (Row B = the clock bar for 60 s, three hearts for ∞), question zone identical, no timer
row, stage 224-828 (604), no answer sheet (speed: verdict coins on the cards, next pair at once; a miss in ∞ opens the
same answer sheet as the Quiz instead of `.ru-survmiss`). Card Table: same header; its strip (`.ru-ctstrip`) becomes the
same HUD card (Row A: "N in a row" + best; Row B: three hearts), or every way adopts the strip; one of the two, his pick.

---------------------------------------------------------------------------------------------------------------------------

## 4. Rules for uniformity (the style guide)

1. **Pages and pieces.** Pages (tabs, sub-pages, page sheets) are A: flat, hairline rows, rules, Inter words, Anton numbers.
   Anything in or over a game (game, its sheets, demo, end panel, answer sheet) is B: 2.5 ink outline and a lip that presses
   (3 px small, 4-5 medium, 6 large). Radii: 12 small, 18 medium, 22 large, 24 heroes, round. No other radii.
2. **Page header.** Tab pages: title Inter 28/32 800 at x16, dateline under it, actions right as 40 grey circles. Sub-pages:
   back = 40 grey circle at x16 y14, title beside it, one line (shorten the copy, never wrap). One class for the circle.
3. **Sheet header.** Grabber 44 x 5; title Inter 24/28 800 left; the same 40 grey circle X right. Every sheet, demos and
   pickers included. Backdrop tap and Escape close every sheet.
4. **A way out on every screen.** Back or X top-left on pages and games; X top-right on sheets; a screen without either
   (end panel, streak moment) has its exit as a labelled key in the bottom dock (Home, Continue).
5. **Game header.** X key 40 (r12, 2.5, 3 lip) at x16 y8; thumb 32; name 17/22 800; one settings key right edge at x374
   (sound lives in settings). Identical in Rush, Quiz and Card Table, aligned to the 16 px edge.
6. **Primary action.** One per screen. Pages and page sheets: ink pill 52 (r999, flat). Games and game overlays: ink key 56
   with a 5 px lip, r18. Full content width, docked 16 px above the bottom edge; never inside a scroll that can push it off
   screen. No 54, 58 or 62.
7. **Secondary actions.** Pages: grey pill 48. Games: white key 46 + 3 lip, 2.5 outline. Links: ink, 15/700, with › when
   they move you; never purple, never underlined inside the app.
8. **Selected = purple, one style per control.** Segmented: purple thumb, white words. Filter chips: ink fill. Option
   cards: purple ring + check. Toggles purple. The grey-and-white segmented control goes. Never white on white.
9. **Section label.** Overline Inter 12/16 700 caps +0.08em, then a 1 px hairline to the right edge (or to its link). Same in
   sheets and cards. No sentence-case labels, no rule under the label.
10. **Questions.** Anton caps, one size (30/34, fit to 22), centred in a 72 px block, one grammar: "WHICH IS TALLER?",
    "HOW TALL IS ⟨X⟩?", "TALLEST FIRST", "WHICH 2 ARE OVER 50 M?". Numbers in the question plain, with units; no sticker.
11. **Scores.** One phrase per way everywhere (HUD, end, History, You, share, challenge banner): Rush "N right", Quiz
    "N of 10", Rank "N in a row". Number in Anton, word after it, no colon, no "Score".
12. **Verdicts.** On the piece: green ring + tick coin, or red ring + cross coin and a shake, the right one green at the same
    moment. In Quiz and Rush ∞ misses: the one answer sheet (3.1). Stickers only for events (+3 s, −5 s, 3 in a row, New
    best, stage stamp), never for right/wrong.
13. **Fill, don't float.** A game stage fills from the question to the dock; no blank band over 24 px on a 390 x 844 screen
    in any state. A page with fewer than four items shows its next step (a suggestion or a designed empty state), not
    white space. Fixed zones keep the same y across kinds and states.
14. **Names and facts are never cut.** Two lines, fit down to 13 px, else a short name. No ellipsis on a description or a
    fact; if it cannot fit, it is not shown (or the content is shortened in the data).
15. **One field.** 52 tall, r12, grey well #F1F1F3, no border, no shadow, 16 px text, overline label above; date and time
    in the same field style.
16. **Tab bar.** Visible on every page reached from a tab (Settings, Album, Streak, Review, Your bests, topic pages too),
    marking the tab it was opened from; Back returns there. Hidden only in games, rooms, sheets and link landings.
17. **Dark.** Outlines, lips and rules must be ≥ 3:1 against the page (WCAG non-text): outlines #E4E4E7 on faces #232328, lips
    #3F3F46; text ≥ 4.5:1 (greens and purples get dark-mode tints). Dark only when chosen (his ruling).
18. **One icon set.** Line icons, 2 px stroke on a 24 grid, for the interface; category glyphs only in category art;
    illustrations only in heroes and empty states.
19. **Copy fits.** Titles one line at 390 (≈ 22 characters at 28 px); every screen checked at 320 and in German before it
    ships.
20. **Motion never overlaps.** No two pieces overlap in any frame longer than 120 ms; outgoing pieces leave under, not over.

### Where the fixes land in the Round 29 build list
- A4 Quiz: §3 (fixes D1-D4, D27-D31, D35-D38, D58).
- A3 Rush ∞: D8, D32, header D17, rule 12.
- A2 Card Table: same header and HUD (D17, D18, §3.5), end panel through `endPanel` (D5, D22).
- A8 End screens: one builder, fits 844 without scrolling (D5, D21, D22).
- C (Friends): D24, D25, D34, D41-D44, D55.
- D (You and History): D9, D19, D23, D33, D40, D46, D47, D49.
- E2 itself: rules 2-9, 15-17 as shared classes in look.css (one `.ru-round`, one sheet head, one label, one segmented,
  one chip, one field), then D16, D18, D20, D26, D54.
