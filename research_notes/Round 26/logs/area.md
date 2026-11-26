# area: Area (Round 26)

## What changed and why
- Scope "Countries include their lakes, not sea": the standard total area (land plus inland water); the basis notes are out of the details.
- Manhattan: 87.69 counted the rivers inside the borough line; now its land, 58.68 km² (Manhattan page, 2020 Census). New id.
- Vatican City: 0.44 is the old atlas figure; its own page gives 0.49 and says so. New id.
- Lake Victoria removed: 59,947 on its page against the widely used 68,800 (more than 5% apart), and the order against Sri Lanka depends on which one.
- Paris and Tokyo now name their unit in the label ("City of Paris", "Tokyo Metropolis"), with no basis in the detail; Greater London already did.
- Hong Kong: "land only" dropped from the detail. 1,114 is the list's total (land plus inland water, sea left out), the same basis as the countries.
- Atlantic: "including the seas at its edges" dropped. The audit's "say it for every ocean or none"; no order changes.
- Facts added to all 48 remaining tiles that had none (factSource is the place's own page where the value comes from a list page). Loch Ness got a different fact from the Depth deck's.
- New for India: Rajasthan, Maharashtra, Uttar Pradesh, Kerala, Goa, Delhi (the states table on States and union territories of India). Jammu and Kashmir and Ladakh were left out: their areas are border claims.
- New for Europe: Rügen, Sylt, Lake Constance, Bavaria, Berlin. Texel was left out: 162 km² on its own page and 170 on the European islands list, and it ties Easter Island (163.6).

## Card ids
- New: area-63 (replaces area-1), area-64 (replaces area-8), area-65, area-66, area-67, area-68, area-69, area-70, area-71, area-72, area-73, area-74, area-75
- Changed (same id): area-2 (fact), area-3 (fact), area-5 (fact), area-6 (fact), area-7 (fact), area-9 (label, detail), area-10 (fact), area-11 (fact), area-12 (fact), area-13 (fact), area-14 (fact), area-15 (fact, detail), area-16 (fact), area-17 (label, detail), area-18 (fact), area-19 (fact), area-20 (fact), area-21 (fact), area-22 (fact), area-23 (fact), area-24 (fact), area-25 (fact), area-26 (fact), area-27 (fact), area-28 (fact), area-30 (fact), area-31 (fact), area-32 (fact), area-33 (fact), area-35 (fact), area-36 (fact), area-37 (fact), area-38 (fact), area-39 (fact), area-40 (fact), area-41 (fact), area-42 (fact), area-43 (fact), area-44 (fact), area-45 (fact), area-46 (fact), area-47 (fact), area-48 (fact), area-50 (fact), area-51 (fact), area-53 (fact), area-55 (fact), area-56 (fact), area-59 (fact), area-60 (detail), area-61 (fact)
- Removed: area-1, area-8, area-29

## Unsure
- Sri Lanka 67,240: its list row doesn't add up (land 61,860 plus water 3,750 makes 65,610), and its own page's table says 65,610. That's 2.5%, with no order change.
- 13 list values differ from the place's own page by less than 5% (for example Borneo 723,154 against 748,168, and New Zealand 268,838 against 263,310). I kept them; no order changes.
- Bali 5,413 comes from List of islands by area; the Bali page gives only the province (5,583) or the island without Nusa Penida (5,387).
- Uttar Pradesh: its own page also says 243,286, 1% off the states table's 240,928.
- Ratings are my judgement: Indian states are rated 3 outside India, and Rügen, Sylt and Lake Constance are rated 2 for Europe.

Checker: `check-decks.mjs --facts` reports ok. The python3 check found every card has kr with in/eu/us in 1..3.
