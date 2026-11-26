# Pictures on cards (and audio later): what to show, where to get it, how to ship it

Research notes for Round 26. Written 26 Nov 2026. These are not legal advice. Each section links its sources. Where a point is my own judgement, it says "my reading".

**Scope.** Every card in `decks/`: 62 deck files (the 61 in `decks/index.json` plus `tourism.json`, which the index doesn't list), 3,738 cards. Skala may earn money later, so everything below assumes **commercial use**. It ships on Google Play and maybe the App Store, rated 13+, and the app carries its own files and plays offline.

**Builds on** [Round 21: real images on Call it tiles](../Round%2021/real_images.md). That note already covers club crests, film posters, TMDB, OMDb, Unsplash, Pexels, CC BY-SA credits in an app, and the Commons photos now used in Call it (`data/callit-photos.json`, `img/callit/`). I don't repeat it here; I extend it to all cards.

**Method.**

- **Measured, 26 Nov 2026:** a read-only survey of all 3,738 cards against the Wikipedia, Commons and Wikidata APIs. No image was downloaded; only the APIs' JSON was read.
  - Each card's article came from the card's own Wikipedia link: `factSource` on 1,506 cards, `source` on 1,578. For the other 654 (cricket, IPL, NBA and tennis players, Pokémon, cricket grounds, a few others), the label was the title.
  - For each article I read the lead image twice: free images only, and any image. For the free ones I read the licence, author and restrictions from Commons. From Wikidata I read the image (P18), the flag (P41), the logo (P154) and whether the item is a person.
  - The script and the raw answers are in this session's scratch folder, not in the repo.
- **Measured:** file sizes. I re-encoded the 33 Call it photos already in `img/callit/` as square thumbnails in WebP, AVIF and JPEG.
- **Read:** API documentation, store policies, licence texts, API terms and court reports, all linked below.
- **Not done:** I did not look at any photo, download any image, or ask a lawyer. Someone has to look at every chosen picture before it ships (§6.4).

---

## 0. The short answer

1. **About half the cards can have a picture now, at low risk.** For **about 1,790 of the 3,738 cards (48%)**, the survey found a usable free photo, a flag or a stadium photo:
   - animals and plants, places and landmarks, stadiums, space, food, objects and vehicles, elements;
   - countries, as flags;
   - football clubs, as their home stadium (the Call it pattern);
   - universities and museums, old books, and people who died before 1956.
2. **Living people are another ~700 cards (19%).** Commons has a free photo for 87% of them.
   - The risk is low but not zero, mostly in India, where courts actively protect stars' "personality rights".
   - Do them as a second step, after a mockup and his yes, with the seven safeguards in §4.4.
3. **About 1,240 cards (33%) stay text, or get a small icon:**
   - films, songs, albums, music videos, tours and games. For 69–92% of them the article's main picture is a non-free poster or cover; most of the rest are logos, or posters that are free in the US only;
   - Pokémon;
   - brands and companies, YouTube channels;
   - abstract items such as "Heartbeat" or "London to Sydney flight".
4. **One source: Wikimedia Commons.** Pick pictures when the game is built, never from players' phones.
   - Find them with PageImages `pilicense=free`, and read the licence from Commons' metadata.
   - **Not** with the REST page summary: it returned the non-free *Titanic* poster.
5. **Never show:**
   - logos, crests, seals or the Pokémon logo, even where Commons calls them public domain;
   - posters or covers, even ones that are public domain in the US;
   - the Red Cross emblem, the Olympic rings, or Gandhi's picture;
   - children, or photos that include the Prime Minister.
6. **Credits:**
   - "Photo: author · licence · cropped" one tap from the picture, plus Settings → Credits and a `/credits` web page, all made from one `data/card-images.json`;
   - the build fails if any picture lacks its credit;
   - cropping keeps that crop under CC BY-SA; the rest of the app is not affected.
7. **Files:** one 160 × 160 WebP per card, about 6 KB.
   - Wave 1 is about 9.5 MB and both waves about 14 MB. The whole app is 13.2 MB today.
   - Ship the starter decks' pictures inside the app (3–5 MB). Other decks download theirs the first time they are opened online; until then the tile is text, as today.
8. **Audio:** no free source allows real song clips in a game that may earn money.
   - Spotify bans games and quizzes.
   - Deezer allows sound only in its own widget, and no revenue without a deal.
   - Apple's previews may only promote sales, and App Store rule 5.2.5 bans using them as a game's soundtrack.
   - A music mode needs a paid licence.
9. **The pipeline is one script** (§6):
   - 15–20 minutes of API calls at the anonymous rate limit, or about 3 minutes with a contact address in the User-Agent;
   - about 20–30 minutes of downloads;
   - then about 4 hours of human review for wave 1, and 2–3 more for wave 2.

---

## 1. Which cards get which picture

### 1.1 What exists, measured

"Free lead image" means the article's main picture that Wikipedia itself marks as free (`pilicense=free`). "Usable photo" means that picture, minus logos, crests, flags, maps, posters, covers, montages, signatures, vector drawings and anything under 320 px on its short side. These were caught by file name and Commons category, so the count is a little generous; the human check (§6.4) will drop some more. "Wikidata P18" adds the Wikidata image where the lead image failed. "Lead image is non-free" means the best picture on the article is a poster, cover, logo or similar that Wikipedia keeps under fair use.

| Card kind | Decks | Cards | Free lead image | Usable photo | + Wikidata P18 | Lead image is non-free | People (Wikidata) |
|---|---|---|---|---|---|---|---|
| Living people (stars, athletes, creators) | 12 | 679 | 627 (92%) | 565 (83%) | 628 (92%) | 18 (3%) | 579 |
| Birth years (historical + modern people) | 1 | 74 | 74 (100%) | 74 (100%) | 74 (100%) | 0 | 74 |
| Animals and plants | 3 | 184 | 180 (98%) | 174 (95%) | 180 (98%) | 0 | 0 |
| Places, nature, landmarks | 6 | 357 | 350 (98%) | 284 (80%) | 337 (94%) | 2 (1%) | 1 |
| Stadiums and grounds | 2 | 100 | 89 (89%) | 87 (87%) | 90 (90%) | 1 (1%) | 0 |
| Institutions and companies | 1 | 60 | 48 (80%) | 24 (40%) | 54 (90%) | 12 (20%) | 0 |
| Countries and territories | 4 | 236 | 222 (94%) | 61 (26%) | 184 (78%) | 3 (1%) | 8 |
| Football clubs and transfers | 3 | 180 | 97 (54%) | 59 (33%) | 113 (63%) | 81 (45%) | 59 |
| Space | 1 | 60 | 60 (100%) | 48 (80%) | 59 (98%) | 0 | 0 |
| Food and drink | 5 | 290 | 263 (91%) | 243 (84%) | 264 (91%) | 10 (3%) | 1 |
| Objects, vehicles, inventions | 4 | 241 | 218 (90%) | 192 (80%) | 224 (93%) | 13 (5%) | 6 |
| Elements and materials | 1 | 62 | 51 (82%) | 51 (82%) | 51 (82%) | 0 | 0 |
| Measures and events (mixed) | 4 | 240 | 210 (88%) | 190 (79%) | 209 (87%) | 19 (8%) | 2 |
| Films | 4 | 283 | 27 (10%) | 6 (2%) | 54 (19%) | 260 (92%) | 0 |
| Music | 7 | 459 | 35 (8%) | 9 (2%) | 79 (17%) | 386 (84%) | 1 |
| Games | 3 | 168 | 37 (22%) | 2 (1%) | 38 (23%) | 116 (69%) | 0 |
| Books | 1 | 65 | 44 (68%) | 29 (45%) | 55 (85%) | 21 (32%) | 0 |
| **All** | **62** | **3,738** | **2,632 (70%)** | **2,098 (56%)** | **2,693 (72%)** | **942 (25%)** | **731** |

Which decks are in each kind:

- **Living people:** Bollywood stars, Instagram followers, Net worth, YouTube subscribers, K-pop stars, K-pop debut years, International cricket runs, IPL runs, IPL auction prices, NBA, tennis and F1 career points.
- **Places:** Area, Depth, Height above sea, Height, Landmarks by year, River length.
- **Countries:** All-time Olympic medals, Men's World Cup goals, Tourism (not in the index), Population.
- **Food:** Calories, Sugar, Caffeine, Water footprint, Total time to make.
- **Objects:** Horsepower, Weight, Price, Inventions.
- **Measures:** Length and distance, How long it lasts, Speed, Temperature.
- **Films:** Films by year, Worldwide box office, Bollywood films by year, Indian box office.
- **Music:** Album sales, Hit songs, Spotify streams, Music videos, Bollywood songs, K-pop music videos, Concert tours.
- **Games:** Game sales, Video games by year, Pokémon base stats.

Two notes on the table:

- **Country cards** mostly link to articles like "X at the Olympics" or "X national football team". Those lead with a flag or a federation crest, so the low "usable photo" figure is expected. Flags come from a flag set by country code (§2.7). The dozen cities and islands on Population (Paris, Tokyo, Bali…) get photos instead.
- **Club cards:** Wikidata's "home venue" (P115) has a photo for **114 of the 118 clubs**. That is the Call it stadium pattern.

### 1.2 What the raw numbers hide

The survey found these traps. Each one would have shipped if a script had trusted "free" on its own:

- **Logos that Commons calls "free".**
  - All 29 "free" lead images on Pokémon base stats are the International Pokémon logo.
  - On the two club decks, 33 are crests.
  - On Year founded, 24 are university seals, coats of arms and company logos.
  - On Instagram followers and YouTube subscribers: the UEFA Champions League logo, the NASA seal, and the T-Series, WWE and Sony TV logos.
  - Price has OpenAI's, Nintendo Switch 2's and Falcon 9's logos.
  - In all, 157 cards' lead images are logos or crests by name or category, and 153 cards' carry Commons' `trademarked` restriction.
- **Posters and record labels marked free.** All 15 "free" lead images on Films by year are posters or title cards: *Metropolis*'s German poster (tagged PD-US), *Casablanca*, *Citizen Kane*, *Psycho*, *Lawrence of Arabia* and others. On Hit songs by year they are single labels and sleeves (*Heartbreak Hotel*, *Waterloo*, *Billie Jean*). Most are public domain in the US because of their age or old notice rules. That says nothing about India or Europe, where the artist's lifetime counts.
- **Insignia on country cards.** 180 cards' lead images carry Commons' `insignia` restriction. National football team articles lead with the federation's crest, e.g. Colombia's FCF logo. Take flags from a flag set, never from the article.
- **The Red Cross emblem** on Year founded carries Commons' `ihl` restriction. It is protected under international humanitarian law. Never show it; that card stays text.
- **Italian heritage.** Michelangelo's David, the Colosseum, the Leaning Tower of Pisa and the Italy card on Tourism carry Commons' [Italy-MiBAC notice](https://commons.wikimedia.org/wiki/Template:Italy-MiBAC-disclaimer). It says "A further authorization by the Italian Ministry of Heritage and Culture is required for reproduction for any other purpose", with a concession fee for those who profit, under "Articles 106 et seq." of the 2004 heritage code.
  - My reading: the risk to a game sold outside Italy is low, but these 7 cards should be reviewed by a person, and a non-Italian alternative is cheap (e.g. text for the David).
- **People the tags miss.** Commons' `personality` tag was on only 126 of the 731 cards that Wikidata says are people, so the tag cannot be the test; Wikidata (P31 = human) must be. Examples a script would ship:
  - Rohit Sharma's lead image is a photo with Prime Minister Modi. Several other cricketers' are "in PMO New Delhi" photos from the government under the GODL-India licence. That licence allows commercial use with credit, but bars implying endorsement and excludes "personal information" ([Template:GODL-India](https://commons.wikimedia.org/wiki/Template:GODL-India)).
  - Justin Bieber's is a White House group photo.
  - Vaibhav Sooryavanshi, on IPL auction prices, was born in 2011.
  - The "Human pregnancy" card (How long it lasts) shows a pregnant woman.
- **The wrong article.** Some `factSource` links point to a related article, not the card's subject. 8 country cards on All-time Olympic medals led to athletes, and 6 inventions led to their inventors. The script must check that the Wikidata type fits the deck.
- **GFDL only.** 21 cards' lead images show only "GFDL 1.2" in the metadata (e.g. Giraffe, Red kangaroo, Broccoli, Apple). Look on the file page for a CC licence alongside, or pick another photo.
- **Not photos at all.** Counted by card: 54 lead images are maps and 176 are flags. 26 other drawings are SVG. 8 are collages. 5 are screenshots (e.g. Email, YouTube, Instagram). 6 are videos (old Bollywood films such as *Awaara*, and a finger snap). 61 are under 320 px on the short side.
- **Files only on English Wikipedia** (62 cards). These are often free in the US only. Examples: Kafka's *Die Verwandlung* cover (PD-US) and the *Metropolis* poster.

### 1.3 The rule for each kind of card

| Card kind | Show | Wave 1 (now) | Wave 2 (living people) | Icon or text |
|---|---|---|---|---|
| Animals and plants | Photo | 180 (98%) | – | 4 |
| Places, nature, landmarks | Photo. Check freedom of panorama and Italian heritage (§2.6) | 340 (95%) | – | 17 |
| Stadiums and grounds | Photo | 90 (90%) | – | 10 |
| Space | Photo (about half are NASA's public-domain images) | 58 (97%) | – | 2 |
| Food and drink | Photo of generic food; icon for branded items (Coca-Cola, Red Bull, Big Mac, KitKat, Parle-G…) | 247 (85%) | – | 43 |
| Objects, vehicles, inventions | Photo. Icon or text for artworks, trophies, logos, subscriptions and services | 185 (77%) | 1 | 55 |
| Elements and materials | Photo of the sample | 51 (82%) | – | 11 |
| Measures and events | Photo when it is a thing or a place; icon for moments and journeys ("Heartbeat", "London to Sydney flight") | 197 (82%) | 2 | 41 |
| Institutions and companies (Year founded) | Building photo for universities, museums, banks, and the 4 clubs' stadiums; text for brands. A hand count, since Wikidata gives most universities a "logo" | about 28 (47%) | – | about 32 |
| Books | Old books: the public-domain first-edition page or the author's old portrait; recent books: text | 46 (71%) | – | 19 |
| Countries and territories | Flag from one flag set (§2.7); photo for cities and islands on Population and Area | 236 (100%) | – | – |
| Football clubs | Home-stadium photo plus club colours and a short code, never the crest (Call it pattern) | 114 (97%) | – | 4 |
| Living people | Photo under the §4.4 safeguards; text for brands, channels, children and missing photos | – | 591 (87%) | 88 |
| Birth years | Died before 1956: public-domain portrait. Everyone else: wave 2. Gandhi: text | 19 (26%) | 54 (73%) | 1 |
| Transfers | The player's photo (wave 2) | – | 59 (95%) | 3 |
| Films | Text. Later, maybe the lead actor's photo under wave 2 rules | – | – | 283 |
| Music | Text. Later, maybe the performer's photo (Wikidata has one for about 400 of the 459 music cards). But one artist on several cards in a round makes the picture useless for telling them apart | – | – | 459 |
| Games, Pokémon | Text, or one generic game icon. Never covers, screenshots or Pokémon art | – | – | 168 |
| **All** | | **about 1,790 (48%)** | **707 (19%)** | **about 1,240 (33%)** |

How this table was counted:

- **Living or not:** "Died before 1956" uses Wikidata's death date (P570). Those people are long dead, and their portraits are mostly public domain. People who died more recently go with the living: US states such as California protect a dead celebrity's identity for decades (70 years there, under Civil Code §3344.1; from my own knowledge, not re-checked this round), even though India's protection ends at death.
- **Children:** Wikidata's birth date (P569) flags them; one child was found (§1.2).
- **Wave 2 people** are counted where a usable photo exists. The review will drop some (group photos, photos with the Prime Minister).

---

## 2. Where pictures come from, and the licences

### 2.1 Finding the picture

**Use the Action API's PageImages with `pilicense=free`.** It picks "the image with the highest score" in the article's lead section. On Wikimedia wikis only the first four images count, 400–600 px images are favoured, and width-to-height ratios from 0.4 to 3.1 are allowed. `pilicense=free` is the default and "only free images are returned"; `any` returns the best image "whether free or non-free". Up to 50 titles fit in one request. [Extension:PageImages](https://www.mediawiki.org/wiki/Extension:PageImages)

```
https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1
  &prop=pageimages|pageprops&piprop=name|original&pilicense=free
  &ppprop=wikibase_item|disambiguation&titles=Honey_bee|Virat_Kohli
```

**Don't use the REST page summary to choose pictures.** [`/api/rest_v1/page/summary/Titanic_(1997_film)`](https://en.wikipedia.org/api/rest_v1/page/summary/Titanic_(1997_film)) returned the **non-free poster** (`upload.wikimedia.org/wikipedia/en/…poster.png`) as both `thumbnail` and `originalimage` when I checked it on 26 Nov. The summary does not filter by licence. It is fine for the short text extract, not for pictures. Wikimedia's REST routes are also moving:

- the API Portal shut down in June 2026, and its `api.wikimedia.org` endpoints move to new routes "in the second half of 2026" ([announcement, 18 Mar 2026](https://www.mail-archive.com/mediawiki-api-announce@lists.wikimedia.org/msg00160.html));
- RESTBase is being retired ([RESTBase deprecation](https://www.mediawiki.org/wiki/RESTBase/deprecation), [API changelog](https://www.mediawiki.org/wiki/Wikimedia_APIs/Changelog)).

The Action API (`/w/api.php`) is the stable choice.

**Wikidata as the second source.** [P18](https://www.wikidata.org/wiki/Property:P18) is the "image of relevant illustration of the subject". It must be a Commons file, and the guidance asks for images that are "representative, unambiguous, and high quality". Logos belong in P154 and flags in P41, so:

- **P18** is the fallback photo when the lead image fails.
- **P41** gives every country's flag file.
- **P154** existing is a warning sign: the card is a brand or club, or a university or city with a logo, so its picture needs a look.

P18 files are on Commons, so their copyright is free. Trademarks and personality rights still apply (§2.6).

**The cards' own links do most of the work.** 3,084 cards already link to a Wikipedia article, usually their own (exceptions in §1.2), so the lookup is exact. The other 654 cards have no article link. Their `source` is a list page ("List of stadiums by capacity"), another site, or an `index.php?title=…&oldid=…` link the script didn't read. For those, the label stood in, and that is where the errors were:

- 43 labels found no article;
- 31 landed on a **disambiguation page**, for example *Puma*, *Dangal*, *Maracanã*, *Cup of coffee*, *David Warner*, *Steve Smith*.

The fix is a one-time `wiki` field on those ~650 cards: the article title or the Wikidata id, found by the script and confirmed by a person.

### 2.2 Reading the licence and the author

One request per 50 files to `prop=imageinfo&iiprop=url|size|mime|extmetadata` returns what the credit needs. [Extension:CommonsMetadata](https://www.mediawiki.org/wiki/Extension:CommonsMetadata)

| Field | What it is | How to use it |
|---|---|---|
| `LicenseShortName` | "short human-readable license name", e.g. "CC BY-SA 4.0" | The licence to check and to show. The `License` field is only "a best guess", so don't rely on it. |
| `LicenseUrl` | Link to the licence | Required in the credit |
| `Artist` | "author name (might contain complex HTML, multiple authors, etc)" | Strip the HTML; keep any link for the credit |
| `Attribution` | "custom attribution that should replace Artist + Credit" | When set, use this credit line exactly |
| `Credit` | The source | Shows where the photo came from (Flickr, own work, a government site) |
| `AttributionRequired` | Whether credit is legally required | Credit every photo anyway: one list is simpler |
| `Copyrighted` / `NonFree` | "False" for public domain; NonFree is used for non-Commons files | Reject anything non-free |
| `Restrictions` | Keywords for reuse limits "such as trademarks or personality rights" | Route to review (§6.2) |
| `Categories` | The file's Commons categories | Catches logos, posters, maps and FoP warnings |
| `imagerepository` (not extmetadata) | `shared` = Commons, `local` = only on English Wikipedia | Local "free" files are often free in the US only (§2.3) |

For files with several licences, the page warns the licence fields are "currently unreliable", so read the file page for those. The `thumburl` and `descriptionurl` that come back now carry `utm_source=…` tracking tags. Strip them before storing a link.

### 2.3 Licences that allow commercial use in an app

| Allow | Notes |
|---|---|
| CC0, public domain (PD-old, PD-Art, US government works, PD-ineligible) | No credit needed by law; credit anyway |
| CC BY 1.0–4.0, including national versions ("3.0 de") | Credit and licence link |
| CC BY-SA 1.0–4.0, including national versions | Credit and licence link; a cropped version stays BY-SA (§2.4) |
| Free Art License, UK Open Government Licence, Commons "Attribution" template | Rare; same handling as CC BY or BY-SA |
| Government Open Data License – India (GODL-India) | Commercial use allowed with credit, but no implied endorsement, and it excludes "personal information" and official symbols ([Template:GODL-India](https://commons.wikimedia.org/wiki/Template:GODL-India)). Fine for places and things; for people, prefer another photo |

| Reject | Why |
|---|---|
| Anything NC (non-commercial) or ND (no derivatives) | Commons doesn't accept them, but they appear elsewhere |
| GFDL only (no CC licence alongside) | The full licence text must be included with each use ([Commons:Credit line](https://commons.wikimedia.org/wiki/Commons:Credit_line)) |
| Non-free or fair use | Wikipedia's fair-use rule doesn't carry over to a game (Round 21 §2.1) |
| Free in the US only (`PD-US-…`, usually a "local" file) | Skala's players are mostly in India, and some in Europe. A 1960 US poster without a copyright notice is public domain in the US, not necessarily in India or the EU. |
| No author, or a source that contradicts the licence | Round 21 found a BCCI photo wrongly tagged CC BY-SA |

**Why the first credit has to be right.** Under the 4.0 licences, rights come back automatically "if you correct this failure within 30 days of discovering the violation". Under 3.0 and older there is no automatic reinstatement, and only the licensor can grant the rights again. [CC FAQ](https://creativecommons.org/faq/). Many Commons photos are 2.0 or 3.0. So the credits must be complete from the first release that shows pictures.

### 2.4 ShareAlike: what cropping and resizing mean for Skala

- **The app itself never becomes ShareAlike.** "Simply including an SA work unmodified alongside unrelated materials does not produce an adaptation", and an SA photo used "as a separate element" doesn't make the larger work SA. [CC: ShareAlike interpretation](https://wiki.creativecommons.org/wiki/ShareAlike_interpretation). CC licences also allow material to be "included in collections" ([CC FAQ](https://creativecommons.org/faq/)).
- **Resizing and converting to WebP are not adaptations.** BY-SA 4.0 §2(a)(4) allows "technical modifications" to use the work in any medium or format, and says "simply making modifications authorized by this Section 2(a)(4) never produces Adapted Material". The CC FAQ says format and medium changes "are not considered adaptations even if applicable law would suggest otherwise". [BY-SA 4.0 legal code](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en)
- **Treat cropping as a change.** The CC FAQ asks you to indicate modifications "if you have taken an excerpt, or cropped a photo". Some guides call a crop an adaptation. My reading is to assume it is one. Then:
  - the cropped thumbnail itself stays under the same BY-SA licence (or a later version), and nothing else in the app changes;
  - the credit says "cropped";
  - Skala must not add terms or technical locks that stop others reusing that thumbnail (BY-SA 4.0 §2(a)(5)(c) and §3(b)(3)). Naming the licence in the credit is enough.

### 2.5 Credits inside the app

- **The rule is "reasonable".** BY-SA 4.0 §3(a)(2) lets you credit "in any reasonable manner based on the medium, means, and context". The CC FAQ allows "providing a link to a place where the attribution information may be found". Commons gives short examples such as "John Doe / CC-BY-SA-3.0" and asks for a format "reasonable to the medium". [Commons:Credit line](https://commons.wikimedia.org/wiki/Commons:Credit_line)
- **A credits page is acceptable, but keep the credit one tap from the picture too.** This is the same pattern Round 21 chose for Call it:
  1. On the card, wherever the picture is shown large (Review, the fact sheet), a small line such as "Photo: Harald Krichel · CC BY-SA 4.0 · cropped". The name, the licence and "source" are links.
  2. **Settings → Credits**: every picture, grouped by deck, with author, licence and link, source link, and "cropped and resized".
  3. **The same list on the website** (`/credits`), which the store listing can link to.
- **Credit the author, not the uploader.** Use the `Attribution` text when the author set one (Round 21 §3.1).
- **Generate all three from one file**, `data/card-images.json`. Extend the existing Call it test in `test/final.py` so that a picture without author, licence, licence link or source fails the build.

### 2.6 Pictures to avoid, even when Commons says "free"

- **Logos, crests and wordmarks.** Commons hosts simple logos as public domain because they are "only simple geometric shapes or text", below the threshold for copyright. They are still trade marks; the template is "usually" paired with {{trademarked}}. [Template:PD-textlogo](https://commons.wikimedia.org/wiki/Template:PD-textlogo). The survey found the Pokémon logo, club crests, the T-Series, WWE and Sony TV logos, the UEFA Champions League logo and the NASA seal among "free" lead images. NASA says its insignia's use "is protected by law" ([NASA images and media](https://www.nasa.gov/nasa-brand-center/images-and-media/)). Google Play lists "College and professional sports team logos" as a common violation ([IP policy](https://support.google.com/googleplay/android-developer/answer/9888072?hl=en)).
- **Posters, album, single and game covers, box art, arcade flyers, record labels, stills, screenshots.** That includes "free" ones that are public domain in the US only (§2.3). Google Play lists "Cover art for music albums, video games, and books" and "Marketing images from movies, television, or video games" as common violations.
- **Artworks and designs still in copyright.** On these decks: *Love Is in the Bin* (Banksy) and *Shot Sage Blue Marilyn* (Warhol) on Price; the Oscar statuette and the FIFA World Cup Trophy on Weight. Use text or an icon for them.
- **Modern buildings and sculptures in countries without commercial freedom of panorama.** Commons' table shows no freedom of panorama in France, the UAE, Italy and Morocco. The US covers buildings only, not sculptures. Japan and Denmark also cover buildings only. [Commons:Freedom of panorama](https://commons.wikimedia.org/wiki/Commons:Freedom_of_panorama). Cards to check by hand: Louvre Pyramid, the Eiffel Tower at night, Burj Khalifa, Burj Al Arab, Sheikh Zayed Grand Mosque, Hassan II Mosque. Commons deletes many such files but not all, and the license tag doesn't show the problem.
- **Insignia.** For flags, coats of arms and seals, Commons warns: "The use of such symbols is restricted in many countries. These restrictions are independent of the copyright status." [Template:Insignia](https://commons.wikimedia.org/wiki/Template:Insignia). See §2.7 for India.
- **India's protected names and pictures.** The [Emblems and Names (Prevention of Improper Use) Act, 1950](https://indiacode.nic.in/handle/123456789/1896) bars using a listed name or emblem "for the purpose of any trade, business, calling or profession" without the government's permission. Its [Schedule](https://www.advocatekhoj.com/library/bareacts/emblemsandnames/schedule.php) includes the Indian National Flag (item 3), the name or picture of Mahatma Gandhi, Jawaharlal Nehru, Chhatrapati Shivaji Maharaj and the Prime Minister (9-A), the Ashoka Chakra (16) and the IOC's name and five-ring emblem (21). So:
  - keep the **Gandhi** card on Birth years as text;
  - never show the **Olympic rings** (All-time Olympic medals, the IOC card on Year founded).
- **People problems the licence can't show.** Photos of children. Group photos: Justin Bieber's lead image is a White House photo with other people. Agency or broadcaster photos uploaded as "own work" (Round 21's Chepauk example).
- **Maps, locator maps and montages** on place cards. City articles often lead with a collage. Use the P18 photo instead, or pick one by hand.

### 2.7 Flags

- **Copyright.** There is no single rule. A national flag's design is normally free, because it is too simple to be protected or is a government work. A particular drawing of a coat of arms can be protected, though: Commons says to "assume that a coat of arms drawn by someone else is copyright-protected" ([Commons: rules by subject matter](https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_subject_matter)). Several flags contain one (Mexico, Spain, Portugal and others). So take all flags from one set with a clear licence (below) and keep its licence file.
- **Use.** Flags carry the insignia warning above. Google Play's Impersonation policy bars apps "that use a national emblem to suggest government affiliation" ([Impersonation](https://support.google.com/googleplay/android-developer/answer/9888374?hl=en)).
- **India's flag.** It is item 3 of the Emblems Act Schedule. My reading: a small flag next to "India" on a country card identifies the country, as on a scoreboard or a news site; it is not used as a brand. To stay clearly on that side:
  - no flag in the app icon, the store listing, ads or share pictures;
  - never alter a flag;
  - never put the red ✗ for a wrong answer **on** a flag. Today's stamp sits on the tile's corner, so keep the flag away from that corner.
- **Ready-made sets** (all tiny SVGs, about 250 flags):

| Set | Licence | Notes |
|---|---|---|
| [flag-icons](https://github.com/lipis/flag-icons) | MIT | 4:3 and square versions; includes England and Wales |
| [circle-flags](https://github.com/HatScripts/circle-flags) | MIT | Round flags, "400+" country, state and language flags |
| [Noto Emoji `third_party/region-flags`](https://github.com/googlefonts/noto-emoji) | "public domain or otherwise exempt from copyright" | Same look as Android's emoji |
| [Twemoji](https://github.com/jdecked/twemoji) flags | CC BY 4.0 | Needs a credit |

Don't use the phone's own emoji flags. They look different on every system, and Windows shows two letters instead of a flag, which would break the web version on desktop.

### 2.8 Icon and emoji sets, for cards with no photo

| Set | Licence | What it needs | Notes |
|---|---|---|---|
| Phosphor (already in Skala, `LICENSES.md`) | MIT | Licence text, already present | Same style as the category pictures; few animals, foods or objects |
| [Noto Emoji](https://github.com/googlefonts/noto-emoji) | Apache 2.0 for "most image resources", OFL 1.1 for the font | Licence text | Android's own emoji |
| [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) | MIT ([LICENSE](https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/LICENSE)) | Licence text | Flat and 3D styles |
| [Twemoji](https://github.com/jdecked/twemoji) | Graphics CC BY 4.0, code MIT | A credit "in a project README or an 'About' section" is enough | v17.0, Unicode 17, maintained by former Twitter staff |
| [OpenMoji](https://github.com/hfg-gmuend/openmoji) | CC BY-SA 4.0 | A credit in the app; changed emoji stay BY-SA | Suggested credit: "All emojis designed by OpenMoji – the open-source emoji and icon project. License: CC BY-SA 4.0" |
| Apple emoji | Not allowed | – | App Store 5.2.5: apps "may not include Apple emoji" ([guidelines](https://developer.apple.com/app-store/review/guidelines/)) |

Which set is a design choice, so it needs a mockup first. My reading: Noto or Fluent, because they need nothing beyond the licence file Skala already keeps.

---

## 3. The technical side

### 3.1 Size on a phone tile

- **The tile** is 68 px high. Its width is `clamp(floor((W − 24 − 2·band) / 2), 126, 172)`, or up to 216 on screens 600 px or wider (`src/ui.js` line 2303, `.ru-tile` in `src/rankup.css`). On a 390 px phone that is roughly 150–172 × 68 px.
- **Indian phones.** The most common screen in India is 360 × 800 (15.7%), then 393 × 873, 384 × 832 and 385 × 854 ([StatCounter, Oct 2026](https://gs.statcounter.com/screen-resolution-stats/mobile/india)). These phones draw 2 to 3 device pixels per CSS pixel.
- **What that means for the file:**

| Picture on the tile | At 2× | At 3× |
|---|---|---|
| Full tile height, 68 × 68 px | 136 px | 204 px |
| Inset thumbnail, 52 × 52 px | 104 px | 156 px |

- **One 160 × 160 file per card covers both cases.** It is sharp at 2× and at 3× for a 52 px thumbnail, and slightly soft at 3× for a full-height one. One size keeps the app small; there is no need for `srcset`.
- **Where the picture goes is a design choice.** It could be a square at one end of the tile, the whole tile behind the text, or only on the card in hand and in Review. On a 126 px tile a 52 px square leaves about 60 px for the text. Mockups first.

### 3.2 Format

- **WebP.** Every Android WebView in use decodes it (Capacitor's minimum WebView is 60), and so does Safari.
- **AVIF.** It needs WebView or Chrome 85 or later and iOS 16 or later; global support is 96.7% ([caniuse](https://caniuse.com/avif)). In my test, AVIF at q50 was about 30% smaller than WebP at q60 for the same 160 px thumbnail (I did not compare the quality by eye).
  - **Against it:** most guides say it takes more CPU to decode than WebP, which matters on weak phones. I found no proper benchmark at thumbnail size, and Cloudinary notes that decode speed is "mostly a property of a specific implementation" ([Cloudinary](https://cloudinary.com/blog/contemplating-codec-comparisons)). It is also slow to encode.
  - Shipping both formats would double the bytes.
- **Recommendation: WebP only**, quality about 70, encoded with `cwebp -m 6 -sharp_yuv`. Revisit AVIF only if bytes become the main worry.

### 3.3 Bytes, measured

The 33 Call it photos (already on disk, 320 × 240), centre-cropped square and encoded at three sizes. Mean KB per picture:

| Size | WebP q60 | WebP q75 | AVIF q50 | AVIF q60 | JPEG q80 |
|---|---|---|---|---|---|
| 128 px | 3.0 | 3.5 | 2.2 | 3.1 | 4.9 |
| 160 px | 4.5 | 5.3 | 3.2 | 4.6 | 7.2 |
| 208 px | 7.1 | 8.4 | 5.1 | 7.2 | 11.3 |

These sources had already been compressed once, so pictures made from Commons originals will come out somewhat bigger. **Plan on about 6 KB per 160 px WebP.**

**Totals.**

| What | Pictures | At ~6 KB each |
|---|---|---|
| Wave 1 photos (excluding flags) | about 1,560 | about 9 MB |
| Flags for about 225 country cards, as 160 px WebP from one set | about 130 distinct flags | about 0.3 MB |
| Wave 2 photos (living people) | about 700 | about 4.2 MB |
| **Both waves** | **about 2,400 files** | **about 14 MB** |

One deck's pictures are about 60 × 6 KB ≈ 0.35 MB.

### 3.4 Inside the app, or loaded from the site?

| Option | App size | Offline | Work |
|---|---|---|---|
| **A. All pictures inside the app** | +14 MB: the release bundle goes from 13.2 MB to about 27 MB | Every picture, always | Least |
| **B. All from the site, per deck** | +0 | Only decks opened once online | Cache code |
| **C. Mix (recommended)** | +3–5 MB (10–15 starter decks) | Starter decks always; other decks after one online visit | Cache code |

- **Size matters for installs, more so in India.** Google's 2017 analysis found that for apps under 100 MB, each extra 6 MB went with about 1% fewer installs. In emerging markets, removing 10 MB went with about 2.5% more installs. About 70% of people there checked app size before installing. [Google Play, "Shrinking APKs, growing installs"](https://medium.com/googleplaydev/shrinking-apks-growing-installs-5d3fcba23ce2). This is a correlation from Google's own data.
- **Today's sizes.** The release bundle is 13.2 MB (`android/app/build/outputs/bundle/release/app-release.aab`, built 26 Nov 01:23). `site/` is 22 MB.
- **Hosting.** The site is on Vercel. Hobby includes 100 GB of Fast Data Transfer a month ([Hobby plan](https://vercel.com/docs/plans/hobby)), and one deck's pictures are about 0.35 MB. Vercel's terms limit the free Hobby plan to personal or non-commercial use ([terms](https://vercel.com/terms), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)), so the site needs Pro once Skala earns money, pictures or not.
- **Recommendation: C.**
  - Put in the app the decks a new player meets first (the first-visit pick, today's card, the most-played topics). Use the analytics to choose about 10–15 decks: roughly 3–5 MB.
  - Every other deck downloads its pictures (about 60 × 6 KB) the first time it is opened online.
  - Until then, and offline, the tile looks exactly as it does today.

### 3.5 Caching, on the web and in the app

- **The web version.** Today's `sw.js` saves every file from the site into a single cache named after the version, and deletes all older `rankup-…` caches on each update. So card pictures would be downloaded again after every release.
  - Give pictures their own cache (e.g. `skala-pics-1`), not tied to the game version.
  - Use cache-first, with the content hash in each file name.
  - Drop decks not played for a long time.
- **The Android app.** The page runs at `https://localhost` (Capacitor's default `androidScheme`, [config](https://capacitorjs.com/docs/config)). Pictures from `playskala.vercel.app` are therefore from another origin, and today's `sw.js` ignores them.
  - Store them from the page: either `window.caches` or the Filesystem plugin, which Skala already uses.
  - Don't move this into the service worker. Capacitor's Android guide says that if you get "Plugin not implemented", "make sure you are not using service workers" ([troubleshooting](https://capacitorjs.com/docs/android/troubleshooting)).
- **Pictures that ship in the app** are local files, so they need no cache at all.

### 3.6 Low-end Android in India

- **Decoding is cheap.** A 160 px WebP is tiny to decode. In memory it takes about 100 KB (160 × 160 × 4 bytes), so 60 tiles on a board use about 6 MB.
- **Bytes and request count are the real cost** on a slow connection.
- **Request each picture just before its card appears.** Preload the next two or three cards while the player thinks.
  - Set `width`, `height` and `decoding="async"` on every image.
  - `loading="lazy"` saves little here, because the browser's lazy-load distance is larger than a whole board.
- **Store each picture's average colour** in the card data (7 bytes). Show that colour first and fade the picture in, so a slow picture never leaves a blank square.
- **Test on a real budget phone** (3–4 GB RAM, Android Go if possible) with the network slowed down. Entry phones are a large share of Indian sales: the sub-$100 segment was 16% of 2025 shipments ([IDC](https://www.idc.com/resource-center/press-releases/india-smartphone-market-2025-2026/)).

### 3.7 When there is no picture

- Keep today's text tile as the default. A card with no picture must look finished, not broken.
- Never show a broken-image icon. If a picture fails to load, remove the image so the tile falls back to text.
- Optionally, add an icon (§2.8) for decks of abstract things, chosen per card in the deck file, not fetched.

---

## 4. Photos of real people

### 4.1 The law, in short

**United States.** Publicity rights are state law. Three cases decide the shape for games:

- *C.B.C. v. MLB Advanced Media* (8th Cir. 2007): the First Amendment allowed a fantasy game to use players' names and statistics without a licence ([opinion](https://ecf.ca8.uscourts.gov/opndir/07/10/063357P.pdf)).
- *Daniels v. FanDuel* (Indiana Supreme Court, 2018): fantasy operators' use of college players' "names, pictures, and statistics" fell under the statute's "newsworthy value" exception ([opinion](https://law.justia.com/cases/indiana/supreme-court/2018/18s-cq-134.html)).
- *Hart v. Electronic Arts* (3rd Cir. 2013): a realistic avatar of a real player, in a game that re-created his playing career, was not transformative, so his claim could go ahead ([opinion](https://law.justia.com/cases/federal/appellate-courts/ca3/11-3750/11-3750-2013-05-21.html)).

My reading: a credited photo next to a true fact in a quiz is much closer to *C.B.C.* and *Daniels* than to *Hart*.

**Europe and the UK.**

- **Germany:** the KUG allows images of "persons of contemporary history" unless a justified interest of the person is harmed.
- **France:** image rights come from Article 9 of the Civil Code.
- Both are covered in this [MDPI review](https://mdpi.com/2075-471X/3/2/181).
- **UK:** there is no stand-alone image right. A claim relies mainly on passing off, i.e. a false suggestion of endorsement ([DWF, June 2026](https://dwfgroup.com/en/news-and-insights/insights/2026/6/celebrity-image-use-comparing-uk-and-us-law)). Rihanna won such a case against Topshop in 2015 over a t-shirt with her photo.
- **GDPR:** a photo of an identifiable person is personal data. My reading: showing a public figure's public photo next to a public fact rests on legitimate interests.

**India**, where most players are.

- **Court-made and very active.** The Delhi High Court has protected Amitabh Bachchan (2022, later a permanent decree; one defendant had made an "Amitabh Bachchan Video Call" app) ([Bar & Bench](https://www.barandbench.com/news/delhi-high-court-passes-permanent-injunction-in-amitabh-bachchans-personality-rights-suit), [ThePrint](https://theprint.in/india/big-b-computer-ji-lock-kiya-jaaye-what-amitabh-bachchans-suit-for-personality-rights-means/1247185)).
  - Since then it has protected a long list of stars, among them Abhishek and Aishwarya Rai Bachchan, Hrithik Roshan, Karan Johar, Ajay Devgn, Vivek Oberoi, Sonakshi Sinha, Arjun Kapoor and Yuvraj Singh, mostly against deepfakes, merchandise and fake endorsements ([Ajay Devgn](https://www.scconline.com/blog/post/2025/12/05/del-hc-protects-ajay-devgans-personality-rights/), [Vivek Oberoi](https://www.scconline.com/blog/post/2026/02/11/delhi-hc-protects-vivek-oberois-personality-rights/), [Yuvraj Singh](https://www.scconline.com/blog/post/2026/08/04/dhc-grants-interim-injunction-in-yuvraj-singh-personality-rights-case/)).
- **The newest order draws the line usefully.** In *Kriti Sanon v. BBE Marketing* (reported 4 Nov 2026), the court held, as a first view:
  - personality rights belong to everyone, and fame "is not a condition of the right";
  - "the mere use of a person's identity is not, by itself, unlawful";
  - the right of publicity "protects the commercial value of identity";
  - passing off "requires a misrepresentation as to endorsement or association";
  - news, criticism, parody, satire and fan expression were left out of the injunction. ([LiveLaw](https://www.livelawbiz.com/personality-rights/personality-rights-extend-to-everyone-not-just-celebrities-mere-use-of-identity-not-unlawful-delhi-high-court-557359))
- **The rights end at death.** *Krishna Kishore Singh v. Sarla A. Saraogi* (Delhi HC, 2023) held that Sushant Singh Rajput's rights were not inherited ([Columbia GFoE](https://globalfreedomofexpression.columbia.edu/cases/krishna-kishore-singh-v-sarla-a-saraogi)).
- **Statute.** The Emblems Act covers pictures of Gandhi, Nehru, Shivaji and the Prime Minister (§2.6). The DPDP Act's exemption for public data covers data the person made public themselves, not a stranger's photo of them ([India Briefing](https://www.india-briefing.com/news/india-dpdp-act-publicly-available-personal-data-46899.html/)).

**What Commons says.** Every photo of an identifiable person carries the warning that "the person(s) shown may have rights that legally restrict certain re-uses unless those depicted consent" ([Template:Personality rights](https://commons.wikimedia.org/wiki/Template:Personality_rights)). Commons' consent table marks commercial use as needing consent in India ("Yes (with exceptions)"), the US ("Usually (although laws differ by state)"), the UK, Germany, France and others. There "commercial" means "advertising and marketing purposes", as opposed to editorial use ([Commons:Country specific consent requirements](https://commons.wikimedia.org/wiki/Commons:Country_specific_consent_requirements)). A quiz tile is neither an advert nor news, and that is the grey zone.

### 4.2 The stores

- **Google Play's IP policy** lists "Photos taken from a public figure's social media account" and "Professional images of public figures" as common violations ([IP policy](https://support.google.com/googleplay/android-developer/answer/9888072?hl=en)). Those are about the photo's copyright, and a CC licence plus the credits file is exactly the "written documentation or a license" Google asks for (Round 21 §1.2).
- **The Impersonation policy:** "Don't imply that your app is related to or authorized by someone that it isn't"; titles like "Justin Bieber Official" are not allowed ([Impersonation](https://support.google.com/googleplay/android-developer/answer/9888374?hl=en)).
- **Apple:** 2.3.9 says "You are responsible for securing the rights to use all materials in your app icons, screenshots, and previews". 1.2 bars "objectification of real people (such as 'hot-or-not' voting)" ([guidelines](https://developer.apple.com/app-store/review/guidelines/)). Never sort people by looks.

### 4.3 What other games do

- **Licensed:** EA Sports FC licenses players' names and likenesses through FIFPRO, the players' union, a deal renewed in 2021 ([VGC](https://www.videogameschronicle.com/news/ea-extends-footballer-player-likeness-deal-as-it-mulls-potential-fifa-name-change)).
- **Names and facts:** fantasy sports, protected in the US cases above.
- **Real names, no marks:** Football Manager uses real club names without crests (Round 21 §1.4).
- **Licensed image libraries:** Kahoot's picture search draws on Getty Images and Unsplash, filtered by provider, with credits added automatically ([Kahoot help](https://support.kahoot.com/hc/articles/115002815387), [Getty case study](https://www.gettyimages.com/case-studies/kahoot)).
- **Wikidata-built:** Wikitrivia, the 2022 hit with Skala's exact "put it on the timeline" mechanic, builds its decks from Wikidata snapshots ([GitHub](https://github.com/tom-james-watson/wikitrivia)).

### 4.4 Options, and my recommendation

| Option | Risk | Cost | Player value |
|---|---|---|---|
| A. Text only for living people | None | None | Loses the fastest cue there is: a face |
| **B. Commons photos with safeguards** | Low, not zero (India) | Pipeline + review | High |
| C. Drawn likenesses or caricatures | Still a likeness (*Hart*); can look mocking | Artist time | Medium |
| D. Agency photos (Getty etc.) | Low with the right licence | Editorial licences exclude games; commercial ones need model releases. Unrealistic for 700 people | High |

**Recommendation: B, as a second step, after a mockup and his explicit yes.** Use these safeguards:

1. **Only Commons photos** with a named photographer and a CC or public-domain licence. Prefer known event photographers and Flickr-reviewed files, and photos taken in the person's public role (on stage, on the pitch, at a premiere).
2. **Name and fact only.** No quotes, no captions, no edits, no filters, no AI.
3. **Never in the icon, store listing, screenshots, ads, notifications, share or invite pictures.** This keeps clear of App Store 2.3.9 and of anything that looks like an endorsement.
4. **No children.** Skip anyone under 18 using Wikidata's birth date (P569), and skip kids' channels.
5. **Text for Gandhi, Nehru, Shivaji and any Prime Minister** (Emblems Act).
6. **Remove on request, same day.** Add a `hidden` flag in `data/card-images.json` and an email address on the Credits page.
7. **Extra care for Indian film stars**, the group that sues most. Their photos come last and only after the rest have shipped without complaint.

Historical people are different: they are dead (no personality rights in India after death) and their portraits are mostly public domain. They belong in the first wave, Gandhi aside.

---

## 5. Audio clips for a music mode (later)

**Short answer: no free source allows 30-second clips of real songs in a game that may earn money.** Every service below lets its previews be used to promote sales, or only inside its own player. The clean route is a paid licence.

| Source | What its terms say | For Skala |
|---|---|---|
| **Spotify** Web API | [Developer Policy](https://developer.spotify.com/policy/) (effective 15 May 2025) §III.2: "Do not create a game, including trivia quizzes." Previews "may only be used to promote the underlying content". New apps lost `preview_url` on 27 Nov 2024 ([Spotify blog](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api)). Since Feb 2026, Development Mode needs Premium and allows 5 users ([forum thread](https://community.spotify.com/t5/Spotify-for-Developers/February-2026-Spotify-for-Developers-update-thread/td-p/7330564)). | **No.** Games are banned outright. |
| **Deezer** API | [Terms](https://developers.deezer.com/termsofuse), last updated 27 Oct 2026. Access to sound recordings "is only authorised through the Deezer Widget". No revenue "absent a separate written agreement". No "games or other applications that constitute or support a separate business". No "local copy of any Content". The [guidelines](https://developers.deezer.com/guidelines) add "Local Storage/Offline Storage of audio data is strictly forbidden". In October 2025 Deezer stopped new API access for private individuals because of "Too many abuses and misappropriations", with no date to reopen ([Deezer community](https://en.deezercommunity.com/features-feedback-44/api-auth-impossible-80857)). | **No**, unless Deezer signs a deal. |
| **iTunes Search API** | Previews may be used "only to promote store content and not for entertainment purposes". They must sit "proximate to" a Download on iTunes or App Store badge that links to the item, carry "provided courtesy of iTunes", and be streamed only, never "downloaded, saved, cached, or synchronized with video". About 20 calls a minute. [Apple Search API](https://performance-partners.apple.com/search-api) | **No.** Guessing a song is entertainment use, and nothing can be stored for offline play. |
| **Apple Music API / MusicKit** | App Store 5.2.5: "Music from iTunes and Apple Music previews may not be used for their entertainment value (such as … the soundtrack to a game)", and an app with previews "must display a link to the corresponding music". 4.5.2 forbids monetising access to Apple Music ([guidelines](https://developer.apple.com/app-store/review/guidelines/)). Three 2026 forum questions about previews in a trivia game, a music quiz and an ear-training app had no answer from Apple ([1](https://developer.apple.com/forums/thread/836910), [2](https://developer.apple.com/forums/thread/848839), [3](https://developer.apple.com/forums/thread/857472)). | **No** without Apple's written yes. My reading: App Store review would likely reject it. |
| **YouTube** | Developer policies forbid separating "the audio or video components" (III.I.7), playing from a player "not displayed" (III.I.9), and caching for offline playback (III.E.1) ([policies](https://developers.google.com/youtube/terms/developer-policies)). | **No.** A visible video gives the answer away anyway. |
| **Google Play**, any source | The IP policy's common violations include "Apps that have soundboards that play audio clips from copyrighted content". | Unlicensed clips are a store risk on Android too. |
| **A paid licence** | SongPop's co-founder: "We have licences with the big labels and publishers, and we pay them … There is this urban myth that if you use a small clip, you don't have to pay anything, but it's not true" ([Guardian via inkl](https://www.inkl.com/news/songpop-has-20m-active-players-and-streams-300m-music-clips-a-day)). Vendors now sell pre-cleared clips through an API; Feed.fm's Clips claims "a pre-cleared catalog of major-label tracks" for in-app use, price on request ([Feed.fm, June 2026](https://blog.feed.fm/dont-miss-a-beat-why-music-trivia-apps-need-licensed-music-clips)). | **The only clean route.** It needs a budget. Check that both the recording and the song (publishing) rights are covered, for India too. |

**What is allowed for free.** Text about songs, which the music decks already use. Sound effects Skala makes itself or takes under CC0. Real songs only under a licence.

---

## 6. The pipeline

### 6.1 What the script does

`scripts/card-images.py`, next to the other Python tools. It needs Pillow and `cwebp`, both already on this Mac.

1. **Read the decks.** For each card, take the title from `factSource`, else `source`, else the label. Skip "List of…" pages. Each deck states its picture rule (`"pictures": "photo" | "flag" | "people" | "icon" | "text"`, §1.3), so a deck marked "text" is never looked up.
2. **Look up the lead images.** English Wikipedia, 50 titles per request: `prop=pageimages|pageprops`, `pilicense=free`, `redirects=1`, with the item id and the disambiguation flag.
3. **Look up Wikidata,** one query per 300 items: P18 image, P41 flag, P154 logo, P31 human, P569 birth date and P570 death date (to tell children, living and dead people apart), and P175 performer's image for songs.
4. **Choose a candidate:** the lead image, else P18, else nothing. For countries, the flag comes from the flag set (§2.7), not Commons.
5. **Read each file's licence:** `prop=imageinfo&iiprop=url|size|mime|extmetadata`, 50 files per request, with `iiurlwidth` set to a **standard thumbnail width**. Wikimedia's standard widths are 20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920 and 3840. Other widths are "rounded up" through the API, and direct requests for them "will be rejected" ([Common thumbnail sizes](https://www.mediawiki.org/wiki/Common_thumbnail_sizes)). Use 330 for most photos and 500 or 960 for wide panoramas, so the short side is at least 320 px.
6. **Apply the rules** in §6.2: allow, reject, or send to review.
7. **Download** each accepted thumbnail once into a cache folder outside the repo. Use at most 2 downloads at a time and at most 25 Mbps, and honour `Retry-After` ([Robot policy](https://wikitech.wikimedia.org/wiki/Robot_policy)).
8. **Crop and encode.** Make a square crop: centred for things and places; for portrait-shaped photos of people, aligned near the top so the face stays in. Resize to 160 × 160 and encode WebP at q≈70. Save as `img/cards/<deck>/<card-id>.<hash8>.webp`, and record the average colour.
9. **Write `data/card-images.json`**, one entry per card: `img`, `colour`, `file` (Commons title), `source` (file page link, tracking tags stripped), `author` (plain text), `credit` (the `Attribution` text if any), `licence`, `licenceUrl`, `changes: "cropped and resized"`, `checked` (date), `review: ok | pending | rejected`, `reason`, `hidden: false`.
10. **Make a contact sheet per deck:** an HTML page with every picture, its card label, licence and flags, plus buttons for keep, reject and "try the next candidate". The decisions are saved back into the JSON.

### 6.2 Rules the script applies

- **Allow** only the licences in §2.3, from Commons (`imagerepository = shared`). Local English Wikipedia files go to review, and are rejected if they are free in the US only.
- **Reject automatically:**
  - SVG files (except flags from the flag set);
  - file names or Commons categories that say logo, crest, wordmark, emblem, seal, coat of arms, badge, poster, cover, box art, flyer, record label, title card, screenshot, map, locator, collage, montage or signature;
  - GFDL-only, NC, ND, non-free, or no author;
  - short side under 320 px.
- **Send to review:**
  - `Restrictions` contains `trademarked`, `personality` or `insignia`;
  - Wikidata says human;
  - the card is in a "people" deck;
  - CC0 or "own work" photos of famous people (false licences hide there);
  - landmarks in France, the UAE, Italy or Morocco;
  - anything in an artwork category.
- **Skip outright:** under-18s, Gandhi, Nehru, Shivaji, Prime Ministers, the Olympic rings, and anything Pokémon.

### 6.3 Files and checks in the repo

- **`scripts/build.mjs`** already copies `img/callit/` and `data/callit-photos.json` into the site (line 181). Add `img/cards/` for the starter decks only; the other decks are uploaded to the site, not packed into the app.
- **Add to `test/final.py`**, next to the Call it check:
  - every shipped picture has author, licence, licence link and source;
  - `review` is `ok`;
  - the file exists and is 160 × 160;
  - no file name contains logo, crest or poster;
  - total bytes stay under a set budget.
- **Credits screen and `/credits` page:** made from the same JSON.

### 6.4 How long it takes for 3,738 cards

**Measured.** My survey made 169 Action API requests (lead images twice, plus licences) and 15 Wikidata queries for all 3,738 cards. It used a generic User-Agent with no contact details, which Wikimedia limits to **10 requests a minute**. The main run took 24 minutes, with four retries (three "too many requests", one Wikidata server error). Wikimedia's limits: "10 requests per minute" for requests with nothing but an IP address, and 200 a minute for "unauthenticated bots with a compliant User-Agent" ([Rate limits](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits)). That page was last edited 8 Nov 2026 and says the limits "are new in 2026 and are subject to experimentation and change".

**The pipeline, estimated from that run:**

| Step | Work | Time |
|---|---|---|
| Lead images, free only | 63 batches of 50 | 7–8 min at 10 a minute; about 1 min at 1 a second |
| Licences of the chosen files, plus P18 fallbacks | about 55 batches | 6–7 min; about 1 min |
| Wikidata (P18, P41, P154, human, birth and death dates, home venue) | about 15 queries | 2–3 min |
| Thumbnail downloads (330 or 500 px) | about 2,400 files, about 100 MB | about 20–30 min with 2 at a time. If the 10-a-minute limit also applied to images (the page doesn't say), about 4 hours, left running on its own |
| Crop, resize, encode | about 2,400 files | 1–2 min |
| One-time `wiki` field for the ~650 cards without an article link | The script proposes, a person confirms | 1–2 h, once |
| **Human review on the contact sheets** | About 2 s per picture to accept, about 30 s for the quarter that need a closer look or a swap | **About 4 h for wave 1, plus 2–3 h for wave 2** |

**Be polite to Wikimedia** ([Robot policy](https://wikitech.wikimedia.org/wiki/Robot_policy), [User-Agent policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy)):

- **One API request at a time** (the Action API rule for unauthenticated clients is "concurrency of 1 and below 5 requests per second"), batches of 50, and `maxlag=5`.
- **On a 429, honour `Retry-After`**, or wait at least five seconds.
- **For images:** "Always keep a total concurrency of at most 2", at most 25 Mbps, only standard thumbnail sizes, and prefer thumbnails to originals.
- **The User-Agent** should name the tool and give contact information, "an email address, a website, or a wiki user". Generic agents such as "Python-urllib" are blocked with a 403.
  - My suggestion: the game's public site, e.g. `SkalaCardPictures/1.0 (https://playskala.vercel.app/credits)`. It identifies the tool without putting a personal email address in every request. That is his choice.
  - Without contact details, the script falls back to the 10-a-minute rate above.

### 6.5 Upkeep

- **Before each release,** re-read the licences of every shipped picture: one `extmetadata` pass, about 50 requests. Files deleted on Commons, or relicensed, show up there; replace or hide them.
- **New cards** run through the same script. Only they are looked up and reviewed.
- **Takedown requests:** set `hidden: true`, rebuild, and reply. The card falls back to text.

---

## 7. Not checked

- **The pictures themselves.** I counted and classified by licence, file name and category. Group photos, wrong subjects, blurry or unflattering shots can only be found by looking (§6.4).
- **Real thumbnail sizes from Commons originals.** I re-encoded already-compressed Call it photos; real files will be somewhat bigger (§3.3). The first pipeline run will give exact numbers.
- **Decode speed on a budget phone.** Not measured; test before shipping (§3.6).
- **Whether the 10-a-minute limit also applies to image downloads.** The rate-limit page covers the APIs only (§6.4).
- **Answers from Apple and Deezer** about quiz use. None found in public; ask in writing only if a music mode goes ahead.
- **A lawyer's review**, especially for living Indian stars (§4) and the Emblems Act reading on flags (§2.7).
- **Which decks count as "starter".** The analytics should decide, not me (§3.4).
