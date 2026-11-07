# RankUp — design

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
7. The first game teaches itself: one line and a moving hand, gone at the first
   touch. The rules stay behind the ? button.
8. Best streaks save as they happen, so leaving mid-game keeps a medal you earned.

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
    onGameOver: (result) => {}
  });
</script>
```

| Part | File | What it does |
|---|---|---|
| Rules | `src/engine.js` | dealing, the verdict, hearts, streaks, levels, the daily seed, the deck checker. No screen code; tested in Node. |
| Screens | `src/ui.js` | the map home, the path, the Magnet drag (Pointer Events, mouse and touch) and tap, keys, the reveal and the hop, details, the first-game hint, the end panel, the share picture. |
| Look | `src/rankup.css` | the Board Game look as `--ru-*` variables; light by default, dark only when chosen; phone, small phone and desktop by container width. |
| Build | `scripts/build.mjs` | joins the scripts, bundles every deck into one file, refuses a file that is suspiciously large or a stylesheet whose braces don't balance. |
| Decks | `decks/*.json` | one category per file, listed in `decks/index.json`. |

A deck: `{ id, name, group, property, top, bottom, format, cards: [{ id, label,
detail, value, source }] }`. `group` is the region on the home map; `property`
is the word on a face-down tile; `top` and `bottom` name the ends of the path;
`format` says how to write the number. **Every card is our own: chosen and
worded for RankUp, with a `source` URL where its number can be checked.** The
checker rejects a deck with duplicate ids, non-numbers, a card that gives its
own answer away, two cards that would show the same number, or too few cards.

## 3. The look: Board Game (chosen 4 Nov 2026, rebuilt 7 Nov 2026)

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
- **Dragging, the Magnet:** the tile is tile-sized and sticks to one space at a time.
  Its two neighbours light up, everything else fades. On a phone it goes by how far
  you have pulled up from where you started (the whole path within about 70% of the
  board), so the thumb needn't reach the top; with a mouse it goes where the pointer
  is. If the path is too long for the board it gathers on screen as you lift the tile:
  tiles by the space keep their gap, further ones close up like a dock, and every
  number still shows. The road straightens while it is gathered. Back to where you
  started puts the tile back. One spring loop moves everything.
- **Moments:** the tile turns over and its number rolls up, then a tick or a cross; a
  wrong tile climbs the path to its place and says how far ("Higher, 3 places"); a
  burst every 5 in a row. Optional sound, made by the browser, off by default.
- **Numbers always fit:** count categories drop the word the category already says
  ("230M", not "230M copies"), and a long number shrinks to fit its tile. Names get
  two lines. A check measures every card at three screen sizes.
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
  `scripts/make-og.py`).

## 4. Stages

1. Design — done.
2. Engine and game — done (4 Nov 2026).
3. Design pass, round 2 and the map home — done (4 Nov 2026). Round 3, the Magnet drag
   and every page — done (7 Nov 2026).
4. Content — done (6 Nov 2026): our own decks for all 23 categories, 1,363 cards,
   a source per card. `decks/NOTES.md` lists the figures worth another look.
5. **Homes, one at a time** — Utsav, then On Record, then Witness (its plan
   names all four surfaces); each with its own decks, skin and placement.
6. **Ship the standalone** — GitHub Pages, repo agoshbaranwal/rankup.

## 5. Checks

`npm test`: the rules tests and the deck checker. `python3 test/play.py`:
automatic players in headless Chrome on phone, small phone and desktop, by tap,
mouse drag, finger drag and keys, checking every verdict against the deck
files, the path's order after every move, where a dragged tile sticks and what it
covers, a long path gathering on screen, contrast, layout, levels, medals, the map,
sharing, light by default, reduce motion and the daily puzzle.
