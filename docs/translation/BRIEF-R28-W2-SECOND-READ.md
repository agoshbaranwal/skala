# Second reading, Round 28 second wave (27 Nov 2026)

A translator has written your language's version of Skala's Round 28 second wave (seven new categories). You are the second reader: a different
person, reading every line against the English with fresh eyes. The owner's words: "I need the translation extremely
accurate." Read `docs/translation/BRIEF.md` and `docs/translation/BRIEF-R28.md` and `docs/translation/BRIEF-R28-W2.md` first: their rules are the standard.

## Your files (in /Users/agosh/Game/rankup-viral/i18n/todo/r28w2/)

- `<lang>.<n>.json` (the English) beside `<lang>.<n>.done.json` (the translation), for every n.
- `<lang>.facts.json` (the English fact, and the name your language already uses) beside `<lang>.facts.done.json`.

## What to look for, line by line

1. **Wrong meaning**: a mistranslated word, a fact that says something else, a detail that now gives the number or the
   decade away, a lost negation, a wrong unit or currency.
2. **Wrong names**: a place, person, film, song, club, brand or dish not written the way your language's press writes it
   (German "München", Spanish "Múnich"); an Indian name mangled; a name translated that people keep in the original.
3. **Numbers and years changed** (a fact must keep every number and year).
4. **Unnatural wording**: not what a mass-market app in your language would say; too long for a small phone; poetry.
5. **The rules**: facts at most 80 characters, no full stop at the end, one sentence; placeholders kept in "ui" and
   "say" lines; the same shape as the English.

Fix what is wrong directly in the done files. Leave what is right alone (don't rewrite good lines to your taste).
Then run `python3 tools/translate/check.py r28w2 <lang>`
until it prints ok. Never edit `i18n/<lang>.json` itself and never run `scripts/i18n-todo.mjs`.

Reply in under 150 words: how many lines you changed, the kinds of mistakes you found (two or three examples), and
anything you were unsure of.
