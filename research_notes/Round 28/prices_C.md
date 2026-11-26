# Round 28: price decks C (Germany, Austria, Switzerland)

Files: `decks/pricesde.json`, `decks/pricesat.json`, `decks/pricesch.json`. Each passes
`node scripts/check-decks.mjs decks/<file> --facts`. I touched nothing else (no index, src, test, i18n, build or git changes).

| Deck | Kept | Removed | Added | Total | Known 1 / 2 / 3 | Range |
|---|---|---|---|---|---|---|
| pricesde | 21 | 38 | 26 | 47 | 22 / 19 / 6 | €1.92 to €137,800 |
| pricesat | 28 | 32 | 17 | 45 | 18 / 18 / 9 | €2.49 to €177,913 |
| pricesch | 25 | 35 | 21 | 46 | 18 / 18 / 10 | CHF 2.90 to CHF 152,000 |

Header unchanged except `scope`: "Prices in Germany, November 2026", "Prices in Austria, November 2026",
"Prices in Switzerland, November 2026". Cards are listed cheap to dear. Kept tiles are byte-for-byte as they were
(checked against `git show HEAD`); new tiles carry `calc`. No two tiles in a deck are within 3% of each other.

## Read this first: the decks are short of 55 to 60

The shared WebSearch budget (200 calls per turn, for every agent in the turn) ran out early in my run. From then on I
could only fetch pages whose address I knew or could reach from an official home page, and many shops (Coop, Migros,
Billa, REWE, dm, Rossmann, adidas, Swarovski, Sacher, Tesla, Mercedes, Rolex) block automated reading. So:

- All three decks are above the checker's minimum (45 tiles, 18 rated 1, 35 rated 1 or 2) but below the brief's 55.
- Austria and Switzerland have exactly 18 Easy tiles, the minimum.
- Germany has only 6 tiles rated 3 (brief: about 30%). As a local deck the checker does not require any.
- Missing on purpose because I could not source them: supermarket staples (Haribo, Ritter Sport classic, Toblerone,
  Ovomaltine, Almdudler, Red Bull, Cervelat), a chain coffee, a Vienna U-Bahn ticket, a console in Switzerland, the
  Austrian national shirt. Nintendo Switch 2 (€499.99 RRP) was left out of DE/AT because it sits 0.2% from the kept iPad (€499).

A top-up helper with a fresh search budget could add 8 to 13 tiles per deck; the next free ids are `pricesde-r28-27`, `pricesat-r28-18` and `pricesch-r28-22`.

## Germany (pricesde)

**Kept (21):** 6 Berlin single ticket, 8 Walhalla, 11 Cologne tower, 12 Ulm Minster, 14 Heidelberg Castle,
18 Sanssouci, 22 Neuschwanstein, 23 Miniatur Wunderland, 27 Billy, 32 Birkenstock Arizona, 33 Räuchermännchen,
35 Märklin starter set, 38 Apple Watch, 39 iPad, 40 PS5, 42 iPhone 17, 43 Junghans MEGA Solar, 44 Thermomix,
51 Dacia Sandero, 53 VW Golf, 56 Porsche Carrera.

**Removed (38):**
- Fees, deposits, postage and documents: 1 Pfand, 2–5 stamps, 7 and 24 DHL parcels, 9 seat reservation,
  20 Rundfunkbeitrag, 26 ID card, 30 passport, 37 naturalisation.
- Subscriptions, cards and memberships: 10 Netflix, 15 Apple Music, 17 Spotify, 34 Microsoft 365, 21 and 31 trial
  BahnCards, 36 BahnCard 50, 49 and 50 BahnCard 100, 25 youth hostel, 28 ADAC.
- 29 Deutschlandticket: a monthly subscription. It is the price Germans argue about most, so you may want it back as
  "a regional train"; I followed the no-subscriptions rule.
- Near-duplicates: 16 four-trip ticket (same as 6), 41 PS5 Pro, 45 iPhone Duo, 46 Junghans Chronoscope (same Meister
  line as 43), 48 Märklin Crocodile (one Märklin kept), 52 Polo and 54 Tiguan (one VW kept), 55 Macan, 57 GT3,
  58 Turbo S, 59 GT3 90 F. A. Porsche (one Porsche kept).
