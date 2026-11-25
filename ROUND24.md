# Round 24 (25-26 Nov 2026): Call it every week

## His words

- "call it should show a timer. And it should renew weekly. And make a leaderboard of people who called it right and how
  many. Make it such that once people make the call, they cant change it. Also since these are major topics from around
  the world (could have been about Jensen Huang returning as well) - any kind of biggest global topics. Doomsday was a
  good idea. etc. Then see what other things you need to add or remove to make it a fully working section"
- Also: update the LinkedIn launch pack; the post goes out on 1 December.

## His picks (mockups in the chat, one batch of questions)

| Question | His answer |
|---|---|
| The leaderboard: who shows by name | **A: friends by name, everyone else only as a place** ("Number 14 of 312 players"); his Round 19 rule, never a stranger's name, stands |
| Who keeps it running every week | **A helper does it all**: on his Mac, enters results from the named source and writes the coming weeks' calls |
| What counts as "called it right" | He asked how results are found ("I hope this is reliable?"). My call: your number 1 is the real number 1; points (+3 the exact place, +1 one off) break ties. The verdict card he saw in mockup 3 |
| New calls a week | **3** |

## What each became

| He asked | What it became | Held by |
|---|---|---|
| A timer | Every open call shows its time left on the list ("16 days left", red under a day: "11 h left", "42 min left"); a call's page counts down ("4 days 6 h", "5 h 12 min"), every second in the last hour ("42:17"), with the exact closing time under it | `round24`, faults |
| Renew weekly | New calls open every Monday (the week's line: "Week 1 · new calls every Monday"); a call saved for next Monday never shows before then. The question in every language comes from the server with the call, so a new week needs no new app. The first three weeks are written (data/callit/weeks.json, every fact checked twice); from week 4 the helper writes them | `round24`, faults |
| A leaderboard of who called it right and how many | A yellow Leaderboard card on Call it ("You: 2 right · Number 14 of 312 players") opens a page with This week / All time: your place among everyone (and "Top 5%" once at least 20 are ranked), your friends by name with their right calls. Friends = people you've played a room with (60 days) or called the same friends' call (120 days). A stranger's name never shows | `round24`, faults |
| Once made, a call can't be changed | "Lock my call" opens one step, "Lock in your call?" with the order and "You can't change it after this": Lock it in / Go back (the two-step lock prediction players know from Superbru). Change my call is gone, for events and friends' calls alike; the server refuses a second call from the same phone | `round24`, `round22`, `round21`, faults |
| Biggest global topics | Films, football, cricket, tennis, tech, awards, music, games, sport, each with its colour; rupee or Bollywood calls only in India; never politics or scandal except as a neutral number (company value). Every result is a strict order from one named source (no knockouts or award counts: ties) | `round24`, the helper's rules |
| A fully working section | The result opens on its verdict ("You called it right · 12 of 15 points · 67% of players called it right · Number 3 of 41 players") with its source ("Source: formula1.com, 7 Dec"); Past calls under the open ones, each with its points; a call that couldn't be decided says "Called off · Nobody scores"; a wrong result can be fixed for 24 hours (everyone re-scored); the dashboard shows what needs him first and the helper's last run | `round24`, faults |

## The helper (scripts/callit-helper.mjs)

Once a day at 09:30 (launchd, `npm run callit:install`; it starts, works and exits, nothing stays running):
1. Results due: Claude, headless (web search and pages only, no browser, no MCP servers), finds the final order; it is
   entered only when the named source and one more agree on final figures. Cancelled: called off. Anything unclear:
   flagged on the dashboard ("Needs you: ...") and tried again the next day.
2. The next two weeks each get 3 calls, written in English and 12 languages, a second pass re-reading the translations,
   then checked here (code, options, times, source, languages) before they are saved.
3. A line on the dashboard: when it ran and what it did.

Checked with a stand-in for Claude on the test server (a result entered, a disputed one flagged, a bad call refused, five
calls written for the right Mondays, the second reader's change kept, the line on the dashboard). The real Claude call
reached Claude and was refused: the `claude` command on this Mac is signed out ("OAuth session expired"). It needs
`claude login` once (that also brings back Job Hunter's helper, which uses the same sign-in).

## Found and fixed on the way

| Found | Fix |
|---|---|
| A ready-made question lived in the game's code (to be translated), so every new call would have needed a new app (the Android app ships the files inside) | The question in every language travels with the call from the server |
| The result card's points and line were white on white (the contrast check didn't visit Call it's new pages) | Card colours; the contrast check now visits a decided call, the leaderboard and the lock-in step, light and dark |
| Four new topic colours under 4.5 to 1 with white (Sport 2.9) and the green "called it right" in dark mode | Darker chips; a lighter green in dark mode |
| Six planted mistakes still pointed at the older copies of functions this round redefined: planting one would have quietly brought back the old version | Pointed at this round's migration |
| The leaderboard reused "{n} right", which in Japanese and Chinese says tiles placed right | Its own line ("2 right" calls) |
| The leaderboard's unchosen tab was unreadable on the violet page | Its own colours |
| The server refused a call saved with an empty translations field (null) | Treated as no translations |
| The first run of every check in one go since Round 21: the thaw's cracks came out all one length about once in thirty thaws (his 10 Nov note: "uneven"), and `every_count` still expected plays of Blind rank (removed 14 Nov) and "taste" (Know me's old name) | Crack lengths from a set that never repeats a value more than twice; the check expects today's games |
| A helper reading the calls loader's options ran it, and it went to the live server (nothing landed: the live server didn't have the function yet) | The loader touches the live server only with `--live`; both scripts print how to use them for anything they don't know |
| The fact check of the nine written calls | Doomsday closes on 14 Dec (Italy may open on the 15th) and is settled from the studios' figures (Box Office Mojo has no worldwide opening); company value drops Apple and Amazon (Apple's lead made number 1 a gimme); Billboard closes before its tracking week; King closes before any paid previews; "best-selling game of 2026" replaced (GTA VI's lead and a mid-December report would give it away) by the US box office on Christmas weekend |

## Translations

36 lines in 12 languages: two translators, then two different second readers (14 + 14 lines changed: Spanish, Italian
and Portuguese "1 h left" grammar, German "Treffer", Dutch "Geannuleerd", Chinese 本次不计分...). `i18n/PENDING.md`: 0.

## Checks

| Check | Result |
|---|---|
| `round24` (new) | 40 / 0 |
| Every part in one run (the first since Round 21), after the fixes above | 2,662 / 4, the 4 fixed and rerun: `round10` + `round24` 75 / 0 |
| `langs` + `langs_party` + `langs_wide` + `names_fit` (13 languages at phone widths, now with Call it's list, countdown, a decided call and the leaderboard) | 517 / 0, 885 / 0 |
| `play.py` | 2,213 / 0 |
| `npm test` | 110 / 0 |
| Planted mistakes, the full set (his "release" rule) | **167 of 167 caught**, every one planted once (14 new this round; 6 older ones pointed at this round's functions). The one first missed, the result card white on white, showed only in light mode: the contrast check now looks at a decided call in both |
