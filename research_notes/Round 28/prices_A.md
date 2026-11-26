# Round 28: price decks rebuilt (helper A: price, pricesmx, pricesbr)

All three files pass `node scripts/check-decks.mjs decks/<file> --facts`. I touched nothing else: no index, no src, no tests, no git.

| Deck | Tiles | Kept | Removed | New | known 1 / 2 / 3 | Range |
|---|---|---|---|---|---|---|
| price | 55 | 16 | 45 | 39 | 25 / 15 / 15 | USD 0.655 to 668,794 |
| pricesmx | 55 | 17 | 37 | 38 | 24 / 17 / 14 | MXN 3 to 3,958,999.99 |
| pricesbr | 55 | 29 | 31 | 26 | 22 / 19 / 14 | BRL 2.99 to 2,153,900 |

Rules I applied, from the brief: every tile is a thing or a place with a photo; one tile per product line and one car per maker; no two values the same at the deck's `sig` and none within 3% of the next; prices read on the source page in this session (curl or WebFetch), dated 2025-2026; facts checked on the page given as `factSource`. Kept tiles are byte-for-byte unchanged (same id, fields and order of keys). Only `scope` changed in the headers.

## price (US dollars, now "Prices in the US, Nov 2026")

**Kept (16):** price-62 Costco hot dog and drink, price-63 New York subway ride, price-6 Big Mac, price-14 AirPods Pro, price-15 Nintendo Switch 2, price-16 PlayStation 5, price-17 iPhone 18 Pro, price-18 MacBook Air, price-21 Apple Vision Pro, price-23 Rolex Submariner, price-25 Unitree G1 robot, price-26 Toyota Corolla, price-27 Tesla Model 3, price-31 Porsche sports car, price-v2-6 Ferrari sports car, price-32 Rolls-Royce Phantom.

**Removed (45), why:**
- Subscriptions and memberships, nothing to photograph: price-v2-1 iCloud+, price-7 Netflix, price-9 Spotify, price-10 ChatGPT Plus, price-64 Amazon Prime, price-65 Apple Music.
- Fees, permits, tuition, a stamp: price-12 Bhutan tourist fee, price-13 Galápagos park fee, price-24 Everest permit, price-29 A year at Harvard, price-61 US postage stamp.
- Event tickets (an event, not a place) and the World Cup final has been played: price-v2-2 Olympics ticket in Los Angeles, price-v2-4 World Cup final ticket.
- Not a US price (the deck is now the US price list): price-v2-3 Angkor Wat day pass.
- Software or a game sold as software: price-11 Mario Kart World.
- Second iPhone (one phone per deck): price-20 iPhone Duo.
- Second Toyota (one car per maker; Corolla kept): price-v2-5 Toyota Land Cruiser.
- Niche, and its value sits 2.5% from the gallon of milk: price-5 Raspberry Pi Pico.
- Not on sale now: seats paused, price only from an old Wikipedia line: price-33 Virgin Galactic seat.
- A service, not a thing (and millions): price-43 Falcon 9 launch.
- Company takeovers: apps and firms, only a logo to show: price-v2-10 Instagram, price-v2-11 Twitter, price-68 WhatsApp, price-69 YouTube, price-70 Android, price-71 Pixar, price-72 Marvel, price-73 Skype, price-74 LinkedIn, price-75 Activision Blizzard.
- Paintings and a comic (banned: copyrighted pictures): price-46 Shot Sage Blue Marilyn, price-49 Salvator Mundi, price-76 The Scream, price-77 Klimt's Elisabeth Lederer, price-83 First Superman comic.
- One-off auction or historic sales, not things on sale today, and in the millions: price-v2-7 Messi's World Cup shirts, price-v2-8 Magna Carta copy, price-41 Apex the stegosaurus, price-78 Dorothy's ruby slippers, price-79 Babe Ruth's jersey, price-80 Sue the T. rex, price-81 Double Eagle gold coin, price-82 Paul Newman's Rolex, price-66 Alaska, price-67 Louisiana Purchase.

**Added (39):**

