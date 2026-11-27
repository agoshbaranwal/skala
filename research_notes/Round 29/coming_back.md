# Coming back on day 2, 3, 4: research for Skala, Round 29

Written 27 Nov 2026. Question: within his ruling (no borrowed retention gimmicks, no extra daily puzzles, no streak
tricks as the answer), what in gameplay, content, pacing and the moments around a game makes people return to a
short-session game? Evidence first, then what it may mean for Skala (marked as inference).

**Not repeated here** (see earlier notes): Wordle's spread, streak freezes (Round 21 `freeze_and_fire.md`); juice in
the first 200 ms, the peak-end rule, Huber's sharing study, chain dealing, closest-guess day, the album, Papoušek's
target difficulty and Ascarza's easier-for-those-at-risk trial (Round 26 `gameplay_ux.md` §2, 4, 5); curiosity
peaking at ~50% confidence (Kang 2009, `reports/How trivia wins casual players.md`).

**How to read the tags.**
- [read] I opened the page or PDF and read the passage.
- [summary] Only a search-engine summary was seen; treat the figure as unconfirmed.
- [company] The figure is the company's own claim.
- [study] Peer-reviewed or conference paper. [survey] Commercial or self-report survey.
- **Search limit:** the shared web-search budget ran out two-thirds of the way through; the last items were fetched
  from known addresses only. What this left unchecked is listed under Gaps.

**Words used below.**
- **Session:** one continuous stretch of use, from opening the game to leaving it.
- **D1 / D7 / D28 retention:** the share of new players who open the game again 1, 7 or 28 days after their first day.
- **DAU:** daily active users.
- **Churn:** stopping play (for a set period, e.g. 8 hours or 7 days, in the papers below).
- **A/B test:** players are split at random; one group gets a change; the groups are compared.
- **DDA (dynamic difficulty adjustment):** the game quietly makes itself easier or harder for a player.
- **PWA (progressive web app):** a website that can be installed to the phone's home screen and opened like an app.
- **Near miss:** a loss that comes very close to a win.

---

## 1. Short sessions: how long, how often, where

### What the benchmarks say

- **GameAnalytics 2025** (2024 data, all mobile genres)
  ([summary of the report](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks)) [read; company data]:
  - Median session 5–6 min; the top quarter of games average 8–9 min.
  - About 4 sessions a day on average; North America lowest at 3.67, Africa highest at 5.45.
  - Median daily playtime 22 min. Asia is the weakest region at 21–22 min a day, with sessions around 5 min.
  - D1 for the top quarter of games 26.5–27.7% (iOS 31–33%, Android 25–27%); bottom quarter 10–11.5%.
  - D7: median 3.4–3.9%, top quarter 7–8%. D28: three quarters of games are below 3%.
  - Board, card and puzzle games have the best medium- and long-term retention. Genre numbers sit in charts I could not
    read; the PDF was over 10 MB and would not load.
