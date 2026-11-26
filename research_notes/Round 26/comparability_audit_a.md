# Comparability audit, part A (31 categories, albumsales to kpopdebut)

Round 26, 26 Nov 2026. The owner asked that every category have standard sizes and standard values, and be easy to compare.

**How this was done**
- I read every card in all 31 files.
- A script listed neighbouring values less than 5% apart. This matters because Hard deals the next tile right next to one already on the path (`spread: "close"` in `src/engine.js`), so two tiles that are almost equal will meet. Near-ties are flagged only where the number is an estimate, varies in real life, or changes week to week. Exact counts such as runs and points are fine even when close.
- About 20 numbers were checked on the web; links are at the end. web.archive.org could not be opened from here, so the Wayback captures behind followers, bollywoodstars and bollywoodviews were not re-read.
- Every new scope line also needs its translations: `test/i18n.test.mjs` fails without them.

## Summary

| Category | Verdict | Main problem |
|---|---|---|
| albumsales | **Needs rework** | Korea-only and India-only sales mixed with worldwide ones; figures from 1998 to 2026; one figure its own source contradicts |
| animalweight | Small fixes | No "typical adult" scope; 6 near-ties between species whose weight varies a lot |
| area | Small fixes | Details carry the basis (water included, land only, city vs metropolis); Lake Victoria vs Sri Lanka depends on the source |
| birthdays | OK | Nothing to fix |
| bollywoodstars | Small fixes | No date shown; 12 pairs under 1% apart; South Indian stars in a "Bollywood" deck |
| bollywoodviews | **Needs rework (spread)** | 32 neighbouring pairs under 1% apart; new songs overtake within weeks; no date shown |
| bollywoodyears | OK | Name only: 7 non-Hindi films |
| books | Small fix | Crime and Punishment uses its magazine year; the rest use the book year |
| boxoffice | Small fixes | No "not adjusted for inflation" scope; Dangal's figure varies by source |
| caffeine | **Needs a second pass** (about 15 cards) | The value depends on whose recipe was measured: USDA vs the Australian tables vs US-only brand recipes |
| calories | Small fixes | Near-ties between foods that vary by brand; drinks are per 100 ml; s'mores |
| clubfollowers | Small fixes | 2 cards from June 2025, the rest from autumn 2026; no scope |
| clubsfounded | OK | Nothing to fix |
| cricketgrounds | Small fixes | Perth counts standing room; multi-sport grounds not all in cricket layout; no scope |
| cricketruns | Small fixes | Scope doesn't say that women's runs are in or when totals were read |
| depth | OK | Scope wording |
| distance | OK | Nothing to fix |
| duration | OK | Nothing to fix |
| elevation | Small fixes | Five low-lying cities a few metres apart |
| f1points | **Needs rework, or at least a scope line** | A win paid 8 to 10 points before 2010 and 25 since |
| films | OK | Nothing to fix |
| followers | **Needs rework (numbers)** | Three kinds of source; dates from Feb to Nov 2026; 14 undated Wikidata figures |
| founded | OK | Nothing to fix |
| gamesales | Small fixes | Some cards count one machine only; some games still selling; no date |
| height | Small fixes | Statue of Liberty includes its pedestal, Christ the Redeemer doesn't; Empire State is measured to the roof, Eiffel Tower to its antennas |
| horsepower | OK | Nothing to fix |
| indiabox | Small fixes | No inflation scope; clusters of estimated figures |
| inventions | OK | One card is a book, not an invention |
| iplauction | Small fixes | 4 cards aren't the player's top price; no scope |
| iplruns | OK | Add the date to the scope |
| kpopdebut | OK | Nothing to fix |

## Problems that come up again and again

1. **No scope line where the basis isn't obvious**: albumsales, animalweight, bollywoodstars, bollywoodviews, boxoffice, clubfollowers, cricketgrounds, f1points, followers, gamesales, height, indiabox, iplauction and iplruns. The cricketruns scope also needs widening.
2. **Fast-changing counts read on different dates.** Followers spans Feb to Nov 2026 plus undated Wikidata; clubfollowers mixes June 2025 with Nov 2026; albumsales mixes 1998, 2015, 2017 and 2022 totals. Active totals also move in cricketruns, f1points and gamesales.
3. **Two bases inside one deck:**
   - albumsales: one country vs worldwide, and sales with or without streams
   - caffeine: USDA vs the Australian tables vs US brand recipes
   - height: with or without pedestals, and to the roof or to the antenna
   - area: land only vs water included, and city vs metropolis
   - books: magazine year vs book year
   - cricketgrounds: seats vs standing room