| id | label | value | source | known |
|---|---|---|---|---|
| price-r28-1 | Pound of bananas | 0.655 | fred.stlouisfed.org | 2 |
| price-r28-2 | AriZona iced tea | 0.99 | drinkarizona.com | 3 |
| price-r28-3 | Pint of beer from a shop | 1.899 | fred.stlouisfed.org | 1 |
| price-r28-4 | Dozen eggs | 2.32 | fred.stlouisfed.org | 1 |
| price-r28-5 | Gallon of gas | 3.5554 | gasprices.aaa.com | 1 |
| price-r28-6 | Gallon of milk | 4.101 | fred.stlouisfed.org | 1 |
| price-r28-7 | Costco rotisserie chicken | 4.99 | goodmorningamerica.com | 3 |
| price-r28-8 | Pound of bacon | 6.686 | fred.stlouisfed.org | 2 |
| price-r28-9 | San Francisco cable car ride | 9 | www.sfmta.com | 2 |
| price-r28-10 | Litre of wine | 14.046 | fred.stlouisfed.org | 2 |
| price-r28-11 | Gateway Arch tram ride | 15 | www.nps.gov | 3 |
| price-r28-12 | Zippo lighter | 20.95 | www.zippo.com | 2 |
| price-r28-13 | Statue of Liberty ticket | 26 | www.statuecitycruises.com | 1 |
| price-r28-14 | Carhartt beanie | 27.99 | www.carhartt.com | 3 |
| price-r28-15 | Grand Canyon entry, one car | 35 | www.nps.gov | 1 |
| price-r28-16 | Hoover Dam tour | 40 | www.usbr.gov | 3 |
| price-r28-17 | Empire State Building ticket | 46 | www.esbnyc.com | 1 |
| price-r28-18 | New York Yankees cap | 49.99 | www.neweracap.com | 2 |
| price-r28-19 | Titleist Pro V1 golf balls | 58 | www.titleist.com | 3 |
| price-r28-20 | Disneyland ticket | 104 | skift.com | 1 |
| price-r28-21 | Nike Air Force 1 | 115 | www.nike.com | 1 |
| price-r28-22 | NFL jersey | 150 | www.nike.com | 3 |
| price-r28-23 | Timberland boots | 220 | www.timberland.com | 2 |
| price-r28-24 | Weber kettle grill | 229 | www.weber.com | 3 |
| price-r28-25 | North Face Nuptse jacket | 380 | www.thenorthface.com | 2 |
| price-r28-26 | Apple Watch | 399 | www.apple.com | 1 |
| price-r28-27 | Bose QuietComfort Ultra | 449 | www.bose.com | 2 |
| price-r28-28 | LEGO Millennium Falcon | 849.99 | brickset.com | 3 |
| price-r28-29 | Peloton bike | 1,695 | www.onepeloton.com | 3 |
| price-r28-30 | Omega Speedmaster | 9,000 | www.omegawatches.com | 3 |
| price-r28-31 | Harley-Davidson Street Bob | 14,999 | www.harley-davidson.com | 1 |
| price-r28-32 | Honda Civic | 26,290 | www.caranddriver.com | 1 |
| price-r28-33 | Ford F-Series pickup | 40,905 | www.caranddriver.com | 2 |
| price-r28-34 | Jeep Wrangler | 44,625 | www.caranddriver.com | 2 |
| price-r28-35 | Chevrolet Corvette | 74,595 | www.caranddriver.com | 3 |
| price-r28-36 | Cadillac Escalade | 106,895 | www.caranddriver.com | 3 |
| price-r28-37 | Mercedes G-Class | 158,000 | www.caranddriver.com | 2 |
| price-r28-38 | A typical US house | 416,700 | www.nar.realtor | 2 |
| price-r28-39 | Lamborghini Revuelto | 668,794 | www.caranddriver.com | 1 |

## pricesmx (Mexico)

**Kept (17):** pricesmx-1 Tren Ligero ticket, pricesmx-2 Trolebús ticket, pricesmx-3 Mexico City Metro ticket, pricesmx-4 Metrobús ticket, pricesmx-5 Cablebús ticket, pricesmx-14 Universum ticket, pricesmx-15 El Insurgente, full trip, pricesmx-16 Teotihuacán ticket, pricesmx-19 Frida Kahlo Museum ticket, pricesmx-32 Club América home shirt, pricesmx-37 Apple Watch Series 12, pricesmx-38 iPad, pricesmx-40 iPhone 17, pricesmx-41 Renault Kwid, pricesmx-43 Nissan Versa, pricesmx-49 Honda Civic, pricesmx-51 Kia Sportage.

