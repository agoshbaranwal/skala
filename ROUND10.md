# Round 10 (10 Nov 2026): his list before the LinkedIn launch

His instruction: finish the current work first (Round 9 Stage 1 ship, then Stage 2: the new categories and the four fan
packs), then all of this, without asking; take judgement calls and say so. Then the LinkedIn material
(~/Downloads/Trivia_Game_LinkedIn_Launch_Brief.pdf), free analytics, what this session did and why the language work,
and how to keep a GitHub collaborator from changing the code without review.

## His list, his words

1. "The flame in the current version jumps. I don't want it to jump. It can do any other kind of movement but no jumps.
   For the freeze animation I want it to look like it freezes from the inside out rather than down to up. Once it freezes
   there should be some slight animation of cold air or something. Minimal, should look good and polished. For the freeze
   breaking - the cracks should appear uneven, not evenly like today. Only a few cracks here and there rather than coming
   from the centre."
2. "When the app loads, the logo shows. The name should show as well and there should be an animated background - upto you
   what to do there. Keep it simple yet polished and attractive."
3. "The option to download the app isnt clear or highlighted enough and I also think that its current place is not
   convenient. I think once anyone opens the website for the first time, ask them if they want to download. Keep the
   dialogue box consistent with the branding of the rest of the app. And then if they say they don't want to download,
   just tell them that they can do it later via settings. Put the option to download in settings"
4. "As I scroll down the option to change the mode comes up. But as I scroll up, it slightly moves up before disappearing.
   Fix that"
5. "The area with streak - just below "Share my streak". The block with circle to show which days of week I have had streak
   does not look good or polished. You will find great examples on how to do this online, pick one and copy to this app"
6. "The new background colours for modes are horrible. Previous ones were way better. By previous ones I mean the one that
   were there when we first implemented changing colours of the whole app on mode changes"
7. "Higher name is not suitable or self explanatory. The modes could be - Trivia, Rush and Classic. So Higher becomes
   classic. Classic becomes Trivia."
8. "The current icons for categories are a bit too big. And a lot of them look bad. Especially the sports. ones. Fix them.
   They need to look polished. Even if they are minimal that is fine, but you cant have unpolished icons. And feel free to
   reduce the sizes of the boxes"
10. "Remove the For you section from everywhere. Just keep it simple, easy to discover categories. The most common or easy
    to rank categories most accessible rest down"
11. "In the this or that (higher today classic after change) category - I think the top line is too crowded while the
    boxes are too big. Make the boxes slightly smaller and shift some elements from the top line to a second strip just
    below the top."

(There is no item 9 in his list.)

## Findings and decisions so far

- 6: today's colours are exactly Round 5's commit (b41c0dd). The FIRST colours (before that round's review moved Rush
  "off crimson") were Rush #C81E4B crimson and Higher #0B7A8A teal; purple never changed. Recovered from the session
  record into scratchpad first-mode-colours.css. Going back to those.
- 7: internal ids stay (classic, rush, tot); only the names change: board game = "Trivia", Rush = "Rush", the two-card
  game = "Classic". Every language needs the new names.

## What each became

