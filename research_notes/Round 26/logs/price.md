# price (Price), Round 26

60 cards before, 61 after. The header (format `currency: USD`, `only: [us, w]`, `dailyUntil`) is the repo's working copy as found; only `scope` was added.

## Changes
- Scope "US dollars, Nov 2026, or when sold". Every tile is now either a current price in dollars (US list or official) or a fixed historical sale price in dollars, the price paid.
- 22 tiles removed for mixing bases:
  - Construction costs from 1937 to 2025: Golden Gate, Burj Khalifa, Shanghai Tower, Bird's Nest, Grand Egyptian Museum, Apple Park, LHC, JWST, Hong Kong–Macau bridge, Three Gorges, ISS.
  - Past list prices: A320neo 2018, 787 2019, Gulfstream 2023.
  - Converted currencies: Lady Blunt £, Banksy £, Uhlenhaut €, BYD Seagull ¥, Bugatti Tourbillon €, Rimac.
  - The 2024 cinema-ticket average.
  - Codex Leicester, 1994 (audit B's suggestion).
- Monthly and nightly prices now say so in the label ("one month", "one night"), not the detail: iCloud+, Netflix, Spotify, ChatGPT Plus, Bhutan.
- "US list price" was taken out of the Switch 2 and PS5 details.
- 23 new tiles:
  - Current US prices: USPS stamp $0.82, Costco hot dog $1.50, NYC subway $3, Apple Music $11.99, Amazon Prime $139/year.
  - Dollar sales: Alaska, Louisiana, WhatsApp, YouTube, Android, Pixar, Marvel, Skype, LinkedIn, Activision Blizzard, The Scream, Klimt's Lederer, ruby slippers, Babe Ruth's jersey, Sue, the 1933 Double Eagle, Paul Newman's Rolex, Action Comics #1.
- Rated 1 for the US: 40. Known 1/2/3: 30/16/15.

## Ids
- New: price-61 to price-83.
- Changed:
  - Label and detail: price-v2-1, price-7, price-9, price-10, price-12.
  - Detail only: price-15, price-16.
- Removed: price-8, 22, 34, 35, 38, 39, 40, v2-9, 42, 44, 45, 47, 48, 50, 51, 53, 54, 56, 57, 58, 59, 60.

## Unsure / notes
- Current prices re-read this session:
  - iCloud+ $0.99, iPhone 18 Pro $1,199, Spotify $12.99
  - Switch 2 $499.99 (from 1 Sep 2026)
  - Vision Pro $3,699 and MacBook Air $1,299 (raised 25 Jun 2026)
  - AirPods Pro $249, iPhone Duo $1,999 (Reuters headline only)
  - Virgin Galactic $750,000, Falcon 9 $74M
- Car and Driver blocks fetching, so the six car prices could not be re-read. They are from earlier November rounds. No new cars were added for the same reason.
- Not re-read, carried from November rounds: Big Mac, Netflix (the help page showed Indian prices), PS5, Rolex, Everest, Unitree, Harvard, LA28, Angkor, Bhutan, Galápagos, Raspberry Pi.
- World Cup final ticket ($6,730 launch price): kept as a price when sold. The Wikipedia tickets section could not be found this session.
- The deck now has no tile between $750K and $6M.
- Check with `--facts`: passes.
