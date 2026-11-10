# Round 9 (10 Nov 2026): the research, put to work

His note: "I agree with 100% of your recommendations and we need to work on each and every one of them".
His picks, then what each became and what holds it in place. Stage 1 is below; Stage 2 (new categories
and the four fan packs) and the last step (the domain) follow.

## Stage 1: the first game, today's result, friends, filming, measuring

| He picked | What it became | Held by |
|---|---|---|
| Measure first | Every count now carries the category a game ended in and how many tiles were placed. Every link that leaves the game carries a short random code (`r`), so a visit can be traced to the kind of share that brought it. No name and no device code ever goes with a share. The counts page shows new players (second game, next day, a week later), which shares bring people, each category's games and average score, and a new player's first game | `round9` (the code is counted once, on the first visit, against the share that sent it), `counts` |
| First game: "B Pick what you like" | A brand-new player sees **What do you like?** with six subjects. A tap starts a well-known category in that subject; **Not now** goes home and is remembered. The first three games are on Easy unless they choose a level; then Medium. Someone who came by a link goes straight into the game, unasked; anyone who has played before is never asked | `round9` |
| Today's result: "B A label" | Under the squares: **Top 30% today** and **Better than 72% of today's players**. On a bad day: **A hard one: 64% of today's players got 3 or fewer**. Nothing shows when fewer than five other people have played, or when neither line would be true and kind. Both Share buttons and the shared picture carry it | `round9` (each other device counts once by its latest result; your own and older ones don't) |
| Friends: "B Record + who played" | The Friends tab lists the people you've played with in the last 60 days, newest first, with your record ("Asha 1 · You 1") and **Played today** or **Nudge**. Nudge sends that person today's link. A game for two shows the record between you at the end. About says friends can see if you played today | `round9`, `rooms` |
| Filming: "A Film mode" | Higher's settings have **Film mode**: the score big at the top, the two cards, the web address at the bottom in yellow, the buttons faint (Exit still works). It stays upright on a computer too. The question line is kept, so a video says what is being compared | `round9` |
| Sign-in: "Turn it on now" | **Save your progress** is offered on the site (never required), so a streak follows a player to a new phone. The iPhone app still doesn't ask | `account` |
| Search | Searching by everyday words: "cricket", "movies", "Ronaldo", "spotify", "basketball" find their categories | `round9` |
| First group: "Friends' group chat" | `docs/LAUNCH-KIT.md`: what to send and when, and which numbers to watch | the kit |

## Kept on purpose

- The question line stays in film mode (his mockup left it out); without it a video doesn't say what is compared.
- Today's comparison never says something unkind: below 40% better and with fewer than 30% doing as badly, it says nothing.

## Found while checking, and fixed before shipping

- On the live site and in the iPhone app, film mode would have shown "triviw.vercel.app/go" (shared links pass through
  /go). It shows "triviw.vercel.app". Held by `round9` and a planted fault.
- Film mode on a computer: the big score and the address sat at the far left while the cards were in the middle, and
  the category's name was cut. Now one upright column; `round9` checks that the four parts line up.
- The friends list on a 320 px phone cut long names and the record ("Christophe…"). The button now moves under the
  name instead; the record is never cut.
- What do you like?: long subject names were split mid-word ("Знамени-тости", "Beroemd-heden") and the Russian "Кино и
  сериалы" ran into its drawing. Names now get smaller to fit, whole. `round9` checks Russian, Dutch and German at 320 px.
- Four Japanese names were cut on small phones (already so in Round 8): now their short usual forms (エブエブ,
  シェイク・イット・オフ, インディアナポリス・スピードウェイ, Untitled Goose Game).
- The language sweep (`test/sweep.py`) now visits Round 9's screens too: the first visit's question, today's comparison on
  a good and a hard day, the friends list with people in it, and film mode (`SWEEP_ONLY=round9` for just those).

## Left for Stage 2, on purpose

- About 60 long film and place names are cut on placed tiles on 320 to 360 px phones in es, pt, fr, de, it, nl, ru and id
  (measured by `test/fitlangs.py`; exactly the same on the Round 8 code). The fix is shorter usual titles with a second
  reader, the same work as Stage 2's translations, so it goes with them.
- The share pictures still write "triviw.vercel.app" by hand; the domain step changes them with the address.

## Checks at ship (10 Nov 2026)

| Check | Result |
|---|---|
| `python3 test/final.py all` | 1,215 of 1,215 in the full run; `round9` then grew to 65 checks (Russian, Dutch and German names on a small phone, the film column, the address without /go) and `counts` to 11, both passing after the last changes |
| `python3 test/play.py` | 2,239 of 2,239 |
| `npm test` | all passing (engine, wording, translations, every deck) |
| `python3 test/final.py faults` | 72 of 72 planted bugs caught. One slipped at first ("a count with no number is stored as 100000"): it was planted in the old five-part count call, which the game no longer uses; it now targets the new one, and a new check (a game started or a share stores no number) catches it |
| `python3 test/fitlangs.py` | Japanese clear at every width; the other languages exactly as in Round 8 (see "Left for Stage 2") |
| `python3 test/sweep.py` (13 languages, 6 widths) | the old screens' counts match Round 8's; Round 9's screens show only the known tab bar over a list that scrolls |

**Not checked:** a real phone (the friends list, the first question and film mode were seen at phone sizes in headless Chrome only); a real crowd for today's comparison (seeded players only, until people play).