- Weak: 13 Märklin catalogue (printed matter), 19 Christmas pickle (91% of Germans don't know the custom),
  47 Studio Display XDR (a fourth Apple item few know).

**Added (26):** ice-cream scoop 1.92, Milka 90 g 1.99, Glühwein 4.54, Döner 7.11, Elisen Lebkuchen 9.40,
Würzburg Residence 10, Frauenkirche dome 12, Stuttgart TV Tower 12.50, Wartburg 13, Oktoberfest Maß (Hofbräu tent)
15.80, Deutsches Museum 18, Königssee boat 23.40, Allianz Arena tour 25, Hagenbeck 29, Brocken railway 65, Zugspitze
78, FC Bayern shirt 99.95, AirPods Pro 3 249, Leica Q3 6,590, Rolex Submariner Date 10,950, Renault Clio 19,990,
Opel Corsa 22,890, Audi A3 31,850, Tesla Model Y 39,990, BMW 3 Series (318) 49,900, Mercedes G-Class 127,592.

**Unsure, please note:**
- Ice cream (Coupons.de survey via lecker.de, page undated), Glühwein (2025 average of 58 cities, BWS) and Döner
  (YouGov 2025 national average) are averages, not one shop's price.
- Allianz Arena tour: from the city guide in-muenchen.de ("currently €25", no date); the official page timed out.
- Brocken railway: from bahndampf.de, which dates the €65 fare to 8 Oct 2025; I could not reach the HSB's own page.
- Rolex: German list price from Watchtime, 2 Jan 2026; Rolex may have raised prices again since.
- Leica Q3: RRP of the metallic-grey edition from Leica's press release (black is probably the same, not checked).
- Lebkuchen: price read from Lebkuchen-Schmidt's shop home page listing; the source URL is that home page.

## Austria (pricesat)

**Kept (28):** 6 Salzburg bus, 7 Manner wafers, 12 Mozart's Birthplace, 13 Hohensalzburg, 14 Albertina,
15 Figlmüller schnitzel, 16 Mozartkugeln, 17 KHM, 18 City Airport Train, 19 Swarovski Crystal Worlds, 20 Schönbrunn
Zoo, 23 Schönbrunn Palace, 24 Eisriesenwelt, 25 Grossglockner by car, 26 Hallstatt salt mine, 27 Hafelekar,
30 Arlberg day pass, 36 AirPods Pro 3, 37 Opera Ball ticket, 38 Apple Watch, 39 iPad, 41 PS5, 44 iPhone 17,
46 New Year's Concert seat, 48 Thermomix, 50 Dacia Sandero, 54 VW Golf, 57 Škoda Octavia.

**Removed (32):**
- Fees, tolls, postage, documents: 1 Pfand, 2–5 stamps and letters, 8, 21 and 32 vignettes, 11 ORF fee,
  31 ID card, 33 passport, 35 express passport.
- Subscriptions and passes: 9 Netflix, 10 Spotify, 34 Microsoft 365, 29 Vorteilscard, 43 and 47 KlimaTickets
  (annual passes; KlimaTicket Ö is iconic, same remark as the Deutschlandticket).
- Same thing in another tier or size: 22 Grossglockner by motorbike, 45 Arlberg season pass, 51 Opera Ball box,
  40 PS5 Digital, 42 PS5 Pro, 49 iPhone Duo.
- One car per maker: 52 Polo, 55 T-Roc, 56 ID.3, 58 Tiguan, 59 ID. Buzz, 60 California, 53 Fabia.
- 28 Sisi Pass: a combined ticket to three places, so no single picture.

**Added (17):** PEZ dispenser 2.49, St. Stephen's south tower 8, Bergisel 12, Ars Electronica Center 14,
DomQuartier 15, Melk Abbey 16, Pyramidenkogel 17, Untersberg cable car 34, Dachstein glacier cable car 57, Riedel
glass 79.90, Birkenstock Arizona 90, Augarten tea set 355, Atomic Maverick skis 699.99, KTM 390 Duke 6,399, Renault
Clio 19,990, Toyota Land Cruiser 113,590, Porsche Carrera 177,913.12.

**Unsure, please note:**
- PEZ: the only dispenser priced on PEZ's own shop is a Christmas design; read on the shop home page (the product page
  was rate-limited).
