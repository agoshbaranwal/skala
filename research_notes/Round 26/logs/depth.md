# depth: Depth (Round 26)

## What changed and why
- Scope "How far down it goes, at its deepest", to fit the records (Streeter's dive, Alvin, Jiaolong) as the audit asked.
- The four named deeps now carry the name of their sea or ocean: Mediterranean Sea (was Calypso Deep), Arctic Ocean (Molloy Deep), Caribbean Sea (Cayman Trough) and Atlantic Ocean (Puerto Rico Trench).
  - Same value and id; the source is now the sea's or ocean's page, which gives the same deepest point.
  - The Mediterranean's fact was changed so it doesn't repeat the Area deck's.
- Great Bath 2 → 2.4 and Mývatn 5 → 4.5, as their pages give them (new ids). Lake Tai removed: about 2.6 m, a coin flip with the Great Bath.
- Veryovkina's detail no longer says "the deepest known cave": its page now calls it the second deepest, after Krubera.
- Lake Erie and Lake Superior lost their "shallowest" and "largest" details: the deck now holds all five Great Lakes.
- known corrected where a tile is famous in one region only (rule: never 1): Lake Erie, Crater Lake and Great Blue Hole 1 → 2, and Kola Superdeep Borehole 1 → 3 (rated 3 everywhere).
- Facts were added to every tile that had none.
- New for India:
  - Indian Ocean (7,290 m, Sunda Trench), Suez Canal (24), Dal Lake (6), Rani ki Vav (28) and Howrah Metro station (34).
  - Kolar Gold Fields (3,217 m, from List of deepest mines; its own page gives no depth).
- New for Europe: Lake Constance, Königssee, Lake Garda, Lake Como, Black Sea, North Sea (700, infobox) and Hampstead Tube station (58.5 m, the deepest platforms on the Underground).
- New for the US: Lake Tahoe, Lake Michigan, Lake Ontario and Lake Huron.
- Left out:
  - Arabian Sea (4,652 against 5,395 on one page), Gulf of Mexico (a range of 3,750 to 4,384) and Chesapeake Bay (ties St Patrick's Well at 53).
  - Chilika (its depth changes with the season), Loktak (2% from Mývatn), Carlsbad Caverns (no depth for the cave) and Hornindalsvatnet (crowded beside Toba and Tahoe).

## Card ids
- New: depth-61 (replaces depth-1), depth-62 (replaces depth-3), depth-63, depth-64, depth-65, depth-66, depth-67, depth-68, depth-69, depth-70, depth-71, depth-72, depth-73, depth-74, depth-75, depth-76, depth-77, depth-78, depth-79
- Changed (same id): depth-4 (fact), depth-5 (fact), depth-6 (fact), depth-7 (fact), depth-8 (fact), depth-9 (fact), depth-10 (fact), depth-11 (detail, known), depth-13 (fact), depth-14 (fact), depth-15 (fact), depth-16 (known), depth-18 (fact), depth-19 (fact), depth-20 (fact), depth-23 (fact), depth-24 (fact), depth-26 (fact), depth-27 (detail), depth-29 (fact), depth-30 (fact), depth-31 (known), depth-32 (fact), depth-35 (fact), depth-36 (fact), depth-37 (fact), depth-39 (fact), depth-42 (fact), depth-43 (fact, detail), depth-44 (fact), depth-45 (fact), depth-46 (fact), depth-47 (fact), depth-48 (fact), depth-50 (fact, label, detail, source, known, kr, fact, factSource, as), depth-51 (fact, label, detail, source, known, kr, factSource, as), depth-52 (fact), depth-53 (fact), depth-54 (fact), depth-55 (fact, label, detail, source, known, kr, factSource, as), depth-56 (fact, label, detail, source, known, kr, factSource, as), depth-57 (fact), depth-58 (fact), depth-60 (known)
- Removed: depth-1, depth-2, depth-3

## Unsure
- I kept the ids for the four relabelled oceans and seas, because they measure the same point with the same value. If you count this as a change of meaning, give them new ids.
- Rated 1 for India: 10, short of 20 (it was 4). Few depths are household names in India. Europe has 17 (was 8) and the US 14 (was 5).
- North Sea: the infobox says 700 m, the text 725 m (the Norwegian Trench); kept 700. Lake Constance is 251 or 252 m; Rani ki Vav 28, 23 or 30 m (its stepwell, its tank and its well); Howrah 34 m (a news headline says 30 m).
- Lake Huron (229) against Loch Ness (230), and Lake Tahoe (501) against Lake Toba (505): each pair is under 1% apart, so the game never deals them together.

Checker: `check-decks.mjs --facts` reports ok. The python3 check found every card has kr with in/eu/us in 1..3.