**Removed (37), why:**
- Subscriptions, memberships and digital plans: pricesmx-9, -11, -20 iCloud+ (three sizes), -12 Uber One, -13, -18, -21, -23, -29 Spotify (five tiers), -22 Apple TV, -24 Netflix, -31, -33 Microsoft 365.
- Passports (fees): pricesmx-27, -30, -34, -35.
- Passes and memberships, not a thing: pricesmx-17, -25, -26 Ecobici (three tiers), pricesmx-28 Six Flags Gold season pass.
- Same vehicle as a kept tile, different fare: pricesmx-8 El Insurgente shortest trip (full trip kept), pricesmx-10 Metrobús to the airport (Metrobús kept).
- Second cable car, little known: pricesmx-6 Mexicable.
- Stale price: the fare rises 10 centavos a month; the source gives only January's $9.80: pricesmx-7 Metrorrey.
- Second tier of a kept product line: pricesmx-36 Apple Watch SE 3 (Series 12 kept), pricesmx-39 iPhone 17e (iPhone 17 kept).
- Second, third... car from the same maker (one car per maker): pricesmx-42 Kia K3, -53 Kia Telluride (Sportage kept); -44 Renault Duster (Kwid kept); -45 Honda City, -52 CR-V, -54 Pilot (Civic kept); -46 Nissan Sentra, -47 NP300, -48 Kicks, -50 X-Trail (Versa kept).

**Added (38):**

| id | label | value | source | known |
|---|---|---|---|---|
| pricesmx-r28-1 | Telera | 3.5 | www.chedraui.com.mx | 1 |
| pricesmx-r28-2 | Boing mango drink | 8 | www.chedraui.com.mx | 2 |
| pricesmx-r28-3 | Concha | 13 | www.chedraui.com.mx | 1 |
| pricesmx-r28-4 | Gansito | 15 | www.chedraui.com.mx | 1 |
| pricesmx-r28-5 | Maruchan instant soup | 19 | www.chedraui.com.mx | 1 |
| pricesmx-r28-6 | Coca-Cola bottle | 23 | www.chedraui.com.mx | 1 |
| pricesmx-r28-7 | Takis Fuego | 25 | www.chedraui.com.mx | 1 |
| pricesmx-r28-8 | Kinder Sorpresa | 31 | www.chedraui.com.mx | 2 |
| pricesmx-r28-9 | Dozen eggs | 35 | www.chedraui.com.mx | 1 |
| pricesmx-r28-10 | Pan Bimbo | 37 | www.chedraui.com.mx | 1 |
| pricesmx-r28-11 | Kilo of Hass avocados | 42 | www.chedraui.com.mx | 1 |
| pricesmx-r28-12 | Corona Mega | 49 | www.chedraui.com.mx | 1 |
| pricesmx-r28-13 | Abuelita chocolate | 55 | www.chedraui.com.mx | 1 |
| pricesmx-r28-14 | Nescafé Clásico, small jar | 75 | www.chedraui.com.mx | 2 |
| pricesmx-r28-15 | Big Mac | 109 | github.com | 1 |
| pricesmx-r28-16 | José Cuervo Especial | 200 | www.chedraui.com.mx | 2 |
| pricesmx-r28-17 | Turibus ride | 260 | turibus.com.mx | 3 |
| pricesmx-r28-18 | Oster steam iron | 405 | www.chedraui.com.mx | 3 |
| pricesmx-r28-19 | Oster blender | 775 | www.chedraui.com.mx | 2 |
| pricesmx-r28-20 | JBL Go speaker | 1,195 | www.chedraui.com.mx | 3 |
| pricesmx-r28-21 | Tortilla press | 1,499 | www.chedraui.com.mx | 3 |
| pricesmx-r28-22 | Presto pressure cooker | 1,799 | www.chedraui.com.mx | 3 |
| pricesmx-r28-23 | Nike Air Force 1 | 2,599 | www.nike.com | 2 |
| pricesmx-r28-24 | Yamaha classical guitar | 3,250 | www.chedraui.com.mx | 3 |
| pricesmx-r28-25 | Don Julio aged tequila | 3,540 | www.chedraui.com.mx | 3 |
| pricesmx-r28-26 | Benotto mountain bike | 3,999 | www.chedraui.com.mx | 3 |
| pricesmx-r28-27 | AirPods Pro 3 | 5,299 | www.apple.com | 2 |
| pricesmx-r28-28 | Samsung 50-inch TV | 7,195 | www.chedraui.com.mx | 3 |
| pricesmx-r28-29 | Nintendo Switch 2 | 12,939 | www.chedraui.com.mx | 2 |
| pricesmx-r28-30 | Xbox Series S | 15,479 | www.chedraui.com.mx | 3 |
| pricesmx-r28-31 | Italika motorbike | 19,999 | www.chedraui.com.mx | 2 |
| pricesmx-r28-32 | MacBook Air | 29,999 | www.apple.com | 2 |
| pricesmx-r28-33 | Chevrolet Aveo | 239,800 | www.chevrolet.com.mx | 2 |
| pricesmx-r28-34 | MG3 | 306,000 | www.mgmotor.com.mx | 3 |
| pricesmx-r28-35 | Mazda3 sedan | 413,900 | www.mazda.mx | 3 |
| pricesmx-r28-36 | Toyota Hilux | 570,900 | www.toyota.mx | 2 |
| pricesmx-r28-37 | Volvo XC60 | 1,299,900 | www.volvocars.com | 3 |
| pricesmx-r28-38 | Mercedes G-Class | 3958999.99 | www.mercedes-benz.com.mx | 3 |

