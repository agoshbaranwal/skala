
# Round 28 price top-up: Australia and Canada (helper AUCA)

Two files changed: `decks/pricesau.json` (42 → 52 tiles) and `decks/pricesca.json` (44 → 52 tiles). Both pass `node scripts/check-decks.mjs decks/<file> --facts`. Existing tiles are unchanged field for field and keep their order; the new tiles are slotted in by value. No build, no tests, no git writes. Every price was read on the page named in `source` in this session; no Numbeo, Expatistan or other non-commercial data.

## Australia (pricesau)

Ratings now 24 / 18 / 10 (1 / 2 / 3): 24 rated 1 (needs 18), 42 rated 1 or 2 (needs 35).

| id | Label | Value (AUD) | Known | Source |
|---|---|---|---|---|
| pricesau-r28-31 | Cadbury Dairy Milk bar | 1.99 | 1 | https://www.aldi.com.au/product/cadbury-dairy-milk-chocolate-bar-45g-000000000000767514 |
| pricesau-r28-32 | Weet-Bix | 3.99 | 1 | https://www.aldi.com.au/product/sanitarium-weet-bix-375g-000000000000365527 |
| pricesau-r28-33 | Tim Tams | 4.49 | 1 | https://www.aldi.com.au/product/arnott-s-tim-tam-original-chocolate-biscuits-200g-000000000000366359 |
| pricesau-r28-34 | Granny Smith apples, 1 kg | 6.49 | 1 | https://www.aldi.com.au/product/no-brand-granny-smith-apples-1kg-000000000000380085 |
| pricesau-r28-35 | Vegemite | 7.19 | 1 | https://www.aldi.com.au/product/vegemite-vegemite-370g-000000000000370431 |
| pricesau-r28-36 | Milo | 10.79 | 1 | https://www.aldi.com.au/product/nestle-milo-680g-000000000000741580 |
| pricesau-r28-37 | Dreamworld | 109 | 1 | https://www.dreamworld.com.au/tickets |
| pricesau-r28-38 | Sherrin AFL football | 259.99 | 2 | https://www.sherrin.com.au/collections/footballs-game-balls/products/official-game-ball-of-the-afl-red |
| pricesau-r28-39 | Weber Baby Q | 399 | 2 | https://anz.weber.com/en-au/products/baby-q-q1200n-lpg-gas-bbq-midnight-black |
| pricesau-r28-40 | Toyota HiLux | 33,990 | 1 | https://www.carexpert.com.au/car-news/2026-toyota-hilux-price-and-specs |

