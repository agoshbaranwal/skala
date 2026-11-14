# Launch post + Google Play (TWA): the rules, as of 14 Nov 2026

Researched 14 Nov 2026 for Skala (playskala.vercel.app, Vercel Hobby, Supabase Free, Bubblewrap TWA
`com.agoshbaranwal.skala`). Every page below was fetched on 14 Nov 2026. "Date" is the rule's own date where
the page states one. Where it says "no date shown", the page carries only a copyright footer (most Google Help
pages); treat it as current on 14 Nov 2026. **Official** = Google, Vercel, Supabase, a government or regulator.
**Secondary** = blogs and law firms, used only where no official page was found.
Not legal advice.

---

## 0. Must-dos and blockers, ranked

**Blocks the Play release (in time order)**
1. **Personal Play account:** a one-time $25 fee, identity check, a check on a real Android phone (Android 10+, not
   rooted) using the Play Console app, then a **closed test with 12+ testers opted in for 14 days in a row** before
   you can even apply for Production. Plan on 3 to 5 weeks before the app is public. (§1)
2. **Target API 36.** New apps must target API 36 since 31 Aug 2026, and the extension window closed on 1 Nov 2026.
   Bubblewrap 1.25.0+ (31 Jul 2026) already targets 36. The repo has only `android/twa-manifest.json`, so the first
   `npm run android` makes a fresh project. Check that `app/build.gradle` says `targetSdkVersion 36`. (§2)
3. **Digital Asset Links:** `fingerprints: []` in `android/twa-manifest.json`, and
   `https://playskala.vercel.app/.well-known/assetlinks.json` returns **404** today. After the first upload, copy
   the SHA-256 of the **App signing key** (Play Console > Test and release > App integrity), plus the upload key,
   into `node scripts/assetlinks.mjs …`, then deploy. If you skip this, the app opens with a browser address bar,
   which looks like a webview wrapper to reviewers. (§6)
4. **App content forms:** Data safety, account deletion web link, privacy policy URL, IARC rating, target
   audience (pick 13+ only), ads = No, app access instructions (sign-in is optional, so say so). (§3 to §5)
5. **User-generated content risk:** typed names and the lists in "Settle it" are visible to other players. Play's UGC
   policy requires terms, an in-app way to report, and moderation. Add a short report option and a rules line. (§6)

**Hurts the LinkedIn launch if not done**
6. **Magic-link email:** Supabase's built-in sender allows **2 emails an hour for the whole project**. With custom SMTP
   the default is **30 new users an hour** (you can raise it), and Gmail (his pick on 8 Nov) caps at **about 500 a
   day**. Confirm the SMTP is really on, raise the Auth rate limit, and make Google sign-in the main button on launch day. (§9)
7. **Vercel Hobby ceilings:** 100 GB transfer, **1,000,000 CDN requests**, 1M function calls, and 4 CPU-hours a month.
   Go over and the site can be paused with `503 DEPLOYMENT_PAUSED`. Hobby has no paid overage, and **load testing
   Vercel without permission breaks its fair-use rules.** Hashed files are served with `max-age=0`, so every visit
   re-requests them. Make `dist/*?v=` immutable. (§8)
8. **Supabase Free ceilings:** 5 GB uncached egress, 500 MB database, 200 Realtime / pooler connections, shared CPU.
   Go over and you get a grace period, then possible read-only mode, **402 on every API call**, or a pause. Friend
   rooms poll every 1.3 to 3 s per player, which is the likely egress hog. (§9)
9. **Fallback:** `sw.js` passes a 503 or 404 straight through to the player instead of the saved copy. Fall back to
   the cache when `!res.ok`. The game should keep working, with friend games and sign-in hidden, when Supabase returns 402/5xx. (§11)
10. **Privacy:** the device id + usage events count as personal data in the EU and UK. Under EU ePrivacy, an analytics
    id read from device storage needs **consent** unless a national exemption applies. The UK has allowed opt-out
    stats since 5 Feb 2026. India's DPDP main duties start **13 May 2027** (children = under 18). The privacy page
    needs the developer's name, legal bases, retention for events, the processors (Supabase, Vercel), and
    "for 13 and over" in place of "for everyone". (§10)

---

## 1. Google Play developer account (personal vs organisation)

