# citiesit (Cities of Italy), new deck, Round 26

## What I did and why
- New deck of 70 tiles: `only: ["it"]` and `daily: false`. A one-country deck stays out of everyone's Today puzzle, as in citiesin and citieses. Group World, Residents / Most / Fewest, `{"sig": 3}`.
- One basis for every tile: ISTAT residents of the comune on 31 May 2026, from ISTAT's monthly demographic balance (Bilancio demografico mensile, provisional). Scope: "Residents, 31 May 2026".
- Why this date:
  - ISTAT's own per-comune tables come only as ZIP downloads, which I did not open.
  - it.wikipedia keeps one copy of the whole ISTAT table in Template:Dati popolazione ITA.
  - Revision 151914587 (5 Aug 2026, "Aggiorno a maggio 2026", STAND 31-5-2026) is frozen. Every card cites that revision's source view, and `calc` names the ISTAT code line to search for.
  - The research's list (Comuni d'Italia per popolazione, 28 Feb 2026) stops at 50,000 people, so small towns could not share its date.
- How I checked the values:
  - I read every value twice on the template, and 58 of the 70 a third time on the comune's it.wikipedia article.
  - All agree except one: the Como article's lead was typed by hand and says 83,164. The template says 83,111, and I read that 3 times, so I used 83,111.
- Staleness check against the template's 28 Feb 2026 revision (150643260):
  - Every chosen value moved, except Morterone's 31 (plausible for a tiny village).
  - I dropped Salerno and Giugliano in Campania. Their May figures equal their February ones exactly, so they were probably carried forward.
- Sardinia's new provinces brought new ISTAT codes: Alghero 112001, Carloforte 111010, Arzachena 113004.
- Labels are Italian (Roma, Milano, Napoli, Torino, Firenze, Venezia, Genova, Padova, Siracusa). Details and facts are in English.
- Every fact was read this session on its `factSource` (en.wikipedia or it.wikipedia).
- `known` equals `kr.eu`, rated for adults in Italy: 45 rated 1, 9 rated 2, 16 rated 3. `in` and `us` are rated for those regions: Roma, Venezia and Pisa are 1 everywhere.
- Left out:
  - Checked but cut to stay at 70: Trento, Lucca, Aosta, Monza, Lecce, Sirmione, Sorrento, Taormina, Viareggio, Courmayeur, Castel Gandolfo, Erice, Montepulciano, Pietrelcina.
  - Sanremo: 53,254 shows 53.3K, the same as Siena.
  - Lampedusa, Amatrice, Corleone: sad associations.

## Card ids
- New: citiesit-1 to citiesit-70, numbered by size. Changed: none. Removed: none.

## Checks
- check-decks.mjs `--facts`: ok, 70 cards, 31 to 2.74M. No complaint about `only`, `scope`, `kr`, `calc` or `daily`.
- python3 check:
  - every card has `kr` with in, eu and us in 1..3;
  - `known` equals `kr.eu`;
  - facts are 79 characters or fewer, with no full stop.
- Six pairs are under 1% apart, so the game never deals them together. They are exact counts, so I set no `gap`: Parma/Trieste, Fiumicino/Como, Modica/Siena, Assisi/Gragnano, Procida/Alberobello, Capri/Livigno.
- No WebSearch was used.

## Unsure
- The figures are ISTAT's provisional monthly data, and ISTAT revises them. The definitive 1 Jan 2026 file (POSAS) is a ZIP download. If the owner wants 1 Jan 2026, that file would give it.
- The comune articles will show new numbers after the template's next bot update; ISTAT has already published data up to Aug 2026. The frozen revision keeps every card checkable: open the source and search for the code in `calc`.
- The ratings of 3 are my judgement for an average Italian, especially Arzachena, Busseto, Aquileia, Carloforte and Monte Isola. Afragola is rated 2.
- Some facts carry hedges: the Naples pizza story is a "legend", and Siena's bank is "often called" the oldest. Livigno's it.wikipedia page, the source for its duty-free fact, is tagged as poorly sourced.