Prices to note:
- **Six supermarket tiles are ALDI Australia's own shelf prices** (Coles, Woolworths and IGA refuse automated reading). ALDI says prices may vary by store; that is in each `calc`.
- **Dreamworld ($109)** is the 1 Day Flexible ticket, good on any open day for 12 months. Dated tickets start at $99 and change by date.
- **Weber Baby Q ($399)** is the RRP. It is $339.15 in this week's Black Friday sale, which would sit 0.3% from the Akubra hat ($340).
- **Toyota HiLux ($33,990)** is the cheapest WorkMate, before on-road costs. Toyota Australia's own pages refuse automated reading, so the price is from CarExpert's launch report (updated 26 Jan 2026); carsales and 4x4 Australia give the same figure. Toyota could change it during the year.
- **Sherrin and Weber:** WebFetch got "429 Too Many Requests" from these two stores (and from UGG), so I read the same product pages' public store data with one plain request each. The Weber homepage had already shown the same $399 regular price through WebFetch.
- Not used: Melbourne tram (fares are half price until 1 Jan 2027), Bonds Chesty singlet ($18.99, 2.6% from Haigh's frogs), Melbourne Zoo ($58, 1.7% from the Reptile Park), UGG and Kathmandu (sale prices only, no stable full price), PlayStation 5 (Sony AU shows no price), MG, Kia, Isuzu, BYD and Mitsubishi (no readable price), Hills Hoist (Bunnings and Mitre 10 refuse automated reading).

```json
{
 "pricesau": {
  "pricesau-r28-31": "Cadbury Dairy Milk",
  "pricesau-r28-32": "Weet-Bix",
  "pricesau-r28-33": "Tim Tam",
  "pricesau-r28-34": "Granny Smith",
  "pricesau-r28-35": "Vegemite",
  "pricesau-r28-36": "Milo (drink)",
  "pricesau-r28-37": "Dreamworld (Australia)",
  "pricesau-r28-38": "Sherrin",
  "pricesau-r28-39": "Weber Inc.",
  "pricesau-r28-40": "Toyota Hilux"
 }
}
```

## Canada (pricesca)

Ratings now 24 / 18 / 10 (1 / 2 / 3, home rating in `us` as before): 24 rated 1 (needs 18), 42 rated 1 or 2 (needs 35).

| id | Label | Value (CAD) | Known | Source |
|---|---|---|---|---|
| pricesca-r28-28 | Lemon | 1.04 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-29 | Caramilk bar | 2.17 | 1 | https://www.gianttiger.com/products/cadbury-caramilk-bar-78g |
| pricesca-r28-30 | Toronto Island ferry | 9.57 | 2 | https://www.toronto.ca/explore-enjoy/toronto-island-ferries/ferry-ticket-passenger-information/ |
| pricesca-r28-31 | BC Ferries to Victoria | 21.00 | 2 | https://www.bcferries.com/web_image/h90/h4b/9089486028830.pdf |
| pricesca-r28-32 | AirPods Pro 3 | 329 | 1 | https://www.apple.com/ca/shop/buy-airpods/airpods-pro-3 |
| pricesca-r28-33 | iPad | 649 | 1 | https://www.apple.com/ca/shop/buy-ipad/ipad |
| pricesca-r28-34 | Hyundai Elantra | 23,499 | 2 | https://www.hyundaicanada.com/en/showroom/2026/elantra |
| pricesca-r28-35 | Toyota RAV4 | 37,500 | 1 | https://media.toyota.ca/en/releases/2026/the-canadian-built-rav4-is-all-new-for-2026--and-offered-at-sugg.html |

Prices to note:
- **Lemon ($1.04)** is Statistics Canada's September 2026 national average (table 18-10-0245-01), like the deck's other grocery tiles. It ranged $0.99 to $1.12 over the past year. I left out strawberries: that average swung from $3.63 to $5.19 in three months.
- **Caramilk ($2.17)** is Giant Tiger's online price for the 78 g bar. Giant Tiger lists it twice, both at $2.17. I did not use Coffee Crisp, Kraft Dinner, Lay's ketchup chips or Tim Hortons coffee from Giant Tiger, because each had two listings at prices more than 5% apart. WebFetch got "429 Too Many Requests" from Giant Tiger, so I read its public store data with plain requests.
- **Toronto Island ferry ($9.57)** is the adult round trip. It sits 3.2% from the bag of ground coffee ($9.27), just outside the 3% rule.
- **BC Ferries ($21.00)** is the adult one-way fare at the terminal, Tsawwassen to Swartz Bay, from BC Ferries' fare guide effective 16 June 2026. The booked "Saver" fare is $15.
- **Hyundai Elantra ($23,499)** is the 2026 Essential before delivery, fees and tax. Hyundai's page also shows $26,345 with delivery and fees; both are in `calc`.
- **Toyota RAV4 ($37,500)** is the LE AWD starting MSRP in Toyota Canada's own release of 5 Jan 2026, before freight, PDI and tax.
- **The deck now has four Apple tiles** (Watch, iPhone, iPad, AirPods) **and eight ride tiles**: five city fares, the Lake Louise shuttle and two ferries.
- No Tim Hortons tile. Its restaurants are franchised and price by location, and no official page states a coffee price.
- Not reached: metro.ca, IGA.net, Staples.ca, London Drugs and the Hockey Canada shop refuse automated reading; voila.ca shows nothing without scripts. Capilano, Ripley's, the ROM and the Toronto Zoo show no fixed adult price. Honda Canada, Xbox Canada and Nova Craft canoes show no readable price.

```json
{
 "pricesca": {
  "pricesca-r28-28": "Lemon",
  "pricesca-r28-29": "Caramilk",
  "pricesca-r28-30": "Toronto Island ferries",
  "pricesca-r28-31": "BC Ferries",
  "pricesca-r28-32": "AirPods Pro",
  "pricesca-r28-33": "IPad (11th generation)",
  "pricesca-r28-34": "Hyundai Elantra",
  "pricesca-r28-35": "Toyota RAV4"
 }
}
```

## Summary (AUCA)
pricesau: 42 → 52 tiles (24 rated 1, 42 rated 1 or 2); pricesca: 44 → 52 tiles (24 rated 1, 42 rated 1 or 2); both pass check-decks --facts.
New tiles: national foods (Tim Tams, Vegemite, Milo, Weet-Bix, Caramilk), Dreamworld, two ferries, Sherrin, Weber, two Apple products and three cars, each from a seller, official or news page.
Watch: the HiLux price is from a news report, Weber is at full price during a sale, and ALDI says its prices may vary by store.

# Round 28 price top-up: Germany, Austria and Switzerland (helper DACH)

Three files changed: `decks/pricesde.json` (45 → 52), `decks/pricesat.json` (45 → 52) and `decks/pricesch.json` (46 → 52).
All three pass `node scripts/check-decks.mjs decks/<file> --facts`. `git diff` on the three files shows added lines only, so
every existing tile is unchanged and keeps its order; new tiles are slotted in by value (each deck is still cheap to dear).
Every price was read on the page in `source` in this session; no Numbeo, Expatistan or other non-commercial data. No alcohol,
tobacco, subscriptions, fees or digital goods. Every new value is at least 3% from every other tile in its deck
(|a−b| ≥ 3% of the larger) and none shows the same number at `sig` 4. ids continue the decks' own numbering
(the removed pricesde-r28-3 and -10 were not reused).

## Germany (pricesde)

Ratings now 25 / 21 / 6 (1 / 2 / 3): 25 rated 1 (needs 18), 46 rated 1 or 2 (needs 35). Range now €0.88 to €137,800.

| id | Label | Value (EUR) | Known | Source |
|---|---|---|---|---|
| pricesde-r28-27 | Coca-Cola bottle (1.25 l) | 0.88 | 1 | https://www.aldi-sued.de/produkt/coca-cola-cola-original-1-25-l-000000000000202753 |
| pricesde-r28-28 | Toffifee (125 g) | 1.49 | 1 | https://www.aldi-sued.de/produkt/storck-toffifee-125-g-000000000000530614 |
| pricesde-r28-29 | Hanuta wafers (10-pack) | 3.29 | 1 | https://www.aldi-sued.de/produkt/ferrero-hanuta-haselnuss-schnitte-220-g-000000000000194330 |
| pricesde-r28-30 | Wuppertal Schwebebahn day ticket | 7.60 | 2 | https://schwebebahn.de/en/tickets |
| pricesde-r28-31 | Tchibo Feine Milde coffee (1 kg ground) | 19.99 | 1 | https://www.tchibo.de/products/220903059782/feine-milde?article_id=154055878299 |
| pricesde-r28-32 | IKEA Poäng armchair | 179 | 2 | https://www.ikea.com/de/de/p/poaeng-sessel-schwarzbraun-gunnared-beige-s49501982/ |
| pricesde-r28-33 | Bosch washing machine (Serie 4, WAN28272) | 739 | 1 | https://www.bosch-home.com/de/de/product/waschen-trocknen/waschmaschinen/frontlader-waschmaschinen/WAN28272 |

**Please note:**
- Coca-Cola: €0.88 excludes the €0.25 one-way deposit (the calc says so).
- Bosch: €739 is the regular shop price. A Black Weeks 20% cart discount runs until 30 Nov 2026, and the page shows no UVP.
- Poäng is a second IKEA tile after Billy. It is a different thing, but say if you want only one IKEA tile.
- Hanuta has no English Wikipedia article. Its fact cites German Wikipedia.
- Left out on purpose: Berlin TV Tower, Zoo Berlin and Europa-Park (date-based prices); Haribo and Nivea (only on promotion);
  the KD Cologne cruise (€20, 0.05% from the Tchibo coffee); currywurst (national average €3.92, 2% from the Berlin ticket);
  Miele, adidas, Steiff, Rimowa and Škoda (their sites refused automated reading).

```json
{
 "pricesde-r28-27": "Coca-Cola",
 "pricesde-r28-28": "Toffifee",
 "pricesde-r28-29": "Wafer",
 "pricesde-r28-30": "Wuppertal Schwebebahn",
 "pricesde-r28-31": "Tchibo",
 "pricesde-r28-32": "Poäng",
 "pricesde-r28-33": "Washing machine"
}
```
Picture caveats: Hanuta maps to `Wafer` (no English article; German `Hanuta` exists). The Bosch tile maps to `Washing machine`
(the generic thing, not the company).

## Austria (pricesat)

Ratings now 21 / 22 / 9: 21 rated 1 (needs 18; it was exactly 18), 43 rated 1 or 2 (needs 35). Range now €0.23 to €177,913.

| id | Label | Value (EUR) | Known | Source |
|---|---|---|---|---|
| pricesat-r28-18 | Kaisersemmel (one roll) | 0.23 | 1 | https://www.hofer.at/produkt/backbox-kaisersemmel-000000000000100932 |
| pricesat-r28-19 | Marillenkrapfen (one doughnut) | 0.69 | 1 | https://www.hofer.at/produkt/backbox-marillenkrapfen-000000000000101094 |
| pricesat-r28-20 | Litre of whole milk | 1.32 | 1 | https://www.hofer.at/produkt/milsani-vollmilch-laenger-frisch-000000000000106876 |
| pricesat-r28-21 | Trzesniewski open sandwich | 1.80 | 2 | https://www.trzesniewski.at/shop/broetchen |
| pricesat-r28-22 | Schafberg cog railway (return) | 61 | 2 | https://www.5schaetze.at/de/schafbergbahn/preise-und-fahrplan.html |
| pricesat-r28-23 | Gössl Ausseer dirndl | 830 | 2 | https://www.goessl.com/products/91009-ausseer-dirndl |
| pricesat-r28-24 | Suzuki Swift | 18,990 | 2 | https://www.suzuki.at/auto/swift |

**Please note:**
- Kaisersemmel, Krapfen and milk are Hofer own-label items from its in-store bakery and dairy shelf. Hofer is the only Austrian
  grocer whose site could be read. Milk excludes the bottle deposit.
- Schafbergbahn: €61 is the "Tarife SchafbergBahn 2026" return fare. It is 3.3% from the kept Hafelekar (€59), just outside the 3% rule.
- Gössl: price read from the shop's own product data (Shopify product JSON for that page), €830 in every size, with no sale price.
- Suzuki: €18,990 is the "unverbindlich empfohlener Fahrzeuglistenpreis" incl. VAT and NoVA for the Swift 1.2 GL Hybrid clear,
  before the dealer bonuses in the leasing example.
- Left out on purpose: the Vienna single ticket (€3.20 now, €3.30 from 1 Jan 2027, and the Wiener Linien site blocks reading);
  the Riesenrad (the tourist board says €14.50 and a guide says €15, which would equal the kept DomQuartier's €15);
  Billy (€59.99, 1.7% from Hafelekar) and KALLAX (€49.99, 2% from Hallstatt); Demel's Sachertorte (€48 and €85, which clash with
  Hallstatt €49 and Arlberg €85); Red Bull, Almdudler, Sacher and Zotter (no readable shop price); the Spanish Riding School
  ("from" prices only).

```json
{
 "pricesat-r28-18": "Kaiser roll",
 "pricesat-r28-19": "Berliner (doughnut)",
 "pricesat-r28-20": "Milk",
 "pricesat-r28-21": "Franciszek Trześniewski",
 "pricesat-r28-22": "Schafberg Railway",
 "pricesat-r28-23": "Dirndl",
 "pricesat-r28-24": "Suzuki Swift"
}
```
Picture caveats: `Franciszek Trześniewski` is an article about the founder of the deli (it has no article of its own), so check
the picture shows the sandwiches or the shop. `Berliner (doughnut)` covers Krapfen.

## Switzerland (pricesch)

Ratings now 23 / 19 / 10: 23 rated 1 (needs 18; it was exactly 18), 42 rated 1 or 2 (needs 35). Range now CHF 1.79 to CHF 152,000.

| id | Label | Value (CHF) | Known | Source |
|---|---|---|---|---|
| pricesch-r28-22 | Cervelat sausages (200 g) | 1.79 | 1 | https://www.aldi-suisse.ch/de/produkt/saveurs-suisses-cervelas-000000000000288469 |
| pricesch-r28-23 | Coca-Cola bottle (1.25 l) | 2.05 | 1 | https://www.aldi-suisse.ch/de/produkt/coca-cola-original-000000000000202753 |
| pricesch-r28-24 | Kägi fret minis (128 g) | 3.95 | 1 | https://www.aldi-suisse.ch/de/produkt/kaegi-fret-mini-classic-000000000597823001 |
| pricesch-r28-25 | Cappuccino in a café | 5.37 | 1 | https://www.bluewin.ch/en/news/cup-of-coffee-approaches-the-five-franc-mark-li.2976964 |
| pricesch-r28-26 | Fondue moitié-moitié (800 g) | 11.49 | 1 | https://www.aldi-suisse.ch/de/produkt/saveurs-suisses-fondue-moitie-moitie-000000000000290155 |
| pricesch-r28-27 | Matterhorn Glacier Paradise (return) | 104 | 2 | https://www.matterhornparadise.ch/ZBAG/13-trade/01-downloads/03-prospekte-broschueren/singleandreturntickets_2026.pdf |

**Please note:**
- Cappuccino: CHF 5.37 is an average, not one café's price. It comes from the CafetierSuisse 2025 survey of German-speaking
  Switzerland, as reported by blue News (Keystone-SDA) on 24 Nov 2025. The 2026 survey was not yet published.
- Fondue: Aldi Suisse lists it as part of its seasonal (winter) range.
- Matterhorn Glacier Paradise: the official tariff has three seasons. CHF 104 is the adult return for 1 Nov 2026 to 30 Apr 2027.
  Basic season is CHF 120 and peak (Jul–Aug) is CHF 132; the calc names the season.
- Left out on purpose: Knorr Aromat (CHF 2.99, only 3.01% from the kept Ragusa), Maggi (CHF 2.89), the 2026 Deloitte espresso average
  (CHF 4.15, 1.2% from the Zweifel crisps), café crème (CHF 4.65, 1% from the tram ticket), Jungfraujoch, Gornergrat and
  Zoo Zürich (date-based prices), and cars (VW, Škoda, Audi and Tesla Switzerland show no plain list price, or refused reading).

```json
{
 "pricesch-r28-22": "Cervelat",
 "pricesch-r28-23": "Coca-Cola",
 "pricesch-r28-24": "Kägi Söhne",
 "pricesch-r28-25": "Cappuccino",
 "pricesch-r28-26": "Fondue",
 "pricesch-r28-27": "Klein Matterhorn"
}
```

## For integration (outside my brief)

- 20 new ids need translations (`node scripts/i18n-todo.mjs --heads pricesde,pricesat,pricesch`).

## Summary (DACH)

1. Each of the three decks now has 52 tiles (7 + 7 + 6 added) and passes `check-decks --facts`. No existing tile was changed.
2. Easy tiles: Germany 25, Austria 21 and Switzerland 23, all above the 18 needed. The new tiles are mostly everyday staples from cheap to dear.
3. Flagged: one average (Swiss cappuccino, from a 2025 survey), one seasonal fare (Matterhorn), a Bosch shop price during a cart discount, and three picture mappings (Hanuta, Trzesniewski, Bosch).
