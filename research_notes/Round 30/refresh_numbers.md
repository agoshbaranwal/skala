# Round 30: number refresh for two categories (proposals only)

Nothing in `decks/` was edited. The full card-by-card proposal is in `refresh_numbers.json`: every card, with old, new, source and a note. Checked on 27–28 Nov 2026.

## Football clubs on Instagram (`clubfollowers`)

**Proposed scope:** `Instagram, November 2026`

- **What changed:** all 39 cards moved, because follower counts move daily. 33 of them moved by less than 5%. Counts are exact, as before; the game shows 3 digits. For Villarreal (1,759,000) and SV Elversberg (89,900) the counter returned rounded numbers.
- **Biggest moves:**
  - SV Elversberg: 68,298 → 89,900 (+31.6%)
  - Racing Santander: 226,739 → 292,570 (+29.0%)
  - Deportivo La Coruña: 398,998 → 484,998 (+21.6%)
  - Real Betis: 3,229,181 → 3,521,344 (+9.0%)
  - Brentford: 906,825 → 954,941 (+5.3%)

  Some clubs lost a few followers, for example Chelsea (44.29M → 44.25M), Atlético (17.94M → 17.84M) and Leverkusen (4.60M → 4.56M).
- **Order flips:** none among the big, well-known clubs. The top 13 keep the same order:

  Real Madrid 182.4M > Barcelona 149.4M > PSG 67.6M > Man United 66.0M > Juventus 58.9M > Man City 56.9M > Liverpool 48.4M > Bayern 46.1M > Chelsea 44.2M > Arsenal 32.5M > Dortmund 20.7M > Atlético 17.8M > Spurs 16.9M.

  Four flips happen among the mid-table clubs (familiarity 2–3):
  - Real Betis now beats Everton (3.52M vs 3.39M).
  - Athletic Bilbao now beats Villarreal (1.79M vs 1.76M).
  - Valencia now beats Schalke (1.50M vs 1.48M).
  - Sunderland now beats Nottingham Forest (1.47M vs 1.46M).
- **Close pairs to watch:** PSG and Man United are only 1.5M apart (67.6M vs 66.0M). The gaps between Sevilla 3.59M, Betis 3.52M and Everton 3.39M, and between Forest, Schalke, Sunderland and Valencia, are small enough to flip again within weeks.
- **Method:** for each club's official account, the count came from the mixerno.space live counter, which reads Instagram's own number. I checked each one against the rounded figure on the account's Instagram page (e.g. "182M Followers", "955K Followers"), and every one agrees. Three handles needed correcting along the way:
  - Manchester United is `@manutd`; `@manchesterunited` is a 573-follower account.
  - Aston Villa is `@astonvilla`, not `@avfcofficial`.
  - Union Berlin is `@1.fcunion`.

## Population (`population`)

**Proposed scope:** `Countries and territories: UN estimates for mid-2025; islands and regions: latest official figures; cities: UN urban areas, 2025`

### What changed
46 of 72 cards. All 19 cities are unchanged: they already match UN World Urbanization Prospects 2025 exactly, which is the latest revision (published Nov 2025). The 44 countries and territories in the UN series now all use the UN World Population Prospects 2024 figure for 1 July 2025. Before, they were a mix of national censuses from 2020 to 2025.

Biggest moves:

| Tile | Old | New | Change | Why |
|---|---|---|---|---|
| Vatican City | 882 | 501 | −43% | UN model vs the Holy See's own count |
| Curaçao | 155,826 | 185,487 | +19% | UN figure is above the 2023 census |
| Emirate of Dubai | 3,944,751 | 4,580,000 | +16% | Dubai's new continuous count, end of 2025 |
| Cook Islands | 15,040 | 13,263 | −12% | the 2021 census figure included visitors |
| Djibouti | 1,066,809 | 1,184,076 | +11% | |
| Tuvalu | 10,643 | 9,492 | −11% | |
| Saint Helena | 4,439 | 3,980 | −10% | island government's June 2025 estimate (not the UN figure, which adds Ascension and Tristan da Cunha) |
| Indonesia | 270.2M | 285.7M | +5.7% | old was the 2020 census |
| Pakistan | 241.5M | 255.2M | +5.7% | |
| Brazil | 203.1M | 212.8M | +4.8% | old was the 2022 census |
| Japan | 126.1M | 123.1M | −2.4% | old was the 2020 census |

