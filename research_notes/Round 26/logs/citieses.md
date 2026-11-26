# citieses (Cities of Spain), new deck, Round 26

## What I did and why
- Built a new deck of 70 tiles, shown only in `es`. It runs from Madrid (3,506,730) down to Fuendetodos (130). Group World, `{"sig": 3}`, Residents / Most / Fewest (the same header as citiesde).
- Every tile uses one basis: INE's official municipal figures from the padrón review at 1 Jan 2025 ("Total habitantes"), counted by municipio. Scope: "Municipality residents, 1 Jan 2025".
- I read every value this session on INE's own API, using the province tables "Población por municipios y sexo" (ids 2854 to 2909) filtered to Total.
  - Each card's `source` is that municipality's INE series, pinned to the date (`DATOS_SERIE/<code>?date=20250101`), so it stays on 2025 when the 2026 figures come out.
  - Every value was read twice. 37 were read again on their series URL. The other 33 matched the es.wikipedia list that the research used. Every value matched.
  - For people rather than scripts, the same numbers are in the tables at www.ine.es/jaxiT3/Tabla.htm?t=<table>.
- The research's es.wikipedia list disagrees with INE for two cities: Burgos 180,427 there against 177,402 at INE, and Oviedo 228,119 against 223,968. I used INE.
- Labels use INE's official names, with the article moved to the front.
  - Where the official name is in two languages, I used the Spanish half: Alicante (Alacant/Alicante), Elche (Elx/Elche), San Sebastián (Donostia/San Sebastián), Pamplona (Pamplona/Iruña), Olite (Olite/Erriberri) and Peñíscola (Peníscola/Peñíscola).
  - Names that are official in one language only stay as they are: València, A Coruña, Vitoria-Gasteiz, Eivissa, L'Hospitalet de Llobregat, Llívia and Deià.
- `known` equals `kr.eu`, rated for adults in Spain. The split is 34 rated 1, 18 rated 2 and 18 rated 3. The 3s mix small famous places with big municipalities few Spaniards could place (Telde, Arona, San Bartolomé de Tirajana, Lucena), so Hard has surprises at both ends.
- I set `"daily": false`. A Spain-only deck shouldn't become everyone's Today's puzzle, and a new deck with no `since` date would also change past days.
- Every tile has a fact. Each was read this session on its factSource page (en.wikipedia; four links point at the canonical title, not a redirect). Two were worded to fit their page:
  - the Glosas were "long thought" the oldest written Spanish, because the page says the RAE now points to Valpuesta;
  - Atapuerca has "hominins", not "humans".
- What I left out, and why:
  - Tiles that would show the same 3-figure number as one I kept: Albacete and Santander (both 175K), Lleida and Salamanca (146K), Tordesillas and Peñíscola (8.77K), Cangas de Onís and Tossa de Mar (6.34K).
  - Ceuta and Melilla, which Morocco disputes.
  - Wine towns (Haro, Laguardia), and any fact about bullfighting or alcohol.
  - El Ejido and Roquetas de Mar: I found no pleasant fact I could source.

## Card ids
- New: citieses-1 to citieses-70. Changed: none. Removed: none.

## Unsure
- Rating 3 is my judgement. Alcalá de Henares and L'Hospitalet (rated 2) could be 1.
- Close pairs are exact counts, so I set no `gap`.
  - Within 1%, which the game never deals together: Sevilla and Zaragoza 0.53%, Toledo and Arona 0.66%.
  - 1.0–1.5% apart: Getaria and Cadaqués, Pamplona and Santa Cruz, Santa Cruz and Móstoles.
- The source links are INE JSON pages, which show as "Source: ine.es". Credit line, from research §5 (I did not re-read it): "Source: INE website: www.ine.es".
- The Atlantic/Canary and Africa/Ceuta time zones map to `es`, so the Canaries see this deck. Andorra (`ad`) doesn't.
- Checker: ok, with nothing said about `only`, `scope`, `kr` or `daily`. A python3 check confirmed every tile has `kr` with in, eu and us each in 1..3.
