# How products that play song clips actually do it (researched 26 Nov 2026)

Question: Skala (free, no ads, no purchases, one developer in India, players worldwide) wants a
few seconds of the real song on music cards. Owner's belief: "a lot of free games and apps play
free music in some way". This file records how the known products do it, on what legal basis,
and whether that route is open to Skala.

Method: web search + reading the pages listed. Several pages blocked automated reading
(Guardian/inkl, Medium, Kahoot help centre, Music Business Worldwide, Duolingo IR) — where a
fact comes only from a search-result snippet it is marked "(snippet)".

---------------------------------------------------------------------------------------------

## The two rights every clip needs (background for everything below)

- A clip of a real song carries two separate rights: the **sound recording** (the label:
  Universal, Sony, Warner, T-Series, Saregama, Zee, Tips…) and the **composition / lyrics**
  (publishers and collecting societies: in India IPRS; in the UK PRS; etc.). A licence for one
  does not cover the other.
  - S.S. Rana & Co, "Do you need an IPRS licence for your app or digital platform?" (22 Jul 2026):
    https://ssrana.in/articles/do-you-need-an-iprs-licence-for-your-app-or-digital-platform/
    — "A licence from one does not ordinarily substitute for the other"; cites Tips Industries v.
    Wynk (Bombay HC 2019). IPRS has two digital tariff classes, INTB (non-interactive) and INTR
    (interactive, higher); "does not publish a universal tariff schedule" — rates negotiated.
    A direct licence from the rights holder can cover both layers if it says so.
- "Short clips are free" is a myth. SongPop's CEO, publicly: "There is this urban myth that if
  you use a small clip, you don't have to pay anything, but it's not true." (Guardian, Stuart
  Dredge, 2012, copy at https://www.inkl.com/news/songpop-has-20m-active-players-and-streams-300m-music-clips-a-day — snippet; page 403'd)
- India has no statutory (compulsory) licence for internet use: Section 31D is limited to
  traditional radio/TV. Tips v. Wynk, Bombay HC single judge 2019, affirmed by division bench
  2023. https://www.scconline.com/blog/post/2023/10/05/statutory-licenses-section-31d-restricted-to-traditional-radio-television-broadcasting-bombay-hc/
  and https://www.barandbench.com/news/bombay-hc-wynk-licence-dispute-tips-music
  → Any app in India must negotiate voluntarily with each label.

---------------------------------------------------------------------------------------------

## 1. Hitster (Jumbo, the card party game)

How it plays: scan a QR code on a physical card; the app plays the track **through the
player's own streaming account** — Spotify Premium (full track or 30 s "Previews" mode),
Spotify Free (short fragment), other paid services; YouTube Music only by searching by hand.
Without any account: "you are limited to a fragment of music for each of the songs played."
- Official FAQ: https://hitstergame.com/en-us/faq-v3/ ("connect to your preferred music
  streaming service, or choose to play without an account"; "full tracks" or "Previews";
  "some songs may not be available in your region due to licensing restrictions")
