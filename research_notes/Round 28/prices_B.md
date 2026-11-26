# Round 28: price decks, helper B (UK, Netherlands, Belgium)

Three files rebuilt in `decks/`: `pricesgb.json`, `pricesnl.json`, `pricesbe.json`. Each passes
`node scripts/check-decks.mjs decks/<file> --facts`. Headers are unchanged except `scope`. Nothing else was touched.

| Deck | Tiles | Kept | Added | Rated 1 / 2 / 3 | Range |
|---|---|---|---|---|---|
| `pricesgb` | 55 | 14 | 41 | 24 / 16 / 15 | £0.40 to £273,000 |
| `pricesnl` | 55 | 16 | 39 | 22 / 18 / 15 | €0.97 to €508,793 |
| `pricesbe` | 55 | 19 | 36 | 22 / 17 / 16 | €0.83 to €285,000 |

New scopes: "Prices in the UK, Nov 2026", "Prices in the Netherlands, Nov 2026", "Prices in Belgium, Nov 2026"
(the Belgian one dropped ", with VAT"; every Belgian price still includes VAT).

## How the work was done

- Every new price was read from its source page during this session.
- The web-search allowance for the turn ran out early (two research helpers used it), so most pages were found by
  going straight to known shop and attraction sites.
- Supermarkets:
  - **UK:** Tesco, Sainsbury's and Asda block automated reading. UK grocery prices come from Trolley.co.uk product
    pages, which list each supermarket's own online price. Each `calc` names the shop.
  - **Netherlands:** grocery prices come from Jumbo's search pages (regular price, not offers). Stroopwafels use
    Albert Heijn's price, via supermarktscanner.nl.
  - **Belgium:** grocery prices come from Aldi Belgium's category pages.
- Facts were checked on Wikipedia, except Fristi, which uses Dutch Wikipedia. None is about a price.
- `kr`:
  - Things known only in that country get `in 3, eu <known>, us 3` (plus `nl <known>` in the Dutch deck), as the
    old local tiles did.
  - Things known across the world (Big Mac, PlayStation, Stella Artois, Tomorrowland, Tesla) rate the other regions
    higher.
- `known`:
  - To reach roughly 40/30/30, `known` follows how sure a local is of the price, not just whether they know the thing.
  - Hagelslag or rookworst at 2 means "everyone knows it, fewer know what a box costs".

## United Kingdom (`pricesgb`)

**Kept (14):** `-3` Tube fare, `-14` Elizabeth line to Heathrow, `-20` Edinburgh Castle, `-21` St Paul's Cathedral,
`-23` Heathrow Express Premier+, `-29` Warner Bros. Studio Tour, `-40` AirPods Pro 3, `-42` Apple Watch Series 12,
`-43` Glastonbury ticket, `-44` iPad, `-47` iPhone 17, `-55` Dacia Sandero, `-57` Ford Puma, `-58` Porsche Carrera.

**Removed (45):**
- Stamps (`-1`, `-2`).
- Subscriptions: Spotify `-5`, `-12` and `-18`; Netflix `-7`, `-13` and `-17`; iCloud `-8`.
- Fees, charges, licences and taxes:
  - fishing licences `-6` and `-25`
  - NHS prescription `-9`
  - ULEZ `-11` and the Congestion Charge `-15`
  - driving licences `-16` and `-24`, and the theory test `-19`
  - NHS dental bands `-22`, `-32` and `-41`
  - birth certificate `-26`
  - MOT `-28`
  - TV licences `-30` and `-38`
  - passports `-31` and `-34`
  - London Marathon entry `-33`
  - company registration `-35`
  - car tax `-39`
  - tuition `-53`
- Memberships: National Trust `-10`, `-27`, `-37` and `-51`.
- Dartford Crossing `-4`: a road toll, so a fee, not a ride.
- Near-duplicates:
  - iPhones `-45`, `-48`, `-49`, `-50` and `-52` (one phone kept, the iPhone 17)
  - Apple Watch Ultra 4 `-46`
  - Dacia Spring `-54` and Bigster `-56`
  - Carrera GTS `-59`
- HomePod mini 2 `-36`: rated 3, not widely known, and a sixth Apple product.

**Added (41):**

