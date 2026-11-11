# Skala

(First called RankUp, then Triviw on 8 Nov 2026, then Skala on 11 Nov 2026: ROUND12.md. Saved progress keeps its old
internal name, so nobody loses theirs.) Live at https://playskala.vercel.app (Vercel project `skala`, private repo
`agoshbaranwal/skala`); triviw.vercel.app moves people there with their progress.

Put things in order. Each tile hides a number (a price, a speed, a height...);
place it on the winding path where you think it belongs, highest at the top.
Pull the tile up and it sticks to the nearest space, or tap a +. A wrong tile
hops to where it belongs and costs a heart. Easy deals well-known things, Medium lesser-known, Hard
obscure things with numbers right next to each other; medals for streaks in every
category; a daily puzzle that is the same for everyone.

It also teaches: each reveal gives the tile's fact (no comparisons since Round 11), tiles you miss
wait in a notebook and come back later. World Tour changes category every 5 tiles. Every 5 in a row
earns a star, spent to skip a tile or get a hint. One link challenges a friend to the same tiles.
A game left midway carries on where it was; every past daily puzzle can be played; You shows your
numbers; Settings holds sound, dark theme, less motion and reset; any tile can be reported as wrong;
the standalone page installs on a phone and plays with no connection.

Three ways to play any category (or Quick play): Classic, **Rush** (60 seconds, a wrong tile
costs 3) and **This or that** (two at a time, tap the higher, one wrong ends it). A **Friends**
tab holds **Settle it** (everyone ranks the same list and sees the group's order, the odd one
out and their twin) and **Know me** (friends guess your order). A link to today's puzzle opens
straight into it. Signing in is optional, never a wall: Google or an email link keeps your
progress on every device. The game counts plays and shares without names.

One engine, many homes: the standalone site, then Utsav, On Record and Witness,
each with its own decks and colours. The design is in [BLUEPRINT.md](BLUEPRINT.md).

## Run it

```bash
python3 tools/serve.py 5190
```

Open http://127.0.0.1:5190. That plays everything except the parts that need the server
(Settle it, signing in, the counts). For all of it, run the Mac's stand-in for Supabase:

```bash
python3 tools/dev-cloud/server.py
```

The game is then at http://<this Mac>:5194 (a phone on the same Wi-Fi works) and sign-in
emails land at http://<this Mac>:5195/dev/mailbox instead of an inbox. Going online:
[GO-LIVE.md](GO-LIVE.md).

## Put it on any page

```html
<link rel="stylesheet" href="rankup.css">
<script src="rankup.js"></script>
<div id="game" style="height: 720px"></div>
<script>
  Triviw.mount(document.getElementById("game"), {   // RankUp.mount still works
    decksUrl: "decks/index.json",  // or decks: [deckObject, ...]
    title: "Skala",                 // shown on the home screen and in shared results
    cloud: { url, key },            // the Supabase project; leave out to play without the server
    storage: "rankup",              // keeps scores and settings apart per site
    shareUrl: "https://...",        // the link in shared results; defaults to this page
    challenges: true,               // set false if another script uses ?c= in the address
    reportEmail: "",                // where "Report a mistake" writes to; empty hides it
    install: false,                 // true on a page of its own: Settings offers Add to home screen
    page: false,                    // true when the game is the whole page: its pages scroll as the page
    onGameOver: (r) => {}           // { deck, daily, score, bestStreak, placements, outcome }
  });
</script>
```

Colours come from `--ru-*` variables on the `.ru` element (see `src/rankup.css`),
so a site can dress the game in its own palette without touching the code:
`--ru-ramp` is the tiles' colours from the bottom of the path to the top, `--ru-hand`
the tile being placed, `--ru-r1` to `--ru-r7` the regions' colours.
The game is light by default; dark only when the player picks it.

## Files

| | |
|---|---|
| `src/engine.js` | the rules: dealing, the verdict, hearts, streaks, the daily puzzle. No screen code. |
| `src/ui.js` | the screens: home, Categories, Learned, You, Settings, Past puzzles, the path, the drag, details, the first-game hint, the end, the share picture. |
| `src/more.js` | How to play, Rush, This or that, the Friends tab (Settle it, Know me), links that open on something, the server's calls, signing in, saved progress, the anonymous counts. |
| `src/rankup.css` | the Hub look, phone and desktop, light and dark. |
| `src/more.css` | the look of what `more.js` adds, from the same colours. |
| `supabase/migrations/` | the database: tables closed to everyone, and the only functions the game may call. |
| `tools/dev-cloud/` | the Mac's stand-in for Supabase (standard library only), for playing and testing before it exists. |
| `analytics.html` | the private analytics dashboard (how many play, where they come from, how the game spreads); it needs the analytics key. `counts.html` sends old links there. |
| `src/sw.js` | the offline copy for the standalone page; the build makes `sw.js` from it. |
| `dist/` | what a site loads: `npm run build` joins the two scripts into `rankup.js`. |
| `site/` | made by the build: only what players get. This is what goes online (`vercel.json`). |
| `decks/` | one JSON file per category; `index.json` lists them. |

A deck: `{ id, name, group, property, top, bottom, format, cards: [{ id, label, detail, value, known, source }] }`. Every card is our own, with a `source` URL where its number can be checked.
`known` (1, 2 or 3) says how familiar a card is, which decides the levels that deal it; `group` is its region (its colour on the Categories tab and on its board); `format` says how to write the number (`{ prefix: "$" }`, `{ suffix: " km/h" }`,
`{ kind: "year" | "duration" | "mass" | "distance" }`, `sig` for significant digits).

## Checks

```bash
npm test
```

```bash
npm run play
```

To check cards against their real source pages: `python3 scripts/verify-cards.py`.
How a card is written: `decks/HOW-TO-WRITE-A-DECK.md`.

`npm test` runs the rules tests and the deck checker (every deck: unique ids,
real numbers, no card giving its own answer away, no two cards showing the
same number, at least 20 cards). `python3 test/final.py` checks the final build on its own stand-in and database: the name, five
tabs, How to play, Rush, This or that, Settle it (its sums worked out independently), Know me,
links, signing in and merging two devices' progress, the counts, and the database's rules;
`python3 test/final.py faults` plants each fault the checks guard against and proves they catch it.
`npm run play` runs automatic players in
headless Chrome on a phone and a desktop with taps, mouse drags, finger drags
and keys, checking every verdict against the deck files, the path's order
after every move, where a dragged tile sticks, contrast, light-by-default and
the daily puzzle. Screenshots
land in `test/out/`. One part at a time: `python3 test/play.py phone_touch`.
