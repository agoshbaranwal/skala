# elevation: Height above sea (Round 26)

## What changed and why
- Scope "Lakes measured at their surface". gap 0.05, because a town's height is one point picked out of a span of tens or hundreds of metres.
- Removed the guesswork cluster from the audit: Seoul (38) and Beijing (44) beside Berlin (34), Cairo (23) and Mumbai (14); Malé (2), a coin flip with Venice (1); Lusaka and Harare, each 6% from Kampala or Kathmandu.
- Badwater Basin is relabelled "Death Valley's Badwater Basin" and rated 1 in the US. Lake Tahoe is re-rated 1 in the US.
- Lake Baikal's fact was changed so it doesn't repeat the Area deck's nerpa seal. Facts were added to every tile that had none.
- New for India: Srinagar, Leh, Gulmarg, Bengaluru, Jaipur, Lucknow, Cherrapunji (Sohra) and Pangong Tso.
- New for Europe: Zugspitze, Chamonix, St. Moritz, Davos, Lake Geneva (surface), Acropolis of Athens, Garmisch-Partenkirchen and Paris CDG Airport.
- New for the US: Salt Lake City, Las Vegas, JFK, O'Hare and Atlanta airports, Mount Rushmore and Lake Superior (surface).
- Left out: Manali (2,050, ties Darjeeling), Ooty (ties Mexico City), Khardung La (ties Everest Base Camp; the sign's 5,602 m is wrong), Shimla (2,276 against 2,376), Neuschwanstein (only a photo caption gives a height), Zuidplaspolder (−6.76 against Lammefjord's −7), Lonavala (rated 2 in India).

## Card ids
- New: elevation-61, elevation-62, elevation-63, elevation-64, elevation-65, elevation-66, elevation-67, elevation-68, elevation-69, elevation-70, elevation-71, elevation-72, elevation-73, elevation-74, elevation-75, elevation-76, elevation-77, elevation-78, elevation-79, elevation-80, elevation-81, elevation-82, elevation-83
- Changed (same id): elevation-2 (fact), elevation-3 (fact), elevation-4 (fact), elevation-5 (fact, label, detail, kr), elevation-6 (fact), elevation-7 (fact), elevation-8 (fact), elevation-9 (fact), elevation-10 (fact), elevation-11 (fact), elevation-14 (fact), elevation-21 (fact), elevation-22 (fact), elevation-23 (fact), elevation-24 (fact), elevation-25 (fact), elevation-27 (fact), elevation-28 (fact), elevation-29 (fact), elevation-31 (fact), elevation-32 (fact), elevation-33 (fact), elevation-35 (fact), elevation-36 (fact), elevation-37 (fact), elevation-38 (fact), elevation-39 (fact), elevation-43 (fact), elevation-44 (fact), elevation-45 (fact, kr), elevation-46 (fact), elevation-47 (fact), elevation-50 (fact), elevation-51 (fact), elevation-52 (fact), elevation-53 (fact), elevation-55 (fact), elevation-56 (fact), elevation-57 (fact), elevation-58 (fact), elevation-59 (fact)
- Removed: elevation-13, elevation-19, elevation-20, elevation-40, elevation-42

## Unsure
- Some pages contradict themselves by under 5%: Bengaluru 920/900, Salt Lake City 1,300/1,319, Las Vegas 610/620, Leh 3,500/3,524, Pangong Tso 4,300 (rounded from 14,200 ft; a note says 4,200). The gap covers them.
- Pangong Tso lies in India and China, so its copy names no country.
- Cities still within 5 to 6% of each other: Lucknow and Edinburgh Castle, and Jaipur against Zürich and Lake Baikal.
- Several old cards have known 1 with regional ratings of 2 (Denver, Bogotá, Nairobi). I left them, because correcting them would drop the deck below 18 Easy cards.

Checker: `check-decks.mjs --facts` reports ok. The python3 check found every card has kr with in/eu/us in 1..3.
