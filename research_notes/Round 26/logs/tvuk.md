# tvuk: British TV by year first shown (new deck)

## What I did
- New deck, 70 tiles, one show per year from 1946 to 2025.
- Settings: `only: ["gb", "ie"]`, `daily: false`, group "Film and TV", format `{"kind": "year"}`. Property "First shown", ends "Newest" / "Oldest", scope "Year of the very first broadcast".
- Values: I read every year this session on the show's own English Wikipedia page, from the infobox or the lead, which is each card's source. The longest-running programmes list was used only to find candidates, because its years mix pilots and relaunches.
- The basis is the very first broadcast; a relaunch does not change it:
  - Top Gear 1977 (relaunched 2002)
  - University Challenge 1962 (on the BBC from 1994)
  - Blankety Blank 1979, Catchphrase 1986, Millionaire 1998 (all revived later)
  - Crackerjack! 1955 (revived 2020)
  - Last of the Summer Wine 1973 (pilot in January, series in November)
- Facts: each is taken from the show's own page. They avoid crime, deaths and scandal, and leave out one presenter's court case (The Repair Shop).

## Card ids
- New: tvuk-1 (1946) to tvuk-70 (2025), in date order. None changed or removed.

## Judgement calls
- Muffin the Mule, 1946: its first TV appearance, in an edition of For the Children.
- Hancock's Half Hour, 1956: the TV start. It was on radio from 1954.
- The Prisoner: first shown in Canada on 5 Sep 1967, before the UK on 29 Sep. Same year either way.
- Mrs Brown's Boys: first on RTÉ (1 Jan 2011), then BBC One (21 Feb 2011). Fireman Sam: first in Welsh on S4C. Both years are the same either way.
- "I'm a Celebrity" is the short form of the 37-character title.

## Left out
- Antiques Roadshow: a 1977 pilot was broadcast on a date the page does not give.
- Ivor the Engine: the page gives both 1958 and 1959.
- Love Island: an ITV series of the same name ran in 2005.
- All Creatures Great and Small and Poldark: remakes share the name.
- News, politics, religion and crime shows, and grim dramas: Panorama, Question Time, Songs of Praise, Crimewatch, Have I Got News for You, Adolescence, Mr Bates, Baby Reindeer.
- Same-year clashes, and which show I picked:
  - 1964: Match of the Day, not Top of the Pops
  - 1972: Emmerdale, not Mastermind
  - 2004: Strictly, not Peppa Pig or The X Factor
  - 2005: Dragons' Den, not The Apprentice
  - 2007: Gavin & Stacey, not Britain's Got Talent
  - 2009: The Chase, not Pointless
  - 2010: Bake Off, not Sherlock or Downton
- Years with no tile: 1947–49, 1951, 1991, 1996, 2000, 2006, 2020 and 2021.

## Unsure
- Ratings are my judgement. `kr.eu` is rated for a typical adult in the UK, and `known` equals it on every card.
  - 29 are rated 1.
  - 26 are rated 2.
  - 15 are rated 3: mostly old shows, plus Byker Grove, Goodnight Sweetheart, Detectorists and The Piano.
- The Avengers is rated 3 because to most people under 50 the name now means Marvel. Ludwig is rated 2.
- `kr.us` is 1 for Thomas, Teletubbies and Millionaire, and `kr.in` is 1 for Mr. Bean. No tile is rated 3 in the UK while another region rates it 1.
- The Traitors (2022) and The Celebrity Traitors (2025) are both in. Players can reason that the spin-off came later.
- The checker passed with `--facts` and raised nothing about `only`, `scope`, `kr` or `daily`. The python check found `kr` with in, eu and us, all 1 to 3, on all 70 cards.

## For the person merging this
- It needs an index.json entry. "First shown" is a new property word to translate.
- Irish players get Father Ted, Derry Girls, Mrs Brown's Boys, and Hancock's fact about its Irish award.