4. **The basis written into a card's detail**, the very thing the owner wants gone: "sales in South Korea only", "water included", "land only", "not counting its pedestal", "to its roof", "(Wii U and Switch)".
5. **Near-ties among estimates or moving numbers**, which Hard deals side by side: bollywoodviews worst, then bollywoodstars, indiabox, calories, caffeine and animalweight.
6. **Money and points across eras with no warning**: boxoffice, indiabox and iplauction are in the money of their day; F1 changed its points scale.
7. **"Bollywood" decks that include Tamil, Telugu, Kannada and Malayalam items.** bollywoodstars, bollywoodviews and bollywoodyears do this; indiabox already says "Indian".
8. **`decks/NOTES.md` is out of date** for caffeine and calories, which were changed to per 100 ml and per 100 g.

---

## albumsales: Album sales

**Verdict: Needs rework.**

**Not one measure.** Most cards are worldwide sales as claimed on Wikipedia's best-seller lists, but these are different:
- **42 Born Pink, 50 Wings and 58 Map of the Soul: 7** count South Korea only (Circle Chart). Their details say "sales in South Korea only", which is the kind of basis-in-the-detail that makes tiles impossible to compare.
- **13 Dilwale Dulhania Le Jayenge (25M) and 25 Dil To Pagal Hai (12.5M)** come from the list of best-selling albums in India. They count India only, and are rough estimates.

**Album-page figures differ in kind and age:**
- **52 Hounds of Love, 1.1M:** the total "by 1998". Its UK and German certifications alone add up to more.
- **53 To Pimp a Butterfly, 1M:** the end-of-2015 worldwide milestone. The US alone passed 1M by 2017.
- **48 Blackstar, 1.9M:** as of April 2017.
- **32 OK Computer, 6.9M:** sales without streams. The same page leads with 7.8M including streams, which would move it above 60 and 31.
- **47 YHLQMDLG (2M) and 36 Pure Heroine (5M):** probably counted with streams. Check.
- **31 Greatest Works of Art, 7.2M:** probably Chinese digital-album purchases, where one fan can buy many copies. Check.

**59 First Love, 18M:** its page contradicts itself. The lead and the certification table say 9.9M worldwide; a later section says 18M. Under the honesty rule, pick another album, or use 9.9M (which then sits 1% from 28 Frozen at 10M).

**Rounded claims that sit very close:** 58 Map of the Soul: 7 at 5.14M vs 61 Mi Tierra at 5.2M; 32 OK Computer at 6.9M vs 60 Dónde Están los Ladrones? at 7M. 11 Titanic is 27M on the list but over 32M on its own page (already in NOTES).

**Fix:**
- Scope: **"Copies sold worldwide"**, then make every card fit it.
- Drop the 5 one-country cards, or find worldwide figures for them.
- Replace or update the stale figures.
- Say in NOTES whether streams count, and apply that to every card.

## animalweight: Animal weight

**Verdict: Small fixes.**

One measure, AnAge's adult body mass with one figure per species. But nothing tells the player that this is a typical adult rather than a record or a big male. Scope: **"A typical adult"**.

**Near-ties.** These species vary far more than the gap between them:
- 54 Brown bear 277.5 / 55 Plains zebra 280 (0.9%)
- 43 Cheetah 53.5 / 44 Leopard 53.75 / 38 Capybara 55
- 34 Rhesus macaque 8.24 / 35 Mute swan 8.3
- 30 Red fox 4.13 / 31 Indian peafowl 4.2
- 46 Human 62 / 45 Puma 63 / 47 Orangutan 64.5
- 17 Guinea pig 0.73 / 19 Hedgehog 0.75 / 18 Meerkat 0.78 / 20 Ferret 0.81

Drop one of each pair, or keep about 15% between neighbours. Milder: 53 Ostrich 111 / 49 Giant panda 117.5, and 69 Sperm whale 28,500 / 70 Humpback 30,000.

**Smaller points:**
- 28 Bald eagle's detail, "a national symbol", should say whose: the US.
- 10 European mole and 45 Puma have no fact.

## area: Area

**Verdict: Small fixes.**

