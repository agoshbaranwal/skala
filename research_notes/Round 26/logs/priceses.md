# priceses (Prices in Spain), new deck, Round 26

## What I did and why
- Built a new deck of 55 tiles, shown only in `es`, with `"daily": false`. Group Everyday things, Price, Most expensive / Cheapest, format `{"currency": "EUR", "sig": 4, "compactFrom": 1000000}`.
- It uses one basis, given in the scope "Prices in Spain, Nov 2026, VAT included": the price a person in Spain pays, read this session on the seller's or operator's own page.
- The range runs from €0.96 (a Correos stamp for a letter within Spain) to €159,511 (a Porsche 911 Carrera).
- Prices that change on a set date use today's price (the 2026 Correos rate, the 2026/27 kit). Offers use the standard price: Cinco Jotas is €315, not its Black Friday €283.50, and Spotify is the price after the free months.
- Subscriptions name their period in the label ("Netflix with ads, one month"), as the pricesde notes ask.
- Cars and phones name their version: the cheapest version for cars, and the storage size for phones.
- Every tile has a fact. Each was read this session on its source page or on its factSource (en.wikipedia).
- `known` equals `kr.eu`, rated for adults in Spain. The split is 20 rated 1, 19 rated 2 and 16 rated 3.
- No tile has eu 3 together with in 1 or us 1, so every tile can be dealt in Spain.
- I left out these items because they fall within 3% of a tile I kept:
  - Spotify Premium €11.99 and Reina Sofía €12, both against the DNI at €12
  - Netflix Standard €14.99 and the Guggenheim €15, against the Mezquita at €15
  - Netflix Premium €21.99 and T-usual €22.80, against the Alhambra at €22.27
  - Apple TV €9.99, against the Caminito del Rey at €10
  - Palacio Real €18, against Park Güell at €18
  - El Escorial €14, against the Thyssen at €14
  - Apple One €19.95, against Switch Online at €19.99
  - the Correos registered letter €5.74, against the airport metro ticket at €5.90

## Card ids
- New: priceses-1 to priceses-55. Changed: none. Removed: none.

## Unsure
- **Read on another page than the seller's own.**
  - Correos stamps (€0.96, Europe €2): Correos's site showed no prices, so I read them on Pamplona city council's page of the Correos 2026 rates.
  - Abono Único (€60): La Moncloa refused the connection, so I read it on Movelia, an official sales channel.
- **Netflix:** help.netflix.com/en/node/24926/es gives €8.99, €14.99 and €21.99, which differ from the /de page, but the page never names Spain.
- **Cars:** the Dacia, Renault and Toyota "desde" prices come from the brands' home pages. Dacia says only its Spring price includes promotions. Renault and Toyota don't say whether theirs do. Porsche's figure is the PVP recomendado, with transport and registration tax included.
- **iPhone 17:** the listing says €1,109 for 256 GB, but a footnote on the same page shows €959.
- **Barça shirt:** the store lists the Champions League home jersey 26/27, stadium version, at €124.99, which shows as €125 at 4 significant figures.
- **San Silvestre:** the €27 is the current price tier, which will rise, before a €0.80 fee.
- **The Guggenheim** labels its €15 "tarifas de hoy" (today's prices), so I didn't use it.
- **Sónar 2027** passes are on sale at €160, but Wikipedia says the festival posted "Sonar is dead" on 27 Oct 2026, so I dropped the tile.
- **Pages I couldn't read** (refused, rate-limited or showing no prices): the Prado, Metro de Madrid/CRTM, Renfe, the DGT fees, the Real Madrid shop, PlayStation, Nintendo's Switch 2 store, Amazon, IKEA and LEGO. So there is no Prado, Madrid metro, Real Madrid shirt or console tile.
- **Ratings:** exactly 20 tiles are rated 1, the minimum.
- **Checker:** ok, with nothing said about `currency`, `only`, `scope`, `kr`, `calc` or `daily`. A python3 check confirmed every tile has `kr` with in, eu and us each in 1..3, and that no two values are within 3% (the closest pair is Mezquita €15 and Alcázar €15.50, 3.3% apart).
