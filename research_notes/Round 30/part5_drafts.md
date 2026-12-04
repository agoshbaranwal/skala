# Skala, Part 5: launch drafts (Round 30, 28 Nov 2026)

Drafts only. Nothing here was posted. Agosh posts everything himself.

Every number below comes from `research_notes/Round 30/journey_facts.md` (cited as **JF** with its line) or from a file
I opened myself (cited by file and line). Link codes follow the game's rule (src/more.js:1920, launch_channels.md:29-30):
`?r=` plus 4 to 12 lowercase letters or digits, no hyphens.

## 0. The old pack and LAUNCH-KIT: replace both

**Replace the Round 10 LinkedIn pack** (old_linkedin_pack.txt): almost every number in it is out of date ("5 days", 61
categories, 3,704 tiles, 72 planted bugs, "nothing calls it trivia", Rank/Rush only), and its story ends on 10 Nov. The
game has changed shape three times since. This file takes its place.
**Replace docs/LAUNCH-KIT.md with launch_channels.md plus section 5 here**: its rules still hold (typed address, no
preview card, one code per place, no ads), but its puzzle lines ("Today's is Price", the Christmas box office) are wrong
since Round 26-29 (JF 319-327). Keep the file only as a pointer, or delete it, his call.

**Words I use for the game in every draft** (checked against the code today): Skala; a free daily trivia game; you put
things in order by a number; today's game is Rank, ten tiles, scored "9 of 10" (ROUND29.md:49, 75-76); Rush is two
cards, pick the bigger, three hearts or 60 seconds (ROUND29.md:45); colours climb teal, purple, crimson as you get them
right (src/engine.js:29: purple at 8 right, crimson at 16). "14 languages" = English plus 13 translations (JF 97).
One inconsistency to settle: launch_channels.md and the store text say "13 languages"; the repo has English plus 13.
Pick one wording before posting.

---

## 1. The LinkedIn post, three versions

LinkedIn shows about 210 characters before "see more" (old_linkedin_pack.txt). Each draft's first two lines carry it.
Each has one ask and its own code. No "comment your score" or "tag a friend": LinkedIn said it would not promote posts
asking for reactions (viral_2026.md:156-157). The address is typed into the text, with a native video or picture, never
a preview card: a preview card as the only picture cost 35% of impressions, a typed address in a video post about 1%
(MagicPost, 865,980 posts; viral_2026.md:166).

### 1a. The build story (code `lipost1`, about 240 words)

> I'm a marketer. I can't really code.
> Between 6 and 28 November I built a trivia game anyway, with Claude Code doing the engineering.
>
> It's called Skala. You put things in order by a number: heights, populations, cricket runs, box office. You don't need
> to know the answer. You can usually work it out.
>
> How we split the work: I made every product call. Claude wrote the code and did the homework first. Each round started
> with research agents reading about games people already love. That's where the ideas came from: Wordle's one puzzle a
> day, Higher or Lower's two cards, Duolingo's streak. Then Claude showed me mockups, and I picked from labelled
> options before any code was written.
>
> The hard part was my own reviews. On 26 November we added four new ways to play. The next day I wrote "I don't see much
> playability in any of the game modes other than Rush and Rank." The same day they were folded into Rush and Quiz.
>
> The name changed twice (RankUp, then Triviw, then Skala). The game is in English and 13 other languages, and every
> translation was read by a second reader. Before each release, Claude planted mistakes in the game on purpose to prove
> the checks would catch them: 228 of 228 in the last round.
>
> 204 commits in 22 days. Today's game takes about a minute.
>
> Play it here and tell me which tile caught you out: playskala.vercel.app/?r=lipost1

Picture: the 20 to 30 s Rush clip from section 4b (native video).

**Sources (1a)**
- Dates 6 Nov (first commit) to 28 Nov (Round 29 live), 22 days: JF 13, 90; ROUND29.md:3.
- Research agents per round: JF 277-279. Inspirations: Wordle's one puzzle a day ("What made games go viral/daily_puzzles.md",
  "One puzzle a day" section; ROUND29.md:49 "One game for everyone"); Higher or Lower as "the known format" for the two-card
  game (ROUND3.md:18-19); streak "Duolingo-like" (ROUND2.md:20).
