# Rankable category catalogue for Triviw

Research date: 10 Nov 2026. "Opened" means I fetched that page this session. Figures came through a page-reading tool that returned summaries and read at most the first 100,000 characters of long pages, so treat every number here as a pointer. The deck guide already requires reading each value on the page before it goes on a card.

## Which 20-30 candidates are the strongest on fun, broad appeal and data quality together?

### Takeaway
The strongest group is big, continuous numbers with a named tracker: Olympic medals by country, transfer fees, tour grosses, YouTube subscribers, Indian box office, painting prices. Triviw's own rule that no two cards may show the same number rules out most "wins and titles" ideas (Oscars, Grand Slams, Ballon d'Or), so these should be recast as totals such as career runs or points. Of the 25 shortlisted below, 15 have a source I opened (some only partly) and 10 still need their source checked.

### Cited Findings

**Triviw's own rules, which decide most verdicts**
- A deck needs about 70 cards and at least 45, with at least 20 rated "almost everyone has heard of it", at least 38 rated 1 or 2, and at least 15 rated 3 — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- No two cards may show the same number once formatted — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- Existing social decks format to three significant figures, so close values collide — [decks/followers.json](/Users/agosh/Game/rankup-viral/decks/followers.json)
- If two good sources differ by more than 5%, or the definition is unclear, the guide says to pick a different item — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- Decks should cover every continent and must not have disasters, death tolls, crimes or tragedies as the subject — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- Numbers that change every month should be avoided — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- The fast-moving Instagram deck cites a pinned Wikipedia revision (an `oldid` link), so the number stays checkable after the live page moves on — [decks/followers.json](/Users/agosh/Game/rankup-viral/decks/followers.json)

**Catalogue of candidates whose source I opened (10 Nov 2026)**

