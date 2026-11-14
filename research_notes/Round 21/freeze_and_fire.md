# Streak freezes and a fire that reads as fire: research for Skala, Round 21

14 Nov 2026. Two questions: (1) how apps make a **streak freeze** (or repair, shield or pause) obvious at a glance, and
(2) what makes an **animated 2D flame** read as real fire rather than a wobbly blob.

**How this was gathered, and its limits (read first)**
- I used web search and page fetches only, with no browser. I could not see screenshots. Visual facts below come from
  three places: text descriptions, **verbatim image alt text** (marked "alt text"), and **files I downloaded and measured
  myself**. Those files are Google's animated Noto 🔥 Lottie, the Twemoji, Microsoft Fluent and Phosphor SVGs.
- Many help centres refused the fetch (Finch, BeReal, Calm, Elevate, Koobits, Duolingo Fandom wiki, Medium/uxdesign.cc).
  For those, I used what the search engine quoted from the page and say so.
- The session's web-search budget ran out near the end. Two physics points under Topic 2 (the speed-up with height,
  and the exact 0.48 coefficient) are marked **not verified in this session**.
- Where no source said something, the notes say **unknown**. Nothing is filled in from memory.

---

## TOPIC 1: Streak freezes, repairs, shields and pauses

### At a glance

| App | What they call it | Symbol (shape, colour) | How many, and how the count shows | How a covered day looks |
|---|---|---|---|---|
| **Duolingo** | Streak Freeze | Ice/blue. The freeze slots are **flame-shaped outlines**. The grant modal shows a melting ice block | Up to 2 equipped (5 with Streak Society). "You have 0 of 2 equipped" over **two blank flame outlines** | **Blue snowflake** on the calendar day. Practised days get ticks or orange. Missed days are grey |
| **Snapchat** | Restore (a Snapchat+ "freeze" was announced in 2023, launch unconfirmed) | ⌛ hourglass = *about to expire*. Restore is a **fire-emoji button** | First restore free. Then paid (price unconfirmed) | n/a (there's no streak calendar) |
| **TikTok** | Streak / Restore | Fire badge by the contact name. It **greys out** when at risk | Limited restores, number unknown | n/a |
| **Apple Fitness** | Pause Rings / Resume Rings | Rings **turn grey** while paused | Pause today, until Monday, until next month, or custom, up to 90 days | History view: unknown |
| **Brilliant** | Streak Charge | **Batteries** in the streaks section of Home | Max 2 | Unknown. The streak stays at the same count |
| **Monopoly GO** | Shields | Shield icon (colour not described) | Up to 3, shown **top right**. Extras turn into dice rolls | "One Shield will break" per blocked attack |
| **Finch** | Streak repair (Rainbow Stones) | **Hammer** on the missed day | "two items on hand" | The hammer appears on the missed day itself |
| **Chess.com** | (paused streak) | Flame that changes "in color and intensity" as it grows | 2-day grace, automatic | "Paused" state, look not described |
| **Todoist** | Vacation mode, Days off | Unknown | Settings toggles | Unknown |
| **Speak** | Streak Freeze, Streak Save | Streak icon **turns blue** when a save is available | Max 2 freezes, shown in "Streak Calendar" | Unknown |

### Per app

#### Duolingo: the most complete system, and the one most others copy
- **Name and promise.** "The Streak Freeze, which allows you to hit pause on your streak for a day"
  ([Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)).
- **Slots ("equipped").** Verbatim alt text of Duolingo's own screenshot reads: "Protect your 3 day streak! Restock your
  Streak Freezes to keep your streak safe. You have 0 of 2 equipped." It adds: "Below are two blank outlines of streak
  flames and a button to 'Refill streak freezes' for 400 gems." So **the empty slots are drawn in the streak flame's
  own shape** ([Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)).
- **Cap.** 2 for free users. Streak Society adds "3 additional freezes at every 100-day tier", up to 5
  ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)).
- **The two-freeze result.** Letting learners hold 2 did not lead to more days off. It raised daily active learners by
  **+0.38%** (relative) ([Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)). Mobbin
  reports that as "200,000 more people came back every day"
  ([Mobbin, 859 streak designs](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)).
- **Ice visual when freezes are granted.** Alt text reads: "We refilled your Streak Freezes for hitting your streak
  milestone!" and "with a melting ice block". The button is "PROTECT MY STREAK". Freezes are framed "as a refill, not a
  reward to claim" ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)).
- **Used silently.** "Duolingo applies freezes silently. There's no popup, no confirmation dialog, no 'use your
  freeze?' alert." The learner "sees a snowflake icon on the missed day in their calendar"
  ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)).
