# Round 23 (14 Nov 2026, night): Rush first, Rank, Review, a tidier History and Friends

## His words

- "when I open a game, cursor/highlight will always be on Rush from the start. Rush is our primary game mode. Also for
  friends. Rush needs to be made the primary game mode and Classic needs to be highlighted as 'new' always. In fact,
  Rename Classic to Rank"
- "In history, your bests has too many boxes, reduce the number. You decide. In this week - I think the design can be
  improved. The small grey text are supposed to be headings. Also the design of the whole box in general can be improved.
  Try to make the This week and Your bests sections condensed yet pleasing, aesthetic and polished. Eventually, the Games
  and To practice section should move a bit up."
- "The Boxes in Friends section are too crowded. Fix this. The question mark in the heart can have a better design. Also
  check content alignment in all the 3 boxes in Friends section"
- "We reduced the time in which the tiles switch in the Rush mode. This way players dont get time to see the real numbers.
  That is fine. But for convenience, once the game gets over, give the option to the players to review the game. Make this
  Review feature a major addition. It has to be simple, clean, easy to use, yet full of necessary features. It come after a
  game in Rush or Classic and also where it should be in History"

## His picks (mockups in the chat, one batch of questions)

| Question | His answer |
|---|---|
| History's top | **C, one line each** |
| Friends boxes | **B, one wide, two tall** |
| The heart | "Two hearts, no smiling or faces on any hearts" |
| Review | "Every answer in a list but with way better design. This mockup does not look good." |
| Your bests' number | "You decide": **3** on the line, all of them one tap away |

## His earlier rulings this changes (said in the plan before building)

