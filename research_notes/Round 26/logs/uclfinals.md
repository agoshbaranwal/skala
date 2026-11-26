# uclfinals: Champions League finals by year (new deck)

## What I did
- New deck, 70 tiles: one for every final from 1956 to 2026, European Cup finals included, except 1985. It has `only: ["eu"]`, `packs: ["football"]`, group Sport and `daily: false`.
- Format `{"kind": "year"}`. Property: "Played". Ends: "Newest" / "Oldest".
- Scope: "Year of the final, European Cup included". It tells players the year is the year the final was played, not the season, and that finals before 1992 count.
- Every year was read this session on that final's own English Wikipedia page, from the date in its infobox. The Wikipedia list of finals was used only to find them. The UEFA.com history page returned 404.
- **Label:** "Winner beat runner-up". Six pairings met twice with the same winner (Real Madrid against Reims, Atlético, Juventus and Liverpool; Barcelona against Man United; Milan against Benfica). Those labels also carry the city, so no two labels are the same. "Juve" is used in two labels to stay within 34 characters.
- **Detail:** the score and the city only. No season, no "first final" and no title counts. Stadium names that belong to one era are left out (Allianz Arena, Atatürk, Millennium, Metropolitano, Puskás Aréna, Dragão, Amsterdam Arena).
- **Facts:** all are about the football. 2020 leaves out the pandemic, 2022 the crowd trouble, 2018 the war and 1993 the scandal.

## Card ids
- New: uclfinals-1 (1956) to uclfinals-70 (2026), in date order. None changed or removed.

## Left out
- 1985, the Heysel final. The research notes say to leave it out.

## Unsure
- The ratings are my judgement for a typical European adult (`known` equals `kr.eu`):
  - rated 1 (22 tiles): the finals from 2005 to 2026, plus 1999
  - rated 3 (22 tiles): most finals before 1984
  - `kr.us` is 3 on every tile
  - `kr.in` is 2 for recent finals with English and Spanish clubs, otherwise 3
- 1974's detail says the final went to a replay. It is the only final ever replayed, so fans may know the year from that.
- "Saint-Denis" in the 2000, 2006 and 2022 details tells experts the final was played after 1998.
- The 2022 label says "Paris", but the ground is in Saint-Denis; the detail says "Saint-Denis, near Paris".
- The checker passed with `--facts` and raised nothing about `only`, `scope`, `kr` or `daily`.

## For the person merging this
- It needs an index.json entry.
- Rush wording in ui.js: `{ q: "Which came later?", than: "Later than" }`. Or reuse the films deck's "Which is newer?" / "Newer than", which is already translated.
- "Played" is a new word to translate.
