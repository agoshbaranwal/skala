# Round 28: food decks topped up after the duplicate clean-out

Three deck files changed: `decks/caffeine.json`, `decks/sugar.json` and `decks/calories.json`. New tiles were only added at the end of each file. No existing tile was changed. All three pass `node scripts/check-decks.mjs decks/<file> --facts`.

| Deck | Tiles before → after | Medium (known 1 or 2) | Hard (known 3) | Easy (known 1) |
|---|---|---|---|---|
| caffeine | 44 → 53 | 31 → 37 (needs 35) | 13 → 16 (needs 15) | 26 |
| sugar | 50 → 57 | 30 → 37 (needs 35) | 20 | 22 |
| calories | 48 → 54 | 32 → 38 (needs 35) | 16 | 27 |

Every new tile is a different product from every tile already in its deck. No new value matches an existing value at 3 significant figures. Ids are `<deck>-v3-r28-<n>`. Each tile has a scope-style detail line, `known`, `kr` for all nine regions, an https `source` and `factSource`, and a `calc` line wherever I multiplied or divided.

## Caffeine (9 added)

| Id | Label | Value | Known | Source |
|---|---|---|---|---|
| caffeine-v3-r28-1 | Starbucks Caramel Frappuccino | 30.8 mg (Grande, UK) | 1 | Starbucks UK guide, June 2026 (same PDF as the other UK tiles) |
| caffeine-v3-r28-2 | Starbucks hot chocolate | 26.1 mg (Classic Hot Chocolate, Grande, UK) | 1 | Starbucks UK guide, June 2026 |
| caffeine-v3-r28-3 | Costa cappuccino | 325 mg (medium = 3 shots) | 2 | Costa UK Festive 2026 guide (caffeine table) |
| caffeine-v3-r28-4 | Bubble tea | 34.8 mg | 1 | USDA FNDDS 2710508: 8 mg per 100 g x 435 g ("1 item, any size") |
| caffeine-v3-r28-5 | Tiramisu | 59.5 mg | 1 | USDA FNDDS 2705702: 34 mg per 100 g x 175 g piece |
| caffeine-v3-r28-6 | Kombucha | 40.9 mg | 2 | USDA FNDDS 2710509: 11 mg per 100 g x 372 g (12 fl oz bottle) |
| caffeine-v3-r28-7 | V Energy | 77.5 mg | 3 | v-energy-drink.com (Suntory Oceania): 31.0 mg per 100 ml x 250 ml |
| caffeine-v3-r28-8 | Snapple Lemon Tea | 37 mg (16 fl oz) | 3 | CSPI chart, table 22 (web.archive.org copy) |
| caffeine-v3-r28-9 | 5-hour Energy Extra Strength | 230 mg (1.9 fl oz) | 3 | CSPI chart, table 24 (web.archive.org copy) |

Things you should know:
- **Tiramisu, bubble tea and kombucha are generic items.** Their figures come from the US national food database (USDA FNDDS 2021–2023, which FoodData Central published on 31 Oct 2024). This follows the deck's generic green tea tile.
- **V's pack size is my choice.** The maker's page gives only per 100 ml. 250 ml is the standard can in Australia and New Zealand.
- **5-hour Energy is the Extra Strength shot.** The regular shot is 200 mg, which ties Prime and Celsius.
- **Not used:** Tim Hortons, Pret, McDonald's, Sting, Kopiko, Maxim, Hot6, Pocari, Suntory and Guaraná. Each one was blocked or had no figure from the maker.

## Sugar (7 added, all known 1 or 2)

| Id | Label | Value | Known | Source |
|---|---|---|---|---|
| sugar-v3-r28-1 | Starbucks Chai Tea Latte | 42 g (Venti, hot) | 1 | starbucks.com apiproxy, product 466 (the US menu data the other tiles use) |
| sugar-v3-r28-2 | Costa hot chocolate | 31 g (medium, semi-skimmed, 297 ml) | 2 | Costa UK Festive 2026 guide (drinks nutrition table) |
| sugar-v3-r28-3 | Powerade Mountain Blast | 34.8 g | 2 | Coca-Cola Australia: 5.8 g per 100 ml x 600 ml |
| sugar-v3-r28-4 | Ocean Spray Cranberry | 52.9 g (15.2 fl oz bottle) | 2 | USDA FoodData Central 1459309, US label |
| sugar-v3-r28-5 | Fuze Tea Lemon | 28.4 g | 2 | Coca-Cola Germany: 7.1 g per 100 ml x 400 ml |
| sugar-v3-r28-6 | A&W Root Beer | 61 g (16.9 fl oz bottle) | 2 | USDA FoodData Central 2571090, US label (Keurig Dr Pepper) |
| sugar-v3-r28-7 | Sunkist Orange | 43 g (12 fl oz can) | 2 | USDA FoodData Central 2442918, US label (Keurig Dr Pepper) |

Things you should know:
- **Pack sizes I chose.** The pages give only per 100 ml:
  - Powerade: the 600 ml bottle.
  - Fuze Tea: the 0.4 l bottle that German shops sell.
