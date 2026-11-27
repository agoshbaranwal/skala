# Skala launch: every organic channel that fits (Round 30 research, 28 Nov 2026)

Research and drafts only. Nothing here was posted. Agosh posts everything himself.

## How to read this

**How sure each rule is:**
- **[read]**: I read the rule on the platform's own page (link given).
- **[copy]**: Reddit blocks automated reading of reddit.com, so these subreddit rules come from Rankhog's dated copies of
  each sidebar (rankhog.com/subreddits/...; Rankhog sells Reddit tools, and some of its pages show post dates later
  than their "checked" date). They are close to the real thing, but **open the sidebar before posting**.
- **[unverified]**: I could not read the rules. They come from a search snippet, a mirror, or nothing at all. Treat as unknown.

**Sizes** are as given on those pages, with the date they were checked.

**Times** are in UTC and India time (IST = UTC + 5:30).

**One finding changes the plan: Skala is built with AI, and several big communities ban AI content.** r/india bans
"AI-generated content", r/de removes "mittels KI erstellte Inhalte", r/WebGames has a "No AI Slop" rule, and The Dles
submission form asks whether the game "include[s] content produced by Generative AI". The code was written with
Claude Code, but the puzzles are real numbers from real sources, people checked the translations twice, and
the pictures carry licences. So the honest answer to "is the content AI-generated" is **no for the puzzles, yes for
the code and the weekly Call it questions** (the `claude` command writes those). Say that plainly wherever you're asked.
Where AI is the story (r/ClaudeAI, r/vibecoding, Show HN), lead with it. Where AI gets posts removed, don't hide it, and
don't make it the headline either.

## 1. Link codes: the game reads `?r=`, not `?s=`

The game already tracks link codes (src/more.js, line 1920): it reads **`?r=`** and keeps the code only if it matches
`^[a-z0-9]{4,12}$`, meaning **4 to 12 lowercase letters or digits, with no hyphens**. So `?s=r-trivia` would not be counted:
`s` is already used by game links (src/more.js, line 1737), and the hyphen fails the check. The dashboard section
"Your own links" (analytics.html) lists each code with its Visits, New visitors and Played a game. Codes already in
docs/LAUNCH-KIT.md: `linkedin`, `whatsapp`, `redditcric`, `redditfoot`, `redditbolly`, `directory`, `creator01`.

Pattern used below: the first letter says what kind of place it is. **r** = Reddit, **d** = directory, **l** = launch
site, **f** = forum or Discord, **s** = social, **w** = WhatsApp, **t** = Telegram, **q** = quiz club or Quora,
**n** = newsletter, **c** = creator, **b** = beta testers. Example: `https://playskala.vercel.app/?r=rwebgames`.

Two things to know:
- Counting starts only when the player says yes in places that ask for consent first (`counting()`, src/more.js, line 1974).
  **European numbers will come in low** until visitors agree.
- A code you post is not the same as the random 6-letter code inside a friend's share. Keep your own codes as words.

## 2. The top 10, in order

| # | Channel | Why it's here | Code |
|---|---|---|---|
| 1 | Daily-game directories (dles.gg, The Dles, Dle Hunt, relaydle, Wordleverse, Listdle) | They exist so people can find a new daily game. Listings are free and permanent. Trivia sections run from 83 to 277 games each. | `ddlesgg` etc. |
| 2 | Your own WhatsApp groups (family, college, office, friends) | India's main sharing channel. The game's challenge links are made for it. | `wfamily`, `wcollege`... |
| 3 | Indian quiz clubs and the college quiz circuit (KQA, QFI, IIT and college quiz clubs) | Thousands of people who already love trivia. A club can turn a link into a weekly contest. | `qkqa`, `qqfi`, `qclub01`... |
| 4 | r/Cricket on a big match or auction day (IPL auction, 16 Dec) | About 1.9M members, a lot of them Indian. The Rank game's cricket runs fit. | `rcricket` |
| 5 | Show HN | The made-alone-with-Claude-Code story plus a game anyone can try without signing up: exactly what Show HN asks for. | `lshowhn` |
| 6 | r/ClaudeAI, r/ClaudeCode and r/vibecoding, plus Claude's own "share your build" form | 1.2M, 506K and 401K members. The build story is on topic there, and Anthropic says it features builds. | `rclaudeai`, `rclaudecode`, `rvibecode`, `lclaude` |
| 7 | r/WebGames and r/playmygame | The two Reddit communities made for posting browser games (150K members in r/WebGames). | `rwebgames`, `rplaymygame` |
| 8 | Product Hunt | One day of tech-crowd attention, plus a permanent page. Lower fit for a game, so it goes later. | `lphunt` |
| 9 | Android closed testing (12 testers) through friends, quiz clubs and the Testers Community Google Group | Store launch is blocked until this is done. It also gets your first real users. | `btest` |
| 10 | Your own Reels and Shorts recorded in Film mode, on match days | Short video is where Indian cricket fans are. A Kantar survey Google cited says 96% of Indian cricket viewers watched cricket on YouTube or Shorts in a month. | `sigreel`, `syt` |

Next in line: r/SideProject (883K), r/IndieDev (478K), Peerlist Launchpad (popular with Indian makers), the Lemmy
dailygames community, the Thinky Games and dles.gg newsletters, Web Curios.

**Skip**, because they ban it or don't fit (details in section 3): r/InternetIsBeautiful ("No Webgames"),
r/trivia (no self-promotion or outside links), r/Wordle (only NYT Wordle), r/india and r/de (no self-promotion,
no AI content), r/developersIndia and r/gamedev (no self-promotion or showcasing), r/startups (monthly thread only),
BetaList (paid only now), Sporcle forums (zero tolerance for spam).

---

## 3. Channel by channel

