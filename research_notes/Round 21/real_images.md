# Real images on "Call it" tiles: what is safe to show

Research notes for Round 21. Written 14 Nov 2026. These are not legal advice. Everything below comes from the official policy pages, licence texts, court records and lawyers' write-ups linked in each section. Where a point is my own reading, it says so.

**Scope.** Call it has three ready-made events:

- Premier League 2026–27: who finishes highest (20 clubs)
- IPL 2027: who finishes highest in the league (10 teams)
- Which film makes the most worldwide by 31 Jan 2027

Players can also write their own calls in free text. Skala is free, with no ads and no purchases. It is on Google Play now and may go on the App Store.

**Note on the current data.** The seed in `supabase/migrations/20261113000002_round19_friend_games.sql` lists 5 clubs, 6 IPL teams and 3 films. The brief says 20 and 10. The stadium table below covers all 30.

**Method.**

- Policies, licences and case reports: read with WebFetch and WebSearch.
- Stadium, star and city images: looked up live on 13–14 Nov 2026 through the Wikipedia and Commons APIs.
  - Each team's stadium article gave its main photo (`prop=pageimages&pilicense=free`).
  - For each photo, Commons gave the licence, author and the credit line the author asked for (`prop=imageinfo&iiprop=extmetadata`).
  - Wikidata gave each stadium's Commons category (property P373), and Commons gave the number of photos in it.
- **I did not open or look at the photos themselves.** I only read the licence data. Someone has to look at each chosen photo before it ships.
- The web-search budget ran out near the end. Two things are therefore unchecked:
  - whether Unsplash or Pexels have photos of these specific stadiums
  - a count of Play Store removals over sports logos

---

## 0. The short answer

| Tile | Show this | Don't show this |
|---|---|---|
| Premier League club | A freely licensed photo of the club's **home stadium** from Wikimedia Commons, cropped to the tile, credited. Club name in text, plus a band in the club's colours. | Crest, badge, kit image, Premier League logo |
| IPL team | The same: a Commons photo of the **home ground**, plus the team name and colours | Team logo, IPL logo, player photos from BCCI/IPL sites |
| Film | A freely licensed **photo of the lead actor** from Commons (festival or premiere photos), credited. Or a text-only "title card" tile if no good free photo exists. | Posters, stills, trailer frames, TMDB/OMDb images |
| Free-text call | **No photo.** A coloured tile with the option's initials (monogram), or an emoji the player picks. | Any image fetched automatically from the web |

Download the photos **when the app is built**, not on the player's phone. Host them yourself, keep a credits list next to them, and have one Credits screen. Details are in §5.

---

## 1. Club crests and IPL team logos

### 1.1 Who owns what

