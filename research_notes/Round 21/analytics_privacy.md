# Counting players with the least data: the rules and five options (as of 14 Nov 2026)

Researched 14 Nov 2026 for Skala (playskala.vercel.app; Android wrapper next, iPhone later). For discussion only:
**nothing in the game has been changed.** Not legal advice.

**How this was researched.** The shared web-search allowance for this session was already used up when this
started, so every source below was opened directly from its known address (official pages first). Where a page
would not open, the gap is marked **(not verified this pass)**. The EDPB guidelines, WP29 Opinion 04/2012, the
Digital Omnibus proposal, Apple's differential-privacy paper and the Cisco survey were read as full text (PDF to
text), so paragraph numbers below are from the documents themselves.

This file goes deeper than §10 of `launch_and_play_store.md` (same folder) and agrees with it on the law. It adds
what the code actually does today, how the cookie rules treat one code used for both friend games and counting,
and how to keep the counts accurate with no code at all.

---

## 0. In plain words

- **Today** every phone makes a random code on its first visit and sends it with every play, finish and share.
  The same code also runs friend games and is stored next to the first names people type there. So the counts
  are not anonymous: they are "pseudonymous" (a code that can be linked to a person).
- **The law:** in the EU, reading something saved on a phone and sending it for counting needs consent, unless an
  exemption applies. France exempts anonymous first-party counting; the EU's planned fix (the Digital Omnibus)
  is still in Parliament committee and is not law. The UK has allowed counting without consent, with an off
  switch, since early 2026. India's privacy law starts biting on 13 May 2027 and has no "legitimate interest"
  route, but anonymous data is outside it. US law asks for nothing here.
- **The trap:** one code used for two jobs (friend games + counting) loses every exemption: EU, UK and France
  all say so.
