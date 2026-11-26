# Games built on ordering, comparing, estimating and timelines: their modes, and what Skala can take

Research for Round 27 ("the actual gameplay should improve in a massive way"), 26 Nov 2026. Web search and page reads only
(no browser). Every figure has its URL; where sources disagree, both are given. Figures from a company's own press
release are marked as such.

**Read with his rulings in mind** (ROUND27.md §0 and §8): familiar patterns only; no lifelines or hints; no XP or levels;
strangers never named; two ways to play (Rush first, Rank always New). On 26 Nov he said **no** to: a closest-guess day
(slider, scored by closeness), teams, live tournaments, friends' week in Rush, one-tap first game. The research "no" list
includes sudden death for new players. Already planned in Round 27 Tier B: Rush medals (B1), winner stays on Easy Rush
(B2, The Higher Lower Game's carried card), race your best run (B4). This study backs all three. The mode ideas in §3
leave out anything he has refused, or flag it.

**What Skala has today (checked in the code):** Rank (`src/engine.js`: 3 lives, Easy/Medium/Hard, a daily of a set
length), Rush (60 s, two cards), World Tour (hearts carried between stops), rooms (`src/friends.js`: one seed deals the
same tiles to everyone; each plays their own run at the same time and sees the others' progress every 2.5 s), a turn on
one phone, challenge links, Know me and Call it (`src/party.js`).

---

## 1. The games, one by one

### 1.1 The Higher Lower Game (Code Computerlove, Manchester), and its clones

- **Modes:** the original has one, Google search volumes. Two terms; is the second searched more or less than the first?
  - The web clone playhigherlower.com (a 2024 site) has Solo (any of 100+ categories), a Daily Challenge (one shared game a day), and Versus (a room of up to 32 who play the same items in real time).
- **Round:** the right-hand item carries over and becomes the next left-hand item (a chain), and its number **counts up** on the reveal.
- **Scoring, lives:** one wrong ends the run; your score is the streak. No clock. playhigherlower publishes benchmarks: 5–10 is a typical first run, 20+ is good, 50+ is a record.
- **Solo / async / live:** solo; the clone adds a daily and live rooms.
- **Variety:** new categories (the clone: box office, YouTube subscribers, populations, house prices, game stats). GameRank (Dec 2025) applies the same format to Steam reviews.
- **Evidence:**
  - More than 6 million downloads; #1 free iPhone app for a week until Pokémon Go knocked it off ([case study](https://www.codecomputerlove.com/digital-agency-work/the-higher-lower-game-app-innovation)).
  - "More than half a billion plays" by March 2017 ([The Drum](https://www.thedrum.com/news/2017/03/16/code-computerlove-s-higher-lower-game-hits-more-half-billion-plays-it-adds-amazon)).
  - Webby honoree 2017 ([Webby](https://winners.webbyawards.com/2017/websites-and-mobile-sites/general-desktop-mobile-sites/games-games-related/22104/the-higher-lower-game)).
  - A PewDiePie video spread it ([The Drum 2016](https://www.thedrum.com/news/2016/07/12/code-computerlove-s-higher-or-lower-search-game-app-goes-viral)).
- **What made it work, by its makers:**
  - Nothing to learn.
  - Answers people can hardly believe, which make them feel something.
  - A run you risk losing on every guess.
  - The count-up builds suspense.
  - A blunt, upbeat "play again" screen.
  - A landscape layout that YouTubers could film.
- **Clones' rules:** [playhigherlower how to play](https://playhigherlower.com/how-to-play); GameRank ([Product Hunt](https://www.producthunt.com/products/gamerank-2/launches), tiny traction: no proof the format alone still goes viral).

### 1.2 Wikitrivia and other timeline web games

- **Wikitrivia** (Tom J. Watson, viral January 2022):
  - **Round:** one card at a time (a subject and a kind of date, such as "created"). Drop it into the right gap of a growing timeline.
  - **Lives:** a wrong drop costs one of 3 hearts; three gone ends the run, and you start a new timeline.
  - **Content:** cards come from Wikidata. It is open source.
  - **Coverage:** The Verge, VICE, Input ("the best thing since Wordle"), Rock Paper Shotgun. No player numbers published.
  - **Note:** this is Skala's Rank almost exactly. Its weak point was bad data: Puma's founding year showed as "0", straight from Wikidata.
  - Sources: [Wikipedia](https://en.wikipedia.org/wiki/Wikitrivia), [Input](https://www.inverse.com/input/culture/this-wikipedia-trivia-game-is-the-best-thing-since-wordle), [VICE](https://vice.com/en/article/i-cant-stop-playing-this-wikipedia-history-game).
- **Daily ordering puzzles, 2026:**
  - **Daily Timeline** (Article19, on FRVR and CrazyGames, April 2026): 20 puzzles a day; drag the events into order ([FRVR](https://frvr.com/play/dailytimeline/), [CrazyGames](https://www.crazygames.com/ro/game/daily-timeline)).
  - **Guess the Timeline** (Bored Panda and AOL, numbered daily since March 2026): six events in random order; sort oldest to newest by arrows or drag; Submit; then try again or reveal ([Bored Panda](https://2.boredpanda.com/guess-the-timeline-01-11-2026/), [AOL](https://www.aol.com/articles/daily-guess-timeline-game-001-153324734.html)).
  - **Evidence:** big publishers now run "order them all at once" as a daily habit. No numbers published.

### 1.3 TimeGuessr, WhenTaken, Chronophoto (guess the year)

"When Was This" and "Chronoguessr" did not turn up under those names. These are the games that match.

- **TimeGuessr:**
  - **Round:** a historical photo. Drop a pin for where it was taken and pick the year.
  - **Scoring:** up to 5,000 points for place and 5,000 for year, a closer guess scoring more, over 5 rounds.
  - **Modes:** a daily, random games, community-made games, and a 5-photo game you make and send to friends. The daily's leaderboard shows only your friends.
  - **Evidence:** an iPhone app since 2025. A player calls it "definitely a niche game".
  - Sources: [PCWorld](https://www.pcworld.com/article/3233865/geoguessr-fans-should-try-this-addictive-history-game.html), [Hacker News thread](https://hn.svelte.dev/item/44233063), [Substack](https://mikecldi.substack.com/p/my-favorite-puzzle-game-right-now).
- **WhenTaken:** a daily since 28 Feb 2024; 5 photos, guess year and place, at most 1,000 points ([whentaken.com](https://whentaken.com)).
- **Chronophoto** (2023): five photos; move a slider to the year ([PetaPixel](https://petapixel.com/2023/10/24/chronophoto-game-tests-your-photography-and-history-knowledge), [kottke](https://kottke.org/23/01/0041595-chronophoto-game-in-which)).
- **Which Year:** a daily of five photos from 1850–2025 ([My Modern Met](https://mymodernmet.com/which-year-photo-challenge/)).
- **What made them work:** a fixed five-round daily, a score out of a known maximum, and a near miss that still scores.
- **For Skala:** the scoring is closeness to a number. That is the closest-guess day he refused on 26 Nov, so only the daily-of-five structure carries over, and Skala already has it.

### 1.4 Hitster (Jumbo): the biggest new ordering hit

- **Round:** the DJ plays a song from the app (scan the card's QR code; Spotify plays it). The player places the card left or right of the cards in their own timeline by release year.
  - Right: the card stays. Wrong: the card is discarded.
  - The first player with 10 cards in order wins.
- **Tokens** (2–3 at the start, depending on the edition):
  - Earn one by naming the artist and title.
  - Spend one to skip a song.
  - Spend one to **challenge**: before the card flips, put a token where you think it belongs in a rival's line. If you're right, the card goes to you.
  - Trade 3 tokens for a free card.
- **Modes:**
  - **Original:** order only; naming earns tokens.
  - **Pro:** you must also name the artist and title to keep the card; 5 tokens, no new ones.
  - **Expert:** artist, title and the exact year; 3 tokens.
  - **Jamming / Cooperative:** one shared timeline for the group; 3 (or 5) tokens; a wrong card costs a token; win with 10 cards.
  - Sources: [Hitster how to play](https://nordics.hitstergame.com/sv-en/how-to-play/), [rulespal](https://rulespal.com/hitster-volume-2/rulebook).
- **Variety:**
  - 100+ versions: Guilty Pleasures, Summer Party, Rock, Latino, All-American, Movies & TV, 100% NL, and more.
  - **Hitster Bingo:** the same songs as a bingo card.
- **Evidence:**
  - Over 8 million units worldwide (trade press, Aug 2026: [Toys n Playthings](https://www.toysnplaythings.media/jumbo-amplifies-hitster-sales-success-with-uk-pop-ups/)); Jumbo's own release says 10 million+ ([Webull/Jumbo](https://www.webull.com/news/15588175295300608)).
  - Best-selling game in the Netherlands in 2023 and 2024 (NPD); #1 in Germany in Sept 2024.
  - 2.5 million+ app downloads; 10+ industry awards ([People of Play](https://www.peopleofplay.com/blog/jumbo-groups-hitster-a-fast-paced-music-driven-party-game)).
- **What made it work:**
  - Jumbo credits "the easy gameplay" plus the music.
  - You need no expertise: before/after is enough, so everyone at the table can play.
  - Nostalgia gets people talking.
  - The challenge keeps everyone watching on others' turns.

### 1.5 Timeline, Timeline Challenge, Timeline Twist, Cardline (Asmodee / Zygomatic, designer Frédéric Henry)

- **Timeline** (Asmodee/Zygomatic since 2012, per retailer listings):
  - **Round:** each player holds cards with the event face up and the date on the back. On your turn, place one card in the shared line, then flip it.
  - Wrong: the card is discarded and you draw a new one. The first to empty their hand wins.
  - **Variety:** themed boxes that mix together (Inventions, Events, Music & Cinema, Diversity, Americana, Star Wars, Marvel…).
  - No sales figure found; Asmodee as a whole sells 43M games a year.
- **Timeline Challenge** (2015) puts five "trials" and two "challenges" on one clock-shaped track ([GeekDad](https://geekdad.com/2015/10/timeline-challenge)):
  - **Timeline 4:** set a dial to the era of each of 4 cards.
  - **The Bet:** pick the era of 1 card, and hedge on the neighbouring eras.
  - **The Split:** guess how many years separate 2 events; the closest wins.
  - **The Right Date:** exact year, scored by correct digits.
  - **The Combination:** order 4 cards; one point per card in the right place.
  - **Sudden Death** (challenge): place in turn; the first after a wrong one wins.
  - **More or Less** (challenge): guess a year; the leader answers "higher" or "lower".
  - The leader's token decides which trial is next, so **the format changes every round while the cards stay the same**.
- **Timeline Twist** (2023): the line made **cooperative**; the group wins or loses together, 2–6 players, 20 minutes ([iCv2](https://icv2.com/articles/news/view/53143/zygomatic-asmodee-will-release-timeline-twist), [Asmodee](https://www.asmodee.ca/en/product/timeline-twist/)).
- **Cardline: Animals** (also Dinosaurs, Globetrotter, Animals 2 in 2025):
  - **Round:** the same mechanism, but **the players pick the number before the game: size, weight or lifespan**. The same animal cards make three different games.
  - Each player holds 4 cards. Wrong: the card goes in the box and you draw one.
  - Playing your last card right wins; if several finish together, they play on and the rest are out.
  - Sources: [rulespal](https://rulespal.com/cardline-animals/rulebook), [Asmodee rules PDF](https://shop.asmodee.ca/img/product/description/EN-CARDLINE-ANIMALS-RULES.pdf).
- **What made it work:**
  - A wrong card costs you nothing but time; there is no elimination until the end.
  - The line gets more crowded, so later cards are harder.
  - Every box mixes with the others.

### 1.6 Wits & Wagers (North Star Games 2005; Mattel since 2021)

- **Round:** a question with a number answer (7 questions). Everyone writes a guess. The guesses are **sorted smallest to largest on a mat**.
- **Betting:** everyone then bets on which guess is closest **without going over**.
  - The mat pays 2:1 in the middle, rising to 5:1 toward the edges, and 6:1 for "smaller than the smallest guess".
  - The writer of the winning guess gets a 3-chip bonus. 30 seconds to bet.
- **What made it work:**
  - You can win without knowing anything, by backing the right person.
  - The sorted mat shows the whole table's thinking at a glance.
- **Evidence:** 20+ awards, including Mensa Select, BoardGameGeek and GAMES Magazine Party Game of the Year 2007. Editions: Family, Party, Vegas, Deluxe; an Xbox 360 game in 2008.
- Sources: [Wikipedia](https://en.wikipedia.org/wiki/Wits_and_Wagers), [rulespal rules](https://rulespal.com/wits-and-wagers/rulebook).
- **For Skala:** scoring by closeness falls under his 26 Nov "no". Two parts still carry over: a sorted board of everyone's answers, and backing someone else.

### 1.7 The Price Is Right (CBS, since 1972)

- **Contestants' Row:** four bid on one prize; the closest **without going over** goes on stage.
- **Showcase:** the closest bid without going over wins. Within $250 wins **both** showcases (the threshold since 1998) ([Looper](https://looper.com/1033491/how-do-you-win-a-double-showcase-on-the-price-is-right), [fan wiki](https://priceisright.fandom.com/wiki/Showcases/Double_Showcase_Winners)).
- **Pricing games:** 113 in all, **76 in the current rotation, six per hour-long show** ([Wikipedia list](https://en.wikipedia.org/wiki/List_of_The_Price_Is_Right_pricing_games)). The ones built on ordering or comparing:
  - **Ordering:**
    - **Easy as 1-2-3:** rank 3 prizes by price.
    - **Hole in One:** order 6 groceries by price; each right step moves you closer to the hole.
    - **Hi Lo:** pick the 3 dearest of 6.
  - **Comparing:**
    - **Most Expensive:** pick the dearest of 3.
    - **Switch?:** are the two prices on the right prizes or swapped?
    - **Bonus Game / Shell Game:** higher or lower than a shown price.
    - **Hot Seat:** five higher/lower calls, the cash growing with each right one in a row.
    - **More or Less:** a chain that runs until your first mistake.
    - **Clock Game:** 30 seconds to bid, with "higher"/"lower" called after each bid.
    - **That's Too Much!:** stop at the first price that is too high.
  - **Error budget:**
    - **Cliff Hangers:** every dollar off moves the climber up a 25-step slope.
    - **Check-Out:** five guesses whose total must land within $2.
    - **Lucky Seven:** lose $1 per digit off.
- **What made it work:** one skill (knowing what things cost) dressed as dozens of short games. A viewer never sees the same format twice in a show.

### 1.8 GeoGuessr

- **Modes:**
  - **Classic:** 5 rounds; up to 5,000 points each by distance, 25,000 in all.
  - **Duels:** two players. Each starts with 6,000 health. Each round, the better guess deals the score difference as damage, and a **multiplier grows round by round**, so a match always ends.
    - The ramp has changed over the years: 2-3-4-5-6 in the 2021 developer post; later steps of 0.5×; since 2026, reportedly a multiplier for the round's winner only.
    - Sources: [dev post 2021, via mirror](https://lr.eu.psf.lt/r/geoguessr/comments/qwop2o/duels_live_now), [guide](https://boostroom.com/blog/geoguessr-competitive-guide-how-to-improve-at-duels-and-ranked-games).
  - **Team Duels:** 2 against 2.
  - **Battle Royale:** **Countries** (name the country; a few lives) and **Distance** (the furthest guess each round is out).
  - **Streaks:** countries, US states or cities until the first wrong.
  - **Challenges:** a link; everyone plays the same five places whenever they like.
  - **Daily Challenge:** the same five places for everyone for 24 hours; the free tier is built around it.
  - **Party / Live Challenge:** a Pro host, up to 100 guests who need no subscription ([GeoGuessr](https://www.geoguessr.com/)).
  - **Explorer:** medals per country.
  - **Quiz:** from Seterra, bought in 2022.
  - **Tournaments:** brackets, October 2026.
- **Variety:** the same places under different rules: Moving, No Move, or NMPZ (no moving, panning or zooming); time limits; maps made by players.
- **Evidence:**
  - 40 million player accounts by July 2022 ([Wikipedia](https://en.wikipedia.org/wiki/GeoGuessr)).
  - The yearly World Cup / World Championship (2023 to 2026) is played as Duels; one World Cup final was played for $26,250 ([PC Gamer](https://www.pcgamer.com/games/puzzle/this-time-im-actually-cooked-the-geoguessr-world-cup-final-descends-to-chaos-as-players-duke-it-out-for-dollar26250)).
- **What made it work:**
  - A daily and links that need no setup.
  - Duels turn a solo skill into a fight, and health bars are understood at a glance.
  - Battle Royale lets a group play without teams.

### 1.9 Sporcle: "Order Up" and click-in-order quizzes

- **Quiz types and settings:** Sporcle has an **Order Up** quiz type (put a list in order), a "Short Order" subcategory (for example, movie quotes through time), and settings any quiz can combine:
  - **Clickable:** click answers.
  - **Forced Order:** answers must come in order.
  - **Minefield:** one wrong ends the quiz.
  - Sources: [Order Up type](https://www.sporcle.com/type/orderup), [Short Order](https://www.sporcle.com/games/subcategory/shortorder/today).
- **Evidence:**
  - The site counts about 6.9 billion quizzes played.
  - A plain forced-order clicking quiz, "1-10 Clickable Mines", has 1.7 million plays ([Sporcle](https://www.sporcle.com/games/Benjamin_M/1-10-clickable-mines)).
  - No ranking of Order Up quizzes by plays was found.

### 1.10 Kahoot: Puzzle and Slider

- **Puzzle** (launched 2016 as "Jumble"): put up to 4 answers in the right order. **One mistake means no points**, and the faster you are, the more you score ([Kahoot blog 2016](https://kahoot.com/blog/2016/12/13/jumble-is-live/), [Puzzle in class](https://kahoot.com/blog/2019/11/20/how-to-use-puzzle-in-classroom/)). Examples Kahoot gives: dates in order, steps of a process.
- **Slider** (2022): pick a number on a scale, with any unit.
  - The host sets a margin (none / low / medium / high / max). Inside the margin, closer answers score more ([Kahoot blog 2022](https://kahoot.com/blog/2022/05/30/new-slider-question-type/)).
  - Kahoot's support pages say Slider points weigh about 80% precision and 20% speed.
  - Both are paid features.
- **Live format:** a host screen, phones as buttons, a leaderboard between questions.
- **Evidence:** 10 billion non-unique participants by Nov 2023 ([Kahoot press](https://kahoot.com/press/2023/11/09/kahoot-reaches-10-billion-participants-before-exciting-new-chapter/)); "over 12 billion cumulative participants" by Sept 2025 ([Kahoot press](https://kahoot.com/press/2025/09/01/kahoot-continues-its-growth-journey-with-new-additions-to-the-leadership-team/)).

### 1.11 Estimathon (Jane Street)

- **Format:** teams have 30 minutes for 13 estimation questions. Each answer is an interval [min, max], with up to 18 submissions.
- **Scoring:** lower is better: (10 + the sum of max/min over your good intervals) × 2 to the power of the questions missed. Sources differ on the exponent.
- **What made it work:** a reason to be bold (narrow intervals) and a punishment for overconfidence. It is beloved by maths clubs, but it is a contest, not a casual game.
- Sources: [Berkeley rules PDF](https://math.berkeley.edu/~moorxu/2020ARML/files/EstimathonRules.pdf), [guide](https://everythingquant.com/guides/jane-street-estimathon/).
- **For Skala:** nothing to take. Intervals are not a familiar pattern, and it is closeness scoring.

### 1.12 Others that prove a pattern Skala could use

- **Who Wants to Be a Millionaire / Kaun Banega Crorepati: "Fastest Finger First"**
  - **Round:** four options. The contestant who **puts all four in the right order fastest** takes the hot seat. A tie means another question.
  - **Example:** "arrange these Indian states from west to east" (KBC 15, 2023: [India TV](https://indiatvnews.com/entertainment/tv/kbc-15-audience-raises-bharat-mata-ki-jai-slogans-after-this-statement-by-amitabh-bachchan-read-2023-09-19-893562), format: [Millionaire wiki](https://millionaire.fandom.com/wiki/Achin_and_Sarthak_Narula)).
  - Known to every Indian TV viewer; KBC has run since 2000 and was in season 17 in 2025.
- **Card Sharks / Play Your Cards Right**
  - **Round:** a survey question ("out of 100 people…") wins control. Then a row of cards, each called higher or lower.
  - **Freeze:** lock in your progress. A wrong call wipes the unfrozen cards.
  - Source: [Wikipedia](https://en.wikipedia.org/wiki/Card_Sharks).
- **Chess.com Puzzle Rush and Puzzle Battle**
  - **Puzzle Rush** (2018): 5 minutes, puzzles get harder, **three strikes and you're out** ([chess.com](https://www.chess.com/news/view/puzzle-rush-chess-coms-new-addictive-feature)).
    - Later formats: **3 minutes, 5 minutes and Survival (no clock, three strikes)** ([chess.com](https://chess.com/news/view/feature-new-puzzle-rush-formats-released)).
  - **Puzzle Battle:** two players get the same puzzles for 3 minutes, and each sees the other's score live. Most solved wins; a tie goes to fewer strikes ([chess.com](https://chess.com/news/view/new-feature-puzzle-battle)).
  - No usage figures published. It made the top streamers chase records on stream.
  - This is the closest model for Rush's formats.
- **Jackbox: Quixort (Party Pack 9, 2022) and Timejinx (Party Pack 10, 2023)**
  - **Quixort:** answers fall as blocks ("the planets, closest to the sun first"), and teams steer each into the right place in the line.
    - **Quixort Forever:** wrong blocks stay and pile up until you "top out", as in Tetris.
    - An audience mode lets viewers sort along ([Jackbox](https://www.jackboxgames.com/quixort)).
  - **Timejinx:** guess the year of events; reviewers say the scoring is unusual and lower is better ([Destructoid](https://www.destructoid.com/reviews/review-the-jackbox-party-pack-10/)).
- **HQ Trivia (2017–2020):** a live show. 10 seconds per question; a wrong answer is out.
  - Peak of **2.38 million players at once** (March 2018) ([TechCrunch](https://techcrunch.com/2020/02/14/hq-trivia-shuts-down), [Digiday](https://digiday.com/future-of-tv/inside-hqs-attempt-grow-ad-business/)).
  - Elimination with everyone at once is a proven thrill. HQ shut down in 2020. My reading: it depended on cash prizes and fixed show times, which Skala doesn't need.
- **ito (Arclight, Japan; English by Arcane Wonders 2024)**
  - **Round:** each player has a hidden number from 1 to 100 and describes it through a theme ("how scary is…") without saying it. Together, the group puts the numbers in order.
  - "Wildly popular in Japan" (retailer); no sales figure found ([Arcane Wonders rules](https://arcanewonders.com/wp-content/uploads/2024/09/ito_Rules_V2.pdf), [Opinionated Gamers](https://opinionatedgamers.com/2023/12/05/dale-yu-review-of-ito/)).
- **Wavelength (2019):** a spectrum guess. US$300k+ from about 9,000 Kickstarter backers ([Wikipedia](https://wikipedia.com/wiki/Wavelength_(game))). Closeness scoring, so it falls under the same "no".
- **Top Trumps (since 1978)**
  - **Round:** you see your own card's numbers and pick the stat you think beats the others' hidden cards. The highest wins the cards.
  - Hundreds of themed packs ([Wikipedia](https://en.wikipedia.org/wiki/Top_Trumps)). In India the same game is known as "trump cards" (WWE and cricket packs). That last point is general knowledge; I found no source for it.
- **Costcodle (2023):** a daily Costco item. Six guesses, each answered "higher" or "lower"; a guess within 5% wins.
  - Engadget lists it among the best daily games of 2024 ([Engadget](https://www.engadget.com/gaming/best-online-games-puzzles-120059484.html), [about](https://costcodle.pages.dev/about)). It is closeness scoring.
- **Blooket and Gimkit (classrooms):** **one question set, 15–25 game modes** (Gold Quest, Tower Defense, Racing; Classic, Trust No One…). Teachers pick a new wrapper each day for the same questions ([Blooket help](https://help.blooket.com/hc/en-us/articles/31616660563479), [Jotform](https://jotform.com/blog/blooket-vs-gimkit)).
- **TikTok "ranking filter" (2024–25):** rank items as they appear, without seeing the next. It went viral as a filter ([App Store example](https://apps.apple.com/app/id6738618454)). He removed Skala's version, Blind rank, on 14 Nov. **Do not revive it.**

**A gap:** apart from Hitster, no 2023–2026 web or mobile game whose core is "which is bigger" or "put in order"
publishes player numbers. The clones (playhigherlower, GameRank, the timeline dailies) show the format is everywhere, not
that any one of them is big.

---

## 2. What the winners share

1. **One small decision, then a reveal.** Every hit asks for one call at a time (higher/lower, before/after, one gap) and makes the reveal the reward: Higher Lower's count-up, Hitster's flip, Timeline's turn of the card.
2. **Three ways a run ends**, each a format people know:
   - a clock (Puzzle Rush 3 and 5 minutes, Skala's Rush);
   - strikes (Wikitrivia's 3 hearts, Puzzle Rush Survival, Skala's Rank);
   - a streak that one wrong ends (Higher Lower, GeoGuessr Streaks).

   Chess.com offers all three over the same puzzles and lets the player choose.
3. **Ordering a whole set at once is the most widely known ordering format of all**:
   - TV: KBC/Millionaire's Fastest Finger, Price Is Right's Easy as 1-2-3 and Hole in One;
   - classrooms: Kahoot Puzzle;
   - web: Sporcle Order Up, the 2026 timeline dailies;
   - board games: Timeline Challenge's Combination.

   Skala only offers one tile at a time.
4. **Group play keeps everyone in or makes losing a show.**
   - Hitster and Timeline never knock anyone out; the race is to 10 cards, or to an empty hand.
   - Battle Royale and HQ make elimination the drama, and those knocked out keep watching.
   - Skala's rooms today are parallel solo runs.
5. **A duel needs an ending everyone can see coming.** GeoGuessr Duels: health bars plus a growing multiplier. Puzzle Battle: one clock, ties to fewer strikes.
6. **Variety comes from rotating formats over the same content, not from new content alone.** The Price Is Right (76 games, six a show), Timeline Challenge (seven formats on one board), Blooket and Gimkit (one set, many modes), Jackbox packs, Cardline (same cards, another number).
7. **Partial knowledge is enough.** Hitster needs "before or after", not the year. Wits & Wagers lets you back someone who knows.
8. **Closeness scoring is everywhere** (TimeGuessr, Kahoot Slider, Wits & Wagers, Estimathon, The Price Is Right, Costcodle, Wavelength). **He refused it for Skala on 26 Nov**, so it is reported here and left out of §3.

---

## 3. Mode ideas for Skala

Each idea has: where it comes from, how it would play, what it builds on, solo or live, the evidence, and the rulings it touches.
Ranked by fit, the strength of the evidence, and how much it changes play.

| # | Idea | Source game | Builds on | Solo / live |
|---|---|---|---|---|
| 1 | Fastest Finger: order four at once | KBC / Millionaire, Kahoot Puzzle, The Price Is Right | New format, used in rooms and Rush | Both |
| 2 | Rush Survival (and a 3-minute Rush) | Chess.com Puzzle Rush, Higher Lower | Rush | Solo (rooms too) |
| 3 | Last one standing | GeoGuessr Battle Royale, HQ Trivia | Rooms | **Live** |
| 4 | Hitster rules for playing together | Hitster, Timeline | Rooms, a turn on one phone (Rank) | **Live** or one phone |
| 5 | Duel with health bars | GeoGuessr Duels, Puzzle Battle | Rooms, challenge links | **Live** (an async version is possible) |
| 6 | Game night: mixed rounds | The Price Is Right, Timeline Challenge, Blooket | Rooms | **Live** |
| 7 | Big screen and phones | Kahoot, Jackbox, GeoGuessr Party | Rooms | **Live** |
| 8 | Three cards: pick the highest | The Price Is Right's Most Expensive / Hi Lo | Rush (Hard) | Solo |
| 9 | Same tiles, another number | Cardline, Top Trumps | Rank and Rush | Solo |
| 10 | One line together | Hitster Jamming, Timeline Twist, ito | A turn on one phone, rooms | Live or one phone |
| 11 | Falling tiles | Jackbox Quixort | Rank | Solo, rooms |
| 12 | See where you split | GeoGuessr challenge results | Challenge links | Async |

### 1. Fastest Finger: order four at once
- **From:** KBC / Who Wants to Be a Millionaire's Fastest Finger First; Kahoot Puzzle; The Price Is Right's Easy as 1-2-3 (three) and Hole in One (six); Timeline Challenge's Combination; Sporcle Order Up; the 2026 timeline dailies (six events).
- **In Skala:** four tiles appear at once. Drag them into order and press Done; all four right scores. In a room, the fastest correct line wins the round. Solo, it is a Rush-style run: as many sets of four as you can in 60 s, a wrong set costing time.
- **Builds on:** a new format. The lightest way in: a round inside rooms (live) and a Rush option on the sheet, rather than a third mode. A third mode would touch his "two ways to play".
- **Evidence:** the one ordering format known on TV in India (KBC since 2000), in classrooms worldwide (Kahoot, 12 billion+ participants) and in daily web puzzles. Skala's whole core is ordering, yet it never asks for a set at once.
- **Rulings:** familiar, with no hints. Kahoot and KBC give no partial credit. For a casual game, Review can still mark each tile right or wrong.

### 2. Rush Survival (and a 3-minute Rush)
- **From:** chess.com Puzzle Rush (3 minutes, 5 minutes, Survival: no clock, three strikes); The Higher Lower Game (no clock, a run of right answers); GeoGuessr Streaks.
- **In Skala:** on Rush's sheet, under the level: "1 min · Survival". Survival has no clock and ends at the third cross; the score is the number right. A 3-minute Rush is optional.
- **Builds on:** Rush (the same cards and screen; only the ending changes). Solo, and as a room setting.
- **Evidence:** chess.com runs exactly these formats on one puzzle set; Puzzle Rush became chess.com's record chase on stream. Higher Lower: half a billion plays with no clock at all.
- **Rulings:** three strikes is not sudden death, so it fits the research "no". Rush medals (B1) need their own marks per format. Higher Lower's one-wrong-and-out streak should not be the default for new players.

### 3. Last one standing (rooms)
- **From:** GeoGuessr Battle Royale (Countries: lives; Distance: the furthest is out); HQ Trivia (10 s per question; wrong is out).
- **In Skala:** everyone in the room sees **the same pair at the same moment**, with 8–10 s to answer. A wrong or missed answer costs one of 3 hearts. The last player with hearts wins, and players who are out watch the rest.
- **Builds on:** rooms. Today each plays their own run in parallel; this plays in step.
- **Live only.** It needs the server to deal pairs in step: a bigger build than today's 2.5 s progress poll.
- **Evidence:** HQ drew 2.38 million players at once on this mechanism. Battle Royale is one of GeoGuessr's main multiplayer modes.
- **Rulings:** friends by first name only. It is a friend room, not the public "live tournament" he refused.

### 4. Hitster rules for playing together
- **From:** Hitster (8–10 million sold; the best-selling game in the Netherlands in 2023 and 2024; #1 in Germany in 2024); Timeline (a wrong card is gone, then the next).
- **In Skala:** each player builds **their own line**. A wrong tile is simply gone; no hearts, and nobody is out. **The first to 10 tiles in order wins.** Hitster's challenge works without tokens: when a friend's tile is about to flip, anyone can tap where they think it really goes, and if they're right, the tile joins their line.
- **Builds on:** a turn on one phone and rooms (Rank). Live, or one phone passed round.
- **Evidence:** the biggest new ordering hit in years. Its makers credit "easy gameplay". The challenge keeps people watching on others' turns.
- **Rulings:** leave out Hitster's skip and buy tokens: they work like lifelines. The steal is a move, not a hint. Familiar in Europe, where Hitster is #1.

### 5. Duel with health bars
- **From:** GeoGuessr Duels (6,000 health each; the better round deals the difference; a growing multiplier; the format of its World Cup); chess.com Puzzle Battle (same puzzles, one clock, ties to fewer strikes).
- **In Skala:** two friends get the same pairs. Each round is 5 pairs (or one set of four from idea 1). The one with more right deals the difference as damage, and damage grows each round, so a duel ends in 4–6 rounds.
- **Builds on:** rooms and challenge links. Live is best. An async duel works if each round shows once both have played it.
- **Evidence:** health bars are understood at a glance (fighting games, GeoGuessr), and GeoGuessr chose this format for its esports.
- **Rulings:** friends only, and no ratings (which would be XP by another name).

### 6. Game night: a room of mixed rounds
- **From:** The Price Is Right (76 pricing games, six a show); Timeline Challenge (seven formats on one board, the next chosen by the leader); Blooket and Gimkit (one question set, many modes); Jackbox packs; Kahoot (mixing quiz, puzzle and slider in one game).
- **In Skala:** the host picks "Game night" and a category. Five short rounds follow, each a different format on the same tiles: a 30 s Rush, a Fastest Finger, one Rank tile each, three cards (idea 8), and a final double-points Rush. One running board.
- **Builds on:** rooms (and ideas 1, 3 and 8). Live.
- **Evidence:** the longest-running game show in the US rests on this principle.
- **Rulings:** no teams needed.

### 7. Big screen and phones (host mode)
- **From:** Kahoot (12 billion+ participants), Jackbox (phones as controllers, an audience mode), GeoGuessr Party (up to 100 guests who don't pay).
- **In Skala:** open Skala on a laptop or TV as the host screen. Everyone joins with a code on their phone; the big screen shows the tiles, the line and the board, and the phones are the buttons.
- **Builds on:** rooms. Live.
- **Evidence:** the classroom and office pattern everyone already knows. It makes Skala playable at parties, in classes and at office quizzes.
- **Rulings:** names are the guests' own first names in their own room. Under-13s in classrooms would need a look at the privacy page.

### 8. Three cards: pick the highest
- **From:** The Price Is Right's Most Expensive (the dearest of three) and Hi Lo (the top three of six).
- **In Skala:** on Hard Rush, now and then a pair becomes three cards; tap the highest.
- **Builds on:** Rush (Hard). Solo.
- **Evidence:** a staple pricing game; its value is variety inside a run (§2.6).
- **Rulings:** keep it to Hard, so Easy stays two cards. A small build.

### 9. Same tiles, another number
- **From:** Cardline (the same animal cards; size, weight or lifespan chosen before the game); Top Trumps (pick the stat).
- **In Skala:** after a game on countries by population, offer "These again, by area": the same tiles in a new order. It works wherever one item sits in several decks: countries, cities, films (year, box office, budget), players.
- **Builds on:** Rank and Rush. Solo.
- **Evidence:** Cardline's whole design; the surprise comes from what you already know about the tile.
- **Rulings:** needs a check that the items match across decks; Review stays as it is.

### 10. One line together (cooperative)
- **From:** Hitster Jamming (one shared line; 3 tokens; reach 10); Timeline Twist (2023, the line made cooperative); ito (order hidden numbers together).
- **In Skala:** the whole group builds one line, taking turns. Three wrong tiles and the group loses; 10 and the group wins.
- **Builds on:** a turn on one phone and rooms. Live or one phone.
- **Evidence:** Timeline's own makers added a co-op version in 2023.
- **Rulings: flag.** Everyone on one side may count as the "teams" he refused on 26 Nov. Ask before building.

### 11. Falling tiles
- **From:** Jackbox Quixort (sort falling answers into the line); Quixort Forever (wrong blocks pile up until you top out, as in Tetris).
- **In Skala:** Rank against gravity. Each tile falls slowly; steer it into its gap before it lands. A wrong tile sits at the bottom, and three there ends the game.
- **Builds on:** Rank. Solo and rooms.
- **Evidence:** Jackbox chose it for a Party Pack, and Tetris is universal. But it is a large build, and the falling clock may fight Rank's calm.

### 12. See where you split
- **From:** GeoGuessr challenge results (every player's guess per round, side by side); TimeGuessr's friends-only daily board.
- **In Skala:** after a challenge, Review shows each pair or tile with your answer and your friend's side by side, the pairs where you split first.
- **Builds on:** challenge links and Review. Async.
- **Evidence:** the most-shared moment of a challenge is "you thought *that*?". A small build that makes async play talk back.

**Left out on purpose:**
- **Closest-guess formats** (TimeGuessr, Kahoot Slider, Wits & Wagers, Estimathon, Price Is Right bids, Costcodle, Wavelength): his "no" of 26 Nov.
- **Teams and public tournaments** (GeoGuessr Team Duels and Tournaments): also refused.
- **Blind ranking** (the TikTok filter): removed 14 Nov.
- **Hitster's skip and buy tokens, Card Sharks' "change card":** they work like lifelines.
- **Ratings and seasons** (chess.com, GeoGuessr ranked): close to XP and levels.
- **Higher Lower's chain:** already planned as B2 on Easy Rush.
- **Ghost runs:** already planned as B4.