- Riedel, Augarten: prices read on the shops' home-page listings; the source URL is the home page.
- Porsche: the configurator's total for the basic Carrera, including NoVA, VAT and freight (Austrian car prices
  include NoVA, so they run higher than Germany's).
- KTM: excludes €300 delivery. Dachstein (€57) is 3.5% from the kept Hafelekar (€59), just outside the 3% rule.
- Bergisel's price is labelled valid until 31 Dec 2026.

## Switzerland (pricesch)

**Kept (25):** 9 Einstein House, 12 Swiss National Museum, 15 Lindt Home of Chocolate, 18 Kunsthaus, 19 Victorinox
Spartan, 23 Museum of Transport, 25 Säntis, 26 Billy, 27 Swatch, 28 Rigi day pass, 30 Pilatus Golden Round Trip,
34 AirPods Pro 3, 36 Freitag F11, 38 Apple Watch, 39 iPad, 40 Tissot PRX, 41 iPhone 17, 42 Longines, 43 Thermomix,
45 Oris Aquis (Oris's home page now shows CHF 2,400, so its source holds), 47 Omega Speedmaster, 48 Breitling
Navitimer, 49 Dacia Sandero, 53 Toyota Yaris, 60 Porsche Carrera.

**Removed (35):**
- Postage: 1–7 stamps and letters, 8 registered letter, 10, 11 and 17 PostPac parcels.
- Subscriptions, fees, passes: 13 Netflix, 14 Spotify, 20 Spotify Family, 37 SERAFE, 24 vignette, 21 Junior-Karte,
  32 and 33 Halbtax, 46 GA travelcard (iconic; same remark as above).
- Same thing twice: 16 Planetarium (inside the kept Museum of Transport), 22 Kunsthaus with a big show,
  31 Golden Round Trip 1st class, 29 SwissChamp (second Swiss Army knife), 35 Apple Watch SE 3, 44 iPhone Duo,
  50 Dacia Spring.
- One car per maker: 51 Aygo X, 54 Corolla, 56 Corolla Cross, 57 RAV4, 58 Hilux, 59 Land Cruiser (Yaris kept).
- 52 ID. Polo and 55 ID.3 Neo: little-known VWs whose only source was the VW home page.

**Added (21):** Ragusa 100 g 2.90, Zweifel paprika crisps 175 g 4.20, Zurich tram ticket 4.70, Big Mac 7.30,
Chillon 15, Rivella 12 cans 18, St. Beatus Caves 20, Papiliorama 22, Lake Zurich round trip 28, Chaplin's World 30,
Ballenberg 32, Technorama 34, Läderach FrischSchoggi tin 44.90, Caran d'Ache 849 ballpoint 47, Niesen funicular 64,
FC Basel shirt 99, Glacier Express 166, Kuhn Rikon Hotpan 189, Mammut Crater IV jacket 465, Renault Clio 19,900,
Hyundai Tucson hybrid 38,700.

**Unsure, please note:**
- Glacier Express: CHF 166 is the full fare without the compulsory CHF 54 seat reservation (the calc and detail say
  so). The CHF 220 total would sit 0.5% from the kept AirPods Pro 3 (CHF 219). Your call.
- Rivella: the maker's shop sells only 12-can packs, so the tile is the 12-pack.
- Big Mac: The Economist's Big Mac index, July 2026 (MIT-licensed data), not a menu photo.
- Kuhn Rikon and Mammut: the regular price shown beside a seasonal sale price.
- Caran d'Ache: the only 849 priced on the shop home page is the Toile de Jouy edition; source URL is the home page.
- Läderach and Mammut: read on the shop listings (product URL for Läderach; Mammut's source is the home page).
- Zweifel: the shop lists one price per product (CHF 4.20 at CHF 2.40 per 100 g, so the 175 g bag).
- Papiliorama's fact cites German Wikipedia; Zweifel's fact cites Zweifel's own history page (no Wikipedia article).

## For integration (outside my brief)

- 64 new ids need translations (`node scripts/i18n-todo.mjs --heads pricesde,pricesat,pricesch`; the scopes changed too).
- The removed ids' translations can be dropped.

## Picture map (tile id to English Wikipedia article)

Caveats: `Manner (company)` redirects (worth a look); `Freitag (company)` was not found and needs a check;
Papiliorama has only a German article; Zweifel has none, so it maps to `Potato chip`; the Leica tile maps to
`Leica Camera`, DomQuartier to `Salzburg Cathedral`, the Maß to `Oktoberfest`.

```json
{
 "pricesde-r28-1": "Ice cream cone",
 "pricesde-r28-2": "Milka",
 "pricesde-6": "Berlin U-Bahn",
 "pricesde-r28-3": "Mulled wine",
 "pricesde-8": "Walhalla memorial",
 "pricesde-r28-4": "Doner kebab",
 "pricesde-11": "Cologne Cathedral",
 "pricesde-12": "Ulm Minster",
 "pricesde-r28-5": "Lebkuchen",
 "pricesde-r28-6": "Würzburg Residence",
 "pricesde-14": "Heidelberg Castle",
 "pricesde-r28-7": "Dresden Frauenkirche",
 "pricesde-r28-8": "Fernsehturm Stuttgart",
 "pricesde-r28-9": "Wartburg",
 "pricesde-18": "Sanssouci",
 "pricesde-r28-10": "Oktoberfest",
 "pricesde-r28-11": "Deutsches Museum",
 "pricesde-22": "Neuschwanstein Castle",
 "pricesde-23": "Miniatur Wunderland",
 "pricesde-r28-12": "Königssee",
 "pricesde-r28-13": "Allianz Arena",
 "pricesde-r28-14": "Tierpark Hagenbeck",
 "pricesde-27": "Billy (bookcase)",
 "pricesde-r28-15": "Brocken Railway",
 "pricesde-r28-16": "Seilbahn Zugspitze",
 "pricesde-32": "Birkenstock",
 "pricesde-r28-17": "FC Bayern Munich",
 "pricesde-33": "Räuchermann",
 "pricesde-35": "Märklin",
 "pricesde-r28-18": "AirPods Pro",
 "pricesde-38": "Apple Watch",
 "pricesde-39": "IPad",
 "pricesde-40": "PlayStation 5",
 "pricesde-42": "IPhone 17",
 "pricesde-43": "Junghans",
 "pricesde-44": "Thermomix",
 "pricesde-r28-19": "Leica Camera",
 "pricesde-r28-20": "Rolex Submariner",
 "pricesde-51": "Dacia Sandero",
 "pricesde-r28-21": "Renault Clio",
 "pricesde-r28-22": "Opel Corsa",
 "pricesde-53": "Volkswagen Golf",
 "pricesde-r28-23": "Audi A3",
 "pricesde-r28-24": "Tesla Model Y",
 "pricesde-r28-25": "BMW 3 Series",
 "pricesde-r28-26": "Mercedes-Benz G-Class",
 "pricesde-56": "Porsche 911",
 "pricesat-r28-1": "PEZ",
 "pricesat-6": "Trolleybuses in Salzburg",
 "pricesat-7": "Manner (company)",
 "pricesat-r28-2": "St. Stephen's Cathedral, Vienna",
 "pricesat-r28-3": "Bergisel Ski Jump",
 "pricesat-r28-4": "Ars Electronica",
 "pricesat-r28-5": "Salzburg Cathedral",
 "pricesat-r28-6": "Melk Abbey",
 "pricesat-r28-7": "Pyramidenkogel",
 "pricesat-12": "Mozart's birthplace",
 "pricesat-13": "Hohensalzburg Fortress",
 "pricesat-14": "Albertina",
 "pricesat-15": "Wiener schnitzel",
 "pricesat-16": "Mozartkugel",
 "pricesat-17": "Kunsthistorisches Museum",
 "pricesat-18": "City Airport Train",
 "pricesat-19": "Swarovski Kristallwelten",
 "pricesat-20": "Tiergarten Schönbrunn",
 "pricesat-r28-8": "Untersberg",
 "pricesat-23": "Schönbrunn Palace",
 "pricesat-24": "Eisriesenwelt",
 "pricesat-25": "Grossglockner High Alpine Road",
 "pricesat-26": "Hallstatt",
 "pricesat-r28-9": "Hoher Dachstein",
 "pricesat-27": "Hungerburgbahn",
 "pricesat-r28-10": "Riedel (glass manufacturer)",
 "pricesat-30": "Ski Arlberg",
 "pricesat-r28-11": "Birkenstock",
 "pricesat-36": "AirPods Pro",
 "pricesat-r28-12": "Augarten porcelain",
 "pricesat-37": "Vienna Opera Ball",
 "pricesat-38": "Apple Watch",
 "pricesat-39": "IPad",
 "pricesat-41": "PlayStation 5",
 "pricesat-r28-13": "Atomic Skis",
 "pricesat-44": "IPhone 17",
 "pricesat-46": "Vienna New Year's Concert",
 "pricesat-48": "Thermomix",
 "pricesat-r28-14": "KTM 390 series",
 "pricesat-50": "Dacia Sandero",
 "pricesat-r28-15": "Renault Clio",
 "pricesat-54": "Volkswagen Golf",
 "pricesat-57": "Škoda Octavia",
 "pricesat-r28-16": "Toyota Land Cruiser",
 "pricesat-r28-17": "Porsche 911",
 "pricesch-r28-1": "Camille Bloch",
 "pricesch-r28-2": "Potato chip",
 "pricesch-r28-3": "Trams in Zürich",
 "pricesch-r28-4": "Big Mac",
 "pricesch-9": "Einsteinhaus",
 "pricesch-12": "Swiss National Museum",
 "pricesch-r28-5": "Chillon Castle",
 "pricesch-15": "Lindt Home of Chocolate",
 "pricesch-r28-6": "Rivella",
 "pricesch-r28-7": "St. Beatus Caves",
 "pricesch-r28-8": "Papiliorama",
 "pricesch-18": "Kunsthaus Zürich",
 "pricesch-19": "Swiss Army knife",
 "pricesch-r28-9": "Zürichsee-Schifffahrtsgesellschaft",
 "pricesch-r28-10": "Chaplin's World",
 "pricesch-r28-11": "Ballenberg",
 "pricesch-r28-12": "Swiss Science Center Technorama",
 "pricesch-23": "Swiss Museum of Transport",
 "pricesch-r28-13": "Läderach",
 "pricesch-r28-14": "Caran d'Ache (company)",
 "pricesch-25": "Säntis",
 "pricesch-26": "Billy (bookcase)",
 "pricesch-r28-15": "Niesen",
 "pricesch-27": "Swatch",
 "pricesch-28": "Rigi",
 "pricesch-r28-16": "FC Basel",
 "pricesch-30": "Pilatus Railway",
 "pricesch-r28-17": "Glacier Express",
 "pricesch-r28-18": "Kuhn Rikon",
 "pricesch-34": "AirPods Pro",
 "pricesch-36": "Freitag (company)",
 "pricesch-38": "Apple Watch",
 "pricesch-39": "IPad",
 "pricesch-r28-19": "Mammut Sports Group",
 "pricesch-40": "Tissot",
 "pricesch-41": "IPhone 17",
 "pricesch-42": "Longines",
 "pricesch-43": "Thermomix",
 "pricesch-45": "Oris SA",
 "pricesch-47": "Omega Speedmaster",
 "pricesch-48": "Breitling Navitimer",
 "pricesch-49": "Dacia Sandero",
 "pricesch-r28-20": "Renault Clio",
 "pricesch-53": "Toyota Yaris",
 "pricesch-r28-21": "Hyundai Tucson",
 "pricesch-60": "Porsche 911"
}
```
