# tvde (German TV by year first shown), new deck, Round 26 (B5)

## What I did and why
- New deck of 70 tiles, `only: ["de", "at", "ch"]`, one tile per year from 1952 (Tagesschau) to 2024 (Kaulitz & Kaulitz). 1956, 1962 and 2016 are empty.
- The value is the year a show was first shown in Germany, read this session in each show's German Wikipedia infobox or text. Scope: "Year first shown in Germany".
- Shows are German-made, plus a few German versions of formats: Was bin ich?, Sesamstraße, Glücksrad, Der Preis ist heiß, Big Brother, The Voice, Die Höhle der Löwen and others.
- Details don't name a channel launch, Netflix or an era, so they don't hint at the decade. Every fact is from the source page.
- Tatort and Graf Yoster carry facts that aren't about crime. The two news shows carry non-political facts. The Blauer Bock fact avoids the apple wine.
- `known` equals `kr.eu`, rated for adults in Germany: 32 rated 1, 23 rated 2, 15 rated 3.

## Card ids
- New: tvde-1 to tvde-70. Changed: none. Removed: none.

## Unsure
- Augsburger Puppenkiste: 1953 is its first TV show, not the founding of the theatre.
- Wickie (1974) and Biene Maja (1976) are co-productions. Each year is the first ZDF broadcast; Maja aired in Japan in 1975.
- Der Bergdoktor first aired on ORF 2 (6 Feb 2008). ZDF also started it in 2008.
- Gefragt – Gejagt counts from its NDR start in 2012. Das Erste took it up in 2015.
- Tom Sawyer und Huckleberry Finn: the page gives "Erscheinungsjahr 1968", not a broadcast date. Formel Eins: the page gives the year 1983 only.
- Meister Eder und sein Pumuckl is the 1982 series. Pumuckl first appeared on TV in 1973, in Plumpaquatsch.
- Kitchen Impossible was dropped because it started in Dec 2014, the same year as Die Höhle der Löwen. Ninja Warrior Germany (2016) was dropped for lack of a good fact.
- The name and the property word "First shown" match tvuk ("British TV by year first shown").
- The ratings are my judgement. The 3s are mostly older or niche shows: Hätten Sie's gewußt?, Hesselbach, Einer wird gewinnen, Beat-Club, Graf Yoster, Tom Sawyer, Musikladen, Auf Los geht's los, Heimat, Der Landarzt, Schloß am Wörthersee, Der Hausgeist, Bad Banks, Barbaren and Der Schwarm.
- The checker raised nothing about `only`, `scope` or `kr`. A python3 check confirmed `kr` in/eu/us are all in 1..3.