- **Crests are copyright works and registered trade marks.** In *FA Premier League v Panini* (UK High Court, 2002), club logos on shirts in a sticker album were protected by copyright. They were not "incidental" because the product needed them. The court granted an injunction. [Osborne Clarke write-up](https://marketinglaw.osborneclarke.com/media-and-ip/panini-footballer-stickers-come-unstuck/)
- **The Premier League enforces rights for itself and its clubs.** It acts against goods carrying "the Premier League's and/or Clubs' intellectual property", through DLA Piper. [PL IP enforcement page](https://www.premierleague.com/en/ip-enforcement-policy)
- **IPL team logos are actively protected in India.** In *Sporta Technologies (Dream11) v Roberta Gaming* (Delhi HC, CS(COMM) 560/2021, 10 Nov 2021), Dream11's complaint about a lookalike fantasy site recorded that "they are also unauthorisedly using IPL team trademarks and logos". [Indian Kanoon](https://indiankanoon.org/doc/174730263/)
- **Team names used plainly in text are a different matter from logos.**
  - Pinsent Masons, on fantasy leagues in the UK: using names "merely to record and describe" results is descriptive use, not a trade-mark claim. [Out-Law](https://www.pinsentmasons.com/out-law/news/no-licence-required-to-run-a-fantasy-league--in-us-or-uk)
  - When Man United sued over *Football Manager*, Sega settled in 2021 and renamed the club "Man UFC" in FM22 onwards. Sega still said it does "not need a licence to use the 'Manchester United' name". [Sky Sports, 6 Aug 2021](https://www.skysports.com/football/news/11667/12374507/manchester-united-to-be-renamed-on-football-manager-following-trademark-settlement)
  - So names are defensible but not risk-free, and the logo is the clear line.

### 1.2 Google Play's policy

The [Intellectual Property policy](https://support.google.com/googleplay/android-developer/answer/9888072?hl=en) says:

- "We don't allow apps that infringe copyright."
- Its list of common violations includes **"College and professional sports team logos"**, "Professional images of public figures" and "Photos taken from a public figure's social media account".
- "Developers may be required to provide evidence of their rights to use copyrighted content."
- "Obtain written documentation or a license for any third-party intellectual property you use."

The [Impersonation policy](https://support.google.com/googleplay/android-developer/answer/9888374?hl=en) says:

- "Don't imply that your app is related to or authorized by someone that it isn't."
- It lists, as a violation, copying "the logo of a business entity to falsely suggest it is an official app".

**How a removal happens.** GoodBarber's guide shows the real notice wording ("violates the impersonation policy"). The fix is to remove everything you lack rights to, including content the app pulls from outside sources, then appeal with a letter proving permission. [GoodBarber](https://www.goodbarber.com/help/google-rejection-r101/google-rejection-intellectual-property-infringement-a223)

**How often apps are removed for sports logos.** Google publishes no breakdown. Its 2024 summary gives only totals: 2.36 million policy-violating apps blocked from publishing, and 158,000 developer accounts banned. There is no figure for intellectual property or impersonation. [Google blog](https://blog.google/security/how-we-kept-google-play-android-app-ecosystem-safe-2024/)

From the policy wording, removals come from two places: Google's own review, and complaints from rights owners. Google tells trade-mark owners to contact the developer first, and then to file a complaint. An app showing 30 club and team logos matches an example the policy names word for word. So the risk does not depend on how often it happens: one complaint is enough.

### 1.3 Apple (if Skala goes on the App Store)

- **Guideline 5.2.1:** "Don't use protected third-party material such as trademarks, copyrighted works, or patented ideas in your app without permission."
- **Guideline 5.2.2:** if you show content from a third-party service, "ensure that you are specifically permitted to do so under the service's terms of use. Authorization must be provided upon request."

[App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

### 1.4 What other apps and games do

- **Licensed:** the official Premier League and IPL apps, and Dream11, which held IPL's central sponsorship from 2019 (recorded in the Indian Kanoon order above). They pay for the right to show crests and logos.
- **Unlicensed, with the real name:** *Football Manager* does not use official crests. It shows plain generic badges in the club's kit colours ([Sky Sports](https://www.skysports.com/football/news/11667/12374507/manchester-united-to-be-renamed-on-football-manager-following-trademark-settlement); settlement summary in [William Fry](https://www.williamfry.com/knowledge/manchester-united-settle-trade-mark-dispute-with-sega/)).
- **Unlicensed, with made-up names:** PES/eFootball renamed clubs "Man Red", "North London" and "Merseyside Red", with generic kits in the club colours. [Footy Headlines](https://www.footyheadlines.com/2019/10/fake-how-unlicensed-teams-look-in-fifa-20-and-pes-2020.html)
- **What Skala should copy:** the *Football Manager* pattern. Real name in text, the club's colours, short initials (ARS, CSK), and no crest. A photo of the stadium adds the "real life" feel without using the club's logo.

---

## 2. Film posters and stills

### 2.1 Copyright

The studio (or its licensor) owns posters, key art, stills and trailer frames. Using any of them needs a licence or a legal exception.

**United States, fair use** (17 U.S.C. §107). There are four factors: the purpose (commercial or not, and whether it is transformative), the nature of the work, how much is used, and the harm to the work's market. It is decided "case-by-case". [US Copyright Office](https://www.copyright.gov/fair-use/)

- **In Skala's favour:** it is free with no ads (factor 1), and it would use a small thumbnail.
- **Against Skala:**
  - A poster on a game tile is decoration and identification. It has no commentary, so it is not clearly transformative.
  - After *Warhol v. Goldsmith* (US Supreme Court, 2023), a use that "serves substantially the same purpose" as the original weighs against fair use. [Baker Botts](https://www.bakerbotts.com/thought-leadership/publications/2023/may/supreme-court-finds-that-first-fair-use-factor-weighs-against-andy-warhol-foundations)
  - The thumbnail cases (*Kelly v. Arriba*, *Perfect 10 v. Amazon*) were about search engines, which have a different purpose from the image. [Stanford fair-use cases](https://fairuse.stanford.edu/overview/cases)
- **Wikipedia's own rule is a useful guide.** It uses film posters only "for visual identification only in the context of critical commentary of that item", at about 0.1 megapixels, and never on Commons. It warns that being "fair use" on Wikipedia "does not mean it is fair use in another context". [WP:Non-free content](https://en.wikipedia.org/wiki/Wikipedia:Non-free_content)
- **My reading:** a weak defence, worth no more than a gamble.

**India, fair dealing** (Copyright Act 1957, s.52(1)(a)). It covers only private or personal use (including research), criticism or review, and reporting current events. [Indian Kanoon, s.52](https://indiankanoon.org/doc/1247029/)

- It is a closed list. Unlike US fair use, the use must fit one of the listed purposes. [Cyril Amarchand Mangaldas](https://corporate.cyrilamarchandblogs.com/2025/06/fair-dealing-in-the-digital-age-navigating-copyright-for-news-and-online-content-in-india/)
- A prediction game is not review or news, so fair dealing almost certainly does not apply.

**App stores.** A movie-info app built on TMDB was rejected by Apple several times under guideline 5.2.2. Apple asked the developer to "verify that I have the right to those contents"; the developer's fair-use argument did not get it through. [Apple Developer Forums](https://developer.apple.com/forums/thread/649351)

### 2.2 TMDB (The Movie Database) API terms

From the [API Terms of Use](https://www.themoviedb.org/api-terms-of-use) (last updated 20 Oct 2023) and the [FAQ](https://developer.themoviedb.org/docs/faq):

- **Free for non-commercial use, with attribution.** "Our API is free to use for non-commercial purposes as long as you attribute TMDB as the source of the data and/or images."
- **Commercial use needs a written agreement.** "Your project is considered commercial if the primary purpose is to create revenue for the benefit of the owner." Skala has no revenue, so it probably counts as non-commercial. That is my reading; ask TMDB in writing if you go this way.
- **The logo rule:**
  - "You must use the TMDB logo to identify Your use."
  - It "must be less prominent than the logos or marks that primarily describe or identify Your Application".
  - It may not be changed in colour or aspect ratio, flipped or rotated.
  - It must be one of TMDB's approved logos. Downloads are on the [logos page](https://www.themoviedb.org/about/logos-attribution).
  - It goes in the app's "About" or "Credits" section.
- **The required notice:** "This product uses the TMDB API but is not endorsed or certified by TMDB."
- **Caching:** you may not "Cache, for longer than 6 months, any information obtained through or from TMDB", and you may not use TMDB "as an image hosting service".
- **The catch:** "We do not claim ownership of any of the images or data in the API." TMDB's licence covers using TMDB's service. It **does not license the poster's copyright**, which stays with the studio. Following TMDB's terms is necessary but not enough (see the Apple case above).

### 2.3 OMDb

- Its content is CC BY-NC 4.0. "The Poster API is only available to patrons." Images are "contributed and maintained by our users". [omdbapi.com](https://www.omdbapi.com/)
- Its legal page allows only "personal, non-commercial purposes" and says "You may not build a business utilizing the Contributions". [OMDb legal](https://www.omdbapi.com/legal.htm)
- So OMDb is worse than TMDB for this use.

### 2.4 Studio press kits (EPKs)

- Press images are released for **editorial use by the media**.
  - The RSC, for example, offers images free of charge "for editorial use by members of the media only".
  - Disney's UK press pages send photographers' galleries to Getty, which asks people to "contact the local office for all commercial or promotional uses".
- "Editorial use only" generally excludes advertising and promotional uses. A game tile is not editorial (news, review or commentary), so press-kit images give no permission for it.
- Sources: [Kaboompics guide to "editorial use only"](https://blog.kaboompics.com/?p=7192), [RSC press images](https://www.rsc.org.uk/press/press-resources/press-images), [Disney UK press example](https://press.disney.co.uk/news/now-available-photos-from-photo-call-for-indiana-jones-and-the-dial-of-destiny-at-cannes-famous-carlton-beach)

### 2.5 Photos of actors: a separate right

- **Personality rights.** Even a freely licensed photo carries the Commons warning: "the person(s) shown may have rights that legally restrict certain re-uses unless those depicted consent". [Template:Personality rights](https://commons.wikimedia.org/wiki/Template:Personality_rights)
- **India is active on this.** In 2025–26 the Delhi High Court protected Aishwarya Rai Bachchan, Abhishek Bachchan, Hrithik Roshan, Ajay Devgn, Nagarjuna, Allu Arjun, Sonakshi Sinha and others. The orders target commercial exploitation: merchandise, fake endorsements, AI deepfakes. [LiveLaw, Ajay Devgn](https://www.livelaw.in/amp/high-court/delhi-high-court/ajay-devgn-personality-rights-protected-take-down-obscene-content-311389); [Verdictum, Sonakshi Sinha](https://www.verdictum.in/amp/court-updates/high-courts/delhi-high-court/sonakshi-sinha-v-character-technologies-inc-cscomm-2752026-sonakshi-sinha-personality-rights-1610572)
- **Movie posters were treated differently.** In the Jaya Bachchan order, the court gave no interim relief against defendants using her images in movie posters. [LiveLaw](https://www.livelaw.in/amp/high-court/delhi-high-court/jaya-bachchan-personality-rights-protected-no-interim-relief-against-movie-posters-309380)
- **My reading:** a credited festival photo of the lead actor, used next to the film's name to say who stars in it, is a factual reference, not an endorsement. The risk is low. To keep it low:
  - never use a star's photo in the store listing, icon or invite picture
  - never put words in their mouth
  - drop any photo on request

---

## 3. Freely licensed sources

### 3.1 Wikimedia Commons

**Licences.** Most files are CC BY, CC BY-SA (2.0 / 2.5 / 3.0 / 4.0, plus national versions such as "3.0 de"), CC0 or public domain. All of them allow commercial use. BY and BY-SA require **attribution for each image**.

The [Commons reuse guide](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) says:

- "If the uploader is not the content creator, it is the content creator who must be credited, not the uploader."
- "If the license requires you to link to or provide a copy of the license, do this."
- If the author asked for a particular credit line, use it.

**How to fetch the photo and its licence** (both APIs are free and need no key):

1. Find the stadium article's main free photo on English Wikipedia: `https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&titles=Anfield&prop=pageimages&piprop=name|original&pilicense=free`
   - `pilicense=free` is the default and skips non-free files such as posters. [Extension:PageImages](https://www.mediawiki.org/wiki/Extension:PageImages)
   - Up to 50 titles can go in one request, joined with `|`.
2. Get the author and licence from Commons: `https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&titles=File:Liverpool_anfield_road_stadium.jpg&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=640&iiextmetadatafilter=LicenseShortName|LicenseUrl|Artist|Attribution|Credit`
   - `LicenseShortName` gives the licence, e.g. "CC BY-SA 3.0 de".
   - `LicenseUrl` gives the link to the licence.
   - `Artist` gives the author. It is HTML, so strip the tags.
   - `Attribution` gives the author's requested credit line, when they set one.
   - `thumburl` gives a 640-px version.
   - [Extension:CommonsMetadata](https://www.mediawiki.org/wiki/Extension:CommonsMetadata/en)
3. **Rate limits.**
   - A script that does not identify itself is limited to 10 requests a minute.
   - Wikimedia's [User-Agent policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy) asks scripts to send a User-Agent with contact details (email, website or wiki user name). Such scripts get 200 a minute. [Rate limits](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits)
   - For files: at most 2 downloads at once, and standard thumbnail sizes. [Robot policy](https://wikitech.wikimedia.org/wiki/Robot_policy)
   - I hit a 429 ("too many requests") on my first single request, then sent everything in batches. **This is why the app must not fetch from Wikimedia on players' phones.**
4. **Hotlinking** (pointing the app at Wikimedia's own image links) "is _allowed_ … but is _not generally recommended_", because the file can change or be deleted. "Downloading files for reuse is recommended." [Reuse – technical](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/technical)

**Traps I found, so check every file:**

- **A false licence.** The main Chepauk photo, [File:M.A.Chidambaram Stadium before IND vs AUS 3rd ODI 2023.jpg](https://commons.wikimedia.org/wiki/File:M.A.Chidambaram_Stadium_before_IND_vs_AUS_3rd_ODI_2023.jpg), is tagged CC BY-SA 3.0. But its source is a BCCI server, its author is "SPORTZPICS for BCCI", and its permission field is empty. That is almost certainly not a real free licence. **Do not use it.** Use a photographer's own work instead (table below).
- **Screenshots.** [File:Mkm stadium.png](https://commons.wikimedia.org/wiki/File:Mkm_stadium.png) is a CC0 PNG filed under "Matches of Hull City AFC in 2024". It is probably a screen grab of a match broadcast. **Avoid it.**
- **Trade marks inside a photo.** Some files carry [Template:Trademarked](https://commons.wikimedia.org/wiki/Template:Trademarked): "This work includes material that may be protected as a trademark". The photo's licence covers only the photographer's copyright.
  - So choose wide exterior or stand shots where no crest dominates, or crop the crest out.
  - The Panini case shows that a crest which is the point of the picture is not "incidental".
- **Buildings are fine to photograph.** The UK and India both have freedom of panorama for buildings, including commercial use. [Commons:Freedom of panorama](https://commons.wikimedia.org/wiki/Commons:Freedom_of_panorama)

### 3.2 Unsplash and Pexels

- **[Unsplash License](https://unsplash.com/license):**
  - The grant is "irrevocable, nonexclusive, worldwide … including for commercial purposes … without permission from or attributing the photographer".
  - Not allowed: selling a photo without significant modification, or compiling photos "to replicate a similar or competing service".
  - [Terms §5](https://unsplash.com/terms): the licence "does not include the right to use: Trademarks, logos, or brands that appear in Images; People's images if they are recognizable; Works of art".
  - **If you use the Unsplash API**, its guidelines *do* require attribution (photographer and Unsplash), hotlinking the returned URLs, and calling the download endpoint. Demo mode allows 50 requests an hour. [API docs](https://unsplash.com/documentation)
  - Downloading by hand from the website needs none of that.
- **[Pexels License](https://www.pexels.com/license/):**
  - Free; credit is "not necessary but always appreciated".
  - "Don't imply endorsement of your product by people or brands on the imagery".
  - Identifiable people must not appear "in a bad light".
- **Relevance (not checked):** both are strong on generic stadium, crowd and city-skyline photos. I could not check (search budget used up) whether they have *named* photos of each of the 30 grounds. Commons does, for all 30 (table below), with clearer source information. Use Unsplash or Pexels only as a fallback for city or mood shots.

### 3.3 TheSportsDB

From its [terms](https://www.thesportsdb.com/docs_terms_of_use.php) and [API docs](https://www.thesportsdb.com/docs/api):

- "You cannot publish apps to an appstore unless you are a paid subscriber."
- The images are "Most are fan created". Its licence "does not relicense third-party photographs, logos or other material".
- "Artwork marked unknown must not be used in app store submissions or publicly, including published apps."
- Badges and logos are still the club's trade marks.
- **Verdict:** it costs money and does not solve the rights problem. Skip it.

### 3.4 What Commons has for the three events

**Films.** I looked up the main image of each film's Wikipedia article with `pilicense=any`, which includes non-free files.

- *Avengers: Doomsday*, *Dune: Part Three*, *Spider-Man: Brand New Day* and *Ramayana: Part 1*: the only main image is the **non-free poster**. It is stored on English Wikipedia only, and the free-only lookup returns nothing.
- *Jumanji 3*: no image at all.
- (*The Hunger Games: Sunrise on the Reaping (film)* and the *Narnia* title were not found under the names I tried.)
- **Free film-specific images basically do not exist. Use the cast instead.**

**Stars' portraits** (the article's main photo, all on Commons):

| Star (film) | Commons file | Licence | Author | Size |
|---|---|---|---|---|
| Robert Downey Jr. (Avengers: Doomsday) | [RobertDowneyJr-byPhilipRomano7 (cropped).jpg](https://commons.wikimedia.org/wiki/File:RobertDowneyJr-byPhilipRomano7_(cropped).jpg) | CC BY-SA 4.0 | PhilipRomano | 3200×4800 |
| Chris Hemsworth (Doomsday) | [Chris Hemsworth - Crime 101.jpg](https://commons.wikimedia.org/wiki/File:Chris_Hemsworth_-_Crime_101.jpg) | CC BY 4.0 | Kevin Paul | 1600×2000 |
| Timothée Chalamet (Dune: Part Three) | [Timothée Chalamet-63482 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Timoth%C3%A9e_Chalamet-63482_(cropped).jpg) | CC BY-SA 4.0 | Harald Krichel | 1933×2612 |
| Zendaya (Dune: Part Three) | [Zendaya-byPhilipRomano.jpg](https://commons.wikimedia.org/wiki/File:Zendaya-byPhilipRomano.jpg) | CC BY-SA 4.0 | PhilipRomano | 4024×6048 |
| Robert Pattinson (Dune: Part Three) | [Robert Pattinson Venice Film Festival (cropped).jpg](https://commons.wikimedia.org/wiki/File:Robert_Pattinson_Venice_Film_Festival_(cropped).jpg) | CC BY-SA 4.0 | Colleen Sturtevant | 1879×2821 |
| Ralph Fiennes (Hunger Games: Sunrise) | [ConclaveBFILFF101024 (16 of 44) (54062064271) (cropped).jpg](https://commons.wikimedia.org/wiki/File:ConclaveBFILFF101024_(16_of_44)_(54062064271)_(cropped).jpg) | CC BY 2.0 | Raph_PH | 1339×1785 |
| Elle Fanning (Hunger Games: Sunrise) | [Elle Fanning by Gage Skidmore 2.jpg](https://commons.wikimedia.org/wiki/File:Elle_Fanning_by_Gage_Skidmore_2.jpg) | CC BY-SA 3.0 | Gage Skidmore | 3528×4279 |
| Jesse Plemons (Hunger Games: Sunrise) | [Plemons at London Bugonia Premiere.jpg](https://commons.wikimedia.org/wiki/File:Plemons_at_London_Bugonia_Premiere.jpg) | CC BY 4.0 | Raph_PH | 1157×1474 |
| Ranbir Kapoor (Ramayana) | [Ranbir Kapoor at Ramayana special event in Sep 26 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Ranbir_Kapoor_at_Ramayana_special_event_in_Sep_26_(cropped).jpg) | CC BY 3.0 | Bollywood Hungama | 435×650 (small) |
| Sai Pallavi (Ramayana) | [Sai Pallavi attending the world premiere of Ramayana Part 1 in Los Angeles.jpg](https://commons.wikimedia.org/wiki/File:Sai_Pallavi_attending_the_world_premiere_of_Ramayana_Part_1_in_Los_Angeles.jpg) | CC0 | KD756 | 2757×3600 (**check the source**: a CC0 "own work" premiere photo is a common place for false licences) |
| Yash (Ramayana) | no free main image | – | – | – |
| Dwayne Johnson (Jumanji 3) | [Dwayne Johnson-1764 (4x5 cropped with moderate headroom).jpg](https://commons.wikimedia.org/wiki/File:Dwayne_Johnson-1764_(4x5_cropped_with_moderate_headroom).jpg) | CC BY-SA 4.0 | Harald Krichel | 3368×4210 |
| Tom Holland (Spider-Man: Brand New Day) | [TomHolland-byPhilipRomano.jpg](https://commons.wikimedia.org/wiki/File:TomHolland-byPhilipRomano.jpg) | CC BY-SA 4.0 | PhilipRomano | 4024×6048 |

**City photos** (main image of each city's article):

| City | File | Licence | Author |
|---|---|---|---|
| London | [London Skyline (125508655).jpeg](https://commons.wikimedia.org/wiki/File:London_Skyline_(125508655).jpeg) | CC BY-SA 3.0 | Ilya Grigorik |
| Manchester | [Tower Blocks over Knott Mill…](https://commons.wikimedia.org/wiki/File:Tower_Blocks_over_Knott_Mill,_geograph_6866152_by_David_Dixon.jpg) | CC BY-SA 2.0 | David Dixon |
| Liverpool | [Pier Head, Liverpool…](https://commons.wikimedia.org/wiki/File:Pier_Head,_Liverpool_-_geograph.org.uk_-_3059094.jpg) | CC BY-SA 2.0 | Peter Tarleton |
| Mumbai | [Mumbai Bandra-Worli Sea Link.jpg](https://commons.wikimedia.org/wiki/File:Mumbai_Bandra-Worli_Sea_Link.jpg) | CC BY-SA 4.0 | Rutiknatekar |
| Chennai | [Chennai Central.jpg](https://commons.wikimedia.org/wiki/File:Chennai_Central.jpg) | CC BY-SA 2.0 | jamal haider (636×438, small) |

City photos work less well than stadium photos: five London clubs would share one skyline.

---

## 4. What a CC BY-SA credit must look like inside an app

**What the licences say:**

- **CC BY-SA 4.0 §3(a)(1)** requires, where the licensor supplied them ([legal code](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en)):
  - the creator's name
  - a copyright notice
  - a notice that refers to the licence
  - a notice that refers to the disclaimer of warranties
  - a link to the material "to the extent reasonably practicable"
  - and you must say if you changed it
- **§3(a)(2):** these can be met "in any reasonable manner based on the medium, means, and context".
- **CC BY-SA 3.0 §4(c)** ([legal code](https://creativecommons.org/licenses/by-sa/3.0/legalcode)) requires:
  - the author's name and the title "if supplied", and the link "to the extent reasonably practicable", in "any reasonable manner"
  - for a Collection, the credit appears "as part of these credits and in a manner at least as prominent as the credits for the other contributing authors"
  - **§4(a):** include the licence's link "with every copy"
- **The CC FAQ** says you can attribute by "providing a link to a place where the attribution information may be found". [CC FAQ](https://creativecommons.org/faq/)
- **The CC wiki** says, for images and offline material, "consider publishing a web page with attribution information". [Recommended practices](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- **Neither Wikimedia nor Creative Commons sets a format for app credit screens.** The rule is "reasonable", and the licence must be linked.

**ShareAlike does not spread to the app.**

- Placing an unchanged image in a larger work makes a *Collection*. "A work that constitutes a Collection will not be considered an Adaptation" (3.0 §1). ShareAlike applies only to Adapted Material (4.0 §3(b)). The [CC FAQ](https://creativecommons.org/faq/) adds that choosing a licence for the collection "does not change the license applicable to the original material".
- Cropping or recolouring counts as a change. The cropped image stays under CC BY-SA and is marked "cropped". The app's code and other art are not affected.

**Recommended credits pattern for Skala** (my reading of the "reasonable manner" rule):

1. **On or next to the tile**, one tap away: a small ⓘ (or long-press) showing the credit, e.g.

   > Photo: Arne Müseler / www.arne-mueseler.com · CC BY-SA 3.0 DE · cropped

   The author's name, licence name and "Wikimedia Commons" are links. Use the author's own `Attribution` text where they set one; eight of the Premier League photos are Arne Müseler's and he asks for exactly that line. This keeps the credit close to the image.
2. **A Credits screen** (Settings → Credits), generated from the same list. One entry per image: title, author, link to the source page, licence name and link, and "cropped" or "resized". Add the line "Not affiliated with or endorsed by the Premier League, the IPL/BCCI, any club or team, or any film studio." Add TMDB's logo and notice only if TMDB is ever used.
3. **The same list on the website** (e.g. `/credits`), as CC suggests for images, so the store listing can link to it.
4. **Public-domain and CC0 photos** need no credit by law. Credit them anyway; Commons recommends it, and one list is simpler.

---

## 5. Recommendation

### 5.1 Premier League and IPL tiles

- **Image:** the home-stadium photo from Commons, chosen by hand from the table below.
  - Pick wide shots with no dominant crest, and crop out any crest that shows.
  - Resize to about 640 px wide (WebP).
  - **Ship it with the app** and serve it from your own hosting, not from Wikimedia.
- **Identity, without a logo:**
  - the club's name in text
  - a band in the club's two main colours
  - a 2–4-letter code (ARS, MCI, CSK, RCB)
- **Never:** crests, team logos, the Premier League or IPL logo, kit images, or player photos from official sites.
- **In text, say what it is:** e.g. "Premier League 2026–27" is a factual reference, not "the official Premier League game". No "official" anywhere, and no league marks in the icon, the store screenshots or the invite picture.
- **Keep the evidence:** a file such as `callit-images.json` with, for each image: file, Commons page link, author, requested credit, licence, licence link, changes made, date checked. It is the "written documentation" Google Play and Apple ask for, and the Credits screen is generated from it.
- **Add a test** that fails if any tile image lacks author, licence or source in that file. This matches the house rule of guarding a requirement in code.

### 5.2 Film tiles

- **Image:** a freely licensed festival or premiere photo of the lead actor, from Commons.
  - Prefer CC BY or BY-SA photos by established photographers (Gage Skidmore, Harald Krichel, PhilipRomano, Raph_PH) or with a Flickr licence review.
  - Avoid CC0 "own work" red-carpet photos with no source, and anything tiny.
  - Caption it plainly, e.g. "Dune: Part Three · Timothée Chalamet".
- **Fallback:** a text-only "title card" (the title in large type on a colour) when no reliable free portrait exists, e.g. Yash, or a film with an unknown cast.
- **Not posters, stills or trailer frames, including through TMDB.**
  - TMDB's terms let a free app use its service with the logo and notice, but TMDB "do[es] not claim ownership" of the images.
  - Fair use (US) is weak for a game tile, and fair dealing (India) does not apply.
  - Apple has rejected TMDB-based apps under 5.2.2.
  - If the owner still wants posters later, the clean route is a licence from each studio, which is unrealistic for a free game.

### 5.3 Free-text calls

- **No image fetched automatically.** You cannot check the licence of an image chosen at random from the web. A live search on Commons or Unsplash from players' phones would hit rate limits (10 or 200 requests a minute on Wikimedia; 50 an hour in Unsplash demo mode). It could also show anything at all.
- **Default:** a coloured **monogram tile**: the first one or two letters of the option, with the colour derived from the text so it is the same on every phone. It is simple, stable, fast and needs no network.
- **Optional:** let the person who makes the call pick an emoji for each option from a small set.

### 5.4 Stadium table: every club and team, checked live on 13–14 Nov 2026

The "Commons file" column is the main photo of the stadium's English Wikipedia article. The licence and author come from Commons. "Category" is the number of files in the stadium's Commons category, a rough guide to how many other photos there are to choose from. **All 30 have a freely licensed photo.** Alternatives are given where the main photo is weak or doubtful.

**Premier League 2026–27** (Coventry, Ipswich and Hull promoted; Wolves, Burnley and West Ham relegated; [NBC Sports, 17 Aug 2026](https://www.nbcsportsphiladelphia.com/soccer/premier-league-teams-2026-27/747123/))

| Club | Home ground | Commons file | Licence | Author (requested credit) | Size | Category |
|---|---|---|---|---|---|---|
| Arsenal | Emirates Stadium | [London Emirates Stadium arsenal.jpg](https://commons.wikimedia.org/wiki/File:London_Emirates_Stadium_arsenal.jpg) | CC BY-SA 3.0 de | Arne Müseler ("Arne Müseler / www.arne-mueseler.com") | 4241×3176 | 311 |
| Aston Villa | Villa Park | [Birmingham aston villa park stadium.jpg](https://commons.wikimedia.org/wiki/File:Birmingham_aston_villa_park_stadium.jpg) | CC BY-SA 3.0 de | Arne Müseler (same) | 4631×3468 | 105 |
| Bournemouth | Vitality Stadium (Dean Court) | [Deancourt 14092013 vblackpool.jpg](https://commons.wikimedia.org/wiki/File:Deancourt_14092013_vblackpool.jpg) | CC BY-SA 3.0 | Matthew Jackson | 7915×2456 (panorama, crop it) | 21 |
| Brentford | Gtech Community Stadium | [Brentford Community Stadium 2020.jpg](https://commons.wikimedia.org/wiki/File:Brentford_Community_Stadium_2020.jpg) | CC BY-SA 4.0 | AndyScott | 4000×2660 | 12 |
| Brighton & Hove Albion | Amex Stadium | [Amex Community Stadium.jpg](https://commons.wikimedia.org/wiki/File:Amex_Community_Stadium.jpg) | CC BY-SA 4.0 | Barbara van Cleve | 3008×2000 | 106 |
| Chelsea | Stamford Bridge | [London Stamford Bridge.jpg](https://commons.wikimedia.org/wiki/File:London_Stamford_Bridge.jpg) | CC BY-SA 3.0 de | Arne Müseler (same) | 4316×3232 | 288 |
| Coventry City | Coventry Building Society Arena | [Coventry Derby October 2021 - 2.jpg](https://commons.wikimedia.org/wiki/File:Coventry_Derby_October_2021_-_2.jpg) | CC BY-SA 4.0 | Amakuru | 4032×1960 | 72 |
| Crystal Palace | Selhurst Park | [2023 09 09 arne mueseler … (53283239217).jpg](https://commons.wikimedia.org/wiki/File:2023_09_09_arne_mueseler_17_18_07_00743-Verbessert-RR_(53283239217).jpg) | CC BY-SA 2.0 | Arne Müseler | 5075×3800 | 48 |
| Everton | Hill Dickinson Stadium | [Hill Dickinson Stadium, Liverpool Waterfront - geograph.org.uk - 8170881.jpg](https://commons.wikimedia.org/wiki/File:Hill_Dickinson_Stadium,_Liverpool_Waterfront_-_geograph.org.uk_-_8170881.jpg) | CC BY-SA 2.0 | David Dixon ("Hill Dickinson Stadium, Liverpool Waterfront by David Dixon") | 1024×768 | 60 |
| Fulham | Craven Cottage | [Craven Cottage (Fulham).jpg](https://commons.wikimedia.org/wiki/File:Craven_Cottage_(Fulham).jpg) | CC BY 4.0 | Quintin Soloviev | 5553×3702 | 158 |
| Hull City | MKM Stadium | Main: [Match day at the KC Stadium - geograph.org.uk - 1497910.jpg](https://commons.wikimedia.org/wiki/File:Match_day_at_the_KC_Stadium_-_geograph.org.uk_-_1497910.jpg) (CC BY-SA 2.0, David Brown, **640×480, 2009, too small**). Better: [MKM Stadium North Stand View.jpg](https://commons.wikimedia.org/wiki/File:MKM_Stadium_North_Stand_View.jpg) | CC BY-SA 4.0 | NONONSENSEDEFENDING | 1334×751 | Wikidata points to an old, empty "KC Stadium" category |
| Ipswich Town | Portman Road | [Portman Road aerial (cropped).jpg](https://commons.wikimedia.org/wiki/File:Portman_Road_aerial_(cropped).jpg) | CC BY 2.0 | John Fielding | 3525×2234 | 56 |
| Leeds United | Elland Road | [Leeds United - 31559864360.jpg](https://commons.wikimedia.org/wiki/File:Leeds_United_-_31559864360.jpg) | CC BY 2.0 | chillilogic.com (Flickr) | 4032×3024 | 115 |
| Liverpool | Anfield | [Liverpool anfield road stadium.jpg](https://commons.wikimedia.org/wiki/File:Liverpool_anfield_road_stadium.jpg) | CC BY-SA 3.0 de | Arne Müseler (same) | 4595×3441 | 73 |
| Manchester City | Etihad Stadium | [City of Manchester Stadium 2023 cropped.jpg](https://commons.wikimedia.org/wiki/File:City_of_Manchester_Stadium_2023_cropped.jpg) | CC BY-SA 3.0 de | Arne Müseler, cropped by Blackcat | 4500×3000 | 261 |
| Manchester United | Old Trafford | [2023 07 31 arne mueseler 00060 … (53106651455).jpg](https://commons.wikimedia.org/wiki/File:2023_07_31_arne_mueseler_00060-Verbessert-RR_(53106651455).jpg) | CC BY-SA 2.0 | Arne Müseler | 4995×3741 | 81 |
| Newcastle United | St James' Park | [Newcastle st-james-park stadium.jpg](https://commons.wikimedia.org/wiki/File:Newcastle_st-james-park_stadium.jpg) | CC BY-SA 3.0 de | Arne Müseler (same) | 4306×3225 | 13 |
| Nottingham Forest | City Ground | [CityGroundFromAboveTrentBridgeCricketGround.jpg](https://commons.wikimedia.org/wiki/File:CityGroundFromAboveTrentBridgeCricketGround.jpg) | CC BY 4.0 | Stadisimo | 2247×1227 | 47 |
| Sunderland | Stadium of Light | [Sunderland stadium of light.jpg](https://commons.wikimedia.org/wiki/File:Sunderland_stadium_of_light.jpg) | CC BY-SA 3.0 de | Arne Müseler (same) | 4610×3452 | 106 |
| Tottenham Hotspur | Tottenham Hotspur Stadium | [London Tottenham Hotspur Stadium.jpg](https://commons.wikimedia.org/wiki/File:London_Tottenham_Hotspur_Stadium.jpg) | CC BY-SA 3.0 de | Arne Müseler (same) | 3906×2925 | 116 |

**IPL 2027.** These are the usual home grounds. RCB played 5 of its 2026 home games at Chinnaswamy and 2 in Raipur ([Deccan Chronicle](https://deccanchronicle.com/sports/rcb-to-play-five-ipl-2026-home-matches-at-chinnaswamy-stadium-two-in-raipur-1941184)). The 2027 venues are not announced yet.

| Team | Home ground | Commons file | Licence | Author | Size | Category |
|---|---|---|---|---|---|---|
| Chennai Super Kings | M. A. Chidambaram (Chepauk) | Main file is a **false licence** (BCCI source, see §3.1). Use [M. A. Chidambaram Stadium or Chepauk stadium in Chennai 07.jpg](https://commons.wikimedia.org/wiki/File:M._A._Chidambaram_Stadium_or_Chepauk_stadium_in_Chennai_07.jpg), one of a set of 11 numbered 01–11 by the same photographer, or [M. A. Chidambaram Stadium- Chepauk Stadium.jpg](https://commons.wikimedia.org/wiki/File:M._A._Chidambaram_Stadium-_Chepauk_Stadium.jpg) | CC BY-SA 4.0 | Pinakpani (2022); Lokeswaran Kaliyappan (2026) | 4128×3096; 4096×2304 | 39 |
| Delhi Capitals | Arun Jaitley Stadium | [Arun Jaitley Stadium during World Cup 2023.jpg](https://commons.wikimedia.org/wiki/File:Arun_Jaitley_Stadium_during_World_Cup_2023.jpg) | CC BY-SA 4.0 | Paramgoel | 3264×1840 | 26 |
| Gujarat Titans | Narendra Modi Stadium | [Narendra Modi Stadium view from the gallery.jpg](https://commons.wikimedia.org/wiki/File:Narendra_Modi_Stadium_view_from_the_gallery.jpg) | CC BY-SA 4.0 | A Cricket Premi | 3656×2039 | 19 |
| Kolkata Knight Riders | Eden Gardens | [ইডেন গার্ডেনে বাংলাদেশ ও পাকিস্তানের খেলা ৫.jpg](https://commons.wikimedia.org/wiki/File:%E0%A6%87%E0%A6%A1%E0%A7%87%E0%A6%A8_%E0%A6%97%E0%A6%BE%E0%A6%B0%E0%A7%8D%E0%A6%A1%E0%A7%87%E0%A6%A8%E0%A7%87_%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE%E0%A6%A6%E0%A7%87%E0%A6%B6_%E0%A6%93_%E0%A6%AA%E0%A6%BE%E0%A6%95%E0%A6%BF%E0%A6%B8%E0%A7%8D%E0%A6%A4%E0%A6%BE%E0%A6%A8%E0%A7%87%E0%A6%B0_%E0%A6%96%E0%A7%87%E0%A6%B2%E0%A6%BE_%E0%A7%AB.jpg) | CC BY-SA 4.0 | শরদিন্দু ভট্টাচার্য্য (Saradindu Bhattacharya) | 4080×3060 | 54 |
| Lucknow Super Giants | Ekana Cricket Stadium | [Ekana cricket stadium .jpg](https://commons.wikimedia.org/wiki/File:Ekana_cricket_stadium_.jpg), or [Ekona stadium in Lucknow Uttar pradesh India.jpg](https://commons.wikimedia.org/wiki/File:Ekona_stadium_in_Lucknow_Uttar_pradesh_India.jpg) (8000×6000, AKASH SINGH. 654) | CC BY-SA 4.0 | Escpl | 4608×3456 | 6 |
| Mumbai Indians | Wankhede Stadium | [Wankhede ICC WCF.jpg](https://commons.wikimedia.org/wiki/File:Wankhede_ICC_WCF.jpg) (2011 World Cup final) | CC BY-SA 3.0 | G patkar | 2048×1536 | 26 |
| Punjab Kings | Mullanpur (New Chandigarh); also Dharamsala | Only file: [Maharaja Yadavindra Singh International Cricket Stadium.png](https://commons.wikimedia.org/wiki/File:Maharaja_Yadavindra_Singh_International_Cricket_Stadium.png) (CC BY-SA 4.0, Drtyuo, an "own work" PNG; **doubtful**). Safer: their second ground, [HPCA Stadium Dharamsala.jpg](https://commons.wikimedia.org/wiki/File:HPCA_Stadium_Dharamsala.jpg) | CC BY-SA 3.0 | BibhasCD | 3300×1128 | no category on Wikidata |
| Rajasthan Royals | Sawai Mansingh Stadium, Jaipur; also Guwahati | [Sawai-Mansingh-Stadium-Jaipur.jpg](https://commons.wikimedia.org/wiki/File:Sawai-Mansingh-Stadium-Jaipur.jpg) (CC0, Bholi Aman, **600×400, small**). Better quality: their second ground, [Barsapara Cricket Stadium match under floodlights.jpg](https://commons.wikimedia.org/wiki/File:Barsapara_Cricket_Stadium_match_under_floodlights.jpg) | CC BY-SA 4.0 | Javs1233 | 4096×2304 | no category on Wikidata |
| Royal Challengers Bengaluru | M. Chinnaswamy Stadium | [Chinnaswamy Stadium.jpg](https://commons.wikimedia.org/wiki/File:Chinnaswamy_Stadium.jpg) | CC BY 2.0 | Aniket Suryavanshi (Flickr) | 2241×1212 | 55 |
| Sunrisers Hyderabad | Rajiv Gandhi Intl. (Uppal) | [Uppal stadium Rajiv Gandhi International Cricket Stadium.jpg](https://commons.wikimedia.org/wiki/File:Uppal_stadium_Rajiv_Gandhi_International_Cricket_Stadium.jpg) | CC BY-SA 4.0 | Phanidharvaranasi | 4032×3024 | 41 |

### 5.5 Not checked

- **The photos themselves.** I read licences, not pictures. Before shipping, someone must look at each one: is it the right ground, is a crest prominent, is it a screenshot?
- **Unsplash and Pexels coverage** of named stadiums (search budget used up).
- **A count of Play Store removals for sports logos.** Google publishes none; only totals.
- **The IPL 2027 home venues.** Not announced; RCB's home ground has moved before.
- **TMDB's view** on whether a free, no-ads app counts as "non-commercial". This only matters if posters are ever reconsidered.
- **A lawyer's review.** Everything here is from public sources.