Countries use total area with lakes included, which is the standard figure. Four city or territory cards only come out right because of a note in the detail:
- **8 Manhattan, 87.69 "water included":** this counts the river inside the borough line. Its land is 59.1 km², which is what people picture. Use 59.1 (Loch Ness is 56, 5% away) or drop the card.
- **15 Hong Kong, 1,114 "land only":** a different basis from the countries. With its water it is about 2,755 and would jump past Tokyo and Luxembourg.
- **9 Paris 105 ("the city itself"), 16 Greater London 1,572 ("all boroughs") and 17 Tokyo 2,194 ("the whole metropolis")** are three different levels of city. Either put the unit in the label ("City of Paris", "Tokyo Metropolis") or keep only one of them.

**29 Lake Victoria 59,940 vs 30 Sri Lanka 67,240.** Lake Victoria is widely given as 68,800 km², and Sri Lanka often as 65,610. With the other figures the order flips, so drop one.

**Minor:**
- 60 Atlantic is the only ocean with "including the seas at its edges". Say it for every ocean or for none; it changes no order.
- 34 Great Britain is 218,634 on the islands list and 209,331 on its own page, 4% apart. No order effect.

Once the city and territory notes are gone, no scope line is needed.

## birthdays: Birth years

**Verdict: OK.**

One clean measure, the year of birth, with one card per year.
- 31 García Márquez: 1928 matches Wikipedia; Britannica says 1927. Either way the card sits between 1926 and 1929.
- Optional: "Born latest / Born earliest" reads better than "Youngest / Oldest" for people long dead.

## bollywoodstars: Bollywood stars on Instagram

**Verdict: Small fixes.**

One platform and one snapshot (sacnilk via Wayback, 7 Aug 2026), but no date is shown. Scope: **"Instagram, August 2026"**.

**Fast-moving counts with 12 neighbouring pairs under 1% apart:**
- 35 John Abraham / 49 Aditi Rao Hydari (0.1%)
- 25 Shahid / 10 Shah Rukh / 9 Hrithik (0.4% each)
- 2 Priyanka / 1 Shraddha (0.4%)
- 43 Keerthy / 20 Kajol (0.3%)
- 18 Prabhas / 15 Kareena (0.5%)
- 28 Sara / 27 Varun (0.6%)
- 40 Shruti / 38 Rakul (0.6%)
- 5 Deepika / 4 Katrina (0.8%)
- 42 Taapsee / 41 Yami (0.8%)
- 30 Samantha / 12 Madhuri (0.8%)
- 50 Tara / 46 Bhumi (0.9%)

A fan who checks Instagram today may see the opposite order. Drop one of several of these pairs.

**Wrong in kind for the name.** These are Telugu, Tamil, Malayalam or Kannada film stars, not Bollywood stars: 14 Allu Arjun, 18 Prabhas, 34 Yash, 37 Vijay Deverakonda, 43 Keerthy Suresh, 44 Dulquer Salmaan, 45 Sai Pallavi, 47 Suriya, 48 Nani. Several others work mostly in the South too (30, 38, 39, 40). Rename the deck "Indian film stars on Instagram".

**Minor:**
- The same accounts show different numbers in followers: Alia Bhatt 85.7M here and 85.1M there, Priyanka 92.98M vs 92.7M, Hrithik 48.97M vs 49.5M.
- I could not open the capture to confirm that it lists all 50 accounts.

## bollywoodviews: Bollywood songs on YouTube

**Verdict: Needs rework of the spread of values. The measure itself is fine.**

One platform and one snapshot (kworb, 2 Nov 2026). Scope: **"YouTube views, November 2026"**.

**The values are packed too tightly.** 33 of the 72 songs sit between 589M and 762M, and 32 neighbouring pairs are under 1% apart. The closest:
- 44 Kajra Re / 45 Ishq Sufiyana (0.1%)
- 29 Kusu Kusu / 30 Saiyaara (0.1%)
- 58 Saajanji Ghar Aaye / 59 Kesariya (0.2%)
- 56 Kabira / 57 Main Agar Saamne (0.2%)
- 46 Kamli / 47 Aankhein Khuli (0.2%)
- 67 Ghungroo / 68 Tum Hi Ho (0.4%)

Newer songs grow fastest and will pass their neighbours within weeks: 30 Saiyaara and 50 Laal Pari (2025), 13 Aaj Ki Raat, 61 Tauba Tauba and 24 Kurchi Madathapetti (2024). On Hard this is a coin toss.

Fix: keep roughly one song per 10% step, and add songs between 100M and 400M and above 2B to widen the range.

**Wrong in kind for the name.** These are Tamil or Telugu originals: 1 Rowdy Baby, 26 Arabic Kuthu, 60 Why This Kolaveri Di, 62 Vaathi Coming and 72 Kaavaalaa (Tamil); 20 Butta Bomma and 24 Kurchi Madathapetti (Telugu). Rename the deck "Indian film songs on YouTube", or drop them.

