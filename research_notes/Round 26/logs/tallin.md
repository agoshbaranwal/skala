# tallin: How tall: India (new deck, only: in)

57 cards, 15 m (Hawa Mahal) to 399 m (Barehipani Falls). Checker: ok with --facts, no complaints. Python check: every
card has kr in/eu/us in 1..3, known = kr.in. Ratings: 21 rated 1, 38 rated 1 or 2, 19 rated 3. Every value was read this
session on the pinned Wikipedia revision in its source (revision ids checked against the Wikipedia API).

## What I did and why
- One basis per kind, scope "Statues minus base; dams from foundation": buildings, monuments and towers to their top
  (skyscrapers by architectural height, TV towers to the tip), bridges to the top of their towers, waterfalls by total
  drop, statues without their base, dams from the foundation.
- Statue of Unity 182 m (240 m with base) and Thiruvalluvar 29 m (statue alone, not the 40.6 m total).
- Dams: Sardar Sarovar 163 m (its foundation height, not the infobox's 138.68 m).
- `gap` 0.04: waterfall and some dam heights are rough, and pages differ from themselves by up to 3.6% (Howrah Bridge
  82/85 m, Dudhsagar 310/320 m, Srisailam 145/143 m). The Taj Mahal and Qutb Minar pair is kept but never dealt together.
- `as` given where English needs "the"; `calc` says which of two figures on a page was used.
- Left out: Kunchikal Falls (455 m infobox vs 183 m in the text); Charminar (56 m on Wikipedia, 48.7 m on Incredible
  India); Gol Gumbaz (60.5 m vs 210 ft); KRS (39.8 vs 42.62 m), Vidhana Soudha (46 vs 53.34 m), Mettur (37 vs 65 m),
  Shivanasamudra (91 vs 98 m), Duduma (157 vs 175 m); Chenab and Anji bridges (deck height above the river, not the
  structure); The 42 and Palais Royale (top or tip unclear); Vidyasagar Setu (shows 128 m, like Bandra–Worli);
  Vijaya Stambha (its page says it is dedicated to Vishnu); temples, devotional statues, the Lion Capital, Iron Pillar
  and Buland Darwaza (gate of a working mosque).

## Card ids
- New: tallin-1 to tallin-57. Changed: none. Removed: none.

## Unsure
- Most dam pages give one height without saying from where. I took it as the usual Indian register figure (above the
  lowest foundation). The register PDF was over 10 MB, too big to read.
- Victoria Memorial 56 m: the page doesn't say whether this includes the 4.9 m angel on top.
- Hawa Mahal is "about 50 feet"; the Delhi sundial is 70 ft on its page, converted to 21.3 m (calc).
- Rated 1 for India: Jog Falls, Humayun's Tomb, both Jantar Mantar sundials, Bandra–Worli, Hirakud and Antilia. These
  are close calls, and without them the deck has fewer than 20 rated 1. Rated 1 or 2 is exactly 38.
- Facts that repeat a page's claim: Srisailam "second-largest hydro plant", Rihand "largest man-made lake".
