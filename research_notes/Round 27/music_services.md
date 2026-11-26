# Song clips on Skala music cards: what each service's own terms allow

Checked 26 Nov 2026, from each service's own pages unless marked **[not confirmed]** or **[secondary]**.
Quotes are kept to one short fragment per document. Everything else is paraphrased, with the section number so it can be checked on the page.

## Summary

| Service | Verdict for a free trivia game | What decides it |
|---|---|---|
| Spotify (Web API previews, SDKs, embeds) | **Not allowed** | The Developer Policy bans games, trivia quizzes included, with no exception. The embed terms ban game use unless Spotify approves in writing. Since May 2025, extended access goes only to companies with at least 250k monthly users. |
| Apple iTunes Search API / Apple Music Feed previews | **Not allowed** | Previews may only be used to promote the song (badge, store link, "courtesy of" credit), never as entertainment in their own right. |
| Apple MusicKit / Apple Music API | **Allowed with conditions, doubtful for quiz cards** | Only for players signed in to a paid Apple Music subscription. The player starts playback and the full song must be playable. Apple's own example says playing "a specific song at a particular moment" needs licences from the rights holders. |
| Deezer | **Not allowed** | The terms (updated 27 Oct 2026) say: no games built on sound recordings, audio only through the Deezer Widget, non-commercial use only. New access has been switched off since Oct 2025. |
| YouTube IFrame player (official music video) | **Allowed with conditions** | The player must be visible and at least 200×200 px. No audio-only playback, no hidden or background player, nothing drawn over the player, no rewards for watching, YouTube's ads not blocked, and the privacy policy must mention YouTube. No rule against games. |
| SoundCloud | **Not allowed** (the plain widget is [not confirmed]) | The API terms ban using clips "to create games". Registering an app now needs an Artist Pro subscription. |
| JioSaavn | **Not allowed** | The API, SDK and widget are private. No public or developer access. |
| Gaana | **[not confirmed]**, no live public program found | developer.gaana.com and gaana.com could not be fetched. |
| Wynk | **No API** [secondary] | Reported shut down in 2025 (Airtel moved to Apple Music). |
| Amazon Music | **Not available** | The Web API is a closed beta for developers already approved. |
| Feed.fm Feed Clips | **Allowed, paid, by quote** | Licensed major-label clips, Warner Music only confirmed so far. Games are a listed use case. |
| 7digital (Songtradr / MassiveMusic) | **Paid B2B deal** [not confirmed for quizzes] | Preview-clip API where every play is logged for royalties. |
| Epidemic Sound / FMA / Musopen | **Allowed** (Epidemic paid; FMA and Musopen free) | No hit songs in any of them, so they cannot back cards about hits. |

**Routes that look legal for Skala:**
1. **YouTube embed of the official music video**, visible, tap to play, starting at the hook (`startSeconds`/`endSeconds`). Free, and nothing in YouTube's terms bans games.
2. **Paid licence through Feed.fm Feed Clips** (Warner catalogue confirmed) or direct label deals, if real audio-only clips are wanted.
3. Always allowed, but with no in-game audio: a plain "Listen on Spotify / Apple Music / YouTube" link-out.

---

## 1. Spotify

### Web API `preview_url`
- **Yes, previews were cut off for new apps on 27 Nov 2024.** The post lists "30-second preview URLs, in multi-get responses (`SimpleTrack` object)" among the features restricted for "New apps that are registered on or after today's date". It also covers existing apps still in development mode without a pending extension request. Apps already in extended mode were unaffected.
  URL: https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
- **Even where previews still work, the Developer Policy (effective 15 May 2025) limits them:**
  - V.2.2: previews may only promote the underlying content.
  - V.2.3: they must link back to the track on Spotify.
  - V.2.4: they may not be a standalone service or product.
  - II.4: content must be credited to Spotify.
  - II.5: no playback without showing the cover art and metadata.
  - III.6: no syncing sound recordings with visual media.
  URL: https://developer.spotify.com/policy

