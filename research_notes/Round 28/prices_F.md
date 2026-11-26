# Round 28: price decks rebuilt (helper F): Japan, Australia, Canada

Three files changed: `decks/pricesjp.json`, `decks/pricesau.json`, `decks/pricesca.json`. All three pass `node scripts/check-decks.mjs decks/<file> --facts`. Nothing else was touched: no build, no tests, no git writes.

| Deck | Tiles | Kept | Removed | Added | Rated 1 / 2 / 3 | Range |
|---|---|---|---|---|---|---|
| pricesjp | 55 | 27 | 33 | 28 | 28 / 15 / 12 | ¥16 to ¥18.84M |
| pricesau | **51** | 21 | 37 | 30 | 21 / 20 / 10 | $0.50 to $50,990 |
| pricesca | **48** | 21 | 39 | 27 | 21 / 17 / 10 | $1.67 to $51,995 |

**Australia and Canada are short of the 55 the brief asks for.** Partway through, the shared web-search budget for this turn ran out, so every new source had to be an official page I already knew or could reach by browsing. Many Australian and Canadian sites also block automated reading: Coles, Woolworths search, Bunnings, Toyota AU, Ford's price builder, Tesla, PTV/Transport Victoria, Puffing Billy, BridgeClimb, Canadian Tire, Walmart.ca, LCBO, Lululemon, Arc'teryx, Niagara Parks and Rocky Mountaineer. I didn't pad the decks with tiles I couldn't source. What's missing, and could go in later with a working search:
- the national chocolate bar (Freddo, Coffee Crisp)
- Tim Hortons coffee
- a Melbourne tram fare
- a named pub's pint
- a luxury car in AU and CA

Other changes:
- **Scope** is now "Prices in Japan, Nov 2026", "Prices in Australia, Nov 2026" and "Prices in Canada, Nov 2026", as the brief says. Japan's old scope said "with tax" and Canada's said "before sales tax"; those words are gone. Where the tax basis matters, the tile's `calc` says so.
- **New tiles** have `calc` and `factSource`. The kept Australian tiles have no `factSource`, as before.
- **`kr`** uses each deck's existing key set. Canada's set is in, eu and us, and its `us` value carries the Canadian rating, as the old tiles do. No tile is rated 3 at home and 1 elsewhere, because the engine would hide it at home.
- **Sort order.** Cards are now sorted by value. Kept cards are unchanged field for field (checked against HEAD).

## Japan (pricesjp)

**Kept (27):** pricesjp-4 Pon de Ring, pricesjp-6 Famichiki, pricesjp-7 Kenrokuen garden ticket, pricesjp-8 KFC Original Chicken, pricesjp-10 Teriyaki McBurger, pricesjp-12 Hotto Motto nori bento, pricesjp-13 Yoshinoya gyudon, pricesjp-14 Tokyo public bath (sento), pricesjp-15 Ghibli Museum ticket, pricesjp-17 Nijo Castle ticket, pricesjp-18 Tokyo Tower Main Deck, pricesjp-19 Himeji Castle ticket, pricesjp-22 AirTag, pricesjp-23 Hakone Freepass, pricesjp-31 AirPods Pro 3, pricesjp-32 Japan Rail Pass, 7 days, pricesjp-33 PS5 Digital Edition, pricesjp-34 Nintendo Switch 2, pricesjp-36 Apple Watch Series 12, pricesjp-37 Tsuchiya randoseru, pricesjp-42 iPhone 17, pricesjp-44 Honda Super Cub, pricesjp-46 Grand Seiko Snowflake, pricesjp-50 Honda N-BOX, pricesjp-51 Suzuki Jimny, pricesjp-53 Mazda Roadster, pricesjp-57 Lexus RX.

Two of the kept tiles are ride tickets: the Hakone Freepass (shown as the Hakone Tozan train) and the 7-day JR Pass. Decide whether you still want them as tickets.

**Removed (33):**
- Not photographable, or a fee, service or document:
  - stamps and postage: postcard, letter, reply-paid card, Click Post, Yu-Packet, Letter Pack Light
  - Spotify, Eiken tests (2), passport, national pension, University of Tokyo tuition
  - Mount Fuji trail fee (a fee)
