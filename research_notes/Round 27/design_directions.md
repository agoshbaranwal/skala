# Skala's new look: 12 benchmarks, three directions, and the ingredients for a fourth (Round 27, Stage 1.3 input)

Written 26 Nov 2026 for ROUND27.md §4 (1.2 benchmark, 1.3 directions) and his decision 2: "show me multiple options
first. For each option, research carefully. Craft the best option based on what the game is today and what it can be."

**Method.** Web pages read with WebFetch and WebSearch only (no browser). Google Fonts script coverage was read from each
family's `METADATA.pb` in github.com/google/fonts. Many products don't write down their own look (colours, motion), and
search results rarely describe it. Where a visual detail comes from how the product looks rather than from a cited page, it
is marked **(seen)**. Treat those as a designer's description to check on the real screen before a mockup copies them.

**Rules every direction keeps** (ROUND27.md "rulings that stay"): light by default, dark only when chosen; familiar
patterns; standard words; no tutorial text (the once-only coach stays); no explaining the workings; no mascots as
decoration (only the streak fire); Rush first, two ways to play; no lifelines, hints, XP or levels; strangers never
named; **a category card is its name and a drawing (plus the New tag)**. Note: ROUND27 A3 lists "pictures on category
cards", which clashes with that last ruling. All three directions below keep drawings on category cards and put photos
inside games, Review, the fact bubble and share cards. If he wants photos on category cards, that needs his ruling.

---

## 0. The baseline: what Skala looks like today (from the code, 26 Nov)

- **Pages:** game screens sit on a saturated page that follows difficulty: violet `#4B2FD0` (Medium), teal `#0B7A8A`
  (Easy), crimson `#C81E4B` (Hard) (`src/rankup.css` 15, 103–113). The home is white with four coloured topic posters.
- **Cards:** white, radius 24–28, a solid "lip" (`box-shadow: 0 7px 0 <darker>`) plus a blurred lift shadow
  (`--ru-shadow-up`: 10 px offset, 26 px blur).
- **Type:** Rubik, weight 800, negative letter-spacing (−0.4 to −0.8 px). Rubik covers Latin, Cyrillic, Hebrew and
  Arabic, **not Devanagari**. Japanese, Korean and Chinese fall back to system fonts (`src/more.css` 339–341).
- **Colour meanings:** yellow `#FFD23F` means go (Play, the tile in your hand); mint `#3DDC97` means right; coral
  `#FF7A6B` means wrong.
- **Rush:** two white cards stacked on a phone, side by side from tablet width up. The number lands in mint or coral.
  **Rank:** tiles about 150×58 on a dashed violet road.
- **Photos:** 2,013 photos, **square crops**, live from 2 Dec.
- **Languages:** 13 (en es pt fr de it nl ru tr id ja ko zh), with Hindi added by his decision 3 (26 Nov).

**What the new look has to fix** (ROUND27 §4 1.1 tour, plus what I found):
1. Without pictures, Rush's cards are mostly empty white.
2. The home says nothing about you beyond the streak.
3. Crimson Hard sits in the same red family as coral wrong, and teal Easy sits next to mint right: **difficulty
   colours compete with the right and wrong colours.**
4. The game screens are "light mode" only in name, because the page is a saturated colour.
5. The blurred shadows cost paint time on cheap phones.
6. Negative letter-spacing and line-height 1.1 will break Devanagari, which needs room above and below the line.

---

## 1. The 12 benchmarks: what each does, and what Skala can take

