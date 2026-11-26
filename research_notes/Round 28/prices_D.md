# Round 28: price decks, helper D (France, Spain, Italy)

Files changed: `decks/pricesfr.json`, `decks/priceses.json`, `decks/pricesit.json`. Nothing else. All three pass
`node scripts/check-decks.mjs decks/<file> --facts`. No build or tests were run, and no git command that changes anything (I only read the old files with `git show`).

| Deck | Tiles | Kept | Removed | Added | known 1 / 2 / 3 | Range |
|---|---|---|---|---|---|---|
| pricesfr | **52** | 21 | 39 | 31 | 27 / 20 / 5 | €1.09 to €141,500 |
| priceses | **55** | 19 | 36 | 36 | 32 / 18 / 5 | €0.25 to €159,511 |
| pricesit | **50** | 21 | 39 | 29 | 26 / 15 / 9 | €1.29 to €395,000 |

Header: only `scope` changed, to "Prices in France, November 2026", "Prices in Spain, November 2026" and
"Prices in Italy, November 2026". Cards are sorted by value. Kept cards are byte-for-byte the old cards (checked).
New ids are `<deck>-r28-1` onwards; no removed id was reused.

## Short of the brief, please decide

- **France has 52 tiles and Italy 50, not 55.** The shared web-search budget ran out early in my run, so every source had
  to be found by opening known sites directly. Most French and Italian supermarkets (Carrefour, Monoprix, Leclerc,
  Auchan, Conad, Esselunga, Coop), McDonald's, Disneyland, the Colosseum, the Eiffel Tower, Orsay, Lacoste, Louis Vuitton,
  Chanel, Cartier, Rolex, Peugeot, Fiat, Moncler and Ray-Ban all refused automated reading. So France has no supermarket
  chocolate bar or fast-food tile, and Italy has no Colosseum, Nutella or Peroni. Spain is full thanks to Mercadona.
- **Value clashes cost tiles**: Mont-Saint-Michel (€13 = kept Carcassonne), Sainte-Chapelle (€22 = Louvre), Vatican
  Museums (€20 = Pompeii), Herculaneum (€16 = Pitti), Aperol at Eataly (€17.90 vs Reggia €18), Beauval (€43 vs Moët
  €42.90), Aiguille du Midi (from €60.20 vs Billy €59.99), Gardaland (from €32 vs Moka €32.90) were left out.
- **Ratings lean to 1.** Most kept tiles are rated 1 and must stay as they are, so the decks are about 50% / 35% / 15%
  instead of 40 / 30 / 30. Local decks have no Hard minimum, so the checker is fine with it.
- **Translations**: 96 new ids and three new scope lines need translating (`node scripts/i18n-todo.mjs --heads
  pricesfr,priceses,pricesit` should list the heads).

## Prices to treat with care

- **Weaker sources (France)**: croissant €1.40 (national 2025 average) and counter espresso €2.10 (2026 average from
  PrixCafe.fr surveys) come from letribunaldunet.fr, a lifestyle news site that names no method. The baguette (€1.09) is
  from Que Choisir's June 2026 survey of about 1,000 bakeries.
- **"From" prices, because the ticket price changes with the date**: Puy du Fou (€38), La Pedrera (€29), Teide cable car
  (€43 return), and the Vespa, Moto Guzzi, Ducati and car list prices (cheapest version). The `calc` line says so.
- **Regular price chosen over a Black Friday price**: Moët (€42.90, now €39.90), Nuxe oil (€35.50, now €24.80), K-Way
  (€140, now €98). Le Creuset's €369 is from its own search listing; the product page shows a 30% November discount.
- **Mercadona** prices come from the shop's own data behind its product pages (default store). Eight of them had just been
  lowered (old price in `calc`): Font Vella, Fanta, Huesitos, Suchard turrón, olive oil, El Coto, Anna de Codorníu, Larios.
  Mercadona does not run promotions, so these are its shelf prices.
