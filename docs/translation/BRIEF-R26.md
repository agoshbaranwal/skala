# Translating Round 26 (26 Nov 2026): categories for where you are

Skala is a game: players put tiles in order by a hidden number (box office, height, a price, a year...). Every tile has a
name (label), a one-line description (detail, shown before the answer, so it must never give the number away) and
usually a fact (shown after the answer). English is the source; you write your language's version. Read
`docs/translation/BRIEF.md` first: its rules hold (accuracy first; the names people in your language really use; short
wins on a small phone; standard words; facts at most 80 characters, one sentence, no full stop at the end, the same
numbers). This brief adds what is new this round.

## What's new this round

- **Categories made for one place.** Cities of Germany, Spain, France, Italy and the Netherlands; prices in Germany and
  Spain (euros); football grounds of Europe, Champions League finals, Eurovision, islands and airports of Europe. A
  player there reads them in your language. Names of places: the name people in your language use (German "München",
  Spanish "Múnich", Italian "Monaco di Baviera"); a small town with no name of its own in your language keeps its own
  spelling. Prices: keep the euro amounts exactly; translate what the item is.
- **Indian items in categories for everyone** (Indian books, rivers, films, songs, dishes, companies, YouTube channels).
  Keep Indian names as your language's press writes them (often the English spelling for Latin scripts; the usual
  transcription in Japanese, Korean, Chinese and Russian).
- **A basis line ("scope") for many categories**, shown on the category's sheet under its name: "Per 100 g", "League
  capacity, standing included", "Not adjusted for inflation", "Instagram, 26 Nov 2026", "Census 2011, metro area or
  town". Short and exact: it tells a player what the number counts. Keep dates and numbers as they are (dates may be
  written your language's way).
- **New interface lines:** "Region" (the setting for which country's categories you get, like YouTube's Location),
  "Automatic" (follows the phone's location), "Search" (a search box placeholder), "Album" (a sticker-album-style
  collection of the cards you've got right in a category), "{n} more to find" (cards of the album not got yet), "{n} from
  your best" (a score just under your best), "Colour-blind mode", "Blue and orange instead of green and red" (its
  explanation), "Pictures on cards" (a switch), "Picture credits" (the page listing each photo's author and licence).

## Your files (all in /Users/agosh/Game/rankup-viral/i18n/todo/r26/)

1. **`<lang>.1.json`, `<lang>.2.json`, ...: whole cards.** Write `<lang>.<n>.done.json` for each, shaped exactly like
   the to-do, with your words in place of the English:
   ```json
   { "ui": { "<English line>": "<your line>" },
     "say": { "<category>": { "q": "...", "than": "...", "up": "...", "down": "...", "justUp": "...", "justDown": "..." } },
     "decks": { "<category>": { "name": "...", "top": "...", "bottom": "...", "property": "...", "range": "...",
                                "scope": "...", "cards": { "<card id>": ["label", "detail", "fact"] } } } }
   ```
   Only the keys the to-do has (part 1 has "ui" and "say"; a category has "name" and so on only when the to-do has them).
   A card whose English detail or fact is "" gets "" in that place. Three items per card (no fourth).
   For "ui" lines that are plural (kind "plural"), give an object with one string per form in "pluralForms", each with {n}.
   "say": keep every placeholder exactly ({x}, {X}, {t}, {d}, {v}); look at how your language's file says it for an
   older category (`python3 -c "import json; print(json.load(open('/Users/agosh/Game/rankup-viral/i18n/<lang>.json'))['say']['stadiums'])"`).
2. **`<lang>.facts.json`: cards you already have in your language that gained a fact this round.** Only the fact to
   translate; "label_yours" shows the name your language already uses. Write `<lang>.facts.done.json`:
   `{ "facts": { "<card id>": "<your fact>" } }`.
3. **Check:** `python3 tools/translate/check.py r26 <lang>`
   must print `ok`. A "check these numbers" list is a warning: look at each and fix any number you changed by mistake.
   Never edit `i18n/<lang>.json` itself (it is merged after a second reader has read your work).

## How to work

- Do the chunks in order, writing each done file as you finish it (a long job: save as you go, re-read your done file
  before moving on).
- Look at how your language already writes similar tiles: `python3 -c "import json; d=json.load(open('/Users/agosh/Game/rankup-viral/i18n/<lang>.json'))['decks']; print(d['height']['cards']['height-1'], d['population']['name'])"`.
- When a name is unclear (a small Indian town, a Dutch municipality), keep it as written and translate the detail.
- Do NOT use claude-in-chrome or computer-use. You may look a name up with WebSearch/WebFetch when you're unsure how
  your language writes it; most of the work needs no lookup.
