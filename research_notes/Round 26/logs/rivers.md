# rivers: River length (Round 26)

## What changed and why
- Scope "From source to mouth"; where a length runs through two rivers, both are named in the label (Mississippi–Missouri).
- gap 0.1: sources disagree by 5 to 10%, so the game never deals two rivers closer than 10%.
- I checked every river against List of rivers by length and its own page. Disputed lengths are now fixed:
  - Brahmaputra 3,969 → 3,000, the figure in its own page's lead (its infobox gives 2,880 and 3,080).
  - Ganges–Hooghly 2,704 → Ganges 2,525, the figure on its own page and in Indian textbooks.
  - Krishna 1,290 → 1,400, the figure its page leads with.
  - All three are new ids.
- Removed because sources disagree by more than 5% and the river is little known: Yenisei–Angara–Selenga, Paraná (4,880 counts the Plata estuary), Mackenzie (system, labelled as the main stem), Murray–Darling, Irrawaddy, Zambezi, Kolyma, Dnieper, Pearl, Senegal (51%), Uruguay, Volta, Murrumbidgee, Vistula and Oder (lengths through tributaries), Shannon (280 to 390) and Chao Phraya (main stem only).
- Details that gave the answer away within the deck ("Europe's longest", "Britain's longest", "France's longest") were reworded: Yangtze, Volga, Loire, Po, Severn and Orange. The Han's detail now says "longest tributary", as its page does.
- Amazon: its fact now mentions the 2008 study that puts it ahead of the Nile. Mississippi–Missouri: its fact no longer gives the Missouri's length, which is now a tile.
- Volga, Loire, Rhône and Po are re-rated 1 for Europe.
- New for India: Mahanadi, Chambal, Sutlej, Chenab (974 on its own page; the list's 1,974 is a broken row), Tapti, Sabarmati, Beas, Teesta and Ghaghara.
- New for Europe: Elbe, Tagus, Douro, Main, Moselle, Spree, Vltava and Arno.
- New for the US: Mississippi, Missouri, Ohio, Potomac, Niagara and Yukon. St. Lawrence was left out: its page gives 500, 928, 1,197 and 3,058 km.

## Card ids
- New: rivers-65 (replaces rivers-17), rivers-66 (replaces rivers-24), rivers-67 (replaces rivers-43), rivers-68, rivers-69, rivers-70, rivers-71, rivers-72, rivers-73, rivers-74, rivers-75, rivers-76, rivers-77, rivers-78, rivers-79, rivers-80, rivers-81, rivers-82, rivers-83, rivers-84, rivers-85, rivers-86, rivers-87, rivers-88, rivers-89, rivers-90
- Changed (same id): rivers-2 (fact), rivers-3 (detail), rivers-4 (fact, factSource), rivers-16 (detail, kr), rivers-25 (detail), rivers-46 (detail, kr), rivers-49 (fact, detail), rivers-51 (kr), rivers-54 (detail, kr), rivers-60 (detail)
- Removed: rivers-5, rivers-8, rivers-13, rivers-15, rivers-17, rivers-22, rivers-23, rivers-24, rivers-26, rivers-28, rivers-31, rivers-35, rivers-36, rivers-37, rivers-39, rivers-43, rivers-45, rivers-47, rivers-58, rivers-59

## Unsure
- Kept despite disputes, because they matter:
  - Nile 6,650 (its own page now says 7,088).
  - Amazon 6,400 (6,575 to 7,062 on its page).
  - Congo 4,700 (4,370 by another headwater).
  - Indus 3,180 (its body also says 2,880).
  - Mekong 4,350 (its lead says 4,909).
  - Thames 346 (369 from Seven Springs).
  - The gap keeps the Nile and Amazon apart, and the Severn and Thames.
- Indus 3,180 against Brahmaputra 3,000 are 6% apart, so the gap keeps them apart too. Indian textbooks give both about 2,900.
- Po and Potomac both show 652 km. That's allowed because they belong to different regions; the game keeps them apart.
- The Missouri's 3,767 is tagged dubious on its own page.
- Rated 1 for a region: India 17, Europe 16, US 13, short of 20. Rated 1 worldwide: 19.

Checker: `check-decks.mjs --facts` reports ok. The python3 check found every card has kr with in/eu/us in 1..3.
