# wickets: International cricket wickets (new deck, cricket countries)

## What I did
- Built a new deck of 70 cards. Values run from 1 (MS Dhoni) to 1,347 (Muttiah Muralitharan). Every cricket country is in it:
  - India 17, England 10, Australia 7, Pakistan 7, West Indies 7, Sri Lanka 6, South Africa 5, New Zealand 4, Bangladesh 3, Afghanistan 2, Zimbabwe 2.
- Deck fields: `only: ["cricket"]`, `packs: ["cricket"]`, `daily: false`, group Sport, format `{"compactFrom": null}`, property International wickets, Most/Fewest, scope "All formats, 26 Nov 2026".
- One basis: men's Test, ODI and T20I wickets combined, from ESPNcricinfo Statsguru (stats.cricinfo.com, class=11). This is the same combined table the runs deck used, ICC and World XI games included.
  - Pages 1 and 2 of the live table were read on 26 Nov 2026, each twice, with matching values.
  - Eleven batters were read from their own Statsguru pages the same day, with the format split in `calc`.
  - web.archive.org can't be reached from here, but Statsguru loads directly.
- Active players were all read on that same day:
  - Starc, Cummins, Jadeja, Bumrah, Kuldeep, Siraj, Bhuvneshwar, Rashid Khan, Nabi, Shaheen, Stokes, Root, Hasaranga, Raza, Kohli, Rohit and Williamson.
  - Their next matches start 27 Nov: India's 2nd Test in New Zealand and England's 3rd T20I in Australia.
  - No active South African or Bangladeshi was used, because their Test (23–27 Nov) may still have been updating.
- `gap` 0.0099: wickets are exact counts, so it sits just under the default 1%. That lets Warne (1,001) and Anderson (991), both retired, share the deck. The next closest pairs are 1.1–1.3%.
- `known` is rated for cricket fans in cricket countries (the fan-deck rule): 34 rated 1, 20 rated 2, 16 rated 3.
- `kr` ratings:
  - `in` is a typical Indian adult (28 rated 1).
  - `eu` is a typical adult in the UK and Ireland, the only European places the deck shows (as europe_content.md advises for cricket).
  - `us` is 3 on every card except Imran Khan (2).
- Facts come from each player's Wikipedia lead (pinned `factSource`), read this session. Where the runs deck already uses a fact for the same player, I chose a different one, except Kumble (all ten wickets).

## Card ids
- New: wickets-1 to wickets-70. Changed: none. Removed: none.

## Unsure
- **Few UK cards:** only 10 cards are rated 1 for the UK (Warne, Anderson, Broad, Botham, Flintoff, Stokes, Root, Pietersen, Imran Khan, Bradman), well under the ~20 the brief suggests. 16 India-only cards (in 1, eu 3) are hidden in the UK and Ireland, leaving 54 there.
- **Left out, within 1% of a kept card:**
  - McGrath 949 (next to Kumble 956).
  - Waqar 789 (Starc 786).
  - Vaas 761 (Ashwin 765).
  - Lee 718, Harbhajan 711 and Vettori 705 (Shakib 712).
  - Rabada 613, Boult 611 and Lyon 607 (Zaheer 610).
  - Johnson 590 (Hadlee 589).
  - Malinga 546, Morkel 544, Afridi 541 and Hazlewood 540 (Imran 544, Cummins 537).
  - Herath 525 (Botham 528).
  - Lillee 458 (Shami 462, Streak 455).
  - Ajmal 447 and Jayasuriya 440 (Shoaib 444).
  - Holding 391 (Mashrafe 390).
  - Zampa 361 (Bravo 363).
  - Agarkar 349 (Stokes 352).
- **Left out on purpose:** Kaneria and Mohammad Amir (both banned for spot-fixing), and Yasir Shah.
- **Men only:** no women are in the deck, and the scope doesn't say "men's".
- **Refresh needed:** active totals move with every series, so refresh this deck with the runs deck.
- **Shakib** (712) last played in 2024 and hasn't announced retirement from every format.
- **Two caveats on facts:**
  - The Zaheer fact ("21 wickets in 9 games at the 2011 World Cup") relies on the lead's context being the 2011 World Cup.
  - The Imran Khan fact mentions a cancer hospital: it is about charity and isn't grim.
- **Checker:** passes with no complaints. A python check confirms every card has `kr` with in/eu/us in 1..3.
