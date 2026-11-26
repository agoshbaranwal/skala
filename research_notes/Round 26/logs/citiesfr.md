# citiesfr (Cities of France), new deck, Round 26

## What I did and why
- Built a new deck of 69 tiles, shown only in `fr`. It runs from Paris (2,103,778) down to Le Mont-Saint-Michel (23). Group World, `{"sig": 3}`, Residents / Most / Fewest (the same header as citiesde).
- Every tile uses one basis: INSEE's population municipale (PMUN) for 2023, counted by commune (boundaries at 1 Jan 2025). Scope: "Commune residents, 1 Jan 2023".
- On 29 Dec 2025 INSEE renamed the "populations légales" to "populations de référence 2023". It is the same series: reference date 1 Jan 2023, in force from 1 Jan 2026.
- I used the population municipale, not the population totale, which also counts people listed elsewhere. For Paris that is 2,103,778 against 2,119,412.
- I read every value this session on INSEE's Melodi API (`DS_POPULATIONS_REFERENCE`). Each card's `source` is that commune's Melodi URL, pinned to `TIME_PERIOD=2023`.
  - The 40 tiles above 28,000 matched the 2023 column of en.wikipedia's list of communes over 20,000 exactly, which also confirms their codes. I read that list only down to 28,046.
  - The 29 smaller ones were read twice on Melodi, and every value matched. Their codes were checked on Wikidata (P374). Moustiers-Sainte-Marie's code, 04135, comes from its own page, because my first guess (04132) was wrong.
  - Two intros cross-check the values: Privas 8,538 and Le Mont-Saint-Michel 23.
- Labels are the official commune names (Le Mont-Saint-Michel, Chamonix-Mont-Blanc, Évian-les-Bains, Île-de-Sein, Domrémy-la-Pucelle). Details and facts are in English.
- Seven tiles are overseas communes in the same series: Fort-de-France, Cayenne, Pointe-à-Pitre, Kourou, Le Tampon, Les Abymes and Saint-Laurent-du-Maroni.
  - Mayotte isn't in the dataset.
  - Saint-Pierre-et-Miquelon, Saint-Barthélemy and Saint-Martin returned nothing.
- `known` equals `kr.eu`, rated for adults in France. The split is 34 rated 1, 17 rated 2 and 18 rated 3.
- I set `"daily": false`, for the same reason as citieses.
- Every tile has a fact. Each was read this session on its factSource page (en.wikipedia; Ushant is the canonical title for Ouessant).
- What I left out, and why:
  - Tiles that would show the same 3-figure number as one I kept: Le Mans and Clermont-Ferrand (both 146K), Saint-Denis de La Réunion and Grenoble (156K), Quimper and Valence (64.4K), Le Puy-en-Velay and Cognac (18.5K), Montignac-Lascaux and Collioure (2.76K).
  - Cognac, Saint-Émilion and Épernay, under the avoid-alcohol line.
  - Camembert: code 61074 turned out to be Carrouges.
  - Brest and Guéret: I found no strong fact I could source.

## Card ids
- New: citiesfr-1 to citiesfr-69. Changed: none. Removed: none.

## Unsure
- Rating 3 is my judgement.
- Close pairs are exact counts, so I set no `gap`.
  - Within 1%, which the game never deals together: Toulouse and Lyon 0.83%, Reims and Toulon 0.81%, Colmar and Calais 0.89%.
  - 1.0–1.5% apart: Deauville and Saint-Tropez, Kourou and Vichy, Fort-de-France and Ajaccio, Rouen and Boulogne-Billancourt, Dijon and Villeurbanne.
- Paris has three figures:
  - 2,103,778 here (2023);
  - 2,048,472, INSEE's 2025 estimate;
  - 2,102,650 in today's Population deck.
- Lens: the stadium page says it holds "about 7,000 more" people than the town. Against the 2023 count (38,223 seats, 32,920 residents) the gap is about 5,300, so the fact only says "more than the whole town".
- Millau: since late 2025 its viaduct is no longer the tallest bridge, so the fact says it "was" the tallest, for 20 years.
- `only: ["fr"]` leaves out players whose time zones read as Réunion, Guadeloupe, Martinique, French Guiana or Monaco (`re`, `gp`, `mq`, `gf`, `mc`). The owner could add those codes.
- Licence: Licence Ouverte 2.0, from research §5. That is a † item, and I did not re-read it.
- Checker: ok, with nothing said about `only`, `scope`, `kr` or `daily`. A python3 check confirmed every tile has `kr` with in, eu and us each in 1..3.
