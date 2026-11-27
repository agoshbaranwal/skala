# Translating Round 28's second wave (27 Nov 2026): nine new categories

Skala is a trivia game: players put tiles in order by a hidden number. Every tile has a name (label), a one-line
description (detail, shown before the answer, so it must never give the number away) and a fact (shown after the
answer). English is the source; you write your language's version. `BRIEF.md` holds (accuracy first; the names people in
your language really use; short wins on a small phone; standard words, the words big apps in your language use; facts at
most 80 characters, one sentence, no full stop at the end, the same numbers), and so do `BRIEF-R27.md` and
`BRIEF-R28.md`. This brief adds what is new.

## The categories

- **How spicy?** (Food and drink): chilli peppers and hot sauces by Scoville heat. A pepper's name is the one cooks and
  shops in your language use (jalapeño, habanero, bird's eye: check what your language calls it; ghost pepper may be
  "Bhut Jolokia" in yours). A sauce or noodle brand keeps its brand spelling (Tabasco, Sriracha, Buldak, Nando's).
- **Protein** (Food and drink): grams of protein in 100 g of everyday foods. Use the everyday word for each food
  (chicken breast, lentils, Greek yogurt), as a supermarket in your language labels it.
- **First on sale** (Food and drink): the year famous food and drink brands first went on sale. Brand names keep their
  spelling; translate only what the product is ("chocolate biscuit", "cola").
- **Goals for their country** (Sport): footballers' goals for their national team. Names as the sports press in your
  language spells them (Russian, Japanese, Korean, Chinese: the usual transliteration).
- **When did it happen?** (History): the year of well-known moments. Say each moment the way your language's news and
  schoolbooks say it ("The Berlin Wall falls", "The first iPhone goes on sale"), short and neutral, in the same tense
  the English uses.
- **Dog breeds by weight** (Nature and science): breed names as your country's kennel club and dog owners say them
  (German Shepherd: Deutscher Schäferhund, Berger allemand, ジャーマン・シェパード...).
- **Hours of sleep a day** (Nature and science): animals by their everyday names in your language.
- **First film role** (Film and TV): the year a film star's first film came out. Star names as the press in your
  language spells them; a film title in a fact uses its released title in your language if it had one.
- **Grammy wins** (Music): artists' names as fans in your language write them.

Each category also has its comparison lines (the question and the "more than" words, the same shapes as every other
category's) and its scope line (the basis, for example "Scoville heat units, middle of the range"): translate them.

## Checks

Run `python3 tools/translate/check.py r28w2 <lang>` until it prints "ok". Write `i18n/todo/r28w2/<lang>.<n>.done.json`
for each chunk, same shape as the to-do with your language in place of the English. Do not edit any other file.
