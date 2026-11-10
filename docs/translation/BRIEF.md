# Translating Triviw's new lines and categories (Round 10, 10 Nov 2026)

Triviw is a trivia game: players put tiles in order by a number (box office, followers, goals, year...). Every tile
has a name (label), a one-line description (detail), sometimes a fun fact shown after the answer (fact), and the
name as it sits inside a comparison sentence (as). The English is the source; you write your language's version.

## Your files

- `i18n/todo/<lang>.json` (part A) and `i18n/todo/<lang>.b.json` (part B): each lists what is missing, with the English.
- Write `i18n/todo/<lang>.done.json` and `i18n/todo/<lang>.b.done.json`, shaped like this (keys exactly as in the todo):
  ```json
  { "ui": { "<English line>": "<your line>" },
    "decks": { "<deck id>": { "name": "...", "top": "...", "bottom": "...", "property": "...", "range": "...",
               "cards": { "<card id>": ["label", "detail", "fact", "as"] } } },
    "say": { "<deck id>": { "q": "...", "than": "...", "up": "...", "down": "...", "justUp": "...", "justDown": "..." } } }
  ```
  A card with no English detail or no English fact gets "" in that place. Drop the 4th item ("as") only if it would
  be exactly the label. Part B has no "ui".
- Check before you finish: `python3 tools/check-translation.py <lang>`
  It must print `ok` for both parts. **Never run `node scripts/i18n-todo.mjs --merge`** (others are working beside you).
- Look at how your language already does it: `python3 -c "import json; d=json.load(open('i18n/<lang>.json')); print(d['say']['transfers']); print(d['decks']['height']['cards']['height-1']); print(d['ui']['Classic'], d['ui']['Today\'s trivia'])"`

## The rules (the owner's, held across every round)

1. **Accuracy first.** A wrong name or a wrong fact is worse than none. Keep every number, year and name exactly as true.
2. **Names of people, clubs, bands, songs, films, Pokémon and tours:** use the name people in your language actually
   use. Films and songs: the official local release title if it is the one people know, otherwise the original. Pokémon:
   the official name in your language (Japanese, Korean, Chinese, French, German, Italian, Spanish have their own).
   Japanese, Korean, Chinese, Russian: write the name the way local press does (katakana, Hangul, simplified Chinese for
   the mainland, Cyrillic). K-pop acts: their usual local form (for Korean, the Hangul or the stylised Latin the
   group itself uses, whichever Korean press uses).
3. **Short wins on a small phone.** A tile is narrow. If the official title is very long and a shorter form is in
   common use (the way Japanese says エブエブ for Everything Everywhere All at Once), use the shorter one. Never cut a
   name yourself in a way people wouldn't recognise.
4. **Standard words.** The words a mass-market app in your language uses. No poetry, no explaining how the game works.
5. **Facts:** at most 80 characters, no full stop at the end, one sentence, the same fact (don't add or drop numbers).
6. **"as"**: the name as it sits after "than"/"of" in your language's comparison sentence (with an article, case or
   particle if your grammar needs it), the way your language's existing tiles do it.
7. **The sentences ("say")**: keep every placeholder exactly: `{x}` the other tile in-sentence, `{X}` this tile at the
   start of a sentence, `{t}` times, `{d}` a difference, `{v}` a value. In "than" use `{x}` (not `{l}`). Make them sound
   natural for that category (goals, followers, views, subscribers, runs, a price, a year).
8. **The new interface lines:**
   - "Trivia": the name of one of three ways to play (the main one: put tiles in order). One word, the everyday word for
     a quiz game in your language (German "Quiz", Japanese "クイズ"...). It sits beside "Rush" and "Classic".
   - "Cricket", "Football" (the sport most of the world calls football, soccer in the US), "Bollywood", "K-pop": tab
     names for fan packs. Short.
   - "Download", "Download the app", "Get the {title} app" ({title} is the game's name, Triviw): getting the app onto
     the phone's home screen. "Play in one tap, even offline", "You can download it any time in Settings", "Open this
     page in your browser to download the app" (said inside LinkedIn's or Facebook's own browser, which can't install).
   - "best {n} in a row in Classic": a best score in the Classic mode, e.g. "best 7 in a row in Classic".
9. **Facts that don't travel**: if a fact only makes sense in English (a pun, a rhyme), keep its meaning plainly.

Work deck by deck and save as you go (write the JSON with Python so it is always valid).
