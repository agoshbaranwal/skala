# calories (Calories): Round 26 log

61 cards before, 58 after. Range 0.3 kcal (diet cola) to 884 kcal (olive oil).

## What changed and why
- Scope "Per 100 g" → "Per 100 g or 100 ml", because the drinks are per 100 ml (audit).
- Added `gap: 0.05`, because brands and recipes vary by more than 5%. Near pairs that remain are never dealt together: crisps 532 and Nutella 539; almonds 579, peanut butter 589 and dark chocolate 598.
- Removed one card from most of the audit's near-ties:
  - McDonald's fries (varies by country, and ties Amul's paneer at 323; paneer stays).
  - Ghee (≈ olive oil; both near 900 on labels).
  - Tahini (≈ dark chocolate and peanut butter).
  - Beef jerky (brands run 250 to 410).
  - Big Mac (differs by country).
  - Samosa (one dish has no single value: 310 to 577 by recipe, India notes §1.18).
- Graham crackers' detail no longer mentions s'mores: "Sweet whole wheat crackers from the US".
- Added regional drinks, each value read on the label page this session:
  - India: Limca 44 and Maaza 63 (Coca-Cola India).
  - Europe: Fuze Tea peach 29 (Coca-Cola Germany).

## Card ids
- New: calories-v2-62 Limca, v2-63 Maaza, v2-64 Fuze Tea peach.
- Changed: v2-45 Graham crackers (detail only).
- Removed: v2-31 Big Mac, v2-37 Samosa, v2-39 McDonald's fries, v2-44 Beef jerky, v2-55 Tahini, v2-60 Ghee.

## Unsure / for the owner
- Parle-G: the India notes ask for the Indian pack's label instead of a UK shop's (454). Parle's site shows no nutrition table, and BigBasket refuses automated reading, so the card is unchanged.
- Indian packaged foods (Haldiram's, Kurkure, Maggi, Amul, Britannia) and European sweets (Kinder, Milka, Ritter Sport, Leibniz, Biscoff, stroopwafel) weren't added: their pages showed no readable nutrition table this session. The deck already has 39/42/41 cards rated 1 for India, Europe and the US.
- Maaza's fact is the same as on Sugar's Maaza card (Wikipedia).
- decks/NOTES.md still describes per-portion values and a "whole watermelon"; that's out of date. The new scope needs translations.
- Checker: ok (58 cards: 31/12/15 by familiarity). kr is in 1..3 on every card.