## pricesbr (Brazil)

**Kept (29):** pricesbr-4 Litre of ethanol, pricesbr-5 São Paulo metro ride, pricesbr-7 Litre of petrol, pricesbr-9 Rio metro ride, pricesbr-14 Museu Catavento ticket, pricesbr-15 Cacau Show laCreme bar, pricesbr-18 Museu do Futebol ticket, pricesbr-20 Museu Oscar Niemeyer ticket, pricesbr-21 Museu do Amanhã ticket, pricesbr-23 Instituto Ricardo Brennand, pricesbr-24 Itaipu panoramic tour, pricesbr-29 Parque das Aves ticket, pricesbr-30 Bottle of cooking gas, pricesbr-32 Detetive, pricesbr-33 Banco Imobiliário, pricesbr-35 Pogobol, pricesbr-38 Ferrorama train set, pricesbr-40 Flamengo home shirt, pricesbr-44 Caloi Andes bike, pricesbr-47 Autorama Clássico, pricesbr-48 AirPods Pro 3, pricesbr-49 Electrolux fridge, pricesbr-50 Apple Watch SE 3, pricesbr-51 PlayStation 5, pricesbr-52 iPad, pricesbr-54 iPhone 17, pricesbr-55 Royal Enfield Classic, pricesbr-56 Renault Kwid, pricesbr-59 Nissan Kicks.

**Removed (31), why:**
- Stamps, a telegram, fees, an exam fee, a passport: pricesbr-1 Carta Social, -2, -3 stamps, -16 telegram, -27 Enem registration, -28, -43 Fernando de Noronha fee, -36 passport.
- Subscriptions and memberships: pricesbr-12 Fiel Torcedor, -13 Uber One, -17, -22 Spotify, -19, -26 Netflix, -25 iCloud+, -31 Smart Fit, -41, -42 Microsoft 365.
- A comic (banned): pricesbr-11 Mônica comic.
- Same thing as a kept tile, another tier or pass: pricesbr-10 SP bus plus metro, -37 SP metro monthly, -39 SP bus and metro monthly (SP metro ride kept); -34 Itaipu special tour (panoramic tour kept).
- Value 1.9% from the SP metro ride, and a second metro: pricesbr-6 Brasília metro ride.
- Third fuel shown as the same pump (petrol and ethanol kept): pricesbr-8 Litre of S10 diesel.
- Second product of a kept line: pricesbr-45 Caloi Aspen (Andes kept), -46 PlayStation Portal and -53 PS5 Pro (PS5 kept).
- Second, third, fourth Renault (one car per maker; Kwid kept): pricesbr-57 Kardian, -58 Duster, -60 Boreal.

**Added (26):**