- **Spain's PlayStation 5** (€649.99) is sourced from PlayStation's French blog, which gives the European euro price from
  2 Apr 2026; I could not find the Spanish post.
- **SEAT Ibiza and Cupra Formentor** are SEAT's two brands. I counted Cupra as its own maker; drop it if you disagree.
  Both prices are "PVP recomendado financiando" (with brand financing), as SEAT and Cupra publish them.
- **Italy**: Lavazza Qualità Rossa (€8.49 for 250 g) is Lavazza's own shop price, higher than supermarkets, and the shop
  shows it as out of stock. Pasta (€1.59/kg) and bread (€4.15/kg) are national averages (Crc/Assoutenti; Altroconsumo).
  Eataly prices (Galup panettone, Muzzi pandoro, Franciacorta, Giusti balsamic, Carpano) are a premium retailer's.
  Italian car prices come from alVolante's price list, motorbikes from moto.it's.
- **Labels without numbers** (the checker refuses 3-digit numbers in labels): "Fiat Cinquecento" (the Fiat 500),
  "Small electric Peugeot" (e-208), "Alpine electric hot hatch" (A290), "Superga Cotu Classic" (the 2750).

## Kept (fit the rules: physical or a place, distinct, known, sourced)

- **pricesfr (21)**: 4 Paris metro ticket, 7 Château d'If, 10 Villa Savoye, 13 Opinel, 15 Carcassonne, 18 Arc de Triomphe,
  21 Chambord, 22 Louvre, 26 Petit Larousse, 32 PSG home shirt, 33 Le Pliage, 35 AirPods Pro 3, 38 Apple Watch, 39 iPad,
  41 PlayStation 5, 45 iPhone 17, 47 Thermomix, 49 Dacia Sandero, 50 Renault Clio, 56 Toyota Land Cruiser, 57 Porsche
  Carrera. I re-read the Dacia, Renault, Toyota, Opinel, Longchamp, Thermomix and Nike pages: the prices still hold.
- **priceses (19)**: 3 Barcelona metro, 11 Caminito del Rey, 15 Thyssen, 16 Mezquita, 17 Real Alcázar, 19 Park Güell,
  22 Alhambra, 23 Royal Palace and kitchen, 25 Sagrada Família, 35 Barça shirt, 37 AirPods Pro 3, 38 Cinco Jotas paleta,
  39 Apple Watch, 40 iPad, 43 iPhone 17, 49 Dacia Sandero, 50 Renault 5, 51 Toyota Corolla, 55 Porsche Carrera.
- **pricesit (21)**: 2 Rome ticket, 3 Milan metro, 9 Boboli, 11 Leonardo Express, 13 Palazzo Pitti, 15 Reggia di Caserta,
  16 Pompeii, 19 Uffizi, 21 Moka Express, 24 Ferrari cap, 25 Fiumicino taxi, 29 Juicy Salif, 30 AC Milan shirt, 34 Alessi
  kettle, 36 AirPods Pro 3, 38 Apple Watch, 39 iPad, 41 PlayStation 5, 44 iPhone 17, 50 Dacia Sandero, 56 Porsche Carrera.

## Removed, and why

- **pricesfr (39)**. Stamps and postal fees: 1, 3, 5, 6, 8, 11, 12, 27. Subscriptions: 2, 9, 14, 17, 19, 20, 23 (Free
  Mobile, Netflix, Spotify, Ligue 1+). Fees, IDs, memberships and passes: 24 (GP visit), 28, 36 (SNCF railcards), 29, 25,
  31, 37, 44 (Paris Visite, Navigo, Imagine R), 30 (passport). Tiers of a kept tile: 16 (airports ticket, same ticket
  system as the metro ticket), 34 (PSG match shirt), 40, 43 (PS5 Digital, PS5 Pro), 58, 59, 60 (Porsche GTS, GT3, Turbo S).
  One iPhone only: 42, 46, 48. One car per maker: 51 to 54 (Captur, Symbioz, Austral, Espace), 55 (Toyota Mirai).
