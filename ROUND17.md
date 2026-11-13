# Round 17 (11 Nov 2026, night): three friend games people really play, in place of Settle it and Know me

## His words

- "The games Settle it and Know me are not good enough as of today. By that I mean, I don't see a real life usage or a
  real life positioning. What can we do? Search for most common similar games then let us build exactly those. But these
  should be something that people genuinely play a lot with each other or share a lot."

## The research, and his picks

Mockups with the evidence: https://claude.ai/artifact/SvfdSY8HA5NWvMyu8HNQGU. What the research found: the strongest
proof is for the daily puzzle with a share grid (Skala has it) and for predicting an order before it happens (ESPN's
bracket game, 26.6M entries in 2026); friend polls spread fastest (tbh, Gas: 5M installs each) but fade; blind ranking
(a big TikTok/YouTube trend) and "how well do you know me" link quizzes (hundreds still live, India first on BuddyMojo)
fit Skala best, with weaker numbers; Settle it overlaps with WhatsApp's own poll button.

He picked **B Blind rank, C How well do you know me, D Call it**, and **remove Settle it and Know me** (their links
still open).

## What each became

| Game | How it plays | Held by |
|---|---|---|
| Blind rank | Pick a category; five of its tiles come one at a time; tap a slot from 1 to 5 for each, before seeing the next; a placed tile can't move. The end: how many are in the right place, the five in their true order with their numbers, each marked. Challenge friends sends a link that deals them the same five in the same order, with your score and name to beat. Goes into History. Wears the difficulty chosen | `friendgames` |
| How well do you know me? | Pick a list (foods, holidays, weekends, superpowers, pets, drinks), put it in your order, your first name, Make my quiz. Friends open the link, rank it, and see their score, your real order and the board of who knows you best; you see the same board from Your games on the Friends tab. Nobody sees your order or the board before ranking it; you can't answer your own | `friendgames`, server rules |
| Call it | Write a question about something still to happen and 3 to 6 options, lock your own call, send the link. Friends lock theirs (they see who has called it, never how). When it's decided you enter how it ended, once: everyone is scored, 3 points for each exact place and 1 for one place off, and the table shows who called it best. No calls after the result | `friendgames`, server rules |
| Settle it, Know me | Gone from the Friends tab. Their old links still open them (and `?go=settle`, `?go=knowme`) | `friendgames`, `settle`, `knowme` |

The server: `supabase/migrations/20261111000003_friend_games.sql` (quizzes, quiz_answers, calls, call_picks; quizzes go
after 60 days, calls after 120).

## Judgement calls

- **Blind rank is facts only** (Skala's categories, scored against real numbers). The mockup also showed opinion lists
  compared with friends; How well do you know me already covers opinions, so one game doesn't do both.
- **Call it has no deadline field**: calls close when the maker enters the result, the simplest rule a group understands.
- **Points**: 3 for the exact place, 1 for one place off, the bracket games' kind of scoring.
- **Lists of numbers travel as JSON** to the server, like every other friend game here.

## Found while building, and fixed

- The Call it page took an old `.ru-call` style (every page gets a class named after its state): names on its table
  came out in capitals. The state is `callit` now.
- New lines broke the house rules (a full stop, two sentences in one line); reworded. The copy, i18n-key and language
  tests now read the new file too.
- The script grew past its size limit with three games: 570 KB / 170 KB gzipped now (was 520 / 155).

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| `python3 test/final.py friendgames` (new) | 33 of 33: both devices, the server rules (no order or board before ranking, no answering your own quiz, only the maker settles, once, no calls after) |
| `python3 test/final.py friendgames names langs langs_wide tabs history coach rooms passphone counts` | 888 passed, 3 failed (a Dutch word cut on a computer, a play count carrying a number), fixed: `langs_wide counts friendgames` 155 of 155 |
| `python3 test/final.py settle settle_alone` (old links and routes) | 66 of 66 |
| Planted faults: Blind rank scores everything right, Settle it back on the tab, plus Settle it's three | 5 of 5 caught |
| `python3 test/play.py` | 2,198 of 2,198 |
| Translations | 53 lines in 12 languages; the second reader's fixes applied (betting words out: pt "bolão", de "Tippspiel", id "jitu", zh "竞猜"; Russian game name and one line) |
| German and Russian on a 320 phone | nothing cut on the new screens except a long category name in the Blind rank header, now ending in "…" |
