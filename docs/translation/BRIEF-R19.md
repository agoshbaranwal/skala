# Translating Skala's Round 19 lines (13 Nov 2026)

Skala is a game: players put tiles in order by a number (box office, followers, goals, year...). Every tile has a
name (label), a one-line description (detail), sometimes a fun fact shown after the answer (fact), and the name as it
sits inside a comparison sentence (as). The English is the source; you write your language's version.

The rules in `docs/translation/BRIEF.md` still hold (accuracy first, the names people in your language use, short wins,
standard words, facts at most 80 characters with no full stop). Two things there are out of date: the game is now
called **Skala** (not Triviw), and there is no "Trivia" mode any more (the two modes are Classic and Rush).

## Your files

- `i18n/todo/<lang>.json`: what to translate, with the English.
- Write `i18n/todo/<lang>.done.json` (with Python, so it is always valid JSON), shaped like this:
  ```json
  { "ui": { "<English line, the key exactly>": "<your line>" },
    "decks": { "<deck id>": { "name": "...", "top": "...", "range": "...", "scope": "...",
               "cards": { "<card id>": ["label", "detail", "fact", "as"] } } } }
  ```
- Check: `python3 tools/check-translation.py <lang>` must print `ok`. **Never run the merge command**, never edit any
  other file (others are working beside you).
- Look first at how your language already says things: `i18n/<lang>.json` (the "ui" lines, and `decks.<id>` for a
  category's name, top, bottom, property, range and cards). Match its words: what it calls a streak freeze, a medal,
  Call it, a call, Blind rank, Classic, Rush.

## Part 1: the category lines whose English changed ("changed" in each deck)

Each deck in the todo may have `"changed": { "<field>": { "en": "<new English>", "now": "<your language today>" } }`.
Write the new line for each field into the deck's done entry (`decks.<id>.<field>`). The English changed to say
**exactly what is counted**, so make yours exact too; keep "now" if it already says exactly the new English.
- `name`: the category's name, e.g. "All-time Olympic medals", "NBA career points". Short: it is a title on a phone.
- `top` / `bottom`: the two ends of the scale, shown big at the top and bottom of the board, e.g. "Most followers" /
  "Fewest followers", "Highest fee" / "Lowest fee", "Latest debut" / "Earliest debut". Short (a few words).
- `range`: one line naming both ends, e.g. "Most followers to fewest followers". Your language's natural way to say
  "from A to B" (German "Von ... bis ...").
- `scope`: NEW. A short note under the category's name on the play screen saying what is counted, e.g. "Summer and
  Winter Games together", "Regular season only", "Waiting time included". No full stop.

## Part 2: tiles (cards) whose English changed

The detail lines now carry the one fact a player needs to rank them (how big a glass of milk, which version of a film).
Translate each card completely: `[label, detail, fact, as]`. Keep every number and unit (240 ml, 80 g, 283 g). River
names joined by a dash (Ob–Irtysh) are river systems: use your language's usual names for each river, same dash.

## Part 3: the new interface lines ("ui"), with where each appears

- Theme switch (a button beside the language flag): "Light theme" (switches to the light look; "Dark theme" exists).
- You page: "Hi {name}" (title when we know their first name; an emoji follows it). "How medals work" (the label of a
  "?" button). Streak page: "About freezes" (label of a "?" button about streak freezes).
- Blind rank (a friend game: rank five tiles you can't see the numbers of): "{x} had nowhere to go" (said after a game
  about the tile that had no free slot left, {x} is its name). "This five, played by" (heading over a board of everyone
  who played the same five tiles). "A friend" (a player with no name on that board). "Blind rank, {name}" (first line of
  a share message, {name} is a category).
- Opinions (rank five things by taste, then compare with a friend): "{x}: you put it {a}, {name} put it {b}" ({x} the
  thing, {a}/{b} places like "1st" or "5th", {name} the friend). The lists, each a question then five items:
  - "Worst excuse for being late": "My alarm didn't go off", "Traffic was terrible", "I forgot", "I was on my way",
    "My phone died"
  - "Most annoying habit": "Chewing loudly", "Always being late", "Phone at the table", "Dishes left in the sink",
    "Replying with just k" (replying to a message with only the letter k, meaning "ok")
  - "Best snack at 2 am": "Instant noodles", "Leftover pizza" (others exist already)
  - "First thing to save in a fire": "My phone", "Old photos", "My passport", "My laptop", "The pet"
  - "Worst way to wake up": "An alarm clock", "Cold water", "A barking dog", "A phone call", "Building work next door"
  - "Worst thing on a holiday": "Rain every day", "Lost luggage", "Food poisoning", "A missed flight", "Sunburn"
  Funny and natural in your language; short, a phone tile.
- How well do you know me (a friend ranks things the way they think you would): "Basically {name}'s twin" and
  "You know {name} perfectly" (score lines, warm, {name} is the person who made the quiz). "Tell {name} my score"
  (a button that sends the score to them).
- Call it (predict an order; points once the real result is in): "Make your own call" (button: write your own
  question). "Everyone's calls" (heading: what each person predicted). "Decided" (the result is in). "Films" (a topic
  label, like "Football" and "Cricket"). The three ready-made questions, keep names exactly:
  "Premier League 2026–27: who finishes highest?", "IPL 2027: who finishes highest in the league?",
  "Which makes the most worldwide by 31 January 2027?" (about films' worldwide box office).