| Rule | Source (official unless marked) | Date |
|---|---|---|
| One-time **US$25** registration fee. You must be 18+ and verify your identity (government ID and a card in your legal name may be asked for). The fee is not refunded if the identity information is judged invalid. | [Get started with Play Console, answer/6112435](https://support.google.com/googleplay/android-developer/answer/6112435) | no date shown |
| **Personal accounts:** legal name and address come from the payments profile. Contact email, phone and developer email are each verified by one-time code. **Shown publicly on Play:** developer name, country, developer email, and your legal name. Full address only if you monetise. | [Required info to create a developer account, answer/13628312](https://support.google.com/googleplay/android-developer/answer/13628312) | no date shown |
| **Organisation accounts** need a **D-U-N-S number**. It is free from Dun & Bradstreet but "can take up to 30 days", and the name and address must match the D&B record. Legal name, address, email and **phone** are shown publicly. | same page | no date shown |
| **Device check (personal accounts):** "verify that they have access to a real Android mobile device using the Play Console mobile app" before publishing. Any physical, non-rooted Android 10+ phone works, and one phone can verify several accounts. | [Device verification, answer/14316361](https://support.google.com/googleplay/android-developer/answer/14316361) | started "early 2024" |
| **Closed test before Production (personal accounts created after 13 Nov 2023):** at least **12 testers** opted in when you apply for production access, and they must have stayed opted in **for the preceding 14 days in a row**. Opting out and back in restarts that tester's clock. Production and Pre-registration stay locked until then. | [App testing requirements for new personal developer accounts, answer/14151465](https://support.google.com/googleplay/android-developer/answer/14151465) | rule since 13 Nov 2023, page shows no update date |
| **Still current?** Yes. The official page still says 12 / 14 on 14 Nov 2026. The only change found was **20 → 12 testers**, reported as 11 Dec 2024. No 2025 or 2026 change was found. | Secondary: [testerscommunity.com](https://www.testerscommunity.com/google-play-production-access-12-testers), [primetestlab.com](https://primetestlab.com/blog/google-play-changed-20-to-12-testers) | reported 11 Dec 2024 |
| **Do organisation accounts skip the test?** The official page scopes the rule to *personal* accounts only, so organisation accounts are outside it. But an organisation account needs a real legal entity plus a D-U-N-S number. An individual in India would need a registered business first, so it is not worth it for Skala. | answer/14151465 + answer/13628312 | as above |
| **Android developer verification (announced 2025):** from **30 Sep 2026**, apps installed on certified Android 7+ devices in **Brazil, Indonesia, Singapore and Thailand** must come from verified developers. It goes **global in 2027**. "Google Play automatically registers 99% of apps." For Play developers, "**no new action** is required for identity verification", and a new app's package name is registered automatically when you create it in Play Console. A free "limited distribution" account (up to 20 devices) exists for hobbyists who don't use Play. | [developer.android.com/developer-verification](https://developer.android.com/developer-verification); [Play Console guide](https://developer.android.com/developer-verification/guides/google-play-console); [Android Developers Blog, Mar 2026](https://android-developers.googleblog.com/2026/03/android-developer-verification.html) | 30 Sep 2026 / 2027 |

**For Skala:** use a personal account. Developer verification **does not matter** while the app ships only through Play,
because the package is registered when the app is created. It matters only if he also hands out the APK directly.
After the closed test, Play asks short questions about the test before granting production. Reviews for new
accounts and target-audience checks "may take up to 7 days or longer"
([answer/9867159](https://support.google.com/googleplay/android-developer/answer/9867159)).
**Timeline:** about 1 week for the account and identity check, then 14 days of testing, then up to 7 days for the
production-access review, then up to 7 days for the first app review. That adds up to **about 3 to 5 weeks**. Testers
must opt in through the Play test link with a Google account, and the clock only counts days they stay opted in.

## 2. Target API level and Bubblewrap

| Rule | Source | Date |
|---|---|---|
| "Starting August 31 2026: New apps and app updates must target **Android 16 (API level 36)** or higher." Existing apps need API 35 to stay visible to new users on newer Android. Extension requests were possible "to **November 1, 2026**". That date has passed, so API 36 applies now. | [developer.android.com target-sdk](https://developer.android.com/google/play/requirements/target-sdk); [answer/11926878](https://support.google.com/googleplay/android-developer/answer/11926878) | effective 31 Aug 2026 |
| Bubblewrap **v1.25.0** includes "Bump targetSdkVersion to 36" (npm publish date **31 Jul 2026**). The latest is **v1.27.0 (9 Oct 2026)**: Node 18+, android-browser-helper 2.7.4. The template on `main` reads `compileSdkVersion 36` and `targetSdkVersion 36`. | [Bubblewrap releases](https://github.com/GoogleChromeLabs/bubblewrap/releases); npm registry `@bubblewrap/cli`; [template build.gradle](https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/core/template_project/app/build.gradle) | 31 Jul 2026 / 9 Oct 2026 |

**For Skala:** `npm run android` runs `npx @bubblewrap/cli@latest build`, which is fine. Projects made with an older
Bubblewrap need `bubblewrap update` to get the API 36 template. Upload an **AAB**, which turns on Play App Signing.

## 3. Data safety form

**Rules** (all from [Data safety help, answer/10787469](https://support.google.com/googleplay/android-developer/answer/10787469); no date shown):
- "'Collect' means transmitting data from your app off a user's device." Data from a webview counts "if your app is
  in control of the code/behavior delivered through that webview". Skala's TWA shows Skala's own site, so **everything the site sends must be declared.**
- "'Sharing' refers to transferring user data collected from your app to a third party." These are **not** sharing:
  a **service provider** acting for you (Supabase, Vercel), legal requests, a "**specific user-initiated action**"
  (a player sending an invite), and fully anonymised data.
- **Device or other IDs:** "Identifiers that relate to an individual device, browser or app." Pseudonymous data still
  counts: "User data collected pseudonymously must be disclosed." **So the random device id must be declared. It is
  not "anonymous" under Google's definition.**
- Data is "Optional" only if *all* users can decline it. Approximate location "inferred, such as via IP address" must be declared,
  and an area ≥ 3 km² (a country, for example) counts as approximate.
- Data used only on the device does not need declaring. A **privacy policy link is required** even if nothing is collected.
- You must answer "encrypted in transit" (yes: HTTPS everywhere) and "can users request deletion" (yes).

**Proposed answers for Skala** (from privacy.html as of 11 Nov 2026; the data-type choices are judgment calls):

| Data type (Play's name) | What Skala sends | Collected? | Shared? | Required / optional | Purposes |
|---|---|---|---|---|---|
| Device or other IDs | random device code with play counts; the push subscription for reminders | Yes | No (Supabase is a service provider) | Required, unless an opt-out is added | Analytics; App functionality (reminders) |
| App activity → App interactions | plays, finishes, shares, which screens and games; days played (reminders); saved progress for signed-in players | Yes | No | Required (analytics) | Analytics; App functionality; Account management |
| Personal info → Email address | magic-link or Google sign-in | Yes | No | **Optional** | Account management |
| Personal info → User IDs | Supabase auth account id | Yes | No | Optional | Account management; App functionality |
| Personal info → Name | first name typed in friend games and Settle it | Yes | No (shown to the group because the player sends the link: user-initiated) | Optional | App functionality |
| App activity → Other user-generated content | the lists written in Settle it, and the orders | Yes | No | Optional | App functionality |
| Location → Approximate location | **only if** Vercel Web Analytics stays on inside the app (it works out the visitor's country) | declare, or turn it off in the app as on iPhone | No | Required | Analytics |
| App info and performance → Crash logs / Diagnostics | only if an error tracker is added (§11) | Yes, if added | No | Required | Analytics |

Also: no ads, no data sold. Delete events tied only to a device code on a schedule (for example 90 days) and say so in
the policy. A deletion request about a device code is hard to honour otherwise. The page says the deletion badge can
apply if you "automatically initiate deletion or anonymization of collected data within 90 days of collection."

## 4. Account deletion (applies: the magic link and Google sign-in create accounts)

| Rule | Source | Date |
|---|---|---|
| Apps that allow account creation must "provide users with an **in-app path** to delete their app accounts and associated data" **and** "a **web link resource** where users can request app account deletion and associated data deletion". This applies even if most of the app works without an account. | [answer/13327111](https://support.google.com/googleplay/android-developer/answer/13327111) | announced Apr 2023; deadline 7 Dec 2023 (extension to 31 May 2024); enforcement since then |
| The web page must load without error, show the app or **developer name as on the Play listing**, make the deletion steps prominent, and let people request deletion **without reinstalling the app** (a link, a form or an email are all fine). It must say what is deleted and what is kept, and for how long. An anchor link into an existing policy is fine if the section is prominent. | same | same |
| Deactivating or "freezing" an account does not count. Associated data must be deleted. Data kept for security, fraud or legal reasons must be disclosed. Ask processors to delete too. | [User Data policy, answer/9888076](https://support.google.com/googleplay/android-developer/answer/9888076) | no date shown |
| The URL goes in **App content → Data safety → Data deletion**. | answer/13327111 | |

**For Skala:** the in-app path exists ("Delete my account in Settings", per privacy.html). Still to do: add a page such
as `playskala.vercel.app/delete-account`, or a `#delete` section on privacy.html, that names "Skala" and the developer
name as on Play, gives the steps and the email address, and lists what is deleted (email, progress, reminder data) and
when. Friend games (7 days) and Settle it debates (30 days) delete themselves, so say so.

## 5. Content rating (IARC) and target audience

| Rule | Source | Date |
|---|---|---|
| Every app needs an IARC rating, set by the questionnaire in Play Console. "Apps without a rating will be removed." Retake it when the content changes. Misrepresenting content can get the app removed. | [answer/9898843](https://support.google.com/googleplay/android-developer/answer/9898843); [answer/188189](https://support.google.com/googleplay/android-developer/answer/188189) | no date shown |
| Ratings come from each region's authority: ESRB (Americas), PEGI (Europe), USK (Germany), ACB (Australia, games only), ClassInd (Brazil), GRAC (Korea, games), and IARC Generic elsewhere. "Your email address will be used for correspondence with IARC". You appeal through the certificate email. | answer/188189 | |
| Target age groups: 5 and under, 6-8 and 9-12 "considered to include children in most locales". 13-15 and 16-17 "**may** be considered to include children in some locales". 18+ is also offered. Picking any child group triggers the **Families policy**. "If your listing has marketing elements that suggest the app is for children … Google Play may reject your app." | [answer/9867159](https://support.google.com/googleplay/android-developer/answer/9867159); [answer/9859655](https://support.google.com/googleplay/android-developer/answer/9859655) | no date shown |
| Families policy: COPPA/GDPR compliance for every SDK, only Families-certified ad SDKs, no AAID from children, disclosure of all data collected from children. | [answer/9893335](https://support.google.com/googleplay/android-developer/answer/9893335) | no date shown |

**For Skala:** choose **13-15, 16-17, 18+**. That avoids the Families program. Keep the listing art grown-up (no
cartoon-kid look). Change privacy.html "Skala is for everyone" to something like "Skala is meant for people 13 and
over". On the IARC questionnaire, answer honestly that **users can interact**: friend games show typed names, and
Settle it shows typed lists. The decks mention alcohol (beer ×15, wine ×5, cocktail ×2 in `decks.json`) and words like
"gun" and "war". Answer the "references to alcohol" and violence questions truthfully. Expect a low age rating that
notes user interaction.

## 6. Policies that hit TWAs and web wrappers

| Rule | Source | Date |
|---|---|---|
| **Webviews and Affiliate Spam:** "We don't allow apps whose primary purpose is … provide a webview of a website **without permission from the website owner**". Skala wraps its own site, which this rule allows, but Asset Links must prove it. | [Spam policy, answer/9899034](https://support.google.com/googleplay/android-developer/answer/9899034) | no date shown |
| **Limited functionality:** "Apps must be stable, functional, and provide meaningful content." Not allowed: apps "that do not provide an engaging user experience", or apps that install but don't load or don't respond. | [answer/9898783](https://support.google.com/googleplay/android-developer/answer/9898783) | no date shown |
| **Repetitive content:** "Creating multiple apps with highly similar functionality" is not allowed. Ship one app. | answer/9899034 | |
| **User-generated content:** apps where users contribute content must make users "accept the app's terms of use and/or user policy before" posting, define objectionable content, moderate, and provide "an in-app system for reporting and blocking objectionable UGC and users". No exemption for small private groups was found. | [UGC policy, answer/9876937](https://support.google.com/googleplay/android-developer/answer/9876937) | no date shown |
| **App access:** if any part needs sign-in, give reviewers working instructions under App content → App access. Flag one-time codes and anything unusual. | [answer/9859455](https://support.google.com/googleplay/android-developer/answer/9859455) | no date shown |
| **Digital Asset Links:** host `/.well-known/assetlinks.json`, using the "SHA256 fingerprint for the 'App signing key certificate'" from App Integrity, plus the upload key for local tests. If verification fails, the app opens "as a Custom Tab with browser UI". Debug with `adb logcat -v brief \| grep -e OriginVerifier -e digital_asset_links`. | [Chrome TWA quick start](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start); [Android concepts for web devs](https://developer.chrome.com/docs/android/trusted-web-activity/android-for-web-devs) | no date shown |
| **TWA quality criteria:** Chrome announced that 404/5xx pages, offline failures and failed Asset Links verification would *crash* TWAs. The offline part was paused in Apr 2021 (secondary source). Still treat a working offline page and no 404s inside the app as required. | [Chromium blog, 25 Jun 2020](https://blog.chromium.org/2020/06/changes-to-quality-criteria-for-pwas.html); secondary: [9to5Google, 15 Apr 2021](https://9to5google.com/2021/04/15/chrome-pauses-pwa-offline-requirement/) | 2020 / 2021 |

**Why reviewers reject TWAs** (from the rules above, plus secondary reports such as
[testerscommunity TWA guide](https://www.testerscommunity.com/guides/twa-app-rejected-switch-to-webview); none of it official):
the address bar showing (broken Asset Links) makes the app look like a webview of a site, so it is rejected as
limited functionality or webview spam; a blank screen or crash on the reviewer's phone; sign-in-only features with
no reviewer instructions; UGC without reporting. **Skala-specific:** keep `fallbackType: "customtabs"` (already set),
because Google sign-in is blocked inside a plain WebView. On a real phone, test the magic link opening back into the
installed app, with Chrome as the default browser and again with Samsung Internet. Make the app feel like an app:
the offline game already works, there are shortcuts, and reminders are on. Small cleanup: the shortcut in
`twa-manifest.json` is named **"Today's trivia"**, which breaks the Round 12 no-"trivia" rule.

## 7. Store listing assets

| Item | Spec | Source |
|---|---|---|
| App name | ≤ **30** characters ("Skala: Put Things in Order" = 26, OK) | [answer/9859152](https://support.google.com/googleplay/android-developer/answer/9859152) |
| Short description | ≤ **80** characters | same + [answer/9866151](https://support.google.com/googleplay/android-developer/answer/9866151) |
| Full description | ≤ **4,000** characters. Repetitive or irrelevant keywords can get the app suspended. | answer/9859152 |
| App icon | **512 × 512**, 32-bit PNG with alpha, sRGB, ≤ **1024 KB**, full square (Play rounds the corners at 30% and adds the shadow), no ranking or "deal" text | answer/9866151; [icon spec](https://developer.android.com/distribute/google-play/resources/icon-design-specifications) |
| Feature graphic | **1024 × 500**, JPEG or 24-bit PNG, **no alpha** | answer/9866151 |
| Screenshots | **min 2, max 8** per device type; JPEG or 24-bit PNG; each side 320 to 3840 px; the long side ≤ 2× the short side. **To be featured, games need ≥ 3** 9:16 portrait shots at ≥ 1080 × 1920 (or 16:9 landscape) showing the game itself. Tablets and Chromebooks: min 4. | answer/9866151 |
| Preview video | optional, but "highly recommend[ed]" for games: a YouTube URL, ads off, embeddable, the first 30 s autoplay | answer/9866151 |

(All pages show no date. Fetched 14 Nov 2026.)

## 8. Vercel Hobby

| Rule | Source | Date |
|---|---|---|
| "You shall only use the Services under a Hobby plan for your **personal or non-commercial use**." Vercel "may shut down and terminate projects or deployments using the Hobby plan without notice". A free game with no ads and no purchases fits **non-commercial**. Ads, sales, sponsorship or paid client work would move it to Pro. | [Vercel Terms §4](https://vercel.com/legal/terms) | Terms last updated **19 Oct 2026** |
| Included each month: Fast Data Transfer **100 GB**; Fast Origin Transfer 10 GB; **CDN Requests 1,000,000**; Function Invocations 1,000,000; **Active CPU 4 CPU-hrs**; Provisioned Memory 360 GB-hrs; Web Analytics 50,000 events; runtime logs kept 1 hour. | [Hobby plan docs](https://vercel.com/docs/plans/hobby) | last_updated **14 Sep 2026** |
| Over the limit: "you will have to wait until **30 days** have passed before you can use the feature again". Web Analytics collection pauses and resumes after 7 days. **Hobby is never billed for overage.** | same | 14 Sep 2026 |
| A paused production site serves **`503 DEPLOYMENT_PAUSED`**. Vercel "reaches out before acting on unreasonable usage". To resume: upgrade or cut usage. | [KB: Why has my deployment been paused?](https://vercel.com/kb/guide/why-is-my-account-deployment-blocked) | updated 2 Oct 2026 |
| "Never fair use: … **Load Testing without authorization**". Load testing "is only permitted on Enterprise plans". | [Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines) (14 Sep 2026); [KB load testing](https://vercel.com/kb/guide/what-s-vercel-s-policy-regarding-load-testing-deployments) (updated 24 Nov 2025) | |

**Skala numbers (measured 14 Nov 2026; the visitor counts are estimates):**
- A first visit pre-caches about 14 files: `decks.json` 1.03 MB raw (240 KB gzipped), `rankup.js` 119 KB gzipped,
  CSS 26 KB gzipped, fonts and icons about 104 KB. That is **≈ 0.5 MB per new visitor**, so 100 GB covers about 200k new visitors.
- **The tighter limit is CDN requests.** Live headers on `dist/rankup.js?v=…`, `dist/decks.json` and `og.png` say
  `cache-control: public, max-age=0, must-revalidate`, and sw.js fetches from the network first. So every session
  re-requests each file (a 304 still counts as a request). At about 15 to 20 requests per first visit and about 5 to
  10 per later visit, 1M requests runs out somewhere around **50k to 100k visitors a month**.
  **Fix:** in `vercel.json`, add `Cache-Control: public, max-age=31536000, immutable` for `/dist/(.*)`, `/fonts/(.*)` and
  `/icons/(.*)` (the files carry `?v=` hashes). Keep `no-cache` on `/`, `index.html` and `sw.js`.
- `api/og.mjs` is already CDN-cached (`s-maxage=31536000, immutable`). `api/preview.js` (`/go` invite pages) is
  `no-cache`, so every invite-link open is one function call plus a fetch of `/index.html`. That is fine against 1M,
  but keep an eye on it.
- Watch **Usage** in the Vercel dashboard daily during the launch. There is no spend cap to set on Hobby.

## 9. Supabase Free

| Rule | Source | Date |
|---|---|---|
| Free plan: database **500 MB** per project (shared CPU, 0.5 GB RAM); egress **5 GB uncached + 5 GB cached**; **50,000 MAU**; 1 GB storage; 500k Edge Function calls; Realtime **200 peak connections** and 2M messages; **2 active projects**; logs kept 1 day; **no backups**. "Free projects are **paused after 1 week of inactivity**." | [supabase.com/pricing](https://supabase.com/pricing); [Billing on Free plan](https://supabase.com/docs/guides/platform/billing-on-free-plan) | no date shown |
| Over quota: "You will be notified when you exceed the Free Plan quota". After a **grace period**, restrictions can mean "Pausing projects", "Switching databases to read-only mode" or "**Responding with a 402 status code for all API requests**". There is no second grace period. Quotas count across the whole organisation. Restrictions lift when the next cycle's quota refills, or straight away on upgrade. | [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq) | no date shown |
| Nano compute (Free): max **60 direct** database connections, **200 pooler clients** (pool size 15). | [Compute and disk](https://supabase.com/docs/guides/platform/compute-and-disk) | no date shown |
| Realtime (Free): 200 concurrent connections, 100 messages/s, 100 channel joins/s. | [Realtime limits](https://supabase.com/docs/guides/realtime/limits) | no date shown |
| Auth: built-in email = **2 emails per hour** for the project. Magic link: 60 s between requests per user. Sign-in endpoints: 30 per 5 min per IP. Above a limit you get **429**. With custom SMTP the default is "**30 new users per hour**" (configurable). Turn off click-tracking in the SMTP service, because it breaks links, and note that email scanners can use up one-time links. | [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits); [Production checklist](https://supabase.com/docs/guides/deployment/going-into-prod) | no date shown |
| Gmail sends to at most **500 recipients a day**. Past that, sending stops for "1 to 24 hours". | [Gmail sending limits, answer/22839](https://support.google.com/mail/answer/22839) | no date shown |
| Production checklist: indexes on hot queries (`pg_stat_statements`), load-test (k6), RLS on every table, CAPTCHA available on sign-up and sign-in. | [Going into production](https://supabase.com/docs/guides/deployment/going-into-prod) | no date shown |

**For Skala:** the API itself has no published rate limit. The real limits are **egress, shared CPU and connections**.
Friend rooms poll RPCs every **1.3 to 3 s per player** (`src/friends.js` lines 185, 240, 417, 469), and Settle it polls
every 5 s. A 4-player, 5-minute room makes roughly 600 calls. At about 1 KB per reply, 5 GB covers roughly 8,000 such
rooms a month (estimate: measure the real reply size). Options: slow the polling when nothing changes, send events in
batches with `Prefer: return=minimal`, or move rooms to Realtime broadcast (but 200 connections is a hard ceiling).
The daily keep-awake GitHub job prevents the 7-day pause (GO-LIVE.md). Also check that Auth's Site URL and redirect
list say **playskala.vercel.app**: GO-LIVE.md on 9 Nov still shows triviw.vercel.app.

## 10. Privacy and legal (India-based individual, users in the EU and UK)

**India: DPDP Act 2023 + DPDP Rules 2025**
| Rule | Source | Date |
|---|---|---|
| The Rules were notified on **14 Nov 2025** (some sources say 13 Nov) and phased in: the Data Protection Board immediately; consent-manager rules at 12 months (**13/14 Nov 2026**); **all main duties (notice, consent, security, breach reporting, children, rights) at 18 months, 13/14 May 2027**. Until then the IT Act 2000 and the 2011 SPDI Rules apply. | [PIB release ID 2190014, 14 Nov 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf) (backgrounder 17 Nov 2025); [DLA Piper India](https://www.dlapiperdataprotection.com/?t=law&c=IN) (updated 13 Feb 2026) | |
| MeitY proposed cutting 18 months to 12 in Jan 2026, mainly for significant data fiduciaries. **No amending notification was found as of Sep 2026.** | Secondary: [Business Standard, 22 Jan 2026](https://www.business-standard.com/technology/tech-news/meity-may-cut-compliance-timeline-for-key-dpdp-rules-to-12-months-126012201293_1.html); [MirvoLegal, 20 Sep 2026](https://www.mirvolegal.com/insights/dpdp-rules-2025-compliance-timeline/) | |
| The Act applies to digital personal data processed in India, so it covers everything Skala processes, from any country's users. A **child is anyone under 18**: processing their data needs verifiable parental consent, and tracking or behavioural monitoring of children is banned (with exemptions). Notice must list the data and purposes, how to withdraw consent, and how to complain. A breach goes to the Board without delay, with details within 72 h. Fines run up to INR 250 crore. | DLA Piper (above) | |

**For Skala:** nothing new is due today. Before **May 2027**, decide how under-18 Indian players are handled: either
avoid per-device usage tracking for them, or rely on a notified exemption. That is one more reason to set the Play
audience to 13+ and keep analytics minimal.

**EU GDPR + ePrivacy, and the UK**
| Rule | Source | Date |
|---|---|---|
| GDPR reaches non-EU developers who offer services (free ones count) to people in the EU, or **monitor their behaviour** (Art. 3(2)). Online identifiers are personal data (Recital 30), and pseudonymised data is still personal data (Recital 26). **A random device id linked to play events is personal data.** A non-EU controller must appoint an **EU representative** (Art. 27) unless the processing is "occasional" and low-risk. | [GDPR, Reg. (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) | in force 25 May 2018 |
| **Consent for the device id:** ePrivacy Art. 5(3) covers storing or reading information on the user's device. The EDPB says local storage is covered once the information leaves the device (para 44). When client code tells the browser to send a unique identifier, "a 'gaining of access' is taking place and Article 5(3) ePD applies" (para 63). **So consent is needed unless the storage is strictly necessary**, and analytics is not. Legitimate interest under GDPR doesn't replace the ePrivacy consent for the storage step. | [ePrivacy Directive 2002/58/EC](https://eur-lex.europa.eu/eli/dir/2002/58/oj); [EDPB Guidelines 2/2023 v2](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-22023-technical-scope-art-53-eprivacy-directive_en) | adopted **16 Oct 2024** |
| National exemption, e.g. **France (CNIL):** first-party audience measurement can run on opt-out if it is limited to stats for the publisher only, not cross-referenced, IP truncated, the tracker lives ≤ **13 months**, and users are told and can object. | [CNIL sheet 16](https://www.cnil.fr/en/sheet-ndeg16-use-analytics-your-websites-and-applications) | 11 Jun 2020 |
| **UK:** the Data (Use and Access) Act 2025 added a PECR exception for storage "for statistical purposes" about your own service. Conditions: clear information and a "simple and free" way to object, and no use for ads. In force **5 Feb 2026** (secondary). The ICO's final guidance was reported as 29 Apr 2026. | [ICO: What are the exceptions?](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/); secondary: [Stevens & Bolton](https://www.stevens-bolton.com/insights/102mqbh/the-data-use-and-access-act-2025-cookies-what-is-changing-and-what-you-need-t/) | 5 Feb 2026 |
| **EU Digital Omnibus** (would move cookie rules into the GDPR as Art. 88a, with an audience-measurement exemption): the Council mandate was reported on 21 Oct 2026, and trilogues come next. **Not law yet.** | Secondary: [Taylor Wessing](https://www.taylorwessing.com/de/global-data-hub/2026/the-digital-omnibus-proposal/gdh---the-digital-omnibus---cookies) | pending |
| US: COPPA applies to services aimed at under-13s, or with actual knowledge of them. The amended rule was published 22 Apr 2025 (effective and compliance dates not confirmed here). A 13+ audience mostly avoids it. | [FTC COPPA page](https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa) | 2025 |

**What to do for Skala:**
1. **Simplest compliant path:** in the EU, ask once, and only for the play-count code ("Count my plays to improve
   Skala? Yes / No"). The game works the same either way. In the UK and elsewhere, give clear information plus an
   off switch in Settings. Progress kept on the device needs no consent: it is strictly necessary for the service the
   player asked for and never leaves the device unless they sign in. This choice needs Agosh's MCQ (copy rules,
   no banner walls).
2. Privacy page additions: who is responsible (his name, as on Play); the purpose and **legal basis** for each item
   (contract for sign-in and sync; consent or legitimate interest for counts); **retention for play counts**;
   processors and their locations (Supabase, Vercel, Google for sign-in, the email sender); the rights to access,
   delete and object, and to complain to a regulator; the audience ("13 and over").
3. Data minimisation: don't send the email or user id with play counts. Delete the counts after a fixed period.

## 11. Launch-post checklist (official production checklists + indie write-ups)

Sources: [Vercel production checklist](https://vercel.com/docs/production-checklist) (last_updated 11 Aug 2026),
[Supabase going into prod](https://supabase.com/docs/guides/deployment/going-into-prod), [LinkedIn: make your website shareable](https://www.linkedin.com/help/linkedin/answer/46687);
secondary: ["How I survived a viral app", 13 Nov 2025](https://www.sh4jid.me/blog/how-i-survived-a-viral-app),
["50k users in 10 days", 18 Jan 2023](https://nutlope.substack.com/p/50k-users-in-10-days-building-a-viral).

1. **Load test, but only Supabase.** Vercel forbids load tests outside Enterprise. Run a modest k6 test against
   the Supabase RPCs (count_event, friend-room calls) at the expected peak, and watch the dashboard's CPU and connections.
   Add indexes before launch (the viral write-up's top lesson).
2. **Error monitoring:** a free client-side error tracker, or a tiny `window.onerror` → Supabase RPC with sampling.
   Vercel Hobby keeps runtime logs only **1 hour**. If a third-party tracker is added, declare Crash logs in Data safety.
3. **Analytics you can read in the first hour:** counts.html and analytics.html already exist. Vercel Web Analytics
   allows 50k events a month on Hobby, then pauses for 7 days.
4. **Feedback channel:** a "Send feedback" link (email or form) in the game and in the post. Reply to comments fast in the first hours.
5. **OG image:** LinkedIn needs `og:title`, `og:image`, `og:description` and `og:url`, an image ≥ **1200 × 627**,
   1.91:1, ≤ 5 MB. Skala's `og.png` is 1200 × 630, 208 KB, with all four tags present. Run the URL through
   **LinkedIn Post Inspector** before posting, to refresh the cached preview.
6. **Fallback if the backend fails:** (a) `sw.js` should serve the saved copy when the network answers a
   non-OK status (503 `DEPLOYMENT_PAUSED`, 5xx) for navigations and game files. Today it calls `answer(res)` on any
   response. (b) When Supabase returns 402/429/5xx, keep solo play working, queue counts, and hide friend games and
   sign-in behind one short message. (c) Optionally keep a static mirror of `site/` elsewhere. The TWA is tied to
   playskala.vercel.app, so a Vercel pause also breaks the Android app for new installs.
7. **Sign-in on launch day:** custom SMTP confirmed, the Auth email rate limit raised, Google sign-in shown first.
8. **Cache headers** (§8), **polling back-off** (§9), and a daily look at Usage on both dashboards.
9. **Kill switches:** be able to turn off friend rooms or events from config (`config.js`) without a new build,
   the way the viral write-up turned features off from the server.
10. **Post-ready basics:** the privacy page is linked from the game, the deletion page is live, and the share text is free of "trivia".

---

### Checked in the repo, 14 Nov 2026 (facts the advice above relies on)
- `android/twa-manifest.json`: host playskala.vercel.app, `fingerprints: []`, `fallbackType: customtabs`,
  `enableNotifications: true`, `minSdkVersion 21`, shortcut "Today's trivia". No Gradle project generated yet.
- `/.well-known/assetlinks.json` returns 404 live. `scripts/build.mjs` copies `.well-known/` into `site/` once the file exists.
- Live headers (curl -I): hashed assets and `og.png` are `public, max-age=0, must-revalidate`.
- `sw.js`: network first with a 4 s fallback to the cache, but a non-OK response is passed through.
- privacy.html (updated 11 Nov 2026) has: in-app "Delete my account", 7-day and 30-day auto-deletion, the
  device-code counts, Vercel Web Analytics, push reminders, "Skala is for everyone", and a contact email.
- GO-LIVE.md: Gmail app password chosen 8 Nov 2026; the Auth site URL written as triviw.vercel.app on 9 Nov (re-check).
- The web search budget ran out before COPPA dates and a few secondary claims could be double-checked. Those are marked above.