| id | label | value | known | calc |
|---|---|---|---|---|
| `pricesgb-r28-1` | Freddo | 0.4 | 1 | Tesco's price, Nov 2026 |
| `pricesgb-r28-2` | Pot Noodle | 0.8 | 2 | Asda's price, Nov 2026 |
| `pricesgb-r28-3` | Warburtons crumpets | 1.15 | 2 | Tesco's price, Nov 2026 |
| `pricesgb-r28-4` | Greggs sausage roll | 1.35 | 1 | price in most shops since Jan 2026 |
| `pricesgb-r28-5` | Heinz Baked Beans | 1.4 | 1 | Tesco's price, Nov 2026 |
| `pricesgb-r28-6` | McVitie's Jaffa Cakes | 1.5 | 1 | Tesco's price, Nov 2026 |
| `pricesgb-r28-7` | Litre of unleaded petrol | 1.62 | 1 | UK average, week of 23 Nov 2026 |
| `pricesgb-r28-8` | Four pints of milk | 1.75 | 1 | Tesco's price, Nov 2026 |
| `pricesgb-r28-9` | London bus ride | 1.85 | 1 | fare since 1 Nov 2026 |
| `pricesgb-r28-10` | Greggs latte | 2.25 | 2 | price since Jan 2026 |
| `pricesgb-r28-11` | Walkers crisps, six-pack | 2.35 | 1 | Tesco's price, Nov 2026 |
| `pricesgb-r28-12` | Aunt Bessie's Yorkshires | 2.55 | 2 | Tesco's price, Nov 2026 |
| `pricesgb-r28-13` | Tunnock's Teacakes | 2.75 | 3 | Sainsbury's price, Nov 2026 |
| `pricesgb-r28-14` | Fray Bentos pie | 3.25 | 3 | Tesco's price, Nov 2026 |
| `pricesgb-r28-15` | PG Tips, 80 tea bags | 3.5 | 1 | Morrisons' price, Nov 2026 |
| `pricesgb-r28-16` | Tesco meal deal | 3.85 | 1 | Clubcard price since Aug 2025 |
| `pricesgb-r28-17` | Irn-Bru, eight cans | 4.15 | 3 | Tesco's price, Nov 2026 |
| `pricesgb-r28-18` | Big Mac | 5.49 | 1 | The Economist's Big Mac index, Jul 2026 |
| `pricesgb-r28-19` | Guinness, four cans | 5.75 | 2 | Tesco's price, Nov 2026 |
| `pricesgb-r28-20` | Marmite, big jar | 6.1 | 2 | Tesco's price, Nov 2026 |
| `pricesgb-r28-21` | Quality Street tin | 13 | 2 | Morrisons' price, Nov 2026 |
| `pricesgb-r28-22` | Giant's Causeway | 15 | 3 | adult price without Gift Aid |
| `pricesgb-r28-23` | Cadbury World | 18 | 3 | lowest online price, Nov 2026 |
| `pricesgb-r28-24` | Gordon's gin | 19.5 | 3 | Tesco's price, Nov 2026 |
| `pricesgb-r28-25` | Cutty Sark | 22 | 3 | adult ticket, Nov 2026 |
| `pricesgb-r28-26` | Pimm's No. 1 | 24 | 2 | Tesco's price, Nov 2026 |
| `pricesgb-r28-27` | HMS Victory | 36 | 3 | one ship or museum, adult day ticket |
| `pricesgb-r28-28` | London Eye | 39 | 1 | walk-up price; online from £29 |
| `pricesgb-r28-29` | England home shirt | 89.99 | 1 | RRP of the 2026 replica shirt |
| `pricesgb-r28-30` | Afternoon tea at the Ritz | 95 | 3 | adult price from, Nov 2026 |
| `pricesgb-r28-31` | Dr. Martens boots | 170 | 2 |  |
| `pricesgb-r28-32` | Barbour Bedale jacket | 299 | 3 |  |
| `pricesgb-r28-33` | PlayStation 5 | 569.99 | 1 | RRP since 2 Apr 2026 |
| `pricesgb-r28-34` | Brompton folding bike | 1449 | 3 | C Line, price from |
| `pricesgb-r28-35` | Bremont Supermarine | 3100 | 3 | Supermarine 300M 40 mm, RRP |
| `pricesgb-r28-36` | Triumph Bonneville | 11995 | 3 | price from, Nov 2026 |
| `pricesgb-r28-37` | Rolex Submariner | 16200 | 2 | RRP at an official Rolex retailer |
| `pricesgb-r28-38` | Nissan Qashqai | 31145 | 2 | recommended on-the-road price |
| `pricesgb-r28-39` | Land Rover Defender | 58655 | 2 | Defender 90, price from |
| `pricesgb-r28-40` | Morgan Plus Four | 69995 | 3 | UK price from, manual |
| `pricesgb-r28-41` | Average UK home | 273000 | 1 | UK House Price Index, Sep 2026 |

