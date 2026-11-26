# Round 28: price decks, group E (India, Indonesia, South Korea)

I rebuilt three price decks so every tile is a physical thing or a place that can be photographed. All three pass
`node scripts/check-decks.mjs decks/<file> --facts`. I edited only `decks/pricein.json`, `decks/pricesid.json` and
`decks/priceskr.json`. I did not touch `decks/index.json`, `src/`, `test/`, `i18n/`, `data/`, `pics/`, `dist/` or `site/`,
and I ran no build, no tests and no git command that changes anything.

| Deck | File | Tiles | Kept | Removed | Added | Rated 1 / 2 / 3 | Range |
|---|---|---|---|---|---|---|---|
| Price in India | `pricein.json` | 55 | 4 | 50 | 51 | 25 / 17 / 13 | ₹5 to ₹10.33 crore |
| Prices in Indonesia | `pricesid.json` | 55 | 16 | 35 | 39 | 22 / 19 / 14 | Rp2,800 to Rp2,925,000,000 |
| Prices in South Korea | `priceskr.json` | 55 | 21 | 39 | 34 | 24 / 17 / 14 | ₩910 to ₩247,300,000 |

- **Kept tiles are byte-for-byte the same objects**, with the same id and fields. The only header change is `scope`.
- **New ids** are `<deck>-r28-1`, `-2`, ... No removed id is reused.
- **New tiles** carry `calc`, and each `fact` has a `factSource`. Facts are checked against the factSource page
  (English Wikipedia, except one maker's page for Compass).
- **Regional ratings (`kr`)** use each deck's existing key set. No tile rated 3 at home is rated 1 elsewhere, so
  `notHere` hides no tile from its own country. I checked this with `src/engine.js`.
- **Value spacing:** no two tiles show the same formatted value. Two pairs are close (see "Decisions for you", item 3).
- **Ratings:** about 45 / 31 / 25 per deck. The kept tiles were mostly rated 1 and I could not change them, so I rated
  the new ones a little strictly to get near the 40 / 30 / 30 aim.

## How the prices were checked

- **Search budget.** Two research helpers gathered India and Indonesia candidates. They read each page with WebFetch
  and quoted the price text. I re-read a sample myself: Delhi petrol, Delhi LPG and Sayurbox's Indomie all matched.
  Partway through, this turn's 200-search budget (shared by every helper) ran out. After that, all work was direct page
  fetches of known addresses, plus the stores' own product search (CU) and Wikipedia's API to check article titles.
- **Korea** was sourced by me from four kinds of page:
  - CU convenience-store product pages (`cu.bgfretail.com/product/view.do?...&gdIdx=N`), each read for its price.
  - Seoul city's official price survey for November 2026 (`sftc.seoul.go.kr`, link fixed to year 2026, month 11).
  - The palace authority's fee table (`royal.khs.go.kr`).
  - Makers' own pages (Apple, Nike, Chevrolet, Renault, Genesis, Porsche, Gentle Monster, Aqua Planet).
- **Big Mac.** The Big Mac tile in each deck is The Economist's July 2026 local price from the MIT-licensed
  `big-mac-raw-index.csv`, as in the `bigmac` deck. India's figure is the Chicken Maharaja Mac, the index's stand-in.

## Decisions for you

1. **India's 25 build-cost tiles are gone.** They covered stadiums, Chandrayaan, Atal Setu, expressways, metros and
   the bullet train. They are build costs, not prices of things people buy, and their crore-scale values dwarfed
   everything else. They are still in git (pricein-30 to -54). If you want them, they would make their own deck,
   "What it cost to build", with `format.kind: "crore"`, like `isro`.
2. **Gold is left out of both India and Indonesia** because its price changes every day. Indians and Indonesians do
   argue about it, and I have sourced prices ready:
   - India: 10 g of 24-carat gold in Delhi, ₹1,24,950 on 27 Nov 2026 (goodreturns.in).
   - Indonesia: a 1 g Antam bar, Rp2,501,000 on 26 Nov 2026 (detik.com).
   Say if you want them in, accepting that they go stale.
3. **Two close pairs are kept:**
   - Indomie Rp3,400 and the TransJakarta fare Rp3,500 (2.9% apart).
   - Honda BeAT Rp19,380,000 and iPhone 17 Rp19,999,000 (3.1% apart).
   Indomie and the BeAT are the most Indonesian things in the deck, so I kept them over moving either one.
4. **Iconic things I could not source** before the search budget ran out:
   - India: Cadbury Dairy Milk, a Team India cricket shirt, a PlayStation (Sony India's store lists no console), and a
     coffee or pizza chain.
   - Korea: a Samsung Galaxy phone (Samsung's page shows only discounted prices), Mercedes, BMW and Tesla (all block
     fetching), Lotte World and Everland (bot wall), KTX fares, and Starbucks (site down for maintenance).
   - Indonesia: Kopi Kenangan, Starbucks or another coffee chain, the Whoosh train, and the airport train.
   Another session with search could swap some of these in for weaker tiles: Tic Tac, Solar diesel, Roma Kelapa,
   sesame oil, doenjang.
5. **Kept tiles still say "cheapest version"** in their detail lines. This applies to the Korean Apple and car tiles
   and to Indonesia's Ayla and NMAX. The brief said to keep fitting tiles exactly, so I left the wording. It describes
   the trim, not the price, but it breaks the new rule against "cheap" in details. One word each would fix it if you
   want.

## What integrating them needs (outside my brief)

- **Translations.** About 124 new tile ids need translating, and the three `scope` lines changed too: run
  `node scripts/i18n-todo.mjs --heads pricein,pricesid,priceskr`.
- **Pictures.** The JSON block at the end gives the picture tool a Wikipedia title for every tile id.


## Price in India (`pricein`)

Scope is now "Prices in India, November 2026". Every other header field is unchanged.

**Kept (4), unchanged:** Kochi Water Metro, shortest trip (pricein-2), Taj Mahal ticket, Indian visitor (pricein-3), AirPods Pro 3 (pricein-25), iPhone 17 (pricein-26).

**Removed (50):**

- 1: a fee to stand on a platform, not a thing.
- 4, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 20, 22, 23, 24: subscriptions and software plans (Spotify, Netflix, Apple Music, iCloud+, Microsoft 365): nothing to photograph.
- 5, 6: Aadhaar update fees.
- 14, 19: other ticket tiers of the Taj Mahal; the Indian visitor's ticket (pricein-3) stays.
- 21: FASTag annual pass: a toll pass, not a thing.
- 27, 28, 29: more iPhones (17 with 512 GB, Air, Air 1 TB); one iPhone stays (pricein-26).
- 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54: build costs of trains, stadiums, Moon missions, bridges, expressways and metros (Vande Bharat trainset to the bullet train). They are not prices of things anyone buys, and at up to ₹1.98 lakh crore they made the rest of the list trivial. Decision for you below.

**Added (51):**

| id | Tile | Price | Known | Source |
|---|---|---|---|---|
| r28-1 | Parle-G biscuits | ₹5 | 1 | outlookbusiness.com |
| r28-2 | BEST bus, Mumbai | ₹10 | 3 | freepressjournal.in |
| r28-3 | Maggi noodles | ₹15 | 1 | angelone.in |
| r28-4 | Tic Tac mints | ₹18 | 3 | ferrero.com |
| r28-5 | Mumbai auto-rickshaw | ₹27 | 2 | freepressjournal.in |
| r28-6 | Mumbai kaali-peeli taxi | ₹33 | 2 | freepressjournal.in |
| r28-7 | Red Fort | ₹35 | 1 | nativeplanet.com |
| r28-8 | Thums Up | ₹40 | 1 | hyperpure.com |
| r28-9 | Kinder Joy | ₹45 | 1 | ferrero.com |
| r28-10 | Amul Butter | ₹58 | 1 | freepressjournal.in |
| r28-11 | Delhi Metro, longest ride | ₹64 | 1 | outlookindia.com |
| r28-12 | Lux soap, pack of four | ₹85 | 2 | upstox.com |
| r28-13 | Namma Metro, longest ride | ₹90 | 3 | goodreturns.in |
| r28-14 | Amul Paneer | ₹95 | 1 | hdfcsky.com |
| r28-15 | Petrol in Delhi | ₹102.12 | 1 | businesstoday.in |
| r28-16 | Horlicks, chocolate | ₹110 | 2 | upstox.com |
| r28-17 | Red Bull | ₹125 | 2 | 1mg.com |
| r28-18 | Vicks VapoRub | ₹186 | 1 | assets.ctfassets.net |
| r28-19 | Amber Fort | ₹200 | 2 | pinkcitypost.com |
| r28-20 | Namo Bharat, Delhi to Meerut | ₹210 | 3 | news24online.com |
| r28-21 | Chicken Maharaja Mac | ₹236.25 | 1 | github.com |
| r28-22 | Statue of Unity | ₹380 | 2 | theunitytourism.com |
| r28-23 | Nutella | ₹399 | 3 | hdfcsky.com |
| r28-24 | Dabur Chyawanprash | ₹440 | 1 | hdfcsky.com |
| r28-25 | Ferrero Rocher, box of 16 | ₹539 | 2 | ferrero.com |
| r28-26 | Amul Ghee | ₹610 | 1 | dailyexcelsior.com |
| r28-27 | Vande Bharat to Srinagar | ₹715 | 2 | onmanorama.com |
| r28-28 | Indane LPG cylinder | ₹942 | 1 | goodreturns.in |
| r28-29 | Ramoji Film City | ₹1,550 | 2 | booking.ramojifilmcity.com |
| r28-30 | Imagicaa | ₹1,699 | 3 | imagicaaworld.com |
| r28-31 | Nike Air Force 1 | ₹7,495 | 3 | nike.in |
| r28-32 | HMT Pilot watch | ₹18,499 | 3 | hmtwatches.in |
| r28-33 | iPad | ₹49,900 | 2 | apple.com |
| r28-34 | TVS Jupiter | ₹73,400 | 2 | autocarindia.com |
| r28-35 | Hero Splendor Plus | ₹78,912 | 1 | autocarindia.com |
| r28-36 | Bajaj Pulsar | ₹1.15233 lakh | 1 | autocarindia.com |
| r28-37 | Royal Enfield Classic | ₹1.87434 lakh | 1 | autocarindia.com |
| r28-38 | KTM Duke | ₹2.84 lakh | 3 | autocarindia.com |
| r28-39 | Maruti Suzuki Alto K10 | ₹3.7 lakh | 1 | autocarindia.com |
| r28-40 | Tata Nexon | ₹7.4 lakh | 1 | autocarindia.com |
| r28-41 | Mahindra Thar | ₹10.32 lakh | 1 | autocarindia.com |
| r28-42 | Hyundai Creta | ₹10.91 lakh | 1 | autocarindia.com |
| r28-43 | Honda City | ₹12.08 lakh | 2 | autocarindia.com |
| r28-44 | Suzuki Hayabusa | ₹18.99 lakh | 2 | autocarindia.com |
| r28-45 | Toyota Fortuner | ₹35.11 lakh | 1 | autocarindia.com |
| r28-46 | Audi Q7 | ₹87.17 lakh | 3 | autocarindia.com |
| r28-47 | BMW X7 | ₹1.32 crore | 3 | autocarindia.com |
| r28-48 | Mercedes-Benz S-Class | ₹2.2 crore | 2 | autocarindia.com |
| r28-49 | Range Rover | ₹2.4 crore | 2 | autocarindia.com |
| r28-50 | Lamborghini Urus | ₹4.57 crore | 2 | autocarindia.com |
| r28-51 | Rolls-Royce Cullinan | ₹10.33 crore | 3 | autocarindia.com |

## Prices in Indonesia (`pricesid`)

Scope is now "Prices in Indonesia, November 2026". Every other header field is unchanged.

**Kept (16), unchanged:** KRL commuter train, short trip (pricesid-2), TransJakarta bus fare (pricesid-3), Ragunan Zoo ticket (pricesid-4), LRT Jakarta ride (pricesid-5), Medium rice, price cap (pricesid-9), MRT Jakarta, longest trip (pricesid-10), MinyaKita cooking oil (pricesid-11), LRT Jabodebek, longest trip (pricesid-12), Monas ticket to the top (pricesid-13), Bluebird taxi, minimum fare (pricesid-14), National Museum ticket (pricesid-17), Mount Bromo entry, weekend (pricesid-20), iPhone 17 (pricesid-35), Yamaha NMAX (pricesid-38), Daihatsu Ayla (pricesid-40), Suzuki Jimny (pricesid-50).

**Removed (35):**

- 1: TransJakarta early-bird fare: a tier of the kept TransJakarta fare (pricesid-3).
- 6: car parking at Ragunan: a fee.
- 7: Monas lower levels: a tier of the kept Monas ticket (pricesid-13).
- 8: meterai: a duty stamp.
- 15, 18, 19: Spotify and Netflix subscriptions.
- 16: ImersifA room: an add-on ticket inside the kept National Museum (pricesid-17).
- 21, 22: driving licences.
- 23: Bali tourist levy: a tax.
- 24: Bromo foreigner ticket: a tier of the kept Bromo ticket (pricesid-20).
- 25, 26, 27, 28: passports and passport fees.
- 29, 30, 31: electricity per kWh: nothing to photograph.
- 32, 33, 36: more iPhones (14, 17e, 18 Pro); the iPhone 17 (pricesid-35) stays.
- 34, 37, 39, 49: more Yamahas (Mio, Aerox, XMAX, TMAX); one per maker, the NMAX (pricesid-38) stays.
- 41, 43, 44, 46: more Daihatsus (Gran Max, Rocky, Xenia, Terios); the Ayla (pricesid-40) stays.
- 42, 45, 47, 48, 51: more Suzukis (S-Presso, Ertiga, XL7, Grand Vitara, e Vitara); the Jimny (pricesid-50) stays.

**Added (39):**

| id | Tile | Price | Known | Source |
|---|---|---|---|---|
| r28-1 | Le Minerale water | Rp2,800 | 1 | sayurbox.com |
| r28-2 | Indomie Mi Goreng | Rp3,400 | 1 | sayurbox.com |
| r28-3 | Teh Kotak | Rp4,400 | 2 | sayurbox.com |
| r28-4 | Pop Mie | Rp5,600 | 1 | sayurbox.com |
| r28-5 | Solar diesel | Rp6,800 | 3 | cnbcindonesia.com |
| r28-6 | Pocari Sweat | Rp7,300 | 2 | sayurbox.com |
| r28-7 | Oreo | Rp9,600 | 2 | sayurbox.com |
| r28-8 | Pertalite petrol | Rp10,000 | 1 | cnbcindonesia.com |
| r28-9 | Bear Brand milk | Rp11,500 | 1 | sayurbox.com |
| r28-10 | SariWangi tea | Rp11,900 | 2 | sayurbox.com |
| r28-11 | Roma Kelapa biscuits | Rp14,500 | 3 | sayurbox.com |
| r28-12 | Sari Roti white bread | Rp18,500 | 1 | sayurbox.com |
| r28-13 | Ultra Milk | Rp21,000 | 1 | sayurbox.com |
| r28-14 | Tanah Lot | Rp30,000 | 1 | tanahlot.id |
| r28-15 | McDonald's Big Mac | Rp43,000 | 1 | github.com |
| r28-16 | Dancow milk powder | Rp62,000 | 2 | sayurbox.com |
| r28-17 | Milo | Rp85,900 | 2 | sayurbox.com |
| r28-18 | Jatim Park 1 | Rp115,000 | 3 | travel.kompas.com |
| r28-19 | Ubud Monkey Forest | Rp130,000 | 3 | monkeyforestubud.com |
| r28-20 | Taman Safari Bogor | Rp230,000 | 2 | travel.kompas.com |
| r28-21 | Dufan | Rp275,000 | 1 | ancol.com |
| r28-22 | Compass sneakers | Rp408,000 | 3 | sepatucompass.com |
| r28-23 | Timnas Indonesia shirt | Rp749,000 | 2 | bola.kompas.com |
| r28-24 | Converse Chuck Taylor | Rp899,000 | 3 | converse.id |
| r28-25 | Redmi Note 15 | Rp2,599,000 | 2 | inet.detik.com |
| r28-26 | Samsung Galaxy A57 | Rp8,499,000 | 3 | gizmologi.id |
| r28-27 | PlayStation 5 | Rp9,999,000 | 3 | inet.detik.com |
| r28-28 | Samsung Galaxy S26 | Rp16,499,000 | 2 | inet.detik.com |
| r28-29 | Honda BeAT | Rp19,380,000 | 1 | astra-honda.com |
| r28-30 | Kawasaki Ninja | Rp70,200,000 | 2 | kawasaki-motor.co.id |
| r28-31 | Royal Enfield Classic | Rp117,900,000 | 3 | royalenfield.com |
| r28-32 | Honda Brio | Rp170,400,000 | 2 | moladin.com |
| r28-33 | BYD Atto 1 | Rp199,000,000 | 3 | moladin.com |
| r28-34 | Wuling Air ev | Rp214,000,000 | 3 | otomotif.kompas.com |
| r28-35 | Toyota Avanza | Rp244,200,000 | 1 | moladin.com |
| r28-36 | Mitsubishi Xpander | Rp274,500,000 | 2 | moladin.com |
| r28-37 | Hyundai Ioniq 5 | Rp809,000,000 | 3 | hyundai.com |
| r28-38 | Mazda MX-5 RF | Rp965,500,000 | 3 | mazda.co.id |
| r28-39 | Mercedes-Benz S-Class | Rp2,925,000,000 | 3 | mercedes-benz.co.id |

## Prices in South Korea (`priceskr`)

Scope is now "Prices in South Korea, November 2026". Every other header field is unchanged.

**Kept (21), unchanged:** Ddareungi bike, one hour (priceskr-3), Seoul city bus fare (priceskr-5), Seoul subway fare (priceskr-6), Saeukkang (priceskr-7), Shin Ramyun, five-pack (priceskr-11), Seoul taxi, starting fare (priceskr-12), Haeundae beach train (priceskr-17), Seoraksan cable car (priceskr-23), Kyochon fried chicken (priceskr-26), N Seoul Tower observatory (priceskr-28), SEA LIFE Coex Aquarium (priceskr-30), Korean Folk Village (priceskr-31), Haeundae Sky Capsule (priceskr-32), Korea home football shirt (priceskr-35), AirPods 5 (priceskr-36), Apple Watch Series 12 (priceskr-38), iPad (priceskr-39), iPhone 17 (priceskr-42), MacBook Air (priceskr-45), Hyundai Avante (priceskr-50), Kia Sportage (priceskr-53).

**Removed (39):**

- 1, 2, 4, 8: postage, stamps and postal fees.
- 9, 10: late-night and red express bus fares: tiers of the kept city bus fare (priceskr-5).
- 13: Naver Plus: a membership.
- 14: Chapagetti five-pack: a second Nongshim noodle five-pack next to Shin Ramyun (priceskr-11), and within 1.6% of the new Big Mac.
- 15, 18, 19, 21, 25: music subscriptions (Spotify, Melon, Apple Music).
- 16: deluxe taxi: a tier of the kept taxi fare (priceskr-12).
- 20, 44: minimum wage: not a thing.
- 22, 24: Han Kang's books: the only picture would be a copyrighted cover.
- 27: Kyochon Honey Combo: a second Kyochon tile; Kyochon fried chicken (priceskr-26) stays.
- 29, 34: Ddareungi year pass and subway monthly pass: passes, and tiers of kept fares.
- 33: passport.
- 37, 41: Apple Watch SE 3 and Ultra 4: same line as the kept Series 12 (priceskr-38).
- 40, 43, 46: iPhone 17e, Air and Duo: one iPhone stays (priceskr-42).
- 47, 48, 49, 51, 52, 55, 56, 60: more Kias (Morning, Ray, Bongo, Seltos, K5, Sorento, Carnival, K9); one per maker, the Sportage (priceskr-53) stays. I picked the Sportage over the Carnival because the Carnival sits 2.9% from the new Renault Grand Koleos.
- 54, 57, 58, 59: more Hyundais (Tucson, Grandeur, Palisade, Ioniq 5); the Avante (priceskr-50) stays.

**Added (34):**

| id | Tile | Price | Known | Source |
|---|---|---|---|---|
| r28-1 | Sweet persimmon | ₩910 | 3 | sftc.seoul.go.kr |
| r28-2 | Jeju Samdasoo water | ₩1,100 | 2 | cu.bgfretail.com |
| r28-3 | Triangle gimbap | ₩1,200 | 2 | cu.bgfretail.com |
| r28-4 | Buldak ramen | ₩1,250 | 1 | cu.bgfretail.com |
| r28-5 | Banana milk | ₩1,800 | 1 | cu.bgfretail.com |
| r28-6 | Pepero | ₩2,000 | 1 | cu.bgfretail.com |
| r28-7 | Chilsung Cider | ₩2,100 | 2 | cu.bgfretail.com |
| r28-8 | Milkis | ₩2,400 | 2 | cu.bgfretail.com |
| r28-9 | Gyeongbokgung Palace | ₩3,000 | 1 | royal.khs.go.kr |
| r28-10 | Napa cabbage | ₩3,440 | 2 | sftc.seoul.go.kr |
| r28-11 | Dongwon tuna | ₩3,600 | 2 | cu.bgfretail.com |
| r28-12 | Eggs, pack of ten | ₩3,988 | 2 | sftc.seoul.go.kr |
| r28-13 | Changdeokgung Secret Garden | ₩5,000 | 3 | royal.khs.go.kr |
| r28-14 | Choco Pie, box of 12 | ₩5,400 | 1 | cu.bgfretail.com |
| r28-15 | McDonald's Big Mac | ₩5,700 | 1 | github.com |
| r28-16 | Seasoned gim, 16 packs | ₩6,165 | 3 | sftc.seoul.go.kr |
| r28-17 | Spam | ₩6,900 | 2 | cu.bgfretail.com |
| r28-18 | Doenjang, 1 kg | ₩8,764 | 3 | sftc.seoul.go.kr |
| r28-19 | Shine Muscat grapes, 2 kg | ₩11,400 | 3 | sftc.seoul.go.kr |
| r28-20 | Sesame oil | ₩11,854 | 3 | sftc.seoul.go.kr |
| r28-21 | Hanwoo beef | ₩12,875 | 2 | sftc.seoul.go.kr |
| r28-22 | Strawberries | ₩15,352 | 2 | sftc.seoul.go.kr |
| r28-23 | Bibigo kimchi | ₩17,500 | 3 | cu.bgfretail.com |
| r28-24 | Watermelon | ₩19,822 | 2 | sftc.seoul.go.kr |
| r28-25 | Hairtail fish | ₩22,073 | 3 | sftc.seoul.go.kr |
| r28-26 | Aqua Planet Jeju | ₩45,500 | 3 | aquaplanet.co.kr |
| r28-27 | Rice, 10 kg bag | ₩57,326 | 2 | sftc.seoul.go.kr |
| r28-28 | Nike Air Force 1 | ₩149,000 | 2 | nike.com |
| r28-29 | Gentle Monster sunglasses | ₩360,000 | 3 | gentlemonster.com |
| r28-30 | Apple Vision Pro | ₩5,790,000 | 3 | apple.com |
| r28-31 | Chevrolet Trax | ₩21,990,000 | 3 | chevrolet.co.kr |
| r28-32 | Renault Grand Koleos | ₩35,810,000 | 3 | renault.co.kr |
| r28-33 | Genesis G80 | ₩60,630,000 | 2 | genesis.com |
| r28-34 | Porsche Carrera | ₩247,300,000 | 3 | porsche.com |

## Prices I'm unsure of

**India**
- **Red Fort ₹35:** from a travel portal (nativeplanet.com, Sep 2025), because the ASI site was unreachable. It is the
  online price; cash at the gate may cost more.
- **Statue of Unity ₹380:** from a private booking guide (theunitytourism.com, Jan 2026), because the official ticket
  site wouldn't load.
- **Thums Up ₹40:** the MRP per bottle on a Zomato Hyperpure wholesale listing, which is undated.
- **Red Bull ₹125:** the MRP on a Tata 1mg listing, which is undated.
- **BEST bus ₹10:** the May 2025 fare. No 2026 change was found, but the search for one was cut short.
- **Namma Metro ₹90:** the maximum fare from Feb 2025. A Feb 2026 report says the rise to ₹95 is on hold.
- **Petrol ₹102.12 and LPG ₹942:** both late November 2026. The government revises them from time to time.
- **Packaged goods:** Amul, Nestlé, HUL, Ferrero, P&G and Dabur MRPs are the new prices set at the 22 Sep 2025 GST
  cut. I found no 2026 re-check.
- **Chicken Maharaja Mac ₹236.25:** The Economist's figure. It shows as ₹236.
- **Vande Bharat ₹715:** the launch fare for the chair car from Katra to Srinagar, June 2025.

**Indonesia**
- **Groceries:** all from one Jakarta online grocer, Sayurbox, whose pages are live listings with no date. These are
  Le Minerale, Indomie, Teh Kotak, Pop Mie, Pocari Sweat, Oreo, Bear Brand, SariWangi, Roma, Sari Roti, Ultra Milk,
  Dancow and Milo. Indomaret and Alfamart prices may differ slightly.
- **Pocari Sweat:** the page shows one price for three sizes. The helper took it as the 350 ml bottle.
- **Timnas shirt Rp749,000:** the lowest price in Kelme's range. The article doesn't say which version it is.
- **Wuling Air ev:** published rounded, as "Rp 214 juta".
- **Dufan:** the "from" price on Ancol's site.
- **Phones:** the Galaxy S26 is the Feb 2026 launch price and the A57 an Oct 2026 report. The Redmi Note 15 is its
  launch price; one outlet said Rp2,499,000.
- **Pages WebFetch couldn't open:** kompas.com refused WebFetch, so the helper read the Jatim Park, Taman Safari,
  jersey and Wuling pages with a direct fetch.
- **Honda BeAT:** read from the official page's embedded product data, and matched by a dealer list.
- **Mercedes, Mazda and Royal Enfield:** their pages say "from" but give no region or OTR basis.

**South Korea**
- **Seoul survey prices:** these are city averages across markets and supermarkets for November 2026, and they move
  every month. They cover persimmon, cabbage, eggs, Shine Muscat, hanwoo, strawberries, watermelon, hairtail, rice,
  gim, doenjang and sesame oil.
- **Shop prices:** the CU prices are one chain's. Saeukkang is 1,600 at CU; the kept tile says 1,650 from Nongshim's
  own shop.
- **Gentle Monster ₩360,000:** the Gamot 02 frame (가못 02). Other frames run ₩330,000 to ₩400,000. WebFetch got a 403;
  the page reads fine with a direct fetch and in a browser.
- **Porsche:** Porsche Korea lists no base Carrera. The cheapest 911 shown is the Carrera GTS. The label reads
  "Porsche Carrera" because a label may not contain "911".

## Wikipedia titles for the picture tool

Every tile id in the three decks, kept and new. Stand-ins are used where the thing has no article of its own:

- Teh Kotak → Jasmine tea
- Pop Mie → Indofood
- Sari Roti → White bread
- Ultra Milk → Ultra-high-temperature processing
- Dancow → Powdered milk
- Compass → Sneakers
- Roma Kelapa → Mayora Indah
- MinyaKita → Cooking oil
- Honda BeAT → Astra Honda Motor
- Seoul taxi → Hyundai Sonata
- Haeundae beach train and Sky Capsule → Haeundae Beach
- Chicken Maharaja Mac → Big Mac
- Indane cylinder → Liquefied petroleum gas

All titles were checked to exist with Wikipedia's API.

```json
{
 "pricein": {
  "pricein-r28-1": "Parle-G",
  "pricein-r28-2": "Brihanmumbai Electric Supply and Transport",
  "pricein-r28-3": "Maggi",
  "pricein-r28-4": "Tic Tac",
  "pricein-2": "Kochi Water Metro",
  "pricein-r28-5": "Auto rickshaw",
  "pricein-r28-6": "Premier Padmini",
  "pricein-r28-7": "Red Fort",
  "pricein-r28-8": "Thums Up",
  "pricein-r28-9": "Kinder Joy",
  "pricein-3": "Taj Mahal",
  "pricein-r28-10": "Amul",
  "pricein-r28-11": "Delhi Metro",
  "pricein-r28-12": "Lux (soap)",
  "pricein-r28-13": "Namma Metro",
  "pricein-r28-14": "Paneer",
  "pricein-r28-15": "Gasoline",
  "pricein-r28-16": "Horlicks",
  "pricein-r28-17": "Red Bull",
  "pricein-r28-18": "Vicks VapoRub",
  "pricein-r28-19": "Amber Fort",
  "pricein-r28-20": "Delhi–Meerut Regional Rapid Transit System",
  "pricein-r28-21": "Big Mac",
  "pricein-r28-22": "Statue of Unity",
  "pricein-r28-23": "Nutella",
  "pricein-r28-24": "Chyavanprash",
  "pricein-r28-25": "Ferrero Rocher",
  "pricein-r28-26": "Ghee",
  "pricein-r28-27": "Vande Bharat Express",
  "pricein-r28-28": "Liquefied petroleum gas",
  "pricein-r28-29": "Ramoji Film City",
  "pricein-r28-30": "Imagicaa",
  "pricein-r28-31": "Nike Air Force",
  "pricein-r28-32": "HMT Limited",
  "pricein-25": "AirPods Pro",
  "pricein-r28-33": "IPad (11th generation)",
  "pricein-r28-34": "TVS Jupiter",
  "pricein-r28-35": "Splendor (motorcycle)",
  "pricein-26": "IPhone 17",
  "pricein-r28-36": "Bajaj Pulsar",
  "pricein-r28-37": "Royal Enfield Classic",
  "pricein-r28-38": "KTM 390 series",
  "pricein-r28-39": "Maruti Suzuki Alto",
  "pricein-r28-40": "Tata Nexon",
  "pricein-r28-41": "Mahindra Thar",
  "pricein-r28-42": "Hyundai Creta",
  "pricein-r28-43": "Honda City",
  "pricein-r28-44": "Suzuki Hayabusa",
  "pricein-r28-45": "Toyota Fortuner",
  "pricein-r28-46": "Audi Q7",
  "pricein-r28-47": "BMW X7",
  "pricein-r28-48": "Mercedes-Benz S-Class",
  "pricein-r28-49": "Range Rover",
  "pricein-r28-50": "Lamborghini Urus",
  "pricein-r28-51": "Rolls-Royce Cullinan"
 },
 "pricesid": {
  "pricesid-r28-1": "Le Minerale",
  "pricesid-2": "KRL Commuterline",
  "pricesid-r28-2": "Indomie",
  "pricesid-3": "Transjakarta",
  "pricesid-4": "Ragunan Zoo",
  "pricesid-r28-3": "Jasmine tea",
  "pricesid-5": "Jakarta LRT",
  "pricesid-r28-4": "Indofood",
  "pricesid-r28-5": "Diesel fuel",
  "pricesid-r28-6": "Pocari Sweat",
  "pricesid-r28-7": "Oreo",
  "pricesid-r28-8": "Pertamina",
  "pricesid-r28-9": "Nestlé Bear Brand",
  "pricesid-r28-10": "Sariwangi",
  "pricesid-9": "Rice",
  "pricesid-10": "Jakarta MRT",
  "pricesid-r28-11": "Mayora Indah",
  "pricesid-11": "Cooking oil",
  "pricesid-r28-12": "White bread",
  "pricesid-12": "Jabodebek LRT",
  "pricesid-r28-13": "Ultra-high-temperature processing",
  "pricesid-13": "National Monument (Indonesia)",
  "pricesid-14": "Bluebird Group",
  "pricesid-r28-14": "Tanah Lot",
  "pricesid-r28-15": "Big Mac",
  "pricesid-17": "National Museum of Indonesia",
  "pricesid-r28-16": "Powdered milk",
  "pricesid-20": "Mount Bromo",
  "pricesid-r28-17": "Milo (drink)",
  "pricesid-r28-18": "Jawa Timur Park",
  "pricesid-r28-19": "Ubud Monkey Forest",
  "pricesid-r28-20": "Taman Safari",
  "pricesid-r28-21": "Ancol Dreamland",
  "pricesid-r28-22": "Sneakers",
  "pricesid-r28-23": "Indonesia national football team",
  "pricesid-r28-24": "Chuck Taylor All-Stars",
  "pricesid-r28-25": "Redmi",
  "pricesid-r28-26": "Samsung Galaxy A57 5G",
  "pricesid-r28-27": "PlayStation 5",
  "pricesid-r28-28": "Samsung Galaxy S26",
  "pricesid-r28-29": "Astra Honda Motor",
  "pricesid-35": "IPhone 17",
  "pricesid-38": "Yamaha NMAX",
  "pricesid-r28-30": "Kawasaki Ninja 250R",
  "pricesid-r28-31": "Royal Enfield Classic",
  "pricesid-40": "Daihatsu Ayla",
  "pricesid-r28-32": "Honda Brio",
  "pricesid-r28-33": "BYD Seagull",
  "pricesid-r28-34": "Wuling Air EV",
  "pricesid-r28-35": "Toyota Avanza",
  "pricesid-r28-36": "Mitsubishi Xpander",
  "pricesid-50": "Suzuki Jimny",
  "pricesid-r28-37": "Hyundai Ioniq 5",
  "pricesid-r28-38": "Mazda MX-5",
  "pricesid-r28-39": "Mercedes-Benz S-Class"
 },
 "priceskr": {
  "priceskr-r28-1": "Diospyros kaki",
  "priceskr-3": "Ddareungi",
  "priceskr-r28-2": "Jeju Samdasoo",
  "priceskr-r28-3": "Gimbap",
  "priceskr-r28-4": "Samyang Foods",
  "priceskr-5": "Buses in Seoul",
  "priceskr-6": "Seoul Metropolitan Subway",
  "priceskr-7": "Saeukkang",
  "priceskr-r28-5": "Banana milk",
  "priceskr-r28-6": "Pepero",
  "priceskr-r28-7": "Lotte Chilsung",
  "priceskr-r28-8": "Milkis",
  "priceskr-r28-9": "Gyeongbokgung",
  "priceskr-r28-10": "Napa cabbage",
  "priceskr-r28-11": "Dongwon Industries",
  "priceskr-r28-12": "Eggs as food",
  "priceskr-11": "Shin Ramyun",
  "priceskr-12": "Hyundai Sonata",
  "priceskr-r28-13": "Changdeokgung",
  "priceskr-r28-14": "Choco pie",
  "priceskr-r28-15": "Big Mac",
  "priceskr-r28-16": "Gim (food)",
  "priceskr-r28-17": "Spam (food)",
  "priceskr-17": "Haeundae Beach",
  "priceskr-r28-18": "Doenjang",
  "priceskr-r28-19": "Shine Muscat",
  "priceskr-r28-20": "Sesame oil",
  "priceskr-r28-21": "Hanwoo",
  "priceskr-r28-22": "Strawberry",
  "priceskr-23": "Seoraksan",
  "priceskr-r28-23": "Kimchi",
  "priceskr-r28-24": "Watermelon",
  "priceskr-26": "Kyochon",
  "priceskr-r28-25": "Largehead hairtail",
  "priceskr-28": "Namsan Seoul Tower",
  "priceskr-30": "COEX Aquarium",
  "priceskr-31": "Korean Folk Village",
  "priceskr-32": "Haeundae Beach",
  "priceskr-r28-26": "Aqua Planet Jeju",
  "priceskr-r28-27": "Rice",
  "priceskr-35": "South Korea national football team",
  "priceskr-r28-28": "Nike Air Force",
  "priceskr-36": "AirPods",
  "priceskr-r28-29": "Gentle Monster",
  "priceskr-38": "Apple Watch",
  "priceskr-39": "IPad",
  "priceskr-42": "IPhone 17",
  "priceskr-45": "MacBook Air",
  "priceskr-r28-30": "Apple Vision Pro",
  "priceskr-r28-31": "Chevrolet Trax",
  "priceskr-50": "Hyundai Elantra",
  "priceskr-53": "Kia Sportage",
  "priceskr-r28-32": "Renault Koleos",
  "priceskr-r28-33": "Genesis G80",
  "priceskr-r28-34": "Porsche 911"
 }
}
```
