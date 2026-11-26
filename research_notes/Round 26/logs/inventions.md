# inventions (Inventions by year), Round 26 (O9b)

61 cards before, 65 after. Range 105 (Cai Lun's paper) to 2016 (UPI).

## What I changed and why
- Scope added: "First made or patented, whichever first". One rule for every card: the earlier of the year the version the tile names was first made and the year it was patented. Patented means the application, the earliest dated record. Before, details said "patented that year", "first sold" or "proposal". New scope string needs translations.
- Value changes (new ids), each read on its page:
  - Dynamite 1867 to 1866: made in 1866, patented 1867.
  - Benz Motorwagen 1886 to 1885: ran in spring 1885, patent filed January 1886.
  - Safety elevator 1854 to 1853: invented 1853, shown in 1854. Relabelled from "Passenger safety elevator", since the first passenger lift came in 1857.
  - Ballpoint pen 1938 to 1931: Bíró showed it at the Budapest fair in 1931 (his own page), patented 1938.
  - Barcode 1952 to 1949: patent filed 1949, issued 1952.
  - Polio vaccine 1955 to 1952: Salk's vaccine developed 1952, shown effective 1955 (now the fact).
  - World Wide Web 1989 to 1990: proposed 1989, working by the end of 1990.
- Dropped:
  - inventions-4, the Korean metal-type book: a book, not an invention (audit A).
  - Lightning rod: Franklin only "conceived" it in 1749, and the first rod (Diviš 1754) is debated.
  - Revolver: Colt's UK patent is 1835, and revolvers are older still.
  - Instant film: first sold 1948, first shown 1947, the transistor's year.
  - Hovercraft: models from the early 1950s, no single first year.
  - Compact disc: first sold 1982, the prototype 1979, the Walkman's year.
  - Tetris: its page gives only "the mid-1980s". NOTES already left it out of Video games.
  - Google: a company, already in Year founded.
- Details edited so the tile names the version its year belongs to:
  - inventions-1 Paper: Cai Lun's recipe. Paper existed in China from the 3rd century BC, which the page says.
  - inventions-38 Transistor: Bell Labs' switch. Lilienfeld filed a patent in 1925.
- Added 19 cards:
  - The 7 above with new values.
  - From Europe's list where the year is clean: gummy bear 1922, Melitta's paper coffee filter 1908.
  - Electric battery 1799: Volta published in 1799, wrote to the Royal Society in 1800.
  - Braille 1824, text message 1992, QR code 1994, WhatsApp 2009, bubble wrap 1957.
  - For India: UPI 2016 and the Jaipur foot 1968.
  - Two obscure ones, to keep 15 cards for Hard: flying shuttle 1733 and spinning mule 1779.

## Card ids
- New: inventions-62 to inventions-80.
- Changed (detail only): inventions-1, inventions-38.
- Removed: inventions-4, -9, -15, -39, -43, -55, -56, -59 (dropped), and -19, -20, -24, -36, -40, -41, -57 (back with new ids 62 to 68).

## Checks
- `check-decks.mjs`: ok. With `--facts`, the only problem is inventions-33 (Insulin), an old card with no fact.
- A python3 check found kr in 1..3 on every card.
- Simulated games: no tile from another region dealt, and no same-year pair. Tiles rated 1: India 44, Europe 49, the US 48.

## Unsure
- Some of Europe's suggestions have no single clean year, so I left them out:
  - Diesel engine: patent 1892 or 1893, first ignition 1893, first ran 1894.
  - Bunsen burner: 1854 or 1855.
  - Zeppelin: its 1895 patent is the X-ray's year.
  - MP3, the chip card and the wall plug.
- The ballpoint's 1931 comes from László Bíró's page. The Ballpoint pen page gives only his 1938 patent.
- Electric battery: 1799 is the year the page gives for Volta's published experiments. Many sources say 1800.
- Several labels stay generic while the detail names the inventor's version: Electric telegraph (Cooke and Wheatstone), Light bulb (Edison), Zip fastener (Sundback). Their pages also list earlier attempts.
