# grounds: Football grounds of Europe (new deck)

## What I did
- New deck, 68 tiles: Germany 13, England 13, Spain 10, Italy 9, France 10, Netherlands 11, Scotland 2. It has `only: ["eu"]`, `packs: ["football"]`, group Sport and `daily: false`, like the other regional and fan-pack decks.
- One basis for every tile: what the ground holds for a home league match, standing included. Scope: "League capacity, standing included". Property: "Capacity". Ends: "Biggest" / "Smallest". Format `{"compactFrom": null}`.
- German grounds: the number comes from the league's own club pages on bundesliga.com, all read 26 Nov 2026.
- Every other ground: the number comes from the 2026–27 season page on English Wikipedia. I tried the leagues' own pages first. premierleague.com, laliga.com and legaseriea.it show no capacity. ligue1.com and eredivisie.nl returned 404.
- Every number was also checked against the ground's own Wikipedia page, which is where each fact comes from (`factSource`).
- `gap: 0.03`. Good sources differ by up to 3.6%, for example Frankfurt: 58,000 on the league page, 59,500 or 60,100 on Wikipedia. So tiles within 3% of each other never appear in the same game.
- Shared grounds have one tile, with both clubs in the detail: San Siro, the Olimpico in Rome, Luigi Ferraris and Jean-Bouin.

## Card ids
- New: grounds-1 to grounds-68. None changed or removed.

## Left out
- **Being rebuilt or under works:** Camp Nou; Benito Villamarín (Betis play at La Cartuja for now); Villa Park (capacity cut for the whole season); Dean Court (works during the season); Balaídos; Artemio Franchi; Sinigaglia.
- **Sources disagree by more than 5%:**
  - Red Bull Arena: 42,558 against 47,800
  - RCDE Stadium: 37,776 against 40,500
  - Coliseum (Getafe): 16,500 against 17,393
  - Elversberg: 10,000 against 14,221
  - BUKO Stadion (Telstar): 5,338 against 6,000
  - Via del Mare: three different figures
  - Tardini: 22,352 allowed against 27,906 seats
- **Borderline, or the order would depend on the source:** La Cerámica (23,008 or 24,000, which flips it against Galgenwaard); Dall'Ara (4.8% apart); Estádio da Luz (68,100 against "nearly 66,000").
- **Almost the same number as another tile:** Hill Dickinson Stadium (0.08% from St James' Park); Stade Océane (a third tile at about 25,150).
- **Other:** Mapei Stadium (I could not confirm whether a second club plays there); Wembley and the Stade de France (no home league matches).

## Unsure
- De Kuip: 47,500 is its "limited" capacity, the figure both lists use. It has 51,117 seats.
- Abe Lenstra: 26,100 against 27,224 (4.3%). Adelaarshorst: 10,000 against 10,400 (4%). Frankfurt: 3.6%. All of these keep their order against every tile they can be dealt with.
- Hertha (Olympiastadion) and St. Pauli (Millerntor) play in the 2. Bundesliga. No detail names a league.
- MHPArena's detail, "once the Neckarstadion", comes from the 1959 and 1988 final pages and general knowledge. The MHPArena page itself was not quoted on it.
- The familiarity ratings are my judgement: `known` equals `kr.eu`, rated for a typical European adult. 21 tiles are rated 1, 21 rated 2 and 26 rated 3.
- The checker passed with `--facts` and raised nothing about `only`, `scope`, `gap`, `kr` or `daily`.

## For the person merging this
- It needs an index.json entry.
- Rush wording in ui.js, as for stadiums: `{ q: "Which is bigger?", than: "Bigger than", more: "bigger" }`.
- Its icon and colours could reuse the stadiums deck's.
- "Capacity" and "Biggest" are new words to translate.
