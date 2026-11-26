# Round 28: new Food and drink decks

Five deck files in `decks/`. All pass `node scripts/check-decks.mjs decks/<file> --facts`. I did not touch `decks/index.json`, `src/`, `test/` or `i18n/`.

| Deck | File | Tiles | Rated 1 / 2 / 3 | Range |
|---|---|---|---|---|
| Big Mac prices (new) | `bigmac.json` | 53 | 22 / 16 / 15 | $2.38 to $9.04 |
| Fast food chains (new) | `chains.json` | 52 | 18 / 17 / 17 | 102 to 59,823 |
| Sugar in a drink (replaces `sugar`) | `sugar.json` | 55 | 26 / 9 / 20 | 0 g to 89.4 g |
| Calories (replaces `calories`) | `calories.json` | 54 | 24 / 11 / 19 | 96 to 1,365 kcal |
| Caffeine (replaces `caffeine`) | `caffeine.json` | 53 | 23 / 15 / 15 | 0 to 440 mg |

## Index entries to add or change

```json
{ "id": "bigmac", "name": "Big Mac prices", "group": "Food and drink", "file": "bigmac.json" },
{ "id": "chains", "name": "Fast food chains", "group": "Food and drink", "file": "chains.json" },
{ "id": "sugar", "name": "Sugar in a drink", "group": "Food and drink", "file": "sugar.json" }
```

The `sugar` entry already exists and only its name changes. The `calories` and `caffeine` entries stay as they are.

## What integrating them needs (outside my brief)

- **Translations.** The rebuilt decks use new card ids (`sugar-v3-*`, `calories-v3-*`, `caffeine-v3-*`), so no old translation is attached to a new tile by mistake. Until the tiles are translated, `test/i18n.test.mjs` fails in its "every tile is translated" check for the 12 languages. Their names and scopes changed too: run `node scripts/i18n-todo.mjs --heads sugar,calories,caffeine`. Bigmac and chains are new and get picked up without that flag.
- **Comparison sentences** (`SAY` in `src/ui.js`, then `say` in i18n). Suggested lines:
  - `bigmac: { q: "Where is it pricier?", than: "Pricier than", more: "pricier" }`
  - `chains: { q: "Which has more restaurants?", than: "More restaurants than", the: "restaurants" }`
- **Art.** `src/art.js` has no colours or pattern for `bigmac` or `chains` yet.
- **`test/final.py` line 3596** still expects the old scope lines ("Per 100 ml", "Per 100 g or 100 ml"). The new scopes are:
  - sugar: "Grams in one can, bottle or cup as sold, from its label"
  - calories: "One item or pack as sold, from the chain's own figures"
  - caffeine: "Milligrams in one cup, can or bottle as sold"
- **`since`.** Both new decks carry `"since": "2026-12-03"` as a placeholder, so they can't change a Today's puzzle that has already been played. Set it to the day they ship. Both also carry `"added": "2026-11-27"`.
- **Checked with the decks indexed.** I added both decks to `decks/index.json` for a moment, then put it back with git. With them in, `scripts/build.mjs` ran cleanly. The engine, copy and preview tests passed, and `check-decks` passed all 132 decks. The i18n test fails only on the untranslated tiles. Build output (`dist/`, `index.html`, `sw.js`, `credits.html`, `api/names.json`) was also put back.
- **Ratings.** As the old decks did, `known` rates a tile worldwide, so tiles known in one place only are rated 3. `kr` gives every tile all nine regions. A tile rated 1 in one region and 3 in another isn't dealt in the second, so each region gets mostly its own tiles.

## Big Mac prices (`bigmac`)

