# Round 30: launch-ready, Part 1 (the game) and Part 2 (legal) of LAUNCH.md

Started 28 Nov 2026, the day Round 29 went live. **This file is the truth for the round.**

## His brief (28 Nov, while away: "without asking me any questions, take judgement calls ... finish everything in one go")
1. Polish to a designer's standard on every screen, phone and computer, light and dark; finish Round 29's design sweep
   leftovers (one icon-button style, one section-label style, one selected style, one field style, everywhere); check every
   screen at 320, 390 and a computer, in English and German.
2. Round 29's owed items: Rank on short computer windows (1000x570, 1280x800 while dragging); card names cut at 320 px and
   the hand's label covering the "?"; Film mode on a computer; content: the same thing with two numbers in two categories
   (giraffe, Paris), cricket ratings for the UK, IPL auction prices in lakh.
3. Refresh stale numbers (followers, net worth, prices, streams, population, subscribers); the date in the scope line;
   translate changed text into 13 languages.
4. Judge by looking: his brief line by line against the real screens, animations filmed frame by frame.
5. Trademark research on "Skala" (India, EU, US, both stores). 6. Terms of use (terms.html), linked from Settings and the
   store listing; privacy.html re-checked against Round 29. 7. Photos of real people: a one-page memo, recommendation as
   an MCQ: **his decision**.
Release as usual: 13 languages + second read, full checks, deploy, live check, this file, memory, LAUNCH.md rows.

## Judgement calls (he asked for none of these to be put to him; each is reversible)
- J1 Design: the design sweep's 20 rules (research_notes/Round 29/design_sweep.md section 4) are the standard; where a
  rule and his earlier ruling differ, his ruling wins.
- J2 Photos of real people: nothing changes in the game until he picks (memo: research_notes/Round 30/photos_of_people.md).
- J3 Name: Skala stays; "Skala: Trivia Game" is already the store title. No rename, no filing (report:
  research_notes/Round 30/trademark_skala.md).
- J4 Stale numbers: only two categories were not checked since Round 26 (every other count was re-read 17-26 Nov):
  Football clubs on Instagram (August) and Population (no date). Both refreshed; Population uses the UN's mid-2025
  estimates for every country and territory, so the Vatican reads 501 (its own count says 882) for one consistent basis.
- J5 IPL auction prices are stored in rupees and printed the Indian way (lakh below a crore): "₹10 lakh", "₹27 crore".
- J6 Paris (and Tokyo, LA, São Paulo) keep two numbers: Population counts UN urban areas, the city lists count city
  limits, and each basis line says so; a city game never mixes the two. The animals were different: Weight now uses
  Animal weight's figure, source and description for the 8 shared animals (giraffe 800 kg, sperm whale 28.5 t...), and
  their translated descriptions were copied across, so nothing new to translate.
