# pricesde (Prices in Germany), new deck, Round 26 (B5)

## What I did and why
- New deck of 59 tiles, `only: ["de"]`. Range: €0.25 (Pfand) to €351,211 (Porsche 911 GT3 90 F. A. Porsche).
- One basis: the official price in euros as sold in Germany, VAT included where VAT applies, read on the seller's or operator's own page on 26 Nov 2026. Scope: "Prices in Germany, Nov 2026, with VAT". Post, parcels up to 20 kg and official fees carry no VAT, so their price is simply the final price.
- Sources are the sellers' own pages: Deutsche Post, DHL, bahn.de, VBB, the fee laws (PAuswGebV, StAG §38), service.berlin.de, rundfunkbeitrag.de, the DPG for the Pfand, Apple DE, Sony's PlayStation Blog, Vorwerk, IKEA DE, Birkenstock, Märklin, Junghans, Käthe Wohlfahrt, Microsoft DE, Spotify DE, Netflix DE, VW, Dacia, Porsche, the ADAC, the DJH, and museum and palace ticket pages. Facts come from the same page or from Wikipedia (`factSource`).
- Every price is today's. Prices that change on 1 Jan 2027: the Deutschlandticket goes to €66.80 (fact on its card), the Berlin four-trip ticket to €13.20, Heidelberg Castle to €12, and DHL and Post announce "changes from 2027". Refresh the deck in January.
- No two tiles are within 3% of each other (checked). Labels avoid three-digit numbers, so "BahnCard 100" and "911" are in the details only.
- `known` equals `kr.eu`, rated for adults in Germany: 25 rated 1, 19 rated 2, 15 rated 3.

## Card ids
- New: pricesde-1 to pricesde-59. Changed: none. Removed: none.

## Unsure
- PS5 €649.99 and PS5 Pro €899.99 are Sony's recommended prices from 2 Apr 2026 (PlayStation Blog). Sony's German site shows no prices. Displayed at sig 4 as €650 and €900.
- Seat reservation (€5.50) and Netflix (€6.99) are "ab" prices on their pages. The Netflix page names no plan, so the label says "cheapest plan".
- The VW prices are "ab" prices without a named version. Dacia's page gives a UPE with no VAT note; German consumer prices include VAT.
- The passport fee comes from Berlin's service page, because PassV §15 isn't the fee. It is a federal fee, the same everywhere.
- The Märklin catalogue is €10 (UVP), but the page says it ships in five-packs.
- Left out:
  - A Bundesliga season ticket: werder.de returned HTTP 429 four times, and other clubs give PDFs or per-match prices.
  - A Döner: no official price.
  - A flight or festival: no fixed fare, and Rock am Ring shows only a payment-plan example.
  - Lego, Steiff, Rimowa, Leica and Montblanc: the pages were blocked or showed no price.
  - Zoo Berlin, Europa-Park and the TV tower: their prices vary by day.
- It is Black Friday week, so I used only items whose page showed no discount, or a UVP.
- The deck holds 7 DB tiles and 6 Post or DHL tiles. Rating 3 for Kompaktbrief, Maxibrief and Walhalla is my judgement.
- The checker raised nothing about `currency`, `only`, `scope` or `kr`. A python3 check confirmed `kr` in/eu/us are all in 1..3.
