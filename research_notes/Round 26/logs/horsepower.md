# horsepower (Horsepower), Round 26

59 cards before, 86 after. Values are in mechanical hp; kW sources are converted at 1 kW = 1.341 hp, with the working in `calc`.

## Changes
- Scope "Peak power, all engines together". Two readings were possible: hp or PS, and one engine or all of them. The deck already used all engines and kW × 1.341.
- Emma Mærsk was the one tile on a single-engine basis while its label named the whole ship. It is now labelled "Emma Mærsk's engine" (same id, same value).
- Benz Patent-Motorwagen: the old value of 1 hp is not on its page, whose infobox gives 2/3 bhp (0.50 kW). It is now 0.67 (new id 60). It also clashed with the new Lunar Roving Vehicle (4 × 0.25 hp).
- Rated 1 was India 6, Europe 11, US 8. It is now 20 in each, from 28 new tiles:
  - India: Bajaj Pulsar, Hindustan Ambassador, Vande Bharat Express, Maruti Suzuki Swift, Toyota Fortuner, Tata Nexon EV Max, Toyota Innova Crysta, Royal Enfield Classic, Mahindra Scorpio-N, TVS Apache, Suzuki Hayabusa.
  - Europe: VW Beetle, Smart Fortwo, TGV Duplex, Graf Zeppelin, VW Polo.
  - US: Lunar Roving Vehicle, Jeep Wrangler, Corvette, NASCAR car, Camry, Fat Boy, F-Series hybrid.
  - For all regions: a horse at full effort (14.9 hp), an athlete at full effort (2.5 hp), the original Mustang, Tesla Model S Plaid.
- Known 1/2/3: 22/34/30. Each region is dealt about 70 to 78 tiles, because each region's own tiles are hidden elsewhere.

## Ids
- New: horsepower-60 to horsepower-87.
- Changed: horsepower-56 (label and detail).
- Removed: horsepower-1 (Benz at 1 hp).

## Unsure / notes
- The Benz figure is disputed: 2/3 bhp in the infobox, but later tests measured 0.9 hp. It was kept because it is the first car, and 0.67 to 0.9 stays below every other tile.
- Royal Enfield Classic (14.87 kW = 19.9 hp) and Ford Model T (20 hp) are 0.5% apart. They are never dealt together (1% gap) and belong to different regions.
- Close pairs (2.9–3.4%, all exact maker figures):
  - Polo 94 and BMW R 18 91
  - Nexon EV Max 143 and Innova 148
  - NASCAR 670 and Aventador 690
  - Veyron 987 and Tesla 1,020
- Labels can't hold 3-digit numbers (checker), so Pulsar 150, RE Classic 350, Apache RTR 160 and F-150 name the version in the detail. Porsche 911 and Fiat 500 were left out for the same reason.
- Rejected because a source disagreed or gave no figure:
  - Honda City: Wikipedia gives 118 PS, the maker 121 PS.
  - Willys MB: given as 60 hp gross and 54 hp net.
  - Thar, Brezza, Chetak, Mahindra tractors: no power figure on the page.
  - Maruti 800, Alto, Activa: coin flips with Model A, Piper Cub and Splendor.
- The deck's other worked-out figure, the Space Shuttle main engines' equivalent of 37 million hp (audit A), was kept: it sits far from every other tile.
- Check with `--facts`: 42 unchanged older cards have no fact (left as they are). The deck passes without `--facts`.
