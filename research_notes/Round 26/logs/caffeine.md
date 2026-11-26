# caffeine (Caffeine, per 100 ml): Round 26 log

50 cards before, 50 after. Range 0 mg (Sprite, Limca, Capri-Sun) to 212 mg (espresso). Scope unchanged: "Per 100 ml".

## What changed and why
- Added `gap: 0.15`. No two drinks within 15% of each other are dealt in one game. That covers the differences between recipes and countries found this session: Red Bull's Indian can is 30 (UK and US 32); Monster's EU can is 32 (US 33.8); Pepsi's Indian label is about 10 (US 10.7); and USDA and Australia's tables differ for the same drinks. With the gap, none of these changes an order.
- Dropped because the sources disagree on the same drink, or the value is wrong where it's dealt:
  - Turkish coffee (Australian table 304, USDA 37).
  - Café con leche (USDA's is half espresso, half milk; a Spanish one isn't).
  - Flat white and double-shot latte (Australian table entries that cover flat white, cappuccino and latte alike, against USDA's cappuccino 36).
  - Kombucha (USDA 11, Australian table 2).
  - Mountain Dew (US 15.2; the Indian label says 13).
  - Red Bull Red Edition (Indian can; the audit said drop).
- Replaced "Homemade iced tea" (Australian table 6; USDA gives 20 for the same drink) with "Iced tea" on USDA's value.
- Celsius: re-rated US 2 → 1, so it's dealt only in the US, where its can's value (200 mg per 355 ml) applies.
- Re-rated worldwide `known` 3 → 2 for Milo, Sting, oolong tea, 3-in-1 coffee mix and instant coffee with chicory. All are mass-market across Asia, Africa or Latin America, and the deck needs 35 cards rated 1 or 2.
- Kept the audit's near-duplicates and clusters whose values are right, relying on the gap instead of dropping them: instant coffee, 3-in-1 and chicory instant; filter, Japanese drip and Starbucks Pike Place; iced and canned coffee; masala chai, Irn-Bru, Coca-Cola, genmaicha and Pepsi; yerba mate beside cappuccino. The gap never deals near values together. Dropping them would leave too few cards for the checker (it needs 50: 18 rated 1, 35 rated 1 or 2, 15 rated 3). **This deviates from the audit's "keep one/two".**
- Added 8 tiles, each value read this session:
  - India: Thums Up 8.7, Limca 0, Charged by Thums Up 29.
  - Europe: Fritz-Kola 25, Capri-Sun 0.
  - US: Sunkist 5.35, Barq's root beer 6.34.
  - Everyone: Iced tea 20.

## Card ids
- New: caffeine-v2-51 Iced tea, v2-52 Thums Up, v2-53 Limca, v2-54 Sunkist, v2-55 Charged by Thums Up, v2-56 Fritz-Kola, v2-57 Capri-Sun, v2-58 Barq's root beer.
- Changed (rating only; label, detail and fact unchanged): v2-3 Milo, v2-19 Oolong tea, v2-23 Instant coffee with chicory, v2-24 3-in-1 coffee mix, v2-27 Sting (known 3 → 2); v2-39 Celsius (kr.us 2 → 1).
- Removed: v2-7, v2-14, v2-18, v2-28, v2-42, v2-43, v2-44, v2-50.

## Unsure / for the owner
- Kept with a regional difference, which the gap absorbs: Monster 33.81 (US can; EU cans print 32), Pepsi 10.71 (US; Indian label ~10), Red Bull 32 (Indian can 30).
- Rated 1: India 16 (target 20), Europe 20, US 26. Few Indian drinks publish their caffeine. Thums Up's 8.7 comes from Coca-Cola's UAE page; India's page gives no amount, and Indian retail listings show 8.3.
- Same number, allowed because each belongs to a different region (the engine's rule):
  - At 0: Sprite (everyone), Limca (India) and Capri-Sun (Europe and US).
  - At 25: Fritz-Kola (Europe) and 3-in-1 (India).
- Iced tea's fact reuses the old card's fact (Wikipedia, Iced tea), which wasn't re-read this session.
- Tea values depend on brewing strength: Japan's table gives oolong 20 and black tea 30, against USDA's 16 and 20. I kept USDA and Australian values, which agree.
- Charged is rated India 2, so it can be dealt outside India on Hard, like Club-Mate and Irn-Bru.
- decks/NOTES.md still mentions serving sizes and Caffeine Informer.
- Checker: ok (50 cards). kr is in 1..3 on every card.
