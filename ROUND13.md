# Round 13 (11 Nov 2026, evening): the name everywhere, and the analytics dashboard

## His words

- "Can you update the new name everywhere? Even in the analytics, etc. Everywhere you can. Not sure if you can do this in
  vercel and git too."
- "Also make all the necessary changes to the analytics dashboard. Also call it analytics dashboard. Make it more
  informative and include things I need to understand its virality etc. Keep it simple in design."
- On the move card ("Same game, new name. Your 12-day streak and your records come with you"): "no one cares about this
  streak yet. There are not many users ... If it is possible to only show the user this message, 'This app is now
  Skala,' to only those users who have actually used it before, then do it. Else, I don't think this is needed."
- "buying the domain will not happen in the near future. In case my linkedin post goes viral and a lot of people end up
  sharing the app, yes then I will buy the domain."
- "I am going away from my system, dont ask any questions. you have full autonomy, take judgement calls where necessary"

## What each became

| He said | What it became | Held by |
|---|---|---|
| The name everywhere | The game's address is now **playskala.vercel.app** (skala.vercel.app belongs to someone else; "playskala" matches playskala.com if he buys it). The GitHub repo is **agoshbaranwal/skala** (old links redirect), the Vercel project **skala**, the package **skala**. Sign-in links go to the new address (Supabase Auth; the old one stays allowed). The page's own address, link previews, sitemap, robots, privacy page, the Android app's host and icons, the reminder's contact, the store listing, the store guide, README, GO-LIVE all say Skala and playskala.vercel.app | `names`, `test/move.py` |
| ... the places I found still showing the old name | The streak picture people share drew the **old T logo** and printed **triviw.vercel.app** under the fire; now the Ordo mark and the game's own address. Shared pictures saved as triviw.png; now skala.png. `scripts/make-icons.py` still drew the old logo and could have overwritten the icons: deleted (tools/make-assets.py makes them). The store and install pictures (9 Nov) showed the old home and name: made again | `streak`, `names` |
| "This app is now Skala" only for people who played | No card and no tap any more: triviw.vercel.app goes straight to playskala.vercel.app, carrying what the device saved after a # (never sent to a server). Someone who had played sees "Triviw is now Skala" for 5 seconds, once; someone who only visited or never came sees nothing. The device's random code comes along, so the dashboard counts one player, not a new one | `test/move.py` |
| Analytics dashboard | `analytics.html`, titled "Analytics dashboard"; old counts links (with their key) land there, from either address. Same key | `counts`, `round9` |
| ... more informative, virality | New: the **viral factor** (new players brought in by shares ÷ players; above 1 it grows by itself), the **share loop** (shares sent → visits from them → new players → played a game → shared it on), players who shared, shares per player, new players per share, time from a share to its first new player, the **longest chain** (friends of friends of friends), **where new players came from** a day at a time (a friend's share, his own ?r= links, straight to the site), **what spreads best** (each kind of share: shares, visits, new players), people moved from the old address. Kept: return rates, what people play, categories, his own links, players a day, Settle it | `counts` (the page), the database's own numbers checked on planted data (below) |
| ... simple design | One column, white cards, the game's font, two bar charts, longer tables folded away; light only (his rule) | looked at, computer and phone |
| The domain | Nothing bought. DOMAIN.md has the steps for the day he buys one | |

## Judgement calls

- **A new address now, not later.** He said "everywhere you can" and buying a domain is far off; a viral LinkedIn post
  would have spread "triviw" links for a game called Skala. With few players the move costs almost nothing now; the
  move code from Round 12 does it.
- **Internal names stay**, as he ruled for the `rankup:` keys: `TriviwNative`, `window.TRIVIW_CLOUD`, the
  `TRIVIW_*` settings on Vercel and GitHub, and the page's `triviw-version` mark (old cached pages look for it to update
  themselves; renaming it would strand them). No player sees these.
- **The Supabase project is still called "triviw"** on its dashboard: its command-line tool has no rename. Optional, for
  him: Supabase, the project, Settings, General, Project name.
- **The store listing's category is Puzzle**, not Trivia, and "trivia" left the keywords; "quiz" stays as a search word.
- **The LinkedIn launch pack** (Claude Doc) is renamed and says Skala, playskala.vercel.app, two ways to play, and the
  analytics dashboard; its drafts no longer call the game trivia ("a game where you don't need to know the answer").
  Lines about trivia as a kind of game, and the quoted old invite, stay.
- **No full planted-faults run**: every one of the 68 file faults still finds its target and none of the code they
  guard changed; the parts touched were run (below).

## Found on the live numbers, and fixed

- The share loop said "0 visits from them" and "1 new player": a new player counted a friend's link with no share code
  (a room link, or a challenge from before codes), the visits didn't. Both now use the same rule
  (migration 20261111000001).
- A viral factor of 0.02 was labelled "Some spread". Now: "Not spreading yet" under 0.1, "A little spread" to 0.4,
  "Spreading" to 1, "Growing by itself" from 1.
- The charts skipped quiet days; every day from the first with activity to today is drawn now.
- **A Round 12 miss:** the install manifest still said "A daily trivia game ... three ways to play", and the icon's
  long-press shortcut said "Today's trivia". Fixed; `names` now reads the manifest too (shown to fail on the old text).
- Two of the "came over from the old address" in the live numbers are my own checks of the move.

## Checks

| Check | Result |
|---|---|
| `npm test` | 107 of 107 |
| `python3 test/move.py` | all good: played (message once, then never), visited, nothing saved, played on both, an old analytics link |
| `python3 test/final.py counts round9 names streak streak2 links rush ways database` | 284 passed, 1 failed: a check that still expected the old address in the link preview; corrected, `names` 20 of 20 |
| `python3 test/update.py` | all good |
| `python3 test/final.py counts` after the fixes | 16 of 16 |
| `python3 test/final.py names` with the manifest check | 21 of 21; with the old manifest put back, it fails on all three lines |
| The dashboard's numbers on a scratch database with planted events (7 players, a chain A → B → C, a ?r=linkedin visit, a returning device, a moved one) | every number as planted: 2 brought by friends, 1 by his link, 2 straight; longest chain 2; 3 hours from a share to its first new player |
