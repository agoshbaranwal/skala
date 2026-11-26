# Skala design review: pages (Round 28)

Scope: phone (390×844, read at 2x) and computer (1440×900) screenshots in `test/out/audit/phone/` and `test/out/audit/desktop/`.
Pages covered: 01–03 Home, 04 Streak, 05 Language sheet, 06–07 All topics, 08–21 topic grids, 22–24 game-setup sheet,
54–56 History, 57–59 Friends (and its sheet), 60–62 You, 63–64 Settings, 69 first-time Home. Game screens (25–53, 65–68, 70–71)
are out of scope.

How it was checked: every PNG opened. Edges, gaps and letter heights were measured on the pixels (a Python script on the
PNGs). Phone sizes are given in **pt** (screenshot px ÷ 2). Computer sizes are in **px**. I read the CSS only to name the
fonts; nothing in the code was changed.

The short verdict: the owner is right. The ingredients are good (white page, black pills, photos, Anton). Nobody has set
the rules that hold them together. In the 36 screens I count **13 card styles, 4 ways to show "selected", 5 content widths
on the computer, 4 section-heading sizes, 5 ways to write a score, and 4 different left edges on one page (History)**. On
top of that, the theme's own promise ("numbers as big as posters, in Anton", written in `src/picture.css`) is kept in only
three places.

---

## A. System-level problems

### A1. Type scale and weights
**What's wrong.**
- Four sizes for one job: the section heading. Measured cap heights give "Topics" (01) about 21pt, "Bests and medals" (60)
  about 20pt, "Badges" (61) about 19pt, "Your friends" (57) and "App" (63) about 17pt.
- Labels on category tiles shrink to fit, so their size changes from tile to tile. On 10, "Spotify streams" is about 26pt and
  "Indian film songs on YouTube" about 22pt. The same happens on 08 ("Films by year" is bigger than the tiles beside it) and
  14 ("Airports of India" against "Hill stations and high places").
- Weights: page titles, tile titles and list titles all use 800–900 with tight letter spacing, so nothing stands out as the
  main thing. Topic tile titles also carry a dark text shadow (01, 06).
- Three typefaces are loaded: Inter, Anton and Rubik (`fonts/`; `rankup.css:12` still sets Rubik, and the share-card
  drawing in `more.js` uses it). Only two are needed.

**Rule to set.** Use four Inter styles and three Anton styles, and no others:

| Token | Font | Size/line | Use |
|---|---|---|---|
| Title | Inter 800 | 28/32, −0.02em | page title (one per page) |
| Heading | Inter 700 | 20/24 | section heading |
| Body | Inter 600 | 16/20 | list titles, tile labels, buttons |
| Meta | Inter 500 | 13/16, grey #5F5F66 | subtitles, times, counts |
| (Overline) | Inter 700 caps | 12/16, +0.06em | date groups only ("TODAY") |
| Display L | Anton | 64/64 | streak count, end-of-game score |
| Display M | Anton | 36/38 | today's puzzle name, topic page header |
| Display S | Anton | 24/28 | every stat, best, score and badge numeral |

On any one screen, use no more than three Inter sizes plus one Anton size. Tile labels are a fixed 15–16pt, at most 2 lines,
with no shrink-to-fit. Drop weight 900 and drop text shadows.

### A2. The display font (Anton)
**What's wrong.** The look this round was named for "bold numbers", but the big numbers are not in Anton. These are all
Inter Black: the streak "12" (04), the stats "72 · 774 · 74%" (60), the bests "16 · 19" (60), the History scores "9 of 10"
(54), the "Your bests" chips (54) and the streak pill (01). Anton appears only in the logo, "TODAY'S PUZZLE" /
"YOUTUBE SUBSCRIBERS" (01) and the badge numerals (61). It is also used for a **section label**: "TODAY'S PUZZLE" is about
32pt, almost as big as the puzzle name under it, so the two headlines fight (01, 69). Finally, the same title is set two
ways: ALL CAPS Anton on Home (01) and sentence-case Inter in the sheet (24).

**Rule.** Anton is for **numbers and the one hero name per screen**, nothing else. Every number the player is proud of
(streak, score, stats, bests, results, medal counts) uses Display S/M/L. Section labels stay in Inter. A puzzle or category
name is typeset the same way wherever it appears.

### A3. Spacing scale, section rhythm and left edges
**What's wrong.**
- **Left edges.** History (54) has page title 17pt, "This week" / "Your bests" 32pt, segmented control 16pt, chips 16pt,
  "TODAY" 18pt and row icons 28pt. You (60) has title 17pt, streak icon 35pt, "Bests and medals" 17pt, "Badges" 31pt and
  "Past puzzles" icon 34pt. Settings (63) has headings 16pt, row text 32pt, "Sound" 34.5pt and dividers starting at 16pt.
  Friends (58) has "Your games" row text at 32pt under a divider that starts at 16pt. Streak (04) has the hero at 16pt and
  "20 days" / "Next milestone" at about 31pt.
- **Computer right edges.** History (54d) ends at 1157 (chevron), 1164 (scores), 1166 (Share) and 1176 (tabs). You (60d)
  ends at 1157, 1160, 1162 and 1176.
- **Section gaps follow no pattern.**
  - Home (01): card→banner 19pt, banner→"TODAY'S PUZZLE" 21pt, puzzle→"Topics" 30pt. The new section starts as close as
    two related cards.
  - Streak (04): hero→stats 30pt, stats→milestone 45pt, milestone→calendar 60pt.
  - Sheet (22): 18 / 25 / 15 / 22 / 17 / 11pt between groups.
  - You (60): 50 / 15 / 35 / 50 / 50pt.

**Rule.**
- Spacing steps: **4 · 8 · 12 · 16 · 24 · 32 · 48** only.
- Page edge: 16pt on the phone, 24px inside the computer content column.
- **One left edge.** Page title, section headings, card edges and list-row icons all start at 16pt. Content inside a card
  starts at 16 + 16.
