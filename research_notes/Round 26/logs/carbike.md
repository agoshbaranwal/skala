# carbike: Car and bike prices (new deck, India only)

## What I did
- Built a new deck of 54 cards: 22 two-wheelers and 32 cars. Values run from ₹48,250 (TVS XL moped) to ₹2.91 crore (Lexus LX).
- One basis for every card: the cheapest version's ex-showroom price on the maker's Indian site, read on 26 Nov 2026. The scope reads "Ex-showroom, cheapest version, Nov 2026", with `only: ["in"]` and format `{"kind": "inr"}`.
- Where a page sets a city, the price is that page's default (Delhi, or Chennai for Royal Enfield). Battery-rental prices were not used: MG Comet and Windsor use the price for buying outright.
- No two cards are within 3% of each other (the closest pair is 3.1% apart). Many models were dropped for this; the list is below.
- `known` is rated for Indian adults (the fan-deck rule) and equals `kr.in`. The counts are 20 rated 1, 19 rated 2 and 15 rated 3. No card has `in` 3 while another region has 1, so none is hidden in India.
- Labels avoid numbers of three or more digits, because the checker rejects them. The model number goes in the detail instead: Pulsar 150, Apache RTR 160, the Royal Enfield 350/450/650 bikes and the XL100. The Z900 is labelled "Kawasaki Z naked bike".
- Facts come from the models' Wikipedia pages (`factSource`), all read this session.

## Card ids
- New: carbike-1 to carbike-54 (all new). Changed: none. Removed: none.

## Unsure
- **Pages that don't say "ex-showroom" next to the price.** Mahindra (menu price ranges; the Thar is called "Thar OG" there), the TVS home page (Radeon, Ronin, Apache RR, XL), Renault Kwid, Kawasaki (an asterisk with no footnote), Lexus ("From INR"), Jeep, Skoda Kodiaq, Kia Seltos ("Starting MSRP") and Honda's unexplained ~ ^ * marks. Indian makers' list prices are ex-showroom by custom.
- **Royal Enfield prices are partly rounded.** Its pages give only ₹1.37L (Hunter), ₹1.88L (Classic), ₹2.59L (Guerrilla) and ₹3.08L (Himalayan), so those values are the rounded figures. For the Meteor, the FAQ says ₹1,99,990 and the menu ₹2.01L (0.5% apart); I used the FAQ figure.
- **Hayabusa.** The FAQ says "approx. ₹18.99 lakh (ex-showroom, Delhi)". It may predate a tax change.
- **Honda Amaze.** The cheapest Amaze on sale is the second generation at ₹6,97,700. The new Amaze starts at ₹7,65,400.
- **Left out because no price could be read.**
  - Toyota (Fortuner, Innova): the pages say "Price is not available".
  - Honda two-wheelers (Activa, Shine): the price fields are blank.
  - Hero (Splendor, HF Deluxe): only unlabelled numbers.
  - Yamaha, Bajaj Chetak, Tesla, Mercedes, BMW, Audi and Volvo: 403 errors or timeouts.
- **Left out because the price was doubtful.**
  - KTM: the 200 Duke and 390 Duke both show ₹2,39,000.
  - Bajaj Dominar: the FAQ figure of ₹2,03,214 looks stale.
  - Tata Tiago, Harrier and Safari: the title and FAQ prices disagree.
  - TVS Orbiter: ₹99,250 on the home page, ₹1,05,150 on its own page.
  - Maruti Brezza: only the automatic versions have a price.
  - Ola S1 Pro+: two prices on one page.
  - MG Astor: Wikipedia says it was discontinued in October 2026.
  - Jeep Grand Cherokee: its honest rating (`us` 1, `in` 3) would hide it in India.
- **Dropped for being within 3% of a better-known card.** Kia Sonet and Syros, Hyundai Venue, i20, Exter, Aura, Verna and Alcazar, Tata Punch and Sierra, Nissan Magnite, Skoda Kylaq, Honda Elevate, MG Hector, Mahindra XUV 7XO, Scorpio Classic and Bolero Neo, Maruti Victoris, Ather Rizta (₹1,21,999, the same as the Ola S1 X+), TVS Raider, Ntorq and iQube, Kawasaki Ninja 300, RE Continental GT, and Lexus ES and NX.
- **Rating minimums are only just met.** The deck has exactly 20 cards rated 1 and 15 rated 3. The most generous 1s are Ola S1 X+, Kia Seltos and Suzuki Hayabusa.
- **Big makers missing.** Toyota, Honda two-wheelers and Hero are absent, which leaves a gap in the famous models.
- **Checker.** It passes with no complaints; the engine now formats `inr`.
