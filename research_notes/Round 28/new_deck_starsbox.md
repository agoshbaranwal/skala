# Round 28: "Stars at the box office" (starsbox), not built

The brief: film actors and actresses ordered by the total worldwide box office of their films, every value from one source (The Numbers was suggested), 55-60 tiles. **I did not build `decks/starsbox.json`.** No source we may use commercially has these numbers for more than about 20 people.

## Why not

1. **The Numbers is ruled out by his own rule.** `decks/HOW-TO-WRITE-A-DECK.md`, "His rulings, 10 Nov 2026", Commercial use: use only sources whose numbers we may use commercially, and never data "sold or licensed for non-commercial use only". I re-read The Numbers' Terms of Service on 27 Nov 2026 (the page says it was last updated 30 May 2026):
   - Section 3: visitors may read and copy the site's information "for their own personal, non-commercial use".
   - Section 4: scraping and automated data collection are banned.
   - Section 6: commercial use of the data needs a paid licence, sold through OpusData.

   This matches what the people-decks helper found on 26 Nov (`new_decks_people.md`, "Checked and rejected": "Film stars and directors by career box office"). I made one request to the-numbers.com, for the terms page only. I opened none of their chart or person pages, and none of their data is in any file.
2. **Box Office Mojo** belongs to IMDb, and IMDb's data is for non-commercial use too (from the 26 Nov note; I did not re-check it). As far as I know, it has not shown career totals for people since its 2019 relaunch.
3. **Wikipedia's "List of highest-grossing actors"** (revision 1385475296, 13 Nov 2026, read through the API on 27 Nov 2026) is far too small, and it isn't a source of its own:
   - It has only 10 people under "Lead roles" (as of 20 Sep 2026) and 21 under "All roles" (as of 8 Aug 2026). The brief needs 55-60.
   - Every figure is copied from The Numbers, which the page cites as its only source.
   - The section is tagged "disputed" (the source's cast lists and role types may be wrong) and "one source". "All roles" is also tagged as needing an update.
   - The values are bunched: all 10 lead stars fall between $11.5B and $15.6B, and 8 of them are within 15% of each other. Stan Lee and voice actors (Frank Welker, Bob Bergen) lead "All roles", so it fails "well-known adult person on every tile".
   - The two older tables measure something else: estimated tickets sold before 2000 (no dollar figures), and 1966 rentals.
4. **Adding up each star's films myself** from Wikipedia film pages would be my own sum, not one source. Which roles count (cameo, voice, uncredited) would be my choice, and the deck guide says to pick a different item when the definition is unclear.

## What he could choose instead (his call, nothing built)

- **A. Buy the data.** An OpusData licence covers commercial use of The Numbers' star totals. That needs money and his yes.
- **B. Ask The Numbers for written permission** to use one chart in the game, then build exactly the deck in the brief.
- **C. A different number on the same people:** "their highest-grossing film" (the worldwide gross on the film's Wikipedia page, like the retired boxoffice deck). One star per film, because the Endgame cast would all show the same value. This changes what the deck measures, so it needs his OK first.
- **D. Drop the idea.** Film and TV already has the two people categories (birth year, first Oscar win).

## Index entry to add

None, because no deck file exists. If B or C is built later:

```json
{ "id": "starsbox", "name": "Stars at the box office", "group": "Film and TV", "file": "starsbox.json" }
```

## Values I was unsure of

None. No values were written.

## Not checked

- IMDb's and Box Office Mojo's current terms (taken from the 26 Nov note).
- Other paid data sellers besides OpusData.

## Summary

- Not built: The Numbers' terms (re-read 27 Nov 2026) allow only personal, non-commercial use, and his 10 Nov ruling bans such data.
- Wikipedia's list copies The Numbers and has only 10 lead stars (21 counting all roles), tagged disputed. Box Office Mojo is IMDb and non-commercial.
- His choice: license it (A), ask permission (B), measure each star's top film instead (C), or drop it (D).