| He said | What it became | Held by |
|---|---|---|
| 1. The fire "jumps" | The hop is now a surge: it gathers low, stretches tall from where it stands and settles. Its foot never leaves the ground, idle, on a new day, at a milestone, on a tap or a thaw | `round10` (highest point 0), `fire` |
| 1. Freeze "from the inside out" | The cold starts at the fire's heart and spreads to its skin (a ring that grows from the centre, not a line climbing from the feet) | `round10` (mid-freeze: heart ice, edge still fire) |
| 1. "Slight animation of cold air" | Once frozen, soft cold mist pools under the ice and rolls outward along the ground, fading. Always behind the fire and below its middle, so his older rule (no overlay on the frozen fire) holds | `round10` (cold air beside it only when frozen), `fire` (nothing in front) |
| 1. Cracks "uneven ... a few here and there" | Four or five jagged cracks in different places and of different lengths, some branching, opening with each heartbeat; dark lines with a light edge so they show on pale and deep ice | `round10` |
| 2. Loading screen | The mark and the name "Triviw", a soft light behind, the game's own tiles drifting up (two in the logo's yellow). Plain CSS in the page: it shows from the first moment; still for less motion | `round10` |
| 3. Download | Asked once on the first calm home screen after a first game (or on a return visit), in the game's own sheet: the mark, "Get the Triviw app", one Download. Not now: "You can download it any time in Settings". Settings starts with Download the app. Not asked inside LinkedIn's or Facebook's own browser (it can't install). The old home-screen card is gone | `round10` |
| 4. Mode bar "moves up before disappearing" | It fades where it is; only once gone does it reset out of sight | `round10` (filmed while hiding: it never moves) |
| 5. The week below Share my streak | The familiar pattern: the day's letter above a round mark, a tick for a day played, a snowflake for a frozen day, an empty ring for a missed day, days in a row in one soft band, today ringed | `round10` |
| 6. Mode colours | Round 5's first colours: Rush crimson #C81E4B, Classic teal #0B7A8A, Trivia purple unchanged (light and dark) | `round10` |
| 7. Names | Trivia (put things in order), Rush, Classic (the two-card game, once Higher), everywhere: home, game, settings, shares, invite pictures and previews, counts page | `round10` (no screen says Higher) |
| 8. Icons | One professionally drawn set, Phosphor Icons fill weight (MIT), one icon per category on its own colour, no patterns, 62% of the window; cards 120 px tall instead of 142 on a phone, the next card peeking | `round10` |
| 10. No For you | Gone. Sport first, the four fan packs beside it, then every subject. Each row starts with every category at once, then the easiest to rank (box office, height, calories, speed, population, followers, transfers...) | `round10` |
| 11. Classic's top line | The top keeps Exit, the category and its buttons; a strip under it holds the difficulty, your best and the count; the cards are smaller (236 px max on a phone, centred on a computer) | `round10` |

## Stage 2, built with it

17 new categories (968 tiles): Cricket (IPL runs, IPL auction prices, cricket grounds, with Cricket runs), Football
(World Cup goals, clubs on Instagram, clubs by year founded, with transfer fees and stadiums), Bollywood (stars on
Instagram, songs on YouTube, films by year, Indian box office), K-pop (music videos, stars on Instagram, debut years),
and worldwide: music videos on YouTube, concert tours, YouTube subscribers, Pokémon strength. Fan-pack categories stay
out of Today's trivia (everyone's puzzle); the worldwide ones join it from 11 Nov, so no past day changes. Indian money
reads "₹1,852 crore" in English and the language's own rupees elsewhere. A `?pack=cricket` link opens on that pack (its
preview says "Cricket trivia"). Left out on purpose: tourist arrivals (UN Tourism's terms are non-commercial and the game
will be paid); The Kiffness (flagged by the data check).

## Judgement calls (he said: take them, and tell me)

- **When the download is asked.** Not the instant a first-time visitor lands: a LinkedIn visitor's first tap must reach
  the game, and on a first visit "What do you like?" is already showing. It is asked once, on the first calm home
  screen after a first game (or on a later visit). Never inside LinkedIn's, Facebook's or Instagram's own browser,
  which can't install anything: there Settings says to open the page in a browser.
