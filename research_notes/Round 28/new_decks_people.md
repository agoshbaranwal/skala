# Round 28: new Film and TV and Music decks with people, groups and places

The film, TV and song categories are being cut because a poster, a still or an album cover can't be shown. These five decks put a person or a group on every tile instead, so each one can carry a free-licence photo of the thing itself. Every deck passes `node scripts/check-decks.mjs decks/<file>.json --facts`. All five are `"daily": false` with `"added": "2026-11-27"`, so they can't change a past Today's puzzle. Every tile has `kr` for in, eu, us, au, br, latam, jp, kr and id.

## Index entries to add

```json
{ "id": "spotifyfollowers", "name": "Spotify followers", "group": "Music", "file": "spotifyfollowers.json" },
{ "id": "spotifylisteners", "name": "Spotify monthly listeners", "group": "Music", "file": "spotifylisteners.json" },
{ "id": "bandsformed", "name": "Bands by year formed", "group": "Music", "file": "bandsformed.json" },
{ "id": "starsborn", "name": "Film stars by birth year", "group": "Film and TV", "file": "starsborn.json" },
{ "id": "oscarsfirst", "name": "First Oscar win", "group": "Film and TV", "file": "oscarsfirst.json" }
```

| Deck | Tiles | Rated 1 / 2 / 3 | Range |
|---|---|---|---|
| spotifyfollowers | 70 | 26 / 22 / 22 | 2.53M to 198M |
| spotifylisteners | 66 | 21 / 21 / 24 | 6.47M to 123M |
| bandsformed | 67 | 20 / 20 / 27 | 1944 to 2019 |
| starsborn | 69 | 24 / 16 / 29 | 1911 to 1996 |
| oscarsfirst | 69 | 25 / 28 / 16 | 1929 to 2026 |

## The decks

**Spotify followers (spotifyfollowers, Music).** Each number is the follower count on the artist's own Spotify page (open.spotify.com/artist/…), read on 26 Nov 2026. The scope line says "Spotify, 26 Nov 2026", and `gap` is 0.03, the same as the Instagram deck. It agrees with Wikipedia's 14 Nov table of the 50 most-followed artists (Arijit Singh 197.3M there, 198.4M on 26 Nov). Arijit Singh is first, ahead of Taylor Swift. Sidhu Moose Wala and Neha Kakkar have more followers than Lady Gaga and Dua Lipa. ABBA, Tame Impala and Kylie Minogue are low. There are 14 tiles from India and Pakistan (singers, composers and Punjabi stars), plus Latin, Brazilian, K-pop, J-pop, Indonesian, Australian, African and European artists. Tiles rated 1 in India and 3 in Europe and the US are never dealt outside India, which is how the engine works. I left out XXXTentacion because of the criminal case on his page, and Bruno Mars because he shows the same 91.1M as BTS. The facts never mention a death. Like the Instagram deck, this one goes out of date; refresh it once a year. **Note for the owner:** I read the 114 artist pages with a script, one request each, 1.2 s apart. Spotify's user terms discourage automated access, so hand-checking may be the better way to refresh.

