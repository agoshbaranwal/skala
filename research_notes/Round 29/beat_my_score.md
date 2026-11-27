# Round 29 research: the "beat my score" loop, and a Friends tab built around comparing scores

Written 27 Nov 2026 for Skala. Web search and page reading only; no browser was opened.

**What this file does not repeat** (already in `Round 21/friends_page_and_modes.md`, `Round 21/viral_2026.md`,
`reports/What made games go viral.md`, `Round 26/gameplay_ux.md` §7 and `Round 27/modes_trivia_apps.md`): Wordle's grid
and spread, LinkedIn's "X connections played" line and school boards, NYT and Connections share grids, share-card design,
LinkedIn as a launch channel, the four Friends-tab concepts, Huber 2017's "equal or better than X%" framing, Meta's invite
guide (dare, score on the picture, after a win), Unity's 1.3% and GetSocial's 18% invite-to-install rates, Ludo King's
lockdown numbers, Dream11 private-contest codes, WhatsApp link-preview specs, Quizduell, Trackdle and Discord's Wordle,
Duolingo's 57% / 22% / +17% figures, Jest's locked-game test, K-factor ranges, Puzzmo's "follows not friends", Kahoot's
ghost mode, Trivia Crack's and Words With Friends' turn lists, Tamir and Mitchell, Berger and Milkman, Sezer's
humblebrag study.

**Evidence labels**
- No label: I opened the cited page.
- **[summary]**: seen only in a search tool's summary; the page refused automated reads or was not opened. Weaker.
- **[company]**: a number the company reports about itself.
- **[reader]**: read through a reader copy of a page that blocks direct reads.
- **[code]**: read from Skala's code today (commit 5c9f660, `src/ui.js`, `src/more.js`, `src/friends.js`).
- Everything under "What this means for Skala" is inference.

**Jargon used below, in one line each.** *Async challenge*: I play now, you play the same thing later, then we compare.
*K-factor*: new players each player brings in. *Soft wall*: a sign-up ask you can skip ("Later"); *hard wall*: one you
can't. *Empty state*: what a screen shows before there is anything to show. *Upward / downward comparison*: comparing
yourself with someone better / worse.

**His rulings that filter the last section:** familiar patterns only; no new play-together modes until there are many
players (comparing scores on the same game is allowed); no explaining how things work; never name strangers (Round 19);
today's comparison never unkind (Round 9). **His "no" of 26 Nov** (`Round 27/modes_trivia_apps.md`): boards for WhatsApp
groups, friends' week in Rush, Sunday recap card, teams, live tournaments, closest-guess day. **Round 28's Friends order**
(`src/more.js` 1104): what needs you first, then three equal "Start a game" tiles, then your friends as a list.

---

## 1. Async score challenges: how they work and what the receiver gets