- App Store listing (v4.1.1, 6 Nov 2026; release notes mention "Spotify Previews", "Spotify
  Premium Connection Fix", "Better Experience for Spotify Free Users"):
  https://apps.apple.com/gb/app/hitster/id1621483628
- GIGA (8 Sep 2026): Free Spotify = 20 s per song; QR codes can't be redirected to Apple Music,
  Deezer, Tidal, Amazon; hobby apps (Hitstalt, Beatster) do it with Apple Music subscriptions.
  https://www.giga.de/entertainment/hitster-ohne-spotify-geht-das-auch-mit-apple-music-co--01JKGB65YBF870PTME05SNG2XX
- App built by Q42 with Jumbo; new native app 2025: https://www.q42.nl/en/work/hitster-app

Legal basis: the music is streamed by Spotify (licensed by Spotify) to the player's own Spotify
account; Hitster sells cards, not music. **No public partnership or licence between Jumbo and
Spotify found.** Spotify community threads only guess ("most likely a payed licence" vs "they
just got approved before the rules changed") — unverified:
https://community.spotify.com/t5/Spotify-for-Developers/Validation-of-API-usage-for-a-board-game-web-app-using-preview/td-p/7200544
Where the "no account" fragment comes from is **not documented** (probably Spotify preview
clips under an old extended-access app; unconfirmed).

Why Skala can't copy it: Spotify's Developer Policy (effective 15 May 2025) Section III.2: "Do
not create a game, including trivia quizzes." https://developer.spotify.com/policy/
Compliance tips: "Games or trivia quizzes: Incorporating Spotify into any gaming or quiz
functionality." / "a 'name that tune' quiz would not be allowed."
https://developer.spotify.com/compliance-tips
Plus: since 27 Nov 2024 new apps get no 30-second preview URLs
(https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api); since Feb 2026
Development Mode needs Premium, max 5 users, "non-commercial use by individual developers"
(https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security);
Extended access only for "established, scalable, and impactful use cases"
(https://developer.spotify.com/blog/2025-04-15-updating-the-criteria-for-web-api-extended-access).
Developers asking Spotify for a Hitster-like approval get no staff answer:
https://community.spotify.com/t5/Spotify-for-Developers/Request-for-compliance-review-Music-timeline-game-using-Spotify/m-p/6938368/highlight/true

---------------------------------------------------------------------------------------------

## 2. Heardle and its clones

Original Heardle (2022): played songs through a **SoundCloud embed** (hidden player).
https://en.wikipedia.org/wiki/Heardle ; Hypebot "The Heardle effect":
https://www.hypebot.com/the-heardle-effect-how-the-wordle-for-music-app-affects-music/
CMU at the time doubted it was licensed ("…all fine and above board – copyright-wise, I mean –
it probably isn't") (snippet; page 403'd):
https://archive.completemusicupdate.com/article/music-based-wordle-clone-heardle-asks-you-to-name-that-tune/
Spotify bought it July 2022, moved it onto Spotify, limited it to UK/US/CA/IE/AU/NZ, shut it
April 2023. https://techcrunch.com/2022/07/12/spotify-acquired-heardle-wordle-music-game ;
https://techcrunch.com/2023/04/14/spotify-is-shutting-down-heardle-the-wordle-like-music-guessing-game-it-bought-last-year

Clones (Heardle Unlimited, decade Heardles, GitHub projects) use a mix of:
- SoundCloud widget (80s Heardle on Glitch: https://support.glitch.com/t/i-made-an-80s-heardle/54428)
- YouTube iframe (e.g. Słuchaj.fun: https://github.com/Shizerq/sluchajfun)
- Deezer API (e.g. https://github.com/AlexFlorides/heardle-clone)
- Spotify previews (now dead for new apps).
Heardle Unlimited's source is undocumented and it is unaffiliated
(https://heardlegame.github.io/heardle-unlimited).

Legal basis: **none found** — they ride on another service's player/API, and the current terms
of each of those services forbid exactly this:
- SoundCloud API Terms (effective 30 Mar 2024): "You must not use clips of User Content to
  create games or other applications to create a separate business."; also forbids using User
  Content "with or into any advertisement, game, video".
  https://developers.soundcloud.com/docs/api/terms-of-use
- Deezer API Terms (updated 27 Oct 2026): Section III.6 "No games or businesses based on sound
  recordings"; III.1 limits use to "private, personal and non-commercial purpose(s)"; III.3
  user access to recordings (excerpts or full) only through the Deezer Widget; Deezer can
  terminate at any time. https://developers.deezer.com/termsofuse
- YouTube API Developer Policies: must not "separate, isolate, or modify the audio or video
  components" (III.I.7), must not "block any portion or functionality of a YouTube player"
  (III.I.6), no background player (III.I.9).
  https://developers.google.com/youtube/terms/developer-policies
No label takedown of a Heardle clone found (the NYT's 2024 Wordle-clone DMCA wave was about the
grid, not music: https://www.pcgamer.com/games/puzzle/nearly-2000-wordle-clones-targeted-as-nyt-issues-dmca-takedown).
They survive by being small and unnoticed, not by being permitted.

**Bandle** (the biggest Heardle-style game, ~100k daily players) does something different:
the clips are **recreations** — a collaborator makes MIDI, the creator builds each song in Logic
Pro, instrument layer by layer — and the creator says "A big chunk of this revenue … goes
directly to licensing the music, which he says can be complicated and expensive." Funded by
ads + paid song packs (~$1.99). Berklee Take Note, 17 Jul 2025:
https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/
App: https://apps.apple.com/us/app/bandle-guess-the-song-quiz/id6471419531
(Rights holders not named. A re-recording avoids the label's master but still needs the
composition licence.)

---------------------------------------------------------------------------------------------

## 3. Commercial music-quiz products

**SongPop / SongPop 2 / SongPop 3 / SongPop Party** (FreshPlanet, owned by Gameloft/Vivendi
since Dec 2018): **direct licences with labels and publishers, paid.** CEO 2012: "We have
licences with the big labels and publishers, and we pay them." (Guardian via inkl, snippet).
Hypebot 2012: clips "are licensed and royalties are paid"; ~300 M clips/day.
https://www.hypebot.com/songpop/ ; 2015: worked "closely with record labels and music
publishers" for SongPop 2:
https://pressreleases.triplepointpr.com/2015/07/16/freshplanet-turns-up-the-volume-with-songpop-2-available-now-on-ios/
App listing: "100K+ licensed music clips": https://apps.apple.com/us/app/-/id1528066727
Gameloft acquisition: https://gameloft.com/newsroom/gameloft-acquires-songpop-publisher-freshplanet-4314
SongPop Party is on Apple Arcade / Switch / Xbox (paid platforms).
Which labels: not public. Paid for by ads, in-app purchases, Apple Arcade.

**Song Quiz** (Volley, now renamed Weekend; Alexa, phones): short snippets; free tier plus
paid subscription for "thousands more songs … brand new music every month".
https://www.amazon.com/Volley-Inc-Song-Quiz/dp/B06XWGR7XZ ;
https://apps.apple.com/us/app/volley-games/id1345558380
**How it licenses music: not public.** Volley's only documented licence deals are TV game-show
IP (Jeopardy!, Sony Pictures TV): https://www.businesswire.com/news/home/20220317005160/en/
A paid-subscription, VC-funded company almost certainly holds direct licences, but I found no
statement naming labels.

**"Guess the Song" apps on the stores** — three patterns:
- Player's own **Apple Music subscription via MusicKit**: BopQuiz ("All you need is an active
  Apple Music subscription") https://apps.apple.com/US/app/id6443646933 ; Music Guesser
  https://apps.apple.com/app/id6740412634 ; Hitstalt / Beatster (Hitster cards + Apple Music)
  https://apps.apple.com/app/id6569218544 , https://apps.apple.com/app/beatster/id6740833444
  → allowed by Apple guideline 4.5.2 *for subscribers*, as long as the app does not "require
  payment or indirectly monetize access to the Apple Music service".
- **Previews (iTunes/Apple Music/Deezer)**: e.g. MultiZic Quiz on Deezer playlists
  https://apps.apple.com/gb/app/multizic-quiz/id1444391295 — conflicts with the terms below.
- **Bundled clips with no licensing statement**: e.g. many ad-funded quiz apps. Status unknown;
  looks unlicensed.

**Apple's rules on previews** (key for any "free 30 s preview" idea):
- App Review Guidelines 5.2.5: "Music from iTunes and Apple Music previews may not be used for
  their entertainment value (such as as the background music to a photo collage or the
  soundtrack to a game) or in any other unauthorized manner. If you provide music previews …
  you must display a link to the corresponding music". 4.5.2(ii): MusicKit "is not a
  replacement for securing the licenses you might need"; 5.2: "Your app may be removed if
  you've stepped over the line and used content without permission."
  https://developer.apple.com/app-store/review/guidelines/
- iTunes Search API promo-content terms: previews only "to promote store content and not for
  entertainment purposes"; must sit by a store badge linking to buy; "not used for independent
  entertainment value apart from its promotional purpose"; remove on Apple's request.
  https://performance-partners.apple.com/search-api
- Two 2026 Apple forum threads ask exactly Skala's question (previews as the subject of a quiz,
  free game) — **no Apple answer**: https://developer.apple.com/forums/thread/848839 (Sep 2026),
  https://developer.apple.com/forums/thread/836910 (Jul 2026).

**Kahoot!**: music quizzes were mostly **user-made, with YouTube videos embedded** (start/stop
times) or creators' own uploaded media. Kahoot has now **removed YouTube from kahoots**,
citing compliance with YouTube's updated terms and keeping the product ad-free; uploads need a
paid plan (snippet; help page 403'd): https://support.kahoot.com/hc/articles/42386751448595 ;
older how-to: https://support.kahoot.com/hc/en-us/articles/115002926628
Kahoot's own music content comes through **partnerships**: Universal Music Japan's UM English
Lab (May 2026) https://kahoot.com/kahoot-news/kahoot-partners-universal-music-english-learning-japanese-classrooms/
and Apple Music Classical (Sep 2026) https://kahoot.com/blog/2026/09/24/apple-music-classical-on-kahoot/

**Streaming services do quizzes in-house** (their own licences): Deezer Music Quizzes (free,
30 s per song) https://support.deezer.com/hc/en-gb/articles/7441491009309-Music-Quizzes ;
Spotify Music Quiz (Premium, 2,000+ artists, Oct 2026, incl. India)
https://routenote.com/radar/spotify-expands-music-quiz-feature-to-more-than-2000-artists/

**Duolingo** needed a direct **Sony Music** deal (Aug 2024, ~60 recordings, negotiated by
Sony's sync licensing team) to put real songs in its Music course; before that it used only
public-domain tunes; free users get limited plays (snippet).
https://www.digitalmusicnews.com/2024/08/15/sony-music-duolingo-licensing-deal/

---------------------------------------------------------------------------------------------

## 4. India: apps and games with Bollywood clips

- Bollywood song-quiz apps on the App Store — e.g. "Bollywood Songs Quiz" (Techathalon, last
  update Nov 2022) https://apps.apple.com/us/app/bollywood-songs-quiz/id695445842 ; "Guess the
  sound – Bollywood" (Frono Labs, Jul 2024) https://apps.apple.com/us/app/id6449774454 — play
  song clips, ad-supported, **no licensing statement or credits at all**. Method unknown; looks
  unlicensed. Others avoid audio: "Cine Guess" uses text-to-speech
  (https://apps.apple.com/in/app/id6769633484); Antakshari apps (Eantakshari, Antakshari Jam)
  have people sing or show lyric prompts rather than play recordings
  (https://apps.apple.com/in/app/eantakshari/id1523283923).
- No JioSaavn/Gaana in-app Antakshari game found; Spotify India ran a Twitter Antakshari (2019)
  https://www.afaqs.com/news/digital/55678_when-spotify-got-salim-merchant-badshah-and-nucleya-to-play-twitter-antakshari
  ; Spotify's licensed Music Quiz reached India in Oct 2026 (above).
- How big Indian apps do it: **direct label deals**. ShareChat/Moj licensed T-Series (2020,
  multi-year 2021) and Saregama (2020); no figures disclosed.
  https://www.exchange4media.com/digital-news/sharechat-moj-sign-multi-year-music-licensing-deal-with-t-series-114755.html ;
  https://businessworld.in/article/saregama-strikes-global-licensing-deal-with-sharechat-and-moj--318868
- Enforcement: **T-Series got Bolo Indya pulled from Google Play (June 2021)** after notices
  over unlicensed recordings, lyrics and compositions, claiming ₹3.5 crore; it also sent notices
  to Mitron, MX TakaTak, Triller, Josh and sued Roposo.
  https://www.exchange4media.com/digital-news/bolo-indya-removed-from-google-play-store-following-t-series-complaint-113798.html ;
  https://routenote.com/blog/t-series-are-taking-legal-action-against-indian-short-video-apps-over-un-licensed-music/

---------------------------------------------------------------------------------------------

## 5. Enforcement and what a direct licence would involve

Enforcement found:
- T-Series → Bolo Indya Play Store removal (above). Indian labels actively police apps.
- Spotify revokes API access without appeal (e.g.
  https://community.spotify.com/t5/Spotify-for-Developers/Our-Web-API-access-is-being-revoked-with-no-appeal/td-p/4942372);
  all of Spotify, Deezer, SoundCloud reserve termination at any time.
- Kahoot pulled YouTube to comply with YouTube's terms (above).
- Apple 5.2: removal for unlicensed content; 5.2.2: must be "specifically permitted" by a
  third-party service's terms, "Authorization must be provided upon request."
- No specific case found of a quiz app removed for Apple/Deezer previews; the Apple question is
  simply unanswered, while Spotify, Deezer and SoundCloud forbid games in writing.

What a direct licence involves:
- Separate deals for recordings (each label) and compositions (publishers / societies), per
  territory. No published rates anywhere; negotiated case by case; Indian labels' licensing
  businesses aim at large platforms (Saregama licensed 45 streaming apps, 357 TV channels by
  2020: https://blog.finology.in/finance/saregama-india-ltd).
- India: T-Series, Saregama, Sony Music India, Zee Music, Tips, YRF etc. individually; IPRS for
  lyricists/composers/publishers (INTR/INTB, no public tariff); PPL India licenses public
  performance/broadcast only, not apps (https://www.pplindia.org/aboutPPL ;
  https://www.musicbusinessworldwide.com/ppl-india-reinstated-as-a-copyright-society-after-a-12-year-absence/).
  No statutory licence for internet use (Tips v. Wynk).
- Worldwide players means worldwide rights (or geo-blocking per song, as Hitster does).
- Middlemen: Songclip (API with UMG/UMPG, WMG, NMPA, Hipgnosis, Kobalt, BMG; pass-through
  licensing; aimed at social/dating/gaming apps; pricing not public; no news since 2022)
  https://builtin.com/articles/songclip-raises-11m-music-licensing-api ; Feed.fm "Feed Clips"
  (quote-only pricing, aimed at UGC/social) https://feed.fm/pricing-page ; Tuned Global says
  plainly "there's no B2B music streaming provider out there that'll provide you with a
  pre-licensed commercial music catalogue" for games — "you need to have licensing agreements
  with the rights holders first"
  https://solutions.tunedglobal.com/commercial-music-provider-for-game-developers
- Cost signals: Bandle's creator — licensing eats "a big chunk" of revenue, "complicated and
  expensive"; SongPop pays labels and publishers out of ads + IAP; Duolingo needed a Sony sync
  deal for ~60 songs. Nothing suggests a free, no-revenue game can get a label licence cheaply;
  labels typically want advances / minimum guarantees, which a game with zero revenue cannot
  cover.

---------------------------------------------------------------------------------------------

## Routes, judged for Skala (free, no ads, no purchases, solo, India, worldwide)

| Route | Who uses it | Open to Skala? |
|---|---|---|
| Player's own Spotify account (SDK) | Hitster | **No.** Spotify policy bans games and quizzes; new apps capped at 5 users. |
| Spotify 30 s previews | old Heardle clones, Hitster | **No.** Gone for new apps since Nov 2024, and games banned. |
| Player's own Apple Music subscription (MusicKit) | BopQuiz, Hitstalt, Beatster | **Yes, for iPhone subscribers only.** Allowed by 4.5.2 if free, user starts playback, standard controls. Doesn't help Android/web or non-subscribers. |
| Apple/iTunes 30 s previews | some quiz apps | **Grey, leaning no.** Terms say promotional only, "not for entertainment", "not the soundtrack to a game", must link to buy; Apple has not answered this exact question. Risk = removal. Also: a store-link button on every card. |
| Deezer previews / widget | Heardle clones, MultiZic | **No.** Terms (Oct 2026) ban "games … based on sound recordings". |
| SoundCloud widget | original Heardle, clones | **No.** API terms ban games built from clips. |
| YouTube embed | Kahoot (ended), Słuchaj.fun | **Only as a visible YouTube player**, not hidden audio, with YouTube ads possible; hiding the video/audio-only breaks policy III.I.6/7. Kahoot dropped it. |
| Bundled clips, no licence | many Bollywood/"guess the song" apps | **No.** Infringement; T-Series has had apps pulled from Play. |
| Re-recorded (MIDI) versions | Bandle | **Partly.** Avoids the label, but still needs composition licences (IPRS/publishers), which Bandle pays from ads + song packs. |
| Direct licences / clip API (Songclip etc.) | SongPop, Song Quiz (presumed), Duolingo, ShareChat | **Not realistic** without revenue: negotiated, per label + publisher + territory, unpublished prices. |