- **Adjust 2026** (2025 data) ([summary](https://gamedevreports.substack.com/p/adjust-gaming-app-insights-report))
  [read; company data]:
  - D1 across all games 27%.
  - 1.65 sessions on install day.
  - Its "session length" averages 30–44 min. That is a different definition from GameAnalytics, so the two can't be
    compared. Don't quote Adjust's minutes as how long people play in one go.

### What studies of real phone use say

- **Böhmer et al. 2011**, 4,125 Android users over 163 days
  ([PDF](https://www.brenthecht.com/papers/bhecht_mobilehci2011_sleepbirds.pdf)) [read; study]:
  - People used their phones 59 min a day, but the average app session lasted 71.6 s.
  - Games were most likely in the late evening, after messaging winds down.
  - Games were less likely in airports. The paper cites earlier work finding people "play more games while they are at
    home" and use browsers and media on the move.
- **Ferreira et al. 2014**, 21 people
  ([DOI](https://doi.org/10.1145/2628363.2628367)) [summary]:
  - About 40% of app launches lasted under 15 s, most often at home and alone.
  - In the same study, about 60% of these short uses involved a notification
    ([NN/g](https://www.nngroup.com/articles/mobile-microsessions/)) [read].
- **Oulasvirta et al. 2005**, CHI, 28 people doing phone tasks around Helsinki
  ([PDF](https://www.interruptions.net/literature/Oulasvirta-CHI05-p919-oulasvirta.pdf)) [read; study]:
  - Continuous attention to the phone was 8–16 s in a lab or café and under 6 s on an escalator or busy street.
  - Overall it broke into bursts of 4–8 s, with up to 8 glances away while waiting for one page to load.
  - People protected the phone task by taking attention from walking.
- **Hoober 2013**, 1,333 observations in streets, bus stops, trains and cafés
  ([UXmatters](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)) [read]:
  - Of 780 people touching the screen, 49% used one hand, 36% cradled the phone and tapped with the other hand, and 15%
    used both thumbs.
  - 67% of one-handed users used the right thumb.
  - Grips changed "sometimes every few seconds".
- **Portrait.** A MOVR figure puts portrait use at 90% on 5.5–6" phones (via
  [IAB 2017](https://www.iab.com/wp-content/uploads/2017/11/IAB_Vertical_Video_FINAL.pdf)) [summary]. The widely
  repeated "94%" has no primary source.
- **Sound off.** Publishers reported up to 85% of Facebook video views happening silently in 2016
  ([Digiday](https://digiday.com/media/silent-world-facebook-video/)) [summary]. That is video, not games; no games
  figure was found.

### Micro-moments: toilet and commute

- **The toilet**, US, 2,114 people, 2018
  ([BankMyCell](https://www.bankmycell.com/blog/cell-phone-usage-in-toilet-survey)) [read; survey by a phone-trade-in
  company]:
  - 74.5% use their phone on the toilet.
  - 35% of men call it a private gaming space.
  - About 1 in 5 Americans say they have set a high score there.
- **UK:** 57% use their phone on the toilet, falling with age
  ([YouGov](https://yougov.com/en-gb/articles/22551-most-britons-use-their-phone-toilet)) [summary].

### India

- **Time Use Survey 2024** ([MoSPI press note](https://mospi.gov.in/sites/default/files/press_release/Press_Note_28.03.2025-1.pdf))
  [read; official]:
  - People aged 15–59 who commute for work spend 77 min a day commuting (men) and 67 min (women).
  - 87.4% of urban 15–29-year-olds used mass media on a given day, for 126 min (rural: 73.4%, 116 min).
- **Lumikai 2025 consumer survey**, 3,000+ smartphone users
  ([report page](https://investgame.net/news/pdf/lumikai-s-2025-consumer-research-report-swipe-before-type-how-indians-watch-listen-play-pay/))
  [read; chart labels were scrambled]:
  - Gamers report about 8 hours of play a week and play 2–3 games at a time.
  - The top reasons to play are relaxation, socialising and killing time.
  - People hear about games mostly from friends and family.
  - The top titles are Ludo King, Candy Crush, Free Fire, BGMI and Subway Surfers. No trivia game is in the top list.
- **Already in Round 26 §6.6 and §7.1:**
  - 1 GB costs $0.16.
  - Most new phones cost under $200.
  - 94% of Indian monthly WhatsApp users open it every day, for 38 min.

### Interruptions and resuming

- **Browsers can pause or unload a hidden page.** They may freeze a hidden tab, or discard it when memory is short
  ([Chrome docs](https://developer.chrome.com/docs/web-platform/page-lifecycle-api)) [read].
  - On mobile the operating system can kill the page at any time.
  - Treat the page becoming hidden (the `visibilitychange` event) as "the likely end of the session": save state there.
  - `document.wasDiscarded` tells a reloaded page that it was thrown away.
- **Skala today** (read from the code, 27 Nov 2026; fact, not research):
  - The Rush clock (`src/more.js` lines 250–387) counts from `performance.now()`. I found no listener that pauses it
    when the page is hidden. A run interrupted by a call, a notification or a station stop keeps ticking and can end
    while the player is away.
  - Rank and World Tour do survive leaving: the home screen offers "Continue" (`src/ui.js` 1793–1810).

**Interpretation.**
- Short does not have to mean on the move. Most casual play in the logs happens at home in the evening, in a few
  minutes between other things, while the commute and the toilet are real but smaller slices.
- On the move, attention comes in 4–8 s bursts, with one thumb, often without sound.
- A game fits those moments when three things hold:
  - each decision can be read in one glance;
  - a whole run takes one to three minutes;
  - an interruption costs nothing.

---

## 2. The "one more game" loop

### What successful short games show at the end

- **Flappy Bird** ([Wikipedia](https://en.wikipedia.org/wiki/Flappy_Bird)) [read]:
  - One tap to play; a hit ends the run instantly.
  - Medals at 10, 20, 30 and 40 points.
  - About $50,000 a day from ads in early 2014. Nguyen pulled it because, in his words, it "has become a problem".
  - He made it portrait-only and tap-anywhere, for simplicity (Rolling Stone interview, via
    [GameSkinny](https://www.gameskinny.com/news/the-skinny-on-rolling-stones-insider-chat-with-dong-nguyen-flappy-bird-creator/))
    [summary].
- **2048**: the game-over overlay has two buttons, "Try again" and, after a win, "Keep going". The best score sits
  permanently beside the current score ([source code](https://github.com/gabrielecirulli/2048)) [read].
- **Chess.com Puzzle Rush**
  ([launch post, 2018](https://www.chess.com/news/view/puzzle-rush-chess-coms-new-addictive-feature)) [read; company]:
  - 5 min, three strikes, puzzles get harder as you go.
  - Early players and streamers chased their own records: one had 39 to beat, was "deep into the 40s" many times, and
    a top grandmaster couldn't break 49.
  - Best scores show on the profile, with today's and all-time top scores per mode
    ([help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com)) [summary].
- **Duolingo**: an ad for its paid tier, shown when a learner tried to start a lesson offline, raised sign-ups and
  revenue slightly but lowered retention and DAU, so they switched it off
  ([blog](https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time)) [read; company].
  - Putting an ask between wanting to play and playing cost returns.

### Near misses

- **Candy Crush**, 60 regular players over 30 min (Larche, Musielak and Dixon 2017,
  [J. Gambling Studies](https://link.springer.com/article/10.1007/s10899-016-9633-7)) [summary; study]:
  - Near misses were the most arousing (heart rate) and the most frustrating outcome.
  - They also gave the strongest urge to keep playing.
- **Wordle** (Dixon et al. 2024, *Scientific Reports*, DOI 10.1038/s41598-024-74450-0,
  [listing](https://doaj.org/article/cdde8b4e865c4a929ed8887df870cf17)) [summary; study]:
  - A first near miss that signalled progress raised motivation and good feeling.
  - The same near miss repeated on the next guess (stuck, not getting closer) raised frustration.
- **A cycling video game** with random outcomes (Finserås et al. 2019,
  [IJMHA](https://link.springer.com/article/10.1007/s11469-019-00070-9)) [summary; study]: losing by about 0.5 s felt
  more boring and less exciting than winning big.
- **Overall**, the evidence is mixed, and most of it comes from gambling research
  ([overview](https://en.wikipedia.org/wiki/Near-miss_effect)) [summary].

### Personal bests

- **Chess** (Anderson and Green 2018, *PNAS*): 133 million games on a chess server, 70,000 players, 284,000 new
  personal bests ([U of T summary](https://utoronto.ca/news/personal-bests-and-why-you-stop-after-achieving-them-u-t-expert))
  [read the university's summary; study].
  - Players try harder as they near their best; their win rates rise there [summary].
  - They quit more often right after setting a new best. The jump is about 20%, per
    [Quartz](https://qz.com/work/1212895/beating-a-personal-best-is-an-ideal-goal-if-you-approach-it-correctly)
    [summary]. They usually come back later.
- **Marathons** (Allen, Dechow, Pope and Wu, *Management Science* 2017,
  [NBER version](https://nber.org/papers/w20343)) [summary; study]: of about 9.8 million marathon finishes, 51.4% more
  runners than expected finished in the minute just under 3 hours. Round targets pull effort.

### Winning and losing in a row

- **EA's matchmaking paper (EOMM)**, 1-vs-1 matches in an EA game
  ([arXiv PDF](https://arxiv.org/abs/1702.06820)) [read; study]. The chance of not playing for 7 days, by the last three
  results:

  | Last three results (oldest first) | Chance of stopping for 7 days |
  |---|---|
  | Ending in a win after a loss or draw (DLW, LLW, LDW), or three draws | 2.6–2.7% |
  | Three wins (WWW) | 3.7% |
  | Two losses with a draw or win between or before them (DLL, LWL, LDL) | 4.6–4.7% |
  | Two wins, then a loss (WWL) | 4.9% |
  | Three losses (LLL) | 5.1% |

- **A Chinese player-versus-player game**, 15,000+ players over three years (Jiao, Tang and Wang 2022, *Production
  and Operations Management*,
  [summary](https://anderson-review.ucla.edu/what-drives-engagement-in-116-billion-mobile-gaming-industry)) [read; study]:
  - A high score in one week raised play the next week.
  - Winning streaks and losing streaks both cut it.

### How long between games

- Instant retry is widely held to keep cause and effect connected
  ([dotgg](https://dotgg.gg/the-one-more-try-effect-why-instant-restarts-make-browser-games-so-replayable/))
  [summary; blog opinion].
- No controlled study was found.

### Skala today (read from the code, 27 Nov 2026)

The Rush end panel (`src/more.js` 475–503) already:
- leads with the best news ("New best, up from N", or "N from your best" when within 3);
- adds "Best run: N in a row" and the medal track;
- shows a fact about the pair that ended the run;
- offers a challenge link and a ghost of your best run to race.

**Interpretation.** These pieces have support:
- a best always on screen (2048, Puzzle Rush);
- small round targets (Flappy's medals, marathon bunching);
- showing how close you came, when it signals progress (Wordle).

Two findings cut against blanket replay prompts:
- Setting a new best is the moment people stop (chess).
- Streaks of either kind lower return (EOMM, Jiao). A mix of results keeps people.

So "one more game" is strongest right after a near miss of your own best, and weakest right after beating it.

---

## 3. Fresh, relevant content

### Novelty brings people back, and fades with repetition

- **A new character** in the Chinese PvP game above meant nearly 33% more play the following week (Jiao et al. 2022,
  [summary](https://anderson-review.ucla.edu/what-drives-engagement-in-116-billion-mobile-gaming-industry)) [read; study].
- **Duolingo's reminder texts** ([KDD 2020 paper](https://research.duolingo.com/papers/yancey.kdd20.pdf)) [read; study, company authors]:
  - New reminder wordings raised response even when they were no better in the long run.
  - The more often and the more recently a person had seen a wording, the less it worked.
  - The effect recovered with time; they model that recovery with a memory-style decay.
- **Nielsen 2016**: demand for new content in a mobile game peaked 3–5 weeks after launch, as early players used up
  what was there
  ([GamesBeat](https://gamesbeat.com/nielsen-mobile-games-live-and-die-on-how-fast-developers-can-crank-out-new-content/))
  [read; industry research].
- **A free-to-play case study** across six releases found small retention gains from each improvement
  ([Jyväskylä thesis](https://jyx.jyu.fi/handle/123456789/64353)) [summary].
- Event figures are in Round 26 §4: events raise sessions, and retention sags when events thin out or repeat.

### Repetition, satiation and spacing

- **Galak, Kruger and Loewenstein 2011**
  ([JDM](https://ideas.repec.org/a/cup/judgdm/v6y2011i3p230-238_5.html)) [summary of abstract; study]:
  - People prefer variety when consuming fast. When consumption is slowed, repeating a favourite beats variety.
  - People overestimate how much variety they will want at slow rates.
- **Mere exposure** (Bornstein 1989 meta-analysis, 208 experiments,
  [summary](https://en.wikipedia.org/wiki/Mere-exposure_effect)) [read]: liking rises with exposure up to about 10–20
  presentations, then can fall.
- **Testing effect**: recalling something improves long-term memory, more so with feedback and with spacing between
  attempts ([summary](https://en.wikipedia.org/wiki/Testing_effect)) [read].

### How trivia apps handle repeats

- **Trivia Crack**:
  - In 2015, about 1 million player-written questions arrived a day, and about 1,000 of every 200,000 reached the game.
    Near-duplicates clogged review
    ([Windows Central](https://windowscentral.com/trivia-crack-hit-growing-pains-thanks-flood-user-submitted-questions))
    [summary].
  - Reports say how often a question appears depends on player ratings and how often it is answered right [summary].
  - By 2021: more than 50 million questions, 34 languages, and 80+ people on content and events
    ([PocketGamer.biz](https://www.pocketgamer.biz/interview/77477/user-generated-content-key-trivia-crack/)) [read; company].
  - Even so, "if you play frequently, you'll see questions repeat"
    ([Common Sense Media](https://www.commonsensemedia.org/app-reviews/trivia-crack)) [summary].
- **QuizUp**: a 2014 review warned that long-time players of one topic find "all the questions are repeats"
  ([Android Authority](https://www.androidauthority.com/quizup-review-355780/)) [summary]. QuizDuel's App Store
  reviews complain that half a round's questions come back
  ([App Store](https://apps.apple.com/us/app/quizduel/id1484354626)) [summary].
- **Kahoot used in every lecture for five months** (Wang 2015, *Computers & Education*,
  [PDF](https://folk.idi.ntnu.no/alfw/publications/Wearout_effect_of_game_based_student_response_system.pdf))
  [summary; study by Kahoot's co-founder]: engagement and motivation fell only slightly; only classroom dynamics wore
  off significantly.
- **Sporcle**: its co-CEO says most users come "once a month or once a quarter"
  ([interview](https://www.sramanamitra.com/?p=143055)) [summary]. A big quiz site lives on infrequent returns,
  not daily habit.

### Relevance and local content

- **India, 2017**: 68% of Indian-language internet users find local-language content more reliable than English, and
  88% are more likely to respond to an ad in their language
  ([KPMG–Google](https://kpmg.com/ky/en/home/insights_new/2017/04/indian-language-internet-users.html)) [summary].
- **The self-reference effect**: information tied to oneself is remembered better
  ([summary](https://en.wikipedia.org/wiki/Self-reference_effect)) [read].
- Region-specific difficulty models and Trivia Crack's unit fixes are in the earlier report.

### Skala today (read from the code, 27 Nov 2026)

- 114 deck files hold cards: 6,806 cards, median 60 per category, smallest 28 (ISRO).
- When a game starts, tiles of that category and level that the player saw lately are dealt last. The list kept is the
  most recent 60% of what the level deals (`src/ui.js` 1898–1907; `src/engine.js` 335–347). The daily puzzle,
  challenges, practice and rooms don't use or add to it.

**Interpretation (arithmetic, not measured).**
- A Rush run that scores 15 meets roughly 16–30 tiles, depending on how many pairs are dealt fresh.
- In a 60-card category with a level that deals from part of the deck, the "seen lately" list fills after about two
  runs. From the third run in the same category and level, repeats are certain.
- Mix spreads the same play over all categories, so repeats there come far later.
- Whether a repeat feels stale or satisfying probably depends on spacing:
  - minutes later, it is a memory test with the answer still in mind;
  - days later, it is the testing effect, and "I knew that one" is the learning feeling he wants.

---

## 4. Difficulty that fits the player

- **EA, a match-3 puzzle game** with over 200 levels (Xue et al. 2017, WWW,
  [PDF](https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf)) [read; study]:
  - Sharp rises in difficulty lined up with steep drops in the number of players still playing.
  - **The lever was invisible.** Each round starts from one of 100 board layouts. At one level the easiest layout was
    won 75% of the time and the hardest 15%, so the hardest needed 5× the attempts.
  - DDA chose the layout to maximise the rounds each player was predicted to play before quitting. In an A/B test over
    about six months,
    with the treated share rising from 10% to 40% to 70%:
    - rounds played rose 4.4% to 7.9%;
    - minutes played rose 4.4% to 9.0%;
    - spending was unchanged.
  - The effect was largest on early-stage players.
- **EA's matchmaking (EOMM)**, simulated on the same data
  ([arXiv](https://arxiv.org/abs/1702.06820)) [read]: choosing opponents to cut churn kept 0.7% more players than
  equal-skill matching after one round; over 20 rounds that compounds to about 15% in the simulation.
- **Lichess matchmaking**: an engagement-aware method beat equal-skill matching by 4–6% across 5.4 million matches
  (Chen, Elmachtoub and Lei, *Management Science*, via
  [Digital Trends](https://www.digitaltrends.com/gaming/gaming-study-says-skill-based-matchmaking-is-fair-but-it-also-quietly-drives-players-away/))
  [summary].
- **King, GDC 2024** (Wedekind and Guardiola, via
  [mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/))
  [read; company]:
  - Level 65 earned the most and lost the most players. Making it easier cut short-term purchases but kept players, who
    later spent more. "Crazy hard levels never pay off."
  - King separates hard from unfun using time to abandon and time to pass, by player skill group. "Designing for
    averages is not a good idea."
  - Harder levels should be shorter.
  - Fixing the 100 least fun levels gave a "very significant uplift in engagement".
- **Duolingo's Birdbrain**, which picks exercises to suit each learner
  ([blog, Oct 2020](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain)) [read; company]:
  learners learned more, did more lessons and came back more often. No numbers are given; it ran 20% of lessons by
  Oct 2020.
- **Ubisoft, Rayman Legends and The Division** (Allart et al. 2017, FDG,
  [record](https://researchr.org/publication/AllartLPGN17)) [summary; study]: how difficulty shaped quitting over time
  fitted flow theory and self-efficacy (believing you can succeed); the first hours differed between the two games.
- **The cost of a hard start**: King's level 65, EA's difficulty spikes, Papoušek (earlier report) and Ascarza (Round
  26) all agree. The first games are where difficulty costs the most players.

**Interpretation.**
- The strongest number here, EA's 4–9%, came from choosing which board to deal: an invisible lever the player never
  sees as a handicap.
- Skala's equivalent is choosing which pair is dealt.
- EOMM and Jiao add a second target. Avoid long runs of losses and long runs of easy wins across a player's games, not
  only within one run.

---

## 5. Learning and mastery without homework

- **Why people enjoy games and want to play again.** Feeling competent and feeling free to choose independently
  predicted enjoyment and the wish to play again across four studies (Ryan, Rigby and Przybylski 2006,
  [PDF](https://www.rochester.edu/warner/lida/wp-content/uploads/2022/11/02bfe513dd59366750000000.pdf)) [summary; study].
- **Rewards that feel controlling** can undermine wanting to do something for its own sake. Feedback that informs
  ("you're getting better at this") is predicted to help
  ([summary of Deci, Koestner and Ryan 1999](https://en.wikipedia.org/wiki/Overjustification_effect)) [read].
- **Retrieval with feedback and spacing** builds memory (§3, testing effect).
- **Duolingo**:
  - Leaderboards in the iOS app raised lessons started and completed
    ([blog](https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time)) [read; company].
  - Learners also farmed easy lessons for points (Round 26 §4, [study](https://ar5iv.labs.arxiv.org/html/2203.16175)).
    Visible progress can be gamed, and then it measures nothing.
- **QuizUp**:
  - Each topic had its own level. Every round, won or lost, earned experience in that topic.
  - Titles came every 10 levels, and higher levels met stronger opponents.
  - At level 15 a player could apply to write questions
    ([walkthrough](https://www.gamezebo.com/walkthroughs/quizup-walkthrough/)) [summary].
  - QuizUp still had trivia's retention problem (§6).
- **Kahoot used for a whole term** wore off only slightly (§3).
- **A legal line.** Lumosity paid $2 million to the FTC in 2016 because it claimed its games improve work, school and
  memory, and protect against dementia, without the science
  ([FTC](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program))
  [read].

**Interpretation.**
- "Learning without homework" lines up with this evidence in three ways:
  - Feeling competent, not being rewarded, is what predicts return.
  - Feedback that informs helps, and feedback that controls hurts.
  - Getting something right again after a gap is both a memory aid and a felt win.
- What made Duolingo feel like homework in the critiques (farming points, guarding a streak) is the controlling
  layer, not the learning.
- Elevate and Sporcle were not researched (search limit).

---

## 6. Why trivia products lost players

- **QuizUp**:
  - 10 million registered users in four months, averaging 30 min a day. Topics grew from 150 to 420
    ([Fortune, Mar 2014](https://fortune.com/2014/03/06/how-hit-trivia-app-quizup-survived-the-hype-cycle/)) [read].
  - Its founder said trivia games have "very good engagement but usually don't have good long-term retention". He
    added that it "never managed to monetise properly" and that a costly NBC show deal was cancelled
    ([PocketGamer.biz, 2020](https://www.pocketgamer.biz/interview/74081/teatime-games-ceo-thor-fridriksson-candid-talk/))
    [read].
  - Sold to Glu for $7.5M (Dec 2016) ([Wikipedia](https://en.wikipedia.org/wiki/Plain_Vanilla_Games)) [summary];
    closed 2021 ([Wikipedia](https://en.wikipedia.org/wiki/QuizUp)) [Round 26, read].
  - Long-time players of one topic met repeats (§3).
- **HQ Trivia**:
  - 2.38 million players at once in March 2018. By March 2019, downloads were 8% of the year before.
  - The product "ceased to evolve" beyond guest hosts and a paid extra life.
  - People "increasingly ignored" the push notification for the next show
    ([TechCrunch, Apr 2019](https://techcrunch.com/2019/04/14/trivia-game-of-thrones)) [read].
  - Weekday shows fell to about 200,000 players
    ([The Hustle](https://thehustle.co/hq-trivia-audience-dire-straights)) [read].
  - Prizes were split thinner among more winners [summary], and leadership fights stalled the product [read].
  - Shut in Feb 2020 ([TechCrunch](https://techcrunch.com/2020/02/14/hq-trivia-shuts-down)) [summary].
- **Trivia Crack**:
  - Not dead: 600 million+ downloads and 150 million+ yearly users are claimed
    ([Wikipedia](https://en.wikipedia.org/wiki/Trivia_Crack)) [summary].
  - Weekly users in Brazil on iOS held at 124,000–151,000 in early 2021
    ([Sensor Tower](https://sensortower.com/blog/2021-q1-ios-top-5-trivia%20games-units-br-604118ed241bc16eb8b8453a))
    [summary].
  - What repelled a fan in 2015: video ads, buying spins and power-ups, asking Facebook friends for lives, and sloppy
    player-written questions. What held him: "almost all of my friends are playing it"
    ([TidBITS](https://tidbits.com/2015/01/09/funbits-trivia-crack-simultaneously-attracts-and-repels/)) [read].
  - An ad nearly every time a turn is lost
    ([AdExchanger](https://www.adexchanger.com/mobile/trivia-crack-dev-good-product-is-more-important-than-good-marketing))
    [summary].
  - No post-mortem found.
- **Loco (India)**:
  - Jan 2018 ([Inc42](https://inc42.com/buzz/digital-entertainment-pocket-aces-loco)) [read; company claims]:
    - two live shows a day, at 1:30 pm and 10 pm;
    - ₹10,000 shared among those who answered all ten questions right;
    - 15,000+ daily players;
    - it claimed 75% stayed to the end of a show and 45% played four days in a row.
  - 10 million registered users in six months
    ([indiantelevision](https://indiantelevision.com/iworld/loco-indias-first-and-largest-interactive-game-show-makes-a-regional-push-and-hits-10-million-registered-users/))
    [summary].
  - Within a year it added hyper-casual games, and by April 2020 game streaming
    ([MediaNews4U](https://www.medianews4u.com/pocket-aces-gaming-app-loco-adds-game-streaming-and-esports-broadcasting-features))
    [summary].
  - No statement of why it left trivia was found.

**Interpretation.** Five failures recur:
- **Novelty with nothing new behind it** (HQ, QuizUp's own words).
- **Appointment play.** You must be there at 9 pm, so the push becomes noise.
- **Repeats for the most loyal players** (QuizUp, Trivia Crack).
- **Monetisation that punishes losing** (Trivia Crack's ads after a lost turn, paid lives).
- **Prizes as the reason to play**, which shrink as the crowd grows.

What lasted was people (Trivia Crack's friends) and a big, renewed content base. None of the failures is caused by
trivia being short or simple.

---

## 7. Bringing people back without nagging

### Notification permission

- **Chrome's data** ([Google Research](https://research.google/pubs/shhhbe-quiet-reducing-the-unwanted-interruptions-of-notification-permission-prompts-on-chrome/))
  [read; study]:
  - People grant notification prompts about 10% of the time on desktop and 21% on Android.
  - Notification prompts were 74% of all permission prompts.
  - A quieter prompt, tested on 40 million users, cut unwanted denials and dismissals by up to 30% and lowered grants
    by under 5%.
- **Chrome, Oct 2025** ([Google](https://blog.google/chromium/automatic-notification-permission/)) [read; company]:
  - Under 1% of web notifications get any interaction.
  - Chrome now removes the permission from sites people don't engage with that send many notifications. Installed web
    apps are exempt.
  - Sites that sent fewer notifications got more clicks.
- **Chrome's advice**: "Let your users take the initiative and turn on notifications at their own pace". Never prompt
  on arrival ([Chrome](https://developer.chrome.com/blog/notification-permission-data-in-crux)) [read].
- **Android 13 and later**
  ([Android docs](https://developer.android.com/develop/ui/views/notifications/notification-permission)) [read]:
  - A new app's notifications are off until the user allows them.
  - Ask in context, from a user action, or after the third or fourth launch.
  - Users can see how many notifications an app sends each day and switch them off.
- **iPhone**: web push works only for web apps added to the Home Screen, since iOS 16.4
  ([WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)). [Not read: the page returned
  an error. This is from memory; verify.]

### Do reminders bring people back?

- **Duolingo**: choosing reminder wordings with a novelty-aware bandit (an algorithm that tries options and favours
  the ones that work) raised DAU 0.5% and new-user retention 2%, over an already strong baseline
  ([KDD 2020](https://research.duolingo.com/papers/yancey.kdd20.pdf)) [read].
- **HQ**: once the format went stale, people ignored the push (§6).

### Installing to the home screen

- **Flipkart Lite** ([web.dev](https://web.dev/flipkart/)) [read; company]:
  - 60% of visits came from the home-screen icon.
  - Re-engagement was 40% higher.
  - People who arrived from the icon converted 70% more.
- **Other company case figures** are listed by a vendor
  ([Progressier](https://progressier.com/pwa-stats)) [read; company claims, mostly shops, none games]:
  - Trivago: 150% more home-screen installs.
  - Google I/O site: half of signed-in users enabled notifications.
  - Carnival: a 24% push opt-in rate.
- **Selection bias.** People who install were already the keenest, so none of these shows installing causes return.
- **web.dev advice**: offer installing after signs of interest (repeat visits, a finished task), never on the first
  visit, always dismissible, and remember a "no"
  ([web.dev](https://web.dev/articles/promote-install)) [read].
- **Notifications that respect short uses**: they should stand on their own and open the exact screen they mention
  ([NN/g](https://www.nngroup.com/articles/mobile-microsessions/)) [read].

### Skala today (from the code)

The Android app sets one local evening reminder at 8 pm, only if today isn't played yet, with no server
(`src/native.js` 66–79).

**Interpretation.**
- One reminder a day, asked for at the right moment, is the respectful end of the scale.
- Its effect is small: Duolingo's best work moved DAU by half a percent.
- Its value decays if the words never change. It stops working once the game itself has gone stale.
- Installing matters on iPhone (no web push without it) and protects the permission on Chrome. Neither is a reason to
  push it on a first visit.

---

## What this means for Skala (INFERENCE: none of this has been tested on Skala)

### (a) Fits his ruling: gameplay, content and pacing

1. **Make an interruption free.**
   - Pause Rush, Fastest Finger and Quiz clocks when the page hides, and resume with a short "Tap to continue".
   - Keep the half-finished game for the next visit, as Rank already does.
   - Evidence: 4–8 s attention bursts on the move; hidden pages get frozen or discarded; §1. It is a bug fix more than a
     feature: today a ringing phone can cost a Rush run.
2. **One glance per decision, one thumb, no sound needed.**
   - Check every mode with the phone held in one hand.
   - Check that every right or wrong shows without audio.
   - Check that no decision needs more than about 4 s of reading.
   - Evidence: Hoober; Oulasvirta; sound-off norms.
3. **Keep runs at 1–3 minutes.**
   - Rush's 60 s is right.
   - Check that Quiz (10 questions with a 15 s clock) and Rank can't drift past about 3 minutes for a typical player.
   - Evidence: median sessions 5–6 min across about 4 sessions a day; app sessions about 70 s.
4. **Point the end panel by what just happened.**
   - After "N from your best", make Play again the biggest button: a near miss of your own best is where the urge to
     continue peaks (Candy Crush, Wordle, chess).
   - After a new best, people tend to stop (chess). There the panel can rest on the achievement and the next medal on
     the track, and offer a different category as the second button, not push a rematch.
   - Never put an ask (install, sign-in, notifications) between the result and Play again (Duolingo's offline ad).
5. **Avoid long streaks across games, in both directions.**
   - Extend Round 26's "quiet easing" with EA's lever: choose which pairs are dealt, never change the rules.
   - After two clearly bad runs at a level, deal the next one a notch more knowable. After a run of crushing wins,
     close the gap a notch sooner.
   - Never in today's puzzle, challenges or rooms. Bests stay comparable because the rules never change.
   - Evidence: EOMM churn table; Jiao; EA DDA +4–9%; King.
6. **Find and fix the least fun categories first.**
   - Per category and level, measure how often a first game is followed by a second, and how often a player leaves
     right after a loss. This is King's time-to-abandon idea, in Skala's terms.
   - Fix the worst ten categories (cards with no foothold, numbers too close) before writing new ones. King's "100 least
     fun levels" gave its biggest uplift.
7. **Fewer repeats, and better-timed ones.**
   - Remember seen tiles across levels and in Mix, not only per category and level, and for days rather than the last
     60% of a level.
   - When a repeat must happen, prefer one the player last saw several days ago, ideally one they got wrong. This uses
     spacing and the testing effect; same-session repeats are the stale kind.
   - A small mark on a returning tile ("Last time: you got it") would make the learning visible. It needs a mockup
     first: it must read as a fact, not an explanation of the workings.
8. **A steady flow of new content, not new games.**
   - A small weekly drop of cards or one new category, chosen for what is current: the cricket or football season, a
     festival's foods, this month's box office, a new phone launch. Use the existing "New" label.
   - Evidence: a new item meant +33% play the next week; novelty fades with repetition; demand peaks early and is
     constant. Trivia Crack lasted on a big, renewed question base; HQ died of a format that "ceased to evolve".
   - This is content, not an extra daily.
9. **Relevance by region, then by person.**
   - Regions already exist (`src/places.js`).
   - Next: deal more from categories a player chose or played twice, and more cards from their own region and language
     (KPMG-Google; the self-reference effect; Lumikai: play is social and local).
10. **Show what the player now knows, without lessons.**
    - Make growth visible as information: "Cities: 17 of 60 known", "Last week 9 in Rush, now 14".
    - No points to farm, no "study" mode, no daily goals.
    - Never claim brain or memory benefits in copy or store text (FTC v. Lumosity).
11. **Reminders, as they are now, with three refinements.**
    - Ask only after the third or fourth game, from a visible switch, never on first visit (Chrome; Android).
    - Make the text stand on its own and open straight into today's category (NN/g).
    - Vary the wording from a small pool so it doesn't go stale (Duolingo). Stop asking after a "no".
12. **Offer installing late and once.**
    - After a few games, as a dismissible line; remember the answer (web.dev).
    - On iPhone it is the only route to a reminder (to verify).

### (b) Would need his approval: these touch his ruling

- **Anything that rewards coming back, rather than making the game better.**
  - Examples: a bonus for returning, a streak bet, "don't lose your streak" copy.
  - Duolingo's streak changes work (separating the streak from the daily goal gave +3.3% D14
    ([blog](https://blog.duolingo.com/improving-the-streak)) [read; company]), but this is exactly the borrowed kind he
    ruled out.
- **Weekly events, tournaments or leaderboards with strangers.** Events raise sessions (Round 26 §4), but a scheduled
  event is an appointment, and appointments killed HQ's push. A named weekly content theme, with no ranking and no
  timer, stays in (a).
- **More than one notification a day**, or "a friend beat your score" pushes (Round 27 idea).
- **Auto-starting the next run**, or a countdown into it. No evidence was found either way, and it can read as a dark
  pattern (a design that steers people against their interest).
- **Near-miss emphasis in copy or animation**, beyond the existing "N from your best". Most near-miss evidence comes
  from gambling, where it is used to keep people playing against their interest.
- **Hidden difficulty easing (item 5).** It changes what a personal best means and touches his three-hearts and
  fairness rulings. It needs his explicit yes, and a mockup of what, if anything, the player sees.
- **Changing what the daily puzzle deals** (difficulty or freshness). He ruled it the same for everyone.

### What to measure before and after

These come from Skala's own anonymous events; most already exist.

1. Share of new players who start a second game, by how their first ended.
2. Runs per visit and visits per day, by mode.
3. After a new best versus after a near miss of a best: share of players who play again within 2 minutes.
4. Return the next day after two bad runs in a row versus after mixed runs.
5. Share of tiles dealt that the player has seen before, and when.
6. Rush runs that end while the page is hidden (should go to zero after item 1).

---

## Gaps and what was not checked

- **The search budget ran out**, so these were not reached:
  - studies that detect boredom from phone use to time a reminder (Pielot et al.);
  - notification opt-in and return figures for India;
  - any study of auto-starting the next game;
  - Subway Surfers' and Duolingo's end screens in detail;
  - Elevate and Sporcle on mastery;
  - Loco's own reason for leaving trivia;
  - any Trivia Crack post-mortem;
  - news-quiz and topical-quiz return data (only content-farm figures came up, so none are used);
  - trivia-specific session benchmarks from Sensor Tower or data.ai.
- **Not readable:** GameAnalytics' genre charts (the PDF was too large); the WebKit page (server error); the
  Anderson-Green paper itself (a bot check); the full texts of the Candy Crush, Wordle, cycling-game, Allart and Ryan
  papers (abstracts or summaries only).
- **Company figures and selection bias:** most product figures are the company's own (Duolingo, King, EA, Flipkart,
  Chess.com, Loco). PWA and push case studies compare keen users with everyone else.
- **Old and Western data:** the phone-use studies are 2005–2014 and mostly European or American. India-specific
  evidence on when and where casual games are played was not found beyond time-use and survey figures.
- **Not tested on Skala:** nothing here has been. The repeat arithmetic in §3 is an estimate from deck sizes and the
  seen-tiles code, not from play data.
