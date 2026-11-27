# Round 29 research: the road from opening the app to the first question

Researched 27 Nov 2026 for the Play tab restructure. Web pages and papers only, no browser tools. Every factual claim
has a link.

**Tags:**
- **[read]:** the page or paper itself was opened, either by me or by one of the three research helpers I ran.
- **[snippet]:** the claim comes only from a search-result summary, or (for papers) from an index record's abstract or
  one-line summary.
- **reconstructed:** a tap count I put together from help pages, reviews or walkthrough videos, not from using the app
  on a device.

**Checks and limits:**
- I re-opened ten of the helpers' key sources and every one matched: Puzzmo's All Games post, Naavik on Royal Match,
  the Thumbspire slides, Duolingo's levels paper, First Round on Lumosity, Chess.com's sign-up page, Funovus, Gamigion,
  Clash Royale's June 2025 notes, and the KIXEYE GDC page.
- The shared web-search budget ran out partway through. After that, everything came from fetching known pages directly.
  Section 7 lists what that left open.

**Not repeated here:**
- Earlier notes already cover NYT Games' 2024 card feed, Puzzmo's 2025 header, LinkedIn, Wordle, Duolingo's streaks and
  Birdbrain, Netflix's 60–90 seconds, Papoušek's geography trials, Ascarza's easing trial, King's level pruning, EOMM and
  the GameAnalytics retention tables. See [Round 26 gameplay_ux.md §5–6](../Round%2026/gameplay_ux.md),
  [adaptive_and_first_session.md](../How%20trivia%20wins%20casual%20players/adaptive_and_first_session.md) and
  [Round 27 modes_trivia_apps.md](../Round%2027/modes_trivia_apps.md).
- Two sister notes from this round cover what happens after the first game: `coming_back.md` (short sessions, the "one
  more game" loop) and `beat_my_score.md` (sharing).

---

## 0. The short answer

1. **No casual leader asks a newcomer to choose before the first move.** Candy Crush, Royal Match, Subway Surfers,
   Clash Royale and Brawl Stars put a newcomer into play with **0 choices** and 0 to 3 taps. Duolingo asks 6 or 7 setup
   questions but never which lesson.
2. **The trivia apps that grew fastest asked for one choice at most.**
   - Trivia Crack's wheel picks the topic.
   - QuizUp asked only for the topic and filled in everything else, including the opponent.
   - Loco and Qureka swapped choice for a fixed start time.
3. **Hubs with many games use "picked for you, plus a library".** Elevate, Peak, Lumosity, NeuroNation, Puzzmo and NYT
   Games all work this way. The newer shape (Puzzmo, Oct 2026) is a personal playlist with a separate All Games page.
4. **Modes sit beside the main button, not in front of it.** Clash Royale moved its modes into a switcher next to Battle
   in 2025, because events were "hidden". Royal Match runs every event through its one Play button.
5. **Difficulty is almost never a first-screen question.** It comes from a ramp, matchmaking, a placement game or a
   quiet default. Chess.com is the exception: one question, mapped to a starting rating that then moves fast.
6. **The evidence agrees with the practice.**
   - Choice overload is real when people are unsure what they want, the options are complex and they want to spend
     little effort. That describes a first-timer on a toilet break, and much less a returning player.
   - Defaults are strong (meta-analysis d≈0.68), especially when they look like a recommendation or the status quo.
   - Assigned difficulty works best when easy; players who choose their own level prefer a moderate one.
7. **No public A/B test compares "one Play button" with "a menu first".** The best single number is a soft-launch bundle
   that included fewer menu choices: day-1 return went from 15% to 25%.
8. **Skala today:** today's puzzle is 2 taps with 0 choices. Any other category is 3 taps with 2 real choices (topic,
   then category), then a sheet of six ways and three levels with Rush and the remembered level already chosen. Section
   6 gives inferences, each marked, including where they touch his rulings (one-tap first game; Rush always
   preselected; every way everywhere).

---

## 1. The products, one row each

Columns: what a **new** player sees first · choices and taps between opening the app and the first question or move ·
what is chosen for them · how topics, modes and difficulty are shown · what a **returning** player sees first.

### 1a. Trivia apps

