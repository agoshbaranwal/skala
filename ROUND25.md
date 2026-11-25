# Round 25 (26 Nov 2026): content for where you are

## His tester's words (Christian, ESADE MBA, in Europe; 20 Nov 2026)

- "I think the gameplay is really nice. It reminds me on popular card game called hitster ... you can listen to short
  snippets of the track ... Would be awesome if you could add such interactive features too instead of 'just' sorting text"
- "Some nice categories are a bit hidden and some less interesting ones are very prominent on the start page"
- "a huge need for improvement ... is that the content is not regionalised ... It expects the player to be knowledgable eg
  about every product or every sport in the whole world ... if I sort drinks by coffeein, it doesn't make sense to ask me
  about very specific Indian or US beverages"
- "the information was not normalised ... the drinks had very different sizes ... Such information should be kept relative.
  Eg per 100ml instead of per bottle"

## His picks (one batch, then a mockup)

| Question | His answer |
|---|---|
| Before the 1 Dec post | **Per 100 ml / 100 g**, **swap local items**, **region-aware cards** (all three) |
| The home | **A: each region's four posters** (mockup) |
| More than text | **After launch, pictures first** (audio later, after reading Apple's and Deezer's preview terms) |

## What each became

| He picked | What it became | Held by |
|---|---|---|
| Per 100 ml / 100 g | **Caffeine** is drinks only, mg per 100 ml (50 drinks; no pills, chocolate or alcohol; 4 Starbucks drinks, not 15); **Sugar** g per 100 g or 100 ml (60); **Calories** kcal per 100 g (61). Each says so on its sheet ("Per 100 ml"); no tile names a serving size. Values from USDA FoodData Central (all 101 checked against USDA's own data), the Australian and Japanese national food tables and makers' labels | `round25`, the source checker |
| Swap local items | Price: 11 cards only one country knows (US postage stamp, Costco hot dog, Powerball, NYC subway, Peloton...) replaced by things known everywhere (a World Cup final ticket, a Ferrari, Messi's World Cup shirts, Instagram); the other 49 prices re-checked on their sources. Caffeine, Sugar and Calories rebuilt around brands and foods known in India, Europe and the US | `round25` |
| Region-aware cards | Every card (about 3,700) rated for India, Europe and the US/Canada (1 almost everyone, 2 many, 3 few). Each region keeps every category's own number of Easy, Medium and Hard tiles, filled with what that region knows best, so a category made for one country's fans still deals a full game anywhere. The region comes from the phone's time zone (as Bollywood and the cookie card already did); elsewhere, the worldwide ratings. Games two people share deal the tiles known everywhere: today's puzzle (from 30 Nov; past days keep their tiles), rooms and their World Tour stops, Rush with a friend's seed; a challenge replays the exact tiles anyway | `round25`, `rooms` (a player in Berlin and one in India), the engine tests |
| The home (pick A) | India: Movies, Sports, Music, Food. Europe, the US and everywhere else: World, Sports, Movies, Science (new posters: "Tallest, biggest, most people", "Speed, space, animals"). Your most-played topics still take over after three games. Inside a topic, what your region knows well comes first, what it knows more than others first of all (cricket in India, the NBA in the US, football clubs in Europe), then his 10 Nov order | `round25`, `subjects`, `round19` |

## Found and fixed on the way

| Found | Fix |
|---|---|
| A World Tour in a room between India and Europe went to different stops: the India-only categories aren't on a phone elsewhere (from before this round; every test player was in India until now) | A shared tour picks from the categories everyone has |
| The first caffeine rebuild leaned on Starbucks (15 of 50) and four alcoholic drinks, the only drinks with clean sources | Sent back: 4 Starbucks, no alcohol, drinks from the Australian and Japanese food tables |
| A card field (`as`) set from translations and read nowhere since comparison sentences went in Round 11 | Left out of the new cards |

## Shipped with it (the first fixes of his "biggest upgrade" session, 26-27 Nov)

| Found | Fix | Held by |
|---|---|---|
| His testers: Rush's card "used to change colours (red or green) based on whether it is right or wrong. That's not happening now." Since Round 20 the next pair comes 250 ms after a right answer, and the colour faded in over 200 ms | The colour is there at once, with Rank's tick or cross popping onto the card; the pace stays his (250 ms / 700 ms) | `round26`, planted mistakes at the session's end |
| A friend's Rush challenge dealt different pairs once solo games dealt by region (the friend's copy dealt the tiles known everywhere) | The link says which region its pairs were dealt for (rg); the friend gets the same pairs anywhere; older links keep the worldwide ratings they were made with | `rush`, `round26` (one link, the same first pair in Berlin, India and New York) |
| A World Tour played in a room between India and Europe went to different stops | (above) | `rooms` |

## Checks

| Check | Result |
|---|---|
| Every part in one run | 2,680 / 1, the one (the home's old order in a Round 11 check) updated |
| `round25` + `rooms` + `subjects` + `round19` + `contrast` + `coach` + `tabs` | 314 / 0 |
| `round26` + `ways` + `rush` + `links` | 87 / 0, then `round26` with the link check 4 / 0 |
| Planted mistakes for this round's parts | 5 of 5 caught (the full set runs at the end of his session, his instruction) |
| `npm test` | 111 / 0 (with the region tests) |
| Translations | 182 cards and 3 lines in 12 languages, translators then different second readers (109 fixes); 35 Price facts the same way (63 fixes) |

## Judgement calls to know

- Turkish coffee is the strongest drink in Caffeine (304 mg per 100 ml, from Australia's national table, made with sugar),
  above espresso (212, USDA). Both are sourced; sources disagree a lot on espresso (212 to 290).
- Four of the rebuilt categories' sources are pages built in the browser (USDA, some brand pages): the source checker
  can't read them, so USDA's values were checked against USDA's own data instead (101 of 101 match).
