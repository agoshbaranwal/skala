# hillstations: Hill stations and high places (new deck)

## What I did, and why
- New deck, 64 cards, `only: ["in"]`, group World, format `{"suffix": " m", "compactFrom": null}`, scope "Above sea level", property "Above sea level", Highest/Lowest. Also `"daily": false`, so it never becomes everyone's Today's puzzle.
- One definition per kind of place:
  - town or city: the height in its Wikipedia infobox;
  - peak: the summit;
  - pass: its top;
  - lake: its surface.
- Values were read on each page this session (pinned revisions where the research had them). Shimla is the exception: it uses the district's official page (2,202 m), because its infobox (2,376 m) contradicts its own text (2,206 m).
- Second source: the Copernicus 90 m terrain model (Open-Meteo elevation API), read at the coordinates each Wikipedia page gives.
  - Peaks, passes and lakes all agree within 5%. For example Kangchenjunga reads 8,483 against 8,586, Tso Moriri 4,521 against 4,522, and Naini Lake 1,938 exactly.
- Dropped because two sources differ by more than 5%:
  - town against the terrain model: Udaipur, Dehradun, Kausani, McLeod Ganj, Chail, Coonoor, Dalhousie, Dharamshala, Kalimpong, Kullu, Mirik, Mukteshwar, Yercaud, Auli, Lansdowne, Narkanda;
  - page against itself: Kufri, Panchgani, Kohima, Tawang, Pelling, Lachung, Zoji La, Gurudongmar Lake, Chikmagalur.
- Kunzum Pass dropped: its page gives three different heights.
- Mumbai and Kolkata dropped: near sea level they are a coin flip with Chennai (the terrain model puts Mumbai at 6 m).
- Nainital replaced by "Naini Lake, Nainital" (1,938 m surface). The town page gives both 1,938 and 2,084.
- `gap: 0.1`, because town heights are only known roughly.
  - Checked: among the 1,875 pairs the game can deal, none changes order between the Wikipedia reading and the terrain-model reading.
  - Simulated perfect Rank games reach 19 (Easy) to 26 (Hard) tiles before the gap binds.
- Left out:
  - Mount Everest (not in India);
  - pilgrimage sites (Kedarnath, Vaishno Devi, Hemkund, Amarnath);
  - Kargil, Dras and Siachen (war);
  - Roopkund (skeleton lake), Pahalgam (2025 attack), Joshimath (subsidence).

## Card ids
- New: hillstations-1 to hillstations-64. None changed or removed (new deck).

## Ratings
- `known` = how well Indian adults know the place: 24 rated 1, 18 rated 2, 22 rated 3. `kr` covers all three regions.

## Checks
- check-decks.mjs `--facts`: ok, no complaints (nothing about gap, scope, only, kr or calc).
- python check: kr in/eu/us within 1..3 on every card, known equals kr.in, facts are 80 characters or less with no full stop.

## Unsure
- Kept even though the terrain model disagrees by more than 5%, because the places matter and the 10% gap keeps every pairing they can get correct:
  - Manali, 2,050 against 1,878;
  - Mussoorie, 2,009 against 1,803 (its page is consistent with itself: 2,001 to 2,009);
  - plains cities, which differ by only 13 to 28 m: Agra +13, New Delhi -16, Chandigarh +22, Hyderabad -28.
- Hikkim: the infobox says 4,440; the text (twice) and the Kaza page say 4,400. I used 4,400.
- Kurseong: the infobox says 1,500, the text 1,482.55. I used 1,500.
- Pangong Tso: 4,300 m as printed (14,200 ft). Other figures I've seen are about 4,225 m, 1.8% lower.
- Varanasi: stored as 81 (the page says 80.71; `calc` says so).
- Does a pass's top, a lake's surface and one observatory site (Hanle) fit "the town or the peak's summit"? I treated each as the place's own height.
- Clusters that the gap keeps apart, so they are never dealt together: Kalsubai 1,646 beside Gangtok 1,650; Munsiyari 2,200 beside Shimla 2,202; Pangong 4,300 beside Nathu La 4,310; Kamet 7,756 beside Nanda Devi 7,817.
- Some details rest on general knowledge rather than a page read this session:
  - Sela Pass is "on the road to Tawang";
  - Tso Moriri is in Changthang;
  - Stok Kangri is "across the Indus from Leh";
  - Sandakphu is on the Singalila ridge;
  - Erode is on the Kaveri (in the cities deck).
- Europe and US ratings are my judgement.
