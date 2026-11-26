# islands: Islands of Europe (new deck, Round 26, B3)

## What I did and why
- New deck, 67 tiles. `only: ["eu"]`, `daily: false`, group World, property Area, Largest/Smallest, the Area deck's format.
- One source and one definition for every tile: the Global Islands v3 dataset (USGS, Esri and UNEP-WCMC, mapped from 30 m Landsat images), field `islandarea`, in km². That is the outline of the island itself, without the islets around it. Scope: "The island alone, from satellite maps".
- It is the same dataset that "List of islands by area" uses, and so does today's Area deck. Both decks show the same number for Great Britain (218,634), Sicily (25,498), Mallorca (3,630) and Ireland (83,721).
- Licence: CC BY 4.0 (stated on the dataset's item page), so commercial use is allowed with credit. Credit line: "Global Islands v3, USGS, Esri and UNEP-WCMC, CC BY 4.0".
- Each `source` is the dataset's own query for that one island, looked up by usgs_isid. Gozo is looked up by objectid_1 22411, because its usgs_isid is 0. I read every value this session, and I checked that each outline's centroid sits in the right place.
- I compared every value with the island's own Wikipedia article, using the island-only figure where the article has one. All are within 5% except Rügen (see Unsure). The largest gaps are Santorini 4.7% (the article says "about 73"), Norderney 4.7%, Great Britain 4.4% (its article gives 209,331 without the smaller islands), Sark 4.4%, Heimaey 4.2%, Terschelling 4.1%, Jersey 3.7% and Lanzarote 3.3%. No two tiles more than 5% apart swap order between the two sources.
- `gap: 0.05`: good sources differ by up to about 5% (tide lines, lagoons, joined islets), so tiles within 5% of each other are never dealt together. Examples: Crete and Corsica (4.97% apart), Corfu and Ibiza, Wight and Streymoy.
- Values of 1,000 km² and over are rounded to whole km²; smaller ones to 2 decimals.
- `known` equals `kr.eu`, rated for a typical European adult: 22 rated 1, 20 rated 2 and 25 rated 3. `in` and `us` are rated for those regions.
- Every fact was read this session on the island's Wikipedia page (factSource). None is grim.

## Card ids
- New: islands-1 to islands-67. Changed: none. Removed: none.

## Left out
- Not a separate island in the dataset: Sylt, which the Hindenburgdamm joins to the mainland at this resolution. Lake and river islands such as Mainau, Reichenau and Île de la Cité are not in the dataset at all.
- Sources more than 5% apart: Hiddensee 5.6%, Föhr 5.6%, Mull 5.6%, Lundy 5.1%, Usedom 5.1% (the dataset also names it "Werder"), Noirmoutier 5.4%, Suðuroy 6.6%, Île de Ré 6.9%, Vlieland 7%, Delos 9%, Yeu 9%, Schiermonnikoog 10%, Heligoland 15%, Alderney 15%, Stromboli 17%, Comino 18%, Hydra 23%, Borkum 25%, Herm 27%, Amrum 31%, Vestvågøya and Moskenesøya 10–18%.
- Joined to neighbours in the dataset: Fasta Åland (40% over), Anglesey (joined to Holy Island), and the Venice lagoon islands (Murano is joined to San Michele).
- Would show the same number as a kept tile, or crowd one: Krk (408, the same as Zakynthos), Andros (382, the same as Wight), Thasos, Belle-Île, Pantelleria.
- Not counted as Europe here: Greenland and Novaya Zemlya.

## Unsure
- Rügen is 972.7 in the dataset. Its article gives 926.4 for the island alone, or 974 with the small islands beside it, and the dataset outline includes those. That is 5.0% from the island-alone figure. I kept it: it is Germany's largest island and the brief names it. No tile lies between 926 and 1,021, so its place in the order is the same either way.
- Elba: en.wikipedia gives 244.99, which looks like a slip. it.wikipedia gives 223, and the dataset 224.6.
- Lipari's own page gives 89.72, which is the area of the comune. The Aeolian Islands page gives the island as 37.5 (dataset 37.3).
- Kos's page gives only the municipality (295.3). Funen's page text says 3,099.7, but its infobox says 2,984.56 (dataset 2,987).
- Iceland, Cyprus and Malta are the island, not the country. Malta's detail says "Main island of the country".
- Across decks: the Area deck has Rügen at 926.4, from its article. This deck shows 973.
- Ratings are my judgement.
- Checker (`--facts`): ok, and it raised nothing about `only`, `scope`, `gap`, `kr` or `daily`. A python3 check confirmed every card has `kr` with in, eu and us each in 1..3.

## For the person merging this
- It needs an index.json entry. ui.js already has `islands: { q: "Which is larger?", ... }`.
