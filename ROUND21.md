# Round 21 (14 Nov 2026): the last round before going wide

## His words (14 Nov 2026)

- "Today the fire seems wobbly. How can we give it characteristics of an actual fire. Also, the fire design (texture,
  colours, lines) aren't going along well with the design of rest of the app."
- "In multiplayer games, the descriptions are not at all understandable. Give completely different versions for each and I
  will choose."
- "After I choose Call it, I should see images if the tiles are of something relevant. Real life most relevant images."
- "The freeze cubes look too generic. Not self explanatory ... Find how other apps do it ... copy the best one."
- "Today, the home (play) page actually looks like a game. I need you to make the Friends section look like a game as well.
  I don't want you to copy the home page design ... Research different design ideas if you need to."
- "Description of classic shouldn't be 3 mistakes and you are out. It should be something like - drag and drop in the
  correct order."
- "When someone chooses a category and classic and rush appear, is there a way to make absolutely sure that someone who plays
  one mode also tries another? Let's brainstorm."
- "On the continue tab. You don't need to write 1 tile placed, 1 hearts etc."
- "The dark and light mode button and its design of sun and moon aren't going along with the rest of the app."
- "What other places can I see analytics for skala? give me links."
- Planted faults, middle way (only the touched parts during a round; the full suite on "release" or a change for every
  player). Translations, middle way (English during a round, i18n/PENDING.md, one batch on "release" or past ~40 lines).
- "Check the whole app to see if there are opportunities ... more polished and better than before, both content and design."
- "A complete intensive analysis of the whole app to check if it is viral-worthy or not ... full and complete autonomy."
- "This is the last round before we share this app with the masses and upload it to the Google Play Store. If there is
  anything that we haven't done, let me know."

## His picks (mockups: https://claude.ai/artifact/8RVixQZ69BnTXEMzx2QuzC, a copy in mockups/round21-choices.html)