- J7 Cricket for UK players: in cricket categories the "Europe" familiarity column is only used where cricket shows
  (the UK and Ireland), so it now rates English greats and global stars as well known (Root, Cook, Anderson, Broad,
  Stokes, Lord's...).
- Design (JD, src/*.css and the UI parts of src/*.js; before/after contact sheets in test/out/r30-look/):
  - JD1 One round icon button = the 40 px grey circle (.ru-round) on pages, sheets and detail cards; games keep the
    40 px key, r12 everywhere (the climb's key was already 12, the others 14). Hearts on cards (30 px toggles) and the
    header's flag (32, beside the 32 px streak pill) are not icon buttons and stay.
  - JD2 Section label = overline + hairline, and the hairline is ink everywhere (his Round 28 pick, "labelled rules";
    Play's shelves had grey ones). Exception: on the Settings page Sound is a row of the GAME group (sentence case like
    the rows under it), because an overline under GAME read as a second section; in the sheets it is an overline.
  - JD3 Segmented controls: purple thumb with white words in light; in dark the thumb is the light purple, so its words
    stay dark (#17122B) for contrast, as before. Filter chips: one outlined chip, ink when chosen (History's and Know
    me's were two looks; Know me's chosen chip was white on white).
  - JD4 One field (52, r12, grey well) includes the All topics search (was a 48 pill) and Call it's date and time.
  - JD5 Page primary = 52 everywhere (base was 54; the friends sheet 58; the room's Start 62; the yellow box's Send 48).
  - JD6 Links: ink 15/700, no underline, no purple (Change, Lock my call ›, Nudge, Add an option, Report). The language
    list keeps purple for the chosen language (a selected state, not a link).
  - JD7 A sub-page title too long for one line is set smaller (down to 18 px); only a title that still cannot fit wraps
    ("How well do you know me?" at 320, Indonesian at 390); no copy was shortened (no new words).
  - JD8 Rank on a short computer window: the app's 560 px floor yields to the window (min(560px, 100dvh)), the old
    road's padding no longer applies to the Card Table, and the card in hand shrinks before the column. The hand's
    label always starts right of the "?" (it covered it on low cards and on long names).
  - JD9 At 320 px a Card Table card drops its thumbnail (the photo is right under it) and its number is fitted to half
    the band, so names keep two lines; numbers may go down to 24 px (was 29).
  - JD10 Quiz on a short phone (320 x 640), once answered: the question and time bar (already read) and the yellow
    "Taller than X" reference step aside, the photo takes what the answers leave and the rows close up, so the sheet
    covers nothing (it covered two of four answers); the "who" under each number hides there (the sheet names the one
    picked). Phones taller than 700 px are unchanged.
  - JD11 Film mode on a computer: header, cards and address in one 480 px column; the cards share the height; the "or"
    sits at the right of the seam, off the first card's name plate.
  - JD12 Rush cards show two lines of description (the look file cut them to one, against table.css's intent); a long
    verdict ("It's Great Pyramid of Giza") wraps to two lines instead of an ellipsis (20 px at 320).
  - JD13 The Terms of Use row reads "Terms of Use" (the brief's words and terms.html's title) next to "Privacy policy";
    it is English until the translators add it (the unit test lists it for 13 languages).
  - JD14 On 320-360 px phones today's card puts its key under the name (a long "Continue" in Russian left the name 87 px
    and split a word); 390 and up keep the key beside the name.

## Status
- [x] Part 2.7 trademark research (research_notes/Round 30/trademark_skala.md)
- [x] Part 2.10 terms.html written; privacy.html re-checked (three ways, favourites, challenge inbox); sitemap, store
  listing
- [x] Part 2.4 photos memo (research_notes/Round 30/photos_of_people.md). **His pick (4 Dec): keep the photos; the
  guardrail goes in the Terms, "nothing like report on every card"; people can write through the help or contact
  section.** terms.html (4 Dec): a line in In short, takedown through Send feedback in Settings or by email within 48
  hours (section 3), and a photo of a well-known person only next to a fact about them, never to sell, never edited
  beyond cropping, never made with AI (section 5). There is no accept step for the Terms in the game, and none was
  added (no friction). Still policy, not code: no real faces in the icon, store pictures, ads or share pictures.
- [x] Trademark: his question "Do I need to register before launching on Play Store?" Answer: no (Play doesn't ask for a
  registration); filing stays his choice.
- [x] Settings links Terms of Use (3094a8f5), in 13 languages since 4ef53497
- [x] Content: refresh (clubs 39/39 to Nov 2026, population 46/72 to UN mid-2025), duplicates, UK cricket ratings, IPL in lakh (4fa9f68d)
- [x] Design: one icon button, one section label, one selected style, one field; owed UI items; every screen at 320/390/
  computer, light/dark, en/de (3094a8f5, d6d7c977, 56d5fe1b, 65c22b02, 4c391166, 75d78cab; JD1-JD14); checks after the last of them: main suite 2,687 pass / 0 fail, phone suite 2,512 / 0 (play.py fits: 0 names past two lines at 320; never_stuck green at 1000x570 and 1280x800; final.py names_fit and round9 Film mode green); script 169.4/170 KB gzipped, styles 218.1/225 KB (41.9/44 gzipped)
- [x] Translations + second read (4 Dec, 4ef53497): "Terms of Use" and the two new scope lines in 13 languages; the
  second reader kept all 39; unit tests 130/130
- [x] Found on 4 Dec and fixed (6820eda3, 12a14b4d):
  - Film mode did not come back on load when the game had no cloud config: the line sat after `if (!this.cloud) return;`
    in ready(). The live site has the cloud, so players were not hit; found while recording the launch clip.
  - `tools/pics.py verify` (6,569 pictures re-read on Commons): two Bollywood photos were deleted on Commons
    (bollywoodstars-78, -94; turned down and hidden, those two tiles ship without a photo), two licences changed to ones
    we may use (citiesfr-4 now CC0, landmarksin-5 now CC BY-SA 3.0; credited as such). 6,567 credited pictures.
  - The page's and the install dialog's description still said "50+ categories, six ways to play": now "100+
    categories, Rush, Quiz and Rank" (the manifest may not say "three ways", an older check).
- [x] Checks (4 Dec): main suite 2,687 passed / 0 failed and phone suite 2,404 / 0 on the translated build (the phone
  suite's count moves between runs, 2,404 to 2,512, with the same parts run); after the late fixes, unit tests 130/130
  and final.py names, round9 and round26_pics 83/0. **The planted-mistakes check was skipped this round at his
  request** (stopped with SIGINT partway, src/ restored clean; every fault it reached was caught); the last full count
  is Round 29's 228/228.
- [x] **LIVE 4 Dec 2026** (main 6f996697, pushed; `rankup.js?v=1294f098a0` on playskala.vercel.app and
  triviw.vercel.app; no database change this round). Live check ALL GOOD (regions and units for Berlin, Kolkata and New
  York, pictures, Rush in dark mode, 6,560 credits shown, console clean); terms.html, privacy.html and the new
  description served; German "Nutzungsbedingungen" in the live language file.
- [x] LAUNCH.md Parts 1, 2 and 5 rows (1.4, 1.9, 1.11, 1.13, 2.1, 2.4, 2.7, 2.10, 5.1-5.3); memory.

## Part 5 (after the release, 4 Dec)
- The Claude Doc **Skala launch pack**: https://claude.ai/artifact/8W58vxB29kx8VL3KSNvv4w (three LinkedIn versions with
  first comments, codes and posting times; 12 follow-up posts; the build video's shots and cut; every channel, India
  first; a six-week calendar from Mon 7 Dec; what to measure; what to check before posting). It replaces the Round 10
  pack and docs/LAUNCH-KIT.md (marked superseded). Nothing was posted anywhere.
- docs/launch/round30/: two Rush runs in Film mode, 1080x1920, 30 fps (Height 22.7 s, Indian cities 27.2 s; mp4 not in
  git), recorded headless with the page's clock slowed to a quarter so each frame is caught, encoded on this Mac with
  AVFoundation; and two before/after pictures (day 1, the first commit run as it was, next to 4 Dec).
- Owed to him: the build video (his screen), his picks (photos of real people, filing the name in India), real scores
  and numbers in the drafts.

## His brief, line by line, against the real screens (4 Dec)
| His words | What is on screen now | Evidence |
|---|---|---|
| Polish every screen, phone and computer, light and dark | One icon button, one section label, one selected style, one field, one page button | test/out/r30-look/compare-*.jpg (14 screens before/after at 320, 390, 1280; light and dark; en and de) |
| Check at 320, 390 and a computer, in English and German | 43 screens per set, 12 sets after | test/out/r30-look/after-*.jpg |
| Rank on short computer windows (1000x570, 1280x800 dragging) | The column is 207 px at 1000x570 (was 74), the hand shrinks first; dragging scrolls the top slot into view | play.py never_stuck and desktop_drag green |
| Card names cut at 320; the hand's label over the "?" | 0 of 6,742 names past two lines at 320, 390 and 1280; the label starts right of the "?" | play.py fits; final.py names_fit 12/12 |
| Film mode on a computer | Header, score, cards and address in one 480 px column | final.py round9; compare-1280 sheets |
| Giraffe and Paris with two numbers | Animals share one figure; cities keep two bases, each named in its scope line (J6) | 4fa9f68d |
| Cricket ratings for the UK; IPL prices in lakh | English greats rated well known for UK players (J7); "₹10 lakh", "₹27 crore" | 4fa9f68d |
| Refresh stale numbers, the date in the scope line, 13 languages | Clubs to Nov 2026, population to UN mid-2025; both scope lines dated and translated | 4fa9f68d, 4ef53497 |
| Animations filmed frame by frame | Two Rush runs in Film mode filmed at 30 frames a second of game time and read as contact sheets: the colour climb, the 3-in-a-row stamp, the -5 s tag, the crimson last seconds, the end screen with confetti | docs/launch/round30/*.mp4 |

## After the release (4 Dec, his words: "if we benefit from having this ... add a terms of accept. A lot of games have this. Analyse our situation first then make a decision")
- **Analysis:** Skala lets players write what other players see (names in friend games and challenges, Call it
  questions and options, Know me lists). Google Play's user-generated content policy asks that players accept the app's
  terms before they can do that, and that the step "cannot be skipped"; App Review's 1.2 rejections ask for an explicit
  "I agree" the same way. A clickwrap (an Accept tap) also holds far better than terms only linked from Settings. The
  cost is one tap, once. **Decision: add it**, as the sheet most games show on the first open.
- **Built:** `termsAsk` in src/more.js: on the first open (and once for players from before), a sheet over whatever
  opened (Play, the favourites pick, a friend's link): the mark, "Terms of Use", one line ("To play, accept the Terms of
  Use and confirm you're 13 or older", 13 languages, second read changed id, ko, tr, zh), links to terms.html and
  privacy.html, one Accept. No close, no tap-outside, Escape and Back don't pass it, screen changes keep it
  (clearLayers skips it). The answer is kept as the terms date (TERMS = "2026-12-04"): a new date asks again. The
  cookie card in the UK and Europe waits until after Accept. terms.html says how they are accepted, states no tolerance
  for objectionable content or abusive players, and says a change that matters is asked again.
- **Tests:** every test and tool browser starts with the terms accepted (TERMS_SEED, off where a tab says noTerms);
  final.py round30_terms (17 checks: shows, names the age, links both pages, can't be passed, Accept keeps the date,
  never again, an older date asks again, over a friend's link, German, cookies after it); two planted mistakes added.
- **Found:** both stores also ask for a way to **block** another player beside Report (Google: "a function for users to
  block others"; Apple 1.2: "the ability to block abusive users"). Skala has Report, not Block: LAUNCH.md 2.12.
- **Found by the full suite and fixed (4 Dec): Rush on Medium sometimes dealt two cards the player's region doesn't
  know well** (Europe: Kolkata v Jakarta). The rule "one card of every Medium pair is known well here" (Round 25) held for
  a fresh pair but (1) not for the partner of the card that stays after a right answer, and (2) not once a small pool
  was all seen (a Population game of cities has 22 cards), when the deal fell back to two neighbours. Now the kept
  card's partner keeps the rule, and after 20 tries a pair starts from a well-known card (one seen before if all have
  been). round26_rush passed 6 of 6 runs after the fix (it had failed about 1 in 3).

## His list after the release (4 Dec, "build what you can now")
- **Block** (both stores ask for it beside Report): see LAUNCH.md 2.12; supabase/migrations/20261204000000_round30_block.sql;
  `safety()`, `blockPick()`, `blockAsk()`, `blockedPage()` in src/more.js; rooms, Know me, Call it and the challenge inbox
  (which also gained Report); final.py round30_block (23 checks, two phones, the server's tables).
- **The Quiz on 320 x 640:** a long name on the photo no longer runs under the number (it wraps beside it, quiz.js
  measures the room); answered rows get 4 px above and below (all rows still end above the sheet).
- **Rush descriptions:** two lines held about 34 characters and cut 2,708 of 6,742 English details (40%); a helper
  shortened all 2,708, which dropped real hints (nationality, field), so the lead reverted that and made the card show
  three lines instead (look.css), and only the 87 still cut were shortened (f6c50776; test/rushfit.py measures it). Name
  plates in a pair are as tall as the taller one. Other languages at 390 with three lines are still cut in places: es
  332, pt 262, fr 326, de 524, it 244, nl 301, ru 862, tr 176, id 194, ja 491, ko 1, zh 76, hi 0
  (test/out/rushfit-langs.json): owed, his call (about 3,800 translations to shorten, each read twice).
- **Photos:** 30 tiles that had none (bbff5987, incl. Kiara Advani and Tara Sutaria again), then a tool fix: a brand's
  or club's account among people (kinds.json) is no longer treated as a person, so its stand-in photo ships; of 30 such
  photos 20 shipped after a look and 10 were turned down for a brand name or logo in view (cdd5ee12). 6,292 of 6,742
  live tiles pictured (93.3%, was 92.6%); verify: 6,612 re-read, 0 to look at.
- **Store listing** (store/LISTING.md): the description rewritten for the game as it is; diagnostics and blocks in the
  data-safety answers; support URL; keywords with "trivia". Store pictures remade with tools/store-shots.py.
- **Support page** (support.html), linked from Terms, Privacy, the sitemap and the listing. It says progress stays on the
  device: update it when Continue with Google goes live (LAUNCH.md 4.8).
- **Error reports** from real phones (LAUNCH.md 4.5) and **next-day return by link code** (4.4): migration
  20261204000001; `watchErrors` in src/more.js; analytics.html; final.py round30_ops (8 checks). privacy.html says both.
- **Backups** (4.6): scripts/backup-db.sh + scripts/backup-install.sh, launchd com.agosh.skala.backup at 03:30,
  ~/Backups/Skala, newest 30; restored to a scratch database once and the counts matched live.
- **Script budget** raised from 170 to 172 KB gzipped for the store-required Terms and Block (scripts/build.mjs says why).
- **Not built, and why:** app links and store buttons (need his Play account and the store addresses); the teaser (the
  script first); the planted-mistakes check (his rule: only after everything, and only after asking him).
- **Checks for this batch (4 Dec):** main suite 2,732 / 3 failed, then fixed: (1) two dashboard checks broke on my own
  test data (device codes "blk0asha" contain a name; leftover rows), so the tests now use neutral codes and clean up;
  (2) the new error reports caught a **real bug**: Rank's first-time hint fired after the player had left the game and
  threw "Cannot read properties of null (reading 'line')" on the home (table.js coachClassic; guarded). Reruns: the
  dashboard parts 60/0, coach/round29/round28 130/0, unit 130/130, phone suite 2,4xx / 1.
  **Known flake, not fixed:** play.py never_stuck "mouse reaches space 0" (a mouse drag to the very top space of Rank
  on a 1000x570 window) failed 1 run in 3; it passed in every earlier full run today. Owed: find why the top slot
  sometimes doesn't open under the test's pointer timing.
- **Release held for his yes:** the Supabase CLI (3.5.0) now refuses to apply production migrations from an agent run
  without the person's confirmation. Two are waiting (20261204000000_round30_block, 20261204000001_round30_errors_returns);
  the game's new code needs them (Block, the challenge inbox with the device, error reports), so the deploy waits too.
- **LIVE 4 Dec 2026, evening** (his yes for the database): the two migrations applied to production; main 8cab731b,
  `rankup.js?v=1b853f1477` on playskala.vercel.app; live check ALL GOOD (6,610 picture credits shown); support, terms and
  privacy pages served; my_blocks, my_challenges(inbox, dev), errors_list and link_returns answer in production.

## Paused 4 Dec (his request: stop safely, restart at medium effort). Where everything stands
- **Shortening cut Rush descriptions (his "fix everything"):** applied in i18n/<lang>.json, NOT second-read, NOT
  deployed. Finished and measured 0 clamped at 390: de 483 lines, ru 827, pt 235, it 212, ja 265 (ja still 198 and zh 74
  clamped, all ENGLISH fallback text from decks with no ja/zh translation: Rubik is wider than Inter; fix by translating
  those decks, a CSS change for Latin text in ja/zh, or shorter English), zh 2, ko 0. Stopped mid-way (lines applied but
  not re-measured to 0): es 297, fr 294, nl 274, tr 153, id 176. Every new line is also in test/out/shorten/<lang>.json.
  Next: re-measure es/fr/nl/tr/id (`python3 test/rushfit.py --langs es,fr,nl,tr,id`), finish them, then second readers
  for all (brief: docs/translation/BRIEF-R30-SHORTEN.md), build, suites, deploy.
- **Photos (his yes):** tools/pics.py and test/pics.test.mjs accept the UK Open Government Licence; data/pics/titles.json
  started on Luis Suárez. Not run yet: fetch/credits for Attenborough and Suárez, the harder search for ~27 brand/club
  accounts and the 10 turned down today.
- **Resumed at medium effort and LIVE (4 Dec, night, rankup.js c544953ea1):** every language's Rush descriptions fit
  three lines at 390 (about 3,200 translated lines shortened, all second-read, 125 corrected; ja/zh Latin text in
  Inter); photos 6,620 (Attenborough under the UK Open Government Licence, Luis Suárez by hand, stand-ins for Zara, IKEA,
  FC Bayern, Real Madrid, FC Barcelona, ICC; two shipping photos with adverts replaced); main 2,735/0, phone 2,396/0,
  live ALL GOOD. Still no photo (every candidate shows the brand or a person): Lacoste, Coca-Cola, Ryanair, UAE Team
  Emirates, WWE, NBA, Netflix, National Geographic, T-Series. LinkedIn: seven drafts (three rewritten, four new angles)
  in the launch pack doc.

## 13 Dec 2026: his five notes on the main game (his picks: full colour, the spotlight tour, per 100 ml / 100 g)
- **Mode colours darker (pick C, full colour):** on Play, a topic and All topics the page IS the way's colour (Rush
  #0C8478, Quiz #5B3FD6, Rank #D63339) with white words; the chosen chip white with the colour in it. Cards, today's
  game and the yellow box keep their own colours. Dark theme unchanged. (src/play.css)
- **First-open tour of the three ways (pick A, the spotlight):** every device sees it once after this deploy (key
  coach:modes), after the Terms and the cookie card; the page dims, the real chips stay lit, each step chooses one way
  (the page takes its colour) with a small moving example on real Height cards and one line in his words' spirit (no
  "fast", no "bigger": "Two cards at a time. Pick the one that answers the question"; "10 timed questions. How many can
  you get right?"; "Put the cards in order, one at a time. Three wrong and the game ends"). Skip, Esc, Got it;
  Settings > How to play shows it again. Every test harness seeds coach:modes (sessionStorage noTour turns it on);
  final.py dec13 tests it. (src/play.js modesTour)
- **Difficulty (his "randomly easy in even hard and medium"):** Rush chose pairs by places apart in the list, never by
  the numbers, so wide-spread categories gave obvious pairs: simulated over 113 categories, 56% of Medium and 64% of Hard
  pairs were over 4x (Hard 2.2x) or 35 (15) years apart. Now Medium and Hard pairs come from a band of the numbers
  (T._.band: Medium 1.3-3.5x / 5-30 years, Hard 1.05-1.8x / 1-12 years; temperatures by places): 0% in the same
  simulation. The Quiz uses the same band (pairs, the four of top/which/order, the wrong numbers, Pick-n). Rank's
  deal (engine.js nearLine, not today's game) passes over a tile far from its neighbours: Medium 2.0% -> 0.4%, Hard
  5.1% -> 2.9% obvious (the rest: small less-familiar pools, kept so Hard still leads with less familiar cards; the closer tile never comes from past the level's familiarity, so Medium deals no obscure tile).
- **Answers shown too briefly in games with no clock:** Rush with no clock holds a right answer's two numbers 1 s
  (was 0.25 s); its third miss answers in the same sheet as the others, then "See how you did" (was 0.7 s to the
  results); Rank's last wrong card stays in its true place 1.5 s before the results (was 0.4 s). Timed Rush unchanged.
- **Amounts (pick B, per 100 ml / 100 g):** caffeine and sugar per 100 ml, calories per 100 g, each with a reference
  in its basis line, short enough to show whole in a game's header ("Per 100 ml. Brewed coffee: about 40 mg", "Per 100 ml.
  A teaspoon of sugar: 4 g", "Per 100 g. An apple: about 52 kcal") and in the questions ("Which has more sugar per 100
  ml?", "How much caffeine in 100 ml?"). Every card's number divided by its serving (the card's own label or source; 40
  serving sizes researched from the makers' guides, scratchpad sizes_found.json). Facts that compared whole servings
  ("nearly twice the energy of a McAloo Tikki", "A Short has 15 g") now read "Per serving: 340 kcal" (22 cards, all
  languages). Left out: solid foods from caffeine (two chocolate bars, tiramisu), drinks from calories (six), Pepsi from
  caffeine (the same 10.3 mg as Coca-Cola), and seven calories cards whose weight isn't published or doesn't match its
  figure (three Domino's India pizzas, PaNas 1, Ayam Krispy, Wendy's UK Baconator, Sukiya Mega). New, from makers' labels,
  USDA or Brazil's TACO table: Espresso, Cappuccino, Fuze Iced Tea Lemon; Heinz Tomato Ketchup, Raffaello, Orbit,
  Avocado, Olive oil, Meiji Bulgaria Yogurt, Feijoada, Tapioca with butter, Amul Butter, Heinz Beanz, Kimchi, Pecans
  (caffeine 52 cards, calories 53, both fit for every level). 8 of them pictured (turned down by eye: brand packaging,
  a painting for Raffaello, a tree for pecans, the Portuguese feijoada). Full sweep of the other 141 categories: none
  mixes serving sizes (protein is already per 100 g, water per kg; prices and the rest are whole things).
- **Tests brought up to date with the 4 Dec Play change (543d21c7):** two favourites (not three), "High score N" with no
  name in the game, no shelf row for a new player; and with today's: the full-colour home, Settings > How to play opening
  the tour, the new basis lines.
- **Translations:** the 7 new lines, 3 basis lines and 3 questions in all 13 languages (no second read, his rule); and
  "Next" fixed where it read as "your turn" (es Le toca, fr À son tour, it Di turno, de, pt, ru, tr, ko, zh): every use
  is a Next button.
- Budgets: rankup.js 175 KB gzipped, rankup.css 230 KB raw.
