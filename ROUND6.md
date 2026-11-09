# Round 6 (9 Nov 2026): settings in the game, playing with friends, thirteen languages

His note, what it became, and how each is held in place.

| He said | What it became | Held by |
|---|---|---|
| "inside the game, if it is not rush or playing with friends, could there be an option to change the difficulty. Maybe inside a gear icon next to question mark" | A gear right after the question mark, in Classic, Rush and Higher (which also got its own "?"). It opens a sheet over the game. Difficulty shows in Classic, Higher and World Tour; not in Rush, games with friends, today's trivia or practice. With nothing placed it changes at once; with tiles placed it says "Hard starts a new game" first | `gear` in `test/final.py` |
| "buttons to turn down or off volume or any other option that could be useful" | Sound is Off, Low, Medium or High everywhere (Medium is the old loudness; whoever had sound off stays off). Also vibration, the fact after each tile, less motion, dark theme, language, send feedback. The Settings page has the same controls | `gear` |
| "the existing game modes ... play them with a friend. They could send an invite link" | **With a friend** beside Play (his pick B), and Play together on the Friends tab. A link opens a shared room: Classic, Rush, Higher or World Tour, the same tiles for everyone from one seed. Start begins everyone waiting together, or friends play later and land on the same list. Live scores along the top, one results list, Rematch | `rooms` and `room_rules` |
| "And maybe any other option if possible" | Pass the phone: the same game on one phone, each person in turn, no internet needed | `passphone` |
| "the option to change the language? Easy to find ... extremely accurate" | 13 languages. A flag on its own at the top beside the streak (his note: no word "English"); the names only after a tap. The phone's language decides on a first visit, English otherwise | `langs`, `test/i18n.test.mjs` |

## How the words were made accurate

| Step | What happened |
|---|---|
| Names | 45–50% come straight from that language's own Wikipedia page |
| Tiles | 2,319 tiles per language (names, lines, facts) translated in full, with the form each name takes mid-sentence |
| A second reader | A separate reader compared every line of every language with the English: **5,273 corrections**. Real catches: Gandhi called "Führer" in German, "Male" (bad) for the capital of the Maldives, a Korean slur for the mute swan, "Porcupine" for hedgehog in Brazil, film titles left in Taiwanese forms on the mainland file |
| The interface | 647 lines per language written by one translator and rewritten where needed by a second, who read real sentences the game builds from real tiles |
| The machines | Every line present, every placeholder kept, plural forms right for each language, no number changed (centuries and decades written the local way were read by people), no English left, nothing cut off on a 360-pixel phone |

Every number on a tile is written the language's way (1,2 Mio. in German, 120万 in Japanese, 500 v. Chr.). Sentences like "15 times taller than the Eiffel Tower" are rebuilt for each language's grammar (`say` and `cmp` in `i18n/<code>.json`); `I.join` in `src/i18n.js` handles de + el = del and its cousins. A link shared from another language has its preview in that language with a picture that carries no words.

## Kept on purpose

- The privacy page stays in English: it's the legal text.
- Indian Settle it lists stay English-only; other languages get universal ones instead.
- Arabic and Indian languages are left out (his note on India; Arabic needs the whole layout mirrored).
- Sign-in stays off (`TRIVIW_SIGNIN`), so the database's other uses don't ask anyone for an account during testing.

## How it's built

- `src/i18n.js`: `tx("English text")`, `tn(3, "tile", "tiles")`, `tnw`, `rich`. English is the key, and stays exactly as it was.
- `i18n/<code>.json`: one file per language (interface, sentences, units, every tile). The build copies it to `dist/lang/`; a player fetches only their own.
- `src/friends.js`: rooms and pass the phone. `supabase/migrations/20261109000000_rooms.sql`: the room's tables and functions (7 days, first names and scores only).
- `scripts/i18n-keys.mjs`: finds every line the game can show. `test/i18n.test.mjs` fails if one escaped.

## Checks at ship (9 Nov 2026)

| Check | Result |
|---|---|
| `npm test` (game rules, previews, words, language files, decks) | 103 of 103 |
| `python3 test/final.py` (every part, against the stand-in server and a real Postgres) | 991 of 991 |
| `python3 test/final.py faults` (bugs planted on purpose, one at a time) | 48 of 48 caught |
| `python3 test/play.py` (real play-throughs, 15 minutes) | 2,241 of 2,241 |
| Fresh readers, one per language, looking at 29 real screens | 13 languages; what they found is fixed |
| Dark theme, looked at by eye | all 29 screens, in English |