- The same product line in another size or tier:
  - Tokyo Tower Top Deck (same tower)
  - Switch 2 Pro Controller and multilingual Switch 2 (Switch 2 kept)
  - AirPods 5 and AirPods Max 2 (AirPods Pro 3 kept)
  - Apple Watch SE 3 (Series 12 kept)
  - PS5 Pro (PS5 Digital kept)
  - iPhone 18 Pro (iPhone 17 kept)
  - JR Pass 14 and 21 days (7 days kept)
- One car per maker:
  - Suzuki Spacia, Hustler and Swift (Jimny kept)
  - Honda Freed (N-BOX kept)
  - Mazda CX-5 and CX-80 (Roadster kept)
  - Lexus LBX, LS, LX and LM (RX kept)

**Added (28):**

| id | Label | Value | Known | Source |
|---|---|---|---|---|
| pricesjp-r28-1 | Umaibō | 16 | 1 | https://financial-field.com/living/entry-425634 |
| pricesjp-r28-2 | Hama Sushi plate | 110 | 3 | https://www.hamazushi.com/menu/ |
| pricesjp-r28-3 | 7-Eleven coffee | 140 | 1 | https://www.sej.co.jp/products/a/sevencafe/ |
| pricesjp-r28-4 | Tokyo Metro ride | 180 | 2 | https://www.tokyometro.jp/ticket/types/regular/index.html |
| pricesjp-r28-5 | Lawson Premium Roll Cake | 214 | 3 | https://www.lawson.co.jp/recommend/original/dessert/ |
| pricesjp-r28-6 | Cup Noodle | 268 | 1 | https://www.pricey.jp/web/articles/4931 |
| pricesjp-r28-7 | Kamakura Great Buddha | 300 | 2 | https://www.kotoku-in.jp/ |
| pricesjp-r28-8 | Starbucks drip coffee, Tall | 455 | 3 | https://product.starbucks.co.jp/beverage/espresso/4524785000018/ |
| pricesjp-r28-9 | Gindaco takoyaki | 702 | 3 | https://www.gindaco.com/menu/ |
| pricesjp-r28-10 | Tōdai-ji Great Buddha Hall | 800 | 2 | https://www.todaiji.or.jp/information/haikan/ |
| pricesjp-r28-11 | Shiroi Koibito | 864 | 2 | https://shop.ishiya.co.jp/products/shiroikoibito_9 |
| pricesjp-r28-12 | Akafuku | 900 | 3 | https://www.akafuku.co.jp/product/ |
| pricesjp-r28-13 | Tokyo Banana | 1188 | 2 | https://www.tokyobanana.jp/ |
| pricesjp-r28-14 | Nikkō Tōshō-gū | 1600 | 3 | https://www.toshogu.jp/pages/25/ |
| pricesjp-r28-15 | Tokyo Skytree | 1800 | 2 | https://www.tokyo-skytree.jp/ticket/ |
| pricesjp-r28-16 | Churaumi Aquarium | 2180 | 2 | https://churaumi.okinawa/guide/info/ |
| pricesjp-r28-17 | Rice, 5 kg bag | 2747 | 1 | https://news.web.nhk/newsweb/na/nd-20261113de75624 |
| pricesjp-r28-18 | Gunkanjima cruise | 6000 | 3 | https://www.gunkanjima-concierge.com/ |
| pricesjp-r28-19 | Uniqlo Ultra Light Down | 7990 | 2 | https://www.uniqlo.com/jp/ja/products/E470067-000 |
| pricesjp-r28-20 | Japan football shirt | 13200 | 2 | https://www.goal.com/jp/%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9/japan-national-team-new-kit-uniform-price-and-release-2026/bltdf34933c6d16df5e |
| pricesjp-r28-21 | Shinkansen, Tokyo to Osaka | 14720 | 1 | https://www.westjr.co.jp/press/article/2026/10/16/items/261016_00_press_shinkansen_ryoukin.pdf |
| pricesjp-r28-22 | Montbell down jacket | 19500 | 3 | https://webshop.montbell.jp/goods/disp.php?product_id=1101661 |
| pricesjp-r28-23 | Panasonic ViVi e-bike | 128000 | 3 | https://cycle.panasonic.com/products/ |
| pricesjp-r28-24 | Kawasaki Ninja | 814000 | 3 | https://www.kawasaki-motors.com/ja-jp/motorcycle/ninja/sport/ninja-400 |
| pricesjp-r28-25 | Daihatsu Tanto | 1496000 | 3 | https://www.daihatsu.co.jp/lineup/tanto/ |
| pricesjp-r28-26 | Nissan Note | 2399100 | 2 | https://www3.nissan.co.jp/vehicles/new/note.html |
| pricesjp-r28-27 | Toyota Prius | 2796200 | 2 | https://carview.yahoo.co.jp/news/detail/30ffc4c97969ba4c19de7fa956672a4a39e59a58/ |
| pricesjp-r28-28 | Porsche Carrera | 18840000 | 3 | https://www.porsche.com/japan/jp/models/911/ |