### Developer Policy and Terms: games
- **Developer Policy III.2** (in the list of things you "must not build"): "Do not create a game, including trivia quizzes."
  - Unlike III.1 (ringtones) and III.11, this item has **no written-approval exception**.
  - The policy is part of the Developer Agreement (Developer Terms I.1.a, v10, effective 15 May 2025).
  URLs: https://developer.spotify.com/policy and https://developer.spotify.com/terms
- **IV.2:** commercial uses are not allowed, except limited ones for non-streaming apps.

### Who can get access at all
- **Development mode** (blog, 6 Feb 2026; new Client IDs from 11 Feb 2026): "Each Client ID will be limited to up to five authorized users".
  - The developer who owns the app must have Spotify Premium.
  - Each developer gets one development-mode Client ID.
  URL: https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security
- **Extended quota:** "Spotify only accepts applications from organizations (not individuals)". The quota-modes page also requires:
  - a legally registered business,
  - at least 250k monthly active users,
  - an application sent from a company email.
  URL: https://developer.spotify.com/documentation/web-api/concepts/quota-modes
- So a solo developer is capped at 5 users, and the game ban applies regardless.

### iOS / Android SDK (playback in the user's Spotify app)
- Playback runs inside the Spotify app ("Always-in-sync Playback (via the Spotify main application)").
  URL: https://developer.spotify.com/documentation/ios
- The SDKs are part of the "Spotify Platform" (Developer Terms II.12: "APIs, SDKs, Widgets"). The same Developer Policy, including the **game ban in III.2**, therefore applies.
- The SDK signs in with the same kind of Client ID, so the 5-user development-mode cap applies too. That is my reading; the iOS page does not say it.
- **Premium:** whether Premium is needed for on-demand playback through App Remote is **[not confirmed]** on a current official page. A 2018 Spotify blog post said App Remote works for free users too.

### Embeds (iframe)
- The embeds page says: "By using Spotify Embeds, you accept the Spotify Developer Terms of Service", which brings in the Developer Policy game ban. It also describes embeds as for "a website that you control".
  URL: https://developer.spotify.com/documentation/embeds
- **The "Terms of Use" link on the embeds docs** opens the Widget Terms of Use (v2.0, effective 27 May 2014):
  - **IV.3(d):** unless you have Spotify's written approval, you may not "incorporate Spotify Content into any game functionality (including trivia quizzes)".
  - Widgets must be shown without alteration (IV.6.a) and not obscured (IV.6.b).
  - The Play Button "may not be used for commercial purposes" (IV.6.e).
  URL: https://developer.spotify.com/documentation/embeds/terms
- **Previews in embeds:** logged-out listeners hear a preview of under 30 s. **[secondary]**: Spotify's troubleshooting page and community threads.
  URL: https://developer.spotify.com/documentation/embeds/tutorials/troubleshooting
- **Verdict: not allowed.** The only path is a written deal with Spotify. (Spotify owns Heardle, which is how Heardle can do it.)

---

## 2. Apple

### iTunes Search API `previewUrl`
- **Who can use it:** "Developers" in general, not only affiliates.
  URL: https://performance-partners.apple.com/search-api
- **Conditions in the Legal section.** Promo Content (song and video previews) must:
  - appear only on pages that promote that same content,
  - sit next to a "Download on iTunes" or "Download on App Store" badge,
  - carry the credit "provided courtesy of iTunes",
  - be streamed only: not downloaded, saved, cached or synced with video,
  - be "not used for independent entertainment value apart from its promotional purpose",
  - link directly to the iTunes page where the song can be bought,
  - be removed at once if Apple asks.
- The overview adds: "only to promote store content and not for entertainment purposes".
- **Rate limit:** about 20 calls per minute.
- **A quiz card uses the clip as entertainment, so it is not allowed.**

### Apple Music Feed API previews (Developer Program License Agreement 3.3.6(F))
- Same rules: only on screens promoting that content, next to an Apple Music badge that links to it, credited "provided courtesy of Apple Music", streamed only, not synced with video.
- (v): "not used for independent entertainment value apart from its promotional purpose".
  URL: https://developer.apple.com/support/terms/apple-developer-program-license-agreement/ (section 3.3.6 F)