- Mockups and labelled picks: JF 264-266, 288-290.
- Four ways added 26 Nov, folded 27 Nov: JF 156-159; his quote: ROUND28.md:6-7 (JF 160). "Folded into Rush and Quiz" = Survival
  inside Rush, Fastest Finger and Spot inside Quiz (ROUND29.md:44-46).
- Names: JF 13-16. 13 translations + English: JF 97. Second readers: JF 275.
- Planted mistakes 228/228: ROUND29.md:9 (JF 112).
- 204 commits: JF 86.
- "About a minute": not measured. Cut it, or time yourself and keep it only if true.

### 1b. The lessons (code `lipost2`, about 245 words)

> 107 tests passed. My game didn't even load.
> Five things I learned building a game with AI as a non-developer.
>
> 1. Check the checks. A new piece of code broke the whole script and every unit test still passed, because they never
> loaded it. Since then, before each release Claude plants mistakes in the game on purpose, one at a time, and every
> check has to catch its mistake. In the last round: 228 of 228.
>
> 2. AI can't proofread its own translations. A separate second reader went over all 12 languages we had then and made
> 5,273 corrections. One of them: Gandhi was called "Führer" in German.
>
> 3. AI writing has tells. My note on day 4: "a lot of content that does not seem natural and feels ai. Especially due to
> all the full stops." Every line was rewritten. Now a test fails if a fact ends in a full stop or runs past 80 characters.
>
> 4. Look at the screen. After a report where every box was ticked I wrote "In no way you did it justice." Ticked boxes
> and a good game are different things.
>
> 5. Pick what people already know. Claude once built a "progress code" for saving your scores. I'd never seen one in an
> app, so it went the same day. It's "Continue with Google" now.
>
> The game is called Skala. You put things in order by a number.
>
> Play it, and tell me what I still got wrong: playskala.vercel.app/?r=lipost2

Picture: docs/launch/before-after.png, or the build video from section 4a (60 to 90 s).

**Sources (1b)**
- 107 unit tests passed while the script didn't load: ROUND16.md:42-43 (JF 230).
- Planted mistakes, one at a time: ROUND6.md:63 (JF 273); 228/228: ROUND29.md:9.
- 5,273 corrections, Gandhi "Führer": ROUND6.md:19 (JF 221, 244). Round 6 = English + 12 languages
  (old_linkedin_pack.txt metrics sheet; ROUND6.md:1, 9-11).
- "feels ai ... full stops": ROUND5.md:7, dated 9 Nov (JF 55, 267). "Day 4" = 9 Nov counted from 6 Nov. The 80-character
  and full-stop test: test/copy.test.mjs:39, 57-63.
- "In no way you did it justice": ROUND4.md:3 (JF 271).
- Progress code built, rejected on sight ("I have never seen these"), out the same day, never live: ROUND21.md:65 (JF 161-163);
  Continue with Google only: JF 37.

### 1c. The dare (code `lipost3`, about 165 words)

