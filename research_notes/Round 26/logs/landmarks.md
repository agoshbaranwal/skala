# landmarks (Landmarks by year), Round 26 (O9b)

51 cards before, 76 after. Range 438 BC (Parthenon) to 2023 (Atal Setu).

## What I changed and why
- Scope added: "The year building work finished", so it is never the opening year. New scope string needs translations.
- Fixed audit B's two cards that used the opening year (both get new ids):
  - Burj Khalifa: 2010 becomes 2009, when the exterior was completed.
  - Maracanã: 1950 becomes 1965, "only fully completed in 1965". Its new fact says it hosted the 1950 final before it was finished.
- St Paul's 1710 and Petronas 1996 checked: both are completion years on their pages.
- India had 11 tiles rated 1. Added 9 Indian landmarks, none religious:
  - Rated in 1, eu 3, us 3: Hawa Mahal 1799, Chhatrapati Shivaji Terminus 1887, Mysore Palace 1912, Howrah Bridge 1942 (finished; opened 1943), India Gate 1931, Rashtrapati Bhavan 1929, Jantar Mantar, Jaipur 1734.
  - Rated in 2: Atal Setu 2023 (finished December 2023, opened 2024) and Chenab Rail Bridge 2022 (completed August 2022, trains from 2025).
- The US had 12 tiles rated 1. Added 8: White House 1800, Lincoln Memorial 1922, Hollywood Sign 1923, Chrysler Building 1930, Grand Central Terminal 1913, Independence Hall 1753, Rockefeller Center 1939 (the original complex), Welcome to Las Vegas sign 1959.
- For Europe, 8 from its research list: Brandenburg Gate 1791, Arc de Triomphe 1836, Trevi Fountain 1762, Spanish Steps 1725, Berlin TV Tower 1969, Elbphilharmonie 2016 (finished October 2016, opened 2017), Allianz Arena 2005, London Eye 2000.
- Same year, different home regions, which the rule allows: India Gate and Christ the Redeemer (1931), Maracanã and Gateway Arch (1965).

## Card ids
- New: landmarks-52 (Maracanã, 1965), landmarks-53 (Burj Khalifa, 2009), landmarks-54 to landmarks-78.
- Changed: none.
- Removed: landmarks-32 and landmarks-49 (back as 52 and 53).

## Checks
- `check-decks.mjs`: ok. With `--facts`, the only problem is landmarks-46 (Taipei 101), an old card with no fact.
- A python3 check found kr in 1..3 on every card.
- Simulated games: no tile from another region dealt, and no same-year pair. Share of Easy tiles a region rates 1, before and now:
  - India: 58% to 100%.
  - Europe: 89% to 100%.
  - The US: 63% to 100%.
- Tiles rated 1: India 20, Europe 22, the US 21.

## Unsure
- Chhatrapati Shivaji Terminus: the page's text says it was completed in 1887, its infobox says 1888 (the opening). I used 1887; no tile sits at 1887 or 1888, so the order is the same either way.
- Left out because "finished" isn't clear:
  - Washington Monument: stone finished 1884, the infobox says 1888.
  - Space Needle: the infobox says December 1961, the text April 1962. Cairo Tower is 1961.
  - Amber Fort and Mehrangarh: built over a century or more.
  - Bandra–Worli Sea Link: 2009, now Burj Khalifa's year.
  - Øresund Bridge: 1999, Burj Al Arab's year.
  - Fenway Park: substantially rebuilt in 1934.
- Jantar Mantar, Jaipur rated in 1 (the name is known across India; the Delhi one is a different observatory).
- Existing religious tiles kept, as the brief says: Lotus Temple, the mosques and cathedrals. No new ones added.