| Product | First screen (new) | Choices · taps to first question | Defaulted | Topics / modes / difficulty shown as | Returning player sees |
|---|---|---|---|---|---|
| **QuizUp** (Plain Vanilla 2013; 2.0 May 2015; shut 2021) | Sign-up (email or Facebook), then pick a subject ([TNW 2013](https://thenextweb.com/news/quizup-iphone-wants-biggest-triva-game-world)) [read] | **1 choice** (topic), about 3 taps after sign-up: topic → "Play Now" (stranger) or "Challenge" (friend) → question. No matchmaking wait: play was recorded, so "you can start a game without an opponent" ([TNW](https://thenextweb.com/news/quizup-iphone-wants-biggest-triva-game-world)) [read]; reconstructed | Opponent ("the most suitable candidate based on your playing history", [TNW](https://thenextweb.com/news/quizup-iphone-wants-biggest-triva-game-world)). Format fixed: 7 rounds of 10 s, last round double ([Wikipedia](https://en.wikipedia.org/wiki/QuizUp)) [read]. No difficulty choice | **Topics first.** 150 topics at launch and 420 by Mar 2014 ([Fortune](https://fortune.com/2014/03/06/how-hit-trivia-app-quizup-survived-the-hype-cycle/)); 12,000+ by May 2015 ([TechCrunch](https://techcrunch.com/?p=1160454)) [read]. Each topic had two buttons | v1: friends, history, messages ([TNW](https://thenextweb.com/news/quizup-iphone-wants-biggest-triva-game-world)). 2.0: a feed of followed people, topics and communities ([Macworld](https://www.macworld.com/article/225550/meet-the-new-quizup-an-addicting-trivia-game-and-social-network.html)); a topic opened its forum first ([TechCrunch](https://techcrunch.com/?p=1160454)) [read] |
| **Trivia Crack** (Etermax 2013, app) | Facebook or email sign-in before play; linking Facebook paid 5 coins ([childrenandmedia](https://childrenandmedia.org.au/app-reviews/apps/trivia-crack)) [snippet] | **2 choices** (mode, opponent), about 5 taps: "Play Now!" → Classic → language and opponent → Play → spin ([help centre](https://triviacrack.help.etermax.com/hc/en-us/articles/360024625554-Start-playing-in-Classic-mode)) [snippet]; reconstructed | **The topic is never chosen.** The wheel lands on one of six categories, or on the crown, the only point where you pick ([148Apps](https://www.148apps.com/reviews/trivia-crack-review/), [Wikipedia](https://en.wikipedia.org/wiki/Trivia_Crack)) [read] | A wheel. Classic and Challenge modes. A game cost a life, with 3 at most and 1 back per hour ([TidBITS](https://tidbits.com/2015/01/09/funbits-trivia-crack-simultaneously-attracts-and-repels/)) [read]. Today's app also lists Fast match, Tournaments, a dice board game, Question Factory and word puzzles ([App Store](https://apps.apple.com/us/app/trivia-crack/id651510680)) [read] | Turn-based games waiting for your turn ([help](https://triviacrack.help.etermax.com/hc/en-us/articles/360024774573-Classic-Mode)) [snippet]; not independently confirmed |
| **Trivia Crack, web** (CrazyGames, 2023) | The game; no sign-in mentioned ([CrazyGames](https://www.crazygames.com/game/trivia-crack)) [read] | Not counted | Topic (wheel) | "Spin the wheel" Classic, and a solo streak that one wrong answer ends | — |
| **Trivia Crack 2**, now "Trivia Crack Retro" (2018) | A push-permission request, then sign-in ("Players must sign in before they can play"), then a guide character. Home sections are greyed out until you learn the mechanics ([Megacool](https://megacool.medal.tv/blog/how-trivia-crack-2-built-on-the-success-of-the-original-and-5-things-it-could-do-better/)) [read] | After the gates and tutorial, **2–3 choices**: PLAY → mode (Classic, Tower Duel, Daily Challenge) → opponent → spin ([itigic](https://itigic.com/trivia-crack-2-review-what-it-is-start-playing/), [Android Police](https://www.androidpolice.com/2018/10/16/trivia-crack-2-hands-prettier-package/)) [read]; reconstructed | Topic (wheel); first steps (guide) | **One PLAY button opening three modes.** Daily roulette (1 free spin), Missions, and a 5-tab bar with Start in the centre ([itigic](https://itigic.com/trivia-crack-2-review-what-it-is-start-playing/)). Daily Challenge: 4 segments, 5→20 questions ([Android Police](https://www.androidpolice.com/2018/10/16/trivia-crack-2-hands-prettier-package/)). Events: Mystery Doors, Pirate Battle ([App Store story](https://apps.apple.com/us/story/id1438567712)) [read] | Start home with roulette and missions; pending games under the Games tab ([itigic](https://itigic.com/trivia-crack-2-review-what-it-is-start-playing/)) [read]. Renamed "Retro" in v1.222.0 ([App Store](https://apps.apple.com/us/app/trivia-crack-2/id1424533120)) [read] |
| **Quiz Planet** (LOTUM) | Not found | Not found | — | Duels against friends or random players. "Choose your favorites from 19 topics"; a daily contest "against the rest of your country" ([App Store](https://apps.apple.com/us/app/quiz-planet/id1466208181)) [read] | Head-to-head record per person; reviewers complain of frequent review and invite prompts ([App Store GB](https://apps.apple.com/gb/app/quiz-planet/id1466208181)) [read] |
| **QuizzLand** | "When you first start the game, it asks about your interests" ([appspirate](https://appspirate.com/quizzland-review-3)) [read] | 1 interests question, then the map; taps not found | Topic mix from those answers; the next level | **A path.** A level map; each level is 21 questions laid out as a maze, cleared by reaching the exit. Difficulty shows as a number on each question. Duel, Group Battle, Friends Battle ([App Store](https://apps.apple.com/us/app/id1275023828)) [read] | The map at your level (inferred from the structure) |
| **Kahoot! app** (solo) | Create an account or log in; joining a hosted game needs none ([Kahoot](https://kahoot.com/mobile-app/)) [read] | **2 choices after sign-in:** a kahoot from Library or Discover → "Play solo" → a solo mode ([blog 2023](https://kahoot.com/blog/2023/09/18/new-solo-game-modes/)) [read]; "Let's go"/"Play Solo" on Home ([help](https://support.kahoot.com/hc/en-us/articles/115016045187)) [snippet] | Nothing confirmed | **Content first** (a catalogue), then the mode: Tallest Tower, Treasure Trove, Chill Art, Classic Solo | Unfinished solo games under "Active" ([help](https://support.kahoot.com/hc/en-us/articles/115016045187)) [snippet]; since 2025 "all your learning… in one place on your home screen" ([App Store](https://apps.apple.com/us/app/kahoot-play-create-quizzes/id1131203560)) [read] |
| **Sporcle app** | Not found | Not found | — | **A catalogue:** "your home for trivia, games, puzzles and more". A "For You" row from your play history (beta). Daily games in the footer ([App Store](https://apps.apple.com/us/app/sporcle/id1572007006)) [read] | For You row, daily games, streak (inferred from the listing) |
| **Jeopardy! World Tour** (Uken/Sony) | Not found | Not found | Opponent; 3 random power-ups before each match ([WordFinder FAQ](https://wordfinder.yourdictionary.com/blog/jeopardy-app-faqs-for-aspiring-world-tour-champions)) [read] | **A tour of cities** unlocked as you level up ([2017 release](https://nexttv.com/post-type-the-wire/sony-pictures-television-networks-games-expands-all-new-free-play-jeopardy-world-tour-mobile-game-available-ios-and-android-today-165952)) [read]. Entry costs in-game cash. Tournaments, events, Daily Bonus | Daily goals (reviews, [App Store](https://apps.apple.com/us/app/jeopardy-trivia-tv-game-show/id1096884447)) [read] |
| **Trivial Pursuit Live! 2** (console) and **Trivial Pursuit & Friends** (mobile) | Not found | Not found | — | **The rare explicit difficulty choice:** easy, medium, hard, plus a "family" setting that alternates ([Common Sense](https://www.commonsensemedia.org/game-reviews/trivial-pursuit-live-2)) [read]. The mobile game starts with Duel as its only mode ([AppleMagazine](https://applemagazine.com/review-trivial-pursuit-friends-ios/amp)) [snippet] | — |
| **Water Cooler Trivia** (email/Slack/Teams) | **The quiz itself**, arriving weekly through a coworker's invite link ([help](https://watercoolertrivia.com/help-questions/how-does-it-work)) [read] | **0 choices.** 10 typed answers, "under two minutes" ([origins](https://watercoolertrivia.com/blog/company-origins)) [read] | Everything, including the schedule | Hand-written weekly sets; custom categories get "the highest weekly engagement" ([origins](https://watercoolertrivia.com/blog/company-origins)) [read] | A results email: top ten, funny answers, your scorecard ([help](https://watercoolertrivia.com/help-questions/how-does-it-work)) [read] |
| **Trivia Star** | Not found | Not found | The next level | **A level path:** 60+ categories, "Starts easy and becomes challenging" ([App Store](https://apps.apple.com/app/1508418993)) [read] | Daily login coins |
| **Brain Test** (Unico) | Not confirmed | Not confirmed | The next level | **One puzzle per level**, "No timers, no stress" ([App Store](https://apps.apple.com/us/app/-/id1486214495)); 275 levels on the web ([Poki](https://poki.com/en/g/brain-test-tricky-puzzles)) [read] | The next level |
| **Qureka** (India) | Not found | **0 choices for live shows:** a timetable from 9 AM to 9 PM, about 10 questions of 10 s each ([AppGoblin](https://appgoblin.info/apps/qureka.live.game.show)) [read] | The show; 30 coins spent automatically to save you after a first wrong answer | **A schedule.** Hourly 90-second quizzes, "over 200 daily quizzes in 7 formats" ([AppGoblin](https://appgoblin.info/apps/qureka.live.game.show)). 15+ live shows a day in English and Hindi, plus Exam Prep ([Similarweb](https://www.similarweb.com/app/google/qureka.live.game.show)) [read] | The next show (not confirmed) |
| **Loco** (India, 2018–20) | Phone-number registration; invite friends for extra lives ([Android Central](https://www.androidcentral.com/loco-blatant-hq-trivia-ripoff-india)) [read] | **0 choices.** Show up at 1:30 pm or 10 pm for 10 questions with a host; anyone knocked out keeps watching ([Inc42](https://inc42.com/?p=113181)) [read] | Everything | **An appointment.** A "Speed Loco" show was added at 6 pm ([indiantelevision](https://indiantelevision.com/iworld/loco-indias-first-and-largest-interactive-game-show-makes-a-regional-push-and-hits-10-million-registered-users/)) [snippet] | The next show (no home-screen countdown confirmed) |

### 1b. Brain-training hubs (many mini-games)

| Product | First screen (new) | Choices · taps to first move | Defaulted | Games / difficulty shown as | Returning player sees |
|---|---|---|---|---|---|
| **Elevate** | "Get started", a "5 minutes a day" promise, then a goal question with 6 options ([Lazyweb](https://design.lazyweb.com/canvas/flows/elevate/onboarding)) [read]. A diagnostic game starts at about 0:41, **before the account**; soft paywall at about 2:14 ([screensdesign](https://screensdesign.com/showcase/elevate-brain-training-games)) [read] | **1 choice** (goal), about 4 screens, under a minute; reconstructed | The programme and the daily workout, chosen "based on your past performance and current rankings" ([help](https://support.elevateapp.com/hc/en-us/articles/4402930775835)) [snippet]. You can set 3–5 games a day ([App Store](https://apps.apple.com/us/app/elevate-brain-training-games/id875063456)) [read] | **A daily workout picked for you, plus a library of 40+ games.** In 2014: free = 3 games a day, Pro = all 25 ([Fox Business](https://www.foxbusiness.com/features/apples-best-app-of-2014-is-a-personal-trainer-for-your-brain)) [read]. Difficulty adapts silently | Today's recommended workout and a Performance tab ([screensdesign](https://screensdesign.com/showcase/elevate-brain-training-games)) [read] |
| **Peak** | A goal quiz at about 0:12, then 3 assessment games (0:32–3:30), each with an animated "How to Play". Paywall at 4:19, account at 4:59 ([screensdesign](https://screensdesign.com/showcase/peak-brain-training)) [read] | **1 choice**, about 20 s to the first game, no account; reconstructed | The daily workout | **Daily workout + skill training + "Coffee Break"** ("under five minutes"); 45+ games ([App Store](https://apps.apple.com/us/app/peak-brain-training/id806223188)) [read] | Same dashboard, today's workout first |
| **Lumosity** | Account first, then a goals quiz at about 0:47, then the **Fit Test**: 3 games, "a free, 10-minute Fit Test" ([screensdesign](https://screensdesign.com/showcase/lumosity-brain-training), [App Store](https://apps.apple.com/us/app/lumosity-brain-training-games/id577232024)) [read] | Sign-up plus a quiz; about 1.5 min to the first game; reconstructed | Fit Test games, then a workout built by the algorithm from "how you play" ([Lumosity](https://www.lumosity.com/en/science/inside-lumosity/how-we-choose-your-games/)) [read] | **Daily workout plus modes** (since Dec 2016): Classic, Favorites, Strengthen, and Quick ("five of the shortest games", 8 min or less) ([blog](https://www.lumosity.com/en/blog/introducing-workout-modes-training-tailored-to-you)) [read] | Today's workout. The 2015 design asked about mood and sleep before the day's first game ([First Round](https://review.firstround.com/how-lumosity-spiked-active-users-10-with-complexity-not-simplicity)) [read] |
| **NeuroNation** | Mandatory sign-up; soft paywall at about 1:16, before the test; "fitness test" at about 1:31; results at about 6:48 ([screensdesign](https://screensdesign.com/showcase/neuronation-brain-training)) [read]. Choose one of three tracks ([YourStory](https://yourstory.com/2018/08/train-your-brain-mental-boost-neuronation)) [snippet] | Sign-up + a track choice + paywall before play | A personal plan ("tailor-made sessions adapt to your performance", [App Store](https://apps.apple.com/us/app/neuronation-brain-training/id821549680)) [read] | Plan + "NeuroBoosters" (short exercises, Daily Challenges) | Performance graphs, NeuroBoosters |

### 1c. Puzzle and game hubs

| Product | First screen (new) | Choices · taps to first move | Defaulted | Games / modes / difficulty shown as | Returning player sees |
|---|---|---|---|---|---|
| **NYT Games app** | Set-up: "Create a free account" or log in. Tabs are now **Games, Friends, Me** ([help centre](https://thenewyorktimeshelpcenter.helpjuice.com/360052273251-The-New-York-Times-Games-app)) [read] | 1 choice (which game) after sign-in; tap a card | No game; card order not documented | **A feed of game cards.** Since 2024 new players see a colourful design "to get a sense of the breadth of all the games"; long-time players see a "more functional" one; greetings change with the time of day ([TechCrunch](https://techcrunch.com/?p=2675705)) [read]. 2026: weekly bonus variants such as "Wordle in 1" and "Connections 3x3" ([App Store](https://apps.apple.com/us/app/nyt-games-word-games-sudoku/id307569751)) [read] | Progress on each card; Friends leaderboards for 4 games; Me (stats, streaks, badges) ([help centre](https://thenewyorktimeshelpcenter.helpjuice.com/360052273251-The-New-York-Times-Games-app)) [read] |
| **Puzzmo** | No account needed. Visitors without one get "the default games that we show to all new players" ([blog, 26 Oct 2026](https://blog-puzzmo-com-staging.vercel.app/posts/2026/10/26/all-games-release/)) [read] | 1 tap on a game card; reconstructed | Default games, plus a **Daily Challenge** of 2, 4 or 6 set puzzles. Each puzzle's end screen sends you to the next one ([blog, 19 Oct 2026](https://blog-puzzmo-com-staging.vercel.app/posts/2026/10/19/daily-challenge-release/)) [read] | **"Your playlist"** (renamed from Today): "mostly the games you want to play with a few places for us to show you the stuff that you're unsure about", plus a featured module and the challenge. A separate **All Games** page with tags. "You just can't put 17 games on one page anymore" ([blog](https://blog-puzzmo-com-staging.vercel.app/posts/2026/10/26/all-games-release/)) [read] | The playlist (games played in the last month), challenge checkmarks, streak, rank |
| **Apple News+ Puzzles** | Needs a paid subscription; no onboarding questions found ([Apple Support](https://support.apple.com/guide/news/iph0f3793804/mac)) [read] | About 3 taps: Following → Puzzles → a puzzle ([9to5Mac](https://9to5mac.com/2024/04/10/ios-17-5-expands-puzzles-collection-with-leaderboards-and-new-quartiles-word-game/)) [read] | Today's puzzle of each type | A page per puzzle type. **Difficulty only for crossword and sudoku** (easy, moderate, challenging). Sudoku has **a separate leaderboard per difficulty**, and any difficulty keeps the streak ([Apple Support](https://support.apple.com/guide/news/iph0f3793804/mac)) [read] | Scoreboard (streaks, solved); Game Center boards since iOS 17.5 ([9to5Mac](https://9to5mac.com/2024/04/10/ios-17-5-expands-puzzles-collection-with-leaderboards-and-new-quartiles-word-game/)) [read] |
| **Chess.com** | Mobile sign-up: method → username → **skill level** → board theme → friends. "New to chess" sets 400, "Beginner" 800, "Intermediate" 1200, "Advanced" 1600 ([support, Mar 2025](https://support.chess.com/en/articles/8584217-how-do-i-create-a-chess-com-account)) [read] | About 7 taps plus typing a username, then **Play**: start with the defaults, or tap "Custom" ([support](https://support.chess.com/en/articles/8609779-how-do-i-start-a-game)) [read]. As a guest: level → "Play as Guest" → time → Play ([support](https://support.chess.com/en/articles/8615312-what-is-guest-play-i-can-play-without-an-account)) [read] | Rating from the self-rating, with high uncertainty ("your rating can change a lot during your first few games", [support](https://support.chess.com/en/articles/8566476-what-is-the-glicko-rating-system)) [read]. Time control preselected; **Play uses your most recent one** ([support](https://support.chess.com/en/articles/8609779-how-do-i-start-a-game)) [read] | **Shortcuts at the top of home:** Play, Puzzles (rated, themes, Puzzle Rush, Puzzle Battle), "Next Lesson" ([support](https://support.chess.com/en/articles/8615318-welcome-to-chess-com)) [read]; a bottom bar since v4 ([2022](https://www.chess.com/news/view/chesscom-v4-ios-android)) [read] | One-tap Play with your last time control, your ratings, Next Lesson. The homepage gained a one-click "new challenge just like the last game" ([2022](https://www.chess.com/news/view/chesscom-redesigns-homepage)) [read] |
| **Lichess** | No sign-up; anyone can play anonymously ([Wikipedia](https://en.wikipedia.org/wiki/Lichess)) [read]. The home page refused fetches, so this row is rebuilt from its source code | **1 tap** on a quick-pairing tile: 11 clocks from 1+0 to 30+20, plus Custom ([PoolList.scala](https://raw.githubusercontent.com/lichess-org/lila/master/modules/pool/src/main/PoolList.scala), [pools.ts](https://raw.githubusercontent.com/lichess-org/lila/master/ui/lobby/src/view/pools.ts)) [read] | Colour (random). Registered players start at **1500 with maximum uncertainty (500)**; no level question ([Glicko.scala](https://raw.githubusercontent.com/lichess-org/lila/master/modules/rating/src/main/Glicko.scala)) [read] | **A grid of preset clocks**, nothing recommended | The same grid, or the game in progress ([ctrl.ts](https://raw.githubusercontent.com/lichess-org/lila/master/ui/lobby/src/ctrl.ts)) [read] |

### 1d. Mobile casual

| Product | First screen (new) | Choices · taps to first move | Defaulted | Modes / events / difficulty shown as | Returning player sees |
|---|---|---|---|---|---|
| **Candy Crush Saga** | A title screen with Play, then the map at Level 1. King is testing opening "directly on the map instead of showing the main menu screen first" ([King community](https://community.king.com/en/candy-crush-saga/discussion/comment/3516159)) [snippet] | **0 choices**, about 3 taps (Play → Level 1 → Play on the goal pop-up); reconstructed | The next level | **One map.** Since 2022, features appear "on the map when relevant"; 20,000+ levels ([PocketGamer.biz, Jan 2026](https://www.pocketgamer.biz/competitive-or-casual-designing-candy-crush-with-a-spectrum-of-flavours/)) [read] | The map at your next level |
| **Royal Match** | No visible loading screens, so "the time it takes to reach the fun is best-in-class" ([Naavik](https://naavik.co/deep-dives/royal-match/)) [read]. Early on, "users are shown the upgrade screen automatically if they have the resources to upgrade, otherwise the play button is shown" ([Funovus](https://funovus.com/blogs/royal-match-dominates-match-3-what-can-all-designers-learn)) [read] | **0 choices**, 0–1 taps; reconstructed | Everything | Home = decorate or Play. "**Every live event can be progressed by simply pressing the single 'Play' button**" ([Funovus](https://funovus.com/blogs/royal-match-dominates-match-3-what-can-all-designers-learn)) [read]. First live event at level 23, around the end of the first session; first hard level at 39 ([Gamigion](https://www.gamigion.com/why-does-royal-match-wait-22-levels-to-introduce-their-first-live-op/)) [read] | Play, with time-limited events "lined up neatly near the screen's edges" ([Naavik](https://naavik.co/deep-dives/royal-match/)) [read] |
| **Clash Royale** | Tutorial battles; Apple cites its "five short tutorials" ([Apple](https://developer.apple.com/app-store/onboarding-for-games/)) [read]. "Your first match throws you into a real fight with minimal explanation" ([Gamigion](https://www.gamigion.com/?p=33158)) [read] | **0 choices**, about 0 taps; reconstructed | Mode (Trophy Road), deck, opponent | **One yellow Battle button** ([support](https://support.clashroyale.com/hc/en-us/articles/49484904683803-1v1-Battle)) [snippet]. Since 30 Jun 2025 a **Game Mode Switcher** holds Trophy Road, Ranked, Merge Tactics, time-limited modes and Challenges, all previously "hidden in the Seasons tab" ([Supercell](https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/)) [read]. Difficulty comes from trophies and matchmaking | The Battle tab |
| **Brawl Stars** | A forced tutorial as Shelly, then a practice match against bots ([Sportskeeda](https://www.sportskeeda.com/esports/welcome-to-brawl-stars)) [snippet]; reworked in Jun 2025 ([Fragster](https://www.fragster.com/brawl-talk-june-2025-trophy-road-revamp-new-brawlers-modes-more/)) [read] | **0 choices** | Brawler and mode. **Gem Grab is the only mode at first**; Showdown unlocks at 30 trophies ([GameWith](https://gamewith.net/brawlstars/article/show/2128), [Prima](https://primagames.com/tips/how-unlock-new-modes-brawl-stars)) [snippet] | Play, plus modes and maps that rotate on a timer. Of 18 new event types tried, 2 became permanent ([Naavik 2023](https://naavik.co/deep-dives/brawl-stars-deconstruction/)) [read] | Play and the current rotation |
| **Subway Surfers** | The runner on the tracks. "The game begins when you tap the screen" ([Wikipedia](https://en.wikipedia.org/wiki/Subway_Surfers)) [read]; "There is no setup and no choices" ([Gamigion](https://www.gamigion.com/?p=33158)) [read] | **0 choices, 1 tap** | Character, board, city | **No modes.** Daily letter hunts are collected during normal runs; the World Tour city changes about every 3 weeks ([Wikipedia](https://en.wikipedia.org/wiki/Subway_Surfers), marked "citation needed") | The same screen in the current city. About 150M monthly players ([PocketGamer.biz 2025](https://www.pocketgamer.biz/subway-surfers-is-entering-its-teenage-years-with-200th-world-tour-destination-for-13th-anniversary/)) [read] |
| **Duolingo** | "Just 7 quick questions before we start your first lesson!" ([screensdesign](https://screensdesign.com/explore/apps/duolingo/onboarding/)) [read]: language, how you heard, how much you know, why, a goal, notifications. Then **"Start from scratch" or "Find my level"**, which cannot be undone later ([Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)) [read] | **6–7 setup choices**, about 10–12 taps, **none of them which lesson**; reconstructed | The next lesson on the path; sign-up comes later | **One path** since 2022 ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design)) [read]. Units start easy and get harder | The path at the next circle, with streak and gems on top ([Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)) [read] |

### 1e. Skala today, for comparison (read from the code, 27 Nov 2026)

| | First screen (new) | Choices · taps to first question | Defaulted | Shown as | Returning player sees |
|---|---|---|---|---|---|
| **Skala** | The date, what the game is, **today's puzzle** with a peek at its first tiles, **four topic posters picked by region**, then more topics, "Mix of every topic" and play with a friend. India gets Film and TV, Sports, Music, Food; elsewhere World, Sports, Film and TV, Science (`src/ui.js` 726–760, 858) | Today's puzzle: Play → Play on the sheet = **2 taps, 0 choices**. Any other category: topic → category → Play on the sheet = **3 taps, 2 real choices** | On the sheet: **Rush, always** (his Round 23 words, `ui.js` 882–889). Level = the last one chosen, **Easy for a new player** (`ui.js` 979–983) | Topics as posters → categories as cards → **one sheet with six ways and three levels**. "New" marks ways not yet played | The same home; "Keep going" after today's puzzle; your most-played topics replace the posters after 3 games ([ROUND19.md](../../ROUND19.md), not re-checked in code) |

---

## 2. Patterns across the products

1. **One button, the game picks** (0 choices before the first move).
   - Who: Candy Crush, Royal Match, Subway Surfers, Clash Royale, Brawl Stars, Duolingo's path (next lesson), Trivia
     Crack's wheel (topic), Water Cooler, Loco and Qureka (the show), and the level paths (QuizzLand, Trivia Star, Brain
     Test).
   - Gamigion's rule: "Character selection, settings, mode selection, difficulty toggles – all of it can wait"
     ([Gamigion](https://www.gamigion.com/?p=33158)) [read].
2. **Pick one thing; everything else is filled in.**
   - Who: QuizUp (topic only; opponent, format and wait all handled), Lichess (one clock tile), Kahoot (pick a kahoot),
     Chess.com as a guest (level and clock).
   - Topic-first worked for QuizUp because the topic was the only decision and the huge catalogue was the selling point.
3. **Picked for you, plus a library.**
   - Who: Elevate, Peak, Lumosity, NeuroNation (daily workout plus all games); Puzzmo (playlist plus All Games); NYT
     (breadth for new players, function for regulars); Sporcle (For You row).
   - Puzzmo's 2026 split exists because "You just can't put 17 games on one page anymore."
4. **The big button remembers your last choice** (the status quo becomes the default).
   - Who: Chess.com (Play uses your last clock; one-click "just like the last game"), Lichess (remembers the tab),
     Puzzmo (playlist from the last month), Netflix's Continue Watching (earlier notes).
5. **Modes beside the button, not a gate in front of it.**
   - Who: Clash Royale's switcher (2025), Brawl Stars' mode list next to Play, Chess.com's Play with "Custom".
   - The opposite is a gate: Trivia Crack 2's PLAY opens a mode menu before any question, and Kahoot makes you pick
     content, then a mode.
6. **Side modes and events ride the main button.**
   - Who: Royal Match (every event progresses through Play); King's Nightmare moved from its own button into normal
     levels (case 2 in §5); Subway Surfers (letter hunts inside normal runs); Duolingo (Stories and practice folded into
     the path); Puzzmo's challenge (each end screen leads to the next game).
7. **Unlock over time instead of showing everything on day one.**
   - Who: Brawl Stars (Gem Grab only), Royal Match (first event at level 23), Trivia Crack 2 (greyed-out home), Trivial
     Pursuit & Friends (Duel only).
   - Apple's guidance: show "daily challenges, tournaments, or leaderboards" after the tutorial
     ([Apple](https://developer.apple.com/app-store/onboarding-for-games/)) [read].
8. **Difficulty is not a first-screen question.**
   - Who: a ramp (Candy Crush, Royal Match, level paths), matchmaking (Clash Royale, Brawl Stars), silent adaptation (the
     brain apps).
   - Asked once: Duolingo's placement, optional; Chess.com's 4-way self-rating, mapped to a rating that moves fast.
     Lichess asks nothing.
   - Shown per puzzle: Apple News+ (sudoku and crossword only, separate boards). Chosen in-game: Trivial Pursuit Live 2
     (console), the only trivia product found that asks.
9. **The first game is the placement test.**
   - Who: Lumosity's Fit Test, Peak's and Elevate's assessment games, NeuroNation, Duolingo's "Find my level".
   - The first thing you do is play, and the level falls out of it.
10. **A named short-session option.**
    - Who: Lumosity Quick ("five of the shortest games", ≤8 min), Peak Coffee Break ("under five minutes"), Elevate's "5
      minutes a day", Water Cooler's "under two minutes".
11. **Returning players land on something unfinished or personal.**
    - Who: Trivia Crack 2 (pending games), Kahoot (Active), Duolingo (next circle and streak), Puzzmo (checkmarks,
      playlist), Chess.com (last clock, Next Lesson), NYT (progress on cards).
12. **An appointment instead of a choice.**
    - Who: Loco, Qureka, HQ (earlier notes), Water Cooler weekly.
    - Every one of these needed constant renewal. HQ and Loco both ended or pivoted ([afaqs](https://www.afaqs.com/companies/pocket-aces-loco-upgrades-its-product-offerings)) [read].
13. **Gates before play are common in trivia and rare among the leaders.**
    - Sign-in walls: QuizUp, Trivia Crack 1 and 2, Loco, Lumosity, NeuroNation, NYT.
    - Play first: Elevate and Peak (account after the first games), Puzzmo, Lichess, Chess.com guest, Kahoot joins, the
      Trivia Crack web game.
    - Apple: "avoid showing splash screens, menus, agreements, or disclaimers when a new player opens your app"
      ([Apple](https://developer.apple.com/app-store/onboarding-for-games/)) [read].
14. **Show breadth to attract; don't make people choose from it.**
    - Who: NYT's colourful new-player design "to get a sense of the breadth"; Puzzmo's All Games page, kept separate from
      the playlist. The jam study (§3.1) explains why breadth draws people in but then stalls the choice.

---

## 3. The evidence on choice, defaults and difficulty

### 3.1 Choice overload

- **The jam study** (Iyengar & Lepper 2000, Study 1, read from the paper's page 997,
  [PDF](https://faculty.washington.edu/jdb/345/345%20Articles/Iyengar%20%26%20Lepper%20(2000).pdf)) [read]:
  - A table of 24 jams drew **60%** of passers-by (145 of 242); a table of 6 drew **40%** (104 of 260).
  - Of those who stopped, **30%** (31) bought after seeing 6 jams and **3%** (4) after seeing 24.
  - Breadth attracts; then the choice stalls.
- **Scheibehenne, Greifeneder & Todd 2010:** 50 experiments (N=5,036), mean effect "virtually zero", with large
  variance between studies ([record](https://www.econbiz.de/Record/can-there-ever-be-too-many-options-a-meta-analytic-review-of-choice-overload-scheibehenne-benjamin/10008756224))
  [snippet, from an earlier note; the record now sits behind a bot wall].
- **Chernev, Böckenholt & Goodman 2015**
  ([Kellogg abstract](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual/))
  [read, abstract only]:
  - 99 observations, N=7,202.
  - Four factors "each… has a reliable and significant impact on choice overload":
    - **choice set complexity:** options that are hard to compare, or have no clear best;
    - **decision task difficulty:** little time, many attributes, an awkward format;
    - **preference uncertainty:** not knowing what you like, no ideal point;
    - **decision goal:** wanting to minimise effort.
  - With these taken into account, the overall effect of a large assortment is significant. This reverses the 2010
    "zero" result.
  - Satisfaction or confidence, regret, putting off the choice, and switching all measure overload equally well.
- **What this predicts for Skala** (my reading):
  - **A first-timer hits all four factors:**
    - preference uncertainty: he has no idea which of 113 categories he'd enjoy, or what "Rank" or "Spot" mean;
    - complexity: the topic names are broad and the way names unfamiliar;
    - effort-minimising goal: a toilet break or a commute;
    - task difficulty: a small phone, while doing something else.
  - **A returning player hits few of them.** He knows his favourites and what the six ways are. So the overload risk is
    concentrated in the first session.
  - The "putting off the choice" measure maps directly onto closing the tab.

### 3.2 Hick's law and menus

- **Hick's law:** choice time grows with the log of the number of options, T = b·log₂(n+1), when the options are equally
  likely. With unequal odds it follows the information in the choice, so a single obvious default costs little time
  ([Wikipedia](https://en.wikipedia.org/wiki/Hick%27s_law)) [read].
- **Its limits:**
  - It does **not** cover searching an unordered list: scanning time grows in a straight line with the number of items.
  - Familiar verbal responses show little or no increase.
- **Menus:** decision time follows Hick and finger movement follows Fitts, one after the other (Landauer & Nachbar 1985,
  touch-screen menu trees, [DOI](https://doi.org/10.1145/317456.317470)) [snippet, index summary].
- **Flat versus deep** (NN/g, [Flat vs. Deep Hierarchies](https://www.nngroup.com/articles/flat-vs-deep-hierarchy/)) [read]:
  - Flat works "if you have distinct, recognizable categories".
  - "All other things being equal, deep hierarchies are more difficult to use"; click-throughs across many levels
    "usually doesn't work well".
  - Long flat lists work when related items are grouped visually.
- **What this predicts** (my reading):
  - Every level of topic → category → way adds a decision and a page load.
  - Pictures and grouping make a flat page fast, because recognising takes less effort than recalling (Round 27's
    pictures).
  - A long unordered grid costs linear scanning; shelves grouped by topic cut that.
  - A highlighted default (Rush) makes the six-way sheet cheap, because one option is far likelier than the rest.

### 3.3 Defaults

- **Jachimowicz, Duncan, Weber & Johnson 2019**, meta-analysis, Behavioural Public Policy
  ([paper](https://doi.org/10.1017/bpp.2018.43)) [read]:
  - 58 datasets, about 73,675 people. Mean **d = 0.68** (0.63 allowing for nesting).
  - In binary choices, an opt-out default raised uptake by about **27 points**.
  - Defaults work better when people read them as **the designer's recommendation** ("endorsement") or **the status quo**
    ("endowment"), and in **consumer** domains.
  - Effort was not a significant factor in their coding.
  - Effects vary a lot: 46 of 58 positive, 2 negative.
- **Few players move off a default difficulty.** About 11% of Wordle games are on Hard mode (NYT analysis of 730M games,
  [repost](https://dnyuz.com/?p=200176)) [snippet, earlier note]. For about 9 in 10 players, the default *is* the
  difficulty.
- **What this predicts** (my reading):
  - A first-timer's default should look like a recommendation ("Today", "Popular in India").
  - A returning player's default should be his own status quo (his last category or way).
  - Both are the strong forms of a default, and both are what Chess.com, Puzzmo and NYT do.

### 3.4 Difficulty: chosen, assigned, adaptive, or placed

- **Lomas, Koedinger et al., CHI 2017**, "Is Difficulty Overrated?" ([DOI](https://doi.org/10.1145/3025453.3025638))
  [snippet, abstract via Semantic Scholar]. Three experiments with about 22,000 players of an online educational game:
  - **Exp. 1 (n=10,472):** when difficulty was **assigned**, the **easiest** levels were the most motivating. When
    players **chose**, **moderately difficult** levels were.
  - **Exp. 2 (n=5,065):** moderate novelty was best.
  - **Exp. 3 (n=6,511):** suspense ("close games") helped.
  - The authors' summary: make games "not too hard, not too boring".
- **Smeddinck et al., CHI 2016**, "How to Present Game Difficulty Choices?"
  ([DOI](https://doi.org/10.1145/2858036.2858574)) [snippet, Semantic Scholar's one-line summary]:
  - "most players express a preference for manual difficulty choices";
  - automatic adjustment did not notably change the overall experience.
- **Constant & Levieux, CHI 2019** ([DOI](https://doi.org/10.1145/3290605.3300693)) [snippet, abstract]:
  - Players were randomly given either random difficulty or difficulty adapted by an algorithm, across three games.
  - Adaptation **made players overconfident** in their bets on success. The authors suggest this may be part of why
    adaptation improves the experience.
- **Denisova & Cairns, CHI PLAY 2015** ([record](https://openaccess.city.ac.uk/id/eprint/21352/)) [snippet, one-line
  summary]: players in the adaptive condition rated the game more immersive.
- **Xue et al. (Electronic Arts), WWW 2017**, "Dynamic Difficulty Adjustment for Maximized Engagement"
  ([DOI](https://doi.org/10.1145/3041021.3054170)) [snippet, abstract]:
  - It models level-to-level progress as a graph and tunes difficulty to keep people playing longer.
  - It was deployed in several EA games, with **up to 9% more engagement** and a neutral effect on spending.
  - EA's sister paper on matchmaking (EOMM) is covered in the earlier notes.
- **Already in earlier notes, in one line each:**
  - Papoušek 2016: still playing after 10 answers was 89.2% at a 95% success target against 81.2% at 50%; return visits
    moved slightly the other way
    ([paper](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)) [read].
  - People felt difficulty was "Appropriate" most often at about 65–75% correct, yet at any target at least a third
    wanted it easier or harder ([report](https://www.fi.muni.cz/reports/files/2016/FIMU-RS-2016-02.pdf)) [read].
  - Easing difficulty for at-risk players raised next-day return by 2.7 points
    ([Ascarza et al.](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf))
    [read].
  - King: "retention always wins"
    ([mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/))
    [read].
- **Placement versus picking a level in practice:**
  - Duolingo offers an adaptive placement test: "after every question, your skill level is estimated, and the next
    question is chosen based on this new estimate". It is meant not to "feel like you're taking a long exam"
    ([blog](https://blog.duolingo.com/partial-credit-improvements-to-duolingos-placement-test/)) [read]. It publishes no
    share of learners who take it, and no accuracy figure for the self-chosen "Start from scratch".
  - Chess.com turns a four-way self-rating into a starting rating with low confidence, so a mis-pick corrects itself
    within a few games ([support](https://support.chess.com/en/articles/8566476-what-is-the-glicko-rating-system))
    [read].
  - Lichess skips the question and starts everyone at 1500 with maximum uncertainty
    ([Glicko.scala](https://raw.githubusercontent.com/lichess-org/lila/master/modules/rating/src/main/Glicko.scala))
    [read].
- **Do players pick the right level when asked?**
  - **No product publishes accuracy data**: not Chess.com, Duolingo or the brain apps (§7).
  - The indirect evidence:
    - Choosers prefer, and are motivated by, a moderately hard level (Lomas).
    - Most players like having the choice (Smeddinck).
    - At any fixed level a third would rather have it easier or harder (Papoušek).
    - About 9 in 10 never touch the setting (Wordle).
  - **What this predicts** (my reading):
    - The default level decides the experience for most people, so it should be the right one for a first-timer: easy
      when assigned.
    - The picker should stay for those who want it, but not as a question before the first game.

---

## 4. Benchmarks for the first session

**New in this round:**

| Figure | Value | Source |
|---|---|---|
| Free-to-play players who leave in the first few minutes | "more than 70%… never make it past the first few minutes" | KIXEYE, GDC Next 2013 ([GDC Vault](https://gdcvault.com/play/1019769/The-Sticky-Science-of-New)) [read] |
| Average app, share of first-day users still active (Android, 125M devices, Jan–May 2015) | 23.4% on day 3, 9.6% on day 30, 4.0% on day 90. The top 10 apps: 71.5%, 59.8%, 50.9% | Quettra via [Andrew Chen](https://andrewchen.com/new-data-shows-why-losing-80-of-your-mobile-users-is-normal-and-that-the-best-apps-do-much-better/) [read] |
| Day-1 return after "Reduced the choices in Menu navigation" **plus** more tutorial cues **plus** shortcuts between chapters | **15% → 25%** over two soft-launch builds; the three changes can't be separated | Thumbspire, deltaDNA GDC talk, about 2016 ([slides](https://www.slideshare.net/slideshow/gdc-top-soft-launch-strategies-for-awesome-metrics/72910231)) [read] |
| A pre-registration survey (5 pages) | Slightly fewer sign-ups, but those who finished it subscribed at a **10% higher** rate. 4 answer options beat 7; more pages gave about 2% more | Lumosity, 2015 ([First Round](https://review.firstround.com/how-lumosity-spiked-active-users-10-with-complexity-not-simplicity)) [read] |
| A pop-up with a button that starts the next level (the next step chosen for you) | **>10% more** lessons completed beyond the first level, in A/B tests | Duolingo, EDM 2021 ([paper, §5](https://research.duolingo.com/papers/portnoff.edm21.pdf)) [read] |
| Moving a side mode from its own button into the normal level flow | Downloads **−21%**, revenue +1%; day-14 return up "almost 3%" the next month, possibly unrelated | Royal Match, Feb 2022 ([Naavik](https://naavik.co/deep-dives/royal-match/)) [read] |
| Live trivia show, India, at day 45 | About 75% stayed to the end of a game; about 45% played 4 days in a row; 35% referred at least one person | Loco ([Inc42](https://inc42.com/?p=113181), [Gizbot](https://www.gizbot.com/news/india-loves-loco-first-indian-interactive-game-show-048823.html)) [read] |
| QuizUp's early engagement | 10M users in about 4 months, about 30 min a day ([Fortune](https://fortune.com/2014/03/06/how-hit-trivia-app-quizup-survived-the-hype-cycle/)); 7M games a day by May 2015 ([TechCrunch](https://techcrunch.com/?p=1160454)) | [read] |
| Brawl Stars against puzzle games | Day-180 return about 8–9%, against 13–14% for the top puzzle games (2023) | [Naavik](https://naavik.co/deep-dives/brawl-stars-deconstruction/) [read] |
| NYT, players of several games | "Two-thirds of the site's weekly visitors play two or more games. Half play four or more" (Aug 2025) | [Fast Company](https://www.fastcompany.com/91386818/pips-new-game-nyt-the-next-wordle) [snippet] |
| Web game portal rule | Initial download ≤50 MB (≤20 MB for the mobile home page); QA checks "time it takes to reach gameplay (≤ 20 seconds)"; "A key factor of a web game's success is the time it takes for a user to start playing" | CrazyGames ([docs](https://docs.crazygames.com/requirements/technical/)) [read] |
| Web page load | The BBC lost an extra 10% of users for every additional second of load time | web.dev, citing the BBC ([web.dev](https://web.dev/articles/why-speed-matters)) [read] |
| Top US trivia downloads, Q4 2025 | Best Guess Live (Netflix), Elevate, Kahoot, Akinator, Trivia Crack (weekly peaks of 58K–291K) | [Sensor Tower](https://sensortower.com/blog/2025-q4-unified-top-5-trivia-games-units-us-604118ed241bc16eb8b8453a) [read] |

**Already in earlier notes (not repeated in full):**
- **GameAnalytics Q1 2024, trivia:** D1 32.09%, D7 8.18%, D30 1.89%, in a table the page leaves unlabelled. **Word:**
  35.98 / 15.32 / 5.92 ([Game Industry Library](https://gameindustrylibrary.com/documents/q1-mobile-games-benchmarks-2024)).
- **GameAnalytics 2026, all mobile:** D1 top quarter just above 30%, D7 median just under 4%
  ([GameDev Reports](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game)).
- **AppsFlyer Q3 2026, US puzzle games from paid installs:** D1 29.2% on Android, 34.1% on iOS
  ([AppsFlyer](https://www.appsflyer.com/?p=549948)) [snippet].
- **Duolingo:** moving sign-up later gave about +20% daily users
  ([First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker/)); about
  20% of started lessons are never finished ([IEEE Spectrum](https://spectrum.ieee.org/duolingo)).
- **Netflix:** members lose interest after 60–90 s and 10–20 titles
  ([paper](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)).
- **Wikimedia's game:** the first card accounted for 63.6% of drop-offs (Round 26 §3.1).

**How many steps before play cost:**
- **No public A/B test isolates one step.** The closest are:
  - Thumbspire: fewer menu choices, bundled with other changes, +10 points of D1.
  - Lumosity: more questions up front cost sign-ups but brought better subscribers. That trade suits a paid app, not a
    free game.
  - Duolingo: sign-up later gave +20% DAU.
  - KIXEYE: more than 70% gone within minutes.
- Apple's guidance turns these into rules: "Start onboarding at launch… avoid showing splash screens, menus…", and put
  non-essentials such as push prompts after onboarding
  ([Apple](https://developer.apple.com/app-store/onboarding-for-games/)) [read].

---

## 5. Cases: modes cut or merged, structure changed

| # | Product · change · date | Stated reason | Outcome |
|---|---|---|---|
| 1 | **Duolingo: free choice of skills (the tree) replaced by one path that picks the next lesson.** Announced 6 May 2022; for everyone from 1 Nov 2022, rolled out to new users first ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design), [NBC](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655)) [read] | Learners weren't sure they were using it the "correct" way ([Yahoo](https://uk.finance.yahoo.com/news/duolingo-language-learning-app-undergoes-135344395.html)). Von Ahn, Feb 2023: "to teach better", and "also to simplify our product, which has really helped us" ([earnings call](https://www.fool.com/earnings/call-transcripts/2023/02/28/duolingo-duol-q4-2022-earnings-call-transcript/)) [read] | At launch, engagement "roughly equal" ([NBC](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655)). No path-specific figure in the Q4 2022 letter ([SEC](https://sec.gov/Archives/edgar/data/1562088/000156208823000050/duolingo_q4-fy2022xshare.htm)). Existing users pushed back, including a petition ([PiunikaWeb](https://piunikaweb.com/2022/11/22/duolingo-app-update-with-path-ui-faces-backlash-from-users/)) [read] |
| 2 | **Royal Match, King's Nightmare:** moved from "a dedicated button in the main screen" into the normal level flow, popping up "in-between normal levels". Feb 2022 ([Naavik](https://naavik.co/deep-dives/royal-match/)) [read] | "That initial implementation didn't show positive results in terms of downloads" | Revenue +1%, downloads **−21%**; day-14 return up "almost 3%" the next month, possibly unrelated |
| 3 | **Brawl Stars: mode slots cut from 6 to 4, later restored** (Oct 2023, [patch notes](https://supercell.com/en/games/brawlstars/blog/release-notes/rangerranch-patch-notes-2)) [snippet] | Control modes "haven't been remotely as popular"; Supercell wanted to see if the "improved focus" cut matchmaking times | Slots 5 and 6 returned later; no numbers |
| 4 | **Brawl Stars, Ranked 3.0** (2025): unified queues, loaned max-level brawlers | To make Ranked accessible | Mid-trophy playtime +27% over the March 2024 peak. Players under 5,000 trophies +90% over the previous peak, then settled "at a significantly higher level". Revenue and monthly players fell about 20% from Dec 2024 to Feb 2025 for other reasons ([Supercell](https://supercell.com/en/games/brawlstars/blog/community/2025-in-review-franks-blog-post)) [read] |
| 5 | **Clash Royale, Game Mode Switcher** (30 Jun 2025): events and challenges moved out of the Seasons tab; Global Tournament and 2v2 Classic paused ([Supercell](https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/)) [read] | They had been "hidden in the Seasons tab"; now "easier to find", with decks synced across modes | No numbers published |
| 6 | **Clash Royale, 2v2 button replaced by a Party button** with modes rotating every 48 h (30 Sep 2019, [Supercell](https://www.supercell.com/en/games/clashroyale/blog/release-notes/the-party-button-update-2)) [read] | A place to try new decks | No numbers |
| 7 | **Clash Royale, "Update for Losers"** (Mar 2023): 2v2 lost its rewards and was harder to reach ([PocketGamer.biz](https://www.pocketgamer.biz/clash-royale-faces-backlash-following-latest-update/)) [read] | — | Backlash; Supercell said it didn't want to "kill 2v2". No numbers |
| 8 | **Clash Royale, Season Shop removed** (Mar 2025) ([PocketGamer.biz, Aug 2026](https://pocketgamer.biz/we-killed-clash-royale-what-supercell-learned-from-failed-updates/)) [read] | — | Players earning common wild cards rose from 59.8% to 67.4% of monthly players, but "broken trust" and a sharp rating drop followed. The temporary C.H.A.O.S. mode worked because it was "no strings attached" |
| 9 | **Thumbspire, soft launch:** "Reduced the choices in Menu navigation", plus tutorial cues and shortcuts between chapters ([slides](https://www.slideshare.net/slideshow/gdc-top-soft-launch-strategies-for-awesome-metrics/72910231)) [read] | — | D1 **15% → 25%**, all three changes bundled |
| 10 | **Trivia Crack 2 went back to the single wheel** (Oct 2018), after the spin-off Trivia Crack Kingdoms had used topic channels (Disney, Star Wars, player-made) ([PocketGamer.biz](https://www.pocketgamer.biz/balancing-fresh-with-familiar-in-trivia-crack-2/)) [read] | Honour existing players; "similar and yet fresh enough" | No numbers. The original still out-ranked the sequel ([Megacool](https://megacool.medal.tv/blog/how-trivia-crack-2-built-on-the-success-of-the-original-and-5-things-it-could-do-better/)) [read]; the sequel is now "Retro" |
| 11 | **QuizUp 2.0** (21 May 2015): a feed and topic forums **before** play ([TNW](https://thenextweb.com/news/quizup-2-0-lands-with-a-new-design-focus-on-social-interaction-and-support-for-the-desktop), [TechCrunch](https://techcrunch.com/?p=1160454)) [read] | "We found that people were making friends through QuizUp" | No usage numbers. Layoffs Sep 2016, sold for $7.5M, shut 2021 ([Wikipedia](https://en.wikipedia.org/wiki/QuizUp)) [read]. No source ties the decline to the redesign |
| 12 | **HQ Trivia added modes while declining:** HQ Sports (May 2018), HQ Words (Dec 2018), then more in 2019 ([Wikipedia](https://en.wikipedia.org/wiki/HQ_(video_game))) [read] | — | Peak of 2.38M players at once, later 100–125K. The new modes did not reverse the decline |
| 13 | **Lumosity workout modes** (Dec 2016): Classic, Favorites, Strengthen, Quick, added around the daily workout ([blog](https://www.lumosity.com/en/blog/introducing-workout-modes-training-tailored-to-you)) [read] | Training "tailored to you" | No numbers |
| 14 | **Puzzmo: Today → your playlist + All Games** (26 Oct 2026), and a Daily Challenge that chains games (19 Oct 2026) ([blog](https://blog-puzzmo-com-staging.vercel.app/posts/2026/10/26/all-games-release/)) [read] | 17 games no longer fit one page; repeated exposure "slowly acclimates you" ("Now we have the data and we know it works") | No figures given |
| 15 | **Chess.com:** a one-click "new challenge just like the last game" on the homepage (Jun 2022), and Play, bots and tournaments on one screen in the v4 app (Apr 2022) ([homepage](https://www.chess.com/news/view/chesscom-redesigns-homepage), [v4](https://www.chess.com/news/view/chesscom-v4-ios-android)) [read] | — | No numbers |
| 16 | **Hearthstone, Duels retired** (2024) ([Blizzard](https://news.blizzard.com/en-gb/article/24033780/duels-runs-coming-to-an-end)) [read] | Focus on the modes the team can best support | No numbers |
| 17 | **Fortnite, Discover:** genre rows (2021, [SlashGear](https://www.slashgear.com/fortnites-big-ui-redesign-makes-it-easier-to-find-non-battle-royale-games-02689429)). In 2026 login stopped resuming your last experience and opens Discover ([GamesBeat](https://gamesbeat.com/why-fortnites-new-discover-system-is-taking-cues-from-streaming-platforms-like-hbo-max/)) [read] | Grow play in creators' islands, a platform goal | About 60% of new islands passed 100 players in their first week. No player-side numbers |

**Read across the cases:**
- Cutting or merging to **simplify the road** (Duolingo, Thumbspire, Clash Royale's switcher) came with level or better
  numbers where any were published.
- Moving an event **out of sight** (Royal Match) cost downloads.
- **Removing a choice people already used** brought backlash even when the metrics held (Duolingo, Clash Royale).
- **Adding modes** did not rescue a declining trivia app (HQ).
- **Adding a social layer before play** came before decline (QuizUp), though nothing shows it caused the decline.

---

## 6. What this means for Skala (inference, not tested)

Everything in this section is my reasoning from the evidence above. Where an idea touches one of his rulings, I say so.
Each design change needs a mockup before he decides.

1. **Skala's tap count is already short; the choices it asks for are the problem.**
   - Three taps with two real choices for a topic game, and two taps with none for today's puzzle. That is shorter than
     QuizUp after sign-up, Trivia Crack, Duolingo or Lumosity, and longer only than the 0–1-tap games (Subway Surfers,
     Royal Match, Lichess).
   - The cost is what the two choices ask of a first-timer: pick a topic, then a category, with no idea yet what he
     likes. That is Chernev's preference uncertainty, on an effort-minimising errand, in front of names he doesn't know.
   - A returning player doesn't pay this cost, so the restructure can give the two players different first screens
     without changing the game.
2. **One unmistakable "Play" at the top: the familiar "one big button + change" (§2, patterns 1 and 5).**
   - Today's card already does this job: 2 taps, 0 choices.
   - The change is hierarchy. Make it clearly *the* button: the biggest thing on the page, above everything. Everything
     else becomes "or pick something else" below it.
   - **His ruling:** he said no to a one-tap first game (26 Nov; ROUND26.md "Decisions", ROUND27.md §8). Keeping the
     sheet as the confirmation step respects that: Play → sheet already set → Play.
   - Skipping the sheet for a first-timer is the only way to reach the casual leaders' 0–1 taps. That would reverse his
     no, so it is his call to make knowingly.
3. **What the big button deals a first-timer.**
   - Today's puzzle is the same for everyone. On days when it falls in a category his region barely knows, it breaks
     Wardle's "a word that you've likely heard" rule and Papoušek's easy-start result.
   - Option A: the big card shows today's puzzle **only when it is in a category marked known for the player's region**.
     Otherwise it shows the region's best-known category (Round 25's ratings) as "Popular in India", "Popular in
     Germany" and so on, a label people read as a recommendation (the strong form of a default, §3.3).
   - Option B: always today's puzzle, accepting the bad days.
   - A is better supported. It adds no new daily; it only changes which game the big button deals.
4. **Flatten topic → category into shelves (rows of category pictures under each topic name).**
   - This is the pattern of Netflix, Spotify, the NYT feed and Puzzmo's All Games, so any category is **one tap** from
     home instead of two.
   - NN/g: flat works when categories are "distinct, recognizable", and Round 27's pictures make them so. Grouping by
     topic avoids scanning an unordered grid.
   - The jam result says the breadth draws people in. The big button above means nobody has to choose from it.
   - The four region posters could become the first four shelves.
5. **The six ways: keep them beside the button, not as a gate.**
   - His rulings: Rush always preselected (Round 23) and every way everywhere (Round 28). The sheet already follows
     Clash Royale's switcher model: default chosen, others beside it.
   - The evidence (Brawl Stars, Royal Match, Trivia Crack 2, Apple's guidance) would show a first-timer fewer ways and
     reveal the rest after a few games. That conflicts with "every way everywhere", so it is **not** proposed unless he
     reopens it.
   - A compatible version: the sheet shows Rush large and the other five as a compact row beneath. Nothing is hidden;
     only the emphasis changes. Mockup needed.
6. **Returning players: the big card becomes their status quo.**
   - If today's puzzle is done, the top card offers "Play again: <last category> · <last way>", with a second line for
     today's puzzle if not.
   - This follows Chess.com (Play uses your last clock; "just like the last game"), Lichess, Puzzmo's playlist and
     Netflix's Continue Watching. Defaults read as the status quo are the stronger kind (Jachimowicz).
   - **His ruling:** in Round 23 he retired "the remembered way" on the sheet ("opens on Rush every time"). A play-again
     card that restarts the last way (Rank, say) reopens that question. A version that keeps Rush, or remembers only the
     category, stays inside it.
7. **Difficulty: no level question up front; keep Easy as the assigned start and the picker for those who want it.**
   - The code already starts new players on Easy and then remembers the chosen level (`ui.js` 979–983). That fits Lomas
     (assigned: easiest motivates most), Papoušek (89.2% vs 81.2% still playing after 10 answers), and about 9 in 10
     players never touching the setting (Wordle hard mode).
   - Choosers prefer moderate difficulty (Lomas), and most players like having the choice (Smeddinck), so the three
     levels stay on the sheet.
   - What is open: when a starter leaves Easy. Chess.com's and Lichess's answer is to let early results move you
     quickly. A Skala version: after a strong Easy run, the end panel offers Medium as one button, never moving him
     silently. Untested.
   - Quiet easing after misses stays as in Round 26 §5.2.
8. **Short sessions: say how long a way takes where that is a standard label.**
   - Peak's "Coffee Break" (under 5 min), Lumosity's "Quick" (≤8 min) and Elevate's "5 minutes a day" put the time on the
     button. "60 s" on Rush is a label like a running time on a video, not an explanation of how the game works.
   - It answers "can I finish this before my stop?". Mockup; check it against his "don't explain the workings" rule.
9. **After the first game, the next one is dealt, not chosen.**
   - Puzzmo's challenge chains each end screen to the next game. Duolingo's "start the next level" button gave >10% more
     lessons.
   - Skala's "Keep going" after today's puzzle already does this. Extending it to every game's end panel fits the
     evidence. Details are in `coming_back.md` §2.
10. **Keep these out of the road to the first question:**
    - sign-in or a progress code (Apple; his "Continue with Google" ruling puts saving later anyway);
    - a push or install prompt before the first game (Trivia Crack 2 asks for push first; Apple says after onboarding);
    - an interests quiz (Lumosity's survey cost sign-ups, and it is his research "no");
    - a feed or social page before play (QuizUp 2.0);
    - a "choose your level" question.
11. **Measure the road, since nobody else has published it cleanly:**
    - seconds from page open to the first answer;
    - the share of first visits that answer question 1, finish game 1 and start game 2;
    - taps to the first answer;
    - all of the above split by entry: big card, shelf, shared link.
    - CrazyGames' "≤ 20 seconds" to gameplay is an outer limit, not a target.
    - Day-1 and day-7 return can be compared loosely with the trivia app benchmark (D1 about 32%, D7 about 8%); a web
      game with no install will likely sit lower.
12. **How strong the case is:**
    - Firm: no public test isolates "one Play button vs a menu".
    - Support comes from four directions:
      - convergent practice by every casual leader;
      - one bundled soft-launch result (+10 points D1);
      - the choice-overload factors, which point squarely at first-timers;
      - the defaults meta-analysis.
    - The counter-example is QuizUp, which grew fast with topics first. But its topic was the *only* choice, and the
      catalogue was the selling point.
    - Trivia Crack, the bigger hit, removed even that choice, and its sequel returned to the wheel after a topic-channel
      spin-off.

---

## 7. Gaps

- **Search budget.** It ran out early in this round. Everything after that came from fetching known pages directly. The
  three helpers also ran out partway through.
- **First screens not found** for Quiz Planet, Sporcle, Jeopardy! World Tour, Trivia Star, Brain Test, Brain Out,
  Qureka (and Qureka Lite and Pro specifically) and Trivial Pursuit Live. App Store pages showed no screenshot captions.
- **Blocked sources.** The Etermax, Kahoot and Sporcle help centres refused fetches (403), so those step lists are
  snippet-only. Lichess's home page also refused, so its row comes from the source code.
- **Tap counts.** Every count in §1 is reconstructed from help pages, reviews or third-party walkthrough videos
  (screensdesign, undated). None was counted on a device.
- **Duolingo.** I found no published share of learners who choose the placement test over "Start from scratch", no time
  to the first lesson, and no path-specific effect.
- **Self-rating.** No product publishes how accurate a self-chosen level is. Chess.com's 10-minute default clock rests on
  user reports.
- **Papers seen only in part.**
  - Smeddinck 2016 and Denisova & Cairns 2015: one-line summaries only (the papers were closed or behind a bot wall).
  - Scheibehenne 2010: snippet only.
  - Hunicke's 2005 Hamlet results: not reached. The PDF at her old address is the 2004 design paper, with no results.
  - Landauer & Nachbar: index summary only.
- **No clean A/B test** of a Play button against a menu, or of topic-first against play-first, in any trivia or casual
  game. Thumbspire is the closest, and it bundles three changes.
- **No 2025–26 trivia-specific retention benchmark** that is open. The trivia row is the unlabelled 2024 table. No
  web-game first-session benchmark beyond CrazyGames' 20-second rule and the BBC's 10% per second.
- **NYT card order.** Whether it is personalised in 2025–26 was not found. Puzzmo does not name its default games for new
  visitors, and gives no figures for its "we know it works".
- **Royal Match, Clash Royale, Candy Crush and Brawl Stars** first screens were not seen on a device. The rows come from
  analysts and help pages.
- **Not checked:** Pokémon GO, Wordscapes, a Words With Friends home redesign, Mistplay, Liftoff retention (its 2025
  casual report gives cost per install and return on ad spend, not retention:
  [Liftoff](https://liftoff.ai/2025-casual-gaming-apps-report/)), Adjust's genre retention.
