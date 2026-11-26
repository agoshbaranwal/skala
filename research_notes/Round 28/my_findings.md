# Round 28 diagnosis: what I saw myself (27 Nov 2026), before the reviewers' reports

Screens: test/out/audit/phone and /desktop (tools/audit.py; 71 each; pictures on; a returning player, then a first-timer).

## Broken (players see it today)
1. Real or fake prints the word "null" twice under the answers (modes.js `fk.replaceChildren(owner ? .. : null, ..)`:
   replaceChildren turns null into the text "null"). 51-real-right, 52-real-wrong.
2. Fastest Finger's clock runs from the moment the screen opens (0.1, 0.6, 1.3, 1.9 s in 38-40) while the names are
   still being read. The lock button sits disabled and grey until all four are tapped.
3. Groups: a selected tile barely changes (a slightly darker tint and a thin border: 45, 46); a wrong check shows nothing
   readable; the four mistake dots have no label; "1 mistakes" (49).
4. Rank: "You missed this one before" label sits on top of the hand's name (33-rank-after-wrong). The first-timer's coach
   hand draws a yellow ghost tile over the hand's text (71).
5. The logo loses its top bars on some pages (desktop Friends, Settings "Download the app" icon is a lone yellow bar).
6. Home streak banner breaks "12-day" across two lines ("12-" / "day streak").
7. Groups and Survival end panels open on an empty coloured block with a drawing when the star tile has no photo.

## Inconsistent
8. Today's puzzle offers Rush and Rank only; every category offers six ways (24 vs 22).
9. The category sheet's grid of ways: Rush full width, then five in two columns, Real or fake alone in the last row;
   Rank carries a NEW badge although it's the original mode; on today's sheet Rank sits alone at half width.
10. Topic grids mix two card styles: photo cards with the name over the photo (Sports, Food, World) and white cards with a
    coloured icon and the name below (Movies, Music, Games, Books by year). The home's topic posters are drawings while
    their categories are photos.
11. History rows: games show the category drawing; Call it rows show the full question as the title ("Who finishes
    highest in the league?") and "3 of 5 points"; Know me rows "Riya's favourite foods". "Your bests" chips show three
    numbers with the same icon and no mode (16, 19, 11: which is which?).
12. End panels list the same buttons differently (Play again big, then a coloured promo card for another mode, then
    Challenge/Review/Home); Groups' panel has Share as the big button and Play again small.

## Not refined
13. Header rows: a lone flag, moon and streak pill float at the top of the desktop content column; the phone home header
    is crowded (logo, flag, moon, streak).
14. "Your game / Worldwide box office / Continue" card: a purple "Your game" label above, plain.
15. Rush clock: a full-width black bar with the time in a white pill in its middle and an unlabeled pill of three dots at
    the end; "-5 s" floats above the dots.
16. Rank board: one tile in the middle of a tall empty board, tiny + buttons, TALLEST and SHORTEST pills far apart.
17. Survival: "No clock" written in the status row; hearts row on its own line with a big gap.
18. Fastest Finger, Real or fake and Groups use half the phone screen; the rest is white.
19. Category grids: three small cards per row, long names in three cramped lines, big empty space below.
20. Streak page: "12" and "day streak" sit on different baselines; the "?" floats.
21. You: "Hi Asha" with a waving-hand emoji; three different card styles; badges as plain circles.
22. Settings: a long flat list; Cookies as a bare toggle; "Download the app" with a broken icon.
23. Desktop: every page is the phone column in the middle of a 1440 screen with a sidebar; the games are phone columns
    with white margins; Rank's desktop board has wide empty areas.

## Content
24. 4,084 of 8,226 tiles (50%) have no photo; 28 categories have none at all (films, TV, songs, albums, games, books,
    Eurovision, Olympics, World Cup, Champions League...). Covers: Sugar = a tray of speckled eggs, Population = a
    red/white band, Water footprint = corn, Calories = a bottle of oil, Weight = a golf ball, Price in India = a white
    blur, Temperature = a brown texture.
25. Food and drink has five categories: Water footprint (nobody cares), Total time to make (instant noodles?), Sugar,
    Calories, Caffeine. Other weak ones to judge: Melting point, Depth, Temperature, Pokémon base stats, Horsepower,
    How long it lasts, Lifespan.

## First-time experience
26. The new modes' only teaching is one grey line of text ("Tap them in order, then lock it in", "The top four make a
    group, the next four another", "Three of these belong to other things", "No clock: the third wrong answer ends it").
    No animated demo. Rush's first game shows two lines of rules.

## Second pass (test/out/audit/phone-more)
27. Call it's home prints "null" above "Make your own call" (09-callit-home): a second replaceChildren/append of null.
28. A friend's Fastest Finger link starts the clock before reading too (14). Today's link opens Rank straight away with
    the coach's ghost tile drawn over the "FEWEST SUBSCRIBERS" pill (15).
29. Album: tiles without a photo are tall white cards with a name and a number (Petronas Towers, Hyperion, Atomium) beside
    photo cards (03-04). Medals: a grid of drawn category icons (05), unlike the photo covers elsewhere.
30. Past puzzles: a column of identical black Play pills (07). Call it make: "Option 1..4" placeholders and the browser's
    raw date-time box (10). Know me: the title wraps to two lines next to the back button; the list chips run off the edge
    ("Superpower") (11).
31. German: the streak banner and Groups tiles hyphen-break words ("12-/Tage-Serie", "Freiheitssta-/tue"); Survival's
    line runs to four lines on the sheet (19-21). Hindi/others not yet looked at in this pass.
32. Europe's first visit: the cookie card overlaps the topic posters at the bottom (23); fine otherwise.
33. "Your friend got 14" banner on a Rush link is a yellow bar above the rules text (13).
