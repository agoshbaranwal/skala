# Audit, start to finish (round 3, 9 Nov 2026)

His brief: "audit the design, ui, ux, animation, transition and text of the whole app. From start to
finish ... solid findings. Fix them ... I need major, visible changes after this step. Not for changing
sake, for real."

How: every screen captured at phone (390x844) and desktop (1280x860), 40 screens each, in play order
(`tools`-style capture through the test stand-in); an independent reviewer read all 80 screenshots
without seeing my notes; I audited motion, behaviour and text from the code. Each finding: what was
wrong, what was done. Severity: H (confuses, blocks or looks broken), M, L.

## Found by me (motion, behaviour, text, platform)
| # | Sev | Finding | Done |
|---|-----|---------|------|
| 1 | H | Settle it was broken on the live site: with no server, Done failed with "Couldn't reach the game's server". | Debates live on the phone when there's no server, made exactly as the server makes them; Pass the phone plays in full; "Send to the group" shows only with a server. Tested (settle_alone). |
| 2 | H | Every page change was an instant cut: tabs, opening a page, coming back from a game. | Pages arrive with motion: a tab fades up, a page opened slides in from the right, going back slides from the left, a game fades in. Off under Less motion. |
| 3 | M | Switching Classic / Rush / Higher redrew the home with no continuity. | The dark pill glides to the new way and the categories crossfade (View Transitions where the browser has them). |
| 4 | M | A blank white screen while the decks download (1 s+ on a slow phone). | The page itself shows the Triviw mark, breathing, until the first screen. |
| 5 | M | The end of a Classic game said what happened but not what to aim for next. | A medal track: bronze 5, silver 10, gold 15 on one bar, your best along it, "2 more in a row for silver". |
| 6 | H | You was a spreadsheet: four stat boxes, two tables of counts, "0 days streak". | You redesigned: the streak first, three numbers in one strip, bests at a chosen level (Classic, World Tour, Rush, Higher), and a medal case of every category in its colour with its medal; a tap plays it. |
| 7 | M | Learned for a new player was three lines of text and two tabs reading (0). | A first-time notebook card: a drawing, one line on what it holds, Play a game. The tabs appear once there's something in it. |
| 8 | M | Friends gave no hint these are a different kind of game from the trivia. | One line under the title: two party games for a group, with no right answers. |
| 9 | M | Higher floated two small cards in the middle of a tall screen with empty bands above and below; on a computer its header sat at the window's left edge. | The two tiles fill the screen head to head with a round "or" where they meet; the header lines up with the column. |
| 10 | M | On a computer, today's puzzle stretched 1,100 px wide with nothing beside it; the streak page did too. | Today's puzzle shares its row with a streak panel (the fire, days, line, week); the streak page keeps a reading width. |
| 11 | L | "Next freeze in 2 days of streak." | "Next freeze in 2 days." |
| 12 | L | The way switch put all three buttons in the tab order. | One tab stop, arrows move between ways (a proper radio group). |
| 13 | M | A press-and-hold on a card or the board could pop up text selection or the link menu; buttons waited for a double-tap check. | Touch manners: no selection or callouts on game surfaces, instant taps; the tile in hand keeps its drag. |
| 14 | H | Reminder text was one fixed line. | Varied lines that use the streak ("Your 12-day streak is waiting. One game keeps it."), no guilt; the tap opens today's puzzle. |

## Found by the independent reviewer (screens)
The reviewer saw only the 80 screenshots, not my notes. 28 findings; 25 acted on, 3 turned down
with a reason (his own rulings come first).

