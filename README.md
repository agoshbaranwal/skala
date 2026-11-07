# RankUp

Put things in order. Each tile hides a number (a price, a speed, a height...);
place it on the winding path where you think it belongs, highest at the top.
Pull the tile up and it sticks to the nearest space, or tap a +. A wrong tile
hops to where it belongs and costs a heart. Easy deals well-known things, Medium lesser-known, Hard
obscure things with numbers right next to each other; medals for streaks in every
category; a daily puzzle that is the same for everyone.

It also teaches: each reveal compares the tile with its neighbour and gives a fact, tiles you miss
wait in a notebook and come back later. World Tour changes category every 5 tiles. Every 5 in a row
earns a star, spent to skip a tile or get a hint. One link challenges a friend to the same tiles.
A game left midway carries on where it was; every past daily puzzle can be played; You shows your
numbers; Settings holds sound, dark theme, less motion and reset; any tile can be reported as wrong;
the standalone page installs on a phone and plays with no connection.

One engine, many homes: the standalone site, then Utsav, On Record and Witness,
each with its own decks and colours. The design is in [BLUEPRINT.md](BLUEPRINT.md).

## Run it

```bash
python3 tools/serve.py 5190
```

Open http://127.0.0.1:5190.

## Put it on any page

```html
<link rel="stylesheet" href="rankup.css">
<script src="rankup.js"></script>
<div id="game" style="height: 720px"></div>
<script>
  RankUp.mount(document.getElementById("game"), {
    decksUrl: "decks/index.json",  // or decks: [deckObject, ...]
    title: "RankUp",                // shown on the home screen and in shared results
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
| `src/rankup.css` | the Hub look, phone and desktop, light and dark. |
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
same number, at least 20 cards). `npm run play` runs automatic players in
headless Chrome on a phone and a desktop with taps, mouse drags, finger drags
and keys, checking every verdict against the deck files, the path's order
after every move, where a dragged tile sticks, contrast, light-by-default and
the daily puzzle. Screenshots
land in `test/out/`. One part at a time: `python3 test/play.py phone_touch`.
