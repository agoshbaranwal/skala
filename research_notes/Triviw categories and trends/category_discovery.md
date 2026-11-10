# Category discovery and first-minute content matching for Triviw

Evidence tags used on every finding, so the writer can weigh them:
**[Read]** = I opened the page or extracted the full paper text and checked the claim there.
**[Index]** = the page refused the fetch (403 or 503), so the text comes only from the search index's excerpt of that page.
**[Snippet]** = not opened; taken from a search result summary. Treat as a lead, not as confirmed.
Sources older than 2016 are marked (pre-2016) and kept only where nothing newer replaces them.

## How do QuizUp, Sporcle, Trivia Crack, Kahoot, Duolingo, Netflix, Spotify, TikTok, YouTube Shorts, Pinterest and Reddit onboard interests, and what results have they published?

### Takeaway
Almost nobody publishes the number that matters here (picker versus no picker on retention). The best-documented pattern is an optional interest step backed by a popular or segment-based default, and the strongest published numbers concern how well a picker is localised and when it is asked, not whether it exists.

### Cited Findings
**TikTok**
- TikTok does ask: it invites new users to pick categories such as pets or travel. Anyone who does not pick sees "a general feed of popular videos until it has more input" [Read] — [TechCrunch, 2020](https://techcrunch.com/2020/06/18/tiktok-explains-how-the-recommendation-system-behind-its-for-you-feed-works)
- The first likes, comments and replays trigger an early round of personalised recommendations. Finishing a longer video is "a strong indicator of interest", while device and account settings carry less weight [Read] — [TechCrunch, 2020](https://techcrunch.com/2020/06/18/tiktok-explains-how-the-recommendation-system-behind-its-for-you-feed-works)
- A product teardown also describes TikTok onboarding as opening with an interest pick [Snippet] — [Appcues GoodUX](https://goodux.appcues.com/blog/tiktok-user-onboarding)
- TikTok's own post returned a 503, so the wording above is TechCrunch's report of it — [TikTok Newsroom](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you)

**Pinterest**
- Reworking the new-user topic picker for non-US users "increased new user activation and retention by 5–10 percent". Local popular interests were combined with the user's country to suggest topics. Offered first in French, German, Japanese, Portuguese and Spanish (2016) [Index] — [Pinterest Engineering](https://medium.com/pinterest-engineering/personalizing-pinterests-new-user-experience-abroad-60f8f55177ac)
- Across more than 20 onboarding experiments (2018): asking for gender before registration raised activation about 7% but cut Google signups about 30%. Moving the question after signup, despite adding a step, raised onboarding completion 11%. The team concluded that timing of signal collection is critical [Index] — [Pinterest Engineering](https://medium.com/@Pinterest_Engineering/exploring-effective-user-signals-585507d8e926)

**Deezer** (not on the list, but the closest published production case)
- New users are offered artists "from various music genres" to add to favourites. Age and country from registration, plus whatever they do on day one, go into a model that assigns them to a cluster of established users. They are then shown what is most popular in that cluster [Read] — [Briand et al., KDD 2021](https://arxiv.org/pdf/2106.03819)
- In the offline dataset, 77% of new users streamed at least once on registration day and 95% had some interaction; only 5% had demographics alone [Read] — [Briand et al., KDD 2021](https://arxiv.org/pdf/2106.03819)

**Netflix**
- The 2015 paper describes the homepage (about 40 themed, labelled rows), not a signup survey; a keyword check of the full text found nothing on a new-member taste step [Read] — [Gomez-Uribe and Hunt](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)

**YouTube**
- YouTube Music has run preference elicitation at onboarding: an algorithm chooses which artists to show, and users scroll, select as many as they like and press Done. The abstract says experimental results exist but gives none [Read for abstract; interface detail Snippet] — [Meshi et al., ICML 2023 workshop](https://icml.cc/virtual/2023/29091)
- On a short-form video platform, regular A/B tests of exploration often show neutral or negative engagement, even when longer-term value is positive. The search result does not name Shorts [Snippet] — [Su et al., WSDM 2024](https://arxiv.org/html/2305.07764v2)

**Spotify**
- Described from outside as a "taste onboarding" with repeated rounds of artist selection and dynamic suggestions; no first-party results found [Snippet] — [2020 teardown](https://medium.com/@smarthvasdev/deep-dive-into-spotifys-user-onboarding-experience-f2eefb8619d6); [Leanplum](https://www.leanplum.com/?p=12186)
- Users complain the artist pick is a one-time event they cannot redo [Snippet] — [Spotify Community](https://community.spotify.com/t5/Your-Library/Redo-the-onboarding/m-p/4997907/highlight/true)

**Reddit**
- In 2017 Reddit removed default communities partly to test new signup experiences, "including trying out categories" [Snippet, via a third-party mirror of r/changelog] — [r/changelog](https://redlib.ssps.io/r/changelog/comments/65x4a7/testing_a_new_sign_up_experience/dge130z/?context=3)
- A commenter citing Reddit analysis said new users pointed to a more general community retained better than those pointed to a more focused one. This is a second-hand forum claim, not a published result [Snippet] — [r/DeutscheMods, 2021](https://lr.eu.psf.lt/r/DeutscheMods/comments/qidz4p/deutsches_reddit_f%C3%BCr_neue_nutzer/hijlv2m/?context=3)

**Duolingo**
- Lets people take a lesson before signing up. Moving the signup screen back "led to about a 20% increase in DAUs", and later tuning of skippable and forced signup walls added 8.2% (DAU = daily active users). Forced walls "perform significantly worse" without skippable ones first [Read] — [First Round Review, 2017](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker)

**Trivia games**
- QuizUp: the published story is social, not topic-matching. Users who played friends regularly stayed much longer (grouped-data correlation, no rates given), which made social the main goal of QuizUp 2.0. It offered 550+ topics [Read] — [Amplitude, 2016](https://amplitude.com/blog/quizup-data-driven-culture)
- QuizUp ran an editorial board that watched what people played and suggested new topics (pre-2016) [Snippet] — [Fortune, 2014](https://fortune.com/2014/03/06/how-hit-trivia-app-quizup-survived-the-hype-cycle/)
- A claimed 60% retention lift from behaviours found in Amplitude is a vendor webinar line with no visible data [Snippet] — [Amplitude webinar](https://info.amplitude.com/RetentionisKingforQuizUp_Registration.html)
- Trivia Crack removes the choice entirely: a six-category wheel decides the topic of each question [Snippet] — [GameSkinny review](https://www.gameskinny.com/66iq0/review-trivia-crack-will-challenge-your-knowledge-and-friendships)
- Sporcle is browse-led: a categories page, sorting by popularity and ratings, daily and all-time popular lists, curator picks and a Random Quiz option. The all-time list is led by evergreen quizzes such as the 50 States [Snippet; site snapshots] — [Categories](https://sporcle.com/categories); [All-time popular](https://www.sporcle.com/popular/alltime/8); [Editors](https://www.sporcle.com/editors)

### Inferences
- The idea of "TikTok-style, no questions" is not what TikTok described. Its 2020 model was an optional question plus a popular feed for those who skip.
- Trivia games split into two models: the game picks for you and rotates topics (Trivia Crack), or a browsable catalogue (Sporcle). Triviw currently has a browsable catalogue sitting below a Play button, so a player who only presses Play gets neither.

### Gaps
- Kahoot: my searches returned nothing on how it matches people to content.
- QuizUp's first-session topic flow: no source describes it, and I found no data on it.
- Sporcle: no onboarding or retention data.
- Netflix's signup taste step: not confirmed from any source I could open.
- Spotify and Reddit: no first-party numbers on interest selection.
- YouTube Shorts: no published new-user onboarding result found.

## Does interest selection at onboarding raise retention or add friction, compared with learning from behaviour?

### Takeaway
I found no public experiment that isolates a picker against no picker on retention. The evidence that does exist points to asking late, keeping it optional, and combining it with behaviour; pure behaviour needs many signals quickly, and pure questions depend heavily on timing.

### Cited Findings
- Pinterest's two sets of numbers compare a better picker with a worse one and an earlier question with a later one; neither is picker versus none [Index] — [Pinterest 2016](https://medium.com/pinterest-engineering/personalizing-pinterests-new-user-experience-abroad-60f8f55177ac); [Pinterest 2018](https://medium.com/@Pinterest_Engineering/exploring-effective-user-signals-585507d8e926)
- Deezer found registration-day streams on their own "hardly" beat popularity on one embedding type, showing "the limits of a direct use of sparse usage data in cold start settings". Combining sparse behaviour with demographics and cluster assignment did better [Read] — [Briand et al., KDD 2021](https://arxiv.org/pdf/2106.03819)
- In a user study, most people, especially domain experts, were most satisfied with a hybrid of explicit and implicit preference capture, while novices and maximisers seemed to benefit more from a non-personalised option (2011, pre-2016) [Snippet] — [Knijnenburg et al.](https://typeset.io/pdf/each-to-his-own-how-different-users-call-for-different-zvsxih3x51.pdf)
- Implicit signals are absent when a user first joins, and users were willing to give explicit feedback when it gave them a sense of control [Snippet] — [Microsoft Research](https://microsoft.com/en-us/research/uploads/prod/2020/10/who.does_.not_.like_.dinosaurs.pdf)
- One single-app analysis reports 49% of people dismissed a starter picker without choosing. The sample was small (n=125 in one arm) and it blames a timing bug for part of the effect, so this is anecdote only [Snippet] — [trove analyses](https://trove-analyses.pages.dev/)
- A Product Hunt post claims doubled day-7 retention from a sequence that includes picking interests, but the design is not visible and the picker's share cannot be isolated [Snippet] — [Murror](https://www.producthunt.com/p/murror/the-onboarding-trick-that-doubled-our-day-7-retention)

### Inferences
- Behaviour-only works for TikTok because one person generates many signals per minute. A Triviw round yields few signals, so behaviour alone will take too long to learn in the sessions that matter.
- The Pinterest and Duolingo results together suggest: let people play first, then ask once they have a reason to answer.

### Gaps
- A head-to-head of explicit picker against implicit-only on day-1 or day-7 retention. I could not find one, and most academic work here is 2003 to 2012.
- How many topics a picker should offer or require. The Pinterest text I could reach does not state it.

## How should a default "Play" choose content for someone who has told you nothing?

### Takeaway
Popular is the safe floor, popular within a likely segment beats it, and the content should sit at a high success rate. Evidence that a round should span several topics is thinner but points the same way.

### Cited Findings
- TikTok's fallback for people who skip is a general feed of popular videos [Read] — [TechCrunch, 2020](https://techcrunch.com/2020/06/18/tiktok-explains-how-the-recommendation-system-behind-its-for-you-feed-works)
- At Deezer, global popularity was the worst method offline, "although performances are still fairly good for such a simple strategy" [Read] — [Briand et al., KDD 2021](https://arxiv.org/pdf/2106.03819)
- Deezer's month-long 2020 A/B test on new users showed "significant improvements" in display-to-stream and display-to-favourite rates for its segment-based system (recommending playlists in a home carousel), against the previous country-based system. Exact values appear only in a chart and cohort sizes are withheld [Read] — [Briand et al., KDD 2021](https://arxiv.org/pdf/2106.03819)
- Netflix's main ranker "works better when we blend personalized signals with a pretty healthy dose of (unpersonalized) popularity". Similar-title lists with stronger popularity influence beat ones that looked more relevant [Read] — [Gomez-Uribe and Hunt](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)
- In two online experiments (10,000 and 70,000 players, a maths game), "subjects were more engaged and played longer when the game was easier". In the first experiment the effect was linear. The easiest conditions still averaged under 70% success, so the authors say they may have measured only one side of the curve and the true peak could lie elsewhere (2013, pre-2016) [Read] — [Lomas et al., CHI 2013](https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf)
- The same authors hypothesise that more items raised engagement by adding diversity and novelty to play [Read] — [Lomas et al., CHI 2013](https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf)

### Inferences
- For a stranger, Play should draw on the most broadly known topics, with items most people can place correctly.
- Mixing topics inside the first round also does discovery work: the round itself shows that different categories exist, in the way Trivia Crack's wheel does.
- The Lomas caveat matters: it was a maths game and easier also meant slower learning. That cost does not apply to a trivia game played for fun.

### Gaps
- No trivia-specific test of popular, easy or mixed defaults was found.
- No published target success rate for a sort-into-order game. Ordering by number may behave differently from single-answer trivia.

## What home-screen layouts help category discovery, and what does choice overload research say?

### Takeaway
The clearest number is Netflix's: people give it about 60 to 90 seconds and one or two screens. Categories further down the page are outside what most people look at; choice overload is real only under certain conditions, and a new user meets several of them.

### Cited Findings
- "A typical Netflix member loses interest after perhaps 60 to 90 seconds of choosing, having reviewed 10 to 20 titles (perhaps 3 in detail) on one or two screens", after which the risk of abandoning "increases substantially" (published December 2015) [Read] — [Gomez-Uribe and Hunt](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)
- Netflix uses labelled theme rows: genre, Because You Watched, Popular, Trending Now and Continue Watching. Which rows appear and in what order is itself personalised from tens of thousands of candidates, balancing relevance with page diversity [Read] — [Gomez-Uribe and Hunt](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)
- Recommendations influence about 80% of hours streamed at Netflix and search the remaining 20% [Read] — [Gomez-Uribe and Hunt](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)
- Deezer treats home carousels as a personalisation problem and tests them on a large playlist task; the abstract gives no figures [Read] — [Bendada et al.](https://arxiv.org/abs/2009.06546)
- User research on carousels is thin. Eye-tracking studies are scarce, and browsing may differ from top-down list scanning [Snippet] — [de Leon-Martinez, 2023](https://arxiv.org/html/2307.01866v1); [Loepp and Ziegler, 2023](https://interactivesystems.info/publications/how-users-ride-the-carousel-exploring-the-design-of-multi-list-recommender-interfaces-from-a-user-perspective-2023)
- A controlled recipe-finding study (47 participants) tested whether row titles guide search; tracking criteria across separate rows raises the mental load. I did not see its result [Snippet] — [CEUR-WS Vol-4261](https://ceur-ws.org/Vol-4261/short2.pdf)
- Meta-analysis of 50 experiments (N=5,036) found a mean choice overload effect of "virtually zero", with considerable variance between studies (2010, pre-2016) [Snippet, abstract text] — [Scheibehenne et al.](https://www.econbiz.de/Record/can-there-ever-be-too-many-options-a-meta-analytic-review-of-choice-overload-scheibehenne-benjamin/10008756224)
- A later meta-analysis (99 observations, N=7,202) found overload appears reliably under four conditions: complex choice sets, difficult decisions, uncertain preferences, and a goal of minimising effort (2015, pre-2016) [Snippet, abstract text] — [Chernev et al.](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual/)
- Later reanalyses dispute the strength of these findings and show the moderator effects vary by outcome measure [Snippet] — [Frontiers in Psychology, 2022](https://www.frontiersin.org/articles/10.3389/fpsyg.2022.800528)

### Inferences
- If Netflix members stop at one or two screens, a Triviw visitor who has a big Play button on the first screen has no reason to scroll. This matches the test users' behaviour, but it is an inference from a different product.
- A new visitor fits at least two of Chernev's four conditions: uncertain preferences and a low-effort goal. A small set of big labelled categories near Play is safer than many rows.
- Search should not carry discovery. At Netflix it serves a minority of viewing, and a visitor who does not know the catalogue has nothing to search for.

### Gaps
- No A/B result found comparing a single Play button with visible categories on one screen, in any quiz or casual game.
- No published data on whether "because you liked" rows help in a very small catalogue. Netflix's rows assume a huge one.
- Netflix artwork personalisation: its blog returned 403, and the secondary write-ups give no reliable figures, so I have left it out.

## How do casual games avoid a first session that is too hard or too boring?

### Takeaway
Controlled tests favour easier early play and tuning difficulty to where people quit; the widely repeated industry stats are mostly uncited. Treat the first minute as a measured funnel, not a matter of opinion.

### Cited Findings
- EA's adaptive difficulty in a mobile match-three game, in A/B tests against random difficulty with the treatment group growing from 10% to 70%: rounds played rose 4.4% to 7.9% and gameplay minutes 4.4% to 9.0%, with neutral effect on revenue [Read] — [Xue et al., WWW 2017](https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf)
- EA modelled churn separately after winning and after losing at each level and attempt. When the system kept recommending easier settings for a level, designers treated that as a sign to lower its default difficulty [Read] — [Xue et al., WWW 2017](https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf)
- A GDC 2016 deck states that 48% of churned players left over unbalanced difficulty, that "a game that is too easy will cause less retention issues than a game that is too difficult", and that more than half of new players are novices. None of these cites a source [Read] — [deltaDNA and Thumbspire](https://www.slideshare.net/slideshow/gdc-top-soft-launch-strategies-for-awesome-metrics/72910231)
- The same deck advises a "real focus on first 60 secs" and reports one studio lifting day-1 retention from 15% to 25% in two iterations [Read] — [deltaDNA and Thumbspire](https://www.slideshare.net/slideshow/gdc-top-soft-launch-strategies-for-awesome-metrics/72910231)
- Fewer than 40% of players return to a free-to-play game after one session, from a 2013 GDC talk reported second-hand (pre-2016) [Snippet] — [Game Developer](https://www.gamedeveloper.com/design/16-reasons-why-players-are-leaving-your-game)
- A studio reports raising day-1 retention to about 20% largely through level design, including stripping a mechanic out of the earliest levels [Snippet] — [PocketGamer.biz](https://www.pocketgamer.biz/how-level-design-saved-the-game-with-a-20-r1)
- Vendor posts citing 2019 GameAnalytics benchmarks give targets of about 35% day 1 (50% for hyper-casual), 11% day 7 and 4% day 28 [Snippet] — [Riseup Labs](https://riseuplabs.com/game-retention-metrics/)

### Inferences
- "Couldn't crack it, found it boring" may be one problem rather than two: failure with no sign that something better was available.
- The per-item success rate and where people quit are the two things Triviw should measure first. EA's method needs only those.

### Gaps
- No first-session data from any trivia or ordering game.
- I could not reach the original 2013 GDC talk or the 2019 GameAnalytics report, so those figures are second-hand.

## What A/B results or numbers have product teams published?

### Takeaway
Few numbers exist, and only some are about content matching. The ones below are ranked by how directly they bear on Triviw, and each is tied to the conditions it was measured under.

### Cited Findings
- Directly about matching new users to content:
  - Pinterest localised interest picker: +5 to 10% activation and retention, international users [Index] — [Pinterest Engineering](https://medium.com/pinterest-engineering/personalizing-pinterests-new-user-experience-abroad-60f8f55177ac)
  - Deezer segment-based recommendations for new users: significant improvement over a country-based system, month-long test, values shown only in a chart [Read] — [Briand et al., KDD 2021](https://arxiv.org/pdf/2106.03819)
- About when to ask:
  - Pinterest gender question before signup: about +7% activation, about -30% Google signups; moved after signup: +11% onboarding completion [Index] — [Pinterest Engineering](https://medium.com/@Pinterest_Engineering/exploring-effective-user-signals-585507d8e926)
  - Duolingo signup moved back: about +20% DAU; later wall tuning +8.2% DAU [Read] — [First Round Review](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker)
- About difficulty:
  - EA adaptive difficulty: +4.4 to 7.9% rounds, +4.4 to 9.0% minutes, match-three game [Read] — [Xue et al., WWW 2017](https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf)
  - Thumbspire: day-1 retention 15% to 25% across two iterations; a case study with no control group shown [Read] — [deltaDNA and Thumbspire](https://www.slideshare.net/slideshow/gdc-top-soft-launch-strategies-for-awesome-metrics/72910231)
- Testing practice from Duolingo: ship at 1% or better; about 100,000 daily users for reliable significance; new apps should aim for tests worth 20 to 30%; at most three arms [Read] — [First Round Review](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker)
- Caution: a widely shared Duolingo signup figure (10% to 12%) is described by its own author as hypothetical [Snippet] — [Data Pulse Weekly](https://datapulseweekly.substack.com/p/how-duolingo-skyrocketed-its-growth)

### Inferences
- Triviw, still at the test-user stage, is presumably far below 100,000 daily users (I have no traffic figures), so it cannot detect small lifts. Only large, obvious changes are testable, which favours a bold change such as putting categories on the first screen over fine-tuning.
- Published lifts come from companies that chose to publish successes, so they likely overstate what a typical change delivers.

### Gaps
- Pinterest's numbers could only be read through the search index because Medium refused the fetch; the original posts should be checked before quoting them publicly.
- Most figures are relative, and none reports a day-30 effect for an interest picker.
- No retention curves were published for Duolingo's delayed signup, only daily active user changes.
