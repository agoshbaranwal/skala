# How skill-based and casual games keep beginners winning and returning, applied to trivia

Research date: 10 Nov 2026. Evidence labels used in these notes:
- **[Full text]**: I read the paper or page itself.
- **[Excerpt only]**: I saw only a search excerpt because the full page was blocked or would not load. Treat these as weaker.
- **Company-reported**: the figure comes from the company and has not been independently checked.

Anything under "Inferences" is my reasoning, not a sourced fact.

Context for the reader: Triviw is a free trivia game where you put things in order by a number. Test users hit Play, could not crack it, found it boring and left.

## What is Matiks, and how does it compare to other skill apps?

### Takeaway
Matiks is a young Indian maths and puzzle app with a self-reported jump from 22,000 to over 300,000 daily users during 2026. Its format starts people against bots, then moves them to live duels, with points, streaks and unlocks around them. It has published no retention figures, so nobody outside the company can say how well it keeps players.

### Cited Findings
- Founders are Sudhanshu Bhatia, Mohan Kumar and Sushant Timmapur, college friends. Bhatia has a competitive mental maths background and started the idea while working at American Express. [Full text] — [TechCrunch, 26 Oct 2026](https://techcrunch.com/2026/10/26/matiks-raises-10m-to-expand-its-math-and-puzzle-gaming-platform/)
- Founded in Bengaluru in September 2024 according to one report; TechCrunch says only that the app is about two years old, which is consistent. — [Indian Startup News](https://indianstartupnews.com/funding/maths-focused-gaming-startup-matiks-raises-31-million-in-funding-to-grow-its-team-9761866); [TechCrunch](https://techcrunch.com/2026/10/26/matiks-raises-10m-to-expand-its-math-and-puzzle-gaming-platform/)
- Daily users grew from 22,000 earlier in 2026 to "over 300,000" by September; monthly users reached 2.2 million in September. Company-reported. — [TechCrunch](https://techcrunch.com/2026/10/26/matiks-raises-10m-to-expand-its-math-and-puzzle-gaming-platform/)
- An outside estimate is far lower: about 582,000 monthly users and about 6.6 million installs for the Android app, with a 4.51 rating from about 36,000 ratings. This covers Android only and may be from a different date, so it does not cleanly contradict the 2.2 million. — [AppGoblin](https://appgoblin.info/apps/com.matiks.app)
- Format: four categories (Math, Puzzle, Memory, Logic). Users practise against bots, then play real players in "duels". Challenges and quests earn points, keep streaks and unlock new games. — [TechCrunch](https://techcrunch.com/2026/10/26/matiks-raises-10m-to-expand-its-math-and-puzzle-gaming-platform/)
- The store listing names 1v1 live duels, cross-maths and number puzzles, timed arithmetic and memory quizzes, daily brain workouts, personal progress tracking of focus, accuracy and speed, global leaderboards, and says difficulty adapts to the player's skill. — [AppGoblin](https://appgoblin.info/apps/com.matiks.app)
- An earlier report also lists daily contests and a paid Creators Programme for building communities inside the app. — [Indian Startup News](https://indianstartupnews.com/funding/maths-focused-gaming-startup-matiks-raises-31-million-in-funding-to-grow-its-team-9761866)
- Most players are in India, with traction in the US, South Korea and Japan. A subscription test began in October 2026. In-game purchases let players skip challenges, keep streaks and boost XP. — [TechCrunch](https://techcrunch.com/2026/10/26/matiks-raises-10m-to-expand-its-math-and-puzzle-gaming-platform/)
- Funding: $10 million pre-Series A led by General Catalyst, over $13.5 million in total, 41 full-time staff. New money is for Jelo, an experimental AI game-creation platform, and new markets. — [TechCrunch](https://techcrunch.com/2026/10/26/matiks-raises-10m-to-expand-its-math-and-puzzle-gaming-platform/)
- Chess.com is the clearest comparable that has published how it rates puzzles. It rates players and puzzles with the same Glicko-style logic as games, and it re-rated everything by replaying about 17 billion past attempts. [Full text] — [Chess.com announcement](https://www.chess.com/news/view/announcing-new-puzzles-rating-system)

### Inferences
- The maker's worry has a real basis: arithmetic is one skill that improves with practice and that nearly everyone has been taught, so a single rating describes a person fairly. Trivia knowledge is patchy. The geography research below is the direct test of this worry, and it suggests patchy fact knowledge can still be matched well.
- Bots-then-duels is the mechanism most worth borrowing. A bot can be set so a first-time player tends to win, without the player needing any particular knowledge, and this removes the need for a live opponent when traffic is low.
- The 300,000 daily users figure does not prove Matiks keeps players well. Growth can come from paid or viral installs. The comparison shows the format can attract people; it does not show the format retains them.

### Gaps
- Matiks' day-1 and day-7 retention are not published anywhere I could find.
- Whether Matiks uses a visible rating or Elo is unconfirmed. TechCrunch and the store listing do not mention one, and matiks.com returned an access error.
- What actually drove the 22,000 to 300,000 jump (paid ads, schools, creators, social video) is not stated.
- Elevate, Lumosity, Brilliant and Duolingo Math: no findings. The search budget for this task ran out before that query could run, so this is a gap in coverage and not evidence that nothing exists.

## How do leading games handle difficulty, and what are the published effects?

### Takeaway
The strongest evidence is a randomised trial of about 330,000 players: quietly making a puzzle game easier for at-risk players raised retention and also raised spending. King, the maker of Candy Crush, draws the same conclusion from its own tests ("retention always wins"). Exact first-level pass rates are not published by King or Dream Games.

### Cited Findings
**Randomised evidence on easing difficulty**
- Ascarza, Netzer and Runge tracked over 300,000 players for 12 weeks in a popular free-to-play colour-matching puzzle game (the paper also refers to a 50-day assignment period within this). Players at higher risk of leaving received easier puzzles; a randomised holdout group kept normal difficulty. [Full text] — [Ascarza et al., Dec 2023 working paper](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf)
- Who was eligible: players past level 20 who had played fewer than 20 rounds in the past week. The easing was stronger the less they had played (at the mildest, +20% chance of same-colour pieces appearing next to each other and +10% special pieces; at the strongest, +100% and +45%). — [same paper](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf)
- Effect on the day of treatment, intent-to-treat, 329,999 users, all p<0.01: +1.25 rounds played on a base of 5.57; +2.70 points on next-day return (base 29.5%); +2.46 points on playing within 7 days (base 64.3%); +1.99 points on playing within 14 days (base 74.3%). — [same paper, Table 6](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf)
- Within a month, treated players had played one more day and ten more rounds, and reached level 44 rather than 42. The authors describe this as roughly a 20% rise in engagement. Spending also rose overall despite falling in the specific easier round. — [same paper](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf)
- That game's baseline: 47.54% of users played the day after install and 9.02% on day 28 (N=10,000). — [same paper](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf)

**Candy Crush / King**
- At GDC 2024, King's Jan Wedekind and Xavier Guardiola said level 65 became the highest-converting level and also caused the most player churn. Its first post-launch A/B tests found harder versions lifted short-term conversion while easier versions kept players longer. Company-reported. — [mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/)
- Wedekind's stated lessons were "retention always wins" and "designing for averages is not a good idea". — [mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/)
- King separates "fun" from "difficulty": hard levels can be fun and easy levels dull. The longer a level runs, the less likely it is to be fun, so harder levels should be shorter. It finds and fixes its 100 least-fun levels on a rolling basis and reports a significant engagement uplift, with no figure given. — [mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/)
- King's core measures include pass rate per 100 attempts. Levels are not ordered by difficulty; franchise head Todd Green says the fun comes from the "up and down". — [AP via ClickOrlando, May 2025](https://www.clickorlando.com/business/2025/05/11/how-candy-crush-uses-ai-to-keep-players-coming-back-to-its-puzzles/)

**Royal Match / Dream Games** (weak evidence; no primary data located)
- A panel of mobile designers named Royal Match as an example of "frictionless early progression", rewarding players from the start. — [PlaytestCloud write-up of Metacore talk](https://start.playtestcloud.com/blog/perfecting-the-first-time-user-experience-in-mobile-games)
- [Excerpt only] One review says that in a typical match-3 game the first roughly five levels are slowly paced to teach basics, and notes Royal Kingdom speeds this up. — [Chris Wallace, Medium](https://medium.com/@chrisjameswallace/royal-kingdom-the-next-puzzle-hit-from-dream-games-c7395e26b185)
- [Excerpt only] A hobbyist case study says Royal Match gives a relaxation period after every 10 levels through a bonus level or mini-game. — [Medium case study](https://medium.com/@abhisekh.nath11/case-study-on-royal-match-by-dream-games-80ebc8b8d877)
- Naavik reports that Royal Match's Super Light Ball activates after 10 level wins and stays on until a level is failed. While it is active, Naavik says the boosted power-ups can "reduce the chances of losing a level to almost zero". It also says day-30 retention stayed "very stable" after launch. This is analyst interpretation. — [Naavik](https://naavik.co/digest/puzzle-games-go-super/)

**Duolingo**
- Birdbrain predicts the chance a learner gets an exercise right. It is a logistic-regression variant inspired by item response theory, and IEEE Spectrum calls the update step a generalisation of Elo. A wrong answer lowers the learner's estimate and raises the exercise's difficulty estimate; if the model already expected the outcome, little changes. — [IEEE Spectrum](https://spectrum.ieee.org/duolingo)
- Exercise difficulty is the sum of its parts, such as exercise type and words used. Version 2 uses a neural network that compresses each learner's history into a 40-number vector, so it can represent uneven skills. — [IEEE Spectrum](https://spectrum.ieee.org/duolingo)
- About 20% of started lessons are never finished. — [IEEE Spectrum](https://spectrum.ieee.org/duolingo)
- A/B tests found Birdbrain lessons helped people learn more, do more lessons and return more often. No figures were published, and no numeric target success rate was stated. Company-reported. — [Duolingo blog](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain); [IEEE Spectrum](https://spectrum.ieee.org/duolingo)

**Chess.com**
- Chess.com's Standard puzzle difficulty is the new default and is meant to be challenging with most puzzles solved correctly, because it says research favours a higher success rate for learning. Hard and Extra Hard are opt-in and pay more rating points. — [Chess.com announcement](https://www.chess.com/news/view/announcing-new-puzzles-rating-system)
- Old ratings had become inflated, partly because of a minimum 5-point gain per solve and partial credit. Inflation made puzzles hard to rate and appropriate ones hard to serve. A mate-in-one once rated as high as 1800 is now 963. Both generosity features were removed from the rating, while separate Puzzle Points continued. — [Chess.com announcement](https://www.chess.com/news/view/announcing-new-puzzles-rating-system)
- Puzzle Rush, a timed score chase, does not affect the puzzle rating. Best scores appear on the profile and in a personal list. — [Chess.com help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work)

**Wordle**
- Josh Wardle curated the answer list so the solution is "a word that you've likely heard", because otherwise players may feel the game has cheated them. He wanted "three minutes of your time a day" and dropped endless play. — [Game Developer, GDC 2022](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- Everyone played "the same word every day", which made the emoji grid comparable between people. — [Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)

**Monkeytype**
- [Excerpt only] Personal bests are tracked separately per mode (15, 30, 60 and 120 seconds; 10, 25, 50 and 100 words), and modes that change the character set do not count. A friends-only Weekly XP board sits alongside global boards. These details come from third-party docs built from the open-source repo. — [Profile guide](https://mintlify.wiki/monkeytypegame/monkeytype/guides/profile); [Features guide](https://mintlify.wiki/monkeytypegame/monkeytype/features); [Friends guide](https://www.mintlify.com/monkeytypegame/monkeytype/guides/friends-social)

### Inferences
- The Ascarza trial tested experienced players at risk of leaving, past level 20. It does not directly test first-session beginners. The direction very likely carries over, but the size should not be quoted as a first-session effect.
- The easing in that trial changed the odds of which pieces appeared, which a player is unlikely to see directly. Trivia has to ease what is asked (better-known items, wider gaps between the numbers), and players can see that. The geography trial shows the risk: the easiest group gave the most "too easy" ratings (35%).
- Wardle's point may be the most useful one for Triviw: a fair question is one where the player feels they could have got it. Items the player has never heard of feel like being cheated, not like being challenged.
- Chess.com's history is a warning: a generous score and an honest skill number must be two separate numbers. If the number that picks the questions is inflated by rewards, matching breaks.

### Gaps
- No published first-level pass rates for Candy Crush or Royal Match were found. King gives methods without numbers, and Dream Games has no primary source that I located.
- Deconstructor of Fun and GameRefinery breakdowns were not retrieved; the one search aimed at this returned blogs instead.
- No retention numbers for Monkeytype, and none showing that its personal-best design causes return visits.
- No published effect size for Chess.com's difficulty change.
- Wordle's average of about 3.9 guesses could not be verified.
- "Pity" systems: I found no published source describing one in a knowledge game. The closest evidence is the dynamic adjustment in the geography study in the next section.

## How do quiz apps calibrate question difficulty, and what success rate is best?

### Takeaway
Elo-style rating of both players and questions is cheap and works for fact-based quizzes, needing about 10 answers to place a player and about 100 players to rate a question. The closest experiments to trivia found easy questions keep people in the first session while harder ones bring slightly more of them back. People felt best at about 65-75% correct. The "85% rule" is a mathematical result about machine learners and was not tested on people.

### Cited Findings
**Elo and IRT for questions**
- Elo applied to learners and items closely matches the Rasch model (the simplest item response model), and it updates after every answer. [Full text] — [Pelánek 2016, Computers & Education](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- In simulation, simple percent-correct works when questions are served at random but fails when questions are served adaptively. Elo performed very similarly to the much heavier IRT approach in both cases. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- Once questions are rated, about 10 answers give a reasonable estimate of a new player (correlation 0.8 with the true value, in simulation). — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- "The system needs at least 100 students to get good estimates of item difficulty." — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- A fixed update size is either too slow or too jumpy. An uncertainty function, U(n) = a/(1+bn) where n is the number of answers, gives fast rough estimates and long-run stability. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- Elo suits simple domains: factual knowledge, vocabulary and basic arithmetic. It suits adaptive practice and low-stakes tests but offers no statistical guarantees. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- Geography is described as a typical domain with "widely varied prior knowledge of individual facts". The system modelled prior knowledge with one global skill per student plus a difficulty per item, across over 1,200 items, then tracked each student's answers on individual items. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- [Excerpt only] When items are chosen adaptively and rated on the fly, the variance of Elo ratings grows artificially over time. — [Keeping Elo alive, 2025](https://research.tilburguniversity.edu/en/publications/keeping-elo-alive-evaluating-and-improving-measurement-properties/)

**Randomised test of difficulty on a fact-based quiz (the closest published match to trivia)**
- Design: a public geography practice site randomly assigned new learners to a target error rate of 5%, 20%, 35% or 50%. Almost 3.3 million answers from about 37,000 learners, Nov 2015 to Jan 2016. [Full text] — [Papoušek, Stanislav and Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)

| Target success rate | Still playing after 10 answers | Returned after 10+ hours |
|---|---|---|
| 95% | 89.2% | 15.2% |
| 80% | 87.0% | 16.0% |
| 65% | 84.0% | 16.6% |
| 50% | 81.2% | 16.8% |

(Confidence intervals: ±0.77% for the first column and ±0.75% for the second.) — [same paper](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)

- After 100 answers all four groups were about equal (26.0% to 26.5%). — [same paper](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)
- The authors' suggestion for this and closely similar systems: "start with easy questions 'to hook learners up' and then switch to more difficult questions." — [same paper](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)
- Learners rated 65%-target questions "Appropriate" most often (66%) and 95%-target least often (55%). Most learners called difficulty appropriate when they were getting about 70% right, yet at least a third would still have preferred easier or harder. — [Technical report FIMU-RS-2016-02](https://www.fi.muni.cz/reports/files/2016/FIMU-RS-2016-02.pdf)
- Survival was lower on topics recommended as "quick start" than on topics people chose for themselves. The authors say this is most likely caused by learner preferences and implementation details. — [same paper](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)

**Target rate and dynamic adjustment**
- 50% correct is ideal for measuring someone but not motivating for practice. — [Papoušek and Pelánek 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf)
- On over 1.7 million answers and 12,000 ratings, "Appropriate" votes peaked at 65% success for home users and about 75% for in-school users. There was no statistically significant trend in total answers. — [Papoušek and Pelánek 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf)
- A simple rule that serves easier questions to people doing badly on their last ten answers raised the median number of answers from 21 to 28 (p=0.02) and "Appropriate" votes from 63% to 68%. It also made the system much less sensitive to the exact target chosen. — [Papoušek and Pelánek 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf)
- Earlier work: in Math Garden, across success targets of 60%, 75% and 90%, the easiest led to the best learning, mediated by more tasks solved. Lomas et al. found higher engagement for easier problems, with a conflict between learning and engagement. These are as reported by the geography authors, who note maths and facts may differ. — [FIMU report](https://www.fi.muni.cz/reports/files/2016/FIMU-RS-2016-02.pdf)

**The 85% rule and flow**
- The rule derives an optimal error rate of 15.87% for stochastic-gradient learning on binary classification tasks. It shifts with the noise distribution (82% for Laplacian, 75% for Cauchy). [Full text] — [Wilson et al. 2019, Nature Communications](https://escholarship.org/content/qt0v22s4g4/qt0v22s4g4.pdf?t=sdxgqm)
- The authors list non-binary tasks as future work, and say that testing whether subjective engagement peaks at that point is still to be done. — [Wilson et al. 2019](https://escholarship.org/content/qt0v22s4g4/qt0v22s4g4.pdf?t=sdxgqm)
- In an interview Wilson extends it informally to human study, advising people to stay at intermediate difficulty. The piece itself notes the study used artificial networks and computer models. — [Inverse](https://inverse.com/article/60673-learning-optimal-difficulty-level)
- 121 students playing a casual tower defence game felt more competent on an easier mode, and competence fed enjoyment through challenge-skill balance. — [Schmierbach et al. 2014](https://pure.psu.edu/en/publications/no-one-likes-to-lose-the-effect-of-game-difficulty-on-competency-/)
- [Excerpt only] A 2021 study found the chance of continuing rose steadily with success frequency, while play duration showed an inverted U. — [Motivation and Emotion, 2021](https://link.springer.com/10.1007/s11031-021-09904-3)
- [Excerpt only] A 2023 preregistered test (n=309) on a Go-like game found no uniform inverted U between balance and positive experience, and balance did not affect behaviour. The authors called both theories too underspecified to test severely. — [AMiner record](https://www.aminer.org/pub/65254f11939a5f4082cce8f7/objective-difficulty-skill-balance-impacts-perceived-balance-but-not-behaviour-a-test)

### Inferences
- Answering the key question: yes, a game with a large bank can match players to items they are likely to get right, and Elo is enough. Patchy fact knowledge was handled in the geography system with one skill number plus a difficulty per item.
- Suggested target, based on the fact-quiz experiments and not on any trivia-specific test: about 85-95% correct for the first 10 or so questions, easing down to about 70-75% afterwards. The 95% group kept the most people early, and it had the lowest return rate and the most "too easy" ratings, so it should not last.
- The effect sizes are modest. Going from 50% to 95% adds about 8 points of survival at 10 answers and costs under 2 points on return rate. Difficulty alone will probably not rescue a game that people call boring.
- Triviw's ordering format changes the arithmetic. A chance of 70% per question is not the same as 70% per pair. If a round counts as won only on a perfect order, the odds stack up. By rough calculation, treating pairs as independent (they are not quite), a 70% chance of a perfect order needs about 89% accuracy per pair with 3 items, 94% with 4 and 96.5% with 5. A random guess gets a perfect order 1 in 24 times with 4 items and 1 in 120 with 5.
- That arithmetic may explain why testers "could not crack it", if a round is judged all-or-nothing. It is worth checking against Triviw's real scoring, which I did not review.
- Levers that should tune difficulty in ordering without new content: fewer items in the early rounds, wider gaps between the numbers, better-known things, and allowing a close-enough answer. These are untested design ideas.
- At low traffic, 100 players per item means a small pool should be rated first. Concentrating new players on a compact starter set would rate it quickly. Until then, seed difficulty from how far apart the numbers are and how famous the items are.
- Because percent-correct breaks under adaptive serving, any logged "percent correct" per item becomes misleading once serving turns adaptive. Elo or similar should be used from the start of adaptation.
- The dynamic rule (last ten answers) is simple enough to build first, and it reduces the risk of picking the wrong target.
- The "quick start" finding is a hint in favour of letting people pick a topic, since knowledge is patchy by subject. The authors attribute the difference to learner preferences and system details, so it is not a clean comparison.

### Gaps
- One search excerpt claimed Wilson said the 85% rule probably will not apply to students. I could not trace or confirm it, and the Inverse interview reads the other way, so it should not be quoted.
- No published test of target success rates in a commercial trivia game was found. The geography site is the nearest match, and it is an educational tool with mostly Czech users.
- No research on difficulty calibration for ordering or ranking questions specifically was found.
- How Trivia Crack, QuizUp or Kahoot calibrated questions was not found.
- Whether a learning-based "best" difficulty also suits play for fun is unresolved. The geography study measured learning and engagement together, and most sources are about learning.

## Which scoring keeps giving progress, and how does loss framing affect retention?

### Takeaway
Streaks and leaderboards have the best company-reported numbers, and the effect of losing is measurable: three straight losses nearly double one-week drop-off compared with safer recent histories. Duolingo's own account is that streaks begin as a reward and turn into loss aversion later. A freeze exists to stop one missed day from ending the habit.

### Cited Findings
**Streaks**
- Early on, each extension feels like a win (2 to 3 days is +50%; 200 to 201 is +0.5%). Later, Duolingo says loss aversion is the main driver. — [Duolingo blog, Jan 2022](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- A new animation after a streak raised the chance a brand-new learner was still active 7 days later by 1.7%. Letting people equip two Streak Freezes raised daily active learners by 0.38%. Company-reported. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Learners reaching a 7-day streak are 3.6 times more likely to complete their course. This is a correlation with no method given. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Freezes exist to prevent demotivation after a broken streak, citing a University of Pennsylvania and UCLA study suggesting that some slack can motivate more than rigid rules. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Retention is most fragile in the first seven days. Tying early streaks to XP confused users, and one lesson a day worked better. Changing a button from "continue" to "commit to my goal" significantly increased retention (no figure given). Streaks cannot compensate for a weak product. This comes from a podcast summary. — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/behind-the-product-duolingo-streaks)

**Conflict to note**
- A student case study says Streak Freeze "reduced churn by 21%" and that 7-day streak users are "3.6x more likely to return daily". Neither appears in Duolingo's own post, which says 3.6x more likely to *complete the course*. Do not use the case study's versions. — [Case study](https://jiwonvyoo.github.io/portfolio/case/duolingo/duo.html); [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)

**Leaderboards and XP**
- Leaderboards increased overall learning time by 17% and tripled highly engaged learners (at least 1 hour a day, 5 days a week). D1 and D7 improved with statistical significance. Company-reported by former Duolingo CPO Jorge Mazal. — [Lenny's Newsletter, Feb 2023](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Over four years, retention of current users rose 21%, which Mazal describes as a reduction in daily churn among the best users of over 40%. The share of daily users on a 7+ day streak almost tripled to more than half. — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Mazal cautions that the link between long streaks and staying is likely partly selection bias. An early moves counter added to lessons was "completely neutral", so not all game-like additions help. — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)

**What a loss does**
- EA data, 36.9 million 1v1 matches from 1.68 million players in the first half of 2016. Seven-day churn by last three results (W win, L loss, D draw): DLW, LLW, LDW and DDD were 2.6-2.7%; WWW was 3.7%; DLL, LWL and LDL were 4.6-4.7%; WWL was 4.9%; LLL was 5.1%. [Full text] — [EOMM, Chen et al., WWW 2017](https://arxiv.org/pdf/1702.06820)
- In a simulation on that data, the engagement-optimised matcher kept 0.7% more players per round than skill matching, and the authors extrapolate to 15% after 20 rounds. This is a simulation and was not a live test. Its model defined churn as not playing within eight hours. — [EOMM](https://arxiv.org/pdf/1702.06820)
- The paper is contested: one critic argues its churn measure and framing are misleading. — [Shokrizade, Substack](https://raminshokrizade.substack.com/p/127-eomm-the-big-lie-that-was-used)
- [Excerpt only] A study of 42 days of logs from Everybody's Marble found being matched with weaker opponents reduces churn more than fair matches, while consecutive wins can raise it. — [JoVE record](https://visualize.jove.com/38318006)
- Easier difficulty raised retention without lowering long-run spending in a randomised trial, which is the opposite of the fear that generosity costs money. — [Ascarza et al.](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf)
- Chess.com keeps a timed Rush score that cannot lower a player's rating, and separately awards Puzzle Points alongside the rating. — [Chess.com help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work); [Chess.com announcement](https://www.chess.com/news/view/announcing-new-puzzles-rating-system)

### Inferences
- A round that ends on a win is the pattern to aim for. In the EA table, the lowest-risk histories with a loss in them end with a win (LLW, DLW, LDW), while straight wins (WWW) are not the safest. This is correlational and from a competitive game, but it fits a simple rule: after two misses, serve one that is very likely to be right.
- Two numbers, as Chess.com does: visible points that only ever go up, and a hidden skill number that goes up and down to choose questions.
- Partial credit is a natural fit for ordering, since most answers are partly right. Showing "4 of 5 in the right place" turns a failed round into visible progress. It should feed the points shown to the player, while the hidden rating should be judged on honest performance. No published test of partial credit in ordering games was found.
- Streak design: the first 7 days matter most, the requirement should be simple (one game a day counts), and a free freeze should exist from the start. Streak loss framing should come only after there is something to lose.
- Personal best is the score that works when a player is not good at trivia, since it compares them only with themselves. Monkeytype and Puzzle Rush both centre on it, but neither has published evidence of its effect.

### Gaps
- No controlled study of loss framing on retention in a casual knowledge game was found. The Duolingo statement about loss aversion is a company explanation, not an experiment.
- Duolingo's streak wager is not covered in anything retrieved.
- The size of the "commit to my goal" change has not been published.

## What are typical day-1 and day-7 retention numbers, and what makes the first session work or fail?

### Takeaway
A typical mobile game keeps about 22-25% of players the next day and about 4% at day 7. Trivia has historically been among the best genres for early retention, with one 2024 table showing about 32% and 8%. These are app-install figures, so they can only be a loose guide for a browser game.

### Cited Findings
| Source | D1 | D7 | D28-30 | Scope |
|---|---|---|---|---|
| [GameAnalytics 2019 via WN Hub](https://wnhub.io/news/analytics/item-2261) | Median about 25%; 40%+ is excellent; best trivia titles up to 48% (highest genre) | Median 5%; 14% is top 15%; top trivia and puzzle titles 15-25% | not given | All genres |
| [GameAnalytics Q1 2024](https://gameindustrylibrary.com/documents/q1-mobile-games-benchmarks-2024) | Median 22.91% | Median 4.20% | Median 0.85% | Over 10,000 games |
| [Same report: Trivia](https://gameindustrylibrary.com/documents/q1-mobile-games-benchmarks-2024) | 32.09 | 8.18 | 1.89 | Table is unlabelled (see caveat) |
| [Same report: Word](https://gameindustrylibrary.com/documents/q1-mobile-games-benchmarks-2024) | 35.98 | 15.32 | 5.92 | Table is unlabelled (see caveat) |
| [GameAnalytics 2025 (2024 data) via GameDev Reports](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks) | Top 25%: 26.48-27.69%; bottom 25%: 10-11.5% | Median 3.42-3.94%; top 25%: 7-8% | 75% of projects below 3% | All genres |
| [GameAnalytics 2026 via GameDev Reports](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game) | Top 25% just above 30%; top 10% about 40%; top 1% 64-68% | Median just under 4%; top 25% 6-7%; top 10% 11-12% | Median 0.69-0.79%; top 25% 1.6-1.8% | Mobile, titles with 1,000+ monthly users |

- Caveat on the 2024 trivia and word rows: the page does not label these columns, and it inconsistently describes the data as "top-performing" and "global median". Treat them as indicative. — [Game Industry Library](https://gameindustrylibrary.com/documents/q1-mobile-games-benchmarks-2024)
- GameAnalytics groups trivia with board, card, casino and word as "classic" genres that consistently beat casual and mid-core in retention. — [Game Industry Library](https://gameindustrylibrary.com/documents/q1-mobile-games-benchmarks-2024)
- Median session length is 5-6 minutes; the top quarter reach 8-9 minutes. — [GameDev Reports](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks)
- Sports, Racing and Tabletop casual games show D1 of 33-36% and D30 of 8-11% in the 2025 Appodeal report (Android, USA, over 10,000 games). Trivia, word and puzzle figures are behind its paywall. — [Appodeal via Game Industry Library](https://gameindustrylibrary.com/documents/mobile-casual-benchmarks-report-2025)

**What makes the first session work or fail**
- Easier early questions measurably keep people in the first session: 89.2% vs 81.2% still playing after 10 answers. — [Papoušek et al. 2016](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)
- Designers on the Metacore panel name clear core mechanics, calibrated guidance, a feeling of freedom, frictionless early progress and rewards from the start. They also warn that too much guidance frustrates players. This is opinion, with no numbers. — [PlaytestCloud](https://start.playtestcloud.com/blog/perfecting-the-first-time-user-experience-in-mobile-games)
- King tracks "time to abandon" and "time to pass" and wants new content to be fun "on first contact", since it cannot beta test everything. — [mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/); [AP via ClickOrlando](https://www.clickorlando.com/business/2025/05/11/how-candy-crush-uses-ai-to-keep-players-coming-back-to-its-puzzles/)
- Duolingo deliberately stopped prioritising new-user retention in favour of keeping current users, finding the latter had about 5 times the effect on daily users of the next best metric. This is a useful counterweight to fixing only the first session. — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- [Excerpt only] HQ Trivia's and QuizUp's published post-mortems centre on leadership, format fatigue and monetisation, and none of the excerpts I saw blames question difficulty. — [The Hustle](https://thehustle.co/hq-trivia-audience-dire-straights); [Productmint on HQ](https://productmint.com/what-happened-to-hq-trivia/); [Productmint on QuizUp](https://productmint.com/what-happened-to-quizup/)

### Inferences
- The 2026 top-quartile D1 is higher than the 2025 one even though the 2026 report says D1 declined. The likely reason is the 1,000+ monthly user filter in the 2026 figures, so the two rows should not be compared directly.
- Trivia is not an unusually bad genre for retention. It has been among the better ones, so the maker's worry about consistency is not reflected in the benchmarks. Whether Triviw's particular format achieves this is untested.
- Rough targets for a Triviw test with real players, if the app figures are loosely applicable: D1 of 30%+ and D7 of 8%+ would match the better trivia performers. A browser game with no install probably comes in lower, because an install is itself a commitment, and no web-game benchmark was found to confirm this.
- "Hit Play, could not crack it, found it boring and left" describes failure at the very first contact. The first thing to measure is the percentage who complete question one, then the first 10 questions, and how many got a success.
- A cohort of test users is too small to measure D7. Completion and success rate in the first session are the measures that can be read with few players.

### Gaps
- No trivia-specific 2025-2026 retention benchmark was openly available. The trivia and word values above are from an unlabelled 2024 table.
- No retention data was found for web-only daily games, including Wordle.
- Liftoff and AppsFlyer benchmarks were not retrieved because the search budget ran out.
- No published data on the ideal first session length for trivia.

## What is the "aha moment" for knowledge games?

### Takeaway
I found no published research that defines the aha moment for knowledge or trivia games. The closest evidence points to fairness and first-contact success: the player must feel the answer was knowable, and must feel smart quickly.

### Cited Findings
- Wardle chose answers "you've likely heard" so the player does not feel the game has cheated them. — [Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- Sharing an emoji grid let people share their solving journey. Wardle described it as a way to share that story easily, and it was only comparable because everyone had the same word. — [Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- King's reasoning is that easy levels can be dull and hard levels can be fun, so difficulty and enjoyment must be measured separately. — [mobilegamer.biz](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/)
- Competence feeds enjoyment. — [Schmierbach et al. 2014](https://pure.psu.edu/en/publications/no-one-likes-to-lose-the-effect-of-game-difficulty-on-competency-/)
- Streaks in early days feel like wins; Duolingo cites first-week habit as the fragile window. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit/); [Lenny's Newsletter](https://www.lennysnewsletter.com/p/behind-the-product-duolingo-streaks)

### Inferences
- The aha moment in Triviw is likely to be the moment a player realises they can *reason* their way to an answer without knowing the numbers. For example, they may not know any exact figure and still see which item must be bigger. This suits ordering better than recall trivia, because partial knowledge counts. It is my hypothesis and needs testing.
- A second candidate is the surprise at the reveal: seeing the real numbers and being shocked by one. This is where "boring" may be fixed, since the reward for a wrong answer can still be a good fact. King's distinction suggests the same: a level can be hard and still be fun.
- One way to test it: show first-time players a round they will almost certainly solve by reasoning, then compare who continues against a control group.
- Why this answers "a user may not know a lot of things": the game does not need players to know things if the question can be solved by reasoning about magnitudes. This makes it closer to Matiks' model of a skill anyone can use, and it is the strongest argument available for the ordering format.

### Gaps
- No academic or industry study of the aha moment in knowledge games was found. A dedicated search could not run because the search budget ran out.
- Whether surprise at the answer drives return visits to trivia games is unmeasured in the sources gathered.
- Whether people can actually reason through Triviw's items without prior knowledge needs a real test.
