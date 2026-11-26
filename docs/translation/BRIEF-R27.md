# Translating Round 27 (27 Nov 2026): six more regions, new ways to play, a new look

Skala is a trivia game: players put tiles in order by a hidden number (box office, height, a price, a year...). Every
tile has a name (label), a one-line description (detail, shown before the answer, so it must never give the number away)
and a fact (shown after the answer). English is the source; you write your language's version. Read
`docs/translation/BRIEF.md` first: its rules hold (accuracy first; the names people in your language really use; short
wins on a small phone; standard words, the words big apps in your language use; facts at most 80 characters, one
sentence, no full stop at the end, the same numbers). `docs/translation/BRIEF-R26.md` explains categories made for one
place; that holds too. This brief adds what is new this round.

## What's new this round

- **Categories for more places:** Japan, South Korea, Brazil, Mexico and Latin America, Indonesia, Australia, Canada,
  the US, and more of Europe (prices in France, Italy, the Netherlands, Austria, Switzerland and Belgium; brands of
  France, Italy, Spain, the UK and the Netherlands by the year they began; mountains of Europe), and India (airports,
  ISRO missions, states by area). You only get the categories shown where your language is read. Names: the name the
  press in your language uses; a small town, a TV show or a brand with no name of its own in your language keeps its
  own spelling (Japanese and Korean shows: the title people in your language know; Brazilian novelas: the Portuguese
  title). Prices: keep amounts and currency exactly; translate what the item is.
- **Facts for older tiles** (`<lang>.facts.json`): about 270 tiles you already have gained a fact.
- **Two renamed categories:** "Indian films by year" (it was "Bollywood films by year"; it holds Tamil and Telugu films
  too) and "Venue capacity" (it was "Stadium capacity"; it holds theatres and halls too). Translate the new name.
- **New ways to play** (names on the category sheet, each with a one-line description):
  - "Survival": Rush without the clock; the third wrong answer ends the run (chess.com's "Puzzle Rush Survival").
  - "Fastest Finger": put four tiles in order as fast as you can (the quiz-show round "Fastest Finger First" of Who
    Wants to Be a Millionaire / KBC). If your language's version of that show has a well-known name for the round, use
    it; otherwise keep "Fastest Finger".
  - "Groups": sixteen tiles sorted into four groups of four (like NYT's Connections).
  - "Real or fake": one tile, four numbers; only one is really that tile's.
- **Other new lines:** badges ("7-day streak", "A perfect puzzle", "A full album", "First gold in Rank", "Played with five
  friends"...), "Play the video" (a song's official video on YouTube) and "Official video from {channel} on YouTube",
  "Equal or better than {n}% of today's players", "{n}% of players get this right", "Bring your {n}-day streak back",
  "Lock it in" (confirm your order), "Check" (check your four), "Shuffle", "Clear", "{n} lives left", "No clock".

## Hindi (new language, `hi.1.json`)

This is the whole game in Hindi for the first time: every interface line, every category's name, its two ends ("top",
"bottom"), what it measures ("property"), its range and basis line ("scope"), and the comparison sentences ("say").
**Tiles keep their names** (no cards to translate). Write the Hindi an Indian app like Paytm, Flipkart or Dream11 uses in
its Hindi version: everyday Hindi (Hindustani), Devanagari script, common English loanwords where people use them
("स्ट्रीक", "रैंक", "रश", "ऐप", "लिंक"), never stiff Sanskritised Hindi. Numbers stay in Latin digits. Brand and game
names stay as they are (Skala, Rush, Rank, YouTube, Instagram). Plurals: "one" and "other" forms, each with {n}.

## Your files (all in /Users/agosh/Game/rankup-viral/i18n/todo/r27/)

1. **`<lang>.1.json`, `<lang>.2.json`, ...: whole cards.** Write `<lang>.<n>.done.json` for each, shaped exactly like
   the to-do, with your words in place of the English:
   ```json
   { "ui": { "<English line>": "<your line>" },
     "say": { "<category>": { "q": "...", "than": "...", "up": "...", "down": "...", "justUp": "...", "justDown": "..." } },
     "decks": { "<category>": { "name": "...", "top": "...", "bottom": "...", "property": "...", "range": "...",
                                "scope": "...", "cards": { "<card id>": ["label", "detail", "fact"] } } } }
   ```
   Only the keys the to-do has. A card whose English detail or fact is "" gets "" in that place. Three items per card.
   "ui" lines that are plural (kind "plural"): an object with one string per form in "pluralForms", each with {n}.
   "say": keep every placeholder exactly ({x}, {X}, {t}, {d}, {v}, {l}); see how your language's file says it for an
   older category: `python3 -c "import json; print(json.load(open('/Users/agosh/Game/rankup-viral/i18n/<lang>.json'))['say']['stadiums'])"`.
2. **`<lang>.facts.json`:** write `<lang>.facts.done.json` as `{ "facts": { "<card id>": "<your fact>" } }`.
3. **Check:** `python3 tools/translate/check.py r27 <lang>` must print `ok`. A "check these numbers" list is a warning:
   look at each one. Never edit `i18n/<lang>.json` itself (it is merged after a second reader has read your work).

## How to work

- Do the files in order, writing each done file as you finish it (save as you go; a long job).
- When a name is unclear (a small Mexican town, a Korean drama from the 1970s), keep it as written and translate the
  detail.
- Do NOT use claude-in-chrome or computer-use. WebFetch/WebSearch only, and only when you're unsure how your language
  writes a name.
- Reply in under 150 words: what you translated, anything you were unsure of.