### Surprises and order flips
- **Vatican City now ranks below the Cocos (Keeling) Islands** (501 vs 593). Vatican City is a well-known tile, and most players have heard "about 800". The UN's Holy See figure is a model; the Vatican's own count is 882 (2024). This is the one place where the UN basis will look wrong to players. **Owner decision:** keep the UN figure for consistency, or make Vatican an exception.
- **Dubai now beats Bali** (4.58M vs 4.46M). The cause is a change of method: Dubai's statistics body replaced estimates with a continuous count from administrative records, and that also revised end-2024 up to 4.248M. The live figure is already 4,807,185 (Sep 2026).
- **Sri Lanka now beats Kolkata** (23.2M vs 22.5M). This only matters if countries and cities are ever dealt together; Round 29 proposes one kind per game. The UN figure predates Sri Lanka's 2024 census (21.76M), so the UN is about 1.5M high here.
- **Where the UN and the national office disagree by more than 5%:** Curaçao, Cook Islands, Tuvalu, Seychelles, Niue, Malta, Samoa, Sri Lanka, Luxembourg, Falklands, New Zealand and Barbados. Usually the cause is a census taken after the UN's cut-off. None of these causes a flip between well-known tiles, but these are the cards a player could dispute.
- **Big countries keep their order:** India 1.464B > China 1.416B > US 347M > Indonesia 286M > Pakistan 255M > Brazil 213M > Bangladesh 176M > Japan 123M > Philippines 117M. The UN puts the US 5.5M above the Census Bureau's 341.8M, and China 11M above China's statistics bureau's 1.405B (end of 2025). At 3 digits the US shows as 347M instead of 342M.

### Regions and islands (outside the UN country series)
| Tile | Proposed | Basis |
|---|---|---|
| Cocos (Keeling) | 593 | ABS Census 2021 (no separate newer figure) |
| Norfolk Island | 2,188 | ABS Census 2021 |
| Hawaii | 1,432,820 | US Census Vintage 2025, 1 Jul 2025 |
| Zanzibar | 1,889,773 | Tanzania 2022 census |
| Emirate of Dubai | 4,580,000 | Dubai Data and Statistics Establishment, end 2025 (rounded at source) |
| Bali | 4,461,260 | BPS 2025 projection (confirmed to 3 digits) |
| Honshu | 102,572,815 | **unverified** (2020; weak source; kept) |
| Java | 158,079,100 | **unverified** (BPS mid-2025 per Wikipedia; bps.go.id refused automated reads; kept) |

### Unverified
Two cards, both kept at their old values: **Honshu** (population-51) and **Java** (population-54). Both are in the region group, which Round 29 proposed never dealing.

## Sources
- Instagram: each club's account page `https://www.instagram.com/<handle>/` (rounded count), and the mixerno.space Instagram live counter API (exact count, read 27 Nov 2026 20:01–20:05 UTC).
- Earlier snapshots I compared against: Fanpage Karma Premier League ranking, 21 Aug 2026 (https://www.fanpagekarma.com/insights/premier-league-social-media-ranking-2026-27-2/), and the Highblock tracker, 10 Aug 2026 (https://www.highblock.pro/social-following-tracker). Wikipedia's list of most-followed Instagram accounts (14 Nov 2026) gives Real Madrid 182M and Barcelona 149M, which matches.
- UN World Population Prospects 2024, 1 July 2025 values, read from Worldometer's per-country pages, which reproduce the UN table (https://www.worldometers.info/world-population/<country>-population/).
- UN World Urbanization Prospects 2025, 2025 values for the 100 largest urban areas, read from Worldometer's 2025 table (https://www.worldometers.info/es/poblacion/ciudades-mas-grandes-del-mundo/; the English page has moved on to 2026 projections). Cross-checked against Destatis's top 10 (https://www.destatis.de/EN/Themes/Countries-Regions/International-Statistics/Data-Topic/Population-Labour-Social-Issues/DemographyMigration/UrbanPopulation.html), UNRIC (https://unric.org/en/worlds-largest-cities-2050/) and Wikipedia's List of largest cities, "UN 2025" column.
- St Helena Government, Statistical Update: Population 31 (https://www.sainthelena.gov.sh/statistical-update-population-31/).
- US Census QuickFacts, Hawaii (https://www.census.gov/quickfacts/fact/table/HI/PST045225).
- Dubai: Gulf News, citing Digital Dubai and the Dubai Data and Statistics Establishment (https://gulfnews.com/uae/biggest-jump-how-dubais-population-crosses-458m-1.500625403, https://gulfnews.com/uae/dubai-population-rises-by-226885-since-start-of-2026-1.500692623).
- Bali: Databoks citing BPS (https://databoks.katadata.co.id/en/demographics/statistics/683ef2424a6cd/bali-population-projection-2025).
- Wikipedia infoboxes citing ABS Census 2021 (Cocos, Norfolk), and Wikipedia infoboxes for the earlier national figures (Zanzibar, Honshu, Java, Vatican, the small islands).
- I did not use the UN's downloadable data files (WUP 2025 F18 xlsx, WPP csv), because file downloads need the owner's approval. Opening the UN's own F18 "100 largest cities" file would confirm the city numbers at the source.