- **Teal and readable text.** The first teal (#0B7A8A) is lighter than the one it replaced, and white text on its
  see-through chips fell to 4.06:1 (small text needs 4.5:1). The page keeps his teal; its chips are tinted deeper
  instead of lighter.
- **Cold air without an overlay.** His Round 8 rule says nothing may sit over the frozen fire, so the cold mist lies
  at its foot, behind it and beside it.
- **Fan packs stay out of Today's trivia**, which is the same puzzle for everyone in the world; World Cup goals and
  the worldwide new categories join it from 11 Nov.
- **Two English names shortened** to fit a small phone: "Veer Narayan Singh Stadium" (was Shaheed Veer Narayan Singh
  Stadium) and "Sony TV" (Sony Entertainment Television).
- **Category names are never hyphenated now**, in any language: with the smaller cards they shrink, or take a taller
  name strip, to stay whole.

## Found while checking, and fixed

- The loading screen's drifting tiles were animated with a name the game already used for its end panel, so the end
  panel flew off the screen spinning. Renamed, and `round10` checks the page and the game never share a name.
- A date helper only one file had: the download check crashed the home screen for a device with no games yet (86
  tests failed at once, which is how it was found).
- Korean category names broke mid-word on the smaller cards (now whole words only).
- A Russian deck name too long for any card; Russian names measured before their font had loaded.
- One English fact was wrong: Ajay Devgn has won Best Actor at India's National Awards three times, not twice
  (found by the Indonesian and Japanese second readers; fixed in English and all 12 languages).
- The second readers made 3,887 corrections to the 968 new tiles across 12 languages (Dutch 267, Indonesian 212,
  Spanish 357, Portuguese 183, French 331, Italian 509, German 333, Korean 276, Japanese 188, Chinese 257, Turkish 389,
  Russian 585), among them: Belgium described as the Dutch team, a cricket record read backwards, "the first World Cup"
  turning seven facts false, invented Pokémon and film titles, crore amounts ten times off, a word that is also an
  insult for a people.
- The checker given to translators wrongly refused Russian's `{times}` and the `{x}` that some languages need; it
  was relaxed, and the readers rewrote those sentences in each language's existing style.

## Checks at ship (10 Nov 2026)

| Check | Result |
|---|---|
| `python3 test/final.py all` | 1,258 of 1,259 in the full run; the one miss (the idle fire a little less lively without its hop: 15.2% of its outline moving, his floor is 16%) fixed by giving the surge back its sideways move and a ripple, then `fire` and `round10` 71 of 71 |
| `python3 test/play.py` | 2,243 of 2,243 |
| `npm test` | 107 of 107 |
| `python3 test/final.py faults` | 77 of 77 planted bugs caught (the fire and Round 10 faults rerun after the last fire change: 16 of 16) |
| `python3 test/fitlangs.py` | the same as Round 8's baseline (the long film titles left for later); Japanese clean |
| `python3 test/sweep.py`, 13 languages, 6 widths | at or below Round 9 in every language except English (+30, the new categories' screens), German 497 → 235, Dutch 273 → 220, Russian 322 → 277 |

**Not checked:** a real phone (the loading screen, the download sheet on a real iPhone and Android, the fire's cold air
on a phone's graphics); a real install from the download ask (headless Chrome only); LinkedIn's own browser (its user
agent was imitated); the new categories' facts beyond the data checks and the 12 second readers.

**Live (10 Nov 2026, after deploy dae8bdd, migration 20261110000002 applied):** the site's general check (loads clean,
fonts, offline, 13 languages, Rush, pass the phone), two phones in a room through the live database, Round 9's
features and Round 10's (the names, the first colours, the packs beside Sport, every icon, 61 categories, ?pack=cricket,
the download ask, the loading screen, the Cricket trivia preview): all passing. iPhone project synced.
Pictures for the launch: docs/launch/before/, after/, before-after.png, fire-freeze-before-after.png.

**11 Nov 2026: his phone showed the old version.** The live site was new; his phone kept a page loaded from before
(a home-screen app or a tab is paused, not reloaded). Now each time the game comes back on screen it asks for a newer
version, and when one takes over it reloads into it, only on a calm screen (home, You, Settings, the streak, Friends),
never mid-game or on a result, and only when the page on screen really is older. Held by `python3 test/update.py`
(two versions served locally: home moves on, a game waits, nothing newer means no reload).

**11 Nov 2026, later: his Android kept the old version (Classic, Rush, Higher) in every way he opened it, even through
reset.html, until he cleared the cache; his brother's iPhone updated.** The offline copy answers from the saved copy when
the site doesn't answer within 4 seconds, so a phone whose requests were failing kept the old page. Changed: the page now
carries the build's fingerprint (`<meta name="triviw-version">`, also the offline copy's name) and asks the site for the
current one a few seconds after opening and whenever it comes back on screen, then moves to it on a calm screen (never
mid-game, never more than three reloads in ten minutes); a late answer replaces the saved copy and tells the page; a new
offline copy saves even when one file fails. `python3 test/update.py` serves Round 9 (what his Android had) and this
version from this Mac: a phone on Round 9 shows the newest on its next open (ordinary connection, a failed file) or its
second (a page slower than 4 seconds, with or without a failed file); a page left open moves on when it comes back, waits
out a game, and stays put with nothing newer. What it can't cover: a phone that still runs a version from before this
check only moves on when the site answers it in time; reset.html remains for a stuck one.
