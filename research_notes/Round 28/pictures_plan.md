# Pictures on every tile: what is legal, what is achievable (Round 28)

Today 4,142 of 8,226 tiles (50%) have a picture. The 68 categories under 60% hold 4,233 tiles and 902 pictures.
Checked 26 Nov 2026 against Wikidata and the Commons API (read-only, generic client name). Raw results are in the
session scratchpad (`pics28/survey.json`: every tile of the 38 music/film/TV/game/book/sport/brand categories;
`things*.json`: 75 sample tiles). Nothing in the repo was run or changed.

**Estimate: about 70% of all tiles (≈5,800) can get a legal picture that reads at a glance, under today's rules.**
The under-60% categories go from 21% to about 58%. About 75% with his yes to items 1–2 in section 6.

## 1. What matters more than any one category

1. **Most gaps are lookup gaps, not licence gaps.** `pics.py` tries one or two files per tile (the page image, Wikidata
   P18). If that file is a chart, a map, a GFDL-only file or a logo, the tile stays empty. Eight water tiles (Orange,
   Dates, Peanuts...) all got `World_Water_Footprint.png`, a chart. Commons has 1,034 files tagged as showing an orange.
2. **People fail the eye check, not the licence.** The one photo tried had a sponsor logo or a small face. Their Commons
   categories have more (Mitchell Starc 46 files, Pat Cummins 18).