**Prices to note (UK):**
- **Freddo:** Tesco's 40p. Other shops charge 32p to 45p, and boxes are price-marked 39p.
- **Pot Noodle:** Asda's 80p. Tesco charges £1.30, which would sit on top of the Greggs sausage roll.
- **Tesco meal deal:** £3.85 with Clubcard comes from Which? (Aug 2025). I found no later rise, but this is the
  oldest grocery price in the deck.
- **Greggs sausage roll and latte:** prices "in most shops" (LBC, Jan 2026). Station shops charge more.
- **Petrol:** 161.96p, the gov.uk weekly average for 23 Nov 2026, shown as £1.62.
- **Rolex:** the only Submariner priced on Watches of Switzerland (an official Rolex retailer) is the steel-and-gold
  Submariner Date at £16,200. The label says "Rolex Submariner" and the detail says steel and gold. I couldn't
  reach the steel model's price.
- **"From" prices:** Cadbury World (online), the Ritz afternoon tea, Brompton C Line, Triumph Bonneville T120,
  Defender 90 and Morgan Plus Four.
- **London Eye:** £39 is the walk-up price. Online it starts at £29.
- **Quality Street tin:** only Morrisons lists it.
- **Not reached:** Tower of London, Stonehenge, Windsor Castle, Kew and Westminster Abbey all block automated
  reading, so they are not in the deck.
- **Closest pair:** Elizabeth line £15.50 and Giant's Causeway £15 are 3.2% apart.

## Netherlands (`pricesnl`)

**Kept (16):** `-1` OV-fiets, `-11` Madurodam, `-13` Rijksmuseum, `-14` Kröller-Müller, `-18` Royal Delft tile,
`-25` Ajax home shirt, `-29` AirPods Pro 3, `-33` Apple Watch Series 12, `-34` iPad, `-36` PlayStation 5, `-40` iPhone 17,
`-44` Gazelle Curb C1, `-48` Royal Delft lidded vase, `-50` Dacia Sandero, `-58` VW Golf, `-60` Kia Sportage.

**Removed (44):**
- Subscriptions: Netflix `-2`, `-5`, `-8` and `-10`; Spotify `-4`, `-7`, `-9` and `-12`; Swapfiets `-19`.
- Passes and cards: NS passes `-3`, `-16`, `-26`, `-27`, `-32` and `-37`; Museumkaart `-17` and `-21`; I amsterdam
  City Card `-24`.
- Memberships: ANWB `-6`; Efteling year passes `-28` and `-30` (now an Efteling day ticket).
- Documents: passport and ID card `-20`, `-22` and `-23`.
- Insurance: health insurance excess `-31`.
- Near-duplicates:
  - Royal Delft plate `-15` and beaker vase `-45` (kept the tile and the lidded vase, two different objects)
  - PS5 Digital `-35` and PS5 Pro `-39`
  - iPhones `-38`, `-41`, `-42` and `-43`
  - Gazelle Cayo `-46` and Ultimate `-47`
  - Dacias `-49`, `-51`, `-52` and `-55`
  - VWs `-53`, `-56` and `-59`
  - Kias `-54` and `-57`

**Added (39):**