| id | label | value | source | known |
|---|---|---|---|---|
| pricesbr-r28-1 | Sonho de Valsa | 2.99 | www.paguemenos.com.br | 1 |
| pricesbr-r28-2 | Halls | 3.49 | www.paguemenos.com.br | 2 |
| pricesbr-r28-3 | Toddynho | 4.49 | www.paguemenos.com.br | 2 |
| pricesbr-r28-4 | Bis | 4.99 | www.paguemenos.com.br | 1 |
| pricesbr-r28-5 | Bauducco mini panettone | 6.99 | www.paguemenos.com.br | 2 |
| pricesbr-r28-6 | Kero Coco coconut water | 8.49 | www.paguemenos.com.br | 3 |
| pricesbr-r28-7 | Chicabon | 9.99 | www.paguemenos.com.br | 2 |
| pricesbr-r28-8 | Diamante Negro | 11.99 | www.paguemenos.com.br | 1 |
| pricesbr-r28-9 | Coca-Cola, 2 litres | 13.49 | www.paguemenos.com.br | 1 |
| pricesbr-r28-10 | Kibon Cornetto | 14.99 | www.paguemenos.com.br | 2 |
| pricesbr-r28-11 | Big Mac | 23.9 | github.com | 1 |
| pricesbr-r28-12 | Leite Ninho | 25.99 | www.paguemenos.com.br | 2 |
| pricesbr-r28-13 | Gillette Mach3 razor | 31 | www.paguemenos.com.br | 2 |
| pricesbr-r28-14 | Havaianas flip-flops | 49.99 | www.paguemenos.com.br | 1 |
| pricesbr-r28-15 | MASP ticket | 85 | masp.org.br | 2 |
| pricesbr-r28-16 | Corcovado train | 139 | www.tremdocorcovado.rio | 2 |
| pricesbr-r28-17 | Hopi Hari ticket | 250 | www.hopihari.com.br | 3 |
| pricesbr-r28-18 | Arno tower fan | 699.99 | www.arno.com.br | 3 |
| pricesbr-r28-19 | Honda Pop motorbike | 10,588 | www.honda.com.br | 3 |
| pricesbr-r28-20 | MacBook Air | 15,999 | www.apple.com | 2 |
| pricesbr-r28-21 | Yamaha Fazer motorbike | 25,490 | www.yamaha-motor.com.br | 3 |
| pricesbr-r28-22 | Chevrolet Onix | 99,990 | www.chevrolet.com.br | 1 |
| pricesbr-r28-23 | Peugeot hatchback | 103,990 | www.peugeot.com.br | 3 |
| pricesbr-r28-24 | Caoa Chery Tiggo 5X | 119,990 | www.caoachery.com.br | 3 |
| pricesbr-r28-25 | Volvo EX30 | 249,950 | www.volvocars.com | 3 |
| pricesbr-r28-26 | Mercedes G-Class | 2,153,900 | www.mercedes-benz.com.br | 3 |
## Prices I was unsure of, or that need a word

**List price used while the shop had it on offer** (the source page shows both; `calc` says so):
- price: Zippo $20.95 (on sale $15.71), Bose QuietComfort Ultra $449 (on sale $369).
- pricesmx: Coca-Cola 600 ml $23 (offer $21.50), Italika FT150 $19,999 (offer $16,999), MG3 $306,000 ("precio especial" $276,000).
- pricesbr: Havaianas Brasil R$49.99 (Pague Menos offer R$39.99), Chevrolet Onix R$99,990 (offer R$84,990), Peugeot 208 Style R$103,990 (R$89,990 with a trade-in). Kept tiles also on offer today: Flamengo shirt R$449.99 (R$349.99 now), Electrolux fridge R$2,999 (R$2,299 now).

