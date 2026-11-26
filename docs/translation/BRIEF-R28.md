# Translating Round 28 (27 Nov 2026): new ways to play, new categories, price lists rebuilt

Skala is a trivia game: players put tiles in order by a hidden number. Every tile has a name (label), a one-line
description (detail, shown before the answer, so it must never give the number away) and a fact (shown after the
answer). English is the source; you write your language's version. Read `docs/translation/BRIEF.md` first: its rules hold
(accuracy first; the names people in your language really use; short wins on a small phone; standard words, the words
big apps in your language use; facts at most 80 characters, one sentence, no full stop at the end, the same numbers).
`BRIEF-R26.md` (categories made for one place) and `BRIEF-R27.md` (the earlier ways to play) hold too. This brief adds
what is new this round.

## The new ways to play (interface lines)

- **"Quiz"** replaces "Real or fake": ten questions, four answers each ("Ten questions, four answers"). A question is
  "Which one: {v}?" (which tile has this number), "{x} is {n}" / "It's {x}" (the answer shown after), "Time's up" and
  "Time's up · it's {x}". "Number" is a kind of question (the tile's number). Use your language's word for a quiz as
  quiz apps use it (German "Quiz", French "Quiz", Japanese クイズ...).
- **"Spot"** replaces "Groups": nine tiles, the player taps every tile that fits a line ("Which are over {v}?", "Which are
  under {v}?", "Which came before {v}?", "Which came after {v}?"), then presses Check ("Tap all that fit", "Then check").
  Score "{n} of 20" over five rounds; "A perfect Spot" is a badge. Spot is a name, like a game's title: a short word for
  "find them, pick them out" that works as a name in your language (or keep "Spot" if that reads naturally there). Keep
  it the same everywhere it appears.
- **Fastest Finger** (from Round 27): now five sets ("perfect sets", "Perfect Fastest Finger" badge, "Perfect · {s} s",
  "in {s} s", "{n} of 4 in place", "Fast and right wins"). Keep the name you chose in Round 27.
- **Survival**: "Three lives, no clock", "Three misses and you're out", "{n} to beat your best", "Best run {n}".
- Other: "Score {n}", "{a} of {b} · {w} wrong", "you {n}", "right", "of 10", "of 20", "{n} perfect",
  "perfect round|perfect rounds" (a plural: give every form your language needs), "See all", "Start a game" (the Friends
  page's heading over the ways to play together), "Missed before" (a tile you got wrong last time).
- **Topic lines** under the four topic posters on the home: "Stars, Oscars" (Film and TV), "Spotify, bands, K-pop"
  (Music), "Prices, chains, sugar" (Food). Two or three short nouns, as a magazine's section line.

## New and rebuilt categories (tiles)

- **People:** Spotify followers, Spotify monthly listeners, bands by year formed, film stars by birth year, first Oscar
  win. Names keep the spelling the press in your language uses for that person or band (Russian, Japanese, Korean,
  Chinese: the usual transliteration; a K-pop act's name as fans in your language write it).
- **Food and drink:** Big Mac prices by country, fast food chains (restaurants worldwide), and three rebuilt categories:
  "Sugar in a drink" (one can, bottle or cup as sold), "Calories" (one item as sold), "Caffeine" (one cup, can or
  bottle). Product names keep their brand spelling (Coca-Cola, Frappuccino, McFlurry, Shin Ramyun); translate only the
  generic part ("Chicken McNuggets, six" -> the number word in your language; "Starbucks UK latte, Grande" keeps "Grande").
- **Prices in a country** (the categories made for one place; you get the ones shown where your language is read): all
  rebuilt around everyday things people there buy, so most tiles are new. Keep amounts and currency exactly; translate
  what the item is; a shop, brand or attraction keeps its own name (Mercadona, Tesco meal deal, Würzburg Residence),
  with the usual exonym where your language has one (Wien, Vienne, ウィーン...). Each category's line ("scope") changed
  to "Prices in <country>, November 2026": translate it.
- **Removed categories and tiles** need nothing from you.

## Checks

Run `python3 tools/translate/check.py r28 <lang>` until it prints "ok" (placeholders, plural forms, fact length, numbers).
Write `i18n/todo/r28/<lang>.<n>.done.json` for each chunk, same shape as the to-do with your language in place of the
English. Do not edit any other file.
