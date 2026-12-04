# Round 29 · E1 content sweep: common sense in every category and every way to play

27 Nov 2026. Read-only sweep; nothing in the game was changed. **Checked: all 114 live categories** (145 deck files, 31 retired with `gone` skipped; 6,806 tiles) and every place a number or a question is shown: Spot / tap-all-that-fit (`src/modes.js` `ask()` and `linesFor()`), Fastest Finger / put-in-order (`"{top} first"`), Quiz (`"{property}?"`, `"{top}?"`, `"Which one: {v}?"`), Rush (`src/more.js`: `sayLines(id).q` or `top + "?"`), the first-time demos, Rank's board signs (`top`/`bottom`), the `SAY` table in `src/ui.js`, and `format()`/`base()` in `src/engine.js`. Numbers were run through the real `base()` to see exactly what prints.

His brief: thresholds must carry their unit ("25,000 runs", not "25,000"); Population must not compare cities with countries (the game decides, per game, city or country, without asking); find every other common-sense problem.

**Headline findings**
1. **40 categories print a bare number** in Spot / Quiz (no unit, no noun): every count category (runs, wickets, goals, medals, followers, subscribers, listeners, people, passengers, seats, restaurants, visitors, podiums, points, Grammys). Fix: a `unit` noun per deck plus per-deck question words (s1, s3; data in the `words` JSON).
2. **A real bug in Spot's line picker** (`linesFor`): any category with a 0 or negative tile (Elevation, Temperature, Caffeine, Sugar, Protein, F1 podiums, World Cup goals) can ask "Which are under 0.0025 m?" / "over 0.001 mg?"; count categories get "over 2.5 medals". (s1.3)
3. **Silly mixes:** Population (cities, countries, territories, islands, an emirate: his example), Venue capacity (200-seat theatres vs a 257,000-seat speedway), Length and distance (building heights and ocean depths inside a "Which is farther?" category). Kind tags + "one kind per game" (s2, JSON). Area, Rivers, Space, Brands of Japan and ISRO need a **never-together** guard for part-and-whole or numbered pairs (Kerala vs India, Mississippi vs Mississippi–Missouri, Earth's core vs Earth, Chandrayaan-1 vs -2).
4. **Question words**: Quiz asks "Weighs?", "Lives up to?", "Carries young for?", "Happened?"; 14 city categories plus Wickets and Goals ask "Most?" / "Most first"; year categories say "Which is newer?" and "Which came after 1950?" for people dead for centuries and for brands; Tourism has no Rush line at all (shows "Most visitors?"). One data-ready `words` block for all 114 (s3).
5. **Other**: a deck whose numbers mean something else than the tile says (Protein: "Egg 12.6 g" is per 100 g), the same thing with two numbers in two categories (giraffe 1.19 t vs 800 kg; Paris 9.38M vs 2.1M), details that answer the pair ("the larger of Mars's two moons"), IPL auction "₹0.1 crore", cricket rated for the UK by continental Europe. (s4)

## Summary table (every live category)

Codes: **U** unit missing · **W** wording · **K** mixed kinds · **G** never-together guard · **L** Spot line bug · **D** a detail answers the pair · **X** differs from another category · **F** number format · **N** name/scope · **R** region ratings · **OK** nothing beyond the shared `words`. "words" = apply that deck's entry in the s3 JSON. s1–s5 = sections below.

| # | Category (id) | Codes | What is wrong | Fix |
|---|---|---|---|---|
| 1 | Airports of Europe (`airports`) | U W | Spot prints "over 1M"; Quiz asks "Passengers?" | unit passenger(s); words |
| 2 | Airports of India (`airportsin`) | U W | Spot prints "over 10 lakh" | unit passenger(s) ("10 lakh passengers"); words |
| 3 | Animal weight (`animalweight`) | W D X | Quiz "Weighs?"; details "largest animal on land / largest bird / largest primate / largest deer" answer pairs; 5 animals weigh differently in Weight | words; rewrite 5 details (s4); align with Weight (s4) |
| 4 | Area (`area`) | G X W | parts dealt with their wholes (Kerala vs India, India vs Asia, anything vs All land on Earth, Hyde Park vs Greater London...); Rügen 926 km² here, 973 km² in Islands | notWith JSON (s2); one Rügen figure; words |
| 5 | Bands by year formed (`bandsformed`) | W | Rush "Which band is newer?", Spot "Which came after 1980?" | words ("formed after 1980") |
| 6 | Big Mac prices (`bigmac`) | W | Spot "Which are over $5?" | words ("Where does a Big Mac cost more than $5?") |
| 7 | Birth years (`birthdays`) | W N | "Who is younger?" / "Youngest" for people dead for centuries (Leonardo vs Shakespeare); no scope | words ("Who was born later?", ends "Born latest/Born earliest") |
| 8 | Indian film stars on Instagram (`bollywoodstars`) | U | Spot prints "over 25M" | unit follower(s) |
| 9 | Brands from Germany (`brandsde`) | W | "Which is newer?" / "Which came after 1840?" | words ("founded after") |
| 10 | Brands from Spain (`brandses`) | W | same as brandsde | words |
| 11 | Brands from France (`brandsfr`) | W | same as brandsde | words |
| 12 | Brands from the UK (`brandsgb`) | W | same as brandsde | words |
| 13 | Brands from Indonesia (`brandsid`) | W | same as brandsde | words |
| 14 | Brands from India (`brandsin`) | W | same as brandsde | words |
| 15 | Brands from Italy (`brandsit`) | W | same as brandsde | words |
| 16 | Brands from Japan (`brandsjp`) | W G | Yamaha (1887) and its spin-off Yamaha Motor (1955) can be dealt as a pair | notWith; words |
| 17 | Brands from South Korea (`brandskr`) | W | same as brandsde | words |
| 18 | Brands from the Netherlands and Belgium (`brandsnl`) | W | same as brandsde | words |
| 19 | Brands from the US (`brandsus`) | W | same as brandsde | words |
| 20 | Caffeine (`caffeine`) | L U | Sprite at 0 mg makes Spot lines like "over 0.001 mg"; "over 50 mg" needs "of caffeine" | line rules (s1.3); words |
| 21 | Calories (`calories`) | W | Quiz "Calories?" | words |
| 22 | Car and bike prices (`carbike`) | W | bikes and cars together is fine (superbikes beat cars: the fun); Quiz "Price?" | words |
| 23 | Fast food chains (`chains`) | U | Spot prints "over 2,500" | unit restaurant(s) |
| 24 | Cities of Australia (`citiesau`) | U W | Spot "over 250K"; Quiz top "Most?", FF "Most first" | unit person/people; top/bottom "Most people/Fewest people" |
| 25 | Cities of Brazil (`citiesbr`) | U W N | as citiesau; "Cities" holds an 833-person farm town and an island group | as citiesau; name "Towns and cities of Brazil" |
| 26 | Cities of Canada (`citiesca`) | U W N | as citiesau; Churchill (870), Dawson City | as citiesau; "Towns and cities of Canada" |
| 27 | Cities of Germany (`citiesde`) | U W N | as citiesau; Nürburg (192), Helgoland | as citiesau; "Towns and cities of Germany" |
| 28 | Cities of Spain (`citieses`) | U W N | as citiesau; Fuendetodos (130) | as citiesau; "Towns and cities of Spain" |
| 29 | Cities of France (`citiesfr`) | U W N | as citiesau; Le Mont-Saint-Michel (23 residents) | as citiesau; "Towns and cities of France" |
| 30 | Cities of Indonesia (`citiesid`) | U W | as citiesau | as citiesau |
| 31 | Indian cities by population (`citiesin`) | U W N X | as citiesau; Gulmarg (1,965); Census 2011 metro figures differ from Population (Delhi 1.63 crore here, 30.2M there) | as citiesau; "Towns and cities of India"; see s4 X1 |
| 32 | Cities of Italy (`citiesit`) | U W N | as citiesau; Morterone (31) | as citiesau; "Towns and cities of Italy" |
| 33 | Cities of Japan (`citiesjp`) | U W X | as citiesau; Tokyo 9.73M here, 33.4M in Population | as citiesau; s4 X1 |
| 34 | Cities of South Korea (`citieskr`) | U W | as citiesau | as citiesau |
| 35 | Cities of Mexico (`citiesmx`) | U W | as citiesau | as citiesau |
| 36 | Cities of the Netherlands (`citiesnl`) | U W N | as citiesau; Wadden islands and villages | as citiesau; "Towns and cities of the Netherlands" |
| 37 | Cities of the US (`citiesus`) | U W X | as citiesau; Los Angeles 3.87M here, 12.7M in Population | as citiesau; s4 X1 |
| 38 | Football clubs on Instagram (`clubfollowers`) | U | Spot "over 2.5M" | unit follower(s) |
| 39 | Brazilian football clubs by year founded (`clubsbr`) | W | "Which is newer?" | words ("Which club was founded later?") |
| 40 | Football clubs by year founded (`clubsfounded`) | W R | as clubsbr; 3 of 80 tiles rated 1 in India and in the US (football pack, fine) | words |
| 41 | Cricket grounds (`cricketgrounds`) | U W R X | Spot "over 25,000"; Rush "Which is bigger?" (seats, not size); UK uses the Europe column (only Lord's rated 1); MCG 95,000 here vs 100,024 in groundsau | unit seat(s); words; gb ratings (s4 R1); s4 X3 |
| 42 | International cricket runs (`cricketruns`) | U R | THE owner's example: "Which are over 25,000?"; UK rated by the Europe column (Joe Root, Alastair Cook = 2); Australia has no column (Steve Smith, Warner, Gilchrist fall back to 2) | unit run(s): "Who has scored over 25,000 runs?"; gb + au ratings |
| 43 | Length and distance (`distance`) | K W X D | heights and depths (Eiffel Tower, Burj Khalifa, Everest, Challenger Deep, Kármán line...) sit in a "Which is farther?" deck; space diameters differ from Space deck; "longest bridge", "Africa's longest river" answer pairs | kind "vertical" never dealt (JSON s2); Rush "Which is longer?"; s4 |
| 44 | Dog breeds by weight (`dogs`) | W | Quiz "Weighs?" | words |
| 45 | Height above sea (`elevation`) | L W | below-sea tiles make Spot lines like "under 0.0025 m" | line rules: 0 m = "below sea level"; words |
| 46 | F1 career podiums (`f1points`) | U L R | Spot "over 50"; two 0-podium tiles give lines "over 0.001"; India and US have 1 tile rated 1 each (Schumacher, Andretti) yet it is in Today's rotation | unit podium(s); line rules; re-rate Hamilton/Verstappen for in/us or only: eu/au/br/latam/w |
| 47 | First film role (`filmdebut`) | W | Spot "Which came after 1980?" | words ("Whose first film came after 1980?") |
| 48 | First on sale (`firstsale`) | W | "Which is newer?" | words ("went on sale later") |
| 49 | Instagram followers (`followers`) | U W | Spot "over 25M"; "Who has more followers?" asked of Nike, NASA, UEFA Champions League | unit follower(s); Rush "Which account has more followers?" |
| 50 | Year founded (`founded`) | W | "Which is newer?" / "came after AD 800" | words ("founded after") |
| 51 | Grammy wins (`grammys`) | U L | Spot "over 2.5" (wins); 17 of 52 tiles have 1-3 wins so Quiz number options are guesses | unit Grammy(s); whole-number lines only; s4 |
| 52 | Football grounds of Europe (`grounds`) | U W N | Spot "over 20,000"; top "Biggest" means capacity; "Stadio Olimpico" next to "Stadio Olimpico Grande Torino" | unit person/people ("holds over 50,000 people"); ends "Holds most/Holds fewest"; label "Stadio Olimpico (Rome)" |
| 53 | Sports grounds of Australia and NZ (`groundsau`) | U W | as grounds | as grounds |
| 54 | Football grounds of Latin America (`groundslatam`) | U W | as grounds | as grounds |
| 55 | Height (`height`) | N D | mix is fine (his ruling); but mountains are summit-above-sea while Uluru, El Capitan, falls are base-to-top; details "highest outside Asia" (Aconcagua), "highest in the Alps" (Mont Blanc vs Matterhorn), "tallest known tree" answer pairs | scope "Mountains: above sea level; everything else: base to top"; rewrite details |
| 56 | Hill stations and high places (`hillstations`) | OK | cities, passes and peaks share one measure; fine | words only |
| 57 | Goals for their country (`intlgoals`) | U W | Spot "over 50"; top "Most", FF "Most first" | unit goal(s); ends "Most goals/Fewest goals" |
| 58 | Inventions by year (`inventions`) | W | "Which is newer?" | words ("invented later") |
| 59 | IPL auction prices (`iplauction`) | F L | prints "₹0.1 crore", "₹0.3 crore", "₹0.8 crore"; Spot lines "₹0.25 crore" | kind "inr" with rupee values (prints ₹10 lakh ... ₹27 crore) |
| 60 | IPL runs (`iplruns`) | U | Spot "over 2,500" | unit run(s) |
| 61 | Islands of Europe (`islands`) | OK | one kind; fine | words only |
| 62 | Islands of Indonesia (`islandsid`) | OK | one kind; fine | words only |
| 63 | ISRO missions by year (`isro`) | G D | Chandrayaan-1/2/3 labels give the order; "India's first satellite/first Moon mission" details answer pairs | notWith for the Chandrayaan series; reword details |
| 64 | K-pop debut years (`kpopdebut`) | N R | no scope; 1-2 tiles rated 1 outside Korea (pack) | scope "Year of the first release"; rate top idols 1 for fans or add kr.kr |
| 65 | K-pop stars on Instagram (`kpopfollowers`) | U R | Spot "over 25M"; 0-1 tiles rated 1 in in/eu/us | unit follower(s); see kpopdebut |
| 66 | Landmarks by year (`landmarks`) | W | "Which is newer?" | words ("finished later") |
| 67 | Indian landmarks by year (`landmarksin`) | W | as landmarks | words |
| 68 | Lifespan, oldest known (`lifespan`) | D W | "Bowhead whale, the longest-lived mammal" answers it vs human/elephant; "oldest known non-clonal tree" | reword 2 details; words |
| 69 | Mountains of Europe (`mountainseu`) | N | "Mountains of Europe" includes Montmartre, Mont-Saint-Michel, road passes | name "Peaks and passes of Europe" |
| 70 | NBA career points (`nbapoints`) | U L | Spot "over 250"; Sim Bhullar (2 points) allows a line "over 2.5" | unit point(s); whole-number lines |
| 71 | Net worth (`networth`) | W | bottom "Least rich"; Spot "over $25B" fine | words |
| 72 | All-time Olympic medals (`olympics`) | U L | Spot "over 100"; lines "2.5" | unit medal(s); whole-number lines |
| 73 | First Oscar win (`oscarsfirst`) | W | Rush "Who won it later?" | words ("won their first Oscar later") |
| 74 | Population (`population`) | K U X D | HIS EXAMPLE: cities vs countries vs territories vs islands (Java, Honshu) vs an emirate; Spot "over 1M"; urban-area figures clash with city decks; "America's biggest city" vs "California's biggest city" | kinds JSON (country game / city game); unit person/people; +20 cities; s4 |
| 75 | Pregnancy length (`pregnancy`) | W | Quiz "Carries young for?" | words |
| 76 | Price (`price`) | W | Quiz "Price?" | words |
| 77 | Price in India (`pricein`) | W | as price | words |
| 78 | Prices in Austria (`pricesat`) | W | as price | words |
| 79 | Prices in Australia (`pricesau`) | W | as price | words |
| 80 | Prices in Belgium (`pricesbe`) | W | as price | words |
| 81 | Prices in Brazil (`pricesbr`) | W | as price | words |
| 82 | Prices in Canada (`pricesca`) | W | as price | words |
| 83 | Prices in Switzerland (`pricesch`) | W | as price | words |
| 84 | Prices in Germany (`pricesde`) | W | as price | words |
| 85 | Prices in Spain (`priceses`) | W | as price | words |
| 86 | Prices in France (`pricesfr`) | W | as price | words |
| 87 | Prices in the UK (`pricesgb`) | W | as price | words |
| 88 | Prices in Indonesia (`pricesid`) | W | as price | words |
| 89 | Prices in Italy (`pricesit`) | W | as price | words |
| 90 | Prices in Japan (`pricesjp`) | W | as price | words |
| 91 | Prices in South Korea (`priceskr`) | W | as price | words |
| 92 | Prices in Mexico (`pricesmx`) | W | as price | words |
| 93 | Prices in the Netherlands (`pricesnl`) | W | as price | words |
| 94 | Protein (`protein`) | N L W | values are per 100 g but the tile says "Egg 12.6 g" (an egg has ~6 g); sugar at 0 g gives lines "0.001 g"; top "Most" | property "Protein per 100 g"; line rules; ends "Most protein/Least protein" |
| 95 | River length (`rivers`) | G | Mississippi and Missouri can be dealt against Mississippi–Missouri, which contains them | notWith |
| 96 | Size of planets and stars (`space`) | G D W N X | Earth's core vs Earth, Sea of Tranquility vs Moon; "larger/smaller of Mars's two moons", "Saturn's largest/second-largest moon" answer pairs; Rush "bigger" for a width deck; name "planets and stars" holds Sputnik and Hubble; Moon/Earth/Jupiter differ from Distance | notWith; reword 6 details; Rush "Which is wider?"; name "Sizes in space" |
| 97 | Speed (`speed`) | L D | bamboo at 0.00005 km/h gives lines "over 0.001 km/h"; "fastest land animal", "fastest on two legs" (vs Usain Bolt) answer pairs | line rules; reword |
| 98 | Spotify followers (`spotifyfollowers`) | U | Spot "over 25M" | unit follower(s) |
| 99 | Spotify monthly listeners (`spotifylisteners`) | U | Spot "over 25M" | unit monthly listener(s) |
| 100 | Venue capacity (`stadiums`) | K U W R | 200-seat theatres vs a 257,000-seat speedway; Spot "over 10,000"; Rush "Which is bigger?"; 7-11 tiles rated 1 per region | kinds JSON (stage / sport); unit seat(s); Rush "Which has more seats?" |
| 101 | Film stars by birth year (`starsborn`) | W | as birthdays | words |
| 102 | States of India by area (`statesin`) | N | "States of India" holds 6 union territories incl. city territories (Delhi, Chandigarh) | name "States and union territories of India" |
| 103 | Sugar in a drink (`sugar`) | L U | Coca-Cola Zero at 0 g gives lines "0.001 g"; "over 30 g" needs "of sugar" | line rules; words |
| 104 | How tall: India (`tallin`) | OK | monuments, dams, falls together: fine (like Height) | words only |
| 105 | Temperature (`temperature`) | L W N | below-zero tiles make lines "under 0.0025°C"; "Ice melts", "Water boils" read badly in "Hotter than ..."; "5.5T°C" | line rules (0°C = "below freezing"); add `as` ("melting ice", "boiling water") |
| 106 | Tennis career prize money (`tennisprize`) | W | Rush "Who earned more?" | words |
| 107 | Tourist arrivals (`tourism`) | W U N | no SAY line, Rush shows "Most visitors?"; Spot "over 500K"; no scope and the data is 2019 | add Rush line; unit visitor(s); scope "International arrivals in 2019" |
| 108 | Trains of India (`trains`) | W | Rush "Which is farther?" for a route length | Rush "Which route is longer?" |
| 109 | Football transfer fees (`transfers`) | OK | women's fees are labelled; same player several times is fine | words only |
| 110 | Weight (`weight`) | X D | giraffe 1.19 t here vs 800 kg in Animal weight (and Asian elephant, sperm whale, lion, ostrich); "World's smallest bird" vs house sparrow | one figure per animal (s4 X2) |
| 111 | When did it happen? (`whenhappened`) | OK | wording already "happened later" | words only |
| 112 | International cricket wickets (`wickets`) | U W L R | Spot "over 50"; top "Most"; lines "2.5"; UK rated by Europe column | unit wicket(s); ends "Most wickets/Fewest wickets"; gb ratings |
| 113 | Men's World Cup goals (`worldcupgoals`) | U L | Spot "over 50"; China at 0 goals gives lines "over 0.001" | unit goal(s); line rules |
| 114 | YouTube subscribers (`ytsubs`) | U | Spot "over 50M" | unit subscriber(s) |

Counts: U 42 (40 bare counts + Caffeine, Sugar) · W 82 flagged (all 114 get a `words` entry) · K 3 silly (+ 10 mixed-but-fine rows in s2.1) · G 5 (+ Population through its kinds) · L 13 · D 9 · X 10 · F 1 · N 18 · R 8 · OK 6.

## s1 Units everywhere a number is shown or asked

### s1.1 Where the unit goes missing today
- **Spot** (`modes.js` `ask()`): `tx("Which are over {v}?", { v: E.format(line, d.format) })`. `format` prints a unit only when the deck has a `suffix`, a `currency`, or `kind` mass / distance / inr / crore / duration. For the 40 count decks it prints "25,000", "2.5M", "10 lakh". The small kicker above (`property`, e.g. "International runs") is the only hint, and players read the big line, not the kicker (his note: "players click without noticing much").
- **Quiz "Which one: {v}?"** prints the same bare number ("Which one: 17,266?"). Quiz four-answer options are bare too, which is fine once the question carries the noun ("How many international runs?").
- **Rush / Rank tiles** show bare numbers under a question that names the thing ("Who scored more runs?"): fine, no change.

### s1.2 Unit noun per category, and what Spot would say
Proposed data: `"unit": ["run", "runs"]` (singular, plural) in each deck's `words` (s3). Rule: a threshold or a Quiz "which one" number is always `format(v) + " " + plural` (singular only for exactly 1). Year, money and suffix decks already print their unit; they get their verb from the question ("Which were founded after 1890?", "Which weigh more than 10 kg?"). Sample line = the round number nearest the deck's middle tile.

| Category | Spot today | Spot after | Unit noun |
|---|---|---|---|
| `airports` | Which are over 20M? | Which had over 20M passengers? | passenger / passengers |
| `airportsin` | Which are over 20 lakh? | Which had over 20 lakh passengers? | passenger / passengers |
| `bollywoodstars` | Which are over 50M? | Who has over 50M followers? | follower / followers |
| `chains` | Which are over 2,500? | Which have over 2,500 restaurants? | restaurant / restaurants |
| `citiesau` | Which are over 50K? | Which have over 50K people? | person / people |
| `citiesbr` | Which are over 500K? | Which have over 500K people? | person / people |
| `citiesca` | Which are over 100K? | Which have over 100K people? | person / people |
| `citiesde` | Which are over 200K? | Which have over 200K people? | person / people |
| `citieses` | Which are over 100K? | Which have over 100K people? | person / people |
| `citiesfr` | Which are over 50K? | Which have over 50K people? | person / people |
| `citiesid` | Which are over 500K? | Which have over 500K people? | person / people |
| `citiesin` | Which are over 5 lakh? | Which have over 5 lakh people? | person / people |
| `citiesit` | Which are over 50K? | Which have over 50K people? | person / people |
| `citiesjp` | Which are over 500K? | Which have over 500K people? | person / people |
| `citieskr` | Which are over 500K? | Which have over 500K people? | person / people |
| `citiesmx` | Which are over 500K? | Which have over 500K people? | person / people |
| `citiesnl` | Which are over 50K? | Which have over 50K people? | person / people |
| `citiesus` | Which are over 500K? | Which have over 500K people? | person / people |
| `clubfollowers` | Which are over 2.5M? | Which clubs have over 2.5M followers? | follower / followers |
| `cricketgrounds` | Which are over 25,000? | Which have over 25,000 seats? | seat / seats |
| `cricketruns` | Which are over 20,000? | Who has scored over 20,000 runs? | run / runs |
| `f1points` | Which are over 25? | Who has had over 25 podiums? | podium / podiums |
| `followers` | Which are over 50M? | Which have over 50M followers? | follower / followers |
| `grammys` | Which are over 5? | Who has won over 5 Grammys? | Grammy / Grammys |
| `grounds` | Which are over 50,000? | Which hold over 50,000 people? | person / people |
| `groundsau` | Which are over 20,000? | Which hold over 20,000 people? | person / people |
| `groundslatam` | Which are over 25,000? | Which hold over 25,000 people? | person / people |
| `intlgoals` | Which are over 50? | Who has scored over 50 goals? | goal / goals |
| `iplruns` | Which are over 2,500? | Who has scored over 2,500 runs? | run / runs |
| `kpopfollowers` | Which are over 20M? | Who has over 20M followers? | follower / followers |
| `nbapoints` | Which are over 20,000? | Who has scored over 20,000 points? | point / points |
| `olympics` | Which are over 50? | Which have won over 50 medals? | medal / medals |
| `population` | Which are over 10M? | Which have over 10M people? | person / people |
| `spotifyfollowers` | Which are over 50M? | Who has over 50M followers? | follower / followers |
| `spotifylisteners` | Which are over 50M? | Who has over 50M monthly listeners? | monthly listener / monthly listeners |
| `stadiums` | Which are over 25,000? | Which have over 25,000 seats? | seat / seats |
| `tourism` | Which are over 5M? | Which get over 5M visitors? | visitor / visitors |
| `wickets` | Which are over 500? | Who has taken over 500 wickets? | wicket / wickets |
| `worldcupgoals` | Which are over 25? | Which teams have scored over 25 goals? | goal / goals |
| `ytsubs` | Which are over 50M? | Which channels have over 50M subscribers? | subscriber / subscribers |
| `animalweight` | Which are over 20 kg? | Which weigh more than 20 kg? | (format prints it) |
| `area` | Which are over 50,000 km²? | Which are larger than 50,000 km²? | (format prints it) |
| `bandsformed` | Which came after 1990? | Which formed after 1990? | (year: verb carries it) |
| `bigmac` | Which are over $5? | Where does a Big Mac cost more than $5? | (format prints it) |
| `birthdays` | Which came after 1940? | Who was born after 1940? | (year: verb carries it) |
| `brandsde` | Which came after 1900? | Which were founded after 1900? | (year: verb carries it) |
| `brandses` | Which came after 1950? | Which were founded after 1950? | (year: verb carries it) |
| `brandsfr` | Which came after 1920? | Which were founded after 1920? | (year: verb carries it) |
| `brandsgb` | Which came after 1890? | Which were founded after 1890? | (year: verb carries it) |
| `brandsid` | Which came after 1970? | Which were founded after 1970? | (year: verb carries it) |
| `brandsin` | Which came after 1950? | Which were founded after 1950? | (year: verb carries it) |
| `brandsit` | Which came after 1930? | Which were founded after 1930? | (year: verb carries it) |
| `brandsjp` | Which came after 1930? | Which were founded after 1930? | (year: verb carries it) |
| `brandskr` | Which came after 1980? | Which were founded after 1980? | (year: verb carries it) |
| `brandsnl` | Which came after 1920? | Which were founded after 1920? | (year: verb carries it) |
| `brandsus` | Which came after 1920? | Which were founded after 1920? | (year: verb carries it) |
| `caffeine` | Which are over 50 mg? | Which have over 50 mg of caffeine? | (format prints it) |
| `calories` | Which are over 500 kcal? | Which have over 500 kcal? | (format prints it) |
| `carbike` | Which are over ₹5 lakh? | Which cost more than ₹5 lakh? | (format prints it) |
| `clubsbr` | Which came after 1930? | Which were founded after 1930? | (year: verb carries it) |
| `clubsfounded` | Which came after 1920? | Which were founded after 1920? | (year: verb carries it) |
| `distance` | Which are over 250 km? | Which are longer than 250 km? | (format prints it) |
| `dogs` | Which are over 20 kg? | Which weigh more than 20 kg? | (format prints it) |
| `elevation` | Which are over 500 m? | Which are higher than 500 m? | (format prints it) |
| `filmdebut` | Which came after 1990? | Who made their first film after 1990? | (year: verb carries it) |
| `firstsale` | Which came after 1960? | Which went on sale after 1960? | (year: verb carries it) |
| `founded` | Which came after 1890? | Which were founded after 1890? | (year: verb carries it) |
| `height` | Which are over 250 m? | Which are taller than 250 m? | (format prints it) |
| `hillstations` | Which are over 2,000 m? | Which are higher than 2,000 m? | (format prints it) |
| `inventions` | Which came after 1910? | Which were invented after 1910? | (year: verb carries it) |
| `iplauction` | Which are over ₹10 crore? | Who sold for more than ₹10 crore? | (format prints it) |
| `islands` | Which are over 500 km²? | Which are larger than 500 km²? | (format prints it) |
| `islandsid` | Which are over 2,000 km²? | Which are larger than 2,000 km²? | (format prints it) |
| `isro` | Which came after 2010? | Which launched after 2010? | (year: verb carries it) |
| `kpopdebut` | Which came after 2010? | Who debuted after 2010? | (year: verb carries it) |
| `landmarks` | Which came after 1920? | Which were finished after 1920? | (year: verb carries it) |
| `landmarksin` | Which came after 1910? | Which were finished after 1910? | (year: verb carries it) |
| `lifespan` | Which are over 50 years? | Which can live longer than 50 years? | (format prints it) |
| `mountainseu` | Which are over 2,000 m? | Which are higher than 2,000 m? | (format prints it) |
| `networth` | Which are over $20B? | Who is worth more than $20B? | (format prints it) |
| `oscarsfirst` | Which came after 2000? | Who won their first Oscar after 2000? | (year: verb carries it) |
| `pregnancy` | Which are over 200 days? | Which carry their young longer than 200 days? | (format prints it) |
| `price` | Which are over $500? | Which cost more than $500? | (format prints it) |
| `pricein` | Which are over ₹500? | Which cost more than ₹500? | (format prints it) |
| `pricesat` | Which are over €50? | Which cost more than €50? | (format prints it) |
| `pricesau` | Which are over $50? | Which cost more than $50? | (format prints it) |
| `pricesbe` | Which are over €25? | Which cost more than €25? | (format prints it) |
| `pricesbr` | Which are over R$100? | Which cost more than R$100? | (format prints it) |
| `pricesca` | Which are over $20? | Which cost more than $20? | (format prints it) |
| `pricesch` | Which are over CHF 50? | Which cost more than CHF 50? | (format prints it) |
| `pricesde` | Which are over €50? | Which cost more than €50? | (format prints it) |
| `priceses` | Which are over €20? | Which cost more than €20? | (format prints it) |
| `pricesfr` | Which are over €50? | Which cost more than €50? | (format prints it) |
| `pricesgb` | Which are over £25? | Which cost more than £25? | (format prints it) |
| `pricesid` | Which are over Rp100,000? | Which cost more than Rp100,000? | (format prints it) |
| `pricesit` | Which are over €50? | Which cost more than €50? | (format prints it) |
| `pricesjp` | Which are over ¥2,500? | Which cost more than ¥2,500? | (format prints it) |
| `priceskr` | Which are over ₩10,000? | Which cost more than ₩10,000? | (format prints it) |
| `pricesmx` | Which are over $1,000? | Which cost more than $1,000? | (format prints it) |
| `pricesnl` | Which are over €25? | Which cost more than €25? | (format prints it) |
| `protein` | Which are over 10 g? | Which have over 10 g of protein per 100 g? | (format prints it) |
| `rivers` | Which are over 1,000 km? | Which are longer than 1,000 km? | (format prints it) |
| `space` | Which are over 2,000 km? | Which are wider than 2,000 km? | (format prints it) |
| `speed` | Which are over 200 km/h? | Which go faster than 200 km/h? | (format prints it) |
| `starsborn` | Which came after 1960? | Who was born after 1960? | (year: verb carries it) |
| `statesin` | Which are over 50,000 km²? | Which are larger than 50,000 km²? | (format prints it) |
| `sugar` | Which are over 25 g? | Which have over 25 g of sugar? | (format prints it) |
| `tallin` | Which are over 100 m? | Which are taller than 100 m? | (format prints it) |
| `temperature` | Which are over 200°C? | Which are hotter than 200°C? | (format prints it) |
| `tennisprize` | Which are over $20M? | Who has won more than $20M in prize money? | (format prints it) |
| `trains` | Which are over 1,000 km? | Which are longer than 1,000 km? | (format prints it) |
| `transfers` | Which are over €50M? | Which fees were over €50M? | (format prints it) |
| `weight` | Which are over 500 kg? | Which weigh more than 500 kg? | (format prints it) |
| `whenhappened` | Which came after 1960? | Which happened after 1960? | (year: verb carries it) |

Notes: Indian-format decks read naturally ("Which had over 10 lakh passengers?"). Protein/sugar/caffeine put the nutrient after the amount ("over 20 g of protein per 100 g") because "over 20 g" alone reads as weight. Every new string needs the 13 languages (Round 29 F1); 51-57 region-only decks already have no translated `say` line in de/es/ja and fall back to English, so add the `words` lines to each language that can see the deck.

### s1.3 The Spot line bug (code, `linesFor` in `src/modes.js`)
`for (e = -3..13) for (m of [1, 2, 2.5, 5]) { v = m*10^e; if (v > lo && v < hi) push(v) }` with `lo` = the smallest tile in the pool. Consequences, all reproducible from the data:
- **lo ≤ 0** (Elevation −440 m, Temperature −273°C, Caffeine 0 mg, Sugar 0 g, Protein 0 g, F1 0 podiums, World Cup goals 0): every tiny positive value passes, so lines 0.001, 0.002, 0.0025, 0.005 ... are drawn as often as real ones. "Which are under 0.0025°C?" (= below freezing) and "Which are under 0.005 m?" (= below sea level) are dealable because enough tiles sit below them; "over 0.001 mg" fails the deal and wastes retries.
- **tiny lo** (Speed: bamboo 0.00005 km/h; Space: Sputnik 0.00058 km): lines like "over 0.001 km/h".
- **whole-number decks** (Grammys, Olympics, NBA, F1, Wickets, Bigmac's $2.50 is fine): "over 2.5 Grammys", "over 2.5 medals".
Fix (general, not per deck): (1) draw lines only between the pool's 15th and 85th percentile values; (2) if every tile is a whole number, only whole-number lines (drop 2.5 below 10, drop anything below 1); (3) a deck whose tiles cross zero gets 0 as a named line from `words.zero` (Elevation: "Which are below sea level?"; Temperature: "Which are below freezing (0°C)?") and negative round lines (−50°C, −100°C, −200°C); (4) years stay on tens. With reference tiles (s5) most of this disappears for the physical decks, but the rules still guard round-number decks.

### s1.4 Number format
- **IPL auction prices** (`iplauction`, `kind: "crore"`): Hardik Pandya prints **"₹0.1 crore"**, Shashank Singh "₹0.3 crore", Rinku Singh "₹0.8 crore"; Spot lines "₹0.25 crore". Indian fans say "₹10 lakh". Fix: store rupees (value × 10,000,000) and use `"kind": "inr"`, which already prints lakh below a crore and crore above ("₹10 lakh" ... "₹27 crore").
- **Temperature** top tile prints "5.5T°C" (Large Hadron Collider): readable but odd; "5.5 trillion °C" if a long form exists. Low priority.
- **Protein** prints "12.6 g" on the Egg tile; the value is per 100 g (scope) but reads as "an egg has 12.6 g" (one egg has about 6 g). Fix: `property` "Protein per 100 g" (shown as the kicker and in Quiz), and the `words` say "per 100 g" in every question.

## s2 Mixed kinds

### s2.1 Verdict per category
Rule proposed (his words: "you can decide for the player about when you want to show a city game or a country game"): **a deck with `kind` tags deals one kind per game**; the game picks the kind (weighted by how many tiles of that kind the player's region knows), never asks. A card may carry two kinds (Singapore is a country and a city). A kind with fewer than 20 tiles is never chosen on its own. Separately, **`notWith`** lists tiles never dealt in the same pair, set or Spot round (part and whole, numbered siblings, a company and its spin-off).

| Category | Mix | Verdict | Action |
|---|---|---|---|
| `population` | countries 36, territories 11, cities 22 (UN urban areas), islands/regions 5 (Java, Honshu, Bali, Hawaii, Zanzibar) | **Silly** (his example). A city is part of a country; the far-apart start deals "Tokyo vs Tuvalu" | kinds; country game = country+territory; city game = city; region never dealt (Java vs Indonesia and Honshu vs Japan are part-whole pairs) or retire those 5; add ~20 cities so a city game climbs (Seoul, Osaka, Karachi, Dhaka, Manila, Lagos, Kinshasa, Buenos Aires, Rio de Janeiro, Lima, Bogotá, Bangkok, Tehran, Madrid, Berlin, Rome, Sydney, Toronto, Chicago, Ahmedabad, Pune: numbers to be sourced by the deck writer) |
| `stadiums` | 27 performing-arts halls (200-17,500 seats) and 54 sports venues (7,500-257,325) | **Silly-ish**: "Prithvi Theatre vs Narendra Modi Stadium" is a giveaway by kind, like city vs country | kinds stage / sport; sport is the usual game, stage only when the pool allows |
| `distance` | 47 lengths on Earth, 13 space distances/diameters, 11 heights or depths (Eiffel Tower, Burj Khalifa, Everest, Challenger Deep, Kármán line, geostationary orbit...) | **Silly** for the 11 vertical ones: "Which is farther: the Eiffel Tower or Tower Bridge?" compares a height with a length; they duplicate Height | kind vertical never dealt (or delete); length + space may mix |
| `area` | countries, Indian and German states, cities, parks, lakes, seas, oceans, deserts, continents, islands | **Fine** (Monaco vs Central Park is the fun) but **part-and-whole pairs are silly** (Kerala vs India, India vs Asia, anything vs All land on Earth) | notWith (62 tiles) |
| `height` | statues, buildings, falls, trees, mountains | **Fine** (his ruling). Measure caveat in s4 | scope text |
| `followers / ytsubs` | people with brands, clubs, leagues, NASA, NatGeo | **Fine** (all are accounts; Ronaldo beating Nike is the fun) but "Who has more followers?" is wrong for Nike | Rush "Which account has more followers?" / "Which channel ..." |
| `kpopfollowers` | groups with their own members (Blackpink and Lisa) | **Fine**: Lisa beating Blackpink is a surprise, not a giveaway | none |
| `cricketruns / intlgoals / tennisprize / transfers` | men with women; bowlers in a runs deck | **Fine**: one measure, labelled; Christine Sinclair topping international goals is a good fact | none |
| `carbike` | scooters, motorbikes, cars | **Fine**: superbikes priced above cars is the point | none |
| `statesin` | 28 states + 6 union territories (Delhi, Chandigarh are cities) | **Fine for Indian players**, who learn "states and UTs" as one list; the name is wrong | rename |
| `space` | planets, moons, stars, asteroids, 4 spacecraft, a lunar plain | **Fine** as sizes, but two part-whole pairs | notWith; rename |
| `rivers` | single rivers and river systems | **Part-whole**: Mississippi and Missouri vs Mississippi–Missouri | notWith |
| `weight / lifespan / speed / temperature / elevation / hillstations / tallin / calories / sugar / caffeine` | objects with animals, foods with drinks, cities with peaks | **Fine**: one measure, the surprises are the game | none |
| `cities (14 decks)` | towns, villages and island municipalities with cities | **Fine** as a kind; the word "Cities" is wrong (s4) | rename |

### s2.2 Kind tags (card id → kind), apply as `"kind"` on each card
Population: country 36, territory 11, city 22 (Singapore and Hong Kong also country/territory), region 5. Stadiums: stage 27, sport 54. Distance: length 47, space 13, vertical 11. Ordered smallest to largest.
```json
{"population": {"population-1": "territory","population-2": "country","population-3": "territory","population-4": "territory","population-5": "territory","population-6": "territory","population-7": "country","population-8": "territory","population-9": "country","population-10": "territory","population-11": "territory","population-12": "territory","population-13": "country","population-14": "country","population-15": "territory","population-16": "country","population-17": "country","population-18": "country","population-19": "country","population-20": "country","population-21": "country","population-22": "country","population-23": "country","population-24": "country","population-25": "region","population-26": "region","population-28": "country","population-30": "country","population-31": "city","population-32": "region","population-33": "country","population-34": ["country","city"],"population-35": ["territory","city"],"population-78": "city","population-77": "city","population-76": "city","population-75": "city","population-74": "city","population-73": "city","population-72": "city","population-71": "city","population-70": "city","population-69": "city","population-68": "city","population-67": "city","population-66": "city","population-40": "country","population-65": "city","population-64": "city","population-42": "country","population-63": "city","population-62": "city","population-61": "city","population-44": "country","population-45": "country","population-79": "city","population-46": "country","population-47": "country","population-48": "country","population-49": "country","population-50": "country","population-51": "region","population-52": "country","population-53": "country","population-54": "region","population-55": "country","population-56": "country","population-57": "country","population-58": "country","population-59": "country","population-60": "country","population-80": "country"},"stadiums": {"stadiums-84": "stage","stadiums-60": "stage","stadiums-59": "stage","stadiums-58": "stage","stadiums-57": "stage","stadiums-85": "stage","stadiums-56": "stage","stadiums-55": "stage","stadiums-54": "stage","stadiums-53": "stage","stadiums-52": "stage","stadiums-51": "stage","stadiums-50": "stage","stadiums-49": "stage","stadiums-48": "stage","stadiums-47": "stage","stadiums-46": "stage","stadiums-45": "stage","stadiums-44": "stage","stadiums-43": "stage","stadiums-62": "stage","stadiums-71": "stage","stadiums-41": "stage","stadiums-40": "stage","stadiums-39": "stage","stadiums-38": "sport","stadiums-37": "stage","stadiums-36": "sport","stadiums-35": "sport","stadiums-34": "sport","stadiums-82": "sport","stadiums-33": "sport","stadiums-83": "sport","stadiums-32": "sport","stadiums-31": "stage","stadiums-30": "sport","stadiums-29": "sport","stadiums-81": "sport","stadiums-28": "sport","stadiums-77": "sport","stadiums-27": "sport","stadiums-76": "sport","stadiums-26": "sport","stadiums-80": "sport","stadiums-25": "sport","stadiums-24": "sport","stadiums-23": "sport","stadiums-73": "sport","stadiums-72": "sport","stadiums-74": "sport","stadiums-22": "sport","stadiums-79": "sport","stadiums-21": "sport","stadiums-68": "sport","stadiums-20": "sport","stadiums-19": "sport","stadiums-78": "sport","stadiums-18": "sport","stadiums-17": "sport","stadiums-75": "sport","stadiums-15": "sport","stadiums-70": "sport","stadiums-14": "sport","stadiums-13": "sport","stadiums-66": "sport","stadiums-12": "sport","stadiums-11": "sport","stadiums-64": "sport","stadiums-65": "sport","stadiums-10": "sport","stadiums-9": "sport","stadiums-67": "sport","stadiums-69": "sport","stadiums-63": "sport","stadiums-7": "sport","stadiums-6": "sport","stadiums-61": "sport","stadiums-4": "sport","stadiums-3": "sport","stadiums-2": "sport","stadiums-1": "sport"},"distance": {"distance-1": "length","distance-2": "length","distance-3": "length","distance-4": "vertical","distance-5": "length","distance-72": "vertical","distance-6": "vertical","distance-67": "length","distance-7": "vertical","distance-8": "vertical","distance-9": "length","distance-68": "length","distance-10": "length","distance-11": "length","distance-12": "length","distance-13": "length","distance-14": "vertical","distance-66": "length","distance-15": "vertical","distance-73": "length","distance-16": "length","distance-17": "vertical","distance-18": "vertical","distance-19": "length","distance-20": "length","distance-21": "length","distance-22": "length","distance-23": "length","distance-70": "length","distance-24": "length","distance-65": "length","distance-25": "vertical","distance-26": "length","distance-27": "length","distance-28": "length","distance-29": "length","distance-30": "length","distance-31": "length","distance-32": "length","distance-33": "length","distance-64": "length","distance-34": "length","distance-35": "length","distance-36": "length","distance-37": "length","distance-69": "length","distance-38": "space","distance-71": "length","distance-63": "length","distance-39": "length","distance-40": "length","distance-41": "length","distance-42": "length","distance-43": "length","distance-44": "space","distance-45": "length","distance-46": "length","distance-47": "length","distance-48": "length","distance-49": "vertical","distance-50": "space","distance-51": "space","distance-52": "space","distance-53": "space","distance-61": "space","distance-56": "space","distance-62": "space","distance-57": "space","distance-58": "space","distance-59": "space","distance-60": "space"}}
```

### s2.3 Never-together guard (card id → ids it must not meet), apply as `"notWith"`
Area: Indian states inside India inside Asia; Hyde Park inside Greater London inside Great Britain; Wales inside Great Britain; Central Park inside Manhattan; Northeast Greenland Park inside Greenland; Sicily inside Italy; Mallorca inside Spain; Sahara, Serengeti, Madagascar inside Africa; Lake Baikal inside Russia and Asia; Amazon rainforest mostly inside Brazil; every land tile inside "All land on Earth" (which then only meets water tiles: the Pacific beating all land is the good question). Rivers: Mississippi, Missouri inside Mississippi–Missouri. Space: Earth's core / Earth; Sea of Tranquility / the Moon. Population: Honshu / Japan, Java and Bali / Indonesia, Hawaii / United States (only matters if the region kind is ever dealt). Brands of Japan: Yamaha Motor (1955, spun off) / Yamaha (1887). ISRO: Chandrayaan-1 / -2 / -3 (the numbers give the order). The guard is symmetric; apply both ways.
```json
{"area": {"area-70": ["area-48", "area-58", "area-61"],
 "area-69": ["area-48", "area-58", "area-61"],
 "area-68": ["area-48", "area-58", "area-61"],
 "area-67": ["area-48", "area-58", "area-61"],
 "area-66": ["area-48", "area-58", "area-61"],
 "area-65": ["area-48", "area-58", "area-61"],
 "area-48": ["area-58", "area-61"],
 "area-30": ["area-58", "area-61"],
 "area-14": ["area-58", "area-61"],
 "area-15": ["area-58", "area-61"],
 "area-17": ["area-58", "area-61"],
 "area-21": ["area-58", "area-61"],
 "area-40": ["area-58", "area-61"],
 "area-42": ["area-58", "area-61"],
 "area-43": ["area-58", "area-61"],
 "area-2": ["area-16", "area-34", "area-61"],
 "area-16": ["area-34", "area-61"],
 "area-25": ["area-34", "area-61"],
 "area-4": ["area-64", "area-61"],
 "area-41": ["area-45", "area-61"],
 "area-26": ["area-36", "area-61"],
 "area-19": ["area-38", "area-61"],
 "area-52": ["area-57", "area-61"],
 "area-24": ["area-57", "area-61"],
 "area-39": ["area-57", "area-61"],
 "area-27": ["area-55", "area-58"],
 "area-49": ["area-51", "area-61"],
 "area-63": ["area-61"],
 "area-3": ["area-61"],
 "area-5": ["area-61"],
 "area-6": ["area-61"],
 "area-64": ["area-61"],
 "area-72": ["area-61"],
 "area-9": ["area-61"],
 "area-10": ["area-61"],
 "area-11": ["area-61"],
 "area-12": ["area-61"],
 "area-75": ["area-61"],
 "area-71": ["area-61"],
 "area-18": ["area-61"],
 "area-20": ["area-61"],
 "area-22": ["area-61"],
 "area-23": ["area-61"],
 "area-28": ["area-61"],
 "area-74": ["area-61"],
 "area-31": ["area-61"],
 "area-32": ["area-61"],
 "area-33": ["area-61"],
 "area-34": ["area-61"],
 "area-35": ["area-61"],
 "area-36": ["area-61"],
 "area-38": ["area-61"],
 "area-44": ["area-61"],
 "area-45": ["area-61"],
 "area-47": ["area-61"],
 "area-50": ["area-61"],
 "area-51": ["area-61"],
 "area-53": ["area-61"],
 "area-54": ["area-61"],
 "area-55": ["area-61"],
 "area-57": ["area-61"],
 "area-58": ["area-61"]}, "rivers": {"rivers-85": ["rivers-4"],
 "rivers-86": ["rivers-4"]}, "space": {"space-61": ["space-6"],
 "space-62": ["space-14"]}, "population": {"population-51": ["population-53"],
 "population-54": ["population-58"],
 "population-32": ["population-58"],
 "population-25": ["population-59"]}, "brandsjp": {"brandsjp-45": ["brandsjp-10"]}, "isro": {"isro-29": ["isro-20"],
 "isro-32": ["isro-29", "isro-20"]}}
```

## s3 Question words per category and way

### s3.1 What each template says today, and the problem
| Where | Template today | Problem | Fix |
|---|---|---|---|
| Rush (`more.js`) | `SAY[id].q` else `top + "?"` | Tourism has no `SAY` line: shows "Most visitors?". Year decks: "Which is newer?" (a brand, a cathedral, an invention); Birth years: "Who is younger?" for Leonardo vs Shakespeare; Venue/cricket grounds "Which is bigger?" (seats, not size); Distance and Trains "Which is farther?" for a swimming pool or a route length; Space "Which is bigger?" for a width deck; Followers "Who has more followers?" asked of Nike | `words.rush` |
| Quiz four answers | `property + "?"` | "Weighs?", "Lives up to?", "Carries young for?", "Happened?", "Finished?", "Above sea level?", "First on sale?", "Visitors a year?", "Sold for?": headings, not questions | `words.num` ("How much does it weigh?") |
| Quiz which is top / Rank top / FF | `top + "?"`, `"{top} first"`, board sign `top` | 14 city decks, Wickets, Goals for their country: top "Most" → "Most?", "Most first"; Protein "Most/Least"; grounds "Biggest" (capacity); Birth years "Youngest" for the long dead | `words.top` / `words.bottom` replace the deck's `top` / `bottom` |
| Quiz which one | `"Which one: {v}?"` | bare number ("Which one: 17,266?") | `words.whichQ` ("Who has 17,266 runs?", "Which was founded in 1886?") |
| Spot | `"Which are over/under {v}?"`; years `"Which came after/before {v}?"` | no unit (s1); "came after" fits events, not brands, births or debuts | `words.overQ/underQ` with `{n}` = number + unit; `moreQ/lessQ` with `{x}` = a reference tile (s5) |
| Demo captions | `"{top} first"`, `sayLines(id).q` | follow the same fixes (demo uses Height: fine) | none extra |

### s3.2 The `words` block (all 114 live categories)
Fields: `unit` [singular, plural] or null when the format prints the unit · `threshold` `"ref"` = tap-all-that-fit compares with a reference tile (s5), `"round"` = a round number with its unit is natural (years, money, sport milestones like 10,000 runs; a reference is still allowed) · `rush` the which-is-bigger question · `num` Quiz four-answers question · `whichQ` Quiz "which one" (`{n}` = number + unit) · `overQ`/`underQ` Spot with a round number (`{n}`) · `moreQ`/`lessQ` Spot with a reference (`{x}` = `as` or label + " (" + number + unit + ")") · optional `top`/`bottom` (replace the deck's), `property` (replace), `zero` (the named 0 line). Lines that equal today's `SAY.q` are repeated so the block is complete.
```json
{
"airports": {"unit": ["passenger", "passengers"], "threshold": "ref", "rush": "Which is busier?", "num": "How many passengers a year?", "overQ": "Which had over {n}?", "underQ": "Which had under {n}?", "moreQ": "Which had more passengers than {x}?", "lessQ": "Which had fewer passengers than {x}?", "whichQ": "Which had {n}?"},
"airportsin": {"unit": ["passenger", "passengers"], "threshold": "ref", "rush": "Which is busier?", "num": "How many passengers a year?", "overQ": "Which had over {n}?", "underQ": "Which had under {n}?", "moreQ": "Which had more passengers than {x}?", "lessQ": "Which had fewer passengers than {x}?", "whichQ": "Which had {n}?"},
"animalweight": {"unit": null, "threshold": "ref", "rush": "Which is heavier?", "num": "How much does it weigh?", "overQ": "Which weigh more than {n}?", "underQ": "Which weigh less than {n}?", "moreQ": "Which are heavier than {x}?", "lessQ": "Which are lighter than {x}?", "whichQ": "Which one weighs {n}?"},
"area": {"unit": null, "threshold": "ref", "rush": "Which is larger?", "num": "How big is it?", "overQ": "Which are larger than {n}?", "underQ": "Which are smaller than {n}?", "moreQ": "Which are larger than {x}?", "lessQ": "Which are smaller than {x}?", "whichQ": "Which one covers {n}?"},
"bandsformed": {"unit": null, "threshold": "round", "rush": "Which band formed later?", "num": "When did they form?", "overQ": "Which formed after {n}?", "underQ": "Which formed before {n}?", "moreQ": "Which formed after {x}?", "lessQ": "Which formed before {x}?", "whichQ": "Which band formed in {n}?"},
"bigmac": {"unit": null, "threshold": "round", "rush": "Where does a Big Mac cost more?", "num": "What does a Big Mac cost there?", "overQ": "Where does a Big Mac cost more than {n}?", "underQ": "Where does a Big Mac cost less than {n}?", "moreQ": "Where does a Big Mac cost more than {x}?", "lessQ": "Where does a Big Mac cost less than {x}?", "whichQ": "Where does a Big Mac cost {n}?"},
"birthdays": {"unit": null, "threshold": "round", "rush": "Who was born later?", "num": "When were they born?", "overQ": "Who was born after {n}?", "underQ": "Who was born before {n}?", "moreQ": "Who was born after {x}?", "lessQ": "Who was born before {x}?", "top": "Born latest", "bottom": "Born earliest", "whichQ": "Who was born in {n}?"},
"bollywoodstars": {"unit": ["follower", "followers"], "threshold": "ref", "rush": "Who has more followers?", "num": "How many Instagram followers?", "overQ": "Who has over {n}?", "underQ": "Who has under {n}?", "moreQ": "Who has more followers than {x}?", "lessQ": "Who has fewer followers than {x}?", "whichQ": "Who has {n}?"},
"brandsde": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandses": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsfr": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsgb": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsid": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsin": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsit": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsjp": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandskr": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsnl": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"brandsus": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"caffeine": {"unit": null, "threshold": "ref", "rush": "Which has more caffeine?", "num": "How much caffeine?", "overQ": "Which have over {n} of caffeine?", "underQ": "Which have under {n} of caffeine?", "moreQ": "Which have more caffeine than {x}?", "lessQ": "Which have less caffeine than {x}?", "whichQ": "Which one has {n} of caffeine?"},
"calories": {"unit": null, "threshold": "ref", "rush": "Which has more calories?", "num": "How many calories?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more calories than {x}?", "lessQ": "Which have fewer calories than {x}?", "whichQ": "Which one has {n}?"},
"carbike": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"chains": {"unit": ["restaurant", "restaurants"], "threshold": "ref", "rush": "Which has more restaurants?", "num": "How many restaurants?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more restaurants than {x}?", "lessQ": "Which have fewer restaurants than {x}?", "whichQ": "Which has {n}?"},
"citiesau": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesbr": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesca": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesde": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citieses": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesfr": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesid": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesin": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesit": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesjp": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citieskr": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesmx": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesnl": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"citiesus": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "top": "Most people", "bottom": "Fewest people", "whichQ": "Which has {n}?"},
"clubfollowers": {"unit": ["follower", "followers"], "threshold": "ref", "rush": "Which club has more followers?", "num": "How many Instagram followers?", "overQ": "Which clubs have over {n}?", "underQ": "Which clubs have under {n}?", "moreQ": "Which clubs have more followers than {x}?", "lessQ": "Which clubs have fewer followers than {x}?", "whichQ": "Which club has {n}?"},
"clubsbr": {"unit": null, "threshold": "round", "rush": "Which club was founded later?", "num": "When was the club founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which club was founded in {n}?"},
"clubsfounded": {"unit": null, "threshold": "round", "rush": "Which club was founded later?", "num": "When was the club founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which club was founded in {n}?"},
"cricketgrounds": {"unit": ["seat", "seats"], "threshold": "ref", "rush": "Which has more seats?", "num": "How many seats?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more seats than {x}?", "lessQ": "Which have fewer seats than {x}?", "whichQ": "Which has {n}?"},
"cricketruns": {"unit": ["run", "runs"], "threshold": "round", "rush": "Who scored more runs?", "num": "How many international runs?", "overQ": "Who has scored over {n}?", "underQ": "Who has scored under {n}?", "moreQ": "Who has scored more runs than {x}?", "lessQ": "Who has scored fewer runs than {x}?", "whichQ": "Who has {n}?"},
"distance": {"unit": null, "threshold": "ref", "rush": "Which is longer?", "num": "How long is it?", "overQ": "Which are longer than {n}?", "underQ": "Which are shorter than {n}?", "moreQ": "Which are longer than {x}?", "lessQ": "Which are shorter than {x}?", "whichQ": "Which one is {n} long?"},
"dogs": {"unit": null, "threshold": "ref", "rush": "Which is heavier?", "num": "How much does it weigh?", "overQ": "Which weigh more than {n}?", "underQ": "Which weigh less than {n}?", "moreQ": "Which are heavier than {x}?", "lessQ": "Which are lighter than {x}?", "whichQ": "Which one weighs {n}?"},
"elevation": {"unit": null, "threshold": "ref", "rush": "Which is higher up?", "num": "How high above sea level?", "overQ": "Which are higher than {n}?", "underQ": "Which are lower than {n}?", "moreQ": "Which are higher than {x}?", "lessQ": "Which are lower than {x}?", "zero": "Which are below sea level?", "whichQ": "Which one is {n} above sea level?"},
"f1points": {"unit": ["podium", "podiums"], "threshold": "round", "rush": "Who has more podiums?", "num": "How many podiums?", "overQ": "Who has had over {n}?", "underQ": "Who has had under {n}?", "moreQ": "Who has had more podiums than {x}?", "lessQ": "Who has had fewer podiums than {x}?", "whichQ": "Who has {n}?"},
"filmdebut": {"unit": null, "threshold": "round", "rush": "Who made their first film later?", "num": "When was their first film?", "overQ": "Who made their first film after {n}?", "underQ": "Who made their first film before {n}?", "moreQ": "Who made their first film after {x}?", "lessQ": "Who made their first film before {x}?", "whichQ": "Whose first film came out in {n}?"},
"firstsale": {"unit": null, "threshold": "round", "rush": "Which went on sale later?", "num": "When did it first go on sale?", "overQ": "Which went on sale after {n}?", "underQ": "Which went on sale before {n}?", "moreQ": "Which went on sale after {x}?", "lessQ": "Which went on sale before {x}?", "whichQ": "Which went on sale in {n}?"},
"followers": {"unit": ["follower", "followers"], "threshold": "ref", "rush": "Which account has more followers?", "num": "How many Instagram followers?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more followers than {x}?", "lessQ": "Which have fewer followers than {x}?", "whichQ": "Which account has {n}?"},
"founded": {"unit": null, "threshold": "round", "rush": "Which was founded later?", "num": "When was it founded?", "overQ": "Which were founded after {n}?", "underQ": "Which were founded before {n}?", "moreQ": "Which were founded after {x}?", "lessQ": "Which were founded before {x}?", "whichQ": "Which was founded in {n}?"},
"grammys": {"unit": ["Grammy", "Grammys"], "threshold": "round", "rush": "Who won more Grammys?", "num": "How many Grammys?", "overQ": "Who has won over {n}?", "underQ": "Who has won under {n}?", "moreQ": "Who has won more Grammys than {x}?", "lessQ": "Who has won fewer Grammys than {x}?", "whichQ": "Who has {n}?"},
"grounds": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which holds more people?", "num": "How many people does it hold?", "overQ": "Which hold over {n}?", "underQ": "Which hold under {n}?", "moreQ": "Which hold more people than {x}?", "lessQ": "Which hold fewer people than {x}?", "top": "Holds most", "bottom": "Holds fewest", "whichQ": "Which holds {n}?"},
"groundsau": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which holds more people?", "num": "How many people does it hold?", "overQ": "Which hold over {n}?", "underQ": "Which hold under {n}?", "moreQ": "Which hold more people than {x}?", "lessQ": "Which hold fewer people than {x}?", "top": "Holds most", "bottom": "Holds fewest", "whichQ": "Which holds {n}?"},
"groundslatam": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which holds more people?", "num": "How many people does it hold?", "overQ": "Which hold over {n}?", "underQ": "Which hold under {n}?", "moreQ": "Which hold more people than {x}?", "lessQ": "Which hold fewer people than {x}?", "top": "Holds most", "bottom": "Holds fewest", "whichQ": "Which holds {n}?"},
"height": {"unit": null, "threshold": "ref", "rush": "Which is taller?", "num": "How tall is it?", "overQ": "Which are taller than {n}?", "underQ": "Which are shorter than {n}?", "moreQ": "Which are taller than {x}?", "lessQ": "Which are shorter than {x}?", "whichQ": "Which one is {n} tall?"},
"hillstations": {"unit": null, "threshold": "ref", "rush": "Which is higher up?", "num": "How high above sea level?", "overQ": "Which are higher than {n}?", "underQ": "Which are lower than {n}?", "moreQ": "Which are higher than {x}?", "lessQ": "Which are lower than {x}?", "zero": "Which are below sea level?", "whichQ": "Which one is {n} above sea level?"},
"intlgoals": {"unit": ["goal", "goals"], "threshold": "round", "rush": "Who scored more goals?", "num": "How many goals for their country?", "overQ": "Who has scored over {n}?", "underQ": "Who has scored under {n}?", "moreQ": "Who has scored more goals than {x}?", "lessQ": "Who has scored fewer goals than {x}?", "top": "Most goals", "bottom": "Fewest goals", "whichQ": "Who has {n}?"},
"inventions": {"unit": null, "threshold": "round", "rush": "Which was invented later?", "num": "When was it invented?", "overQ": "Which were invented after {n}?", "underQ": "Which were invented before {n}?", "moreQ": "Which were invented after {x}?", "lessQ": "Which were invented before {x}?", "whichQ": "Which was invented in {n}?"},
"iplauction": {"unit": null, "threshold": "round", "rush": "Who sold for more?", "num": "What did they sell for?", "overQ": "Who sold for more than {n}?", "underQ": "Who sold for less than {n}?", "moreQ": "Who sold for more than {x}?", "lessQ": "Who sold for less than {x}?", "whichQ": "Who sold for {n}?"},
"iplruns": {"unit": ["run", "runs"], "threshold": "round", "rush": "Who scored more runs?", "num": "How many IPL runs?", "overQ": "Who has scored over {n}?", "underQ": "Who has scored under {n}?", "moreQ": "Who has scored more runs than {x}?", "lessQ": "Who has scored fewer runs than {x}?", "whichQ": "Who has {n}?"},
"islands": {"unit": null, "threshold": "ref", "rush": "Which is larger?", "num": "How big is it?", "overQ": "Which are larger than {n}?", "underQ": "Which are smaller than {n}?", "moreQ": "Which are larger than {x}?", "lessQ": "Which are smaller than {x}?", "whichQ": "Which one covers {n}?"},
"islandsid": {"unit": null, "threshold": "ref", "rush": "Which is larger?", "num": "How big is it?", "overQ": "Which are larger than {n}?", "underQ": "Which are smaller than {n}?", "moreQ": "Which are larger than {x}?", "lessQ": "Which are smaller than {x}?", "whichQ": "Which one covers {n}?"},
"isro": {"unit": null, "threshold": "round", "rush": "Which launched later?", "num": "When did it launch?", "overQ": "Which launched after {n}?", "underQ": "Which launched before {n}?", "moreQ": "Which launched after {x}?", "lessQ": "Which launched before {x}?", "whichQ": "Which launched in {n}?"},
"kpopdebut": {"unit": null, "threshold": "round", "rush": "Who debuted later?", "num": "When did they debut?", "overQ": "Who debuted after {n}?", "underQ": "Who debuted before {n}?", "moreQ": "Who debuted after {x}?", "lessQ": "Who debuted before {x}?", "whichQ": "Who debuted in {n}?"},
"kpopfollowers": {"unit": ["follower", "followers"], "threshold": "ref", "rush": "Who has more followers?", "num": "How many Instagram followers?", "overQ": "Who has over {n}?", "underQ": "Who has under {n}?", "moreQ": "Who has more followers than {x}?", "lessQ": "Who has fewer followers than {x}?", "whichQ": "Who has {n}?"},
"landmarks": {"unit": null, "threshold": "round", "rush": "Which was finished later?", "num": "When was it finished?", "overQ": "Which were finished after {n}?", "underQ": "Which were finished before {n}?", "moreQ": "Which were finished after {x}?", "lessQ": "Which were finished before {x}?", "whichQ": "Which was finished in {n}?"},
"landmarksin": {"unit": null, "threshold": "round", "rush": "Which was finished later?", "num": "When was it finished?", "overQ": "Which were finished after {n}?", "underQ": "Which were finished before {n}?", "moreQ": "Which were finished after {x}?", "lessQ": "Which were finished before {x}?", "whichQ": "Which was finished in {n}?"},
"lifespan": {"unit": null, "threshold": "ref", "rush": "Which lives longer?", "num": "How long can it live?", "overQ": "Which can live longer than {n}?", "underQ": "Which live less than {n}?", "moreQ": "Which live longer than {x}?", "lessQ": "Which have shorter lives than {x}?", "whichQ": "Which one can live {n}?"},
"mountainseu": {"unit": null, "threshold": "ref", "rush": "Which is higher up?", "num": "How high above sea level?", "overQ": "Which are higher than {n}?", "underQ": "Which are lower than {n}?", "moreQ": "Which are higher than {x}?", "lessQ": "Which are lower than {x}?", "zero": "Which are below sea level?", "whichQ": "Which one is {n} above sea level?"},
"nbapoints": {"unit": ["point", "points"], "threshold": "round", "rush": "Who scored more points?", "num": "How many career points?", "overQ": "Who has scored over {n}?", "underQ": "Who has scored under {n}?", "moreQ": "Who has scored more points than {x}?", "lessQ": "Who has scored fewer points than {x}?", "whichQ": "Who has {n}?"},
"networth": {"unit": null, "threshold": "round", "rush": "Who is richer?", "num": "How much are they worth?", "overQ": "Who is worth more than {n}?", "underQ": "Who is worth less than {n}?", "moreQ": "Who is worth more than {x}?", "lessQ": "Who is worth less than {x}?", "whichQ": "Who is worth {n}?"},
"olympics": {"unit": ["medal", "medals"], "threshold": "round", "rush": "Which won more medals?", "num": "How many Olympic medals?", "overQ": "Which have won over {n}?", "underQ": "Which have won under {n}?", "moreQ": "Which have won more medals than {x}?", "lessQ": "Which have won fewer medals than {x}?", "whichQ": "Which team has won {n}?"},
"oscarsfirst": {"unit": null, "threshold": "round", "rush": "Who won their first Oscar later?", "num": "When did they win their first Oscar?", "overQ": "Who won their first Oscar after {n}?", "underQ": "Who won their first Oscar before {n}?", "moreQ": "Who won their first Oscar after {x}?", "lessQ": "Who won their first Oscar before {x}?", "whichQ": "Who won their first Oscar in {n}?"},
"population": {"unit": ["person", "people"], "threshold": "ref", "rush": "Which has more people?", "num": "How many people live there?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more people than {x}?", "lessQ": "Which have fewer people than {x}?", "whichQ": "Which has {n}?"},
"pregnancy": {"unit": null, "threshold": "ref", "rush": "Which carries its young longer?", "num": "How long is the pregnancy?", "overQ": "Which carry their young longer than {n}?", "underQ": "Which carry their young less than {n}?", "moreQ": "Which carry their young longer than {x}?", "lessQ": "Which carry their young less time than {x}?", "whichQ": "Which one carries its young for {n}?"},
"price": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricein": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesat": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesau": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesbe": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesbr": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesca": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesch": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesde": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"priceses": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesfr": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesgb": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesid": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesit": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesjp": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"priceskr": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesmx": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"pricesnl": {"unit": null, "threshold": "round", "rush": "Which costs more?", "num": "How much does it cost?", "overQ": "Which cost more than {n}?", "underQ": "Which cost less than {n}?", "moreQ": "Which cost more than {x}?", "lessQ": "Which cost less than {x}?", "whichQ": "Which one costs {n}?"},
"protein": {"unit": null, "threshold": "ref", "rush": "Which has more protein per 100 g?", "num": "How much protein in 100 g?", "overQ": "Which have over {n} of protein per 100 g?", "underQ": "Which have under {n} of protein per 100 g?", "moreQ": "Which have more protein per 100 g than {x}?", "lessQ": "Which have less protein per 100 g than {x}?", "top": "Most protein", "bottom": "Least protein", "property": "Protein per 100 g", "whichQ": "Which one has {n} of protein per 100 g?"},
"rivers": {"unit": null, "threshold": "ref", "rush": "Which is longer?", "num": "How long is it?", "overQ": "Which are longer than {n}?", "underQ": "Which are shorter than {n}?", "moreQ": "Which are longer than {x}?", "lessQ": "Which are shorter than {x}?", "whichQ": "Which one is {n} long?"},
"space": {"unit": null, "threshold": "ref", "rush": "Which is wider?", "num": "How wide is it?", "overQ": "Which are wider than {n}?", "underQ": "Which are narrower than {n}?", "moreQ": "Which are wider than {x}?", "lessQ": "Which are narrower than {x}?", "whichQ": "Which one is {n} wide?"},
"speed": {"unit": null, "threshold": "ref", "rush": "Which is faster?", "num": "How fast does it go?", "overQ": "Which go faster than {n}?", "underQ": "Which go slower than {n}?", "moreQ": "Which are faster than {x}?", "lessQ": "Which are slower than {x}?", "whichQ": "Which one reaches {n}?"},
"spotifyfollowers": {"unit": ["follower", "followers"], "threshold": "ref", "rush": "Who has more followers?", "num": "How many Spotify followers?", "overQ": "Who has over {n}?", "underQ": "Who has under {n}?", "moreQ": "Who has more followers than {x}?", "lessQ": "Who has fewer followers than {x}?", "whichQ": "Who has {n}?"},
"spotifylisteners": {"unit": ["monthly listener", "monthly listeners"], "threshold": "ref", "rush": "Who has more monthly listeners?", "num": "How many monthly listeners?", "overQ": "Who has over {n}?", "underQ": "Who has under {n}?", "moreQ": "Who has more monthly listeners than {x}?", "lessQ": "Who has fewer monthly listeners than {x}?", "whichQ": "Who has {n}?"},
"stadiums": {"unit": ["seat", "seats"], "threshold": "ref", "rush": "Which has more seats?", "num": "How many seats?", "overQ": "Which have over {n}?", "underQ": "Which have under {n}?", "moreQ": "Which have more seats than {x}?", "lessQ": "Which have fewer seats than {x}?", "whichQ": "Which has {n}?"},
"starsborn": {"unit": null, "threshold": "round", "rush": "Who was born later?", "num": "When were they born?", "overQ": "Who was born after {n}?", "underQ": "Who was born before {n}?", "moreQ": "Who was born after {x}?", "lessQ": "Who was born before {x}?", "top": "Born latest", "bottom": "Born earliest", "whichQ": "Who was born in {n}?"},
"statesin": {"unit": null, "threshold": "ref", "rush": "Which is larger?", "num": "How big is it?", "overQ": "Which are larger than {n}?", "underQ": "Which are smaller than {n}?", "moreQ": "Which are larger than {x}?", "lessQ": "Which are smaller than {x}?", "whichQ": "Which one covers {n}?"},
"sugar": {"unit": null, "threshold": "ref", "rush": "Which has more sugar?", "num": "How much sugar?", "overQ": "Which have over {n} of sugar?", "underQ": "Which have under {n} of sugar?", "moreQ": "Which have more sugar than {x}?", "lessQ": "Which have less sugar than {x}?", "whichQ": "Which one has {n} of sugar?"},
"tallin": {"unit": null, "threshold": "ref", "rush": "Which is taller?", "num": "How tall is it?", "overQ": "Which are taller than {n}?", "underQ": "Which are shorter than {n}?", "moreQ": "Which are taller than {x}?", "lessQ": "Which are shorter than {x}?", "whichQ": "Which one is {n} tall?"},
"temperature": {"unit": null, "threshold": "ref", "rush": "Which is hotter?", "num": "How hot is it?", "overQ": "Which are hotter than {n}?", "underQ": "Which are colder than {n}?", "moreQ": "Which are hotter than {x}?", "lessQ": "Which are colder than {x}?", "zero": "Which are below freezing (0°C)?", "whichQ": "Which one is {n}?"},
"tennisprize": {"unit": null, "threshold": "round", "rush": "Who has won more prize money?", "num": "How much prize money have they won?", "overQ": "Who has won more than {n} in prize money?", "underQ": "Who has won less than {n} in prize money?", "moreQ": "Who has won more than {x} in prize money?", "lessQ": "Who has won less than {x} in prize money?", "whichQ": "Who has won {n} in prize money?"},
"tourism": {"unit": ["visitor", "visitors"], "threshold": "ref", "rush": "Which gets more visitors?", "num": "How many visitors a year?", "overQ": "Which get over {n}?", "underQ": "Which get under {n}?", "moreQ": "Which get more visitors than {x}?", "lessQ": "Which get fewer visitors than {x}?", "whichQ": "Which gets {n} a year?"},
"trains": {"unit": null, "threshold": "ref", "rush": "Which route is longer?", "num": "How long is the route?", "overQ": "Which are longer than {n}?", "underQ": "Which are shorter than {n}?", "moreQ": "Which are longer than {x}?", "lessQ": "Which are shorter than {x}?", "whichQ": "Which route is {n}?"},
"transfers": {"unit": null, "threshold": "round", "rush": "Which transfer cost more?", "num": "What was the fee?", "overQ": "Which fees were over {n}?", "underQ": "Which fees were under {n}?", "moreQ": "Which fees were over {x}?", "lessQ": "Which fees were under {x}?", "whichQ": "Which transfer cost {n}?"},
"weight": {"unit": null, "threshold": "ref", "rush": "Which is heavier?", "num": "How much does it weigh?", "overQ": "Which weigh more than {n}?", "underQ": "Which weigh less than {n}?", "moreQ": "Which are heavier than {x}?", "lessQ": "Which are lighter than {x}?", "whichQ": "Which one weighs {n}?"},
"whenhappened": {"unit": null, "threshold": "round", "rush": "Which happened later?", "num": "When did it happen?", "overQ": "Which happened after {n}?", "underQ": "Which happened before {n}?", "moreQ": "Which happened after {x}?", "lessQ": "Which happened before {x}?", "whichQ": "Which happened in {n}?"},
"wickets": {"unit": ["wicket", "wickets"], "threshold": "round", "rush": "Who took more wickets?", "num": "How many international wickets?", "overQ": "Who has taken over {n}?", "underQ": "Who has taken under {n}?", "moreQ": "Who has taken more wickets than {x}?", "lessQ": "Who has taken fewer wickets than {x}?", "top": "Most wickets", "bottom": "Fewest wickets", "whichQ": "Who has {n}?"},
"worldcupgoals": {"unit": ["goal", "goals"], "threshold": "round", "rush": "Which team scored more goals?", "num": "How many World Cup goals?", "overQ": "Which teams have scored over {n}?", "underQ": "Which teams have scored under {n}?", "moreQ": "Which teams have scored more goals than {x}?", "lessQ": "Which teams have scored fewer goals than {x}?", "whichQ": "Which team has scored {n}?"},
"ytsubs": {"unit": ["subscriber", "subscribers"], "threshold": "ref", "rush": "Which channel has more subscribers?", "num": "How many subscribers?", "overQ": "Which channels have over {n}?", "underQ": "Which channels have under {n}?", "moreQ": "Which channels have more subscribers than {x}?", "lessQ": "Which channels have fewer subscribers than {x}?", "whichQ": "Which channel has {n}?"}
}
```

## s4 Other common-sense issues (deck, card, problem, fix)

### Details that answer the question (shown before the answer)
The deck rules forbid a detail that gives the number; these give the **order** within the deck's own measure, so Rush hands out free points. Reword to describe, not rank (lures about a different measure are fine: Greenland "world's biggest island" in Population is a good trap).
| Card(s) | Problem | Suggested detail |
|---|---|---|
| `space-40 / space-41` | Phobos "The larger of Mars's two moons" vs Deimos "The smaller of Mars's two moons" | "Mars's inner moon" / "Mars's outer moon" |
| `space-11 / space-20` | Titan "Saturn's largest moon" vs Rhea "Saturn's second-largest moon" | "Saturn moon with a thick orange haze" / "Icy, cratered moon of Saturn" |
| `space-19 / space-21` | Titania "Uranus's largest moon" vs Oberon | "A moon of Uranus with long canyons" |
| `space-2, space-29` | Jupiter "The biggest planet"; Ceres "The biggest object in the asteroid belt" (vs Vesta, Pallas, Hygiea) | "The gas giant with the Great Red Spot"; "Dwarf planet in the asteroid belt" |
| `height-65` | Aconcagua "the highest outside Asia" decides it against Denali, Kilimanjaro, Elbrus, Mont Blanc | "Argentine peak in the Andes" |
| `height-53 / height-52` | Mont Blanc "The highest mountain in the Alps" vs Matterhorn | "Snowy giant above Chamonix" |
| `height-21 / height-17` | Hyperion "the tallest known tree" vs General Sherman tree | "Californian coast redwood" |
| `height-60, height-63` | Everest "the world's highest", Burj Khalifa "the world's tallest building" (vs any mountain / building) | keep for Easy only or reword ("On the Nepal-China border", "Skyscraper in Dubai") |
| `speed-24, speed-20` | Cheetah "Fastest land animal" (vs lion, pronghorn, blackbuck, ostrich); Ostrich "Fastest animal on two legs" (vs Usain Bolt) | "Spotted cat of the African plains"; "Big flightless bird of Africa" |
| `animalweight-68, -71, -53, -50, -57` | "largest animal that lives on land", "largest animal ever known", "The largest bird" (vs emu), "Largest living primate" (vs chimp, orangutan), "world's largest deer" (vs reindeer, roe deer) | describe, do not rank |
| `lifespan-46, -66` | Bowhead whale "the longest-lived mammal" (vs human, elephants); bristlecone "Oldest known non-clonal tree" (vs other trees) | "Arctic whale with a huge bow-shaped head" |
| `weight-1` | Bee hummingbird "World's smallest bird" vs house sparrow | "Tiny Cuban hummingbird" |
| `distance-27, distance-41` | Danyang–Kunshan "longest bridge" vs other bridges; Nile "Africa's longest river" vs Niger River | "Rail viaduct in China"; "Flows north through Egypt" |
| `population-72 / -74` | New York City "America's biggest city" vs Los Angeles "California's biggest city" (a city game will pair them) | "New York's five boroughs and beyond"; "Hollywood's city" |
| `isro-4, -20, -23, -31` | "India's first satellite", "first mission to the Moon", "first trip to Mars", "first privately built rocket" vs later missions; Chandrayaan-1/2/3 labels | notWith for the series; keep "first" only where no later sibling is in the deck |

### Same thing, different number in two categories (X)
- **X1 Population vs the city decks.** Population uses UN urban areas, the city decks use city limits or census areas: Paris 9.38M vs 2.1M (citiesfr), Tokyo 33.4M vs 9.73M (citiesjp), Los Angeles 12.7M vs 3.87M (citiesus), São Paulo 18.9M vs 11.5M (citiesbr), Delhi 30.2M vs 1.63 crore, Mumbai 20.2M vs 1.84 crore, Bengaluru 13.2M vs 85.2 lakh (citiesin, Census 2011). A player who plays both sees two answers for "Paris". Fix: in Population's city game show the basis on screen (kicker "Metro area population" via `property` for the city kind), and in the city decks "City population"; keep both numbers.
- **X2 Weight vs Animal weight.** Giraffe 1.19 t vs 800 kg, Asian elephant 4 t vs 3.18 t, sperm whale 45 t vs 28.5 t, lion 190 vs 175 kg, ostrich 115 vs 111 kg (Weight uses adult males, Animal weight a typical adult). Fix: use the same figure in both, or label Weight's animal tiles "(adult male)" in the label, not only the detail.
- **X3 Grounds.** Melbourne Cricket Ground 95,000 (cricketgrounds, stadiums) vs 100,024 (groundsau); Eden Park 42,000 vs 50,000; Adelaide Oval 50,083 vs 53,500; Allianz Arena 70,000 (stadiums, seats) vs 75,024 (grounds, standing included). Scopes differ (cricket seats vs full capacity). Fix: one line in the detail ("for cricket" / "with standing"), or one figure.
- **X4 Space vs Distance.** The Moon 3,475 km vs "Moon's diameter" 3,474 km; Earth 12,742 vs 12,756 km; Jupiter 139,772 vs 142,976 km (mean vs equatorial). Fix: one basis (mean) in both, or drop the diameters from Distance (they are already in Space).
- **X5 Rügen** 926 km² (area) vs 973 km² (islands). Pick one.

### Measures that do not match inside one category
- **Height**: mountains are summit above sea level (Mount Kosciuszko 2,228 m though it rises a few hundred metres from its plateau) while Uluru (348 m), El Capitan (914 m), Table Mountain and the waterfalls are measured from their base. Scope today: "To the tip; statues without pedestals". Fix: scope "Mountains: summit above sea level; everything else: base to top" (his ruling keeps the mix).
- **Protein**: per 100 g as sold, so dried lentils (24.6 g) beat chicken breast (22.5 g) while cooked they would not. That is the scope and a fair surprise; just say "per 100 g" on screen (s1.4).
- **Distance**: flights are straight lines between airports, so "Singapore to New York: route of the longest non-stop flight" (15,349 km) loses to "London to Sydney flight" (17,016 km, not non-stop). Fine as a twist; keep the detail honest (it is).

### Names and scopes
- 8 city decks hold villages: Le Mont-Saint-Michel (23 residents), Morterone (31), Fuendetodos (130), Nürburg (192), Serra da Saudade (833), Churchill (870), Gulmarg (1,965), Schiermonnikoog (972). Rename "Towns and cities of France / Italy / Spain / Germany / Brazil / Canada / India / the Netherlands".
- `statesin` "States of India by area" holds 6 union territories (Delhi, Chandigarh, Puducherry, Lakshadweep, Andaman and Nicobar, Dadra-Nagar Haveli-Daman-Diu): "States and union territories of India".
- `space` "Size of planets and stars" holds Sputnik, Hubble, the Apollo capsule, the James Webb mirror and the Sea of Tranquility: "Sizes in space".
- `mountainseu` "Mountains of Europe" holds Montmartre, Mont-Saint-Michel, Brenner and Stelvio passes, the Transfăgărășan road: "Peaks and passes of Europe".
- `tourism` has no `scope` and its source table is 2019 (pre-pandemic): scope "International arrivals in 2019". `kpopdebut` has no scope: "Year of the first single or album". `birthdays` has no scope (fine).
- `grounds`: "Stadio Olimpico" (Rome, 70,634) and "Stadio Olimpico Grande Torino" (28,177): label the first "Stadio Olimpico (Rome)".

### Near-duplicates (checked all 114; only these matter)
- `rivers-85` Mississippi 3,766 km and `rivers-86` Missouri 3,767 km: 1 km apart and both inside `rivers-4` Mississippi–Missouri (guard in s2.3; the 1 km pair is already blocked by the deck's gap).
- `brandsjp-10` Yamaha / `brandsjp-45` Yamaha Motor: a parent and its spin-off (guard).
- Fine as they are (details tell them apart): Ostrich / Ostrich egg, Tennis ball / Table tennis ball, Coca-Cola / Coca-Cola Zero, Thums Up / Charged by Thums Up, Taj Mahal / Taj Mahal Palace hotel, Mahindra Thar / Thar Roxx, Tangerang / South Tangerang, the same player in several transfers, Hyperion the tree (Height) and Hyperion the moon (Space), Loewe the German electronics maker (brandsde 1923) and Loewe the Spanish fashion house (brandses 1846; they never meet: different regions).
- Equal printed numbers inside a deck (the writing rule says none): 105 pairs, mostly deliberate regional twins in year decks (Maggi in India / Pepero 1983). The deal already refuses two equal numbers in one set. Real problem only in **Grammys**: 6 tiles at 1 win, 6 at 2, 5 at 3, 4 at 4, so a Quiz "how many Grammys?" with options 1-4 is a guess; drop five or six of the 1-2 win tiles or never ask the number kind below 5.

### Region ratings (R)
- **R1 Cricket in the UK and Australia.** Cricket decks show in `gb`, `ie`, `au`, `nz`, `za` etc. (`only: ["cricket"]`). The UK is rated with the **Europe** column (continental Europe barely knows cricket): Joe Root and Alastair Cook are 2, cricketgrounds has 1 tile rated 1 (Lord's). Australia has no `au` column on cricketruns, so it falls back to the worldwide rating: Steve Smith, David Warner, Adam Gilchrist are 2. The build still fills each region's well-known share by rank, but the order is continental Europe's. Fix: a `gb` column (or `au` + `gb`) on cricketruns, wickets, cricketgrounds, with the engine reading a country column before its region when present (brand decks already carry `gb`, `de`, `fr`...).
- **R2 F1 career podiums** is in Today's rotation and shows everywhere, but only Michael Schumacher is rated 1 in India and only Mario Andretti in the US (Hamilton and Verstappen are 2). Re-rate the obvious names, or limit `only` to eu/au/br/latam/w.
- **R3 K-pop decks**: 0-1 tiles rated 1 in India, Europe, US, and no `kr` column; the climb's well-known start is made of 2s and 3s. Add a `kr` column or rate BTS, Blackpink, Lisa, Jennie, PSY as 1 (fans of the pack know them).
- **R4** Venue capacity (7-11 of 81 rated 1 per region), Tennis prize money (7-8 of 77 in India and US), Transfers (3-5 in India and US), Net worth (8 in India): thin but workable; the climb will spend its early tiles on the same few names. Tourism has no `kr` at all (everything uses the worldwide rating).

## s5 Thresholds for tap-all-that-fit

**Which categories need a reference thing, not a bare number** (`threshold` in s3.2):
- **Reference tile (`ref`)**, a bare number means little to most players: Height, How tall India, Height above sea, Hill stations, Peaks of Europe, Area, States of India, both Islands decks, Length and distance, Rivers, Trains, Weight, Animal weight, Dog breeds, Speed, Temperature, Sizes in space, Lifespan, Pregnancy, Population, all 14 city decks, both Airports decks, Venue capacity, Cricket grounds, the three Grounds decks, Instagram / YouTube / Spotify / K-pop / Bollywood / club followers, Tourist arrivals, Fast food chains, Calories, Sugar, Caffeine, Protein.
- **Round number with its unit (`round`)** is natural: every year deck ("Which were founded before 1900?"), every price deck and money deck ("Which cost more than ₹1 lakh?"), and sport milestones ("over 10,000 runs", "over 500 wickets", "over 50 goals", "over 100 podiums", "over 20,000 points", "over 100 medals", "over 10 Grammys"). A reference tile is still good there and is listed below for the sport decks.

**Rules for a reference round:** the reference is a tile the player's region rates 1, shown as its photo tile at the top ("Taller than the Qutb Minar (72.5 m)", using `moreQ`/`lessQ` and the card's `as`); it is never one of the nine tiles; no tile within 10% of it (3 years for years); none of its `notWith` tiles; early in the climb use the middle reference, later the ones nearer the ends. Cards lacking `as` need one where an article or a rephrase is needed: Temperature `temperature-18` "melting ice", `-28` "boiling water", `-31` "popping popcorn" and the other "X melts / X boils" tiles ("melting gold"...); everything else reads fine with its label.

**Reference tiles per category and region** (id = how it reads (number)). Chosen by hand from tiles rated 1 for that region, spread over the deck's range. Exceptions flagged: K-pop (pack, no tile rated 1 outside Korea), F1 in India/US (Hamilton, Verstappen rated 2: see R2), cricket for the UK (Root, Cook rated 2 by the Europe column: see R1). Population lists country references first, then city references (use the ones matching the game's kind). Venue capacity lists sport references, then one stage reference.
```json
{
"height": {"in": ["height-66 = the Qutb Minar (72.5 m)", "height-25 = the Statue of Unity (182 m)", "height-30 = the Eiffel Tower (330 m)"], "eu": ["height-13 = the Leaning Tower of Pisa (56 m)", "height-72 = the Elizabeth Tower (96 m)", "height-30 = the Eiffel Tower (330 m)"], "us": ["height-61 = the Statue of Liberty (46 m)", "height-26 = the Golden Gate Bridge (227 m)", "height-62 = the Empire State Building (443 m)"]},
"tallin": {"in": ["tallin-12 = India Gate (42 m)", "tallin-23 = the Qutb Minar (72.5 m)", "tallin-44 = the Statue of Unity (182 m)"]},
"elevation": {"in": ["elevation-15 = Mumbai (14 m)", "elevation-64 = Bengaluru (920 m)", "elevation-46 = Darjeeling (2,045 m)"], "eu": ["elevation-18 = Berlin (34 m)", "elevation-32 = Munich (520 m)", "elevation-72 = Davos (1,560 m)"], "us": ["elevation-79 = New York JFK Airport (4 m)", "elevation-78 = Las Vegas (610 m)", "elevation-43 = Denver (1,610 m)"]},
"hillstations": {"in": ["hillstations-6 = New Delhi (230 m)", "hillstations-36 = Shimla (2,202 m)", "hillstations-44 = Leh (3,500 m)"]},
"mountainseu": {"eu": ["mountainseu-18 = Ben Nevis (1,345 m)", "mountainseu-43 = Zugspitze (2,962 m)", "mountainseu-59 = Mont Blanc (4,807 m)"]},
"area": {"in": ["area-69 = Goa (3,702 km²)", "area-30 = Sri Lanka (67,240 km²)", "area-48 = India (3.29M km²)"], "eu": ["area-18 = Luxembourg (2,586 km²)", "area-28 = Switzerland (41,291 km²)", "area-38 = Spain (505,370 km²)"], "us": ["area-22 = Yellowstone National Park (8,983 km²)", "area-34 = Great Britain (218,634 km²)", "area-44 = Mexico (1.96M km²)"]},
"statesin": {"in": ["statesin-28 = Goa (3,702 km²)", "statesin-21 = Kerala (38,863 km²)", "statesin-4 = Uttar Pradesh (240,928 km²)"]},
"islands": {"eu": ["islands-16 = Malta (246 km²)", "islands-9 = Mallorca (3,630 km²)", "islands-4 = Sicily (25,498 km²)"]},
"islandsid": {"id": ["islandsid-14 = Bali (5,413 km²)", "islandsid-16 = Lombok (4,570 km²)", "islandsid-5 = Java (127,467 km²)"]},
"distance": {"in": ["distance-22 = a marathon (42.2 km)", "distance-64 = the Mumbai to Delhi Rajdhani (1,386 km)", "distance-50 = Earth's equator (40,075 km)"], "eu": ["distance-22 = a marathon (42.2 km)", "distance-23 = the Channel Tunnel (50.5 km)", "distance-40 = the London to New York flight (5,555 km)"], "us": ["distance-22 = a marathon (42.2 km)", "distance-71 = Route 66 (3,940 km)", "distance-52 = Earth to the Moon (384,400 km)"]},
"rivers": {"in": ["rivers-40 = the Yamuna (1,376 km)", "rivers-66 = the Ganges (2,525 km)", "rivers-1 = the Nile (6,650 km)"], "eu": ["rivers-61 = the Thames (346 km)", "rivers-44 = the Rhine (1,230 km)", "rivers-21 = the Danube (2,850 km)"], "us": ["rivers-57 = the Hudson (507 km)", "rivers-85 = the Mississippi (3,766 km)", "rivers-1 = the Nile (6,650 km)"]},
"trains": {"in": ["trains-15 = Gatimaan Express (403 km)", "trains-36 = Mumbai Rajdhani (1,386 km)", "trains-54 = Vivek Express (4,154 km)"]},
"weight": {"in": ["weight-10 = a cricket ball (160 g)", "weight-27 = an adult human (62 kg)", "weight-39 = an African bush elephant (6 tonnes)"], "eu": ["weight-12 = Football (soccer ball) (430 g)", "weight-27 = an adult human (62 kg)", "weight-42 = Big Ben (13.7 tonnes)"], "us": ["weight-66 = a baseball (149 g)", "weight-27 = an adult human (62 kg)", "weight-39 = an African bush elephant (6 tonnes)"]},
"animalweight": {"in": ["animalweight-29 = a domestic cat (3.9 kg)", "animalweight-46 = a human (62 kg)", "animalweight-72 = a tiger (120 kg)", "animalweight-66 = an Asian elephant (3.18 tonnes)"], "eu": ["animalweight-29 = a domestic cat (3.9 kg)", "animalweight-46 = a human (62 kg)", "animalweight-54 = a brown bear (278 kg)"], "us": ["animalweight-29 = a domestic cat (3.9 kg)", "animalweight-46 = a human (62 kg)", "animalweight-60 = an American bison (630 kg)"]},
"dogs": {"in": ["dogs-13 = Pug (7.26 kg)", "dogs-35 = Labrador Retriever (30.6 kg)", "dogs-51 = Great Dane (64.6 kg)"], "eu": ["dogs-13 = Pug (7.26 kg)", "dogs-35 = Labrador Retriever (30.6 kg)", "dogs-51 = Great Dane (64.6 kg)"], "us": ["dogs-13 = Pug (7.26 kg)", "dogs-35 = Labrador Retriever (30.6 kg)", "dogs-51 = Great Dane (64.6 kg)"]},
"speed": {"in": ["speed-16 = Usain Bolt (44.7 km/h)", "speed-24 = a cheetah (104 km/h)", "speed-62 = a Vande Bharat Express (160 km/h)"], "eu": ["speed-16 = Usain Bolt (44.7 km/h)", "speed-24 = a cheetah (104 km/h)", "speed-65 = a Formula One car (373 km/h)"], "us": ["speed-16 = Usain Bolt (44.7 km/h)", "speed-24 = a cheetah (104 km/h)", "speed-43 = Concorde (2,150 km/h)"]},
"temperature": {"in": ["temperature-18 = Ice melts (0°C)", "temperature-22 = the human body (37°C)", "temperature-28 = Water boils (100°C)", "temperature-37 = a pizza oven (485°C)"], "eu": ["temperature-18 = Ice melts (0°C)", "temperature-22 = the human body (37°C)", "temperature-28 = Water boils (100°C)", "temperature-37 = a pizza oven (485°C)"], "us": ["temperature-18 = Ice melts (0°C)", "temperature-22 = the human body (37°C)", "temperature-28 = Water boils (100°C)", "temperature-37 = a pizza oven (485°C)"]},
"space": {"in": ["space-14 = the Moon (3,475 km)", "space-6 = Earth (12,742 km)", "space-2 = Jupiter (139,772 km)"], "eu": ["space-14 = the Moon (3,475 km)", "space-6 = Earth (12,742 km)", "space-2 = Jupiter (139,772 km)"], "us": ["space-14 = the Moon (3,475 km)", "space-6 = Earth (12,742 km)", "space-2 = Jupiter (139,772 km)"]},
"lifespan": {"in": ["lifespan-68 = a tiger (26.3 years)", "lifespan-67 = an Asian elephant (88 years)", "lifespan-43 = a human (122 years)"], "eu": ["lifespan-33 = a horse (57 years)", "lifespan-43 = a human (122 years)", "lifespan-45 = a Galápagos tortoise (175 years)"], "us": ["lifespan-72 = a bald eagle (48 years)", "lifespan-43 = a human (122 years)", "lifespan-45 = a Galápagos tortoise (175 years)"]},
"pregnancy": {"in": ["pregnancy-55 = a dog (63 days)", "pregnancy-54 = a human (266 days)", "pregnancy-52 = an Asian elephant (644 days)"], "eu": ["pregnancy-55 = a dog (63 days)", "pregnancy-54 = a human (266 days)", "pregnancy-53 = an African elephant (670 days)"], "us": ["pregnancy-55 = a dog (63 days)", "pregnancy-54 = a human (266 days)", "pregnancy-53 = an African elephant (670 days)"]},
"population": {"in": ["population-40 = Sri Lanka (21.8M)", "population-49 = the United Kingdom (69.5M)", "population-53 = Japan (126M)", "population-76 = London (10.4M)", "population-66 = Mumbai (20.2M)"], "eu": ["population-18 = Iceland (390K)", "population-50 = Germany (83.5M)", "population-53 = Japan (126M)", "population-77 = Paris (9.38M)", "population-76 = London (10.4M)"], "us": ["population-45 = Canada (41.5M)", "population-53 = Japan (126M)", "population-59 = the United States (342M)", "population-74 = Los Angeles (12.7M)", "population-72 = New York City (13.9M)"]},
"tourism": {"in": ["tourism-22 = Brazil (6.35M)", "tourism-17 = Egypt (12.9M)", "tourism-8 = Thailand (39.9M)"], "eu": ["tourism-22 = Brazil (6.35M)", "tourism-17 = Egypt (12.9M)", "tourism-2 = Spain (83.5M)"], "us": ["tourism-22 = Brazil (6.35M)", "tourism-13 = Canada (22.1M)", "tourism-7 = Mexico (45M)"]},
"chains": {"in": ["chains-9 = Burger King (19,900)", "chains-7 = Domino's (22,142)", "chains-5 = KFC (33,897)"], "eu": ["chains-14 = Costa Coffee (4,000)", "chains-9 = Burger King (19,900)", "chains-5 = KFC (33,897)"], "us": ["chains-16 = Wendy's (7,397)", "chains-11 = Taco Bell (9,030)", "chains-3 = Starbucks (40,990)"]},
"calories": {"in": ["calories-v3-38 = Coca-Cola can (140 kcal)", "calories-v3-1 = McAloo Tikki (340 kcal)", "calories-v3-13 = Big Mac (524 kcal)"], "eu": ["calories-v3-38 = Coca-Cola can (140 kcal)", "calories-v3-40 = Snickers (250 kcal)", "calories-v3-13 = Big Mac (524 kcal)"], "us": ["calories-v3-38 = Coca-Cola can (140 kcal)", "calories-v3-40 = Snickers (250 kcal)", "calories-v3-13 = Big Mac (524 kcal)"]},
"sugar": {"in": ["sugar-v3-14 = Red Bull (27 g)", "sugar-v3-22 = Coca-Cola can (35 g)", "sugar-v3-42 = Maaza (89.4 g)"], "eu": ["sugar-v3-14 = Red Bull (27 g)", "sugar-v3-22 = Coca-Cola can (35 g)", "sugar-v3-36 = Monster Energy (56 g)"], "us": ["sugar-v3-14 = Red Bull (27 g)", "sugar-v3-22 = Coca-Cola can (35 g)", "sugar-v3-32 = Pumpkin Spice Latte (50 g)"]},
"caffeine": {"in": ["caffeine-v3-9 = Coca-Cola (34 mg)", "caffeine-v3-15 = Masala chai (47.5 mg)", "caffeine-v3-27 = Red Bull (80 mg)"], "eu": ["caffeine-v3-9 = Coca-Cola (34 mg)", "caffeine-v3-44 = Starbucks espresso shot (44.6 mg)", "caffeine-v3-27 = Red Bull (80 mg)"], "us": ["caffeine-v3-9 = Coca-Cola (34 mg)", "caffeine-v3-27 = Red Bull (80 mg)", "caffeine-v3-35 = Monster Energy (160 mg)"]},
"protein": {"in": ["protein-44 = Rice (7.13 g)", "protein-34 = Egg (12.6 g)", "protein-22 = Paneer (20 g)", "protein-13 = Chicken breast (22.5 g)"], "eu": ["protein-44 = Rice (7.13 g)", "protein-34 = Egg (12.6 g)", "protein-13 = Chicken breast (22.5 g)"], "us": ["protein-44 = Rice (7.13 g)", "protein-34 = Egg (12.6 g)", "protein-13 = Chicken breast (22.5 g)"]},
"stadiums": {"in": ["stadiums-25 = Wankhede Stadium (33,100)", "stadiums-13 = Eden Gardens (68,000)", "stadiums-3 = Narendra Modi Stadium (132,000)", "stadiums-46 = the Sydney Opera House (2,679)"], "eu": ["stadiums-33 = Wimbledon Centre Court (14,979)", "stadiums-64 = Old Trafford (74,158)", "stadiums-7 = Wembley Stadium (90,000)", "stadiums-46 = the Sydney Opera House (2,679)"], "us": ["stadiums-30 = Madison Square Garden (20,012)", "stadiums-68 = Yankee Stadium (46,537)", "stadiums-1 = Indianapolis Motor Speedway (257,325)", "stadiums-45 = Carnegie Hall (2,790)"]},
"cricketgrounds": {"in": ["cricketgrounds-20 = Wankhede Stadium (33,100)", "cricketgrounds-3 = Eden Gardens (68,000)", "cricketgrounds-1 = Narendra Modi Stadium (132,000)"], "eu": ["cricketgrounds-22 = Lord's (31,100)"], "au": ["cricketgrounds-9 = Sydney Cricket Ground (48,000)", "cricketgrounds-41 = Melbourne Cricket Ground (95,000)"]},
"grounds": {"eu": ["grounds-21 = Stamford Bridge (40,044)", "grounds-16 = Anfield (61,276)", "grounds-27 = Santiago Bernabéu (83,186)"]},
"groundsau": {"au": ["groundsau-43 = WACA Ground (10,000)", "groundsau-9 = Sydney Cricket Ground (48,000)", "groundsau-1 = Melbourne Cricket Ground (100,024)"]},
"groundslatam": {"latam": ["groundslatam-43 = Estadio Ricardo Saprissa (23,112)", "groundslatam-18 = Monumental David Arellano (43,667)"]},
"airports": {"eu": ["airports-16 = Vienna (32.4M)", "airports-10 = Dublin (36.4M)", "airports-1 = London Heathrow (84.5M)"]},
"airportsin": {"in": ["airportsin-11 = Goa Dabolim (61.3 lakh)", "airportsin-6 = Kolkata (2.11 crore)", "airportsin-1 = Delhi (7.87 crore)"]},
"followers": {"in": ["followers-128 = Sachin Tendulkar (51.5M)", "followers-122 = Priyanka Chopra (92.5M)", "followers-7 = Virat Kohli (270M)"], "eu": ["followers-90 = Ed Sheeran (46.8M)", "followers-123 = David Beckham (87.2M)", "followers-1 = Cristiano Ronaldo (679M)"], "us": ["followers-88 = Leonardo DiCaprio (58.3M)", "followers-82 = MrBeast (91.2M)", "followers-117 = Taylor Swift (270M)"]},
"ytsubs": {"in": ["ytsubs-74 = Justin Bieber (79.7M)", "ytsubs-73 = Cristiano Ronaldo (83.8M)", "ytsubs-69 = T-Series (317M)"], "eu": ["ytsubs-91 = Real Madrid (21.7M)", "ytsubs-24 = Ed Sheeran (59.3M)", "ytsubs-73 = Cristiano Ronaldo (83.8M)"], "us": ["ytsubs-47 = NASA (15.1M)", "ytsubs-20 = Taylor Swift (63.5M)", "ytsubs-68 = MrBeast (528M)"]},
"spotifyfollowers": {"in": ["spotifyfollowers-38 = Shreya Ghoshal (37.8M)", "spotifyfollowers-12 = A. R. Rahman (86.8M)", "spotifyfollowers-1 = Arijit Singh (198M)"], "eu": ["spotifyfollowers-17 = Coldplay (66.3M)", "spotifyfollowers-5 = Ed Sheeran (129M)", "spotifyfollowers-2 = Taylor Swift (167M)"], "us": ["spotifyfollowers-17 = Coldplay (66.3M)", "spotifyfollowers-5 = Ed Sheeran (129M)", "spotifyfollowers-2 = Taylor Swift (167M)"]},
"spotifylisteners": {"in": ["spotifylisteners-34 = A. R. Rahman (45M)", "spotifylisteners-30 = Arijit Singh (54.2M)", "spotifylisteners-28 = Shreya Ghoshal (56.7M)"], "eu": ["spotifylisteners-20 = Eminem (73.4M)", "spotifylisteners-9 = Coldplay (90M)", "spotifylisteners-1 = Bruno Mars (123M)"], "us": ["spotifylisteners-20 = Eminem (73.4M)", "spotifylisteners-7 = Taylor Swift (96.1M)", "spotifylisteners-1 = Bruno Mars (123M)"]},
"kpopfollowers": {"in": ["kpopfollowers-37 = PSY (4.4M)", "kpopfollowers-47 = Blackpink (57.4M)", "kpopfollowers-43 = BTS (81.9M)"], "eu": ["kpopfollowers-37 = PSY (4.4M)", "kpopfollowers-47 = Blackpink (57.4M)", "kpopfollowers-43 = BTS (81.9M)"], "us": ["kpopfollowers-37 = PSY (4.4M)", "kpopfollowers-47 = Blackpink (57.4M)", "kpopfollowers-43 = BTS (81.9M)"]},
"bollywoodstars": {"in": ["bollywoodstars-63 = Amitabh Bachchan (36.1M)", "bollywoodstars-60 = Shah Rukh Khan (48.4M)", "bollywoodstars-53 = Alia Bhatt (85M)"]},
"clubfollowers": {"in": ["clubfollowers-50 = Manchester United (66M)", "clubfollowers-48 = FC Barcelona (148M)", "clubfollowers-47 = Real Madrid (180M)"], "eu": ["clubfollowers-13 = Borussia Dortmund (20.7M)", "clubfollowers-55 = Arsenal (32.5M)", "clubfollowers-47 = Real Madrid (180M)"], "us": ["clubfollowers-50 = Manchester United (66M)", "clubfollowers-48 = FC Barcelona (148M)", "clubfollowers-47 = Real Madrid (180M)"]},
"olympics": {"in": ["olympics-44 = India (41)", "olympics-23 = Brazil (171)", "olympics-6 = China (819)"], "eu": ["olympics-22 = Spain (195)", "olympics-13 = Netherlands (524)", "olympics-5 = Italy (829)"], "us": ["olympics-30 = Jamaica (94)", "olympics-11 = Canada (597)", "olympics-6 = China (819)"]},
"worldcupgoals": {"in": ["worldcupgoals-20 = Japan (33)", "worldcupgoals-13 = Portugal (69)", "worldcupgoals-3 = Argentina (171)"], "eu": ["worldcupgoals-13 = Portugal (69)", "worldcupgoals-7 = Spain (122)", "worldcupgoals-2 = Germany (243)"], "us": ["worldcupgoals-15 = United States (51)", "worldcupgoals-12 = Mexico (72)", "worldcupgoals-6 = England (124)"]},
"intlgoals": {"in": ["intlgoals-4 = Sunil Chhetri (95)", "intlgoals-2 = Lionel Messi (126)", "intlgoals-1 = Cristiano Ronaldo (146)"], "eu": ["intlgoals-27 = Wayne Rooney (53)", "intlgoals-6 = Harry Kane (93)", "intlgoals-1 = Cristiano Ronaldo (146)"], "us": ["intlgoals-23 = Landon Donovan (57)", "intlgoals-54 = Alex Morgan (123)", "intlgoals-1 = Cristiano Ronaldo (146)"]},
"grammys": {"in": ["grammys-8 = A. R. Rahman (2)", "grammys-38 = Michael Jackson (13)", "grammys-52 = Beyoncé (35)"], "eu": ["grammys-41 = Adele (16)", "grammys-39 = Taylor Swift (14)", "grammys-52 = Beyoncé (35)"], "us": ["grammys-41 = Adele (16)", "grammys-39 = Taylor Swift (14)", "grammys-52 = Beyoncé (35)"]},
"f1points": {"in": ["f1points-67 = Michael Schumacher (155)", "f1points-68 = Max Verstappen (140)", "f1points-66 = Lewis Hamilton (209)"], "eu": ["f1points-72 = Ayrton Senna (80)", "f1points-68 = Max Verstappen (140)", "f1points-66 = Lewis Hamilton (209)"], "us": ["f1points-96 = Mario Andretti (19)", "f1points-68 = Max Verstappen (140)", "f1points-66 = Lewis Hamilton (209)"]},
"nbapoints": {"us": ["nbapoints-35 = Magic Johnson (17,707)", "nbapoints-70 = Stephen Curry (26,528)", "nbapoints-6 = Michael Jordan (32,292)"]},
"cricketruns": {"in": ["cricketruns-47 = Kapil Dev (9,031)", "cricketruns-23 = MS Dhoni (17,266)", "cricketruns-2 = Virat Kohli (28,601)"], "eu": ["cricketruns-40 = Ben Stokes (11,321)", "cricketruns-28 = Alastair Cook (15,737)", "cricketruns-67 = Joe Root (23,272)"], "au": ["cricketruns-53 = Don Bradman (6,996)", "cricketruns-4 = Ricky Ponting (27,483)"]},
"iplruns": {"in": ["iplruns-30 = Sachin Tendulkar (2,334)", "iplruns-7 = MS Dhoni (5,439)", "iplruns-1 = Virat Kohli (9,336)"]},
"wickets": {"in": ["wickets-25 = Jasprit Bumrah (516)", "wickets-14 = Kapil Dev (687)", "wickets-4 = Anil Kumble (956)"], "eu": ["wickets-33 = Andrew Flintoff (400)", "wickets-6 = Stuart Broad (847)", "wickets-3 = James Anderson (991)"], "au": ["wickets-23 = Pat Cummins (537)", "wickets-8 = Mitchell Starc (786)", "wickets-2 = Shane Warne (1,001)"]},
"citiesin": {"in": ["citiesin-42 = Shimla (1.72 lakh)", "citiesin-19 = Varanasi (14.3 lakh)", "citiesin-8 = Pune (50.6 lakh)"]},
"citiesde": {"eu": ["citiesde-36 = Heidelberg (156K)", "citiesde-17 = Bonn (324K)", "citiesde-3 = München (1.51M)"]},
"citieses": {"eu": ["citieses-29 = Toledo (87.2K)", "citieses-19 = Granada (234K)", "citieses-3 = València (841K)"]},
"citiesfr": {"eu": ["citiesfr-29 = Calais (67.6K)", "citiesfr-19 = Clermont-Ferrand (146K)", "citiesfr-3 = Lyon (519K)"]},
"citiesit": {"eu": ["citiesit-35 = Alghero (41.6K)", "citiesit-20 = Ravenna (157K)", "citiesit-3 = Napoli (903K)"]},
"citiesnl": {"eu": ["citiesnl-36 = Vlissingen (45.9K)", "citiesnl-20 = Deventer (105K)", "citiesnl-3 = Den Haag (569K)"]},
"citiesus": {"us": ["citiesus-45 = Green Bay (107K)", "citiesus-31 = Honolulu (342K)", "citiesus-18 = Las Vegas (680K)"]},
"citiesca": {"us": ["citiesca-55 = Banff (8.3K)", "citiesca-18 = Saskatoon (266K)", "citiesca-3 = Calgary (1.31M)"]},
"citiesau": {"au": ["citiesau-17 = Darwin (145K)", "citiesau-8 = Canberra–Queanbeyan (521K)", "citiesau-6 = Gold Coast–Tweed Heads (762K)"]},
"citiesbr": {"br": ["citiesbr-55 = Gramado (40.1K)", "citiesbr-30 = Florianópolis (537K)", "citiesbr-3 = Brasília (2.82M)"]},
"citiesmx": {"latam": ["citiesmx-30 = Xalapa (489K)", "citiesmx-18 = Toluca (911K)", "citiesmx-8 = Guadalajara (1.39M)"]},
"citiesjp": {"jp": ["citiesjp-31 = Nagano (373K)", "citiesjp-18 = Kumamoto (739K)", "citiesjp-9 = Kyoto (1.46M)"]},
"citieskr": {"kr": ["citieskr-42 = Gangneung (205K)", "citieskr-19 = Jeonju (618K)", "citieskr-2 = Busan (3.23M)"]},
"citiesid": {"id": ["citiesid-31 = Manado (451.9K)", "citiesid-18 = Pekanbaru (983.4K)", "citiesid-7 = Bandung (2.444M)"]}
}
```

Sport milestones for `round` decks (natural lines fans use): cricketruns 10,000 / 15,000 / 20,000 runs; iplruns 2,000 / 5,000 runs; wickets 300 / 500 wickets; intlgoals 50 / 100 goals; worldcupgoals 20 / 50 / 100 goals; nbapoints 10,000 / 20,000 / 30,000 points; f1points 10 / 50 / 100 podiums; olympics 50 / 100 / 500 medals; grammys 5 / 10 / 20 Grammys.

## What this sweep did not do
- Did not re-check any number against its source (that is the deck writers' `check-decks` job); only internal consistency.
- Did not read all 6,806 facts for tone; facts were machine-checked for numbers that nearly but not exactly match the tile (none contradict; e.g. Polio vaccine 1952 vs "announced effective in 1955" is consistent with "first made").
- Did not translate any new line; the `words` strings are English only.
- Did not play the game; templates were read in code and numbers printed with the real `base()`.
