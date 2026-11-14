# Round 21 research: what spread in 2024 to 2026, and what it means for Skala's launch

Notes written 14 Nov 2026 for Skala's LinkedIn launch and the Google Play release after it. They build on
`reports/What made games go viral.md` (10 Nov 2026) and do not repeat it. That report already covers Wordle's spread,
Worldle, Nerdle, Quordle, Heardle, Immaculate Grid, The Password Game, Infinite Craft, HQ Trivia, The Higher Lower Game
up to 2017, K-factor, streak research, Tamir and Mitchell, Berger and Milkman, and LinkedIn's 84% return rate and 40%
discovery by shared links. Earlier notes also cover Hitster (`How trivia wins casual players/design_techniques.md`).

**How to read this.** Every claim carries its source. **Interpretation** marks my own reasoning. A dagger (†) marks
a claim seen only in a search-result summary, with the page itself never opened. Most player numbers are reported by the
makers themselves or estimated by traffic tools (Semrush), not audited. The web search budget for this turn (200 searches,
shared with other agents) ran out before the end, and LinkedIn blocked most direct post fetches (HTTP 999). Section 6
lists what is missing.

**Skala's own baseline, from the project notes (not research).** In the round 20 recount of the live dashboard (13 Nov 2026),
20 players had sent 4 shares and the viral factor was 0.05 (`ROUND20.md`). That is the friends-only test, and it is the
number the launch needs to move.

---

## 1. Daily and browser games from 2024 to 2026: the share, the first ten seconds, the result