**Smaller points:**
- 31 Saami Saami: if the video counted is the Hindi version (its fact suggests so), say "Hindi version". The Telugu original is a different video.
- 50 Laal Pari's factSource points at Housefull 4, but the fact is about Housefull 5.

## bollywoodyears: Bollywood films by year

**Verdict: OK.**

Year of first release, one card per year.

Name only: these are not Bollywood films:
- 3 Devdas (1935, Bengali)
- 7 Chandralekha (Tamil)
- 11 Pather Panchali (Bengali)
- 38 Roja (Tamil)
- 63 Baahubali 2, 66 Pushpa and 67 RRR (Telugu)

"Indian films by year" fits the deck as it is.

## books: Books by year

**Verdict: Small fix.**

"First published" mixes magazine years and book years:
- 21 Crime and Punishment uses 1866, the magazine year; the book came out in 1867.
- These use the book year: 26 Anna Karenina 1878, 23 War and Peace 1869, 18 Madame Bovary 1857 and 17 Uncle Tom's Cabin 1852. Their magazine runs began in 1875, 1865, 1856 and 1851.

**Fix: "first published as a book" for every card.** Only 21 changes, to 1867, which no other card uses. The other rule doesn't work: magazine years would give War and Peace 1865 (Alice's year) and Uncle Tom 1851 (Moby-Dick's).

Optional scope: "As a book". Under the same rule, check 24 Twenty Thousand Leagues, which ran in a magazine from 1869 to 1870.

## boxoffice: Worldwide box office

**Verdict: Small fixes.**

One measure: worldwide gross from all releases, in dollars of the day. Because the films span 1975 to 2025, the player must be told. Scope: **"Worldwide, not adjusted for inflation"**.

**32 Dangal, $340M:** published figures start at about $300M. Its neighbours are 30 Suzume ($315M), 31 Crocodile Dundee ($328M) and 33 Notting Hill ($364M), so the order depends on the source. NOTES already flags it. Replace it.

Checked: 39 Jaws ($495M, re-releases included) and 36 Dune ($411M) match their pages. Many cards have no fact, but that is not a comparability problem.

## caffeine: Caffeine

**Verdict: Needs a second pass, about 15 of the 50 cards.** Moving to per 100 ml fixed the can-size problem, but many values now depend on whose recipe was measured.

**The food tables disagree:**
- **42 Flat white, 68:** the Australian table's single entry covers flat white, cappuccino and latte alike. USDA gives **34 Cappuccino 36** and **35 Iced latte 37**. Use one source for every espresso-and-milk drink.
- **50 Turkish coffee, 304:** the card's own note says USDA gives 37, 8 times less. Drop it.
- **43 Café con leche, 104:** USDA's recipe is equal parts coffee and milk with espresso-strength coffee. The everyday Spanish café con leche is one shot topped up with milk, around 30 to 45. A Spanish player will call this wrong. Drop it or re-source it.

**US-only recipes for brands that differ by country:**
- **32 Monster, 33.81 (US):** EU cans have 32, the same as **30 Red Bull's** 32.
- **39 Celsius, 56.36 (US can):** check the European can.
- **18 Mountain Dew, 15.2 (US):** varies by country.
- **13 Pepsi, 10.71 (US).**
- **28 Red Bull Red Edition, 30:** this is the Indian can. In Europe the editions match the original's 32.

Fix: drop the Red Edition, and use one worldwide figure for the others or drop them.

**Clusters where recipe differences are bigger than the gaps:**
- 9 Masala chai 9, 10 Irn-Bru 9.09, 11 Coca-Cola 9.58, 12 Genmaicha 10, 13 Pepsi 10.71, 14 Kombucha 11: keep two.
- 33 Yerba mate 35.8 vs 34 Cappuccino 36.
- 44 Double-shot latte 114 vs 45 Double long black 116.

**Near-duplicates:** keep one of each group.
- Three drip coffees at different strengths: 36 Filter coffee 40, 40 Japanese drip 60, 41 Starbucks Pike Place 66.6.
- Three instant coffees: 25 Instant 26, 24 3-in-1 25, 23 with chicory 21.
- Three cold coffees: 29 Iced coffee 31, 26 Canned coffee 28, 20 Australian iced coffee 18.

The details no longer give a serving size; "in its red can" is harmless now. NOTES.md still says that serving sizes vary by country and that many cards come from Caffeine Informer; neither is true any more, so update it.

## calories: Calories

**Verdict: Small fixes.**

One measure: per 100 g as eaten, with the cooked state named where it matters. Three drinks are per 100 ml (1 Diet cola, 6 Irn-Bru, 13 Coca-Cola), so make the scope **"Per 100 g (drinks per 100 ml)"**, or use Sugar's wording, "Per 100 g or 100 ml".

**Near-ties between foods that vary by brand or recipe more than the gap:**
- 38 Paneer 321 / 39 McDonald's fries 323. Amul lists paneer at 323, which would be a tie.
- 60 Ghee 876 / 61 Olive oil 884. Both are nearly pure fat, and labels often print 900 for both.
- 55 Tahini 595 / 56 Dark chocolate 598 / 54 Peanut butter 589.
- 43 Croissant 406 / 44 Beef jerky 410. Jerky brands run from 250 to 410.
- 30 Whole wheat bread 252 / 31 Big Mac 257 / 32 Marmite 260. The Big Mac differs by country.
- 51 Potato crisps 532 / 52 Nutella 539.
- 36 Honey 304 / 37 Samosa 310.

Drop one of most of these pairs.

**Region:** 45 Graham crackers says "used for s'mores". S'mores are an American campfire treat few people elsewhere know. Say "sweet wholemeal crackers from the US" instead.

NOTES.md still describes values per portion and mentions a "whole watermelon" and "whole pizza". Update it.

## clubfollowers: Football clubs on Instagram

**Verdict: Small fixes.**

Checked: the top 15 (highblock) are Instagram counts from a snapshot taken on 2 Nov 2026, and the Fanpage Karma cards are from Aug to Sep 2026.

**11 Al-Nassr (27.8M) and 18 Boca Juniors (9.8M)** come from an SI article of 12 June 2025, 17 months older than the rest. Al-Nassr shows 29.9M in the followers deck (July 2026). Refresh both.

Scope: **"Instagram, autumn 2026"**.

Minor: 31 Valencia and 30 Schalke are 0.9% apart and come from two different Fanpage Karma rankings. That is fine if their dates are close.

## clubsfounded: Football clubs by year founded

**Verdict: OK.**

Each club's own official founding year is used throughout. For example, Manchester United is dated from its time as Newton Heath, while Union Berlin uses 1966 and Lyon 1950. One card per year.

15 Sevilla's 1890 is the club's own claim; it was registered in 1905. The dispute is well known and worth a line in NOTES.

## cricketgrounds: Cricket grounds

**Verdict: Small fixes.**

"Seats" isn't one basis yet:
- **5 Perth Stadium, 61,266:** the overall figure, including standing room. Its page gives no cricket figure.
- **15 Eden Park** is the only multi-sport ground given in its cricket layout (its detail says "seats in cricket layout").

Check the cricket figure for 10 Docklands, 12 DY Patil, 13 Barabati and 5 Perth. Scope: **"Seats for a cricket match"**.

**Round capacities very close together:**
- 7 Ekana 50,100 / 8 Brabourne 50,000
- 26 PCA Mohali 26,950 / 25 Gaddafi 27,000
- 29 Edgbaston 24,803 / 28 Dubai 25,000
- 12 DY Patil 45,300 / 13 Barabati 45,000

Renovations move capacities by more than these gaps, so drop one of each.

Checked: Gaddafi's 27,000 matches its page after the 2025 rebuild.

## cricketruns: International cricket runs

**Verdict: Small fixes.**

One measure: all international runs. But the scope doesn't say that the deck mixes men and women (42 Mandhana, 43 Mithali Raj, 44 Charlotte Edwards, 48 Chamari Athapaththu, 50 Ellyse Perry), or when active totals were read. Scope: **"Men and women, all formats, November 2026"**.

Active players' totals move every series. The next likely swaps:
- 12 Rohit 20,652 vs 13 Inzamam 20,580 and 11 Chanderpaul 20,988
- 27 Babar 16,038 vs 26 Mushfiqur 16,171 vs 25 Miandad 16,213
- 42 Mandhana 11,154 vs 41 Afridi 11,196
- 8 Root 23,181 vs 7 Dravid 24,208

Refresh these on the same schedule as the NBA deck.

## depth: Depth

**Verdict: OK.**

Every value is how far down something goes, and each detail says measured from where: sea level for 12 Channel Tunnel and 23 Seikan, the rim for canyons, the surface for mines.

The scope "At the deepest point" doesn't fit the records: 18 Tanya Streeter's dive, 53 Alvin's rated depth and 54 Jiaolong's dive. "How far down it goes" fits every card.

## distance: Length and distance

**Verdict: OK.**

Lengths, heights and distances, each defined in its detail. Flights are straight-line, airport to airport, throughout.

Minor: 55 Mars uses one actual pass (2003), while 54 Venus uses the closest possible. No order effect.

Checked: 3 Tower Bridge, 290 m, matches its page.

## duration: How long it lasts

**Verdict: OK.**

Each detail defines the item: typical, record or regulation time.

Minor: 50 Test cricket counts five calendar days (432,000 s), while 34, 35 and 37 count playing time. By playing time (about 30 h) it would sit below 49 Tour de France.

Checked: 9 Rubik's Cube, 2.51 s, is the record set in October 2026.

## elevation: Height above sea

**Verdict: Small fixes.**

Each city is given at one reference point, but a city spans tens or hundreds of metres. Cities a few metres apart are therefore guesswork: 15 Mumbai 14, 17 Cairo 23, 18 Berlin 34, 19 Seoul 38, 20 Beijing 44. Seoul alone runs from near sea level to over 800 m.

Fix: replace two or three of these with exact points such as airports or a landmark, or keep them at least 30% apart. The same problem, milder: 39 Kampala 1,200 / 40 Lusaka 1,279, and 41 Kathmandu 1,400 / 42 Harare 1,490.

The detail notes "its surface", "its lowest point" and "measured at its main railway station" are needed and fine.

## f1points: F1 career points

**Verdict: Needs rework, or at least a scope line.**

The numbers are the official ones, but the scale changed:
- A win paid 8 to 10 points until 2009, and 25 from 2010.
- Sprint races have also scored since 2021.
- Before 1991, only a driver's best results counted.

So the deck ranks 26 Ocon (490) above 28 Mansell (480), 23 Antonelli (540) above 24 Coulthard (535), and 34 Albon (318) above 35 Montoya (307) and 44 Fangio (245). The brief names this exact case.

**Options:**
- **Minimum:** scope "Official points; a win paid 25 from 2010, 8 to 10 before".
- **Better:** a measure that holds across eras (race wins or podiums, chosen so no two drivers share a count), or only drivers whose whole career is 2010 or later.

Active totals are as of the 2026 São Paulo GP, and the season ends in early December. Refresh once after the final race; the values then hold until March. Close active pairs: 50 Hadjar 173 vs 49 Hunt 179 and 48 Andretti 180; 60 Colapinto 32 vs 59 Bortoleto 33; 14 Russell 1,295 vs 13 Ricciardo 1,329 and 12 Sainz 1,343.5.

## films: Films by year

**Verdict: OK.** First release anywhere, one card per year.

## followers: Instagram followers

**Verdict: Needs rework of the numbers. The card set itself is fine.**

**Three kinds of source, from different dates:**
- 28 cards from Wikipedia's list, dated 1 Nov 2026.
- 22 cards from Social Blade captures between Feb and Oct 2026. The oldest: 24 Hrithik and 57 Ryanair (Feb), 28 Apple (Mar), 45 T-Series and 60 UAE Team Emirates (Apr), 42 Jamie Oliver and 53 Coca-Cola (May).
- 14 cards from Wikidata, undated and rounded: 26 Hamilton, 35 Nadal, 36 Ramsay, 37 Serena, 38 Jack Black, 39 Bolt, 41 Biles, 44 Lacoste, 46 Alonso, 47 MoMA, 48 Louvre, 50 Tokyo Disney, 52 Vonn, 58 Gukesh.

**Neighbours read on different dates may already have swapped:**
- 28 Apple 36.5M (Mar) / 29 Shaq 35.2M (Sep)
- 39 Bolt 14M (Wikidata) / 40 Royal Family 13.3M (Aug)
- 44 Lacoste 8.8M (Wikidata) / 45 T-Series 8.49M (Apr)
- 57 Ryanair 1.87M (Feb) / 58 Gukesh 1.7M (Wikidata)
- 24 Hrithik 49.5M (Feb; 48.97M in Aug per bollywoodstars) / 25 Ed Sheeran 47.3M (Sep)

**Fix:** re-read all 36 cards that don't come from Wikipedia's list in the same week, and add the scope **"Instagram, November 2026"**.

**Other points:**
- The same account has a different number in another deck: 31 Al-Nassr is 29.9M here and 27.8M in clubfollowers.
- Checked: 13 Mbappé's fact (22 World Cup goals, the record) is right after the 2026 World Cup.

## founded: Year founded

**Verdict: OK.** "Founded" is the year each organisation gives itself, and the early claimed dates are already in NOTES. One card per year.

## gamesales: Game sales

**Verdict: Small fixes.**

**One machine only.** Most cards combine all versions, but some count one machine only while the game also sold elsewhere:
- 30 Super Mario 64: N64 only. The DS remake sold about as many again.
- 36 Ocarina of Time: N64 only. The 3DS remake is counted separately.
- 45 Banjo-Kazooie: N64 only.
- 15 Tetris (Game Boy) and 5 Mario Kart 8 (Wii U and Switch) put their basis in the label, which the owner wants avoided.

Prefer games whose total is a single number.

**Still selling, close to a neighbour:**
- 35 Clair Obscur 8M vs 34 Tekken 3 8.3M
- 22 Baldur's Gate 3 20M vs 23 Monster Hunter Rise 19.3M
- 26 RE4 remake 16M vs 27 FF VII 15.3M
- 5 Mario Kart 8 79.99M vs 4 Wii Sports 82.9M

Old figures: 28 Halo 3, 51 Shenmue and 52 Untitled Goose Game.

Scope: **"Copies sold, all versions, 2026"**.

## height: Height

**Verdict: Small fixes.**

**Statues are measured two ways:**
- 18 Statue of Liberty (93) counts its pedestal: "from the ground to the torch".
- 7 Christ the Redeemer (30) doesn't: "not counting its pedestal".
- 25 Statue of Unity (182) is the statue alone.

Fix: one rule, the statue alone. Liberty becomes 46 m, which clashes with no other card.

**Towers are measured two ways:**
- 32 Empire State (381) is measured "to its roof".
- 30 Eiffel Tower (330) and 35 Canton Tower (604) include their antennas.

Fix: measure to the tip for all. Empire State becomes 443, which is 2% below 33 Petronas (452), so drop one of the two.

**Rocks vs mountains:** 31 Uluru (348) and 39 El Capitan (914) are measured from their base, but the mountains are measured from sea level. Uluru's top is 863 m above the sea. Scope: **"From the base; mountains from sea level"**.

**Smaller points:**
- 40 Angel Falls' detail says "the highest unbroken drop", but 979 is the total height; the unbroken drop is 807 m. Reword it to "the world's highest waterfall".
- Cross-deck: 53 Mont Blanc is 4,806 here and 4,807 in distance. 38 Burj Khalifa is 828 here and 829.8 in distance.

## horsepower: Horsepower

**Verdict: OK.**

Each detail fixes the version, such as "first model" or "both engines together".

Minor: 59 Space Shuttle is a worked-out equivalent, and 53 F-1 turbopump is one part of an engine. The gaps around them are huge, so there is no harm.

## indiabox: Indian box office, worldwide

**Verdict: Small fixes.**

One measure: worldwide gross in rupees of the day. Because the films span 1943 to 2026, use the scope **"Worldwide gross, not adjusted for inflation"**.

**Estimated figures packed tighter than their uncertainty.** Keep one per cluster:
- 9 Dunki 470.6 / 10 Tiger 3 466.6 / 11 Border 2 464.5
- 19 Bodyguard 253 / 20 KGF 250 / 21 Dabangg 2 249.2
- 31 K3G 136 / 32 Drishyam 135 / 33 Gadar 133.1 / 34 Munjya 132.1
- 38 HAHK 128 / 35 Krrish 126.6 / 36 Su From So 125
- 66 Tezaab 16 / 67 Awaara 15.6 / 68 Amar Akbar Anthony 15.5
- 60 Kranti 20 / 61 Seeta Aur Geeta 19.5 / 62 Ram Teri Ganga Maili 19
- 63 Saajan 18 / 64 Aradhana 17.9

**Smaller points:**
- 1 Dhurandhar: The Revenge (1,852) vs 2 Baahubali 2 (1,810) are 2.3% apart. Baahubali 2's figure is published as a range, so make sure the two ranges don't overlap.
- Totals from before 1990 are rough, and some include runs in the Soviet Union or China (41 Disco Dancer, 55 Caravan, 56 Bobby, 67 Awaara). The facts make this clear, but treat them as estimates.

## inventions: Inventions by year

**Verdict: OK.**

The details say which event counts: the patent, the first sale or the first flight. One card per year.

4 "Korean metal-type book" (1377) is the oldest surviving book, not the invention. Its own fact says metal type may go back to 1239. Drop it or relabel it.

## iplauction: IPL auction prices

**Verdict: Small fixes.**

The prices come from auctions held from 2014 to 2026, a period in which team budgets roughly doubled. Scope: **"Auction price, 2014 to 2026"**.

**Four cards aren't the player's highest auction price**, and fans will remember the bigger one:
- **16 Ben Stokes, ₹12.5 cr (2018):** he went for ₹14.5 cr in 2017 and ₹16.25 cr in 2023.
- **20 Dinesh Karthik, ₹10.5 cr (2015):** ₹12.5 cr in 2014.
- **19 Nicholas Pooran, ₹10.75 cr (2022):** ₹16 cr in 2023, as the card's own fact says.
- **30 Mukesh Kumar, ₹5.5 cr (2023):** ₹8 cr in 2025.

Moving them to those prices creates duplicate numbers: 16.25 is 9 Chris Morris, 16 is 10 Yuvraj and 8 is 26 Riley Meredith. So replace these players, or drop the card they would clash with.

## iplruns: IPL runs

**Verdict: OK.**

IPL 2026 is over, so totals hold until March 2027. Scope: **"To the end of IPL 2026"**.

The top 5 cards come from a 2026 page and the rest from a September 2025 table. Check that none of the latter batted in IPL 2026: 21 Maxwell, 12 du Plessis, 26 Smith, 32 Williamson, 52 Stokes. 7 Dhoni's 5,439 is final: he missed 2026 and retired in November 2026.

## kpopdebut: K-pop debut years

**Verdict: OK.** One act per year from 1992 to 2025.

---

## Web checks (26 Nov 2026)

**These matched the card:**
- [Tower Bridge](https://en.wikipedia.org/wiki/Tower_Bridge): 290 m.
- [Jaws](https://en.wikipedia.org/wiki/Jaws_(film)): $495M, re-releases included.
- [Dune (2021)](https://en.wikipedia.org/wiki/Dune_(2021_film)): $411M.
- [Sri Lanka](https://en.wikipedia.org/wiki/Sri_Lanka): 67,240 km².
- [Gaddafi Stadium](https://en.wikipedia.org/wiki/Gaddafi_Stadium): 27,000.
- [Brabourne Stadium](https://en.wikipedia.org/wiki/Brabourne_Stadium): 50,000.
- [Rubik's Cube](https://en.wikipedia.org/wiki/Rubik%27s_Cube): 2.51 s (Oct 2026).
- [Mbappé](https://en.wikipedia.org/wiki/Kylian_Mbapp%C3%A9): 22 World Cup goals, the record.
- [García Márquez](https://en.wikipedia.org/wiki/Gabriel_Garc%C3%ADa_M%C3%A1rquez): 1928 on Wikipedia.
- [MS Dhoni](https://www.businesstoday.in/sports/ipl/story/ms-dhoni-ipl-records-5-titles-5439-runs-and-most-wicketkeeping-dismissals-568029-2026-11-17): final IPL total 5,439, didn't play in 2026.

**These found the problems above:**
- [First Love](https://en.wikipedia.org/wiki/First_Love_(Hikaru_Utada_album)): 9.9M vs 18M on the same page.
- [To Pimp a Butterfly](https://en.wikipedia.org/wiki/To_Pimp_a_Butterfly): 1M worldwide was the end-of-2015 figure.
- [Hounds of Love](https://en.wikipedia.org/wiki/Hounds_of_Love): 1.1M is "by 1998".
- [Blackstar](https://en.wikipedia.org/wiki/Blackstar_(album)): 1.9M as of April 2017.
- [OK Computer](https://en.wikipedia.org/wiki/OK_Computer): 6.9M without streams, 7.8M with.
- [Perth Stadium](https://en.wikipedia.org/wiki/Perth_Stadium): 61,266 includes standing room.
- [highblock](https://highblock.pro/blog/most-followed-football-clubs): an Instagram column, 2 Nov 2026 snapshot.
- [SI](https://www.si.com/soccer/30-soccer-clubs-most-social-media-followers): dated 12 June 2025.
- [Mukesh Kumar](https://www.mykhel.com/cricket/ipl-auction-2025-mukesh-kumar-reacquired-by-delhi-capitals-for-rs-8-crore-322635.html): ₹8 cr in 2025.
- [Great Britain](https://en.wikipedia.org/wiki/Great_Britain) 209,331 vs [List of islands by area](https://en.wikipedia.org/wiki/List_of_islands_by_area) 218,634.

**Not checked on the web**, from general knowledge, so re-read before changing a card: Stokes's and Karthik's earlier prices, Monster's EU can, Celsius's European can, Lake Victoria at 68,800, the statue, tower and waterfall heights, Hong Kong's total area and the books' publication history.