### A. Daily-game directories (do these first: free, permanent, made for this)

Submit each one once. Each gets its own code, so you can see which one sends players.

| Site | Size and trivia section | How to submit | Notes | Code |
|---|---|---|---|---|
| **dles.gg**: https://dles.gg/ | 1,238 games, **Trivia 101** [read] | "Submit a Game" page (https://dles.gg/submit-game). It must be a free daily browser game not already listed. Submissions are reviewed. [read] | Starting a weekly newsletter of new games (https://dles.gg/newsletter) [read] | `ddlesgg` |
| **The Dles** (aukspot): https://dles.aukspot.com, list on GitHub https://github.com/qubit10/dles | "over 500 curated dles" (544 numbered) [read] | Form https://tally.so/r/mOKOea, a GitHub issue, or edit `src/lib/data/dles.json` [read] | Its definition of a dle: "changes everyday" and "has the same version for everyone"; no login. **The form asks "Does this game include content produced by Generative AI?" (Yes/No)** [read]. Answer truthfully: the puzzles are real data, the code is AI-written. Its maker also has a "Let's play Wordle and more" video series (https://aukspot.com/videos/lets-play-wordle-and-more-7) [read] | `ddles` |
| **Dle Hunt**: https://dlehunt.com/ | 1,244 games, **Trivia 178** [read] | https://dlehunt.com/submit (needs an account: Google, Discord or email). The team reviews every submission. [read] | Ranked by ratings, plays and favourites; no upvote button. The submit page had text aimed at AI tools, which I ignored. | `ddlehunt` |
| **relaydle**: https://relaydle.com/ | 402 games, **Trivia 154** [read] | Paste the URL at /submit, confirm up to three themes, "reviewed within days", no account [read] | Its **win-screen rail** swaps traffic between games: needs "50 daily players minimum", one script tag on the result screen, "no fee, no paid placement and no revenue share" (https://relaydle.com/for-creators) [read]. Worth it once Skala has 50 a day. | `drelay` |
| **Wordleverse**: https://wordleverse.net/ | 2,889 puzzles, **Trivia / Knowledge 277**, 335 language editions [read] | https://wordleverse.net/submit [read] | Has a Discord and r/wordleverse [read]. Language editions suit Skala's 13 languages, so submit language versions too (e.g. `?hl=de`). Treat that as untested. | `dwlv`, `dwlvde`... |
| **Listdle**: https://listdle.com/ | 958 games, **Trivia 83** [read] | "Suggest a game" (/submit) or contact@listdle.com [read] | | `dlistdle` |
| **dailydle** | curated; has a trivia section [unverified: from its BetaList and Product Hunt listings] | "submit your own game for review" [unverified] | May include "clearly labeled sponsored placements" [unverified] | `ddailydle` |
| **dle.directory**: https://dle.directory/ | unknown (the site blocked my reader) | Footer has "Submit a game" [unverified] | | `ddledir` |
| **wordle.today**: https://wordle.today/games | 1,587 games, "General knowledge" 110 [read] | No submit link in the part I could read [unverified] | | `dwtoday` |
| **dailies.games**: https://dailies.games/ | hub with creator rankings | The team picks games; no public submit route found [read, from its Product Hunt page] | Email the maker through Product Hunt | `ddailies` |
| **Lemmy dailygames**: https://lemmy.zip/c/dailygames | 4.37K subscribers [read] | Post it. Rules are "Be nice" and "Don't cheat"; nothing about posting your own game [read] | Members share daily scores, so post a score with the link | `fdailylemmy` |

**What to write in the description box** (keep it short; the game shows itself):
> Skala. A free daily trivia game: put five things in order by a number (heights, populations, cricket runs, box office,
> prices). Same puzzle for everyone each day, plus quick modes when you want more. No sign-up. 13 languages.

**When:** any weekday. Do all of them in Week 1 so the listings are live before the posts in Weeks 3 to 6.

---

### B. Reddit

A rule that holds everywhere: post from your own account, with some normal history behind it, and answer every comment.
Third-party guides say Reddit's old "9:1" ratio is no longer a site-wide rule [unverified], but r/india still uses a 1:10 tolerance, and most
communities judge you by your history [copy]. Never ask for upvotes. Post each community only once.

#### India first

**r/Cricket**: https://www.reddit.com/r/Cricket/ · about 1.9M members (Hive Index, synced 8 Nov 2026) · "News, banter and
occasional serious discussion on the great game" [read on thehiveindex.com/communities/r-cricket].
- *Rules:* **[unverified]**. I could not read the self-promotion rule. A copy of its wiki says self posts with no body
  text get removed, and a 2019 rule bans streams and copyrighted content. Read the sidebar and, best of all, **ask the mods
  by modmail first**: "I made a free cricket-runs puzzle; is it OK to post once on auction day?"
- *Why:* the Rank game has cricket runs, and r/Cricket's Indian members turn up on big days.
- *Draft (self post, with text):*
  > **Title:** I made a free daily game where you put cricketers in order by career runs. How many can you get?
  >
  > I've been building this on my own since early November. One of the modes gives you five players and you sort them by a
  > number (Test runs, ODI wickets, that kind of thing). Today I got 3 out of 5 and argued with myself about two of them.
  > It's free, no sign-up, works in the browser: playskala.vercel.app/?r=rcricket
  > Happy to fix any number you think is wrong. Every one has a source.
- *Best time:* the IPL 2027 auction day, **Wed 16 Dec 2026** (reported for ITC Grand Goa from 11:00 IST; not formally
  confirmed by the BCCI as of the articles I found, e.g. crictracker.com). Or an India v Sri Lanka match day: ODIs
  13 to 19 Dec, T20Is 22, 24 and 27 Dec (openthemagazine.com, khelnow.com). Post before play starts.
