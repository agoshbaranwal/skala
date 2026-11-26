# pricein: Price in India (new deck, India only)

## What I did
- Built a new deck of 54 cards: 29 current prices (tickets, fees, monthly or yearly plans, phones) and 25 projects. Values run from ₹10 (a railway platform ticket) to ₹1.98 lakh crore (the bullet train).
- The scope reads "Nov 2026 prices, latest project costs", with `only: ["in"]` and format `{"kind": "inr"}`.
- **Prices.** Each is today's official price, read on 26 Nov 2026 on:
  - Netflix India help;
  - Spotify India;
  - Apple India and Apple's iCloud price table;
  - Microsoft India;
  - UIDAI;
  - the NHAI press release (FASTag annual pass ₹3,075 from 1 Apr 2026; Wikipedia still says ₹3,000).
- **Projects.** Each is the latest cost on the project's Wikipedia page, only for projects built or costed from 2016 to 2026. The Mars Orbiter Mission (2013 rupees) was left out under the decades rule.
- No two cards are within 3% of each other (the closest pair is 4.6% apart).
- `known` is rated for Indian adults and equals `kr.in`. The counts are 21 rated 1, 18 rated 2 and 15 rated 3. No card is hidden in India.
- Some labels were renamed because the checker rejects long numbers in a label. "Microsoft 365" is labelled "Microsoft Office …", with the product named in the detail. The 200 GB iCloud+ plan is "Apple iCloud+ storage plan", and the 512 GB iPhone 17 is "iPhone 17, larger storage".
- Facts never give away another card's number. For example, the foreign-tourist Taj ticket doesn't say it costs 22 times the Indian one.

## Card ids
- New: pricein-1 to pricein-54 (all new). Changed: none. Removed: none.

## Unsure
- **Wikipedia prices I couldn't confirm on an official page.**
  - Taj Mahal fees (₹50, ₹540, ₹1,100) are given "as of 2024"; tajmahal.gov.in returned a 404.
  - The platform ticket ("not more than ₹10") is undated.
  - The Kochi Water Metro fare (₹20 to ₹40) is undated.
- **Chandrayaan-3.** The article gives ₹615 crore (the cost estimate) and ₹750 crore (the 2019 funding request). I kept ₹615 crore because the mission matters.
- **Other project costs with a doubt.**
  - Delhi–Meerut Expressway: ₹8,000 crore, against ₹7,855.87 crore from the 2014–16 approvals (1.8% apart).
  - Hyderabad Metro: the article's latest figure is the November 2017 revision.
  - The bullet train (March 2026) and the Delhi–Mumbai Expressway (about ₹1 lakh crore) are estimates for unfinished work.
  - Expressway totals include land where the article says so. The Agra–Lucknow and Delhi–Meerut pages don't say.
- **Too many subscription cards.** There are 4 Netflix, 4 Spotify, 3 iCloud+, 4 Microsoft and 1 Apple Music card. Everyday Indian prices couldn't be confirmed on official pages:
  - Delhi Metro: DMRC's fare chart is stale (₹8 to ₹42).
  - Parle-G and Maggi: Wikipedia gives no current price.
  - Passport: official documents say both ₹1,500 and ₹2,500.
  - Statue of Unity: the ticket price is only on unofficial sites.
  - Amazon Prime: the page returned a 503 error.
  - YouTube Premium: the page shows prices for the reader's country.
- **Left out because two figures disagree, or one figure isn't comparable.**
  - Chenab Bridge: ₹1,486 crore against ₹974 crore.
  - Statue of Unity: ₹2,700 crore against ₹2,989 crore.
  - New Parliament: only the ₹862 crore bid is given.
  - Mumbai Metro Line 3: ₹30,000 crore against ₹37,276 crore.
  - Noida airport, USBRL, Pamban, Anji Khad and Mopa: the figures conflict.
  - Aditya-L1: its cost leaves out the launch, which the other missions include.
- **Rating minimums are only just met.** The deck has 21 cards rated 1 and exactly 15 rated 3.
- **Checker.** It passes with no complaints.
