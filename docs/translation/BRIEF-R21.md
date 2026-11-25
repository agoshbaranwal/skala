# Translating Skala's Round 21 lines (14 Nov 2026)

Skala is a free game: put things in order by a hidden number (price, height, year...). Two modes, Classic and Rush;
a daily puzzle; friend games. This batch is 48 new lines from Round 21. Read `docs/translation/BRIEF.md` first: its
rules are the rules (standard words a mass-market app in your language uses, no explaining, the same tone as the
lines already in `i18n/<lang>.json`, placeholders kept, plural forms your language's own).

Your file: `i18n/todo/<lang>.json` (the English beside each line). Write `i18n/todo/<lang>.done.json` with the same
shape, your language's words in place of the English. Check with `python3 tools/check-translation.py <lang>` until it
prints `ok`. Never run the merge; never edit any other file.

## Where each line appears

**The Friends page** (the friend games are drawn as game boxes on a table; each box has a short line and sometimes a
sticker with something live):
- "Friend games": the table's label, for screen readers.
- "Play live with friends. Highest score wins": under "Play together" (a live game in a room). Two short sentences,
  his own choice: keep them two short sentences.
- "Find out which friend knows you best": under "Know me" (a quiz: friends guess your order of favourites).
- "Make your prediction. Find out which friend was right": under "Call it" (friends predict the order of real results,
  e.g. a league table). Two short sentences, his choice.
- "Join {name}": a sticker button: a friend is waiting in a game room, tap to join. {name} is a first name.
- "{name} is playing": a sticker: a friend is in a game right now.
- "Closes {when}": a sticker on Call it: when calls close ({when} is a short date like "18 Dec").
- "Results are in": a sticker on Call it: an event you called has its result.
- "friend answered|friends answered": a sticker on Know me: "{n} friends answered" your quiz (plural; the number is
  added before it).
- Under the table, chips for each friend: "Join" (button), "Playing now", "You won {a} of {b}" (your record against
  that friend: you won {a} of the {b} games you played together).
- "friend played today|friends played today" and "{name} played today": a line on today's puzzle card: how many of
  your friends played today's puzzle.

**Call it's photos** (real photos of stadiums and actors, from Wikimedia Commons):
- "Photos: Wikimedia Commons · Credits": a small link under a list with photos.
- "Photo credits": the title of the page that names every photographer.
- "Every photo is from Wikimedia Commons, used under the licence shown, cropped and resized": under that title.
- "Source": a link to the photo's page.

**Saving your progress**: the progress-code lines of the first batch were taken out the same day (he chose Continue with
Google only); they are no longer shown.

**Reporting** something another player typed (a name, a question):
- "Report" (a quiet link), "Report this" (title), reasons "Offensive", "Spam", "Something else" exists already,
  "Thanks, we'll look at it" (toast).

**Elsewhere**
- "Drag and drop them into order": the line under "Classic" on the choice of mode (Classic: drag tiles into order).
- "New": a small tag on the mode you haven't played yet in that category.
- "Streak freezes": the label under the frozen-fire picture of how many streak freezes you hold; "streak freeze|streak
  freezes" is its plural for screen readers ("2 streak freezes"). Use the word your language's apps use for a
  "streak freeze" (Duolingo's word in your language, if it has one).
- "Perfect", "Excellent": a word in the shared result for a top score (8 of 8, 7 of 8). Standard, short.
- "This game is no longer available": shown when someone opens an old link to a game that was removed.

## Second batch (14 Nov 2026, evening): 5 lines from the Call it audit and the link previews

Your file again: `i18n/todo/<lang>.json` → `i18n/todo/<lang>.done.json`, checked with `python3 tools/check-translation.py <lang>`.
- "{name} called it best": in the message a player sends after a call is decided (e.g. "Riya called it best"), under
  the points line. {name} is a first name.
- "Fix the result": a quiet link under a decided call, only for the person who made it, for 24 hours: to correct the
  order they entered.
- "Tap them in the order it ended: everyone is scored": the line above the list when the maker enters how it ended.
- "player has called it|players have called it": under an event (e.g. "Premier League: who finishes highest?"), "12
  players have called it" (plural; the number is added before it). Use your language's plural forms.
- "Can you guess {name}'s {what}?": shown only in a link preview in a chat app (WhatsApp), when someone shares their Know
  me quiz: "Can you guess Asha's favourite foods?". {what} is already translated elsewhere ("favourite foods",
  "favourite pets"...): it comes in as your language's words, often with its own article or case, so write the line so
  that it reads naturally with those (check `i18n/<lang>.json` for "favourite foods" to see what will be put in).

## Third batch (14 Nov 2026, night): the cookie card, 5 short lines

A small plain card at the bottom of the screen, shown once to players in the UK and Europe, and a switch in Settings. He
asked for it to be "extremely generic ... as few words as possible": use exactly the words the big apps and websites in
your language use on their cookie banners (the standard wording people see every day), not a translation that sounds new.
- "We use cookies to improve the game": the one line on the card (no full stop). Short, the usual banner wording.
- "Privacy": a small link at the end of that line, to the privacy page (the usual one-word link on banners).
- "Reject" and "Accept": the two buttons, the same size. The words your language's cookie banners use for these two
  buttons (e.g. German banners: "Ablehnen" / "Akzeptieren"; French: "Refuser" / "Accepter").
- "Cookies": the name of the switch in Settings that turns counting on or off (the usual word for cookies in your language).

## Round 22 (14 Nov 2026, night): History, 7 lines

History is the tab with every game you played. New in it:
- "All@@history", "Solo": two of three small filter chips above the list: All games / Solo (games played alone) / With
  friends (that one exists already as "With friends@@history"). Short, one word each where possible.
- "with {names}": in a game's line under its name, e.g. "Rush · with Asha, Ravi · 09:42" ({names} is a list of first
  names joined by commas).
- "{name}'s {what}": the title of a friend's Know me quiz you answered, e.g. "Asha's favourite foods". {what} is the
  list's existing translation ("favourite foods", "favourite pets"...), already in your file; make it read right with all
  six and any first name (as in the earlier "Can you guess {name}'s {what}?" line: a form that never breaks on a name).
- "No games with friends yet": what the list says when the With friends chip shows nothing.
- "Your bests": the heading over a sideways row of small cards, one per personal record ("7 in a row · Height").
- "Earlier": on a card of tiles to practise that were missed in a game no longer listed (instead of "Today · Classic").

## Round 23 (14 Nov 2026, night): Rank, and Review

- "Rank": the new name of the game mode that was "Classic" (drag and drop the tiles into order). It sits beside "Rush"
  everywhere (the choice of mode, History, results, link previews). One short word, a verb or noun meaning "put in
  order / rank", in the same style as your language's word for "Rush" (see "Rush" and "Classic" in your file). It
  must fit a button beside "Rush" on a 320 px phone.
- "Review": a button after a game ("Review") and the title of the page that lists every answer of that game. The word
  big apps use for looking back over your answers.
- "Missed": a heading over a number (how many answers were wrong) and a filter chip beside "All". Short.
- "Best run": a heading over a number: the most right answers in a row in that game. Short.
- "Starting tile": under the one tile the game placed for you at the start (not your answer).
- "place off|places off": under a tile you put in the wrong place: "2 places off" (the number is added before it; plural).

## Round 24 (25 Nov 2026): Call it every week, 35 lines

Call it is the friend game where players predict how something real will end (a box-office race, a league table, an
awards night) by putting 3 to 6 options in order. New this round: a timer on every call, a call is final once made, new
calls every Monday, and a leaderboard. Short, plain words, the ones prediction and sports apps use in your language.
- Times left, on a small chip on each call: "{n} h left", "{n} min left", "day left|days left" (plural: "3 days left").
  On the call's page a bigger countdown: "Calls close in" (a small heading) over e.g. "4 days 6 h" (made from the
  existing "day|days" plus "{n} h") or "5 h 12 min" ("{h} h {m} min"); in the last hour it's just "42:17". Use your
  language's usual short forms for hours and minutes (de "Std."/"Min."; fr "h"/"min").
