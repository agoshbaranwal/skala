# streams (Spotify streams): Round 26 fixes and regional tiles

63 cards before, 80 after. Range 83.6M to 5.7B.

## What changed and why
- One source, one week: every count re-read on 26 Nov 2026 from kworb, either its all-time list (https://kworb.net/spotify/songs.html) or the artist's kworb page (each page's "last updated" date runs from 18 to 26 Nov). This replaces three sources read on different days (kworb, Wikipedia's live list, a pinned revision).
- Scope: "Spotify, 18–26 Nov 2026".
- gap 0.03: close pairs such as Seven/Smells Like Teen Spirit and September/Titanium are never dealt together.
- If a card's re-read value rounds to the same 3 digits, the card is kept exactly as it was (37 Feeling Good, 46 Blowin' in the Wind, 47 Volare). Every other value changed, so those cards got new ids.
- Calm Down: the old 1.98B was the Selena Gomez remix (kworb, Rema's page: "Calm Down (with Selena Gomez)" 1.99B; the original is 769M). Replaced by a card named for that version (streams-125).
- Pata Pata removed: Miriam Makeba's kworb page was last updated 6 Sep 2026.
- Despacito is the original with Daddy Yankee (2.26B); the Justin Bieber remix (1.95B) is a separate track.

## Card ids
- Kept as they were: 37, 46, 47.
- Re-valued (same label, detail, fact, ratings; new id): 1→67, 2→68, 3→69, 4→70, 5→71, 6→72, 7→73, 8→74, 9→75, 10→76, 11→77, 12→78, 13→79, 14→80, 15→81, 16→82, 17→83, 19→84, 20→85, 21→86, 22→87, 23→88, 24→89, 25→90, 26→91, 27→92, 28→93, 29→94, 30→95, 31→96, 32→97, 33→98, 34→99, 35→100, 36→101, 38→102, 39→103, 40→104, 41→105, 43→106, 44→107, 45→108, 48→109, 49→110, 51→111, 52→112, 53→113, 54→114, 57→115, 58→116, 59→117, 60→118, 61→119, 62→120, 63→121, 64→122, 65→123, 66→124.
- New, everyone: 125 Calm Down (with Selena Gomez), 126 See You Again.
- New, Europe's own (eu 1): 127 Wake Me Up, 128 Titanium, 129 Prayer in C, 130 Freed from Desire, 131 Papaoutai.
- New, India's own (in 1, eu 3, us 3): 132 Agar Tum Saath Ho, 133 Apna Bana Le, 134 Chaleya, 135 Raataan Lambiyan, 136 Saiyaara, 137 Ae Dil Hai Mushkil, 138 Channa Mereya, 139 Kun Faya Kun, 140 Tauba Tauba, 141 Jhoome Jo Pathaan, 142 Gerua, 143 Lungi Dance.
- Removed: 18 Calm Down (replaced), 56 Pata Pata.

## Regions
- Rated 1: India 20, Europe 36, US 31. Excluded: 16 in India, 14 in Europe, 17 in the US.
- Papaoutai and Kesariya both show 728M: Europe's tile beside India's, never dealt together.
- India's suggestions not used: Heeriye, Satranga (no fact source), Husn (India would rate it 2, and then Europe would get it on Hard). Europe's: Faded (0.8% from Titanium), Beggin' (shows 2.39B like Dynamite), Levitating (two kworb entries; unclear which is which), Du hast (already in).

## Unsure
- River Flows in You comes from a page last updated 18 Nov; the others from 21 to 26 Nov.
- Agar Tum Saath Ho: 804,103,593 on the artist pages and 803,590,207 on the all-time list, a day apart; both show 804M.
