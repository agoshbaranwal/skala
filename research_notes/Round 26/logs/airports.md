# airports: Airports of Europe (new deck, Round 26, B3)

## What I did and why
- New deck, 70 tiles. `only: ["eu"]`, `daily: false`, group World, property Passengers, Busiest/Quietest, format `{"sig": 3}`.
- Scope: "Passengers in 2025, arriving and leaving".
- Every number comes from official statistics for the calendar year 2025:
  - **59 airports in the EU, Norway, Switzerland and Iceland:** Eurostat dataset avia_paoa, "passengers carried" (PAS_CRD), all flights, year 2025 (dataset updated 24 Nov 2026). Each `source` is that query for one airport.
  - **11 UK and Crown Dependency airports:** UK CAA annual airport data 2025, terminal passengers (Table 01; Isle of Man from Table 09, which lists the non-UK reporting airports).
- Both sources count people joining or leaving a flight at the airport. Neither counts passengers who stay on board in transit, so the basis matches. `calc` says which column was used.
- Cross-checks against the airports' own figures (Aena, the airports' pages, and the Wikipedia 2025 list with its source on each row): most are within 1%. Brussels is 2.6% off, Bergen 2.9%, Billund 1.4%, Innsbruck 1.5% and Salzburg 1.5%. None is more than 3% off. So `gap: 0.03`.
- This also fixes the rounded figures the research flagged. Eurostat gives exact counts for Düsseldorf (21,010,008) and Hamburg (14,770,495).
- Labels are what people call the airport ("London Heathrow", "Frankfurt"). The IATA code is in the detail.
- No Russian airports.
- `known` equals `kr.eu`, rated for a typical European adult: 22 rated 1, 31 rated 2 and 17 rated 3.
- Every fact was read this session on the airport's Wikipedia page (factSource). I left out crashes and other grim facts.

## Card ids
- New: airports-1 to airports-70. Changed: none. Removed: none.

## Left out
- **Would show the same number as a kept tile:**
  - Istanbul: 84.5M, like Heathrow (84,512,620 against 84,462,273)
  - Copenhagen: 32.4M, like Vienna
  - London Luton: 17.8M, like Geneva
  - Milan Bergamo: 16.9M, like Porto
  - Bucharest: 17M, like Edinburgh
  - Valencia: 11.8M, like Venice
  - Cologne Bonn and Heraklion: both 10M
- **No fact worth a tile:** Bornholm and Visby.

## Unsure
- Heathrow against Istanbul: by these sources Istanbul is ahead by 0.06%, but ACI and the Wikipedia list put Heathrow ahead. I dropped Istanbul, so the deck doesn't depend on that.
- UK values are terminal passengers. The CAA's total with transit is a little higher (Heathrow 84,481,178, and the Wikipedia list's 84,482,126 comes from ACI). The difference is under 0.1% for every UK tile in the deck.
- WebFetch read the Eurostat values from the JSON API. About 40 of them match the airports' own figures to within 3%: Svalbard, Kiruna, Rovaniemi, Innsbruck, Salzburg and Ljubljana by the airports' own tables, the larger airports by the Wikipedia 2025 list.
- The CAA tables are CSV files. They were read as text and not saved.
- Billund fell 22% in 2025. Its Wikipedia page confirms that (about 3.06M).
- Licences: Eurostat allows commercial reuse with credit ("Source: Eurostat"), and all of these airports are in EU or EFTA countries. I did not check the CAA's re-use terms (its copyright page didn't say); the numbers are UK official statistics.
- Ratings are my judgement.
- Checker (`--facts`): ok, and it raised nothing about `only`, `scope`, `gap`, `kr`, `calc` or `daily`. A python3 check confirmed every card has `kr` with in, eu and us each in 1..3.

## For the person merging this
- It needs an index.json entry. ui.js already has `airports: { q: "Which is busier?", ... }`.