- **priceses (36)**. Stamps: 1, 2. Subscriptions: 7, 8, 10, 18, 20, 21, 30, 34 (Spotify, Apple Arcade, Netflix, Switch
  Online). IDs, fees, memberships and passes: 13 (DNI), 27 (passport), 26 (race entry), 28 (Paseo del Arte), 32 (Bicing),
  33 (Abono Único), 12, 14, 31 (Barcelona T-cards). Tiers of a kept tile: 4, 24 (Mezquita tower, Mezquita by night),
  5 (Alcázar upper floor), 6 (metro to the airport), 9 (Generalife by night), 29 (Sagrada with towers), 42 (Watch Ultra),
  44 (iPad Pro). One iPhone only: 41, 45, 46, 47, 48. One Toyota only: 52, 53, 54. Not widely known: 36 (HomePod mini 2).
- **pricesit (39)**. Postal: 1, 5. Subscriptions: 4, 6, 7, 10, 12, 14, 17, 18, 23, 27 (Netflix, Spotify, DAZN). Passes and
  IDs: 22, 35, 37 (Milan passes), 28 (Uffizi year pass), 31 (passport). Tiers of a kept tile: 8 (Reggia park), 20 (Pompeii
  Plus), 26, 32 (other taxi fares), 33 (Milan authentic shirt), 40 (PS5 Digital), 43 (Watch Ultra), 57 to 60 (Porsche
  versions). One iPhone only: 42, 45 to 49. One car per maker: 51 to 55 (Sandero Stepway, Spring, Jogger, Duster, Bigster).

## Added

| id | Label | € | known | When / how |
|---|---|---|---|---|
| `pricesfr-r28-1` | Baguette | 1.09 | 1 | average bakery price, Que Choisir survey of about 1,000 bakeries, Jun 2026 |
| `pricesfr-r28-2` | Croissant | 1.4 | 1 | national average for 2025, as reported in Jun 2026 |
| `pricesfr-r28-3` | Espresso at the counter | 2.1 | 1 | national average in 2026, from PrixCafe.fr surveys, as reported Nov 2026 |
| `pricesfr-r28-4` | Angelina's Mont-Blanc | 8.2 | 3 | price in Nov 2026 |
| `pricesfr-r28-5` | Hot chocolate at Café de Flore | 10.5 | 3 | menu price, May 2026 menu |
| `pricesfr-r28-6` | Musée Rodin | 14 | 2 | full adult price, Nov 2026 |
| `pricesfr-r28-7` | Palais Garnier | 15 | 2 | adult price for France and EEA residents, Nov 2026 |
| `pricesfr-r28-8` | Les Invalides | 17 | 2 | full adult price, Nov 2026 |
| `pricesfr-r28-9` | Duralex Picardie glasses | 18.4 | 2 | set of six 25 cl glasses, Nov 2026 |
| `pricesfr-r28-10` | Château de Chenonceau | 19 | 2 | full adult price with brochure, Nov 2026 |
| `pricesfr-r28-11` | Bateaux-Mouches cruise | 20 | 2 | standard adult price; €17 when bought on its website |
| `pricesfr-r28-12` | Lascaux IV | 23 | 2 | adult price, Nov 2026 |
| `pricesfr-r28-13` | Palace of Versailles | 25 | 1 | Passeport ticket, standard price, low season 2026 |
| `pricesfr-r28-14` | Musée Grévin | 28 | 1 | full adult price at the ticket desk, Nov 2026 |
| `pricesfr-r28-15` | Catacombs of Paris | 31 | 2 | full price for 2026, audio guide included |
| `pricesfr-r28-16` | Nuxe Huile Prodigieuse | 35.5 | 2 | normal price; €24.80 in a late-November offer |
| `pricesfr-r28-17` | Eiffel Tower | 36.7 | 1 | 2026 adult price, valid until 10 Jan 2027 |
| `pricesfr-r28-18` | Puy du Fou | 38 | 1 | lowest one-day price; it varies by date |
| `pricesfr-r28-19` | Moët & Chandon | 42.9 | 1 | Réserve Impériale in its box, regular price at Nicolas; €39.90 in a late-November offer |
| `pricesfr-r28-20` | IKEA Billy bookcase | 59.99 | 1 | white, 80 cm wide, Nov 2026 |
| `pricesfr-r28-21` | Saint James striped top | 75 | 2 | Minquiers model, Nov 2026 |
| `pricesfr-r28-22` | Nike Air Force 1 | 119.99 | 1 | Air Force 1 '07, men's, Nov 2026 |
| `pricesfr-r28-23` | K-Way jacket | 140 | 1 | Le Vrai Claude, regular price; €98 in a late-November offer |
| `pricesfr-r28-24` | Aigle Parcours boots | 170 | 2 | Parcours Endurance, Nov 2026 |
| `pricesfr-r28-25` | Babolat Pure Aero racket | 289.95 | 3 | Pure Aero, unstrung, Nov 2026 |
| `pricesfr-r28-26` | Le Creuset casserole | 369 | 2 | list price, Nov 2026 |
| `pricesfr-r28-27` | Hermès silk scarf | 580 | 2 | Carré 90, Nov 2026 |
| `pricesfr-r28-28` | Citroën ë-C3 | 23,300 | 2 | starting price, page updated Feb 2026 |
| `pricesfr-r28-29` | Small electric Peugeot | 33,600 | 2 | starting price, page updated May 2026 |
| `pricesfr-r28-30` | Alpine electric hot hatch | 38,000 | 3 | starting price, page updated Jul 2025 |
| `pricesfr-r28-31` | Tesla Model Y | 40,990 | 2 | starting price, page updated Jun 2026 |

