# Triviw — design

(First called RankUp. Renamed Triviw by his pick, 8 Nov 2026, with a new mark: a T made of two
tiles, a white bar over a yellow stem, on violet. Saved progress keeps its internal "rankup" key.)

A game about putting things in order. One engine, four homes: a standalone
site, and one game each inside Utsav, On Record and Witness, each with its own
categories, words and colours.

## 1. The game

1. One tile starts on the path. The next tile arrives face down: its name and a
   short description, its number hidden. You place it where you think it
   belongs, highest at the top.
2. Right: the number is revealed and the tile takes its place. Wrong: it turns
   coral, costs a heart, and **hops along the path to where it belongs**, so the
   path is always in true order.
3. Three hearts at every level. No hearts left ends the game. Score = tiles
   placed right; streak = right in a row; best streaks are kept per category
   and per level, and give medals: bronze at 5, silver at 10, gold at 15.
4. Levels are in the cards (his idea, 6 Nov 2026). Every card is rated `known` 1, 2
   or 3 for an average adult worldwide; `decks/RATINGS.md` lists them. **Easy** deals
   only well-known cards, always from those furthest from the path. **Medium** adds
   lesser-known cards and leads with them (75%); its numbers close in after the first
   tiles. **Hard** deals everything, led by obscure cards (60%), right next to a tile
   already on the path. Exactly three random numbers per draw, so a seeded game deals
   the same tiles whatever the player answers. Tiles seen in
   recent games of a category are dealt last (the most recent 60% are
   remembered, per level), so two games in a row share as few as they can; the daily
   ignores this and is always Medium.
5. Daily puzzle: the same 8 tiles for everyone that day (seeded from the UTC
   date), always Medium, one try a day, days in a row, a result to share. Leaving
   midway keeps your place (the moves are saved and replayed), so it can't be
   restarted knowing the answers.
