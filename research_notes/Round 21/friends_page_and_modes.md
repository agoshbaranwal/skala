# Round 21 research: a Friends tab that feels like a game, and getting players to try the other mode

Written 14 Nov 2026 for Skala (worktree `rankup-viral`). Web search and page reading only; no browser was opened.

Evidence labels:
- No label: I read the cited page itself.
- **(summary)**: the claim came from a search tool's summary of the page; the page itself was blocked (403) or not opened. Weaker.
- **(company)**: a number the company reports about itself, with no independent check.
- **(my knowledge)**: a visual detail I know from the product but did not re-check this session. Treat as a lead, not a fact.
- Everything under "Inferences" and "Concepts" / "Ideas" is my reasoning.
- All quotes from sources are paraphrased; nothing is copied at length.

What could not be seen: Mobbin and Page Flows are behind a login and did not come up in search. App Store pages fetched (GamePigeon, Heads Up!) returned blank screenshot slots, so no captions. Fast Company, Axios, Creative Review (Jonathan Knight interview), Gear Diary (NYT social makeover), Fortnite's news page and the Puzzmo blog's own domain all refused the reader (403); Puzzmo was read through a mirror and a staging copy of its blog.

## What Skala's Friends tab is today (read from the code, so the concepts start from the real thing)

`src/more.js` `App.prototype.friends` builds, top to bottom: a "Friends" title; a wide "Play together" card (subtitle "Classic, Rush", a Start arrow); your open rooms (`myRooms`); "Your friends" (`friendsList` in `src/friends.js`: up to 12 rows of avatar, name, a won/lost record, then either "Played today" or a "Nudge" button that shares today's puzzle); three cards with drawings (Blind rank, How well do you know me?, Call it), each with a one-line description and "Start"; then your party games (`partyMine`). Every row is the same shape: picture left, words, arrow right. That is the "settings list" look.

Data that already exists and a new design can use: who played today's puzzle, a won/lost record per friend, rooms in progress, Call it closing times and results, Blind rank boards, Know me scores. The streak already counts any finished game, Classic or Rush ("Any finished game keeps it", `src/more.js` line 413).

Rulings any concept must respect (from ROUND9–ROUND20): today's comparison never says something unkind (Round 9); Call it events never show strangers' names or calls (Round 19); pass-the-phone is gone everywhere (Round 19); Rush sits above Classic and new players start on Rush, after that the way they last picked (Round 20); medals are for Classic games only (`src/ui.js` line 2835); colour follows difficulty (Round 11); light by default. From his memory files: no tutorial text a normal person doesn't need, and never explain how the game works.

---

# TOPIC 1: How games make the "play with friends" place feel like part of the game

## Takeaway

The social places that feel like games do one of five things: they put **people on a stage** (a lobby where friends appear as characters and you see them arrive), they show **the games as objects** you pick up (boxes, decks, a grid of game icons), they make **the invitation itself an object** that travels into a chat (a game bubble, a battle card, a room code), they show **turn and rivalry status** (your move / their move, a running record), or they wrap a daily solo game in **ambient company** (a friends' board, a shared streak, a group). The ones that read like menus are the ones that list features. Two hard lessons recur: most players have **no friends in the app**, so the empty state is the normal state (Puzzmo moved from friends to follows for exactly this reason; Duolingo reports only 57% have at least one friend), and the social moment works best **at the emotional peak right after a game**, not on a separate page below the fold (Jen Foley's LinkedIn critique).

## Product by product

### Pattern family 1: the lobby (people on a stage, live presence)

**Kahoot! (join and host)**
- Layout: the join screen is a PIN field with a number pad, with a switch to scan a QR code instead; then a nickname. The lobby shows the quiz, a grid of player avatars and names, and a countdown; the host starts the game. After rounds, a leaderboard with your row highlighted, then a podium of three. Avatars are animal and character figures you can dress up. — [ScreensDesign: Kahoot! screens](https://screensdesign.com/apps/kahoot-play-create-quizzes/?vs=97291); join steps from [Kahoot! support](https://support.kahoot.com/hc/en-us/articles/115016109368-How-to-join-games-in-Kahoot-app)
- Q3 2026: the EDU host toolbar moved to the top and the PIN and QR code are shown large so people get in fast — [Kahoot! EDU newsletter Q3 2026](https://support.kahoot.com/hc/en-us/articles/37500117906589-Kahoot-EDU-Quarterly-Newsletter-Q3-2026) **(summary)**
- Game feel: lobby music is a host setting and changes for holidays; fans note several tracks use a ticking clock to hurry players — [Kahoot! live game settings](https://support.kahoot.com/hc/articles/115016055107) **(summary)**, [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/Kahoot) **(summary)**. A teacher's column remembers the lobby moment as the music, the four colours and names popping onto the shared screen — [The Tenafly Echo](https://thetenaflyecho.com/8326/student-life/the-kulture-behind-kahoot) **(summary)**. Kahoot can hand out a silly two-word name automatically, which also keeps kids anonymous — [Kahoot! blog](https://kahoot.com/blog/2019/03/08/tips-keep-kahoot-nicknames-appropriate/) **(summary)**
- Social outside live games: no dedicated friends screen; study groups have a team card, "Invite members" (copy link, message, email) and group leaderboards — [ScreensDesign](https://screensdesign.com/apps/kahoot-play-create-quizzes/?vs=97291)

**Among Us (lobby)**
- Layout: the lobby is a walkable room (a copy of the Polus dropship). You spawn there, walk around with everyone else, change cosmetics at a crate, and only the host can change settings at a laptop and start — [Among Us Wiki](https://among-us.fandom.com/wiki/File:Black_lobby.png) **(summary)**
- Game feel: the waiting room is itself playable space; your friends are visible characters moving in it. Downside players complain about: a full lobby waiting on a host who doesn't start — [itch.io forum](https://itch.io/post/2118854) **(summary)**

**Fortnite (party lobby)**
- Layout: the Play tab shows every party member's current character standing together, can emote, and logs who joined or left — [Fortnite Wiki](https://fortnite.fandom.com/wiki/File:Winterfest_2021_-_Lobby_Background_-_Fortnite.png) **(summary)**. Epic's own creator docs describe the squad view as one player-info block repeated in a row or column — [Epic: custom squad view](https://dev.epicgames.com/documentation/en-us/fortnite/making-a-custom-squad-view-in-unreal-editor-for-fortnite) **(summary)**
- Game feel: your friends are the hero image of the home screen; joining is seeing them appear beside you.

**Gartic Phone (room)**
- Layout: create a room, pick a preset or custom settings, press "Invite" to copy a link, friends open it, pick a name and one of a set of drawn avatars, host presses Start. Turning moderation on makes a new link and cancels the old one — [Gartic on Medium: customise a match](https://medium.com/gartic/unlocking-gartic-phone-how-to-fully-customize-your-gartic-phone-match-3c3d67f418de) **(summary)**, [Gartic: moderation](https://medium.com/gartic/gartic-phones-moderation-tool-keeping-the-game-fun-and-safe-fce642d4814c) **(summary)**
- Game feel: no account, a link, a face; most guests play on a phone — [Hello Roam guide](https://www.helloroam.com/blog/gartic-phone-how-to-play-all-game-modes-and-hosting-tips) **(summary)**

**Mario Kart Tour (rooms)**
- Layout: the 2020 update let a player create a room with house rules (items, cc), share a room code, and race up to eight friends; team races of four teams of two — [GamesRadar](https://www.gamesradar.com/mario-kart-tour-update-introduces-team-races-and-room-codes-multiplayer-matches-feature), [Pocket Gamer](https://www.pocketgamer.co.uk/mario-kart-tour/mario-kart-tour-multiplayer-update-everything-you-need-to-know-how-to-play-local/) **(summary)**. Friend discovery leaned on fans posting friend codes in comment threads (one guide counted over 23,000) **(summary)**. Whether the service still runs today: not checked.

**Discord Activities**
- Layout: a rocket button beside video and screen share in a voice call opens a shelf of Activities; a friend's running Activity shows a "Join Activity" option when you hover their voice channel; later renamed App Launcher — [Discord blog](https://discord.com/blog/server-activities-games-voice-watch-together) **(summary)**, [Discord support](https://support.discord.com/hc/en-us/articles/12654190110999) **(summary)**
- **Wordle on Discord** is the closest thing to Skala's daily puzzle inside a social space: `/wordle` starts it in a server or DM, the channel shows live updates as someone plays, and there is a daily summary of friends' scores. Same word as NYT; stats don't sync; free — [Discord: Wordle FAQ](https://support-apps.discord.com/hc/en-us/articles/31598005086359-Wordle-FAQ) **(summary)**

### Pattern family 2: the games as objects (a shelf, a box, a grid, a deck)

**Jackbox (the "picker")**
- Layout: each Party Pack opens on a menu Jackbox calls the Picker; you choose a game, the TV shows a room code, everyone joins at jackbox.tv on their phones — [The Cutting Room Floor: Party Pack 10](https://new.tcrf.net/The_Jackbox_Party_Pack_10) **(summary)**
- Game feel: Jackbox's own art post says the Pack 10 picker is a college-style game room where all five games' characters come together in one shared space, designed to feel organic rather than overbearing; one artist calls the picker the mother feeding a litter of five — [Jackbox blog: behind the scenes of PP10 art](https://www.jackboxgames.com/blog/behind-the-scenes-of-pp10-art). The 2024 Megapicker (Steam) is the opposite: a plain, sortable, filterable library, built because players couldn't remember which pack held which game — [Jackbox: Megapicker](https://jackboxgames.com/blog/introducing-the-jackbox-megapicker) **(summary)**
- Lesson: the themed room is for a small set (five); a plain library is for when the set grows large.

**GamePigeon (iMessage)**
- Layout: games live in the Messages app drawer as a grid of game icons; you pick one, it is sent into the chat as a game bubble; the friend taps the bubble to play their turn; nobody has to be online at once; a friend without the app is prompted to get it by tapping — [iGeeksBlog](https://www.igeeksblog.com/how-to-play-imessage-games-on-iphone/) **(summary)**, [Lilach Bullock](https://www.lilachbullock.com/how-to-play-games-on-imessage/) **(summary)**. About 24 games (8-Ball, Cup Pong, Word Hunt, Sea Battle, Chess…) — [App Store](https://apps.apple.com/us/app/id1124197642)
- Game feel: the invitation and the turn are objects in the conversation the friends are already in. iPhone-only.

**Heads Up!**
- Layout: pick a deck from 40+ themed decks (celebrities, movies, accents…), or make your own; extra decks are paid; the round can be filmed and shared — [App Store](https://apps.apple.com/au/app/heads-up/id623592465). A grid of square, brightly coloured deck tiles **(my knowledge)**.
- Game feel: the deck is the unit of choice, and the recorded video is the share object.

**Psych! (Outwit Your Friends)**
- Layout: choose a deck, create a game, share the entry code; friends join with it — [Geeky Hobbies](https://www.geekyhobbies.com/psych-party-game-rules/) **(summary)**. The paid deck "The Truth Comes Out" asks questions *about the people in the room* (what would [Name] be arrested for), and players vote — the same promise as Skala's "How well do you know me" — same source **(summary)**
- Game feel: decks as products; the people playing are the content.

**Spotify Blend (a social "game" with no rules)**
- Layout: any user invites any other; the result is a shared playlist plus "data stories" with the artist that brings you together and a taste match score; Wrapped versions show top shared artists and genre — [Spotify Engineering](https://engineering.atspotify.com/2021/12/a-look-behind-blend-the-personalized-playlist-for-youand-you/). The score is a percentage with a line naming the song that connects you, and it makes a shareable story — [TechCrunch](https://techcrunch.com/?p=2196189) **(summary)**
- Game feel: one number about the two of you, and an argument starter. Users complain when the number drops or differs per side — [Spotify Community](https://community.spotify.com/t5/Content-Questions/My-taste-match-percentages-in-my-blends-recently-dropped/td-p/6169434/highlight/true/page/3) **(summary)**

### Pattern family 3: the invitation as an object

- **Clash Royale friendly battle**: start it from the Social tab or by tapping a friend in clan chat; a Quickplay QR code starts a battle with someone nearby; friendly battles have no trophies at stake and earn no chests — [Clash Royale support](https://support.clashroyale.com/hc/en-us/articles/49484891151259-Friendly-Battles) **(summary)**. 2v2 with a friend: "Play with friend" or "Quick match" — [WePC](https://www.wepc.com/gaming/how-to-play-2v2-in-clash-royale/) **(summary)**. The request appears in clan chat as a card others can tap to accept **(my knowledge)**.
- **Duolingo Friends Quest**: the weekly partner is shown as two avatars in the Quests menu; when you choose a partner, the card is a chest with your picture and one **blank avatar** under "Choose your next partner!" — [Duolingo: friends and social features](https://blog.duolingo.com/friends-social-features/). Pre-written nudges ("welcome to the dream team"), a gift button to send an XP boost, a chest that opens on completion — [Duolingo: Friends Quests](https://blog.duolingo.com/friends-quests/)
- **Puzzmo clubs**: after finishing a game, a button starts a club with a leaderboard for that game; the club page has a shareable invite link that walks a newcomer through signing up, and can post daily to a Slack or Discord channel — [Puzzmo blog: groups to clubs](https://blog-puzzmo-com-staging.vercel.app/posts/2024/07/24/groups-to-clubs)
- **Jackbox / Kahoot / Psych / Mario Kart Tour**: the room code or PIN shown big is the invitation (sources above).
- **Wordle**: the share grid is the invitation, and players invented it (covered in `../What made games go viral/daily_puzzles.md`).

### Pattern family 4: turns and rivalry (your move / their move, a record, versus)

**Trivia Crack (Preguntados)**
- Layout: the main screen lists games waiting for your turn, games waiting for the opponent, and finished games won or lost — [Wikipedia mirror](https://ipfs.aleph.im/ipfs/QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco/wiki/Trivia_Crack.html) **(summary)**. Start a match by searching a username or tapping a friend's profile — [Trivia Crack help](https://triviacrack.help.etermax.com/hc/en-us/articles/360024495354-How-can-I-send-a-game-request-to-a-friend) **(summary)**
- Game feel: the wheel picks the category; you win the game by collecting six characters, one per category; a crown slot lets you choose which character to play for — [Etermax help: how to play](https://help.etermax.com/hc/en-001/articles/40602998652051-How-to-play) **(summary)**. The App Store listing names the wheel Willy; players praise feeling the wheel move; the redesign was called cluttered by one reviewer — [App Store](https://apps.apple.com/gb/app/trivia-crack/id651510680) **(summary)**. Trivia Crack 2 added a real-time Tower Duel where medals are wagered, a solo Daily Challenge, missions and a daily lucky spin, and teams of up to 50 — [Itigic review](https://itigic.com/trivia-crack-2-review-what-it-is-start-playing/). Each in-progress game row shows the opponent's avatar and the characters each side holds **(my knowledge)**.

**Words With Friends**
- Layout: since the 2014 relaunch the game list is a to-do list with games where it is your turn at the top, with big profile photos so you see who is online — [TouchArcade](https://toucharcade.com/2014/10/09/new-words-with-friends/) **(summary)**, [Droid Life](https://www.droid-life.com/2014/10/09/massive-update-rolls-out-to-words-with-friends-brings-revamped-look/) **(summary)**. A "Their Move" section exists (resign from it via More) — [iClarified](https://www.iclarified.com/37371/words-with-friends-7-released-with-new-ios-7-design-improved-performance-and-stability) **(summary)**. Words With Friends 2 (Nov 2017) went more minimal and added Solo Challenge and Lightning Round modes — [Business Insider](https://www.businessinsider.in/a-popular-word-game-app-just-got-a-massive-makeover/articleshow/61564564.cms) **(summary)**

**Chess.com (Play a Friend, daily games)**
- Layout: Play → New Game → Play a Friend, pick a friend or type a username, set options, send; a daily challenge stays open until accepted whether the friend is online or not; the Daily Games list shows ongoing games and, below, your open challenges — [Chess.com support: play a friend](https://support.chess.com/en/articles/8588467-how-do-i-play-a-friend) **(summary)**, [Daily Chess](https://support.chess.com/article/669-how-does-daily-chess-work) **(summary)**. Users say open challenges are hard to find on mobile — [Chess.com forum](https://www.chess.com/forum/view/help-support/open-challenges-on-mobile-app) **(summary)**

**QuizUp (2013–2016, discontinued)**
- Layout: the home held challenges from friends, your favourite topics and friend activity; you challenge a friend to a topic from the Friends screen, or pick a topic and get a random opponent; offline friends get an asynchronous round — [PCWorld](https://www.pcworld.com/article/2104701/you-should-play-quizup.html) **(summary)**, [Cult of Mac](https://www.cultofmac.com/news/trivia-app-quizup-update-social-network) **(summary)**. In play you see only the score, question, answers and each player's name and photo; seven timed rounds with a double-points last round; titles earned every tenth level in a topic sit under your name — [Android Authority](https://www.androidauthority.com/quizup-review-355780/) **(summary)**

**Apple Watch activity competitions (not a game, but a pure versus)**
- A 7-day contest with one friend; up to 600 points a day from your rings, 4,200 a week; the winner gets an award — [iMore](https://www.imore.com/how-activity-competitions-work-watchos-5) **(summary)**. Complaint: the daily cap means a bad start can't be caught up **(summary)**. Jay Blahnik on why Apple built the rings: the design is built around a visual, not numbers, and sharing is meant to be supportive rather than leaderboard-driven — [MobiHealthNews](https://www.mobihealthnews.com/news/jay-blahnik-what-separates-apple-watch-other-fitness-trackers) **(summary)**

**Monopoly GO partners events (co-op on the board)**
- Four partner slots appear on the board; you pick partners (the game suggests some); spinning a partner slice adds progress for both and gives your partner tokens; finishing all four builds pays the main prize — [Scopely help](https://scopely.helpshift.com/hc/en/40-monopoly-go/faq/7318-partners-event/) **(summary)**. Friends sit *inside* the game board as slots.

**Candy Crush (friends on the map)**
- Friends' avatars sit on the saga map at the level they've reached; tap a face to see their progress — [Candy Crush wiki](https://candycrush.fandom.com/wiki/File:20140208_playwithfriends.jpg) **(summary)**. Soda Saga added a Social Hub icon on the map for adding friends and sending lives — [King community](https://community.king.com/en/candy-crush-soda-saga/kb/articles/1984-what-s-social-hub) **(summary)**. One industry writer argues the map made friends feel tacked on and that Toon Blast put teams centre stage instead — [Mobile Free to Play](https://mobilefreetoplay.com/?p=8394) **(summary; the page itself didn't show this)**

**Pokémon GO (friends list)**
- Each row: trainer avatar, nickname, friendship hearts (0 to 4, plus later levels), last active, and a gift icon when a gift waits; friendship rises at most once a day per friend through trades, raids, battles or gifts; gifts can only be opened by the receiver — [iMore](https://www.imore.com/pokemon-go-friendship) **(summary)**, [Serebii](https://serebii.net//pokemongo//friends.shtml) **(summary)**
- Game feel: each friend row carries a level that grows and a present to open — a list that is also a collection.

### Pattern family 5: ambient company around a daily solo game

**NYT Games friends leaderboard (2025)**
- Rolled out from 22 April 2025 over several weeks; one board for Wordle, Connections, Spelling Bee and the Mini (Strands per the App Store); celebrity players were addable until 11 May 2025 — [GamesBeat](https://gamesbeat.com/?p=244824) **(summary)**, [AOL / Variety](https://www.aol.com/nyt-games-feature-let-fans-130334090.html) **(summary)**
- Up to 100 friends including you, added through Manage Friends and an invite link; only people you add appear; no global boards — [NYT help centre](https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/360052273251-The-New-York-Times-Games-app) **(summary)**
- I could not read a description of the board's look (Gear Diary refused the reader).

**LinkedIn Games (Queens, Zip, Pinpoint, Tango…)**
- Each game page says how many of your connections played; a connections leaderboard ranks you among connections by score and time, refreshed daily, shown only when enough connections play, and you can opt out; a separate board ranks schools and companies (US NCAA and India schools; companies over 500 staff) — [LinkedIn help](https://www.linkedin.com/help/linkedin/answer/a6863543) **(summary)**, [Social Media Today](https://www.socialmediatoday.com/news/linkedin-launches-connection-leaderboards-linkedin-games/802785/)
- The post-game page is a stack: result card (two of its three numbers hidden in a carousel on phones), connections board, school board, streak, a cross-sell of other games, then a link to the day's discussion — [Jen Foley, LinkedIn Games Edition](https://jenfoley.substack.com/p/linkedin-games-edition)
- Foley's critique: scores are visible but not social (no light way to react to a friend's fast solve); the conversation sits below the fold at the emotional peak; the stack reflects every team wanting its card unmissable. Her fix: all stats in one row, share at the top, a react button beside each connection's time, merge connections + school + streak into one social card, cross-sell as a single chip row; about four screens of scrolling down to one and a half — same source
- 84% of players return the next day, "millions" daily **(company)** — [Social Media Today](https://www.socialmediatoday.com/news/linkedin-launches-connection-leaderboards-linkedin-games/802785/)

**Puzzmo (Zach Gage, Orta Therox)**
- The original plan made community central; chat underperformed and was removed in December 2024; the February 2025 redesign removed the social tab from phone navigation because players cared more about leaderboards, daily news and profile stats than collaborating — [Puzzmo blog: redesign](https://blog-puzzmo-com-staging.vercel.app/posts/2025/02/06/redesign)
- February 2026, "Follows not friends": friend leaderboards were the goal but most people on Puzzmo have no friends on it; so friend boards now sit above global ones, "friend" became a one-way follow with no request to accept, existing friends became mutual follows, and **staff accounts were added as follows for everyone** so no board starts empty — [Puzzmo blog via reader](https://hn.jakechampion.name/reader/https://blog.puzzmo.com/posts/2026/02/06/follows-not-friends)
- Clubs (July 2024): free to start, leaderboard templates for every game, an invite link, daily posts to Slack/Discord — [Puzzmo blog: clubs](https://blog-puzzmo-com-staging.vercel.app/posts/2024/07/24/groups-to-clubs)

**Duolingo Friend Streak and Friends Quests**
- Friend Streak: share a streak with up to 5 friends; the streak drawer has PERSONAL and FRIENDS tabs, a list of friend streaks, an "Invite a friend" slot and a nudge for friends who haven't done today's lesson — [Duolingo blog](https://blog.duolingo.com/friends-social-features/)
- Design lessons from Duolingo: prototype it rough; launch a complete V1; designed layouts for one to five streaks from the start; the cap of 5 came from retention data; the biggest bottleneck was sending the first invite, so that is where they optimised; it should feel separate from but related to the personal streak; it is social without needing you to do anything with the friend, like studying next to a friend at the library — [Duolingo: product lessons from Friend Streak](https://blog.duolingo.com/product-lessons-friend-streak/)
- Numbers **(company)**: 57% of users have at least one friend; learners with at least one Friend Streak are 22% more likely to complete their daily lesson, rising with each extra streak — same source. Learners who follow friends are 5.6 times more likely to finish their course — [Duolingo: Friends Quests](https://blog.duolingo.com/friends-quests/)
- Friends Quest: weekly, one partner, a random shared goal (XP, perfect lessons), five days, completion counts toward the monthly goal — [Duolingo: Friends Quests](https://blog.duolingo.com/friends-quests/). Nov 2025 reports of empty quest tabs and random partners after an update — [PiunikaWeb](https://piunikaweb.com/2025/11/05/duolingo-friend-quest-bugged/) **(summary)**
- Duolingo's Feb 2026 tab redesign tried four looks (punchy colour headers, soft gradients, modular cards, flat); they found artwork in every header felt forced when it said nothing useful (a Friends header was challenged on whether it served a purpose); Friends and Quests moved from bright-bordered segmented cards to flatter cards with updated avatars and less clutter; the Feed got a prominent "Celebrate" button and visible reaction counts — [Duolingo: core tabs redesign](https://blog.duolingo.com/core-tabs-redesign)

**Wordle-type share groups**
- Students and families form group chats just for posting results, with some trash talk — [The Dartmouth](https://www.thedartmouth.com/article/2022/03/wordle-me-this-how-can-a-mini-game-build-community) **(summary)**, [AARP](https://www.aarp.org/family-relationships/wordle/) **(summary)**. One essayist argues showing up every day matters more than scoring well — [Rubi McGrory](https://rubimcgrory.substack.com/p/wordle-joy) **(summary)**. More in `../What made games go viral/daily_puzzles.md`.

**BeReal**
- One random daily alert, two minutes to post a front-and-back photo; friends' posts stay blurred until you post — [Bothrs: dissecting BeReal](https://www.bothrs.com/story/dissecting-the-app-bereal) **(summary)**, [UX Planet](https://uxplanet.org/the-case-for-bereal-3ec81224a37) **(summary)**. The lock is a strong pull but critics call it a bribe and a retention trap; the dual camera was copied by Instagram, TikTok and Snapchat — [Dazed](https://www.dazeddigital.com/life-culture/article/61166/1/why-did-bereal-fail-social-media-instagram-authenticity) **(summary)**
- Skala parallel: Blind rank and Call it already hide others' answers until you've played or calls close; that is BeReal's lock in a kinder form.

**Heads-up from research on social games in general**
- A DiGRA review of 16 social games argues that the passive presence of friends (a friends bar, a one-line message) doesn't create real social play; it catalogues 30 social features across presence, communication and interaction, with gifting as the common reciprocal act — [DiGRA paper](https://dl.digra.org/index.php/dl/article/download/784/784) **(summary)**
- Google Play Games replaced its Profile tab with a Social section where the Friends tab shows suggestions and invite links — [Android Police](https://www.androidpolice.com/2020/04/03/google-play-games-friend-list-play-with-others-compare-achievements/) **(summary)**

## Inferences (mine)

1. **Design for zero friends first.** Puzzmo, a well-loved daily-puzzle site, found most players have no friends on it. Duolingo, with 57% having at least one friend, is the high end. Skala's live dashboard on 13 Nov showed 20 players and 4 shares (ROUND20.md). A Friends tab that is a list of friends will look dead for almost everyone. The games themselves (and Call it's public events) must carry the page; people are a bonus layer that fills in.
2. **What turns a list into a game is state, not art.** Duolingo's own redesign threw out header art that said nothing. Jackbox's picker works because the games' characters are *there*; Words With Friends works because the top row is *your move*. Every decorative element on a new Friends tab should carry a live fact: who is waiting, what closes when, who played.
3. **The invite is the most important object.** Duolingo's biggest Friend Streak bottleneck was the first invite. GamePigeon, Clash, Puzzmo clubs and Wordle all make the invitation a thing that lives in a chat. Skala already draws an invite picture per link; a new tab should make making one feel like picking up an object, not filling a form.
4. **Friendly means low stakes.** Clash puts no trophies on friendly battles. Skala's friend games are for fun; a record (won/lost) is fine, but anything that reads as a ranking of friends needs the Round 9 kindness rule.
5. **The best place for social is right after a game.** LinkedIn's weakest point is the board below the fold after the peak. The Friends tab is a destination; the end screen is where social gets noticed.

## Four layout concepts for Skala's Friends tab

None of them reuses the home's posters or fanned hand. Each says what it borrows, what sits on the screen, how it behaves with no friends, and its main risk.

### A. The games table (a board of game boxes)
*Borrows from:* Jackbox's picker (all the games' characters together in one room), GamePigeon's grid of games, Heads Up! and Psych! decks, Monopoly GO's partner slots on the board.
The tab is a tabletop seen from slightly above. Five squat game boxes rest on it, two to a row, each with its own lid colour and one drawn object: a stack of tiles (Play together), a face-down pile with one card turned (Blind rank), a hand mirror (Know me), a sealed envelope stamped with a date (Call it), a ballot box (Opinions). Each lid carries a live sticker: "2 waiting for you", "Calls close Sat 18:00", "Riya answered". Friends who are in a game sit as small round faces on that box's edge. Tapping a box lifts the lid (a short spring), and the game starts inside it. *With no friends:* the table is full anyway; the stickers say things like "Premier League: calls close in 3 days". *Risk:* turns into pretty art that says nothing (Duolingo's warning) unless every lid sticker is live; five boxes is the limit (Jackbox needed a plain library once the count grew).

### B. The lobby (your friends on a stage, live status)
*Borrows from:* the Fortnite and Among Us lobbies (friends as characters standing together), Kahoot's names popping onto the screen, Words With Friends' online photos, Duolingo's Friend Streak drawer and blank-avatar "choose your partner" slot, Wordle on Discord's live updates.
The top half is a stage with five seats. Each friend is a big round initial in their colour, standing on a seat, with one status under them: "Played today · 8/10", "Not yet" with a Nudge, "Waiting for you" (gently bouncing), or a live dot for "In a room now". A friend who arrives while you look drops onto their seat. Empty seats show a dotted outline and a plus. Tapping a friend opens their seat: the games you can play with them (Know me about them, a Blind rank rematch, a room). Below the stage, one large "Open a room" button: pressing it moves everyone on the stage into the room. The games sit under that as a short row. *With no friends:* five empty seats and one line, "Your first seat"; possibly a house player to sit beside (Puzzmo's staff follows), but that needs his call. *Risk:* Puzzmo's finding: for most players the stage is empty; a page of empty seats can feel lonely rather than inviting.

### C. Tickets (invitations you tear off, and a pocket of the ones you hold)
*Borrows from:* GamePigeon's game bubble in the chat, Clash Royale's battle card in clan chat, Jackbox/Kahoot/Psych room codes, Spotify Blend's invite, Call it's real fixtures (match tickets).
The top of the tab is a ticket printer: five ticket types in a row as perforated stubs, one per game. Choosing one prints a ticket with the topic, your name and a code; dragging the stub off tears it and opens the share sheet with Skala's existing invite picture as the ticket face. Below is "Your pocket": tickets for you (your move) first, then tickets you sent (stamped as each friend comes in: "3 joined"), then Call it tickets that look like match tickets with the closing date, stamped "Result in" when decided. *With no friends:* the printer is the page; one starter ticket is already printed for today's topic. *Risk:* a ticket is close to a card, and the home already has a fanned hand of cards; tickets must be wide, horizontal, perforated and typographic to read as different. Works best if most of the social life happens in WhatsApp, which is where Skala's links go.

### D. Rivalries (a versus scoreboard per friend)
*Borrows from:* Trivia Crack's and Words With Friends' "your move / their move" lists, Chess.com daily games, Apple Watch's one-on-one weekly competition, Duolingo Friend Streak, NYT's friends board, Pokémon GO's friendship hearts.
Each friend is a scoreboard plate split down the middle: you on the left, them on the right, the running record in big numerals ("4 – 3"), the last game in one line, a small shared flame for days you both played, and one next-move button ("Your move: Blind rank", "Rematch in Rush", "Riya called the Premier League"). Plates with your move sit on top, then their move, then quiet ones. At the very top, a thin strip "Today: 3 of 5 friends played". *With no friends:* one plate with your side filled and the other side a dotted silhouette, "Your first rival". *Risk:* needs real friends to work; a losing record must read kindly (Round 9's rule), and Clash's lesson says friendly games carry no stakes. Uses data Skala already keeps (won/lost record, played today).

*My lean:* with today's numbers (few friends per player), A or C carry the page on their own; B and D are stronger once friends exist. A hybrid that is still one idea: the games table (A) with friends' faces sitting on the boxes they're in, which is B's presence without B's empty stage.

## Gaps (Topic 1)

- No screenshots could be read (Mobbin, Page Flows gated; App Store captions blank). Visual detail for Trivia Crack's game rows, Clash's chat card and Heads Up!'s grid is from my knowledge.
- No measured result was found for any friends-tab layout change, except Duolingo's general claim that its tab redesign raised engagement across tabs, with no figures.
- NYT's leaderboard layout, the Creative Review interview with Jonathan Knight, and Gear Diary's walk-through were unreadable.
- Psych!'s room flow and Heads Up!'s deck picker are from third-party guides.

---

# TOPIC 2: Getting a player of one mode to try the other

## Takeaway

The patterns that last are the ones that **remove the cost of trying** (a streak or progress that counts either mode, a small one-off reward for the first try, a teaser of the other mode right where you already are) and the ones that **make trying a novelty** (a mode of the week). The patterns that drew public backlash are the ones that **make progress depend on a mode the player doesn't like**: Fortnite's 2024 quests that pushed Battle Royale players into LEGO, Festival and Rocket Racing, and Hearthstone's 2024 weekly quests. Both companies retreated by letting more modes count. I found **no public A/B test** of promoting a second mode; the numbers below are adjacent (company claims, a public gate experiment, and policy reversals).

## Patterns, with examples and how respectful each is

### 1. Quests or challenges that need the other mode — *pushy when progress depends on them; acceptable when optional, rerollable, or "any mode" also counts*
- **Duolingo daily quests:** three a day (earn XP, finish lessons, perfect scores…), chests as rewards; an analysis says quests are there to pull learners into different parts of the app; Duolingo says daily quests are tuned for its "time spent learning well" metric — [Duolingo Guides](https://duolingoguides.com/what-is-a-quest-in-duolingo/) **(summary)**, [Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2025/4/14/duolingo-how-the-15b-app-uses-gaming-principles-to-supercharge-dau-growth), [Duolingo: time spent learning well](https://blog.duolingo.com/time-spent-learning-well) **(summary)**. Example set from one month: extend your streak, score 80%+ in 4 lessons, complete your next 5 lessons — a Duolingo blog post, probably [the core tabs redesign](https://blog.duolingo.com/core-tabs-redesign) **(summary; page not confirmed)**
- **Fortnite, Chapter 5 Season 2 (2024):** weekly quests paid 60K XP in total while one Battle Pass level needed 80K, and some quests had to be done in LEGO Fortnite and Rocket Racing; players said they were being forced into modes they called garbage — [Charlie Intel](https://charlieintel.com/fortnite/fortnite-players-slam-battle-pass-that-forces-them-to-play-garbage-modes-323910) **(summary)**, [Sportskeeda](https://sportskeeda.com/fortnite/i-m-even-halfway-done-fortnite-community-happy-chapter-5-season-2-xp-rewards) **(summary)**
- **Fortnite's answer (Oct–Dec 2024):** XP from any experience (Battle Royale, LEGO, Rocket Racing, Festival) progresses every pass at once; separate point currencies retired — [VGC](https://videogameschronicle.com/news/epic-is-simplifying-fortnites-pass-progression-systems) **(summary)**, [Wccftech](https://wccftech.com/all-passes-in-fortnite-to-progress-simultaneously-by-earning-xp-coming-december-1/amp/) **(summary)**. Mode-specific quests survive as *party* quests (XP in LEGO or Festival with friends) — [Insider Gaming](https://insider-gaming.com/fortnite-party-up-winter-rush-quests-rewards/) **(summary)**
- **Hearthstone weekly quests (patch 29.2, April 2024):** requirements rose up to 200% while XP rose 20–25%; a quest to win Tavern Brawl, Arena or Battlegrounds games could take about 10 hours in Battlegrounds; Blizzard eased them and let more modes count; players use one reroll a day to dodge quests they dislike — [Blizzard Watch](https://blizzardwatch.com/2024/05/23/hearthstone-weekly-quests-harder/) **(summary)**, [Hearthstone Top Decks](https://hearthstonetopdecks.com/?p=309599) **(summary)**, [Hearthstone Top Decks: weekly quests good now](https://www.hearthstonetopdecks.com/weekly-quests-are-actually-good-now-is-it-safe-to-return-to-hearthstone/) **(summary)**
- **Brawl Stars:** quests are split between brawler quests and game-mode quests and tied to the mode rotation; for one 2023 event Supercell dropped specific quests for plain win counts, saying meaningful quests are hard to make — [Supercell patch notes](https://supercell.com/en/games/brawlstars/blog/release-notes/mysteryatthehub-patch-notes/) **(summary)**

### 2. A combined mark or medal that needs both — *respectful if it's a bonus that never gates the streak*
- **Apple Activity rings:** three different behaviours, one picture; Apple chose a visual over numbers, and hundreds of concepts were tried before the rings — [MobiHealthNews](https://www.mobihealthnews.com/news/jay-blahnik-what-separates-apple-watch-other-fitness-trackers) **(summary)**, [9to5Mac: Blahnik memo](https://9to5mac.com/2015/03/09/jay-blahnik-memo/) **(summary)**
- **Duolingo monthly badge:** enough daily quests across the month complete a collectible badge — [Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2025/4/14/duolingo-how-the-15b-app-uses-gaming-principles-to-supercharge-dau-growth)

### 3. The next game defaults to the other mode — *middling; pushy if it overrides a choice the player made*
- **Lumosity daily workout:** for years an algorithm built each day's set from your habits; in its later "Workout Modes" Lumosity let players choose how to play each day (classic, harder, shorter…) — a move from auto-pick toward choice — [Lumosity blog](https://Lumosity.Com/en/blog/introducing-workout-modes-training-tailored-to-you) **(summary)**. Sessions are about 3–5 games covering different skills **(summary; competitor blog)** — [Nibble](https://nibble-app.com/blog/lumosity-review)
- I found no game that publicly flips the default to the unplayed mode and reported the result.

### 4. Mode of the day / week — *respectful: opt-in novelty*
- **Hearthstone Tavern Brawl:** a new rule set each week since June 2015; the first win each week gives a card pack — [Out of Games](https://outof.games/realms/hearthstone/7t5/about-tavern-brawls/) **(summary)**, [Hearthstone Top Decks](https://www.hearthstonetopdecks.com/?p=137199) **(summary)**. No Blizzard quote states the intent.
- **Overwatch Arcade (2016):** rotating modes (one changes daily, three weekly); three wins in any Arcade mode earned a loot box, up to three a week, same reset for everyone — [PC Gamer](https://pcgamer.com/the-overwatch-arcade-adds-multiple-new-game-modes-and-weekly-rewards) **(summary)**, [Game Informer](https://gameinformer.com/b/news/archive/2016/11/04/how-overwatch-39-s-new-arcade-mode-works.aspx) **(summary)**
- **Rocket League limited-time modes:** "Modes of May" 2020 brought a different mode back each weekend; LTMs give the same XP as normal playlists, so trying one costs no progress — [GameSpot](https://www.gamespot.com/articles/rocket-league-brings-back-limited-time-modes-for-t/1100-6476639/) **(summary)**, [PC Gamer](https://pcgamer.com/rocket-leagues-heatseeker-mode-is-coming-back-for-a-weekend-in-may) **(summary)**

### 5. Unlocks — *risky; gating loses players*
- The public "Cookie Cats" A/B test (a mobile puzzle game) moved the first gate from level 30 to 40; several independent analyses of the released data find 7-day retention was lower with the later gate (about 4% relative) — [Medium analysis](https://medium.com/@zargi.teddy7/statistical-analysis-of-player-retention-an-a-b-testing-study-on-engagement-strategies-for-new-and-039e8abd4b54) **(summary)**, [GitHub analysis](https://github.com/archie-cm/A-B-Testing-Mobile-Games) **(summary)**. It's about a progress gate, not a mode lock, but it is the only public test of gate placement I found.
- Chess.com limits free Puzzle Rush to one run a day while other puzzles allow five — scarcity per mode, which makes each mode its own daily ration — [Chess.com support](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com) **(summary)**

### 6. First-try rewards — *respectful if small and once*
- **League of Legends First Win of the Day:** a Riot developer post says the bonus stays because it gets players to log in and start games, and because Riot wants to keep the earn-rate gap between heavy and light daily players small — **(summary; the search tool did not say which page; candidates: [Runeterra archive dev post](https://archive.runeterra.net/na/developer-corner/hAaYMrEs), [ComicBook](https://comicbook.com/gaming/news/league-of-legends-first-win-of-the-day-bonus-leveling-rewards))**
- Tavern Brawl's first-win pack and Overwatch Arcade's weekly boxes (above) are the same idea applied to a mode.

### 7. Previews and teasers on the end screen — *respectful if one line and easy to ignore*
- **LinkedIn Games:** after the result, a cross-sell card for the other games; Foley suggests shrinking it to one swipeable row of chips — [Jen Foley](https://jenfoley.substack.com/p/linkedin-games-edition)
- **NYT:** the company says Wordle drives attention to its other games (Alex Hardiman) — [Axios](https://www.axios.com/2024/01/29/wordle-nyt-games-news-media-layoffs) **(summary)**. About two-thirds of weekly visitors play two or more games — [Fast Company on Pips](https://www.fastcompany.com/91386818/pips-new-game-nyt-the-next-wordle) **(summary)**. More than half of Connections' new users came through social channels — [Digital Trends](https://digitaltrends.com/gaming/nyt-connections-new-stats-feature) **(summary)**. Whether the Wordle end screen links to Connections: not confirmed.
- **Puzzmo:** the Today page leads with game thumbnails; players used the calendar as an index of games, which Puzzmo hadn't planned and then embraced — [Puzzmo redesign](https://blog-puzzmo-com-staging.vercel.app/posts/2025/02/06/redesign)

### 8. Streaks and progress that count either mode — *the most respectful; it removes the penalty for trying*
- **Duolingo:** any lesson in any course (language, Math, Music) counts toward the one streak — [Duolingo: new subjects](https://blog.duolingo.com/new-subjects/) **(summary)**, [Duolingo: math launch](https://blog.duolingo.com/duolingo-launches-math-app/) **(summary)**
- **Chess.com Streaks:** a game of any kind, a lesson, a puzzle or a game review keeps the streak; three days with none resets it; the Daily Puzzle has its own separate streak — [Chess.com support: streaks](https://support.chess.com/en/articles/9714718-what-are-streaks) **(summary)**
- **Fortnite** (any experience) and **Rocket League** (LTMs earn normal XP), above.
- **Skala already does this:** any finished game, Classic or Rush, keeps the streak (`src/more.js`).

### 9. Playlists that alternate — *respectful as a suggestion, homework if mandatory*
- Lumosity's daily workout mixes games across skills (above); Puzzmo's Today page and the NYT app show the day's set together (above).

### 10. Friends as the bridge — *respectful: the pull comes from a person, not the app*
- NYT's friends board covers several games at once, so a Wordle-only player sees friends' Connections results (above). Fortnite's party quests reward trying LEGO or Festival *with friends* (above). Duolingo's Friends Quest goal can be met with any XP (above).

## Public numbers that bear on this (none is a cross-mode A/B test)

| Number | What it is | Source |
|---|---|---|
| +3.3% Day-14 retention, +1% daily active learners | Duolingo separating the daily goal from the streak (2020) | [Duolingo: improving the streak](https://blog.duolingo.com/improving-the-streak) **(summary, company)** |
| 22% more likely to do the daily lesson | Learners with at least one Friend Streak | [Duolingo](https://blog.duolingo.com/product-lessons-friend-streak/) **(company)** |
| 57% | Duolingo users with at least one friend | same **(company)** |
| 5.6× more likely to finish the course | Learners who follow friends | [Duolingo](https://blog.duolingo.com/friends-quests/) **(company)** |
| ~two-thirds | NYT weekly visitors who play two or more games | [Fast Company](https://www.fastcompany.com/91386818/pips-new-game-nyt-the-next-wordle) **(summary)** |
| 84% | LinkedIn players who return the next day | [Social Media Today](https://www.socialmediatoday.com/news/linkedin-launches-connection-leaderboards-linkedin-games/802785/) **(company)** |
| ~4% relative drop in 7-day retention | Cookie Cats: first gate at level 40 instead of 30 | [analysis](https://medium.com/@zargi.teddy7/statistical-analysis-of-player-retention-an-a-b-testing-study-on-engagement-strategies-for-new-and-039e8abd4b54) **(summary)** |
| Requirements up to +200%, XP +20–25%, then eased | Hearthstone weekly quests, 2024 | [Blizzard Watch](https://blizzardwatch.com/2024/05/23/hearthstone-weekly-quests-harder/) **(summary)** |
| 60K XP of quests vs 80K per level, then any-experience XP | Fortnite C5S2, then Oct 2024 change | sources in pattern 1 **(summary)** |

## Respect vs push, at a glance

| Respects the player | Middling | Pushy |
|---|---|---|
| Streak or progress counts either mode; first-try gift, small and once; one-line teaser on the end screen; mode of the week as novelty; a friend pulling you in | A combined mark for doing both; an optional, rerollable quest; a suggested set for the day | Progress that requires a mode; a mode locked behind the other; a default that silently overrides the player's choice; a popup on every end screen |

## 12 idea candidates for Skala

Each says what it borrows, what it would look like, and whether it bumps into one of his rulings.

1. **Keep the streak mode-blind (already done; protect it).** Duolingo, Chess.com, Fortnite and Rocket League all converged here, and the two big reversals (Fortnite, Hearthstone) went *toward* it. Worth a guard check so no later change makes the streak need a particular mode. No ruling conflict.
2. **"Same topic, other speed" on the end screen.** After a Classic game on Rivers, one secondary button under the main ones: "Rush · Rivers · 60 s". After Rush: "Rivers in order". One line, never a popup. Borrows LinkedIn's cross-sell (shrunk as Foley suggests) and NYT's gateway. No conflict.
3. **A live teaser instead of a button.** On the Classic end screen, one real Rush pair from the same topic sits there; tapping either card *is* the first answer of a Rush run. Trying costs nothing and needs no words (his zero-friction, no-explanations rules favour this). No conflict, but needs a look at the end screen's density.
4. **A first-try gift.** The first finished game ever in the mode you haven't played gives one streak freeze, if you have fewer than 2. Borrows Tavern Brawl's first-win pack and Riot's first win. Small, once, silent. Fits the existing freeze rules (max 2). No conflict.
5. **Two marks on today.** Today's card (or the streak strip) shows the day done with one mark; a second small mark appears when you've also played the other mode today. Never needed for the streak, never mentioned in words. Borrows Apple's rings. No conflict.
6. **A friend in the other mode.** On the end screen of a Classic game, if a friend played today's topic in Rush: "Riya · 14 in Rush" with a tap to try. The pull is a person. Borrows NYT's multi-game friends board and Fortnite's party quests. Must stay friends-only (Round 19's no-strangers rule) and kind (Round 9).
7. **Mode of the week among friends.** The friends' board for today's puzzle ranks Classic on weekdays and Rush on weekends (or one week each), so a Classic-only player sees friends' Rush numbers. Borrows Tavern Brawl, Overwatch Arcade, Rocket League's weekends. No conflict, but it adds a rule people must grasp without being told.
8. **Today's set, three optional steps.** A thin strip on today's card: today's puzzle → the same topic in the other mode → a Blind rank of that topic to send. Each step optional, no reward for completing all three. Borrows Lumosity's workout, Puzzmo's Today page. Risk: reads as homework; test with one line, not a checklist.
9. **Flip today's default after one mode is done.** Once today's puzzle is finished in Rush, today's Play opens with Classic ticked (and the reverse). **Conflicts with Round 20's rule** ("after that, the way they last picked"); ask him first.
10. **A both-ways medal per category.** A category's medal gets a second half for a Rush score. **Conflicts with "medals are for classic games"** (`src/ui.js`); ask him first.
11. **An optional weekly quest line.** "This week: 3 Rush runs" with a reroll and an "or any 5 games" alternative. Borrows Duolingo quests with Hearthstone's reroll and Fortnite's any-mode lesson. Probably not: it adds UI and words he has asked to keep out (no tutorial text, zero friction).
12. **Don't: lock a mode behind the other.** No "win 3 Classic games to unlock Rush". The only public gate test (Cookie Cats) lost retention with a later gate, and Fortnite/Hearthstone show the backlash when progress depends on a mode. Rush already opens first for new players (Round 20).

My order if he wants two to try first: 2 or 3 (end-screen teaser), then 4 (first-try freeze). Both are invisible to someone who doesn't care, and both respect his rulings as they stand.

## Gaps (Topic 2)

- No public A/B test of promoting a second mode was found, in games or puzzle apps. Duolingo's Daily Quests launch results were not found.
- Fortnite's own rationale page, Fast Company and Axios were unreadable; their claims here come from summaries.
- Whether the NYT Wordle end screen links to Connections or another game was not confirmed.
- Brawl Stars' daily mode cadence is reported inconsistently (daily vs weekly).
- Hearthstone's first-win pack intent is inferred; no Blizzard quote found.