**Prices to note:**
- **Umaibō (16) and Cup Noodle (268)** are the maker's pre-tax price (¥15, ¥248) plus 8% food tax. The working is in `calc`. Japanese shoppers know Umaibō as "15 yen".
- **Tokyo Skytree (1,800)** is the lowest date-based online price. Busy days cost more, and the counter adds ¥500.
- **Gunkanjima (6,000)** is the weekend and holiday price. Weekdays are ¥5,500, which would sit 0.4% from the AirTag.
- **Starbucks (455)** shows "¥455〜": a few shops charge more. It sits 3.2% from the nori bento (470).
- **Hama Sushi (110)** is the standard plate band. Some items moved to ¥132 in May 2026.
- **Uniqlo (7,990)** is read from Uniqlo's own product data. The product page only renders it with scripts.
- **Rice (2,747)** is the farm ministry's weekly supermarket average (NHK, 13 Nov 2026). It moves every week.
- **Shinkansen (14,720)** is confirmed in JR West's 16 Oct 2026 release. It rises to ¥15,420 in July 2027.
- Pages with no visible date are live official price pages: Tōdai-ji, Akafuku, Tokyo Banana, Kōtoku-in.
- Not used because of clashes with kept tiles:
  - Saizeriya's Milano doria (now ¥320 at most shops since 29 Oct 2026, ¥330 at 24 city shops): ties Kenrokuen and KFC.
  - Torikizoku (¥390): 2.5% from the Teriyaki McBurger.
  - Dōgo Onsen (¥700): ties Gindaco.
  - Osaka Castle (¥1,200): 1% from Tokyo Banana.

## Australia (pricesau)

**Kept (21):** pricesau-1 Translink fare, any trip, pricesau-7 Perth Go Anywhere fare, cash, pricesau-19 Koala Conservation Reserve, pricesau-23 AFL ticket, general admission, pricesau-26 Penguin Parade, pricesau-27 Uluru park pass, pricesau-28 Kakadu park pass, pricesau-29 Sydney Opera House tour, pricesau-30 Port Arthur Historic Site, pricesau-31 Taronga Zoo Sydney, pricesau-32 Australian Reptile Park, pricesau-34 Scenic World pass, pricesau-35 Sovereign Hill, pricesau-36 Australia Zoo, pricesau-37 Kuranda Scenic Railway, pricesau-45 Akubra Cattleman hat, pricesau-47 Apple TV 4K, pricesau-48 Apple Watch Series 12, pricesau-49 iPad, pricesau-51 iPhone 17, pricesau-54 Mazda CX-5.

**Removed (37):**
- Stamps and postage: Christmas stamp, small-letter stamp, large-letter stamp, prepaid DL and C5 envelopes, prepaid postcard, tracked letter, registered label.
- Subscriptions and software: Spotify (3), Netflix (3), Apple Music, Microsoft 365 (2).
- Fees, caps, memberships and documents:
  - Great Barrier Reef charge
  - Opal daily caps (2), airport station fee and its weekly cap
  - WA park day pass (a car-entry fee, not one place)
  - Collingwood and Carlton memberships
  - passports (2)
