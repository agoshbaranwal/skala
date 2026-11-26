# citiesnl (Cities of the Netherlands), new deck, Round 26

## What I did and why
- New deck of 70 tiles: `only: ["nl", "be"]` and `daily: false`, as for other one-country decks. Group World, Residents / Most / Fewest, `{"sig": 3}`.
- One basis for every tile: CBS StatLine table 03759ned, "Bevolking op 1 januari" for 2026. CBS marks this period Definitief. It is the total for every sex, age and marital status, per gemeente, on 2026 boundaries. Scope: "Residents, 1 Jan 2026".
- I used the definitive figures, not the provisional ones in the research's nl.wikipedia list. Amsterdam is 941,927 (the provisional figure was 942,504).
- Each card's source is a CBS OData query for that one gemeente. `calc` gives the CBS name and code.
- How I checked the values: I read all 70 twice in batched queries, and every one agrees. I also opened two of the per-card URLs (Schiermonnikoog and Den Haag), and both match.
- Labels use local spelling:
  - Den Haag, for the gemeente CBS calls 's-Gravenhage;
  - 's-Hertogenbosch;
  - Nuenen, for Nuenen, Gerwen en Nederwetten.

  Details and facts are in English.
- Pairs that show the same 3-figure number, and the one I kept from each:
  - Nijmegen over Breda (190K);
  - Haarlem over Apeldoorn (169K);
  - Leiden over Leeuwarden (130K);
  - Delft over Emmen (110K);
  - Assen over Veenendaal (70.8K);
  - Vlissingen over Steenwijkerland (45.9K).
- I left out Haarlemmermeer and Zaanstad, as the research says (no town has that name).
- For the rated-3 tiles I used some merged municipalities. Each detail says "municipality", and each fact names the famous place inside it:
  - Molenlanden: Kinderdijk;
  - Westerwolde: Bourtange;
  - Waadhoeke: Franeker;
  - Het Hogeland: Pieterburen;
  - Maasgouw: Thorn;
  - Utrechtse Heuvelrug: Doorn;
  - Reimerswaal: Yerseke;
  - Bronckhorst: Bronkhorst;
  - Eijsden-Margraten and Borger-Odoorn.
- Every fact was read this session on its `factSource` (en.wikipedia; Beesel's on nl.wikipedia).
- `known` equals `kr.eu`, rated for adults in the Netherlands: 44 rated 1, 10 rated 2, 16 rated 3.

## Card ids
- New: citiesnl-1 to citiesnl-70, numbered by size. Changed: none. Removed: none.

## Checks
- check-decks.mjs `--facts`: ok, 70 cards, 972 to 942K. No complaint about `only`, `scope`, `kr`, `calc` or `daily`.
- python3 check:
  - every card has `kr` with in, eu and us in 1..3;
  - `known` equals `kr.eu`;
  - facts are 76 characters or fewer, with no full stop.
- Eleven pairs are under 1% apart, so the game never deals them together. They are exact counts, so I set no `gap`:
  - Heerenveen/Noordoostpolder (0.05%);
  - Almere/Tilburg;
  - Amersfoort/'s-Hertogenbosch;
  - Utrechtse Heuvelrug/Harderwijk;
  - Harderwijk/Middelburg;
  - Het Hogeland/Veldhoven;
  - Vlissingen/Molenlanden;
  - Edam-Volendam/Landgraaf;
  - Aalten/Hulst;
  - Eijsden-Margraten/Borger-Odoorn;
  - Nuenen/Maasgouw.
- No WebSearch was used.

## Unsure
- Belgium sees this deck too, but I rated `eu` for Dutch adults. Flemish players know the big cities and the border towns (Maastricht, Baarle-Nassau, Hulst, Vaals), but few of the rated-3 tiles.
- Ratings are my judgement. Some Dutch players will know Rhenen (Ouwehands Zoo), Loon op Zand (the Efteling) or Beesel.
- Facts with hedges or arithmetic:
  - Hulst: Vauban "said to be" beaten there.
  - Vlieland: "nearly 90% water" is 276.65 of 315.8 km² (87.6%), from en.wikipedia.
  - Zandvoort: F1 raced there 2021 to 2026, because en.wikipedia says the deal ended in 2026.
- The merged municipalities are not towns. If the owner wants towns only, swap them for small towns.
