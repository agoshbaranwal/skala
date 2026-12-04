# Translating Round 30, after the release (4 Dec 2026): Block, and shorter descriptions

`BRIEF.md` holds the rules that never change (accuracy first; the names people in your language really use; short wins
on a small phone; the standard words big apps in your language use; no full stop at the end of a label or a
description). `BRIEF-R27.md`, `BRIEF-R28.md` and `BRIEF-R29.md` hold the game's house style. Keep your language's form of
address (du/tu/ты/kamu/sen; você; आप) as in your existing lines.

## Your files
- `i18n/todo/<lang>.json`: what is missing, with the English. Write `i18n/todo/<lang>.done.json` in the same shape
  (BRIEF.md shows it). Check with `python3 tools/check-translation.py <lang>`; it must print `ok`.
- **Never run `node scripts/i18n-todo.mjs --merge`** and never edit `i18n/<lang>.json` yourself.

## The new lines: Block
Both app stores ask games where players see each other's names for a way to block a player, next to Report.
- "Block": a quiet link next to "Report" (keep your word for Report in mind: the pair should read like the pair in
  big apps in your language, e.g. Instagram/WhatsApp's "Block").
- "Block a player": the title of a list of names to choose from.
- "Block {name}?": the question before blocking ({name} = a first name).
- "You won't see their names, games or challenges, and they can't join your games": the line under that question.
- "{name} is blocked": a short message after blocking.
- "Blocked players": a row in Settings and the title of its page; "Unblock": the button beside each name there;
  "You haven't blocked anyone": the page when the list is empty; "Loading": shown for a moment while it loads.

## The changed descriptions
The English `detail` of some cards was shortened so it fits the Rush card, which shows the label and up to THREE lines of
the description on a half-width card on a 390 px phone (about 15-17 characters a line in Latin scripts, 9-10 in Chinese
or Japanese). Your translation must fit three lines too: aim for at most about 45 characters (Latin, Cyrillic), 28
(Chinese, Japanese, Korean). Translate the NEW English: it describes, never ranks (no "largest", "fastest"); keep the
useful hint (nationality, field, place); drop filler words first. The todo lists each card's label, detail and fact: keep
your existing label and fact if they are right, and write the new detail.

## Checks
- Every placeholder kept exactly ({name}).
- No full stop at the end of buttons, labels or descriptions.
- `python3 tools/check-translation.py <lang>` prints `ok`.