- **Calendar.** "checkmarks for completed days, blue snowflakes marking days that were saved by a freeze." The caption
  of a 21-day example reads: "orange flame, individual day icons, blue freezes filling in for missed days." A Perfect
  Week (no freezes) shows a "continuous orange bar across all seven days" and puts "a bright yellow halo" round the
  flame ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)). A day missed with no
  freeze is **grey**: "Days highlighted in orange: 1 through 13 ... The 14th is gray"
  ([Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)). The streak screen also
  carries a "Freezes used" stat beside "Days practiced"
  ([Revyl Atlas flow](https://revyl-landing.pages.dev/atlas/duolingo/flows/check-streak-calendar-and-history/),
  [Screensdesign](https://screensdesign.com/articles/mobile-app-streak-design-examples/)).
- **Where it lives.** You tap the flame counter at the top of the home screen to get the streak screen: Personal and
  Friends tabs, the month calendar, Days practised, Freezes used, and Streak Society
  ([Revyl Atlas](https://revyl-landing.pages.dev/atlas/duolingo/flows/check-streak-calendar-and-history/)). The
  settings screen is called "Streak Goal & Protection"
  ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)).
- **After a break.** "Earn Back" restores a broken streak if you finish a few lessons within a short window. The exact
  numbers aren't published ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)). In
  June 2026, a one-off Streak Revival let people bring back a 30+ day streak by doing 3 lessons in one sitting
  ([Android Authority](https://www.androidauthority.com/duolingo-revive-broken-streak-event-3673004/),
  [PocketGamer.biz](https://www.pocketgamer.biz/duolingo-is-restoring-lost-streaks-for-a-limited-time-aiming-to-recover-lapsed-users/)).
- **Unknown or unverified:** the exact shop icon of the Freeze item, and whether the top-bar flame itself turns blue on
  a frozen day. Only a low-quality FAQ site claims a "blue, frozen flame"
  ([calendar-uk](https://www.calendar-uk.co.uk/frequently-asked-questions/what-does-the-ice-mean-on-duolingo-streak)),
  and I could not confirm it.

#### Snapchat
- The 🔥 and a number sit on the Chat screen. **⌛ hourglass** = "your Streak is about to expire". The restore control is
  "the fire emoji button" ("Look for the fire emoji button to tell if your Streak can be restored")
  ([Snapchat Support](https://help.snapchat.com/hc/en-us/articles/7012394193684-What-are-Snapstreaks-and-how-do-they-work)).
- Restore launched in March 2023 under the headline "Keep the 🔥 going". The first restore is free, "with just one
  tap", and more can be bought. "Coming soon ... a new way for Snapchat+ subscribers to freeze their Streaks"
  ([Snap Newsroom 2023](https://newsroom.snap.com/en-GB/keep-the-streak-with-restore)). I found **no confirmation
  that this freeze launched** and no description of its icon.
- Group Streaks (Sept 2025): a lost Streak can be restored "within a week"
  ([Snap Newsroom 2025](https://newsroom.snap.com/infiniteretentionandgroupstreaks)).
- **A lesson in what's not self-explanatory.** There is a whole genre of explainer articles titled "what does the
  hourglass mean on Snapchat" ([Beebom](https://beebom.com/what-hourglass-mean-snapchat),
  [Screen Rant](https://screenrant.com/snapchat-hourglass-emoji-meaning-explained/),
  [Alphr](https://www.alphr.com/what-does-the-hourglass-mean-in-snapchat/),
  [Techjury](https://www.techjury.net/blog/what-does-the-hourglass-on-snapchat-mean/)). Even these articles disagree
  on how long the hourglass lasts.

#### TikTok (DM streaks, from May 2024)
- A fire badge with the day count sits by the contact name in DMs
  ([Stealth Optional](https://stealthoptional.com/apps/tiktok-streaks-what-is-it-how-to-start/),
  [Dataconomy](https://dataconomy.com/2024/05/31/what-is-tiktok-streak/)).
- The badge **turns grey** after a day without messages. "Restore" appears in the chat (you tap Restore, then Restore
  again) within **48 h**, with a limited number of restores
  ([Dexerto](https://dexerto.com/tiktok/how-to-restore-a-streak-on-tiktok-2971154)). All of this is third-party. I
  found no TikTok help page, and no freeze.

#### Apple Fitness (watchOS 11 / iOS 18)
- The button is "Pause Rings" (a green button on iPhone). The options are "Today", "Until Monday", "Until [Next Month]",
  or custom ([iMore](https://www.imore.com/health-fitness/apple-watch/how-to-pause-activity-streaks-in-watchos-11)), up
  to "90 days at a time"
  ([9to5Mac](https://9to5mac.com/2024/07/16/close-your-ringsbut-in-watchos-11-its-okay-if-you-dont/)).
- Paused rings **turn grey** and alerts stop. You end it with "Resume Rings"
  ([All Things How](https://allthings.how/how-to-pause-activity-streaks-with-ios-18),
  [iDownloadBlog](https://www.idownloadblog.com/?p=1013610)). How paused days look in the history view is unknown.
- Note: it's a **pause the user chooses**, not an automatic save. That's why plain grey works without a metaphor: the
  person pressed "Pause" themselves.

#### Strava
- Weekly streaks: you need at least one upload of 60 s or more per Monday–Sunday week. They show in Progress under the
  You tab. **There's no freeze, rest or repair**, only the option to upload a missed activity late
  ([Strava Support](https://support.strava.com/hc/en-us/articles/36553427481997-Streaks-on-Strava)). One unofficial
  case study describes a flame icon with the week count inside it
  ([mechanics-playbook](https://mechanics-playbook-next.pages.dev/case-studies/strava/)). That's unverified.

#### Finch
- The streak counts each day you open the app. You repair a missed day with **Rainbow Stones** (the official help page,
  as quoted by the search engine: [Finch Help](https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks)).
- "When you miss a day, it doesn't blank it or X it out. It shows a **hammer icon** you can use to repair it"
  ([Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)). "Streak Repair protects
  one or two skipped days". The repair inventory ("two items on hand") sits beside the calendar
  ([Screensdesign](https://screensdesign.com/articles/mobile-app-streak-design-examples/)). The hammer's colour is
  unknown.

#### Habitica
- There's no streak freeze. "Rest in the Inn" (now "pause damage" in settings) stops HP loss for missed Dailies. A
  missed Daily's own streak resets to zero
  ([Habitica Wiki](https://habitica.fandom.com/wiki/Rest_in_the_Inn), as quoted by search). Whether pausing also keeps
  the streak counters is unclear.

#### Todoist (Karma)
- "Vacation mode": "your streaks and Karma will remain intact". "Days off" lets you pick weekdays that don't count.
  Support can restore "your most recently broken streak" (up to 3 times per account)
  ([Todoist Help](https://todoist.com/help/articles/introduction-to-karma-OgWkWy)). Icons unknown.

#### BeReal
- A flame and number on your profile. Past streaks are kept in the Memories Calendar. A restore option appears only
  sometimes ("If the restore option doesn't appear...")
  ([BeReal Help](https://help.bereal.com/hc/en-us/articles/15951201919517-Streaks), quoted by search). Restore's look
  and limits are unknown.

#### NYT Games (Wordle and others)
- I found **no streak freeze**. The streak simply resets ([MacMyths](https://macmyths.com/how-wordle-results-and-streaks-work/)).
  BONGO (14 May 2025) "snapp[ed] 36,337 streaks"
  ([NBC New York](https://www.nbcnewyork.com/entertainment/entertainment-news/hardest-wordle-connections-games-2025/6436464/)).

#### Headspace and Calm
- Headspace: the run streak resets after 24 h without a counted meditation. There's no freeze. You email support if it
  reset in error ([Headspace Help](https://help.headspace.com/hc/en-us/articles/215730567-How-does-the-run-streak-feature-work)).
- Calm: you repair a broken streak by hand. Profile → History → "Add Session" for the missed day
  ([Calm Support](https://support.calm.com/hc/en-us/articles/360008704893), quoted by search).

#### Fitbod, Peloton, Lingokids, Khan Academy
- **Fitbod:** the streak counts consecutive *weeks* that meet the weekly goal, so a rest day can't break it. No freeze
  found ([Fitbod Help](https://help.fitbod.me/hc/en-us/articles/360013245993)).
- **Peloton:** daily and weekly streaks. The weekly number sits under a "blue dot calendar" on Profile → Overview. A
  missed day resets the daily streak. No freeze found
  ([Leah Ingram](https://www.leahingram.com/how-to-keep-a-peloton-streak-going/)).
- **Lingokids:** I found no daily streak. It uses stars and stickers instead
  ([Lingokids Help](https://help.lingokids.com/hc/en-us/articles/18393545177874-Rewards)).
- **Khan Academy:** a weekly streak (at least 1 proficient skill a week, Mon–Sun Pacific). No freeze. Users have asked
  for a "Holiday Break" button
  ([Khan Academy Help](https://support.khanacademy.org/hc/en-us/articles/46962453239437-What-is-a-streak-and-how-do-I-keep-it-going-in-the-reimagined-Khan-Academy-experience)).

#### Brilliant
- It's called a **Streak Charge**. Charges show on your Home page "in the streaks section (they look like batteries)".
  You can hold "a maximum of two". You earn one by completing a concept or practice. It applies automatically, and
  "does not count as a day of activity", so the count holds rather than grows
  ([Brilliant Help](https://brilliant.org/help/features/what-is-a-streak-charge/)). The streak's own icon isn't
  described on the help pages.

#### Chess.com
- A flame next to the username "will change in color and intensity as your streak grows". Miss a day and the streak is
  "temporarily paused instead of resetting immediately". You get a 2-day grace, then it resets. Lost streaks can't be
  recovered. The widget shows whether the streak is paused
  ([Chess.com Support](https://support.chess.com/en/articles/9714718-what-are-streaks)). The Daily Puzzle streak gives
  48 h to catch up through the Daily Puzzle Calendar
  ([Chess.com Support](https://support.chess.com/en/articles/8708990-how-does-the-daily-puzzle-work)).

#### Monopoly GO (shields, as a protection metaphor)
- You hold up to **3** shields (more at higher net worth). Capacity shows "at the top right corner". Each shield blocks
  one attack and "one Shield will break". Shields beyond the cap become dice rolls
  ([GamerTweak](https://gamertweak.com/get-use-shields-monopoly-go),
  [Sportskeeda](https://www.sportskeeda.com/esports/how-shield-work-monopoly-go)). Cosmetic skins exist
  ([Prima](https://primagames.com/gaming/how-to-get-different-shields-in-monopoly-go)). The icon's colour and the
  break animation are not described in any source I could read.

#### Others worth knowing
- **Speak:** the streak icon "will turn blue and show a save prompt" during the save window (24–48 h). Max "2 Streak
  Freezes at a time". The balance shows in the "Streak Calendar"
  ([Speak Help](https://help.speak.com/en/articles/11645358-streak-101-how-streaks-work-how-to-keep-them)).
- **Zwift** "Streak Savers": up to 2, earned every 12 straight weeks, shown "next to your Week Streak score"
  ([Zwift Insider](https://zwiftinsider.com/week-streaks)).
- **Paired**: one freeze a month, replenished automatically. **Alma**: "Vacation mode" for up to 14 days
  ([Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)).
- **Uxcel**: 2 a month ([Uxcel Help](https://help.uxcel.com/articles/11024400-what-is-streak-freeze)). **Knowt**: up to
  3, at 100 coins each ([Knowt Help](https://help.knowt.com/en/articles/10298042-what-is-a-streak-freeze)). "Streak
  Freeze" is the standard word across learning apps.

### Which design explains itself best

**Duolingo's, because it combines two signals:** (a) **the streak's own flame shape**, used for the freeze slots, plus
(b) **ice blue**, used for the item, the modal's ice block and the covered day. A snowflake marks the day on the
calendar.

Why that combination works (my judgement, drawn from the evidence above):
1. **It changes the symbol the player already knows instead of adding a new one.** The flame already means "my streak".
   Blue ice is a near-universal sign for "frozen, paused, kept as it was". Together they say "your streak, frozen", and
   that sentence *is* the item's name. A shield (Monopoly GO) says "protection" but not of what. A battery (Brilliant)
   needs the label. A hammer (Finch) means "fix after it broke". An hourglass (Snapchat) means "time is running out",
   and it has needed years of explainer articles.
2. **The count is shown as slots shaped like the thing they protect.** "0 of 2" sits over two *flame-shaped* outlines,
   so an empty slot already looks like "a streak with nothing guarding it".
3. **One colour code across the calendar.** Played = orange or tick, frozen = blue snowflake, missed = grey. You can
   read a covered day without a legend, because blue sits between "lit" and "dead".
4. **Size matters.** At hero size the flame can be shown frozen. At calendar-cell size Duolingo uses a **snowflake**,
   because a flame inside ice would be illegible at about 20 px.
5. **Plain grey is enough only when the user chose the pause** (Apple's Pause Rings). For an automatic save, the user
   needs to see *why* the day didn't break the streak, and grey looks like "missed".

---

## TOPIC 2: What makes an animated flame read as fire (flat 2D / vector)

### 2.1 How real fire behaves

- **Shape comes from buoyancy.** In normal gravity, convection pulls the flame upward into a teardrop. In microgravity
  "the flame becomes spherical, with a tendency to become bluer"
  ([Wikipedia: Flame](https://en.wikipedia.org/wiki/Flame)). So a **round blob reads as "not fire"**. The narrow,
  pointed top is what tells you hot gas is rising.
- **Colour zones run from base to tip.** Blue "near the base of candles where airborne soot is less concentrated".
  Yellow in the middle comes from glowing soot. A candle runs at about 1,100 °C, with hot spots of 1,300–1,400 °C, and
  the luminous interior can pass 1,500 °C. Colder parts are red, shifting to orange, yellow and white as it gets hotter
  ([Wikipedia: Flame](https://en.wikipedia.org/wiki/Flame)). For a stylised flame, that means a **pale hot core low and
  in the middle, and redder, cooler tips**.
- **Flicker is a rhythm, not noise.** It comes from "the periodic shedding of a toroidal vortex", and its frequency
  falls with size, **f ∝ D^-1/2** ([arXiv:1803.10400](https://arxiv.org/abs/1803.10400),
  [PolyU](https://polyu.edu.hk/me/news-and-events/news/2018/me-researchers-unveiled-the-secret-of-the-flicking-of-diffusion-flames)).
  - Search summaries of the flame-physics papers gave the coefficient f = 0.48·√(g/D) and "10 to 20 Hz" for lab-scale
    flames. **I could not open the full texts, so those numbers are not verified.** The coefficient does equal the
    classic pool-fire rule f ≈ 1.5/√D Hz.
  - Worked out from that rule: a **1 cm candle ≈ 15 Hz**, **10 cm ≈ 4.8 Hz**, **50 cm campfire ≈ 2.1 Hz**,
    **1 m ≈ 1.5 Hz**.
  - **Design consequence:** the speed of the main heave tells the eye how big the fire is. A fast jitter reads as a
    candle. A slow heave of about 0.5–1 s with quicker licks on top reads as a real campfire. Pixel artists say the same:
    "Big fire moves slower than small fire" ([Sprite-AI](https://www.sprite-ai.art/gallery/fire)).
- **The base stays, the top moves.** "Keep the base almost still between frames": a base that wanders cuts the fire off
  from its fuel. "Tongues appear at the top and pinch off". Real fire "stays put and changes shape"
  ([Sprite-AI](https://www.sprite-ai.art/gallery/fire)). The physical reason is that rising gas speeds up with height,
  so tips move faster than the base. That's **standard plume physics, but not verified in this session** (the search
  budget ran out).
- **It's unpredictable.** Flames are "flickering, dancing, and undulating". "You can't predict exactly how a fire is
  going to move". The motion is driven by "heated air rising". It gets more erratic as it grows
  ([VFX Apprentice](https://www.vfxapprentice.com/blog/everything-know-about-fire-fx)).

### 2.2 How animators stylise it

- **Pieces break off, then shrink.** "Decide on a point that it can break off". The broken pieces "shrink and
  dissipate" while the flame keeps rising "at a steady rate". The core "doesn't really move". The base may shrink "like
  a soap bubble" but shouldn't drift. Shapes go from "S-curves morphing into C-curves morphing back into S-curves".
  Flickering parts reverse direction, and "tips point opposite the previous frame's direction". A torch has a "thick
  rounded base and thin tall tip". The colours are a yellow inside with an orange outer shape
  ([FlashFX blog](https://flashfx.blogspot.com/2015/06)).
- **A 12-frame cycle, on twos.** Keys on frames 1, 3, 5, 7, 9, 11 and in-betweens on the even frames. The four stages
  are "Ascent, then Swelling, continuing with Division and ending with Reduction". The layers are LINE, CENTER (the
  hottest inside), BASE and GLOW ([Clip Studio Tips](https://tips.clip-studio.com/en-us/articles/8096)). At 24 fps, a
  12-frame cycle is 0.5 s.
- **16-frame loops** in a pro 2D-effects thread. One technique is "spheres traveling upwards that subtracts the flame"
  (cut-outs rising through the silhouette, as in Kung Fu Panda). Another tip: get the outside silhouette right before
  any inner shapes ([RealtimeVFX](https://realtimevfx.com/t/traditional-flame-animation/9894)).
- **Short pixel loops.** "Four to six frames", with a torch as "six frames of a small tongue". A four-tone ramp:
  near-white core, yellow, orange, deep red at the edge, "never brown". "Fire has no correct shape at all, only a
  correct behaviour" ([Sprite-AI](https://www.sprite-ai.art/gallery/fire)).
- **Pixar's Elemental.** Artists asked to see "the classic 'cusps and curves' of flame animation" in the characters'
  silhouettes. "Illustrated fire, while lacking realism, intuitively combined what was appealing from both campfire
  and candle flame". The final step layered "higher frequency 'cusp and curve' shapes" on top of a slower, more stable
  base motion ([Pixar, Singed Silhouettes](https://graphics.pixar.com/library/ElementalNST/paper.pdf),
  [SIGGRAPH History](https://history.siggraph.org/learning/singed-silhouettes-and-feed-forward-flames-volumetric-neural-style-transfer-for-expressive-fire-simulation-by-kanyuk-azevedo-ortiz-and-tang)).
  Vulnerability was shown as "more transparent and candle-like in the movement". Ember's "three fire cones" head
  always had to read ([VFX Apprentice on Elemental](https://www.vfxapprentice.com/blog/design-elemental-character-fx)).
  - **Lesson:** fire reads from slow body motion plus quick, sharp detail on the edge. Take away the cusps and it turns
    into a blob.
- **Gilland, *Elemental Magic*.** The fire chapter ("Fire, Smoke, and Explosions") is paywalled, and I could not read
  its text ([O'Reilly](https://www.oreilly.com/library/view/elemental-magic/9780240811635/000_9781136137259_chapter5.html)).
  I give no Gilland numbers for that reason.

### 2.3 How well-known products draw their flame

#### Google Noto animated 🔥: measured from the Lottie file
I read [the Noto Lottie](https://fonts.gstatic.com/s/e/notoemoji/latest/1f525/lottie.json) directly (set:
[noto-emoji-animation](https://googlefonts.github.io/noto-emoji-animation/), formats Lottie, WebP and GIF per
[Design Compass](https://designcompass.org/en/2022/10/04/noto-emiji-animation)):
- **Loop.** 60 fps, 65 frames = **1.08 s per loop**. A 118-frame inner animation is played at 0.555× its length.
- **Silhouette.** **Not one shape.** It's four overlapping flat-gradient lobes (left "Flame", tall "Mid", "Right",
  "Back"), plus a pale inner core ("White Fire") and **two detached tongues**.
- **Each lobe has its own uneven rhythm.** In real seconds, the shape keyframes fall at:
  - Mid: 0.23, 0.46, 0.69, 0.88, 0.97 s
  - Right: 0.28, 0.58, 0.83, 0.99 s
  - Left: 0.46, 0.62, 0.76, 0.88, 1.02 s
  - Core: 0.20, 0.30, 0.40, 0.69, 0.76, 0.90 s. The core changes shape most often.
- **Small amplitudes, bigger the higher up.**
  - The left lobe sways only **±2°**. The right lobe tips **0 to −4°**, twice per loop.
  - The core rotates **+6° then −4.6°**.
  - The tall middle lobe **squashes 5% wider and 14% shorter** at about 0.69 s, then recovers.
  - The back lobe bobs a little at the bottom.
- **Detached tongues.** A tiny 4-point teardrop is born at the top at **48% size**. It grows to 100% and shrinks back to
  48% while rising about a third of the emoji's height. It rotates **0° → −21° → +12°** and lives about **0.55 s**. The
  second tongue starts about 0.49 s later on the other side, so roughly one is airborne at a time.
- **Colour: red tips, orange body, pale yellow core.**
  - The middle lobe's linear gradient runs from **#F44236 (red) at the top** to **#FF8016 (orange) lower down**.
  - The left and right lobes run from #F95F2D (left) or #FB6021 (right) to #FF8D1A. A radial glow layer runs #FF9800 → #FF6D00 →
    #F44336.
  - The core is a radial gradient of **#FFF176 → #FFF9C4** (pale yellow to cream) that fades out at its edge.
  - There's no outline.
- **Easing.** Shape changes use After Effects' near-linear default (0.167/0.833). Rotations and scales use ease-in-out
  (0.333/0.667), plus a few custom curves.

#### Flat emoji fires (no animation): how few colours a flame needs
- **Twemoji 🔥:** 2 shapes, 2 colours (outer **#F4900C** orange, inner **#FFCC4D** yellow), no outline
  ([Twemoji SVG](https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/1f525.svg)).
- **Microsoft Fluent "Flat" 🔥:** 2 shapes, 2 colours (outer **#FF6723**, inner **#FFB02E**), no outline
  ([fluentui-emoji, assets/Fire/Flat](https://github.com/microsoft/fluentui-emoji)).
- **Microsoft Fluent "Flat" 🧊 (ice):** three faces in three blues: **#0074BA** for the dark side, **#00A6ED** for the
  mid, **#83CBFF** for the light top. It's a ready-made recipe for flat ice
  ([fluentui-emoji, assets/Ice/Flat](https://github.com/microsoft/fluentui-emoji)).
- **Phosphor** (Skala's icon set), [v2.1.1 assets](https://unpkg.com/@phosphor-icons/core@2.1.1/assets/):
  - Fire icons: `fire`, `fire-simple`, `flame`, `campfire`. `fire-fill` is an outer flame with an inner flame cut out as
    negative space. `flame-fill` is a rounded, symmetric flame with a teardrop cut-out.
  - Freeze, shield and pause icons: `snowflake`, `thermometer-cold`, `shield`, `shield-check`, the `hourglass-*`
    family, `pause`, `calendar-check`, `calendar-x`, `battery-*`.
  - **There's no ice-cube or frozen-flame icon**, so a "frozen flame" has to be drawn by hand.

#### The apps
- **Duolingo.**
  - The streak flame is orange. A Perfect Streak adds a yellow halo
    ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)).
  - The extend animation: Duo "spins in the air and bursts into a orange flame" (alt text,
    [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)). The milestone animations went through
    "multiple passes of rough animation", because "Timing is everything in animation"
    ([Duolingo blog](https://blog.duolingo.com/streak-milestone-design-animation/)).
  - The brand's illustration rule: "all of our illustrations are made from three basic shapes: the rounded rectangle,
    the circle, and the rounded triangle", with every shape having rounded edges (design.duolingo.com/illustration,
    quoted by the search index; the site now redirects).
  - **Duolingo's real flame geometry and timing aren't published.** One CSS "Duolingo" recreation uses a 2 s idle (scale
    1→1.05, 0→2°) and a 0.8 s "at-risk" shake (±3°, scale 1.1). That's a **third-party guess**, not Duolingo's code
    ([blakecrosley.com](https://blakecrosley.com/guides/design/duolingo)).
- **Snapchat.** The streak marker is the 🔥 emoji character
  ([Snapchat Support](https://help.snapchat.com/hc/en-us/articles/7012394193684-What-are-Snapstreaks-and-how-do-they-work)).
  Its look depends on the device's emoji font. I found no Snapchat-specific flame animation.
- **Telegram.** Animated emoji and stickers are Lottie (.TGS): 512×512, **at most 3 s**, **60 fps**, looped, at most
  64 KB ([Telegram](https://core.telegram.org/stickers)). Details of the fire emoji's motion are unknown.
- **Apple.** I found no animated Apple fire emoji (unknown).
- **Tinder.** The 2017 flame is "slightly fatter", with "a slightly rounder body and **spikier flame tip**", and a
  gradient that "fades from pink to orange"
  ([Dezeen](https://www.dezeen.com/2017/08/16/tinder-replaces-wordmark-with-pink-orange-flame-logo-graphic-design/)).
  - The point for Skala: when Tinder rounded the body, it **sharpened the tip**.
- **Firefox (2019).** "A swirl of fire inspired by the circular motion of the spinning browser icon", described as more
  abstract and stylised. Orange fox, purple globe ([Wikipedia](https://en.wikipedia.org/wiki/Firefox_logo)).
- **Chess.com.** The streak flame changes "in color and intensity as your streak grows"
  ([Chess.com](https://support.chess.com/en/articles/9714718-what-are-streaks)).
- **Strava.** The logo isn't a flame. A flame streak icon is reported only by an unofficial case study (see Topic 1).
- **Rive.** The "Dynamic streak fire" asset (CC BY 4.0, Apr 2026) uses a state machine and data binding to re-lay the
  number inside the flame for 1, 2 or 3 digits ([Rive Marketplace](https://rive.app/marketplace/27337-51650-dynamic-streak-fire/)).

### 2.4 Making a flame fit a flat, geometric brand

- **Two or three flat tones, nested.** That's an outer flame plus an inner flame (or an inner cut-out), as in Twemoji,
  Fluent Flat and Phosphor `fire-fill`. The emoji designs use no outline. A third tone, the pale core, adds depth
  (Noto).
- **Round where it's heavy, sharp where it rises.**
  - Brand systems round everything ("three basic shapes", all with rounded edges).
  - But the cue that says "fire" is the **cusp at the tips**. Pixar insisted on it, and Tinder sharpened its tip while
    rounding its body.
  - Resolution: build the base and body from circle and rounded-rectangle forms, and keep the tips as pointed or nearly
    pointed cusps. A fully rounded tip reads as a drop or a blob.
- **Motion carries "fire" more than drawing does.** These are the rules in 2.1–2.2: a fixed base, lobes with their own
  uneven timing, tongues that pinch off and shrink, a heave tuned to the fire's size, and a core that moves more often
  than the outline.

---

## What this means for Skala

Context checked in the repo:
- `src/more.js` already gives a freeze every 7 days, up to 2, and everyone starts with 2. It applies them silently and
  marks a frozen day with a snowflake in the 7-day row. A missed day gets an empty ring.
- `src/flame.js` already has a `frozen` state with an `ice` palette, and he has ruled that "Frozen means the fire itself
  is frozen: no box round it, no overlay".
- The recommendations below work inside those rulings.

### Freezes (Topic 1)
1. **Draw the freeze as Skala's own flame in ice.** Use the same silhouette as the streak flame, recoloured with the
   existing `ice` palette (3 blues, lightest on top, like Fluent's ice), with no box round it. Use it wherever the
   freeze appears at size: the earned moment, the "your streak is safe" screen, and the shop or inventory, if one ever
   exists.
2. **Show the count as flame-shaped slots.** Put **2 small flame outlines** next to or under the streak number on the
   streak screen. A held freeze is an ice-blue flame and an empty slot is an outline. Pair them with the standard
   words, "1 of 2" or "2 freezes" (Duolingo's "You have 0 of 2 equipped" over two blank flame outlines).
3. **In the 7-day row, keep the snowflake but put it on a pale-blue chip.** That's Duolingo's calendar rule. The three
   day states should differ by colour as well as glyph: played = orange tick, frozen = blue chip with a white
   snowflake, missed = grey empty ring. A thin snowflake on white alone is weaker than a coloured cell.
4. **Call it "Streak freeze" everywhere.** It's the trade word (Duolingo, Speak, Uxcel, Knowt, Zwift's "Streak
   Saver"). Avoid "shield", "charge", "rescue" or "save". Following his don't-explain-the-workings rule, the only
   explanation should be one short line, once, when the first freeze is shown or earned. For example: "Covers a day you
   miss".
5. **Keep it automatic and silent, and say it afterwards.** Duolingo shows "no popup, no confirmation dialog". The
   current "A freeze saved your streak" / "Your {n}-day streak is safe" plus the frozen day in the row already matches.
   Show the frozen flame **thawing** into the lit one on the next play, so the player sees the freeze did something.
6. **Don't use an hourglass or a shield for a freeze.** The hourglass means "running out" and confused Snapchat users
   for years. A shield doesn't say what it protects. If an "at risk tonight" signal is needed, keep it a different
   thing (the flame's `risk` state, or Phosphor `hourglass-medium`), never blue.
7. **Make the 3-game repair look like a different object from the freeze.** Repair happens *after* the streak broke
   (Finch puts a hammer on the missed day; Snapchat and TikTok put a "Restore" button in place). In Skala, show it on
   the broken streak's grey ember, with progress such as "1 of 3 games". Never use ice blue for it, so blue keeps
   meaning one thing: a day that a freeze covered.

### Fire (Topic 2)
1. **Build the outline from 3 lobes on different clocks, not one shape on one sine.** Noto uses a left, a tall middle
   and a right lobe, with keyframes at uneven times (for example 0.23/0.46/0.69/0.88 s and 0.28/0.58/0.83/0.99 s).
   flame.js already draws one flowing outline, so give its licks at least three periods that don't divide evenly into
   each other (for example 1.08 s, 0.83 s, 0.61 s), so no repeat is visible.
2. **Pin the base and let movement grow with height.** Keep the base width nearly constant (it may breathe, but not
   drift). Sway near the bottom about ±2° and near the tips about ±4–6°. Run the core on its own, quicker clock (Noto's
   core changes shape about 6 times a loop and rotates about ±5°).
3. **Pinch off a tongue about every half-second.** It's born at the tip at about half size, grows, then shrinks to
   nothing while rising about a third of the flame's height in about 0.55 s, with a small turn (Noto: 48% → 100% → 48%,
   0° → −21° → +12°). Alternate sides, and keep at most 1–2 in the air. This is the single biggest "real fire" cue the
   references share (Sprite-AI, FlashFX, Noto). It's not confetti or decoration: it's how a flame sheds its tips.
4. **Tie the speed to the fire's size.** For a campfire-sized flame, the main heave should be about 0.8–1.2 s, with
   quick edge detail on top (Noto loops at 1.08 s; physics gives about 2 Hz for a 50 cm fire). Bigger streak tiers
   should heave *slower* and bigger, not faster ("Big fire moves slower than small fire"). Keep fast jitter only for
   the `risk` state, since it reads as a small, guttering flame.
5. **Keep the cusps.** Round the base and body to match Rubik and the rounded UI, but the tips must come to points or
   near-points. That's what Pixar's "cusps and curves" and Tinder's "rounder body and spikier flame tip" both protect.
   Check single frames: if a tip ever turns into a round blob, that frame reads as goo.
6. **Colour: cool tips, hot core, at most four flat tones.** Use deep red at the tips, orange for the body, yellow
   inside, and a pale cream core set low and central (Noto: #F44336 tips → #FF8016 body, #FFF176 → #FFF9C4 core;
   Sprite-AI: "never brown"). Let the inner colours follow the outline a moment later, which flame.js already does. The
   existing `hot` palette fits this. Make sure the red stays at the **tips** and not at the base.
7. **The outline is his call.** The flat emoji fires (Twemoji, Fluent Flat, Phosphor fill) use no outline. His brief
   asked for a bold one, so keep it. If the fire still reads as a blob, the fix is points 1–5 (lobes, cusps, pinched-off
   tongues, a pinned base), not removing the outline.
8. **Small sizes (about 24 px or less, for the header and chips) should be still and two-tone.** Use an outer and an
   inner flame, like Twemoji and `fire-fill`. At most add a 2–3% breathe. The freeze version is the same silhouette in
   2–3 ice blues. Under reduced motion, hold one well-chosen frame with all three lobes and a visible cusp.