### MusicKit / Apple Music API (iOS, web, Android)
- **License Agreement 3.3.6(D)** (same URL):
  - MusicKit may not be called "for purposes unrelated to facilitating access to Your end users' Apple Music subscriptions".
  - If you offer playback, full songs must be playable.
  - The player must start playback and be able to use standard controls (play, pause, skip).
  - MusicKit content cannot be synced with any other content.
  - No charging for or indirectly monetising access to Apple Music.
  - The Apple Music Identity Guidelines must be followed.
  - MusicKit JS must be used as a stand-alone library.
- **App Review Guideline 4.5.2:**
  - (i) "MusicKit on iOS lets users play Apple Music ... from your apps and games", so games are explicitly fine. Users must start playback, and the app may not monetise access.
  - (ii): "if you want your app to play a specific song at a particular moment", you must get permission from the rights holders (sync or adaptation rights). **A quiz card that plays a song chosen by the game is very close to this example.**
  URL: https://developer.apple.com/app-store/review/guidelines/
- **Platforms:** MusicKit on the Web and MusicKit for Android exist. Apple's page says to "Check if a user has an active Apple Music subscription before playing music".
  URL: https://developer.apple.com/musickit/
- **Developer account:** a developer token is created in Certificates, Identifiers & Profiles, which needs an Apple Developer Program membership. The fee was not re-checked.
- **Identity Guidelines:**
  - Every badge or lockup used online must link to Apple Music.
  - Minimum badge size is 30 px for digital use.
  - The guidelines repeat "from apps and games".
  URL: https://marketing.services.apple/apple-music-identity-guidelines
- **Verdict: allowed with conditions, but only for players with a paid Apple Music subscription.** They tap play, and the full song must be playable. 4.5.2(ii) makes a game-chosen clip doubtful without label licences. Non-subscribers would get nothing.

---

## 3. Deezer

- **Terms of Use, "Last updated: 27 October 2026":**
  - **III.1:** use must be private, personal and non-commercial. The developer may not earn any revenue directly or indirectly.
  - **III.3:** listeners may hear sound recordings, "whether excerpts or full-length", only through the Deezer Widget.
  - **III.6**, headed "No games or businesses based on sound recordings": no using sound recordings "to create games or other applications that constitute or support a separate business".
  - **II / XI:** access is only for developers Deezer has "expressly selected and approved". Any other use needs Deezer's prior written approval.
  URL: https://developers.deezer.com/termsofuse
- **The older guidelines page conflicts:** it still says the API offers "30s extracts", and Deezer FAQ pages are older still. The 2026 Terms are newer and more specific.
  URL: https://developers.deezer.com/guidelines
- **Access is closed:** Deezer's community manager wrote on 19 Oct 2025 that abuse had "led us to disable the possibility of creating new accesses".
  URL: https://en.deezercommunity.com/features-feedback-44/api-auth-impossible-80857
- **Verdict: not allowed.** It bans games and commercial use, sends audio only through the widget, and is closed to new developers.

---

## 4. YouTube (IFrame player, official music video)

The embedded player counts as a YouTube API Service: Developer Policies III.D.2 lists "The YouTube IFrame Player API service". There is **no rule against games, contests or quizzes** in the Developer Policies or the API Services Terms.

### Rules that apply (Developer Policies)
URL: https://developers.google.com/youtube/terms/developer-policies
- **No audio-only:**
  - III.I.7: you must not "separate, isolate, or modify the audio or video components" of YouTube content.
  - III.I.8: you must not promote the audio separately.
- **No hidden or background player.** III.I.9 bans playing from a player "that is not displayed in the page, tab, or screen that the user is viewing".
- **Don't change the player.**
  - III.I.6: don't modify or block any part of the player.
  - III.I.4: don't remove, obscure or disable the links in the player.
  - III.F.2: YouTube must be shown as the source, and its branding must stay.
- **Don't block YouTube's ads.** III.I.5 forbids blocking ads placed by YouTube. **[not confirmed]** Monetised official music videos are likely to show YouTube's own ads inside Skala, which matters for the "no ads" promise.
- **No rewards for watching.** III.F.3: no incentives or rewards for engaging with YouTube content. Points must not depend on watching or playing the video.
- **No charging to watch.** III.F.3: never charge users to watch in the embedded player. Skala is free, so this is fine.
- **Privacy policy (III.A):**
  - It must say the app uses YouTube API Services.
  - It must link to the Google Privacy Policy.
  - The app must show a link to YouTube's Terms of Service.