> Today's Skala: put ten things in order. I got [X] of 10.
> I built the game and I still got [the tile you got wrong] wrong.
>
> Skala is a daily trivia game I made with Claude Code over the last three weeks. One game a day, the same ten tiles for
> you and me, so a score means something. [one line on today's category, e.g. "Today it's tallest buildings."]
>
> I took that idea from Wordle. Its maker said what made it work was that "it's one puzzle, and everybody is solving it".
>
> If ten tiles isn't enough, there's Rush: two cards, tap the bigger one, and the colours climb from teal to purple to
> crimson as you keep getting them right. My best is [your real Rush best].
>
> I'm not a developer. Claude did the code and the research. I made the calls, and threw out a lot of my own ideas on the
> way, including four game modes in one day.
>
> Beat [X] of 10: playskala.vercel.app/?r=lipost3

Picture: a screenshot of today's end screen with your real score (store/screens/iphone-6.9-4-review.jpg shows the look),
or the Rush clip.

**Use a real score.** The yellow box on Play shows "a made-up high score" ("Agosh got 17") to players with no friends
(ROUND29.md:42, 90). Never quote that number as yours here.

**Sources (1c)**
- Today's game = Rank, ten tiles, "9 of 10" style score, one game for everyone: ROUND29.md:49, 75-76; src/ui.js:650
  CLIMB_FROM = "2026-11-28" (JF 319-320).
- Wordle quote "It's something about the fact that it's one puzzle, and everybody is solving it": TechCrunch, via
  "What made games go viral/daily_puzzles.md" (One puzzle a day section). Under 15 words as used.
- Rush rules and colours: ROUND29.md:45, 48; src/engine.js:29.
- Four modes folded: JF 156-159.

---

## 2. First pinned comment, and when to post

Post the comment yourself within a minute. It gets its own code so the dashboard shows whether people click the comment
or the post (MagicPost found no measurable reach difference between the two, viral_2026.md:166; LinkedIn's own stats
don't count clicks in comments, viral_2026.md:173, so the code is the only way to see them).

**1a comment (`lipost1c`):**
> For anyone on the app: playskala.vercel.app/?r=lipost1c. No sign-up. If you want the build side: every number on a tile
> has a source, and the research notes behind each round are about 150 files now. Happy to answer how the rounds worked.

**1b comment (`lipost2c`):**
> Link again: playskala.vercel.app/?r=lipost2c. The planted-mistakes idea is the one I'd copy into any AI project. If you
> build with Claude Code or something like it, I'm curious which check you trust least.

**1c comment (`lipost3c`):**
> Link for the app: playskala.vercel.app/?r=lipost3c. Today's game is the same for everyone until midnight,
> so you can still compare. [Your real result line from the Share button.]

(The day turns at each player's own midnight: src/more.js:634 `localDay` uses the device's date. So "until midnight"
is true for the reader, not only for India.)

Sources for the comment: research notes count, JF 118; every number sourced, launch_channels.md:91 and Show HN draft.

**When to post**
- **India:** Wednesday, 4 pm IST. **Europe:** Wednesday, 4 pm CET (8:30 pm IST).
- **If the network is mixed:** Wednesday 3:30 pm CET = 8 pm IST, inside the best window for both.
- **Why:** Buffer's study of 4.8 million posts (Sep 2026) found the best time is 3 to 8 pm on weekdays in the audience's
  local time, Wednesday 4 pm the single best slot, Monday and Tuesday the weakest, mornings worse than afternoons
  (viral_2026.md:152-155, buffer.com/resources/best-time-to-post-on-linkedin). Other datasets disagree, so after two
  posts use your own LinkedIn numbers.
- **After posting:** reply to every comment for the first 10 to 15 minutes at least (van der Blom, viral_2026.md:145-149),
  and don't edit the post in the first hour (old_linkedin_pack.txt posting plan). Two or three posts a week is the ceiling
  (viral_2026.md:146).

---

## 3. Content bank: 12 follow-up posts

Each comes from one moment in the repo. Mix: 5 LinkedIn, 4 X, 3 Reddit. Picture files exist unless marked **(new)**.

### B1. Gandhi was called "Führer" (LinkedIn, `lifuhrer`)
- **Hook:** Gandhi was called "Führer" in my game. A second reader caught it.
- **Draft:** When Skala went into 12 more languages on 9 November, the first translations passed their own checks. Then
  a separate reader compared every line with the English and made 5,273 corrections. Gandhi as "Führer" in German. The
  capital of the Maldives written as the word for "bad". A slur in Korean for the mute swan. Since then every
  translation gets a second reader who isn't the translator. In the last round, 34 more fixes. My rule now: the thing
  that wrote it doesn't get to check it. playskala.vercel.app/?r=lifuhrer
- **Data:** ROUND6.md:19 (5,273; the three examples); JF 275 (second reader, not the translator); ROUND29.md:112-114 (34).
- **Picture:** **(new)** a side-by-side card: the wrong line and the fixed one. Nothing in the repo shows it.

### B2. 107 tests passed, the game didn't load (X, `xtests`)
- **Hook:** 107 tests passed. The game didn't load.
- **Draft:** Built my game with Claude Code. One day a helper reused a name already taken in the same file. The script
  broke, and all 107 unit tests stayed green because none of them loaded the real script. Now the build refuses a script
  that doesn't parse. Green tests only mean what they test. playskala.vercel.app/?r=xtests
- **Data:** ROUND16.md:42-43.
- **Picture:** **(new)** a screenshot of a test run; or none (text post).

### B3. "I'm not a developer. Here's how I built a 14-language game with Claude Code" (Reddit r/ClaudeAI, `rclaudeai`)
- **Hook (title, flair Built with Claude / Showcase):** I'm not a developer. I built a daily trivia game with Claude Code
  in 29 rounds. What worked and what didn't.
- **Draft:** Free to try, no sign-up: playskala.vercel.app/?r=rclaudeai. What worked: (1) a research step before every
  round, with the notes saved in the repo (about 150 files now); (2) mockups first, and I pick from labelled options
  before any code; (3) planted mistakes: before a release Claude breaks the game on purpose, one fault at a time, and
  each check must catch its fault (228/228 last round); (4) a second reader for every translation. What didn't: the
  checks once passed because my Mac is on India time; a picture lookup quietly moved 135 shipped tiles off their good
  photo. Happy to answer how it's set up.
- **Data:** JF 89 (29 ROUND files), 118 (150 files), 264-266, 112, 275; ROUND19.md:65 (India time); ROUND28.md:295-296 (135).
- **Picture:** mockups/round29/19-rank-road-vs-card-table.png. Rules: free to try and say so, karma over 100, flair
  required (launch_channels.md:199-213).

### B4. The fire that jerked (LinkedIn, `lifire`)
- **Hook:** I wanted my streak fire to feel alive. We measured it: 28% of its frames were a visible jerk.
- **Draft:** The fire in Skala shows your streak. The first version felt clunky and I couldn't say why. Claude measured it:
  it moved by kicks, so the tip jerked in 28% of frames. It was rebuilt so every move is a smooth curve, and a check now
  watches the tip every frame. It changed again later: I picked "C, Sticker" from a set of mockups. Taste is easier to
  keep once it's a number. playskala.vercel.app/?r=lifire
- **Data:** src/flame.js:16; docs/FIRE-BRIEF.md:70; ROUND21.md:31 (JF 190).
- **Picture:** mockups/fire-round8.gif; docs/launch/fire-freeze-before-after.png.

### B5. "Trivia": in, out, back in (LinkedIn, `litrivia`)
- **Hook:** I banned the word "trivia" from my trivia game. Fifteen days later I put it back.
- **Draft:** On 10 November I wanted "trivia" in the invite. On 11 November I wrote "this game isn't a trivia" and took the
  word out everywhere. On 26 November it came back, and the store title is now "Skala: Trivia Game". Why: people search
  for the word they know. Being right about what a thing is matters less than people finding it.
  playskala.vercel.app/?r=litrivia
- **Data:** ROUND8.md:8; ROUND12.md:18-20; ROUND26.md:194-197 (JF 141-144). 11 to 26 Nov = 15 days. "People search for
  the word they know" is my reading, not a quote from his notes; check it matches his reason before posting, or cut it.
- **Picture:** store/screens/google-play-feature-1024x500.jpg.

### B6. The progress code (X, `xprogress`)
- **Hook:** Claude built my game a "progress code" with a QR to save your scores. I'd never seen one in any app.
- **Draft:** So it went the same day, before it was ever live. What I wrote: "do what works in real life, with what users
  are most used to." It's Continue with Google now. Familiar beats clever. playskala.vercel.app/?r=xprogress
- **Data:** ROUND21.md:65 (JF 161-163).
- **Picture:** none (text post).

### B7. What I got wrong (Reddit r/SideProject, `rsideproj`)
- **Hook (title):** I built a daily trivia game on my own with Claude Code. Here's what I got wrong.
- **Draft:** Skala is a free daily game: put things in order by a number. Two things that went wrong: (1) I cut 31 weak
  categories, and that silently changed every past day's puzzle; a test caught it, so they're retired, not deleted;
  (2) a "fix everything" picture lookup moved 135 shipped tiles off their approved photo; all but 4 are back. Lesson:
  diff against what shipped. Try today's game: playskala.vercel.app/?r=rsideproj. I'd like to know where you got stuck.
- **Data:** ROUND28.md:214-216; ROUND28.md:295-296.
- **Picture:** none needed. Best time Mon 13:00 UTC, Wed or Sat 08:00 UTC (launch_channels.md:184).

### B8. A tester in Europe said the content wasn't for him (LinkedIn, `liregion`)
- **Hook:** My game showed a player in Berlin Narendra Modi Stadium on Easy. A tester in Europe told me why that's wrong.
- **Draft:** On 20 November a tester wrote that the content "is not regionalised": it expected him to know every product
  and sport in the world. He was right. A check found India knew only 4 of the 20 Easy tiles in Album sales. So Skala now
  deals by country: cricket where cricket is played, lakh and crore in India, per 100 ml instead of per bottle.
  playskala.vercel.app/?r=liregion
- **Data:** ROUND25.md:3-11 (tester); ROUND26.md:26 (Berlin, Modi Stadium); ROUND26.md:23-24 (4 of 20); JF 76 (lakh,
  regional); ROUND25.md:3-29 (per 100 ml).
- **Picture:** test/out/live/live26-topics-Berlin.png next to live26-topics-Kolkata.png.
- **Ask the tester first** before quoting him, even unnamed: the old pack only used Agosh's own words.

### B9. The translator who fixed the English (X, `xiguazu`)
- **Hook:** A translator doubted one English fact in my game. The translator was right.
- **Draft:** The tile said Iguazu Falls has 257 waterfalls. The translator's doubt sent us back to the source: it's about
  275, and the 257 on the city's own page is a typo. Second readers catch more than language.
  playskala.vercel.app/?r=xiguazu
- **Data:** ROUND27.md:385-386 (JF 219).
- **Picture:** **(new)** a screenshot of the Iguazu tile in the game.

### B10. 97 "players", 7 of them my own tests (LinkedIn, `licount`)
- **Hook:** My dashboard said 97 players. Most of them weren't people.
- **Draft:** On 11 November Skala's dashboard counted 97 "players". Only 18 had started a game, and 7 of those 18 were my
  own automated checks. After the fix: about 20 visitors and 11 players, my own devices included. The spread number read
  0.02, labelled "Not spreading yet". [Then: the real two-week numbers from the dashboard, by link code.] Lesson: count
  people, not page loads, before you believe a chart. playskala.vercel.app/?r=licount
- **Data:** ROUND16.md:21-27; ROUND13.md:50-51 (JF 306-308). Post only with the new real numbers added; never the
  samples (JF 312-314).
- **Picture:** **(new)** a dashboard screenshot from analytics.html. Don't use test/out/final-counts.png or r9-counts.png
  without checking: they may show sample numbers.

### B11. "Not out" became "no outs" (X, `xnotout`)
- **Hook:** Japanese turned cricket's "not out" into baseball's "no outs" in my game.
- **Draft:** A second reader caught it. Indonesian called chole bhature "green beans" in the same round. Machine
  translation knows words, not sport or food. playskala.vercel.app/?r=xnotout
- **Data:** ROUND26.md:211, 213 (JF 217-218).
- **Picture:** none. Post on an India match day (launch_channels.md:118-120).

### B12. From a road to a card table (Reddit r/IndieDev, `rindiedev`)
- **Hook (title):** Solo dev, first game. I replaced my ranking board with a card table. Does the drop feel right?
- **Draft:** Rank used to be a road you placed tiles along. I asked for a design review, we built a playable prototype
  first, and I approved it with "I like it. Go ahead with it." The old board's code is gone. GIFs of a right and a wrong
  drop below. Free, no sign-up: playskala.vercel.app/?r=rindiedev
- **Data:** ROUND29.md:29, 47, 65 (JF 151-153); research_notes/Round 29/rank_game_designer.md and rank_uiux_designer.md.
- **Picture:** mockups/round29/19-rank-road-vs-card-table.png, 20-rank-right-drop.gif, 21-rank-wrong-drop.gif. Best Wed
  02:00 or 19:00 UTC (launch_channels.md:191).

---

## 4. Video

### 4a. Screen recordings of him working with Claude Code

**Honesty rule:** say in the caption which shots are re-created ("recreated from Round 29"). Round 30 is still open
(translations, second read, checks, release: ROUND30.md:172-175), so S4, S5 and S6 can be filmed for real.

| # | Shot | What's on screen | What he says (short, his words) |
|---|---|---|---|
| S1 | The brief | Him typing a plain brief into Claude Code (Round 30's was "without asking me any questions, take judgement calls", ROUND30.md:5) | "I write what I want in plain words." |
| S2 | Research | Claude starting research agents; then the `research_notes/` folder in Finder (about 150 files, JF 118) | "Before any code, it reads how other games did it." |
| S3 | The pick | A multiple-choice question with labelled mockups, re-created from Round 29: road board vs Card Table (mockups/round29/19-rank-road-vs-card-table.png). He clicks one | "I don't design. I pick." |
| S4 | The prototype | The Card Table prototype (artifact PH4hHreFTGgEbKnKwRbyVh, ROUND29.md:29): drag a card, a right drop, a wrong drop | "I played it before it was built. Then I said go." |
| S5 | Planted mistakes | `python3 test/final.py faults` running (README.md:115), ending on the caught/planted count | "It breaks the game on purpose. Every check has to catch it." |
| S6 | Second read | A translation diff with a reader's fix (e.g. the "25 回回" fix, ROUND29.md:115-116, or a Round 30 one) | "Every language gets read twice." |
| S7 | The proof | `git log --format=%b \| grep -c "Co-Authored-By: Claude"` printing the count (204 at 901711cb, JF 86) | "Every commit has Claude on it." |
| S8 | The game | His phone: today's game, then a Rush run | "That's the game." |

**The 60 to 90 s build video (LinkedIn 1b, X, YouTube):**
- 0:00-0:04 S8 a fast Rush pair landing (a surprising number in the first two seconds, viral_2026.md:200). Text: "I can't code. I built this."
- 0:04-0:14 S1, then S2 (sped up). 
- 0:14-0:28 S3 then S4.
- 0:28-0:42 S5. Text on screen: "228 of 228 caught" (Round 29) or the real Round 30 count.
- 0:42-0:52 S6. Text: "5,273 fixes in one round" (ROUND6.md:19).
- 0:52-0:60 S7. Text: "204 commits, 22 days."
- 0:60-0:75 S8 today's game end screen; end card (section 4b). Optional 0:75-0:90: his face, one line: "Play it and tell
  me what I got wrong."

**Short clips (15 to 30 s each):**
1. **"I don't design. I pick"** (20 s): S3 + S4. X `sx`, Reels `sigreel`.
2. **"It breaks the game on purpose"** (20 s): S5 with the count. X, r/ClaudeCode showcase thread.
3. **"Read twice"** (15 s): S6 plus the Führer line (B1). LinkedIn as B1's picture.
4. **"Can you beat it"** (25 s): the game clip, 4b. Reels, Shorts `syt`, LinkedIn 1a.

### 4b. The game clip: Rush in Film mode, 1080x1920, 20 to 30 s

Film mode is a switch in Rush's gear (src/ui.js:3368): big score at the top, the two cards, the address at the bottom in
yellow, buttons faint (ROUND9.md:15). Film mode on a computer is still owed (ROUND30.md:9-10), so **record on the phone**
(the old pack: a recording from your own phone reads as more genuine).

Setup: Rush, ∞ (three hearts, the default; ROUND29.md:45), sound on (each right in a row goes up a semitone, src/ui.js:578),
a category with surprising numbers. Record a full run, then cut. Mark any jump cut honestly; don't speed up the play.

| Time | Beat |
|---|---|
| 0:00-0:02 | First pair already on screen, first tap, the number lands. No intro. |
| 0:02-0:10 | Quick right answers, the streak counting up, the sound rising. |
| 0:10-0:13 | 8 right: the colour seeps from teal to purple, the stamp (src/engine.js:29; ROUND29.md:48). |
| 0:13-0:20 | Faster. One miss: a heart goes, the answer sheet shows the right one (ROUND29.md:68-69). |
| 0:20-0:23 | 16 right: crimson. (Jump cut here if the real run took longer; say "cut" in the caption.) |
| 0:23-0:25 | Third heart lost. End screen: score, Play again and Challenge side by side (ROUND29.md:79). |
| 0:25-0:30 | End card. |

**End card text:**
> Skala
> Free daily trivia game
> playskala.vercel.app

If the clip goes out with a dare, add one line above the address: "I got [real score]. Your turn."
Codes: the card can't carry one, so put the coded address in the post text (`sigreel`, `syt`, `sx`, `lipost1`).

---

## 5. The six-week calendar

Dates are launch_channels.md's (Week 1 = Mon 30 Nov 2026). **The go date is his**: LAUNCH.md:89 says the LinkedIn post
has no date now, and Round 30 isn't released yet. If he moves it, keep the order and slide the weeks; the event-tied
rows (IPL auction 16 Dec, *King* 24 Dec, India v Sri Lanka) only hold in December and are unconfirmed
(launch_channels.md:560-561). LinkedIn stays at 2 posts a week or fewer.

| Week | Day (IST unless said) | Where | What | Code |
|---|---|---|---|---|
| 1 (30 Nov-6 Dec) | Mon 30 Nov | Testers | Google Group, tester ask in family and college groups | `btest` |
| | Tue 1-Wed 2 Dec | Directories | dles.gg, The Dles, Dle Hunt, relaydle, Wordleverse, Listdle | `ddlesgg`, `ddles`, `ddlehunt`, `drelay`, `dwlv`, `dlistdle` |
| | all week | Reddit | Normal comments; r/ClaudeAI karma over 100; modmail r/Cricket | n/a |
| | Thu 3 Dec | Quiz clubs | Email KQA, QFI, Bombay Quiz Club, 3-5 college clubs | `qkqa`, `qqfi`, `qbqc`, `qclub01`... |
| | Sat-Sun | You | Record the game clip (4b) and the build shots (4a) | n/a |
| 2 (7-13 Dec) | Mon 7 Dec, morning | WhatsApp | Today's result with Share in 3-5 groups | `wfamily`, `wcollege` |
| | Mon 7 Dec | Peerlist | Launchpad | `lpeerlist` |
| | **Wed 9 Dec, 4 pm IST (or 8 pm IST for Europe)** | LinkedIn | **1a, the build story**, with the game clip; comment `lipost1c` | `lipost1` |
| | Thu 10 Dec | X | B2, 107 tests | `xtests` |
| | Fri 11 Dec, 4 pm | LinkedIn | B1, Führer | `lifuhrer` |
| | Sat 12 Dec, 13:30 | r/SideProject | B7, what I got wrong | `rsideproj` |
| 3 (14-20 Dec) | Sun 13 Dec, evening | X + Reels | B11 "not out" on the 1st ODI; cricket Rank clip | `xnotout`, `sigreel` |
| | Tue 15 Dec, 21:00 UTC (Wed 02:30 IST, schedule it) | r/ClaudeAI | B3 | `rclaudeai` |
| | **Wed 16 Dec, about 10:00** | r/Cricket | Auction-day post, if the mods agree (launch_channels.md:112-121) | `rcricket` |
| | **Wed 16 Dec, 4 pm** | LinkedIn | **1c, the dare**, with your real score; comment `lipost3c` | `lipost3` |
| | Fri 18 Dec, 4 pm | LinkedIn | B4, the fire | `lifire` |
| | Fri 18 Dec | Lemmy dailygames | Score + link | `fdailylemmy` |
| 4 (21-27 Dec) | Tue 22 Dec | X | B6, progress code | `xprogress` |
| | Wed 23 Dec, 4 pm | LinkedIn | B8, the tester and regions (after his OK) | `liregion` |
| | Thu 24 Dec | Reels / r/bollywood | *King* day clip; r/bollywood only if the mods agree | `sigreel`, `rbolly` |
| | Fri 25 Dec, morning | WhatsApp | Christmas daily (First Oscar win, src/engine.js:558-560) | `wfamily` |
| | when 14 days end | Android | Apply for production with the testers' feedback | n/a |
| 5 (28 Dec-3 Jan) | Mon 28-Wed 30 Dec | Newsletters | Thinky Games, Web Curios, dles.gg newsletter; r/vibecoding how-to | `nthinky`, `nwebcurios`, `ndlesgg`, `rvibecode` |
| | Tue 29 Dec | X | B9, Iguazu | `xiguazu` |
| | Wed 30 Dec, 4 pm | LinkedIn | B5, "trivia" in and out (a light one for a quiet week) | `litrivia` |
| | Fri 1 Jan | WhatsApp | New Year challenge | `wcollege` |
| 6 (4-10 Jan) | **Mon 4 Jan, 05:30** | Show HN | Build story | `lshowhn` |
| | **Tue 5 Jan, 13:31** | Product Hunt | Launch | `lphunt` |
| | **Wed 6 Jan, 8 pm IST (4 pm CET, Europe back from holidays)** | LinkedIn | **1b, the lessons**, with the 60-90 s build video; comment `lipost2c` | `lipost2` |
| | Wed 6-Thu 7 Jan | r/WebGames, r/playmygame | One each (r/WebGames: bare link, rule P6) | `rplaymygame` |
| | Fri 8 Jan, 00:30 IST (Thu 19:00 UTC) | r/IndieDev | B12, card table | `rindiedev` |
| | Fri 8 Jan, 4 pm | LinkedIn | B10, the counting lesson, with the real two-week numbers | `licount` |
| | Sat 9 Jan | r/AndroidGaming, r/webdev | Only if the Play Store page is live; Showoff Saturday | n/a, `rwebdev` |
| | Sun 10 Jan | Review | Fill the weekly table; r/indiehackers and press only if the numbers are good | `rindiehack` |

**What to measure (analytics.html, every Sunday night)**
- **Your own links:** per code, Visits, New visitors, Played a game. This is where each post above shows up.
- **What spreads best** and **Where new players came from:** whether the challenge links from players beat your own posts.
- **Do new players come back?:** played a second game, back the next day, back a week later.
- LinkedIn's own impressions per post, next to the code's visits: visits per 1,000 impressions tells you which version
  (1a, 1b, 1c) to write more of. Compare `lipost1` with `lipost1c` to learn whether people click the post or the comment.
- **Good signs** (docs/LAUNCH-KIT.md, kept): shares per player above 0.2, new players per share above 0.3, back the next
  day above 25%. A channel earns more time on **day-2 return**, not visits.
- **Know the gaps:** in places that ask for consent, nothing is counted until the player says yes, so European rows run
  low (launch_channels.md:40-41). Day-2 return by link code isn't on the dashboard yet (launch_channels.md:536-538);
  that's the one addition worth making before Week 2.
- Weekly table: Code, Visits, First games, Played / visits, Back day 2, Back day 7, Challenges sent, Challenge opens, Keep?
  (launch_channels.md:544).

---

## 6. What I wanted and could not source

- **Real player numbers after 13 Nov.** None are in the repo (JF 315). Every "players" line waits for the dashboard.
- **How long today's game takes.** Not measured anywhere; 1a says "about a minute" only as a placeholder.
- **Connections as an inspiration for the core game.** The repo only links it to the Groups mode (ROUND27.md:208), which
  was folded into Quiz as Spot. So no draft names Connections as an inspiration for Skala itself.
- **His own reason for bringing "trivia" back** on 26 Nov. ROUND26.md:194-197 records the change, not a quoted reason.
- **Which categories people play most.** Not in the repo (JF 257).
- **Whether `?hl=de` opens the game in German**, for the European directory listings (launch_channels.md:563).
