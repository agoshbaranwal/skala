# Comparability audit B: 30 categories, kpopfollowers to ytsubs

Round 26, 26 Nov 2026. The owner's ask: "every single category ... has standard sizes, standard values, and is
easily comparable" (after the European tester found Caffeine unfair when drinks came in bottles of different sizes).
This note covers the second half of the categories, alphabetically: 30 files, 1,818 cards. No deck was edited.

## How it was checked

- I read every card in every file: label, detail, value, source and fact.
- I judged each category on five points: is it one measure; do the labels or details sneak in a size or basis; is the
  property clear from the name, the top and bottom words and the scope line; are any cards the wrong kind,
  near-duplicates or implausible; and what is the verdict, with card ids.
- I checked 19 values or source dates on the web (listed at the end).
- **How the game deals tiles matters.** On Hard, the next tile is drawn right next, by rank, to a tile already on the
  path (`spread: "close"` in `src/engine.js`). So every pair of neighbours in a category will be asked. If two
  neighbours' order depends on the day the numbers were read, the recipe chosen or the source used, Hard makes that
  pair a coin flip.

## Verdicts at a glance

| Category | Verdict | Main problem |
|---|---|---|
| kpopfollowers | Small fixes | No read date and no scope line; 2 close pairs |
| kpopviews | Small fixes | Name never says YouTube; no date; APT. is 13% higher here than in mvviews |
| landmarks | OK | Maracanã uses its opening year |
| lifespan | Small fixes | 5 cards are typical or out of date, not the oldest known |
| melting | OK | Beeswax's melting range covers potassium's value |
| mvviews | **Needs rework** | Three snapshots 8 months apart; 43 of 73 cards are from March 2026 |
| nbapoints | Small fixes | Active players read on different days during the season |
| networth | OK | Three Forbes lists, which the scope already says |
| olympics | Small fix | Germany leaves out East and West Germany, not said before the answer |
| pokemon | OK | Optional scope: "total of the six base stats" |
| population | Small fixes | 8 cities on 5 different boundaries |
| pregnancy | Small fixes | Human counted from the last period; marsupials' pouch time; 15 close pairs |
| preptime | **Needs rework** | No standard value: each number is one recipe's choice |
| price | Small fixes | Prices from 1937 to 2026, not adjusted and not said; Golden Gate Bridge |
| rivers | Small fixes | 20 close pairs, closer than sources agree; Chao Phraya is the main stem only |
| songs | OK | |
| space | OK | |
| speed | Small fixes | Property is "Top speed", but about 18 cards are usual, cruising, average or fixed speeds |
| stadiums | OK | Name says stadium, but 22 of 60 are theatres and halls |
| streams | Small fixes | No date in the scope; Calm Down version unclear |
| sugar | OK | |
| temperature | OK | |
| tennisprize | Small fixes | Not adjusted for inflation and not said; active players' totals move in January |
| tours | Small fix | Not adjusted for inflation and not said; one figure to re-check |
| transfers | Small fixes | 5 women's transfers not marked as such; not adjusted and not said |
| videogames | OK | |
| water | **Needs rework** | Per kg, per item, per litre and per lifetime mixed; three source vintages flip the order |
| weight | OK | |
| worldcupgoals | OK | |
| ytsubs | Small fixes | 17 counts from Wikipedia infoboxes, some as old as March 2026; 20 close pairs |

Totals: 3 need rework, 15 need small fixes, 12 are OK.

## The most common problems

