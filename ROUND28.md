# Round 28: the polish round (his review of Round 27, 27 Nov 2026)

## Read this first

**His words (27 Nov 2026), the brief.** "In a lot of places, content is not well aligned. Do a complete sweep." "The new
game styles have a lot of issues with playing ... Fastest Finger: the timer starts before a player can read the options
... I don't see much playability in any of the game modes other than Rush and Rank." "Colours, spacings, alignments,
placement of elements: they are not polished." "In History I see full sentences ... How the app looks and presents itself
majorly shapes user experience." "You added the Your games section in Friends ... rethink the whole structure of the page
... You have full autonomy to restructure or move things around." "I like the clarity and idea of the new theme ... But
... it looks like a basic engineer made it with no input from a UI/UX designer." "When I click on today's challenge I see
2 game modes ... other topics [show] all the new game modes. Why?" "The new games should at least have a quick visual
animated tutorial." "Groups: on selecting there is not enough feedback." "Tons of places where there is no image ...
whatever is fairly known has to have a decent photo." "No one cares about water footprint. In food couldn't you come up
with better topics? Same for so many categories." "Recreate Real or fake ... the most standard trivia mode." "Think about
not just that but all other similar cases." "Don't think about launch. We can launch a year later. Focus it to make the
absolutely best app."

**The rules this round is judged by** (memory: skala-designer-polish-bar): every mode as playable as Rush; no clock before
reading; clear feedback on every tap; a first-time animated demo; the same ways to play everywhere; labels, not
sentences; structured pages; one design system applied everywhere (phone and computer); a photo on everything;
categories people know and care about. Each complaint is a category: find every instance, report the count.

