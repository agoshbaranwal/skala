# brandsde (Brands from Germany), new deck, Round 26 (B4)

## What I did and why
- Built a new deck of 70 tiles, shown only in de, at and ch. It runs from Merck (1668) to Personio (2015), with one tile per year.
- Every tile uses one definition of "founded": the founding year of the company behind the name, as Wikipedia's infobox and the company give it. It is never a predecessor with another name, and never the year one product was launched. Scope: "The company's own founding year".
  - Adidas is 1949, not the Dassler brothers' 1924 firm. That matches the Year founded deck.
  - Puma 1948.
  - Audi 1909: founded as August Horch Automobilwerke and named Audi in 1910.
  - BMW 1916, the official date; the name came in 1917.
  - Ritter Sport 1912. The square bar came in 1932, and its fact says so.
  - Haribo 1920; the gummy bears came in 1922.
- I dropped brands whose year is disputed or whose brand year differs from the company year: Allianz (1890 in the infobox, but the text mentions an 1889 Munich founding), Edeka (1907 in the infobox, 1898 elsewhere), Aldi, Lidl, Mercedes-Benz, Lufthansa, Douglas, Leica, Nivea, Tempo and Playmobil.
- I also dropped SoundCloud (founded in Stockholm), Agfa (now Belgian) and Jacobs (now Dutch, with no clear founding statement).
- No tile has a founding year in 1933–45. That keeps out Volkswagen and Kärcher (1935). There are no alcohol brands.
- Sources are en.wikipedia (the infobox and the text). Schöffel, Rügenwalder Mühle, Loewe, Katjes and Check24 come from de.wikipedia. Each fact is on the same page.
- `known` equals `kr.eu`, rated for adults in Germany. The split is 33 rated 1, 20 rated 2 and 17 rated 3.
- The deck covers cars, sport, food, retail, tech, household goods, toys, pens and fashion.

## Card ids
- New: brandsde-1 to brandsde-70. Changed: none. Removed: none.

## Unsure
- Some years are the company's claimed lineage, though Wikipedia's infobox gives the same year:
  - Birkenstock 1774: a shoemaker recorded in church archives.
  - Dallmayr 1700: a precursor business.
  - Rimowa 1898: the company "traces its origins" to that year.
  - Katjes 1950: a Dutch predecessor dates from 1910.
  - Gardena 1961: founded as Kress + Kastner.
  - N26 2013: founded as Papayer.
  - Voith 1867: the official founding date.
- Rating 3 is my judgement: brands few Germans know by name. Gaggenau, Webasto, ZF, Voith, Herrenknecht, Schott, AVM and Personio are clear cases. Hohner, Rimowa, Loewe, Rosenthal, Kosmos, Junghans, Deutz, Schöffel and Käthe Wohlfahrt are borderline between 2 and 3.
- Jil Sander's page is about the designer, and it gives 1968 for her fashion house. Kosmos's page lists Catan among its notable games.
- Montblanc was founded in Berlin and moved to Hamburg in 1907. The detail says "Hamburg maker".
- The checker did not complain about `only`, `scope` or `kr`. A python3 check confirmed every tile has `kr` with in, eu and us each in 1..3.
