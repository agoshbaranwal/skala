# Round 5 (9 Nov 2026): before he shares it with friends

His six notes, what they became, and how each is held in place.

| He said | What it became | Held by |
|---|---|---|
| "a lot of content that does not seem natural and feels ai. Especially due to all the full stops and the unreasonably long wordings" | Every line in the game rewritten short, no full stops; all 1,270 facts shortened (average 53 characters) with a script rejecting any added number or name. The privacy page stays in full sentences | `test/copy.test.mjs`: fails if a line ends in a full stop, glues two sentences, or a fact runs past 80 characters |
| "When I select a mode, the description is not highlighted enough. And the text of random or new category also mixes in." | His pick F: the rule of the mode is the biggest text on the home. "Put things in order" sits small above it. The random-category text is gone | `worlds` in `test/play.py`: the rule is the largest text, nothing about random categories |
| "The today's puzzle box is too crowded... Today's trivia should be the main text" | His pick H: "Today's trivia", one small line ("Fastest to slowest"), Play. Once played: "7 of 8", Share. Renamed everywhere | `worlds_quick` in `test/final.py`: exactly its name, one line, a button |
| "since choosing the modes changes modes for all category, I think the whole ui of the whole app should change once the mode changes" | His pick B, done properly: three worlds. The mode is the colour of every page, the tab bar, the game's board, road and hills, the tray, the phone's top bar. Changing mode spreads the new colour from the tile you tapped | `worlds`: every page, every mode, both themes, contrast measured with see-through layers worked out |
| "the categories should also have some personality and should not mix with each other" | Each of the 38 is a collectible card: a white frame, its own window colour, its own drawing colours and a pattern (`SK` in `src/art.js`). Same card on You, in the game and in Higher | `worlds`: 38 different colours, every frame white |
| "when I click it ... it becomes so distorted that it does not look like a fire at all. The movements can be minimal while looking realistic, polished and detailed." | The shape stays a fire. Licks a third of what they were, blobs gone, sway halved, launches half as high. The life moved inside: nested layers of heat, fine threads rising, small licks at the edge, a tip that melts into the air. A tap is a small flare | `fire` in `test/final.py`: a tap changes under 30% of the outline, under 16% taller, and is still visible; the biggest milestone stays under 1.75 tall |
| "difficulty should be at the top between logo and streak" | A pill between them on a phone, opening to three choices with a short caption; all three in a row at the top of the page on a computer | `worlds`: its position is measured |

## What each colour means

The world's colour is the place. White is content and what's chosen. Yellow is go: Play, the tile in your hand. Mint is right, coral is wrong. The dark room is only for the fire's own moments.

| | Page | Why |
|---|---|---|
| Classic | violet `#4B2FD0` | the brand, the thinking mode |
| Rush | magenta `#BE1277` | hot and quick; chosen over crimson because a crimson page competes with coral, which means wrong |
| Higher | teal `#0A6E7D` | clear air, going up |

Today's trivia and friends' challenges are Classic games, so they are violet whichever mode is chosen. Dark theme keeps each world's hue, quieter.

## Kept on purpose

- The privacy page stays in full sentences: it's a legal text.
- The fire's dark room stays dark: fire needs one.

## A fresh review, and what came of it

An independent reviewer went through all 99 screens and listed 29 problems. Acted on, among others: the line after each tile now reads like speech ("15 times taller than the Eiffel Tower", from a new `as` field on 1,092 cards), Rush moved off crimson, categories that looked alike got their own colours, Weight and River length redrawn, 365 tile descriptions made speakable, Friends and its debates brought into the colour rules, the sticky mode bar made a solid band, Higher's end shows the answer in mint, the waiting fire given tongues.

Kept, on purpose:
- Tiles keep their climbing colours (his ruling), rather than going all white. The top of the climb is paler now, so it no longer looks like the yellow tile in your hand.
- The button on the end panel still says Home though the tab says Play.
- On a first visit on a computer, Today's trivia sits above the streak, because there is no streak yet.
- Pages inside Friends keep the tab bar; Settings does not.

## Checks at ship (9 Nov 2026)

Last full runs: final.py 380 of 381, play.py 2,236 of 2,237 (including 146 for the three modes in light and dark, with contrast worked out through see-through layers). Both misses were checks still expecting the old wording and colours: updated, and those parts re-run and passing. One more fire check added afterwards (20 of 20 in that part). Planted bugs: 32 of 33 in the last full run; the one that slipped through had a check that depended on chance, so it was tightened and now catches it. Engine, reminders, link previews, the wording test and all 38 decks: 39 of 39. The live site at phone and computer size: 46 of 46.

**Not checked:** a real iPhone or Android phone (feel, sound, the fire on their graphics chips, the colour change on Safari). The Apple project has never been compiled and the Android app has never been built.