| Question | His answer |
|---|---|
| Fire | **C, Sticker** (white rim, shine, the app's thick shadow; real-fire motion; no dark outline; the brown card goes) |
| Freezes | **B, one frozen flame with a count**; a covered day pale blue with a snowflake; "Streak freeze" |
| Friends page | **A, the games table**, but "the design is still not looking good at all ... the box of blind rank is too narrow. The yellow boxes inside blind rank are just not well drawn ... this page needs some major update ... a lot more work. I mean it: a lot." |
| Light/dark button | **A, filled, same circle** |
| Play together line | **D**: "Play live with friends. Highest score wins" |
| Blind rank | **"Remove this game mode: blind rank."** |
| Know me line | **D**: "Find out which friend knows you best" |
| Call it line | (second set, in the style of his picks) **D**: "Make your prediction. Find out which friend was right" |
| Classic line | **B**: "Drag and drop them into order" |
| Both modes | **A, D and G**: the other mode one tap away on every end screen ("make sure that you improve the design"); "New" on the sheet for a mode not yet played in that category; today's Play opens on the other mode once today's puzzle is done (changes Round 20's rule) |
| Call it pictures | **A, free-licence photos** (home grounds, lead actors, credited; letter tiles for own calls) |
| Live presence | **Show it, with Join** (while the room waits; "Playing now" once started) |
| Saving progress | "The most user-friendly way ... minimal monetary investment" → **Google + a progress code** |
| Android | "Full functionality ... easy to maintain, upgrade, and expand ... future-proof. It is okay if it takes time." → my call: **Capacitor** (as the iPhone project) |
| Players in Europe | "I want the most accurate analytics, but minimal data ... search online ... we should brainstorm and discuss this further." → a discussion with options at the end of the round; nothing about analytics changes until he picks |

## Research (research_notes/Round 21/)
freeze_and_fire.md, friends_page_and_modes.md, launch_and_play_store.md, real_images.md, viral_2026.md,
analytics_privacy.md.

## What each became

| He asked | What it became | Held by |
|---|---|---|
| The fire: real fire, the app's look (pick C) | `src/flame.js` draws a sticker fire: a white rim, the app's thick shadow, a shine, red tips to a pale core, no dark outline. Beside the main body two side tongues grow, lean out and thin away on their own clocks; a little flame breaks off the tip about every half second, one side then the other; the base stays put (the whole body no longer slides sideways, which read as wobbly). Every mood and moment kept (lit, dozing, at risk, frozen, gone out, extend, milestone, freeze, thaw, break, relight, tap). The streak card is the deep violet of today's puzzle card, not dark brown | `fire` (39 checks, new: white rim, no dark outline, side tongues, break-offs, frozen tongues still), faults |
| Freezes (pick B) | One frozen fire (the streak's own flame in ice) with ×2 on it, labelled "Streak freezes", on the streak page, on You's streak row and in the moment a freeze is earned. A day a freeze covered is pale blue with a white snowflake in the week row and the calendar | `streak`, `round19`, faults |
| Friends page: a game, not a list (pick A, "a lot more work") | The games table: Play together (wide, yellow), Know me (pink), Call it (green) as boxes set down a little crooked, each with its own drawing on the lid in the fire's sticker style, a lid edge and a side; a sticker only when something is live ("Join Riya", "Riya is playing", "3 friends answered", "Closes 18 Dec", "Results are in"); a box with something live gives a nudge now and then. Under it, the people you play with as chips: a live dot, Join, Playing now, Played today or Nudge, and your record ("You won 1 of 2") | `round21`, `friendgames`, `round9`, `contrast` |
| Who's in a room (pick: show it, with Join) | New server function `friends_now`: friends (people you've shared a room with) who are in a room now; Join while it waits, Playing now once started; only friends hear it, never a phone's code. A phone waiting in a room says so every 15 s | `round21`, faults (a stranger sees who is in a room) |
| One-liners (his picks) | Play together "Play live with friends. Highest score wins"; Know me "Find out which friend knows you best"; Call it "Make your prediction. Find out which friend was right"; Classic "Drag and drop them into order" | `round21`, `copy.test` (his two-sentence lines allowed by name) |
| Blind rank: remove it | Gone from the Friends page, the links, Your games, previews and the tests; an old Blind rank link opens the Friends page with "This game is no longer available"; past games stay in History | `friendgames`, `preview.test` |
| Call it pictures (pick A) | 33 free-licence photos from Wikimedia Commons: the home ground of every Premier League club and IPL team, and the lead actor of each film; team colours as a band and a code; author, licence and source of each in `data/callit-photos.json` (read from Commons' own records) and on a Photo credits page; no crest, logo or poster anywhere; a call friends make up gets letter tiles in a colour of its own | `round21` (photos load, credits complete, letters for own calls) |
| Try both modes (picks A, D, G) | A: after every game in a category, under Play again, the other mode in that category in its own colours (Rush hot orange to pink with a ticking stopwatch; Classic violet), New on it if never played there. D: on the sheet, New on the mode not yet played in that category (once the other one has been). G: today's Play opens on the other mode once today's puzzle is done in one | `round21`, faults |
| The unfinished game | The category and Continue; no tiles or hearts line (and none on today's card either) | `round21`, `play.py` |
| Light/dark button (pick A) | A solid moon (violet) and a solid yellow sun, in the same circle | `round21` |
| Saving progress ("most user-friendly, minimal money") | First built as Google + a progress code with a QR. He, on seeing it: "we never discussed on a qr code or progress code. why is it being built ... I told you to do what works in real life, with what users are most used to. I have never seen these." Taken out the same day (never committed or live). Now: Continue with Google only; the save card shows once Google is switched on at the server (the game asks the server's sign-in settings, so no release is needed after his 10-minute setup, docs/GOOGLE-SIGNIN.md); the email box is retired for new players (2 emails an hour on the built-in sender); players signed in by email stay signed in | `account`, `round21` |
| Link previews (relayed: "When I share this app on WhatsApp or anywhere else, the preview is not nice ... looks good, is relevant, and is easily comprehensible") | Every link now names what it shares and has a picture drawn for it, in the game's sticker look (`api/og.mjs`): **a plain link**: "Put things in order" with two tiles already in order (Burj Khalifa 828 m, Eiffel Tower 330 m) and the next to place (Big Ben ?); **today's result**: the link now carries the category and score, so the preview reads "Worldwide box office puzzle" / "Today's puzzle · 7 of 8 · Can you beat it?" with the category's drawing and a 7/8 sticker (it used to say "Eight tiles today" with a generic picture, even for Rush); **a score to beat**: the category's drawing and the score (was a generic Eiffel Tower picture); **Call it**: the question as the title, his line "Make your prediction. Find out which friend was right", the crystal ball from its box, an event's teams in their colours (it used to show the removed Settle it's picture, and an event's link had no question at all); **Know me**: "How well do you know Asha?" / "Can you guess Asha's favourite foods?" with three of the list on tiles (was "See if friends can guess your favourites", said to the wrong person). Pictures speak the link's language. Call it's shared message uses his line too ("Lock your order before it's decided" retired) | `preview.test` (11, new: today's category and score, a quiz's list, a call's question and line, an event's teams, every picture drawn 1200×630) |
| Call it, audited (relayed: "the 'Call it' section logic should be sound ... If its current features can be upgraded in any way - do it without asking. It should be highly playable") | Every path walked: make, pick, lock, change, closing times, the result, scoring, events and the crowd, friends' calls, Your games, links. **Fixed**: anyone could enter a ready-made event's result by sending the device name "skala" (now refused for every event; checked live: no event had been touched); a friends' call that closes far ahead (allowed up to 400 days) was deleted 120 days after it was made, before it closed (now 120 days after the latest of made, closed, decided); the maker could not change their own call while calls were open; a mis-tapped result was final forever (now the maker can fix it for 24 hours, with a "Fix the result" link). **Upgraded**: once it's decided you see your own call scored row by row (+3 green in place, +1 yellow one off, +0), so the scoring needs no words; "Send the results" now carries your points with the coloured squares and who called it best (an event: your place among everyone), where it used to send only the question; a result you haven't opened says "Results are in" on Call it's box and on its row in Your games until you look (friends' calls too, where before only events did, and forever); on an event, after you've made your call you see the crowd's call so far once at least 10 have called it (fewer could give a stranger's call away), and "N players have called it" | `round21` (22 new checks), `friendgames`, `round19` (229 / 0 together), faults (8 new) |
| Players in Europe (after the release, his pick: "Keep as it is. Add consent for UK and Europe"; then, on mockups A/B/C: "a small pop up either at the middle of the screen or at the bottom ... extremely generic ... See how big established apps/games do it ... As few number of words as possible"; then, on two small plain mockups: **1, at the bottom**) | Counting stays as it was everywhere else. In the UK, the EU, Norway, Iceland, Liechtenstein and Switzerland a small plain card sits above the tabs on first open: "We use cookies to improve the game. Privacy", Reject and Accept the same size, the usual banner words in each language. Nothing is counted for them, not even the visit or Vercel's page count, until Accept; Reject is kept and never asked again. A Cookies switch in Settings, for everyone. The card hides during a game. Where: the phone's time zone at once, and the connection's country from `api/where` (yes or no, nothing kept), for a phone set to another zone. The privacy page says so | `round21` (16 new checks), faults (4 new) |
| Android (his yes: the SDK licence and the upload key) | Licence accepted, upload key made (in `android/` of both copies of the project, never in git), the first Play Store file built and signed: `android/app/build/outputs/bundle/release/app-release.aab`, version 1, 13 MB | |
| Analytics links | In the report | |
| Players in Europe ("brainstorm and discuss") | Research in `research_notes/Round 21/analytics_privacy.md`; nothing changed; options in the report | |

## Found and fixed on the way

| Found | Fix |
|---|---|
| Live since Round 19: the ready-made events' questions were white text on a white card (the card wasn't on the list that gives white cards their dark ink) | On the list; a new `contrast` check reads every word on the main screens in light and dark against what is behind it |
| The pink and green Friends boxes, and the first Rush card, were too pale for white text | Deeper colours; held by `contrast` and `play.py` |
| Old Blind rank links | Open the Friends page with one plain line |
| The fire's tip could jolt about once in ten: three hard caps in its shape (height, width, wave) put a corner in the motion when a surge carried it past them, and a dive could start on top of a surge | Smooth caps (the same values in normal use), the height's up/down softness blended instead of switched at 0, and a surge and a dive never stacked. Worst tip jolt over 30 fires: 0.040 (was up to 0.064; the bar is 0.05) |
| Two fire checks were coin tosses (one fire, at a random moment of its breath, read just under the bar about once in ten) | They measure three fires: liveliness averaged, the tap's reach the middle of three. The bars are unchanged |
| At 320 px wide, the new points on a decided call squeezed "Manchester City" until the word broke | Tighter rows and a smaller photo on the scored list; `langs_party` checks every language at 320 |
| History's "This week": the three labels sat at different heights when a value was a name | Labels on one line |
| Anyone could enter the result of a ready-made Call it event (the server checked only that the device matched the event's maker, and the events' maker is "skala") | Events refused outright in `settle_call` (migration `20261114000003`); results only from the dashboard, with its key |
| The privacy page described Blind rank, Settle it and "nothing saved" for quizzes (they are saved since Round 17), and said "for everyone" | Rewritten: what is kept where, the progress code, presence, reports, processors, 13 and over, deletion |
| The site's files were sent "check again every time" (every visit re-asked for every file: Vercel's free plan counts requests) | Versioned files cached for a year, fonts a month, pictures a week |
| A server error (5xx, or the host pausing) went straight to the player | The offline copy answers instead, so solo play goes on |
| No way for Play's reviewers to see players can report what others type | A Report link on friends' calls, quizzes and rooms; reports on the dashboard |

## Spread (his "full autonomy" ask, from research_notes/Round 21/viral_2026.md)

- Today's share line gets a word for top scores ("Perfect" 8 of 8, "Excellent" 7 of 8) and the streak ("🔥 6-day streak"); Rush's share shows at most 10 squares and the best run.
- "N friends played today" with their faces on today's card, for players who have friends in the game (LinkedIn's own games spread on that line).
- Event days: on 25 Dec today's puzzle is the box office, on 26 Dec cricket (the Boxing Day Test); one line per date in `src/engine.js`.
- The launch plan (post format, channels, share codes, what to measure) is in the report.

## Checks

| Check | Result |
|---|---|
| `npm test` (every category fits to play, the words, the copy rules, the build, link previews) | 109 of 109 |
| `test/play.py` (the game itself, phone and computer) | 2,206 passed, 0 failed (after the Rush card and New tag got deeper colours: its contrast check caught them) |
| `test/move.py` (the old address moves people over) | all good |
| `test/final.py`, every part in three groups | 2,181 passed and 13 failed on the first run: old checks for things this round changed on purpose (the email box, Blind rank, the old Friends cards, the unfinished game's count line) and one time-of-day assumption (London and India on different dates after midnight in India). All fixed and their parts run again: `round9`, `round19`, `account`, `rooms`, `langs_wide`, `gear`, `names_fit` 455 / 0, then `round19` + `account` 150 / 0 |
| `round21` (this round's own checks) | 63 / 0 (before the progress code came out; run again below) |
| `contrast` (new: every word on the main screens readable, light and dark) | 18 / 0 |
| `fire` (rewritten for the sticker fire) | 39 / 0 |
| Languages after the translation batch: `langs` + `langs_wide` + `names_fit` | 622 / 0 |
| `langs_party` + `contrast` + `round21` + `friendgames` after the batch | 666 / 1 (Portuguese "closes" sticker cut at 320 wide; stickers now wrap), then `langs_party` 546 / 0 |
| Translations | 48 lines in 12 languages, first translator then a different second reader per language; the second readers changed 2 to 5 lines each (a missing "you" on the friend record in Japanese, Chinese, Russian and Turkish; an Italian date that would read "il 8"; stickers that would be cut). `i18n/PENDING.md`: 0 |
| Translations, second batch | 5 lines from the Call it audit and the link previews, 12 languages, a translator then a different second reader (who rewrote the link-preview quiz line in Italian, Portuguese, Russian and Turkish so it reads right with every list and any name). `i18n/PENDING.md`: 0 |
| Everything again after the Call it audit, the previews and the translations | `npm test` 110 / 0; `play.py` 2,212 / 0; `final.py` in three groups: 411 / 0, 1,544 / 13 (all one cause: a word broken at 320 px on the new scored rows, fixed, then `langs_party` + `langs` 1,063 / 0), 308 / 1 (a fire check's coin toss, fixed with the fire's own roughness, then `fire` five runs in a row 39 / 0); `round21` + `friendgames` + `round19` 229 / 0 |
| A look at every screen | Phone light and dark, and the computer: home, topics, the sheet, a Classic game, its end, Rush, Friends, Call it and an event, Know me, Play together, You, the streak page, History, Settings. Found: the History labels (fixed); nothing else wrong |
| Planted mistakes | **The full suite** (his rule: this round changes the fire, the Friends page and the play sheet for every player). 131 planted, 130 caught on the first run. The one missed: "the edge waves stand left and right like a campfire": its check had been deleted this round along with the old "never two tongues" rule his fire pick replaced, though the edge-wave half of the rule still holds. The check is back for the edge waves only; that fault then caught (131 of 131). Before the run every fault was checked to plant (one had to follow the fire's new height line). The game's files were compared with a copy afterwards: unchanged |
| Release (14 Nov 2026) | One commit (b272b0e) as Agosh, pushed; 3 database changes (presence, reports, Call it) dry-run then applied, the live functions read back (events refuse a result from the game; no event had been touched); deployed to playskala.vercel.app; iPhone and Android projects synced |
| The cookie card (after the release) | `round21` 105 / 0 with `contrast`; `langs_wide` + `names_fit` + `streak` + `nudge` 136 / 0; `counts` + `links` + `round9` + `gear` + `knowme` + `database` + `account` 260 / 0; `langs_wide` + `names_fit` + `contrast` + `tabs` + `nudge` + `reminders` 153 / 0; `npm test` 110 / 0; the 4 new planted faults caught, and those of `counts`, `links` and `gear` (one of which had to follow the counting line the card changed: 135 of 135 now plant); the card at 320 px in German, Russian, French and Japanese; live: the card in a Berlin time zone with Vercel's count held back, none in India with it loaded, `api/where` answering yes or no with nothing cached; committed e9965cb, deployed; the Android file rebuilt with it |
| The live site | `livecheck21.py`, looks only, nothing written: the new pages and photos served, the link previews (today's category and score, the pictures for today, an event and a quiz drawn at 1200 × 630), year-long caching, then on a phone in English and German and on a computer: the moon, the games table with a live sticker, Call it's three events readable with photos, no progress code or email box, the streak page's frozen fire, console clean. All good |
