# pricesgb (Prices in the UK), new deck, Round 26

## What I did and why
- Built a new deck of 59 tiles, shown only in `gb`, with `"daily": false`. Group Everyday things, Price, Most expensive / Cheapest, format `{"currency": "GBP", "sig": 4, "compactFrom": 1000000}`.
- It uses one basis, given in the scope "Prices in the UK, Nov 2026": the price a person in the UK pays, read this session.
- The range runs from £0.91 (a second class stamp) to £139,400 (a Porsche 911 Carrera GTS).
- Where I could, I read the price on the seller's own page: gov.uk, nhs.uk, TfL, Apple UK, Spotify, Netflix, the National Trust, the venues, Dacia, Ford and Porsche.
- Prices that change on a set date use today's price:
  - stamps since 7 April 2026
  - Tube and Elizabeth line fares since 1 March 2026
  - the Congestion Charge at £18 since 2 January 2026
  - the Warner Bros. tour at its 2026 price (£58.50; £61 in 2027)
- Offers use the standard price, for example Spotify after the free months.
- Subscriptions name their period in the label. Cars and phones name their version.
- Every tile has a fact. Each was read this session on its source page or on its factSource (en.wikipedia or gov.uk).
- `known` equals `kr.eu`, rated for adults in the UK. The split is 24 rated 1, 19 rated 2 and 16 rated 3.
- No tile has eu 3 together with in 1 or us 1.
- I left out these items because they fall within 3% of a tile I kept:
  - the London bus fare £1.85, against the first class stamp at £1.80
  - the 16-25 Railcard £35, against the provisional licence at £34
  - the driving test £62, against the black-and-white TV licence at £60.50
  - Spotify Duo £17.99, against the Congestion Charge at £18
  - Edinburgh Castle bought online at £23.50, against the theory test at £23 (I used the £26 walk-up price instead)
  - the Heathrow Express standard single £26, against that walk-up price (I used Premier+ at £32 instead)
  - the iPad Pro £1,199, against the iPhone 18 Pro at £1,199
  - the National Trust single membership £100.80 and company registration online £100, both against the adult passport at £102
  - the expensive-car supplement £440, against the iPad at £429
- Fishing licence fact changed before writing: I avoided a fine as a fact and used the private-waters rule instead.

## Card ids
- New: pricesgb-1 to pricesgb-59. Changed: none. Removed: none.

## Unsure
- **Read on news pages, because the operator's page refused the fetcher or showed no figures:**
  - Royal Mail stamps (£0.91 and £1.80), read on Nation.Cymru, 7 Apr 2026, because royalmail.com returned 403
  - the Tube Zone 1 peak fare (£3.10), read on Time Out, March 2026, because TfL's fare pages show no figures
- **TfL and Netflix:** the Elizabeth line fare to Heathrow (£15.50) is from TfL's newsroom release. The Netflix help page says "Pricing (British Pound)" but doesn't name the country.
- **Left out because the price is about to change or I couldn't confirm it:**
  - The England £3 bus fare cap: a 22 Jul 2026 gov.uk statement says a £2 cap replaces it from 1 Jan 2027, though I saw this only in a search summary.
  - Premier League season tickets: the club pages need sign-in or scripts.
- **Car prices:** Dacia's is the recommended retail price excluding metallic paint. Ford's is the recommended on-the-road price. Porsche's is "from ... incl. VAT".
- **Glastonbury 2027** (£408) includes the £5 booking fee. Tickets have already sold out.
- **Exempt items:** the stamps, TV licence and passport carry no VAT, which is why the scope doesn't say "VAT included".
- **Checker:** ok, with nothing said about `currency`, `only`, `scope`, `kr`, `calc` or `daily`. A python3 check confirmed every tile has `kr` with in, eu and us each in 1..3, and that no two values are within 3% (the closest pair is St Paul's £27 and NHS Band 1 £27.90, 3.3% apart).