- *Code:* `rcricket` (or the existing `redditcric`).

**r/india**: https://www.reddit.com/r/india/ · 3.5M [copy, checked 22 Nov 2026].
- *Rules:* "We do not allow Self Promotion" (mods "may tolerate occasional self-promotion with a 1:10 ratio"), and rule 10,
  "We do not allow AI-generated content" [copy]. **Skip.** At most, comment where someone asks for India-made games.

**r/developersIndia**: https://www.reddit.com/r/developersIndia/ · 1.6M [copy, 20 Nov 2026].
- *Rules:* rule 14, "No Self-Promotion or Unsolicited Advertising": it "is not a platform for personal marketing,
  advertising, or audience building" [copy]. **Skip posting the game.** A how-I-built-it post with no link might survive.
  Ask the mods first.

**r/bollywood**: https://www.reddit.com/r/bollywood/ · size unknown · **[unverified]**. The mods have been fighting
PR accounts and removed review posts (per a BollyBlindsNGossip AMA reported by The Hollywood Reporter India). A new
account dropping a link will look like PR. Only post if your account already takes part there, and ask the mods first.
- *Draft:* "I made a free game where you sort Bollywood films by box office. Most people get Pathaan and Jawan the wrong way
  round. playskala.vercel.app/?r=rbolly". Check that claim against the real puzzle before using it.
- *Best time:* **24 Dec 2026**, the day *King* (Shah Rukh Khan) is listed to open (sacnilk.com, newsbytesapp.com; dates can
  still move).
- *Code:* `rbolly` (or the existing `redditbolly`).

**r/BollyBlindsNGossip**: ground rules include "no spamming" and "no PR marketing" (The Hollywood Reporter India) [unverified].
**Skip.**

**r/IndiaSpeaks, r/indiasocial, r/IndianGaming**: rules **[unverified]** (no copies found). r/indiasocial is the casual
one; if its sidebar allows "I made this" posts, it fits. Read the rules first.

**r/kpop**: https://www.reddit.com/r/kpop/ · about 3.9M (Hive Index, 4 Nov 2026) · rules **[unverified]**. Big K-pop
subreddits are usually strict. Smaller group subreddits sometimes allow fan-made content (r/illit: one post per 24 hours,
per a mirror [unverified]). Only worth it if the K-pop followers category is strong. Ask the mods. Code `rkpop`.

#### Made-it and build-story communities (global, English)

**r/WebGames**: https://www.reddit.com/r/WebGames/ · 149.7K [copy, 22 Nov 2026].
- *Rules (titles):* "P1: Webgame", "P2: Wait Three Months to Repost a Game", "P3. Post Titles Must Begin With the Game's
  Name", "P4. Posts Must be Direct Links to Single WebGames", "P5. Posted Games Must Not Require Signing Up.", "P6. No
  Referral Links", "P7. Compatibility", "No AI Slop" [copy]. An older wiki copy says big hosting sites must message the
  mods first, and that breaking any rule means a ban [unverified, mirror].
- *Note on P6:* `?r=` is your own tracking code, not a referral link, but a strict mod may read it as one. **Post the
  bare link** (playskala.vercel.app). Visits from Reddit still show in Vercel's referrer report.
- *Draft:* link post. **Title:** "Skala: put five things in order by a number (heights, populations, prices). New
  puzzle every day." First comment: "Made this myself. Free, no sign-up. Rush is the fast mode if you want more after
  the daily one. Tell me which category felt unfair."
- *Best time:* no pattern yet [copy]. Weekday afternoon US time, e.g. Tuesday 15:00 UTC (20:30 IST).
- *Code:* none in the link (see P6). Optionally `rwebgames` in the first comment only.

**r/playmygame**: https://www.reddit.com/r/playmygame/ · size unknown.
- *Rules [unverified, from mirrors]:* add a platform flair after posting ([Web] for games that work in phone and computer
  browsers), post at most once a month, give feedback to others. Paid games only on "Trailer Tuesday".
- *Draft:* "[Web] Skala, a daily trivia game where you rank things by a number. Looking for feedback on the first
  minute: did you know what to do?" + link + 2 lines.
- *Code:* `rplaymygame`.

**r/SideProject**: https://www.reddit.com/r/SideProject/ · 883.3K [copy, checked 28 Oct 2026].
- *Rules:* "No subreddit-specific rules were displayed" when checked; nothing on self-promotion or links [copy].
  Commenters elsewhere call it a feedback place, not an ad board [unverified].
- *Draft:*
  > **Title:** I built a daily trivia game on my own with Claude Code. Here's what I got wrong.
  >
  > Skala is a free daily game: put five things in order by a number. Heights, populations, cricket runs, film box
  > office, prices. It's on the web and Android, in 13 languages.
  > I'm not a trained developer. I built it in about 30 rounds with Claude Code. What went wrong: [two real
  > lessons, e.g. a picture lookup that silently swapped approved photos; translations needed a second reader].
  > Try today's puzzle: playskala.vercel.app/?r=rsideproj. I'd like to know where you got stuck.
- *Best time:* Monday 13:00 UTC (18:30 IST), Wednesday 08:00 UTC or Saturday 08:00 UTC (from 103 top posts) [copy].
- *Code:* `rsideproj`.

**r/IndieDev**: https://www.reddit.com/r/IndieDev/ · 477.5K [copy, 22 Nov 2026].
- *Rules:* only one rule listed ("Capsule Comparison Post Ban, Except on Wednesdays"); nothing on promotion [copy].
- *Draft:* a short screen recording (Film mode) of a Rush run + "Solo dev, first game. Daily trivia where you sort things
  by a number. Does the speed-up at the end feel fair?" + link.
- *Best time:* Wednesday 02:00 or 19:00 UTC, Friday 23:00 UTC [copy].
- *Code:* `rindiedev`.

