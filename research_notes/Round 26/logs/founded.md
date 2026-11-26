# founded (Year founded), Round 26 (O9b)

60 cards before, 81 after. Range 803 (St. Peter Stiftskeller) to 2018 (Inter Miami CF).

## What I changed and why
- Scope added: "The founding year each one gives itself", the definition audit A found the deck already uses (claimed early dates included, see NOTES). New scope string needs translations.
- No existing card changed. Audit A: OK. I checked Canva on its page (founded 1 January 2013, as on the card).
- Added 15 Indian tiles (rated in 1, eu 3, us 3), each year read from the infobox and text: The Times of India 1838, Dabur 1884, Britannia 1892, Godrej 1897, BCCI 1928, Parle 1929, Asian Paints 1942, Amul 1946, LIC 1956, Doordarshan 1959, TCS 1968, ISRO 1969, Airtel 1995, IndiGo 2005, Zomato 2008.
- Added 6 brands every region knows, from Europe and Asia: Cadbury 1824, Siemens 1847, Nokia 1865, Philips 1891, Samsung 1938, Puma 1948.
- One definition, the company itself, not the brand launch or a predecessor:
  - IndiGo is 2005, the infobox's Founded. It first flew in 2006, which the research gave.
  - Zomato is 2008, when it was founded as FoodieBay.
  - ISRO is 1969. Its predecessor INCOSPAR dates from 1962.
- Left out because their pages give two years:
  - Swiggy: incorporated 2013, launched 2014.
  - SBI: 1806 is the Bank of Calcutta.
  - Paytm and Jio: the company and the service have different years.
  - Maruti (1981, Infosys's year), Air India (1932, Lego's) and Haldiram's (1937, Toyota's) clash with tiles India already knows.

## Card ids
- New: founded-61 to founded-81.
- Changed: none. Removed: none.

## Checks
- `check-decks.mjs`: ok. With `--facts` the only problems are 41 old cards that never had a fact (founded-1 to -60); every new card has one.
- A python3 check found kr in 1..3 on every card.
- Simulated games: no tile from another region dealt, and no same-year pair. India's Easy games: 79% of tiles rated 1 there before, 100% now. India now has 39 tiles rated 1, Europe 34, the US 25.

## Unsure / for the owner
- Europe's research flags 6 alcohol or drinks-venue tiles against the "avoid alcohol" line: founded-24 Guinness, -44 Corona beer, -11 Stella Artois, -22 Moët & Chandon, -5 Weihenstephan Brewery, -1 St. Peter Stiftskeller. I kept them, as the brief says to keep unchanged cards. I added no new alcohol brands.
- Britannia's infobox also lists 1918, as Britannia Biscuit Company. The page's text gives 1892 as the founding, which I used.