| Game (year) | What gets shared | Hook in the first 10 seconds | Measured result (if public) | What carried it |
|---|---|---|---|---|
| **LinkedIn Games** (Queens, Tango, Zip, Pinpoint, Crossclimb, Mini Sudoku, Patches, Wend; May 2024 on) | Score and time; players paste emoji blocks in each game's comment thread ([WIRED, May 2025](https://wirednews.pages.dev/story/games-are-still-the-best-part-of-linkedin)) | A small coloured grid or a path to draw; under five minutes ([Net Influencer](https://www.netinfluencer.com/linkedin-bets-on-games-to-build-professional-connections-daily-habits/)) | 86% return the next day, 82% a week later; "millions" a day; Gen Z play most ([Social Media Today, Aug 2025](https://www.socialmediatoday.com/news/linkedin-adds-another-puzzle-game-mini-sudoku/757492/)). 830,000 newsletter subscribers ([WIRED](https://wirednews.pages.dev/story/games-are-still-the-best-part-of-linkedin)) | Named connections who played, company and school averages (below) |
| **NYT Connections** | Puzzle number and a 4×4 grid of colours in the order you solved ([Straight Dope, Aug 2026](https://boards.straightdope.com/t/if-you-like-wordle-try-connections/988796?page=226)) | 16 words, find four groups | 1.6 billion solves in 2025 (earlier report) | The Times' own audience |
| **NYT Strands** (2024) | Number, the day's theme in quotes, 🔵 per theme word, 🟡 for the spangram, 💡 per hint, in the order found ([Slowtwitch, Jun 2024](https://forum.slowtwitch.com/t/strands-new-new-york-times-game-just-launched/829263?page=19)) | A letter grid and a one-line theme | 1.5 billion solves in 2025 (earlier report) | Same |
| **Clues by Sam** (Finland, May 2025†) | "I solved the daily #CluesBySam, Jul 18th 2026 (Hard), in less than 16 minutes" plus a 4×5 grid; fast solves show the exact time, e.g. "02:35" ([Straight Dope](https://boards.straightdope.com/t/clues-by-sam/1030350?page=4)) | 20 people with jobs, one clue; you mark each innocent or criminal, and the game blocks guesses you can't yet justify ([Aftermath, Jul 2025](https://aftermath.site/clues-by-sam-wordle-daily-puzzle-game)) | Over 50,000 daily players, the developer's own LinkedIn post† ([LinkedIn](https://fi.linkedin.com/in/jptanhua)) | Word of mouth, and one spike when streamer Northernlion played it† (same post) |
| **Bracket City** (2025) | A rank on a city ladder: tourist, chief of police, mayor, power broker, plus green squares ([Nieman Lab, Jun 2025](https://www.niemanlab.org/2025/06/wordle-who-the-atlantic-launches-a-suite-of-new-daily-puzzles-and-games/)) | Nested clues that resolve into one fact about this day in history (same) | The Atlantic, which licensed it, says its original audience tripled, with no figure (same) | A publisher's audience; its maker released a builder so anyone can make one† ([HN](https://hn.svelte.dev/item/45772650)) |
| **Costcodle** (Sept 2023; "Checkout" version 2026) | A rank in Costco's own words, a list of each item and how far off you were, and the link (code below) | A Costco product and a price to guess | No player count found. Repo created 21 Sep 2023, still updated 12 Nov 2026 ([GitHub](https://github.com/KermWasTaken/costcodle)) | Love of one shop; it spawned lookalikes such as TESCOdle ([GitHub](https://github.com/WDoyle123/TESCOdle)) |
| **TimeGuessr** (Mar 2023) | Score out of 50,000 for the daily; friends-only leaderboard ([HN, Jun 2025](https://news.ycombinator.com/item?id=44233063)) | A historic photo: pick the year and the place | Hacker News front page twice: 252 points (Aug 2023) and 328 (Jun 2025) (HN search API, see section 2) | Geography video creator GeoWizard, then Limmy, Northernlion, Ludwig† ([draft wiki](https://wiki.riteme.site/wiki/Draft:Timeguessr)) |
| **Chronophoto** (Jan 2023) | A points score per round | A photo and a year slider | 1,107 points and 153 comments on Hacker News on 28 Jan 2023, the highest of any game found in this round ([HN](https://news.ycombinator.com/item?id=34559867)) | One HN post, then photo and history press† ([PetaPixel](https://petapixel.com/2023/10/24/chronophoto-game-tests-your-photography-and-history-knowledge)) |
| **Wikitrivia** (Jan 2022; V2 March 2026) | At launch, nothing: a player asked for an emoji share in a GitHub issue ([Inverse, Jan 2022](https://www.inverse.com/input/culture/this-wikipedia-trivia-game-is-the-best-thing-since-wordle)). V2 shares 🟩🟥 per card, a Gold/Silver/Bronze rank and #wikitrivia ([code](https://github.com/tom-james-watson/wikitrivia/blob/master/lib/share.ts)) | "What came first, John Travolta's birth or The Norman Conquest of Southwest Italy?" (Inverse) | No player count; 603 GitHub stars (GitHub API, 14 Nov 2026) | One tweet calling it an online Timeline, then group chats and press (Inverse) |
| **Loldle / Pokédle** (the "-dle" fandom wave, from 2022) | Number of tries | Type any champion or Pokémon; each attribute turns green, orange or red ([Millenium, Aug 2022](https://www.millenium.org/news/393777.html)) | pokedle.net about 1.13 million visits in Nov 2025, down from about 1.7 million in Oct; 57% of loldle.net's visits are direct, and its visitors go on to pokedle.net and narutodle.net† ([Semrush](https://nl.semrush.com/website/pokedle.net/overview), [Semrush](https://www.semrush.com/website/loldle.net/overview/)) | A fandom that already gathers; one solo maker (Millenium) |
| **Football grids** (Tiki Taka Toe and others) | A grid of named players | Immaculate Grid's 3×3 with clubs and countries | The App Store listing calls it "viral"; no figures† ([App Store](https://apps.apple.com/app/id6476237985)) | Football fans; a two-player mode |
| **Worldle and Travle** (Teuteuf) | Rows of squares and arrows | A country's outline, or two countries to link | 970,000 Worldle players in a day in 2022 (earlier report); Travle launched Nov 2024; no current count† ([press release](https://abnews-wire.blogspot.com/2024/11/worldle-creators-announce-travle-new.html)) | A studio now running a stable of daily geography games |
| **GeoGuessr daily challenge** | No built-in share; a fan browser extension copies the score and an emoji per round† ([Mozilla add-ons](https://addons.mozilla.org/pl/firefox/addon/ggshare/)) | Dropped somewhere on Street View | No count found; the daily is the only free mode and needs an account† ([WorldGuessr, a rival](https://www.worldguessr.com/compare-to-geoguessr)) | Reddit daily threads† |
| **The Higher Lower Game** today | n/a | Two search terms: which is searched more? | About 193,000 visits in Oct 2025, 67.5% from Google† ([Semrush](https://zh.semrush.com/website/higherlowergame.com/overview)); it was half a billion plays by 2017 (earlier report) | Now search traffic: the long tail of a 2016 spike |
| **Waffle** (word game, Feb 2022) | Coloured grid | A word grid to fix by swaps | About 400,000 daily players soon after launch, holding at about 475,000; ten staff by 2025 ([MobileGamer.biz, May 2025](https://mobilegamer.biz/daily-word-game-studio-waffle-is-the-latest-small-dev-to-find-a-big-audience)) | Two Reddit posts, Twitter, then press in steps |
| **Yes No Detective** (web mystery, 2026) | n/a found | The strange ending of a case; ask yes-or-no questions | 30,000 played within 12 hours, then 115,000+ weekly players within a week, "100% organic" (co-maker's LinkedIn post, [via a LinkedIn profile page](https://kr.linkedin.com/in/dahye-jung-aa10ba65)) | A Reddit post, shared on X, Korean online communities, then Korean streamer 침착맨 played it live, unprompted (same) |

### LinkedIn Games: the mechanics behind the 86%

- **Timeline.** Queens, Pinpoint and Crossclimb in May 2024; Tango in Oct 2024; a year-end recap ("Playback") in Dec 2024;
  Zip in Mar 2025; connection leaderboards updated daily in Jul 2025; Mini Sudoku in Aug 2025; Patches in Mar 2026; Wend
  in Jun 2026 ([Jen Foley, Jul 2026](https://jenfoley.substack.com/p/linkedin-games-edition)). Foley also gives "over 2
  million daily plays", without a source.
- **Who played is the main signal.** After a game LinkedIn shows your score, your average time, and which of your
  connections have played ([WIRED](https://wirednews.pages.dev/story/games-are-still-the-best-part-of-linkedin)). Each
  game's start page says "[number] Connections have played today", and a tap shows who ([LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a6284860)).
  Scores stay private unless you join the connections leaderboard or share them (same).
- **One status line, tuned to the platform.** There is no real ranking, but a good run is congratulated as beating some
  percentage of CEOs on LinkedIn ([WIRED](https://wirednews.pages.dev/story/games-are-still-the-best-part-of-linkedin)).
- **Groups by average, not by best player.** The game leaderboard ranks the top 50 companies and schools by the
  average score of their people. Companies need at least 500 employees on LinkedIn. **Schools are featured only from the
  United States (NCAA) and India** ([LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a6863543)). The app tells
  a player "You improved your school's average!" ([Foley](https://jenfoley.substack.com/p/linkedin-games-edition)).
- **Comparisons only with people you know.** Leaderboards compare you with connections, people in your industry and
  alumni of your school, not anonymous global players; LinkedIn's games product manager gives 84% next-day and 80%
  one-week return ([Net Influencer, Dec 2025](https://www.netinfluencer.com/linkedin-bets-on-games-to-build-professional-connections-daily-habits/)).

**Interpretation.** LinkedIn's engine is not its share text, which nobody documents. It is the line "4 connections played
today" and a group average that makes a solo game a contribution to your company or college. The one comparison
it volunteers is the status one its users care about (CEOs). India is one of only two countries with school boards, which
says something about college rivalry among Indian professionals, Skala's first audience.

### NYT Connections and Strands: grids that show *how* you played

The Connections share is "Connections / Puzzle #1151" and four rows of colour, in the order solved. Players narrate the
order: "Purple was leftovers"; "I utterly failed at the Reverse Rainbow" ([Straight Dope, Aug 2026](https://boards.straightdope.com/t/if-you-like-wordle-try-connections/988796?page=226)).
The Times later made those styles official as badges, "Purple First" (milestones 3, 5, 10, 15, 25, 50) and "Reverse
Rainbow" (purple, blue, green, yellow, no mistakes)† ([Beebom](https://beebom.com/puzzle/connections-badges-list/)). One
player complained the Times lost his streak record the day he "would have gotten my 365 badge" (Straight Dope). Stats
(streak, perfect puzzles, mistake histogram) appear on the same page as the share button ([NYT Help](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/28525912587924-Connections)).
Strands puts the day's theme in the share ("By the dozen") and a 💡 per hint ([Slowtwitch](https://forum.slowtwitch.com/t/strands-new-new-york-times-game-just-launched/829263?page=19)).

**Interpretation.** A grid that records the path lets people brag about a *style* (purple first, no hints), which is a
second reason to post on a day the score is ordinary. The publisher then rewarded the style the players invented, the same
order of events as Wordle's squares.

### Costcodle "Checkout" (2026): ranks in the fandom's own words

From the open-source code ([share.js](https://github.com/KermWasTaken/costcodle/blob/main/scripts/checkout/share.js),
[ratings.js](https://github.com/KermWasTaken/costcodle/blob/main/scripts/checkout/ratings.js)): the total error picks one of
six ranks, from "Executive Member" (within $5) through "Gold Star Member", "Bulk Buyer", "Free Sample Hunter", "Lost in
Aisle 12", to "Forgot your card". The share text opens with the rank (in the form "I became a Costcodle Executive Member with a total
off of $X!"), lists each item and how far off you were, and ends "Play now at" with the link. The code also
converts the error into $1.50 hot-dog combos ("NOT EVEN ONE HOT DOG COMBO!").

**Interpretation.** Three moves in one: a rank named in the shop's own vocabulary, a funny unit that makes a bad
score worth posting, and the link inside the text.

---

## 2. Ordering and ranking games: which spread, which didn't, and why

Hacker News is one narrow audience, but its public points give a rough, comparable measure of first reactions. All figures
from the HN search API ([hn.algolia.com](https://hn.algolia.com/api)), run 14 Nov 2026.

| Game | Mechanic | Evidence of traction |
|---|---|---|
| Chronophoto (2023) | Guess a photo's year on a slider | 1,107 HN points, 153 comments |
| TimeGuessr (2023, 2025) | Photo: year and place | 252 and 328 HN points; creators' videos† |
| Hisorty (Apr 2026) | Sort 6 illustrated history events, 3 attempts | 74 points, 70 comments ([HN](https://news.ycombinator.com/item?id=47873966)) |
| Wikitrivia (Jan 2022) | Place event cards on a timeline, 3 lives | Best HN post 19 points; spread on Twitter, group chats and press instead ([Inverse](https://www.inverse.com/input/culture/this-wikipedia-trivia-game-is-the-best-thing-since-wordle)) |
| Chronle (Jun 2024) | Daily chronological timeline | 6 points |
| Disorderly (Feb 2024) | "Put items in the correct order", daily | 2 points, 0 comments |
| GoT Timeline (2026), Deckades (2026) | Timeline of a show; before or after | 1 and 3 points |
| Higher-or-lower clones: Letterboxd ratings (2024), GitHub stars (2025), character popularity (2025) | Two items, which number is bigger | 1 to 2 points each |
| Hitster online clone (Oct 2025) | Sort songs by release year | 2 points; the physical Hitster had over 2.5 million app downloads in 50+ countries† ([People of Play](https://www.peopleofplay.com/blog/jumbo-groups-hitster-a-fast-paced-music-driven-party-game)) |
| NYT Flashback (weekly) | Sort 8 events, most tied to the past week's news; 28 points max† ([forum](https://forum.slowtwitch.com/t/new-ny-times-history-game/825421)) | A Times audience; no count |
| Factle (Front Office Sports) | Rank the top five, Wordle-style feedback† ([FOS](https://frontofficesports.com/trivia/factle/)) | A sports newsletter audience; no count |
| Rankdle (2023) | Guess a player's rank from a clip | 1 HN point, but listed by Semrush among the fandom-dle sites† |

What the comments say:

- **Players want the score placed against others.** On TimeGuessr: "I wanted to see my score as ranked against others…
  There is no context for the score." Another prefers Whichyr because "you see your final ranking on a gaussian curve and
  it's fun!" A third: "Would be cool to be able to challenge someone after going through a round" ([HN](https://news.ycombinator.com/item?id=44233063)).
- **The object matters.** Chronophoto's thread is about the photos themselves ("knowing intricate information about film
  development colouring paid off"), and one commenter suggests livestreaming your reasoning ([HN](https://news.ycombinator.com/item?id=34559867)).
  Hisorty's thread argues about its AI pictures, asks for more events, and its maker kept 6 events only so the pictures
  stay big on a phone ([HN](https://news.ycombinator.com/item?id=47873966)).
- **The pioneer converged on Skala's feature set.** Wikitrivia's V2 (commit "Implement Wikitrivia V2", 16 Mar 2026) adds a
  daily mode at easy difficulty, themed decks, Gold/Silver/Bronze ranks and a 🟩🟥 share row ([GitHub](https://github.com/tom-james-watson/wikitrivia)).

**Interpretation.**
1. The ordering mechanic is common and is not a moat. Dozens of sort-by-date or sort-by-number games exist, and plain
   text versions (Disorderly, Chronle, the higher-or-lower clones) drew almost nothing.
2. The ordering games that broke out had at least one of three things: a **sensory object** you react to in a second
   (a photo, a song), a **fandom or brand** that already gathers (Costco, League of Legends, football, music), or an
   **audience that already exists** (the Times, Front Office Sports). Skala's sport, Bollywood and film decks are its
   fandom route; it has no photo or sound route yet.
3. Skala is at parity, not ahead, on mechanics: daily, decks, levels, ranks and a share row are now standard. Its
   distinct parts are the two modes, the friend games and 13 languages.
4. The payoff of an ordering game is the surprising true number. That is a reaction a viewer can see, which is why
   higher-or-lower travelled through videos (earlier report) and Chronophoto's commenters suggested streaming.

---

## 3. LinkedIn as a launch channel in 2025 and 2026

### Reach is falling, and these things still work

- **Richard van der Blom, June 2026** (1.3 million posts, from an interview, not the gated report): reach is down about
  60% over two years for active creators, engagement down 20 to 25%. Two or three posts a week is enough; people who
  posted less gained 10 to 15% reach. About 9% of the feed is suggested posts shown to non-followers. Text-only posts
  work only for the best copywriters. Reply for 10 to 15 minutes after posting; comments from second- and third-degree
  connections are a strong signal; LinkedIn is said to detect engagement pods with 97% accuracy ([Creator Science](https://creatorscience.com/podcast/richard-van-der-blom-2/)).
- **Formats** (weakly sourced averages): document carousels 6.6% engagement, native video 5.6%, image with text 3.2%,
  text 2.0%, polls 0.07%; LinkedIn reports video views up 36% a year ([Dataslayer, Feb/Jul 2026](https://dataslayer.ai/blog/linkedin-algorithm-february-2026-whats-working-now)).
- **Timing** (4.8 million Buffer posts, published Sep 2026): best between 3 pm and 8 pm on weekdays in the audience's
  local time; Wednesday 4 pm the single best slot, then Friday 3 to 4 pm; Monday and Tuesday weakest; mornings (6 to 11 am)
  worse than afternoons; the peak moved later than in 2025 ([Buffer](https://buffer.com/resources/best-time-to-post-on-linkedin/)).
  Other datasets disagree, so treat it as a starting point.
- **Engagement bait.** LinkedIn said in 2022 it would not promote posts asking for reactions, and would show fewer polls
  from strangers ([Social Media Today](https://www.socialmediatoday.com/news/linkedin-updates-feed-algorithm-to-downrank-engagement-baiting-posts-and-po/)).
  A March 2026 update reportedly targets "comment to agree" prompts, engagement pods and automated comments† ([Sociallyin](https://sociallyin.com/blog/linkedin-algorithm-authenticity-update/)).

### External links: the cost is mostly the preview card

The earlier report used van der Blom's 18.8% cut for one link. Newer data narrows down where the cost comes from:

| Study | Sample | Finding |
|---|---|---|
| MagicPost (Jul 2024 to Jul 2026), each creator against their own posts | 865,980 posts, 15,719 creators | A link preview card as the post's only picture: **−35%** impressions. A URL typed into a text post: −2%. Into an image post: −5%. Into a **video or carousel post: −1%**. Link in the first comment against in the post: −2%, no measurable difference ([MagicPost](https://magicpost.in/nl/blog/linkedin-external-links-reach), [ContentIn](https://contentin.io/blog/should-you-put-links-in-linkedin-posts/)) |
| Metricool 2026 | 673,658 posts | Personal profiles −27%; company pages +51% ([ContentIn](https://contentin.io/blog/should-you-put-links-in-linkedin-posts/)) |
| Ordinal (2023 to 2026) | "a large volume" | −26.5% at the median; personal profiles show "almost none", company pages absorb it ([Ordinal](https://www.tryordinal.com/blog/linkedin-link-penalty-study)) |
| LinkPost 2026 | 358,000 posts | 448 median impressions with a link against 705 without, a 36% gap (via [Ordinal](https://www.tryordinal.com/blog/linkedin-link-penalty-study)) |
| LinkedIn | A 2025 video Q&A | Senior director Rishi Jobanputra: "We don't intentionally limit the reach of posts with links in it" (via [ContentIn](https://contentin.io/blog/should-you-put-links-in-linkedin-posts/)) |

The widely repeated "60%" has no published dataset behind it ([ContentIn](https://contentin.io/blog/should-you-put-links-in-linkedin-posts/)).
MagicPost also says clicks on links in comments are not counted in LinkedIn's post statistics (same).

**Interpretation.** Still true? Partly. For a personal profile, the loss comes mostly from letting the link make a preview
card. A native video or picture with the address typed into the text costs almost nothing, and for a game the link is the
product, so it belongs in the post.

### Side-project games and LinkedIn: what the cases show

| Case | What happened |
|---|---|
| Center This Div (Apr 2026, a joke browser game) | LinkedIn post: 1,500+ impressions. Reddit r/webdev: 134,000 views and 265 upvotes in 24 hours. 3,247 attempts from 14 countries. The maker: one hook did more in 48 hours than 58 days of daily posts ([DEV](https://dev.to/raxxostudios/3000-attempts-14-countries-zero-winners-what-i-learned-building-a-viral-game-3d62)) |
| Wordspine (Sep 2026, daily word game) | Posted on LinkedIn, X and to 20 to 30 people; a daily-games directory that featured it "drove a lot of users"; 481 players at the time of writing; a challenge-after-win loop "starting to work" ([Focused Chaos](https://www.focusedchaos.co/p/launching-wordspine-a-fun-free-daily)) |
| Yes No Detective (2026) | Spread through Reddit, X, Korean communities and a streamer; the LinkedIn post told the story afterwards, with numbers (above) |
| Clues by Sam (2025) | The developer's LinkedIn post reported the numbers (over 50,000 daily); growth from word of mouth and a streamer† |
| An unnamed basketball game (2025?) | A LinkedIn post: "I built a game that 125,000 people have played", 12,000+ on the first day; game and channels unverified† ([LinkedIn](https://sg.linkedin.com/in/cchen28)) |
| Waffle (2022 to 2025) | Not LinkedIn, but the clearest numbers on what moves a daily game: "For every bit of positive PR our DAU jumped to a new level, and stayed there"; TikTok, Meta and Google ad tests did not noticeably raise daily players; "We have never been able to noticeably increase our DAU through our own efforts" ([MobileGamer.biz](https://mobilegamer.biz/daily-word-game-studio-waffle-is-the-latest-small-dev-to-find-a-big-audience)) |

**Interpretation.** No case turned up in which a LinkedIn post alone made a game spread. LinkedIn served two roles: the
first ring of people who know the maker, and the place to tell the story once there are numbers to tell. The spread
itself came from Reddit, communities, directories, streamers and press. On LinkedIn's own platform, 40% of new players
arrive through shared links (earlier report), so LinkedIn people do click game links; what they lack is the "my
connections are playing" signal LinkedIn builds in for its own games. A realistic expectation for one personal post is
hundreds to a few thousand impressions (705 median for posts without links in LinkPost's mix; 1,500 for Center This Div),
which means tens to a few hundred first players, not thousands.

**Post formats, from the evidence above (Interpretation):**
1. **The launch post:** a short personal reason in plain words, plus a native vertical video (20 to 40 seconds) of a
   Rush run where a surprising number lands in the first two seconds, with the address typed into the text. No preview
   card, no "comment your score below".
2. **Today's puzzle as a challenge, not a request:** the share text itself, pasted as the post, with one line such as
   "Today's is tall buildings. 6 of 8. I thought I knew this one." People reply with their own result on their own; the
   post never asks them to.
3. **A team challenge:** "Team at X vs team at Y this week", only once there is a team board to point to (recommendation 6).
4. **The numbers post, a week later:** what players got wrong most often, how many came back. This is LinkedIn's natural
   register (a build story with data) and van der Blom's suggested-post slot is where non-followers see it.
5. **Timing:** Wednesday or Thursday, about 3 to 5 pm in the audience's time (IST for an Indian network); stay 15 minutes
   to reply; no more than two or three posts a week.

---

## 4. The share text and picture: what makes people post

Beyond what the earlier report covered (Wordle's squares, Immaculate Grid's rarity score, identity quizzes):

1. **People post when they look good, so give more people a way to look good.** People are more likely to share better
   scores, though many still post failures† ([Brandwatch](https://www.brandwatch.com/email/brandwatch-bulletin-0108-wordle/)).
   LinkedIn's "better than X% of CEOs" and Skala's own "Top 30% today" do this.
2. **A score needs a context.** "There is no context for the score"; a ranking "on a gaussian curve… is fun" (TimeGuessr
   thread, [HN](https://news.ycombinator.com/item?id=44233063)).
3. **A rank named in the game's world.** Costcodle's "Executive Member" to "Forgot your card"; Bracket City's tourist to power
   broker ([Nieman Lab](https://www.niemanlab.org/2025/06/wordle-who-the-atlantic-launches-a-suite-of-new-daily-puzzles-and-games/));
   Wikitrivia V2's Gold, Silver, Bronze; Spelling Bee's Queen Bee.
4. **A bad result that still saves face.** Clues by Sam shows a slow solve as "less than 16 minutes" or "Less than 34
   minutes" and a fast one as "02:35" ([Straight Dope](https://boards.straightdope.com/t/clues-by-sam/1030350?page=4)).
   Costcodle turns a miss into hot-dog combos. Skala already says "A hard one: 62% of today's players got 4 or fewer".
5. **The path, not only the score.** Connections' order (purple first), Strands' hints, Clues by Sam's difficulty in the
   header. These give a reason to post on an average day.
6. **Plain bragging beats false modesty.** Across nine studies, humblebrags ("only 6/8, ugh") were liked less and judged
   less sincere than straightforward bragging; in a field test, 85% signed a petition after a plain brag against 65% after
   a humblebrag† ([Sezer, Gino and Norton 2018, via Pacific Standard](https://psmag.com/news/your-humblebrag-raises-a-red-flag/);
   [DOI 10.1037/pspi0000108](https://doi.org/10.1037/pspi0000108)). A share line written by the game ("Top 10% today")
   lets the player brag without sounding like it.
7. **Bigger scales make the same gap look bigger.** 84 against 108 months looks like a bigger difference than 7 against 9
   years (the unit effect, Pandelaere, Briers and Lembregts 2011)† ([RePEc](https://ideas.repec.org/a/oup/jconrs/doi10.1086-659000.html)).
   GeoGuessr (out of 25,000) and TimeGuessr (out of 50,000) use big point scales. **Interpretation:** Skala's "6/8" is
   honest and short, and its percentile already does the impressive part; a points score would add a second number to
   explain, which his copy rules argue against.
8. **Long emoji rows shut some people out.** Screen readers read each square aloud; one user said a Wordle grid took over a
   minute at high speed† ([Opensource.com](https://opensource.com/article/22/1/open-source-accessibility-wordle)).
   Skala's Rush share can carry up to 30 squares (`src/ui.js`, `dailyShare`).
9. **A number for the day lets strangers' results meet.** "Puzzle #1151", "Strands #101", "#CluesBySam". Skala already
   has "Skala No. N".

**What today's Skala share has and lacks** (from `src/ui.js` `dailyShare`, read 14 Nov 2026): it has the day's number,
the category's two ends, the score, coloured squares (green, yellow one place off, red), the percentile when at least 5
others played, a face-saving line on hard days, and a link that opens today's puzzle. It lacks the streak, any rank word,
and a short form for Rush.

---

## 5. Recommendations for Skala, ranked

Ranked by expected effect on spread in the launch weeks, weighed against cost. **Cheap** means hours to a day with what
already exists; **expensive** means new server work, new content or several days. All are untested on Skala; the
confidence notes say how firm the evidence is.

| # | Move | Cost | Evidence | Confidence |
|---|---|---|---|---|
| 1 | **Post the launch as a native vertical video of a Rush run (Film mode), with the address typed into the text: no preview card, no "comment your score".** Wed or Thu, about 3 to 5 pm IST; reply for 15 minutes; then no more than 2 to 3 posts a week. | Cheap | Preview card −35%, URL in a video post −1% (MagicPost, 865,980 posts); bait not promoted (LinkedIn 2022, 2026†); timing (Buffer, 4.8M posts); replying and 2nd/3rd-degree comments (van der Blom 2026); higher-or-lower travels as video (earlier report) | Medium-firm on the mechanics; no data on game posts specifically |
| 2 | **Treat LinkedIn as the first ring, not the engine.** Same week: today's share in 3 to 5 group chats; one fandom post each in the cricket, football and Bollywood communities on Reddit (following each forum's rules), timed to a real event (the IPL auction, a big match); submit to daily-game directories; Show HN only with a specific hook. Tag each with its own share code. | Cheap | Reddit 134K views vs LinkedIn 1.5K (Center This Div); Reddit → X → communities → streamer (Yes No Detective); a directory feature "drove a lot of users" (Wordspine); Loldle launched on its fandom's forum; Waffle's start was two Reddit posts | Medium: consistent across cases, all self-reported |
| 3 | **Add the streak and one plain rank word to today's share, and keep it to four lines.** For example: "Skala No. 14 · Tallest → shortest / 🟩🟩🟨🟩🟩🟩🟥🟩 6/8 / Top 10% today · 5-day streak / link". A word only for the top bands (such as "Perfect" for 8 of 8), in standard words, never explaining the rules. | Cheap | Costcodle, Bracket City, Wikitrivia V2, Spelling Bee ranks; Connections streak and badge pride; plain bragging beats humblebrags (Sezer et al.); Skala shares lack the streak today | Medium: strong pattern, no controlled test |
| 4 | **Shorten the Rush share to a score and the best run, with at most 10 squares.** | Cheap | Screen-reader cost of long rows; every breakout share above fits in about five lines | Medium on accessibility; unknown on spread |
| 5 | **Show "N friends played today" on the home screen and today's card**, from the friends Skala already knows, with Nudge beside it. | Cheap to medium (the Friends tab already knows who played) | LinkedIn's core loop: "[number] Connections have played today" with tap-to-see ([Help](https://www.linkedin.com/help/linkedin/answer/a6284860)); 86% next-day return; Duolingo friend streaks (earlier report) | Medium |
| 6 | **A team board: a code anyone can join (an office, a college, a family), ranked by the team's average on today's puzzle,** with a share line such as "Team IIT-B: 6.2 average, 2nd of 9 teams today". | Expensive (server table, join flow, a page) | LinkedIn ranks companies and schools by average and tells players "You improved your school's average!"; India is one of two countries with school boards (LinkedIn Help, Foley); Wordle and tbh started in one tight group (earlier report) | Low to medium: the mechanism is LinkedIn's own, its effect is not published |
| 7 | **Fandom days, posted where those fans already are.** Put cricket, football or Bollywood on today's puzzle on the day of a real event, and post that day's result in that community. | Cheap (content exists; the daily schedule is a function of the date, so check what is due) | Pokédle/Loldle cross-traffic and direct visits†; Costcodle and its lookalikes; Immaculate Grid's baseball base and football grids (earlier report) | Medium |
| 8 | **Pitch creators who already play daily games on stream or video** (the Northernlion and GeoWizard kind, plus Indian quiz and cricket creators), each with a custom challenge link and Film mode for their own clips. | Medium (time, not code) | Clues by Sam's spike, TimeGuessr's creators, Yes No Detective's streamer, Bandle (earlier report); Chronophoto commenters asking for streaming | Firm that spikes come this way; unpredictable and not repeatable on demand |
| 9 | **Hold press until there is a number, then pitch in steps.** One note ("X people in Y languages, Z% came back") to games and India tech press after the first two weeks. | Cheap | Waffle's step-ups that held after each piece of press, while paid ads did not move it | Medium (one detailed case) |
| 10 | **A picture-led deck or daily** (posters, landmarks, album covers, or a dated photo deck) for the one-second reaction that the breakout ordering games had. | Expensive (rights-cleared images, new content checks) | Chronophoto 1,107 and TimeGuessr 252/328 HN points against 2 to 6 for text sorters; Hisorty's pictures; Hitster's songs | Low to medium: HN is one narrow audience |

**What to skip (Interpretation):** a link preview card as the post's picture; "comment your score" or "tag a friend"
prompts; posting daily on LinkedIn; paid ads (Waffle's tests failed); a points scale on top of 6/8; adding rules or
explanations to the share text (his "don't explain the workings" rule).

**How to know it worked:** shares per player above 0.2 (it is 4 shares from 20 players now), new players per share
above 0.3, and next-day return above 25%, read per channel from the share codes the counts page already records.

---

## 6. What is missing or weak

- The web search budget ran out before searches on Metricool's format split, Duolingo streak-share data, football grid
  creators, and Indian LinkedIn behaviour could run. No India-specific LinkedIn data was found.
- LinkedIn blocked direct reads of the builders' posts (HTTP 999), except one; the Clues by Sam figures and the unnamed
  basketball game are therefore search-summary only (†).
- No player counts exist publicly for Costcodle, TimeGuessr, Chronophoto, Framed, Travle, Wikitrivia, football grids or
  GeoGuessr's daily. Pokédle, Loldle and Higher Lower figures are Semrush estimates.
- The exact share text of LinkedIn's own games could not be confirmed from any source.
- As in the earlier report, no controlled study of share formats, rank labels or team boards was found; every case is a
  survivor somebody wrote about, and Hacker News points measure one narrow audience's first reaction.