**r/indiehackers**: https://www.reddit.com/r/indiehackers/ · 198.9K [copy, 29 Oct 2026].
- *Rules:* "Users can self promote their product 1 time using the Self Promotion flair" (for feedback) [copy].
- *Use your one post well:* the numbers post after two weeks ("X players, Y% came back the next day, here's what moved
  it"). Code `rindiehack`.

**r/ClaudeAI**: https://www.reddit.com/r/ClaudeAI/ · 1.2M [copy, 29 Oct 2026].
- *Rules:* rule 7, "Showcase your project in a way that helps educate and inspire others": the "project must be free to try
  and say so", "do not use referral links (link to the project is ok)", "Posts on the feed now require OP karma>100".
  Flair "Required on every post". Rule 10: manipulating votes is "an immediate permanent ban offence" [copy].
- *Draft:*
  > **Title (flair: Built with Claude / Showcase):** I'm not a developer. I made a 13-language trivia game with Claude
  > Code. What worked and what didn't.
  >
  > Free to try, no sign-up: playskala.vercel.app/?r=rclaudeai
  > What helped: [e.g. a written list of rules the code must keep, tests that check every language].
  > What hurt: [e.g. it once "fixed" a test by changing the test].
  > Happy to answer how I set it up.
- *Best time:* Tuesday 21:00 to 22:00 UTC (Wed 02:30 to 03:30 IST), Monday 20:00 UTC [copy]. Schedule it, or post Tuesday
  evening US time.
- *Code:* `rclaudeai`. Check your karma is over 100 first.

**r/ClaudeCode**: https://www.reddit.com/r/ClaudeCode/ · 505.8K [copy, 20 Nov 2026].
- *Rules:* "Simple project sharing belongs in the weekly showcase thread"; "No referral links, affiliate codes ... disguised
  ads, or repeated promotion" [copy]. Put the short version in the weekly showcase thread. Use a main post only for a real
  how-to (your setup, your checks). Code `rclaudecode`.

**r/vibecoding**: https://www.reddit.com/r/vibecoding/ · 400.6K [copy, 20 Nov 2026].
- *Rules:* "Links to your projects must include educational details explaining how you built them" [copy]. The same post as
  r/ClaudeAI, with more how-to. Best: Wednesday 13:00 UTC, Thursday 14:00 UTC [copy]. Code `rvibecode`.

**r/webdev**: https://www.reddit.com/r/webdev/ · 3.3M [copy, 29 Oct 2026]. Projects only on **Showoff Saturday**
("limited to Showoff Saturday"; other days "will be removed"), and rule 8 covers "LLM generated posts or comments" [copy].
One Saturday post about the web side (offline today's card, link previews drawn per link). Code `rwebdev`.

**r/AndroidGaming**: https://www.reddit.com/r/AndroidGaming/ · 438K [copy, 19 Nov 2026].
- *Rules:* "Self-promotion is allowed for active r/AndroidGaming members only", one post every 30 days, title starts
  "[DEV]", and posts "Must include official game titles and Google Play Store links" [copy].
- **Only after the Play Store listing is public.** Draft: "[DEV] Skala: Trivia Game. Free daily puzzle, sort things by a
  number. No ads." + Play Store link. Best: Saturday 13:00 or 18:00 UTC [copy]. You can't tag a Play Store link,
  so watch the store's own acquisition report.

#### Skip (rules read)

| Community | Why not | Source |
|---|---|---|
| r/InternetIsBeautiful (16.6M) | Rule "No Webgames"; a copy of the rule text adds "This includes quizzes, puzzles, etc." | [copy] rankhog.com/subreddits/internetisbeautiful |
| r/trivia | Sidebar copy: "No self promotion or outside links - This includes referral codes/links!" | [unverified, mirror] |
| r/Wordle (83.9K) | "Posts that are not about NYT's Wordle game are prohibited." | [copy] |
| r/gamedev (2.1M) | "No Showcasing Projects"; sends you to r/indiegames, r/playmygame | [copy] |
| r/startups (2.1M) | "No direct sales, advertisements, or promotional posts"; Monthly Share Your Startup thread only | [copy] |
| r/de (3.2M) | "Keine Selbstwerbung"; AI-made content removed | [copy] |

**Europe on Reddit:** big country subreddits (r/de above) ban self-promotion, so Europe should come through the
directories' language editions, Product Hunt and Hacker News, and challenge links, not Reddit. Before posting in any
language-specific community (e.g. a Spanish or French puzzle subreddit), read its sidebar. I did not check those.

---

### C. Launch sites

**Show HN (Hacker News)**: https://news.ycombinator.com/showhn.html [read]
- *Rules [read]:* "Show HN is for something you've made that other people can play with." It should be personally meaningful;
  "explain how and why you built it"; "make it easy to try without signing up". "Don't post quickly-generated one-offs;
  anybody can do that now." "Don't ask friends to upvote or comment." Title starts "Show HN".
- *Fit:* strong for the build story. The repo starts on 6 Nov 2026, and the rule against "quickly-generated one-offs" means **you must show the depth**: 30 rounds, 13 languages
  read twice, every number sourced, planted-fault tests.
- *Draft:*
  > **Title:** Show HN: Skala – a daily trivia game where you sort things by a number
  >
  > **Text:** I made this on my own since early November, using Claude Code for the code (about 30 build rounds, each one checked before it shipped). I'm not a trained developer.
  > Each day everyone gets the same puzzle: five things to put in order (heights, populations, cricket runs, box office,
  > prices). There's also a 60-second mode and a quiz. No sign-up, works offline once loaded, 13 languages.
  > Things I'd like feedback on: whether the first screen explains itself, and whether any number looks wrong. Every
  > one has a source on the credits page.
  > The hardest parts weren't the code: [one or two real ones].
- *Link:* `https://playskala.vercel.app/?r=lshowhn`
- *Best time:* one 2026 analysis of about 188,000 Show HN posts found the best slot is **Monday 00:00 UTC** (Sunday 7 pm US
  Eastern; 10.8% of posts reach 50+ points), and the worst is Thursday 06:00 UTC (2.6%) (danfking.github.io, 23 Apr 2026)
  [read]. Monday 00:00 UTC is **Monday 05:30 IST**: schedule an alarm, then answer comments for two hours.
- *Code:* `lshowhn`.

**Product Hunt**: https://www.producthunt.com [read]
- *Rules [read]:* "Never ask for upvotes." "Asking people directly to upvote, or running anything that requires or rewards
  upvotes, breaks Product Hunt's rules." "Communities you've never posted in before are not the place to drop a link."
  No paid upvotes, no extra accounts. You need a personal account; you can post it yourself; save a draft until ready.
  Launch starts "12:01 AM Pacific Time on the date you schedule". "Featuring is an editorial decision." No best day:
  "There's no day that guarantees a top spot." Votes from established members count for more.
  (help.producthunt.com/en/articles/17734384 and /17734646)
- *Tagline draft:* "A daily trivia game: put five things in order by a number."
- *Maker comment draft:* "Hi, I'm Agosh. I made Skala on my own with Claude Code. Every day there's one puzzle for
  everyone. You get five things and sort them by a number. If you play today's, tell me which one fooled you."
- *Best time:* 12:01 am PT = **13:31 IST**. Be at your desk for the 12 hours after. Pick a day you're free, not a "best" day.
- *Code:* `lphunt`.

**Indie Hackers** (indiehackers.com): I could not find its official self-promotion rules [unverified]. Users describe it
as "a lot more liberal about self-promotion than most communities" [unverified]. Post the numbers story after two weeks,
not a launch ad. Code `lih`.

**Peerlist Launchpad**: https://peerlist.io (popular with Indian makers)
- *Rules [read, help.peerlist.io/individual/launchpad/guidelines-faqs]:* "Only individual profiles are allowed to launch
  projects"; the product must be on your Peerlist profile; "Do not ask for upvotes"; no messaging strangers with launch
  links; no "Over sharing and resharing launch link on Scroll". Upvotes are "a small variable of a bigger equation".
- *Timing [unverified]:* launches open Mondays (00:00 to 23:59 UTC per a 2026 review); you need a verified profile
  (from Week 37, per a Peerlist team post). Winners are featured in Peerlist's weekly emails.
- *Draft:* same as the Product Hunt tagline + "Built in India, cricket and Bollywood included."
- *Code:* `lpeerlist`.

**LaunchPad India** (independent, not Peerlist): reviews each listing; a new batch every Monday [unverified]. Code `llpindia`.

**Claude's "share your build"**: https://www.claude.com/community [read]: "Share projects you've built with Claude to be
considered for a feature on Claude's social channels or marketing." Form: https://form.typeform.com/to/VIUAjxNi; terms:
support.claude.com/en/articles/15485501 (read these before submitting). Official Discord: https://discord.com/invite/6PPFFzqPDZ.
Code `lclaude`.

**BetaList**: **skip**: "all submissions now require payment" (BetaList FAQ, per search) [unverified].

---

### D. Forums and Discord servers

| Place | Fit | Rules | What to do | Code |
|---|---|---|---|---|
| Claude Discord (official), https://discord.com/invite/6PPFFzqPDZ | Build story | Project sharing is one of its stated uses [read]; channel rules not read | One post in its project-sharing channel | `fclaudedc` |
| Wordleverse Discord (linked from wordleverse.net) | Daily-game players | not read | Join, play others' games, share Skala once where new games go | `fwlvdc` |
| Lemmy dailygames (above) | Daily-game players | "Be nice", "Don't cheat" [read] | Post a score + link | `fdailylemmy` |
| Sporcle forums | Trivia fans | "Spam: Zero. Tolerance." [read] | Don't post the link | n/a |
| PlanetCricket forums | Cricket gamers | Mass messages "against Planetcricket rules"; no own-site rule found [unverified] | Ask staff first | `fpcricket` |
| IndiaForums (Bollywood) | Bollywood fans | Section rules say "advertising is strictly against the IF COC" [unverified, show-section posts] | Don't post the link | n/a |
| allkpop / Soompi forums | K-pop fans | not found [unverified] | Read rules first | `fkpopforum` |
| Trivia Discords (e.g. TriviaSphere on Disboard) | Trivia players | not read | Low value; skip unless a server has a "share your game" channel | n/a |

---

### E. X, Threads, Instagram Reels, YouTube Shorts (your own accounts)

These are your own channels, so no one else's rules apply beyond the platforms' spam rules. What matters is the format.

- **What to post:** a 15 to 25 second vertical recording of a real run in **Film mode** (the web address stays at the
  bottom of the screen, per docs/LAUNCH-KIT.md). One line of text, a real score, and a date.
- **India, match and release days:** "Sorting India's top ODI run-scorers before the Sri Lanka game. 3/5. You?" On
  24 Dec: "King is out today. Sorted SRK films by box office: 4/5."
- **Hashtags:** I found no reliable data on which hashtags daily-game players follow [unverified]. Use one or two plain
  topic tags on the day (#INDvSL, #IPLAuction, #King), never a block of tags.
- **Accounts that share daily games:** I found none I could confirm on X or Bluesky [unverified]. Don't pitch accounts
  you can't check.
- **Best time, India:** marketing-blog figures for Instagram disagree. The India-specific ones cluster at weekday
  evenings, **7 to 10 pm IST** (recurpost.com, blog.wask.co), with 2 pm and 5 pm as the other option (wscubetech.com)
  [unverified, blogs]. Use your own Insights after week 2.
- **Codes:** X `sx`, Threads `sthreads`, Instagram bio link `sigbio`, Reels `sigreel`, YouTube Shorts `syt`. One code per
  platform is enough. Instagram links work only in the bio or Stories, so the bio link carries `sigbio`.

---

### F. WhatsApp and Telegram (India's main channel)

**WhatsApp's own rules [read, whatsapp.com/legal/messaging-guidelines]:** action is taken against "repeated unwanted
contact" and "bulk messaging, auto-messaging, auto-dialing, or automation". Penalties include "Temporarily or permanently
suspending an account". WhatsApp also advises getting permission before adding people to a group (press coverage of
WhatsApp's India reports, e.g. businesstoday.in, Apr 2025) [unverified on WhatsApp's page]. India banned 9.7M accounts
in February 2025, citing spam and adding people to groups without consent.

**So:** only groups you're already in, one message per group, by hand, never a broadcast list to people who don't know you.

**How people in India find groups:** mostly through people they know (school, college, office, society, family).
Public group links get passed around on Telegram, Facebook and Instagram bios. Quiz clubs run announcement groups:
a 2020 KQA post pointed to a WhatsApp number for its announcements group [unverified, may be old].

**Which groups fit:**
1. Family and friends' groups: the first ring. Also your best source of the 12 Play Store testers.
2. College and alumni groups: friendly, competitive, and they spread to batchmates.
3. Office and team groups: a daily score fits the morning chat.
4. Quiz club announcement groups: ask the admin, don't just post.
5. Cricket fan groups on match days.

**Draft (in a group you're in; no rules explained, a score and a dare):**
> Made a game. Today's is [category]. I got 3/5. Bet you can't beat it: [challenge link from the game's Share button]

For a group where the game is new, send the code link instead: `playskala.vercel.app/?r=wcollege`. Use one code
per kind of group (`wfamily`, `wcollege`, `woffice`, `wquiz`, `wcricket`), not one per group. Friend shares are tracked
automatically by the game's own codes.

**Telegram:** TGStat's catalogue shows about 61,000 Indian channels and 12,500 groups (tgstat.com) [read via search].
The biggest quiz channels are exam-prep GK quizzes (UPSC, SSC). Big audiences, but they want exam questions, not a game.
**Low to medium fit.** Message an admin with the challenge link and offer a Rank puzzle on a topic their exam covers
(populations, rivers by length). Code `tgquiz`. Don't post in channels without the admin's yes.

---

### G. Quora, fan communities, college quiz clubs and fests

**Quora:** I could not read Quora's own policy [unverified]. Third-party guides agree that affiliate links count as spam,
that some Spaces treat any link as spam, and that the safe pattern is a real answer first with the link as a footnote.
- *Questions to answer:* "What are good daily games like Wordle?", "Best trivia apps in India?", "Games for cricket fans?"
- *Draft footnote:* "Disclosure: I made one of these, Skala (playskala.vercel.app/?r=qquora). It's a free daily game where
  you sort things by a number."
- Always disclose that you made it. Code `qquora`.

**Indian quiz clubs (high fit):**
- **KQA, Karnataka Quiz Association**: https://kqaquizzes.org. Non-profit, quizzes in English and Kannada, Sunday quizzes,
  pub quizzes, national events (MahaQuizzer, AsiaSweep). Contact: **kqaquizzes@gmail.com** [read via search]. Code `qkqa`.
- **QFI, Quiz Foundation of India, Chennai**: meets every other Sunday in Mylapore (per lbb.in). Its Substack, **QFI Buzz**
  (quizfoundation.substack.com), lists over 7,000 subscribers [read via search]. Code `qqfi`.
- **Bombay Quiz Club**: Google Group https://groups.google.com/g/bombayquiz [read via search; not opened]. Code `qbqc`.
- **College quiz clubs:** IIT, NIT and big-college quiz clubs post on Instagram and run WhatsApp groups. Find them by
  searching Instagram for "quiz club" plus the college.
- **What to offer (draft email):**
  > Subject: A free daily ranking puzzle for your members
  >
  > Hi, I'm Agosh. I made Skala, a free daily trivia game where you put five things in order by a number: populations,
  > cricket runs, box office and so on. Each number has a source.
  > I thought your members might like it as a warm-up. If you share it, here's a link so I can see it came from you:
  > playskala.vercel.app/?r=qkqa
  > I'd also like to hear from serious quizzers which numbers look wrong.
  > Thanks, Agosh
- **Fests (December to January):**
  - **Mood Indigo, IIT Bombay**: last held 16 to 18 Dec 2025; 2026 dates not found [unverified]. Usually mid-to-late December.
  - **Saarang, IIT Madras**: last held 8 to 12 Jan 2026; 2027 dates not announced [read via iitm.ac.in search]. IIT Madras
    Open House is **2 to 4 Jan 2027**, ahead of **Shaastra 2027** [read via search].
  - Fest quiz events need registration and are run by quiz clubs. **Pitch the club, not the fest.** A sponsored prize
    is out of scope here.
  - Code per club: `qclub01`, `qclub02`..., and keep a list of which number is which club.

**Cricket and Bollywood fan communities** (beyond Reddit): the strongest are on Instagram and YouTube (fan pages), and in
WhatsApp and Telegram. Fan pages can't be posted in, only pitched. Treat the bigger meme and fan pages as creators
(section H).

---

### H. Newsletters, creators and streamers to pitch

| Who | Why | How to reach | Status | Code |
|---|---|---|---|---|
| **dles.gg newsletter** | Weekly new daily games | Get listed on dles.gg first; then reply to an issue | [read] newsletter starting | `ndlesgg` |
| **Thinky Games**, https://thinkygames.com | Puzzle-game site; biweekly newsletter with a free web game pick; "Submit a game" on its About page; press releases to its email | thinkygames.com/about | [unverified: site blocked my reader] | `nthinky` |
| **Web Curios**, Matt Muir (UK), https://webcurios.co.uk | Weekly round-up of odd, good web finds; he thanks readers for sending links | Reply or email (inferred from his thanks; no stated process) | [unverified] | `nwebcurios` |
| **QFI Buzz** | 7,000+ Indian quizzers | Email via the Substack | [read via search] | `nqfibuzz` |
| **PC Gamer**, "Games like Wordle" list (updated July 2026) | Writers keep this list current | Pitch the list's author (byline on the page) | [read via search] | `npcgamer` |
| **NPR**, "Beyond Wordle: fun daily games" (3 Sep 2026) | US press already covers daily games | Byline on the page | [unverified: page timed out] | `nnpr` |
| **aukspot** "Let's play Wordle and more" videos | The Dles maker plays daily games on video | Via the dles GitHub/site | [read] no contact listed | `caukspot` |
| **Claude's social channels** | Built-with-Claude features | The form in section C | [read] | `lclaude` |
| **Indian quiz creators on Instagram/YouTube** | Cricket and Bollywood trivia reels | Find by search; DM with a 15-second Film-mode clip and their own code | Not verified: I found no reliable list | `c01`, `c02`... |

**Pitch draft (creator):**
> Hi [name], I made a free daily game where you sort five things by a number. Today it's [category]. I thought it
> might work as a quick segment: you guess, then reveal. Here's a link with your own code so I can see if your
> viewers come: playskala.vercel.app/?r=c01. No money involved, no strings. I'd just love to see someone else play it.

**Not confirmed:** the Northernlion quote in The Dles repo name is a quote, not evidence that he streams dailies. I found
no source that he plays daily games on stream. Don't pitch on that basis.

**Press:** wait until you have numbers (docs/LAUNCH-KIT.md: "X people in Y languages, Z% came back", after two weeks).

---

### I. Android closed testing: 12 testers for 14 days

**Google's rule [read, support.google.com/googleplay/android-developer/answer/14151465]:** personal accounts created after
13 Nov 2023 need "a minimum of 12 testers who have been opted in continuously for at least 14 days". "Testers who opt in,
test for fewer than 14 days, and then opt out do not count." If someone opts out and back in, their 14 days restart.
Google "may require continued testing due to insufficient tester engagement". When you apply for production, Google asks
whether "tester usage matched expected production user behavior", to "Summarize the feedback received from testers and
describe how feedback was collected", and what you changed because of the test.

**So real testers who play beat a headcount.** Recruit **15 to 20**, so a few dropping out doesn't restart the clock.

**Where to find them, best first:**
1. **Your own people**: family and college WhatsApp groups, people who already play Skala on the web. Code `btest`
   on the web link, then ask them for their Gmail.
2. **Quiz club members** who answered your email (section G): trivia lovers give the best feedback.
3. **Testers Community** Google Group, https://groups.google.com/g/testers-community [read]: you earn credits by testing
   3 other apps, then post your app; "All testers need to be in this Google Group to participate in closed testing".
   Also r/TestersCommunity (swap posts like "I'll opt into yours in return") [unverified, mirror].
4. **Paid tester services** (Fiverr, Upwork, "12 testers" apps): **not recommended.** Google asks about engagement and
   feedback, and bought testers rarely give either.

**Tip:** make a Google Group (e.g. skala-testers) and add it as the tester list in Play Console. People join the group
instead of you collecting emails one by one.

**Draft (WhatsApp, family/college):**
> Small favour: I made a trivia game and Google wants 12 people to test the Android app for 14 days before it can go
> on the store. If you have an Android phone: join this group [Google Group link], then install from [opt-in link].
> Please keep it installed for two weeks, and tell me one thing that annoyed you. Thank you!

**When:** start at once (Week 1). The 14 days only begin once 12 people are in.

---

## 4. The six-week calendar

The week numbers are real dates, starting Monday 30 Nov 2026. The event dates come from the sources above; check them the
week before. India comes first. The US and Europe follow when the holidays end. One stale note: docs/LAUNCH-KIT.md says Boxing
Day is a cricket puzzle, but src/engine.js now has only one event day, **25 Dec = "oscarsfirst"** (film stars). Cricket
is shown only where it's played (Round 26). Adding event days for 16 Dec (auction) or 24 Dec (*King*) would be **his
call**, because Round 26 made today's puzzle the same for everyone.

| Week | Where | What | Day |
|---|---|---|---|
| **1** (30 Nov to 6 Dec) | Testers | Make the Google Group, post the tester ask in family and college groups, join Testers Community and test 3 apps for credits | Mon 30 Nov |
| | Directories | Submit to dles.gg, The Dles, Dle Hunt, relaydle, Wordleverse, Listdle (one code each) | Tue 1 to Wed 2 Dec |
| | Reddit groundwork | Comment normally in r/Cricket, r/SideProject, r/ClaudeAI; check karma (r/ClaudeAI needs >100); modmail r/Cricket about auction day | all week |
| | Quiz clubs | Email KQA, QFI, Bombay Quiz Club, 3 to 5 college clubs | Thu 3 Dec |
| **2** (7 to 13 Dec) | WhatsApp | Your first ring: 3 to 5 groups, today's result with Share and one line of your own (per LAUNCH-KIT) | Mon 7 Dec, morning |
| | LinkedIn | The post already planned in LAUNCH-KIT (video, typed address, `?r=linkedin`) | Wed 9 or Thu 10 Dec, 3 to 5 pm IST |
| | Peerlist | Launchpad (Monday UTC) | Mon 7 Dec, after 05:30 IST |
| | r/SideProject | The "what I got wrong" post | Sat 12 Dec, 08:00 UTC (13:30 IST) |
| | Testers | Check that 12+ are opted in; nudge anyone missing | Fri 11 Dec |
| **3** (14 to 20 Dec) | r/Cricket | Cricket-runs post (if the mods agree) | **Wed 16 Dec**, before the auction starts (about 10:00 IST) |
| | Reels/Shorts | Film-mode clip of a cricket Rank run | Sun 13 Dec (1st ODI) and Wed 16 Dec, 7 to 9 pm IST |
| | WhatsApp cricket groups | Challenge link on an ODI day | 13 to 19 Dec, match days |
| | r/ClaudeAI | The build-story post | Tue 15 Dec, 21:00 UTC (Wed 02:30 IST, so schedule it) |
| | Lemmy dailygames | Score + link | Fri 18 Dec |
| **4** (21 to 27 Dec) | Bollywood | Reel on *King*'s day; r/bollywood only if the mods agree | **Thu 24 Dec** |
| | Christmas | Share the film-stars daily (25 Dec) in your groups | **Fri 25 Dec**, morning |
| | Reels/Shorts | T20I days | Tue 22, Thu 24, Sun 27 Dec, evenings |
| | Android | After 14 days with 12+ testers, apply for production (answer Google's three sections with the real feedback) | as soon as the 14 days end (earliest about 14 to 20 Dec if Week 1 filled fast) |
| **5** (28 Dec to 3 Jan) | Quiet week (US/Europe holidays) | Thinky Games submit, Web Curios email, dles.gg newsletter reply; r/vibecoding how-to post | Mon 28 Dec to Wed 30 Dec |
| | r/ClaudeCode | Weekly showcase thread | whichever day the thread is up |
| | India | New Year challenge in groups; Zimbabwe 1st ODI | Fri 1 Jan; Sun 3 Jan |
| | Quiz clubs | Follow up; offer a "club week" link before Saarang and Shaastra season | Thu 31 Dec |
| **6** (4 to 10 Jan) | Show HN | Build-story Show HN | **Mon 4 Jan, 00:00 UTC** = Mon 05:30 IST (post Sunday night US time) |
| | Product Hunt | Launch (draft saved in Week 5) | **Tue 5 Jan, 12:01 am PT** = Tue 13:31 IST |
| | r/WebGames, r/playmygame, r/IndieDev | One each, spaced a day apart | Wed 6, Thu 7, Fri 8 Jan |
| | r/AndroidGaming | [DEV] post, **only if the Play Store page is live** | Sat 9 Jan, 13:00 UTC |
| | r/webdev | Showoff Saturday | Sat 9 Jan |
| | Europe | Submit language editions to Wordleverse (`?hl=de`, `fr`, `es`...); share in any European groups you're in | all week |
| | Review | First two-week numbers → r/indiehackers one-time post and press pitch only if the numbers are good | Sun 10 Jan |

After Week 6: Border-Gavaskar Trophy from **21 Jan 2027** (five Tests: Nagpur, Chennai, Guwahati, Ranchi, Ahmedabad,
per icc-cricket.com) is the next big cricket window. Relaydle's rail opens once Skala holds 50 daily players.

---

## 5. What to measure (simple dashboard)

**Already on analytics.html:**
- "Your own links": per code, Visits, New visitors, Played a game (first games by code).
- "What spreads best": per thing people send (challenge links included), Shares, Visits, New players, New per share.
- "Where new players came from": a friend's share vs your own links vs straight to the site, per day.
- "Do new players come back?": Played a second game, came back the next day, came back a week later (all players together).
- Vercel Analytics (linked from the page) for referrers and countries. This catches Reddit visits that carry no code.

**Missing, worth adding (one change each):**
1. **Day-2 and day-7 return by link code**: the same two numbers as "Do new players come back?", split by the code a
   player arrived with. This is the number that says which channel brings players who stay, not just visitors.
2. **Challenge links sent and opened, by the code of the person who sent them**: so a channel gets credit for the
   friends its players bring (e.g. `qkqa` players sending 3 challenges each).
3. **A consent note on the page**: in consent areas nothing is counted until the player says yes, so European rows run low.

**The weekly table to fill in (Sunday nights):**

| Code | Visits | First games | Played / visits | Back day 2 | Back day 7 | Challenges sent | Challenge opens | Keep? |
|---|---|---|---|---|---|---|---|---|

**Good signs** (from docs/LAUNCH-KIT.md): shares per player above 0.2; new players per share above 0.3; back the next
day above 25%. A channel worth more time beats the others on **day-2 return**, not on visits.

---

## 6. What I could not check (be careful)

- **Reddit:** I could not read reddit.com directly. Rules marked [copy] come from Rankhog's dated copies; [unverified] ones
  come from mirrors or nothing. Open every sidebar before posting. Not checked at all: r/IndiaSpeaks, r/indiasocial,
  r/IndianGaming, r/kpop, r/bollywood, r/trivia (current), r/playmygame (current), r/TestersCommunity, and every
  European-language subreddit except r/de.
- **Sizes I don't have:** r/trivia, r/playmygame, r/bollywood, r/TestersCommunity.
- **Blocked or timed out:** dle.directory, thinkygames.com, proandroiddev.com, the NPR piece.
- **Dates not yet announced:** Mood Indigo 2026, Saarang 2027. The IPL auction date (16 Dec) is reported but, in the
  articles I read, not formally confirmed. *King*'s 24 Dec date can still move.
- **Posting-time figures** are from marketing blogs or one dataset each. Treat them as a starting point, then use your own numbers.
- I did not confirm that `?hl=de` opens the game in German (the game's own share links add `hl`; test it once).
