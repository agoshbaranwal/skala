# citiesin: Indian cities by population (new deck)

## What I did, and why
- New deck, 69 cards, `only: ["in"]`, group World, format `{"sig": 3}`, scope "Census 2011, metro area or town".
- Sheet words "Residents", "Most" and "Fewest", the same as citiesde, so both city decks share one set of translations.
- Also set `"daily": false`. Today's puzzle is shared by everyone, so a deck that only shows in India must stay out of it, as the Bollywood decks do.
- One basis for every card: the **final** Census 2011 table A-4. Each card uses the urban agglomeration where one exists; a town outside any agglomeration uses its own count, which is the census's own unit. I said "or town" in the scope so a 1,965-person town isn't called a metro area.
- Every value was read from the official A-04 spreadsheets (Class I to VI) that I downloaded from censusindia.gov.in this session (catalog pages 42876 to 42881; the card's `source` is the catalog page, and the number is in the linked CLASS_*.xlsx).
  - The 25 million-plus cards cite the pinned Wikipedia list (oldid 1376436869). All 52 rows of that list equal the official table.
  - `calc` names the census row each value comes from.
- I didn't use Wikipedia's "Urban agglomerations in India" page. It mixes provisional figures (Kolkata 14,112,536, Chennai 8,696,010) with final ones.
- Left out:
  - all of Kerala (inflated agglomerations; the list page says so);
  - Ooty (its 2011 agglomeration of 233,426 joins Ooty with Coonoor and 7 other towns);
  - Dalhousie (counted as two separate units);
  - Kargil and Pahalgam (sad associations);
  - temple towns as subjects (Tirupati, Shirdi, Katra, Bodh Gaya, Khajuraho).
- Facts:
  - 34 facts come from the same census table (counts back to 1901). Each one's arithmetic is asserted in the generator script, so none was typed by hand.
  - The rest come from each place's Wikipedia page (in `factSource`).

## Card ids
- New: citiesin-1 to citiesin-69. None changed or removed (new deck).

## Ratings
- `known` = how well Indian adults know the place: 37 rated 1, 16 rated 2, 16 rated 3.
- `kr` covers all three regions: India has 37 rated 1; Europe and the US rate almost all of them 3.

## Checks
- check-decks.mjs `--facts`: ok, no complaints (nothing about scope, only, kr or calc).
- python check: every card has kr in/eu/us within 1..3, known equals kr.in, facts are 80 characters or less with no full stop.
- Three pairs are under 1% apart, so the game never deals them together. They are exact counts, so no coin flips: Haridwar and English Bazar, Guwahati and Chandigarh, Prayagraj and Vasai-Virar.

## Unsure
- The research's Gangtok figure (100,290, Wikipedia infobox) differs from the census table (100,286). I used 100,286.
- Delhi's agglomeration (16.35M) leaves out Gurugram, Noida, Ghaziabad and Faridabad, which the census counts separately. A player picturing the whole NCR may expect more.
- Namchi's 12,190 follows a boundary change (it was 979 in 2001). The 2011 figure is official, but the town's history in the table is odd.
- Hyderabad's detail calls it Telangana's capital; the 2011 table files it under Andhra Pradesh.
- The counts are 15 years old. Refresh after the 2027 census (provisional results expected late 2027).
- Europe and US ratings are my judgement; they barely matter for a deck that only shows in India.
