# eurovision: Eurovision winners by year (new deck)

## What I did
- New deck, 68 tiles: one winner for every contest from 1956 to 2026, except 1990 and 2016. There was no contest in 2020.
- Settings: `only: ["eu", "au"]`, `daily: false`, group Music, format `{"kind": "year"}`. Property "Won", ends "Newest" / "Oldest", scope "The year the song won".
- Values: I read every year this session on the song's own English Wikipedia page, which is each card's source. I also checked it against the List of Eurovision Song Contest winners. All 68 agree.
- Labels: "Song, Artist". Thirteen are too long that way (1961, 1965, 1971, 1973, 1976, 1983, 1988, 1994, 1997, 1999, 2000, 2001, 2014), so the label is the song alone and the artist goes in the detail.
- Details: the country, the language or a few words on the style. There is no host city and no "first" or "last" in any detail. No digit appears in any label or detail.
- Facts: all about the music, the staging or the charts, each taken from the song's own page. Nothing political: the 2022 fact is about the singer's mother, the 2008 fact about the figure skater on stage, and the Israeli facts about the songs themselves.

## Card ids
- New: eurovision-1 (1956) to eurovision-68 (2026), in date order. None changed or removed.

## Left out
- 1990 "Insieme: 1992": the title has a number close to the answer.
- 2016 "1944": the title is a number and the subject is painful.
- 1969: four songs tied for first. I used Lulu's "Boom Bang-a-Bang" and left out the other three (Salomé, Lenny Kuhr, Frida Boccara). The fact says it was a four-way tie.

## Unsure
- Ratings are my judgement. Under the fan-deck rule, `known` is rated for adults where the deck is shown, Europe and Australia, and it equals `kr.eu` on every card.
  - 21 are rated 1: Waterloo, Puppet on a String, Save Your Kisses for Me, Making Your Mind Up, Ein bißchen Frieden, the Céline Dion card, Lordi, and 2009 to 2026 except 2011, 2013 and 2016.
  - 19 are rated 2 and 28 are rated 3 (most winners before 1975, and the Irish run of the 1990s).
  - `kr.in` and `kr.us` are 3, except Waterloo and Céline Dion (2 in both) and Måneskin (`us` 2).
- Russia 2008 and Ukraine 2022 are both in, with facts about the music only. Drop 2008 if Russia should not appear at all.
- Some country names in details narrow the era for experts: Yugoslavia in 1989, and countries that first took part after 1990 (Estonia, Latvia, Serbia, Azerbaijan). The same goes for "sung in English" on the Swedish and Dutch entries of 1974 and 1975.
- Facts that rest on my own subtraction from dates on the page:
  - 1964: "more than 20 years" (she was the youngest winner until 1986)
  - 1966: "53 years" (until 2019)
  - 1992: "eight years earlier" (1984)
  - 2011: "48 years" (since 1963)
- The 2018 fact says "until 2020", which is when Russia's entry overtook it on YouTube.
- The checker passed with `--facts` and raised nothing about `only`, `scope`, `kr` or `daily`. The python check found `kr` with in, eu and us, all 1 to 3, on all 68 cards.

## For the person merging this
- It needs an index.json entry. "Won" is a new property word to translate. For Rush wording, "Which is newer?" / "Newer than" fits.
- Australia has no ratings region (it counts as "w"), so players there get `known`.
