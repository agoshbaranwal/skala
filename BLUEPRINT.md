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
   date), always Normal, one try a day, days in a row, a result to share.
6. Tap a placed tile for its details and a link to where the number comes from.
7. First-time hints, shown once, and again from the ? button.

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
| Screens | `src/ui.js` | the map home, the path, drag (Pointer Events, mouse and touch) and tap, keys, the reveal and the hop, details, hints, the end panel. |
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

## 3. The look: Board Game (chosen 4 Nov 2026)

Mocked up with three other directions on the design canvas
(https://claude.ai/artifact/69LtjgwNbHMPgk8rQzL6zv). Chunky tiles with thick
dark outlines and a solid offset shadow on a pale lavender ground (#F3F0FF), ink
#1B1530; sunflower #FFD23F, violet #5A3FE0, mint #3DDC97, coral #FF7A6B; type
Rubik. House rules: light by default with a visible control, standard words, no
emoji, legible at 320 px, reduce-motion honoured.

- **The path** winds up the board, highest at the top, with scenery (hills,
  clouds, trees, a podium and pennant, signposts). A short path stretches to
  fill the screen and closes up as tiles arrive. Tiles keep their side once
  placed; if a run would reach four, one tile moves across, so at most three in a row share a side.
- **Placing, worry-free:** every gap is a compact pill that says what is either
  side ("Between $1K and $30K"), tappable across the full width; or drag — the
  tile floats above a finger, the nearest gap opens with a ghost, the tile says
  where it will land, let go anywhere; letting go over the tray puts it back.
- **Numbers always fit:** count categories drop the word the category already says
  ("230M", not "230M copies"), a gap says a shared unit once, and a long number
  shrinks to fit its tile. Names get two lines. A check measures every card at
  three screen sizes.
- **Moments:** reveal flip, hop along the path, heart lost, a burst every 5 in a
  row, and an end panel with a drawing: trophy (new best or a perfect daily),
  medal (5 or more), flag.
- **Home, the map:** today's puzzle on top (drawing, Play, days in a row, the
  week as seven squares) with Quick play under it; the road winds through six
  regions — Money, Big and small, Nature and science, Pop culture, World, Food
  and time — each category a stop with its icon, medal and a Last played pin.
  Difficulty is a small menu in the header; the theme is a moon/sun button.
  Desktop keeps the daily card beside the map.

## 4. Stages

1. Design — done.
2. Engine and game — done (4 Nov 2026).
3. Design pass, round 2 and the map home — done (4 Nov 2026).
4. Content — done (6 Nov 2026): our own decks for all 23 categories, 1,363 cards,
   a source per card. `decks/NOTES.md` lists the figures worth another look.
5. **Homes, one at a time** — Utsav, then On Record, then Witness (its plan
   names all four surfaces); each with its own decks, skin and placement.
6. **Ship the standalone** — GitHub Pages, repo agoshbaranwal/rankup.

## 5. Checks

`npm test`: the rules tests and the deck checker. `python3 test/play.py`:
automatic players in headless Chrome on phone, small phone and desktop, by tap,
mouse drag, finger drag and keys, checking every verdict against the deck
files, the path's order after every move, contrast, layout, levels, medals,
the map, light by default, reduce motion and the daily puzzle.