| id | Label | € | known | When / how |
|---|---|---|---|---|
| `priceses-r28-1` | Polvorón | 0.25 | 2 | Mercadona online price, Nov 2026, La Muralla |
| `priceses-r28-2` | Mercadona bread stick | 0.5 | 1 | Mercadona online price, Nov 2026 |
| `priceses-r28-3` | Mercadona croissant | 0.55 | 2 | Mercadona online price, Nov 2026 |
| `priceses-r28-4` | Font Vella water | 0.69 | 2 | Mercadona online price, Nov 2026, 1.5 litres (lowered from €0.77) |
| `priceses-r28-5` | Can of Fanta Naranja | 0.79 | 1 | Mercadona online price, Nov 2026, 33 cl can (lowered from €0.85) |
| `priceses-r28-6` | Mahou Cinco Estrellas | 0.89 | 1 | Mercadona online price, Nov 2026, 33 cl can |
| `priceses-r28-7` | Can of Coca-Cola | 0.99 | 1 | Mercadona online price, Nov 2026, 33 cl can |
| `priceses-r28-8` | Fartons | 1.3 | 3 | Mercadona online price, Nov 2026, Polo, pack |
| `priceses-r28-9` | Frozen churros | 1.5 | 2 | Mercadona online price, Nov 2026, Hacendado, 500 g |
| `priceses-r28-10` | Mercadona gazpacho | 1.6 | 1 | Mercadona online price, Nov 2026, Hacendado |
| `priceses-r28-11` | La Fallera paella rice | 1.69 | 3 | Mercadona online price, Nov 2026 |
| `priceses-r28-12` | Huesitos | 1.95 | 2 | Mercadona online price, Nov 2026 (lowered from €2.50) |
| `priceses-r28-13` | Aquarius | 2.2 | 1 | Mercadona online price, Nov 2026, lemon, 1.5 litres |
| `priceses-r28-14` | Chorizo ibérico | 2.5 | 2 | Mercadona online price, Nov 2026, La Hacienda del Ibérico, 200 g |
| `priceses-r28-15` | Mercadona tortilla | 2.7 | 1 | Mercadona online price, Nov 2026, Hacendado, 600 g |
| `priceses-r28-16` | Tuna empanada | 3.5 | 2 | Mercadona online price, Nov 2026, 500 g |
| `priceses-r28-17` | Suchard chocolate turrón | 3.95 | 1 | Mercadona online price, Nov 2026 (lowered from €4.75) |
| `priceses-r28-18` | Mercadona olive oil | 4.1 | 1 | Mercadona online price, Nov 2026, Hacendado (lowered from €4.35) |
| `priceses-r28-19` | Cola Cao | 5 | 1 | Mercadona online price, Nov 2026, 383 g |
| `priceses-r28-20` | Manchego cheese wedge | 5.43 | 2 | Mercadona online price, Nov 2026, Hacendado, 270 g wedge |
| `priceses-r28-21` | El Coto Rioja | 5.95 | 2 | Mercadona online price, Nov 2026, 75 cl (lowered from €6.55) |
| `priceses-r28-22` | Ferrero Rocher box | 6.95 | 1 | Mercadona online price, Nov 2026, 200 g box |
| `priceses-r28-23` | Anna de Codorníu cava | 8 | 2 | Mercadona online price, Nov 2026, 75 cl (lowered from €9.95) |
| `priceses-r28-24` | Larios gin | 10.95 | 2 | Mercadona online price, Nov 2026 (lowered from €11.95) |
| `priceses-r28-25` | Reina Sofía museum | 12 | 2 | general entry, Nov 2026 |
| `priceses-r28-26` | Casa Milà (La Pedrera) | 29 | 1 | La Pedrera Esencial, lowest general entry price, Nov 2026 |
| `priceses-r28-27` | Bernabéu stadium tour | 40 | 2 | Classic tour, ticket-office price; from €37 online |
| `priceses-r28-28` | Teide cable car | 43 | 2 | lowest return price, Nov 2026 |
| `priceses-r28-29` | Serrano ham leg | 58 | 1 | Mercadona online price, Nov 2026, Incarlopsa, about 6.8 kg |
| `priceses-r28-30` | IKEA Billy bookcase | 59.99 | 1 | white, 80 cm wide, Nov 2026 |
| `priceses-r28-31` | Nike Air Force 1 | 119.99 | 1 | Air Force 1 '07, men's, Nov 2026 |
| `priceses-r28-32` | Camper Pelotas | 210 | 3 | Pelotas, men's, Nov 2026 |
| `priceses-r28-33` | PlayStation 5 | 649.99 | 1 | Sony's European euro price from 2 Apr 2026 |
| `priceses-r28-34` | Thermomix TM7 | 1,549 | 1 | price in Nov 2026 |
| `priceses-r28-35` | SEAT Ibiza | 17,680.3 | 1 | PVP recomendado with brand financing, Nov 2026 |
| `priceses-r28-36` | Cupra Formentor | 35,112.12 | 3 | PVP recomendado with brand financing, Nov 2026 |

