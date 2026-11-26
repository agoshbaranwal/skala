# duration (How long it lasts), Round 26

60 cards before, 66 after. Values are in seconds.

## Changes
- Scope "Matches count playing time only". Audit A's finding was that the Test match counted five calendar days while every other game counted playing time.
- Test cricket now counts its scheduled play, 5 days × 6 hours = 30 h (new id 61, replacing 50). Its value and meaning changed.
- India: Lagaan (233 min), Vivek Express run (74 h 20 min), Delhi to Varanasi Vande Bharat (8 h), Jana Gana Mana (52 s) and Chandrayaan-3, launch to landing (40.1 days, worked out from the infobox times in `calc`).
- Europe: London to Paris by Eurostar (2 h 15 min).
- Rated 1: India 28, Europe 33, US 36 (before: 24, 32, 36). Known 1/2/3: 21/25/20.

## Ids
- New: duration-61 to duration-67.
- Changed: none.
- Removed: duration-50 (Test cricket, five calendar days).

## Unsure / notes
- The Himsagar Express was dropped: its page gives 68 h 30 min in one place and 73 h in another.
- The marathon world record (1:59:30, Sawe, London 2026) was dropped. The engine shows 7,170 s as "1 hr 60 min" because it rounds the minutes. That engine bug affects any value whose last minute has 30 s or more.
- Dinner for One, Tatort and Tagesschau were skipped: they show the same number as the TED talk, the football match and Bolero.
- Check with `--facts`: 43 unchanged older cards have no fact (left as they are). The deck passes without `--facts`.
