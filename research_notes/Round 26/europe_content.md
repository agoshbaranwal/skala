# Europe content for Skala, Germany first

Round 26 research, 26 Nov 2026. It answers the owner's rule of that day: "If someone opens in Germany, German-related content, more categories, or Europe in general, if that helps, but there should be some regional content ... Any amount should be comparable." It also answers the German tester, who met US and Indian products he did not know and asked for amounts on a standard basis.

**How to read this.** I read every number in a sample table in this session, on the linked page. A dagger (†) means I could only read the number in a search-result summary of the linked page. The fun and fit scores are my own judgement. I changed nothing in the game.

## The short version

- **Build these eight first.** Football grounds of Europe (with a theme for each league), Eurovision winners by year, Champions League finals by year, Cities of Germany, Islands of Europe, Prices in Germany (€), Airports of Europe, and Brands from Germany by year founded.
- **Each country gets two or three picks of its own.** That means its cities from its own statistics office (Destatis, INSEE, INE, ISTAT, CBS) and its own league's grounds. The UK gets Premier League grounds and British TV by year instead of a cities deck, because "city" means very different things there.
- **All six statistics offices allow commercial reuse** if the source is credited (§5).
- **The traps that most often make amounts not comparable:**
  - Seats against league capacity: Dortmund holds 66,099 seated but 81,365 for a league match.
  - The resident register against the census count: Berlin is 3.91M on the register and 3.70M officially.
  - What a "city" is: Greater London against the small commune of Paris.
  - What an "island" is: Great Britain is 209,331, 218,634 or 229,048 km², depending on the Wikipedia page.
  - What "founded" means: Adidas is 1924 or 1949.
  - Prices that change on a set date: the German stamp goes from €0.95 to €1.15 on 1 Jan 2027, if the regulator approves.
  - VAT: the iPhone 18 Pro is $1,199 in today's Price deck and from €1,449 in Germany.
- **Part of what the tester saw comes from the dealing code, not from the cards.** See the next section.

## Why a player in Germany still gets US and Indian tiles

I read `src/engine.js`, `src/more.js` and `src/ui.js` and changed nothing.

1. **Europe is one region.** Any `Europe/*` time zone counts as `eu`, and there is no level below that for single countries (`ui.js`, `App.prototype.region`).
2. **Thin decks are dealt whole.** If fewer than 12 tiles in a deck are rated familiar enough for the level in the player's region, a Rank game deals the whole deck (`MIN_POOL = 12` in `engine.js`). Rush does the same below 8 tiles (`more.js`, `poolOf`). On Easy, which uses only tiles rated 1, this happens in Europe in **17 visible decks**:
   - Stadium capacity: 3 tiles rated 1 for Europe
   - NBA points: 3
   - Tennis prize money: 5
   - Game sales: 5
   - F1 career points: 6
   - Depth: 8
   - Video games by year: 9
   - River length: 10
   - Horsepower: 11
   - Pokémon: 1, and each of the three K-pop decks: 1
   - The four cricket and IPL decks: 0

   So an Easy Stadium game in Berlin can deal Narendra Modi Stadium, Wrigley Field and Bristol Motor Speedway.
3. **Only Bollywood is hidden outside India** (`INDIA_ONLY = ["bollywood"]`). Cricket grounds, international runs, IPL auction prices and IPL runs stay on Play and in the all-categories Rush. None of their tiles is rated for Europe, so they are always dealt whole. The IPL auction deck also shows prices in crore, which a European does not know.
4. **The Price deck uses US list prices in dollars.** For example, the Big Mac card says "One burger at a US McDonald's", and the cinema ticket is the US and Canada average. That is the tester's "US products" complaint.

**What follows.** Two fixes would remove most of it. First, add European tiles rated 1 to the decks above (Part 3). Second, keep cricket and IPL out of the random mix outside cricket countries, as Bollywood already is.

---

## 1. New categories, ranked by enjoyment and fit

Fun means how much a European adult aged 18 to 40 would enjoy ordering these. Fit covers one number on one basis, a source that can be checked and used commercially, a wide range, no repeats and a pleasant subject. Both are scored 1 to 5 and are my judgement.

| # | Category (suggested id) | The number on the tile | Fun | Fit | For | Samples checked |
|---|---|---|---|---|---|---|
| 1 | Football grounds of Europe (`grounds`) | Capacity for a home league match, standing included | 5 | 4 | All six; one theme per league | 22 |
| 2 | Eurovision winners by year (`eurovision`) | Year the song won | 5 | 5 | All six | 16 |
| 3 | Champions League finals by year (`uclfinals`) | Year of the final | 5 | 5 | All six, football fans | 16 |
| 4 | Cities of Germany (`citiesde`) | Residents, 31 Dec 2025, census-based official figure | 4 | 5 | DE | 20 |
| 5 | Islands of Europe (`islands`) | Land area of the island, km² | 4 | 4 | All six | 28 |
| 6 | Prices in Germany (`pricesde`) | Official list price in €, VAT included, dated | 5 | 3 | DE (template for each country) | 16 |
| 7 | Airports of Europe (`airports`) | Passengers in 2025 | 4 | 4 | All six | 20 |
| 8 | Brands from Germany, year founded (`brandsde`) | Year the business behind the name began | 4 | 3 | DE (template for each country) | 22 |
| 9 | British TV by year first shown (`tvuk`) | Year of the first broadcast | 4 | 4 | UK | 20 |
| 10 | Cities of France (`citiesfr`) | INSEE municipal population, 1 Jan 2023 | 4 | 5 | FR | 20 |
| 11 | Cities of Spain (`citieses`) | INE municipal register, 1 Jan 2025 | 4 | 5 | ES | 20 |
| 12 | Cities of Italy (`citiesit`) | ISTAT residents, one fixed date | 4 | 5 | IT | 20 |
| 13 | Cities of the Netherlands (`citiesnl`) | CBS residents, 1 Jan 2026 (provisional) | 4 | 4 | NL | 20 |
| 14 | German TV by year first shown (`tvde`) | Year of the first broadcast | 4 | 3 | DE | 8 (rest to check) |
| 15 | Mountains of Europe (`peaks`) | Summit height, m | 3 | 4 | All six (Alps for DE, FR, IT) | 28 |
| 16 | Museums of Europe (`museums`) | Visitors in one year | 3 | 3 | All six | 20 |
| 17 | Tunnels of Europe (`tunnels`) | Length of the main tube, km | 3 | 4 | DE, IT, FR, UK | 19 |
| 18 | F1 circuits (`f1circuits`, theme only) | Lap length of the last layout used, km | 2 | 3 | F1 fans; NL, UK, IT, ES | 21 |

Some ideas I considered and set aside are listed at the end of this part.

### 1. Football grounds of Europe (`grounds`, pack `football`)