| id | Label | € | known | When / how |
|---|---|---|---|---|
| `pricesit-r28-1` | Espresso at the bar | 1.29 | 1 | national average, Assoutenti and CRC from Mimit data, Aug 2026 |
| `pricesit-r28-2` | A kilo of pasta | 1.59 | 1 | national average per kg, Jan to Sep 2026, Crc and Assoutenti |
| `pricesit-r28-3` | Trevi Fountain | 2 | 1 | ticket since 2 Feb 2026; Rome residents go free |
| `pricesit-r28-4` | A kilo of bread | 4.15 | 1 | average per kg, Altroconsumo survey reported Nov 2026 |
| `pricesit-r28-5` | Lavazza Qualità Rossa | 8.49 | 1 | 250 g pack, Lavazza's own shop, Nov 2026 |
| `pricesit-r28-6` | Mole Antonelliana lift | 9 | 2 | lift only, full price, Nov 2026 |
| `pricesit-r28-12` | Tommaso Muzzi pandoro | 13.5 | 3 | Pandoro Classico at Eataly, Nov 2026 |
| `pricesit-r28-7` | Royal Museums of Turin | 15 | 3 | full price, Nov 2026 |
| `pricesit-r28-8` | Capitoline Museums | 16.5 | 2 | full price for non-residents, Nov 2026 |
| `pricesit-r28-13` | Franciacorta sparkling wine | 18.9 | 3 | at Eataly, Nov 2026 |
| `pricesit-r28-9` | Galup panettone | 21.9 | 2 | Gran Galup Tradizionale at Eataly, Nov 2026 |
| `pricesit-r28-10` | Ferrari Museum, Maranello | 27 | 2 | adult, October to April price |
| `pricesit-r28-11` | Carpano Antica Formula | 29.9 | 3 | at Eataly, Nov 2026 |
| `pricesit-r28-15` | Doge's Palace | 35 | 2 | standard full price; €30 online well ahead |
| `pricesit-r28-14` | Giusti balsamic vinegar | 39.9 | 3 | at Eataly, Nov 2026 |
| `pricesit-r28-17` | IKEA Billy bookcase | 59.95 | 1 | white, 80 cm wide, Nov 2026 |
| `pricesit-r28-18` | Superga Cotu Classic | 75 | 1 | 2750 Cotu Classic, Nov 2026 |
| `pricesit-r28-16` | Etna cable car and 4x4 tour | 82 | 2 | Tour 3000 package, Nov 2026 |
| `pricesit-r28-19` | Nike Air Force 1 | 119.99 | 1 | Air Force 1 '07, men's, Nov 2026 |
| `pricesit-r28-20` | Valentino Rockstud heels | 980 | 3 | Rockstud suede pumps, Nov 2026 |
| `pricesit-r28-21` | Vespa Primavera | 5,400 | 1 | starting price of the Primavera with the smaller engine, Nov 2026 |
| `pricesit-r28-22` | Moto Guzzi V7 | 8,550 | 3 | starting price, Nov 2026 |
| `pricesit-r28-23` | Fiat Cinquecento | 19,900 | 1 | starting price, alVolante price list, Nov 2026 |
| `pricesit-r28-24` | Lancia Ypsilon | 22,700 | 2 | starting price, alVolante price list, Nov 2026 |
| `pricesit-r28-25` | Jeep Avenger | 25,700 | 2 | starting price, alVolante price list, Nov 2026 |
| `pricesit-r28-26` | Ducati Panigale V4 | 29,390 | 2 | starting price, Nov 2026 |
| `pricesit-r28-27` | Maserati Grecale | 79,900 | 3 | starting price, alVolante price list, Nov 2026 |
| `pricesit-r28-28` | Lamborghini Urus | 268,093 | 2 | starting price, alVolante price list, Nov 2026 |
| `pricesit-r28-29` | Ferrari 12Cilindri | 395,000 | 2 | starting price, alVolante price list, Nov 2026 |

