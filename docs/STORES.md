# Triviw in the app stores: what is ready, and the steps only Agosh can do

Researched 9 Nov 2026 (sources in the round-3 notes). The game is a web app (PWA): one code base for the
web, Android, iPhone, iPad, Mac and Windows. Everything the stores need that can be made without his
accounts is made and in the repo. Each store needs his own developer account, so the last steps are his.

## Ready now (nothing to do)
- **Install from the browser:** Chrome and Edge (Android, Windows, Mac, Linux) offer "Install app" with the
  richer install dialog (screenshots + description in `manifest.webmanifest`). Safari: Share > Add to Home
  Screen (iPhone/iPad) and File > Add to Dock (Mac). It opens full screen, works offline, has its own icon,
  splash screens on every iPhone and iPad (`splash/`), and long-press shortcuts (Today's puzzle, Your streak).
- **Icons:** `icons/` (any, maskable, monochrome, apple-touch, favicon, shortcuts). Remake them all with
  `python3 tools/make-assets.py` if the mark changes.
- **Privacy policy:** https://triviw.vercel.app/privacy.html (both stores ask for this link).
- **Store text:** `store/LISTING.md` (names, descriptions, keywords, rating and data-safety answers).

## Google Play (Android): about 30 minutes of his time, then Google's review
Google calls a PWA in the Play Store a Trusted Web Activity. The tool is Bubblewrap; it downloads its own Java
and Android SDK the first time (about 1 GB) and asks you to accept Android's SDK licence, which is why it is
your step. `android/twa-manifest.json` is filled in already.

1. Make a Play Console account (once, $25, ID check): https://play.google.com/console
   New personal accounts must run a closed test with 12 testers for 14 days before going to production.
2. In Terminal, in this folder:
   ```
   cd android && npx @bubblewrap/cli@1.27.0 build
   ```
   The first run asks to install Java and the Android SDK (say yes), to accept the SDK licence, and for two
   passwords for the signing key it creates (`android/android.keystore`). Keep that file and the passwords
   safe and out of git: every update must be signed with it.
3. It writes `app-release-bundle.aab`. In Play Console: Create app > Production (or Closed testing) > upload it.
4. Play Console > Setup > App integrity: copy the **SHA-256** of the "App signing key". Then run
   ```
   node scripts/assetlinks.mjs <that SHA-256> <your upload key's SHA-256>
   ```
   (the second one is printed by `npx @bubblewrap/cli@1.27.0 fingerprint list` in `android/`). Commit and
   push: the site then proves the app is yours and the app opens with no browser bar.
5. Fill in the store listing from `store/LISTING.md`, the content rating, the data safety form and the
   privacy policy link; send for review.

No Java at all: https://www.pwabuilder.com > enter https://triviw.vercel.app > Package for stores > Android
makes the same signed bundle in the browser.

## Apple App Store (iPhone, iPad): needs Xcode (free) and the developer programme ($99 a year)
Apple only builds iPhone apps with Xcode on a Mac. This Mac has the Command Line Tools but not Xcode.
Apple rejects apps that are "just a website" (guideline 4.2), so the iPhone app should carry the game's own
files inside it (it does: Capacitor copies `site/` into the app, so it plays with no connection).
1. Install Xcode from the Mac App Store, open it once, accept its licence.
2. Join the Apple Developer Program: https://developer.apple.com/programs/
3. In Terminal, in this folder:
   ```
   npm run build && npx @capacitor/cli@8 add ios && npx @capacitor/cli@8 sync ios && npx @capacitor/cli@8 open ios
   ```
   (`capacitor.config.json` is ready: app id com.agoshbaranwal.triviw, the files from `site/`.)
4. In Xcode: pick your team under Signing, set the version, Product > Archive > Distribute > App Store Connect.
5. In App Store Connect: the listing from `store/LISTING.md`, screenshots (iPhone 1206x2622; iPad 2064x2752 if
   iPad is on), App Privacy answers, the privacy policy link, the age rating questionnaire; submit.

## Microsoft Store (Windows): free for individuals
1. Register (free, ID + selfie): https://storedeveloper.microsoft.com
2. Partner Center > New product > MSIX or PWA app; reserve "Triviw"; copy the Package ID, Publisher ID and
   Publisher display name.
3. https://www.pwabuilder.com > https://triviw.vercel.app > Package for stores > Windows, paste those three.
4. Upload both files it makes; fill in the listing; submit (about 1 to 2 days).

## Before any store: a domain of his own (recommended)
The Play app, the Windows package and players' saved progress are tied to the web address. Moving off
`triviw.vercel.app` later means a new app listing and players starting again. If he buys a domain, add it in
Vercel first, then change the address in `index.html`, `robots.txt`, `sitemap.xml`, `privacy.html`,
`android/twa-manifest.json` and `capacitor.config.json` before packaging.