- Round 21 pick G (today's Play opens on the other mode once today is done): retired; Rush first, always.
- Round 21 pick D (New only on a mode not yet played in that category): New on Rank, always.
- Round 19/20 (the sheet remembers the way last picked): retired; the sheet opens on Rush. The difficulty is still remembered.

## What each became

| He asked | What it became | Held by |
|---|---|---|
| Rush first, for friends too | Every choice of mode opens on Rush: a category's sheet, today's puzzle, Play with a friend. The way last played no longer decides it | `round23`, `ways`, faults |
| Classic is Rank, always New | The mode is called Rank everywhere a player sees it (the sheet, the end of a game, History, Your bests, You, link previews, the store text), in 13 languages; the inside name stays "classic", so old links keep working. Rank carries New on every sheet and on the other-mode card after a Rush game | `round23`, `round21`, faults |
| History's top (pick C) | Two slim lines, each with a real heading: **This week** with "12 games · 78% placed right" and Share; **Your bests** with the 3 latest records as small pills, the line opening a page of every best (a tap plays one again). The Games and To practise tabs sit about 200 px higher | `round23`, `round22`, `history` |
| Friends boxes (pick B) | Play together wide with its drawing in a tile on the right; Know me and Call it tall and level, each drawing in a small tile top-left, the name and line under it at the same height in both boxes; stickers ride the top-right edge and push both drawings down together, so they never cover one; less tilt | `round23`, faults |
| The heart | Two hearts, a yellow and a white, overlapping, no faces, in the sticker style; also on Know me's lines in History | `round23` |
| Review (the list, designed properly) | After every Rush and Rank game a **Review** button (on Rank it replaces See path), and every game in History opens straight into it. On top: the category, mode, difficulty and time, the result, the squares, and three headed numbers, Right, Missed, Best run. Then All / Missed. Rush: every pair as two lines, the higher on top with its number in green, "You" on your pick, a tick or cross. Rank: every tile in its true order between the category's two ends, the starting tile marked, a miss saying how far off it was ("2 places off", kept from this round on), a tick, cross or a yellow mark for one off. A tap on an answer opens its facts. At the bottom, always in reach: Practise the missed tiles (Rank) and Play again. Back returns where it came from | `round23`, `history`, `round22`, faults |

| Later the same night (relayed): "This right here should be the final app ... make sure that the Friends section is well spaced. It just has 3 blocks, shouldn't be filled with empty spaces in either phone or pc" | Phone: on its own the table now fills the screen down to the tabs; the two tall boxes grow, each drawing larger and centred in the space above its name and line (names level in both). With friends or games below, it keeps its own size. Computer: the page widens to 1,040 px and the three boxes stand side by side, each with its drawing centred over its words; on their own they reach down to the bottom of the screen too (checked on the live site at 1440 × 900: they stopped at 470 px and left the bottom third empty), the drawings growing with the screen. Drawings never wider than their box (German at 320 px) | `round23`, `langs_party`, look |

## Found and fixed on the way

| Found | Fix |
|---|---|
| The browser's or phone's Back on the new pages | Review goes back to History or home, the bests page to History |
| The stylesheet at its 140 KB limit | 40 rules no screen used any more removed (the old History game page, Pass the phone, older pages): 138.8 KB, under the limit without raising it |
| On a 320 px phone in German, "Herausfordern" (Challenge) touched its button's edges once Review joined the row | The end screens' small buttons shrink a long word a little (as History's names already did) |
| The full planted-mistake run stopped two thirds in: one planted mistake made the stylesheet a few bytes too big to build, and the run crashed with that mistake still in the source | Put back by hand; a planted build now gets 2 KB of room, and a build that fails puts the source back and is reported, never counted as caught |
| On the live site, Your games' heading sat against its card's left edge, out of line with its rows (phone and computer) | In line with the rows |
| Three planted mistakes went unnoticed once Friends filled the screen: a new player starting on Rank (only the colours and the streak screen's Play still followed the old setting), the tall boxes ending at different heights, a sticker on a drawing | Checked again where they show: a new player's game wears Rush; Friends with Your games below and one box's line longer, as in a long language |

## Translations

6 lines (Rank, Review, Missed, Best run, Starting tile, "N places off") in 12 languages: a translator, then a different
second reader, who changed 7 lines in 6 languages: Korean and Turkish "Rank" had read as "standings" (now 줄 세우기,
Sırala), three "Best run" words clashed with the daily streak's word (Indonesian, Russian, Turkish), German "Review" became
"Auswertung", Japanese "Starting tile" no longer reads as "the first card". `i18n/PENDING.md`: 0.

## Checks

| Check | Result |
|---|---|
| `round23` (new) + `history` + `ways` | 118 / 0, then with the translations `round23` + `round22` + `history` + `langs_wide` + `names_fit` 221 / 0 |
| `round21` + `round22` + `coach` + `friendgames` | 243 / 0 |
| Every other part, in three groups | 389 / 0, 264 / 0, 188 / 0 |
| `langs` + `langs_party` (every screen in 13 languages at phone widths) | 1,063 / 0 |
| `play.py` | 2,207 / 0 (Review checked opening from History, its rows and a fact on tap) |
| `npm test` | 110 / 0 |
| Planted mistakes, the full set (his "release" rule) | **153 of 153 caught**, every one planted once; the run that crashed was finished and its 3 misses fixed (see above) |
| After the computer fill and the heading fix | 2 new planted mistakes; every one `round23`, `langs_party` and `contrast` checks: **16 of 16 caught** (155 in all). `round23` 40 / 0; `langs_party` + `langs_wide` + `contrast` + `friendgames` + `names_fit` + `round23` 749 / 0; `play.py` 2,209 / 0; `npm test` 110 / 0 |
| Looked at | the sheets, both end screens, Review (Rush and Rank, light and dark, German at 320), History's top, Friends on a phone, at 320 in German and on a computer |

## The store

The six store pictures made again from the game as it is now: Rush second (the main way to play), Rank third, and a new one,
**See every answer** (Review). Google Play's text says Rush and Rank and mentions Review (`store/LISTING.md`).