3. **Some shipped "photos" are flags or drawings.** Round-26 categories skip `NOT_A_PHOTO` (`did not in OLD`), so
   **48 of 62 Population and 28 of 57 Area pictures are flags** (`Flag_of_Monaco.svg`). About ten food tiles show
   1880s drawings (Köhler's plants, Millot's plate of birds' eggs).

## 2. Stand-ins, checked on Commons

"Found" = tiles without a picture where a free file turned up. "Achievable" = found, minus repeats, times the eye pass
rate measured in `found.json` against `credits.json` (things 83%, people 76%, companies 47%).

### Music: the performer (Wikidata P175)
| Category | Now | Found | Samples | Achievable |
|---|---|---|---|---|
| songs | 0/93 | 80 | Over the Rainbow: Judy Garland MGM still, PD; Hey Jude: `Beatles_Trenter_1963.jpg` PD | ~65% |
| streams | 0/80 | 69 | Billie Jean: Michael Jackson 1983, PD; Dancing Queen: `ABBA_-_TopPop_1974_5.png` CC BY-SA 3.0 nl | ~60% |
| mvviews | 0/74 | 63 | Take On Me: `A-haVistalegre19.JPG` CC BY-SA 4.0; two Adele tiles share `Adele_2016.jpg` | ~60% |
| albumsales | 0/62 | 59 | Back to Black: Amy Winehouse, CC BY-SA 2.0 fr; Hotel California: Eagles, CC BY-SA 2.0 | ~65% |
| tours | 0/63 | 58 | Eras: Taylor Swift VMAs 2023, CC BY 3.0; Renaissance: Beyoncé 2023, CC BY 2.0 | ~60% |
| eurovision | 0/68 | 64 | Puppet on a String: `Sandie_Shaw_3.jpg` CC BY-SA 3.0 nl; Ne partez pas sans moi: Céline Dion 2012 | ~70% |
| kpopviews | 0/60 | 55 (34 distinct) | Hype Boy: `260611_NewJeans.png` CC BY 4.0; Ddu-Du Ddu-Du: Blackpink, CC BY 3.0 | ~50% |
| kpopdebut | 0/34 | 30 | Tiles ARE the acts: PSY, Super Junior CC BY 2.0, BigBang CC BY 3.0. Just add the category to PEOPLE + GROUPS | ~60% |
| bollywoodviews | 0/60 | 48 | Gerua: Arijit Singh, CC BY 3.0; Tauba Tauba: Karan Aujla, CC BY-SA 4.0; Kesariya: none | ~55% |

Two rules: **no repeats** (one act on several tiles takes the next photo from its Commons category), and **match the
era** in by-year categories (nearest dated photo: Blowin' in the Wind found a 2019 Dylan, which misleads on 1963).

### Film and TV: the lead actor, the presenter, or a famous place
| Category | Now | Found | Samples | Achievable |
|---|---|---|---|---|
| films | 0/84 | 82 | Wizard of Oz: Judy Garland, plus PD trailer stills (no copyright notice); Home Alone: `Home_Alone_House.jpg` CC BY-SA 2.0 | ~70% |
| boxoffice | 0/73 | 71 | Shawshank: Tim Robbins CC BY-SA 2.0; Jaws: Roy Scheider CC BY-SA 2.0; Rocky: none | ~70% |
| bollywoodyears | 0/71 | 70 (47 distinct) | Mother India: Nargis (GODL-India); Sholay: Dharmendra (GODL-India) | ~63% |
| indiabox | 0/68 | 68 (42 distinct) | Baahubali 2: Prabhas CC BY 3.0; KGF: Yash CC BY 3.0 | ~62% |
| tvus | 0/60 | 60 | Jeopardy!: Art Fleming 1970, PD; Star Trek: Nimoy and Shatner 1968, PD | ~75% |
| tvuk | 0/70 | 61 | University Challenge: Bamber Gascoigne CC BY-SA 3.0; Doctor Who: a TARDIS prop, CC BY 2.5 | ~65% |
| tvde | 0/70 | 61 | Tagesschau: the studio, CC BY-SA 2.0 de; Augsburger Puppenkiste: PD photo | ~65% |
| tvepisodes | 0/57 | 39 | Mr. Bean: Rowan Atkinson; Squid Game: Lee Jung-jae; Malgudi Days, Khichdi: none | ~52% |
| novelas | 0/60 | 54 (39 distinct) | O Bem-Amado: Paulo Gracindo 1972, PD; Sônia Braga on two tiles | ~60% |
| telenovelas | 0/60 | 47 | María Mercedes: Thalía CC BY-SA 3.0; Cuna de lobos: none | ~55% |
| kdramas | 0/60 | 31 | Winter Sonata: Bae Yong-joon CC BY-SA 2.0; 1990s dramas: none | ~35% |

Wikidata's cast order is not the billing order (Back to the Future gives Christopher Lloyd, Lilo & Stitch a voice
actor). Take the first "Starring" name in the Wikipedia infobox, the director for animation, and never a Madame
Tussauds figure (E.T. and Forrest Gump came up).

### Books: an illustration from the book, else the author
83 of 84 found, **but 56 are title pages that print the year** (`PrideAndPrejudiceTitlePage.jpg` shows 1813,
Moby-Dick 1851). That is the answer in a by-year category. Use a public-domain illustration from inside the book instead
(Tenniel's Alice, Paget's Holmes, Doré's Quixote), or the author's photograph after ~1840 (Darwin, Melville, Kipling).
Earlier authors exist only as paintings, which his people rule turns down. **~70%.**

### Sport
| Category | Now | Stand-in and samples | Achievable |
|---|---|---|---|
| olympics | 0/71 | P18 of "X at the Olympics": athletes or the team walking in (Norway, Vancouver 2010, CC BY 2.0; Jamaica: Yohan Blake 2012). 61 found | ~70% |
| worldcupgoals | 0/42 | The country's top World Cup scorer, from a list in titles.json (`Miroslav_Klose_2014.jpg` CC BY 3.0), else the team photo (`Brazil_national_team_1970.jpg` PD). The country item has only flags and satellite images | ~80% |
| uclfinals | 0/70 | The final's own P18, 61 found: 1999 United celebration, CC BY-SA 2.0; Ramos and Zidane with the cup, CC BY 3.0. Else the winner's current ground | ~70% |
| f1points / iplruns / iplauction | 58 / 53 / 36% | More files from the person's Commons category | ~83 / 79 / 64% |

### Things, food, places: Commons "depicts" search
| Category | Now | Samples | Achievable |
|---|---|---|---|
| water | 35/68 | Cabbage: `Chou_cabus_blanc_01.jpg` CC BY-SA 3.0; Chickpeas: a bowl, CC BY-SA 4.0 (the old picks were GFDL-only) | ~90% |
| caffeine | 26/50 | A plain glass or cup of the drink. A search on a brand name finds wrong things: Sprite gave a theatre | ~75% |
| duration | 24/66 | Camera flash: Nikon SpeedLight, 9 Quality images; songs: the performer; records: the athlete | ~68% |
| inventions / isro | 55 / 54% | The object in a museum, not its molecule; rockets (GODL-India) | ~83 / 77% |
| islandsid / citieskr | 30 / 57% | Landscapes from the place's category (Wetar: Danau Thiu, CC BY-SA 3.0), never a satellite view | ~80 / 87% |
| followers / ytsubs | 58 / 49% | People: more files; clubs: their ground; NASA: a NASA photo. Channels (T-Series, Cocomelon, WWE, TV networks): none | ~75 / 64% |

### Prices (20 categories, 1,051 tiles, 366 with a picture)
| Kind (685 without a picture) | Tiles | Stand-in, sample | Share |
|---|---|---|---|
| Ticket to a place | 44 | The place: Banff pass, `Moraine_Lake-Banff_NP.JPG` CC BY-SA 4.0 | ~85% |
| Fare, pass, toll | 101 | The vehicle or station, one per system: Tube, A-Stock, CC BY-SA 3.0 | ~55% |
| Products | 264 | The product: iPhone 17 launch photo, CC0; `Birkenstock Arizona.jpg`. Logos fail often | ~45% |
| Stamps, post | 67 | The country's post box, once per category (a stamp prints its own price) | ~20% |
| Fees, passports, subscriptions | 209 | none | ~2% |

**Prices overall ~57%.**

### Brands (10 categories, 618 tiles, 197 with a picture)
Round 27 turned down 327 pictures by eye because the name or logo shows. Under today's rules what is left is a product
with no readable name, found through depicts. Royal Delft: a Rijksmuseum room, CC BY-SA 4.0. Wedgwood: jasperware.
Hermès: `Pink_Birkin_bag.jpg`. Taj Hotels: Gateway of India with the hotel, CC0. Founders (P112) turned up for about 70
tiles. **~40% now, ~80% if a brand's own name may show on its own tile.**

**PD-textlogo, is it safe?** On Commons, PD-textlogo means a logo too simple for copyright (plain lettering or shapes,
judged mostly by US standards). Copyright is fine for a plain wordmark. But the trademark stays, and a logo on a tile in
a game that earns money is what his endorsement rule exists to avoid. Thresholds also differ by country (the UK's has
been lower), and Commons tags are sometimes wrong. And a logo is not a photo: it only repeats the label. **Not recommended.**

## 3. No decent legal picture: cut, redesign, or keep the drawing

- **pokemon (64): nothing legal.** Every Pokémon is a copyrighted character. Commons has fan art tagged CC BY 3.0,
  3D prints, parade balloons (Wikidata's P18 for Pikachu) and cosplay. All are derivative works, whatever the tag says.
  There is no free photo of Satoshi Tajiri.
- **anime (60): nothing decent.** Only some creators' faces, 23 tiles at most: Tezuka 1951 PD, Naoko Takeuchi
  CC BY-SA 4.0. None for Doraemon, Dragon Ball, Shin-chan, One Piece or Naruto. Japan has no freedom of panorama for
  statues.
- **videogames (67), gamesales (50): ~30%, and it reads as the console, not the game.** Screenshots and box art are not
  free. Commons' "CC" Minecraft screenshot is not safe. What is legal: Evan-Amos's PD console photos (117 tiles share
  about 25 consoles), the Pong cabinet (CC BY 2.0), designers (Miyamoto, Notch).
- **Subscriptions and fees in the price categories (~209)**, and **channels in ytsubs and followers (~35)**: leave them
  without a picture on purpose, or move them out.
- **kdramas** stays around 35%.

## 4. Choosing a category's cover photo

Today `scripts/build.mjs` takes the best-known tile with a picture, ties broken by a hash. Quality plays no part. So
Sugar shows Millot's birds' eggs (the bird sense of "egg"), Water a drawing of maize, and Population a flag cropped
square into a red-and-white band.

Rule: of the tiles whose picture passes every check, the best-known one is the cover.
1. **A photograph**: no `.svg`, no `Flag_of`, no drawing, plate, painting, map or chart (by file name and by Commons
   categories such as "Botanical illustrations", "Flags").
2. **No text**: Apple Vision's text finder (already on the Mac for faces) finds none.
3. **The subject fills the frame**: Vision's saliency box covers at least 40% of the square and sits near the centre.
   The file's structured data names only this item (one P180).
4. **Sharp**: original short side at least 1,200 px, and the 320 px crop passes a blur test.
5. **Not a band**: the crop is not two or three flat colours in stripes.
6. **Preferred**: Commons Quality images or Featured pictures. Both work in search: `haswbstatement:P180=Q9141
   incategory:Featured_pictures_on_Wikimedia_Commons` finds 5 of the Taj Mahal.
7. **His eye last**: one sheet of all 135 covers.

Check 1 should also replace the 76 Population and Area flags with landmark or landscape photos.

## 5. Method for `pics.py`

1. **Give each category a kind**: thing/place, person, group, club, company, song, album, tour, film, TV, book, game,
   country team, match, or price (product, place ticket, fare, post, fee).
2. **Find the Wikidata item** (factSource, source, label; non-English wikis too) and check P31 fits the kind: song
   Q7366, album Q482994, film Q11424, TV series Q5398426, literary work Q7725634, video game Q7889.
3. **Step to the stand-in**:
   - song, album, video, stream: P175. Tour: P175, else P710. Indian film song: the film's lead (P1441), else P175.
   - film: the infobox lead; P57 for animation; PD trailer stills for US films before 1964; P915 filming place when it is a landmark.
   - TV: P371 presenter, else the lead or P161, else P170, else the show's own P18 (set, prop, street).
   - book: P18 unless it is a title page, else an illustration from its Commons category, else P50's photograph.
   - Olympic team: P18 of "X at the Olympics". World Cup: titles.json scorer, else the team's P18. Final: own P18, else the winner's current P115.
   - company: P18, else a product from P1056 through depicts; never P154 (the logo).
   - person or group: P18, the page image, then the person's Commons category (P373): "(cropped)" portraits first, dated, at least 600 px.
   - thing or place: P18, the page image, then `haswbstatement:P180=<QID> filetype:bitmap` (Quality images first,
     then files showing only this item, larger first).
4. **Licence**: today's FREE and NOT_FREE checks, GFDL-only out. **Ignore the tag on anything showing a copyrighted
   character, game, poster, cover, toy, mural, cosplay or waxwork**: the 1973 Doraemon logo is tagged CC0.
5. **No hints**: no year or price in view (title pages, front pages, stamps, scoreboards), by file name, caption and Vision text.
6. **No repeats** in a category: the next-best file, nearest in date to the tile.
7. **The existing checks**: adults only, faces, eye sheets, credits, verify.
8. **titles.json**: World Cup scorers, leads Wikidata gets wrong, a price tile's place or vehicle, `null` for fees and subscriptions.

## 6. Needs his yes (each reverses an earlier ruling)

1. Ticket → the place (Round 27 gave tickets none): about +40.
2. A brand's own name may show on its own tile (327 turned down for it): brands ~40% → ~80%.
3. A founder on a brand tile (Fred Perry was turned down as "a person, not the company's building or product").
4. Consoles on game tiles.
5. A whole flag, never cut, as the last fallback on Olympic and World Cup tiles.

Not checked: eye pass rates for performers, actors and teams are assumed equal to the 76% measured on people. Prices
and brands are estimated by kind, not tile by tile.