| Candidate | Number compared | Source | Rows seen | As of | Top values | Accuracy problems |
|---|---|---|---|---|---|---|
| Olympic medals by country | All-time total medals | [Wikipedia](https://en.wikipedia.org/wiki/All-time_Olympic_Games_medal_table) | 162 teams | Through 2026 Winter Games; reallocations to 19 Sep 2025 | USA 3,137; Soviet Union 1,204; GB 1,025 | IOC publishes no all-time table, so this is a sum of its per-Games data. Soviet Union, Russia, East and West Germany are separate rows |
| Football transfer fees | Fee in euros | [Wikipedia](https://en.wikipedia.org/wiki/List_of_most_expensive_association_football_transfers) | 50 | 1 Sep 2026 | Neymar €222m; Mbappé €180m; Enzo Fernández €145.8m; no. 50 €76.5m | Most fees are undisclosed and come from media. Add-ons mostly excluded. Bale reported from €91.59m to €100.76m (10% apart) |
| Concert tour gross | Gross in US$ | [Wikipedia](https://en.wikipedia.org/wiki/List_of_highest-grossing_concert_tours) | 20 in main table; rest of page not read | No stated date; latest citation 29 Oct 2026 | Eras $2.08B; Coldplay $1.52B; The Weeknd $1.30B; no. 20 $477.7M | Billboard and Pollstar can differ. Some totals compiled from several reports. Several tours marked ongoing. Inflation-adjusted column also exists |
| YouTube channel subscribers | Subscribers | [Wikipedia](https://en.wikipedia.org/wiki/List_of_most-subscribed_YouTube_channels) | 100 | Nov 2026 (lead dated 4 Nov) | MrBeast 526M; T-Series 316M; Cocomelon 203M; no. 100 51.8M | Relies on Social Blade; YouTube no longer publishes such lists. Lead gives MrBeast as both 525M and 526M |
| Indian film box office | Worldwide gross in crore | [Wikipedia](https://en.wikipedia.org/wiki/List_of_highest-grossing_Indian_films) | 50 worldwide, plus 13 language tables (most top 10) | No stated date; includes 2026 releases | Dangal ₹1,968-2,054 cr; Dhurandhar: The Revenge ₹1,852 cr; Baahubali 2 ₹1,810 cr | No official tracking, and the page says sources get pressured to raise estimates. Dangal spread is 4.4%, passing the 5% test. Salaar was ₹612-700 cr, 14%, failing it |
| Most expensive paintings | Sale price in US$ | [Wikipedia](https://en.wikipedia.org/wiki/List_of_most_expensive_paintings) | About 126 (the page's text says 89) | Latest sales 18 May 2026 | Salvator Mundi $450.3M original; Interchange about $300M; The Card Players $250M+ | Private sales incomplete or unconfirmed, some marked approximate. Salvator Mundi's attribution is disputed. Adjusted prices move with inflation |
| Most-viewed YouTube videos | Views | [Wikipedia](https://en.wikipedia.org/wiki/List_of_most-viewed_YouTube_videos) | 30 (16 music videos, 11 children's, 2 ads, 1 devotional) | 30 Aug 2026 | Baby Shark 17.28B; Wheels on the Bus 9.34B; Despacito 9.11B; no. 30 4.00B | Rounded to nearest 10M. Includes ads. Some past leaders were removed |
| TikTok followers | Followers | [Wikipedia](https://en.wikipedia.org/wiki/List_of_most-followed_TikTok_accounts) | 50 | 23 Oct 2026 | Khaby Lame 163M; Charli D'Amelio 160.3M; MrBeast 145.9M; no. 50 46.6M | Relies on Social Blade. Rounded down to nearest 100,000 |
| NBA career points | Regular-season points | [Wikipedia](https://en.wikipedia.org/wiki/List_of_NBA_career_scoring_leaders) | 50 | 8 Nov 2026 | LeBron James 43,580; Abdul-Jabbar 38,387; Karl Malone 36,928 | Active players change during the season. ABA points excluded |
| IPL career records | Runs, wickets | [Wikipedia](https://en.wikipedia.org/wiki/List_of_Indian_Premier_League_records_and_statistics) | Only 5-6 rows per player table | 25 Apr to 31 May 2026, varies by table | Kohli 9,336 runs; Rohit Sharma 7,329; Dhawan 6,769 | Tables attributed to ESPNcricinfo. Chahal's wickets appear as both 231 and 233 |
| International cricket centuries | Centuries | [Wikipedia](https://en.wikipedia.org/wiki/List_of_cricketers_by_number_of_international_centuries_scored) | 133 men, 34 women | 5 Nov 2026 men, 25 Oct 2026 women | Tendulkar 100; Kohli 86; Ponting 71 | Citation retrieved in 2019 while table is dated 2026. World XI treatment unstated |
| F1 race wins | Wins | [Wikipedia](https://en.wikipedia.org/wiki/List_of_Formula_One_Grand_Prix_winners) | 116 drivers | Through 2026 São Paulo GP | Hamilton 106; Schumacher 91; Verstappen 74 | Three shared drives credit both drivers. List includes 11 Indianapolis 500s |
| Netflix most-watched | Views in first 91 days | [Netflix Tudum](https://www.netflix.com/tudum/top10/most-popular) | One list of 10 seen; four tabs exist | No stated date; week selector 26 Oct to 1 Nov 2026 | KPop Demon Hunters 325.1M; Red Notice 230.9M; Carry-On 172.1M | Footnote says first 91 days but title cards say all time. Definition of a view not on the page |
| Tourist arrivals by country | International arrivals | [Wikipedia](https://en.wikipedia.org/wiki/World_Tourism_rankings) | 10 in main table; regional tables not counted | 2024 in table (text says 2025; several 2025 entries pending) | France 102.0M; Spain 93.8M; USA 72.4M | Year label mismatch. Some figures from national agencies; definitions differ |
| Pokémon stats | Height and weight confirmed; base stats not visible | [PokéAPI docs](https://pokeapi.co/docs/v2) | Not stated | Not stated | Not read | Asks users to cache data. No licence visible in the part read. Bulbapedia returned 403 |

### Inferences

Ratings are my own judgement, not sourced. "Well-known" is my rough estimate of how many items an average adult would recognise. Fun is out of 5.

| # | Category | Well-known | Goes stale | Fun | What to do |
|---|---|---|---|---|---|
| 1 | Olympic medals by country | 100+ | Every 2 years | 5 | Build first. Current teams only. Count distinct totals at the low end |
| 2 | Football transfer fees | About 25 | Two windows a year, top of list only | 5 | Build. Use the initial fee in euros, one definition throughout. Drop Bale-style disputes |
| 3 | Concert tour gross | About 20 | Finished tours never change | 5 | Finished tours only. Needs 25+ more rows from the part I did not read |
| 4 | YouTube channel subscribers | About 25 | Monthly for growing channels | 4 | Build with a pinned revision, as Instagram followers does. Conflicts with the no-monthly-change rule unless refreshed |
| 5 | Indian film box office | About 40 for Indian players | New hits only | 5 in India, 2 elsewhere | India pack. Apply the 5% test film by film |
| 6 | Most expensive paintings | About 20 | Yearly at most | 4 | Public auction sales, original price. Western-heavy, so spread rule is weak |
| 7 | Most-viewed music videos | About 25 | Slow | 5 | Only 16 music videos on this page. Needs 29+ more from elsewhere. Exclude ads |
| 8 | TikTok followers | About 15 | Monthly | 3 | Probably fails 20 cards rated 1. Close values collide at three significant figures |
| 9 | IPL career runs | About 30 for Indian players | Once a year after the season | 5 in India | India pack. Needs ESPNcricinfo for enough rows |
| 10 | International cricket career runs | About 50 in cricket countries | Slow | 4 | Recast from centuries, which likely repeat too much |
| 11 | NBA career points | About 20 in the USA | Nightly for active players | 3 | Retired players only, or refresh yearly. US-centred |
| 12 | F1 career points or podiums | About 25 | Each race, active drivers only | 4 | Recast from wins, which likely repeat too much |
| 13 | Netflix most-watched | About 30 | Each title fixed after 91 days | 5 | Likely 40 cards at most, under the minimum |
| 14 | Tourist arrivals by country | About 40 | Yearly | 4 | Use UN Tourism directly and one year throughout |
| 15 | Pokémon base stat total | 150+ for fans | Almost never | 4 | Confirm base stats and licence first |
| 16 | Film runtime | 100+ | Frozen | 4 | Source not opened. State which cut is used |
| 17 | TV episode counts | 60+ | Finished shows frozen | 4 | Source not opened. Finished shows are safest |
| 18 | Anime episode counts | 40+ | Finished shows frozen | 4 | Source not opened. Avoid MyAnimeList as the source |
| 19 | Steam all-time peak players | About 30 | Only on a new peak | 4 | Source not opened |
| 20 | Restaurant chain locations | About 40 | Yearly | 4 | Source not opened. Use company reports and state the year |
| 21 | Marvel and DC film gross | About 40 | New films only | 4 | Source not opened. Overlaps Box office, so a themed deck |
| 22 | Game consoles sold | About 30 | Yearly | 4 | Source not opened. Different from Game sales, which is per game |
| 23 | Esports prize pools | About 15 | Yearly | 3 | Source not opened |
| 24 | Roller coaster height or speed | About 15 | Almost never | 3 | Source not opened |
| 25 | Museum visitors per year | About 25 | Yearly | 3 | Source not opened |

- The no-repeat rule favours continuous totals. Small counts cannot reach 45 different values: Oscars top out at 11 in the part I read, Hot 100 weeks at 27, and men's Grand Slams at 24.
- F1 wins and cricket centuries have many names but at most 106 and 86 possible values. I expect far fewer than 45 actually differ, but I did not count them, so count before building.
- Regional packs clash with the every-continent rule, and NBA, IPL and Bollywood cards are unlikely to reach 20 cards rated 1 on a worldwide scale. These decks only work if regional packs are judged by their own audience.

### Gaps
- **Sources for candidates 16-25 were not opened.** These URLs are from memory and may be wrong (the chains page I tried from memory returned 404): [film pages, for example Avatar](https://en.wikipedia.org/wiki/Avatar_(2009_film)); [TV](https://en.wikipedia.org/wiki/List_of_longest-running_television_shows_by_category); [anime](https://en.wikipedia.org/wiki/List_of_anime_series_by_episode_count); [SteamDB](https://steamdb.info/charts/); [SEC filings for chains](https://www.sec.gov/edgar/search/); [Box Office Mojo franchises](https://www.boxofficemojo.com/franchise/); [consoles](https://en.wikipedia.org/wiki/List_of_best-selling_game_consoles); [Esports Earnings](https://www.esportsearnings.com/history); [RCDB](https://rcdb.com/); [museums](https://en.wikipedia.org/wiki/List_of_most-visited_museums). No row counts or as-of dates are known for these.
- Distinct-value counts were not taken for any deck.
- Candidates not assessed for lack of budget: Instagram most-liked posts, K-pop group stats, Olympic medals by athlete, stadium records, Minecraft and Roblox numbers, comic debut years, fast food calories by item, Spotify monthly listeners.
- Decision for Agosh: are regional packs (India, USA) allowed to skip the every-continent and worldwide-fame rules?
- The web search budget ran out on the final call, so a search for restaurant chain counts returned nothing.

## Which public sources are reliable and citable?

### Takeaway
Wikipedia list pages are the most practical citation, provided the revision is pinned and the upstream tracker is named, but they inherit that tracker's weaknesses. IMDb and MyAnimeList are the sources with a real licence problem, and I could not confirm the terms of several named sources.

### Cited Findings
- Wikipedia lists usually name an upstream tracker: Social Blade for [YouTube](https://en.wikipedia.org/wiki/List_of_most-subscribed_YouTube_channels) and [TikTok](https://en.wikipedia.org/wiki/List_of_most-followed_TikTok_accounts), Billboard and Pollstar for [tours](https://en.wikipedia.org/wiki/List_of_highest-grossing_concert_tours), ESPNcricinfo for [IPL](https://en.wikipedia.org/wiki/List_of_Indian_Premier_League_records_and_statistics), and UN Tourism for [arrivals](https://en.wikipedia.org/wiki/World_Tourism_rankings).
- Wikipedia pages contradict themselves often enough to matter: Hot 100 lists "Choosin' Texas" at both 26 and 27 weeks — [Wikipedia](https://en.wikipedia.org/wiki/List_of_Billboard_Hot_100_chart_achievements_and_milestones); see also Chahal's wickets and the painting row count above.
- Wikidata disagreed with the project's checked cards about one time in four — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- IMDb's datasets contain ratings, runtime and episode data and refresh daily, but the page limits them to personal, non-commercial use under separate terms — [IMDb](https://data.imdb.com/non-commercial-datasets/)
- MyAnimeList's API agreement (last changed 8 Aug 2019) counts free apps as non-commercial, needs written permission to earn revenue, bars scraping, limits storing its content and bars altering it without permission — [MyAnimeList](https://myanimelist.net/static/apiagreement.html)
- Triviw's store listing says no ads and no in-app purchases — [store/LISTING.md](/Users/agosh/Game/rankup-viral/store/LISTING.md)
- Steam Charts' top page has no timestamp and did not clearly show all-time peaks in the text I could read — [Steam Charts](https://steamcharts.com/top)
- I found no official HowLongToBeat API; one forum post says so and notes a terms-of-service agreement, and the tools I found are unofficial — [muOS forum](https://community.muos.dev/t/howlongtobeat-com-integration-scraper/455); [PyPI](https://pypi.org/project/howlongtobeatpy)
- Netflix publishes its own all-time lists, making it a primary source — [Netflix Tudum](https://www.netflix.com/tudum/top10/most-popular)

### Inferences
- Use the source closest to the number: Netflix for Netflix, ESPNcricinfo for cricket, company reports for chains. Use Wikipedia to find items and as the citation when the number is on the page.
- Pin an `oldid` for any list that moves, as the Instagram deck already does. It gives each card a real as-of date.
- Being free and ad-free helps with the IMDb and MyAnimeList terms but does not settle them, because copying scores into a shipped deck could still breach storage or scraping limits. This is not legal advice. The safe route is to take runtimes and episode counts from a different source and skip their rating scores.

### Gaps
- Not opened this session, so no verdict: [Box Office Mojo](https://www.boxofficemojo.com/), [The Numbers](https://www.the-numbers.com/), [ESPNcricinfo](https://www.espncricinfo.com/records), [Transfermarkt](https://www.transfermarkt.com/), [Formula1.com](https://www.formula1.com/en/results), [Olympics.com](https://www.olympics.com/en/olympic-games), [IFPI](https://www.ifpi.org/). URLs are from memory.
- IMDb's full licence page was not read, so the exact scope of its restriction is unconfirmed.
- HowLongToBeat's own terms were not found.
- The [Jikan docs](https://docs.api.jikan.moe/) returned only a title, so Jikan's terms are unknown.
- I did not check Rotten Tomatoes' or Metacritic's terms.
- I did not check whether Pokémon names and stats raise a trademark or copyright issue.
- Decision for Agosh: will Triviw ever earn money? The licence answers change if so.

## Which candidates should be avoided because numbers are disputed, volatile or hard to verify?

### Takeaway
Avoid all-time footballer goals, because the disputes are too large, and small-count awards, because they cannot produce 45 different numbers. Skip rating scores from IMDb and MyAnimeList on licence grounds, and Game of Thrones deaths under the project's own content rule.

### Cited Findings
- **All-time football goals:** FIFA keeps no official record. Ronaldo is 985 or 994 depending on the list, which is close, but Pelé is 762 on one list and 1,279 in Guinness, and Bican ranges from 805 to 948. The RSSSF section is flagged as possibly fringe — [Wikipedia](https://en.wikipedia.org/wiki/List_of_men%27s_footballers_with_500_or_more_goals)
- **Oscars won by film:** highest count in the part I read is 11, and non-competitive awards are shown separately — [Wikipedia](https://en.wikipedia.org/wiki/List_of_Academy_Award-winning_films)
- **Hot 100 weeks at number one:** 15 song rows, several tied, and rule changes in Oct 2025 affect comparisons — [Wikipedia](https://en.wikipedia.org/wiki/List_of_Billboard_Hot_100_chart_achievements_and_milestones)
- **Grand Slam titles:** Djokovic 24, but Rosewall reaches 23 only by counting professional majors; French titles from 1891-1924 do not count. Page was truncated, so full counts were not read — [Wikipedia](https://en.wikipedia.org/wiki/List_of_Grand_Slam_men%27s_singles_champions)
- **Game of Thrones deaths:** a death toll as the subject conflicts with the deck rules — [decks/HOW-TO-WRITE-A-DECK.md](/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md)
- **MyAnimeList scores and IMDb ratings:** licence limits as above — [MyAnimeList](https://myanimelist.net/static/apiagreement.html); [IMDb](https://data.imdb.com/non-commercial-datasets/)

### Inferences
The items below are judgement from general knowledge. I did not check them this session.
- **Too volatile:** Spotify monthly listeners, company valuations, most-liked posts.
- **Estimates rather than counts:** celebrity net worth beyond the existing deck, athlete salaries, app downloads, website visits, AI tool users, brand values (rankers use different methods).
- **Unclear definition:** actor heights, fictional character heights, Harry Potter page counts (editions differ), car 0-100 times (test methods differ), phone prices (they vary by country), cost of living (crowdsourced), coffee per person.
- **Better as themes of existing decks than new categories:** actor ages (Birth years), fast food calories (Calories), Marvel and DC (Box office).
- **Ballon d'Or and F1 titles:** the same small-count problem as Oscars.

### Gaps
- Metacritic and Rotten Tomatoes were not assessed. Scores can shift as reviews are added, but I did not verify this.
- These avoid verdicts have no source checked this session and would need one if challenged: [Spotify listeners](https://kworb.net/spotify/listeners.html), [Forbes athletes](https://www.forbes.com/athletes/), [Interbrand](https://interbrand.com/best-global-brands/), [Numbeo](https://www.numbeo.com/cost-of-living/rankings_by_country.jsp). URLs are from memory.
