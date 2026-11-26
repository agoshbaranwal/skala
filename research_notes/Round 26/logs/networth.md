# networth (Net worth), Round 26

## What changed and why
- One estimate source and one date for every card: Forbes' "Real Time Net Worth" on each person's Forbes profile, all marked "as of 11/25/26" and read on 26 Nov 2026. Before, the deck mixed three Forbes lists: self-made women (June 2025), billionaires (March 2026) and footballers (June 2026).
- Scope now "Forbes real-time estimate, 25 Nov 2026" (was "Forbes estimates, 2025 and 2026").
- `gap: 0.03`. Real-time figures move daily. Ellison $141.8B and Walton $140B, Nadar $31.1B and Colin Huang $30.8B, Persson and Lei Jun, and Prada and Mahindra are never dealt together.
- Removed every person without a real-time figure. Forbes only tracks billionaires live:
  - The seven under $1B: Serena Williams, Reese Witherspoon, Barbra Streisand, Celine Dion, Kylie Jenner, Selena Gomez and Madonna. Their profiles still show the June 2025 list, and Serena's only her 2026 earnings.
  - Bang Si-hyuk: only Korea's 50 Richest of April 2026.
  - Sergey Brin, at $209.3B, sits 0.2% from Zuckerberg's $209.7B.
- The deck now starts at $1B (Rihanna) and runs to $824B (Musk).
- For the 6 cards whose Forbes entry is "& family" (Lauren, Lemann, Knight, Yanai, Slim, Arnault), and for the new Jindal and Bettencourt Meyers cards, `calc` notes it. Labels unchanged.
- 17 new cards, each value read on its Forbes profile today and each fact on its Wikipedia page:
  - India: Shiv Nadar, Savitri Jindal, Lakshmi Mittal, Kumar Mangalam Birla, Uday Kotak, Nandan Nilekani, Anand Mahindra, Falguni Nayar, Nithin Kamath, Kiran Mazumdar-Shaw, Deepinder Goyal, Sundar Pichai.
  - Europe: Dieter Schwarz, Amancio Ortega, Françoise Bettencourt Meyers, Mark Mateschitz.
  - Paul McCartney, so Easy keeps 18 well-known cards.
- Re-rated: Ralph Lauren known 2→1 and Europe 2→1 (the label is the brand); Jeff Bezos India 2→1; Mark Cuban US 2→1 (Shark Tank).

## Card ids
- Kept as they were (same value and source): networth-8, -9, -10, -11, -12, -13, -14, -15, -16, -17, -25, -42.
- New value, so a new id (label, detail and fact unchanged; ratings changed on 77, 103 and 72 as above): 18→67, 19→68, 20→69, 21→70, 22→71, 23→72, 24→73, 27→74, 28→75, 29→76, 31→77, 32→78, 34→79, 35→80, 36→81, 38→82, 39→83, 40→84, 41→85, 43→86, 44→87, 45→88, 46→89, 47→90, 48→91, 49→92, 50→93, 51→94, 52→95, 53→96, 54→97, 55→98, 56→99, 57→100, 59→101, 60→102, 61→103, 62→104, 63→105, 64→106, 66→107.
- New cards: networth-108 Shiv Nadar, -109 Savitri Jindal, -110 Lakshmi Mittal, -111 Kumar Mangalam Birla, -112 Uday Kotak, -113 Nandan Nilekani, -114 Anand Mahindra, -115 Falguni Nayar, -116 Nithin Kamath, -117 Kiran Mazumdar-Shaw, -118 Deepinder Goyal, -119 Sundar Pichai, -120 Paul McCartney, -121 Dieter Schwarz, -122 Amancio Ortega, -123 Françoise Bettencourt Meyers, -124 Mark Mateschitz.
- Removed: networth-1, -2, -3, -4, -5, -6, -7, -58, -65.

## Unsure
- Rated 1: India 8, Europe 14, US 20. India and Europe miss the 20 target. On a single Forbes basis there are few billionaires those regions know by name. Gautam Adani, Radhakishan Damani and Sunil Mittal (India), and Roger Federer and Klaus-Michael Kühne (Europe), have no real-time figure on Forbes (only a list value from March or September). Beckham and Beyoncé ($1B) clash with Rihanna; Jay-Z ($2.8B) with Branson; Tim Cook ($3.1B) with Altman; Satya Nadella ($1.4B) with Pichai. The build fills each region's Easy share from its best-known cards anyway.
- $1.4B is shown by three tiles from different regions: LeBron (US), Sundar Pichai (India), Paul McCartney (Europe and the US). The checker allows it and the game never deals two of them together. McCartney and LeBron overlap in the US; swap McCartney out if that reads as a twin.
- Forbes' real-time figures for celebrities (Rihanna, Messi, Taylor Swift...) are the same as their last list values.
- Big moves since March: Bezos $224B→$365B, Dangote $28.5B→$53.8B, Ellison $190B→$142B. That's what Forbes showed.

Checker: `ok networth 70 cards $1B to $824B`. kr check: all 70 fine. Known 1/2/3: 18/18/34.
