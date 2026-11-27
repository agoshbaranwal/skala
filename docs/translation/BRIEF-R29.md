# Translating Round 29 (27 Nov 2026): the new Play, the Quiz's questions, challenges

Skala is a trivia game: players put things in order by a hidden number. English is the source; you write your language's
version. `BRIEF.md` holds the rules that never change (accuracy first; the names people in your language really use;
short wins on a small phone; standard words, the words big apps in your language use; facts at most 80 characters, one
sentence, no full stop at the end, the same numbers). `BRIEF-R27.md` and `BRIEF-R28.md` hold the house style of the game's
buttons. This brief adds what is new.

## Your files
- `i18n/todo/<lang>.json`: what is missing, with the English. Write `i18n/todo/<lang>.done.json` in the same shape
  (BRIEF.md shows it). Check with `python3 tools/check-translation.py <lang>`; it must print `ok`.
- **Never run `node scripts/i18n-todo.mjs --merge`** and never edit `i18n/<lang>.json` yourself: the lead merges.

## What the new lines are
- **Play, the home** (new this round): "Today's game" (one game a day for everyone), "Waiting for you" (a friend's score
  to beat), "Beat it" (the button), "{name} got {n}" ("Riya got 16": a first name and a score), "Your categories",
  "Keep going", "New this week", "All topics", "All" (a link to every category of a topic), "Search".
- **Favourites**: a heart on every topic and category. "{x} is on Play" / "{x} is off Play" (a short message after a tap:
  {x} is a category or topic name), "Favourite: {x}" (what a screen reader says for the heart). The first visit:
  "Pick your favourites" (a title in big capitals), "Skip", "Start playing", "Up to {n} for now" (a short message when a
  4th is tapped), and the note, in the owner's words: "You can change what Play shows anytime: tap the heart on any topic
  or category". Keep it as plain and friendly as the English.
- **Ways to play**: Rush, Quiz, Rank (keep your existing words for these). Rush has a clock choice shown as "∞ s" or
  "{n} s" (seconds: use your language's short unit; ∞ stays as it is). "Clock: {x}" is a screen-reader label.
- **The Quiz's questions** (shown in big capital letters above a photo of the thing, so "it" is the thing pictured): "How
  tall is it?", "How much does it weigh?", "When was it founded?", "How many people live there?" and the rest. Make each a
  short, natural question; it may need to fit two lines of big type on a phone, so prefer the shortest natural form.
  "Pick {n}" is the question for "tap all that fit" ("Pick 2": tap the two that are true; the line under it says
  "Taller than the Eiffel Tower (330 m)"). "{x} first" is "put in order, tallest first" ({x} = "Tallest").
- **Units after a number** (keys ending in `@@unit`, for example "runs@@unit"): the plural noun that follows a number,
  "15,261 runs", "20 lakh passengers", "3,000 restaurants". Write only the noun (lower case where your language does),
  never the `@@unit` part. If your language puts a counter word or a different word order, write what reads right
  directly after a number.
- **Ends of a list** ("Most people", "Fewest people", "Born latest", "Born earliest", "Holds most", "Holds fewest", "Most
  wickets"...): the labels at the top and bottom of a ranked list. Short.
- **Challenges**: "Send it back" (the button to reply to a friend's challenge with your own score), "{name} challenged you",
  "You beat {name}'s {n}!", "A tie with {name} on {n}", "Send today's game", "When a friend plays it, their score shows
  here", "Send", "A friend" (when a friend gave no name), "Save your scores", "Keep your scores on every device", and the
  privacy line "When you play a friend's challenge, your first name and score go back to them and are deleted after 30
  days".
- **Rush pause**: "Paused", "{s} s left", "Go on" (the button that starts the clock again).
- **Rank's screen-reader lines**: "Above {x}", "Below {x}", "Between {a} and {b}", "Choose a place with the arrow keys,
  then Enter", "drag it into the line, or press Enter, then the arrow keys and Enter".

## Changed tiles and categories
- **26 tiles have a new English detail** (the line shown before the answer). The old ones gave the answer away ("The
  larger of Mars's two moons", "Fastest land animal"). Translate the new detail fresh; it must describe, never rank (no
  "largest", "fastest", "highest" in a detail). The todo lists each tile's label, detail and fact: keep your existing
  label and fact if they are right, and write the new detail.
- **3 categories have new names**: "States and union territories of India", "Sizes in space", "Peaks and passes of
  Europe". Use the usual words in your language.

## Checks
- Every placeholder kept exactly ({n}, {x}, {name}, {a}, {b}, {s}, {deck}).
- No full stops at the end of buttons, labels or questions' ends other than the question mark.
- `python3 tools/check-translation.py <lang>` prints `ok`.