- Tiers of a kept tile:
  - Perth short trip and DayRider (Go Anywhere kept)
  - Opera House Architectural and Backstage tours (standard tour kept)
  - AFL child ticket (adult GA kept)
  - Apple Watch Ultra 4, iPad Pro, iPhone Duo
  - Mazda CX-90 (CX-5 kept)
- **Quicksilver reef cruise ($338).** It sat 0.6% from the kept Akubra hat ($340), so one had to go. I kept the better-known Akubra.

**Added (30):**

| id | Label | Value | Known | Source |
|---|---|---|---|---|
| pricesau-r28-1 | Litre of milk | 2.43 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-2 | Sydney light rail ride | 3.3 | 3 | https://transportnsw.info/tickets-fares/fares/adult-opal-fares |
| pricesau-r28-3 | Loaf of white bread | 3.97 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-4 | Sydney train ride | 4.33 | 2 | https://transportnsw.info/tickets-fares/fares/adult-opal-fares |
| pricesau-r28-5 | Taxi flagfall | 5.17 | 2 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-6 | Apples, 1 kg | 5.37 | 2 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-7 | Cappuccino | 5.69 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-8 | A dozen eggs | 7.21 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-9 | Big Mac | 8.5 | 1 | https://github.com/TheEconomist/big-mac-data/blob/master/output-data/big-mac-raw-index.csv |
| pricesau-r28-10 | Manly ferry | 9.2 | 2 | https://transportnsw.info/tickets-fares/fares/adult-opal-fares |
| pricesau-r28-11 | Glass of draught beer | 11.0 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-12 | Chicken fillets, 1 kg | 13.06 | 2 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-13 | Haigh's chocolate frogs | 18.5 | 2 | https://www.haighschocolates.com.au/curated-collections/frog-collection |
| pricesau-r28-14 | Bottle of wine | 20.0 | 2 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Australia |
| pricesau-r28-15 | KeepCup | 22.0 | 3 | https://www.keepcup.com.au/products/original-clear-m-12oz-pashmak-pink |
| pricesau-r28-16 | Sydney Tower Eye | 29.0 | 2 | https://www.sydneytowereye.com.au/tickets/ |
| pricesau-r28-17 | SEA LIFE Sydney Aquarium | 45.0 | 2 | https://www.visitsealife.com/sydney/tickets/ |
| pricesau-r28-18 | Australia cricket shirt | 130.0 | 2 | https://shop.cricket.com.au/products/australia-mens-2026-27-odi-jersey-craumz0090 |
| pricesau-r28-19 | NSW Blues jersey | 159.95 | 3 | https://www.nrlshop.com/products/nsw-blues-mens-2026-home-jersey-nrlxmz0609 |
| pricesau-r28-20 | Blundstone boots | 249.95 | 1 | https://www.blundstone.com.au/products/stout-brown-premium-leather-v-cut-boots-mens-style-500 |
| pricesau-r28-21 | Sounds of Silence dinner | 295.0 | 3 | https://www.ayersrockresort.com.au/experiences/detail/sounds-of-silence |
| pricesau-r28-22 | AirPods Pro 3 | 429.0 | 1 | https://www.apple.com/au/shop/buy-airpods/airpods-pro-3 |
| pricesau-r28-23 | Driza-Bone riding coat | 499.0 | 2 | https://www.drizabone.com.au/products/rider-heritage-coat-com2229hw0-heritage-brown |
| pricesau-r28-24 | R.M. Williams boots | 699.0 | 2 | https://www.rmwilliams.com.au/comfort-craftsman-boot-chestnut-yearling-leather.html?lang=en_AU |
| pricesau-r28-25 | Switch 2 with Sports Resort | 814.95 | 2 | https://www.nintendo.com/au/hardware/nintendo-switch-2/ |
| pricesau-r28-26 | Rip Curl wetsuit | 849.99 | 3 | https://www.ripcurl.com.au/products/flashbomb-fusion-43-chest-zip-wetsuit-black |
| pricesau-r28-27 | Breville Barista Pro | 999.0 | 2 | https://www.breville.com/en-au/product/bes878 |
| pricesau-r28-28 | Thermomix TM7 | 2649.0 | 2 | https://thermomix.com.au/products/thermomix-tm7 |
| pricesau-r28-29 | Omega Speedmaster | 14175.0 | 2 | https://www.omegawatches.com/en-au/watch-omega-speedmaster-moonwatch-professional-co-axial-master-chronometer-chronograph-42-mm-31030425001002 |
| pricesau-r28-30 | GWM Cannon | 50990.0 | 3 | https://www.gwmanz.com/au/models/ute/cannon/ |