Every added price was read on its source page in this session (WebFetch or a direct page download; Mercadona through
its product data). Facts come from English Wikipedia, except Nuxe, Font Vella and Huesitos (Spanish or French
Wikipedia) and Babolat (its own site).

## Wikipedia titles for the picture tool

Titles are the article whose subject is the thing, or a stand-in when no article exists for the exact product
(for example "Baguette" for Mercadona's barra, "Taxicab" for the Fiumicino taxi, "Gin" for Larios, "Breton shirt" for
the Saint James top). "Nuxe" and "Huesitos" have no English article: use the French and Spanish ones.

```json
{
 "pricesfr": {
  "pricesfr-r28-1": "Baguette",
  "pricesfr-r28-2": "Croissant",
  "pricesfr-r28-3": "Espresso",
  "pricesfr-4": "Paris Métro",
  "pricesfr-7": "Château d'If",
  "pricesfr-r28-4": "Mont Blanc (dessert)",
  "pricesfr-10": "Villa Savoye",
  "pricesfr-r28-5": "Café de Flore",
  "pricesfr-13": "Opinel knife",
  "pricesfr-15": "Cité de Carcassonne",
  "pricesfr-r28-6": "Musée Rodin",
  "pricesfr-r28-7": "Palais Garnier",
  "pricesfr-18": "Arc de Triomphe",
  "pricesfr-r28-8": "Les Invalides",
  "pricesfr-r28-9": "Duralex",
  "pricesfr-r28-10": "Château de Chenonceau",
  "pricesfr-r28-11": "Bateau mouche",
  "pricesfr-21": "Château de Chambord",
  "pricesfr-22": "Louvre",
  "pricesfr-r28-12": "Lascaux",
  "pricesfr-r28-13": "Palace of Versailles",
  "pricesfr-r28-14": "Musée Grévin",
  "pricesfr-r28-15": "Catacombs of Paris",
  "pricesfr-26": "Petit Larousse",
  "pricesfr-r28-16": "Nuxe",
  "pricesfr-r28-17": "Eiffel Tower",
  "pricesfr-r28-18": "Puy du Fou",
  "pricesfr-r28-19": "Moët & Chandon",
  "pricesfr-r28-20": "Billy (bookcase)",
  "pricesfr-r28-21": "Breton shirt",
  "pricesfr-32": "Paris Saint-Germain FC",
  "pricesfr-r28-22": "Nike Air Force 1",
  "pricesfr-33": "Longchamp (company)",
  "pricesfr-r28-23": "K-Way",
  "pricesfr-r28-24": "Aigle (company)",
  "pricesfr-35": "AirPods Pro",
  "pricesfr-r28-25": "Babolat",
  "pricesfr-r28-26": "Le Creuset",
  "pricesfr-38": "Apple Watch",
  "pricesfr-39": "iPad",
  "pricesfr-r28-27": "Hermès",
  "pricesfr-41": "PlayStation 5",
  "pricesfr-45": "iPhone 17",
  "pricesfr-47": "Thermomix",
  "pricesfr-49": "Dacia Sandero",
  "pricesfr-50": "Renault Clio",
  "pricesfr-r28-28": "Citroën C3",
  "pricesfr-r28-29": "Peugeot 208",
  "pricesfr-r28-30": "Alpine A290",
  "pricesfr-r28-31": "Tesla Model Y",
  "pricesfr-56": "Toyota Land Cruiser",
  "pricesfr-57": "Porsche 911"
 },
 "priceses": {
  "priceses-r28-1": "Polvorón",
  "priceses-r28-2": "Baguette",
  "priceses-r28-3": "Croissant",
  "priceses-r28-4": "Font Vella",
  "priceses-r28-5": "Fanta",
  "priceses-r28-6": "Mahou-San Miguel Group",
  "priceses-r28-7": "Coca-Cola",
  "priceses-r28-8": "Fartons",
  "priceses-r28-9": "Churro",
  "priceses-r28-10": "Gazpacho",
  "priceses-r28-11": "Paella",
  "priceses-r28-12": "Huesitos",
  "priceses-r28-13": "Aquarius (drink)",
  "priceses-r28-14": "Chorizo",
  "priceses-r28-15": "Spanish omelette",
  "priceses-3": "Barcelona Metro",
  "priceses-r28-16": "Empanada",
  "priceses-r28-17": "Turrón",
  "priceses-r28-18": "Olive oil",
  "priceses-r28-19": "ColaCao",
  "priceses-r28-20": "Manchego",
  "priceses-r28-21": "Rioja (wine)",
  "priceses-r28-22": "Ferrero Rocher",
  "priceses-r28-23": "Codorníu Winery",
  "priceses-11": "Caminito del Rey",
  "priceses-r28-24": "Gin",
  "priceses-r28-25": "Museo Reina Sofía",
  "priceses-15": "Thyssen-Bornemisza Museum",
  "priceses-16": "Mosque–Cathedral of Córdoba",
  "priceses-17": "Alcázar of Seville",
  "priceses-19": "Park Güell",
  "priceses-22": "Alhambra",
  "priceses-23": "Royal Palace of Madrid",
  "priceses-25": "Sagrada Família",
  "priceses-r28-26": "Casa Milà",
  "priceses-r28-27": "Santiago Bernabéu Stadium",
  "priceses-r28-28": "Teide",
  "priceses-r28-29": "Jamón serrano",
  "priceses-r28-30": "Billy (bookcase)",
  "priceses-r28-31": "Nike Air Force 1",
  "priceses-35": "FC Barcelona",
  "priceses-r28-32": "Camper (company)",
  "priceses-37": "AirPods Pro",
  "priceses-38": "Jamón ibérico",
  "priceses-39": "Apple Watch",
  "priceses-40": "iPad",
  "priceses-r28-33": "PlayStation 5",
  "priceses-43": "iPhone 17",
  "priceses-r28-34": "Thermomix",
  "priceses-49": "Dacia Sandero",
  "priceses-r28-35": "SEAT Ibiza",
  "priceses-50": "Renault 5 E-Tech",
  "priceses-51": "Toyota Corolla",
  "priceses-r28-36": "Cupra Formentor",
  "priceses-55": "Porsche 911"
 },
 "pricesit": {
  "pricesit-r28-1": "Espresso",
  "pricesit-2": "Rome Metro",
  "pricesit-r28-2": "Pasta",
  "pricesit-r28-3": "Trevi Fountain",
  "pricesit-3": "Milan Metro",
  "pricesit-r28-4": "Italian bread",
  "pricesit-r28-5": "Lavazza",
  "pricesit-r28-6": "Mole Antonelliana",
  "pricesit-9": "Boboli Gardens",
  "pricesit-r28-12": "Pandoro",
  "pricesit-11": "Leonardo Express",
  "pricesit-r28-7": "Royal Palace of Turin",
  "pricesit-13": "Palazzo Pitti",
  "pricesit-r28-8": "Capitoline Museums",
  "pricesit-15": "Royal Palace of Caserta",
  "pricesit-r28-13": "Franciacorta (wine)",
  "pricesit-16": "Pompeii",
  "pricesit-r28-9": "Panettone",
  "pricesit-19": "Uffizi",
  "pricesit-r28-10": "Museo Ferrari",
  "pricesit-r28-11": "Vermouth",
  "pricesit-21": "Moka pot",
  "pricesit-r28-15": "Doge's Palace",
  "pricesit-r28-14": "Balsamic vinegar",
  "pricesit-24": "Scuderia Ferrari",
  "pricesit-25": "Taxicab",
  "pricesit-r28-17": "Billy (bookcase)",
  "pricesit-r28-18": "Superga (brand)",
  "pricesit-r28-16": "Mount Etna",
  "pricesit-29": "Juicy Salif",
  "pricesit-30": "AC Milan",
  "pricesit-r28-19": "Nike Air Force 1",
  "pricesit-34": "Alessi (company)",
  "pricesit-36": "AirPods Pro",
  "pricesit-38": "Apple Watch",
  "pricesit-39": "iPad",
  "pricesit-41": "PlayStation 5",
  "pricesit-r28-20": "Valentino (fashion house)",
  "pricesit-44": "iPhone 17",
  "pricesit-r28-21": "Vespa",
  "pricesit-r28-22": "Moto Guzzi V7",
  "pricesit-50": "Dacia Sandero",
  "pricesit-r28-23": "Fiat 500 (2007)",
  "pricesit-r28-24": "Lancia Ypsilon",
  "pricesit-r28-25": "Jeep Avenger",
  "pricesit-r28-26": "Ducati Panigale V4",
  "pricesit-r28-27": "Maserati Grecale",
  "pricesit-56": "Porsche 911",
  "pricesit-r28-28": "Lamborghini Urus",
  "pricesit-r28-29": "Ferrari 12Cilindri"
 }
}
```
