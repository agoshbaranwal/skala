# citiesde (Cities of Germany), new deck, Round 26 (B4)

## What I did and why
- Built a new deck of 70 tiles, shown only in de, at and ch. It runs from Berlin (3,700,577) down to Nürburg (192).
- Every tile uses the same count: residents with their main home, the official census-based update (Zensus 2022) at 31 Dec 2025. The figures come from the state statistics offices. Scope: "Residents, 31 Dec 2025".
- Destatis's own town table (05-staedte) is still at 31 Dec 2024 (published 23 Sep 2025) and only comes as an Excel download. So I used the state offices' 31 Dec 2025 figures. That is the same series, one year newer.
- I used no resident-register figures, so Berlin is 3,700,577 and not about 3.9M.
- The 46 cities over 100,000 come from de.wikipedia "Liste der Großstädte in Deutschland", pinned to oldid=272259254 (18 Nov 2026). I read that table twice, and every value matched.
- The 24 smaller towns come from each town's de.wikipedia infobox. Each one was dated "31. Dez. 2025", and Seiffen's footnote names the Statistisches Landesamt Sachsen.
- Labels use German spelling (München, Köln, Nürnberg, Hannover, Meißen). Details and facts are in English.
- Every tile has a fact. Each was read this session on its source page, or on the page given as factSource.
- `known` equals `kr.eu`, rated for adults in Germany. The split is 23 rated 1, 31 rated 2 and 16 rated 3. `in` and `us` are rated for those regions.
- I left out any city that would show the same 3-figure number as one I kept (Wolfsburg and Ulm are both 130K, so I kept Ulm).
- I left out Salzgitter and Wolfsburg because their founding stories belong to 1933–45. I left out Sylt because the municipality is not the whole island.

## Card ids
- New: citiesde-1 to citiesde-70. Changed: none. Removed: none.

## Unsure
- Rating 3 is my judgement: villages, plus lesser-known Ruhr and Westphalian cities (Hamm, Mülheim, Recklinghausen, Siegen, Moers) that many Germans could not place.
- Close pairs are all exact official counts, so I set no `gap`.
  - Within 1%, which the game never deals together: Leipzig and Düsseldorf 0.6%, Münster and Karlsruhe 0.9%, Aachen and Gelsenkirchen 0.9%.
  - 1.0–1.5% apart: Kaiserslautern, Moers and Siegen; Magdeburg and Chemnitz; Stuttgart and Leipzig; Mannheim and Bonn.
- The town infoboxes draw their numbers from templates. They will move to 31 Dec 2026 next year, and an oldid will not freeze them. The card values stay at 2025.
- Seiffen's count is a round 1,800. I read it twice, and the footnote cites the Saxon office's 31 Dec 2025 table.
- The label "Oberwiesenthal" is used for the town whose official name is "Kurort Oberwiesenthal".
- Credit line: the state statistics offices and Destatis publish under dl-de/by-2-0 (Statistische Ämter des Bundes und der Länder).
- The sheet words "Most"/"Fewest" follow the brief's sample. The population deck uses "Most people"/"Fewest people" instead.
- The checker did not complain about `only`, `scope` or `kr`. A python3 check confirmed every tile has `kr` with in, eu and us each in 1..3.
