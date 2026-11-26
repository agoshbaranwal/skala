# followers (Instagram followers), Round 26

## What changed and why
- Rework the audit asked for: every count re-read on 26 Nov 2026 from each account's own Instagram profile page, one source, one day. Before: Wikipedia's list, Social Blade captures from Feb to Oct and 14 undated Wikidata figures.
- `source` of every card is now the Instagram profile where the count was read.
- Scope added: "Instagram, 26 Nov 2026".
- `gap: 0.03`. These counts move week to week, so tiles closer than 3% are never dealt together (Instagram 684M and Ronaldo 679M, NBA 87.6M and Beckham 87.2M, NASA 104M and Lisa 105M, Hrithik 48.7M and nearby stars).
- Instagram shows 3 significant figures from 10M, and only 2 (for example 1.9M) between 1M and 10M. The stored value is what the page showed.
- 10 Indian tiles added (India had 17 rated 1, now 28), plus 6 European ones (FC Bayern, Haaland, Lamine Yamal, Porsche, Ferrari, IKEA). Every value read on Instagram today and every fact on the linked Wikipedia page.
- Not added: Shraddha Kapoor (92.7M, 0.2% from Priyanka), Deepika (77.6M, same as Khaby Lame), Shah Rukh Khan (48.4M, 0.6% from Hrithik), Anushka (66.8M, 0.3% from the FIFA World Cup), Dua Lipa (in the 85 to 93M crowd). No politicians.
- Virat Kohli and Taylor Swift both read 270M. The checker allows this because they belong to different regions (India for Kohli; Europe and the US for Swift).

## Card ids
- Kept as they were (same value; only the source changed): followers-1, -7, -10, -14, -15, -22, -30, -39, -40, -66, -67.
- New value, so a new id (label, detail and fact unchanged): -2→72, -3→73, -4→74, -5→75, -6→76, -8→77, -9→78, -11→79, -12→80, -13→81, -16→82, -17→83, -18→84, -19→85, -20→86, -21→87, -23→88, -24→89, -25→90, -26→91, -27→92, -28→93, -29→94, -31→95, -32→96, -35→97, -36→98, -37→99, -38→100, -41→101, -42→102, -43→103, -44→104, -45→105, -46→106, -47→107, -48→108, -50→109, -52→110, -53→111, -54→112, -57→113, -58→114, -60→115, -61→116, -62→117, -63→118, -64→119, -65→120, -68→121, -69→122, -70→123, -71→124.
- New cards: followers-125 MS Dhoni, -126 Rohit Sharma, -127 Hardik Pandya, -128 Sachin Tendulkar, -129 Salman Khan, -130 Katrina Kaif, -131 Akshay Kumar, -132 Neha Kakkar, -133 Indian cricket team, -134 Amitabh Bachchan, -135 FC Bayern Munich, -136 Erling Haaland, -137 Lamine Yamal, -138 Porsche, -139 Ferrari, -140 IKEA.
- Removed: none.

## Unsure
- Instagram's logged-out page sometimes reads a little below Wikipedia's list of 22 Nov (Ronaldo 679M against 681M, Messi 516M against 517M). I used the profile page throughout, never a mix.
- Handles that had changed: Miley Cyrus is @miley, Gukesh is @gukesh.official. The NBA page only showed its count with ?hl=en.
- The audit named Al-Nassr's different count in clubfollowers (27.8M there). Here it is 30.3M on 26 Nov; clubfollowers belongs to another worker.

Checker: `ok followers 80 cards 1M to 684M`. kr check: all 80 cards have in/eu/us in 1..3. Rated 1: India 28, Europe 39, US 36. Known 1/2/3: 32/28/20.