### Required Minimum Functionality
URL: https://developers.google.com/youtube/terms/required-minimum-functionality
- **Size:** "Embedded players must have a viewport that is at least 200px by 200px." The recommended size for 16:9 video is 480×270, and the controls must fit.
- **Overlays:** nothing may be drawn in front of any part of the player.
- **Autoplay:**
  - It may not start until more than half of the player is visible.
  - Only one autoplaying player per screen.
  - In practice, phones block sound without a tap, so use tap-to-play.
- **In apps:** use the system WebView (WKWebView or Android WebView, which Capacitor uses).
- **App identity:** since July 2025, embeds must identify the app through the HTTP Referer header. In apps this means setting `baseUrl` or adding a Referer header.
  - **[secondary]** iOS Capacitor apps report "Error 153" without a Referer fix.
  - Sources: https://dev.to/davidvesely/fixing-youtube-error-153-in-ios-capacitor-apps-a-simple-proxy-solution-607 and https://developers.google.com/youtube/terms/revision-history

### Playing only a clip
- The IFrame API documents `startSeconds`, `endSeconds` and `seekTo`. These are documented settings, so using them is not "modifying" the player.
  URL: https://developers.google.com/youtube/iframe_api_reference
- No API key is needed for the embed.

### Practical notes
- The embedded player shows the video title, which gives the song away. That is fine for Skala cards, which name the song anyway; it would not work for a guess-the-song mode.
- Video owners can switch off embedding on any video, so the game needs a fallback.

**Verdict: allowed with conditions.** Visible player of at least 200×200, tap to play, no audio-only, no rewards for watching, YouTube's ads untouched, privacy policy updated, Referer set.

---

## 5. SoundCloud

- **API Terms of Use, effective 30 March 2024:**
  - **Section 10, item 12:** "You must not use clips of User Content to create games" (the sentence ends "or other applications to create a separate business").
  - **Attribution:** credit the uploader and SoundCloud, with clearly visible backlinks.
  - **Content limits:** only content whose uploader enabled API access; no Go-subscriber-only content.
  - **Commercial use:** limited. For example, no advertising around User Content, and no embedding other people's content as a commercial feature.
  URL: https://developers.soundcloud.com/docs/api/terms-of-use
- **Registration:** "You need a SoundCloud Artist Pro subscription to register API applications". The price was not checked.
  URL: https://developers.soundcloud.com/docs/api/register-app
- **Widget API:** it offers play, pause and seekTo, and the page points to the same API terms. Whether a plain embed widget without an API key is covered by the games clause is **[not confirmed]**. SoundCloud's main Terms of Use page did not load.
  URL: https://developers.soundcloud.com/docs/api/html5-widget
- **Heardle:** it used SoundCloud in 2022 before Spotify bought it. That proves nothing about permission.
- **[not confirmed]:** many major-label tracks on SoundCloud may only play a preview for listeners without Go+.
- **Verdict: not allowed** under the API terms. The widget alone is unconfirmed but risky.

---

## 6. Indian services

- **JioSaavn: not allowed.** The API Policy (updated 11.08.2026) says:
  - The API is "a private, restricted interface" for JioSaavn and its licensed affiliates only.
  - "No right of access is granted to the public, to developers".
  - "JioSaavn Platform" includes the API, SDK and Widget.
  - It also bans syncing recordings with visual media.
  - The unofficial JioSaavn APIs on GitHub are exactly what the policy calls unauthorised use.
  URL: https://www.jiosaavn.com/corporate/api-policy
- **Gaana: [not confirmed].**
  - A developer program (developer.gaana.com) was announced years ago **[secondary]**: https://indiantelevision.com/press-release/gaana-com-introduces-developer-api-program-for-music-apps
  - developer.gaana.com and gaana.com/terms_and_conditions.html could not be fetched.
  - No current public program or embed terms were found.
- **Wynk: no API.** It was reported discontinued in 2025, with Airtel moving to Apple Music **[secondary]**.
  URLs: https://en.wikipedia.org/wiki/Wynk_Music and https://developingtelecoms.com/telecom-technology/telecom-devices-platforms/17223-airtel-to-drop-wynk-music-after-signing-content-deal-with-apple.html.md