**Prices to note:**
- **Nine generic staples come from Numbeo's November 2026 cost-of-living averages, which are shoppers' reports, not a seller's price:** milk, white bread, taxi flagfall, apples, cappuccino, eggs, draught beer, chicken fillets and wine. I used them only where no seller page could be read. Swap them for supermarket prices (Coles or Woolworths) when those sites can be reached.
- **Big Mac** is The Economist's July 2026 local price.
- **Full price during the November sales:**
  - Blundstone: RRP $249.95, $212.46 on sale.
  - NSW Blues jersey: $159.95, $99 on sale.
  - Both RRPs are on the product pages (compare-at price).
- **Sydney Tower Eye ($29) and SEA LIFE ($45)** are online booking prices. $29 is the weekday advance price; $45 is the weekend advance price. Their walk-up prices ($39, and $49 or $57) clash with kept tiles: Uluru $38, Kakadu $40, the Opera House tour $50 and Taronga $57.
- **Switch 2 with Sports Resort ($814.95).** The plain Switch 2 is $769.95, 2.8% from the kept iPad ($749), so the bundle went in instead.
- **GWM Cannon ($50,990)** is a drive-away price for the plug-in hybrid Lux version.
- **No luxury car.** No car maker's price page could be read: Porsche AU shows no prices, and Toyota, Ford, Tesla and the car-news sites block automated reading.

## Canada (pricesca)

**Kept (21):** pricesca-5 Vancouver bus or SkyTrain ride, pricesca-6 Halifax Transit ride, pricesca-7 TTC ride, pricesca-9 Montreal metro or bus ticket, pricesca-10 Calgary Transit cash fare, pricesca-13 Green Gables Heritage Place, pricesca-16 Banff National Park day pass, pricesca-17 Lake Louise shuttle, pricesca-21 Banff Upper Hot Springs, pricesca-23 Halifax Citadel ticket, pricesca-25 Canadian Museum of History, pricesca-26 Quebec Winter Carnival Effigy, pricesca-29 CN Tower ticket, pricesca-41 oTENTik night in Banff, pricesca-45 Apple Watch Series 12, pricesca-47 Switch 2 with Mario Kart World, pricesca-49 iPhone 17, pricesca-53 Canada Goose Expedition Parka, pricesca-56 Sea-Doo Spark, pricesca-57 Ski-Doo MXZ Sport, pricesca-59 Chrysler Grand Caravan.

**Removed (39):**
- Stamps (5).
- Subscriptions: Apple Music, Spotify (2), Amazon Prime.
- Licences, documents, fees and memberships:
  - cat licence, Ontario licence photo and renewal
  - passports (3), citizenship certificate and application
  - Confederation Bridge toll (a fee)
  - CAA, Costco Executive
  - Gros Morne yearly pass and Parks Canada Discovery Pass (annual passes)
- Tiers of a kept tile:
  - Vancouver three-zone fare and monthly pass
  - Halifax day pass
  - Montreal 24-hour, weekly and monthly passes
  - TTC day pass
  - CN Tower VIP tour
  - Apple Watch SE 3
  - iPhone 17e, Air, 18 Pro and Duo
  - Canada Goose leather bomber
  - Ski-Doo MXZ X-RS
  - Chrysler Pacifica (same maker as the Grand Caravan)
- **Canada Goose Chilliwack bomber.** Same maker as the kept Expedition Parka, so the picture tool would show the same brand twice.

**Added (27):**