| id | label | value | known | calc |
|---|---|---|---|---|
| `pricesnl-r28-1` | Bolletje beschuit | 0.97 | 1 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-2` | Campina vla | 1.99 | 2 | Jumbo's regular price, Nov 2026 |
| `pricesnl-r28-3` | Remia fritessaus | 2.09 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-4` | Fristi | 2.19 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-5` | Litre of Euro95 petrol | 2.415 | 1 | average advised price, 13 Nov 2026 |
| `pricesnl-r28-6` | Chocomel | 2.49 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-7` | Tony's Chocolonely | 2.69 | 1 | Jumbo's regular price, Nov 2026 |
| `pricesnl-r28-8` | TESO ferry to Texel | 3 | 3 | foot passenger fare, unchanged in Jun 2026 |
| `pricesnl-r28-9` | Daelmans stroopwafels | 3.19 | 2 | Albert Heijn's price, Nov 2026 |
| `pricesnl-r28-10` | Amsterdam tram, one hour | 3.4 | 3 | price in 2026 |
| `pricesnl-r28-11` | Venco drop | 3.59 | 3 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-12` | De Ruijter hagelslag | 3.75 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-13` | Unox rookworst | 3.99 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-14` | Verkade chocolate letter | 4.29 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-15` | Van Dobben kroketten | 5.29 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-16` | Train from Schiphol | 6.2 | 1 | single fare, Nov 2026 |
| `pricesnl-r28-17` | Zwarte Kip advocaat | 6.49 | 3 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-18` | Mora frikandellen | 6.95 | 3 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-19` | Calvé peanut butter, 1 kg | 7.99 | 3 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-20` | Old Amsterdam cheese | 8.49 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-21` | Douwe Egberts coffee | 9.59 | 2 | Jumbo's price, Nov 2026 |
| `pricesnl-r28-22` | Amsterdam canal cruise | 13.5 | 2 | Stromma, adult price from |
| `pricesnl-r28-23` | Anne Frank House | 16.5 | 1 | adult, incl. booking fee; €17 from 2027 |
| `pricesnl-r28-24` | Euromast | 17.5 | 3 | general ticket, price from |
| `pricesnl-r28-25` | Naturalis | 18 | 3 | ticket from age 4 |
| `pricesnl-r28-26` | Crate of Heineken | 19.99 | 1 | Jumbo's price, deposit extra |
| `pricesnl-r28-27` | Keukenhof | 21 | 2 | online price from, 2027 season; €27 at the gate |
| `pricesnl-r28-28` | Bols genever | 23.95 | 3 | Bols webshop price |
| `pricesnl-r28-29` | Zaanse Schans Card | 29.5 | 3 | adult card |
| `pricesnl-r28-30` | Artis zoo | 32.5 | 2 | price at the desk; online from €29.50 |
| `pricesnl-r28-31` | Efteling | 40 | 1 | lowest day price in 2026 (€40 to €56) |
| `pricesnl-r28-32` | Oranje home shirt | 109.99 | 1 | Nike's price for the 2026 stadium shirt |
| `pricesnl-r28-33` | Bugaboo Fox pram | 1299 | 3 | RRP; on sale for €1,099 in Nov 2026 |
| `pricesnl-r28-34` | VanMoof e-bike | 2998 | 3 | normal price, Jan 2026 |
| `pricesnl-r28-35` | Urban Arrow cargo bike | 4999 | 3 |  |
| `pricesnl-r28-36` | Toyota Yaris | 27195 | 2 | price from, incl. BPM |
| `pricesnl-r28-37` | Tesla Model Y | 39990 | 2 | Model Y Standard, price from, Apr 2026 |
| `pricesnl-r28-38` | Porsche Carrera | 198904 | 2 | recommended price incl. BPM, 2027 model year |
| `pricesnl-r28-39` | Average Dutch home | 508793 | 1 | CBS average sale price, Oct 2026 |

**Prices to note (Netherlands):**
- **Euro95:** €2.415 is the national average *advised* price for 13 Nov 2026 (UnitedConsumers, via TopGear NL).
  Pump prices are usually a little lower.
- **Third-party sources** (gvb.nl and ns.nl refuse automated reading):
  - GVB hour ticket €3.40 (amsterdamtips.com, updated 18 Nov 2026). The page also gives €3.70 for 2027.
  - Schiphol to Amsterdam Centraal €6.20 (holland-explorer.com, updated 25 Nov 2026).
- **Keukenhof:** the site now shows only the 2027 season, so the tile uses €21 (online, from). The ticket office
  charges €27.
- **Efteling:** €40 is the lowest 2026 day price. Prices range from €40 to €56.
- **Artis:** €32.50 at the desk. Online starts at €29.50, but online sales were paused when I checked.
- **VanMoof S5:** €2,998 "normal price", from a Jan 2026 news article. vanmoof.com showed no prices.
- **Bugaboo Fox 5 Renew:** RRP €1,299. It was on sale for €1,099.
- **Tesla Model Y Standard:** €39,990 from AutoRAI (Apr 2026), because tesla.com blocks reading.
- **Bols Genever Original:** €23.95 in Bols' own webshop. The bottle size isn't stated.
- **Not re-checked:** the kept Royal Delft tile (€55). Only a printed Blueware tile at €24.95 was visible.
- **Closest pair:** Naturalis €18 and Euromast €17.50 are 2.8% apart, the only pair under 3%. The game never deals
  them together.
- **Left out because of a value clash:**
  - Van Gogh Museum €25 ties the Rijksmuseum.
  - Heineken Experience €24.95, A'DAM Lookout €16.50 and Diergaarde Blijdorp €27.50 also clash.
  - Nintendo Switch 2 €499.99 is 1.8% from the iPad.

## Belgium (`pricesbe`)

**Kept (19):** `-2` Brussels metro ride by bank card, `-5` De Lijn ticket, `-17` Comics Art Museum, `-18` Train World,
`-19` Atomium, `-24` Caves of Han, `-25` AirTag, `-28` IKEA Billy, `-36` AirPods Pro 3, `-38` Apple Watch Series 12,
`-39` iPad, `-41` PlayStation 5, `-44` iPhone 17, `-45` Ridley Grifn, `-48` Dacia Sandero, `-53` Toyota Yaris,
`-56` VW ID. Tiguan, `-59` Lexus RX, `-60` Porsche Carrera.

**Removed (41):**
- Postal: stamps `-1`, `-3` and `-6`; bpost parcels and registered letter `-8`, `-9`, `-11` and `-14`.
- Passes and tickets:
  - Brupass single `-4`: the same metro ride as the kept bank-card ride.
  - Brupass passes `-13`, `-21`, `-30` and `-42`.
  - De Lijn day, three-day and ride cards `-12`, `-20`, `-23` and `-32`.
- Fees: SNCB bike supplement, Train+ card and bike parking `-7`, `-27` and `-31`.
- Subscriptions: Netflix `-15`, Spotify `-22`, Microsoft 365 `-34`.
- Comics: Tintin album `-16`.
- Airport bus `-10`: a second STIB bus ride, rated 3. It sat 2.5% from the new waffle.
- Near-duplicates:
  - Caves of Han + Tree Experience `-26`: the same place as the kept Caves of Han tile.
  - IKEA Kallax `-29`: a second IKEA shelf, and its fact was about its price.
  - AirTag four-pack `-33`.
  - HomePod mini 2 `-35`: a sixth Apple product.
  - Apple Watch SE 3 `-37`.
  - PS5 Digital `-40` and PS5 Pro `-43`.
  - iPhone Duo `-46`.
  - Ridley aero `-47`.
  - Dacias `-49`, `-50` and `-51`.
  - Toyotas `-52`, `-54`, `-55` and `-57`.
  - Lexus NX `-58`.

**Added (36):**

| id | label | value | known | calc |
|---|---|---|---|---|
| `pricesbe-r28-1` | Spa mineral water | 0.83 | 2 | Aldi's price per bottle, sold in sixes |
| `pricesbe-r28-2` | Jupiler, one 33 cl | 1.35 | 1 | Aldi's price, Nov 2026 |
| `pricesbe-r28-3` | Litre of Euro 95 petrol | 1.782 | 1 | maximum price, 26 Nov 2026 |
| `pricesbe-r28-4` | Devos Lemmens mayonnaise | 2.19 | 2 | Aldi's price, Nov 2026 |
| `pricesbe-r28-5` | Côte d'Or milk chocolate | 2.89 | 1 | Aldi's price, Nov 2026 |
| `pricesbe-r28-6` | Passendale cheese | 3.69 | 3 | Aldi's price, Nov 2026 |
| `pricesbe-r28-7` | Pils at Chez Léon | 4.4 | 2 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-8` | Lotus speculoos, 1 kg | 5.59 | 2 | Aldi's price, Nov 2026 |
| `pricesbe-r28-9` | Delirium Tremens | 6.75 | 3 | Aldi's price, Nov 2026 |
| `pricesbe-r28-10` | La Chouffe | 7.09 | 3 | Aldi's price, Nov 2026 |
| `pricesbe-r28-11` | Brussels waffle | 7.7 | 1 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-12` | Stella Artois, six bottles | 7.99 | 1 | Aldi's price, Nov 2026 |
| `pricesbe-r28-13` | IJsboerke Christmas log | 8.99 | 3 | Aldi's price, Nov 2026 |
| `pricesbe-r28-14` | Duvel, six bottles | 9.59 | 1 | Aldi's price, Nov 2026 |
| `pricesbe-r28-15` | Shrimp croquette | 11.5 | 2 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-16` | Antwerp Cathedral | 12 | 3 | adult price in 2026 |
| `pricesbe-r28-17` | Magritte Museum | 13 | 3 | adult price in 2026 |
| `pricesbe-r28-18` | Stoemp at Chez Léon | 17.6 | 3 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-19` | Leonidas pralines | 20.9 | 2 | Saint Nicholas box, Leonidas Belgian e-shop |
| `pricesbe-r28-20` | Vol-au-vent at Chez Léon | 22.2 | 3 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-21` | Carbonnade at Chez Léon | 23.4 | 2 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-22` | Américain at Chez Léon | 24.7 | 3 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-23` | Waterloo battlefield | 25.5 | 2 | adult, low season (Nov to Mar) |
| `pricesbe-r28-24` | Bobbejaanland | 27.9 | 2 | online price from, visitors over 140 cm |
| `pricesbe-r28-25` | Mussels at Chez Léon | 32 | 1 | Chez Léon menu, Oct 2026 |
| `pricesbe-r28-26` | Pierre Marcolini box | 34 | 3 | Marcolini e-shop price, Nov 2026 |
| `pricesbe-r28-27` | Pairi Daiza | 43 | 2 | adult price from, 2026 season |
| `pricesbe-r28-28` | Walibi Belgium | 45 | 2 | early-bird online price, Dec 2026 to Jan 2027 |
| `pricesbe-r28-29` | Westvleteren 12, a crate | 58 | 3 | abbey price, bottle deposit extra |
| `pricesbe-r28-30` | Anderlecht home shirt | 100 | 3 | club shop price, Nov 2026 |
| `pricesbe-r28-31` | Rock Werchter day ticket | 140 | 2 | Thursday or Friday, 2026 festival |
| `pricesbe-r28-32` | Tomorrowland weekend pass | 327 | 1 | Belgian presale price, Jul 2026 |
| `pricesbe-r28-33` | Eddy Merckx road bike | 6999 | 3 | 525, price from |
| `pricesbe-r28-34` | Kia Sportage | 35790 | 2 | price from, incl. VAT |
| `pricesbe-r28-35` | BMW X1 | 40300 | 2 | sDrive18i, price from, 2025 list |
| `pricesbe-r28-36` | Typical Belgian house | 285000 | 1 | median, first half of 2026 (Statbel) |