### Takeaway
Two families. **Link challenges** (GeoGuessr, Kahoot assignments, Meta's Instant Games, Gamezop's web Ludo, Skala) open
straight into the same content, usually with no sign-in, and show the score to beat up front. **Account challenges**
(Chess.com, Trivia Crack, Words With Friends, Ludo King, Apple's Games app) need the app and an account, and send the
challenge to a known person; in return both sides get the result, a record and a rematch. The thing link challenges
usually lack, and account challenges always have, is **the result coming back to the sender**. GeoGuessr and Apple are
the two that do both: a link anyone can open, plus a shared result.

### Product by product

**GeoGuessr challenge links**
- A Pro (paying) member creates a challenge on a map, picks settings and shares the link; everyone plays the same
  rounds whenever they like and compares on the challenge's shared leaderboard — [TechWiser](https://techwiser.com/play-geoguessr-with-friends/).
  GeoGuessr's own site says Pro lets you invite people without subscriptions into a party or challenge **[summary]**
  ([GeoGuessr](https://www.geoguessr.com/)).
- The creator can remove results from that leaderboard and limit a challenge to a set list of users **[summary]**
  ([GeoGuessr feedback board](https://geoguessr.canny.io/feature-requests/p/ability-to-ban-block-people-from-playing-your-challenges)).
- Whether the receiver needs a free account is unclear: one promotion asked for a free account first, and a rival says
  even the free daily needs one **[summary]** ([Rigorous Themes](https://rigorousthemes.com/blog/how-to-play-geoguessr-for-free-with-friends/),
  [WorldGuessr, a competitor](https://www.worldguessr.com/compare-to-geoguessr)).

**Chess.com "Play a Friend"**
- Sent from the friends list, a profile, any username, or the address `chess.com/play/<username>`; the friend gets a
  notification and the game starts when they accept. A live challenge dies in minutes if they're offline; a **Daily**
  challenge stays open until accepted — [Chess.com help](https://support.chess.com/en/articles/8588467-how-do-i-play-a-friend).
- Guest play (no account) only matches you with strangers **[summary]** ([help](https://support.chess.com/en/articles/8615312-what-is-guest-play-i-can-play-without-an-account));
  a member says an emailed challenge link sends a non-member to registration **[summary]**
  ([forum](https://www.chess.com/forum/view/help-support/how-to-invite-friend-who-does-not-have-chess-com-account-to-play)).
- Puzzle Rush (a solo timed mode, like Skala's Rush) has leaderboards you can filter to "friends" **[summary]**
  ([help](https://support.chess.com/en/articles/8705280-what-are-leaderboards)).

**Kahoot assigned games ("challenges")**
- The host chooses Assign, sets a deadline, and shares a link or a PIN through email, a class system or messaging apps;
  players start any time before the deadline and see questions on their own screen; the host reads results in Reports —
  [Kahoot](https://kahoot.com/schools-u/kahoot-challenge/), [Kahoot blog](https://kahoot.com/blog/2016/03/07/kahoot-challenges/)
  (the page served is dated 2020 and says challenges launched about two years earlier).
- No account is needed to play, only a nickname; an optional generator gives up to three "Spin!" tries; deadlines run
  up to 28 days depending on plan **[summary]** ([Kahoot help](https://support.kahoot.com/hc/articles/360039411334)).

**Trivia Crack**
- "Create match", then search a username or pick a friend. A friend with no account gets an invitation through social
  apps; once they accept and create an account, a game is made automatically **[summary]**
  ([Etermax help](https://help.etermax.com/hc/en-001/articles/40603113156499-How-do-I-send-a-game-request-to-another-user),
  [invite friends](https://triviacrack.help.etermax.com/hc/en-us/articles/360024651793-How-can-I-invite-friends-to-play-Trivia-Crack)).

**Sporcle Challenge**
- Head-to-head on a quiz, against friends or someone new; the winner outscores the other; you "track your overall
  record"; the page asks you to join (free) — [Sporcle](https://www.sporcle.com/challenge).
- How the score shows (users, 2015): if the challenger hasn't played, the opponent sees "?"; if they have, the opponent
  sees the result and the win/loss the moment they finish — [Sporcle University group](https://groups.google.com/g/sporcle-university/c/P1rNt1kgyT0).
- Every quiz's results page carries an "Avg Friend Score" beside the score spread **[summary]**
  ([example](https://www.sporcle.com/games/Moai/dex/results)).

**Words With Friends 2**
- Start with "Pick My Match" (random), "Solo Challenge" (computer opponents) or "Create Game"; when it's your turn the
  game moves to the "Your move" tab and you get a push — [Zynga help](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/10538-how-do-i-start-a-game).

**Ludo King (India) and a web Ludo**
- Ludo King: Play With Friends → board, colour, entry coins (minimum 100) → Create Room; the room code sits at the top
  with a WhatsApp icon under it that sends selected friends "a message containing the code"; the friend opens the app →
  Play With Friends → Join → types the code — [Candid.Technology](https://candid.technology/how-to-play-ludo-king-whatsapp-friends/).
  The friend therefore needs the app installed (my reading of the steps).
- Gamezop's browser "Ludo With Friends": a Room ID or invite link, friends join "directly in your browser with no
  downloads or app store visits" — [Gamezop](https://www.gamezop.com/en/game/ludo-with-friends/SkhljT2fdgb).

**Apple's Games app Challenges (iOS 26, 2025)** — the newest mainstream "beat my score" feature
- Score-based competitions built on a game's leaderboard, meant for "a smaller group of friends"; you invite friends or
  contacts, then "rally a group, crown a winner, and rematch"; invite links and party codes go through any messaging app —
  [Apple Newsroom](https://www.apple.com/newsroom/2025/06/introducing-the-apple-games-app-a-personalized-home-for-games/).
- Apple's pitch to developers: "Turn single-player activities into social experiences with friends… see who can win
  before time runs out"; separately, players are notified when a friend beats their score, even if they've deleted the
  game — [Apple Developer](https://developer.apple.com/games-app/index.html).
- Each challenge has a window, for most games one day, three days or a week — [MacRumors](https://www.macrumors.com/guide/ios-26-games-app/).
  Both players need a Game Center account and current software **[summary]** ([App Store](https://apps.apple.com/app/id6744464675)).

**LinkedIn Games (Nov 2026)**
- With its ninth game, Sumbreak, LinkedIn says members "will be able to challenge others", and it added **favorites** to
  leaderboards to compare against "chosen connections and rivals" — [Social Media Today, 18 Nov 2026](https://socialmediatoday.com/news/linkedin-adds-ninth-in-stream-game/875119).
  How the challenge works isn't described.

**Meta Instant Games (the platform's own guidance, Messenger and Facebook)**
- Challenge text in one sentence with the number ("I challenge you to beat my score of [score]…"), a square picture with
  the score as the focal point; the receiver taps "Play Now" and the game opens directly; the link carries the
  challenger's name and target score so the game can greet them personally — [Meta: sharing](https://developers.facebook.com/documentation/games/acquire/sharing).
- Land on what was shared (a challenge opens the challenge), greet by the inviter's name ("Your friend Sarah invited
  you"), make friend boards the default ("You are #4 among your friends"), and after a personal best show friends'
  scores with a share and a challenge — [Meta: building social games](https://developers.facebook.com/documentation/games/retain/building-social-games).

**BuzzFeed quizzes, Akinator, 8 Ball Pool, Higher Lower clones:** not covered; the search budget ran out (section 9).
8 Ball Pool's listing only says you can challenge friends **[summary]** ([App Store](https://apps.apple.com/gb/app/id543186831?l=en-gb)).

### The comparison table

| Product | How a challenge is sent | What the receiver sees first | Sign-in? | End-of-game comparison | Rematch |
|---|---|---|---|---|---|
| GeoGuessr challenge | Link from a Pro member | The same rounds (score display before play not documented) | Unclear; possibly a free account **[summary]** | Shared leaderboard of everyone on that link | Not documented |
| Chess.com Daily | To a username or friend | A notification to accept | Yes, both | The game result | Not covered in help |
| Kahoot assigned | Link or PIN, with a deadline | The quiz, after a nickname | No **[summary]** | Host sees reports; player view not documented | Host reassigns |
| Trivia Crack | Username, friend list, or social invite | A match request | Yes (account made on accepting) **[summary]** | Turn-by-turn duel, win/loss | Yes (my knowledge, not re-checked) |
| Sporcle Challenge | From the quiz page to a friend or someone new | The quiz; the challenger's score, or "?" if they haven't played (2015) | Yes, a free account | Win/loss at once; running record | Not documented |
| Words With Friends 2 | Pick My Match, Create Game | The board; it waits in "Your move" | Yes, app | Win/loss | Not documented here |
| Ludo King | Room code through a WhatsApp button | A message with a code; then the app | App needed | Live game | New room |
| Gamezop Ludo (web) | Room ID or invite link | The room in the browser | No download; sign-in not stated | Live game | New room |
| Apple Games Challenges | Friends, contacts, or a link in any messaging app | The challenge; a window of 1 day, 3 days or a week | Game Center | A winner is crowned; alerts when a friend beats you | Yes, "rematch" |
| Meta Instant Games | A post in a Messenger chat | "Play Now"; the game greets you with the challenger's name and target | Facebook account (platform) | Friends' scores after a personal best | Challenge prompt after a high score |
| LinkedIn (Sumbreak) | Announced Nov 2026 | Not described | LinkedIn | Leaderboard favorites | Not described |
| **Skala today [code]** | Link from Challenge after a game (Rush, Rank, World Tour, Fastest Finger, Groups, Real or fake) | A dialog: "A friend challenged you" / "Can you beat {n}?" / topic · level / Play / Not now | No | "You beat your friend's {n}!" / "Your friend got {n}" | "Challenge back" |

Note on the last row: the dialog doesn't name the sender, and the result never returns to the sender, because the link
carries everything and nothing is stored (`src/ui.js` 2414–2437; `Round 27/gaps.md` D4).

---

## 2. Friend and group boards on a shared puzzle

### Takeaway
The big daily-puzzle products all converged on **a small board of people you chose, refreshed daily, no global board**,
reached through an invite link. NYT caps it at 100 friends; LinkedIn shows only connections who opted in and now lets you
pin rivals; Puzzmo puts friends above global and seeds every board with staff accounts. None of them publishes the effect
on return or sharing beyond general engagement claims.

- **NYT Games Friends tab:** boards for the Mini, Spelling Bee, Wordle and Connections (not Strands); "Manage Friends"
  at the bottom → "Invite a friend" sends a link the friend accepts or declines; up to 100 including you; it tracks the
  Mini's time, Spelling Bee's status, Wordle's guesses and Connections' matches; "There are currently no global
  leaderboards" — [NYT help](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/360052273251-The-New-York-Times-Games-app).
  Before April 2025 it was the Mini only, with 25 friends **[summary]** ([App Store](https://apps.apple.com/us/app/nyt-games-word-games-sudoku/id307569751?uo=4)).
  From 8 May 2025 you could add a few celebrities (Laufey, Lola Tung and others) **[reader]** ([Gear Diary](https://geardiary.com/2025/05/01/new-york-times-games-app/)).
  NYT's product manager said it was pleased with engagement on the Friends tab, no figures **[summary]** ([AOL/Variety](https://www.aol.com/nyt-games-feature-let-fans-130334090.html)).
- **LinkedIn Games:** "[number] Connections have played today" on each game's page, a tap shows who; scores stay private
  unless you opt into the connections board or share — [LinkedIn help](https://www.linkedin.com/help/linkedin/answer/a6284860);
  favorites added Nov 2026 (above); "billions" of puzzles solved since May 2024 **[company]** ([Social Media Today](https://socialmediatoday.com/news/linkedin-adds-ninth-in-stream-game/875119)).
- **Puzzmo (Feb 2026), new details beyond Round 21:** staff accounts are followed by everyone, are "rarely the best at
  the games", and can be unfollowed; a private profile must approve followers; "six figures" of puzzles a day **[reader]**
  ([Puzzmo blog](https://hn.jakechampion.name/reader/https://blog.puzzmo.com/posts/2026/02/06/follows-not-friends)).
- **Wordle in group chats:** Twitter counted 23.5 million tweets sharing English Wordle scores from 2.1 million accounts
  after the share button (16 Dec 2021), an average shared score of 4.1, and over a quarter of India's scores posted
  between midnight and 1 am **[summary]** ([MarkTechPost on Twitter's case study](https://www.marktechpost.com/2022/05/10/a-wordle-case-study-to-better-understand-twitter-interactions/?noamp=mobile)).
  Group texts were "begun or taken over" by daily scores **[summary]** ([Axios](https://www.axios.com/2022/12/24/wordle-pop-culture-2022)).
- **Duolingo:** its leaderboards rank randomly chosen learners, not friends; friends live in the streak drawer, the
  Friends Quest card, the feed and the profile — [Duolingo blog](https://blog.duolingo.com/friends-social-features/).
  Adding badges raised friends added by 116% (and daily users 2.4%) **[company]** ([First Round Review](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker)).
- **Strava clubs (the "group board" outside games):** anyone can create a public or invite-only club; inviting through
  Strava needs mutual follows, otherwise you paste the club link; the club page has a weekly leaderboard (by distance,
  or by time for mixed sports) that resets Sunday 11:59 pm, a "Last Week" view as the only history, a three-person
  podium, an activity feed and discussions; the app shows the top 10, the website the top 100 — [Strava help](https://support.strava.com/hc/en-us/articles/216918347-Clubs-on-Strava).
  No published effect on activity was found.
- **Apple's Games app:** Home shows "Friends Are Playing" and "Friend Suggestions"; a leaderboard alert tells you when a
  friend beats you — [MacRumors](https://www.macrumors.com/guide/ios-26-games-app/), [Apple Developer](https://developer.apple.com/games-app/index.html).

**How groups form, in one line each:** NYT, Kahoot, GeoGuessr, Puzzmo clubs: a link. Strava, Duolingo, Apple: contacts
sync and suggestions. LinkedIn: the network you already have. Wordle: an existing group chat, with the game doing nothing.

---

## 3. India: how games spread on WhatsApp

### Takeaway
India's trivia and casual hits spread through **codes and links pushed into WhatsApp**, very often **paid for with an
in-game reward** (extra lives, rejoining, coins). Forwarded content that travels far in Indian WhatsApp groups is mostly
**video and pictures; links are 2%**. So the picture is the vehicle and the link rides along.

- **Loco (live trivia, 2018):** about 10,000 downloads a day and 30,000 playing at once in Feb 2018, with "over 80
  percent" of users arriving through referrals; you invite friends with a referral code and earn lives when they sign up
  **[summary, company]** ([YourStory](https://yourstory.com/2018/02/appfriday-meet-loco-indias-first-live-quiz-app-lets-earn-learn)).
  13 million downloads by Nov 2018 **[summary, company]** ([Loco blog](https://medium.com/loco-blog/how-1-crore-indians-got-hooked-to-the-future-of-tv-1ef1c17c740d)).
- **Qureka:** an eliminated player could rejoin by sending an invite code by Facebook, WhatsApp or email (2018); 4 million
  downloads in 10 months with no marketing spend (2019) **[summary, company]** ([YourStory 2018](https://yourstory.com/2018/06/5-live-trivia-apps-indias-internet-universe-hooked),
  [YourStory 2019](https://yourstory.com/2019/01/quiz-app-qureka-big-winnings/)).
- **Ludo King:** the WhatsApp button under the room code (section 1); 80% of installs from India **[summary]**
  ([PocketGamer.biz](https://www.pocketgamer.biz/interview/67033/how-a-small-indian-studio-got-10-million-daus/)); servers
  crashed after the 10 pm Ramayan rebroadcast during lockdown **[summary]** ([The Quint](https://www.thequint.com/entertainment/ludo-king-app-founder-vikash-jaiswal-huge-spike-lockdown-after-ramayan-tv-episode)).
  Still nothing documents WhatsApp's share of its growth (same gap as the earlier report).
- **What travels in Indian WhatsApp groups (2023 study):** 53,389 messages from 164 private groups; of 604 "forwarded
  many times" messages (five or more hops), more than half were videos (videos were 3% of all messages), images 32%,
  text 12%, links 2% — [arXiv 2407.08172](https://arxiv.org/html/2407.08172v1). A data-donation study finds big cascades
  come from repeated forwarding inside groups (depth), not from reaching many groups at once **[summary]**
  ([NSF repository](https://par.nsf.gov/servlets/purl/10526762)). Since 2022 a message labelled "forwarded" can go to one
  group at a time **[summary]** (same search).
- **Forward fatigue:** in a 2018 rural survey, 36% only read forwards and 25% read and forwarded, and about 40% got more
  than 10 forwards a day **[summary]** ([Statista](https://statista.com/statistics/961437/india-forwarding-messages-via-whatsapp-in-rural-areas));
  family groups described as "wading through an endless stream of forwards" **[summary]** ([BuzzFeed News](https://www.buzzfeednews.com/article/pranavdixit/older-indians-drive-millennials-crazy-on-whatsapp-this-is)).
- **Wordle in India:** 96% of India's Wordle conversation on Twitter happened in January 2022, growing 48% a day —
  [Tribune India, 14 Jan 2022](https://www.tribuneindia.com/news/entertainment/obsession-around-a-word-guessing-game-wordle-gravitating-internet-361234);
  a Chennai family played it after a cousin posted it in the family WhatsApp group **[summary]** (Times of India, via the same search).
- **What makes a preview get tapped:** no study of messaging apps exists that I could find. Feed studies are mixed: on
  Facebook (2013) big-image links got 5.55% clicks against 3.29% for small thumbnails, small sample **[summary]**
  ([TNW](https://thenextweb.com/news/study-facebooks-new-link-image-format-helps-improve-sharing-and-engagement)); on
  promoted tweets a bare link (0.17%) beat a preview card (0.15%) **[summary]** ([Hootsuite](https://blog.hootsuite.com/experiment-promoted-tweets)).
- **Links versus screenshots:** no recent Indian data found (section 9).

---

## 4. The landing for someone who taps a shared link

### Takeaway
Every number points the same way: **let them play first, ask later, and ask softly**. Moving sign-up later is one of the
few changes with a published double-digit effect.

- **Duolingo:** moving the sign-up screen "back a few steps" gave about **20% more daily users**; soft walls with a
  "Later" button (replacing a red "Discard my progress") plus a hard wall after several lessons added **8.2%**; hard
  walls without soft walls first "perform significantly worse" **[company]** — [First Round Review](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker).
- **Forced registration (Swrve, 2016):** an app that made people register after a short tour saw **14%** do it; removing
  the gate and pitching sign-up through tips raised it to **26%**; a discount for registering, 44% **[company]** —
  [MMA / Swrve](https://mmaglobal.com/es/articles/how-not-lose-25-your-users-one-moment).
- **Nielsen Norman Group:** a login wall is justified only in "rare cases"; most people leave — [NN/g](https://www.nngroup.com/videos/login-walls/).
- **Play before install (Google Play Instant):** Galaxy Attack's "Try Now" raised installs **15%** (Germany almost 30%),
  and players who tried first spent **36%** more time playing, with better day-1 and day-7 return **[company]** —
  [Android Developers](https://developer.android.com/stories/instant-apps/galaxy-attack). Others report +16% store
  interaction (InnoGames) and 3× conversion (Panzerdog) **[summary, company]** ([Think with Google](https://www.thinkwithgoogle.com/intl/en-cee/marketing-strategies/app-and-mobile/innogames-attracts-new-players-and-boosts-conversions-google-play-instant),
  [Android Developers](https://developer.android.com/stories/games/panzerdog)).
- **People who arrive through a friend stay longer:** in SEGA's Sonic Forces: Speed Battle, 40,000+ invited players had
  **43%** longer lifetime retention and **87%** more sessions, and were **3×** more likely to invite others themselves
  **[company]** — [Game Developer](https://gamedeveloper.com/business/player-engagement-for-viral-acquisition-study-by-getsocial-and-sega-hardlight).
  Across GetSocial's clients (60 million players, 2018): up to **67%** higher retention and 63% more lifetime sessions
  **[company]** — [PocketGamer.biz](http://www.pocketgamer.biz/mobile-gamers-referred-through-social-recommendation-have-up-to-67-higher-retention/).
- **What the first seconds show (from the guidance above, not from a test):** the inviter's name, the exact score to
  beat, and one button that starts the same content (Meta); a window and a winner (Apple); nothing to type (Kahoot's
  generated nicknames, Gamezop's no-download room).
- **Turning a receiver into a returner, as the products do it:** after the first game, a skippable ask to save progress
  (Duolingo's soft walls); an alert when a friend beats your score (Apple); "N connections played today" the next time
  (LinkedIn); a challenge prompt after a personal best (Meta); and the invitee becoming an inviter (GetSocial's 3×).

---

## 5. Psychology: comparison, why people share scores, when it backfires

### Takeaway
Comparison motivates most when **the group is small, the rival is close in score, and you're near a visible line** (first,
last, a threshold). Huge boards dilute it; being outdone by a close friend in something you care about can sting; and a
board that ranks everyone publicly has been seen to lower motivation in a classroom.

**Small groups and near rivals**
- **The N-effect:** students told they were racing 10 people finished an easy timed quiz faster (28.95 s) than those told
  100 (33.15 s), with the same odds of winning; across US states, more test-takers per venue went with lower SAT scores
  (r = −.68); rivals ranked 3 and 4 behave more competitively than rivals ranked 103 and 104; social comparison carries
  the effect — [Garcia and Tor 2009](https://public.websites.umich.edu/~smgarcia/pubs/n-effect.pdf).
- **Rank and effort are U-shaped:** in groups of 17, people worked hardest after being ranked first or last; first-ranked
  raised effort about 21% against the average, middle-ranked cut it about 11%; private and public rank made no
  significant difference **[summary]** — [Gill, Kissová, Lee and Prowse 2018](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2017.2907),
  [Oxford](https://www.ox.ac.uk/node/214079).
- **Last-place aversion:** people take risks to get out of last place that they refuse elsewhere in the ranking
  **[summary]** — [Kuziemko et al. 2014](https://www.nber.org/papers/w17234); a 2025 replication failed with the original
  design but found it with ranks held fixed **[summary]** — [Experimental Economics](https://www.cambridge.org/core/journals/experimental-economics/article/last-word-not-yet-spoken-a-reinvestigation-of-last-place-aversion-with-aversion-to-rank-reversals/7F4412BD977C14F642ABFFE47DAB6511).

**Upward and downward comparison among friends**
- **Exercise is contagious among friends:** 1.1 million runners over five years; "Less active runners influence more
  active runners, but not the reverse"; both men and women influence men, only women influence women —
  [MIT IDSS on Aral and Nicolaides 2017](https://idss.mit.edu/how-exercise-is-contagious-in-social-networks). Aral is
  also quoted as saying comparisons with people better than us are more powerful, and runners responded most to friends
  slightly ahead or slightly behind **[summary]** ([MIT IDE brief](https://ide.mit.edu/wp-content/uploads/2017/07/IDE-Research-Brief_0617_0.pdf?x19295)).
  The two statements pull in different directions; the safe reading is that a friend **close** to your score moves you.
- **Close friends in a domain you care about:** being outperformed by someone close hurts more than by a stranger when
  the domain matters to you; in a domain you don't care about, a friend's success reflects well on you **[summary]** —
  [Tesser's self-evaluation maintenance model](https://www.wikipedia.org/wiki/Self-evaluation_maintenance_model),
  [SAGE encyclopedia](https://sk.sagepub.com/ency/edvol/embed/humanrelationships/chpt/selfevaluation-maintenance-model).

**Why people share scores**
- Wordle commentary names social comparison, belonging to a shared daily ritual, and showing off without spoilers
  **[summary]** — [University of Florida](https://news.ufl.edu/2022/01/why-we-wordle/), [UNLV](https://www.unlv.edu/news/article/word-wordle).
  Shared Wordle results skew good (average 4.1) **[summary]** (Twitter, section 2); people likely post better scores but
  many still post failures — [Brandwatch](https://www.brandwatch.com/email/brandwatch-bulletin-0108-wordle/) (cited in Round 21).
- Meta's guidance on when: personal bests, first-time feats, beating a friend, ranking on a board, right after the peak —
  [Meta](https://developers.facebook.com/documentation/games/acquire/sharing).
- Test results that feel like part of who you are get shared; results people dislike repel them **[summary]**
  (Wu, Cutright and Fitzsimons 2011, via [JSTOR Daily](https://daily.jstor.org/what-do-personality-quizzes-really-tell-you)).

**When it backfires**
- **Envy from watching:** among 584 Facebook users, passive following raised envy, and envy lowered life satisfaction
  (fully mediated) — [Krasnova et al. 2013](https://aisel.aisnet.org/wi2013/92/).
- **A class leaderboard:** over a 16-week course, 71 students with a leaderboard and badges showed falling motivation,
  satisfaction and empowerment, and lower final exam scores, than a plain course; the authors suspect social comparison
  **[summary]** — [Hanus and Fox 2015](https://dblp.org/rec/journals/ce/HanusF15).
- **Big boards dilute** (N-effect) and **last place stings** (above).

---

## 6. What a Friends tab contains when the social act is comparing scores

### Concrete layouts from real apps

| App | Order on screen (top to bottom) | Source |
|---|---|---|
| **NYT Games** (Friends tab) | Boards for the Mini, Spelling Bee, Wordle, Connections; "Manage Friends" at the bottom → "Invite a friend" | [NYT help](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/360052273251-The-New-York-Times-Games-app) |
| **Apple Games** (Play Together tab) | Games your friends are playing → suggested multiplayer games → Challenges; Home carries "Friends Are Playing" and "Friend Suggestions" | [MacRumors](https://www.macrumors.com/guide/ios-26-games-app/) |
| **LinkedIn Games** (per game page) | "[number] Connections have played today" (tap for names) → connections board (opt-in, with favorites) → company/school boards | [LinkedIn help](https://www.linkedin.com/help/linkedin/answer/a6284860), Round 21 |
| **Duolingo** (spread over the app) | Streak drawer with PERSONAL / FRIENDS tabs: friend streaks, pending requests, nudge; Friends Quest card; feed of friends' milestones with a high-five; Add friends and contact sync on the profile | [Duolingo blog](https://blog.duolingo.com/friends-social-features/) |
| **Words With Friends 2** | Games list with a "Your move" tab; Friends List icon top right for Pick My Match / Solo Challenge | [Zynga help](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/10538-how-do-i-start-a-game) |
| **Chess.com** | "Play a Friend" among Popular Features on home; Daily games list with open challenges below (Round 21) | [Chess.com help](https://support.chess.com/en/articles/8588467-how-do-i-play-a-friend) |
| **Strava club** | Weekly leaderboard (This Week / Last Week) → podium → recent activity → discussions | [Strava help](https://support.strava.com/hc/en-us/articles/216918347-Clubs-on-Strava) |
| **Meta's recommended end screen** | Your result → friends' standing ("You are #4 among your friends") → "2 of your friends played today" → share and challenge beside Play Again | [Meta](https://developers.facebook.com/documentation/games/retain/building-social-games) |

The common order, where an app has all the parts: **(1) what's waiting for you** (your move, a challenge, a nudge) →
**(2) today's results among friends** → **(3) a way to challenge or invite** → **(4) the people list / management**, which
sits last (NYT puts "Manage Friends" at the very bottom).

### Empty states: what a player with no friends sees

| Pattern | Who | What it looks like |
|---|---|---|
| **Blank slots with an invite** | Duolingo | An "Invite a friend" slot in the streak drawer; a blank avatar under "Choose your next partner!" on the Friends Quest chest ([Duolingo blog](https://blog.duolingo.com/friends-social-features/)) |
| **Pre-filled people** | Puzzmo | Staff accounts on everyone's boards, "rarely the best", unfollowable ([Puzzmo blog](https://hn.jakechampion.name/reader/https://blog.puzzmo.com/posts/2026/02/06/follows-not-friends)) **[reader]** |
| **Suggestions from contacts** | Strava, Apple | "Find Friends" with Contacts and Suggested Follows tabs, dismissals hidden for 28 days **[summary]** ([Strava help](https://support.strava.com/en-us/articles/15402047-how-does-strava-use-my-synced-contacts-and-connections)); Apple's "Friend Suggestions" on Home ([MacRumors](https://www.macrumors.com/guide/ios-26-games-app/)) |
| **Hide the board until there's a crowd** | LinkedIn | The connections board shows only when enough connections play (Round 21) |
| **Fall back to everyone** | Chess.com, Puzzmo | A global board with a friends filter; friends above global ([Chess.com help](https://support.chess.com/en/articles/8705280-what-are-leaderboards)) **[summary]** |
| **Nothing** | **Skala today [code]** | The "Your friends" section is hidden when the list is empty (`src/friends.js` 360) |

---

## 7. Numbers

| Number | What it is | Source |
|---|---|---|
| ~20% more daily users; then +8.2% | Duolingo moving sign-up later; then soft + hard walls | [First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) **[company]** |
| 14% → 26% → 44% | Registration under a forced wall → gate removed → discount | [MMA / Swrve](https://mmaglobal.com/es/articles/how-not-lose-25-your-users-one-moment) **[company]** |
| +15% installs; +36% time played | Play-before-install (Galaxy Attack) | [Android Developers](https://developer.android.com/stories/instant-apps/galaxy-attack) **[company]** |
| +43% retention; +87% sessions; 3× more inviting | Players who came by a friend's invite (Sonic Forces: Speed Battle) | [Game Developer](https://gamedeveloper.com/business/player-engagement-for-viral-acquisition-study-by-getsocial-and-sega-hardlight) **[company]** |
| Up to +67% retention | Referred players across 60M players, 2018 | [PocketGamer.biz](http://www.pocketgamer.biz/mobile-gamers-referred-through-social-recommendation-have-up-to-67-higher-retention/) **[company]** |
| 80%+ | Loco users arriving through referrals (paid in lives), Feb 2018 | [YourStory](https://yourstory.com/2018/02/appfriday-meet-loco-indias-first-live-quiz-app-lets-earn-learn) **[summary, company]** |
| 23.5M tweets / 2.1M accounts | Wordle score shares after the share button (about 11 per sharing account) | [MarkTechPost on Twitter](https://www.marktechpost.com/2022/05/10/a-wordle-case-study-to-better-understand-twitter-interactions/?noamp=mobile) **[summary]** |
| 2% | Links among widely forwarded messages in Indian WhatsApp groups (videos >50%, images 32%) | [arXiv](https://arxiv.org/html/2407.08172v1) |
| +116% friends added | Duolingo adding badges | [First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) **[company]** |
| 10 vs 100 rivals: 28.95 s vs 33.15 s | The N-effect quiz | [Garcia and Tor](https://public.websites.umich.edu/~smgarcia/pubs/n-effect.pdf) |
| +21% (first) / −11% (middle) | Effort after rank feedback | [Gill et al.](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2017.2907) **[summary]** |
| 100 | NYT friends board cap, including you | [NYT help](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/360052273251-The-New-York-Times-Games-app) |
| None public | Challenge acceptance rates; share rates per game; K-factor for a trivia game | Meta defines the metrics (invite open rate; invite conversion = openers who play one session) but gives no benchmarks ([Meta invites](https://developers.facebook.com/documentation/games/acquire/invites), [Meta sharing](https://developers.facebook.com/documentation/games/acquire/sharing)) |

Skala's own baseline (Round 20 recount, 13 Nov): 20 players, 4 shares, K 0.05 (`Round 21/viral_2026.md`).

---

## 8. What this means for Skala (inference)

Skala already has most of the loop (`src/ui.js` 2414–2437, `src/more.js` 207 and 498, `src/friends.js` 351–395 [code]):
a challenge link with the score to beat, one tap to Play, no sign-in, a verdict at the end, "Challenge back", friend
chips with a record from rooms, "Played today" / Nudge. What the evidence says is missing is mostly **information that
already exists flowing to the other person**, not new play.

### A. Fits his rules (comparing scores on the same game; familiar; no new modes)

1. **Name the sender on the landing.** "Riya challenged you · Can you beat 14?" instead of "A friend challenged you",
   when the sender typed a name (the name box already exists, `fname`). Meta's guidance and Apple both greet with the
   person; a name is what makes it personal. Cheap: one field in the link.
2. **Send the result back to the sender.** When the receiver finishes, the sender sees "Riya got 12 on your Rivers
   challenge · you 14" in Friends ("Waiting for you" / "Results are in") and the running record counts it (Round 27's
   D4). Sporcle, Apple ("notified when a friend beats your score"), GeoGuessr and every account challenge close the loop;
   Skala's links don't, so a sender never learns whether anyone took the dare. Needs a small server row per challenge.
   Keep it one-to-one: a list of everyone who opened one link is close to his "no" on WhatsApp-group boards (see B).
3. **Show friends' scores on today's puzzle, after you've played.** Replace "Played today" on each friend chip with their
   result ("6/8") once you've finished today's; before that, "Played" only, so nothing is spoiled (NYT tracks exactly this
   per game; LinkedIn's "played today"; Meta's "2 of your friends played today"). This fits Round 28's order: it changes
   the friend list, not the layout. Word it kindly (Round 9): no "last", show your row among the few nearest.
4. **Keep boards small and close.** Show the handful of friends around your score, not a long ranking (N-effect: 10
   beats 100; rivals at 3 and 4 compete, 103 and 104 don't; near-peers move runners). LinkedIn's Nov 2026 **favorites**
   (pin the rivals you care about) is a familiar, low-cost version.
5. **Give the empty Friends tab one real thing to do.** Today the section disappears. Duolingo's pattern, made concrete:
   one row with an empty avatar and "Challenge a friend: Rivers · 14" (your best recent score) and a Share button. That
   is an invitation with a number in it, which Meta says beats a generic invite. No text about how it works.
6. **"Waiting for you" first.** Challenges received but not yet played belong at the top, in Round 28's existing "Your
   turn" block (Words With Friends' "Your move", Trivia Crack's lists). Same order he picked; one more kind of row.
7. **After the first finished game from a link, a soft save ask.** "Keep your streak · Continue with Google" with a
   "Later" button, never before play and never a hard wall (Duolingo +20% then +8.2%; Swrve's 14%; NN/g). Only if Google
   sign-in is switched on (`Round 27/gaps.md` E1).
8. **Keep the picture as the vehicle in India.** Widely forwarded WhatsApp messages are video and pictures, links 2%.
   The share picture with the address on it (Round 21) is right; the challenge picture should carry the name and the
   score to beat. Already mostly built; protect it.
9. **Don't pay for invites.** Loco's 80% came from extra lives for referrals and Qureka let you rejoin for an invite;
   both clash with his no-lifelines ruling and the Lapse lesson in the earlier report.

### B. Would touch "no new play-together modes" or a 26 Nov "no" — ask him first

| Idea | Precedent | Which ruling it touches |
|---|---|---|
| A results list for each challenge link (everyone who played it, GeoGuessr-style) | GeoGuessr challenge leaderboard; Kahoot assignments | Close to "boards for WhatsApp groups" (his no) |
| A timed group challenge: pick a topic, friends have a day / three days / a week, a winner is crowned, rematch | Apple Games Challenges | A new competitive format; close to "friends' week in Rush" (his no) |
| Race the sender's ghost inside a challenge | Kahoot ghost mode (Round 27) | Changes how a challenge plays; arguably a new mode |
| Turn-based friend match over several days | Quizduell, Trivia Crack (Round 27 #1) | A new play-together mode |
| A house account on every empty board | Puzzmo staff follows | Not a mode, but a mechanism he hasn't seen; mockup first |
| Tournaments | Meta Instant Games | His "no" on live tournaments |

**My order if he wants two to try first:** 2 (result goes back to the sender) and 3 (friends' scores on today's puzzle,
after you play). Both are "comparing scores on the same game", both use data Skala already has or nearly has, and both
are what every product above does that Skala's links don't.

---

## 9. Gaps

- **The web search budget ran out** (200 searches, shared with other agents) before: BuzzFeed quiz sharing, Akinator,
  8 Ball Pool, Higher Lower clones, MPL / WinZO / Dream11 referral data, the self-promotion study (Scopelliti et al. 2015,
  that braggers overrate how others react), research on relative (nearby-ranks) leaderboards, and recent Indian data on
  screenshots versus links. Those are not in this file.
- **Refused automated reads:** Kahoot's help centre, YourStory (Loco, Qureka figures are summaries), Twitter's own
  Wordle post (figures via MarkTechPost), the Nature paper behind Aral and Nicolaides, the Hanus and Fox and Gill papers
  (summaries only).
- **Not found anywhere:** a public challenge-acceptance rate, a per-game share rate, a K-factor for any trivia game, any
  measured effect of a Friends-tab layout, any study of what makes a WhatsApp link preview get tapped, and WhatsApp's
  share of Ludo King's growth.
- **Not confirmed:** what GeoGuessr's challenge receiver sees before playing and whether a free account is needed; what
  NYT's Friends tab shows with no friends; the player-side end screen of a Kahoot assignment; how LinkedIn's Sumbreak
  challenge works.
- Most product numbers are company claims from showcase pages (Google, GetSocial, Swrve, Duolingo); none is independent.
