# height: Height (Round 26)

## What changed and why
- Scope "To the tip; statues without pedestals": one rule for everything (mountains above sea level, rocks from their base).
- Statue of Liberty 93 → 46 (the statue alone). Empire State Building 381 (roof) → 443.2 (tip). Burj Khalifa 828 → 829.8 (tip). All new ids.
- Pantheon 43 (floor to the dome's opening) → 58, its full height. Aconcagua 6,961 → 6,967 (the page's current figure). New ids.
- Basis notes taken out of the details: Christ the Redeemer, Eiffel Tower, Canton Tower, Leaning Tower, Great Pyramid, Colosseum, Ulm Minster, Sagrada Família, Golden Gate Bridge, Yosemite Falls, El Capitan and Angel Falls. Angel Falls no longer claims "the highest unbroken drop", as the audit asked.
- Ulm Minster is re-rated 2 for Europe (the Europe note). Its detail no longer implies it is the tallest church: the Sagrada Família passed it in October 2025.
- Facts were added to every tile that had none.
- New for India: Qutb Minar, Gateway of India, India Gate, Chenab Rail Bridge, Kangchenjunga and Tehri Dam.
- New for Europe: Elizabeth Tower (Big Ben), Arc de Triomphe, Cologne Cathedral, Berlin TV Tower and London Eye.
- New for the US: Washington Monument, Gateway Arch, Space Needle, One World Trade Center (546.2, tip), Hoover Dam and Mount Rushmore's faces.
- Left out: Charminar (ties Pisa), Howrah Bridge (82 or 85), Thiruvalluvar Statue (29 alone or 41 with its pedestal; rated 2 in India), Tour Montparnasse (no tip figure), St Peter's (1.2% from the London Eye).

## Card ids
- New: height-61 (replaces height-18), height-62 (replaces height-32), height-63 (replaces height-38), height-64 (replaces height-10), height-65 (replaces height-58), height-66, height-67, height-68, height-69, height-70, height-71, height-72, height-73, height-74, height-75, height-76, height-77, height-78, height-79, height-80, height-81, height-82
- Changed (same id): height-2 (fact), height-5 (fact), height-6 (fact), height-7 (detail), height-8 (fact), height-9 (fact), height-11 (detail), height-13 (detail), height-14 (fact), height-17 (fact), height-19 (fact), height-21 (fact), height-22 (detail), height-23 (fact, detail, kr), height-24 (fact, detail), height-25 (fact), height-26 (detail), height-27 (fact), height-28 (fact), height-29 (fact), height-30 (detail), height-31 (fact), height-33 (fact), height-34 (fact), height-35 (fact, detail), height-36 (fact), height-37 (fact, detail), height-39 (fact, detail), height-40 (fact, detail), height-41 (fact), height-42 (fact), height-43 (fact), height-44 (fact), height-45 (fact), height-46 (fact), height-47 (fact), height-48 (fact), height-49 (fact), height-51 (fact), height-52 (fact), height-53 (fact), height-54 (fact), height-55 (fact), height-57 (fact), height-59 (fact), height-60 (fact)
- Removed: height-10, height-18, height-32, height-38, height-58

## Unsure
- Gateway of India and Brandenburg Gate both show 26 m. That's allowed because they belong to different regions (India and Europe); the game keeps them apart.
- Qutb Minar (72.5) and the Taj Mahal (73) are 0.7% apart, so the default gap never deals them together, although the pair is a classic in India.
- Chenab Rail Bridge's 359 m is the deck's height above the river bed. I treated that as its top, like Golden Gate's towers above the water.
- Canton Tower: the page says 604 m in the text but 602 m in the infobox; kept 604. Tian Tan Buddha: the page doesn't say whether the 34 m includes its lotus base.
- Mont Blanc 4,806 lies between the page's 2021 and 2025 figures (4,805.6 and 4,807.3). Kept.

Checker: `check-decks.mjs --facts` reports ok. The python3 check found every card has kr with in/eu/us in 1..3.