**How this round was diagnosed.** `tools/audit.py` photographs 71 screens on a phone and on a computer (a returning
player, then a first-timer) plus 24 more with `audit.py more` (tile details, album, medals, Call it, Know me, the friend
room, challenge links, dark, German, Europe's first visit). Then five independent reports, all in
`research_notes/Round 28/`: `my_findings.md` (mine, 33 items), `design_review_pages.md` and `design_review_games.md` (two
designer reviews of the screenshots), `modes_research.md` (how the best trivia games do it), `categories_review.md` (every
category judged), `pictures_plan.md` (legal photos for every tile).

---

## Workstreams

### A. One design system, refined (applies to every screen, phone and computer)
From design_review_pages §A and design_review_games §C.
1. **Type:** Inter for words in four styles (Title 28/32 800, Heading 20/24 700, Body 16/20 600, Meta 13/16 500 grey),
   Anton for numbers and the one hero name per screen (64, 36, 24). Every proud number in Anton: streak, stats, bests,
   scores, History results. Drop Rubik and weight 900; no text shadows; nothing under 13 px.
2. **Spacing:** 4·8·12·16·24·32·48 only; one 16 px left edge on the phone (24 inside the computer column); heading to
   content 12, between sections 32, inside sheets 24; list rows ≥56 (64 with a picture).
3. **Surfaces:** four kinds only (surface card, hero, colour tile, picture tile); corners 12/16/24/round. Per the
   direction he picks (decision D5), with or without soft depth.
4. **Colour:** purple means selected/on/progress only; green right, red wrong, orange streak, gold/silver/bronze medals;
   8 clearly different topic colours (packs take their parent's); no gradients in the interface.
5. **Controls:** one primary pill (52), one secondary (grey), one icon button (40 grey circle), one segmented control,
   one way to show "selected" per control type; option cards get a purple ring and a check.
6. **Pictures:** one picture per category everywhere (grid, sheet, History, You, friend games); one icon set for the
   interface; no emoji; the logo fixed on every page.
7. **Photo tiles:** one scrim (0→65% black over the lower 55%), a hairline, units in lower case at 60% size, a number and
   its unit never split, a designed fallback for any tile without a photo (never in hero spots).
8. **Motion vocabulary:** press 0.97; selection lifts with a ring on an overlay above the photo; right = green ring and
   check pop, number counts up; wrong = red ring, shake, the right one turns green at the same moment; life lost = the heart
   cracks; sheets slide up.
9. **Computer:** one content width (1040) beside a 240 sidebar with its border; Home, History and You in two columns;
   category grids 6 across; games in Rank's three columns (rail · stage · what just happened); keyboard in every mode.

### B. Gameplay (design_review_games §A-D, modes_research)
1. **One game frame** for all modes: top bar · status row (level, score in Anton, best) · meter row (Rush's time, hearts,
   or ten segments) · question slot (Anton, names the property; verdicts appear here on screen) · stage anchored to the
   thumb zone · docked action. No instruction lines in the layout.
2. **Fastest Finger:** read beat (question, then the four tiles deal in); the clock waits for the first tap or 2.5 s;
   a 10 s limit per set; the fourth tap locks (no Lock button); a slower reveal with numbers counting up; "2 of 4 in
   place"; Next only after a miss; sets get closer as you go. Tall tiles (~128 px) filling the screen.
3. **Survival:** difficulty climbs with total right (never resets); "3 to beat your best"; hearts in the meter row that
   crack; last-heart state; a miss holds with the fact; no "No clock".
4. **Groups:** per decision D2 (recommended: printed bands with round-number limits, exactly four per band, tap the band
   to submit, three hearts, Connections-grade selection feedback).
5. **Real or fake → Quiz** per decision D1 (recommended: ten questions, three question types made from the tiles, a read
   beat, then a 15 s clock, the KBC amber lock, an answer sheet with the fact and a docked Next).
6. **Rush and Rank polish:** units, photo tiles first, fill the screen, "+3 s"/"−5 s" inside the bar, Rank's first screen
   not empty, no label over the hand's name, the coach ghost never over text.
7. **First-time demos** for Fastest Finger, Survival, Groups and Quiz: a sheet over the dimmed game with a mini replica
   played by the ghost hand, at most three 2-4 word captions, one Play button that also skips; once per mode; replay from
   the game's settings ("How to play").
8. **The same ways to play everywhere:** today's puzzle offers every way (each dealt from the day's seed so everyone gets
   the same game), as do a category, the mix and a friend's link.
9. **Compact end panel:** score on the photo, one goal strip, the fact, Play again, Challenge · Review · Home, the other
   mode as a slim row; verdict words on screen in every mode; fix "1 mistakes", Survival at 0, "null".

### C. Structure and words (design_review_pages §B-C)
1. **Home:** header (logo, streak); today's puzzle hero with the streak line inside; Jump back in (unfinished games);
   Topics (8 tiles, See all); Past puzzles row. The flag and moon move to Settings; "Play with a friend" lives in Friends
   and the setup sheet.
2. **History:** title + Share; this week as three Anton numbers; Games | Practise; one row shape (picture · short title ·
   "Mode · Difficulty · time" · score in Anton); Call it and Know me rows titled by their event or list, never the full
   question; bests move to You.
3. **Friends:** Your turn / In progress first (status rows); Start a game (three equal tiles, no tray, no tilt);
   Your friends as list rows (head-to-head, played today, Challenge or Nudge); finished friend games live in History.
4. **You:** avatar + name; streak card; stats in Anton; bests per mode; medals in words and photos; badges 4 across.
5. **Settings:** grouped (Game, Look, Language and region, Reminders, Help, Account); language and theme live here.
6. **Topic pages:** a header band (colour, drawing, count, "Play a mix"); one tile style; packs as their own section.
7. **Setup sheet:** a 2×3 grid of ways with names and icons only (no rule sentences), no NEW on Rank, difficulty once.
8. **Words:** labels not sentences; no lines that explain how the game works; NEW at most 2 per screen for 14 days and
   never on a mode already played; no emoji; one name per thing (Film and TV, All topics, Play with friends, Practise).

### D. Content (categories_review, pictures_plan)
1. **Cut:** Water footprint, Total time to make, Melting point, Depth, Horsepower, Pokémon base stats, How long it lasts.
2. **Fix:** Sugar → Sugar in a drink (teaspoons, each region's drinks); Caffeine by region; Calories → famous fast food
   and labelled packs; price lists without stamps and fees; brand lists with everyday brands; K-dramas modern hits;
   Indian TV episodes; temperature and lifespan trimmed; Birth years split (stars in Celebrities, history in History);
   small repairs (citiesid, statesin, kpopdebut).
3. **New (first wave):** Big Mac prices, Fast food chains by restaurants, Most watched on Netflix, Most followed on
   Spotify, Goals for their country, When did it happen?, Most-spoken languages, How spicy?, Protein, Apps and websites by
   launch year, Dog breeds by weight. Each with a checked source, 35+ tiles, facts, regions, photos.
4. **Pictures:** a decent picture on every tile, by the legal stand-in per kind (decision D4), one cover rule (the most
   recognisable tile, sharp, the subject filling the frame), and covers re-picked for every category.

### E. Bugs found (fix first)
"null" on Real or fake and on Call it's home; the logo on every computer page and the Settings icon; hyphen-broken words
(streak banner in English and German, German Groups tiles); "You missed this one before" over the hand's name; the coach
ghost over text; Survival's hearts on the computer; "1 mistakes"; units in capitals.

### F. End of the round (his order)
Translations of everything new (all 14 languages, second reader); planted mistakes for every new rule; the full suites
and simulations (every screen × language × width, every name measured); the audit rerun and looked at; deploy to the live
site so he can play it (launch itself waits, LAUNCH.md); the report with before/after pictures.

---

## Decisions for him (asked once, with mockups: research_notes/Round 28/mockups)
- **D1 Quiz:** the standard trivia round (recommended) / true-or-false / keep "pick the real number" polished.
- **D2 Groups:** printed bands (recommended) / drop Groups / keep tiers with better feedback.
- **D4 Pictures where the thing itself can't be shown legally** (films, TV, songs, games): the performer's or actor's
  photo (recommended) / a designed title card / cut those categories.
- **D5 Refinement direction:** shown on Home, a game and Friends.

## Build log (newest last)

## His answers (27 Nov 2026, first batch; canvas https://claude.ai/artifact/K1bLbA8jeYw3GXCJUPjfri)
- **D5 Look: not decided yet.** "I like both of them individually ... I need you to give more character to both, clean as
  well as tactile ... Don't make it look so empty and boring ... build more templates and, in both these directions, give
  much more character to it ... be creative, employ a very expert and much experienced designer ... full autonomy." So:
  a second, richer design round for both directions (more screens), then he picks.
- **D1 Quiz: A** (the standard round: ten questions, four answers, a 15 s clock after the answers show, three question
  types, a fact after each; named Quiz).
- **D2 Groups: redo it simpler.** "If the group game gives us a number of images and asks which of these buildings ...
  are above 300 m, the player has to select them. If it is asked which of these celebrities are members of Blackpink, the
  player has to select them, and that's pretty much it." Think as a game designer: timer? lives? descriptions? hints?
  shuffle? the best animation and touch effect; research similar games; **a better name than Groups**.
- **D4 Pictures: C, cut the film, TV and song categories that can't legally show the thing itself** (and anime, video
  games, Pokémon). Film and TV and Music get rebuilt from categories whose tiles are people or places that can be
  photographed (actors, singers, bands, venues).
- **27 Nov, built (look-independent part, before his look pick):** bugs: "null" on Real or fake and Call it (inserts go
  through `refill`, which skips empty children; the sweep now flags program text: `program-text`), the logo (always the
  purple tile with white bars; it was white-on-page-colour and every page is white since Round 27), units in capitals
  (numbers keep lower-case units and never split), the "missed before" tag pinned to the photo's corner, a number and its
  hyphenated word never break apart (`glue` in i18n.js). **Quiz** replaces Real or fake (modes.js; key stays `real`):
  ten questions of three kinds (number, top, which), a 0.8 s read beat, then a 15 s clock, the amber lock, the answer sheet
  with the fact. **Fastest Finger**: five sets; reading time (clock starts at the first tap or 2.5 s after the deal), a
  10 s limit, the fourth tap locks, numbers count up on the reveal, "you 3" on misplaced tiles, Next only after a miss.
  **Survival**: difficulty by total right, "N to beat your best", hearts crack, last-heart pulse, a miss pauses on the
  higher tile's number and fact with Next; "No clock" gone. **Today's puzzle offers every way** (each dealt from the day's
  seed; `dailyFinish` records the day's result for the new ways; Survival allowed on the daily).
- **Helpers running (27 Nov):** pictures (own worktree: fill kept categories, covers rule, pics.py lookups), Food decks
  (Big Mac, fast food chains, Sugar in a drink, Calories, Caffeine rebuilt), people decks for Film and TV and Music;
  research: the select-all game (renamed) and "character" for both looks.
- **27 Nov, built (continued):** **Friends** restructured (Your turn: calls and recent friend games as one list; Start a
  game: three equal flat tiles; Your friends: a list with head-to-head, played today, Challenge or Nudge; an add button in
  the header). **History**: a call is named by its event (the part before the colon), never by its whole question; the
  bests line moved to **You**, which now shows a best for every way to play; no emoji in the greeting. **Spot** replaces
  Groups (key stays `groups`): five rounds, nine photos, "Which are over 2,000 m?", tap all that fit, Check, +1/-1, out of
  20, a reveal that counts every number up (green, red, missed ring, dimmed). **First-time demos** (Fastest Finger,
  Survival, Spot): a sheet over the game with a 6 s loop on real Height tiles, a ghost hand, two captions, one Play button;
  once per way (`coach:demo:<way>`), replayed from How to play. Test suites mark demos as seen by default.
- **Second design round:** a design helper is making both looks with much more character (6 screens each: Home, Rush,
  End, Friends, Spot, Quiz) as R2-*.dc.html for the canvas; then he picks.
- **27 Nov, built (continued):** **Home** in a new order (today's puzzle first with the streak line inside, Jump back in,
  Topics with See all, Past puzzles moved from You; the theme switch only in Settings; the language flag stays for
  newcomers). **The picker**: an even 3 x 2 grid of names and icons, no rule sentences; New only on a way this player has
  never played (Rank's Round 23 "always New" kept its purpose for Rush-only players).
- **27 Nov, built (continued):** **The computer layout**: one content width (1040) on every page; Home, You and History in
  two real columns from 1180 px (`.ru-homemain`/`.ru-homeside`, `.ru-ycol`; on a phone the wrappers are `display:
  contents` and CSS `order` keeps the one-column order); the home's header buttons sit on the right. The logo is fixed on
  every page. **Pruned** 43 dead rules (old Groups, Real or fake, Fastest Finger clock) to stay under the CSS budget
  (raised to 205 KB for this round).
- **27 Nov, built (continued):** **The end panel**, compact: the score on the photo (a tile without a photo gets the
  drawing and the score instead of an empty block), one goal strip (the medal track, or marks when 12 or fewer), the fact
  (the Quiz now has one), Play again, one row of three, the other way to play as a quiet grey row.

## His answer, second batch (27 Nov 2026): **the look = A's pages, B's game pieces**
Canvas page "The look, round 2" (https://claude.ai/artifact/K1bLbA8jeYw3GXCJUPjfri). Source files to port from (exact
CSS in each helmet): scratchpad canvas28/project/R2-A-Home.dc.html and R2-A-Friends.dc.html for the PAGES (dateline
with the week strip, labelled hairline rules "TOPICS ——— SEE ALL", the ghost day numeral in today's hero, duotone
photos until revealed, big Anton counts on topic tiles, results-table rows with Anton scores, W/L form); R2-B-Rush,
R2-B-Spot, R2-B-Quiz and R2-B-End for the GAMES (warm paper only inside games? no: keep the page white, B's pieces:
chunky ink outlines, a solid lip that presses down, stickers for verdicts "THREE IN A ROW" "+3 s" "NEW BEST", lit
answer panels A-D with a purple lock then green glow, Spot tiles pressed down like keys, the medal coin, confetti only
on a new best). PNGs of all twelve: scratchpad design2/R2-*.png and R2-compare.png. Research rule kept: Rush numbers
appear at once (no count-up in Rush); count-ups only in Fastest Finger, Spot and Quiz reveals.

## What remains (in order)
Steps 1-5 are done (27 Nov; the build log below). Left: **6. Deploy** for him to play (launch waits: LAUNCH.md), then his
review. Open for later rounds: a native speaker per language (LAUNCH 1.12), a real cheap phone (1.10), the older
categories' numbers rechecked (1.11; of the 14 added this round, the last 7 were fact-checked tile by tile), the 4 pictures that could not be fetched
again (hillstations-11, priceses-r28-22, sugar-v3-51, ytsubs-86).
- **27 Nov, content and checks:** five people categories merged (from the helper's branch); **29 categories cut** (his
  pick: film, TV and song categories without a legal photo, plus water footprint, preparation time, melting point,
  depth, horsepower, Pokémon, how long it lasts): 130 -> 106; Games is no longer a topic; Film and TV = film stars' birth
  years + first Oscar win; Music = Spotify followers, monthly listeners, bands by year, K-pop debut. Christmas's puzzle
  is First Oscar win; topic lines "Stars, Oscars", "Spotify, bands, K-pop". No category has YouTube videos any more (all
  song categories went), so "Play the video" is dormant. Tests moved to living categories (Box office -> Instagram
  followers, etc.); round27_modes rewritten for the new ways (22 checks); a **round28** part (logo off the home,
  History's call titles, the demo once, glued numbers: 6 checks); 9 planted mistakes retired with reasons (their
  behaviour changed on purpose), 10 new ones added.
- **Restyle helper running** (own worktree): A's pages + B's game pieces on every screen, phone and computer.
- **27 Nov, Food merged:** Big Mac prices (The Economist, July 2026, MIT data) and Fast food chains (restaurants worldwide,
  end of 2025) added; Sugar ("Sugar in a drink"), Calories and Caffeine rebuilt as sold (new card ids, so no old
  translation lands on a new tile). 108 categories. Food's line "Prices, chains, sugar". Sentences and colours for all
  seven new categories; **a new check holds Round 27's colour rule in 20 places** (it caught seven clashes from my first
  picks, fixed). Phone suite: 2,096/2,103 before these fixes; the seven failures were this round's own changes (topic
  renamed, Past puzzles on the home, five bests, the way on Jump back in, Games gone, two colour clashes, a cut category
  in a test): all fixed and those parts rerun clean (424/424 after the colour fix).
- **27 Nov, retired, not deleted:** cutting 31 categories outright changed every past day's puzzle (the engine test
  caught it). They are back in the list as retired (`dailyUntil` 2026-11-27, `gone` 2026-11-28): every past day keeps its
  category and still opens (checked: 19 Nov, Films, plays), but they show in no list, search or friend mix, and their
  tiles left the file every phone downloads (639 -> 501 KB gzipped); a past day fetches the category's own file. 11-27
  Nov are pinned to the live game's categories in a test. Books and Champions League finals were cut too (consistency
  with his rule), with the pictures picked for them this round.