### 1.1 NYT Games (the hub, Wordle, Connections)
- **Hub (2024 redesign, finished 2025):** "a hub for all its games"; tabs cut from five to three; a card per game that
  **shows your progress once you start** ("to encourage players to return and finish"); greetings that change through
  the day; "a lot of color" so new players see the range of games. Friends and leaderboards were the final piece, in 2025
  ([TechCrunch, 7 Mar 2024](https://techcrunch.com/?p=2675705); [GamesBeat](https://gamesbeat.com/from-crossword-to-community-inside-nyt-games-two-year-transformation/)).
- **Look (seen):** off-white and white pages, black text, a solid colour block for each game's icon, black pill "Play"
  buttons, a slab serif (Karnak) for game names and a grotesque (Franklin) for the interface.
- **Connections:** colour shows difficulty in a fixed order, yellow (easiest), green, blue, purple (hardest). A wrong guess
  shakes the tiles and gives a message ("One away…"). A solved group **collapses into one coloured band** with its name
  ([Beebom](https://beebom.com/puzzle/what-do-the-colors-mean-in-nyt-connections/); [Wikipedia](https://en.wikipedia.org/wiki/Connections_(2023_video_game))).
- **Wordle (seen):** tiles flip one after another to show their colour, a row shakes on an invalid word, and tiles hop
  on a win. After the 2022 move it kept the game and took the Times' lettering
  ([Engadget](https://www.engadget.com/wordle-nyt-redirect-new-york-times-231818708.html)).
- **Take:** progress on the game card; a fixed difficulty order; shake on wrong; the collapse into a solved band; the
  black pill button.
- **Leave:** the paywall feel, and serif-heavy pages where people need to read quickly.

### 1.2 Duolingo (2022 path, 2023 to 2026 refreshes)
- **Path:** a vertical "swirling path" of round nodes; completed nodes are gold; unit headers in plain words ("get
  directions"); a floating button jumps back to your place
  ([Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design/)).
- **Core tabs refresh (4 Feb 2026):**
  - Headers at fixed sizes, with titles left-aligned in the same place on every tab.
  - Fewer type styles.
  - **"Containers were removed where whitespace could do the job."**
  - Header artwork was questioned because it "took up space without telling learners anything useful".
  - Result: higher engagement on every tab, while the learning metrics held
    ([Duolingo blog](https://blog.duolingo.com/core-tabs-redesign/)).
- **Brand:** Feather Bold, a custom face by Johnson Banks; a revised core palette
  ([Creative Bloq](https://creativebloq.com/news/feather-bold)).
- **Look (seen):**
  - Buttons with a solid darker lip that drops when pressed.
  - Feather green `#58CC02`, blue `#1CB0F6`, red `#FF4B4B`, gold `#FFC800`.
  - A bottom sheet that turns green ("Nice!") or red with the right answer after each question.
- **Take:** the 2026 lesson (flat cards, no boxes where space does the job, art only when it says something); the lip
  on **buttons only**.
- **Leave:** the characters (no mascots), and XP and leagues (no XP, his rule).

### 1.3 Kahoot (game screens)
- **Brand:** Montserrat in four weights; Black for titles; purple `#46178F` as the default colour
  ([brand guide 2019](https://kahoot.com/files/2017/08/Kahoot-BrandGuide-July2019.pdf)). Answer colours include
  `#1368CE` blue and `#26890C` green ([colorfyi](https://colorfyi.com/ja/brands/kahoot)).
- **Seen:** four answer tiles, each with **a colour plus a shape** (triangle, diamond, circle, square), so they still
  work for colour-blind players and from across a room; a ring timer; on the reveal, a full-screen green or red bar with
  "+950" and an "Answer streak 3" fire; a podium with a drumroll at the end.
- **Take:** colour plus a shape for every meaning; a big, plain verdict; the podium for friend rooms.
- **Leave:** the purple page (it breaks light by default) and the classroom feel.

### 1.4 Trivia Crack (and Trivia Crack 2)
- **Design:** a wheel of six colour-coded categories with a crown for "any". Trivia Crack 2 has "brighter colors and
  larger UI elements" ([Android Authority](https://androidauthority.com/trivia-crack-2-android-907722);
  [Android Police](https://www.androidpolice.com/2018/10/16/trivia-crack-2-hands-prettier-package/)).
- **Seen:** one character for every category, glossy buttons, a blue sky page.
- **Take:** one fixed colour per topic, kept everywhere (wheel, question, crown). Skala's four topic posters can work the
  same way.
- **Leave:** the characters and the gloss (dated, mascot-led).

### 1.5 Hitster (cards and app)
- **Cards:** a QR code on one side. The other side has the **title at the top, the year in the centre and the artist at
  the bottom**, with a colour per card type ([card generator modelled on the official cards](https://wesselvandam.github.io/hitster-card-generator);
  [rules](https://nordics.hitstergame.com/sv-en/how-to-play/)). You place a card in your timeline, then **flip it** to
  check the year.
- **Seen:** the year is the biggest thing on the card, on a bright solid or gradient colour; the app is dark and neon.
- **Why it matters:** it is the biggest ordering game of 2023 to 2026: 8 to 10 million+ units
  (see `modes_ordering_games.md` §1.4).
- **Take:** **the number side.** A card that turns over from "the thing" (photo and name) to "its number" (one huge figure
  on a colour block) is the reveal people already know from Hitster and from Timeline.
- **Leave:** the dark neon app.

### 1.6 GeoGuessr
- **Brand:** described as "playful and vibrant", a world "colorful and full of possibilities". A new design rolled out
  from Dec 2022; a "new result screen" came in v5.4, Nov 2024
  ([developer post via mirror](https://lr.eu.psf.lt/r/geoguessr/comments/zd5kc5/a_new_design_for_geoguessr_is_rolling_out/iz4bgq9/?context=3);
  [Google Play listing data](https://apptopia.com/google-play/app/com.geoguessr.app/about)).
- **Seen:**
  - A deep indigo app with bright accents and a heavy italic display face.
  - The round result draws a line from your pin to the answer, then **counts up the distance and the points while a
    score bar fills**.
  - Duels show two health bars.
- **Take:** the count-up plus a bar filling, as the reveal of "how close"; Duels' health bars for friend games
  (`modes_ordering_games.md` §1.8).
- **Leave:** the dark page, and italics (Japanese, Korean and Chinese have no real italic; fake slanting looks broken).

### 1.7 Puzzmo (Zach Gage, Hearst)
- **Seen by reviewers:**
  - It mimics a newspaper puzzle page: all of today's puzzles "in full on a single (web)page", which feels "contained".
  - After a game, **"multiple graphs comparing your performance to everyone else's"** with your percentile.
  - Rarity facts such as a word "found by 0% of players".
  - Personal bests such as "a new Monday best!".
  - One reviewer was "bummed out" to land in the "bottom 20%"
    ([Adrian Hon](https://adrianhon.substack.com/p/puzzmo); [Game Developer](https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever)).
- **Take:** the comparison graph after a game, with your bar marked, **shown only when kind** (Skala's own rule: 50% or
  more); rarity lines ("Only 6% placed this one right"); bests for each day of the week.
- **Leave:** showing it when you did badly (the "bummed out" effect is exactly why Skala's rule exists).

### 1.8 Apple: Hanx101 Trivia (Apple Arcade), Apple News+ puzzles, the Apple Games app
- **Hanx101 Trivia** (Apple Arcade, Sept 2022): 101 questions on a **journey across a map**, a trophy per node,
  streak bonuses, and a daily 60-second round with stars
  ([iPhone in Canada](https://www.iphoneincanada.ca/news/tom-hanks-trivia-game-apple-arcade/)).
  This is close to Skala's Rank path plus Rush, which supports the path as a familiar form.
- **Apple News+ Emoji Game** (July 2025): a short daily scored by moves, Game Center leaderboards, a share card
  ([Apple Newsroom](https://www.apple.com/newsroom/2025/07/apple-news-plus-introduces-emoji-game/)).
- **Apple Games app** (iOS 26): "Challenges" turn a solo score into a timed contest between a small group of friends;
  you get a notification when a friend beats your score ([Apple Developer](https://developer.apple.com/games-app/)).
- **Take:** "a friend beat your score" as the main friends notification and home row; a short daily with a share card.
  Apple's look itself (system font, white) is a reminder that **plain white plus one strong colour reads as premium**.

### 1.9 KBC, Kaun Banega Crorepati (Millionaire format), and its Play Along on Sony LIV
- **Play Along:** you pick from the options, then **lock** your answer. "Once the 'Lock your answer' button has been
  pressed" you can't change it, and answers are "revealed on TV and App simultaneously". A 50-50 is the only lifeline
  ([Sony LIV FAQ, KBC 17, Sept 2025](https://origin-staticv2.sonyliv.com/UI_icons/KBC_Hindi_Terms/KBC17_PAG_FAQ_12.09.2025_EY.pdf);
  [The Quint](https://www.thequint.com/news/india/kbc-11-play-along-how-to-play-win-prizes-kaun-banega-crorepati-11)).
  The format is the Hindi *Who Wants to Be a Millionaire?* ([Wikipedia](https://en.wikipedia.org/wiki/Kaun_Banega_Crorepati)).
- **Seen (the TV graphics):** long six-sided answer bars on deep blue. The locked answer turns **amber/orange**, there is
  a pause, then the right one turns **green**. The money ladder climbs up the side.
- **Take:** **the amber beat.** After a tap, the chosen card holds amber for the pause Skala already has (250/700 ms),
  then turns right or wrong. It is suspense that nearly every Indian viewer knows, and the Millionaire format is known in
  Europe, Japan and Korea too.
- **Leave:** lifelines (his rule), the dark blue set, and the money ladder (it reads as gambling).

### 1.10 Ludo King and WinZO (Indian mass-market games)
- **Ludo King:** made in Navi Mumbai on Unity; more than 1 billion Google Play downloads (2024), the first Indian game
  to reach it; No. 1 game in India for years. Private rooms "with friends", pass-and-play for up to six on one phone,
  voice chat, themes (Diwali, Taj Mahal) ([Wikipedia](https://en.wikipedia.org/wiki/Ludo_King);
  [App Store](https://apps.apple.com/us/app/ludo-king/id993090598)).
- **WinZO:** sells "vibrant design, smooth gameplay" (379.6 MB on iOS) ([App Store](https://apps.apple.com/us/app/id6450958097)).
- **Seen:**
  - Big rectangular buttons: "Play Online", "Play with Friends", "Computer", "Pass and Play".
  - Saturated four-colour boards, gold coins and glossy bevels.
  - A room code shared to WhatsApp.
- **Take:** the words and order of the play menu ("Play with friends" as its own big button); **a big room code plus a
  WhatsApp-first share**.
- **Leave:** the gloss, the coins and the gold (they read as real-money gaming in India, which is a trust risk for a free
  game).

### 1.11 Spotify Wrapped (2024 to 2025)
- **2025:**
  - A "visual mixtape" for "more than 700 million fans", built on "gradients and textures"
    ([Spotify](https://newsroom.spotify.com/?p=37865)).
  - **Share cards** for each data story.
  - A **"Top Song Quiz"** where you guess your own top track.
  - A **"Fan Leaderboard"** showing where you rank among an artist's listeners.
  - "Clubs" that sort you into one of six.
  - **"Wrapped Party"**, to go through it live with friends.
  - Speed controls ([Spotify, 3 Dec 2025](https://newsroom.spotify.com/2025-12-03/2025-wrapped-user-experience/)).
- **Seen:** full-screen story cards with one huge number each, tapped through, ending on a 9:16 share card.
- **Take:** the end of a game as 2 or 3 story cards, each with one big number, the last one a share card with the photo
  of your best tile. "Where you rank among" is the same feeling as Skala's comparison line.
- **Leave:** the length (a game's end has to be skippable in one tap), and textures, which are heavy on cheap phones.

### 1.12 Netflix (artwork and the Top 10 row)
- **The Power of a Picture (3 May 2016):**
  - Artwork took "over 82% of their focus while browsing".
  - Members spent "an average of 1.8 seconds considering each title".
  - Expressive faces and fewer people (three or fewer) won
    ([Netflix](https://about.netflix.com/en/news/the-power-of-a-picture)).
- **Top 10 (24 Feb 2020):** a row with "its own special design", updated daily, a "Top 10" badge that follows the title
  everywhere, and the row's place on the page set by how relevant it is to you
  ([Netflix](https://about.netflix.com/en/news/see-whats-popular-on-netflix)).
- **Seen:** **giant outlined numerals 1 to 10 beside each poster**.
- **Take:**
  - The picture is the card (1.8 seconds per item is Rush's speed too).
  - **Giant rank numerals next to the pictures.** For a game about putting things in order, that is the most on-brand
    pattern in this list, and everyone who has opened Netflix knows it.
- **Leave:** the dark page and autoplay.

### Also used and left out
- **The Higher Lower Game** (from `modes_ordering_games.md` §1.1): the count-up "builds suspense". It is used in every
  direction below.
- **Headspace and Calm:** left out on purpose. A calm app solves a different problem (slowing down) from a 60-second
  game. Their one useful idea, soft neutral pages with one warm accent, is already in Direction A.

---

## 2. Limits every direction has to meet

### 2.1 Budget Android (India first)
- **The market:** India shipped 152 million phones in 2025, about flat
  ([IDC](https://www.idc.com/resource-center/press-releases/india-smartphone-market-2025-2026/)). Phones under ₹15,000
  are "under pressure" from memory prices; premium phones reached a record 22%
  ([Counterpoint via FoneArena](https://www.fonearena.com/blog/474743/india-smartphone-market-2025-counterpoint.html)).
  Most of Skala's Indian players are still on sub-₹20,000 phones bought in the last 2 to 4 years.
- **Motion:** animate **transform and opacity only**. Today's Rush card animates `box-shadow`; that should move to a
  transform. No `backdrop-filter` (frosted glass), no blurred shadows on anything that moves, no animated gradients and
  no full-screen textures.
- **Fonts:** a budget of about 120 KB of fonts for the first screen. Never download Japanese, Korean or Chinese fonts in
  full; use system fonts, or Google's sliced files, which download only the characters used.
- **Photos:** square WebP at 2× the shown size (240 px for a 120 px slot, about 15 to 25 KB). The average colour shows
  first (gaps A10). The next 2 or 3 pictures are loaded ahead. `decoding="async"`.
- **Tap targets:** at least 48 px. Names at least 16 px.

### 2.2 Fourteen languages (13 plus Hindi)
- **Scripts needed:**
  - Latin-ext, for Turkish ı ş ğ.
  - **Cyrillic**, for Russian.
  - **Devanagari**, for Hindi.
  - CJK, from the system.
- **Script support of the free fonts below, checked in METADATA.pb:**
  - **Nunito, Onest, Libre Franklin, Montserrat and Unbounded:** Latin-ext and Cyrillic.
  - **Literata:** Latin-ext, Cyrillic and Greek.
  - **Baloo 2, Mukta and Poppins:** Latin-ext and Devanagari. Poppins comes in static weights only.
  - **Anek Devanagari:** Latin and Devanagari, with a width axis from 75 to 125.
  - **Noto Sans:** Latin, Cyrillic, Greek and Devanagari, with a width axis.
  - **M PLUS Rounded 1c:** Japanese, Latin and Cyrillic.
  - **Bricolage Grotesque, Fraunces, Anton and Anek Latin:** Latin only (no Cyrillic).
- **Typesetting:**
  - Letter-spacing 0 for hi, ja, ko and zh.
  - Line-height at least 1.35 wherever Hindi can appear.
  - Never carry a meaning by UPPERCASE or *italic*; CJK has neither.
  - German, Dutch and Russian words run about 30% longer, so no fixed-width labels.
- **Numbers:**
  - Use tabular figures (`font-variant-numeric: tabular-nums`) so a count-up doesn't jitter. Inter, Roboto Flex and
    Space Grotesk have them; check any other face in the file before choosing it.
  - **Digits are the same in all 14 languages.** A numbers-only display face, subset to `0–9 , . % + − ×` and a space,
    weighs a few KB and needs no script support.
  - Currency and units (₹ € R$ ¥ ₩, km, kg, 万, लाख, crore) are set in the text face at about 55% of the digits' size,
    so a missing ₹ glyph in the display face never shows.

### 2.3 Colour meanings
- Right and wrong own green and red, always with ✓ and ✗.
- Difficulty must **never be green, red, or anything close** to them; today's teal and crimson fail this.
- Topic colours live only on the topic posters and their category sheets.
- The colour-blind mode (Round 26) keeps working because every meaning also has a shape or an icon (Kahoot's rule).

---

## 3. Direction A: "Daily Paper"

**The feeling:** a smart daily habit you're a little proud of, like the puzzle page of a good newspaper.

**Suits:** adults in Europe, the US, Australia and Japan; office-hours players; people who already play Wordle and
Connections; the "send your result to the group chat" crowd. It suits India's English-reading urban players more than
its mass market.

### Colours
- **Page:** paper `#FBF8F2`. **Cards:** white `#FFFFFF`. **Ink:** `#141414`. **Muted:** `#5E5A52` (6.6:1 on paper).
  **Hairlines:** `#E3DDD0`.
- **Accents:**
  - Ink black for primary buttons (a black pill with white words, like NYT).
  - **Skala violet `#4B2FD0`** for the brand mark and today's puzzle card only (continuity with today).
- **Right and wrong:** `#2E9E5B` green and `#D64545` red as solid fills, with ✓ and ✗.
- **Topics:** four pastel posters, each with its drawing: sky `#BFD4FF`, sand `#F4DC8A`, lilac `#D9C9FF`,
  peach `#FFC9B0`. None is green or red.
- **Difficulty:** **1, 2 or 3 filled bars plus the word** ("▮▯▯ Easy") in ink. The category sheet shows a thin strip:
  Easy sky, Medium lilac, Hard ink black. The game page stays paper at every difficulty.
- **Modes:** Rush and Rank are told apart by a small icon (a clock, a path) and the screen layout, not by colour.

### Type
- **Interface:** **Libre Franklin** (Latin and Cyrillic; NYT Franklin's free cousin), 500/700/800.
- **Titles and the big number:** **Literata** 800 (Latin, Cyrillic and Greek; a newspaper serif with optical sizes).
- **Hindi:** **Mukta** 500/800 for the interface; Literata has no Devanagari, so Hindi titles use Mukta 800.
- **CJK:** system fonts.
- **Numbers:** Literata lining figures, tabular in counts, 32 to 40 px in Rush and 22 px on Rank tiles. They look like a
  newspaper's figures.

### Shapes
- Cards radius 14, a 1 px hairline, **no lip and no shadow**.
- Buttons are pills (radius 999), black or outlined.
- Tiles look like index cards: radius 10 with a hairline.
- Everything sits flat on the paper (Duolingo 2026's "whitespace instead of boxes").

### Photo cards
- **Rush** (stacked, about 350×124 each): a square photo of 100 px on the left, radius 10; the name in 2 lines at 20 px
  700 on the right; the number slot below the name, empty until the reveal.
  - Tap: the card gets a 2 px ink outline.
  - Reveal: the number **flips in** (Wordle's rotateX).
  - Verdict: the card fills pale green `#E3F4EA` or pale red `#FBE4E4`, with a ✓ or ✗ chip at the top right.
- **Rank path:** the road becomes a thin dotted line on paper. Tiles are 156×60 with a 40 px photo on the left, the name
  in 2 lines, and once placed, the number in small Literata under the name.

### Home
- A greeting by time of day ("Good evening"), the streak fire to the right.
- **Today's puzzle** as one wide violet card: the date, "Play", and once started your progress ("5 of 8 placed",
  "Done · 7 right") (NYT's hub card).
- "Keep going" as plain rows with a small drawing.
- "Your topics" as a 2×2 grid of pastel posters.
- "Friends today": avatars, each with a small ✓ count.
- "New for you".
- Tabs: Play · History · Friends · You.

### Motion
- On tap, the number flips in (280 ms, ease-out); counts are short (≤ 400 ms).
- Wrong: the card shakes left and right three times in 150 ms (Connections and Wordle).
- Right: a 1.04 hop.
- The end of Rank: the tiles **collapse into the true order as one band** (Connections).
- No confetti; a medal draws on in ink.

### What it borrows
- NYT hub cards with progress, greetings and black pills ([TechCrunch](https://techcrunch.com/?p=2675705)).
- Connections' shake and solved band ([Beebom](https://beebom.com/puzzle/what-do-the-colors-mean-in-nyt-connections/)).
- Puzzmo's one contained page and comparison graph ([Adrian Hon](https://adrianhon.substack.com/p/puzzmo)).
- Duolingo 2026's flat cards ([Duolingo](https://blog.duolingo.com/core-tabs-redesign/)).
- Apple's white plus one colour.

### Risks
- **It may read as cold, or "not for me", to the Indian mass market and to teenagers.** The biggest audience gets the
  least excitement.
- It loses Skala's current energy; Rush, a 60-second race, may feel too quiet.
- A serif for the big numbers is slower to read at a glance than a grotesque. Test in Rush at 6× CPU slowdown with real
  players.
- It looks like NYT. If it is too close, it reads as a copy.
- Weight is **light** (no shadows, two fonts of about 90 KB subset, flat colours); it is the cheapest direction to run.
- Languages: good for Latin and Cyrillic. Hindi gets Mukta, a different design from Literata. CJK has no serif match
  from the system, so the serif titles turn sans there (acceptable).

---

## 4. Direction B: "Toy Box"

**The feeling:** a bright toy you can't put down. Every tap answers back.

**Suits:** India's mass market, teenagers, families playing together, Indonesia, Brazil and Latin America, Turkey. It is
closest to today's Skala, made light: the violet page becomes white, and the lip and colour stay.

### Colours
- **Page:** white `#FFFFFF`. Panels are a pale violet tint `#F3F0FF`. **Ink:** `#1C1631`.
- **Accents:**
  - **Violet `#5B3DF5`** for primary buttons (lip `#3D23C9`).
  - **Yellow `#FFC93C`** for "go" (lip `#D99A00`; today's rule: yellow = Play, the tile in hand).
- **Right and wrong:** green `#22C55E` (lip `#16A34A`) with ✓; coral red `#FF5A5F` (lip `#D63C41`) with ✗.
- **Topics:** four saturated posters, each with its drawing: tomato `#FF7A45`, sky `#2BB3FF`, sun `#FFC93C`,
  grape `#9B5CFF`.
- **Difficulty:** colour of the category sheet's header and the mode buttons, chosen away from green and red: **Easy
  sky `#2BB3FF`, Medium violet `#7B4DFF`, Hard ink `#1C1631`**, plus 1 to 3 bars. Game pages stay white, with a 6 px
  difficulty-coloured strip at the top.

### Type
- **Everything:** **Nunito** 800/900/1000 (rounded; Latin-ext and Cyrillic; weights up to 1000).
- **Hindi:** **Baloo 2** 800 (rounded; Devanagari and Latin), a natural match to Nunito, and a typeface Indian players see
  in many Indian apps.
- **Japanese:** M PLUS Rounded 1c via Google's sliced files (Japanese and Latin, with a matching rounded feel).
- **Korean and Chinese:** system fonts.
- **Numbers:** Nunito 1000, tabular (check `tnum` in the file; otherwise use Baloo 2's figures), 36 to 44 px in Rush.

### Shapes
- Cards radius 24, white, **a solid 6 px lip tinted by topic** (no blur).
- Buttons radius 18 with a 5 px lip; pressed = translateY(5px) and the lip collapses (Duolingo).
- Tiles are radius 16 with a 4 px lip.
- Photos are "stickers": a 4 px white border, radius 18, turned −2° or +2° (a transform; cheap).

### Photo cards
- **Rush** (stacked, about 350×176): a 120 px sticker photo on the left; the name at 22 px 900; the number slot below.
  - Tap: the card presses down.
  - Amber beat: the card turns amber `#FFC93C` for 250/700 ms (KBC).
  - Verdict: the card fills green or coral with a white ✓ or ✗ badge and a darker lip. The number **pops**
    (scale 0.6 → 1.12 → 1, 220 ms spring).
- **Rank path:** today's road made light: a pale violet road `#E9E4FF` with white dashes. Tiles have a 44 px **round photo
  token** on the left (like a Duolingo path node). Placed tiles show the number in Nunito 900.

### Home
- The streak fire and a friend-request dot at the top.
- **Today's puzzle**: a big yellow "Play" with the date, and two lip buttons for **Rush** and **Rank** side by side.
- "Play with friends" as its own big button (Ludo King's order).
- "Your topics": 2×2 saturated posters.
- Rows: "Keep going", "New for you", "Friends' games".
- Tabs: Play · History · Friends · You.

### Motion
- Springs everywhere (cubic-bezier(.2, 1.4, .4, 1), today's curve).
- Right: a pop, plus a tiny burst of 6 bits (Round 26's bursts).
- Wrong: a 150 ms shake, then the tile hops back.
- The count-up runs as the tile lands (≤ 400 ms, stops with a click).
- Medals: a slam-in plus a burst. The end screen: Duolingo-style stat tiles, each with a coloured border.

### What it borrows
- Duolingo's lip buttons and path nodes ([Duolingo path](https://blog.duolingo.com/new-duolingo-home-screen-design/)).
- Kahoot's colour plus shape, and its verdict
  ([brand guide](https://kahoot.com/files/2017/08/Kahoot-BrandGuide-July2019.pdf)).
- Trivia Crack's colour per topic everywhere ([Android Authority](https://androidauthority.com/trivia-crack-2-android-907722)).
- KBC's amber beat ([Sony LIV FAQ](https://origin-staticv2.sonyliv.com/UI_icons/KBC_Hindi_Terms/KBC17_PAG_FAQ_12.09.2025_EY.pdf)).
- Ludo King's play menu and WhatsApp room codes ([Wikipedia](https://en.wikipedia.org/wiki/Ludo_King)).

### Risks
- **It looks like Duolingo,** and Europeans over 30 may find it childish.
- Lots of saturated colour next to photos competes with them; the photos get smaller and the colour gets louder.
- Weight is **medium**: solid lips cost little, but the springs and bursts must stay on transform and opacity. Today's
  blurred `--ru-shadow-up` goes.
- Rounded fonts cover Hindi and Japanese, but Korean and Chinese fall back to square system fonts, so those players see
  a mixed look.
- Nunito at 1000 shuts the counters of 6, 8 and 9 at small sizes; keep numbers at 22 px or more.

---

## 5. Direction C: "Big Picture"

**The feeling:** the things themselves are the show. Photos up front, the numbers as big as posters.

**Suits:** everyone, once photos are on. It is strongest for films, sport, food, places and famous people (his yes to
famous people), and best for sharing, because a share card with a photo travels further than a grid. It suits the
"what can it be" half of his brief more than the "what it is today" half.

### Colours
- **Page:** white `#FFFFFF`. Photo placeholders are `#F1F1F1` until the average colour arrives. **Ink:** `#111111`.
  **Muted:** `#6B6B6B`.
- **One brand accent:** violet `#5B3DF5`, for buttons and the logo.
- **The photo's own average colour** fills each card's number block. It is darkened until white text reaches 4.5:1;
  pale photos (snow, white food) get ink text instead. The same colour is the loading placeholder (gaps A10).
- **Right and wrong:** a 4 px ring around the card plus a ✓ `#12B76A` or ✗ `#F04438` badge. The number block keeps the
  photo colour, so the verdict is the ring and the badge.
- **Topics:** posters stay drawings (his ruling), each on one bold colour. Categories show a drawing and name in a
  white card.
- **Difficulty:** a label chip ("Hard") plus 1 to 3 bars, in ink. No page colour at all.

### Type
- **Text:** **Anek Latin / Anek Devanagari** (Ek Type). One design for Latin and Hindi, with a width axis from 75 to 125.
- **Cyrillic:** **Onest** (Latin-ext and Cyrillic), set to sit close to Anek.
- **CJK:** system fonts.
- **Numbers:** **Anek at width 75, weight 800**, a condensed poster figure that fits long Indian numbers
  ("1,40,00,00,000") on a 170 px card. They are 40 px in Rush, and 64 px outlined numerals beside Rank's path. An
  alternative for the numbers is Anton (Latin only, but digits only need Latin).

### Shapes
- Cards radius 20; a soft one-time shadow at rest only (`0 1px 2px` plus `0 6px 16px` at 12% opacity; never animated).
- Photos fill the card's top edge to edge (no border).
- Buttons are pills.
- Placed tiles are radius 14.

### Photo cards
- **Rush:** the two cards go **side by side even on a phone** (each about 170 px wide). Each is a full-width **square
  photo** (170×170) with the name in 2 lines below (16 px 700), about 230 px tall in all (The Higher Lower Game's
  split).
  - On tap, a **colour block slides up over the bottom 40% of the photo**, carrying the number in condensed figures that
    count up (Hitster's number side and The Higher Lower Game).
  - The ring and badge give the verdict.
  - Left and right are as easy to reach as top and bottom with one thumb when the pair sits low on the screen.
- **Rank path:** the path becomes **a ranked ladder**. Each placed tile has a **giant outlined numeral of its position**
  (64 px, 2 px ink outline) behind its left edge (Netflix Top 10), then a 56 px square photo, the name, and its number.
  The tile in your hand is a larger photo card. The gap opens as today.

### Home
- A hero card, **"Today"**: the date, a strip of 3 or 4 photos from today's puzzle (photos only, no names or numbers,
  so nothing is given away), and "Play".
- "Keep going".
- **"Top in India this week"**: category cards (drawings) with giant numerals 1 to 10 (Netflix Top 10). The place name
  follows the Region setting.
- "New".
- "Friends": avatars, and "Riya beat your score" (Apple Games challenges).
- Tabs: Play · History · Friends · You.

### Motion
- Photos fade in from their average colour (200 ms).
- Reveal: the colour block slides up (180 ms) while the count-up runs (≤ 400 ms).
- Wrong: the card shakes for 150 ms.
- In Rush, the answered pair slides out left as the next pair slides in (A4).
- The end: **2 or 3 story cards** (one big number each: "9 in a row", your best tile's photo, "Equal or better than 74%
  of today's players"), skippable with one tap, ending on a 9:16 share card (Wrapped).

### What it borrows
- Netflix artwork and Top 10 numerals ([Power of a Picture](https://about.netflix.com/en/news/the-power-of-a-picture);
  [Top 10](https://about.netflix.com/en/news/see-whats-popular-on-netflix)).
- Hitster's number side ([card generator](https://wesselvandam.github.io/hitster-card-generator);
  [rules](https://nordics.hitstergame.com/sv-en/how-to-play/)).
- Wrapped's story and share cards ([Spotify 2025](https://newsroom.spotify.com/2025-12-03/2025-wrapped-user-experience/)).
- GeoGuessr's count-up result.
- Apple Games' "beat your score" ([Apple](https://developer.apple.com/games-app/)).

### Risks
- **It depends on photos.** Categories without photos, or with weak ones (abstract things like "GDP per person", or
  logos), need a fallback card: the drawing on the category colour. Check how many of the 87 categories have photos for
  every tile.
- **Data:** about 20 photos per game at roughly 20 KB is about 400 KB a game; fine on 4G, slow on a bad connection, so
  preloading and placeholders are needed.
- Photo licences: every photo is one tap from its credit (Stage 0).
- Side-by-side Rush on a 320 px phone gives cards of about 144 px. That still works, but names must wrap to 3 lines;
  test German and Russian.
- Text over photos is avoided on purpose (no scrims or blur): the number block is solid colour.
- Netflix and Spotify are dark; the temptation to go dark has to be resisted (light by default).
- Weight is **medium to heavy** because of the photos; the fonts and motion are light.

---

## 6. The three directions side by side

| | A. Daily Paper | B. Toy Box | C. Big Picture |
|---|---|---|---|
| Page | paper `#FBF8F2` | white with a violet tint | white |
| What carries colour | topic pastels, violet today card | buttons, posters, verdicts | the photos themselves |
| Difficulty | bars + word, thin strip | sheet colour sky/violet/ink + bars | chip + bars |
| Type | Libre Franklin + Literata (Mukta for Hindi) | Nunito (Baloo 2 for Hindi) | Anek (Latin and Devanagari) + Onest (Cyrillic) |
| Numbers | newspaper serif figures | rounded, extra heavy | condensed poster figures |
| Cards | flat, hairline | solid lip, stickers | photo-first, soft shadow at rest |
| Rush | stacked, photo left | stacked, sticker photo | side by side, photo on top |
| Rank | index cards on a dotted line | light road, round photo tokens | ranked ladder with giant numerals |
| Reveal | flip | amber beat, then pop | colour block slides up, count-up |
| End | stats + histogram | stat tiles + medal slam | 2–3 story cards + share card |
| Cheap phones | lightest | medium | medium to heavy (photos) |
| Best for | Europe, US, adults | India mass market, teens, families | sharing, photo categories |

---

## 7. Ingredients for the crafted direction (the strongest ideas, chosen for Skala)

These fit Skala specifically: a game about ordering numbers, with square photos, a daily, and friends.

1. **The number side** (Hitster, plus the Higher Lower count-up). Every card has two faces: the thing (photo and name)
   and its number (one big figure on a colour block). The reveal turns the thing into its number: a slide-up in Rush, a
   flip on Rank. One gesture, the same everywhere.
2. **One colour, three jobs** (my own idea, from gaps A10). Each photo's average colour is (a) the placeholder while it
   loads, (b) the colour of its number block, and (c) the colour of the share card. Every card looks different with no
   extra design work, and nothing on screen is ever blank.
3. **Giant rank numerals** (the Netflix Top 10 row). Rank's placed tiles carry their position as a big outlined
   numeral, and the home's "Top this week" row uses the same numerals. For an ordering game it is the most fitting
   familiar pattern available.
4. **The amber beat** (KBC and Millionaire). The pause Skala already has (250/700 ms) gets a colour: chosen = amber,
   then right or wrong. Familiar to every KBC viewer, and to Millionaire viewers in Europe, Japan and Korea.
5. **Shake, then the solved band** (Connections and Wordle). A wrong tile shakes for 150 ms before it hops (A5), and the
   end of Rank collapses into one band in true order, which becomes the Review.
6. **A home card that knows where you are** (NYT Games hub). Today's card shows "Play", or "5 of 8 placed", or
   "Done · 7 right" plus your mini result. There is a greeting by time of day, and "Riya beat your score" from friends
   (Apple Games challenges).
7. **The kind comparison graph** (Puzzmo, plus Skala's rule). "Equal or better than 72% of today's players" is drawn as a
   small histogram with your bar marked. It shows only at 50% or more. Rarity lines are added ("Only 6% placed this one
   right").
8. **Story end, then a photo share card** (Spotify Wrapped). 2 or 3 cards with one big number each, skippable in one
   tap; the last is a 9:16 card with your best tile's photo and its number (share cards with a picture travel; a grid
   only travels for Wordle).
9. **Friends the way India already plays** (Ludo King, Kahoot). "Play with friends" is its own big button; a big room
   code in the poster numerals (Kahoot's game PIN); WhatsApp first in the share sheet in India; GeoGuessr Duels' two
   health bars for a live friend game.
10. **A type and colour system made for 14 languages and cheap phones** (my own, from §2):
    - A digits-only poster face (a few KB, works in every script), with units in the text face at 55%.
    - Text in Anek (Latin and Devanagari) or Nunito plus Baloo 2; Cyrillic covered; CJK from the system.
    - Lips on buttons only; flat cards; transform and opacity only.
    - Difficulty as bars plus a word, never green or red. Colour plus a shape for every meaning.

**A possible recipe for the crafted direction:**
- C's photo cards and poster numbers (1, 2, 3).
- B's warmth on buttons only: the violet and yellow lip buttons, with springs kept to the reveal.
- A's calm page and flat cards around them.
- KBC's amber beat (4) and Connections' shake (5).
- Wrapped's end (8) and Ludo King's friends (9).

It keeps today's violet and yellow (recognition), drops the saturated game pages (light by default, for real), and
lets the photos supply the colour from 2 Dec.

---

## 8. What I could not verify (check before a mockup copies it)

- Exact current colours of NYT Games, Wordle and Connections; Hitster's card colours and year size; GeoGuessr's result
  screen; KBC's TV graphics; Ludo King and WinZO screens. All are marked (seen), from how the products look, with no
  page that states them. Check against the live apps or store screenshots.
- Whether Nunito, Libre Franklin, Literata, Anek and Onest have tabular figures and a ₹ glyph. Open the font files
  (e.g. `fc-query` or fontTools) before choosing.
- Puzzmo's own site refused automated fetches. Its look here comes from a reviewer, not from the site.
- The Netflix tech blog ("Artwork Personalization") refused the fetch (403). The 82% and 1.8 s figures come from
  Netflix's own 2016 post, cited above.
- Device data for Skala's players (Vercel Analytics) wasn't read. Whether the "budget Android" weighting is right for
  this game's real players needs his Vercel country and device view (ROUND27 1.6).