| id | Label | Value | Known | Source |
|---|---|---|---|---|
| pricesca-r28-1 | Avocado | 1.67 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-2 | Bananas, 1 kg | 1.88 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-3 | White sugar, 2 kg | 2.62 | 3 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-4 | Loaf of white bread | 3.58 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-5 | Taxi flag drop | 4.25 | 2 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Canada |
| pricesca-r28-6 | A dozen eggs | 4.83 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-7 | Cappuccino | 5.37 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Canada |
| pricesca-r28-8 | Block of butter | 5.58 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-9 | Peanut butter, 1 kg | 5.99 | 2 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-10 | Pack of bacon | 6.71 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-11 | Milk, 4 litres | 6.99 | 1 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-12 | Whole chicken, 1 kg | 7.34 | 3 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-13 | Big Mac | 8.17 | 1 | https://github.com/TheEconomist/big-mac-data/blob/master/output-data/big-mac-raw-index.csv |
| pricesca-r28-14 | Bag of ground coffee | 9.27 | 2 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-15 | Olive oil, 1 litre | 11.04 | 3 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-16 | Laura Secord chocolates | 14.99 | 2 | https://www.laurasecord.ca/products/milk-signature-chocolate-gift-box-192-g |
| pricesca-r28-17 | Cinema ticket | 16.0 | 1 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Canada |
| pricesca-r28-18 | Ground beef, 1 kg | 16.92 | 2 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-19 | Bottle of wine | 18.72 | 2 | https://www.numbeo.com/cost-of-living/country_result.jsp?country=Canada |
| pricesca-r28-20 | Canadian War Museum | 23.0 | 3 | https://www.warmuseum.ca/visit/admission/ |
| pricesca-r28-21 | Canadian Museum of Nature | 26.0 | 3 | https://nature.ca/visit/admission/ |
| pricesca-r28-22 | Striploin steak, 1 kg | 35.74 | 3 | https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501 |
| pricesca-r28-23 | Butchart Gardens | 41.0 | 2 | https://butchartgardens.com/hours-rates/ |
| pricesca-r28-24 | Roots sweatpants | 88.0 | 2 | https://www.roots.com/ca/en/gender-free-sweatpants/ |
| pricesca-r28-25 | Tilley hat | 99.0 | 2 | https://ca.tilley.com/products/t3-classic |
| pricesca-r28-26 | Herschel backpack | 160.0 | 2 | https://herschel.ca/products/herschel-little-america-backpack |
| pricesca-r28-27 | Bauer hockey stick | 369.99 | 3 | https://www.bauer.com/products/bauer-vapor-flylite-grip-stick-senior |

**Prices to note:**
- **15 grocery tiles are Statistics Canada's official national averages for September 2026** (table 18-10-0245-01). The table was last updated 4 Nov 2026.
- **Numbeo, November 2026:** cappuccino, taxi flag drop, cinema ticket and wine.
- **Big Mac** is The Economist's July 2026 local price. It ruled out a Numbeo pint ($8.00, 2% away).
- **Full price during the November sales:** Roots ($88 → $61.60), Tilley ($99 → $79.20, from the Canadian store ca.tilley.com) and Herschel ($160 → $63.99).
- **Butchart Gardens ($41)** is the Christmas-season price for 1 Dec 2026 to 6 Jan 2027, tax included. November's $28.60 would sit 1.4% from the kept Effigy ($29).
- **Halifax Transit ($3.00) is kept**, so five city transit fares fall between $2.85 and $4.00. You may want to drop it.
- **No luxury car.** The Porsche, Ford, Toyota, Honda and Tesla Canada pages show no readable price.

## Pictures: English Wikipedia article for every tile

The article's subject is the thing itself or its closest stand-in. Generic groceries point at the food article, for example "Eggs as food" or "Milk bag". No two tiles in a deck share an article: Phillip Island's two tiles use "Koala" and "Little penguin", and the Uluru dinner uses "Yulara, Northern Territory" so it doesn't repeat the park pass. Montbell has no English article; its `factSource` is the Japanese one.