1. **Numbers read months apart in categories that move** (mvviews, ytsubs, nbapoints, both K-pop decks, streams,
   tennisprize). The worst case: APT. is 2.39B in mvviews (German Wikipedia's list dated 18 Mar 2026) and 2.75B in
   kpopviews.
2. **Two bases inside one category** (water, preptime, population's cities, lifespan, pregnancy, speed's property
   name). The details usually state the basis honestly ("A 250 ml cup", "the whole province", "record in captivity"),
   but a player still can't compare one basis with another.
3. **Money from different decades, with no line saying it isn't adjusted** (price, tours, transfers, tennisprize).
   Each of these decks is consistent within itself (all nominal; for tours I spot-checked 12 cards against the list,
   and all use the "actual gross" column, not the adjusted one). They only need a scope line, plus one card swapped in
   price.
4. **Close pairs on Hard.** Adjacent pairs within 2% of each other: mvviews 45, nbapoints 25, tennisprize 23,
   rivers 20, ytsubs 20, tours 17, pregnancy 15, water 10, melting 10, transfers 8, olympics 7. Exact counts are
   fine: medals, goals, base stats, melting points of elements, finished tours, retired players. The pairs to thin
   are where the noise in the data, or the spread of read dates, is bigger than the gap: mvviews, ytsubs, active NBA
   and tennis players, pregnancy, rivers, water, and transfer fees converted from pounds.
5. **No scope line where a player needs the platform, date or basis**: kpopviews, kpopfollowers, mvviews, streams,
   ytsubs, lifespan, pregnancy, population, price, tours, transfers, tennisprize.

---

## kpopfollowers (K-pop stars on Instagram)

**Verdict: Small fixes.**

1. **Measure.** One measure: the followers of one Instagram account. But no read date is recorded: 38 cards cite the
   live profile page, and 2 (kpopfollowers-1 Lisa, -2 Jennie) cite the list of 1 Nov 2026. Group accounts sit beside
   their own members (Blackpink -8, BTS -4, Twice -15, Stray Kids -12, Seventeen -23, aespa -22, Red Velvet -31,
   NewJeans -29). That is fair, because each card is one account, and it makes good surprises (Lisa 105M against
   Blackpink 57.5M).
2. **Sizes in the text.** None.
3. **Clarity.** No scope line. Proposed: **"Instagram, November 2026"**.
4. **Close pairs read at unknown dates.** Rosé -3 (82.7M) and BTS -4 (82.0M) are 0.8% apart; Stray Kids -12 (33.7M)
   and IU -13 (33.4M) are 0.9% apart. Hard will deal both pairs.
5. **Fixes.** Record one read date for all 40 cards and re-read the four close-pair cards on that day. Add the scope
   line. Optionally, say "official group account" in the 8 group details.

## kpopviews (K-pop music videos)

**Verdict: Small fixes.**

1. **Measure.** One measure: views of the official video on YouTube, all 60 read from the live watch pages. The read
   date isn't recorded.
2. **Sizes in the text.** None. The detail gives artist and year, which is fine.
3. **Clarity.** The name "K-pop music videos" and the property "Views" never say YouTube. Proposed scope:
   **"YouTube views, November 2026"**.
4. **Same video, different number.** Four videos are also in mvviews with different counts: APT. is 2.75B here
   (kpopviews-2) and 2.39B there (mvviews-56); Gangnam Style is 6.12B against 6.05B. Close pairs: Bubble Pop! -49 and
   Sorry, Sorry -48 (1.5%); Bang Bang Bang -20 and Lovesick Girls -19 (1.4%).
5. **Fixes.** Add the scope line and record the read date. Read the 4 shared videos once (APT., Gangnam Style,
   Dynamite, Kill This Love) and use the same counts in both decks.

## landmarks (Landmarks by year)

**Verdict: OK.**

1. **Measure.** One measure: the year a landmark was finished. Two cards use the opening year instead:
   - **Maracanã -32** is 1950, the opening match; it was fully finished in 1965 (NOTES.md). At 1965 it would move past
     Tokyo Tower (1958) and Cairo Tower (1961), but 1965 is already Gateway Arch -35.
   - **Burj Khalifa -49** is 2010, the opening; it was finished in October 2009. Nothing else is at 2009, so this
     changes no order.
2. **Sizes in the text.** None.
3. **Clarity.** Clear; no scope line needed.
4. **Fixes.** None needed. Keeping Maracanã at 1950 is a judgement call, since that's the year people know; the
   alternative is to swap it for another landmark.
5. **Region.** The Indian landmarks are rated 3 outside India, as they should be.

## lifespan (Lifespan, oldest known)

**Verdict: Small fixes (5 cards on a different basis).**

1. **Measure.** The deck's measure is the oldest known individual, wild or kept. Most cards follow it. These don't,
   and the first three flip the order against the zoo records beside them:
   - **Capybara -10**: 10 years, "in the wild". AnAge's record is 15.1 years in captivity, which puts it above
     Guinea pig -8 (14.9).
   - **Axolotl -14**: 15 years. AnAge's record is 21 years in captivity, which puts it above Periodical cicada -16
     (17), Eurasian otter -17 (18) and European robin -18 (19), and level with Red fox -20 (21).
   - **Western gorilla -34**: 60 years (AnAge). Fatou at Berlin Zoo turned 69 in April 2026 and is the oldest gorilla
     on record. That puts it above African elephant -35 (65) and level with Common raven -36 (69), so one of the two
     needs a different number or a different card.
   - **Laysan albatross -37**: 74 is Wisdom's age in 2025, and it rises every year she lives. Pin the year or pick a
     record that has ended.
   - **Olm -41**: 102 is a model's prediction (AnAge), not an animal anyone observed.
   - Brown rat -3 (3 years) is the page's "up to", not a record (AnAge has about 3.8). Low priority.
   - Common sunflower -1, Carrot -2, Stag beetle -7, Giant Pacific octopus -5 and Periodical cicada -16 are fixed life
     cycles rather than records. They still fit "Lives up to".
2. **Sizes in the text.** The details state the basis ("record in captivity", "record from the wild"). That's
   honest, but it can't help a player compare a wild figure with a zoo record.
3. **Clarity.** Proposed scope: **"Oldest known, wild or kept"**.
4. **Close pairs.** Guinea pig -8 (14.9) and Axolotl -14 (15). This goes away once the axolotl is at 21.

## melting (Melting point)

**Verdict: OK.**

1. **Measure.** One measure: °C at normal pressure, for elements and everyday substances.
2. **Sizes in the text.** None.
3. **Clarity.** Clear.
4. **One pair to change.** Beeswax -43 (63) is the middle of a 62 to 64 °C range, and its range covers Potassium -44
   (63.5), so Hard turns that pair into a coin flip. Swap one of them. The other close pairs are exact constants, so
   they're fine.

## mvviews (Music videos on YouTube)

**Verdict: Needs rework (one fresh read, all on one date).**

1. **Measure.** One measure, YouTube views of one video, but from three snapshots:
   - **43 cards (mvviews-18 to -60)** come from German Wikipedia's list, dated "Stand: 18. März 2026".
   - **17 cards (-1 to -17)** come from English Wikipedia's list, "as of August 30, 2026".
   - **13 cards (-61 to -73)** come from Wayback captures dated 8 Sep to 10 Nov 2026.

   Fast-rising videos come out wrong. APT. -56 is 2.39B here (March) but 2.75B in kpopviews-2. At 2.75B it would sit
   above about a dozen cards it is now placed below, from November Rain -55 up to Starboy -43.
2. **Sizes in the text.** None.
3. **Clarity.** The name says YouTube. Once the deck is re-read, add the scope **"YouTube views, November 2026"**.
4. **Close pairs.** 45 adjacent pairs are within 2%. The German list rounds to 0.01B, so many neighbours differ by a
   single rounding step: Take On Me 2.37B, Nunca Es Suficiente 2.38B, APT. 2.39B, November Rain 2.41B; and Mayores,
   Rude, All of Me, Numb, Alone and All About That Bass, all between 2.64B and 2.70B.
5. **Fixes.**
   - Re-read all 73 on one date, from one source, and keep the full counts.
   - Thin the 2.2B to 4.4B band so neighbours differ by at least 3%. The deck can lose up to 28 cards and still have
     45.
   - Use the same counts as kpopviews for the 4 videos they share.

## nbapoints (NBA career points)

**Verdict: Small fixes (freeze the active players at one date).**

1. **Measure.** One measure, regular-season career points, and the scope says so. But the active players were read on
   different days while the 2026–27 season was being played:
   - 8 come from Wayback captures dated 20 to 28 Oct: Wembanyama -59, Hachimura -58, Adams -52, Gobert -45,
     Siakam -42, Embiid -40, Dončić -37 and Jokić -34.
   - The rest come from the scoring-leaders list, read about 8 Nov: LeBron -1, Durant -5, Harden -9, Westbrook -12,
     Curry -14 and Giannis -27.

   NOTES.md already records that Curry -14 was 168 points behind Olajuwon -13 on 8 Nov and would pass him within
   weeks. Embiid -40 and Ginóbili -39, Siakam -42 and Divac -41, Jokić -34 and Isiah Thomas -33, and Durant -5 and
   Kobe -4 all cross during this season. Hard deals exactly these neighbour pairs.
2. **Sizes in the text.** None.
3. **Clarity.** Change the scope to **"Regular season, to the end of 2025–26"** and read every active player's total at
   that point, from one source (basketball-reference's season totals). The deck then stays true until the next
   refresh, and a fan can check it.
4. **Values.** Nothing implausible.

## networth (Net worth)

**Verdict: OK.**

1. **Measure.** One measure: Forbes net-worth estimates, from three Forbes lists:
   - the June 2025 self-made women list, for the seven cards under $1B (networth-1 to -7);
   - the March 2026 billionaires list;
   - June 2026 for the footballers. I confirmed Messi -9 ($1.1B) and Ronaldo -10 ($1.2B) are Forbes figures.

   The scope already says "Forbes estimates, 2025 and 2026", and the three groups barely overlap, so mixing them
   flips no neighbours.
2. **Sizes in the text.** None.
3. **Clarity.** The scope line is fine.
4. **Optional.** Record which Forbes list each card uses (in a `calc` field), so a refresh replaces like with like.
   Zuckerberg -57 ($222B) and Bezos -61 ($224B) are 0.9% apart. That's right for the March list, but in Forbes's
   live rankings they swap places often.

## olympics (All-time Olympic medals)

**Verdict: Small fix (one detail, one scope line).**

1. **Measure.** One measure: all-time medals, Summer and Winter together. All 70 come from one pinned revision, and
   11 totals I re-checked against it all match.
2. **Germany.** **Germany -4 (980)** counts only its own team: the table lists East Germany, West Germany and the
   United Team of Germany separately. A player who counts them in, as the card's own fact says ("nearly doubles"),
   would put Germany second, above Great Britain -2 (1,025) and France -3 (985). The detail is shown before the
   answer, so say it there: "Central European country; East and West Germany count separately".
3. **Clarity.** Proposed scope: **"Summer and Winter Games, each team's own medals"**.
4. **Close pairs.** The 7 close pairs are exact counts, which is fine.

## pokemon (Pokémon base stats)

**Verdict: OK (optional scope).**

1. **Measure.** One measure, the base stat total, with exact numbers. Forms are named where they matter (Wishiwashi
   Solo Form -1, Zacian Hero of Many Battles -60).
2. **Sizes in the text.** None.
3. **Clarity.** "Base stats" can read as a single stat. Proposed scope: **"Total of the six base stats, latest
   games"**. Totals changed in Generation 6 for Pikachu, Butterfree, Clefairy and others, and the cards use today's
   totals.
4. **Close pairs.** Exact numbers, so they're fine.

## population (Population)

**Verdict: Small fixes (the 8 city cards).**

1. **Measure.** Countries, territories and islands are one measure: the people who live there. The 8 cities use
   5 different boundaries:
   - **City proper:** Paris -27, Buenos Aires -29, Cairo -36, São Paulo -37.
   - **Prefecture:** Tokyo -38, which is Tokyo Metropolis.
   - **Whole province:** Istanbul -39.
   - **Whole municipality, much of it rural:** Shanghai -41.
   - **Whole emirate:** Dubai -31.

   A player can't compare Paris's 105 km² city proper with Shanghai's 6,300 km² municipality, and most people think of
   Paris as its 11 to 12 million metro.
2. **Sizes in the text.** The details carry the boundary: "the city itself", "city limits only", "the whole
   province", "the whole emirate", "the whole Chinese municipality".
3. **Clarity.** Proposed scope: **"Latest census or official estimate"**.
4. **Census years.** They range from 2020 to 2025, but no adjacent pair is within 2%, so the spread changes no order.
5. **Fix.** Either drop the 8 cities (52 cards remain), or put every city on one standard, such as the UN's
   urban-agglomeration figures, with "metro area" in each detail.

## pregnancy (Pregnancy length)

**Verdict: Small fixes.**

1. **Measure.** One source (AnAge), one number per species. Two cards slip off the basis:
   - **Human -39 (280 days)** is counted from the last period, about two weeks before conception. The animal figures
     run from mating. From conception a human pregnancy is about 266 days, which is below Cow -38 (277) and
     American bison -37 (274).
   - **Marsupials.** Virginia opossum -1 (12) and Red kangaroo -6 (33) carry their young in a pouch for months after
     birth, and the property "Carries young for" invites counting that time.
2. **Sizes in the text.** None.
3. **Clarity.** Proposed scope: **"From mating to birth"**. It settles both slips without renaming the property.
4. **Close pairs.** 15 adjacent pairs are within 2%, although each species varies by more than that (by breed and
   population):
   - Reindeer -31 (228) and Chimpanzee -32 (229).
   - Lion -18 (109), Spotted hyena -19 (110) and Chinchilla -20 (111).
   - Pig -21 (115) and Egyptian fruit bat -22 (116).
   - Common marmoset -24 (144), Indian flying fox -25 (145) and Sheep -26 (146).
   - Bison -37 (274), Cow -38 (277) and Human -39 (280).
   - Horse -41 (337), Humpback whale -42 (342), Alpaca -43 (345) and Blue whale -44 (350).
   - Gray wolf -10 (62) and Raccoon -11 (63).
5. **Fixes.**
   - Add the scope line.
   - Set Human to 266, with a fact saying doctors count 280 from the last period. Or keep 280 and say "counted from
     the last period" in the detail.
   - Drop one card from each close group so neighbours differ by about 5%, and add species in empty ranges, such as
     between 165 and 228 days.

## preptime (Total time to make)

**Verdict: Needs rework (the values depend on which recipe was picked).**

1. **Measure.** There is no standard value. Each card is one named recipe, and mainstream recipes for the same dish
   differ by 2 to 10 times:
   - **Tonkotsu ramen -31**: 310 minutes, from a pressure-cooker recipe (5 h 10 min). A classic tonkotsu broth simmers
     for 12 hours or more.
   - **Risotto alla milanese -32**: 330 minutes, only because it starts by making the broth. Meanwhile Miso soup -8
     (15 minutes) uses quick dashi and Pad Thai -11 (30 minutes) uses bought noodles.
   - **Croissants -30**: 270 minutes. Most recipes take one to three days, with rests overnight.
   - **Tiramisu -25**: 166 minutes. Many recipes chill it overnight.
   - **Fermented foods** run as long as the cook chooses: Kimchi -48 (1,920 minutes, 32 hours), Limoncello -52
     (about 4.5 days; others steep it 2 to 6 weeks), and Hot sauce -56, Sauerkraut -57, Kombucha -58, Preserved
     lemons -59 and Umeboshi -60 (1 to 6 weeks each). Their order among themselves is arbitrary.
2. **Sizes in the text.** The details carry the basis: "dough risen at home", "broth from scratch", "starting from
   homemade broth", "soaked overnight", "marinated overnight".
3. **Clarity.** The scope "Waiting time included" is clear, but it can't make the numbers standard.
4. **Options.**
   - Retire the category.
   - Or rebuild it on times set by a rule or by the product itself, spaced well apart: minimum ageing fixed by law
     (Champagne 15 months, Parmigiano Reggiano 12 months, Scotch whisky 3 years, Cognac VS 2 years, traditional
     balsamic vinegar of Modena 12 years), plus the cooking time printed on a packet (instant noodles, 3 minutes).
   - If it stays as it is, at least remove the dishes whose common recipes differ by more than twofold from their
     neighbours.
5. **Region.** **Scones -10** are "made with lemonade". In Australia lemonade is a clear fizzy soda; elsewhere
   players picture lemon juice, and the dish is little known outside Australia.

## price (Price)

**Verdict: Small fixes.**

1. **Measure.** US dollars, but prices from 1937 to 2026 sit side by side, unadjusted, and nothing says so.
   - **Golden Gate Bridge price-v2-9** is $35M, its cost in 1937 (roughly $800M in today's money), so it shows as
     cheaper than Apex the stegosaurus price-41 ($44.6M in 2024).
   - Other old prices: Codex Leicester price-40 (1994), Magna Carta copy price-v2-8 (2007), Instagram price-v2-10
     (2012), Large Hadron Collider price-56 (budget to about 2008), International Space Station price-60 (costs to
     2010), Three Gorges Dam price-59, Airbus airliner price-44 (2018 list price) and Boeing Dreamliner price-47 (2019
     list price).
2. **Sizes in the text.** Different kinds of price, each stated in the detail:
   - monthly plans: price-v2-1 iCloud, price-7 Netflix, price-9 Spotify, price-10 ChatGPT Plus;
   - a fee per night: price-12 Bhutan;
   - the cheapest seat (price-v2-2 Olympics) against the best seat (price-v2-4 World Cup final).

   These are far enough apart that no order flips; this is a note, not a fix.
3. **Clarity.** Proposed scope: **"US dollars at the time, not adjusted for inflation"**.
4. **Fixes.** Add the scope line. Swap the Golden Gate Bridge for something built recently, and consider doing the
   same for Codex Leicester.
5. **Region.** price-v2-1 iCloud, price-6 Big Mac, price-7 Netflix, price-8 cinema ticket and price-9 Spotify are
   US prices for products sold worldwide. They're labelled as US prices, but a player in India pays a fraction of
   that for Spotify, so their gut is wrong for a reason unrelated to the product.

## rivers (River length)

**Verdict: Small fixes.**

1. **Measure.** Mostly Wikipedia's list figures, each from the farthest source; the labels name combined systems
   ("Mississippi–Missouri", "Ob–Irtysh", "Murray–Darling"). The exception is **Chao Phraya -58 (372 km)**, which is the
   main stem only. Its own fact gives about 1,112 km from the Nan River's source.
2. **Sizes in the text.** None.
3. **Clarity.** Proposed scope: **"Whole river system, from the farthest source"**.
4. **Close pairs.** 20 adjacent pairs are within 2%, while sources often disagree by 5 to 10%:
   - Mississippi–Missouri -4 (6,275) and Yangtze -3 (6,300), 0.4% apart.
   - Volga -16 (3,645) and Murray–Darling -15 (3,672).
   - Fraser -41 (1,368) and Yamuna -40 (1,376).
   - Volta -37 (1,600) and Uruguay -36 (1,610).
   - Mekong -12 (4,350), Lena -11 (4,400) and Amur–Argun -10 (4,444).

   Nile -1 against Amazon -2 is the famous dispute: a Brazilian study puts the Amazon at 6,992 km, longer than the
   Nile. The cards follow Wikipedia's list.
5. **Fixes.** Thin the closest pairs listed above. Mention the Nile and Amazon dispute in a fact. Use Chao Phraya's
   system length, or drop the card.
6. **Minor.** Some details give away the order within the deck: Severn -60 "Britain's longest river" against Thames
   -61, Shannon -59, Loire -46, Vistula -45, Volga -16 and Yangtze -3. It isn't unfair, but it makes those pairs
   trivial.

## songs (Hit songs by year)

**Verdict: OK.**

One measure: the year of first release, with the edge cases noted in NOTES.md (Bésame Mucho, Hound Dog, Tennessee
Waltz). Nothing smuggled in, clear without a scope line, and no implausible values.

## space (Size of planets and stars)

**Verdict: OK.**

1. **Measure.** One measure: the width (diameter) of each object.
2. **Optional tidy-ups.** Neither changes any order:
   - James Webb Space Telescope -60 uses its mirror (6.5 m), though its sunshield is about 14 m wide, while Hubble -56
     uses its body.
   - Arrokoth -43 uses its middle axis (19.9 km), while the other lumpy bodies use a mean diameter.
3. **Close pairs.** Oberon -21 and Rhea -20 are 0.3% apart, but both are measured values, so that's fine.

## speed (Speed)

**Verdict: Small fixes (the property name).**

1. **Measure.** The property is "Top speed", but about 18 cards are something else:
   - **Usual or cruising speeds:** Galápagos tortoise -5, Malaria mosquito -6, Person walking -9, Dragonfly -12,
     Tsunami -38, Airliner cruising -39 and Concorde -43.
   - **Average orbital speeds:** Moon -45, Jupiter -51, Mars -53, Earth -54, Mercury -55 and Sun around the galaxy
     -58.
   - **Fixed speeds:** sound in air -40, in water -46 and in steel -48, Earth's spin -42, and light -60.

   The details already say which speed each card is, so the cards are honest; only the property name is wrong.
2. **Sizes in the text.** The basis words are there ("usual walking pace", "at cruising speed", "average speed along
   its orbit"), and that's correct.
3. **Fix.** Rename the property to **"Speed"** and keep the top and bottom words (Fastest, Slowest).
4. **One source to check.** Sloth -7 (2.16 km/h) is the top of the 1.6 to 2.16 km/h climbing range on its source
   page, which also says sloths flee at 4.5 m a minute (0.27 km/h). The page disagrees with itself eightfold.
   Bumblebee -18 (54 km/h) is the page's "up to" ground speed while foraging, which matches the detail.

## stadiums (Stadium capacity)

**Verdict: OK (rename optional).**

1. **Measure.** One measure: seats. Indianapolis -1 counts permanent seats, and MSG -30 is "set up for basketball".
2. **Clarity.** The property "Seats" is right, but the name "Stadium capacity" doesn't fit 22 cards that are
   theatres, opera houses and concert halls (Wigmore Hall to Radio City), plus about 11 arenas, courts and open-air
   venues. The deck is also in the football pack. Rename it to "Venue capacity", or move the theatres out.
3. **Values.** Nothing implausible beyond the approximate figures already noted in NOTES.md.

## streams (Spotify streams)

**Verdict: Small fixes.**

1. **Measure.** One measure: Spotify streams of one recording. There are three sources: 47 cards from kworb's live
   pages, 12 from Wikipedia's live list with no revision pinned, and 4 from a pinned revision. Today's Wikipedia list
   (as of 24 Nov 2026) keeps the order of all 16 cards I compared against it, so I found no flips.
2. **Calm Down -18.** The detail names Rema's 2022 original, but NOTES.md says the number may be the remix with
   Selena Gomez. They are separate tracks on Spotify, so check which one it is and name that version.
3. **Clarity.** Proposed scope: **"Spotify, November 2026"**.
4. **Close pairs read from different sources.** Seven -60 and Smells Like Teen Spirit -10 (0.7%); Bohemian Rhapsody
   -9 and Billie Jean -59 (1.3%); Someone You Loved -57 and One Dance -4 (1.3%). Their order holds today, but they
   should be read on one date.

## sugar (Sugar)

**Verdict: OK.**

Drinks are per 100 ml (five are converted from USDA's per-100 g figures, which raises them 2 to 5%), and they sit
beside foods per 100 g.
The scope says so, and no adjacent pair is close enough to flip (none within 2%). Products that vary by brand or
country (barbecue sauce -42 is one US brand; ketchup; corn flakes) can differ by up to about 20% elsewhere. That's
acceptable. No serving sizes appear anywhere in the text.

## temperature (Temperature)

**Verdict: OK.**

One unit, °C. The cards mix averages, records and peaks (Pluto average, Mercury by day, Venus average), and each
detail says which. 10 cards repeat melting points from the melting deck, with matching rounded values.

## tennisprize (Tennis career prize money)

**Verdict: Small fixes.**

1. **Measure.** One measure: ATP or WTA career prize money, singles and doubles, nominal. Rod Laver -37 ($1.6M)
   against Jannik Sinner -5 ($70.7M) is fine as long as players know it isn't adjusted.
2. **Clarity.** Proposed scope: **"Singles and doubles, to the end of 2026, not adjusted for inflation"**.
3. **Active players move in January** (Australian Open prize money). These pairs with retired players will flip:
   Zheng Qinwen -69 and McEnroe -24 (1.1%), Haddad Maia -70 and Ríos -25 (1.6%), Gauff -65 and Wozniacki -53 (1.0%),
   Tsitsipas -10 and Halep -57 (1.0%), Ons Jabeur -67 and Safin -22 (0.5%). Freeze them at the end of 2026, as the
   scope says, and refresh once a year.

## tours (Concert tours)

**Verdict: Small fix (scope line).**

1. **Measure.** One measure, nominal gross. I checked against the pinned list that the cards use the "actual gross"
   column: The Joshua Tree Tour is $56M actual against $159M adjusted, Bad World Tour $125M against $325M, and Voodoo
   Lounge $320M against $676M.
2. **Clarity.** Proposed scope: **"Ticket sales at the time, not adjusted for inflation"**.
3. **Re-check two cards.**
   - **Steel Wheels/Urban Jungle -42** shows $175M, but the list's 1980s table gives $98M for Steel Wheels alone
     ($254.5M adjusted). $175M is neither of those, so make sure the label and the figure cover the same tour legs.
   - **After Hours til Dawn -2** ($1.3B) ended in November 2026, so its final figure may still change. The same
     applies to any 2025–26 tour still reporting.

## transfers (Football transfer fees)

**Verdict: Small fixes.**

1. **Measure.** One measure: the fee in euros as reported at the time, not adjusted. But **5 women's transfers** sit
   among the men's without the detail saying so: Domingues -58, Pernille Harder -59, Barbra Banda -60, Naomi
   Girma -61 and Olivia Smith -62. Harder's detail, "Danish forward, from Wolfsburg, 2020", reads like a men's deal.
   Their fees are 100 times smaller.
2. **Clarity.** Proposed scope: **"Fee at the time, in euros, not adjusted for inflation"**.
3. **Close pairs.** Where a fee was converted from pounds, add-ons and the exchange rate move it by more than the gap
   to its neighbour:
   - Declan Rice -44 (€116.5M), Jack Grealish -45 (€117.7M), Antoine Griezmann -20 (€120M) and Enzo Fernández -39
     (€121M).
   - Elliot Anderson -43 and Morgan Rogers -42.
   - Alexander Isak -41 and Enzo Fernández -40.

   Rice's fee, for example, is £100M or £105M depending on whether the add-ons count.
4. **Fixes.** Put "women's game" in the 5 details, or move those cards to a women's theme. Add the scope line. Thin
   the pound-converted close pairs.

## videogames (Video games by year)

**Verdict: OK.**

One measure: the year of first release anywhere. Minecraft -36 is the first public version, and its detail says so.
Clear, consistent, and nothing smuggled in.

## water (Water footprint)

**Verdict: Needs rework.** The basis is mixed on purpose (NOTES.md: "the path mixes bases on purpose"), and that is
exactly what the owner now wants removed.

1. **Measure.** Four bases:
   - **46 cards are per kg.**
   - **10 are per item:** sheet of paper -19, cup of tea -16, beer -17, wine -18, cup of coffee -15, hen's egg -4,
     pizza -23, beef burger -22, cotton T-shirt -20, and blue jeans -21.
   - **3 are per litre of fuel:** -57, -58 and -59.
   - **1 counts a lifetime of use:** the jeans card includes washing at home, which no other card counts.

   The sources come from three periods:
   - 28 cards cite Wikipedia's "Water footprint" page (Mekonnen and Hoekstra).
   - 18 cite Hoekstra's 2010 article (older summary figures).
   - 11 cite Wikipedia's "Virtual water" page, which reproduces Chapagain and Hoekstra's 2004-era figures from a 2007
     book.

   Mixing the periods flips orders:
   - **Lamb -38** (6,000, from 2010) is 12 L above **Pork -3** (5,988, Mekonnen and Hoekstra). In Mekonnen and
     Hoekstra's own figures, sheep meat is about 10,400, far above pork.
   - **Goat meat -37** (4,000) is below **Chicken meat -2** (4,325). In Mekonnen and Hoekstra's figures, goat is
     about 5,500, above chicken.
   - **Wheat -40** (1,334, the 2004-era table) is below **Wheat bread -7** (1,608, Mekonnen and Hoekstra). In their
     figures, wheat grain is about 1,830, above the bread made from it.
2. **Near-duplicates.**
   - **Rice, 3 cards:** Rice -8 (3,400), Rice in the husk -54 and Brown rice -53. The Water footprint page's own rice
     figure is 2,497.
   - **Sugar, 3 cards:** cane sugar -26, beet sugar -41 and cane stalks -56.
   - **Cotton, 4 cards:** T-shirt -20, fibre -48, seed -55 and jeans -21.
   - **Coffee, 2 cards:** a cup -15 and roasted beans -42.
3. **Sizes in the text.** "A 250 ml cup", "A 125 ml glass", "A 60-gram egg", "A pizza weighing 725 g", "A shirt
   weighing 250 g", "A litre of fuel", "A pair, over their whole life", "A burger with 150 g of beef".
4. **Fix.**
   - Use the scope **"Per kg"** and take every value from one study: Mekonnen and Hoekstra, the figures on Wikipedia's
     Water footprint page and waterfootprint.org.
   - Convert the per-item cards using their stated weights: egg about 3,300 L/kg (which matches the study), A4 paper
     about 2,000, T-shirt about 10,800 and pizza about 1,650.
   - Keep drinks only if the scope says "per kg or litre": tea 120, beer 300, wine 960 and coffee about 1,100 L per
     litre.
   - Drop the jeans, the burger and the three fuels, or give the fuels their own category.
   - Keep one card each for rice, sugar, cotton and coffee.
   - That leaves about 47 cards; refill to about 60 from the same study.

## weight (Weight)

**Verdict: OK.**

Each detail names the exact state of the object: average adult male, heaviest allowed, empty, full at take-off,
steelwork only. Blue whale -48 is the heaviest ever weighed, while the other animals are averages, but that changes
no order. No two neighbours are within 2%.

## worldcupgoals (Men's World Cup goals)

**Verdict: OK.**

One measure: all-time goals at the finals, from one pinned revision, including 2026. Germany -2 counts West Germany,
and the detail says so; this follows FIFA's convention. It is the opposite of the Olympics deck, but each deck is
consistent and tells the player.

## ytsubs (YouTube subscribers)

**Verdict: Small fixes.**

1. **Measure.** One measure, subscribers to one channel, but read at different dates:
   - 31 cards come from Wikipedia's list of November 2026.
   - 18 come from Wayback captures, 6 Oct to 1 Nov.
   - **17 come from the infobox of each channel's own Wikipedia article**, and those counts carry their own "last
     updated" dates. I checked three: Khaby Lame -60, 12 March 2026; Da7ee7 -66, 11 May 2026; Kurzgesagt -54,
     5 October 2026. The 17 are ytsubs-50 to -63, -65, -66 and -67.
2. **Sizes in the text.** None.
3. **Clarity.** Proposed scope: **"YouTube, November 2026"**.
4. **Close pairs.** 20 adjacent pairs are within 2%, many of them from different sources and dates:
   - Dua Lipa -45 (25.5M) and Kurzgesagt -54 (25.6M).
   - Selena Gomez -39, FIFA -38 and Mr Bean -37 (35.8M to 36.1M).
   - Katy Perry -33 and Kimberly Loaiza -32.
   - Adele -41 and Netflix -40.
   - Khan Academy -62 and Mark Angel Comedy -61.
   - Troye Sivan -63 and Madonna -48.
5. **Fixes.** Re-read all 66 on one date and add the scope line. Drop or space out pairs closer than 2%.

---

## Wording a player elsewhere can't picture

- **preptime-10 Scones**, "made with lemonade" (Australian lemonade; see above).
- **US-only prices for global products**: price-v2-1, price-6, price-7, price-8, price-9 (see price).
- Everything else that is local says where it's from, in words anyone can place: Tata Nano, Routemaster bus, Golden
  syrup, Maaza, Crucible Theatre, Har Pal Geo, Sony TV, the Indian landmarks and the Hindi film songs. Those cards are
  rated 3 outside their region, as they should be.

## Sources checked on the web (26 Nov 2026)

- German Wikipedia, list of most-viewed YouTube videos, revision 271010680: counts dated "Stand: 18. März 2026" (APT.
  2.39B) — https://de.wikipedia.org/w/index.php?title=Liste_der_meistaufgerufenen_YouTube-Videos&oldid=271010680
- English Wikipedia, same list, revision 1383147502: "As of August 30, 2026" —
  https://en.wikipedia.org/w/index.php?title=List_of_most-viewed_YouTube_videos&oldid=1383147502
- Spotify list, "As of 24 November 2026" (top-16 order unchanged) —
  https://en.wikipedia.org/wiki/List_of_most-streamed_songs_on_Spotify
- ytsubs infobox dates: Khaby Lame (12 Mar 2026), Ahmed El-Ghandour/Da7ee7 (11 May 2026), Kurzgesagt (5 Oct 2026) —
  https://en.wikipedia.org/w/index.php?title=Khaby_Lame&oldid=1369376840 ,
  https://en.wikipedia.org/w/index.php?title=Ahmed_El-Ghandour&oldid=1360175663 ,
  https://en.wikipedia.org/w/index.php?title=Kurzgesagt&oldid=1380173759
- Water footprint table (Mekonnen and Hoekstra; rice 2,497, bread 1,608) — https://en.wikipedia.org/wiki/Water_footprint
- Virtual water table (Craswell et al. 2007; wheat 1,334, sheep 6,143, goat 4,043, maize 909) —
  https://en.wikipedia.org/wiki/Virtual_water
- Mekonnen and Hoekstra: sheep about 10,400 and goat about 5,500 m³/t — https://ayhoekstra.nl/pubs/Mekonnen-Hoekstra-2010.pdf ;
  wheat about 1,830 m³/t — https://hess.copernicus.org/articles/15/1577/2011/index.html
- Fatou, oldest gorilla, 69 in April 2026 — https://en.wikipedia.org/wiki/Fatou_(gorilla) ,
  https://www.euronews.com/2026/04/14/oldest-gorilla-in-captivity-celebrates-69th-birthday-in-berlin-zoo
- AnAge: capybara 15.1 years in captivity; axolotl 21 years in captivity —
  https://genomics.senescence.info/species/entry.php?species=Hydrochoerus_hydrochaeris ,
  https://genomics.senescence.info/species/entry.php?species=Ambystoma_mexicanum
- Sloth speeds — https://en.wikipedia.org/wiki/Sloth ; bumblebee 54 km/h while foraging —
  https://en.wikipedia.org/wiki/Bumblebee
- Olympic table revision 1382981545 (11 totals match; Germany kept apart from GDR, FRG and EUA) —
  https://en.wikipedia.org/w/index.php?title=All-time_Olympic_Games_medal_table&oldid=1382981545
- Concert tours revision 1384600642 (actual against adjusted gross) —
  https://en.wikipedia.org/w/index.php?title=List_of_highest-grossing_concert_tours&oldid=1384600642
- Forbes: Messi $1.1B and Ronaldo $1.2B, June 2026 —
  https://www.billionaires.africa/2026/06/05/forbes-declares-messi-and-ronaldo-both-billionaires-in-2026/
- Tonkotsu recipe: 5 h 10 min with a pressure cooker — https://www.justonecookbook.com/easy-tonkotsu-ramen-recipe/
