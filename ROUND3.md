# Round 3 (9 Nov 2026): the finished product

His brief, in his words where it matters: "go with the jelly fire. Polish it. Make a better animation, more
realistic. The animation duration can be longer. Make all the necessary versions of the animation. Also the
freezing part. Finalize in every way and for every scenario the streak feature." Then the home page: "The whole
app is for trivia via ranking. It has categories. You can play the ranking trivia as classic, rush or this or
that (we need a better one word name for this one). But it should be clear from home that it is this one game
that is the main point. The friends section is separate and should not confuse. I want the home page simplified
yet have more utility." Then an audit of design, UI, UX, animation, transition and text, start to finish, with
"major, visible changes ... not for changing sake, for real". Then polish desktop and mobile. Then optimise for
Google Play, Chrome, Safari, the App Store, phone and PC. "Don't stop until each and everything above is done,
tested, pushed and made live. Don't ask any questions ... Take judgement calls ... You have full autonomy."

Tick a box only when built AND checked.

## Judgement calls (he said: take them, don't ask)
- Fire: his pick C, the jelly. Rebuilt as the app's only fire (src/flame.js), every moment the streak needs.
- "This or that" is now **Higher**: research found "Duel", "Versus" and "Face-off" read as playing another
  person; "Higher or Lower" is the known format, and the name says the move.
- The home keeps one switch for the way to play (his wish that the three ways be clear from home), shown
  twice so it is never a hidden mode (NN/g): lit in the switch, which stays on top while the categories scroll.
- Categories moved onto the home; the Categories tab is gone (four tabs: Play, Learned, Friends, You).
- Streak extras from research: win a streak back by finishing 3 games the day you return (a miss of 1 or 2
  days, a streak of 3+; Duolingo's "earn back"); first-day line "Reach 7 days to make it a habit"; days
  played in a row join into one bar; reminder words vary and use the streak.
- Going live: GitHub (his account agoshbaranwal) and Vercel (his account) are signed in on this Mac; Supabase is
  NOT signed in, so the live app runs with no server: everything that works on one device is live; Settle it over
  links, sign-in/sync, reminders and counts wait for his one Supabase login (GO-LIVE.md says the step).
- App stores: no Xcode and no Java/Android SDK on this Mac. Everything a store needs that can be made here is
  made (manifest, icons, splash, Android TWA project, assetlinks, store listing text, privacy page); the builds
  that need his developer accounts are written down as his steps.

## Work
- [x] F1 Jelly fire module: soft-body jelly, bubbles, droplets, gloss; states lit / not yet / evening risk /
      frozen / ended; moments: +1 day, milestone, freeze, thaw, ended, relight, tap; small static icon; share art
- [x] F2 Streak finished: every scenario (first day, +1, milestone, freeze earned, freeze used, ended, new
      streak, at risk, clock oddities), a streak sheet (calendar, freezes, next milestone, reminder), copy
- [x] H1 Home: one game, three ways to play, categories on home, today's puzzle, continue, streak; Friends apart
- [x] H2 The mode name and the mode switch everywhere (no "How to play?" sheet before every game)
- [x] A1 Audit start to finish (AUDIT.md): design, UI, UX, animation, transition, text
- [x] A2 Fix every finding; major visible changes
- [x] P1 Polish phone and desktop
- [ ] S1 PWA/platforms: manifest, icons (maskable, monochrome), screenshots, iOS meta + splash, offline, SEO/social
- [ ] S2 Android TWA project + assetlinks; iOS wrapper notes; store listing text; privacy page
- [x] T1 Tests: every suite green, planted faults, real-browser pass at phone and desktop
- [ ] L1 Push (private repo agoshbaranwal/triviw), deploy (Vercel), verify on the live site

## Built (9 Nov 2026, round 3)
- src/flame.js rewritten as the jelly: a soft body of 30 springs, blobs that pinch off, bubbles, a lagging
  core, gloss, drops that splat and are drawn back; moods lit, not yet, evening risk, frozen, grey ember;
  scenes +1 day (2.5 s), milestone with a gold wash and confetti (3.8 s), freeze climbing from the base with
  a frost line (2.4 s), thaw with cracks and shards (1.7 s), the streak ending: sputter, sag, grey, smoke
  (2.9 s), relight from a spark (1.9 s); a still icon (CSS breath) and a canvas paint for share cards.
- The streak: engine edge cases (clock backwards, a day already counted), win-back, at-risk evening, the
  day after a freeze (thaws, then counts), new best, milestones, first day; a streak page (fire, line, Play
  now, week, longest, freezes, next milestone, month, reminder, how it works); a home strip only when it
  needs something; a desktop panel beside today's puzzle; the share card paints the jelly.
- Home: today's puzzle card (play / continue / result), the strip, a game left midway, then Play: Classic,
  Rush, Higher, the rule, difficulty, search, Quick start (World Tour or Mix, then recent), the regions
  (first row + Show all on a phone, all on a computer).
- Platforms: manifest (id, shortcuts, screenshots, maskable + monochrome icons, launch handler), iPhone and
  iPad splash screens, apple/mobile meta, JSON-LD, canonical, OG image, robots, sitemap, privacy page,
  .vercelignore (private keys never upload), Android TWA manifest, Capacitor config, assetlinks script,
  docs/STORES.md, store/LISTING.md.
- The audit (AUDIT.md): 14 findings of mine and 28 from an independent reviewer who saw only the screens; 39
  acted on, 3 kept by his rulings. The visible ones: pages arrive with motion; You is a medal case, not a
  table; Higher fills the screen; every way of playing ends on "the one that got you"; the end signs sit on
  the board's panel and the path fades under them; a computer gets a 680 px board with 216 px tiles and
  Rush's clock across the top; Know me and its guess wait for Done; Settle it says one thing once.
- Checks: final.py 342 passed; 19 of 19 planted faults caught (two plantings repaired: one pattern drifted
  with an indent, and the no-server test serves site/, which the plant never reached); the tab bar clears
  the end of every page on phone and computer (37-40 px); play.py 2,093 passed, and its 3 failures were the
  checker's (a colour format it misread, an old "×" wording, a fixed 0.3 s wait for the share sheet),
  repaired and passing; npm test (engine, reminders, all 38 decks) green.