**Prices to note (Belgium):**
- **Chez Léon:** eight tiles (mussels, waffle, pils, shrimp croquette, stoemp, vol-au-vent, carbonnade, américain)
  come from one menu PDF (version 23 Oct 2026, service and VAT included).
  - It is the best-known mussels restaurant in Brussels, but it is a tourist-centre brasserie, so these are
    restaurant prices.
  - It was the only Belgian source I could reach for prepared food. Quick, the friteries and the bakeries publish
    no prices, and Delhaize and Colruyt block reading.
  - Say if you'd rather have fewer.
- **Euro 95 E10:** €1.782 is the official maximum price for 26 Nov 2026. FOD Economie's own page is behind a
  captcha, so the source is carbu.com.
- **Spa water:** €0.83 is Aldi's price per 1.5 l bottle, which Aldi sells in sixes.
- **Leonidas:** the 500 g box is the Saint Nicholas assortment on Leonidas' Belgian e-shop. The year-round box page
  wasn't reachable.
- **"From" prices:** Pairi Daiza (up to €52 on busy days), Bobbejaanland online, and Eddy Merckx 525. Walibi is
  the early-bird online price for Walibi Winter (5 Dec 2026 to 3 Jan 2027).
- **Westvleteren 12:** €58 a crate at the abbey. The €20 crate deposit is extra.
- **Rock Werchter:** €140 is the 2026 day ticket. The 2027 day ticket is reported at €143.
- **Tomorrowland:** €327 is the Belgian presale Full Madness Pass (Brussels Times, Jul 2026). The article doesn't
  name the edition.