- Heading to its content: 12. Between sections: 32. Between groups inside a sheet: 24. Label to control: 8. Gap between grid
  tiles: 12.
- List rows: at least 56pt tall (64 with a picture), 12pt vertical padding, 12pt gap between picture and text.
- Corners: 12 (tiles, inputs, thumbnails), 16 (cards), 24 (sheets, hero), full round (pills).

### A4. Card styles: 13 exist, keep 4
**Inventory (with files).**
1. White card with border **and** shadow ("Your game", 01).
2. Peach tinted banner (streak, 01).
3. Black hero (today's puzzle, 01).
4. Solid-colour topic tile with a cropped white drawing (01, 06).
5. White card holding a glossy gradient icon square, label below (08, 10, 12, 20, 21).
6. Full-picture photo tile with the label on top (09, 11, 13–19).
7. Purple gradient hero with a 3D bottom lip (04).
8. Grey 3D tray with a lip (57).
9. Chunky 3D cards with lips, slightly rotated (57).
10. Outlined option card, with a 2pt black border when chosen (22).
11. Grey filled row ("Album" 22, "Category" 59, name input 59).
12. White search field with shadow and no border (06).
13. Row lists in three versions: no separators (54), hairline from 16pt (63), hairline with the text indented (58). Also
    3D medal coins (60).

**Rule. Keep four:**
- **Surface card**: white, 1px #E7E7EA border, 16pt corners, **no shadow**. Use it for lists, option cards and stat blocks.
- **Hero**: black, 24pt corners, one per screen. Use it for today's puzzle and the streak.
- **Colour tile**: solid topic colour, white title, drawing fully inside. Use it for topics and the friend game types.
- **Picture tile**: photo with a bottom fade, label inside, 12pt corners. Use it for every category.

Grey fill (#F4F4F5) is for controls only: inputs, segmented tracks and secondary buttons. Remove all 3D lips, tilts, drop
shadows, gradients and the peach banner.

### A5. Colour
**What's wrong.**
- Purple (#5B3DF5) has too many jobs: logo, links ("Change", "Nudge"), toggles, chosen difficulty, chosen sound, the "Your
  game" label, the "More topics" icons, the Album bar and the "TODAY'S PUZZLE" overline. Yellow marks the chosen filter chip
  (54), the "Play together" card (57) and the gold badge (61). Red marks NEW badges, the History count, the streak number in
  the header and wrong answers. Orange marks the streak flame, the milestone bar and played days.
- **14 topic colours** with near-pairs: Sports/Cricket green, Music/Football blue, Celebrities/Bollywood magenta,
  Games/K-pop purple (06–07). The colour tells the player nothing, and the near-pairs look like mistakes.
- Gradients sit on top of a flat theme: icon tiles (08, 10, 12), streak hero (04), milestone bar (04), Friends tray (57).

**Rule.**
- Ink #111 and white, plus three greys (#5F5F66 text, #E7E7EA lines, #F4F4F5 fills).
- **One accent, purple, meaning "selected / on / progress"** and nothing else.
- Status colours: green = right / played; red = wrong / delete / urgent only; streak orange = streak only.
- Gold / silver / bronze = medals only.
- 8 clearly different topic colours. Packs take their parent topic's colour.
- No gradients in the interface. Photos are the only rich colour.

### A6. Icons and pictures
**What's wrong.** Nine kinds of picture share the app:
1. Outline line icons (nav, Share, "More topics").
2. Two-tone purple/orange icons (mode cards, 22).
3. White symbols on gradient squares (category icons).
4. Large white drawings cut off by the tile edge (topics).
5. Glossy stickers with white outlines (flame and freeze 04, Friends cards 57).
6. 3D coins (60).
7. Emoji (👋 and the 🔥-style flame on 60).
8. Flags.
9. Photos.

Worse, **one category has different pictures on different screens**. Height is an Eiffel Tower photo in its grid (14) but a
blue building symbol in the sheet (22), History (54), You (60) and the friend sheet (59). Speed is an ISS photo (16) and an
orange speedometer everywhere else. Some category pictures are blank or wrong: ICC (01, 69) is a plain dark-red tile;
Population (14) is a red/grey block; Sugar (11) shows a chart of birds' eggs.

**Rule.**
- Interface: one outline icon set, 24pt, 1.75 stroke, ink or grey.
- Content: **one picture per category, used everywhere it appears** (grid tile, sheet header, History row, medals, friend
  game). A category with no photo gets a colour tile with its drawing, in the same frame.
- Topic drawings: 64pt, fully inside the tile with a 12pt margin, always in the same corner.
- Keep a single sticker, the streak flame. No emoji.

### A7. Buttons and controls
**What's wrong.**
- **Primary black pill comes in 5 heights**: Continue 46pt (01), Play now 54 (04), Play / Send invite 58 (22, 59),
  Practise 40 (56), Download 38px (63d).
- **Two round icon-button styles**: white with drop shadow (back 04–21, gear 60) and grey fill (close 05/22, "?" 04/60).
- **Four ways to show "selected"**: black 2pt border (mode cards 22), purple fill (difficulty 22, sound 63, friend mode
  59), white thumb on grey (History tabs 54, You difficulty 60), yellow fill (filter chips 54).
- **Difficulty in three versions**: purple with "Well known / Lesser known / Obscure" (22), purple without them (59), white
  thumb (60).
- Grey pills are used both for actions (Share, See all categories, Nudge) and for non-tappable labels (practise item chips,
  56).

**Rule.**
- Primary: black pill, 52pt (inline 40pt), Inter 700 17.
- Secondary: grey #F4F4F5 pill, same heights.
- Text button: purple, with a 44pt touch area.
- Icon button: 40pt grey circle, 20pt icon, no shadow.
- One segmented control (grey track, white thumb, ink text) for tabs, difficulty and sound.
- Filter chips: ink fill when chosen.
- Option cards: purple 2pt border plus a check.
- Toggles: purple.
- Non-tappable tags are never pills.

### A8. Empty space and density
**What's wrong.**
- Topic pages: tiles end at about 325pt of 844 on 08, 10, 11, 12, 18, 20 and 21 (60% of the phone blank). There is no
  header, no colour and no "play a mix" action, so the page looks unfinished.
- History: content starts 330pt down (39% of the screen) under a summary, a bests row, tabs and filter chips (54).
- Friends: the tray takes 0–990pt before any friend shows (57).
- You: badge grid of 5 columns at 390pt wide; labels collide (61).

**Rule.** Every page shows its main content in the first 40% of a phone screen. Short pages get a header band (topic
colour, drawing, count, one action) instead of leaving the blank below. Grids on the phone are 3 across for categories and
2 across for topics; badges are 4 across.

### A9. The computer layout
**What's wrong.**
- **Five content widths**: Home 640 (01d), History / You / Settings 680, All topics and grids 760 (06d, 08d), Streak 1024
  (04d), Friends 1040 (57d). So every tab change makes the page jump.
- On Home, the header buttons (flag, moon, streak) sit at the top **left** of the column (01d). On the phone they are on
  the right.
- Category grids use 5 tiles of 144px. About 70% of a 1440 screen is empty (08d–21d).
- Today's puzzle photos become 203×127 strips that cut off heads (01d).
- The sidebar has no divider, a stray 1px grey line runs across its top on Home only (01d, 69d), and the logo starts 10px
  left of the nav icons (01d).
- Scores sit 600px to the right of their names (54d).

**Rule.**
- Sidebar 240 with a 1px right border; logo lined up with the nav icons.
- Content column always **1040 max**, 48px from the sidebar.
- Home: two columns. Left 640: today's puzzle, then topics. Right 352: streak, continue, friends.
- History: list 640 + right column (this week, share).
- You: two columns.
- Category grid: 6 across. Topic grid: 4 across.
- Header buttons sit on the right of the page-title row.
- Sheets stay as centred 480 dialogs (these are fine).

### A10. Consistency between pages
- **Headers**: Home has logo + buttons; tabs have a big title; sub-pages have a back button + title; You has "Hi Asha 👋".
  Rule: tab pages get Title + up to 2 icon buttons on the right; sub-pages get a back icon + title in a 56pt row.
- **Same thing, different names**:
  - "Play with a friend" (01, 22) / "Play with friends" (59) / "Play together" (57)
  - "More topics" (02) / "All topics" (06)
  - "Movies" (01) for a page holding TV and anime (08)
  - "Food" vs "Food and drink" (11 file name)
  - "To practise" (54) / "notebook" (64)
  - "Bests" (54) / "Bests and medals" (60)
  - "tiles placed" and "placed right" (54, 60), which are internal words
  - "Album" (22, 61), never explained
- **The logo is broken on every page except Home**: the sidebar shows only a yellow bar (04d, 06d, 08d–21d, 54d–64d), and
  so does the app icon in Settings (63 phone and computer).

### A11. Copy patterns the owner dislikes
- **Sentences where a label belongs**:
  - History titles "Who finishes highest in the league?" and "Which film makes the most on its opening weekend?" (54, 55)
  - Friends cards (57)
  - The setup sheet line "To the tip; statues without pedestals" (22)
  - "In Safari, tap Share, then Add to Home Screen" (63)
  - "Show the fact after each tile" (63)
- **Lines that explain how the game works**:
  - "Drag and drop them into order"
  - "No clock: the third wrong answer ends it"
  - "Put four in order, fast"
  - "Sort 16 into four groups"
  - "One of four numbers is real" (22)
  - "Play live with friends. Highest score wins"
  - "Make your prediction. Find out which friend was right" (57)
- **NEW badges**: 11 badges on 10 categories (08 TV shows; 09/18 International cricket wickets; 14 Indian cities,
  Hill stations, How tall: India; 15 Brands from India, Indian landmarks; 17 Trains, Car and bike prices, Price in India),
  three in one row on 17. NEW also sits on **Rank** in the setup sheet (22–24), the oldest mode (Classic renamed).
  Rule: NEW for 14 days at most, no more than 2 on a screen, never on a mode the player has already played.
- **Emoji**: 👋 (60); an emoji-style 🔥 in You's streak row (60) next to the drawn flame elsewhere.
- **Word breaks**: "12-" / "day streak" (01); "streak" alone on its line (04 phone and computer); "years", "caffeine",
  "runs", "sales" alone on a line on topic tiles (01, 01d); "day" alone on its line (64).

---

## B. Page by page

Severity: **H** = the owner sees it at a glance or it reads as broken; **M** = untidy or confusing; **L** = polish.
"d" after a number means the computer screenshot.

### B1. Home (01–03, 69)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 01, 01d | Header buttons | Flag + moon + streak pill: three different controls next to the logo. Language and theme are set once and already in Settings (63). | M | Keep only the streak pill (later an avatar); remove flag and moon from the header. |
| 01d | Header button position | Buttons sit top-**left** of the column at x 516, with no title beside them; on the phone they are top-right. | M | Right-align them in a header row. |
| 01d, 69d | Sidebar | 1px grey line across the top of the sidebar on Home only; no divider between sidebar and content; logo x=22 vs nav icons x=32. | L | Remove the line; add a 1px right border; line the logo up at x=32. |
| 01 | "Your game / Worldwide box office / Continue" | "Your game" doesn't say which mode or how far along. Border + shadow + purple label = three treatments. Continue (46pt black) shouts louder than the day's Play. | H | Make it a plain row: category picture · "Worldwide box office" · "Rank · round 4 of 10" · Continue (secondary). Place it under today's puzzle. |
| 01 | Streak banner | "12-" / "day streak" break; peach is a fourth surface colour; repeats the header pill. | H | One line inside the hero: "2 h left to keep your 12-day streak". Drop the banner. |
| 01, 69 | "TODAY'S PUZZLE" | Section label in Anton about 32pt, as loud as the puzzle name; only 21pt above it (looks attached to the banner); straight apostrophe. | M | Label as an overline (12pt caps) or Heading 20; 32pt above; curly ’. |
| 01, 69 | ICC tile | No picture: a plain dark-red tile beside two photos. Looks broken. | H | Picture or designed fallback (monogram on grey); leave picture-less items out of the preview. |
| 01 | "?" squares on tiles | Meaning unclear (hidden number?). Three white squares add noise. | M | Remove, or show "???" in Anton under the name. |
| 01 | Middle photo | Ariana Grande's dark background melts into the black card, so the gaps look like 12pt and 6pt. | L | Thin light border on the tiles, or a #1C1C1E card instead of pure black. |
| 01d | Puzzle tiles | Short wide 203×127 tiles cut heads (Ariana, Mark Rober's cap); 10px card padding; title nearly touching the tiles. | M | Computer: photos left, name + Play right; 24px padding; 3:4 photos. |
| 01 | "Most subscribers → Fewest subscribers" | "subscribers" twice; the second half is grey (low contrast). | L | "Most → fewest", both in white. |
| 01, 02, 69 | Topic tiles | Titles not level across a row: "Movies" sits 16pt above "Sports" because its subtitle wraps; same for "Food"; one word alone on the last line ("years", "caffeine"). | H | Title fixed at the top-left; subtitle one line ("Box office, years"). |
| 01, 02 | Topic drawings | Popcorn, ball, headphones and burger cut off by the tile's top and right edges. | M | Drawing 64pt inside the tile, 12pt margin. |
| 01d | Topic tiles 4-up | 12px subtitles wrap on all four tiles ("Transfers, goals, / runs"). | M | No subtitle on computer tiles, or wider tiles. |
| 02 | "More topics" / "Play with a friend" list | A fifth card style. "More topics" here vs "All topics" on the page it opens. "Play with a friend" repeats the Friends tab and the sheet button. | M | "See all" link on the right of the Topics heading; remove "Play with a friend" from Home. |
| 01 | Topic naming | "Movies" holds TV shows and anime (08); "Sports" vs the separate Cricket and Football packs. | M | "Film & TV"; packs inside their topic (see C1). |
| 69 | Streak pill "0" | A new player is shown a zero streak with a grey flame. | M | Hide the pill until the streak is 1. |
| 01–69 | Tab bar History badge | Red "17" (15 on the computer) counts practise items: a red alert for something that isn't urgent, on every screen. | M | No count; at most a small dot when new items arrive. |

### B2. Streak (04)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 04d (and all non-Home computer pages) | Logo | Only the yellow bar shows; the purple square and white bars are missing. | H | Fix the logo (likely an SVG id clash when the logo appears twice); check every page. |
| 04 | Back button | White circle with drop shadow; close buttons elsewhere are grey circles. | L | One 40pt grey icon button. |
| 04, 04d | Hero | Purple gradient + 3D bottom lip, a style used only here and on Friends. Flame sticker crowds the top of "12". | M | Flat hero (black or plain purple), no lip, 16pt under the flame. |
| 04, 04d | "12 day streak" + "Less than 2 hours left to keep your 12-day streak" | Says 12 twice, hyphen on one and not the other, "streak" alone on its own line (phone and computer). | H | "12" + "day streak"; second line "2 hours left today". |
| 04 | "12" | Inter Black, not Anton: the biggest number in the app ignores the theme. | M | Display L Anton. |
| 04 | Stats row | "20 days / Longest streak" (text) vs freeze icon + "×2" badge (picture) vs "?" floating top-right. Labels 8pt off each other; block at 31pt while the hero is at 16pt. | H | Two equal cells: "20" / "Longest streak", "2" / "Freezes", same type; "?" becomes a "How freezes work" link below. |
| 04 | Rhythm | Hero→stats 30pt, stats→milestone 45, milestone→calendar 60. | M | 32 between sections. |
| 04 | Milestone bar | Orange gradient; the fill (22%) counts from the last milestone, not from zero, which isn't said. | L | Flat streak orange; "12 of 30". |
| 04d | Calendar | Weekday letters about 12px right of the date column centres (M sits between 2 and 3). | M | Header and dates on the same 7 columns. |
| 04d | Layout | 1024 wide, unlike every other page. Left hero ends at y 551 while the right column runs to 700. | M | 1040 template; hero and stats in the left column, calendar right, matching heights. |
| 04d | "Evening reminder" | Same toggle in Settings (64). | L | Keep it here; Settings links to it. |

### B3. Language sheet (05)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 05, 05d | Flag circles | Japan and Korea have a grey ring; Indonesia doesn't, so its white half disappears. | L | 1px ring on every flag. |
| 05 | Title "Language" | Fine. Only sheet whose title matches the Heading size; others differ (22 has no title, 59 is larger). | L | One sheet-title style (Heading 20 or Title 28). |
| 05 | Rows | Clean; 48pt rows, check on the chosen one. Good model for other lists. | – | Keep. |

### B4. All topics (06–07)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 06 | Search field | White with shadow and no border: a third input style (59 uses grey fill). | M | Grey-fill input, 44pt, 12pt corners. |
| 06, 06d | "Mix of every topic" | Floating row: icon at 34pt while tiles start at 16; chevron 24pt inside the tile edge. | M | Make it the first tile ("Mix", striped colour), or a surface card on the grid edges. |
| 06, 07 | Tile colours | 14 colours with near-pairs (Sports/Cricket green, Music/Football blue, Celebrities/Bollywood magenta, Games/K-pop purple). | H | 8 distinct topic colours; packs take the parent colour. |
| 06, 07 | Duplicate topics | Sports (13) already contains every Cricket and Football category; Bollywood and K-pop repeat Movies, Music and Celebrities categories. | H | Packs become filters/sections inside the parent topic, or a labelled "Packs" row. |
| 06 | "Everyday things" | Two-line title sits higher than "Science" beside it. | L | Top-aligned titles. |
| 06, 07 | Drawings | Science = paw print (that's animals); K-pop star ≈ Celebrities star; Cricket drawing reads as a shovel; all cut by the tile edges. | M | Redraw: flask/atom, mic for K-pop, bat-and-ball; contained. |
| 06 | Tile titles | Inter Black with a text shadow. | L | Inter 800, no shadow. |
| 06d | Grid | 4 across in a 760 column; last row has 2 orphans. | M | 1040 column; 4 or 7 across so rows fill. |

### B5. Topic grids (08–21)
Common to all topic grids:

| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 09, 15, 19, 20, 21 | Tile design | Two designs in one grid: photo tiles (white label on the picture, left) and icon tiles (gradient square on a white card, black label below, centred). | H | One picture tile; no-photo categories get a colour tile with the label in the same place. |
| all phone | Label size | Shrink-to-fit changes the size per tile (10: 26pt vs 22pt; 08, 14 same). | H | Fixed Body 15–16pt, at most 2 lines. |
| 08, 09, 10, 14, 15, 19, 20 | 3-line labels | "Indian box office, worldwide", "TV shows by number of episodes", "Indian film songs on YouTube", "Football clubs by year founded", "Indian landmarks by year", "Hill stations and high places" run to the tile bottom (about 8pt left). | H | Shorter names: "India box office", "TV episodes", "Film songs", "Clubs by founding", "Landmarks (India)", "Hill stations". |
| 08, 10, 12 | Icon-tile labels | Centred vertically, so a 1-line label ("Game sales", "Films by year") sits lower than 2-line neighbours. | M | Top-align labels. |
| 08–21 | Page body | Grid, then blank: no topic colour, no drawing, no count, no "Play a mix of Movies". | M | Header band in the topic colour + drawing + "6 categories" + "Play a mix". |
| 08, 10, 12, 20, 21 | Icon squares | Shiny top-left highlight; the only gradients in the grids. | M | Flat, or photos. |
| 11, 15, 16, 17 | Labels on pale photos | "Total time to make" (noodles on white), "Calories" (grey), "Inventions by year" (white), "Price in India" (white AirPods), "Melting point" (silver) are hard to read. | H | Stronger bottom fade (0→70% black over the lower half) on every photo. |
| 11, 15, 17 | Photo edges | White-background photos have no visible tile edge. | L | 1px inner line, 8% black. |
| 14 vs 22/54/60 | Category picture | Height = Eiffel Tower photo here, building symbol everywhere else; Speed = ISS (16) vs speedometer. | H | One picture per category everywhere (A6). |
| 08d–21d | Computer grid | 144px tiles, 5 across, 13px labels; about 70% of the screen empty. | M | 6 across at about 160px in a 1040 column; 15px labels. |
| 08, 09, 14, 15, 17, 18 | NEW | 11 badges; 3 in one row on 17. | M | 14-day limit, at most 2 per screen. |

Per page:

| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 08 | Page name | "Movies" holds TV shows and anime. | M | "Film & TV". |
| 08 | Icons | Two TV symbols (TV shows, Anime) and a film reel, all purple: 3 purples of 6. | L | Photos. |
| 09 | Mix | 11 photos + 2 icon tiles (Men's World Cup goals, All-time Olympic medals); a single tile alone on the last row. | M | Photos for both. |
| 09, 18 | "IPL runs" photo | Player in an Australia shirt for an IPL category. | L | Picture check. |
| 11 | Pictures | "Sugar" = antique chart of birds' eggs; "Water footprint" = corn; "Calories" = oil bottle. The pictures don't say the category. | M | Sugar cubes, a glass of water, a plate. |
| 11 | Page name | "Food" vs topic "Food and drink". | L | One name. |
| 12 | Pokémon base stats | Only black symbol (sword) among white ones. | L | Picture or white symbol. |
| 13 | "Net worth" | Only black-and-white photo. | L | Colour photo. |
| 14 | "Population" | No photo: a red/grey block that looks like a flag scrap. | H | Picture (crowd / city). |
| 14 | "Hill stations and high places" | Label runs into Hindi signs in the photo. | M | Calmer photo + fade. |
| 14 | Names | "Height", "Height above sea", "How tall: India" can't be told apart; the colon reads oddly. | M | "Tallest structures", "Highest places", "Tallest in India". |
| 15 | "Year founded" | Founded what? Photo is a plain building. "Books by year" is the only icon tile. | M | "Companies by founding"; book photo. |
| 16 | Page name / label | Page "Science", file "nature-and-science"; "Lifespan, oldest known" (comma label). | L | "Nature & science"; "Oldest age". |
| 17 | Labels | "How long it lasts" (photo of Earth) unclear; "Price in India" overlaps "Car and bike prices". | M | "Lifespan of things"; "Gadget prices". |
| 18, 19 vs 09 | Packs | Same tiles as Sports in a different order. | L | One order everywhere. |
| 20 | Bollywood | 3 icon tiles + 1 photo; icons repeat Movies/Music. | M | Photos. |
| 21 | K-pop | 2 icon tiles + 1 photo; sparkle repeats the topic drawing. | L | Photos. |

### B6. Game setup sheet (22–24)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 22, 23 | Header picture | Height shows a blue building symbol; the tile tapped was an Eiffel Tower photo. | H | Category picture (A6). |
| 22 | "To the tip; statues without pedestals" | Rule text in the same weight as the subtitle, so it reads as a third headline; semicolon. | M | Meta 13pt grey, or behind an "i". |
| 22 | "Album 36 of 77" | "Album" never explained; grey row = another surface type. | M | "36 of 77 collected" with a small photo-stack icon, as a normal row. |
| 22 | Mode grid | Rush full width, then 2×2, then "Real or fake" alone beside an empty cell. | H | 2 columns × 3 equal cells (Rush first), or 6 equal 56pt rows. |
| 22 | Mode card text | Survival's 3-line description lifts its title 7pt above "Rank" in the same row; "Fastest Finger" comes within 11pt of the card edge. | H | Name + icon only (or a 1–2 word tag); fixed card height; title top-aligned. |
| 22, 24 | Mode descriptions | Explain the rules ("Drag and drop them into order", "No clock: the third wrong answer ends it", "One of four numbers is real"…). | H | Drop them, or 1–2 word tags: "60 seconds", "3 lives", "16 tiles". |
| 22–24 | NEW on Rank | Rank is the original mode; the badge also cuts the card's top border. | H | Remove. |
| 22 vs 54/60 | Selected states | Mode = black border, difficulty = purple fill, History filters = yellow, tabs = white thumb. | H | A7 rule. |
| 22 vs 59 | Group labels | "Mode" / "Difficulty" grey 14pt here, black 16pt bold in 59. | M | One label style (Meta 13 caps or Body 16). |
| 22 | Group spacing | 18 / 25 / 15 / 22 / 17 / 11pt. | M | 24 between groups, 8 from label to control. |
| 22d | Descriptions | Single words left alone on their last line ("into order", "real"). | L | Removed with the descriptions. |
| 24 | Name typeset twice | "YouTube subscribers" sentence case here, "YOUTUBE SUBSCRIBERS" in Anton on Home. | M | Same treatment (A2). |
| 24 | Subtitle | "Most subscribers to fewest subscribers" wraps and repeats itself. | M | "Most → fewest". |
| 24 | Picture | YouTube subscribers = a red notification bell. | L | Category picture. |
| 24 | Rank card | Half-width with an empty half beside it. | M | Full-width rows when there are 2 modes or fewer. |
| 24, 22d | Header block | X centred on a 4-line block instead of lined up with the title; lines stacked with no gap. | L | X top-aligned with the title; 4pt between title and subtitle. |

### B7. History (54–56)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 54 | Left edges | Title 17pt, summary 32, tabs 16, chips 16, "TODAY" 18, row icons 28. | H | All at 16. |
| 54d | Edges | Left 496/498/508/512; right 1157/1164/1166/1176. | M | One column, one inset. |
| 54 | "This week · 8 games · 63% placed right" | "placed right" is an internal word; Share is a pill as heavy as the tabs. | M | Strip of three Anton numbers ("8 games · 63% right · best 19"); Share as an icon button in the header. |
| 54 | "Your bests" chips | 16 / 19 / 11 with no unit, mode or difficulty; two identical blue building icons. | H | Move to You → Bests, labelled ("Height · Rush · 19"). |
| 54 | Two filter rows | Tabs + All/Solo/With friends before any game; content starts at 39% of the screen. | H | One segmented control; filters only if friend games exist, as one small menu. |
| 54 | Yellow chip | Yellow used as "selected" nowhere else. | M | Ink-fill chip (A7). |
| 54, 55 | Call it titles | The whole question is the title ("Who finishes highest in the league?", "Which film makes the most on its opening weekend?"), wrapping to 2 lines (the owner's example). | H | Short label ("League winner", "Opening weekend"); "Call it · 21:48" as meta. |
| 54 | Score column | Five formats: "9 of 10", "4 of 4 groups", "0 right", "13 right", "3 of 5 points", "3 of 5". | H | Anton number + small grey unit under it: "9/10" right, "4/4" groups, "13" right, "3/5" points. |
| 54 | Repeats | "Height" ×4 with the same icon. | M | Group same-category runs, or title = mode, meta = category. |
| 55 | Yesterday row | Chevron and no score; other rows have a score and no chevron. | M | Score + chevron on every row (rows open the review). |
| 54, 55 | Rows | 66pt each, no dividers, nothing says tappable. | L | 64pt rows with hairlines from 16pt, chevron. |
| 56 | Practise grouping | Height appears 3 times (Today 22:51, Today 22:50, Earlier). | H | One block per category: "Height · 14 to practise · Practise". |
| 56 | Item chips | Grey pills identical to the filter chips: they look tappable. | M | Plain text list joined with "·", or outlined tags. |
| 56 | Buttons | Four black primary buttons on one screen, different widths. | M | One "Practise all (17)" primary at the top; per-category buttons secondary. |
| 56 vs 54 | Row icon | 34pt vs 38pt; title x 72 vs 78. | L | One row template. |
| 54d | Width | 600px from name to score. | M | List 640 + right column (A9). |
| 54 / 64 | Naming | "To practise" vs "notebook" (Settings). | L | One word: "Practise". |

### B8. Friends (57–59)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 57, 57d | Tray | Grey gradient tray with a 3D lip holding three 3D cards with lips: a style found nowhere else. | H | Remove tray and lips; flat colour tiles (A4). |
| 57, 57d | Tilt | Know me's left edge drifts 59→64px down its height; Call it's tilts the other way. The "Closes Dec 18" sticker is rotated and covers the gap between cards. This is the "jumbled" look. | H | No rotation; "Closes 18 Dec" as meta text inside the card. |
| 57 | Card layout | One wide card over two tall ones; heights set by how the text wraps; descriptions are rule sentences (Call it wraps to 4 lines). | H | Three equal tiles in one row: name + one word ("Live", "Quiz", "Predict"). |
| 57d | Yellow card | Text in the middle, about 70px empty below it; all three art squares are huge. | M | Equal tiles with art at 64pt. |
| 57 | Play together art | The app logo used as an illustration. | L | Two-avatar icon. |
| 57 | "Your friends" | Columns of avatar / name / "You won 3 of 5" / green "Played today" or a purple "Nudge" pill, so cells differ in height; "You won 3 of 5" is unclear. | M | List rows: avatar · name · "You 3–2" · "Played today"; right: Challenge or Nudge. |
| 57 vs 57d | Friend count | Phone shows 3, computer 4 (Meera). If the phone row scrolls sideways, nothing hints at it (no half-visible 4th avatar). | M | Vertical list (no sideways scroll). |
| 57d | Nudge | Meera has no record line, so her Nudge sits 19px above Kabir's. | L | Fixed row template. |
| 57 | Add friend | No way to add or invite a friend on the page. | M | "Add friend" button in the header. |
| 58 | "Your games" | "Height / Rush", "Worldwide box office / Rank": no status (your turn? waiting? finished?), no opponent, no picture; text at 32pt under a divider from 16pt. | H | Status-first rows: picture · "Riya's turn" · "Height · Rush" · chevron. |
| 57 | Order and rhythm | Actions → people → games, with 37pt and 60pt gaps. | M | See C3; 32pt between sections. |
| 57 vs 59 vs 01 | Naming | "Play together" / "Play with friends" / "Play with a friend". | M | One name ("Play a friend"). |
| 59 vs 22 | Controls | Mode is a 2-way purple switch here but cards with icons in 22; Difficulty has no "Well known…" here. | M | Same mode and difficulty controls in both sheets. |
| 59 | "Your first name" | Asked every time (pre-filled). | L | Ask once; edit in You. |
| 57d | Width | 1040, friends bunched left, right 60% empty. | M | A9 template. |

### B9. You (60–62)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 60, 60d | "Hi Asha 👋" | Emoji; a greeting as the title while other tabs use nouns. | M | Avatar + "Asha" (or "You"); no emoji. |
| 60 | Gear | White circle with shadow. | L | Grey icon button. |
| 60 | Streak row | Emoji-style flame, unlike the drawn one on 04 and in the header; "×2" chip with no label. | M | Drawn flame; "2 freezes". |
| 60 vs 01 | Streak data | "13-day streak · Done for today" here; "12" and "2 hours left" on Home. Different test data; make sure both read one source. | L | Check. |
| 60 | Stats | "774 tiles placed", "74% placed right": internal words; Inter, not Anton. | M | "Games 72 · Right 74% · Best streak 20" in Anton. |
| 60 | Left edges | Title 17, streak 35, "Bests and medals" 17, "Badges" 31, Past puzzles 34. | H | All at 16. |
| 60 | Bests | Only Rank and Rush; four modes missing. | M | Six rows, one per mode. |
| 60 vs 22 | Difficulty switch | White thumb here, purple fill in the sheet. | M | A7. |
| 60, 60d | Coins "1 · 1 · 1" | 3D coins whose meaning is unclear; "?" pinned to the far right, top-aligned; on the computer the coins don't line up with the 5 icons below. | H | One line: "1 gold · 1 silver · 1 bronze" with flat medal icons. |
| 60 | Category medal row | The medal is only a coloured border on a symbol tile; tiles without a medal are faded and look disabled; symbols differ from the grid photos. | H | Category photos with a small medal in the corner; no fading. |
| 60 | "See all categories" | Full-width 50pt grey button for a minor link. | L | "See all" link in the heading. |
| 61, 61d | Badges | Earned shown two ways (black for 7-day, gold for First gold); labels up to 3 lines ("All ten in Fastest Finger", "Groups with no mistakes"); "First gold in Rank" spills into the next column (6pt gap); 5 across is cramped. | M | 4 across, one earned style, labels at most 2 lines, earned first. |
| 61 | Badge names | "A full album", "A perfect puzzle" are vague. | L | "Album complete", "Perfect game". |
| 61 | Past puzzles | Bottom of You with "0 played" (bad news first); it belongs next to the daily puzzle. | M | Move to Home (C1). |
| 60 | Rhythm | 50 / 15 / 35 / 50 / 50pt. | M | 32 / 12. |
| 60d | Edges | Left 496/510/512/528; right 1157/1160/1162/1176. | M | One inset. |

### B10. Settings (63–64)
| File | Element | Problem | Sev | Fix |
|---|---|---|---|---|
| 63, 63d | App icon | Broken logo (white tile with a lone yellow bar). | H | Fix with the logo. |
| 63 | "Download the app" | Subtitle is an instruction sentence ("In Safari, tap Share…"); the computer shows "Play in one tap, even offline" + a Download button instead. | M | Same row everywhere: "Install the app" + Install button → how-to sheet. |
| 63, 64 | Indents | Headings 16pt, row text 32, "Sound" 34.5, dividers from 16. | M | Rows at 16 with hairlines from 16, or grouped cards with 16 inside. |
| 63, 64 | Grouping | Cookies under "Game"; Language / Region with no heading; "Dark theme" repeats the header moon; Reminders separate; "Your progress" holds only Reset. | M | Play · Display (Theme, Language, Region) · Notifications · Privacy (Cookies, Privacy policy) · Help · Reset. |
| 63 | "Show the fact after each tile" | Wordy. | L | "Show facts". |
| 63 | Sound switch | Purple fill; icon only on "Off". | L | A7 segmented style; no icon. |
| 64 | "Reset progress" | Looks like a normal row although it deletes everything. | M | Red label, no description; confirm in a dialog. |
| 64 | "notebook" | A word used nowhere else. | L | "practise list". |
| 64 | Evening reminder | "day" alone on the last line; also on the Streak page. | L | "Around 8 pm if you haven't played". |

---

## C. Structure (the owner allows moving sections between pages)

### C1. Play (Home)
1. **Header**: logo left, streak pill right (hidden at 0). Reason: language and theme are set once and live in Settings.
2. **Today's puzzle** (black hero: three photos, name in Anton, Play). The streak warning sits inside as one line above
   Play. Reason: the daily puzzle and the streak are one habit, and this removes the peach banner.
3. **Jump back in** (only when there's something to resume): one row per unfinished game, with category picture, name,
   mode and progress, and Continue. Reason: replaces the unclear "Your game" card with a standard pattern.
4. **Topics**: 8 colour tiles (2 across on the phone, 4 on the computer), "See all" in the heading. Reason: one entry to
   browsing, with no list card underneath.
5. **Past puzzles**: one row, "Past puzzles · 3 of 30 played". Reason: the archive belongs next to the daily, as in NYT
   Games; it was hidden at the bottom of You.
6. Removed: "Play with a friend" row (it lives in Friends and in the setup sheet), the "More topics" list card, the flag
   and moon buttons.
7. All topics page: core topics grid, then a "Packs" section (Cricket, Football, Bollywood, K-pop) with its own heading.
   Inside each topic, the packs show as a section. Reason: no topic appears twice.

### C2. History
1. **Header**: "History" + Share icon. Reason: Share is a header action, not a card.
2. **This week**: three Anton numbers in one line (games, % right, best score). Reason: one glance, no card.
3. **Games | Practise (17)**: one segmented control. Friend filter only as a small menu, and only when friend games exist.
   Reason: content starts in the top third.
4. **Games list** by day. Row = category picture · short title (category, or event name for Call it / Know me) · meta
   "Mode · Difficulty · 22:51" · score (Anton + unit) · chevron. Reason: one row shape, one score format, no sentences.
5. **Practise**: "Practise all (17)" button, then one block per category (picture, name, count, item names as plain text,
   secondary Practise). Reason: no repeated "Height" blocks.
6. Moved out: "Your bests" → You.

### C3. Friends
1. **Header**: "Friends" + "Add friend". Reason: the most basic friend action was missing.
2. **Your turn / In progress** (only if any): status-first rows ("Your turn vs Riya", "Waiting for Arjun", "Call it ·
   closes 18 Dec"), most urgent first. Reason: what needs the player comes first, and "Your games" had no status.
3. **Start a game**: three equal flat tiles in one row (Live match, Know me, Call it), name + one word, same tile style as
   topics. Reason: replaces the tilted 3D tray; same weight, same shape.
4. **Your friends**: list rows (avatar, name, head-to-head "You 3–2", "Played today"; right: Challenge or Nudge). Reason:
   lists scale past 3 friends and line up; no hidden sideways scroll.
5. Empty state (no friends): one invite card with "Add friend". Finished friend games stay in History (with friend
   filter).

### C4. You
1. **Header**: avatar + name, gear on the right; no emoji. Reason: matches the other tabs' title rows.
2. **Streak card**: current streak (Anton), longest, freezes; tap → Streak page. Reason: one card instead of a row with a
   loose chip.
3. **Stats strip**: games played, % right, days played (drop "tiles placed"). Reason: plain words, Anton numbers.
4. **Bests**: one row per mode (6), difficulty switch above. Takes "Your bests" from History. Reason: bests belong to the
   profile.
5. **Medals**: "1 gold · 1 silver · 1 bronze" line, then category photos with a medal in the corner, "See all" in the
   heading. Reason: coins with "1" and border colours can't be read.
6. **Badges**: 4 across, earned first, one earned style.
7. Moved out: Past puzzles → Home.

---

## D. The 15 highest-impact fixes, ranked
1. **Fix the logo** on every computer page except Home and on the Settings app icon (04d–64d, 63). It's the brand and it
   looks broken on 20+ screens.
2. **One left edge and one spacing scale**: 16pt gutter; 4/8/12/16/24/32/48; 32 between sections, 12 heading→content.
   Fixes most of "not well aligned" on History, You, Friends, Settings and Streak.
3. **One picture per category, everywhere; no blank tiles**: photo in grid, sheet, History, You and friend games. Fix ICC
   (01), Population (14), Sugar (11).
4. **One category tile**: photo + fixed 15–16pt label, at most 2 lines, top-aligned, strong bottom fade; no icon tiles,
   no shrink-to-fit; shorten the long names (08–21).
5. **Rebuild Friends** as in C3: no tray, no 3D lips, no tilt, no rotated sticker; equal flat tiles; status-first games;
   friend list rows (57–59).
6. **History rows**: short labels instead of questions, one score format in Anton, group repeats, one filter row, bests
   moved to You (54–56).
7. **Type scale + Anton for numbers**: four Inter styles, three Anton sizes; streak, stats, bests and scores in Anton;
   section headings one size; drop Rubik (A1, A2).
8. **One way to show "selected"** and one icon-button style: segmented white thumb, ink chip, purple option-card border,
   purple toggles; 40pt grey icon buttons (A7).
9. **Mode picker**: 2×3 equal grid, names + icons, no rule sentences, NEW removed from Rank (22–24).
10. **Top of Home**: today's puzzle first with the streak line inside; "Your game" → "Jump back in" row; header trimmed to
    the streak; no "0" streak for new players; "TODAY'S PUZZLE" label shrunk (01, 69).
11. **Computer layout**: one 1040 content width, two-column Home, History and You, 6-across category grid, header buttons
    on the right, sidebar border (A9).
12. **Colour discipline**: purple only for selected / on / progress; 8 distinct topic colours, packs take the parent's;
    remove yellow chip, peach banner, gradients and the red count on History (A5).
13. **You page medals and badges** in words and photos, 4-across badges, one earned style, labels at most 2 lines (60–61).
14. **Naming pass**: Film & TV; All topics; one name for playing with friends; Height variants; Practise (not notebook);
    no "tiles placed"; explain or rename "Album" (A10).
15. **NEW, emoji and drawings**: at most 2 NEW per screen for 14 days; remove 👋 and the emoji flame; topic drawings fully
    inside the tiles; topic pages get a header band instead of blank space (A8, A11).

---

## Not checked
- Streak page below the calendar on the phone (04 shows only the first screen).
- Dark theme, other languages (Hindi, Japanese, etc. widen and wrap differently), hover and focus states on the computer,
  and real-device safe areas.
- Game screens 25–53 and first-play screens 65–68, 70–71 (out of scope).
- Phone and computer screenshots use slightly different test data (History badge 17 vs 15; tiles placed 774 vs 782; 3 vs
  4 friends). I treated these as test-data differences, not bugs, except where noted.
