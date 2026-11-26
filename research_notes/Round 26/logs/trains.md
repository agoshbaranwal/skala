# trains: Trains of India (new deck, India only)

## What I did
- Built a new deck of 54 cards: named trains (Rajdhani, Shatabdi, Vande Bharat, Duronto, the old Mails), five hill lines, a Mumbai local and the Kolkata Metro. Values run from 21 km (Matheran) to 4,154 km (Vivek Express).
- Deck fields: `only: ["in"]`, `daily: false`, group Everyday things, format `{"kind": "distance", "sig": 3}` in km, property Route length, Longest/Shortest, scope "Route length, Indian Railways timetable".
- One definition: each route's length in its own Wikipedia infobox (the timetable distance), read on 26 Nov 2026. Every source is a pinned revision (`oldid`). Where an infobox gave both an actual and a "chargeable" distance, I left that train out (Bengaluru–Chennai Shatabdi: 355.9 and 362 km).
- `gap` 0.025, because list pages and train pages differ by up to about 2%. The closest pair is 2.68% apart.
- `known` is rated for Indian adults and equals `kr.in`: 20 rated 1, 18 rated 2, 16 rated 3. `eu` and `us` are 3 on every card.
- Every fact comes from the train's own page or the `factSource` page, read this session.

## Card ids
- New: trains-1 to trains-54. Changed: none. Removed: none.

## Unsure
- **Darjeeling Himalayan Railway:** 88.48 km comes from "Mountain railways of India". The DHR page's lead says about 88 km, but its infobox says 83.9 km (4.9% apart). The order isn't affected: the nearest cards are 55 and 96.6 km.
- **Matheran:** its own page says 21 km (which matches the timetable) and "Mountain railways of India" says 19.97 km (5.2% apart). I kept 21. The order isn't affected: the next card is 46 km.
- **Mumbai local:** 55 km is a rounded figure from the Central line page's lead ("CSMT to Kalyan Junction (55 km)").
- **Lines, not trains:** for the five hill lines and the Kolkata Metro Blue Line the value is the line's length. Each is labelled as a line. Kolkata Metro is run by Metro Railway, Kolkata, which is an Indian Railways zone.
- **Pune–Hyderabad Shatabdi:** the page is titled "Pune–Secunderabad", but its infobox ends at Hyderabad Deccan. I labelled it by the infobox.
- **Generous 1 ratings:** to reach 20 cards rated 1, some brand-plus-city tiles got a 1: Dehradun Shatabdi, Mumbai–Gandhinagar Vande Bharat, Thiruvananthapuram Rajdhani, Chandigarh Shatabdi. The deck meets the minimums exactly: 20 rated 1, 38 rated 1 or 2.
- **Weak facts:** Chandigarh Shatabdi (two stops), Dehradun Shatabdi (among the fastest on the line), Mumbai–Shirdi and Mumbai–Gandhinagar Vande Bharat (tenth and third Vande Bharat), Sairang Rajdhani (flagged off from Aizawl).
- **54 cards, just below the 55–70 aim.** The trains still free all lacked a fact on their pages: Raptisagar, Doon, Shantiniketan, Sapthagiri, and the Ayodhya and Mumbai–Bengaluru Vande Bharats.
- **Left out, two good sources disagree by more than 5%:** Ernakulam–Nizamuddin Duronto (2,943 km on its page, 2,638 on the Duronto list), LTT–Ernakulam Duronto (1,331 or 1,599), Agartala Rajdhani (2,423 or 2,594).
- **Left out, within 2.5% of a kept card:** Punjab Mail and Purushottam (near Golden Temple Mail), Tamil Nadu Express, Chennai Rajdhani and Goa Express (near Grand Trunk), Karnataka Express (near Bengaluru Rajdhani), Konkan Kanya and the Kasaragod and Mumbai–Madgaon Vande Bharats (near Mandovi), Kalka Shatabdi (269 km, the same as Jammu–Srinagar), Taj Express (near Gatimaan), Secunderabad Rajdhani and Telangana Express (near Howrah–Chennai Mail), Mangala Lakshadweep (near Kerala Express), Lucknow Tejas and Lucknow Shatabdi.
- **Left out on purpose:** Kashi Vishwanath Express, whose only fact is the temple it is named after; Palace on Wheels, a circuit rather than a route; suspended cross-border trains.
- **Checker:** passes with no complaints. A python check confirms every card has `kr` with in/eu/us in 1..3.
