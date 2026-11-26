# preptime (Total time to make): Round 26 log

60 cards before, 51 after. Range 3 min (instant noodles) to 2.01 days (gravlax); it used to run to 34 days.

## What changed and why
- New basis, in the scope: **"Typical recipe, waiting included"**.
  - Each value is one mainstream recipe's stated total, plus any waiting that recipe requires (soaking, rising, chilling, freezing, resting, marinating), counted at its stated minimum. "Overnight" counts as 8 hours.
  - A dish stays only where a recipe on another site gives a total within 1.5×, or where the method itself fixes the time (packet noodles, boiled eggs).
- Added `gap: 0.3`: two tiles less than 30% apart are never dealt together. A recipe running about 20% long or short therefore can't flip an order.
- Removed 41 cards whose time is one recipe's choice, as the audit said, or that failed the second-source check:
  - Fermented, cured and aged: kimchi, sauerkraut, kombucha, hot sauce, dill pickles, preserved lemons, umeboshi, injera, limoncello, pastrami, bacon, sauerbraten.
  - Audit examples: tonkotsu ramen, risotto alla milanese, croissants, tiramisu, pizza, pho.
  - Details that carried the basis: beef stock, zongzi, pernil, feijoada.
  - Failed the check: sourdough (King Arthur 2 h 35 min with a ripe starter, against 14 h), falafel (RecipeTin's 12-hour soak against 24 h), chicken adobo (60 against 120 with marinade).
  - Also variable: baguette, Chinese roast duck, jerk chicken, tres leches, pan de muerto, pavlova, baklava, beef Wellington, bibimbap, laksa, jollof rice, miso soup, tamago kake gohan.
  - Alcohol: mimosa, mojito.
  - Scones made with Australian lemonade (audit).
- Added 15 Indian dishes; India's tiles rated 1 went from 6 to 28. Each was checked on two sites (Indian Healthy Recipes, Hebbar's Kitchen, SBS Food), and all agree within 1.5×.
  - Not added because the two sites disagreed: butter chicken (3.6×), tandoori chicken, khaman dhokla, jalebi, vada pav, sambar and masala chai.
- Added 17 dishes known everywhere, from RecipeTin Eats, King Arthur, Once Upon a Chef, Woks of Life, Daring Gourmet and Nissin.
  - These are mostly dishes whose time comes from the method: noodles, boiled egg, fried rice, mash, omelette, French toast, cookies, muffins, brownies, banana bread, white bread, roast chicken, paella, ratatouille, Spätzle, Black Forest cake and slow-cooker pulled pork.
- Second recipe checked for kept cards:
  - mapo tofu: 35 (Just One Cookbook 30)
  - gyoza: 80 (RecipeTin 65)
  - pierogi: 120 (Natasha's Kitchen 120)
  - moussaka: 140 (RecipeTin 110)
  - dal makhani: 610 (Hebbar 520)
  - dosa: 745 (Hebbar 820)
  - mango lassi: 8 (Hebbar 4)
- Added facts to the 16 kept cards that had none (Wikipedia, each checked against the article). Every new card has a fact.
- Ratings: moussaka Europe 2 → 1. New cards rated honestly. Rated 1: India 28, Europe 20, US 20. By familiarity: 18/18/15.

## Card ids
- New: preptime-61 to preptime-92 (Upma, Poha, Pav bhaji, Gajar ka halwa, Palak paneer, Kheer, Aloo paratha, Samosa, Rasgulla, Gulab jamun, Hyderabadi chicken biryani, Kulfi, Rajma, Chole bhature, Idli, Instant noodles, Hard-boiled egg, Egg fried rice, Mashed potatoes, Spätzle, Blueberry muffins, Brownies, French toast, Omelette, Chocolate chip cookies, Ratatouille, Banana bread, Paella, Roast chicken, White sandwich bread, Black Forest cake, Slow-cooker pulled pork).
- Changed (fact added): preptime-4, 5, 6, 7, 12, 13, 14, 15, 19, 22, 27, 28, 38, 40, 49. Fact added and Europe rating 2 → 1: preptime-23.
- Unchanged: preptime-9, 11, 20.
- Removed: preptime-1, 2, 3, 8, 10, 16, 17, 18, 21, 24, 25, 26, 29, 30, 31, 32, 33, 34, 35, 36, 37, 39, 41, 42, 43, 44, 45, 46, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60.

## Unsure / for the owner
- No second recipe could be read for these: soft-boiled egg, guacamole, Turkish coffee, carbonara, pad Thai, pão de queijo, Spanish tortilla, shakshuka, fish and chips, beef rendang, lamb tagine and gravlax. Several sites blocked fetching: allrecipes, BBC Good Food, Simply Recipes and others.
  - The 16 new non-Indian dishes rest on one recipe each, plus the method.
  - Fish and chips (90, including a potato soak) is the riskiest of these.
- Same number shown, allowed because the tiles' home regions differ:
  - 12 min: Turkish coffee, French toast
  - 20 min: upma, carbonara, hard-boiled egg
  - 25 min: poha, egg fried rice
  - 30 min: pav bhaji, pad Thai, mashed potatoes
  - 35 min: mapo tofu, Spätzle
  - 40 min: pão de queijo, gajar ka halwa, brownies
  - 45 min: palak paneer, Spanish tortilla
  - 1 hr 20 min: samosa, gyoza
  - 2 hr: rasgulla, pierogi, roast chicken
  - Some homes overlap (e.g. carbonara [eu] and hard-boiled egg [in,eu,us]). The game never deals two tiles with the same number together, but drop one of each pair if you want strict one-number-per-tile.
- Hyderabadi biryani: two sources give 230 and 250, but a third (cookwithkushi.com) gives 120.
- Many details from Round 25 still hint at a long time ("slow-cooked", "from fermented batter", "soaked and slow-cooked"). I left them unchanged.
- Not added from the Europe notes, because recipes disagree or no second source was readable: Brezel, apple strudel, Stollen, Lebkuchen, Rouladen, Flammkuchen, Kaiserschmarrn (optional 4-hour raisin soak), Yorkshire pudding and poffertjes.
- The new scope needs translations. decks/NOTES.md's Prep time note is out of date.
- Checker: ok (51 cards). kr is in 1..3 on every card.
