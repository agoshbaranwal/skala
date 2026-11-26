# population: Population (Round 26)

## What changed and why
- The 8 cities sat on 5 different boundaries (city proper, prefecture, province, municipality, emirate). Every city now uses one figure from one source: the "UN 2025" column of List of largest cities, taken from the UN's World Urbanization Prospects 2025.
- Scope "Latest counts; cities as UN urban areas". Countries and territories keep their latest census or official estimate.
- gap 0.02: census and estimate dates differ by a few years, so counts within 2% are a coin flip.
- Paris, Cairo, São Paulo, Tokyo, Istanbul and Shanghai were replaced by their UN 2025 figures (new ids). Buenos Aires was removed: its UN figure (14.02M) is 0.7% from New York's.
- Dubai is kept as "Emirate of Dubai", a territory like Hawaii or Zanzibar (same value and id). It isn't in the UN table.
- Ghana removed: 30.8M is the 2021 census, and on 2025 figures it passes Peru (34.2M), so the order depended on the date.
- New cities: Delhi, Mumbai, Kolkata, Bengaluru, Chennai and Hyderabad for India; London and Moscow for Europe; New York, Los Angeles and Mexico City for the US; Beijing and Jakarta, the UN's biggest city.
- India added: 1.464 billion, "approximately 1.464 billion in 2025" on the India page (UNFPA). The page's own 1.48 billion comes from Statista, a commercial source, so I didn't use it.
- Facts added to all 47 tiles that had none. 11 facts were swapped so they don't repeat the Area or Depth deck's fact for the same place, and one so it doesn't mention alcohol: Vatican, Monaco, Greenland, Barbados, Malta, Jamaica, New Zealand, Hong Kong, Sri Lanka, Bangladesh and Curaçao.
- No Indian states: their only census is 2011, which would break the one-date rule (Uttar Pradesh was 199.8M in 2011, and well over Brazil today).

## Card ids
- New: population-61 (replaces population-38), population-62, population-63 (replaces population-41), population-64 (replaces population-36), population-65, population-66, population-67 (replaces population-37), population-68, population-69, population-70 (replaces population-39), population-71, population-72, population-73, population-74, population-75, population-76, population-77 (replaces population-27), population-78, population-79, population-80
- Changed (same id): population-1 (fact), population-2 (fact), population-3 (fact), population-4 (fact), population-5 (fact), population-6 (fact), population-7 (fact), population-8 (fact), population-9 (fact), population-10 (fact), population-11 (fact), population-12 (fact), population-13 (fact), population-14 (fact), population-15 (fact), population-16 (fact), population-17 (fact), population-19 (fact), population-20 (fact), population-21 (fact), population-22 (fact), population-23 (fact), population-24 (fact), population-25 (fact), population-26 (fact), population-28 (fact), population-30 (fact), population-31 (label, detail), population-32 (fact), population-33 (fact), population-34 (fact), population-35 (fact), population-40 (fact), population-42 (fact), population-44 (fact), population-45 (fact), population-46 (fact), population-48 (fact), population-49 (fact), population-50 (fact), population-51 (fact), population-52 (fact), population-54 (fact), population-55 (fact), population-56 (fact), population-57 (fact), population-58 (fact), population-59 (fact)
- Removed: population-27, population-29, population-36, population-37, population-38, population-39, population-41, population-43

## Unsure
- The Wikipedia column doesn't say which UN city definition it uses. WUP 2025 delineates cities by degree of urbanisation (the built-up urban centre), so the scope says "urban areas".
- Madrid, Chicago and Toronto were left out: their UN 2025 cells are rounded, unsourced and out of sort order.
- India's figure is UNFPA's projection, and China's (1,404,890,000) is its statistics bureau's. They are 4% apart, and India is ahead in every source.
- Seychelles: the infobox says 121,355 (2024) but the intro says 100,600 (2022). Kept, but it should be looked at.
- The Maldives' own page also shows a 2024 estimate of 601,269 (17% above its 2022 census). I kept the census.
- Pakistan's page gives 241,499,431 and 247,541,947 for the same 2023 census. Kept, with no order effect.

Checker: `check-decks.mjs --facts` reports ok. The python3 check found every card has kr with in/eu/us in 1..3.
