# Skala Round 27: building categories for more of the world (shared brief for content writers)

Skala is a casual trivia game: players put tiles in order by a hidden number (height, price, year...). Rank: place tiles
on a line. Rush: two cards, tap the higher. Round 26 made categories for India and Europe; Round 27 (his pick, 26 Nov
2026) does the same for **more of Europe, Australia, the US and Canada, Brazil and Latin America, Japan, Korea and
Indonesia**, fills India's and Europe's gaps, and gives every card a fact.

Repo (read only for you): /Users/agosh/Game/rankup-viral. **Never edit anything under it.** Write ONLY to
`/private/tmp/claude-501/-Users-agosh-Game/413d90a3-408d-49fa-a774-b170d3aa91e1/scratchpad/r27/out/` (`decks/<id>.json`
for new categories, `patches/<task>.json` for changes to existing categories, `logs/<task>.md`). Do NOT use
claude-in-chrome or computer-use. WebFetch/WebSearch only. Use WebSearch sparingly (the quota is shared by many workers):
prefer WebFetch of Wikipedia pages, official statistics offices and official shop pages. Never put personal data in any
request.

## Read first

1. `/Users/agosh/Game/rankup-viral/decks/HOW-TO-WRITE-A-DECK.md` (label at most 34 characters, aim for 20 or fewer;
   detail at most 60; fact at most 80, no full stop at the end; values read from the source page in this session;
   sources we may use commercially; pleasant subjects; your own words; no other quiz's content).
2. A finished Round 26 deck of the same kind, to copy its shape: cities `decks/citiesde.json`, prices
   `decks/pricesde.json`, brands `decks/brandsde.json`, TV by year `decks/tvde.json`, grounds `decks/grounds.json`.
3. `decks/NOTES.md`, the Round 26 table (one basis per category, what each scope line says).

## A deck file (as in Round 26)

```json
{ "id": "citiesjp", "name": "Cities of Japan", "group": "World", "property": "Residents", "top": "Most",
  "bottom": "Fewest", "format": { "sig": 3 }, "scope": "Census 2020, city", "only": ["jp"], "daily": false,
  "added": "2026-11-27",
  "cards": [ { "id": "citiesjp-1", "label": "Yokohama", "detail": "Port city south of Tokyo", "value": 3777491,
               "known": 2, "kr": { "in": 3, "eu": 3, "us": 3, "jp": 1 },
               "source": "https://...", "fact": "Japan's first railway ran from here to Tokyo in 1872" } ] }
```

- `group`: World, Sport, Film and TV, Music, Food and drink, Nature and science, Everyday things, History, Celebrities,
  Games. `property`, `top`, `bottom`: reuse existing words where they fit ("Residents", "Price", "Founded", "First
  shown"; "Most"/"Fewest", "Most expensive"/"Cheapest", "Newest"/"Oldest").
- `daily: false` and `added: "2026-11-27"` on every new category made for some places.
- `scope`: one line (at most 40 characters) stating the basis: "Census 2020, city", "Shop price, Nov 2026",
  "Capacity, 2026", "First broadcast".
- `format`: years `{"kind": "year"}`; counts `{"sig": 3}`; metres `{"suffix": " m", "compactFrom": null}`; km
  `{"kind": "distance", "sig": 3}` (value in km); areas copy `decks/islands.json`; money `{"currency": "<code>",
  "sig": 3}` with the value in that currency's units. **Currencies for Round 27:** USD, CAD, AUD, BRL, MXN, ARS, JPY,
  KRW, IDR, EUR, GBP, CHF (the game formats each the local way; never convert between currencies).
- `only`: where the category shows. Codes: a country's two-letter ISO code in lower case (`us`, `ca`, `au`, `nz`, `br`,
  `mx`, `ar`, `co`, `cl`, `pe`, `jp`, `kr`, `id`, `fr`, `it`, `nl`, `at`, `ch`, `be`, `es`, `gb`, `ie`, `de`, `in`...),
  or a group: `eu` (Europe), `latam` (Spanish-speaking Latin America: Mexico, Central and South America except Brazil),
  `cricket`, `in`.
- `packs` (optional): `["football"]`, `["cricket"]`, `["bollywood"]`, `["kpop"]`.
- `gap` (optional): for numbers sources only know roughly, the smallest relative difference worth asking (e.g. 0.05).

Card fields: `id` (`<deck>-<n>`), `label`, `detail` (before the answer; never a hint of the number), `value`, `source`,
`fact` (every card has one, at most 80 characters, no full stop, a number in it only if it's not the answer), optional
`factSource`, optional `calc`.

**Familiarity (`known`, `kr`), on 1 (almost everyone) to 3 (few):**
- `known`: worldwide. A thing famous in one region only is 2 or 3 worldwide, never 1.
- `kr` always has `in` (India), `eu` (Europe), `us` (the US and Canada), **plus the region your task is for**, as a
  typical adult there (not a fan, not an expert): `au` (Australia and New Zealand), `br` (Brazil), `latam`
  (Spanish-speaking Latin America), `jp` (Japan), `kr` (South Korea), `id` (Indonesia), and for Europe's countries `de`,
  `gb`, `fr`, `es`, `it`, `nl` when your task names them. Example: Yokohama `{in 3, eu 3, us 3, jp 1}`; Pokémon
  `{in 1, eu 1, us 1, jp 1}`.
- A category made for one place needs **at least 20 tiles rated 1** for that place, so Easy has enough.

## The rules that make amounts comparable

- **One basis per category**, said in `scope`, the same for every card: one date for counts that move, one definition
  (city proper, or metro, never mixed), one unit, one currency, one year's prices (all read the same month).
- **No basis in a tile's detail.** Fix the category, not the detail.
- **No coin flips.** Two tiles within the measuring error: set `gap` or drop one.
- **Disputed numbers** (two good sources more than 5% apart): pick another item.
- **One tile per number** inside a category, unless the two tiles belong to different regions.
- Prices: real prices from the maker's or a big shop's own page (or an official tariff), the cheapest standard version,
  read this month; everyday things people of that country buy and know (a stamp, a bus ticket, a coffee, a newspaper, a
  football shirt, a car, a phone, a train fare, a museum ticket); never alcohol, tobacco or anything religious.

## Changes to existing categories (patches)

`patches/<task>.json`:

```json
{ "add": { "stadiums": [ { "label": "...", "detail": "...", "value": 0, "known": 3, "kr": { ... }, "source": "...",
                           "fact": "..." } ] },
  "change": { "duration-12": { "fact": "...", "factSource": "https://..." } } }
```

- `add`: new tiles for a category everyone has (no `id`: the merge numbers them), on that category's basis (read its
  `scope` and two existing cards first) and not already in it (check labels).
- `change`: fields to set on an existing card by id (for example a missing `fact`).

## Check your work

```bash
node /Users/agosh/Game/rankup-viral/scripts/check-decks.mjs /private/tmp/claude-501/-Users-agosh-Game/413d90a3-408d-49fa-a774-b170d3aa91e1/scratchpad/r27/out/decks/<id>.json --facts
```

Fix everything it reports, except complaints about the new currencies, `only` codes, `kr` keys, `scope`, `gap`, `added`
or `calc` (the game learns those in Round 27; say so in your log).

## Your log (`logs/<task>.md`, short)

What you built or changed (one line each), each category's range and basis, anything unsure. Your final reply: under 200
words per category: cards, range, basis, doubts.
