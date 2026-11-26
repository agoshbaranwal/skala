# tvepisodes (TV shows by number of episodes), new deck, Round 26 (A4)

## What I did and why
- New deck of 57 tiles, from Flop Show (10) to Aadade Aadharam (3,329). `only: ["in"]`, `"daily": false`, group Film and TV, `{"sig": 3}`, Episodes / Most / Fewest.
- One basis. Scope: "All episodes aired, finished shows".
  - The value is the show's own infobox count on a pinned revision read this session.
  - Every show has ended.
  - Later seasons under the same title count, and `calc` names them: Malgudi Days' 2006 revival, Sarabhai's 2017 season, Karamchand's 2007 run, Hum Paanch's return, Bhabiji 2.0.
  - Sequels with their own title (Balika Vadhu 2, Naya Nukkad) are separate shows.
- Every soap with 1,000+ episodes was checked against the list of longest-running Indian series. All agree within 1.2%.
  - Differences seen: Balika Vadhu 2,245 vs 2,248; Saath Nibhaana Saathiya 2,182 vs 2,181; Diya Aur Baati Hum lead 1,487 vs infobox 1,491.
  - So `gap: 0.02`: tiles under 2% apart are never dealt together. That covers six pairs, such as F.I.R. and Ishti Kutum.
- No mythological or devotional shows (the research's advice), and no show with a grim premise (I dropped Udaan, about bonded child labour).
- Coverage:
  - Indian TV: Hindi soaps and sitcoms, and Doordarshan classics;
  - regional soaps: Tamil (Metti Oli, Deivamagal), Bengali (Ishti Kutum), Marathi (Char Divas Sasuche, Chala Hawa Yeu Dya), Kannada (Mangala Gowri Maduve) and Telugu (Aadade Aadharam);
  - Indian web series;
  - 10 foreign shows Indians know: Mr. Bean, Squid Game, Dark, Peaky Blinders, Stranger Things, the Hindi-dubbed Jungle Book anime, Breaking Bad, Game of Thrones, Friends and The Big Bang Theory.
- Dropped:
  - The checker refuses a number in the label: Scam 1992, Taj Mahal 1989.
  - Sources disagree by more than 5%:
    - Money Heist (Wikipedia counts 41 because it uses the 15-episode Spanish TV cut; Netflix shows 48);
    - Hum Log (65 on its page; 154 is the usual figure);
    - Saravanan Meenatchi (1,765 vs 1,901);
    - Mogali Rekulu (1,240 vs 1,368);
    - Baalveer (1,673 vs 1,111).
  - Revivals that make the count unclear:
    - CID (a revival season);
    - Kyunki Saas Bhi Kabhi Bahu Thi (a 2025 reboot with the same Tulsi is running);
    - Lakshmi Baramma (a sequel on the same channel).
  - Same display or the same number as a tile I kept:
    - Sasural Simar Ka (2.05K, as Kundali Bhagya);
    - Pavitra Rishta (1.42K, as Kasautii);
    - Sherlock (13, as Fauji);
    - Death Note (37, as Four More Shots Please!);
    - Mind Your Language (42, as Stranger Things);
    - Rocket Boys and Pushpavalli (16, as Sacred Games);
    - Tehkikaat and Mungerilal (52, as The Jungle Book);
    - Jubilee (10, as Flop Show).
  - The Office, HIMYM and Two and a Half Men: they would be rated 3 for India and 1 for the US, so they would never be dealt in India.
- `known` = `kr.in`, rated for Indian adults. The split is 20 rated 1, 20 rated 2 and 17 rated 3.

## Card ids
- New: tvepisodes-1 to tvepisodes-57, numbered by episode count. Changed: none. Removed: none.

## Checks
- check-decks.mjs `--facts`: `ok tvepisodes 57 cards 10 to 3.33K`. It raised nothing about only, scope, gap, kr or calc.
- python3: every card has kr with in, eu and us in 1..3, and known equals kr.in. No tile is rated 3 for India and 1 elsewhere.

## Unsure
- `{"sig": 3}` shows 1,177 as "1.18K". With `"indian": true` (the flag citiesin uses), the engine would show "1,177" and "3,208". I left the format as briefed, but I'd recommend the flag. No two tiles show the same number either way.
- Status of a few shows:
  - Bhabiji Ghar Par Hain!: 2,834 includes the 85 episodes of 2.0. The infobox ends it on 17 Apr 2026, but no sentence says it has ended.
  - Shaktimaan: a 2025 audio series and a planned film exist. The 450 TV episodes are unaffected.
- Mr. Bean is 14: its clip special was a video release. Some lists say 15.
- Kasautii shares its title with a 2018 remake. The detail names Shweta Tiwari, so the tile points to the 2001 series.
- Shanti's fact ("launched Mandira Bedi's career") rests on the title of an article the page cites.
- Ratings of 1 for Squid Game, Game of Thrones, Sacred Games and Khichdi are my judgement. Without them the deck would fall below 20 tiles rated 1.