6. Tap a placed tile for its details and a link to where the number comes from.
7. No tutorial (his rule, 8 Nov 2026: nothing a normal person doesn't need). The rules stay
   behind the ? button.
8. Best streaks save as they happen, so leaving mid-game keeps a medal you earned.
9. **It teaches** (lightly: players come back to feel they're learning, his rule). Each reveal shows a
   white bubble beside the tile just placed, on the other side of the road (his pick, 8 Nov 2026): Right, or
   which way and how far it was off; how it compares with its neighbour; and its fact when there's room
   between the neighbours (in Rush, no fact). It goes when you pick up the next tile. Tiles you miss wait in **Things you
   learned**, kept on the device, and come back a couple of games later of that category, with a
   tag; get one right and it moves to Got it now. You can also practise them by category. The research
   behind this: guessing before seeing the answer helps memory, confident mistakes that get corrected
   tend to stick, but can fade after about a week, so seeing them again matters.
10. **Stars: removed** (his pick, 8 Nov 2026). Skip and Hint beside every tile were a choice to make on
    every turn; 5 in a row is still celebrated with its burst.
11. **World Tour**, a mode of its own: 8 stops spread across the regions, 5 tiles at each. Your hearts carry
    on, and a stop with no mistakes wins one back. Finishing earns the trophy; the best score is kept per
    level. A run draws on every category, so no single category runs out.
12. **Challenge.** At the end of a normal game or a tour, one link gives a friend your tiles in your order, with
    your score to beat, and they can challenge back. No accounts: the tiles are written in the link
    as places in each deck. A link made before a deck changed size is turned away. No medals or stars come
    from a challenge.
13. **Carry on.** One unfinished game is kept: a normal game or your own World Tour, saved from its first
    tile as the tiles dealt (in order) and where each was put. Close the page, come back, Continue: the same
    tiles, next tile, hearts, streak and stop. It goes when the game ends.
14. **Past puzzles.** Every day's puzzle comes from its date, so any day since No. 1 can be played, the same
    for everyone. Only today's counts towards days in a row.
15. **You and Settings.** Games, tiles, how often right, days in a row, best streaks and tours per level, medals
    per level (counted from 7 Nov 2026). Settings: sound, dark theme, less motion (the player's choice beats the
    device's), how to play, about and sources, install, and reset progress (asks first; keeps the settings).
16. **Report a mistake**, on every tile's details: what is wrong (number, name, fact, source, other) and a
    note; the player's own email app opens with the report written, to the address the site gives
    (`reportEmail`; the standalone page uses agoshbaranwal@gmail.com, his choice). Nothing is sent by the game.
17. **Install and play offline** (standalone page only, `install: true`): a manifest, icons and a service
    worker. The game's own files always come from the network first, so a new version is never held back;
    the saved copy is used only with no connection, or after 4 seconds without an answer.
18. **How to play** (his pick, 8 Nov 2026): Quick play and every category ask Classic, **Rush** or
    **This or that**, starting on the way you played last. Rush (round 7: every 3 right in a row adds 2 seconds). Rush (round 2): on the Classic road with
    Classic's header, the hearts replaced by a thick bar that drains, in tenths of a second, from your
    first touch; red and pulsing under 10 seconds, ticking under 5; a wrong tile costs 3 seconds ("−3 s");
    rounds of 5 tiles (a new category each round in Quick play); Classic's end panel. This or that keeps
    its two cards under Classic's header, in its category's colour, and ends on Classic's end panel. This or that: two from the category, tap the higher, one wrong ends it;
    pairs start a quarter to 40% of the category's places apart and close in (counted in places, so
    years and temperatures work). Both keep a best per category and level, and send a friend a link
    with the same tiles and the score to beat.
19. **Friends**, a fifth tab: **Settle it** (everyone ranks the same list; nobody sees an order until
    they have ranked; the group's order, the odd one out, your twin, what everyone put first or what
    split the group; pass the phone; debates and the names typed are deleted after 30 days) and
    **Know me** (friends guess your order; everything travels in the link). His note: both "need to
    be repurposed, new branding and new positioning... but keep it for now".
20. **Links that open on something:** today's puzzle (`?p=today`, straight in; home if already
    played), a debate (`?debate=`), Know me (`?k=&o=&n=`), a Rush or This or that challenge
    (`?rush=` / `?tot=` with `s`, `cat`, `lvl`), a classic challenge (`?c=`).
21. **Saved progress, optional, never a wall:** "Save your progress" in You, and once after the first
    daily puzzle. Google or an email link. What's saved follows the player to every device; two
    devices merge safely (numbers keep the higher, lists the longer, records join, a streak of days
    keeps the later day, the start date the earlier), so nothing is counted twice. The device's own
    choices (theme, sound, motion, level) and an unfinished game stay on the device. Sign out; Delete
    my account in Settings.
22. **Anonymous counts:** visits (and from which kind of link), games started and ended by kind, shares
    by what was sent, sign-ins. A device is a random code made on it; no names, no emails. The private
    page `counts.html` needs the counts key.
23. **The streak** (round 2, his picks): days, shown as a fire. Any finished game keeps it, once a day,
    by the player's own calendar. A freeze arrives every 7 days, up to 2 waiting, and covers a missed
    day by itself; more missed days than freezes end it (the best is kept). The day's first game ends on
    the streak moment (the fire flares, the number rolls, the week fills; milestones at 7, 30, 50, 100,
    200, 365 with Share). Coming back: "Your streak is safe" (the fire freezes over) or "Your streak
    ended". The home's pill dozes grey until today's game; You has the streak, the freezes and a month
    calendar. Tiles right one after another are now "in a row". The fire has no face; its life is in
    movement (docs/FIRE-BRIEF.md, src/flame.js). Leaving a game with X before it ends does not count (his pick again, 9 Nov 2026).
24. **Evening reminder** (round 2): around 8 pm local time, if you haven't played that day; an empty
    web push from a once-an-hour job (supabase/functions/remind, supabase/schedule.sql); on an iPhone
    only once the game is on the home screen. Off by default; a switch in Settings and on the streak card.

## 2. How it is built

The homes are plain HTML sites (Utsav, On Record) and one large single-file web
app (Witness), so the engine has no framework and no dependencies: **one
script and one stylesheet** that mount into any element.

```html
<link rel="stylesheet" href="rankup.css">
<script src="rankup.js"></script>
<div id="game" style="height: 720px"></div>
<script>
  RankUp.mount(document.getElementById("game"), {
    decksUrl: "decks.json",   // or decks: [deckObject, ...]
    title: "RankUp",
    storage: "rankup",        // keeps scores and settings apart per site
    reportEmail: "",          // where Report a mistake writes to; empty hides it
    install: false,           // true only on a page of its own: offers Add to home screen
    onGameOver: (result) => {}
  });
</script>
```

| Part | File | What it does |
|---|---|---|
| Rules | `src/engine.js` | dealing, the verdict, hearts, streaks, levels, the daily seed, the deck checker. No screen code; tested in Node. |
| Screens | `src/ui.js` | the Hub home, Learned, You, Settings, Past puzzles, carry on, the path, the Magnet drag (Pointer Events, mouse and touch) and tap, keys, the reveal and the hop, details, the first-game hint, the end panel, the share picture. |
| Look | `src/rankup.css` | the Hub look as `--ru-*` variables; light by default, dark only when chosen; phone, small phone and desktop by container width. |
| More | `src/more.js`, `src/more.css` | How to play, Rush, This or that, Friends (Settle it, Know me), links, the server's calls, signing in, saved progress, counts. |
| Server | `supabase/migrations/*.sql` | the database: every table closed (row-level security, no policies); only functions the game may call, each checking what it's given. |
| Stand-in | `tools/dev-cloud/` | the same calls over the Mac's Postgres, standard library only: play and test everything before Supabase exists. |
| Build | `scripts/build.mjs` | joins the scripts, bundles every deck into one file, refuses a file that is suspiciously large or a stylesheet whose braces don't balance; stamps each file's address with its content, writes `sw.js` (the offline copy) from `src/sw.js`, and puts only what players get into `site/`, which is what goes online, so the scripts, tests and notes stay private. |
| Offline | `src/sw.js`, `manifest.webmanifest`, `icons/` | the service worker, the install manifest and the app icons (`tools/make-assets.py`). |
| Decks | `decks/*.json` | one category per file, listed in `decks/index.json`. |

A deck: `{ id, name, group, property, top, bottom, format, cards: [{ id, label,
detail, value, source }] }`. `group` is the region on the home map; `property`
is the word on a face-down tile; `top` and `bottom` name the ends of the path;
`format` says how to write the number. **Every card is our own: chosen and
worded for RankUp, with a `source` URL where its number can be checked.** The
checker rejects a deck with duplicate ids, non-numbers, a card that gives its
own answer away, two cards that would show the same number, or too few cards.

## 2a-i. Round 6 (9 Nov 2026): settings in the game, friends, languages

ROUND6.md holds the detail. **A gear beside the question mark** in every game: difficulty where it's yours to change, Sound Off/Low/Medium/High, vibration, facts, motion, theme, language, feedback. **With a friend beside Play**: an invite link to a room (same tiles from one seed, played at once or later, live scores, one list, rematch), or Pass the phone. **13 languages**: English lives in the code as the text itself (`tx("...")`), the rest are `i18n/<code>.json`; a flag at the top, the names only after a tap; the phone's language first. New words go through `tx()`, or `test/i18n.test.mjs` fails until every language has them.

## 2a. Round 5 (9 Nov 2026): the current look (supersedes the look sections below)

ROUND5.md holds the detail and his exact words. In short: **the mode is the colour of the whole app** (three worlds on
`.ru[data-mode]` in src/rankup.css: violet Classic, magenta Rush, teal Higher; today's trivia and challenges are
Classic). Colour meanings are fixed: the world's colour is the place, white is content and what's chosen, yellow is go,
mint right, coral wrong. **The home's biggest text is the rule of the mode** (his pick F); **difficulty sits between
the logo and the streak**; **today's box is "Today's trivia", one small line, Play** (his pick H); **each category is
a collectible card with its own colours** (`SK` in src/art.js). **No full stops on single lines, short natural words**
(test/copy.test.mjs). **The fire keeps the outline of a fire**; a tap is a small flare.

## 2b. Round 3 (9 Nov 2026): what changed, and what it replaced

His brief: "go with the jelly fire ... Finalize in every way and for every scenario the streak feature",
then "the whole app is for trivia via ranking ... You can play the ranking trivia as classic, rush or this or
that (we need a better one word name for this one) ... it should be clear from home that it is this one game
... The friends section is separate", then an audit with "major, visible changes", polish, every platform,
live. He said: take judgement calls, don't ask. ROUND3.md and AUDIT.md hold the detail.

- **The fire is the jelly** (his pick C among six): src/flame.js. Supersedes the 8 Nov layered fire.
  **Superseded 9 Nov 2026 (ROUND7.md):** flat 2D, heavy, deep colours, a bold outline, one body, no face, no resting side tongues, and very active, like goo with a mind of its own.
- **"This or that" is Higher** (my call, from research: Duel, Versus and Face-off read as playing a person;
  Higher or Lower is the known format). Saved bests keep the inside name `tot`.
- **The home** (supersedes "Home C, four big buttons" and "one-screen home" below): today's puzzle first,
  then Play: Classic, Rush and Higher side by side with the chosen one's rule, the difficulty, search, a quick
  start (World Tour in Classic, Mix otherwise, then the categories played last) and the regions. A tap on a
  category starts it the chosen way at once: **the "How to play?" sheet is gone**. The switch stays on top
  while the categories scroll, so the way chosen is always in sight. Kept: his rulings on the category card
  (name + drawing + medal), on the Today card (nothing moving), first row + Show all on a phone.
- **Tabs: Play, Learned, Friends, You.** The Categories tab is gone (the categories are on the home).
- **The streak, finished:** win-back (3 games the day you return after a 1-2 day miss), the streak page,
  the home strip on days it needs something, a desktop panel beside today's puzzle, varied reminder words.
- **Settle it without a server** plays on one phone (Pass the phone); "Send to the group" needs the server.
- **You** has a medal case: every category with its medal at a chosen level; a tap plays it.

## 3. The look: the Hub (his pick, 7 Nov 2026)

Out of three home pages tried in `lab/home.html` (A Hub, B Almanac, C Deck) he picked **A Hub**, and that
the game screens follow it ("Follow the home"). Soft white cards with soft shadows on a pale ground
(#F5F4F9), no thick outlines; ink #17122B; one bold colour per way to play: Today sunflower #FFD23F,
World Tour violet #5A3FE0, Quick play mint #3DDC97; coral #FF7A6B for wrong; pills for buttons, the main
one ink; Rubik. Dark is a separate palette, only when chosen.

- **Home: big buttons (his pick C, 7 Nov 2026, after "make it obvious for a first-time user, buttons easy
  to reach, no tutorial, no obvious descriptions").** At the top, today's category named big under a yellow
  "Today · No. 7" label (once played: the score, its squares, Share and when the next one comes). Then
  **Your game** to carry on, if there is one. Then four big buttons in the lower half of the phone, where a
  thumb rests: **Today** (yellow, a calendar page with the date; Continue, or Past puzzles once played),
  **World Tour** (violet, a route), **Quick play** (mint, a die, and the level), **Categories** (ink, a grid,
  and how many). A name and a drawing each; one short line at most. They grow on taller phones; everything
  fits under Safari's bars at 390 by 664 even in the tallest case (today done and a game to carry on), and a
  check holds it there. On a computer the four sit in one row under today's name. One pill by the gear:
  days in a row, else medals. First visit: this home, nothing else (his pick).
  **No moving demo on the Today card** (his ruling, 7 Nov 2026: "I absolutely hate this animation").
- **Categories** is a tab of its own: Easy / Medium / Hard with a line on what each deals, then search and
  the region buttons, which stay on top while the cards scroll under them; the cards come region by
  region under the region's name. Each card is the region's **bold colour** (sunflower, violet, mint,
  orange, pink, sky, lime; coral is kept for wrong) with **only its name and a big drawing** in the
  corner and, once played, a medal (his ruling, 7 Nov 2026, after trying chips, bars and ranked examples:
  examples made the card crowded; no examples, no number). A phone shows three to a row (two under 360 px), a computer six.
- **Tabs:** Play, Categories, Friends (Settle it and Know me, since 8 Nov 2026), Learned (the notebook, with how many tiles wait to be practised) and You,
  along the bottom of a phone; one small floating bar on a computer. Exit from a game goes back to the
  page it was opened from.
- **The page scrolls as the web page** when the game is the whole page (mount option `page: true`, set by
  the standalone): a phone's address bar shrinks and a tap on the top of the screen goes back up. Homes
  that embed the game keep it in its own box.
- **The game** keeps its layout and the winding road (round 3) in the new look: borderless tiles with soft
  shadows climbing lilac to yellow, soft hills and trees with no outlines, a violet tile in hand, a white
  tray; the end panel, details, rules and stop cards are white sheets. **Since 7 Nov 2026 (his pick) the
  board takes its category's colour:** a light tint of the region's colour, a white road with dashes and
  hills a little deeper in that colour, and dark + buttons; on a computer only the board itself.

The look before (4 to 7 Nov 2026), kept here for the record:

Chunky tiles with thick dark outlines and a solid offset shadow on a pale lavender
ground (#F3F0FF), ink #1B1530; sunflower #FFD23F, violet #5A3FE0, mint #3DDC97,
coral #FF7A6B; type Rubik. House rules: light by default with a visible control,
standard words, no emoji, legible at 320 px, reduce-motion honoured. A try-out of
three ways to drag and a Today/New of every page sat in `lab/` while this was decided
(his picks, 7 Nov 2026: Magnet drag, winding road, climbing colours, all of it).

- **The path** winds up the board, highest at the top, with hills, clouds, trees and
  a flag at the finish. About 5 or 6 tiles fit on a phone at rest. A short path
  stretches to fill the screen and closes up as tiles arrive. Tiles keep their side
  once placed; if a run would reach four, one tile moves across.
- **Colour means height:** tiles climb from lilac through white to yellow
  (`--ru-ramp`), so a colour can't look like a verdict. Green and coral are kept for
  right and wrong; the tile being placed is violet.
- **A space is a small +** on the road. It always shows; the whole width at its height
  answers a tap. The ends of the scale stay pinned to the board and pass behind tiles.
- **Dragging (round 2: "pick up and part", his pick):** the tile rides just above the finger, tilting as it
  moves; the road opens a tile-sized slot where it will land; let go and it drops in. The + is unchanged.
  Before that, **the Magnet:** the tile is tile-sized and sticks to one space at a time.
  Its two neighbours light up, everything else fades. On a phone it goes by how far
  you have pulled up from where you started (the whole path within about 70% of the
  board), so the thumb needn't reach the top; with a mouse it hangs on the pointer and
  takes a space as soon as its edge is over the path. If the path is too long for the board it gathers on screen as you lift the tile:
  tiles by the space keep their gap, further ones close up like a dock, and every
  number still shows. The road straightens while it is gathered. Back to where you
  started puts the tile back. One spring loop moves everything. **A tile is never left
  held** (his report, 7 Nov 2026: it stuck to the cursor and the game froze): the drag
  hears a release anywhere on the page, takes a move with the button already up as the
  drop, and puts the tile back if the window loses focus or the page is hidden.
- **Moments:** the tile turns over and its number rolls up, then a tick or a cross; a
  wrong tile climbs the path to its place and says how far ("Higher, 3 places"); a
  burst every 5 in a row. Optional sound, made by the browser, off by default.
- **Numbers always fit:** count categories drop the word the category already says
  ("230M", not "230M copies"), and a long number shrinks to fit its tile. Names get
  two lines. A check measures every card at three screen sizes.
- **Regions that open (his pick, 7 Nov 2026):** with 38 categories, a phone shows each region's first row
  and a Show more button; a region stays open once opened, and always opens for the category played
  last. A computer shows every stop.
- **Home:** today's puzzle on top, saying what the game is ("Put 8 in order, most
  followed at the top") with three small tiles acting out the move; once played it
  shrinks to the result, Share and when the next one comes. Then difficulty as three
  plain buttons with Quick play and a medal count, because they belong to the
  categories, not the daily. **The map** is a board: a road snakes through six coloured
  regions, each category a stop with its icon, medal and a Last played pin. About 1.7
  phone screens; on a computer all 23 fit on one screen, a row per region.
- **End:** one headline ("6 right") with a small drawing (trophy for a new best or a
  perfect daily, medal for 5 or more, flag otherwise), your answers, **the one that got
  you** (the tile missed by the most, and by how far), then Play again, Share, See path
  (the panel steps aside; tiles still show their details) and Home.
- **Details:** name, number, description, what is above and below it, and the name of
  the site the number comes from.
- **Sharing:** a picture of your path and score (drawn on a canvas, `RankUp.drawShare`)
  with a link to the game; `index.html` carries a link preview (`og.png`, made by
  `scripts/make-og.mjs`, with the same drawing code as every link's picture, `api/og.mjs`).

## 4. Stages

1. Design — done.
2. Engine and game — done (4 Nov 2026).
3. Design pass, round 2 and the map home — done (4 Nov 2026). Round 3, the Magnet drag
   and every page — done (7 Nov 2026). Round 4, learning, stars, World Tour, challenges and 15 new
   categories — done (7 Nov 2026).
4. Content — done (6 Nov 2026): our own decks for all 23 categories, 1,363 cards,
   a source per card. `decks/NOTES.md` lists the figures worth another look.
5. **Homes, one at a time** — Utsav, then On Record, then Witness (its plan
   names all four surfaces); each with its own decks, skin and placement.
6. **Ship the standalone** — his pick (7 Nov 2026): a **private** GitHub repo, agoshbaranwal/rankup, and
   Vercel's free plan, so the code isn't public; only `site/` is served (vercel.json). Goes online only
   after he has played the finished stage, on his word. Before then: point `og:image` and the share link
   at the real address.
7. **The Hub stage** (7 Nov 2026, his picks): the Hub home, the game restyled to match, You, Settings, Past
   puzzles, carry on, install and play offline, Report a mistake — built.
8. **One-screen home and colour** (7 Nov 2026, his picks B and "colour by category", after "cleaner and
   better, but somehow feels dull; on a phone the home is hard to navigate") — built on the `viral`
   branch next to the experiments, to compare with the old home before it moves to main.
9. **Spreading experiments** (`exp/`, the `viral` branch only; served with its log by `tools/lab-server.py`;
   **removed on 9 Nov 2026 once the game was online, by his pick: they are in git's history, last in commit
   c51a60b**):
   A Straight in, B This or that, C Rush, D Know me (he liked B, C, D), and **E Settle it** (round 3, 8 Nov
   2026, his pick "settle a debate", and his bar: *fun enough to share unasked*). Someone picks a ready
   debate or writes their own (3 to 6 things), ranks it and sends a short link; everyone ranks the same
   list and **nobody sees anyone's order until they have ranked** (the server holds the orders back).
   The result: the group's order (by average place), the odd one out (furthest from the group, alone
   down there), your twin, and either what everyone (or everyone but the odd one out) put first or what
   split the group, both with the odd one out left aside. What is sent to the group never gives the order
   away; "Share the final order" does, as a picture where the phone can share one. One phone can go round
   the table. D Know me already covers "how well do you know me", so E must not repeat it.

10. **The final build** (8 Nov 2026, his 12 decisions; `FINAL-BUILD.md` is the checklist): the name
    Triviw and its mark, the new home into main, How to play with Rush and This or that, the Friends
    tab, today's link straight in, Supabase (free) for Settle it, optional sign-in, anonymous counts.
    Going online follows `GO-LIVE.md`, after he plays it, on his word.

11. **Round 2** (8 Nov 2026, after he played the final build; ROUND2.md is the checklist): the fact bubble,
    pick up and part, Rush on the board, This or that in Classic's clothes, the streak and its fire, the
    evening reminder, stars removed, tutorial and instruction lines removed, clearer category names. The
    home page is next, worked out with him separately.

## 5. Checks

`npm test`: the rules tests and the deck checker. `python3 test/play.py`:
automatic players in headless Chrome on phone, small phone and desktop, by tap,
mouse drag, finger drag and keys, checking every verdict against the deck
files, the path's order after every move, where a dragged tile sticks and what it
covers, a long path gathering on screen, contrast, layout, levels, medals, the map,
sharing, the notebook, stars, World Tour, challenge links, a slowed-down phone, light by default, reduce
motion and the daily puzzle; and the Hub stage: region buttons and search, the tab bar, You's numbers,
every Settings switch remembered, reset (asks first, keeps settings), past puzzles worked out independently
from the date, carrying on a normal game and a tour after the page is closed, the report email's address and
contents, and playing with no connection (while a changed file is always fetched fresh); and the one-screen
home: everything clears the tab bar at 390 by 844 and at 390 by 664, the Categories tab with region names, only a
name and a drawing on each card, the page scrolling as the web page with search kept on top, Exit back to Categories; and
a lifted tile never staying held (`never_stuck`: a release the page lost hold of, a release that never
arrives, the window losing focus, the page hidden, a cancelled touch, letting go off the window's edge, and
a tile whose edge is over the path), each check proven by planting the fault it guards against.
`python3 test/final.py`: the final build on its own stand-in and a database of its own: the name and mark,
five tabs at 390, 320 and 1280, How to play, Rush (the clock, the 3-second cost, rounds, the score, the link
giving a friend the same tiles), This or that (verdicts against the deck files, how far apart a pair starts,
the same pairs for a friend), Settle it end to end with its sums worked out independently, Know me, the links,
signing in by email and Google, two devices merging, a run-out sign-in renewing, sign out, delete my account,
the counts and their page, and the database's rules called as a stranger would. `python3 test/final.py faults`
plants 19 faults, one per guard, and proves each is caught.
(`test/exp_make.py` tested the experiments' Settle it; it went with them on 9 Nov 2026.) `scripts/verify-cards.py` downloads each card's real source page and looks for
its number and the claims in its fact. Writing rules are in `decks/HOW-TO-WRITE-A-DECK.md`.

Facts go through `scripts/fact-sheet.py` (a worksheet of the page's own words) and `scripts/apply-facts.py`,
which only accepts a fact whose quoted sentence is word for word on the page, because helpers working from
memory or from a summary got things wrong. Raw Wikidata agreed with our checked cards only about 3 times in 4,
so it may be used to find candidates, never to fill a card.