**Price depends on the day or the shop:**
- Disneyland $104 is the lowest-tier one-day ticket (Skift, Oct 2026: unchanged since 2019). Other days cost up to $224. The detail does not say "cheapest"; `calc` does.
- Turibus $260 and Gateway Arch $15 are the sites' "from" prices. Hopi Hari R$250 is the box-office price; online it was R$135 for Black Friday.
- Mexican groceries are Chedraui's prices (one national chain, its own page; I read them through its public catalogue, the same data the page shows). Brazilian snacks are Pague Menos's (a national pharmacy chain). Other shops will differ by a few pesos or reais.
- US groceries (eggs, milk, bananas, bacon, wine, beer per pint) are the Bureau of Labor Statistics October 2026 city averages, read on FRED. The beer is shop-bought, per 16 oz, so $1.90: players thinking of a bar pint will be surprised, which is the point; the detail says "from a shop".
- Gallon of gas is AAA's national average on 26 Nov 2026 ($3.5554, shown as $3.56). It moves weekly.
- Big Mac (all three decks) is The Economist's July 2026 index (US $6.22, Mexico 109 pesos, Brazil R$23.90).
- Costco rotisserie chicken $4.99 comes from Good Morning America (2026). Costco's own site is not readable by a script.
- LEGO Millennium Falcon $849.99 comes from Brickset (a fan database), because lego.com refuses scripts.
- Rolls-Royce Phantom (kept): Car and Driver shows $555,350; Kelley Blue Book shows $560,350 for the 2027 car. I kept the tile as it was.
- Kwid in Brazil (kept): Renault's page also shows an offer from R$71,390; the list price R$82,790 is unchanged.

**Kept exactly although the wording is not what I would write now** (the brief said keep fitting tiles exactly):
- Details with "cheapest version" or "cheapest colour" on kept car and watch tiles (pricesmx-37, -41, -43, -49, -51; pricesbr-50, -55, -56, -59) and "luxury car" on price-32. New tiles say "base model" or "base version" instead.
- Some kept facts name another price (pricesbr-9, -21, -29, -30, -51). New facts never mention money.

## For you to decide
1. **`price` has `dailyUntil: 2026-12-02`.** It has been a Today's puzzle category, and 45 of its 61 tiles are gone. If a past day's puzzle is rebuilt from the deck, it will change (the same problem the retired categories had). The engine test that caught it last time should catch it here; you may want those days pinned, or the old file kept for them.
2. **`price` is rated worldwide.** Its `only` is `["us", "w"]`, so players everywhere else see it with `known`. I rated `known` for an average adult anywhere (as the old deck and the Food notes did) and `kr.us` for Americans. US-only things (Costco, AriZona, Carhartt, Escalade) are `known` 3 and `kr.us` 1. Mexico and Brazil are local decks, so there `known` is the local rating and equals `kr.latam` / `kr.br` on new tiles.
3. **Translations.** 103 new ids (39 + 38 + 26) need translating; 113 removed ids leave old translations behind. The `price` scope changed too ("Prices in the US, Nov 2026").
4. **Thin spots I could not fill with a fetchable source** (web search ran out of budget halfway): no Starbucks, Hershey's, Krispy Kreme, Levi's, Converse, KitchenAid or Fender in the US deck (those sites block scripts); no Fiat, VW, Hyundai or Toyota in Brazil (their pages carry no readable price), no Brazil national-team shirt, no Sugarloaf cable car, no Iguaçu Falls ticket; no Chichén Itzá or Xcaret in Mexico. Each deck has 55 tiles, the brief's minimum. They would be the first additions if you want 60.

## Picture tool: English Wikipedia article for every tile

Titles are the canonical ones the Wikipedia API returns (so `IPhone 17`, `Eggs as food`, `Gasoline pump`). Where the article is a stand-in rather than the exact item: Costco hot dog = Hot dog; Carhartt beanie = Knit cap; Yankees cap = Baseball cap; NFL jersey = Team jersey; LEGO Falcon = Lego Star Wars; US house = Single-family detached home; Turibus = Double-decker bus; Benotto bike = Mountain bike; Yamaha guitar = Classical guitar; Samsung TV = Smart TV; Oster iron and blender = Clothes iron, Blender (appliance); Presto = Pressure cooker; Detetive = Cluedo; Banco Imobiliário = Monopoly (game); Autorama = Slot car; Electrolux fridge = Refrigerator; botijão = Gas cylinder; Honda Pop = Underbone; Yamaha Fazer = Yamaha FZ16; Arno fan = Fan (machine); Bis and Diamante Negro = Lacta; Chicabon = Kibon; Unitree G1 = Unitree Robotics. A photo of the branded product itself, where Commons has one, would be better in each case.