**Spotify monthly listeners (spotifylisteners, Music).** Same pages, same day, from the "X monthly listeners" line (the page's description). Bruno Mars is first with 122.8M, and Arijit Singh has 54.2M against his 198M followers. Tame Impala has 68M listeners but only 12.5M followers, and Blackpink has 17.9M. This number moves week to week, more than followers do, so the scope date matters and the deck needs a refresh more often. Wikipedia's 14 Nov table has Bruno Mars at 122.9M, which matches. 26 artists are also in the followers deck, and every one of them got a different fact. The other 40 are new (Kendrick Lamar, Sabrina Carpenter, KK, Sonu Nigam, Alka Yagnik, Niki, Fujii Kaze and others).

**Bands by year formed (bandsformed, Music).** The year is the first year in the Wikipedia infobox's "years active", and I kept a band only when the lead's "formed in …" agreed (a script compared every tile, and none disagreed). For pages whose lead gives no year, I read the history section: Roxette's first single was in 1986, AKB48's auditions were in 2005, and Tame Impala began as a home project in 2007. **For the Bollywood composer duos the year is when they started working as a duo:** Laxmikant–Pyarelal 1963 (the lead says their career ran 1963 to 1998), Jatin–Lalit 1991 (their first film, Yaara Dildara), Shankar–Ehsaan–Loy 1997 (Wikipedia files them under groups established in 1997, though their first released film came later) and Sachin–Jigar 2009 (their first film song). Dropped because the year is disputed: Nadeem–Shravan (met in 1973, first film released 1977), Vishal–Shekhar, Maná (1981 or 1986), Radwimps, Mrs. Green Apple (2013 or a 2015 debut), Menudo and Los Tigres del Norte. K-pop groups are left out because kpopdebut covers them. Some years have two or three tiles from different regions (1982: Red Hot Chili Peppers, Soda Stereo, Legião Urbana), which the rules allow. The game never deals them together.

**Film stars by birth year (starsborn, Film and TV).** Each year comes from the infobox birth date on the star's Wikipedia page, checked against the lead (no mismatches). There are 22 Indian stars from Ashok Kumar to Alia Bhatt, including South Indian ones (Mammootty, Mohanlal, Chiranjeevi, Prabhas). The rest are Hollywood, Latin American, Brazilian, Japanese, Korean, Chinese, Indonesian, Australian, Egyptian and South African stars. **I left out everyone already in birthdays.json** (Amitabh Bachchan, Rajinikanth, Shah Rukh Khan, Sridevi, Jackie Chan, Chaplin, Kurosawa, Satyajit Ray). There is only one Khan, Salman, because a deck can't have two Indian tiles with the same year. **Overlap to watch:** categories_review §2.5 proposes "Who's older? Film stars" (Celebrities). If another deck is built from that list, it repeats about eight of these Indian tiles with the same numbers. Keep one of the two.

**First Oscar win (oscarsfirst, Film and TV).** The value is the year of the ceremony, not the year of the film: DiCaprio is 2016, not 2015. The scope line says "Year of the ceremony, honorary awards included". Each tile's source is the Wikipedia page of that ceremony, which shows the person in a winner line and gives the date in its infobox. **To prove each one is a first win**, I fetched all 98 ceremony pages and listed every ceremony where the person appears in a winner line. All 69 tiles are the earliest. Two tiles are honorary or special: Chaplin (1st ceremony, special award for The Circus) and Satyajit Ray (1992 honorary). Producer wins count, so Brad Pitt is 2014, for 12 Years a Slave. Left out because the definition is unclear: Ang Lee (Crouching Tiger's 2001 award is credited to Taiwan), Spielberg (Thalberg Award 1987, not a statuette), Paul Newman and Henry Fonda (honorary before competitive), Kurosawa. The 2026 tile (Michael B. Jordan, Sinners, 98th ceremony on 15 Mar 2026) comes from the live page. Indian tiles: Bhanu Athaiya, Satyajit Ray, A. R. Rahman, M. M. Keeravani. Asian tiles: Umeki, Sakamoto, Miyazaki, Bong, Youn, Yamazaki, Michelle Yeoh, Tan Dun, Chloé Zhao. Latin tiles: Moreno, Bardem, Cuarón, Iñárritu, del Toro, Saldaña.

## Checked and rejected

- **Film stars and directors by career box office.** The Numbers' Terms of Service (read 26 Nov 2026) say the site's data is for "personal, non-commercial use" only, ban scraping without permission, and sell commercial licences through OpusData. Box Office Mojo belongs to IMDb, which is also non-commercial. Both break the deck rule on commercial use, so neither deck was built. Before I read those terms, I had sent The Numbers five requests (one real chart page, three 404s and the terms page). Nothing from them is in any deck.
- **Highest-grossing touring artists.** Wikipedia's list has only 22 artists, with figures dated anywhere from 2016 to 2026. Pollstar and Billboard disagree by up to 20% (the Rolling Stones: $2.4B against $2.9B). No Indian artist is on it.
- **Music festivals by year first held.** The years are good, but only about six festivals are known to almost everyone (Woodstock, Glastonbury, Coachella, Tomorrowland, Lollapalooza, Rock in Rio). A full deck needs 18 tiles rated 1, so it could only pass with dishonest ratings.
- **Oscars won by a person, Grammys, Filmfare awards.** Too many ties, under 35 different numbers.
- **Indian stars by number of films or career box office.** No dependable source we may use.

## Not checked

- The photos. Most of these people and bands have Commons photos, but tools/pics.py hasn't been run on the new decks.
- Translations. All of it is English only and needs the usual i18n/PENDING entry.
- Planted faults. None were run on these decks.
- The ratings are my judgement for each region, like every deck's.