- **The fix that keeps the numbers:** the phone does the remembering and sends only anonymous facts ("someone
  who started 3 days ago came back today", "a first Rush game today"). That is how Brave counts its users
  ([§3.2](#32-the-cohort-ping-the-precedent-is-brave)). Nearly every number on the private dashboard survives,
  including next-day return, the viral factor and which share brought whom. The code is then made only when
  someone actually plays with friends.
- **Recommended: Option D** ([§6](#6-five-options-for-skala)): no code for counting, a "Count my plays" switch
  in Settings (on), no popup anywhere.

---

## 1. What Skala does today (from the code, 14 Nov 2026)

| Fact | Where |
|---|---|
| The device code is 8 random characters made with `Math.random`, saved in local storage as `dev`. It is created the first time anything asks for it. | `src/more.js:83-85` |
| The code is sent with **every** visit (`note("open", …)` on start), play, finish, share, streak and sign-in, so every visitor gets one, not only friend players. | `src/more.js:1695`, `1701-1706` (`count_event` RPC) |
| The `events` table keeps each row (`at, kind, dev, mode, what, n` + later `ref, deck, tiles`) **with no deletion rule**. | `supabase/migrations/20261108000000_triviw.sql:183-192`; no `delete from public.events` anywhere |
| The events table also **runs features**: today's standing ("you beat N% of players", de-duplicated per `dev`) and "which friends played today" both read it. So the counting data and the feature data are the same rows. | `20261110000001_measure.sql` (`daily_standing`, `friends_today`) |
| Friend games store `dev` beside the **first name** typed (`room_players`), and `friends_today` joins room players to events by `dev`. So any player who has played with friends can be linked from their counts to a first name. | `20261109000000_rooms.sql:21-31`; `measure.sql:47-71` |
| Rooms are deleted after 7 days (checked when a new room is made), which cascades to `room_players`. Side note: `friends_today` looks back 60 days, but the rows it needs are gone after 7. | `rooms.sql:61-62` |
| The code is **not** synced to a signed-in account (`DEVICE_ONLY` list), and events carry no email or user id. Good. | `src/more.js:1603` |
| The owner's own phones are kept out of the dashboard by listing their codes. | `20261111000002_analytics_accurate.sql:14` (`excluded_devices`) |
| Vercel Web Analytics loads on the live addresses (and so inside an Android wrapper that opens the vercel.app site). | `index.html:133-137` |
| Supabase keeps request logs (which hold the caller's IP) for **1 day** on the Free plan, 7 on Pro. | [supabase.com/pricing](https://supabase.com/pricing) (fetched 14 Nov 2026) |
| Dashboard numbers that today need one code per device: players, visitors, new players, next-day and week return, second game, first game's deck, returning players, sharers, share chains ("longest chain", "second-hand" players), hours from share to first new player. | `20261113000003_dashboard_events.sql` |

The privacy page says "The counts carry no name, email address or location." That is true of the event row, but
the code inside it can be joined to a first name for anyone who played a friend game. Worth fixing whichever option
is chosen.

---

## 2. The rules

### 2.1 EU today: ePrivacy Art. 5(3) and EDPB Guidelines 2/2023

Source: [EDPB Guidelines 2/2023 on the technical scope of Art. 5(3)](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-22023-technical-scope-art-53-eprivacy-directive_en), final version 2.0 adopted **16 Oct 2024** ([PDF](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)).

| Point | Para |
|---|---|
| Art. 5(3) covers **"information"**, a wider term than personal data. Anonymous data saved on a phone is still covered. | 6-7 |
| Where the information came from does not matter; the game's own saved data counts. | 31 |
| JavaScript that tells the browser to send information back is "gaining access" and "clearly falls within the scope". | 32-33 |
| Information used **only on the device** is not "gaining access" "as long as the information does not leave the device". (Reading the time zone to pick the India pack, and never sending it, is fine.) | 44 |
| Information worked out locally and then sent to a server **is** access: "being produced locally does not preclude the application of Article 5(3)". | 53 |
| IP-only tracking can also fall under 5(3), unless you can show the IP did not come from the user's device. | 55 |
| The guidelines do not decide exemptions; Art. 5(3) applying "does not systematically mean that consent needs to be collected". | 56 |
| Collecting a "unique identifier" through client code is access, and 5(3) applies. | 63 |

**The only exemptions in the Directive** are (a) transmitting a communication and (b) what is **strictly
necessary** for a service the user explicitly asked for. The EU's advisory body said analytics is not strictly
necessary, "the user can access all the functionalities … when such cookies are disabled", but called first-party
aggregated analytics low-risk and suggested lawmakers add an exemption for it
([WP29 Opinion 04/2012, WP194, §4.3](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf)).

**National exemption, France (CNIL):** audience measurement can run **without consent** if it is
([CNIL, "Cookies : solutions pour les outils de mesure d'audience"](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience), page dated 4 Jul 2025):
1. strictly limited to measuring the site's or **app's** audience (performance, navigation problems, optimisation,
   content analysis);
2. for the publisher's own account only;
3. producing **anonymous statistical data only**;
4. **not cross-referenced with other processing**;
5. not sending non-anonymous data to third parties;
6. not following a person across other sites or apps.
Recommended, not required: tell users (e.g. in the privacy page), tracker lifetime about **13 months** with no
automatic extension, data kept at most **25 months**.

Other EU countries differ. Germany's §25 TDDDG has only the two Directive exemptions, so analytics storage there
generally needs consent **(not verified this pass)**.

**What this means for Skala today:** the `dev` code fails the CNIL test on points 3 and 4 (it is joined to friend
games and first names) and is used for features too. So in the EU it is consent-or-nothing as built.

### 2.2 EU Digital Omnibus (proposed 19 Nov 2025): not law

Proposal [COM(2025) 837](https://www.europarl.europa.eu/RegData/docs_autres_institutions/commission_europeenne/com/2025/0837/COM_COM(2025)0837_EN.pdf), procedure
[2025/0360(COD)](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0360(COD)).

**Text as proposed** (read from the proposal):
- New **GDPR Art. 88a(1):** storing or reading **personal data** on a person's device needs consent.
- **Art. 88a(3):** no consent needed where necessary for (a) transmission, (b) "providing a service explicitly
  requested by the data subject", **(c) "creating aggregated information about the usage of an online service to
  measure the audience of such a service, where it is carried out by the controller of that online service solely
  for its own use"**, (d) security.
- **Art. 88a(4):** where consent is asked, refusing must be one click; after a **refusal you may not ask again for
  at least six months**.
- **Art. 88b:** sites must accept consent and refusals sent automatically by the browser (applies 24 months after
  entry into force; browsers must support it after 48 months; media services exempt).
- Art. 88a applies **6 months after entry into force**.
- ePrivacy Art. 5(3) gets a new sentence: it "shall not apply if the subscriber or user is a natural person, and the
  information stored or accessed constitutes or leads to the processing of personal data" (recital 47).
  **A quirk worth knowing:** truly anonymous information would stay under the old 5(3), which has no audience
  exemption. The proposal frees pseudonymous counting more clearly than anonymous counting. Commentators may push
  to fix this; read it as proposed text, not settled law.

**Status on 14 Nov 2026** (Parliament's Legislative Observatory, fetched today): **"Awaiting committee
decision."** Joint lead committees ITRE and LIBE (rapporteurs appointed 25 Feb 2026); draft report tabled
**22 Jun 2026**; committee amendments tabled **27 Jul 2026**. No committee vote, plenary vote or agreement is
listed. The sibling note reports a Council mandate on 21 Oct 2026 from a Taylor Wessing article; that page returned
403 today, so it is **not verified this pass**. Either way: **not law in 2026**, and even after adoption Art. 88a
starts 6 months later. Don't build for it yet; Option D below is safe under both the old and the proposed rules.

### 2.3 UK: counting without consent, with an off switch (in force)

The Data (Use and Access) Act 2025 added exceptions to PECR regulation 6, including one for **statistical
purposes**. In force **5 Feb 2026** ([Stevens & Bolton, 21 Apr 2026](https://www.stevens-bolton.com/insights/102mqbh/the-data-use-and-access-act-2025-cookies-what-is-changing-and-what-you-need-t/), secondary). The ICO says the
Act's changes were phased in June 2025 to June 2026 and that all its data-protection provisions were in force by
its 19 Jun 2026 update ([ICO, DUAA: what it means](https://ico.org.uk/about-the-ico/what-we-do/legislation-we-cover/data-use-and-access-act-2025/the-data-use-and-access-act-2025-what-does-it-mean-for-organisations/)). The ICO finalised its storage-and-access guidance on **29 Apr 2026**
([guidance home](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/)).

Conditions ([ICO: What are the exceptions?](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/)):
- The **sole purpose** is collecting statistics about how your service is used, to improve it. It covers
  aggregate information (page visits, device types, referrers, A/B tests, city/region location). It does **not**
  cover identifying, tracking or monitoring individuals, or advertising.
- Clear and comprehensive information about the purpose.
- A **"simple means of objecting, free of charge"**. The ICO suggests a toggle that is on by default and can be
  switched off at any time. You may not rely only on browser settings.
- A processor (e.g. Supabase, Vercel) is fine if it works only for you and doesn't link the data to anything else.
- **Aggregation:** no fixed timeframe, but daily "could" be appropriate. **"Keeping individual-level information
  after aggregation takes you outside the exception."**
- **One technology, two purposes:** the statistical exception needs the "sole purpose", so it cannot cover a
  technology that also does something else. If any purpose falls outside an exception you "must get consent";
  it "may be easier" to use a separate technology per purpose
  ([ICO: How do we manage consent in practice?](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-manage-consent-in-practice/)).
- Children's code (a game "for everyone" is likely to be used by children): collect and keep "only the minimum",
  and give "separate choices" for anything beyond the core service
  ([ICO Children's code, standard 8](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/8-data-minimisation/)).

### 2.4 India: DPDP Act 2023 and Rules 2025

Source: [DLA Piper, India](https://www.dlapiperdataprotection.com/?t=law&c=IN) (updated 13 Feb 2026) and
[PRS, DPDP Bill 2023](https://prsindia.org/billtrack/digital-personal-data-protection-bill-2023). MeitY, PIB and
India Code returned 403 today.
- Rules notified **13 Nov 2025** (some sources say 14 Nov). Data Protection Board immediately; consent managers
  after 12 months (**13 Nov 2026**); **all main duties after 18 months, 13 May 2027**.
- Personal data is "any data about an individual who is identifiable by or in relation to such data". A random code
  that can be joined to a first name is personal data in Skala's hands (same logic as the ICO's view that
  "pseudonymised data is personal data in the hands of someone who holds the additional information",
  [ICO, pseudonymisation](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/pseudonymisation/)).
- Grounds: **consent**, or a short list of "legitimate uses" (data the person volunteered for a purpose, state
  services, emergencies, employment). **There is no legitimate-interest or analytics ground.**
- Children are **under 18**: verifiable parental consent, and **no tracking or behavioural monitoring of children**.
- **"Anonymized data or non-personal data will not be covered by the DPDP Act."** India has no cookie rule.
- Research, archiving and **statistical** purposes are exempt if the data is not used for decisions about a
  specific person and the Rules' standards are met (necessary only, accuracy, limited retention, security).
  Untested in practice.
- The Rules also make data fiduciaries keep personal data, traffic data and processing logs for at least one year
  for state purposes (per DLA Piper). If counting holds no personal data, none of this applies to it.

### 2.5 United States

- **CCPA** applies only to businesses over $25 M revenue, or that buy, sell or share data of 100,000+ Californians,
  or make half their revenue selling data ([California AG](https://oag.ca.gov/privacy/ccpa)). Skala meets none.
  The rights are about **opting out of sale/sharing** (sharing = cross-context ads). First-party counting needs no
  consent, only notice. Other state laws follow the same opt-out model with similar thresholds **(per-state
  thresholds not verified this pass)**.
- **COPPA** (under-13s): a persistent identifier used **only for "support for the internal operations"**, which
  includes "maintain or analyze its functioning", statistical reporting and analytics, needs no parental notice or
  consent, as long as it isn't used to contact a person, build a profile, or for behavioural ads
  ([FTC COPPA FAQ, J.5-J.7, I.2](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions)). The amended rule was published 22 Apr 2025.

### 2.6 App stores (what the labels will say)

- **Google Play Data safety** ([answer/10787469](https://support.google.com/googleplay/android-developer/answer/10787469)):
  "Device or other IDs" covers app-made identifiers. **Pseudonymous data must still be declared.** "Fully
  anonymized" data is exempt from *sharing*. Processing that stays on the device isn't declared. Option D would
  shrink the form to "App interactions, collected, not shared" (and no device id unless friend games are used).
- **Apple** ([App privacy details](https://developer.apple.com/app-store/app-privacy-details/)): Skala's code is not
  "tracking" (that means linking with third-party data for ads, or data brokers), so no tracking prompt is
  needed. Data is "linked to you" unless it is de-identified **before collection** and never re-linked. Option D
  data would qualify as not linked; today's would not.

---

## 3. Designs that keep accuracy without a personal code

### 3.1 What the privacy-first analytics tools do

| Tool | How it counts people | Can measure | Can't measure | Consent |
|---|---|---|---|---|
| **Plausible** ([data policy](https://plausible.io/data-policy)) | Hash of daily salt + domain + IP + browser; salt "rotated and deleted every 24 hours"; no raw IP or user agent kept | Same-day unique visitors, pages, referrers, countries, custom events, funnels within a day | The same person across days, so **no retention, no next-day return** | Claims none needed (GDPR, CCPA, PECR). EDPB para 55 means IP-based counting isn't automatically outside 5(3). |
| **Fathom** ([anonymization post](https://usefathom.com/blog/anonymization), 2019 design) | SHA-256 of IP + user agent + site + salt; salt recycled daily; no storage on device | Same-day uniques, pages, referrers | Cross-day uniques, retention | "No cookies, so no consent banner"; relies on legitimate interest |
| **Simple Analytics** ([unique visits](https://docs.simpleanalytics.com/explained/unique-visits)) | No hash at all: a visit is "unique" if it arrives with no referrer or from another site | Entry visits, pages, referrers | True uniques, sessions, retention; in a one-page app only the first view counts | Claims none needed |
| **Vercel Web Analytics** ([privacy](https://vercel.com/docs/analytics/privacy-policy), updated 26 Jun 2026) | "a hash created from the incoming request", "automatically discarded after 24 hours"; no cookies | Page views, referrers, country/region/city, device, browser; custom events (paid plans) | Retention, cross-day uniques | Vercel: aggregated, no personal identifiers. Under a strict EDPB reading the script sending data is still "access" (para 33). |
| **Apple, local differential privacy** ([overview PDF](https://www.apple.com/privacy/docs/Differential_Privacy_Overview.pdf)) | The phone adds noise before sending; "Device identifiers are removed"; IP dropped; epsilon 2 to 8 per feature; 1-2 donations a day; kept max 3 months; **opt-in** | Popular items (emoji, words, crashing sites) across millions | Exact counts at small scale (noise swamps a few thousand players) | Opt-in |
| **Divvi Up / DAP** ([divviup.org](https://divviup.org/)), used by Firefox | Each value is split into two encrypted shares sent to two separate servers; only totals can be rebuilt | Exact totals and histograms with no one seeing a single value | Anything per person | Strong, but paid pilot and real setup; overkill for Skala |

### 3.2 The "cohort ping": the precedent is Brave

Brave's browser counts daily, weekly and monthly users and retention **with no user id**
([Brave usage ping](https://github.com/brave/brave-browser/wiki/Brave%E2%80%99s-Capture-of-Usage-Data)). Once a
day, on first start, the browser sends:
- `daily`, `weekly`, `monthly` flags: "first time today / this week / this month";
- `first`: first day after install;
- `woi`: the week of installation; `dtoi`: the install date, **sent only in the first 30 days**;
- `ref`: the referral code it arrived with; plus platform, channel and version.
The CDN strips the IP before it reaches Brave. Counting: DAU = requests that day; WAU/MAU = requests with the
weekly/monthly flag; daily retention = requests carrying a given install date ÷ first-day requests on that date
(to day 14), weekly retention by install week.

Brave's product analytics (P3A) go further: answers are **buckets** (ranges, not exact values), and its newer
encoding releases a value only once at least **50** devices report it
([Brave P3A wiki](https://github.com/brave/brave-browser/wiki/P3A)).

**The core idea:** the phone remembers the person (it already does: streaks, scores and first visit are all in
local storage); the server only adds up anonymous facts. Each fact is de-duplicated by the phone ("first Rush game
today"), so the server never needs a code to count unique players.

### 3.3 Small numbers (k-anonymity) and how long to keep things

- The ICO's anonymisation guidance cites the NHS standard of **k = 5** (each group at least 5 people) and warns
  k-anonymity is weak against inference attacks
  ([ICO, How do we ensure anonymisation is effective?](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/how-do-we-ensure-anonymisation-is-effective/)).
  Brave uses 50. For Skala: show "fewer than 5" for any dashboard cell under 5 (matters if a screenshot is ever
  posted). Keep each ping to a few coarse fields. A full install date + platform + language + version can single
  out one phone in a small game, which is why Brave drops `dtoi` after 30 days.
- Retention: CNIL recommends trackers last up to 13 months and data up to 25 months. The ICO says don't keep
  individual-level records after aggregating. Apple keeps its private data at most 3 months.

### 3.4 What each approach can measure, metric by metric

| Dashboard number | Today (code per device) | Daily-hash tools (Plausible/Vercel) | **Cohort pings (Option D)** |
|---|---|---|---|
| Players / visitors per day | yes | yes (web only) | **yes** (phone sends "first today") |
| Players per week / month | yes, any date range | no | **yes for calendar weeks and months** (weekly/monthly flags); not for arbitrary ranges |
| New players per day, by source | yes | partly (referrer) | **yes** (first-ever flag + how it arrived) |
| Next-day and 7-day return | yes | **no** | **yes**, same definition, by first-play date |
| Games started / finished, by mode, category, score, tiles | yes | events only | **yes** |
| Second game, first game's category | yes | no | **yes** (phone counts its own games and flags "2nd ever" / "first finish") |
| Sharers per day, shares per player | yes | no | **yes** ("first share today" flag ÷ players) |
| New players per share, per share code | yes | no | **yes**: share codes are per share, not per person, so they stay |
| Viral factor (shares per player × new players per share) | yes | no | **yes** |
| Share chains (longest chain, second-hand players) | yes (links devices) | no | **yes**: the phone stores its "generation" (the one who shared to me + 1) and sends it with shares and first visits |
| Hours from share to first new player | yes | no | **yes** (share code + time) |
| Brand-new questions about past players | yes | no | **no**: decide what to count in advance; the past can't be re-cut per person |
| Per-device clean-up (owner's phones, bots) | code list | IP hash | the owner turns "Count my plays" off on his phones; floods limited by rate limits |

---

## 4. What players are comfortable with

Evidence found (no game-specific survey could be opened this pass; that is a gap, not a finding):
- **People don't read or trust policies.** 67% of US adults understand little or nothing of what companies do
  with their data; 56% often click "agree" without reading; 61% say privacy policies don't explain data use well
  ([Pew Research, 18 Oct 2023](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/),
  5,101 adults). Pew also notes "large shares" worry about online games using kids' data. A short, plain note
  beats a long policy.
- **A growing minority acts on it.** 38% are "Privacy Actives" who have switched providers over data practices
  (up from 32% in 2022); 75% won't buy from organisations they don't trust with data. Awareness of privacy law is
  lowest in **India (37%)** among the 12 countries surveyed, which included India
  ([Cisco 2024 Consumer Privacy Survey](https://www.cisco.com/c/dam/en_us/about/doing_business/trust-center/docs/cisco-consumer-privacy-report-2024.pdf), 2,600+ adults).
  People accept anonymised sharing when the benefit is clear (53% would share anonymised health data).
- **Being made to sign up costs people.** 18% of shoppers who abandoned a checkout did so because the site
  "wanted me to create an account" ([Baymard, 28 Oct 2026](https://baymard.com/lists/cart-abandonment-rate)).
  This is not a game survey, but it supports keeping sign-in optional and never asking for an email to play.
- **"Privacy-preserving" switched on silently still drew a complaint.** noyb took Firefox's privacy-preserving ad
  measurement to the Austrian regulator (25 Sep 2024) because it was on by default, unexplained, and switched off
  only in a sub-menu. Mozilla has since removed the feature (noyb update dated 3 Nov 2026)
  ([noyb](https://noyb.eu/en/firefox-tracks-you-privacy-preserving-feature)). Lesson: even anonymous counting
  should be **named plainly and easy to switch off**.
- **What people refuse:** the strongest documented refusals are tracking for ads (the reason Apple's and Google's
  prompts exist) and location; Skala already asks for neither. **Opt-in rates for app tracking prompts could not
  be opened this pass** (Adjust 429, Flurry charts are images), so no figure is given.

**Trust signals that fit Skala** (all from the sources above): one or two plain sentences in the game ("Plays and
shares are counted with no names" is already in `privacyText`); no third parties beyond hosting; an off switch;
store labels that can honestly say "Data not linked to you" (Apple) and "No data shared" (Play).

---

## 5. Can the friend-games code also be used for counting without consent?

**No, not under the EU or UK rules, unless the counting purpose qualifies on its own.**
- WP29: a cookie with several purposes "may only be exempted from consent if all the distinct purposes … are
  individually exempted"; this "should encourage website owners to use a different cookie for each distinct
  purpose" ([WP194 §2.4](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf)).
- ICO: the statistical exception needs the "sole purpose", so it can't cover a technology that also does something
  else; "may be easier" to use separate technologies ([ICO, consent in practice](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-manage-consent-in-practice/)).
- CNIL: counting must not be "cross-referenced with other processing" ([CNIL](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience)).
- The friend code itself is fine: making and sending it when someone **creates or joins a friend game, a Call it
  or a quiz** is strictly necessary for a service they asked for (Directive exemption; Omnibus 88a(3)(b)).
  Making it for **every** visitor on first open is not.

**How others separate the two:** Brave's usage ping carries no id at all and its product analytics are a separate
system ([§3.2](#32-the-cohort-ping-the-precedent-is-brave)); Apple removes device identifiers before analytics
leave the phone ([Apple DP](https://www.apple.com/privacy/docs/Differential_Privacy_Overview.pdf)).

**For Skala:** make the friend code only on the first friend action (lazily), keep it in its own key, never send
it with counts, and move "today's standing" and "friends who played today" off the events table (counters for the
standing; a small friend-only table for "played today").

---

## 6. Five options for Skala

"Consent" columns give the strict reading. Practical enforcement risk against a free, ad-free solo game is low in
every case. The difference is how honest the privacy page can be and how exposed it is if someone complains.

| | **A. Keep as is** | **B. Europe without the code (by time zone)** | **C. A separate counting code** | **D. No code for counting: cohort pings** (recommended) | **E. Ask once** |
|---|---|---|---|---|---|
| **What changes** | Nothing (could add a deletion rule) | Phones whose own time zone is `Europe/*` send counts without `dev`; everyone else as today | Feature code made only for friend games; a second random code for counting only, never joined to names, replaced every 13 months; off switch in Settings | Phone remembers; sends once-a-day "active" pings (first-play date ≤ 30 days, then week; today/week/month flags; how it arrived; generation) and game events with "first today / first ever" flags; no code; feature code only for friend games; off switch also stops Vercel counting | A one-time Yes/No before any counting; code only on Yes |
| **Accuracy kept** | 100%, plus any new question about the past | 100% outside Europe; Europe totals only (no return, no uniques) | ~100% for up to 13 months, minus people who switch off | **All dashboard numbers** (§3.4) except unique counts over arbitrary date ranges and new questions about the past | Only for people who say Yes, and they are not typical players |
| **Data stored** | Per-device log of every play, kept forever, linkable to first names | Same as A for most players | Pseudonymous log, not linkable to names; must be aggregated and deleted promptly to use the UK exception | **Daily counters only** (optionally raw rows with no code, deleted after ~35 days); feature code only for friend players (rooms already deleted after 7 days) | As A, for Yes-sayers |
| **Consent: EU** | Needed (no exemption fits: two purposes, joined to names) | Europe: fits CNIL-style exemption; the rest of the world untouched | France: CNIL exemption likely; elsewhere strict reading needs consent; Omnibus (if passed) would cover it | Fits CNIL; WP29 called it low-risk; strictly, anonymous info still sits under 5(3) (even after the Omnibus as proposed); off switch reduces this further | Solved |
| **Consent: UK** | Needed (not "sole purpose") | Fits, with info + off switch | Fits if aggregated promptly | **Fits** (info + off switch) | Solved |
| **India (from 13 May 2027)** | Personal data: notice + consent; under-18 "tracking" ban risk | Unchanged (most players are Indian) | Pseudonymous: consent unless the statistical exemption holds (untested) | **Outside the Act** (anonymous) | Solved, but Indian under-18s need a parent's consent |
| **US** | Notice only | Notice only | Notice only | Nothing needed | Nothing needed |
| **Store labels** | Device ID + App interactions; Apple "linked to you" | Same as A | Device ID (analytics); "linked" on Apple | App interactions only; Apple "not linked to you" | As A for Yes |
| **Effort** | None (½ day for a deletion rule + privacy text) | ½ to 1 day | 1 to 2 days | **2 to 4 days**: ping function and counters, flags on the phone, dashboard rewrite, standing and friends-today moved, lazy friend code, old events rolled up then deleted (with his go) | 1 to 2 days, 13 languages |
| **Main risk** | Legal exposure in EU/UK now, India from 2027; "no names" claim is shaky | Time zone is a guess (travellers, wrong settings); two pipelines; India untouched; privacy that depends on where you live is a weak story | Still personal data; the UK rule forces prompt aggregation anyway, which cancels most of the gain | Fewer ad-hoc questions; phone-side de-duplication bugs; fake pings (rate-limit, no IP stored) | A popup at first open (his "zero friction" rule); weak numbers; no re-asking for 6 months under the Omnibus |

---

## 7. Recommendation

**Option D, worldwide, with one Settings switch ("Count my plays", on).** It is the only option that is anonymous
everywhere, needs no popup anywhere, removes the India 2027 and children issues, gives the cleanest store labels,
and still produces every number the dashboard shows today, including next-day return, the viral factor and
per-share attribution. What it costs is the ability to ask brand-new questions about past players. That is the
trade the owner asked for: decide what to count in advance, store only that.

Ideas to keep it tight, all from the sources above:
1. **Friend code only when needed.** Make `dev` on the first friend game, Call it or quiz, not on first open.
2. **One ping a day, few fields:** day; first-ever?; first-play date (only for 30 days, then the week, as Brave
   does); weekly/monthly flags; platform (web/Android/iPhone); how it arrived (share code or link kind, on the first
   visit only); generation. No language, no version, no time zone.
3. **Game events carry no date of first play,** only "first today / first ever / nth game bucket", so events from
   one phone can't be strung together. Round times to the hour.
4. **Counters, not rows.** Add to daily totals as pings arrive. If raw rows are kept for checking, they have no
   code and are deleted after ~35 days.
5. **Small cells shown as "fewer than 5"** on the dashboard.
6. **The same switch turns off Vercel Web Analytics** (simplest: don't load its script when the switch is off;
   Vercel also documents a `beforeSend` hook for dropping events), so one switch means "no counting at all". The owner's phones use the switch instead of `excluded_devices`.
7. **Old data:** roll the existing per-device events up into the new daily counters, then delete them. Deleting
   cannot be undone, so it needs his explicit yes.
8. **Privacy page, plain words:** "Skala counts plays, finishes and shares to see what people enjoy. Your phone
   sends these counts with no code, name, email or location, so they can't be traced back to you. You can turn
   counting off in Settings." Plus a friend-games line: "Playing with friends gives your phone a random code so the
   game knows which player is which; it is kept with your first name and score for 7 days."

**Fallback if he wants open-ended exploration:** Option C (separate counting code, 13-month life, off switch). It
needs no popup in the UK and France, but in strict EU and Indian reading it is still personal data.

**Questions to put to him as MCQs (with mockups for the switch and the privacy lines):** which option; counters
only or counters + 35-day raw rows; delete old per-device events after the roll-up (yes/no); the Settings switch
wording; Vercel Web Analytics inside the Android app (keep or drop).

---

## 8. Sources (all fetched 14 Nov 2026)

**Official / primary**
- EDPB Guidelines 2/2023 v2.0, adopted 16 Oct 2024: [page](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-22023-technical-scope-art-53-eprivacy-directive_en), [PDF](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)
- Article 29 WP, Opinion 04/2012 on Cookie Consent Exemption (WP194): [PDF](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf)
- CNIL, audience measurement exemption (4 Jul 2025): [page](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience)
- European Commission, Digital Omnibus proposal COM(2025) 837, 19 Nov 2025: [PDF](https://www.europarl.europa.eu/RegData/docs_autres_institutions/commission_europeenne/com/2025/0837/COM_COM(2025)0837_EN.pdf)
- European Parliament Legislative Observatory, 2025/0360(COD): [page](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0360(COD))
- ICO: [storage and access guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/), [exceptions](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/), [consent in practice / multiple purposes](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-manage-consent-in-practice/), [DUAA overview](https://ico.org.uk/about-the-ico/what-we-do/legislation-we-cover/data-use-and-access-act-2025/the-data-use-and-access-act-2025-what-does-it-mean-for-organisations/), [pseudonymisation](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/pseudonymisation/), [effective anonymisation](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/how-do-we-ensure-anonymisation-is-effective/), [Children's code standard 8](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/8-data-minimisation/)
- FTC, COPPA FAQ: [page](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions)
- California Attorney General, CCPA: [page](https://oag.ca.gov/privacy/ccpa)
- Google Play, Data safety: [answer/10787469](https://support.google.com/googleplay/android-developer/answer/10787469)
- Apple, App privacy details: [page](https://developer.apple.com/app-store/app-privacy-details/); Apple, Differential Privacy Overview: [PDF](https://www.apple.com/privacy/docs/Differential_Privacy_Overview.pdf)
- Vercel Web Analytics privacy (updated 26 Jun 2026): [page](https://vercel.com/docs/analytics/privacy-policy); Supabase pricing (log retention): [page](https://supabase.com/pricing)
- Brave: [usage ping](https://github.com/brave/brave-browser/wiki/Brave%E2%80%99s-Capture-of-Usage-Data), [P3A](https://github.com/brave/brave-browser/wiki/P3A)
- ISRG Divvi Up: [divviup.org](https://divviup.org/)

**Secondary**
- DLA Piper, Data Protection Laws of the World, India (updated 13 Feb 2026): [page](https://www.dlapiperdataprotection.com/?t=law&c=IN)
- PRS Legislative Research, DPDP Bill 2023: [page](https://prsindia.org/billtrack/digital-personal-data-protection-bill-2023)
- Stevens & Bolton, DUAA cookies (21 Apr 2026): [page](https://www.stevens-bolton.com/insights/102mqbh/the-data-use-and-access-act-2025-cookies-what-is-changing-and-what-you-need-t/)
- Plausible [data policy](https://plausible.io/data-policy); Fathom [anonymization](https://usefathom.com/blog/anonymization); Simple Analytics [unique visits](https://docs.simpleanalytics.com/explained/unique-visits)
- Pew Research Center, How Americans View Data Privacy (18 Oct 2023): [page](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/)
- Cisco 2024 Consumer Privacy Survey: [PDF](https://www.cisco.com/c/dam/en_us/about/doing_business/trust-center/docs/cisco-consumer-privacy-report-2024.pdf)
- Baymard Institute, cart abandonment (28 Oct 2026): [page](https://baymard.com/lists/cart-abandonment-rate)
- noyb, complaint on Firefox "Privacy Preserving Attribution" (25 Sep 2024, updated 3 Nov 2026): [page](https://noyb.eu/en/firefox-tracks-you-privacy-preserving-feature)

**Could not open today:** MeitY, PIB and India Code (403); EUR-Lex (certificate error; the Parliament copy was used
instead); Council of the EU (403); Taylor Wessing (403); Adjust (429); Mozilla support (didn't load).
**Not verified this pass:** Germany's TDDDG detail; per-state US thresholds; a Council mandate on the Omnibus;
COPPA's compliance date; any game-specific survey of player attitudes.
