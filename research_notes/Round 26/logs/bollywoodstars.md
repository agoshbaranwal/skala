# bollywoodstars, Round 26

## What changed and why
- Every count re-read on 26 Nov 2026 from each star's own Instagram profile, one source, one day. Before: one sacnilk snapshot of 7 Aug 2026 with no date on the sheet.
- Scope added: "Instagram, 26 Nov 2026".
- `gap: 0.03`. Pairs closer than 3% (Shraddha 92.7M and Priyanka 92.5M; Hrithik 48.7M, Shah Rukh 48.4M and Ranveer 47.7M; Kajol and Keerthy; Madhuri and Samantha...) are never dealt in one game. That ends the coin flips the audit found without dropping big names.
- Renamed "Indian film stars on Instagram" (the audit's fix). Allu Arjun, Prabhas, Yash, Vijay Deverakonda, Keerthy Suresh, Dulquer Salmaan, Sai Pallavi, Suriya and Nani are Telugu, Tamil, Kannada or Malayalam stars, so "Bollywood" was wrong for them. The id stays `bollywoodstars` and the pack stays `bollywood`. The new name needs its translations.
- Instagram shows 3 significant figures (48.7M), so every value changed from sacnilk's exact counts and every card has a new id.
- The same accounts now read the same as in the followers deck (Alia 85.0M, Priyanka 92.5M, Hrithik 48.7M in both), which the audit also asked for.
- India ratings: Shraddha Kapoor and Rashmika Mandanna were known 1 but rated 2 for India; now 1 (both top stars after Stree 2, Pushpa and Animal).

## Card ids
- New value, so a new id (label, detail and fact unchanged): 1→51, 2→52, 3→53, 4→54, 5→55, 6→56, 7→57, 8→58, 9→59, 10→60, 11→61, 12→62, 13→63, 14→64, 15→65, 16→66, 17→67, 18→68, 19→69, 20→70, 22→71, 23→72, 26→73, 27→74, 28→75, 29→76, 30→77, 31→78, 32→79, 33→80, 34→81, 35→82, 36→83, 37→84, 39→85, 40→86, 41→87, 42→88, 43→89, 44→90, 45→91, 47→92, 48→93, 50→94 (each `bollywoodstars-n`).
- Changed besides the value: -51 Shraddha and -69 Rashmika, India rating 2→1.
- Removed (6):
  - -21 Jacqueline Fernandez: her profile showed no count on three tries.
  - -46 Bhumi Pednekar: the handle now shows another account, with 850 followers.
  - -24 Kartik Aaryan and -25 Shahid Kapoor: both 47.7M, the same as Ranveer Singh, who stays.
  - -38 Rakul Preet Singh: 23.5M, the same as Shruti Haasan.
  - -49 Aditi Rao Hydari: 11.0M, the same as John Abraham.
- New cards: none (fan deck).

## Unsure
- The deck now has 44 cards with exactly 11 rated 3, the minimum for a theme of that size. Dropping another obscure card would fail the checker.
- 16 neighbouring pairs are under 3% apart. The gap keeps each pair out of the same game; on later days some will swap on Instagram, and the scope gives the date.

Checker: `ok bollywoodstars 44 cards 9.2M to 92.7M`. kr check: all 44 cards fine. Rated 1: India 20, Europe 0, US 0 (an India pack). Known 1/2/3: 20/13/11.
