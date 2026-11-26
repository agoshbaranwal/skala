# albumsales (Album sales): Round 26 rework

53 cards before, 62 after. Range 10.1M to 51.4M.

## What changed and why
- New basis, one list, one column: "Total certified copies (from available markets)" on Wikipedia's List of best-selling albums, revision 1387319935 (read 26 Nov 2026). Every card cites that revision. This removes the audit's mixes: Korea-only Circle Chart sales, India-only claims, claimed vs certified, and totals dated 1998, 2015 and 2017.
- Scope: "Certified sales worldwide, Nov 2026". Certifications in some countries count streams; that is the list's rule and the same for every card.
- Why not claimed sales: the list's claimed column has only about 20 different numbers (20M, 25M, 30M...), too many ties for a deck.
- The visible total is the first parameter of each row's {{hidden}} cell. I checked that the per-country breakdown adds up to it for Romanza, Wish You Were Here, American Idiot, Off the Wall, Back to Black and The Colour of My Love. Some rows' hidden sort keys ({{ntsh}}) are stale (Dark Side 25.1 vs 25.7 shown, Romanza 13.3 vs 10.1 shown); I used what the page shows.
- Ties on one number: one album kept per number, except two pairs that belong to different regions: Brothers in Arms (eu) with Falling into You (us) at 21.1M, and Morning Glory (eu) with American Idiot (us) at 11.6M. Dropped for ties: Led Zeppelin IV (21 kept), Cracked Rear View, Bat Out of Hell, Elvis' Christmas Album, Music Box, 25, Elton John's Greatest Hits, Slippery When Wet, Journey's Greatest Hits, Boston, Whitney Houston, Dangerous, Whitney, Oops!, All the Way, Hysteria, The Woman in Me. HIStory left out (fourth Michael Jackson album).
- gap 0.03: certified totals get revised, so two albums within 3% are never dealt in one game.
- First Love's self-contradiction (9.9M vs 18M) and every "sales in South Korea only" detail are gone with their cards.
- Re-rated `known` to match kr: Their Greatest Hits, Come On Over, Let's Talk About Love, Dookie, Supernatural to 3; Back in Black, Rumours, Jagged Little Pill, Morning Glory to 2.

## Card ids
- Re-valued (same label, detail, fact; new id, old id retired): 1→62, 2→65, 3→73, 4→64, 5→68, 7→82, 8→71, 9→101, 10→91, 11→96, 12→100, 14→94, 15→103, 16→117, 17→104, 18→123, 54→67, 55→83, 56→63.
- New: 66, 69, 70, 72, 74–81, 84–90, 92, 93, 95, 97–99, 102, 105–116, 118–122 (43 albums from the same list, facts read on each album's Wikipedia intro this session).
- Removed (not on the list, or a different measure): 6, 13, 20–25, 27–32, 34, 36–40, 42–44, 46–48, 50, 52, 53, 57–61.

## Regions
- Rated 1: India 2, Europe 29, US 35. India can't reach 20 on this basis: no Indian album is on the list (the India research suggested Indian soundtracks, but those are India-only claims, the very mix the audit rejected). Recommend hiding this deck in India (`only`, decided centrally); 16 tiles are already excluded there.
- Europe's suggestions taken: Queen's Greatest Hits, Brothers in Arms, Back to Black, Romanza. Not on the list: Random Access Memories, Mensch, Farbenspiel, Mutter.

## Unsure
- The list is edited often; totals will drift. Refresh with a new pinned revision.
- No disputed figures: the basis is one page's own column.
