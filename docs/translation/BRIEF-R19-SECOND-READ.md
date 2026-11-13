# Second reading: Skala's Round 19 lines (13 Nov 2026)

You are the second reader for one language. A first translator wrote `i18n/todo/<lang>.done.json` from the English in
`i18n/todo/<lang>.json`. Your job is to find and fix what they got wrong. In earlier rounds second readers found real
errors in 10 to 30% of lines that the first translator's own check had missed (a famous person given the wrong title;
a country's record read as an athlete's own; a slur for an animal). Read `docs/translation/BRIEF-R19.md` first (and the
rules in `docs/translation/BRIEF.md` it points to): its rules are the rules.

## First: three items nobody has translated yet (marked `"new": true` in the todo)
- `ui."The crowd's call"` and `ui."Number {r} of {n} players"`: their "where" says where they appear.
- `decks.price.cards.price-42`: the label is back to "Gulfstream private jet" (the language's existing label for it is in
  `i18n/<lang>.json`, `decks.price.cards.price-42[0]`; keep it if it says that) and the detail is new.
Add them to the done file.

## Then go line by line, comparing each translation with its English
1. **Meaning.** Same fact, same numbers, same people. A detail that says which version or how much (a 240 ml glass, the
   1961 film, sales in South Korea only) must still say it. A fact must not gain or lose a number, a year or a name.
2. **Names.** The name people in your language actually use: rivers (joined by an en dash, as in the English), films as
   released in your country when that's the title people know, clubs and teams as your press writes them. Use
   WebSearch/WebFetch for any you are not sure of. Fix wrong or invented names.
3. **The category lines** ("changed" in each deck): `top`/`bottom` must name exactly what is counted, short; `range` names
   both ends the way your language's file already does it; `scope` is a short note with no full stop.
4. **Grammar and fit**: placeholders where your grammar needs them, reading naturally with a real name and with the
   language's word for "your friend" in its place. In "{x}: you put it number {a}, {name} put it number {b}", `{a}` and
   `{b}` are plain numbers (1 to 5), the places each person gave the thing.
5. **Natural words**: what a mass-market app in your language says; funny lists stay funny; no explaining.
6. **Length**: facts at most 80 characters, no full stop; tile names short enough for a narrow tile.

Edit the done file in place with Python (valid JSON, same keys). Run `python3 tools/check-translation.py <lang>` until it
prints `ok`. Never run the merge command; never edit any other file.

Reply with: the checker's output; how many lines you changed (count them); and the most important corrections, each as
English → before → after, with why.
