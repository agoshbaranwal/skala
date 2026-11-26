# brandsin (Brands from India), new deck, Round 26 (A4)

## What I did and why
- New deck of 68 tiles, from Mumbai Samachar (1822) to Akasa Air (2021). One tile per year. `only: ["in"]`, `"daily": false`, group History, `{"kind": "year"}`, Founded / Newest / Oldest, the same sheet words as brandsde.
- One definition, the same as brandsde. Scope: "The company's own founding year".
  - The year is the infobox's founding year of the company behind the name, read on a pinned revision this session.
  - A company renamed later keeps its first year: Air India (as Tata Airlines), Maruti (Maruti Udyog), Axis (UTI Bank), Zomato (Foodiebay), Mahindra (Mahindra & Mohammed).
  - A predecessor that was another company doesn't count. SBI is 1955, the year in its infobox. Its fact says its roots go back to the Bank of Calcutta of 1806.
- I dropped every brand whose year is disputed or has two readings:
  - L&T (lead 1938, infobox 1946); HAL (1940 or 1964); MDH (infobox 1919, body 1959).
  - HDFC Bank (1994 or 1995); Yes Bank (2003 or 2004); SpiceJet (1994 or 2004).
  - IndiGo: the infobox says 2005, but other sources give 2004 (incorporation) or 2006.
  - PVR (1995, 1997 or 2023); TVS Motor (the group's 1911); Tata Motors (the 2024 demerger); Bikanervala (1905, its Bikaner roots); ICICI (1955 or 1994).
- No alcohol or tobacco. That left out ITC (formerly Imperial Tobacco) and EID Parry (formerly East India Distilleries).
- These lost their year to another tile:
  - Wipro and Bajaj Auto (1945, which went to Mahindra);
  - Hero MotoCorp and NDTV (1984, Titan);
  - Infosys (1981, Maruti);
  - Café Coffee Day and Zoho (1996, Rediff);
  - Havells (1958, Reliance);
  - OYO (2012, Nykaa);
  - Ola Cabs (2010, Paytm);
  - Zepto (2021, Akasa).
- Coverage:
  - food: Dabur, Britannia, Parle, Haldiram's, Amul, MTR, Karim's, Flurys, Chitale, Karachi Bakery, Hamdard;
  - cars: Mahindra, Ashok Leyland, Maruti, Ola Electric;
  - banks and money: PNB, Bank of Baroda, Central Bank, SBI, LIC, Kotak, Axis, BSE, Paytm, PhonePe, Cred;
  - telecom: MTNL, Airtel;
  - tech: TCS, Rediff, IRCTC, Flipkart, Zomato, Nykaa, Urban Company;
  - airlines: Air India, Akasa;
  - media: 6 newspapers from 6 states, AIR, Doordarshan, studios, comics;
  - plus household and industrial names.
- Every fact is on the card's own page. The exceptions are The Tribune (PNB's page names the same founder) and MTNL (BSNL's page), which use `factSource`.
- `known` = `kr.in`, rated for Indian adults. The split is 34 rated 1, 18 rated 2 and 16 rated 3. Europe and the US rate almost all tiles 3. The exceptions are Tata Steel, Air India and TCS, rated 2.

## Card ids
- New: brandsin-1 to brandsin-68, numbered by year. Changed: none. Removed: none.

## Checks
- check-decks.mjs `--facts`: `ok brandsin 68 cards 1822 to 2021`. It raised nothing about only, scope, kr or calc.
- python3: every card has kr with in, eu and us in 1..3, and known equals kr.in. No tile is rated 3 for India and 1 elsewhere.

## Unsure
- Years that are a lineage or a judgement, though each is the infobox's year:
  - Reliance 1958: Reliance Commercial Corporation; RIL itself dates from 1973.
  - Bengal Chemicals 1901: Ray's earlier works dates from 1892.
  - Kirloskar 1888: established then, incorporated 1920.
  - Britannia 1892: named Britannia Biscuit Company in 1918.
  - Taj Hotels 1902: incorporated then; its first hotel opened in 1903.
  - Paytm 2010: its parent One97 is older.
  - AIR 1936: when it took the name; radio broadcasting in India began earlier.
  - Rediff 1996: founded then; the site launched in 1997.
  - Flurys 1927: from the page's text, which has no infobox.
- The Taj fact is told as a legend; the page says another motive is more likely.
- Rating 3 is my judgement: names most Indian adults wouldn't know. Kirloskar, Tinkle, Karachi Bakery, Fabindia and Urban Company are borderline between 2 and 3.