```json
{
 "price-62": "Hot dog",
 "price-63": "New York City Subway",
 "price-6": "Big Mac",
 "price-14": "AirPods Pro",
 "price-15": "Nintendo Switch 2",
 "price-16": "PlayStation 5",
 "price-17": "IPhone 18 Pro",
 "price-18": "MacBook Air",
 "price-21": "Apple Vision Pro",
 "price-23": "Rolex Submariner",
 "price-25": "Unitree Robotics",
 "price-26": "Toyota Corolla",
 "price-27": "Tesla Model 3",
 "price-31": "Porsche 911",
 "price-v2-6": "Ferrari Amalfi",
 "price-32": "Rolls-Royce Phantom VIII",
 "price-r28-1": "Banana",
 "price-r28-2": "Arizona Beverage Company",
 "price-r28-3": "Beer",
 "price-r28-4": "Eggs as food",
 "price-r28-5": "Gasoline pump",
 "price-r28-6": "Milk",
 "price-r28-7": "Rotisserie chicken",
 "price-r28-8": "Bacon",
 "price-r28-9": "San Francisco cable car system",
 "price-r28-10": "Wine",
 "price-r28-11": "Gateway Arch",
 "price-r28-12": "Zippo",
 "price-r28-13": "Statue of Liberty",
 "price-r28-14": "Knit cap",
 "price-r28-15": "Grand Canyon",
 "price-r28-16": "Hoover Dam",
 "price-r28-17": "Empire State Building",
 "price-r28-18": "Baseball cap",
 "price-r28-19": "Titleist",
 "price-r28-20": "Disneyland",
 "price-r28-21": "Nike Air Force",
 "price-r28-22": "Team jersey",
 "price-r28-23": "Timberland (company)",
 "price-r28-24": "Weber Inc.",
 "price-r28-25": "The North Face",
 "price-r28-26": "Apple Watch",
 "price-r28-27": "Bose Corporation",
 "price-r28-28": "Lego Star Wars",
 "price-r28-29": "Peloton Interactive",
 "price-r28-30": "Omega Speedmaster",
 "price-r28-31": "Harley-Davidson",
 "price-r28-32": "Honda Civic",
 "price-r28-33": "Ford F-Series",
 "price-r28-34": "Jeep Wrangler",
 "price-r28-35": "Chevrolet Corvette (C8)",
 "price-r28-36": "Cadillac Escalade",
 "price-r28-37": "Mercedes-Benz G-Class",
 "price-r28-38": "Single-family detached home",
 "price-r28-39": "Lamborghini Revuelto",
 "pricesmx-1": "Mexico City Light Rail",
 "pricesmx-2": "Trolleybuses in Mexico City",
 "pricesmx-3": "Mexico City Metro",
 "pricesmx-4": "Mexico City Metrobús",
 "pricesmx-5": "Cablebús",
 "pricesmx-14": "Universum (UNAM)",
 "pricesmx-15": "El Insurgente",
 "pricesmx-16": "Teotihuacan",
 "pricesmx-19": "Frida Kahlo Museum",
 "pricesmx-32": "Club América",
 "pricesmx-37": "Apple Watch",
 "pricesmx-38": "IPad",
 "pricesmx-40": "IPhone 17",
 "pricesmx-41": "Renault Kwid",
 "pricesmx-43": "Nissan Versa",
 "pricesmx-49": "Honda Civic",
 "pricesmx-51": "Kia Sportage",
 "pricesmx-r28-1": "Telera",
 "pricesmx-r28-2": "Pascual Boing",
 "pricesmx-r28-3": "Concha",
 "pricesmx-r28-4": "Gansito",
 "pricesmx-r28-5": "Maruchan",
 "pricesmx-r28-6": "Mexican Coke",
 "pricesmx-r28-7": "Takis",
 "pricesmx-r28-8": "Kinder Surprise",
 "pricesmx-r28-9": "Eggs as food",
 "pricesmx-r28-10": "Grupo Bimbo",
 "pricesmx-r28-11": "Avocado",
 "pricesmx-r28-12": "Corona (beer)",
 "pricesmx-r28-13": "Abuelita",
 "pricesmx-r28-14": "Nescafé",
 "pricesmx-r28-15": "Big Mac",
 "pricesmx-r28-16": "Jose Cuervo",
 "pricesmx-r28-17": "Double-decker bus",
 "pricesmx-r28-18": "Clothes iron",
 "pricesmx-r28-19": "Blender (appliance)",
 "pricesmx-r28-20": "JBL",
 "pricesmx-r28-21": "Tortilla press",
 "pricesmx-r28-22": "Pressure cooker",
 "pricesmx-r28-23": "Nike Air Force",
 "pricesmx-r28-24": "Classical guitar",
 "pricesmx-r28-25": "Don Julio",
 "pricesmx-r28-26": "Mountain bike",
 "pricesmx-r28-27": "AirPods Pro",
 "pricesmx-r28-28": "Smart TV",
 "pricesmx-r28-29": "Nintendo Switch 2",
 "pricesmx-r28-30": "Xbox Series X and Series S",
 "pricesmx-r28-31": "Italika",
 "pricesmx-r28-32": "MacBook Air",
 "pricesmx-r28-33": "Chevrolet Aveo",
 "pricesmx-r28-34": "MG3 (automobile)",
 "pricesmx-r28-35": "Mazda3",
 "pricesmx-r28-36": "Toyota Hilux",
 "pricesmx-r28-37": "Volvo XC60",
 "pricesmx-r28-38": "Mercedes-Benz G-Class",
 "pricesbr-4": "Ethanol fuel in Brazil",
 "pricesbr-5": "São Paulo Metro",
 "pricesbr-7": "Gasoline pump",
 "pricesbr-9": "Rio de Janeiro Metro",
 "pricesbr-14": "Catavento Museum",
 "pricesbr-15": "Cacau Show",
 "pricesbr-18": "Football Museum (São Paulo)",
 "pricesbr-20": "Oscar Niemeyer Museum",
 "pricesbr-21": "Museum of Tomorrow",
 "pricesbr-23": "Ricardo Brennand Institute",
 "pricesbr-24": "Itaipu Dam",
 "pricesbr-29": "Parque das Aves",
 "pricesbr-30": "Gas cylinder",
 "pricesbr-32": "Cluedo",
 "pricesbr-33": "Monopoly (game)",
 "pricesbr-35": "Pogo Ball",
 "pricesbr-38": "Ferrorama",
 "pricesbr-40": "CR Flamengo",
 "pricesbr-44": "Caloi",
 "pricesbr-47": "Slot car",
 "pricesbr-48": "AirPods Pro",
 "pricesbr-49": "Refrigerator",
 "pricesbr-50": "Apple Watch",
 "pricesbr-51": "PlayStation 5",
 "pricesbr-52": "IPad",
 "pricesbr-54": "IPhone 17",
 "pricesbr-55": "Royal Enfield Classic",
 "pricesbr-56": "Renault Kwid",
 "pricesbr-59": "Nissan Kicks",
 "pricesbr-r28-1": "Sonho de Valsa",
 "pricesbr-r28-2": "Halls (cough drop)",
 "pricesbr-r28-3": "Toddy (PepsiCo)",
 "pricesbr-r28-4": "Lacta",
 "pricesbr-r28-5": "Panettone",
 "pricesbr-r28-6": "Coconut water",
 "pricesbr-r28-7": "Kibon",
 "pricesbr-r28-8": "Lacta",
 "pricesbr-r28-9": "Coca-Cola",
 "pricesbr-r28-10": "Cornetto (frozen dessert)",
 "pricesbr-r28-11": "Big Mac",
 "pricesbr-r28-12": "Nido (brand)",
 "pricesbr-r28-13": "Gillette",
 "pricesbr-r28-14": "Havaianas",
 "pricesbr-r28-15": "São Paulo Museum of Art",
 "pricesbr-r28-16": "Corcovado Rack Railway",
 "pricesbr-r28-17": "Hopi Hari",
 "pricesbr-r28-18": "Fan (machine)",
 "pricesbr-r28-19": "Underbone",
 "pricesbr-r28-20": "MacBook Air",
 "pricesbr-r28-21": "Yamaha FZ16",
 "pricesbr-r28-22": "Chevrolet Onix",
 "pricesbr-r28-23": "Peugeot 208",
 "pricesbr-r28-24": "Chery Tiggo 5x",
 "pricesbr-r28-25": "Volvo EX30",
 "pricesbr-r28-26": "Mercedes-Benz G-Class"
}
```