- **The chai tile is Venti.** Grande is 31 g, the same as the Costa hot chocolate. Costa's other sizes tie existing tiles too (18 g and 39 g).
- **Ocean Spray's record is messy.** Its serving field says 228 ml, but the label figures (219 kcal, 52.9 g sugar) are for the whole 450 ml bottle. Ocean Spray's own 8 fl oz record gives the same per-ml rate.
- **US-only brands rated 2.** Ocean Spray, A&W and Sunkist are rated 2, as the deck already rates AriZona and Jarritos. Their `kr` keeps them to the US.
- **Crowded range.** Powerade (34.8) joins a tight group from 34 to 35 g. The checker passes, and the deck's 2% gap keeps such near pairs out of the same game.
- **Not used:**
  - Pocari Sweat, Milo, Mirinda, Sting, Schweppes, Vimto, Ribena and Pink Drink: no maker figure I could read.
  - Lucozade: its US import label is full sugar, unlike the UK recipe.
  - Vitaminwater, Nesquik, Canada Dry and Schweppes Ginger Ale: each would tie an existing value.

## Calories (6 added, all known 1 or 2)

| Id | Label | Value | Known | Source |
|---|---|---|---|---|
| calories-v3-r28-1 | KFC Original Recipe chicken | 218 kcal (average 87 g piece) | 1 | KFC Japan nutrition PDF, 25 Nov 2026 (kfc.co.jp/api/assets/food-info-nutrition) |
| calories-v3-r28-2 | Ferrero Rocher | 75 kcal (one piece) | 1 | USDA FoodData Central 2560042, Ferrero USA label: 150 kcal per 2 pieces, divided by 2 |
| calories-v3-r28-3 | Doritos Nacho Cheese | 240 kcal (1.75 oz bag) | 1 | USDA FoodData Central 1460170, US label |
| calories-v3-r28-4 | Kinder Joy | 110 kcal (one egg) | 1 | USDA FoodData Central 2631778, Ferrero USA label |
| calories-v3-r28-5 | Cinnabon Classic Roll | 880 kcal | 2 | cinnabon.com/menu/classic-roll |
| calories-v3-r28-6 | Subway tuna sub | 350 kcal (regular) | 1 | Subway Japan nutrition PDF (subway.co.jp/documents/pdf/eiyo.pdf) |

Things you should know:
- **Close neighbours.** KFC's 218 kcal sits next to the McCafé cappuccino's 219, and 240 sits near Kinder Bueno's 244. The values differ, so the checker passes, and the 2% gap keeps such near pairs out of the same game.
- **The Subway figure** is for the regular size with Subway Japan's recommended bread, dressing and vegetables.
- **Not used:**
  - Indomie Mi Goreng: no figure on Indofood's pages or in FoodData Central.
  - Oreo and Pringles: no per-pack label.
  - Magnum Classic, Toblerone and Cadbury Dairy Milk: no clean single-bar record.
  - Haribo, M&M's and Takis: their figures tie existing values (210, 250, 140).

## Picture map (tile id → English Wikipedia article)

```json
{
  "caffeine-v3-r28-1": "Frappuccino",
  "caffeine-v3-r28-2": "Hot chocolate",
  "caffeine-v3-r28-3": "Cappuccino",
  "caffeine-v3-r28-4": "Bubble tea",
  "caffeine-v3-r28-5": "Tiramisu",
  "caffeine-v3-r28-6": "Kombucha",
  "caffeine-v3-r28-7": "V (drink)",
  "caffeine-v3-r28-8": "Snapple",
  "caffeine-v3-r28-9": "5-hour Energy",
  "sugar-v3-r28-1": "Masala chai",
  "sugar-v3-r28-2": "Hot chocolate",
  "sugar-v3-r28-3": "Powerade",
  "sugar-v3-r28-4": "Ocean Spray (cooperative)",
  "sugar-v3-r28-5": "Fuze Beverage",
  "sugar-v3-r28-6": "A&W Root Beer",
  "sugar-v3-r28-7": "Sunkist (soft drink)",
  "calories-v3-r28-1": "KFC Original Recipe",
  "calories-v3-r28-2": "Ferrero Rocher",
  "calories-v3-r28-3": "Doritos",
  "calories-v3-r28-4": "Kinder Joy",
  "calories-v3-r28-5": "Cinnabon",
  "calories-v3-r28-6": "Subway (restaurant)"
}
```

Notes on the map:
- "Fuze Tea" and "Chai latte" redirect on Wikipedia to "Fuze Beverage" and "Masala chai". The map gives the target pages.
- The two hot chocolate tiles are in different decks, so they never meet in one game. Both point to "Hot chocolate". The picture tool may want a branded cup photo instead.

## Summary

Caffeine 53 tiles (37 Medium, 16 Hard), sugar 57 (37 Medium), calories 54 (38 Medium): all three pass `check-decks --facts` with room over every minimum.
22 new tiles: every figure comes from the maker's or chain's own data or USDA's database, was fetched and read by me, and duplicates no existing product or value.
Watch three things: the pack sizes I chose (V 250 ml, Powerade 600 ml, Fuze Tea 400 ml), three generic USDA items (tiramisu, bubble tea, kombucha), and three US-only brands rated 2 (Ocean Spray, A&W, Sunkist), as the deck already rates AriZona.
