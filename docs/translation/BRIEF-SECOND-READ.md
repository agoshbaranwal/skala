# Second reading: Triviw's new lines and categories (Round 10)

You are the second reader for one language. A first translator has written `i18n/todo/<lang>.done.json` and
`i18n/todo/<lang>.b.done.json` from the English in `i18n/todo/<lang>.json` and `i18n/todo/<lang>.b.json`. Your job is to
find and fix what they got wrong. In earlier rounds second readers found real errors in 10 to 30% of lines that the first
translator's own check had missed (Gandhi called "Führer"; a country's record read as an athlete's own; "Male (bad)" for
the capital of the Maldives; a slur for an animal). Read `i18n/todo/BRIEF.md` first: its rules are the rules.

Go line by line, comparing each translation with its English:
1. **Meaning.** Same fact, same numbers, same people. A detail that says who/what a tile is must still say it. A fact
   must not gain or lose a number, a year or a name.
2. **Names.** Is this the name people in your language actually use? Official local Pokémon names; the local release
   title of a film or song only when it is the one people know; clubs, players and K-pop acts as your country's press
   writes them. Use WebSearch/WebFetch to check any you are not sure of. Fix wrong or invented names.
3. **Grammar** in the "as" field and in the sentences ("say"): case, articles, particles, agreement, word order; that
   `{x}`, `{X}`, `{t}`, `{d}`, `{v}` sit where your grammar needs them and read naturally with real names.
4. **Natural words.** What a mass-market app in your language would say. No literal calques, no explaining.
5. **Length.** Facts at most 80 characters, no full stop at the end. Names short enough for a narrow tile.
6. **The interface lines** (part A "ui"): "Trivia" is one of three mode names beside Rush and Classic and must match how
   your language already says "Today's trivia" and "Classic" in `i18n/<lang>.json`; the pack tabs are short; the
   download lines are about putting the app on the phone's home screen.

Edit the two done files in place with Python (keep them valid JSON, same keys). Then run
`python3 tools/check-translation.py <lang>` until it
prints `ok`. Never run the merge command; never edit any other file.

Reply with: the checker's output; how many lines you changed (count them); and the 5 most important corrections, each as
English → before → after, with why.