- **Amazon Music: not available.**
  - "The APIs are currently in closed Beta status and access is limited to already approved developers."
  - The use cases described are moving playlists between services, deep links, and discovery and playback.
  - Streamed content must be protected with DRM (Program Requirements, 29 Oct 2024).
  URLs: https://developer.amazon.com/docs/music/API_web_overview.html and https://developer.amazon.com/docs/music/requ_AM-Program-Requirements.html

---

## 7. Licensed and free alternatives

### Paid licences
- **Feed.fm Feed Clips (paid, quote only)**
  - It is a licensing API: Feed.fm handles reporting, royalties and legal.
  - It launched on 14 Nov 2025 with Warner Music Group: "Warner Recorded Music and their publishing subsidiary, Warner Chappell Music".
  - The product page lists a catalogue of "pre-cleared major-label song clips". Its use cases include "Contextual music moments (fitness, games, fandom)".
  - Pricing is custom and "based on the number of song plays".
  - **[not confirmed]**:
    - whether Sony, Universal or Indian labels are included,
    - whether India and worldwide territories are covered for the Warner catalogue,
    - clip length,
    - price. A third-party site, FitGap, says "from $250", unverified.
  URLs:
  - https://www.feed.fm/licensed-music-clips-for-apps-with-fast-api-integration
  - https://blog.feed.fm/feed.fm-announces-partnership-with-wmg-to-bring-music-clips-to-apps
  - https://www.feed.fm/pricing-page
  - https://www.feed.fm/clips/global-music-solution (worldwide, but Feed Originals catalogue only, not hits)
- **7digital (owned by Songtradr, grouped under MassiveMusic since June 2025)**
  - B2B music API with preview-clip streaming. Every preview play must be logged for royalty reporting.
  - Licensing is by contract. No public pricing, and nothing confirmed about quiz or game use. **[secondary]**
  URL: https://www.aap.com.au/aapreleases/cision20250611ae07257
- **Direct deals with labels** (T-Series, Saregama, Sony, Universal, Warner) **and publishers:** the fully legal route for hits, but not researched here. They usually involve minimum guarantees. **[not confirmed]**

### Libraries without hit songs
- **Epidemic Sound**
  - Developer API: "Free is for prototyping. To launch to your users, contact sales."
  - The Scale tier adds a commercial licence and sub-licensing to your users, priced by download volume. Enterprise is a custom contract.
  - It is original production music, not chart hits.
  URL: https://developers.epidemicsound.com/
- **Free Music Archive**
  - "Free Music Archive cannot and does not license music." Each track carries its own Creative Commons licence.
  - CC BY and CC0 tracks can be used in a free game with credit. NC licences are risky only if Skala ever earns money.
  - Indie music, not hits.
  URL: https://freemusicarchive.org/faq
- **Musopen**
  - Public-domain classical recordings "without copyright restrictions" (commercial use allowed). Wikimedia copies are tagged Public Domain Mark.
  - Musopen's own site returned 403, so this is **[secondary]**.
  - Good only for classical-music cards.
  URL: https://musopen.org/

---

## What would make each route work (Skala specifics)

- **YouTube route:**
  1. Keep a list of official video IDs per music card.
  2. Show a visible player of at least 200×200 (480×270 is better) on the card or a sheet, with nothing drawn over it.
  3. Tap to play, with `startSeconds`/`endSeconds` set to the hook.
  4. Points never depend on playing it.
  5. Add YouTube API Services and the Google Privacy Policy link to Skala's privacy policy, and show a link to YouTube's Terms.
  6. Set the Referer in the iOS and Android shells.
  7. Hide the button when a video can't be embedded.
  8. Accept that YouTube may show its own ad before the video.
- **Link-out route:** a "Listen" button that opens the song on Spotify, Apple Music or YouTube. It plays no audio inside Skala, so no developer agreement is involved. If the Apple badge is used, it must link to Apple Music and be at least 30 px.
- **Licensed route:** ask Feed.fm for a quote covering India and worldwide, Warner and any other labels, and quiz use.