- **Source:** The Economist's Big Mac index, July 2026 raw index (`big-mac-raw-index.csv`, 2026-07-01 rows, `dollar_price`, rounded to cents). The repository is MIT-licensed, so commercial use is fine.
- **Countries:** 53 of its 54. Poland is left out because it shows the same $6.22 as the US.
- **Exchange rates:** prices are converted at the rates The Economist used. For Argentina, Lebanon and Venezuela that means their rate, not any other rate in use there.
- **India:** the tile prices the Chicken Maharaja Mac, the index's stand-in for India, where McDonald's sells no beef.
- **Facts:** each fact gives either the local price from the same file, or a McDonald's first-opening or restaurant count from Wikipedia's list of countries (counts from McDonald's corporate, 31 Dec 2025).
- **Judgement call:** to reach the 15 Hard tiles, I rated Kuwait, Qatar and Romania 3 worldwide. Indians still rate Kuwait and Qatar 1, and Europeans rate Romania 1.

## Fast food chains (`chains`)

- **Source:** restaurants worldwide at each chain's 2025 year-end, read from filings and results:
  - US filings for McDonald's, Yum!, RBI, Domino's, Wendy's, Papa John's, Chipotle, Wingstop, Krispy Kreme, Shake Shack, CAVA, Sweetgreen, Portillo's, El Pollo Loco, Del Taco and Nathan's.
  - Hong Kong and Nasdaq filings for Mixue, Luckin and Chagee.
  - Company reports for Greggs, Zensho (Sukiya), Yoshinoya, Jollibee (also Compose and Mang Inasal), Guzman y Gomez, Fore, A&W Canada and Dodo.
- **Close to the date, not on it:**
  - Starbucks (28 Sep 2025), Del Taco (28 Sep 2025), Sukiya (31 Mar 2026), Yoshinoya and Hanamaru (end of Feb 2026), Nathan's (29 Mar 2026).
  - Inspire Brands gives only "+" figures for FY2025: Dunkin' 14,200, Baskin-Robbins 7,800, Arby's 3,500, Sonic 3,400 and Jimmy John's 2,800.
  - Dairy Queen is "about 7,800" (Berkshire Hathaway's 2025 report).
  - Five Guys is "close to 2,000" (its own page, 2025).
  - Costa (over 4,000, 2025) and Pret (717, Sep 2025) come from Wikipedia, because neither gives a dated count of its own.
- **Uncertain, please note:**
  - **Subway** is private and dates no count. Its own page says "more than 35,000", so the tile shows 35,000. I kept it because the deck needs it.
  - **Mixue's** 59,823 is its whole group, including its Lucky Cup coffee shops and FULU. The detail line says so.
  - **Chick-fil-A, Whataburger and Culver's** use Technomic's US counts. The last two have no restaurants abroad. Chick-fil-A has a few, so its tile is slightly low.
  - The **Jollibee, Compose and Mang Inasal** figures come from Jollibee's results presentation, which is hosted on a laravel.cloud address.
  - **Kopi Kenangan's** figure is the company's own, quoted by Kontan.
- **Not found with a dated count:** India's own chains (Haldiram's, Café Coffee Day, Wow! Momo, Chaayos), Korea's (Paris Baguette, Lotteria, Mega Coffee, bb.q), Brazil's (Habib's, Bob's, Giraffas), plus Nando's, Telepizza and Hungry Jack's. So India sees only the global chains in this deck.
- **Judgement call:** to reach the 18 Easy tiles, Chick-fil-A and Chipotle are rated 1 worldwide. Their `kr` keeps them US-only.

## Sugar in a drink (`sugar`, replaces the per-100 g deck)

- **Source:** grams in one pack as sold. Pack sizes are in the detail line, and wherever I multiplied a per-100 ml figure up to the pack, the working is in `calc`. Figures come from:
  - Makers' pages: Coca-Cola's India, UK, Indonesia, Brazil, Peru and Australia sites, Red Bull, Yakult UK, Capri-Sun UK, Irn-Bru, Almdudler, Bundaberg and Binggrae.
  - The data behind Starbucks US's menu pages.
  - McDonald's India's nutrition PDF (West and South menu).
  - USDA FoodData Central US labels for US drinks and imported cans: Chilsung Cider, Milkis, Calpis Soda, Orangina, Frooti, Guaraná Antarctica and Jarritos.
- **Pack sizes I chose** (the page gives only per 100 ml or per serving): Inca Kola 500 ml, Oasis 500 ml, Kirks 375 ml, and the UK cans at 330 ml.
- **Left out:**
  - Japanese drinks such as Pocari Sweat, Calpis Water and Mitsuya Cider: Japanese labels give carbohydrate, not sugar.
  - Ramune: two importers' labels say 24 g and 18 g.
- **Same brand, different recipe:** Sprite, Fanta and Dr Pepper each appear in two countries' versions. I kept these pairs on purpose, with the country in the label. India's Fanta has three times the UK's sugar.
- **Uncertain, please note:**
  - Frooti comes from a 2019 US import label by Parle International: 16 g per 100 ml, a little above what shop listings show.
  - The Guaraná Antarctica entry's brand owner is an odd importer name.
- **Equal values, never dealt together:** a few pairs show the same number but belong to different regions, which the engine allows and never deals together: Yakult and Capri-Sun, Fanta UK and Irn-Bru, Chilsung and Frestea, Red Bull and banana milk, Orangina and Frooti.

## Calories (`calories`, replaces the per-100 g deck)

- **Source:** kcal in one item or pack as sold, from each chain's or maker's own page, PDF or label:
  - Chains: McDonald's India (PDF), Japan and Indonesia; Domino's India (Regular, "serves 1"); Yoshinoya; Sukiya; MOS Burger; 7-Eleven Japan; Hungry Jack's; Greggs; Wendy's UK; Tim Hortons UK; Starbucks Switzerland; Krispy Kreme; Chick-fil-A; Taco Bell; In-N-Out; Bob's.
  - Packs and drinks: Arnott's, Four'N Twenty, Kinder UK, Coca-Cola US, Snickers, Red Bull (UAE), and the US labels of Nissin, Pocky, Shin Ramyun and Buldak.
  - Australian figures are kJ divided by 4.184. Bob's Big Bob is its per-100 g label times 7/3.
- **Not reachable** (they blocked automated reading or showed nothing): McDonald's US, UK, Australia and Brazil; Burger King; KFC; Subway; Lay's; Kurkure; Parle-G; Dairy Milk; KitKat; Oreo; Indomie; Jollibee. So the Big Mac tile is Japan's 524 kcal. McDonald's US lists 590.
- **Uncertain, please note:**
  - Maggi's page gives one 75 g serving and no pack size.
  - Haldiram's figure is from the label image on its shop page, for a 200 g pack.
  - 7-Eleven's onigiri page lists the product for Hokkaido only.
- **Equal values, never dealt together:** Sukiya's regular bowl and the Chicken Maharaja Mac are both 695, one for Japan and one for India.

## Caffeine (`caffeine`, replaces the per-100 ml deck)

- **Source:** mg in one serving as sold:
  - Makers: Coca-Cola UK, Philippines, UAE, Japan and India; Red Bull; Irn-Bru; fritz-kola; Celsius; Ito En; Otsuka; Taisho (package insert on PMDA); Extra Joss.
  - Coffee chains: Starbucks UK's June 2026 guide, Starbucks Korea, and Costa UK's Festive 2026 guide.
  - The CSPI caffeine chart, read through web.archive.org copies because cspi.org blocks automated reading (its data dates from March–April 2025).
  - Public bodies: India's ICMR-NIN 2024 dietary guidelines, Japan's agriculture ministry (MAFF) for matcha, USDA for green tea and dark chocolate, and Australia and New Zealand's food standards body (FSANZ) for milk chocolate.
- **Midpoints of ranges** (marked in `calc`): Pepsi 36.5, masala chai 47.5, instant coffee 57.5, yerba mate 60, South Indian filter coffee 100, Nespresso Vertuo 185, Starbucks Venti 440, AriZona 16.5 (scaled from per 12 oz).
- **Sources that disagree:**
  - Brewed coffee: USDA 95 mg and Health Canada 179 mg for the same 8 oz. Both left out. ICMR's filter-coffee range is kept for India.
  - Espresso: kept as two named chains' shots, Starbucks UK 44.6 and Costa 100.
  - The NHS cup of tea (75 mg): left out.
  - Red Bull: international 80 mg is used. India's can is 75, which the fact says.
  - Dark chocolate: USDA's 70–85% bar is much higher than the NHS figure for plain dark chocolate.
  - Krating Daeng: dropped because it ties Red Bull exactly.
- **Weaker sources:**
  - Bacchus-F is from a Korean news article quoting its maker.
  - Club-Mate is from Wikipedia; its maker publishes no number.
  - Thums Up is from the UAE label, because the India page gives no amount.
- **Equal values, never dealt together:** several pairs show the same number for different regions: Irn-Bru and Bacchus 30, Dr Pepper and English Breakfast 41, Lipovitan and Extra Joss 50, yerba mate and Oi Ocha 60, Costa espresso, filter coffee and Club-Mate 100, Starbucks Korea Americano and Guayakí 150, Prime and Celsius 200.