- **27 Nov, pictures, my calls (his "fill all up"; recorded so he can overrule):**
  - A brand's own card (brands of a country, founded, chains, a brand's account on followers/YouTube, a product on a
    prices card) may show the brand's product, shop or plane with its name on it: that is the thing itself. A bare logo
    or wordmark file never; a person's photo still never shows a brand (could read as an endorsement).
  - A drink sold in a can or a bottle shows the can or the bottle (Sugar in a drink, Caffeine).
  - A prices card with nothing to photograph (a stamp, a subscription, a fee, a licence) gets a stand-in of the thing it
    buys, chosen by hand, the way a country's card shows its landmark: a stamp shows that country's postbox, petrol a
    pump. Where no honest stand-in exists, the card is replaced by one that can be shown.
  - The gap when this started: 1,316 tiles in living categories (560 marked "nothing to photograph", 462 "none found",
    294 turned down, 193 of them for a brand name), plus the ten new categories (none yet).
- **27 Nov, the picture pass (by eye, every pick on a contact sheet, ~1,100 looked at):**
  - The ten new categories: Big Mac 53/53 (each country's best-known sight, 15 fixed by hand: Masada, the ECB, Arenal,
    Charles Bridge, Copán, Masmak Fort, Petra, Petronas Towers, Ha Long Bay, Taipei 101...), chains 43/52, the people
    categories 58-67 of 66-70, bands 28 -> about 45 of 67.
  - Brands: the brand's own product, shop or plane with its name (the rule above); a famous brand known for one product
    shows it (Ford: Model T, Goodyear: the blimp, Nintendo: the Famicom, Intel: the 4004, Disney: Sleeping Beauty Castle).
  - A band known by its singer shows the singer, set by hand only (Queen: Freddie Mercury, Bon Jovi, Tame Impala: Kevin
    Parker...); BTS, Blackpink and Twice use one group photo each everywhere.
  - Turned down: people standing in for a brand, a brand's logo beside a person (endorsement), alcohol (Round 26), a
    cigarette maker, dated front pages (a hint), maps, screenshots, crowds where the band can't be seen.
  - Cut (nothing honest to photograph, his rule for films applied card by card): online services (Facebook, YouTube,
    Netflix, Deezer, Dailymotion, Trivago, Ecosia, Check24, Personio, N26, Picnic, Wikipedia, Instagram's account), two
    beer brands, UPI; nine YouTube channels that are cartoons, run by children or faceless (Cocomelon, Pinkfong, Masha
    and the Bear, Vlad and Niki, Kurzgesagt, Lofi Girl, 5-Minute Crafts, How Ridiculous, Dude Perfect).
  - Inventions show their inventor when there is nothing else (Email: Ray Tomlinson, the Web: Tim Berners-Lee, Insulin:
    Banting, Polio vaccine: Salk, YouTube: Chad Hurley, WhatsApp: Jan Koum), as Mobile phone call already showed Cooper.
  - A trap found and fixed: credits run on this worktree's older picture cache deleted ~770 good pictures from the
    helper's batch; the caches were merged and the pictures restored (nothing shipping was lost; checked against HEAD).
  - Duplicates cut from the rebuilt food decks (Sprite UK/India, McNuggets 6/15, three Starbucks filter coffees...):
    one card per product; a helper is topping them back up with distinct products.
  - Film and TV: Bollywood stars (Instagram) moved in from Celebrities; a "stars' box office" category was dropped (the
    only source is licensed for non-commercial use: his 10 Nov ruling).
- **Computer home:** the side column lists the last three puzzles under Past puzzles (it was one link over an empty column).
- **27 Nov, the look merged** (helper's branch, 2 commits): A's pages + B's game pieces in src/look.css (CSS 204.5/205 KB,
  39.6/40 KB gzipped). round28 + round27_modes/look/rush 48/48 after the merge. Still rough (the helper's own list): Rank's
  crowded top bar, Rush's tenths not set smaller. The computer home's thin side column now lists the last three puzzles.
- **27 Nov, prices rebuilt (18 categories, six helpers + two top-ups):** everyday, photographable things with prices read
  on the seller's or a statistics office's own page; subscriptions, fees, stamps, passes and near-twins gone; India's
  construction costs and gold left out. My cuts after: every alcohol card (my brief had said "a pint": wrong, a card's
  honest picture would be alcohol), Numbeo prices (non-commercial licence), two raw-meat cards in Canada, a tourist
  brasserie's extra dishes. Sizes 50-55. Caveat: `price` (US) was a daily category and lost 45 of 61 tiles, so a past
  day that was "price" now deals new tiles (the day keeps its category; the same holds for sugar, calories, caffeine).
- **27 Nov, pictures 71% -> 89%** (6,004 credited); 21 covers picked by hand; the gaps left (no honest free photo found,
  searched and looked at): national football shirts, a few brands (Merck, Rimowa, Coutts...), some bands and K-pop
  debuts, ISRO missions, a few prices (Toddynho, Honda Pop, LEGO Falcon, Driza-Bone...).
- **27 Nov, translations (r28):** 13 translators running (docs/translation/BRIEF-R28.md); second readers next.
- **27 Nov night, the checks after the look:** the look's prune had taken live styles. A style diff (every element's
  computed style on 40 screens, phone and computer, light and dark, with the pre-prune files plus look.css vs now) found
  the losses: Call it's photos (grown to the whole row, names squeezed to nothing), plain rows' padding (the streak
  page's reminder), the rows card's 2 px. All restored; the rest of the diff was the look working as meant (one poster
  type size, the tab without a fill). Also: the scored rows of a decided Call it are tinted again in dark (dark text was
  on the dark page), and Rush keeps his 460 px canvas on phones. Every game screen: no difference.
- **Covers looked at, region by region:** weak picks replaced by hand (each country's best-known city, the Matterhorn,
  Jupiter, the Thames, coffee beans, Thums Up, the Corcovado train, Banana milk, Taylor Swift so Madonna isn't on two
  covers, one face per person). Big Mac prices gets a cover of its own, a Big Mac (`tools/pics.py deckcover`, CC0,
  credited like every picture): its tiles are countries.
- **The planned categories that were never built** (§D3: How spicy?, Protein, Goals for their country, When did it
  happen?, Dog breeds by weight) plus First on sale, Hours of sleep, First film role and Grammy wins: three helpers
  building them (Food was down to five categories). Netflix, Most-spoken languages and Apps by launch year stay out:
  no legal photo for a show, a language or an app, and Ethnologue's tables are not ours to reuse.
- **27 Nov, the second wave of categories (live from 1 Dec, `since`):** Protein, First on sale, Goals for their country,
  When did it happen?, Dog breeds by weight, First film role, Grammy wins (113 categories). Dropped after building:
  How spicy? (30 tiles; regions short of known ones) and Hours of sleep a day (its hard tiles were potoroo, degu, rock
  hyrax: not things people know). Two fact-checkers read every one of the 399 new tiles against sources: 13 errors
  fixed (Mbappé was the second teenager to *score* in a World Cup final, not to win one; toor dal's genome was not the
  first legume's; the Rottweiler's name means "from Rottweil"; France's kennel club, not Belgium's, recognised the
  Bichon; the Bulldog Club dates from 1875; lupini and tofu values are now for the food the detail names; Honda 37
  goals; two dogs' weights from the AKC's full range, not the males'). One fact had no source and was replaced (a
  whey soda). Translated into 13 languages, each read twice (215 + 2 lines corrected by the second readers).
- **Cut, only where the category still passes its checks:** 75 tiles with nothing honest to photograph that players
  won't miss: TV channels' YouTube accounts, satellites, auction buys, newspapers, small grounds and islands, two
  composer duos and three Indian rock bands without a free photo.
- **Pictures 89% -> 92.6% of live tiles (6,244 of 6,742); every category has a cover.** 1,227 new or changed pictures
  looked at on labelled sheets; 179 turned down (logos, flags, maps, star charts, strangers, sponsor walls, adverts,
  the wrong product, a minor, a satellite view giving an island's size away, a year printed in the picture). A trap:
  the full lookup had moved 135 shipped tiles off their good picture (onto a logo, a shared file, or nothing); all but
  4 are back on the picture that shipped. Covers by hand: the Moon landing, Messi, Beyoncé, the Vande Bharat, Himeji.
- **Planted faults, full run after the look: 206 of 220 caught.** Each miss was a fault aimed at a rule the look had
  moved, at a removed button (the moon), at code that had changed, or a chance pass; each now targets the rule doing
  the work and is caught (the Friends checks measure all three boxes and only stickers a player can see; a shared
  tour's stop must be one every region has; the contrast part removes its own calls, which round19's dashboard saw).
- **27 Nov, the simulations (his step 5):** the full suites, then the language sweep (every screen, 14 languages, 6
  widths) and the design audit (phone and computer, returning and first-time, both passes), each looked at. Fixed from
  them: the new categories' colours matched others in ten places; a two-line fact bubble touched the next strip by 1 px;
  labels spilled past their buttons on 320 px phones in five languages (Friends' boxes, the sheet's ways, the sheet's
  title "Einwohnerzah|l") because each label's box grew with its word, so fitName never saw it (Friends' call had a floor
  equal to its own size, too): labels are held to their buttons and fitted, a row shares one size; Spot cut long German
  names (Kangchendzönga) the same way; Korean names on Rush cards broke inside words; K-pop split at its hyphen on the
  home; Bollywood was a topic of one category (a fan topic now needs two). Looked at and left: screen-reader text and the
  poster's watermark (the sweep reads them as overlaps), content under the tab bar while scrolled, the fire drawn
  larger than its tap area, Burj Khalifa without a photo (no freedom of panorama in the UAE: a legal call, not a gap).
- **LIVE (27 Nov, 13:50 India time):** main at 36e15a9 (fast-forward from viral, pushed; GitHub tests green), deployed
  with `vercel deploy --prod --archive=tgz` on playskala.vercel.app and triviw.vercel.app (both serve this build's script,
  checked by hash); `test/live.py` all good (its Rush ring check moved to the new 3 px). No database change this round.
  Checks before: main suite 2,799/0, phone suite 2,212/0, unit tests 126/126, planted mistakes 220 (all bite), every
  picture's licence re-read on Commons (0 to look at). The seven newest categories enter today's puzzle from 1 Dec.