- **BMW X1:** €40,300 comes from autotijd.be's list (Feb 2025), because bmw.be timed out.
- **Not re-checked:**
  - Toyota Yaris €27,600: toyota.be gave a 404. autotijd.be's €27,600 dates from Dec 2024, so the kept price may
    be old.
  - Sandero, ID. Tiguan, Lexus RX, Porsche and the Ridley Grifn.
  - Checked again and right: Atomium, Caves of Han, Train World, the Comics Art Museum, Billy, STIB and De Lijn.
- **House:** the median for terraced and semi-detached houses, first half of 2026 (Statbel, via BX1). The average
  for all houses was €356,774.
- **Closest pair:** the Marcolini box €34 is 2.9% from the kept AirTag €35. The game never deals them together.
- **Left out because of a value clash:**
  - Gravensteen and the Bruges canal boat (both €15, like Train World).
  - Antwerp Zoo (€35.50, next to the AirTag).
  - Mini-Europe (€25, next to Waterloo).
  - Graspop (€139, next to Rock Werchter).

## For the picture tool: English Wikipedia article per tile

Each title names the thing itself or the stand-in to photograph, for example the filling station for petrol,
"Terraced house" for the house price, or the dish for a Chez Léon tile.

```json
{
 "pricesgb-r28-1": "Freddo",
 "pricesgb-r28-2": "Pot Noodle",
 "pricesgb-r28-3": "Crumpet",
 "pricesgb-r28-4": "Sausage roll",
 "pricesgb-r28-5": "Baked beans",
 "pricesgb-r28-6": "Jaffa Cakes",
 "pricesgb-r28-7": "Filling station",
 "pricesgb-r28-8": "Skimmed milk",
 "pricesgb-r28-9": "New Routemaster",
 "pricesgb-r28-10": "Latte",
 "pricesgb-r28-11": "Walkers (snack foods)",
 "pricesgb-r28-12": "Yorkshire pudding",
 "pricesgb-r28-13": "Tunnock's",
 "pricesgb-3": "London Underground 2009 Stock",
 "pricesgb-r28-14": "Steak pie",
 "pricesgb-r28-15": "PG Tips",
 "pricesgb-r28-16": "Meal deal",
 "pricesgb-r28-17": "Irn-Bru",
 "pricesgb-r28-18": "Big Mac",
 "pricesgb-r28-19": "Guinness",
 "pricesgb-r28-20": "Marmite",
 "pricesgb-r28-21": "Quality Street (confectionery)",
 "pricesgb-r28-22": "Giant's Causeway",
 "pricesgb-14": "British Rail Class 345",
 "pricesgb-r28-23": "Cadbury World",
 "pricesgb-r28-24": "Gordon's Gin",
 "pricesgb-r28-25": "Cutty Sark",
 "pricesgb-r28-26": "Pimm's",
 "pricesgb-20": "Edinburgh Castle",
 "pricesgb-21": "St Paul's Cathedral",
 "pricesgb-23": "Heathrow Express",
 "pricesgb-r28-27": "HMS Victory",
 "pricesgb-r28-28": "London Eye",
 "pricesgb-29": "Warner Bros. Studio Tour London – The Making of Harry Potter",
 "pricesgb-r28-29": "England national football team",
 "pricesgb-r28-30": "The Ritz London",
 "pricesgb-r28-31": "Dr. Martens",
 "pricesgb-40": "AirPods Pro",
 "pricesgb-r28-32": "Barbour (company)",
 "pricesgb-42": "Apple Watch",
 "pricesgb-43": "Glastonbury Festival",
 "pricesgb-44": "iPad",
 "pricesgb-r28-33": "PlayStation 5",
 "pricesgb-47": "iPhone 17",
 "pricesgb-r28-34": "Brompton Bicycle",
 "pricesgb-r28-35": "Bremont",
 "pricesgb-r28-36": "Triumph Bonneville",
 "pricesgb-55": "Dacia Sandero",
 "pricesgb-r28-37": "Rolex Submariner",
 "pricesgb-57": "Ford Puma (crossover)",
 "pricesgb-r28-38": "Nissan Qashqai",
 "pricesgb-r28-39": "Land Rover Defender (L663)",
 "pricesgb-r28-40": "Morgan Plus Four",
 "pricesgb-58": "Porsche 911",
 "pricesgb-r28-41": "Terraced house",
 "pricesnl-r28-1": "Rusk",
 "pricesnl-r28-2": "Vla",
 "pricesnl-r28-3": "Fritessaus",
 "pricesnl-r28-4": "Flavored milk",
 "pricesnl-r28-5": "Filling station",
 "pricesnl-r28-6": "Chocomel",
 "pricesnl-r28-7": "Tony's Chocolonely",
 "pricesnl-r28-8": "Royal TESO",
 "pricesnl-r28-9": "Stroopwafel",
 "pricesnl-r28-10": "Trams in Amsterdam",
 "pricesnl-r28-11": "Liquorice (confectionery)",
 "pricesnl-r28-12": "Hagelslag",
 "pricesnl-r28-13": "Rookworst",
 "pricesnl-r28-14": "Chocolate letter",
 "pricesnl-1": "OV-fiets",
 "pricesnl-r28-15": "Croquette",
 "pricesnl-r28-16": "Nederlandse Spoorwegen",
 "pricesnl-r28-17": "Advocaat",
 "pricesnl-r28-18": "Frikandel",
 "pricesnl-r28-19": "Peanut butter",
 "pricesnl-r28-20": "Gouda cheese",
 "pricesnl-r28-21": "Douwe Egberts",
 "pricesnl-r28-22": "Canals of Amsterdam",
 "pricesnl-r28-23": "Anne Frank House",
 "pricesnl-r28-24": "Euromast",
 "pricesnl-r28-25": "Naturalis Biodiversity Center",
 "pricesnl-r28-26": "Heineken",
 "pricesnl-r28-27": "Keukenhof",
 "pricesnl-11": "Madurodam",
 "pricesnl-r28-28": "Genever",
 "pricesnl-13": "Rijksmuseum",
 "pricesnl-14": "Kröller-Müller Museum",
 "pricesnl-r28-29": "Zaanse Schans",
 "pricesnl-r28-30": "Artis (zoo)",
 "pricesnl-r28-31": "Efteling",
 "pricesnl-18": "Delftware",
 "pricesnl-25": "AFC Ajax",
 "pricesnl-r28-32": "Netherlands national football team",
 "pricesnl-29": "AirPods Pro",
 "pricesnl-33": "Apple Watch",
 "pricesnl-34": "iPad",
 "pricesnl-36": "PlayStation 5",
 "pricesnl-40": "iPhone 17",
 "pricesnl-r28-33": "Bugaboo International",
 "pricesnl-44": "Gazelle (bicycle company)",
 "pricesnl-r28-34": "VanMoof",
 "pricesnl-r28-35": "Cargo bike",
 "pricesnl-48": "Royal Delft",
 "pricesnl-50": "Dacia Sandero",
 "pricesnl-r28-36": "Toyota Yaris",
 "pricesnl-58": "Volkswagen Golf",
 "pricesnl-r28-37": "Tesla Model Y",
 "pricesnl-60": "Kia Sportage",
 "pricesnl-r28-38": "Porsche 911",
 "pricesnl-r28-39": "Terraced house",
 "pricesbe-r28-1": "Spa (mineral water)",
 "pricesbe-r28-2": "Jupiler",
 "pricesbe-r28-3": "Filling station",
 "pricesbe-r28-4": "Mayonnaise",
 "pricesbe-2": "Brussels Metro",
 "pricesbe-r28-5": "Côte d'Or (chocolate)",
 "pricesbe-5": "De Lijn",
 "pricesbe-r28-6": "Passendale cheese",
 "pricesbe-r28-7": "Pilsner",
 "pricesbe-r28-8": "Speculaas",
 "pricesbe-r28-9": "Huyghe Brewery",
 "pricesbe-r28-10": "Brasserie d'Achouffe",
 "pricesbe-r28-11": "Belgian waffle",
 "pricesbe-r28-12": "Stella Artois",
 "pricesbe-r28-13": "Yule log (cake)",
 "pricesbe-r28-14": "Duvel Moortgat Brewery",
 "pricesbe-r28-15": "Croquette",
 "pricesbe-r28-16": "Cathedral of Our Lady (Antwerp)",
 "pricesbe-r28-17": "Magritte Museum",
 "pricesbe-17": "Belgian Comic Strip Center",
 "pricesbe-18": "Train World",
 "pricesbe-19": "Atomium",
 "pricesbe-r28-18": "Stamppot",
 "pricesbe-r28-19": "Leonidas (chocolate maker)",
 "pricesbe-r28-20": "Vol-au-vent",
 "pricesbe-r28-21": "Flemish stew",
 "pricesbe-r28-22": "Filet américain",
 "pricesbe-r28-23": "Lion's Mound",
 "pricesbe-r28-24": "Bobbejaanland",
 "pricesbe-24": "Caves of Han-sur-Lesse",
 "pricesbe-r28-25": "Moules-frites",
 "pricesbe-r28-26": "Pierre Marcolini",
 "pricesbe-25": "AirTag",
 "pricesbe-r28-27": "Pairi Daiza",
 "pricesbe-r28-28": "Walibi Belgium",
 "pricesbe-28": "Billy (bookcase)",
 "pricesbe-r28-29": "Westvleteren Brewery",
 "pricesbe-r28-30": "RSC Anderlecht",
 "pricesbe-r28-31": "Rock Werchter",
 "pricesbe-36": "AirPods Pro",
 "pricesbe-r28-32": "Tomorrowland (festival)",
 "pricesbe-38": "Apple Watch",
 "pricesbe-39": "iPad",
 "pricesbe-41": "PlayStation 5",
 "pricesbe-44": "iPhone 17",
 "pricesbe-45": "Ridley Bikes",
 "pricesbe-r28-33": "Eddy Merckx",
 "pricesbe-48": "Dacia Sandero",
 "pricesbe-53": "Toyota Yaris",
 "pricesbe-r28-34": "Kia Sportage",
 "pricesbe-r28-35": "BMW X1",
 "pricesbe-56": "Volkswagen Tiguan",
 "pricesbe-59": "Lexus RX",
 "pricesbe-60": "Porsche 911",
 "pricesbe-r28-36": "Terraced house"
}
```
