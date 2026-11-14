# Skala in the app stores: what is ready, and what only Agosh can do

(Renamed from Triviw on 11 Nov 2026, before any store upload: app id `com.agoshbaranwal.skala`, name Skala.)

Researched 9 Nov 2026 against the stores' own pages (requirements below). One code base: the web app, wrapped for
each store. Everything that can be made without his paid accounts is made and in the repo.

## Ready now
| Piece | Where |
|---|---|
| The iPhone and iPad app project (Xcode, app id `com.agoshbaranwal.skala`, icon, launch screen, privacy file, plugins) | `ios/` |
| Things that make it a real app, not a website (Apple's rule 4.2): the game's files inside the app, works with no connection, phone-storage progress, real haptics, the phone's share sheet, an evening reminder set on the phone | `src/native.js`, plugins in `package.json` |
| The Android app's settings (Trusted Web Activity) | `android/twa-manifest.json` |
| Store pictures: iPhone 6.9" and 6.3", iPad 13", Android phone, Google Play feature graphic | `store/screens/` |
| Store text, rating and data-safety answers | `store/LISTING.md` |
| Privacy policy (a link inside the app too: Settings) | https://playskala.vercel.app/privacy.html |
| Install from the browser: Chrome and Edge one click; Safari Add to Home Screen; icons, splash screens, shortcuts, offline | done, live |

Not built or run here: this Mac has no Xcode and no Android SDK, so the two app projects have never been compiled or
opened on a device. The first build is where anything wrong would show.

## Before any store: the web address
Since 11 Nov 2026 the game lives at `playskala.vercel.app` (triviw.vercel.app sends people there with their progress).
The Android app and players' saved progress are tied to the web address, so package the Android app for the address
it will keep. His plan (11 Nov 2026): buy skala.game or playskala.com only if the LinkedIn launch takes off; until then
playskala.vercel.app is the address. The steps for that day are in DOMAIN.md.

## Google Play (Android): a Capacitor app (Round 21, 14 Nov 2026)
His brief: "full functionality ... easy to maintain, upgrade, and expand in case there are a lot of users ... future-proof".
So the Android app is the same kind as the iPhone app: the game's files inside the app (opens instantly, plays with no
connection, costs the website nothing per player), real notifications, haptics and the share sheet, the back button,
and Skala links opening the app. The project is `android/` (made by `npx cap add android`; Skala's icons, splash,
notification icon and link filter are in it). The old web-wrapper settings are kept in `docs/twa-manifest.json`.

Rules that matter (support.google.com/googleplay/android-developer, read 14 Nov 2026): target API 36 (the project targets
36); a new personal account needs a closed test with **12 testers for 14 days in a row** before it can apply for
production, then about a week's review; data safety form, content rating, target audience 13+, privacy policy and an
account-deletion page (all in `store/LISTING.md`; deletion page: https://playskala.vercel.app/delete.html).

1. **Agosh:** make a Play Console account (once, $25, ID check, an Android phone): https://play.google.com/console
2. **Done 14 Nov 2026** (his yes: the SDK licence accepted, the upload key made; the first bundle built, versionCode 1,
   13 MB, signed with the upload key, certificate SHA-256
   `92:2B:FD:B0:5A:3F:5C:E5:8B:C5:B7:FB:12:9D:89:49:56:B2:BE:C4:E9:81:25:B2:41:02:1B:AC:2B:74:DA:DA`, a public
   fingerprint, not a secret). The key and its password file are in `android/` of both this worktree and
   ~/Game/rankup, never in git. **Built on this Mac** (Java 21 in ~/Library/Java, the Android SDK in ~/Library/Android/sdk; the upload key in
   `android/skala-upload.jks`, its passwords in `android/keystore.properties`, both never in git; keep a copy of both
   somewhere safe: every update must be signed with this key): `npm run android` writes
   `android/app/build/outputs/bundle/release/app-release.aab`. Since Round 22 `npm run android` / `ios` go through
   `scripts/app-build.mjs`, which puts the LIVE server in the app (a plain build on this Mac leaves it out for the tests),
   then restores the local build. Tried on an Android 15 emulator (14 Nov 2026): opens, plays, back gesture, Friends with
   all three games and Call it's live events, History; found and fixed there: the tab bar under Android's navigation bar
   (an old-WebView quirk with the size container, plus Capacitor's --safe-area-inset-* now read beside env()).
3. **Agosh, in Play Console:** Create app (Skala, Game, Free) > Testing > Closed testing > upload the .aab; add 12
   testers (their Google accounts) and send them the opt-in link; they keep it installed for 14 days.
4. Play Console > Setup > App signing: copy the **SHA-256** of the app signing key. Then
   `node scripts/assetlinks.mjs <that SHA-256> <the upload key's SHA-256>`, deploy: that file lets Skala links open the app.
5. Listing from `store/LISTING.md`; pictures from `store/screens/`; icon `icons/icon-512.png`; feature graphic
   `store/screens/google-play-feature-1024x500.jpg`. After 14 days, apply for production.

Every later update: raise `versionCode` in `android/app/build.gradle`, `npm run android`, upload to the same track.

## Apple App Store (iPhone, iPad, and Macs with Apple chips)
Rules that matter (developer.apple.com): built with Xcode 26 or later; the game inside the app (done); the sign-in rule
4.8 is met by leaving Google sign-in out of the app (done in `src/more.js`, email link only); accounts can be deleted
in the app (done); privacy file (done); age rating questionnaire; screenshots at 1320x2868 and 2064x2752 (done).

1. Install Xcode from the Mac App Store (free, large), open it once and accept its licence.
2. Join the Apple Developer Program ($99 a year): https://developer.apple.com/programs/
3. In Terminal, in this folder: `npm install`, then `npm run ios`. It updates the app with the latest game and opens Xcode.
4. In Xcode: App > Signing & Capabilities > choose your team. Run it on your iPhone once. Then Product > Archive >
   Distribute App > App Store Connect.
5. In App Store Connect: listing from `store/LISTING.md`, pictures from `store/screens/iphone-*.jpg` and `ipad-*.jpg`,
   privacy answers ("Data not collected" while there is no database), age rating, then submit. In the notes for the
   reviewer, paste:
   > Skala is a puzzle game: put things in order by a number. All game content ships inside the app and it plays with no connection. Native features:
   > progress stored on the device, haptics on every placement, the system share sheet for results with a generated
   > image, and a local evening reminder for the daily streak (Settings > Reminders). No account is needed.

No Mac with Xcode? Codemagic (500 free minutes a month) builds it in the cloud from the repo.

## Microsoft Store (Windows, free)
Register at https://storedeveloper.microsoft.com, reserve "Skala", then https://www.pwabuilder.com > the site address >
Package for stores > Windows, and upload what it makes.