| | |
|---|---|
| Number | People allowed in for a home **league** match (seats plus standing places where the ground has them), as given by the club or the national stadium list, Nov 2026. Scope line: "Home league matches, standing included" |
| Why it works | Football is the lasting interest across Europe (see [Triviw categories and trends](../../reports/Triviw%20categories%20and%20trends.md)), and every country has its own grounds. Players get real surprises: Dortmund's terrace makes its ground bigger than Old Trafford, and some Eredivisie grounds hold under 8,000 |
| Sources | The club or league page first (DFL/Bundesliga, Premier League, LaLiga, Lega Serie A, LFP, Eredivisie). To find grounds: [List of football stadiums in Germany](https://en.wikipedia.org/wiki/List_of_football_stadiums_in_Germany) (league capacity, standing included), [List of European stadiums by capacity](https://en.wikipedia.org/wiki/List_of_European_stadiums_by_capacity) (**seats only**, revision 1387308661) and [List of football stadiums in the Netherlands](https://en.wikipedia.org/wiki/List_of_football_stadiums_in_the_Netherlands) |
| Range | 4,501 (Yanmar Stadion, Almere City) to 83,186 (Bernabéu), or 90,000 if Wembley is included |
| Format | `{"compactFrom": null}`, as in Stadium capacity. Themes of 20+ tiles: Bundesliga, Premier League, LaLiga, Serie A, Ligue 1, Eredivisie (lists in Part 2) |

| Ground (club) | Capacity | Read on |
|---|---|---|
| Santiago Bernabéu (Real Madrid) | 83,186 | Europe list |
| Signal Iduna Park (Dortmund) | 81,365 | Germany list and [Westfalenstadion](https://en.wikipedia.org/wiki/Westfalenstadion); 66,099 seated for international matches |
| San Siro (Milan and Inter) | 75,817 | Europe list |
| Allianz Arena (Bayern) | 75,024 | Germany list (Europe list: 75,000) |
| Olympiastadion Berlin (Hertha) | 74,475 | Both lists |
| Old Trafford (Manchester United) | 74,244 | Europe list |
| Metropolitano (Atlético Madrid) | 70,813 | Europe list |
| Stadio Olimpico (Roma, Lazio) | 70,634 | [Its own article](https://en.wikipedia.org/wiki/Stadio_Olimpico) (Europe list: 67,585) |
| Stade Vélodrome (Marseille) | 67,394 | Europe list |
| Tottenham Hotspur Stadium | 62,850 | Europe list |
| Veltins-Arena (Schalke) | 62,271 | Germany list |
| Etihad Stadium (Manchester City) | 61,470 | Europe list |
| Anfield (Liverpool) | 61,276 | Europe list |
| Benito Villamarín (Real Betis) | 60,721 | Europe list |
| Emirates Stadium (Arsenal) | 60,704 | Europe list |
| Johan Cruijff ArenA (Ajax) | 56,120 | Netherlands list (Europe list: 55,445) |
| Parc des Princes (PSG) | 48,229 | Europe list |
| De Kuip (Feyenoord) | 47,500 | Both lists |
| Philips Stadion (PSV) | 35,119 | Netherlands list (Europe list: 35,200) |
| Stadion An der Alten Försterei (Union Berlin) | 22,012 | Germany list |
| Holstein-Stadion (Holstein Kiel) | 15,034 | Germany list |
| Yanmar Stadion (Almere City) | 4,501 | Netherlands list |

**Pitfalls**
- **Seats against league capacity.** German grounds have standing terraces, and the Europe-wide Wikipedia list counts seats only:

  | Ground | League capacity | Seats only |
  |---|---|---|
  | Dortmund | 81,365 | 66,099 (its own article also says 65,829) |
  | Cologne | 49,698 | 43,000 |
  | Bremen | 42,100 | 37,441 |
  | Leipzig | 47,800 | 40,000 |
  | Mönchengladbach | 54,022 | 46,249 |

  Choose league capacity and never mix the two bases.
- **Two Wikipedia pages often disagree.** Stadio Olimpico is 70,634 or 67,585, 4.4% apart; the current Stadium deck uses 70,634. Johan Cruijff ArenA is 56,120 or 55,445. Use the club's own page.
- **Camp Nou is being rebuilt.** It holds about 62,000 now (62,652 with the north stand open) and about 105,000 is planned (104,600 in one report) †, while the Europe list still shows 99,354. Leave it out until the work ends. Sources: [theScore](https://thescore.com/esp_fed/news/3496323), [StadiumDB](https://stadiumdb.com/news/2026/04/spain_80000_fans_at_camp_nou_this_year_barcelona_completes_the_third_tier).
- **Grounds change.** Everton's Hill Dickinson Stadium (52,769) and Goodison Park (39,414) are both still on the Europe list. Stadio Artemio Franchi (40,000) is, from memory, mid-rebuild. Recheck every season.
- **Shared grounds** (San Siro, Olimpico) get one tile, with both clubs named in the detail line.

### 2. Eurovision winners by year (`eurovision`, group Music)

| | |
|---|---|
| Number | Year of the contest the song won, 1956 to 2026. There was no contest in 2020, and 1969 had four winners, so use one of them |
| Why it works | It is Europe's shared TV night, and every country has winners: Germany 2 (1982, 2010), the UK 5, the Netherlands 5, France 5, Italy 3, Spain 2, Ireland 7, Sweden 7. Surprises include Céline Dion winning for Switzerland in 1988 |
| Source | [List of Eurovision Song Contest winners](https://en.wikipedia.org/wiki/List_of_Eurovision_Song_Contest_winners); confirm on the official eurovision.tv history pages |
| Range | 1956 to 2026: 70 contests and 70 different years, so exactly one tile per year |
| Format | `{"kind": "year"}` |

| Song, performer (country) | Year |
|---|---|
| Refrain, Lys Assia (Switzerland): the first winner | 1956 |
| Poupée de cire, poupée de son, France Gall (Luxembourg) | 1965 |
| Puppet on a String, Sandie Shaw (UK) | 1967 |
| Waterloo, ABBA (Sweden) | 1974 |
| Ding-a-dong, Teach-In (Netherlands) | 1975 |
| Ein bißchen Frieden, Nicole (Germany) | 1982 |
| Ne partez pas sans moi, Céline Dion (Switzerland) | 1988 |
| Love Shine a Light, Katrina and the Waves (UK) | 1997 |
| Hard Rock Hallelujah, Lordi (Finland) | 2006 |
| Satellite, Lena (Germany) | 2010 |
| Euphoria, Loreen (Sweden) | 2012 |
| Rise Like a Phoenix, Conchita Wurst (Austria) | 2014 |
| Arcade, Duncan Laurence (Netherlands) | 2019 |
| Zitti e buoni, Måneskin (Italy) | 2021 |
| Wasted Love, JJ (Austria) | 2025 |
| Bangaranga, Dara (Bulgaria) | 2026 |

**Pitfalls**
- **Never order by points.** The scoring changed too much: the 1964 winner had 49 points, the four 1969 winners 18 each, and the 2017 winner a record 758.
- **Titles with numbers in them break the "no number in the label" rule.** Examples are "1944" (2016) and "Insieme: 1992" (1990). Label those by artist, or leave them out; 2016's subject is a painful one anyway.
- **Keep the facts about the music.** Several years carry political context, and politics as a subject is banned.

### 3. Champions League finals by year (`uclfinals`, pack `football`)

| | |
|---|---|
| Number | Calendar year the European Cup or Champions League final was played |
| Why it works | Fans remember their club's finals. There is one final a year from 1956 to 2026 (71 tiles), and German clubs appear often: Bayern, Dortmund and Hamburg won, and Eintracht Frankfurt (1960), Gladbach (1977) and Leverkusen (2002) lost |
| Source | UEFA.com history; [List of European Cup and UEFA Champions League finals](https://en.wikipedia.org/wiki/List_of_European_Cup_and_UEFA_Champions_League_finals) to find them |
| Range | 1956 to 2026 |
| Format | `{"kind": "year"}`. Label the match, for example "Dortmund beat Juventus in Munich" |

| Final | Year |
|---|---|
| Real Madrid 4–3 Reims, Paris: the first final | 1956 |
| Celtic 2–1 Inter, Lisbon | 1967 |
| Bayern beat Atlético Madrid in a replay, Brussels | 1974 |
| Nottingham Forest 1–0 Malmö, Munich | 1979 |
| Hamburger SV 1–0 Juventus, Athens | 1983 |
| PSV beat Benfica on penalties, Stuttgart | 1988 |
| Ajax 1–0 Milan, Vienna | 1995 |
| Borussia Dortmund 3–1 Juventus, Munich | 1997 |
| Manchester United 2–1 Bayern, Barcelona | 1999 |
| Liverpool beat Milan on penalties after 3–3, Istanbul | 2005 |
| Chelsea beat Bayern on penalties, Munich | 2012 |
| Bayern 2–1 Dortmund, Wembley | 2013 |
| Real Madrid 4–1 Atlético after extra time, Lisbon | 2014 |
| Bayern 1–0 PSG, Lisbon | 2020 |
| PSG 5–0 Inter, Munich | 2025 |
| PSG beat Arsenal on penalties, Budapest | 2026 |

**Pitfalls**
- **Season label against year.** The "2024–25" final was played in 2025. Use the year of the final, and keep the season out of the detail line, or it gives the answer away.
- **Leave out 1985,** the Heysel disaster. Keep the 2020 fact away from the pandemic.
- **Clubs repeat.** Real Madrid won 15 finals, so each tile must name the match, not the club.

### 4. Cities of Germany (`citiesde`, group World)

| | |
|---|---|
| Number | Residents with their main home in the municipality, official figure at 31 Dec 2025. This is the update from the 2022 census by the state statistics offices |
| Sources | Destatis, [Städte nach Fläche, Bevölkerung und Bevölkerungsdichte](https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Administrativ/05-staedte.html): every town, 31 Dec 2024, Excel only. The 31 Dec 2025 figures are collected on [Liste der Großstädte in Deutschland](https://de.wikipedia.org/wiki/Liste_der_Gro%C3%9Fst%C3%A4dte_in_Deutschland); Bonn's own page shows the same 323,587 † ([bonn.de](https://www.bonn.de/themen-entdecken/wirtschaft-wissenschaft/jahreswirtschaftsbericht-2026/standortentwicklung/demographische-entwicklung.php)) |
| Licence | [Destatis Open Data](https://www.destatis.de/DE/Service/OpenData/_inhalt.html): Datenlizenz Deutschland 2.0. The [licence text](https://spdx.org/licenses/DL-DE-BY-2.0.html) allows "commercial and non-commercial use" if the source note gives the provider, "dl-de/by-2-0" and a link to the dataset; changes must be marked |
| Why it works | Germans know their cities, and there are surprises: Leipzig is now bigger than Stuttgart, Bielefeld bigger than Bonn, and Kaiserslautern only just passes 100,000 |
| Range | 100,247 (Kaiserslautern, the smallest city over 100,000) to 3,700,577 (Berlin). Famous small towns from the Destatis file can take it down to thousands |
| Format | `{"sig": 3}` as in Population; check collisions (below) or use 4 figures |

| City | Residents | City | Residents |
|---|---|---|---|
| Berlin | 3,700,577 | Nuremberg | 531,159 |
| Hamburg | 1,869,473 | Hanover | 522,803 |
| Munich | 1,505,036 | Bielefeld | 331,419 |
| Cologne | 1,025,523 | Bonn | 323,587 |
| Frankfurt am Main | 760,656 | Freiburg | 238,299 |
| Düsseldorf | 619,444 | Rostock | 204,929 |
| Leipzig | 615,932 | Potsdam | 185,137 |
| Stuttgart | 609,365 | Heidelberg | 156,092 |
| Dortmund | 600,880 | Jena | 109,353 |
| Bremen | 588,413 | Kaiserslautern | 100,247 |

**Pitfalls**
- **The register count is not the official figure.** The Europe-wide list gives Berlin as 3,913,644, cited to Berlin's statistics office. That is the resident register, which [Einwohnerentwicklung von Berlin](https://de.wikipedia.org/wiki/Einwohnerentwicklung_von_Berlin) gives as 3,878,100 at the end of 2023. The official, census-based figure is 3,700,577, 5.8% lower. Use the official one.
- **Pre-census figures are out of date.** English Wikipedia still shows 31 Dec 2021 estimates ([list](https://en.wikipedia.org/wiki/List_of_cities_in_Germany_by_population)): Cologne 1,073,096 there against 1,025,523 now, 4.6% apart. The 2022 census lowered many cities.
- **At 3 significant figures, close values show the same number.** Ulm (130,288) and Wolfsburg (129,813) both show 130K. Pick one.
- **The 16 states are too few for a deck of their own.** Their only up-to-date source is the Destatis [Bundesländer](https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Administrativ/02-bundeslaender.html) file (31 Dec 2024). The state table on [Land (Deutschland)](https://de.wikipedia.org/wiki/Land_(Deutschland)) is still on pre-census 2020 figures.

### 5. Islands of Europe (`islands`, group World)

| | |
|---|---|
| Number | Land area of the island itself in km², from one source throughout. Not the municipality, and not the island group |
| Source | [List of European islands by area](https://en.wikipedia.org/wiki/List_of_European_islands_by_area) to find them; check against each island's own article or the national survey |
| Why it works | These are holiday islands almost everyone knows: Mallorca, the Canaries, Sylt, Rügen, the Isle of Wight, Texel. There are surprises: Rügen is bigger than Lanzarote, and Sylt is smaller than Jersey |
| Range | 99 km² (Sylt) to 101,826 km² (Iceland), or 209,331 km² with Great Britain |
| Format | `{"suffix": " km²", "sig": 3}`, as in Area |

| Island | km² | Island | km² |
|---|---|---|---|
| Iceland | 101,826 | Rügen | 926 |
| Ireland | 84,421 | Lanzarote | 846 |
| Sicily | 25,662 | Madeira | 741 |
| Sardinia | 24,099 | Menorca | 694 |
| Cyprus | 9,251 | Corfu | 592 |
| Corsica | 8,741 | Bornholm | 588 |
| Crete | 8,312 | Isle of Man | 572 |
| Mallorca | 3,640 | Ibiza | 571 |
| Gotland | 2,994 | Usedom | 445 |
| Tenerife | 2,034 | Isle of Wight | 381 |
| Gran Canaria | 1,560 | Malta | 246 |
| Rhodes | 1,398 | Elba | 224 |
| Fehmarn | 185 | Texel | 170 |
| Jersey | 119 | Sylt | 99 |

**Pitfalls**
- **One island can have three areas.** Great Britain is 209,331 km² in [its own article](https://en.wikipedia.org/wiki/Great_Britain) ("excluding the much smaller surrounding islands"), 218,634 in List of islands by area (today's Area deck), and 229,048 on the European list: a 9% spread. Sicily is 25,662 here and 25,498 in the Area deck; Mallorca is 3,640 here and 3,630 in the Area deck.
- **Island or municipality.** Say "the island" every time.
- **Islands shared between countries,** such as Usedom (which includes the Polish part) and Ireland: keep the wording neutral and leave border facts out.
- **Some are not geographically in Europe.** The page marks the Canaries and Madeira as "geographically African" and Cyprus as geographically Asian. Keep them anyway, because Europeans holiday there.

### 6. Prices in Germany (`pricesde`, group Everyday things)

| | |
|---|---|
| Number | Official list price in Germany, in euros, VAT included, for one item or one stated period (a month or a year), on a stated date (Nov 2026) |
| Sources | The seller's own price page and the law for official fees. Keep a dated copy of each page |
| Why it works | It is what the tester asked for: things Germans actually buy, in euros, on the same basis |
| Range | €0.95 to €7,999, or €35,600 with a car |
| Format | Euro, with the symbol placed the German way (§4) |

| Item | Price (€) | Source |
|---|---|---|
| Stamp for a postcard or standard letter (Germany) | 0.95 | [Deutsche Post](https://www.deutschepost.de/de/b/briefe-in-deutschland.html) † |
| Personal ID card (Personalausweis), applicant aged 24 or over | 46 | [PAuswGebV](https://www.gesetze-im-internet.de/pauswgebv/BJNR147700010.html) †; under 24: 27.60 |
| Deutschlandticket, one month | 63 | [Federal Government](https://www.bundesregierung.de/breg-de/suche/9-euro-ticket-nachfolge-2134074), [bahn.de](https://int.bahn.de/en/faq/deutschlandticket-cost-new) † |
| Passport (Reisepass), aged 24 or over | 70 | [Berlin service page](https://service.berlin.de/dienstleistung/121151/pdf/) † (check against the fee regulation) |
| PlayStation Portal | 249.99 | Recommended price since 2 Apr 2026, [WinFuture](https://winfuture.de/news,157786.html) † |
| PlayStation 5 Digital Edition | 599.99 | Same |
| PlayStation 5 | 649.99 | Same |
| iPhone 17e | from 849 | [apple.com/de](https://www.apple.com/de/shop/buy-iphone/iphone-17) |
| PlayStation 5 Pro | 899.99 | WinFuture † |
| iPhone 17, 256 GB | 1,099 | apple.com/de |
| iPhone Air | from 1,299 | apple.com/de |
| iPhone 18 Pro | from 1,449 | apple.com/de |
| iPhone Duo | from 2,299 | apple.com/de |
| BahnCard 100, 2nd class, one year | 4,899 | [bahn.de](https://www.bahn.de/angebot/bahncard/bahncard100/bahncard100), as of Nov 2026 |
| BahnCard 100, 1st class, one year | 7,999 | bahn.de |
| VW Golf eTSI (mild hybrid) | from 35,600 | [Autohaus](https://www.autohaus.de/nachrichten/autohersteller/neuer-hybridantrieb-bei-vw-golf-und-t-roc-mit-doppelherz-3840323), July 2026 † |

**Pitfalls**
- **Prices change on set dates.**
  - The stamp is due to go from €0.95 to €1.15 on 1 Jan 2027, if the Bundesnetzagentur approves ([Deutsche Post press release](https://group.dhl.com/de/presse/pressemitteilungen/2026/deutsche-post-ag-passt-briefporto-und-produkte-zum-ersten-januar-2027-an.html)) †.
  - The Deutschlandticket went €49 → €58 (2025) → €63 (2026) †.
  - Sony added €100 to the PS5 on 2 Apr 2026 †.

  Date every tile, and refresh the deck yearly, as `decks/NOTES.md` already asks for Price.
- **VAT.** German shop prices include 19% VAT, while US list prices leave sales tax out. Never convert dollars to euros: the iPhone 18 Pro is $1,199 in today's deck and from €1,449 in Germany.
- **"From" prices depend on the version.** Golf prices run from €24,190 (Rabbit trim, an Austrian VW page) to €44,700 for the plug-in hybrid in Germany †. Name the exact version, or keep cars to a few tiles.
- **Some things have no official price at all:** a Döner, Bundesliga tickets, and theme-park and train tickets that change with demand. Oktoberfest beer is ruled out anyway as alcohol.
- **Monthly and one-off prices can share a deck** only if the label says which ("Deutschlandticket, one month").
- **Fetch pages can show the wrong country.** A Netflix help page showed me prices in rupees, apparently for the fetcher's own location. Read the German page from Germany, or use pages that state the country in the text.

### 7. Airports of Europe (`airports`, group World)

| | |
|---|---|
| Number | Passengers in 2025 (arriving plus departing, as the airport or national authority reports them) |
| Source | The airport and national figures (Aena, ADV in Germany, the UK CAA, Schiphol, ADP), collected in the 2025 table of [List of the busiest airports in Europe](https://en.wikipedia.org/wiki/List_of_the_busiest_airports_in_Europe) |
| Why it works | Everyone flies, and holiday airports beat capitals: Palma (33.8M) handles more than Berlin (26.1M), and so does Málaga |
| Range | 4,618,810 (Corfu, 100th) to 84,482,126 (Heathrow) |
| Format | `{"sig": 3}` |

| Airport | 2025 passengers | Airport | 2025 passengers |
|---|---|---|---|
| London Heathrow | 84,482,126 | Dublin | 36,420,915 |
| Istanbul | 84,437,710 | Athens | 33,993,746 |
| Paris Charles de Gaulle | 72,029,407 | Palma de Mallorca | 33,806,427 |
| Amsterdam Schiphol | 68,771,592 | Manchester | 32,072,136 |
| Madrid Barajas | 68,118,754 | Málaga | 26,760,549 |
| Frankfurt | 63,189,666 | Berlin Brandenburg | 26,050,740 |
| Barcelona | 57,483,036 | Alicante–Elche | 19,950,394 |
| Rome Fiumicino | 51,306,744 | Nice | 15,226,077 |
| Munich | 43,394,442 | Eindhoven | 6,956,486 |
| London Gatwick | 42,775,241 | Corfu | 4,618,810 |

**Pitfalls**
- **Heathrow and Istanbul are only 0.05% apart.** Three figures still separate them (84.5M and 84.4M), but keep that pair to Hard.
- **Some German figures are rounded:** Düsseldorf 21,000,000, Hamburg 14,800,000, Cologne Bonn 10,100,000. Use ADV's exact counts.
- **Countries count transit passengers differently.** Use one year only, and refresh yearly.
- **Label the airport, not the city.** London has several airports, and so does Istanbul.

### 8. Brands from Germany, year founded (`brandsde`, group History; template for each country)

| | |
|---|---|
| Number | Year the business that carries the name began, as the company's own history page states it, with one tile per year |
| Sources | Company history pages: [Haribo](https://www.haribo.com/en/about-us/history) and [Ritter Sport](https://ritter-sport.com/history) †. To find them: [List of companies of Germany](https://en.wikipedia.org/wiki/List_of_companies_of_Germany), Founded column |
| Why it works | These are brands Germans use every day, with surprises: Faber-Castell (1761) and Birkenstock (1774) are older than the United States, and Zalando dates only from 2008 |
| Range | 1731 to 2008 |
| Format | `{"kind": "year"}` |

| Brand | Year | Brand | Year |
|---|---|---|---|
| Zwilling J. A. Henckels | 1731 | Miele | 1899 |
| Faber-Castell | 1761 | Audi | 1910 |
| Birkenstock | 1774 | Ritter Sport | 1912 † |
| Siemens | 1847 | BMW | 1916 |
| WMF | 1853 | Haribo | 1920 † |
| Opel | 1862 | Porsche | 1931 |
| Bayer | 1863 | Puma | 1948 |
| BASF | 1865 | Tchibo | 1949 |
| Continental | 1871 | SAP | 1972 |
| Bosch | 1886 | dm-drogerie markt | 1973 |
| Bahlsen | 1889 | Zalando | 2008 |

**Pitfalls**
- **Definitions vary a lot.**
  - Adidas is 1924 on the list (the Dassler brothers' first company) but 1949 in today's Year founded deck (the Adidas name).
  - Lidl is listed as 1930, Aldi as 1913 and Tesa (as Tesa SE) as 2001.
  - The Lufthansa Group is listed as 1955, Deutsche Bahn as 1994 (the company, not German railways) and Mercedes-Benz as 1883.
  - Haribo is 1920 on its own page; Wikipedia says it was registered on 13 Dec 1920, and some sites say 1922 †.

  Write one definition in the scope line, and drop brands where the year is unclear.
- **Keep facts pleasant.** Leave out 1933–45 histories, such as how Volkswagen was founded.
- **Same-year collisions need choosing:** SAP and Rossmann (1972), Tchibo and Otto (1949), Hugo Boss and Adidas-as-listed (1924).
- **Leave alcohol brands out,** following the owner's rule.

### 9. British TV by year first shown (`tvuk`, UK pick)

| | |
|---|---|
| Number | Year the original series was first broadcast |
| Source | [List of longest-running British television programmes](https://en.wikipedia.org/wiki/List_of_longest-running_British_television_programmes); confirm on BBC or ITV pages |
| Range | 1958 to 2015 in the samples |

| Show | Year | Show | Year |
|---|---|---|---|
| Blue Peter | 1958 | Hollyoaks | 1995 |
| Coronation Street | 1960 | Who Wants to Be a Millionaire? | 1998 |
| Doctor Who | 1963 | Loose Women | 1999 |
| Top of the Pops | 1964 | I'm a Celebrity...Get Me Out of Here! | 2002 |
| Gardeners' World | 1968 | QI | 2003 |
| Emmerdale | 1972 | Strictly Come Dancing | 2004 |
| Top Gear (original) | 1977 | The One Show | 2006 |
| Grange Hill | 1978 | The Great British Bake Off | 2010 |
| Countdown | 1982 | Gogglebox | 2013 |
| EastEnders | 1985 | Taskmaster | 2015 |

**Pitfalls**
- **Relaunches.** Top Gear started in 1977 but the format people know dates from 2002. Doctor Who has gaps. University Challenge ran from 1962 and again from 1994, and Mastermind from 1972 and again from 2001. Millionaire ran from 1998 and again from 2018. Love Island is listed from 2015. Use "first shown" and check every revival.
- **Same-year collisions:** 1964 (Match of the Day, Top of the Pops), 1972 (Emmerdale, Newsround, Mastermind), 2005 (The Apprentice, Dragons' Den), 2009 (Pointless, The Chase), 2015 (Love Island, Taskmaster).
- **Leave out politics and religion:** Panorama, Question Time, Have I Got News for You, Songs of Praise.

### 10 to 13. Cities of France, Spain, Italy and the Netherlands

These use the same rules as Cities of Germany: the municipality boundary, the national office's figure, one date per deck, and `{"sig": 3}` with collisions checked.

**Cities of France (`citiesfr`)**

INSEE municipal population for 2023 (as of 1 Jan 2023, published Dec 2025), via [List of communes in France with over 20,000 inhabitants](https://en.wikipedia.org/wiki/List_of_communes_in_France_with_over_20,000_inhabitants). The licence is Licence Ouverte 2.0 (§5).

| City | Population | City | Population |
|---|---|---|---|
| Paris | 2,103,778 | Lille | 238,246 |
| Marseille | 886,040 | Rennes | 230,890 |
| Lyon | 519,127 | Reims | 177,674 |
| Toulouse | 514,819 | Le Havre | 166,687 |
| Nice | 357,737 | Grenoble | 156,140 |
| Nantes | 327,734 | Brest | 142,346 |
| Montpellier | 310,240 | Annecy | 132,117 |
| Strasbourg | 293,771 | Avignon | 92,188 |
| Bordeaux | 267,991 | La Rochelle | 79,851 |
| Ajaccio | 76,320 | Cannes | 74,350 |

Pitfalls:
- **Paris has three figures:** 2,103,778 (2023 municipal population), 2,048,472 (INSEE estimate for 1 Jan 2025, on the Europe-wide list) and 2,102,650 (today's Population deck).
- **Communes are small.** Lyon's commune (519k) is a fraction of the metropolitan area, so say "within city limits".

**Cities of Spain (`citieses`)**

INE municipal register at 1 Jan 2025, via [Anexo: Municipios de España por población](https://es.wikipedia.org/wiki/Anexo:Municipios_de_Espa%C3%B1a_por_poblaci%C3%B3n). Madrid and Barcelona match the Europe-wide list exactly.

| City | Population | City | Population |
|---|---|---|---|
| Madrid | 3,506,730 | Bilbao | 351,124 |
| Barcelona | 1,731,649 | Córdoba | 323,262 |
| Valencia | 840,792 | Vitoria | 260,699 |
| Zaragoza | 693,091 | Granada | 233,975 |
| Seville | 689,423 | Santa Cruz de Tenerife | 211,957 |
| Málaga | 599,063 | San Sebastián | 189,866 |
| Murcia | 479,405 | Marbella | 159,786 |
| Palma | 434,786 | Salamanca | 146,110 |
| Las Palmas de Gran Canaria | 381,868 | Toledo | 87,216 |
| Alicante | 366,221 | Benidorm | 77,327 |

Pitfall: English Wikipedia's [list](https://en.wikipedia.org/wiki/List_of_municipalities_of_Spain) is still on 1 Jan 2019 figures (Madrid 3,266,126). Madrid alone has grown 7.4% since, so never mix the two.

**Cities of Italy (`citiesit`)**

ISTAT residents at 28 Feb 2026, via [Comuni d'Italia per popolazione](https://it.wikipedia.org/wiki/Comuni_d%27Italia_per_popolazione). The licence is CC BY 4.0 (§5).

| City | Population | City | Population |
|---|---|---|---|
| Rome | 2,744,528 | Venice | 249,434 |
| Milan | 1,363,713 | Padua | 208,360 |
| Naples | 903,998 | Parma | 199,705 |
| Turin | 855,948 | Rimini | 150,781 |
| Palermo | 625,765 | Cagliari | 145,901 |
| Genoa | 566,569 | Bergamo | 120,744 |
| Bologna | 391,724 | Bolzano | 107,030 |
| Florence | 361,574 | Lecce | 94,406 |
| Bari | 316,175 | Pisa | 90,269 |
| Verona | 255,313 | Como | 83,027 |

Pitfalls:
- **ISTAT updates every month.** The Europe-wide list has Rome at 2,745,062 on 1 Jan 2026, against 2,744,528 here. Fix one date, 1 Jan 2026.
- **Collisions at 3 figures:** Prato (198,777) and Trieste (198,552) both show 199K; Siena (53,170) and Sanremo (53,209) both show 53.2K.
- **The comune of Venice includes the mainland,** so the historic centre is much smaller. That is a fair surprise, but the detail line should say "the whole comune".

**Cities of the Netherlands (`citiesnl`)**

CBS provisional figures for 1 Jan 2026, via [Lijst van grootste gemeenten in Nederland](https://nl.wikipedia.org/wiki/Lijst_van_grootste_gemeenten_in_Nederland). The licence is CC BY 4.0 (§5).

| Municipality | Population | Municipality | Population |
|---|---|---|---|
| Amsterdam | 942,504 | Haarlem | 168,946 |
| Rotterdam | 674,485 | Amersfoort | 163,766 |
| The Hague | 569,076 | Zwolle | 134,143 |
| Utrecht | 378,278 | Leiden | 130,302 |
| Eindhoven | 249,873 | Maastricht | 126,017 |
| Groningen | 244,829 | Dordrecht | 122,933 |
| Almere | 232,650 | Alkmaar | 113,170 |
| Tilburg | 230,757 | Delft | 110,044 |
| Breda | 190,171 | Arnhem | 172,002 |
| Nijmegen | 189,850 | Schiermonnikoog | 972 ([en list](https://en.wikipedia.org/wiki/List_of_municipalities_of_the_Netherlands), the least populated) |

Pitfalls:
- **The figures are provisional,** and CBS revises them.
- **Collisions at 3 figures:** Breda and Nijmegen both show 190K; Leiden and Leeuwarden (130,179) both show 130K.
- **Some municipalities are not towns.** Haarlemmermeer (166,996) and Zaanstad (165,235) have no town of that name, so leave them out.

### 14. German TV by year first shown (`tvde`)

| Show | First shown | Source |
|---|---|---|
| Tagesschau (news) | 1952 (26 Dec) | [Vodafone feature](https://www.vodafone.de/featured/article/sendungen-meilensteine-der-deutschen-tv-geschichte-196453) † |
| Sandmännchen | 1959 (22 Nov in the East; the West German version followed days later) | Search summary † |
| Tatort | 1970 (29 Nov) | † |
| Die Sendung mit der Maus | 1971 (one page says 1974) | † |
| Wetten, dass..? | 1981 | † |
| Lindenstraße | 1985 (8 Dec) | † |
| Gute Zeiten, schlechte Zeiten | 1992 (11 May) | [1992 in German television](https://en.wikipedia.org/wiki/1992_in_German_television) † |
| Wer wird Millionär? | 1999 (3 Sep) | [Wikipedia](https://en.wikipedia.org/wiki/Wer_wird_Million%C3%A4r%3F) † |

Still to check: Deutschland sucht den Superstar, Ich bin ein Star – Holt mich hier raus!, Germany's Next Topmodel, Die Höhle der Löwen, The Masked Singer, Verstehen Sie Spaß?, Das Traumschiff, Pumuckl, Bauer sucht Frau, Der Bergdoktor, Dark, Babylon Berlin and Stromberg. The search budget ran out before I could.

Pitfalls:
- **East and West starts differ** (Sandmännchen).
- **Names changed.** Die Sendung mit der Maus began under another title, which explains the 1971 against 1974.
- **Revivals** (Wetten, dass..?, Pumuckl).
- **Tagesschau is news,** so keep its fact off politics.
- **Tatort is a crime drama.** The show itself is allowed, but its fact must not be about a crime.

### 15. Mountains of Europe (`peaks`)

| | |
|---|---|
| Number | Summit height above sea level, m |
| Source | [List of highest points of European countries](https://en.wikipedia.org/wiki/List_of_highest_points_of_European_countries) and each peak's article |
| Range | 163 m (Monaco's highest point) to 5,642 m (Elbrus) |

| Peak (country) | m | Peak (country) | m |
|---|---|---|---|
| Elbrus (Russia) | 5,642 | Rysy (Poland) | 2,499 |
| Mont Blanc (France and Italy) | 4,808 | Galdhøpiggen (Norway) | 2,469 |
| Dufourspitze (Switzerland) | 4,634 | Mount Pico (Portugal) | 2,351 |
| Grossglockner (Austria) | 3,798 | Hvannadalshnúkur (Iceland) | 2,110 |
| Teide (Spain) | 3,718 | Kebnekaise (Sweden) | 2,097 |
| Mulhacén (mainland Spain) | 3,482 | Sněžka (Czechia) | 1,603 |
| Zugspitze (Germany) | 2,962 | Ben Nevis (UK) | 1,345 |
| Coma Pedrosa (Andorra) | 2,942 | Halti (Finland) | 1,324 |
| Musala (Bulgaria) | 2,925 | Carrauntoohil (Ireland) | 1,039 |
| Mount Olympus (Greece) | 2,917 | Monte Titano (San Marino) | 749 |
| Triglav (Slovenia) | 2,864 | Signal de Botrange (Belgium) | 694 |
| Gerlachovský štít (Slovakia) | 2,655 | Vaalserberg (Netherlands) | 321 |
| Liechtenstein's top (Vorder Grauspitz) | 2,599 | Møllehøj (Denmark proper) | 171 |
| Moldoveanu (Romania) | 2,544 | Chemin des Révoires (Monaco) | 163 |

Pitfalls:
- **Heights move.** Mont Blanc's snow cap changes it every year (4,808 on this list, 4,806 in today's Height deck). Kebnekaise's glacier summit is shrinking. Mount Olympus is 2,917 here and 2,918 in the Height deck.
- **Mont Blanc's summit lies on a disputed French–Italian border.** Don't call it "Italy's highest point".
- **Elbrus sits on the Europe–Asia line** only by convention.
- **Players don't know these numbers well,** so add the Alpine and cycling names they do know: Watzmann, Feldberg, Brocken, Matterhorn, Eiger, Mont Ventoux, Alpe d'Huez, Col du Tourmalet. Their values still need checking.

### 16. Museums of Europe (`museums`)

| | |
|---|---|
| Number | Visitors in one calendar year: 2025 where there is a figure, otherwise 2024 marked as such |
| Source | The museum's annual report or The Art Newspaper survey, via [List of most-visited museums](https://en.wikipedia.org/wiki/List_of_most-visited_museums) |

| Museum | Visitors (year) | Museum | Visitors (year) |
|---|---|---|---|
| Louvre | 9,000,000 (2025) | Prado | 3,457,057 (2024) |
| Palace of Versailles | 8,400,000 (2025) | Centre Pompidou | 3,204,369 (2024) |
| Natural History Museum, London | 7,117,000 (2025) | Uffizi | 2,908,828 (2024) |
| Vatican Museums | 6,934,000 (2025) | Science Museum, London | 2,827,242 (2024) |
| British Museum | 6,440,120 (2025) | Rijksmuseum | 2,500,000 (2024) |
| Tate Modern | 4,603,025 (2024) | Galleria dell'Accademia | 2,189,103 (2024) |
| Hermitage | 3,846,375 (2025) | Van Gogh Museum | 1,840,000 |
| Musée d'Orsay (with the Orangerie) | 3,751,000 (2024) | Kunsthistorisches Museum | 1,688,509 |
| Victoria and Albert Museum | 3,525,700 (2024) | Acropolis Museum | 1,451,727 |
| National Gallery, London | 3,203,451 (2024) | Guggenheim Bilbao | 1,301,343 (2024) |

Pitfalls:
- **The years are mixed**, so wait for one complete year.
- **Collisions:** the Centre Pompidou and the National Gallery both show 3.20M.
- **Closures distort the numbers.** From memory, not checked this session: the Pompidou is closed for a long renovation and the Pergamon is shut.
- **Musée d'Orsay's figure includes the Orangerie.**
- **No German museum is on the list.** Use the museums' own reports, for example the Deutsches Museum and the Museumsinsel.

### 17. Tunnels of Europe (`tunnels`)

| | |
|---|---|
| Number | Length of the tunnel's main tube |
| Source | [List of longest tunnels](https://en.wikipedia.org/wiki/List_of_longest_tunnels), from the operators' figures |
| Format | `{"kind": "distance", "sig": 3}` |

| Tunnel (type) | Length | Tunnel (type) | Length |
|---|---|---|---|
| Gotthard Base (rail) | 57,104 m | Vereina (rail) | 19,058 m |
| Brenner Base (rail, being built) | 55,000 m | Vaglia (rail) | 18,711 m |
| Channel Tunnel (rail) | 50,450 m | Gotthard Road Tunnel | 16,918 m |
| Lötschberg Base (rail) | 34,577 m | Furka Base (rail) | 15,442 m |
| Koralm (rail) | 32,900 m | Ceneri Base (rail) | 15,400 m |
| Guadarrama (rail) | 28,377 m | Ryfylke (road) | 14,400 m |
| Semmering Base (rail, being built) | 27,300 m | Arlberg Road Tunnel | 13,972 m |
| Rogfast (road, being built) | 26,700 m | Mont Cenis / Fréjus (rail) | 13,719 m |
| Lærdal (road) | 24,510 m | Simplon (rail) | 19,803 m |
| Seikan, Japan (rail), for contrast | 53,850 m | | |

Pitfalls:
- **Twin tubes differ in length.** Gotthard's tubes are 57,104 and 57,017 m.
- **Leave out tunnels still being built** (Brenner, Semmering, Rogfast, Fehmarnbelt), or say so.
- **Many values sit between 13 and 20 km.** Add short famous ones, such as the old Elbe Tunnel and the Rennsteig tunnel (values to check), to widen the range.

### 18. F1 circuits by lap length (`f1circuits`, a theme of 20 tiles, Hard only)

The values are the "last length used" on [List of Formula One circuits](https://en.wikipedia.org/wiki/List_of_Formula_One_circuits), which says 78 circuits have hosted a Grand Prix:

| Circuit | km | Circuit | km |
|---|---|---|---|
| Monaco | 3.337 | Bahrain | 5.412 |
| Zandvoort | 4.259 | Madring (Madrid) | 5.414 |
| Interlagos | 4.309 | Lusail | 5.419 |
| Gilles Villeneuve | 4.361 | Circuit of the Americas | 5.513 |
| Hungaroring | 4.381 | Monza | 5.793 |
| Magny-Cours | 4.411 | Paul Ricard | 5.842 |
| Hockenheimring | 4.574 | Baku | 6.003 |
| Portimão | 4.653 | Jeddah | 6.174 |
| Barcelona-Catalunya | 4.657 | Las Vegas | 6.201 |
| Imola | 4.909 | Spa-Francorchamps | 7.004 |
| AVUS (Berlin) | 8.300 | | |

Verdict: fans enjoy it, but values sit metres apart (Portimão 4.653 against Barcelona 4.657), and the old long layouts (the Nürburgring Nordschleife, Pescara) need their own checked figures. Use it as a theme for F1 fans only.

### Considered and set aside

| Idea | Why not, or not yet |
|---|---|
| One "Cities of Europe" deck mixing countries | "City limits" mean different things in each country. London is 9,122,909 (Greater London, ONS, mid-2025), Paris 2,048,472 (the small commune), Berlin 3.70M or 3.91M, and the dates run from 2022 (Kyiv) to 2026. National decks are cleaner |
| UK cities | ONS districts are uneven: Birmingham district is 1,176,960, while Manchester district is a small slice of Greater Manchester. If ever needed, use ONS built-up areas |
| Train top speeds (ICE, TGV, Eurostar, AVE) | Too many share 300 or 320 km/h, which breaks the no-repeat rule. Add one or two to Speed instead |
| League titles, Champions League titles, Ballon d'Or | Small counts that repeat (the old catalogue's finding) |
| Club valuations, club revenues | Estimates, and only 20 to 30 clubs are published |
| Eurovision points | Not comparable across scoring systems (see deck 2) |
| European languages by speakers | Speaker counts are estimates that vary by source, and the usual upstream (Ethnologue) is a paid database. Not checked this session |
| Christmas markets | "First mentioned" years are fuzzy, and visitor counts are estimates |
| Bundesliga club members | Clubs report the figures themselves, and they grow monthly |
| Castles by year built | Building took decades, so the years are fuzzy |
| Theme parks by visitors | Only about 20 parks are published (TEA Global Experience Index). I confirmed only Disneyland Park Paris at about 10.2M for 2024 †, via [Blooloop](https://blooloop.com/theme-park/in-depth/top-theme-parks-europe/). Possible as a 20-tile theme later |
| Sunshine hours by city | I could not read the Europe table (the page cut off). National weather services' 1991–2020 averages are the source to try |
| Oktoberfest, beer, wine | Alcohol, ruled out |

---

## 2. Country picks

The game can tell the country from the time zone (zones in §4). Each pick below is either one of the decks above or a theme inside one.

| Country | Pick 1 | Pick 2 | Pick 3 |
|---|---|---|---|
| **Germany** (DE) | Cities of Germany (#4) | Bundesliga grounds, a theme of #1 | Prices in Germany (#6). Brands from Germany (#8) and German TV (#14) next |
| **United Kingdom** (UK) | Premier League grounds, a theme of #1 | British TV by year (#9) | Islands of Britain and Ireland, a theme of #5. No cities deck (see above) |
| **France** (FR) | Cities of France (#10) | Ligue 1 grounds, a theme of #1 | Mountains (#15) with the Alps and Tour de France climbs added |
| **Spain** (ES) | Cities of Spain (#11) | LaLiga grounds, a theme of #1 (no Camp Nou until it is finished) | Spain's islands, a theme of #5 |
| **Italy** (IT) | Cities of Italy (#12) | Serie A grounds, a theme of #1 | Islands and peaks of Italy (Sicily, Sardinia, Elba; Mont Blanc, Etna and Vesuvius to check) |
| **Netherlands** (NL) | Cities of the Netherlands (#13) | Eredivisie grounds, a theme of #1 | Dutch tiles in Eurovision (1957, 1959, 1969, 1975, 2019) and Champions League finals (Feyenoord 1970, Ajax 1971–73 and 1995, PSV 1988) |

**League ground themes, as read this session.**

**Bundesliga and 2. Bundesliga**, league capacity, from the Germany list:

| Ground (club) | Capacity |
|---|---|
| Signal Iduna Park (Dortmund) | 81,365 |
| Allianz Arena (Bayern) | 75,024 |
| Olympiastadion (Hertha) | 74,475 |
| Veltins-Arena (Schalke) | 62,271 |
| MHPArena (Stuttgart) | 60,058 |
| Deutsche Bank Park (Frankfurt) | 59,500 |
| Volksparkstadion (HSV) | 57,000 |
| Merkur Spiel-Arena (Düsseldorf) | 54,600 |
| Borussia-Park (Gladbach) | 54,022 |
| Max-Morlock-Stadion (Nürnberg) | 50,000 |
| RheinEnergieStadion (Köln) | 49,698 |
| Fritz-Walter-Stadion (Kaiserslautern) | 49,327 |
| Heinz-von-Heiden-Arena (Hannover) | 49,000 |
| Red Bull Arena (Leipzig) | 47,800 |
| Weserstadion (Bremen) | 42,100 |
| Europa-Park Stadion (Freiburg) | 34,700 |
| Mewa Arena (Mainz) | 34,034 |
| Rudolf-Harbig-Stadion (Dresden) | 32,066 |
| WWK Arena (Augsburg) | 30,660 |
| BayArena (Leverkusen) | 30,210 |
| PreZero Arena (Hoffenheim) | 30,150 |
| Volkswagen Arena (Wolfsburg) | 30,000 |
| Millerntor (St. Pauli) | 29,546 |
| Ostseestadion (Rostock) | 29,000 |
| Ruhrstadion (Bochum) | 27,599 |
| Alte Försterei (Union) | 22,012 |
| Holstein-Stadion (Kiel) | 15,034 |
| Grünwalder Stadion (1860) | 15,000 |

**Premier League**, all-seater grounds, from the Europe list:

| Ground | Capacity |
|---|---|
| Old Trafford | 74,244 |
| Tottenham Hotspur Stadium | 62,850 |
| London Stadium | 62,500 (limited; 68,013 in full) |
| Etihad | 61,470 |
| Anfield | 61,276 |
| Emirates | 60,704 |
| Hill Dickinson Stadium | 52,769 |
| St James' Park | 52,719 |
| Villa Park | 43,205 |
| Stamford Bridge | 40,044 |
| Elland Road | 37,608 |
| Amex | 31,876 |
| Molineux | 31,750 |
| City Ground | 30,404 |

Grounds under 30,000, such as Craven Cottage and Selhurst Park, are not on that list and still need checking.

**LaLiga**:

| Ground | Capacity |
|---|---|
| Bernabéu | 83,186 |
| Metropolitano | 70,813 |
| Benito Villamarín | 60,721 |
| San Mamés | 53,332 |
| Mestalla | 49,430 |
| Sánchez-Pizjuán | 42,714 |
| Anoeta | 39,500 |
| Balaídos | 32,500 |

**Serie A**:

| Ground | Capacity |
|---|---|
| San Siro | 75,817 |
| Olimpico | 70,634 |
| Diego Armando Maradona | 54,732 |
| Allianz Stadium | 41,507 |
| Artemio Franchi | 40,000 (rebuild, from memory) |
| Renato Dall'Ara | 36,532 |
| Luigi Ferraris | 33,205 |
| Bentegodi | 31,713 |
| Via del Mare | 30,534 |

**Ligue 1**:

| Ground | Capacity |
|---|---|
| Vélodrome | 67,394 |
| Groupama Stadium | 59,186 |
| Parc des Princes | 48,229 |
| Matmut Atlantique | 42,115 |
| Bollaert-Delelis | 38,223 |
| Allianz Riviera | 36,178 |
| La Beaujoire | 35,322 |
| Stadium de Toulouse | 33,150 |
| La Mosson | 32,939 |

**Eredivisie**, from the Netherlands list:

| Ground | Capacity |
|---|---|
| Johan Cruijff ArenA | 56,120 |
| De Kuip | 47,500 |
| Philips Stadion | 35,119 |
| De Grolsch Veste | 30,205 |
| Abe Lenstra | 27,224 |
| GelreDome | 25,000 |
| Galgenwaard | 23,750 |
| Euroborg | 22,550 |
| Rat Verlegh | 20,500 |
| AFAS Stadion | 19,391 |
| Bingoal Stadion | 15,000 |
| Koning Willem II | 14,637 |
| MAC³PARK | 14,000 |
| Goffertstadion | 12,501 |
| Het Kasteel | 11,026 |
| De Adelaarshorst | 10,000 |
| Mandemakers | 7,508 |
| Kras Stadion | 7,384 |
| Yanmar Stadion | 4,501 |

I did not check which division each club plays in this season.

**Rate familiarity by country.** The regional ratings today are `{in, eu, us}`. A country level, such as `"de": 1` for Bundesliga grounds, Lena 2010 and Rügen, lets Germany deal German tiles on Easy without making them "known everywhere in Europe". Until that exists, rate `eu` for the average European and accept that Bundesliga grounds will be 2 for a Spaniard.

---

## 3. The 61 existing decks: European tiles to add, and tiles only India or the US know

- **"Rated 1 for Europe"** counts the tiles with `kr.eu = 1`. Below 12, Easy in Europe deals the whole deck (see above).
- **"India or US only"** lists the tiles rated 1 in India or the US but 3 in Europe, as the brief defined them.
- **Values in the "to add" column** were checked in Part 1 where a number is given. Every other suggestion needs its number read when it is built.

| Deck | Rated 1 for Europe | European and German tiles to add | India or US only today |
|---|---|---|---|
| albumsales | 18 of 53 | Queen's Greatest Hits, Brothers in Arms, Back to Black, Random Access Memories, Romanza (Bocelli), Mensch (Grönemeyer), Farbenspiel (Helene Fischer), Mutter (Rammstein) | Dilwale Dulhania Le Jayenge, Dil To Pagal Hai (soundtracks) |
| animalweight | 46 of 71 | European bison, wild boar, Eurasian lynx, roe deer, chamois, Alpine ibex, white stork | Virginia opossum |
| area | 44 of 62 | Rügen 926, Sylt 99, Texel 170, Lake Constance, Bavaria, Berlin (city) | none |
| birthdays | 46 of 74 | Goethe, Grimm brothers, Humboldt, Carl Benz, Röntgen, Marlene Dietrich, Beckenbauer, Steffi Graf, Boris Becker, Michael Schumacher, Heidi Klum, Dirk Nowitzki, Toni Kroos (1990 is free), Jürgen Klopp. With one card per year, most need a year swap | Rabindranath Tagore, Rosa Parks, Lata Mangeshkar, A. R. Rahman, Sachin Tendulkar, Mary Kom, Rajinikanth |
| bollywoodstars | 0 of 50 | none; India pack, already hidden outside India | all, by design |
| bollywoodviews | 0 of 72 | none; India pack | all, by design |
| bollywoodyears | 0 of 71 | none; India pack | all, by design |
| books | 28 of 65 | Faust, Struwwelpeter, Max und Moritz, Emil and the Detectives, The NeverEnding Story, Momo, Perfume, Buddenbrooks, The Metamorphosis, Asterix, Tintin, My Brilliant Friend | Charlotte's Web, The Cat in the Hat |
| boxoffice | 19 of 60 | Good Bye Lenin!, Der Schuh des Manitu, Fack ju Göhte, Das Boot, Welcome to the Sticks, Asterix & Obelix: Mission Cleopatra, Paddington, Love Actually, The Full Monty | Dangal |
| caffeine | 20 of 50 | Fritz-Kola, Mezzo Mix, Spezi, Afri-Cola, East Frisian tea, latte macchiato, Milchkaffee, ristretto, lungo (labels already give per 100 ml) | Mountain Dew, Sting |
| calories | 43 of 61 | Pretzel (Brezel), currywurst, döner kebab, Black Forest gateau, apple strudel, Leberkäse, Kinder chocolate, Ritter Sport, Milka, Duplo, Hanuta, Leibniz biscuit, stroopwafel, speculoos, pain au chocolat, churros, panettone, digestive biscuit | Jackfruit, Paneer, Graham crackers, Parle-G, Ghee |
| clubfollowers | 15 of 46 | Schalke, Stuttgart, Frankfurt, Leverkusen, Leipzig, Ajax, Feyenoord, PSV, Marseille, Lyon, Celtic, Rangers, Benfica, Porto, Galatasaray, Napoli, Roma, Sevilla (these change fast, so use a dated page) | none |
| clubsfounded | 15 of 72 | Clubs in years still free: TSV 1860 Munich (1860), Hannover 96 (1896), Karlsruher SC (1894), VfL Bochum (1848), 1. FC Köln (1948), Dynamo Dresden (1953). Plus Ajax, Feyenoord, Marseille, Monaco, Porto, Sporting, Galatasaray, Fenerbahçe, Lazio, Fiorentina, Atalanta, Valencia, Real Sociedad. Most collide with a year already used | none |
| cricketgrounds | 0 of 40 | UK only: Lord's, The Oval, Edgbaston, Headingley, Trent Bridge, Old Trafford (cricket). Keep it out of the mix elsewhere in Europe | Narendra Modi Stadium, Melbourne Cricket Ground, Eden Gardens, M. Chinnaswamy, M. A. Chidambaram, Wankhede |
| cricketruns | 0 of 66 | UK only: Joe Root, Alastair Cook, Ben Stokes and others (rate for the UK) | 22 cards, from Sachin Tendulkar and Virat Kohli to Jasprit Bumrah |
| depth | 8 of 60 | Lake Constance, Königssee, Lake Garda, Lago Maggiore, Hornindalsvatnet, the Black Sea, the North Sea's Norwegian Trench | Great Bath of Mohenjo-daro, Lake Erie, Andaman Sea |
| distance | 33 of 60 | The Elbe, the Kiel Canal, the Romantic Road, the Camino Francés, Eurostar London to Paris, the Øresund Bridge, the Tour de France route | none |
| duration | 32 of 60 | Dinner for One (Germany's New Year's Eve sketch), a Tatort episode, the Tagesschau, the Eurovision final, the Berlin Marathon record, ICE Berlin to Munich, Eurostar London to Paris | NBA shot clock |
| elevation | 17 of 60 | Zugspitze 2,962, Brocken, Feldberg, Garmisch-Partenkirchen, St. Moritz, Davos, Zermatt, Chamonix, the Netherlands' lowest point | none |
| f1points | 6 of 65 | European drivers are already there (Vettel, Rosberg, Hülkenberg, M. Schumacher, Verstappen, Alonso, Sainz, Norris); the gap is the ratings. Rate per country. Add Ralf Schumacher, Gerhard Berger, Giancarlo Fisichella, Jarno Trulli, Jean Alesi, Kevin Magnussen | Mario Andretti |
| films | 27 of 73 | Metropolis, Das Boot, Run Lola Run, Good Bye Lenin!, The Lives of Others, The NeverEnding Story, Amélie, The Intouchables, Cinema Paradiso, Pan's Labyrinth, Trainspotting, Four Weddings and a Funeral, Notting Hill, Paddington | Mother India, Sholay, Dilwale Dulhania Le Jayenge, Kuch Kuch Hota Hai, Baahubali: The Beginning, RRR |
| followers | 34 of 64 | Thomas Müller, Toni Kroos, Jamal Musiala, Manuel Neuer, FC Bayern, Bundesliga, Erling Haaland, Jude Bellingham, Lamine Yamal, Dua Lipa, Rosalía, Måneskin, Porsche, Ferrari, IKEA (dated page) | Virat Kohli, Hrithik Roshan, T-Series, Alia Bhatt |
| founded | 28 of 60 | From #8: Faber-Castell 1761, Birkenstock 1774, Siemens 1847, Bosch 1886, Dr. Oetker 1891, Miele 1899, Haribo 1920, Porsche 1931, Puma 1948, SAP 1972, Zalando 2008. **Flag:** the deck already has Guinness, Corona, Stella Artois, Moët & Chandon, Weihenstephan Brewery and St. Peter Stiftskeller, which are alcohol and food-and-drink venues, against the owner's new "avoid alcohol" line | Tata Group, Infosys, Flipkart |
| gamesales | 5 of 52 | The Witcher 3, Cyberpunk 2077, Assassin's Creed, Anno, The Settlers, Farming Simulator, Euro Truck Simulator 2, Angry Birds, Clash of Clans, Tomb Raider, Baldur's Gate 3 | none |
| height | 26 of 60 | Cologne Cathedral, Berlin TV Tower, Commerzbank Tower (roof, not antenna), Elizabeth Tower, St Peter's Basilica, Milan Cathedral, Mole Antonelliana, Euromast, Dom Tower of Utrecht, Tour Montparnasse. Also re-rate Ulm Minster (now 3 for Europe) | Statue of Unity |
| horsepower | 11 of 59 | VW Beetle, Fiat 500 (1957), Porsche 911, VW Golf, Audi quattro, Mercedes-AMG GT, Smart Fortwo, ICE 3, TGV | Hero Splendor, Tata Ace, Tata Nano, Royal Enfield Interceptor |
| indiabox | 0 of 79 | none; India pack | all, by design |
| inventions | 47 of 61 | Diesel engine, Bunsen burner, MP3, gummy bear, coffee filter (Melitta), Zeppelin, chip card, wall plug | none |
| iplauction | 0 of 39 | none; keep it out of the European mix (and its crore format) | 12 cards, e.g. Rishabh Pant, Shreyas Iyer, Hardik Pandya |
| iplruns | 0 of 57 | none; same | 20 cards, e.g. Virat Kohli, Rohit Sharma, MS Dhoni |
| kpopdebut | 1 of 34 | none; K-pop pack. Perhaps re-rate BTS and BLACKPINK to 2 for Europe | none |
| kpopfollowers | 1 of 40 | same | none |
| kpopviews | 1 of 60 | same | none |
| landmarks | 16 of 51 | Brandenburg Gate, Berlin TV Tower, Elbphilharmonie, Arc de Triomphe, Trevi Fountain, Spanish Steps, Atomium, London Eye, Øresund Bridge, Millau Viaduct, Allianz Arena | Red Fort, Gateway of India, Hoover Dam, Statue of Unity |
| lifespan | 30 of 60 | Greenland shark (the North Atlantic, a "really?" card), ocean quahog, European eel, white stork, common swift, Fortingall Yew | none |
| melting | 27 of 62 | Chocolate, butter, raclette cheese, candle wax | none |
| mvviews | 28 of 73 | Du hast (Rammstein), Prayer in C (Robin Schulz), Faded (Alan Walker), Levels (Avicii), Papaoutai (Stromae), Dernière danse (Indila), Blue (Eiffel 65), L'amour toujours, Macarena, Aserejé, Wind of Change, Mambo No. 5 | Shree Hanuman Chalisa, Why This Kolaveri Di |
| nbapoints | 3 of 66 | Dirk Nowitzki (rate 1 for Germany), Tony Parker, Pau Gasol, Luka Dončić, Giannis Antetokounmpo, Nikola Jokić, Dennis Schröder, Franz Wagner, Victor Wembanyama. Or keep NBA out of Europe's mix | Kareem Abdul-Jabbar, Larry Bird |
| networth | 16 of 62 | Business people, not politicians: Dieter Schwarz (Lidl), Klaus-Michael Kühne, Susanne Klatten, Reinhold Würth, Françoise Bettencourt Meyers, Amancio Ortega, Mark Mateschitz (from Forbes) | Magic Johnson, Mukesh Ambani |
| olympics | 42 of 70 | Countries are already well covered. East and West Germany are separate rows in the source, so don't add them as tiles | none |
| pokemon | 1 of 64 | German and French names differ (Charizard is Glurak in German, Dracaufeu in French). Show official local names; the tiles themselves are fine | none |
| population | 32 of 60 | From #4: Berlin 3,700,577, Hamburg 1,869,473, Munich 1,505,036, Cologne 1,025,523. Plus Bavaria, North Rhine-Westphalia, Liechtenstein, Andorra, San Marino, the Faroe Islands | none |
| pregnancy | 39 of 53 | Roe deer (delayed implantation, a great surprise), European badger, Eurasian lynx, wild boar, chamois | Virginia opossum |
| preptime | 17 of 60 | Brezel, Spätzle, Black Forest gateau, apple strudel, Stollen, Lebkuchen, Rouladen, Flammkuchen, Kaiserschmarrn, paella, ratatouille, boeuf bourguignon, lasagne, Yorkshire pudding, poffertjes. Use one recipe source throughout, because times vary a lot | Dal makhani, Dosa, Pastrami |
| price | 28 of 60 | Replace "US list price" tiles with local prices by region, or add Prices in Germany (#6). Big Mac, cinema ticket, Netflix and Spotify each need the country's own price. No tile is India- or US-only by rating, but the basis is American throughout | none by rating |
| rivers | 10 of 64 | Elbe, Weser, Main, Moselle, Neckar, Spree, Isar, Ems, Inn, Tagus, Douro, Guadalquivir, Meuse, Scheldt, Arno, Vltava, Garonne. Read each length from one source, because the Rhine has a history of wrong figures | Brahmaputra, Yamuna, Narmada, Krishna, Godavari, Kaveri |
| songs | 44 of 75 | 1998 is free: Blue (Da Ba Dee). Region swaps: 99 Luftballons (1983), Rock Me Amadeus, Wind of Change, Macarena, L'amour toujours, Aserejé, Dragostea Din Tei, Alors on danse, Atemlos durch die Nacht, Papaoutai, Arcade, Zitti e buoni | Awaara Hoon, Mera Joota Hai Japani, Mere Sapno Ki Rani, Kajra Re, Why This Kolaveri Di, Tum Hi Ho |
| space | 16 of 60 | Comet 67P (ESA's Rosetta), Ceres, Vesta, Ganymede (ESA's JUICE), Titan (Huygens) | none |
| speed | 23 of 60 | ICE, the TGV record run, Transrapid, Eurostar, F1 top speed, Kitzbühel downhill, common swift | none |
| stadiums | 3 of 60 | From #1: Signal Iduna Park 81,365, Allianz Arena 75,024, San Siro 75,817, Old Trafford 74,244, Bernabéu 83,186, Metropolitano 70,813, Stade de France 81,338, Vélodrome 67,394, Johan Cruijff ArenA 56,120, Celtic Park 60,411. Or keep this deck for mixed venues and build #1 | Indianapolis Motor Speedway, Narendra Modi Stadium, Melbourne Cricket Ground, Eden Gardens, Wrigley Field, Fenway Park, Wankhede |
| streams | 30 of 63 | Titanium (Guetta), Wake Me Up (Avicii), Faded, Levitating (Dua Lipa), Beggin' (Måneskin), Papaoutai, Du hast, Prayer in C | Tum Hi Ho, Kesariya |
| sugar | 41 of 60 | Capri-Sun, apple spritzer (Apfelschorle), Spezi, Fanta (European recipe), Kinder chocolate, Milka, Ritter Sport, Toffifee, Leibniz biscuit, Lebkuchen, Stollen, Lübeck marzipan, stroopwafel, hagelslag, speculoos, Ribena. EU labels give per 100 g or 100 ml (§4) | Maaza, Jackfruit, Gulab jamun, Jaggery |
| temperature | 24 of 60 | Finnish sauna, Germany's hottest recorded day, Blue Lagoon water, bread oven for a Brezel. Show °F to the US (§4) | none |
| tennisprize | 5 of 70 | Alexander Zverev, Angelique Kerber, Boris Becker, Michael Stich, Andy Murray, Emma Raducanu, Carlos Alcaraz, Jannik Sinner, Iga Świątek, Stan Wawrinka. Mostly a ratings gap: rate per country | Leander Paes, Sania Mirza |
| tours | 35 of 63 | Rammstein's stadium tour, Depeche Mode's Memento Mori tour, AC/DC's Power Up, Helene Fischer (if Billboard or Pollstar has the figure) | none |
| transfers | 13 of 62 | Bellingham to Real Madrid, Kane to Bayern, Rice to Arsenal, Wirtz and Isak to Liverpool, Havertz to Chelsea, Lucas Hernández to Bayern, Götze to Bayern, Sané to Bayern, Haaland to City, Dembélé to Barcelona, João Félix to Atlético. Read each fee, and watch £ against € and add-ons | none |
| videogames | 9 of 52 | Moorhuhn (a German craze), The Settlers, Crysis, Far Cry, Assassin's Creed, The Witcher 3, Angry Birds, Clash of Clans, Rayman, Lemmings, Tomb Raider, Worms. Avoid titles with numbers in them (Anno 1602) | none |
| water | 49 of 59 | Asparagus (Germany's spring favourite), rapeseed oil, apple juice, sauerkraut. **Flag:** beer and wine are tiles here (alcohol) | none |
| weight | 39 of 61 | VW Golf, ICE train, Berlin TV Tower, a euro banknote | Stanley Cup, Tata Nano |
| worldcupgoals | 30 of 42 | European teams are already all there | none |
| ytsubs | 24 of 66 | Kurzgesagt (made in Munich), Gronkh, Julien Bam, Squeezie, Cyprien, El Rubius, Ibai, AuronPlay, Favij, KSI, Sidemen, PewDiePie, Alan Walker, FC Bayern, Bundesliga, Champions League (dated page) | T-Series, Sony TV |

**Two design notes from this table**
1. **Year decks cannot take European alternatives.** The no-repeat rule allows one card per year, so a German alternative for 1983 can only replace Billie Jean. If the dealer guaranteed that no two equal values appear in one game, decks could carry regional alternatives for the same year. That is the owner's and developer's call.
2. **Price is the only deck whose unit itself is American,** in dollars and at US list prices. Every other deck is already metric, or per 100 g or 100 ml.

---

## 4. Units, money and country detection

### Money and units by region

| | Germany, France, Spain, Italy, Netherlands | United Kingdom | United States | India |
|---|---|---|---|---|
| Money | € with VAT included (19% in Germany) | £ with VAT included | $ **before** sales tax | ₹ in lakh and crore |
| Number style (Intl in Node 22, checked) | DE "1.449,00 €", FR "1 449,00 €", ES and IT "1449,00 €" (no separator under 10,000), NL "€ 1.449,00" | "£1,449.00" | "$1,449.00" | "₹1,449.00"; 1,234,567 shows as "12,34,567"; compact "15.1L" |
| Distances | km | Miles and yards on road signs, required by law ([Metrication in the UK](https://en.wikipedia.org/wiki/Metrication_in_the_United_Kingdom)) | Miles | km |
| Speed | km/h | mph on road signs | mph | km/h |
| Height of buildings and mountains | m | m (feet also heard; not checked) | Feet | m |
| Body height and weight | cm, kg | "Imperial units persist for personal height and weight" (feet and inches; stones from memory) | Feet and inches, pounds | cm, kg |
| Temperature | °C | °C (the Met Office stopped using °F in its reports in 1970) | °F | °C |
| Food basis | Per 100 g or 100 ml, required on every pack: [Regulation (EU) 1169/2011](https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng), Art. 32(2); nutrition declaration mandatory since 13 Dec 2016 | Same per-100 basis (UK law kept the rule after Brexit; from memory) | Per serving on labels (from memory) | Per 100 g common (from memory) |
| Drinks | ml and l | ml and l; draught beer and cider in pints, and milk in returnable containers may be sold by the pint | fl oz | ml |

Notes:
- **Show units by region, but store one value.** Keep the deck value metric (or in its base unit) and convert only for display: miles and mph for UK road and travel distances and vehicle speeds, and °F, miles, feet and pounds for the US. After converting and rounding, check that two tiles do not show the same number. The order never changes, because a conversion is a fixed factor. The UK held a consultation on wider imperial use in 2022: 98.7% of 100,938 responses favoured metric, and the government kept the law as it was in Dec 2023.
- **Never convert money.** Exchange rates move, VAT differs, and list prices differ by country (the iPhone 18 Pro is $1,199 in the US and from €1,449 in Germany). Keep each country's own official price: a separate deck now, or values per region later.
- **Place the currency symbol with `Intl.NumberFormat`.** The decks' `"prefix": "$"` style puts the € before the number, which is wrong in German, French, Spanish and Italian; Dutch puts it before with a space. Compact forms differ too: 1,505,036 shows as "1,51 Mio." in German and "1,51 M" in French.
- **Crore is India-only.** The IPL auction and Indian box office decks show crore, which Europeans don't know. If those decks are ever shown outside India, display € or $ millions.
- **The food decks are already on the European basis.** Caffeine is per 100 ml and Sugar per 100 g or 100 ml, which is what the tester asked for. The fix there is the products (Part 3), not the unit.

### Country detection by time zone

Checked with Node 22 (ICU 77, tz 2025b), the same ICU family that Chrome uses. Safari and iOS were not checked.

| Country | Zones the browser reports | Notes |
|---|---|---|
| Germany | `Europe/Berlin`, `Europe/Busingen` | Büsingen is a German enclave in Switzerland |
| UK | `Europe/London` (`Europe/Belfast` comes back as London) | Jersey, Guernsey and the Isle of Man report their own zones: `Europe/Jersey`, `Europe/Guernsey`, `Europe/Isle_of_Man` |
| France | `Europe/Paris` | Monaco is `Europe/Monaco` |
| Spain | `Europe/Madrid`, `Atlantic/Canary`, `Africa/Ceuta` | **`Africa/Ceuta` matches neither `^Europe/` nor today's Atlantic list in `ui.js`**, so players in Ceuta and Melilla get no `eu` region |
| Italy | `Europe/Rome` | The Vatican and San Marino have their own zones |
| Netherlands | `Europe/Amsterdam` | tzdb made Amsterdam an alias of Brussels in 2022 (from memory), but ICU still reports `Europe/Amsterdam` (checked), so the Netherlands can be told apart from Belgium |

Two cautions:
1. **ICU returns old names for some zones.** It gives `Europe/Kiev` for `Europe/Kyiv`, just as it gives `Asia/Calcutta` for Kolkata, which `ui.js` already handles. Any country table needs both spellings.
2. **A zone tells you where the phone is, not who holds it.** A German in Mallorca reads as Spain. Let the subject buttons, not the zone, decide everything that matters.

---

## 5. Sources and licences

| Source | Licence and terms (as read) | Commercial use | Source line to show |
|---|---|---|---|
| Destatis (Germany) | Datenlizenz Deutschland 2.0, [Open Data page](https://www.destatis.de/DE/Service/OpenData/_inhalt.html); [licence text](https://spdx.org/licenses/DL-DE-BY-2.0.html) | Yes: "for commercial and non-commercial use" | Provider name, "dl-de/by-2-0", link to the dataset; mark changes |
| Eurostat | [Copyright notice](https://ec.europa.eu/eurostat/help/copyright-notice): reuse "for commercial or non-commercial purposes is authorised provided the source is acknowledged" | Yes, **except** data on non-EU and non-EFTA countries (other than candidates) and third-party data | "Source: Eurostat"; state changes |
| ONS (UK) | [Open Government Licence v3.0](https://www.ons.gov.uk/methodology/geography/licences) | Yes: "whether commercially or privately" | "Source: Office for National Statistics licensed under the Open Government Licence v.3.0" |
| INSEE (France) | Licence Ouverte 2.0 ([INSEE legal notice](https://www.insee.fr/fr/information/2008466), [Etalab](https://www.data.gouv.fr/pages/legal/licences/etalab-2.0)) † | Yes | "Source : Insee", with the date of the last update |
| INE (Spain) | [Legal notice](https://www.ine.es/ss/Satellite?L=1&c=Page&cid=1254735849170&p=1254735849170&pagename=Ayuda%2FINELayout): reuse "may be for commercial or non-commercial purposes" (the footer names CC BY 4.0 / CC BY-SA 4.0 inconsistently) | Yes | "Source: INE website: www.ine.es"; don't distort the meaning |
| ISTAT (Italy) | CC BY 4.0, per its [legal notes](https://www.istat.it/note-legali/) † | Yes, with attribution | "Fonte: Istat" |
| CBS (Netherlands) | [CC BY 4.0](https://www.cbs.nl/en-gb/about-us/website/copyright) | Yes (CC BY) | "Source: CBS" |
| Wikipedia | A number is a fact; the text is CC BY-SA, so write every label and fact in our own words (the deck rules already say so) | Yes, for the facts | Link the page; pin an `oldid` for lists that move (stadiums, airports, cities) |
| Clubs, leagues, sellers (bahn.de, apple.com/de, Deutsche Post) | Facts read from the official page | Yes, for the facts; don't use their logos or photos | Link the page and the date read |

---

## 6. What I could not check, and open questions

- **Search budget.** The session's web-search limit ran out near the end. The dagger (†) figures come only from search-result summaries, so open those pages before they go on cards: Deutschlandticket, stamp, ID card, passport, PS5, Golf, Haribo, Ritter Sport, German TV years, Camp Nou, the INSEE and ISTAT licences, Bonn.
- **Files I did not open.** I did not download any Excel or PDF file (the Destatis city and state tables, ADV airport statistics, Royal Mail or UK prices). Opening them needs the owner's go-ahead.
- **Gaps in the samples.** German TV has only 8 checked shows. LaLiga has 8 checked grounds, and the Premier League has none under 30,000. No values for smaller German towns (below 100,000), Heligoland, Watzmann or Feldberg. Theme parks and sunshine hours are unverified.
- **Divisions.** Which division each club plays in during 2026–27 was not checked, so league themes may hold a club that was relegated.
- **Familiarity ratings** in this file are my judgement. Rate `kr` per deck against the audience it serves, as the 10 Nov ruling says.
- **Decisions for the owner:**
  1. Add country-level familiarity (DE, UK, FR, ES, IT, NL) on top of `eu`?
  2. Keep cricket, IPL and NBA out of the random mix in Europe, as Bollywood is outside India?
  3. Allow region alternatives for the same year in year decks?
  4. Should the Year founded and Water footprint decks keep their alcohol tiles (Guinness, Corona, beer, wine) under the new "avoid alcohol" line?