| # | Sev | Finding | Done |
|---|-----|---------|------|
| 1 | H | On a computer the floating tab bar covered the last row of every page. | Every tabbed page keeps a tab bar's height clear at its foot. |
| 2 | H | At the end of a game and in See path, the top tile slid over the "Tallest" sign ("allest" peeking out) and its badge was clipped. | The two signs sit on the board's panel, not in the scrolling path, and the path fades softly under them only at an end that is scrolled out of view. |
| 3 | H | Higher looked unfinished: empty bands, small cards, a header in the window's corner, no count in a row on a computer. | Two tiles fill the screen head to head with a round "or"; the header lines up with the column; the count in a row shows on a computer too. |
| 4 | H | Know me had no next step: it jumped on the fifth tap, with the name box in the middle. | A line says what to do, the last one fills itself in, the name comes after the list, and a Done button lights up once all are in order; guessing a friend's order works the same way. |
| 5 | H | The "?" on the tile in hand looked like the How to play button. | The box is gone: a large faint question mark where the number will go. |
| 6 | H | The line after each tile used jargon and left out units ("5.0x Orange", "Higher, 2 places"). | "Right: 5 times Orange"; "2 places higher"; every water number carries its unit. |
| 7 | H | The end panel hid the answer the player got wrong; Rush and Higher had no "the one that got you". | Every way of playing ends with the one that got you, with its number and fact; Higher waits a moment on the reveal before the panel. |
| 8 | M | End numbers disagreed ("8 of 8" above "7 of 8"). | The counters at the top step aside when the result opens. |
| 9 | M | Placed tiles change colour. | **Kept:** the climbing colours are his pick. |
| 10 | M | Ink everywhere, so the main button doesn't stand out. | Past puzzles' eight Play buttons are soft now and the duplicate "Play" heading is gone. **Kept:** the chosen way stays ink, because it is the one control the whole home answers to. |
| 11 | M | Category drawings are small and cut by the card edge. | **Kept:** the card's drawing size is his ruling. |
| 12 | M | A "1" badge on a card; Quick start left a gap. | Cards show only a medal; Quick start always fills its row. World Tour keeps "8 categories": it is what a tour is. |
| 13 | M | Friends looked unfinished and didn't say how friends join. | A line under the title says these are party games; each card says how friends take part and has a Start pill. |
| 14 | M | The empty Learned tab was a dead end. | A first-time card with a drawing, one line and a Play button; the tabs appear once there is something to show. |
| 15 | M | The medal case was a grey wall. | Every category in its own colour and drawing, with its medal or an empty ring. |
| 16 | M | Sign-in came before the player's own progress on You. | The streak, numbers, bests and medals come first; sign-in after. |
| 17 | M | The daily end panel was crowded; "Next puzzle" read as a button; plain dots on the medal track. | "Next puzzle in N hours" is a quiet line under the squares; the track's stops are ringed in bronze, silver and gold. |
| 18 | M | Screens disagreed about today's date. | The daily puzzle turns over at the player's own midnight, the same day boundary as the streak. |
| 19 | M | Streak notices didn't match (a small grey egg of a flame, no number, broken week link). | One flame size for every notice, "Your 12-day streak is safe", white empty dots, one continuous link; "Bring it back" when a streak can be won back. |
| 20 | M | The grey overlay muddied the board's colours. | A lighter ink veil with a soft blur. |
| 21 | M | Settle it said the same thing three times. | One heading; "Or pick one" in sentence case. **Kept:** the ready debates stay pastel, so the party games look like a different thing from the trivia (his brief: Friends must not confuse). |
| 22 | M | Rush's clock sat in the side column on a computer. | It runs across the top of the path panel, where the eyes are. Tenths of a second stay: his pick. |
| 23 | M | The computer's game was small (560 px board, 12 px names). | A 680 px board, 216 px tiles, 24 px numbers, 14 px names, bigger lines after each tile. |
| 24 | M | Width used badly on a computer. | The way switch, its line and the search keep a 600 px reading width; the streak page a reading width; Quick start fills the row. |
| 25 | L | Tight letter spacing ("Waterto produce"). | No negative tracking under 18 px anywhere; paragraphs in pop-ups are regular weight. |
| 26 | L | Dark theme: dark circle buttons on dark. | Icon buttons are lifted with a light edge in dark. |
| 27 | L | The sticky way switch had no background. | A full-width band with a soft shadow under it. |
| 28 | L | Copy. | "Set off" is "Start", "Dearest" is "Most expensive", "all tiers combined", sentence-case labels, and "Write the email" is "Email the report" (it opens your email app; nothing is sent from the game, so "Send report" would not be true). "Challenge" stays one word: it shares in a third of a row. |