- "Result on {date}": under a call whose calls have closed ({date} like "7 Dec"). "Source: {source}": under the result,
  {source} is a website name and a date ("formula1.com, 7 Dec").
- The lock step: "Lock my call" (exists) opens a small sheet: "Lock in your call?" (its title), the order, "You can't
  change it after this", and two buttons: "Lock it in" (confirms; short) and "Go back". "Locked": shown on a call once
  made (also in "Your call · Locked · Result on 7 Dec").
- "Called off": a call that couldn't be decided (cancelled); under it "Nobody scores".
- Results: "You called it right" (your number 1 was the real number 1) or "Not this time"; "{p}% of players called it
  right". "Past calls": the heading over decided calls.
- The week: "Week {n} · new calls every Monday" (the line under the page title; before the first week "New calls every
  Monday").
- The leaderboard: "Leaderboard" (title and a yellow card's heading), under it "See who called it right" or "You: {n}
  right" (number of right calls). On its page two tabs "This week" (exists) / "All time"; a big card "Your place among
  everyone" over "Number 4 of 312 players" (exists) and "2 right · 19 points · Top 5%" ("{n} points", "Top {p}%").
  "No results for you yet" / "No results for you yet this week"; "Your friends" (exists) over a list; if none: "Play with
  a friend to see them here" or "Your friends haven't been scored yet".
- Topic chips on each call: "Tech", "Tennis", "Awards" (film awards nights): one short word, as a news app's section.

## Round 25 (26 Nov 2026): four categories rebuilt, and the home's new posters

A tester in Europe found the food categories unfair: amounts per bottle or per serving (a 30 ml espresso against a
1-litre bottle) and products only Americans know. Caffeine, Sugar and Calories now count per 100 ml or per 100 g, and
Price swapped its US-only items for things known everywhere. Translate every card (label, detail, fact, and "as"), as in
earlier batches:
- Labels: the name people in your country use. Brands keep their brand name (Coca-Cola, Red Bull, Nutella, Starbucks...);
  generic foods and drinks in your language (espresso, green tea, white rice, olive oil). No size in a label.
- Details: one short line saying what it is, never a serving size ("Clear lemon-lime soda from Coca-Cola").
- The categories' "scope" line under their direction: "Per 100 ml" (Caffeine), "Per 100 g" (Calories), "Per 100 g or
  100 ml" (Sugar): the way food labels in your country write it ("pro 100 ml", "por cada 100 g", "100 g あたり").
- New interface lines: "Science" (a home poster for the topic Nature and science: the one everyday word), "World" exists;
  their poster lines "Tallest, biggest, most people" (World) and "Speed, space, animals" (Science): short, like the
  existing poster lines ("Box office, release years", "Transfers, goals, runs" in your file).