```json
{
 "pricesjp": {
  "pricesjp-r28-1": "Umaibō",
  "pricesjp-r28-2": "Conveyor belt sushi",
  "pricesjp-r28-3": "7-Eleven",
  "pricesjp-r28-4": "Tokyo Metro",
  "pricesjp-4": "Mister Donut",
  "pricesjp-r28-5": "Lawson (store)",
  "pricesjp-6": "FamilyMart",
  "pricesjp-r28-6": "Cup Noodles",
  "pricesjp-r28-7": "Kōtoku-in",
  "pricesjp-7": "Kenroku-en",
  "pricesjp-8": "KFC",
  "pricesjp-10": "McDonald's Japan",
  "pricesjp-r28-8": "Starbucks",
  "pricesjp-12": "Bento",
  "pricesjp-13": "Gyūdon",
  "pricesjp-14": "Sentō",
  "pricesjp-r28-9": "Takoyaki",
  "pricesjp-r28-10": "Tōdai-ji",
  "pricesjp-r28-11": "Shiroi Koibito",
  "pricesjp-r28-12": "Akafuku",
  "pricesjp-15": "Ghibli Museum",
  "pricesjp-r28-13": "Tokyo Banana",
  "pricesjp-17": "Nijō Castle",
  "pricesjp-18": "Tokyo Tower",
  "pricesjp-r28-14": "Nikkō Tōshō-gū",
  "pricesjp-r28-15": "Tokyo Skytree",
  "pricesjp-r28-16": "Okinawa Churaumi Aquarium",
  "pricesjp-19": "Himeji Castle",
  "pricesjp-r28-17": "Koshihikari",
  "pricesjp-22": "AirTag",
  "pricesjp-r28-18": "Hashima Island",
  "pricesjp-23": "Hakone Tozan Line",
  "pricesjp-r28-19": "Uniqlo",
  "pricesjp-r28-20": "Japan national football team",
  "pricesjp-r28-21": "Tōkaidō Shinkansen",
  "pricesjp-r28-22": "Mont-bell",
  "pricesjp-31": "AirPods Pro",
  "pricesjp-32": "Japan Rail Pass",
  "pricesjp-33": "PlayStation 5",
  "pricesjp-34": "Nintendo Switch 2",
  "pricesjp-36": "Apple Watch",
  "pricesjp-37": "Randoseru",
  "pricesjp-r28-23": "Electric bicycle",
  "pricesjp-42": "iPhone 17",
  "pricesjp-44": "Honda Super Cub",
  "pricesjp-r28-24": "Kawasaki Ninja 400",
  "pricesjp-46": "Grand Seiko",
  "pricesjp-r28-25": "Daihatsu Tanto",
  "pricesjp-50": "Honda N-Box",
  "pricesjp-51": "Suzuki Jimny",
  "pricesjp-r28-26": "Nissan Note",
  "pricesjp-r28-27": "Toyota Prius",
  "pricesjp-53": "Mazda MX-5",
  "pricesjp-57": "Lexus RX",
  "pricesjp-r28-28": "Porsche 911"
 },
 "pricesau": {
  "pricesau-1": "Translink (Queensland)",
  "pricesau-r28-1": "Milk",
  "pricesau-r28-2": "Light rail in Sydney",
  "pricesau-7": "Transperth",
  "pricesau-r28-3": "White bread",
  "pricesau-r28-4": "Sydney Trains",
  "pricesau-r28-5": "Taxicab",
  "pricesau-r28-6": "Granny Smith",
  "pricesau-r28-7": "Cappuccino",
  "pricesau-r28-8": "Eggs as food",
  "pricesau-r28-9": "Big Mac",
  "pricesau-r28-10": "Manly ferry service",
  "pricesau-r28-11": "Beer in Australia",
  "pricesau-r28-12": "Chicken as food",
  "pricesau-19": "Koala",
  "pricesau-r28-13": "Haigh's Chocolates",
  "pricesau-r28-14": "Australian wine",
  "pricesau-r28-15": "KeepCup",
  "pricesau-23": "Melbourne Cricket Ground",
  "pricesau-r28-16": "Sydney Tower",
  "pricesau-26": "Little penguin",
  "pricesau-27": "Uluru-Kata Tjuta National Park",
  "pricesau-28": "Kakadu National Park",
  "pricesau-r28-17": "Sea Life Sydney Aquarium",
  "pricesau-29": "Sydney Opera House",
  "pricesau-30": "Port Arthur, Tasmania",
  "pricesau-31": "Taronga Zoo Sydney",
  "pricesau-32": "Australian Reptile Park",
  "pricesau-34": "Scenic World",
  "pricesau-35": "Sovereign Hill",
  "pricesau-36": "Australia Zoo",
  "pricesau-37": "Kuranda Scenic Railway",
  "pricesau-r28-18": "Australia national cricket team",
  "pricesau-r28-19": "New South Wales rugby league team",
  "pricesau-r28-20": "Blundstone Footwear",
  "pricesau-r28-21": "Yulara, Northern Territory",
  "pricesau-45": "Akubra",
  "pricesau-r28-22": "AirPods Pro",
  "pricesau-47": "Apple TV",
  "pricesau-r28-23": "Driza-Bone",
  "pricesau-48": "Apple Watch",
  "pricesau-r28-24": "R. M. Williams (company)",
  "pricesau-49": "iPad",
  "pricesau-r28-25": "Nintendo Switch 2",
  "pricesau-r28-26": "Rip Curl",
  "pricesau-r28-27": "Breville",
  "pricesau-51": "iPhone 17",
  "pricesau-r28-28": "Thermomix",
  "pricesau-r28-29": "Omega Speedmaster",
  "pricesau-54": "Mazda CX-5",
  "pricesau-r28-30": "GWM Cannon"
 },
 "pricesca": {
  "pricesca-r28-1": "Avocado",
  "pricesca-r28-2": "Banana",
  "pricesca-r28-3": "Redpath Sugar",
  "pricesca-5": "SkyTrain (Vancouver)",
  "pricesca-6": "Halifax Transit",
  "pricesca-7": "Toronto subway",
  "pricesca-r28-4": "White bread",
  "pricesca-9": "Montreal Metro",
  "pricesca-10": "CTrain",
  "pricesca-r28-5": "Taxicab",
  "pricesca-r28-6": "Eggs as food",
  "pricesca-r28-7": "Cappuccino",
  "pricesca-r28-8": "Butter",
  "pricesca-r28-9": "Peanut butter",
  "pricesca-r28-10": "Bacon",
  "pricesca-r28-11": "Milk bag",
  "pricesca-r28-12": "Chicken as food",
  "pricesca-r28-13": "Big Mac",
  "pricesca-r28-14": "Coffee bean",
  "pricesca-13": "Green Gables",
  "pricesca-r28-15": "Olive oil",
  "pricesca-16": "Banff National Park",
  "pricesca-17": "Lake Louise, Alberta",
  "pricesca-r28-16": "Laura Secord Chocolates",
  "pricesca-r28-17": "Cineplex Entertainment",
  "pricesca-r28-18": "Ground beef",
  "pricesca-r28-19": "Canadian wine",
  "pricesca-21": "Banff Upper Hot Springs",
  "pricesca-23": "Halifax Citadel National Historic Site",
  "pricesca-r28-20": "Canadian War Museum",
  "pricesca-25": "Canadian Museum of History",
  "pricesca-r28-21": "Canadian Museum of Nature",
  "pricesca-26": "Bonhomme Carnaval",
  "pricesca-r28-22": "Strip steak",
  "pricesca-r28-23": "Butchart Gardens",
  "pricesca-29": "CN Tower",
  "pricesca-r28-24": "Roots Canada",
  "pricesca-r28-25": "Tilley Endurables",
  "pricesca-41": "Two Jack Lake",
  "pricesca-r28-26": "Herschel Supply Co.",
  "pricesca-r28-27": "Bauer Hockey",
  "pricesca-45": "Apple Watch",
  "pricesca-47": "Nintendo Switch 2",
  "pricesca-49": "iPhone 17",
  "pricesca-53": "Canada Goose (clothing)",
  "pricesca-56": "Sea-Doo",
  "pricesca-57": "Ski-Doo",
  "pricesca-59": "Chrysler Grand Caravan"
 }
}
```
