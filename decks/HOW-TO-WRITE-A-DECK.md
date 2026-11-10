# How to write a deck

A deck is one category in one JSON file, `decks/<id>.json`. Look at `decks/founded.json`
(years) and `decks/weight.json` (a number with a unit) for the shape.

```json
{ "id": "inventions", "name": "Inventions", "group": "History and dates",
  "property": "Invented", "top": "Newest", "bottom": "Oldest",
  "format": { "kind": "year" },
  "cards": [ { "id": "inventions-1", "label": "Zip fastener",
               "detail": "Closes jackets and bags with one pull",
               "value": 1913, "known": 1,
               "source": "https://en.wikipedia.org/wiki/Zipper",
               "fact": "It took about 20 years to catch on; boot makers were its first big customers." } ] }
```

## A good card

- **label**: what it is, at most 34 characters. Plain words. No number in it.
- **detail**: one short line that helps someone who hasn't heard of it, at most 60 characters.
  It's shown BEFORE the answer, so it must not give the number or year away, or even the century.
- **value**: the number, read yourself from the `source` page in this session. Plain JSON number in
  the deck's unit. Years BC are negative.
- **source**: the https page where that number can be seen. English Wikipedia is fine when
  the number is really there. Prefer the most direct, stable page.
- **known**: how familiar it is to an average adult anywhere in the world, not only to
  Americans or the British. 1 = almost everyone has heard of it; 2 = many have; 3 = few have.
- **fact**: shown AFTER the answer, at most 80 characters and no full stop at the end (test/copy.test.mjs holds this): one true thing that makes a person
  say "really?". It may include numbers. It must be supported by the source page; if it comes
  from a different page, add that page as `factSource`. It must not just repeat the detail.
- **id**: `<deck id>-<n>`, numbered in any order.

## A good deck

- **About 70 cards**, at least 45. At least 20 rated 1, at least 38 rated 1 or 2, at least 15 rated 3.
- **Spread out**: a wide range of numbers, and places and people from every continent, not only
  the US and Europe. Include India, China, Africa, Latin America, the Arab world.
- **Surprises**: choose things where a player's gut is wrong: the old thing that sounds new, the
  small thing with the big number.
- **No two cards may show the same number once formatted.** In a year deck that means one card per
  year. Choose another item rather than fudging.
- **Stays true**: avoid numbers that change every month.
- **Pleasant to play**: no disasters, death tolls, crimes or tragedies as the subject, and no fact
  that is grim, cruel or a dig at a person or country. No private individuals.

## Honesty rules

- Write every label, detail and fact in your own words. Never copy a sentence from a source.
- Use no other quiz or trivia game's cards, data or wording, and no such repository.
- Lists and databases such as Wikidata may be used to FIND candidates, never as the only check of a
  number: it disagreed with our checked cards about one time in four. Read the number on the page.
- If two good sources disagree by more than 5%, or the definition is unclear, pick a different item.
  Keep a card with a disputed number only if the item really matters, and say so in your report.
- Anything you are not sure of goes in your report, never silently into a card.

## Check it

```bash
node scripts/check-decks.mjs decks/<id>.json --facts
```

## His rulings, 10 Nov 2026

- **Extremely relevant categories may break the worldwide rule.** "If you need to add categories that are extremely
  relevant, you can do it without compromising with the worldwide rule": an IPL or Bollywood category may be mostly
  Indian, a K-pop one mostly Korean. Rate `known` for the fans the category is for, and say so in your report.
- **Themes can be smaller.** A theme (Marvel films only, IPL batters only) needs at least 20 tiles instead of 45. Mark the
  deck `"theme": true`; the rating minimums scale with it (at least a third rated 1, a quarter rated 3).
- **Packs.** A deck can belong to fan packs: `"packs": ["cricket"]` (cricket, bollywood, football, kpop). A pack shows as
  its own tab on the home, and its link can be shared where those fans gather.
- **Commercial use.** Triviw may earn money later, so use only sources whose numbers we may use commercially. Wikipedia
  and official pages are fine (a number is a fact); never IMDb ratings, MyAnimeList scores or other data sold or licensed
  "for non-commercial use only", and never another quiz's questions.
